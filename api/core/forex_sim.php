<?php
/**
 * Sàn Ngoại hối Mô phỏng (/mo-phong/san-ngoai-hoi/): tỷ giá gần thời gian thực và nến của
 * 21 cặp tiền (7 cặp chính, 5 cặp chéo, 5 cặp châu Á, 4 cặp VND) và chỉ số DXY từ Yahoo Finance.
 *
 * Nguồn keyless (cùng endpoint v8 chart mà sàn hàng hóa và trang Tỷ giá đang dùng):
 *   GET https://query1.finance.yahoo.com/v8/finance/chart/EURUSD=X?range=1d&interval=5m
 *   Ký hiệu Yahoo: EURUSD=X; cặp USD đứng trước viết tắt JPY=X (USD/JPY), CHF=X, CAD=X, CNH=X…;
 *   USD/VND là USDVND=X (trang /ty-gia-ngoai-te/ dùng từ 12/2026). Ngoại hối giao dịch 24/5,
 *   Yahoo không có khối lượng cho FX (regularMarketVolume = 0).
 *
 * Feeds (api/market_feed.php):
 *   ?feed=forex_quotes                              bảng giá 21 cặp + DXY, cache 60 giây
 *   ?feed=forex_candles&symbol=FX:EURUSD&range=1d   1d|5d|1mo|6mo|1y|5y (nến OHLC)
 *
 * Cặp VND chéo (EUR/VND, JPY/VND, CNY/VND) thiếu trên Yahoo thì tự tính từ USD/VND và cặp USD,
 * đánh dấu 'synthetic' => true.
 *
 * Cần api/core/macro_commodities.php (vneMacroFetchMany, vneYahooChartUrl) và
 * api/core/commodity_sim.php (vneParseYahooQuote, vneParseYahooCandles, VNE_SIM_CANDLE_RANGES) nạp trước.
 */

const VNE_SIM_FOREX_PAIRS = [
    'FX:EURUSD' => 'EURUSD=X', 'FX:GBPUSD' => 'GBPUSD=X', 'FX:USDJPY' => 'JPY=X', 'FX:USDCHF' => 'CHF=X',
    'FX:AUDUSD' => 'AUDUSD=X', 'FX:USDCAD' => 'CAD=X', 'FX:NZDUSD' => 'NZDUSD=X',
    'FX:EURGBP' => 'EURGBP=X', 'FX:EURJPY' => 'EURJPY=X', 'FX:GBPJPY' => 'GBPJPY=X', 'FX:AUDJPY' => 'AUDJPY=X', 'FX:EURCHF' => 'EURCHF=X',
    'FX:USDCNH' => 'CNH=X', 'FX:USDSGD' => 'SGD=X', 'FX:USDKRW' => 'KRW=X', 'FX:USDTHB' => 'THB=X', 'FX:USDHKD' => 'HKD=X',
    'FX:USDVND' => 'USDVND=X', 'FX:EURVND' => 'EURVND=X', 'FX:JPYVND' => 'JPYVND=X', 'FX:CNYVND' => 'CNYVND=X',
    'DXY' => 'DX-Y.NYB',
];
const VNE_SIM_FOREX_TTL = 60;
const VNE_SIM_FOREX_LAST_GOOD_TTL = 7 * 86400;

/**
 * Pure: VND cross built from two legs. $mode 'mul' = leg1 × USD/VND (EUR/VND = EUR/USD × USD/VND),
 * 'div' = USD/VND ÷ leg1 (JPY/VND = USD/VND ÷ USD/JPY).
 */
function vneForexSynthetic(string $id, array $leg, array $usdVnd, string $mode): array {
    $f = function ($a, $b) use ($mode) {
        if (!is_numeric($a) || !is_numeric($b) || (float)$a <= 0 || (float)$b <= 0) return null;
        return $mode === 'mul' ? (float)$a * (float)$b : (float)$b / (float)$a;
    };
    $price = $f($leg['price'], $usdVnd['price']);
    $prev = $f($leg['prevClose'] ?? null, $usdVnd['prevClose'] ?? null);
    $open = $f($leg['open'] ?? null, $usdVnd['open'] ?? $usdVnd['price']);
    // High/low of a ratio are not the ratio of highs: use the leg's range at today's USD/VND
    $h1 = $f($leg['high'] ?? null, $usdVnd['price']);
    $l1 = $f($leg['low'] ?? null, $usdVnd['price']);
    $high = max($price, $h1 ?? $price, $l1 ?? $price);
    $low = min($price, $h1 ?? $price, $l1 ?? $price);
    $spark = [];
    foreach (($leg['spark'] ?? []) as $v) {
        $x = $f($v, $usdVnd['price']);
        if ($x !== null) $spark[] = round($x, 4);
    }
    return [
        'id' => $id,
        'symbol' => VNE_SIM_FOREX_PAIRS[$id] ?? $id,
        'contract' => '',
        'currency' => 'VND',
        'exchange' => 'Yahoo Finance',
        'price' => round($price, 4),
        'prevClose' => $prev !== null ? round($prev, 4) : null,
        'open' => $open !== null ? round($open, 4) : null,
        'high' => round($high, 4),
        'low' => round($low, 4),
        'volume' => 0,
        'high52' => null,
        'low52' => null,
        'time' => min((int)($leg['time'] ?? 0), (int)($usdVnd['time'] ?? 0)),
        'spark' => $spark,
        'stale' => !empty($leg['stale']) || !empty($usdVnd['stale']),
        'synthetic' => true,
    ];
}

/** Pure: parse every Yahoo payload, then fill missing VND crosses from their USD legs. */
function vneForexBuildItems(array $raw, int $now): array {
    $byId = [];
    foreach (VNE_SIM_FOREX_PAIRS as $id => $sym) {
        $q = vneParseYahooQuote($sym, $raw[$id] ?? null, $now, 6);
        if ($q === null) continue;
        $q['id'] = $id;
        $q['synthetic'] = false;
        $byId[$id] = $q;
    }
    $usd = $byId['FX:USDVND'] ?? null;
    if ($usd !== null) {
        $crosses = ['FX:EURVND' => ['FX:EURUSD', 'mul'], 'FX:JPYVND' => ['FX:USDJPY', 'div'], 'FX:CNYVND' => ['FX:USDCNH', 'div']];
        foreach ($crosses as $id => [$legId, $mode]) {
            if (isset($byId[$id]) || !isset($byId[$legId])) continue;
            $byId[$id] = vneForexSynthetic($id, $byId[$legId], $usd, $mode);
        }
    }
    $out = [];
    foreach (array_keys(VNE_SIM_FOREX_PAIRS) as $id) {
        if (isset($byId[$id])) $out[] = $byId[$id];
    }
    return $out;
}

function vneGetForexQuotes(bool $allowNetwork = true): array {
    $cached = vneCacheGet('sim_forex_quotes_v1', VNE_SIM_FOREX_TTL, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;

    $recentFail = $allowNetwork ? vneCacheGet('sim_forex_quotes_fail', 60, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $urls = [];
        foreach (VNE_SIM_FOREX_PAIRS as $id => $sym) $urls[$id] = vneYahooChartUrl($sym, '1d', '5m');
        $raw = vneMacroFetchMany($urls, 8);
        $items = vneForexBuildItems($raw, time());
        if (count($items) >= 8) {
            $out = ['items' => $items, 'live' => true, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance (tỷ giá liên ngân hàng, cập nhật mỗi phút)'];
            vneCacheSet('sim_forex_quotes_v1', $out, 'market', VNE_SIM_FOREX_TTL);
            vneCacheSet('sim_forex_quotes_last_good', $out, 'market', VNE_SIM_FOREX_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('sim_forex_quotes_fail', ['at' => gmdate('c'), 'count' => count($items)], 'market', 60);
    }
    $lastGood = vneCacheGet('sim_forex_quotes_last_good', VNE_SIM_FOREX_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['items'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}

function vneGetForexCandles(string $id, string $range): array {
    $id = strtoupper(trim($id));
    if (!isset(VNE_SIM_FOREX_PAIRS[$id])) $id = 'FX:EURUSD';
    if (!isset(VNE_SIM_CANDLE_RANGES[$range])) $range = '1d';
    $spec = VNE_SIM_CANDLE_RANGES[$range];
    $key = 'sim_forex_candles_v1_' . preg_replace('/[^A-Z0-9]/', '_', $id) . '_' . $range;
    $cached = vneCacheGet($key, $spec['ttl'], 'market');
    if (is_array($cached) && !empty($cached['bars'])) return $cached;
    $raw = vneMacroFetchMany(['h' => vneYahooChartUrl(VNE_SIM_FOREX_PAIRS[$id], $spec['range'], $spec['interval'])], 8)['h'];
    [$bars, $meta] = vneParseYahooCandles($raw, 6);
    if (count($bars) >= 2) {
        $out = [
            'symbol' => $id,
            'range' => $range,
            'interval' => $spec['interval'],
            'currency' => (string)($meta['currency'] ?? ''),
            'prevClose' => vneSimNum($meta['chartPreviousClose'] ?? null),
            'bars' => $bars,
            'updatedAt' => gmdate('c'),
            'source' => 'Yahoo Finance',
        ];
        vneCacheSet($key, $out, 'market', $spec['ttl']);
        vneCacheSet($key . '_last_good', $out, 'market', 30 * 86400);
        return $out;
    }
    $lastGood = vneCacheGet($key . '_last_good', 30 * 86400, 'market');
    if (is_array($lastGood)) {
        $lastGood['stale'] = true;
        return $lastGood;
    }
    return ['symbol' => $id, 'range' => $range, 'interval' => $spec['interval'], 'currency' => '', 'prevClose' => null, 'bars' => [], 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}
