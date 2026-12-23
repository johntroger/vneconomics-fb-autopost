<?php
/**
 * Sàn Tín chỉ Carbon Mô phỏng (/mo-phong/san-tin-chi-carbon/): giá thật từ Yahoo Finance.
 *
 *   EUA      CO2.L   SparkChange Physical Carbon EUA ETC (LSE, EUR): mỗi chứng chỉ ứng với 1 tấn EUA
 *   EUA_MI   CO2.MI  cùng quỹ trên sàn Milan, dùng khi London chưa có giá mới hơn
 *   KCCA     KCCA    KraneShares California Carbon Allowance ETF (USD): giá CCA ước tính phía client
 *   KRBN     KRBN    KraneShares Global Carbon ETF: chỉ báo thị trường carbon toàn cầu
 *   EURVND, GBPVND, USDVND, CNYVND  tỷ giá quy đổi sang đồng
 *
 * Các giá tham chiếu khác (VN2025 trên HNX, UK ETS, CEA Trung Quốc, thị trường tự nguyện) nằm trong
 * src/features/sim/carbon/carbonSimModel.ts kèm ngày và nguồn.
 *
 * Feeds (api/market_feed.php):
 *   ?feed=carbon_quotes                           bảng giá, cache 60 giây, giữ bản tốt gần nhất 7 ngày
 *   ?feed=carbon_candles&symbol=EUA&range=1y      EUA|KCCA|KRBN, 1d|5d|1mo|6mo|1y|5y
 *
 * Cần api/core/macro_commodities.php (vneMacroFetchMany, vneYahooChartUrl) và
 * api/core/commodity_sim.php (vneParseYahooQuote, vneParseYahooCandles, VNE_SIM_CANDLE_RANGES) nạp trước.
 */

const VNE_SIM_CARBON_SYMBOLS = [
    'EUA' => 'CO2.L',
    'EUA_MI' => 'CO2.MI',
    'KCCA' => 'KCCA',
    'KRBN' => 'KRBN',
    'EURVND' => 'EURVND=X',
    'GBPVND' => 'GBPVND=X',
    'USDVND' => 'USDVND=X',
    'CNYVND' => 'CNYVND=X',
];
const VNE_SIM_CARBON_CANDLE_IDS = ['EUA', 'KCCA', 'KRBN'];
const VNE_SIM_CARBON_TTL = 60;
const VNE_SIM_CARBON_LAST_GOOD_TTL = 7 * 86400;

/** Giá chứng chỉ CBAM đã công bố: [['quarter', 'eur', 'published'], ...], quý mới nhất ở cuối. */
function vneCbamPrices(): array {
    return json_decode((string)file_get_contents(__DIR__ . '/carbon_reference.json'), true)['cbam'] ?? [];
}

/** Pure: parse every Yahoo payload in the board order. */
function vneCarbonBuildItems(array $raw, int $now): array {
    $out = [];
    foreach (VNE_SIM_CARBON_SYMBOLS as $id => $sym) {
        $q = vneParseYahooQuote($sym, $raw[$id] ?? null, $now, 4);
        if ($q === null) continue;
        $q['id'] = $id;
        $out[] = $q;
    }
    return $out;
}

/** Pure: a board is usable when it has at least one carbon price (the FX legs alone are not enough). */
function vneCarbonUsable(array $items): bool {
    foreach ($items as $it) {
        if (in_array($it['id'] ?? '', ['EUA', 'EUA_MI', 'KCCA'], true)) return true;
    }
    return false;
}

function vneGetCarbonQuotes(bool $allowNetwork = true): array {
    $cached = vneCacheGet('sim_carbon_quotes_v1', VNE_SIM_CARBON_TTL, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;

    $recentFail = $allowNetwork ? vneCacheGet('sim_carbon_quotes_fail', 60, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $urls = [];
        foreach (VNE_SIM_CARBON_SYMBOLS as $id => $sym) $urls[$id] = vneYahooChartUrl($sym, '1d', '5m');
        $raw = vneMacroFetchMany($urls, 8);
        $items = vneCarbonBuildItems($raw, time());
        if (vneCarbonUsable($items)) {
            $out = ['items' => $items, 'live' => true, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance (SparkChange EUA ETC, KraneShares KCCA/KRBN, tỷ giá)'];
            vneCacheSet('sim_carbon_quotes_v1', $out, 'market', VNE_SIM_CARBON_TTL);
            vneCacheSet('sim_carbon_quotes_last_good', $out, 'market', VNE_SIM_CARBON_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('sim_carbon_quotes_fail', ['at' => gmdate('c'), 'count' => count($items)], 'market', 60);
    }
    $lastGood = vneCacheGet('sim_carbon_quotes_last_good', VNE_SIM_CARBON_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['items'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}

function vneGetCarbonCandles(string $id, string $range): array {
    $id = strtoupper(trim($id));
    if (!in_array($id, VNE_SIM_CARBON_CANDLE_IDS, true)) $id = 'EUA';
    if (!isset(VNE_SIM_CANDLE_RANGES[$range])) $range = '1y';
    $spec = VNE_SIM_CANDLE_RANGES[$range];
    $key = 'sim_carbon_candles_v1_' . $id . '_' . $range;
    $cached = vneCacheGet($key, $spec['ttl'], 'market');
    if (is_array($cached) && !empty($cached['bars'])) return $cached;
    $raw = vneMacroFetchMany(['h' => vneYahooChartUrl(VNE_SIM_CARBON_SYMBOLS[$id], $spec['range'], $spec['interval'])], 8)['h'];
    [$bars, $meta] = vneParseYahooCandles($raw, 4);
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
