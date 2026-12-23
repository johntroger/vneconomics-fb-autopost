<?php
/**
 * KHÔI PHỤC CƠ SỞ DỮ LIỆU (chỉ dòng lệnh)
 *   php api/restore.php --list               liệt kê các bản sao lưu
 *   php api/restore.php --drill <tệp>        nạp thử vào bảng tạm, không đụng dữ liệu thật
 *   php api/restore.php --apply <tệp>        thay dữ liệu thật; tự sao lưu hiện trạng trước
 * <tệp> là tên trong thư mục vne-backups, hoặc "latest".
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/db_backup.php';
@set_time_limit(0);
umask(0077);

try {
    $mode = $argv[1] ?? '--list';
    $dir = vneBackupDir();
    $all = glob("{$dir}/db-*.sql.gz") ?: [];
    rsort($all);
    if ($mode === '--list') {
        foreach ($all as $f) printf("%s  %d KB\n", basename($f), intdiv(filesize($f), 1024));
        if (!$all) echo "Chưa có bản sao lưu nào.\n";
        exit;
    }
    if (!in_array($mode, ['--drill', '--apply'], true) || !isset($argv[2])) throw new RuntimeException('Dùng --list, --drill <tệp> hoặc --apply <tệp>.');
    $file = $argv[2] === 'latest' ? ($all[0] ?? '') : "{$dir}/" . basename($argv[2]);
    if ($file === '' || !is_file($file)) throw new RuntimeException('Không thấy tệp sao lưu.');
    $pdo = vneBackupConnect();
    if ($mode === '--apply') {
        vneBackupReadCounts($file);
        $before = "{$dir}/db-" . gmdate('Ymd-His') . '-truockhoiphuc.sql.gz';
        vneDumpDatabase($pdo, $before);
        echo 'Đã sao lưu hiện trạng: ' . basename($before) . "\n";
        $bad = vneRestoreDatabase($pdo, $file);
    } else {
        $bad = vneRestoreDrill($pdo, $file);
    }
    if ($bad) throw new RuntimeException('Số dòng không khớp: ' . implode('; ', $bad));
    echo ($mode === '--apply' ? 'Đã khôi phục từ ' : 'Nạp thử thành công ') . basename($file) . "\n";
} catch (\Throwable $e) {
    fwrite(STDERR, 'Lỗi: ' . $e->getMessage() . "\n");
    exit(1);
}
