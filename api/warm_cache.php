<?php
/**
 * LÀM NÓNG BỘ NHỚ ĐỆM DỮ LIỆU THỊ TRƯỜNG
 * Chạy theo lịch 5 phút một lần để khách không phải chờ máy chủ gọi nguồn bên ngoài.
 *   - Dòng lệnh / tác vụ định kỳ Plesk: php api/warm_cache.php
 *   - Web: cần header X-Cron-Secret đúng với security.cron_secret trong config.php
 * Mỗi nguồn vẫn giữ thời hạn đệm riêng, nên chạy dày không làm tăng số lần gọi nguồn quá hạn đó.
 */

define('VNE_FEED_WARM', true);
$_GET = [];
require_once __DIR__ . '/market_feed.php';

$isCli = PHP_SAPI === 'cli';
if (!$isCli) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $secret = trim((string)(getVneConfig()['security']['cron_secret'] ?? ''));
    if ($secret === '' || str_starts_with($secret, 'THAY_BANG') || !hash_equals($secret, (string)($_SERVER['HTTP_X_CRON_SECRET'] ?? ''))) {
        vneJsonError('Không có quyền.', 403, 'FORBIDDEN');
    }
}

$GLOBALS['vneInBackground'] = true;
ignore_user_abort(true);
@set_time_limit(280);
@ini_set('memory_limit', '512M');

$lock = @fopen(vneCachePath('warm_cache', 'market') . '.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
    echo json_encode(['ok' => true, 'skipped' => 'running']) . "\n";
    exit;
}

/** Lịch sử mặc định của các trang: đệm trong từng module, không có phản hồi dựng sẵn. */
const VNE_WARM_HISTORIES = [
    ['stock_history', ['symbol' => 'VNINDEX', 'range' => '3m']],
    ['stock_history', ['symbol' => 'VNINDEX', 'range' => '1y']],
    ['gold_history', ['days' => 30]],
    ['gold_history', ['days' => 365]],
    ['crypto_history', ['symbol' => 'BTC', 'range' => '7d', 'id' => 'bitcoin']],
    ['fx_history', ['code' => 'USD', 'days' => 30]],
    ['commodity_history', ['symbol' => 'BZ=F', 'range' => '1y']],
    ['world_history', ['symbol' => '^GSPC', 'range' => '1y']],
    ['silver_history', ['days' => 90]],
    ['defi_chain_history', ['chain' => 'Ethereum']],
];

$started = microtime(true);
$slow = [];
$failed = [];
$skipped = 0;
$done = 0;

// Ưu tiên dựng những phản hồi chưa có tệp (miss, ví dụ ngay sau khi deploy mới) hoặc đã quá hạn hơn trước
$swrJobs = [];
$nowTs = time();
foreach (VNE_FEED_SWR as $feedName => [$softTtl, $maxStale]) {
    $respPath = vneResponseCachePath('feed_' . $feedName);
    clearstatcache(true, $respPath);
    $age = is_file($respPath) ? ($nowTs - (int)@filemtime($respPath)) : PHP_INT_MAX;
    if ($age < $softTtl) {
        $skipped++;
        continue;
    }
    $swrJobs[] = [$feedName, null, $age === PHP_INT_MAX ? 1e9 : ($age / max(1, $softTtl))];
}
usort($swrJobs, static fn($a, $b) => $b[2] <=> $a[2]);

$jobs = array_merge(
    array_map(static fn($j) => [$j[0], $j[1]], $swrJobs),
    VNE_WARM_HISTORIES
);
foreach ($jobs as [$feed, $params]) {
    if (microtime(true) - $started > 240) {
        $failed[] = $feed . ': hết giờ';
        continue;
    }
    $t = microtime(true);
    try {
        $data = vneBuildMarketFeed($feed, $params ?? []);
        if ($data === null) {
            $failed[] = $feed;
        } else {
            if ($params === null) vneStoreResponse('feed_' . $feed, $data);
            $done++;
        }
    } catch (\Throwable $e) {
        $failed[] = $feed . ': ' . $e->getMessage();
    }
    $ms = (int)round((microtime(true) - $t) * 1000);
    if ($ms > 1000) $slow[$feed] = $ms;
}

// Nguồn nào hỏng liên tục từ lúc nào, để ops_check.php cảnh báo khi kéo dài
$previous = vneOpsReadJson('warm.json')['failingSince'] ?? [];
$failingSince = [];
foreach ($failed as $item) {
    $name = explode(':', $item)[0];
    $failingSince[$name] = $previous[$name] ?? time();
}
vneOpsMark('warm', ['done' => $done, 'skippedFresh' => $skipped, 'failingSince' => $failingSince]);

flock($lock, LOCK_UN);
echo json_encode(['ok' => true, 'done' => $done, 'skippedFresh' => $skipped, 'failed' => $failed, 'slowMs' => $slow, 'seconds' => round(microtime(true) - $started, 1)], JSON_UNESCAPED_UNICODE) . "\n";
