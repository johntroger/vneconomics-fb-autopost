<?php
/**
 * TÌNH TRẠNG HỆ THỐNG
 * 200: trang phục vụ được. 503: mất kết nối cơ sở dữ liệu.
 * status = degraded khi tác vụ làm mới dữ liệu hoặc sao lưu bị trễ.
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();
header('Cache-Control: no-store');

$dbOk = false;
try {
    $dbOk = (bool)getDbConnection()?->query('SELECT 1')->fetchColumn();
} catch (\Throwable $e) {
    error_log('[VNE Health] ' . $e->getMessage());
}

$age = static function (string $job): ?int {
    $at = vneOpsReadJson($job . '.json')['at'] ?? null;
    return is_int($at) ? intdiv(time() - $at, 60) : null;
};
$warm = $age('warm');
$backup = $age('backup');
$degraded = $warm === null || $warm > 20 || $backup === null || $backup > 26 * 60;

$report = [
    'service'            => 'vneconomics-api',
    'status'             => !$dbOk ? 'down' : ($degraded ? 'degraded' : 'ok'),
    'php_version'        => PHP_VERSION,
    'db_status'          => $dbOk ? 'connected' : 'disconnected',
    'data_refresh_min'   => $warm,
    'last_backup_min'    => $backup,
    'timestamp'          => gmdate('c'),
];
if (!$dbOk) {
    vneJsonError('Mất kết nối cơ sở dữ liệu.', 503, 'DB_DOWN', $report);
}
vneJsonSuccess($report);
