<?php
/**
 * Đọc NFT thật trên blockchain cho Web3 Hub (/web3-hub/) và trang xác thực (/verify/<mã>). Chỉ đọc, không cần khóa API.
 *   - EVM: eth_call với danh sách hàm cố định, trả nguyên dữ liệu hex; trình duyệt tự giải mã.
 *   - Cardano Preprod: Koios tx_info (tài sản đúc, metadata nhãn 721).
 */

require_once __DIR__ . '/testnet_chain.php';

const VNE_NFT_RPC = [
    'ethereum' => ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org', 'https://1rpc.io/eth'],
    'sepolia'  => VNE_TN_CHAINS['sepolia']['rpc'],
    'base'     => VNE_TN_CHAINS['base']['rpc'],
];
/** Hợp đồng ở mạng chính dùng cho bảng so sánh chuỗi. */
const VNE_HUB_MAINNETS = [
    'ethereum'  => ['rpc' => ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org'], 'price' => 'coingecko:ethereum'],
    'base'      => ['rpc' => ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'], 'price' => 'coingecko:ethereum'],
    'arbitrum'  => ['rpc' => ['https://arbitrum-one-rpc.publicnode.com', 'https://arb1.arbitrum.io/rpc'], 'price' => 'coingecko:ethereum'],
    'polygon'   => ['rpc' => ['https://polygon-bor-rpc.publicnode.com', 'https://polygon.drpc.org'], 'price' => 'coingecko:polygon-ecosystem-token'],
    'bnb'       => ['rpc' => ['https://bsc-rpc.publicnode.com', 'https://bsc.drpc.org'], 'price' => 'coingecko:binancecoin'],
    'avalanche' => ['rpc' => ['https://avalanche-c-chain-rpc.publicnode.com', 'https://api.avax.network/ext/bc/C/rpc'], 'price' => 'coingecko:avalanche-2'],
];
const VNE_TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

/** Số nguyên thập phân dạng chuỗi (tối đa 78 chữ số) => 64 ký tự hex. Không cần GMP. */
function vneDecToWord(string $dec): ?string {
    if (!preg_match('/^\d{1,78}$/', $dec)) return null;
    $digits = array_map('intval', str_split($dec));
    $hex = '';
    while ($digits) {
        $rem = 0;
        $next = [];
        foreach ($digits as $d) {
            $cur = $rem * 10 + $d;
            $q = intdiv($cur, 16);
            $rem = $cur % 16;
            if ($next || $q > 0) $next[] = $q;
        }
        $hex = dechex($rem) . $hex;
        $digits = $next;
    }
    return strlen($hex) > 64 ? null : str_pad($hex, 64, '0', STR_PAD_LEFT);
}

/** Phân biệt "hợp đồng từ chối" (revert) với "nút hỏng". Trả về ['ok'=>bool,'hex'=>?string] hoặc null khi nút hỏng. */
function vneNftCallResult(?string $raw): ?array {
    $j = vneDefiDecode($raw);
    if (!is_array($j)) return null;
    if (is_string($j['result'] ?? null)) return ['ok' => true, 'hex' => $j['result']];
    $e = $j['error'] ?? null;
    if (is_array($e) && ((int)($e['code'] ?? 0) === 3 || stripos((string)($e['message'] ?? ''), 'revert') !== false || stripos((string)($e['message'] ?? ''), 'invalid opcode') !== false)) {
        return ['ok' => false, 'hex' => null];
    }
    return null;
}

/** Đọc một token ERC-721. ['error'=>'rpc'] khi mọi nút hỏng; found=false khi token không tồn tại. */
function vneNftRead(string $chain, string $contract, string $id): array {
    $w = vneDecToWord($id);
    if ($w === null) return ['found' => false];
    $calls = [
        'owner' => '0x6352211e' . $w,
        'uri' => '0xc87b56dd' . $w,
        'cert' => '0x663b3e22' . $w,
        'name' => '0x06fdde03',
        'symbol' => '0x95d89b41',
        'is721' => '0x01ffc9a7' . str_pad('80ac58cd', 64, '0'),
        'is1155' => '0x01ffc9a7' . str_pad('d9b67a26', 64, '0'),
        'royalty' => '0x2a55205a' . $w . vneDecToWord('10000'),
        'locked' => '0xb45a3c0e' . $w,
    ];
    foreach (VNE_NFT_RPC[$chain] as $url) {
        $reqs = [];
        foreach ($calls as $k => $data) $reqs[$k] = ['url' => $url, 'post' => vneTnRpcBody('eth_call', [['to' => $contract, 'data' => $data], 'latest'])];
        $reqs['block'] = ['url' => $url, 'post' => vneTnRpcBody('eth_blockNumber', [])];
        $reqs['code'] = ['url' => $url, 'post' => vneTnRpcBody('eth_getCode', [$contract, 'latest'])];
        $raw = vneDefiFetchMany($reqs, 10);
        $res = array_map('vneNftCallResult', $raw);
        // Ba lời gọi quyết định kết luận phải có câu trả lời rõ ràng, nếu không thì thử nút khác
        if ($res['owner'] === null || $res['uri'] === null || $res['code'] === null) continue;
        if (in_array($res['code']['hex'], ['0x', null], true)) return ['found' => false, 'noContract' => true];
        $out = ['found' => $res['owner']['ok'] && strlen((string)$res['owner']['hex']) === 66 || $res['uri']['ok'] && strlen((string)$res['uri']['hex']) > 66];
        foreach (array_keys($calls) as $k) {
            $h = $res[$k]['hex'] ?? null;
            $out[$k] = is_string($h) && strlen($h) <= 600000 ? $h : null;
        }
        $out['block'] = vneTnHexInt($res['block']['hex'] ?? null);
        return $out;
    }
    return ['found' => false, 'error' => 'rpc'];
}

/** Biên nhận của giao dịch đúc: tìm sự kiện Transfer từ địa chỉ 0 của ERC-721. Hàm thuần. */
function vneNftFindMint(array $receipt): ?array {
    foreach (($receipt['logs'] ?? []) as $l) {
        $t = $l['topics'] ?? [];
        if (count($t) === 4 && strtolower((string)$t[0]) === VNE_TRANSFER_TOPIC && trim(substr((string)$t[1], 2), '0') === '') {
            $id = vneTnHexInt($t[3]);
            return ['contract' => strtolower((string)($l['address'] ?? '')), 'tokenId' => $id !== null ? (string)$id : null, 'to' => '0x' . strtolower(substr((string)$t[2], -40))];
        }
    }
    return null;
}

/** state: rpc_error | not_found | pending | reverted | not_mint | minted */
function vneNftMintEvm(string $chain, string $tx): array {
    $answered = false;
    foreach (VNE_NFT_RPC[$chain] as $url) {
        $r = vneTnRpcMany($url, ['tx' => ['eth_getTransactionByHash', [$tx]], 'rc' => ['eth_getTransactionReceipt', [$tx]]]);
        if ($r === null) continue;
        $answered = true;
        if (!is_array($r['tx'])) continue;
        if (!is_array($r['rc'])) return ['state' => 'pending'];
        if (($r['rc']['status'] ?? '') !== '0x1') return ['state' => 'reverted'];
        $m = vneNftFindMint($r['rc']);
        return $m ? ['state' => 'minted'] + $m + ['block' => vneTnHexInt($r['rc']['blockNumber'] ?? null), 'gasUsed' => vneTnHexInt($r['rc']['gasUsed'] ?? null)] : ['state' => 'not_mint'];
    }
    return ['state' => $answered ? 'not_found' : 'rpc_error'];
}

/** Rút phần cần hiển thị từ tx_info của Koios. Hàm thuần. */
function vneNftParseAda(array $t): array {
    $minted = [];
    foreach (($t['assets_minted'] ?? []) as $a) {
        if (!is_array($a) || (int)($a['quantity'] ?? 0) <= 0) continue;
        $minted[] = ['policy' => (string)($a['policy_id'] ?? ''), 'name' => (string)($a['asset_name'] ?? ''), 'fingerprint' => (string)($a['fingerprint'] ?? ''), 'quantity' => (string)$a['quantity']];
        if (count($minted) >= 10) break;
    }
    if (!$minted) return ['state' => 'not_mint'];
    $md = $t['metadata']['721'] ?? null;
    if (is_array($md) && strlen((string)json_encode($md)) > 20000) $md = null;
    return [
        'state' => 'minted',
        'minted' => $minted,
        'metadata' => $md,
        'to' => (string)($t['outputs'][0]['payment_addr']['bech32'] ?? ''),
        'block' => isset($t['block_height']) ? (int)$t['block_height'] : null,
        'time' => isset($t['tx_timestamp']) ? (int)$t['tx_timestamp'] : null,
        'feeLovelace' => (string)($t['fee'] ?? '0'),
    ];
}

function vneNftMintAda(string $tx): array {
    $body = json_encode(['_tx_hashes' => [$tx], '_inputs' => false, '_metadata' => true, '_assets' => true]);
    $info = vneDefiDecode(vneDefiFetchMany(['i' => ['url' => VNE_TN_KOIOS . '/tx_info', 'post' => $body]], 12)['i']);
    if ($info === null) return ['state' => 'rpc_error'];
    if (!is_array($info[0] ?? null)) return ['state' => 'not_found'];
    $out = vneNftParseAda($info[0]);
    if ($out['state'] === 'minted') {
        $a = $out['minted'][0];
        $own = vneDefiDecode(vneDefiFetchMany(['o' => VNE_TN_KOIOS . '/asset_nft_address?_asset_policy=' . rawurlencode($a['policy']) . '&_asset_name=' . rawurlencode($a['name'])], 8)['o']);
        $out['owner'] = is_string($own[0]['payment_address'] ?? null) ? $own[0]['payment_address'] : null;
    }
    return $out;
}

/**
 * Giao dịch có thật sự đúc NFT về ví $owner không. Trả hợp đồng và token đọc từ chuỗi, hoặc null khi chưa xác minh được.
 */
function vneNftVerifyMint(string $family, string $network, string $tx, string $owner): ?array {
    $chain = $family === 'cardano' ? 'preprod' : (stripos($network, 'base') !== false ? 'base' : 'sepolia');
    $tx = strtolower(trim($tx));
    if ($owner === '' || !vneTnValidTx($chain, $tx)) return null;
    if ($chain === 'preprod') {
        $m = vneNftMintAda($tx);
        $holder = $m['owner'] ?? $m['to'] ?? '';
        if ($m['state'] !== 'minted' || $holder !== $owner) return null;
        return ['contract' => $m['minted'][0]['policy'], 'tokenId' => $m['minted'][0]['name']];
    }
    $m = vneNftMintEvm($chain, $tx);
    if ($m['state'] !== 'minted' || $m['tokenId'] === null || $m['to'] !== strtolower($owner)) return null;
    return ['contract' => $m['contract'], 'tokenId' => $m['tokenId']];
}

/** Phí và nhịp khối của 6 mạng chính, kèm giá coin để quy ra USD. */
function vneHubChains(): ?array {
    $reqs = ['price' => 'https://coins.llama.fi/prices/current/coingecko:ethereum,coingecko:polygon-ecosystem-token,coingecko:binancecoin,coingecko:avalanche-2,coingecko:solana,coingecko:cardano'];
    $rows = [];
    $prices = [];
    for ($round = 0; $round < 2; $round++) {
        foreach (VNE_HUB_MAINNETS as $id => $c) {
            if (isset($rows[$id])) continue;
            $reqs["$id|g"] = ['url' => $c['rpc'][$round], 'post' => vneTnRpcBody('eth_gasPrice', [])];
            $reqs["$id|b"] = ['url' => $c['rpc'][$round], 'post' => vneTnRpcBody('eth_getBlockByNumber', ['latest', false])];
        }
        if (!$reqs) break;
        $raw = vneDefiFetchMany($reqs, 8);
        if (isset($raw['price'])) $prices = vneDefiDecode($raw['price'])['coins'] ?? [];
        $old = [];
        foreach (VNE_HUB_MAINNETS as $id => $c) {
            $gas = vneTnHexInt(vneDefiDecode($raw["$id|g"] ?? null)['result'] ?? null);
            $b = vneDefiDecode($raw["$id|b"] ?? null)['result'] ?? null;
            $h = is_array($b) ? vneTnHexInt($b['number'] ?? null) : null;
            if ($gas === null || $h === null) continue;
            $rows[$id] = ['id' => $id, 'gasGwei' => $gas / 1e9, 'height' => $h, 'time' => vneTnHexInt($b['timestamp'] ?? null), 'blockSec' => null];
            $old[$id] = ['url' => $c['rpc'][$round], 'post' => vneTnRpcBody('eth_getBlockByNumber', ['0x' . dechex(max(1, $h - 500)), false])];
        }
        foreach ($old ? vneDefiFetchMany($old, 8) : [] as $id => $r) {
            $ts = vneTnHexInt(vneDefiDecode($r)['result']['timestamp'] ?? null);
            if ($ts !== null && $rows[$id]['time'] > $ts) $rows[$id]['blockSec'] = round(($rows[$id]['time'] - $ts) / 500, 3);
        }
        $reqs = [];
    }
    if (!$rows) return null;
    $usd = [];
    foreach ($prices as $k => $p) {
        if (is_numeric($p['price'] ?? null)) $usd[str_replace('coingecko:', '', (string)$k)] = (float)$p['price'];
    }
    foreach ($rows as $id => &$r) $r['usd'] = $usd[str_replace('coingecko:', '', VNE_HUB_MAINNETS[$id]['price'])] ?? null;
    unset($r);
    return ['updatedAt' => gmdate('c'), 'chains' => array_values($rows), 'solUsd' => $usd['solana'] ?? null, 'adaUsd' => $usd['cardano'] ?? null];
}
