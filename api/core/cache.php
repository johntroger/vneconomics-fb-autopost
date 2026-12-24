<?php
/**
 * FILE/JSON + APCU RESPONSE CACHE (STALE-WHILE-REVALIDATE & SINGLE-FLIGHT)
 * Chống hiệu ứng "đàn bò tót" (Cache Stampede) và đệm bộ đếm lượt xem bài viết
 * để giảm tối đa tải MySQL & I/O trên Plesk khi có hàng chục nghìn CCU.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneGetCacheDir(string $sub = 'data'): string {
    $base = __DIR__ . '/../cache/' . preg_replace('/[^a-zA-Z0-9_\-]/', '', $sub);
    if (!is_dir($base)) {
        @mkdir($base, 0755, true);
    }
    return $base;
}

function vneCachePath(string $key, string $sub = 'data'): string {
    $safe = preg_replace('/[^a-zA-Z0-9_\-\.]/', '_', $key);
    return vneGetCacheDir($sub) . '/' . $safe . '.json';
}

function vneApcuAvailable(): bool {
    return function_exists('apcu_fetch') && function_exists('apcu_store') && (bool)ini_get('apc.enabled');
}

function vneCacheGet(string $key, int $ttlSeconds = 300, string $sub = 'data') {
    if (vneApcuAvailable()) {
        $ok = false;
        $val = apcu_fetch("vne:{$sub}:{$key}", $ok);
        if ($ok) {
            return $val;
        }
    }

    $path = vneCachePath($key, $sub);
    if (!is_file($path)) {
        return null;
    }
    $mtime = @filemtime($path);
    if ($mtime === false || (time() - $mtime) > $ttlSeconds) {
        return null;
    }
    $raw = @file_get_contents($path);
    if ($raw === false) {
        return null;
    }
    $decoded = json_decode($raw, true);
    if (is_array($decoded) && array_key_exists('__vne_exp', $decoded) && array_key_exists('data', $decoded)) {
        return $decoded['data'];
    }
    return $decoded ?? null;
}

function vneCacheSet(string $key, $value, string $sub = 'data', int $ttlSeconds = 300): bool {
    if (vneApcuAvailable()) {
        @apcu_store("vne:{$sub}:{$key}", $value, max(10, $ttlSeconds));
    }

    $path = vneCachePath($key, $sub);
    $envelope = ['__vne_exp' => time() + $ttlSeconds, 'data' => $value];
    $json = json_encode($envelope, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return false;
    }

    $saved = false;
    $tmp = $path . '.' . getmypid() . '.tmp';
    if (@file_put_contents($tmp, $json, LOCK_EX) !== false) {
        if (@rename($tmp, $path)) {
            $saved = true;
        } else {
            @unlink($tmp);
        }
    }
    if (!$saved) {
        $saved = @file_put_contents($path, $json, LOCK_EX) !== false;
    }

    // Dọn rác định kỳ theo xác suất (1/150) để tránh phình số lượng file/inode trong api/cache/*
    if ($saved && in_array($sub, ['market', 'data', 'ssr'], true)) {
        try {
            if (random_int(1, 150) === 1) {
                $dir = vneGetCacheDir($sub);
                // SSR HTML chỉ cache 5 phút -> dọn file quá 6 giờ; cache data/market giữ tối đa 24 giờ
                $maxAge = $sub === 'ssr' ? 21600 : 86400;
                $cutoff = time() - $maxAge;
                foreach (@glob($dir . '/*.json') ?: [] as $oldFile) {
                    if (@filemtime($oldFile) < $cutoff) {
                        @unlink($oldFile);
                    }
                }
                foreach (@glob($dir . '/*.lock') ?: [] as $oldLock) {
                    if (@filemtime($oldLock) < time() - 3600) {
                        @unlink($oldLock);
                    }
                }
            }
        } catch (\Throwable $e) {
            // Không ảnh hưởng luồng ghi cache chính
        }
    }

    return $saved;
}

/**
 * Lịch sử giá/lãi suất phải giữ lâu dài: lưu ở thư mục 'history', nơi không bị dọn rác 72 giờ như 'market'.
 * Lần đọc đầu tiên chuyển dữ liệu cũ từ 'market' sang.
 */
const VNE_HISTORY_SUB = 'history';
const VNE_HISTORY_KEEP = 20 * 365 * 86400;

function vneHistoryGet(string $key): ?array {
    $hist = vneCacheGet($key, VNE_HISTORY_KEEP, VNE_HISTORY_SUB);
    if (is_array($hist)) return $hist;
    $old = vneCacheGet($key, VNE_HISTORY_KEEP, 'market');
    if (!is_array($old)) return null;
    vneHistorySet($key, $old);
    return $old;
}

function vneHistorySet(string $key, array $hist): bool {
    return vneCacheSet($key, $hist, VNE_HISTORY_SUB, VNE_HISTORY_KEEP);
}

/** Có thể trả lời khách trước rồi làm tiếp không. Tác vụ định kỳ và phần đang chạy nền thì không cần. */
function vneCanRefreshInBackground(): bool {
    return empty($GLOBALS['vneInBackground'])
        && (function_exists('fastcgi_finish_request') || function_exists('litespeed_finish_request'));
}

/** Đóng kết nối với khách; phần mã phía sau chạy nền. */
function vneFinishResponse(): void {
    $GLOBALS['vneInBackground'] = true;
    ignore_user_abort(true);
    @set_time_limit(90);
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } elseif (function_exists('litespeed_finish_request')) {
        litespeed_finish_request();
    }
}

/** Tên tệp phản hồi đã dựng sẵn; đổi theo mỗi lần triển khai để không trả cấu trúc dữ liệu của mã cũ. */
function vneResponseCachePath(string $key): string {
    $build = (int)@filemtime(__DIR__ . '/../../build-info.txt');
    return vneCachePath("resp_{$key}_" . dechex($build), 'market');
}

function vneStoreResponse(string $key, $data): ?string {
    $json = json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) return null;
    $path = vneResponseCachePath($key);
    $tmp = $path . '.' . getmypid() . '.tmp';
    if (@file_put_contents($tmp, $json) !== false && !@rename($tmp, $path)) @unlink($tmp);
    return $json;
}

/**
 * Trả phản hồi JSON đã dựng sẵn ngay lập tức nếu chưa quá $maxStale giây, rồi mới làm mới ở phía sau khi quá $softTtl.
 * Chưa có bản nào đủ mới thì dựng tại chỗ. Header X-VNE-Cache cho biết: hit | stale | miss.
 */
function vneRespondCached(string $key, int $softTtl, int $maxStale, callable $builder): void {
    header('Content-Type: application/json; charset=utf-8');
    $path = vneResponseCachePath($key);
    clearstatcache(true, $path);
    $age = is_file($path) ? time() - (int)@filemtime($path) : PHP_INT_MAX;
    $body = $age <= $maxStale ? @file_get_contents($path) : false;

    if ($body !== false && $body !== '') {
        $lock = $age > $softTtl ? @fopen($path . '.lock', 'c') : false;
        $mine = $lock && flock($lock, LOCK_EX | LOCK_NB);
        if (!$mine || vneCanRefreshInBackground()) {
            header('X-VNE-Cache: ' . ($age > $softTtl ? 'stale' : 'hit'));
            header('X-VNE-Cache-Age: ' . $age);
            echo $body;
            if ($mine) {
                vneFinishResponse();
                try {
                    vneStoreResponse($key, $builder());
                } catch (\Throwable $e) {
                    error_log('[VNE feed] ' . $key . ': ' . $e->getMessage());
                }
            }
            exit;
        }
    }

    header('X-VNE-Cache: miss');
    $data = $builder();
    echo vneStoreResponse($key, $data) ?? '{"ok":false}';
    exit;
}

/**
 * Single-Flight Stale-While-Revalidate:
 * - Nếu cache còn hạn: trả về ngay.
 * - Nếu hết hạn: chỉ 1 worker giữ lock (LOCK_EX | LOCK_NB) đi rebuild;
 *   các request đồng thời khác nhận ngay dữ liệu stale cũ trong 0.5ms.
 * - Máy chủ PHP-FPM và bản cũ chưa quá $maxStale giây: chính người giữ lock cũng nhận bản cũ ngay,
 *   việc lấy bản mới chạy sau khi đã trả lời khách.
 */
function vneCacheGetOrBuild(string $key, int $ttlSeconds, callable $builder, string $sub = 'data') {
    $fresh = vneCacheGet($key, $ttlSeconds, $sub);
    if ($fresh !== null) {
        return $fresh;
    }

    $path = vneCachePath($key, $sub);
    $stale = null;
    $age = is_file($path) ? time() - (int)@filemtime($path) : PHP_INT_MAX;
    if (is_file($path)) {
        $raw = @file_get_contents($path);
        if ($raw !== false) {
            $decoded = json_decode($raw, true);
            $stale = (is_array($decoded) && array_key_exists('data', $decoded)) ? $decoded['data'] : $decoded;
        }
    }

    $lockPath = $path . '.lock';
    $lockFp = @fopen($lockPath, 'c');
    if ($lockFp && flock($lockFp, LOCK_EX | LOCK_NB)) {
        if ($stale !== null && $age <= max(600, 4 * $ttlSeconds) && vneCanRefreshInBackground()) {
            register_shutdown_function(static function () use ($lockFp, $builder, $key, $sub, $ttlSeconds): void {
                try {
                    vneFinishResponse();
                    $built = $builder();
                    if ($built !== null) vneCacheSet($key, $built, $sub, $ttlSeconds);
                } catch (\Throwable $e) {
                    error_log('[VNE cache] ' . $key . ': ' . $e->getMessage());
                } finally {
                    flock($lockFp, LOCK_UN);
                    fclose($lockFp);
                }
            });
            return $stale;
        }
        try {
            $built = $builder();
            if ($built !== null) {
                vneCacheSet($key, $built, $sub, $ttlSeconds);
                return $built;
            }
        } finally {
            flock($lockFp, LOCK_UN);
            fclose($lockFp);
        }
    } else {
        if ($lockFp) {
            fclose($lockFp);
        }
        if ($stale !== null) {
            return $stale;
        }
    }

    $built = $builder();
    if ($built !== null) {
        vneCacheSet($key, $built, $sub, $ttlSeconds);
    }
    return $built ?? $stale;
}

function vneCacheInvalidatePrefix(string $prefix, string $sub = 'data'): int {
    $dir = vneGetCacheDir($sub);
    $safePrefix = preg_replace('/[^a-zA-Z0-9_\-\.]/', '_', $prefix);
    $files = glob($dir . '/' . $safePrefix . '*.json') ?: [];
    $deleted = 0;
    foreach ($files as $file) {
        if (@unlink($file)) {
            $deleted++;
        }
    }
    if (vneApcuAvailable() && class_exists('APCUIterator')) {
        $esc = preg_quote("vne:{$sub}:{$prefix}", '/');
        foreach (new APCUIterator("/^{$esc}/") as $entry) {
            @apcu_delete($entry['key']);
        }
    }
    return $deleted;
}

/**
 * Đệm bộ đếm lượt xem bài viết (tránh Row-Level Lock khi hàng nghìn user đọc 1 bài cùng lúc).
 * Ghi gộp xuống MySQL mỗi $flushThreshold lượt hoặc mỗi $flushSeconds giây.
 */
function vneBufferPostView(PDO $pdo, int $postId, int $flushThreshold = 50, int $flushSeconds = 60): void {
    if ($postId <= 0) {
        return;
    }
    $dir = vneGetCacheDir('views');
    $file = $dir . '/post_' . $postId . '.cnt';
    $fp = @fopen($file, 'c+');
    if (!$fp) {
        return;
    }

    $shouldFlush = 0;
    if (flock($fp, LOCK_EX)) {
        $raw = trim((string)stream_get_contents($fp));
        $parts = $raw !== '' ? explode('|', $raw) : [0, time()];
        $count = ((int)($parts[0] ?? 0)) + 1;
        $lastFlush = (int)($parts[1] ?? time());
        $now = time();

        if ($count >= $flushThreshold || ($now - $lastFlush) >= $flushSeconds) {
            $shouldFlush = $count;
            $nextState = "0|{$now}";
        } else {
            $nextState = "{$count}|{$lastFlush}";
        }

        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, $nextState);
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);

    if ($shouldFlush > 0) {
        try {
            $pdo->prepare("UPDATE posts SET views = views + :delta WHERE id = :id")
                ->execute([':delta' => $shouldFlush, ':id' => $postId]);
        } catch (\Throwable $e) {
            error_log('[VNE Views Flush Error] ' . $e->getMessage());
        }
    }
}
