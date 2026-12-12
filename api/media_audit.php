<?php
/**
 * KIỂM TOÁN & DỌN DẸP ẢNH THỪA TRÊN MÁY CHỦ (ADMIN-ONLY)
 * - GET /api/media_audit.php : Quét chỉ đọc (dry-run), đối chiếu toàn bộ DB MySQL + JSON + JS bundle.
 * - POST /api/media_audit.php : Xóa các ảnh thừa đã xác minh (?mode=thumbs|orphans|all_unused).
 */

require_once __DIR__ . '/core/bootstrap.php';

$isCli = (php_sapi_name() === 'cli' || defined('STDIN'));
if (!$isCli) {
    vneBootstrapApi();
    vneVerifyAdminAccess();
}
@set_time_limit(120);

$pdo = getDbConnection();
$rootDir = dirname(__DIR__);

/**
 * Trích xuất mọi đường dẫn /wp-content/uploads/... hoặc /uploads/... từ một chuỗi bất kỳ.
 */
function vneExtractMediaPaths(string $text, array &$refMap): void {
    if ($text === '') {
        return;
    }
    $clean = str_replace(['\\/', '\\u002F', '\\u002f'], '/', $text);
    if (preg_match_all('#/(?:wp-content/uploads|uploads)/[^\s"\'<>\\\\)\\]]+#i', $clean, $matches)) {
        foreach ($matches[0] as $rawPath) {
            $path = strtok($rawPath, '?#');
            if ($path === false || $path === '') {
                continue;
            }
            $decoded = rawurldecode($path);
            $refMap[strtolower($path)] = true;
            $refMap[strtolower($decoded)] = true;
        }
    }
}

/**
 * Gom toàn bộ tập đường dẫn ảnh đang được sử dụng từ MySQL + file tĩnh trên host.
 */
function vneCollectReferencedMedia(?PDO $pdo, string $rootDir): array {
    $refs = [];

    if ($pdo) {
        $queries = [
            "SELECT featured_image AS c1, content_html AS c2 FROM posts",
            "SELECT cover_image AS c1, description_html AS c2 FROM products",
            "SELECT cover_image AS c1, description_html AS c2 FROM courses",
            "SELECT cover_image AS c1, payload_json AS c2 FROM tech_products",
            "SELECT avatar_url AS c1, '' AS c2 FROM user_profiles",
            "SELECT featured_image_url AS c1, '' AS c2 FROM social_post_queue",
        ];
        foreach ($queries as $sql) {
            try {
                $stmt = $pdo->query($sql);
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    vneExtractMediaPaths((string)($row['c1'] ?? ''), $refs);
                    vneExtractMediaPaths((string)($row['c2'] ?? ''), $refs);
                }
            } catch (\Throwable $e) {
                // Bỏ qua nếu bảng chưa tồn tại
            }
        }
    }

    // Quét các file chỉ mục & nội dung tĩnh trên máy chủ
    $singleFiles = [
        $rootDir . '/seo-index.json',
        $rootDir . '/tech-seo-index.json',
        $rootDir . '/skills-seo-index.json',
        $rootDir . '/data/article-quizzes.json',
    ];
    foreach ($singleFiles as $f) {
        if (is_file($f)) {
            $raw = @file_get_contents($f);
            if ($raw !== false) {
                vneExtractMediaPaths($raw, $refs);
            }
        }
    }

    $contentDirs = [
        $rootDir . '/posts-content',
        $rootDir . '/products-content',
        $rootDir . '/courses-content',
        $rootDir . '/course-lessons',
        $rootDir . '/pages-content',
        $rootDir . '/glossary-content',
        $rootDir . '/assets',
    ];
    foreach ($contentDirs as $dir) {
        if (!is_dir($dir)) {
            continue;
        }
        $files = array_merge(@glob($dir . '/*.json') ?: [], @glob($dir . '/*.js') ?: []);
        foreach ($files as $f) {
            if (!is_file($f)) {
                continue;
            }
            $raw = @file_get_contents($f);
            if ($raw !== false) {
                vneExtractMediaPaths($raw, $refs);
            }
        }
    }

    return $refs;
}

/**
 * Quét toàn bộ file ảnh trong wp-content/uploads và uploads.
 */
function vneScanServerMedia(string $rootDir, array $refs): array {
    $scanRoots = [
        ['dir' => $rootDir . '/wp-content/uploads', 'prefix' => '/wp-content/uploads'],
        ['dir' => $rootDir . '/uploads', 'prefix' => '/uploads'],
    ];
    $imageExts = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif'];

    $stats = [
        'total_files' => 0,
        'total_bytes' => 0,
        'used_files' => 0,
        'used_bytes' => 0,
        'unused_thumb_files' => 0,
        'unused_thumb_bytes' => 0,
        'unused_orphan_files' => 0,
        'unused_orphan_bytes' => 0,
    ];
    $byBucket = [];
    $unusedThumbs = [];
    $unusedOrphans = [];

    foreach ($scanRoots as $cfg) {
        if (!is_dir($cfg['dir'])) {
            continue;
        }
        try {
            $it = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($cfg['dir'], FilesystemIterator::SKIP_DOTS),
                RecursiveIteratorIterator::LEAVES_ONLY,
                RecursiveIteratorIterator::CATCH_GET_CHILD
            );
            foreach ($it as $fileInfo) {
                try {
                    if (!$fileInfo->isFile()) {
                        continue;
                    }
                    $ext = strtolower($fileInfo->getExtension());
                    if (!in_array($ext, $imageExts, true)) {
                        continue;
                    }
                    $fullPath = $fileInfo->getPathname();
                    $relPath = str_replace('\\', '/', substr($fullPath, strlen($cfg['dir'])));
                    $urlPath = $cfg['prefix'] . $relPath;
                    $size = (int)$fileInfo->getSize();

                    $stats['total_files']++;
                    $stats['total_bytes'] += $size;

                    $bucket = $cfg['prefix'] === '/uploads'
                        ? 'uploads'
                        : (explode('/', ltrim($relPath, '/'))[0] ?: 'wp-other');
                    if (!isset($byBucket[$bucket])) {
                        $byBucket[$bucket] = ['used_bytes' => 0, 'unused_bytes' => 0, 'used_files' => 0, 'unused_files' => 0];
                    }

                    $isUsed = isset($refs[strtolower($urlPath)]);
                    if ($isUsed) {
                        $stats['used_files']++;
                        $stats['used_bytes'] += $size;
                        $byBucket[$bucket]['used_files']++;
                        $byBucket[$bucket]['used_bytes'] += $size;
                        continue;
                    }

                    $byBucket[$bucket]['unused_files']++;
                    $byBucket[$bucket]['unused_bytes'] += $size;

                    $isThumb = (bool)preg_match('/(?:-\d{2,4}x\d{2,4}|-scaled)\.[^.]+$/i', $relPath);
                    $entry = [
                        'url' => $urlPath,
                        'full_path' => $fullPath,
                        'size' => $size,
                        'type' => $isThumb ? 'thumb' : 'orphan',
                    ];

                    if ($isThumb) {
                        $stats['unused_thumb_files']++;
                        $stats['unused_thumb_bytes'] += $size;
                        $unusedThumbs[] = $entry;
                    } else {
                        $stats['unused_orphan_files']++;
                        $stats['unused_orphan_bytes'] += $size;
                        $unusedOrphans[] = $entry;
                    }
                } catch (\Throwable $e) {
                    continue;
                }
            }
        } catch (\Throwable $e) {
            continue;
        }
    }

    usort($unusedThumbs, static fn($a, $b) => $b['size'] <=> $a['size']);
    usort($unusedOrphans, static fn($a, $b) => $b['size'] <=> $a['size']);

    return [
        'stats' => $stats,
        'by_bucket' => $byBucket,
        'unused_thumbs' => $unusedThumbs,
        'unused_orphans' => $unusedOrphans,
    ];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$cliMode = '';
if ($isCli) {
    foreach ($argv ?? [] as $arg) {
        if (str_starts_with((string)$arg, '--mode=')) {
            $cliMode = substr((string)$arg, 7);
        }
    }
    $method = $cliMode !== '' ? 'POST' : 'GET';
}

$refs = vneCollectReferencedMedia($pdo, $rootDir);
$scan = vneScanServerMedia($rootDir, $refs);

if ($method === 'GET') {
    $stripPath = static fn(array $item) => [
        'url' => $item['url'],
        'size' => $item['size'],
        'type' => $item['type'],
    ];

    vneJsonSuccess([
        'referenced_urls_count' => count($refs),
        'stats' => $scan['stats'],
        'by_bucket' => $scan['by_bucket'],
        'sample_unused_thumbs' => array_map($stripPath, array_slice($scan['unused_thumbs'], 0, 30)),
        'sample_unused_orphans' => array_map($stripPath, array_slice($scan['unused_orphans'], 0, 30)),
    ]);
}

if ($method === 'POST') {
    $body = $isCli ? ['mode' => $cliMode] : vneReadJsonBody();
    $mode = (string)($body['mode'] ?? '');
    if (!in_array($mode, ['thumbs', 'orphans', 'all_unused'], true)) {
        vneJsonError('Tham số mode phải là thumbs, orphans hoặc all_unused.', 400, 'INVALID_MODE');
    }

    $targets = [];
    if ($mode === 'thumbs' || $mode === 'all_unused') {
        $targets = array_merge($targets, $scan['unused_thumbs']);
    }
    if ($mode === 'orphans' || $mode === 'all_unused') {
        $targets = array_merge($targets, $scan['unused_orphans']);
    }

    $deletedFiles = 0;
    $freedBytes = 0;
    $failedFiles = 0;

    foreach ($targets as $item) {
        $path = $item['full_path'];
        if (is_file($path) && @unlink($path)) {
            $deletedFiles++;
            $freedBytes += (int)$item['size'];
        } else {
            $failedFiles++;
        }
    }

    vneJsonSuccess([
        'mode' => $mode,
        'deleted_files' => $deletedFiles,
        'freed_bytes' => $freedBytes,
        'freed_mb' => round($freedBytes / 1048576, 2),
        'failed_files' => $failedFiles,
    ]);
}

vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
