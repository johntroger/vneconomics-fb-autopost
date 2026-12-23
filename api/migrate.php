<?php
/**
 * THAY ĐỔI CƠ SỞ DỮ LIỆU (chỉ dòng lệnh)
 *   php api/migrate.php              xem tệp nào đã có, tệp nào còn thiếu; không ghi gì
 *   php api/migrate.php --baseline   ghi nhận các tệp đã có đủ trong cơ sở dữ liệu
 *   php api/migrate.php --apply      sao lưu, rồi chạy các tệp còn thiếu theo thứ tự
 * Thêm --only=018 để chỉ chạy một tệp.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/db_backup.php';
require_once __DIR__ . '/core/migrations.php';
require_once __DIR__ . '/core/profile_identity.php';
@set_time_limit(0);
umask(0077);

try {
    $args = array_slice($argv, 1);
    $only = null;
    foreach ($args as $i => $a) {
        if (str_starts_with($a, '--only=')) {
            $only = substr($a, 7);
            unset($args[$i]);
        }
    }
    $mode = array_values($args)[0] ?? '--status';
    if (!in_array($mode, ['--status', '--baseline', '--apply'], true)) throw new RuntimeException('Dùng --status, --baseline hoặc --apply.');

    $pdo = vneBackupConnect();
    $status = vneMigrationStatus($pdo, dirname(__DIR__) . '/migrations');
    if (!$status) throw new RuntimeException('Không thấy tệp nào trong thư mục migrations.');
    $labels = ['recorded' => 'đã ghi nhận', 'present' => 'đã có, chưa ghi nhận', 'pending' => 'CÒN THIẾU'];
    $backedUp = false;
    foreach ($status as $name => $s) {
        if ($only !== null && !str_starts_with($name, $only)) continue;
        $note = '';
        if ($mode !== '--status' && $s['state'] === 'present') {
            vneRecordMigration($pdo, $name);
            $note = ' -> vừa ghi nhận';
        } elseif ($mode === '--apply' && $s['state'] === 'pending') {
            if (!$backedUp) {
                $file = vneBackupDir() . '/db-' . gmdate('Ymd-His') . '-truocthaydoi.sql.gz';
                vneDumpDatabase($pdo, $file);
                echo 'Đã sao lưu: ' . basename($file) . "\n";
                $backedUp = true;
            }
            $note = ' -> đã chạy ' . vneApplyMigration($pdo, $name, $s['steps']) . ' lệnh';
            // Cột mới mang giá trị mặc định là công khai, còn lựa chọn thật của người dùng đang nằm trong tệp JSON
            if (in_array('vne_public_profiles.is_public', $s['missing'], true)) {
                $note .= ', chép ' . vneCopyProfilesFromJson($pdo) . ' hồ sơ';
            }
        }
        echo str_pad($name, 42) . $labels[$s['state']] . ($s['missing'] ? ' (' . implode(', ', $s['missing']) . ')' : '') . $note . "\n";
    }
} catch (\Throwable $e) {
    fwrite(STDERR, 'Lỗi: ' . $e->getMessage() . "\n");
    exit(1);
}
