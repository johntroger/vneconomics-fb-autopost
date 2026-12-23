<?php
/**
 * SAO LƯU HẰNG NGÀY (tác vụ định kỳ Plesk: php api/backup.php)
 * Lưu cơ sở dữ liệu và dữ liệu chỉ có trên máy chủ vào thư mục vne-backups ngoài thư mục web,
 * rồi nạp thử bản vừa tạo vào bảng tạm để chắc chắn khôi phục được.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/db_backup.php';
@set_time_limit(0);
@ini_set('memory_limit', '512M');
umask(0077);

$started = microtime(true);
try {
    $dir = vneBackupDir();
    $stamp = gmdate('Ymd-His');
    $db = "{$dir}/db-{$stamp}.sql.gz";
    $pdo = vneBackupConnect();
    $counts = vneDumpDatabase($pdo, $db);
    if (!$counts) throw new RuntimeException('Cơ sở dữ liệu không có bảng nào.');
    $bad = vneRestoreDrill($pdo, $db);
    if ($bad) throw new RuntimeException('Nạp thử không khớp: ' . implode('; ', $bad));
    $zip = "{$dir}/files-{$stamp}.zip";
    $files = vneBackupFiles($zip);
    $removed = vneBackupPrune($dir);
    $info = [
        'tables' => count($counts), 'rows' => array_sum($counts), 'dbKB' => intdiv(filesize($db), 1024),
        'files' => $files['files'], 'filesSkipped' => $files['skipped'], 'filesKB' => intdiv(filesize($zip), 1024),
        'removed' => $removed, 'seconds' => round(microtime(true) - $started, 1),
    ];
    vneOpsMark('backup', $info);
    echo json_encode(['ok' => true, 'restoreTested' => true, 'dir' => basename($dir)] + $info, JSON_UNESCAPED_UNICODE) . "\n";
} catch (\Throwable $e) {
    vneOpsUpdateJson('backup_error.json', static fn() => ['at' => time(), 'message' => $e->getMessage()]);
    fwrite(STDERR, 'Sao lưu VNEconomics bị lỗi: ' . $e->getMessage() . "\n");
    exit(1);
}
