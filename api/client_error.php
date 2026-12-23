<?php
/**
 * NHẬN LỖI TỪ TRÌNH DUYỆT (src/core/utils/errorReporter.ts)
 * Không lưu IP, tài khoản hay trình duyệt của khách.
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    vneJsonError('Chỉ nhận POST.', 405, 'METHOD_NOT_ALLOWED');
}
vneEnforceRateLimit('client_error', 20, 300);

$host = strtolower((string)parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
$from = strtolower((string)parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? ''), PHP_URL_HOST));
$raw = (string)file_get_contents('php://input', false, null, 0, 8192);
$body = json_decode($raw, true);
if ($from === '' || $from !== $host || !is_array($body) || !is_string($body['message'] ?? null)) {
    vneJsonError('Dữ liệu không hợp lệ.', 400);
}

$text = static fn(string $k): string => is_string($body[$k] ?? null) ? $body[$k] : '';
vneOpsRecordError('client', $text('message'), $text('where'), $text('path'));
http_response_code(204);
