<?php
/**
 * Sàn Hàng hóa Mô phỏng (/mo-phong/san-hang-hoa/): giá gần thời gian thực và nến của 23 hợp đồng
 * tương lai hàng hóa (năng lượng, kim loại, nông sản) từ Yahoo Finance.
 *
 * Nguồn keyless (kiểm 18/12/2026 bằng trình duyệt):
 *   GET https://query1.finance.yahoo.com/v8/finance/chart/{SYM}?range=1d&interval=5m
 *   meta: regularMarketPrice, chartPreviousClose, regularMarketDayHigh/Low, regularMarketVolume,
 *   regularMarketTime, shortName ("Coffee Dec 26" = hợp đồng tháng gần), currency (USX = cent Mỹ),
 *   fiftyTwoWeekHigh/Low. Giá CME/ICE trên Yahoo trễ khoảng 10 phút.
 *
 * Feeds (api/market_feed.php):
 *   ?feed=commodity_quotes                               bảng giá 23 hợp đồng, cache 60 giây
 *   ?feed=commodity_candles&symbol=GC=F&range=1d          1d|5d|1mo|6mo|1y|5y (nến OHLCV)
 *
 * Cần api/core/macro_commodities.php (vneMacroFetchMany, vneYahooChartUrl) nạp trước.
 */

const VNE_SIM_COMMODITY_SYMBOLS = [
    'BZ=F', 'CL=F', 'NG=F', 'RB=F', 'HO=F',
    'GC=F', 'SI=F', 'PL=F', 'PA=F', 'HG=F', 'ALI=F',
    'KC=F', 'CC=F', 'SB=F', 'CT=F', 'ZC=F', 'ZS=F', 'ZM=F', 'ZL=F', 'ZW=F', 'ZR=F', 'HE=F', 'LE=F',
];
const VNE_SIM_COMMODITY_TTL = 60;
const VNE_SIM_COMMODITY_LAST_GOOD_TTL = 7 * 86400;
const VNE_SIM_CANDLE_RANGES = [
    '1d' => ['range' => '1d', 'interval' => '5m', 'ttl' => 60],
    '5d' => ['range' => '5d', 'interval' => '15m', 'ttl' => 180],
    '1mo' => ['range' => '1mo', 'interval' => '60m', 'ttl' => 900],
    '6mo' => ['range' => '6mo', 'interval' => '1d', 'ttl' => 3600],
    '1y' => ['range' => '1y', 'interval' => '1d', 'ttl' => 3600],
    '5y' => ['range' => '5y', 'interval' => '1wk', 'ttl' => 21600],
];

function vneSimNum($v): ?float {
    return is_numeric($v) && (float)$v > 0 ? (float)$v : null;
}

/** Pure: OHLCV bars [[t,o,h,l,c,v], ...] from a Yahoo chart payload; bars without a close are dropped. */
function vneParseYahooCandles(?string $raw, int $dp = 4): array {
    if ($raw === null || $raw === '') return [[], []];
    $j = json_decode($raw, true);
    $r = $j['chart']['result'][0] ?? null;
    if (!is_array($r)) return [[], []];
    $ts = $r['timestamp'] ?? [];
    $q = $r['indicators']['quote'][0] ?? [];
    $bars = [];
    foreach ($ts as $i => $t) {
        $c = vneSimNum($q['close'][$i] ?? null);
        if ($c === null) continue;
        $o = vneSimNum($q['open'][$i] ?? null) ?? $c;
        $h = vneSimNum($q['high'][$i] ?? null) ?? max($o, $c);
        $l = vneSimNum($q['low'][$i] ?? null) ?? min($o, $c);
        $v = is_numeric($q['volume'][$i] ?? null) ? (int)$q['volume'][$i] : 0;
        $bars[] = [(int)$t, round($o, $dp), round(max($h, $o, $c), $dp), round(min($l, $o, $c), $dp), round($c, $dp), $v];
    }
    return [$bars, is_array($r['meta'] ?? null) ? $r['meta'] : []];
}

/** Pure: at most $max evenly spaced values, always keeping the last one. */
function vneSimSpark(array $vals, int $max): array {
    $n = count($vals);
    if ($n <= $max) return array_values($vals);
    $out = [];
    for ($i = 0; $i < $max - 1; $i++) $out[] = $vals[(int)floor($i * ($n - 1) / ($max - 1))];
    $out[] = $vals[$n - 1];
    return $out;
}

/** Pure: one quote row from a Yahoo 1d/5m chart payload, null when there is no usable price. */
function vneParseYahooQuote(string $symbol, ?string $raw, int $now, int $dp = 4): ?array {
    [$bars, $meta] = vneParseYahooCandles($raw, $dp);
    $price = vneSimNum($meta['regularMarketPrice'] ?? null);
    if ($price === null && $bars) $price = $bars[count($bars) - 1][4];
    if ($price === null) return null;
    $prev = vneSimNum($meta['chartPreviousClose'] ?? null) ?? vneSimNum($meta['previousClose'] ?? null);
    $time = isset($meta['regularMarketTime']) ? (int)$meta['regularMarketTime'] : ($bars ? $bars[count($bars) - 1][0] : 0);
    $high = vneSimNum($meta['regularMarketDayHigh'] ?? null);
    $low = vneSimNum($meta['regularMarketDayLow'] ?? null);
    if ($bars) {
        $high = max($high ?? 0, ...array_column($bars, 2));
        $lows = array_column($bars, 3);
        $low = min($low ?? PHP_FLOAT_MAX, ...$lows);
    }
    $high = max($high ?? $price, $price);
    $low = min($low ?? $price, $price);
    return [
        'symbol' => $symbol,
        'contract' => trim((string)($meta['shortName'] ?? '')),
        'currency' => (string)($meta['currency'] ?? 'USD'),
        'exchange' => (string)($meta['fullExchangeName'] ?? $meta['exchangeName'] ?? ''),
        'price' => round($price, $dp),
        'prevClose' => $prev !== null ? round($prev, $dp) : null,
        'open' => $bars ? $bars[0][1] : null,
        'high' => round($high, $dp),
        'low' => round($low, $dp),
        'volume' => isset($meta['regularMarketVolume']) ? (int)$meta['regularMarketVolume'] : array_sum(array_column($bars, 5)),
        'high52' => vneSimNum($meta['fiftyTwoWeekHigh'] ?? null),
        'low52' => vneSimNum($meta['fiftyTwoWeekLow'] ?? null),
        'time' => $time,
        'spark' => vneSimSpark(array_column($bars, 4), 48),
        // No print for 4+ days: dead symbol or long holiday
        'stale' => $time > 0 && ($now - $time) > 4 * 86400,
    ];
}

function vneGetCommodityQuotes(bool $allowNetwork = true): array {
    $cached = vneCacheGet('sim_commodity_quotes_v1', VNE_SIM_COMMODITY_TTL, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;

    $recentFail = $allowNetwork ? vneCacheGet('sim_commodity_quotes_fail', 60, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $urls = [];
        foreach (VNE_SIM_COMMODITY_SYMBOLS as $s) $urls[$s] = vneYahooChartUrl($s, '1d', '5m');
        $raw = vneMacroFetchMany($urls, 8);
        $items = [];
        $now = time();
        foreach (VNE_SIM_COMMODITY_SYMBOLS as $s) {
            $q = vneParseYahooQuote($s, $raw[$s] ?? null, $now);
            if ($q !== null) $items[] = $q;
        }
        if (count($items) >= 8) {
            $out = ['items' => $items, 'live' => true, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance (CME, NYMEX, COMEX, CBOT, ICE US; trễ ~10 phút)'];
            vneCacheSet('sim_commodity_quotes_v1', $out, 'market', VNE_SIM_COMMODITY_TTL);
            vneCacheSet('sim_commodity_quotes_last_good', $out, 'market', VNE_SIM_COMMODITY_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('sim_commodity_quotes_fail', ['at' => gmdate('c'), 'count' => count($items)], 'market', 60);
    }
    $lastGood = vneCacheGet('sim_commodity_quotes_last_good', VNE_SIM_COMMODITY_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['items'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}

function vneGetCommodityCandles(string $symbol, string $range): array {
    $symbol = strtoupper(trim($symbol));
    if (!in_array($symbol, VNE_SIM_COMMODITY_SYMBOLS, true)) $symbol = 'GC=F';
    if (!isset(VNE_SIM_CANDLE_RANGES[$range])) $range = '1d';
    $spec = VNE_SIM_CANDLE_RANGES[$range];
    $key = 'sim_commodity_candles_v1_' . preg_replace('/[^A-Z0-9]/', '_', $symbol) . '_' . $range;
    $cached = vneCacheGet($key, $spec['ttl'], 'market');
    if (is_array($cached) && !empty($cached['bars'])) return $cached;
    $raw = vneMacroFetchMany(['h' => vneYahooChartUrl($symbol, $spec['range'], $spec['interval'])], 8)['h'];
    [$bars, $meta] = vneParseYahooCandles($raw);
    if (count($bars) >= 2) {
        $out = [
            'symbol' => $symbol,
            'range' => $range,
            'interval' => $spec['interval'],
            'currency' => (string)($meta['currency'] ?? 'USD'),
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
    return ['symbol' => $symbol, 'range' => $range, 'interval' => $spec['interval'], 'currency' => 'USD', 'prevClose' => null, 'bars' => [], 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}
