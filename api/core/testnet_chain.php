<?php
/**
 * Đọc giao dịch thật trên các mạng thử (testnet) cho trang /mo-phong/testnet-swap/.
 *
 * Nguồn keyless:
 *   - EVM: JSON-RPC công khai (Base/Ethereum/Arbitrum Sepolia, Polygon Amoy, BNB testnet), có nút dự phòng.
 *   - Cardano Preprod: Koios (preprod.koios.rest/api/v1).
 *
 * Mỗi tài khoản có một "mã trong số lẻ" gồm 6 chữ số. Số tiền phải gửi = mức gói + mã, nên một giao dịch
 * chỉ đổi điểm được cho đúng tài khoản đã gửi, người khác nhìn thấy txHash trên trình duyệt khối cũng không dùng được.
 * Công thức phải khớp src/features/sim/testnet/tnModels.ts (tests/testnet_lab.test.mjs kiểm).
 */

require_once __DIR__ . '/defi_onchain.php';

const VNE_TN_TREASURY_EVM = '0x1a81221cf769d8c3398b168dc974d945ef9f0c26';
const VNE_TN_TREASURY_ADA = 'addr_test1qqseqvzja43nym3lgx5axlan8vx6s4eefrz49d4j5058up88qycgf9g0klaaf4v02hg2neq4njqp8u670hg27nel52eql9d023';
const VNE_TN_KOIOS = 'https://preprod.koios.rest/api/v1';
/** 1 đơn vị mã = 10^6 wei, tức chữ số thập phân thứ 12 của ETH. */
const VNE_TN_CODE_WEI = 1000000;

/** Mạng hỗ trợ: rpc theo thứ tự ưu tiên, need = số xác nhận cần chờ. */
const VNE_TN_CHAINS = [
    'base'     => ['name' => 'Base Sepolia', 'chainId' => 84532, 'need' => 5, 'rpc' => ['https://sepolia.base.org', 'https://base-sepolia-rpc.publicnode.com', 'https://base-sepolia.drpc.org']],
    'sepolia'  => ['name' => 'Ethereum Sepolia', 'chainId' => 11155111, 'need' => 3, 'rpc' => ['https://ethereum-sepolia-rpc.publicnode.com', 'https://sepolia.drpc.org', 'https://1rpc.io/sepolia']],
    'arbitrum' => ['name' => 'Arbitrum Sepolia', 'chainId' => 421614, 'need' => 10, 'rpc' => ['https://sepolia-rollup.arbitrum.io/rpc', 'https://arbitrum-sepolia-rpc.publicnode.com', 'https://arbitrum-sepolia.drpc.org']],
    'amoy'     => ['name' => 'Polygon Amoy', 'chainId' => 80002, 'need' => 5, 'rpc' => ['https://polygon-amoy.drpc.org', 'https://polygon-amoy-bor-rpc.publicnode.com']],
    'bnb'      => ['name' => 'BNB Smart Chain Testnet', 'chainId' => 97, 'need' => 5, 'rpc' => ['https://bsc-testnet-rpc.publicnode.com', 'https://bsc-testnet.drpc.org']],
    'preprod'  => ['name' => 'Cardano Preprod', 'chainId' => 0, 'need' => 3, 'rpc' => []],
];

/** Gói đổi điểm: đơn vị nhỏ nhất (wei hoặc lovelace) => VNE. */
const VNE_TN_PACKS = [
    'evm' => [1000000000000000 => 50, 5000000000000000 => 250],
    'ada' => [5000000 => 50, 25000000 => 250],
];

function vneTnCode(string $uid): int {
    return 100000 + (int)(hexdec(substr(hash('sha256', 'vne-testnet-swap|' . $uid), 0, 12)) % 900000);
}

function vneTnValidTx(string $chain, string $tx): bool {
    return $chain === 'preprod' ? (bool)preg_match('/^[0-9a-f]{64}$/', $tx) : (bool)preg_match('/^0x[0-9a-f]{64}$/', $tx);
}

/** Hex => int; null khi vượt 15 chữ số hex (trên 1,15 ETH thì chắc chắn không phải gói nào). */
function vneTnHexInt($hex): ?int {
    if (!is_string($hex) || !preg_match('/^0x[0-9a-f]*$/i', $hex)) return null;
    $h = ltrim(substr($hex, 2), '0');
    if ($h === '') return 0;
    return strlen($h) <= 15 ? (int)hexdec($h) : null;
}

function vneTnRpcBody(string $method, array $params): string {
    return json_encode(['jsonrpc' => '2.0', 'id' => 1, 'method' => $method, 'params' => $params]);
}

/** Gọi nhiều phương thức song song tới một nút; null nếu nút không trả lời đủ. */
function vneTnRpcMany(string $url, array $calls, int $timeout = 8): ?array {
    $reqs = [];
    foreach ($calls as $k => [$method, $params]) $reqs[$k] = ['url' => $url, 'post' => vneTnRpcBody($method, $params)];
    $out = [];
    foreach (vneDefiFetchMany($reqs, $timeout) as $k => $raw) {
        $j = vneDefiDecode($raw);
        if (!is_array($j) || !array_key_exists('result', $j)) return null;
        $out[$k] = $j['result'];
    }
    return $out;
}

/** Đọc một giao dịch EVM. ['error'=>'rpc'] khi mọi nút đều hỏng; ['found'=>false] khi chưa thấy. */
function vneTnEvmTx(string $chain, string $tx): array {
    $spec = VNE_TN_CHAINS[$chain];
    $answered = false;
    foreach ($spec['rpc'] as $url) {
        $r = vneTnRpcMany($url, [
            'tx' => ['eth_getTransactionByHash', [$tx]],
            'rc' => ['eth_getTransactionReceipt', [$tx]],
            'bn' => ['eth_blockNumber', []],
        ]);
        if ($r === null) continue;
        $answered = true;
        if (!is_array($r['tx'])) continue; // nút này chưa thấy, thử nút khác
        $t = $r['tx'];
        $rc = is_array($r['rc']) ? $r['rc'] : null;
        $block = $rc ? vneTnHexInt($rc['blockNumber'] ?? null) : null;
        $time = null;
        if ($block !== null) {
            $b = vneTnRpcMany($url, ['b' => ['eth_getBlockByNumber', [(string)$rc['blockNumber'], false]]], 6);
            $time = is_array($b['b'] ?? null) ? vneTnHexInt($b['b']['timestamp'] ?? null) : null;
        }
        $data = (string)($t['input'] ?? $t['data'] ?? '0x');
        return [
            'found' => true,
            'from' => strtolower((string)($t['from'] ?? '')),
            'to' => strtolower((string)($t['to'] ?? '')),
            'valueHex' => (string)($t['value'] ?? '0x0'),
            'nonce' => vneTnHexInt($t['nonce'] ?? null),
            'type' => vneTnHexInt($t['type'] ?? '0x0'),
            'gasLimit' => vneTnHexInt($t['gas'] ?? null),
            'gasUsed' => $rc ? vneTnHexInt($rc['gasUsed'] ?? null) : null,
            'gasPriceHex' => (string)($rc['effectiveGasPrice'] ?? $t['gasPrice'] ?? '0x0'),
            'maxFeeHex' => isset($t['maxFeePerGas']) ? (string)$t['maxFeePerGas'] : null,
            'tipHex' => isset($t['maxPriorityFeePerGas']) ? (string)$t['maxPriorityFeePerGas'] : null,
            'l1FeeHex' => isset($rc['l1Fee']) ? (string)$rc['l1Fee'] : null,
            'dataBytes' => max(0, intdiv(strlen($data) - 2, 2)),
            'selector' => strlen($data) >= 10 ? substr($data, 0, 10) : '',
            'logs' => $rc && is_array($rc['logs'] ?? null) ? count($rc['logs']) : 0,
            'ok' => $rc ? (($rc['status'] ?? '0x1') === '0x1') : null,
            'block' => $block,
            'time' => $time,
            'confirmations' => $block !== null && ($bn = vneTnHexInt($r['bn'])) !== null ? max(0, $bn - $block + 1) : 0,
        ];
    }
    return $answered ? ['found' => false] : ['found' => false, 'error' => 'rpc'];
}

/** Đọc một giao dịch Cardano Preprod qua Koios. */
function vneTnAdaTx(string $tx): array {
    $post = static fn(array $b): string => json_encode($b);
    $raw = vneDefiFetchMany([
        'info' => ['url' => VNE_TN_KOIOS . '/tx_info', 'post' => $post(['_tx_hashes' => [$tx], '_inputs' => true])],
        'st' => ['url' => VNE_TN_KOIOS . '/tx_status', 'post' => $post(['_tx_hashes' => [$tx]])],
    ], 12);
    $info = vneDefiDecode($raw['info']);
    $st = vneDefiDecode($raw['st']);
    if ($info === null) return ['found' => false, 'error' => 'rpc'];
    $t = $info[0] ?? null;
    if (!is_array($t)) return ['found' => false];
    $outs = [];
    foreach (($t['outputs'] ?? []) as $o) {
        if (is_array($o)) $outs[] = ['to' => (string)($o['payment_addr']['bech32'] ?? ''), 'lovelace' => (string)($o['value'] ?? '0')];
    }
    return [
        'found' => true,
        'from' => (string)($t['inputs'][0]['payment_addr']['bech32'] ?? ''),
        'outputs' => array_slice($outs, 0, 20),
        'feeLovelace' => (string)($t['fee'] ?? '0'),
        'inputs' => count($t['inputs'] ?? []),
        'size' => (int)($t['tx_size'] ?? 0),
        'ok' => true, // Cardano loại giao dịch sai trước khi vào khối
        'block' => isset($t['block_height']) ? (int)$t['block_height'] : null,
        'time' => isset($t['tx_timestamp']) ? (int)$t['tx_timestamp'] : null,
        'confirmations' => (int)($st[0]['num_confirmations'] ?? 0),
    ];
}

/** Đệm 6 giây để nhiều người theo dõi cùng một giao dịch không dội vào nút công khai. */
function vneTnReadTx(string $chain, string $tx): array {
    $key = "testnet_tx_{$chain}_" . preg_replace('/[^0-9a-f]/', '', $tx);
    $hit = vneCacheGet($key, 6, 'market');
    if (is_array($hit)) return $hit;
    $r = $chain === 'preprod' ? vneTnAdaTx($tx) : vneTnEvmTx($chain, $tx);
    if (empty($r['error'])) vneCacheSet($key, $r, 'market', 10);
    return $r;
}

/**
 * Chấm một giao dịch đã đọc theo mã của người đổi. Hàm thuần, không gọi mạng.
 * state: rpc_error | not_found | pending | reverted | wrong_recipient | low_amount | wrong_code | confirming | confirmed
 */
function vneTnJudge(string $chain, array $t, int $code): array {
    $need = VNE_TN_CHAINS[$chain]['need'];
    $res = ['state' => 'not_found', 'vne' => 0, 'need' => $need, 'confirmations' => (int)($t['confirmations'] ?? 0)];
    if (!empty($t['error'])) return ['state' => 'rpc_error'] + $res;
    if (empty($t['found'])) return $res;

    if (($t['ok'] ?? null) === false) return ['state' => 'reverted'] + $res;
    $isAda = $chain === 'preprod';
    $amounts = [];
    if ($isAda) {
        foreach ($t['outputs'] ?? [] as $o) {
            if (($o['to'] ?? '') === VNE_TN_TREASURY_ADA && ctype_digit((string)$o['lovelace']) && strlen((string)$o['lovelace']) <= 17) $amounts[] = (int)$o['lovelace'];
        }
        if (!$amounts) return ['state' => 'wrong_recipient'] + $res;
    } else {
        if (($t['to'] ?? '') !== VNE_TN_TREASURY_EVM) return ['state' => 'wrong_recipient'] + $res;
        $amounts[] = vneTnHexInt($t['valueHex'] ?? null) ?? PHP_INT_MAX;
    }

    $packs = VNE_TN_PACKS[$isAda ? 'ada' : 'evm'];
    $unit = $isAda ? 1 : VNE_TN_CODE_WEI;
    foreach ($packs as $base => $vne) {
        if (in_array($base + $code * $unit, $amounts, true)) $res['vne'] = $vne;
    }
    if ($res['vne'] === 0) return ['state' => max($amounts) < min(array_keys($packs)) ? 'low_amount' : 'wrong_code'] + $res;
    if (($t['block'] ?? null) === null) return ['state' => 'pending'] + $res;
    return ['state' => $res['confirmations'] >= $need ? 'confirmed' : 'confirming'] + $res;
}

/** Tình trạng các mạng: khối mới nhất, thời gian tạo khối, phí, một giao dịch mẫu, số dư ví nhận. */
function vneTnStatus(): ?array {
    $out = [];
    foreach (VNE_TN_CHAINS as $id => $spec) {
        if ($id !== 'preprod') $out[$id] = ['id' => $id, 'online' => false];
    }
    // Mỗi vòng hỏi song song mọi mạng chưa trả lời, bằng nút kế tiếp trong danh sách
    for ($round = 0; $round < 3; $round++) {
        $reqs = [];
        foreach ($out as $id => $row) {
            $url = VNE_TN_CHAINS[$id]['rpc'][$round] ?? null;
            if ($row['online'] || $url === null) continue;
            $reqs["$id|b"] = ['url' => $url, 'post' => vneTnRpcBody('eth_getBlockByNumber', ['latest', false])];
            $reqs["$id|g"] = ['url' => $url, 'post' => vneTnRpcBody('eth_gasPrice', [])];
            $reqs["$id|t"] = ['url' => $url, 'post' => vneTnRpcBody('eth_getBalance', [VNE_TN_TREASURY_EVM, 'latest'])];
        }
        if (!$reqs) break;
        $res = vneDefiFetchMany($reqs, 7);
        $older = [];
        foreach ($out as $id => $row) {
            if ($row['online'] || !array_key_exists("$id|b", $res)) continue;
            $b = vneDefiDecode($res["$id|b"])['result'] ?? null;
            $height = is_array($b) ? vneTnHexInt($b['number'] ?? null) : null;
            if ($height === null) continue;
            $txs = is_array($b['transactions'] ?? null) ? array_values(array_filter($b['transactions'], 'is_string')) : [];
            $limit = vneTnHexInt($b['gasLimit'] ?? null);
            $out[$id] = [
                'id' => $id,
                'online' => true,
                'height' => $height,
                'time' => vneTnHexInt($b['timestamp'] ?? null),
                'baseFeeHex' => isset($b['baseFeePerGas']) ? (string)$b['baseFeePerGas'] : null,
                'gasPriceHex' => vneDefiDecode($res["$id|g"])['result'] ?? null,
                'fullPct' => $limit ? round(100 * (vneTnHexInt($b['gasUsed'] ?? null) ?? 0) / $limit, 1) : null,
                'txCount' => count($txs),
                'sampleTx' => $txs ? $txs[count($txs) - 1] : null,
                'treasuryHex' => vneDefiDecode($res["$id|t"])['result'] ?? null,
                'blockSec' => null,
            ];
            $older[$id] = ['url' => VNE_TN_CHAINS[$id]['rpc'][$round], 'post' => vneTnRpcBody('eth_getBlockByNumber', ['0x' . dechex(max(1, $height - 100)), false])];
        }
        foreach (vneDefiFetchMany($older, 7) as $id => $raw) {
            $ts = vneTnHexInt(vneDefiDecode($raw)['result']['timestamp'] ?? null);
            if ($ts !== null && $out[$id]['time'] > $ts) $out[$id]['blockSec'] = round(($out[$id]['time'] - $ts) / 100, 2);
        }
    }

    $ada = ['id' => 'preprod', 'online' => false];
    $raw = vneDefiFetchMany([
        'tip' => VNE_TN_KOIOS . '/tip',
        'blocks' => VNE_TN_KOIOS . '/blocks?limit=50&select=block_height,block_time,tx_count,hash',
        'addr' => ['url' => VNE_TN_KOIOS . '/address_info', 'post' => json_encode(['_addresses' => [VNE_TN_TREASURY_ADA]])],
    ], 10);
    $tip = vneDefiDecode($raw['tip'])[0] ?? null;
    if (is_array($tip)) {
        $blocks = vneDefiDecode($raw['blocks']) ?? [];
        $times = array_map('intval', array_column($blocks, 'block_time'));
        $full = null;
        foreach ($blocks as $bl) {
            if ((int)($bl['tx_count'] ?? 0) > 0) { $full = $bl; break; }
        }
        $sample = null;
        if ($full) {
            $bt = vneDefiDecode(vneDefiFetchMany(['x' => ['url' => VNE_TN_KOIOS . '/block_txs', 'post' => json_encode(['_block_hashes' => [$full['hash']]])]], 8)['x']);
            $first = $bt[0] ?? [];
            $sample = $first['tx_hash'] ?? ($first['tx_hashes'][0] ?? null);
        }
        $ada = [
            'id' => 'preprod',
            'online' => true,
            'height' => (int)($tip['block_height'] ?? $tip['block_no'] ?? 0),
            'time' => (int)($tip['block_time'] ?? 0),
            'epoch' => (int)($tip['epoch_no'] ?? 0),
            'txCount' => $blocks ? (int)($blocks[0]['tx_count'] ?? 0) : null,
            'blockSec' => count($times) > 1 ? round((max($times) - min($times)) / (count($times) - 1), 1) : null,
            'sampleTx' => is_string($sample) ? $sample : null,
            'treasuryLovelace' => (string)(vneDefiDecode($raw['addr'])[0]['balance'] ?? ''),
        ];
    }
    $out['preprod'] = $ada;
    $list = array_values($out);
    if (!array_filter($list, static fn($r) => $r['online'])) return null;
    return ['updatedAt' => gmdate('c'), 'networks' => $list];
}
