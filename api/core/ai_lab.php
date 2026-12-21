<?php
/**
 * DỮ LIỆU THẬT CHO PHÒNG THÍ NGHIỆM AI & DỮ LIỆU (/mo-phong/ai-data-lab/)
 * feed=ai_lab trả 3 phần, mỗi phần đệm riêng và có bản tốt gần nhất:
 *   credit  UCI Statlog German Credit (Hofmann 1994, CC BY 4.0): 1.000 dòng nguyên văn german.data.
 *           Trình duyệt tự dựng đặc trưng (src/features/sim/aidata/aiData.ts). Đệm 30 ngày.
 *   series  Giá đóng cửa ngày: VN-Index (VPS histdatafeed, dự phòng DNSE) ~6 năm, BTC-USD (Yahoo Finance) 5 năm. Đệm 6 giờ.
 *   llm     Bảng giá mô hình ngôn ngữ từ OpenRouter /api/v1/models (USD / 1 triệu token). Đệm 12 giờ.
 * Mọi mô hình học máy chạy trên trình duyệt; máy chủ chỉ tải và làm sạch dữ liệu.
 */

const VNE_AI_LAB_CREDIT_URL = 'https://archive.ics.uci.edu/ml/machine-learning-databases/statlog/german/german.data';
const VNE_AI_LAB_LLM_URL = 'https://openrouter.ai/api/v1/models';
const VNE_AI_LAB_LLM_PROVIDERS = ['anthropic', 'openai', 'google', 'deepseek', 'meta-llama', 'qwen', 'mistralai', 'x-ai', 'moonshotai', 'z-ai'];

/** Lọc các dòng german.data hợp lệ (21 trường, nhãn 1 hoặc 2). */
function vneAiLabParseCredit(?string $raw): array {
    if ($raw === null || $raw === '') return [];
    $out = [];
    foreach (preg_split('/\r?\n/', $raw) as $line) {
        $line = trim(preg_replace('/\s+/', ' ', $line));
        if ($line === '') continue;
        $f = explode(' ', $line);
        if (count($f) !== 21 || !preg_match('/^A1[1-4]$/', $f[0]) || !in_array($f[20], ['1', '2'], true)) continue;
        if (!is_numeric($f[1]) || !is_numeric($f[4]) || !is_numeric($f[12])) continue;
        $out[] = $line;
    }
    return $out;
}

/** Nến ngày Yahoo chart → ['dates' => [...], 'close' => [...]] theo ngày UTC. */
function vneAiLabYahooDaily(?string $raw): array {
    $j = $raw ? json_decode($raw, true) : null;
    $r = $j['chart']['result'][0] ?? null;
    if (!is_array($r)) return ['dates' => [], 'close' => []];
    $ts = $r['timestamp'] ?? [];
    $q = $r['indicators']['quote'][0]['close'] ?? [];
    $map = [];
    foreach ($ts as $i => $t) {
        $c = $q[$i] ?? null;
        if (!is_numeric($t) || !is_numeric($c) || (float)$c <= 0) continue;
        $map[gmdate('Y-m-d', (int)$t)] = round((float)$c, 2);
    }
    ksort($map);
    return ['dates' => array_keys($map), 'close' => array_values($map)];
}

/** Nến ngày UDF (VPS/DNSE) → chuỗi theo ngày giờ Việt Nam. */
function vneAiLabUdfDaily(array $bars): array {
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $map = [];
    foreach ($bars as $b) {
        if (!isset($b['t'], $b['c']) || (float)$b['c'] <= 0) continue;
        $map[(new DateTimeImmutable('@' . (int)$b['t']))->setTimezone($tz)->format('Y-m-d')] = round((float)$b['c'], 2);
    }
    ksort($map);
    return ['dates' => array_keys($map), 'close' => array_values($map)];
}

/** Chọn các mô hình văn bản của nhà cung cấp lớn, giá > 0, mới nhất 4 mô hình mỗi nhà. */
function vneAiLabParseLlm(?string $raw): array {
    $j = $raw ? json_decode($raw, true) : null;
    $rows = is_array($j['data'] ?? null) ? $j['data'] : [];
    $byProvider = [];
    foreach ($rows as $m) {
        $id = (string)($m['id'] ?? '');
        if ($id === '' || str_contains($id, ':')) continue; // bỏ biến thể :free, :beta…
        $provider = explode('/', $id)[0];
        if (!in_array($provider, VNE_AI_LAB_LLM_PROVIDERS, true)) continue;
        $out = $m['architecture']['output_modalities'] ?? ['text'];
        if (is_array($out) && !in_array('text', $out, true)) continue;
        if (preg_match('/(image|audio|tts|embed|guard|moderation|search|realtime|transcribe)/i', $id)) continue;
        $p = $m['pricing'] ?? [];
        $in = is_numeric($p['prompt'] ?? null) ? (float)$p['prompt'] * 1e6 : 0;
        $outP = is_numeric($p['completion'] ?? null) ? (float)$p['completion'] * 1e6 : 0;
        if ($in <= 0 || $outP <= 0 || $in > 200 || $outP > 800) continue;
        $cache = is_numeric($p['input_cache_read'] ?? null) ? (float)$p['input_cache_read'] * 1e6 : 0;
        $byProvider[$provider][] = [
            'id' => $id,
            'name' => (string)($m['name'] ?? $id),
            'in' => round($in, 4),
            'out' => round($outP, 4),
            'cache' => $cache > 0 ? round($cache, 4) : null,
            'ctx' => (int)($m['context_length'] ?? 0),
            'created' => (int)($m['created'] ?? 0),
        ];
    }
    $models = [];
    foreach ($byProvider as $list) {
        usort($list, static fn($a, $b) => $b['created'] <=> $a['created']);
        foreach (array_slice($list, 0, 4) as $row) $models[] = $row;
    }
    usort($models, static fn($a, $b) => $a['in'] <=> $b['in']);
    return $models;
}

/** Đệm một phần: thử mạng khi hết hạn (không quá 1 lần/15 phút nếu lỗi), lỗi thì trả bản tốt gần nhất. */
function vneAiLabPart(string $key, int $ttl, int $lastGoodTtl, bool $allowNetwork, callable $build): ?array {
    $cached = vneCacheGet($key, $ttl, 'market');
    if (is_array($cached)) return $cached + ['live' => true];
    if ($allowNetwork && !is_array(vneCacheGet($key . '_fail', 900, 'market'))) {
        $fresh = $build();
        if (is_array($fresh)) {
            $fresh['updatedAt'] = gmdate('c');
            vneCacheSet($key, $fresh, 'market', $ttl);
            vneCacheSet($key . '_last_good', $fresh, 'market', $lastGoodTtl);
            return $fresh + ['live' => true];
        }
        vneCacheSet($key . '_fail', ['at' => gmdate('c')], 'market', 900);
    }
    $last = vneCacheGet($key . '_last_good', $lastGoodTtl, 'market');
    return is_array($last) ? $last + ['live' => false, 'stale' => true] : null;
}

function vneGetAiLab(bool $allowNetwork = true): array {
    $credit = vneAiLabPart('market_ai_lab_credit_v1', 30 * 86400, 365 * 86400, $allowNetwork, static function () {
        $raw = vneStockFetchMany(['c' => VNE_AI_LAB_CREDIT_URL], 15)['c'] ?? null;
        $lines = vneAiLabParseCredit($raw);
        return count($lines) >= 900 ? ['lines' => $lines, 'source' => 'UCI Statlog (German Credit Data), Hofmann 1994, CC BY 4.0'] : null;
    });

    $series = vneAiLabPart('market_ai_lab_series_v1', 6 * 3600, 30 * 86400, $allowNetwork, static function () {
        $now = time();
        $from = $now - 6 * 365 * 86400;
        $raw = vneStockFetchMany([
            'vn' => VNE_STOCK_HIST_API . '?' . http_build_query(['symbol' => 'VNINDEX', 'resolution' => 'D', 'from' => $from, 'to' => $now]),
            'btc' => 'https://query1.finance.yahoo.com/v8/finance/chart/BTC-USD?range=5y&interval=1d&includePrePost=false',
        ], 15);
        $vn = vneAiLabUdfDaily(vneStockParseUdf($raw['vn'] ?? null));
        $vnSource = 'VPS (VNINDEX)';
        if (count($vn['close']) < 300) {
            $dnse = VNE_STOCK_DNSE_API . 'index?' . http_build_query(['symbol' => 'VNINDEX', 'resolution' => '1D', 'from' => $from, 'to' => $now]);
            $vn = vneAiLabUdfDaily(vneStockParseUdf(vneStockFetchMany(['d' => $dnse], 15)['d'] ?? null));
            $vnSource = 'DNSE (VNINDEX)';
        }
        $btc = vneAiLabYahooDaily($raw['btc'] ?? null);
        $out = [];
        if (count($vn['close']) >= 300) $out['vnindex'] = $vn + ['source' => $vnSource];
        if (count($btc['close']) >= 300) $out['btc'] = $btc + ['source' => 'Yahoo Finance (BTC-USD)'];
        return $out ? $out : null;
    });

    $llm = vneAiLabPart('market_ai_lab_llm_v1', 12 * 3600, 30 * 86400, $allowNetwork, static function () {
        $models = vneAiLabParseLlm(vneStockFetchMany(['m' => VNE_AI_LAB_LLM_URL], 12)['m'] ?? null);
        return count($models) >= 5 ? ['models' => $models, 'source' => 'OpenRouter'] : null;
    });

    $seriesOut = [];
    foreach (['vnindex', 'btc'] as $k) {
        if (is_array($series[$k] ?? null)) $seriesOut[$k] = $series[$k];
    }
    return [
        'credit' => $credit ? ['lines' => $credit['lines'] ?? [], 'source' => $credit['source'] ?? '', 'live' => $credit['live'] ?? false] : null,
        'series' => $seriesOut,
        'llm' => $llm ? ['models' => $llm['models'] ?? [], 'source' => 'OpenRouter', 'updatedAt' => $llm['updatedAt'] ?? null, 'live' => $llm['live'] ?? false] : null,
        'updatedAt' => gmdate('c'),
    ];
}
