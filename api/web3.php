<?php
/**
 * API công khai của Web3 Hub, chỉ đọc blockchain:
 *   GET ?action=nft&chain=ethereum|sepolia|base&contract=0x...&id=1 : đọc một token ERC-721
 *   GET ?action=mint&chain=sepolia|base|preprod&tx=...              : giao dịch này có đúc NFT không
 *   GET ?action=chains                                              : phí và nhịp khối của 6 mạng chính (đệm 5 phút)
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/nft_chain.php';

vneBootstrapApi();
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
$action = (string)($_GET['action'] ?? '');
$chain = (string)($_GET['chain'] ?? '');

if ($action === 'chains') {
    vneEnforceRateLimit('web3_chains', 40, 60);
    $data = vneCacheGetOrBuild('web3_hub_chains_v1', 300, 'vneHubChains', 'market');
    if ($data === null) vneJsonError('Chưa đọc được các mạng.', 503, 'RPC_UNAVAILABLE');
    vneJsonSuccess($data);
}

if ($action === 'nft') {
    vneEnforceRateLimit('web3_nft', 30, 60);
    $contract = strtolower(trim((string)($_GET['contract'] ?? '')));
    $id = trim((string)($_GET['id'] ?? ''));
    if (!isset(VNE_NFT_RPC[$chain])) vneJsonError('Mạng không được hỗ trợ.', 400, 'INVALID_CHAIN');
    if (!preg_match('/^0x[0-9a-f]{40}$/', $contract)) vneJsonError('Địa chỉ hợp đồng không hợp lệ.', 400, 'INVALID_CONTRACT');
    if (vneDecToWord($id) === null) vneJsonError('Token ID phải là số nguyên không âm.', 400, 'INVALID_TOKEN_ID');
    $key = "web3_nft_{$chain}_" . substr(hash('sha256', $contract . '|' . $id), 0, 24);
    $hit = vneCacheGet($key, 60, 'market');
    $r = is_array($hit) ? $hit : vneNftRead($chain, $contract, $id);
    if (!empty($r['error'])) vneJsonError('Các nút blockchain chưa trả lời.', 503, 'RPC_UNAVAILABLE');
    if (!is_array($hit) && $r['found']) vneCacheSet($key, $r, 'market', 60);
    vneJsonSuccess(['chain' => $chain, 'contract' => $contract, 'id' => $id] + $r);
}

if ($action === 'mint') {
    vneEnforceRateLimit('web3_mint', 60, 60);
    $tx = strtolower(trim((string)($_GET['tx'] ?? '')));
    if (!in_array($chain, ['sepolia', 'base', 'preprod'], true)) vneJsonError('Mạng không được hỗ trợ.', 400, 'INVALID_CHAIN');
    if (!vneTnValidTx($chain, $tx)) vneJsonError('Mã giao dịch không đúng định dạng của mạng này.', 400, 'INVALID_TX_HASH');
    $key = "web3_mint_{$chain}_" . preg_replace('/[^0-9a-f]/', '', $tx);
    $r = vneCacheGet($key, 8, 'market');
    if (!is_array($r)) {
        $r = $chain === 'preprod' ? vneNftMintAda($tx) : vneNftMintEvm($chain, $tx);
        if ($r['state'] !== 'rpc_error') vneCacheSet($key, $r, 'market', 10);
    }
    vneJsonSuccess(['chain' => $chain, 'tx' => $tx] + $r);
}

vneJsonError('Hành động không được hỗ trợ.', 400, 'INVALID_ACTION');
