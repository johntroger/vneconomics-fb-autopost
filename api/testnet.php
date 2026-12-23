<?php
/**
 * API công khai cho trang /mo-phong/testnet-swap/ (chỉ đọc, chỉ mạng thử).
 *   GET ?action=status                      : khối mới nhất, phí, giao dịch mẫu của 6 mạng (đệm 45 giây)
 *   GET ?action=tx&chain=base&tx=0x...      : đọc một giao dịch
 *   GET ?action=verify&chain=&tx=&code=     : đọc và chấm theo mã trong số lẻ
 * Cộng điểm cho tài khoản đăng nhập nằm ở api/game.php (action testnet_swap), nơi máy chủ tự chấm lại.
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/testnet_chain.php';

vneBootstrapApi();
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

$action = (string)($_GET['action'] ?? 'status');
if ($action === 'status') {
    vneEnforceRateLimit('testnet_status', 60, 60);
    $data = vneCacheGetOrBuild('testnet_status_v1', 45, 'vneTnStatus', 'market');
    if ($data === null) vneJsonError('Chưa đọc được các mạng thử.', 503, 'RPC_UNAVAILABLE');
    vneJsonSuccess($data);
}

if ($action === 'tx' || $action === 'verify') {
    vneEnforceRateLimit('testnet_tx', 40, 60);
    $chain = (string)($_GET['chain'] ?? '');
    $tx = strtolower(trim((string)($_GET['tx'] ?? '')));
    if (!isset(VNE_TN_CHAINS[$chain])) vneJsonError('Mạng không được hỗ trợ.', 400, 'INVALID_CHAIN');
    if (!vneTnValidTx($chain, $tx)) vneJsonError('Mã giao dịch không đúng định dạng của mạng này.', 400, 'INVALID_TX_HASH');
    $t = vneTnReadTx($chain, $tx);
    $out = ['chain' => $chain, 'hash' => $tx, 'tx' => $t];
    if ($action === 'verify') $out['verdict'] = vneTnJudge($chain, $t, (int)($_GET['code'] ?? 0));
    vneJsonSuccess($out);
}

vneJsonError('Hành động không được hỗ trợ.', 400, 'INVALID_ACTION');
