<?php
/**
 * DỮ LIỆU LỊCH SỬ CHO PHÒNG ĐỊNH LƯỢNG & DANH MỤC VĨ MÔ (/mo-phong/san-vi-mo/)
 * feed=macro_lab: giá cuối tháng của 5 chuỗi (từ 01/2012 đến tháng đã kết thúc gần nhất):
 *   vn      VN-Index, điểm      VPS histdatafeed (nến ngày, gộp thành tháng theo giờ Việt Nam); dự phòng DNSE
 *   us      S&P 500, điểm       Yahoo Finance ^GSPC (interval 1mo)
 *   goldUsd Vàng, USD/oz        Yahoo Finance GC=F
 *   btcUsd  Bitcoin, USD        Yahoo Finance BTC-USD (bắt đầu 09/2014)
 *   usdVnd  Tỷ giá USD/VND      Yahoo Finance USDVND=X
 * Trình duyệt quy đổi về VND và tự tính lợi suất, tương quan, biên hiệu quả… (src/features/sim/macro/).
 * Cache 12 giờ, bản tốt gần nhất 30 ngày. Tháng hiện tại (chưa kết thúc) bị bỏ.
 */

const VNE_MACRO_LAB_TTL = 43200;
const VNE_MACRO_LAB_LAST_GOOD_TTL = 2592000;
const VNE_MACRO_LAB_FROM = '2012-01';
const VNE_MACRO_LAB_YAHOO = [
    'us' => '^GSPC',
    'goldUsd' => 'GC=F',
    'btcUsd' => 'BTC-USD',
    'usdVnd' => 'USDVND=X',
];

/**
 * Giá đóng cửa theo tháng từ payload Yahoo chart interval=1mo: ['YYYY-MM' => close].
 * Nến tháng Yahoo bắt đầu ngày 1 theo giờ sàn (có thể là 23:00 UTC ngày cuối tháng trước),
 * nên cộng 3 ngày trước khi lấy tháng.
 */
function vneMacroLabYahooMonthly(?string $raw): array {
    if ($raw === null || $raw === '') return [];
    $j = json_decode($raw, true);
    $r = $j['chart']['result'][0] ?? null;
    if (!is_array($r)) return [];
    $ts = $r['timestamp'] ?? [];
    $q = $r['indicators']['quote'][0]['close'] ?? [];
    $adj = $r['indicators']['adjclose'][0]['adjclose'] ?? null;
    $out = [];
    foreach ($ts as $i => $t) {
        $v = $q[$i] ?? (is_array($adj) ? ($adj[$i] ?? null) : null);
        if (!is_numeric($t) || !is_numeric($v) || (float)$v <= 0) continue;
        $out[gmdate('Y-m', (int)$t + 3 * 86400)] = round((float)$v, 4);
    }
    ksort($out);
    return $out;
}

/** Nến ngày [{t, c}] → giá đóng cửa phiên cuối mỗi tháng theo giờ Việt Nam. */
function vneMacroLabDailyToMonthly(array $bars): array {
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $out = [];
    foreach ($bars as $b) {
        if (!isset($b['t'], $b['c']) || !is_numeric($b['c']) || (float)$b['c'] <= 0) continue;
        $ym = (new DateTimeImmutable('@' . (int)$b['t']))->setTimezone($tz)->format('Y-m');
        $out[$ym] = round((float)$b['c'], 2); // nến đã sắp tăng dần nên phiên sau ghi đè phiên trước
    }
    ksort($out);
    return $out;
}

/**
 * Ghép các chuỗi tháng thành trục chung từ $from đến tháng trước $nowYm (bỏ tháng chưa kết thúc).
 * @param array<string, array<string, float>> $maps
 */
/** Khoảng giá hợp lý: Yahoo USDVND=X có tháng trả 3210 hay 2,27, phải bỏ. */
const VNE_MACRO_LAB_RANGES = [
    'vn' => [200, 10000],
    'us' => [500, 50000],
    'goldUsd' => [200, 20000],
    'btcUsd' => [50, 10000000],
    'usdVnd' => [15000, 45000],
];

/** Bỏ điểm ngoài khoảng rồi lấp chỗ trống ngắn (≤ $maxGap tháng) bằng giá tháng trước. */
function vneMacroLabClean(array $values, array $range, int $maxGap = 2): array {
    $out = [];
    $last = null;
    $gap = 0;
    foreach ($values as $v) {
        $ok = is_float($v) || is_int($v);
        if ($ok && is_finite((float)$v) && $v >= $range[0] && $v <= $range[1]) {
            $out[] = (float)$v;
            $last = (float)$v;
            $gap = 0;
            continue;
        }
        if ($last !== null && ++$gap <= $maxGap) { $out[] = $last; continue; }
        $out[] = null;
    }
    return $out;
}

function vneMacroLabAlign(array $maps, string $nowYm, string $from = VNE_MACRO_LAB_FROM): array {
    $months = [];
    $cur = DateTimeImmutable::createFromFormat('!Y-m', $from, new DateTimeZone('UTC'));
    $stop = DateTimeImmutable::createFromFormat('!Y-m', $nowYm, new DateTimeZone('UTC'));
    if (!$cur || !$stop) return ['months' => [], 'series' => []];
    while ($cur < $stop) {
        $months[] = $cur->format('Y-m');
        $cur = $cur->modify('+1 month');
    }
    $series = [];
    foreach (['vn', 'us', 'goldUsd', 'btcUsd', 'usdVnd'] as $k) {
        $m = $maps[$k] ?? [];
        $series[$k] = vneMacroLabClean(array_map(static fn($ym) => isset($m[$ym]) ? (float)$m[$ym] : null, $months), VNE_MACRO_LAB_RANGES[$k]);
    }
    // Cắt các tháng đầu mà mọi chuỗi đều trống.
    $first = 0;
    $n = count($months);
    while ($first < $n) {
        $any = false;
        foreach ($series as $s) if ($s[$first] !== null) { $any = true; break; }
        if ($any) break;
        $first++;
    }
    if ($first > 0) {
        $months = array_slice($months, $first);
        foreach ($series as $k => $s) $series[$k] = array_slice($s, $first);
    }
    return ['months' => $months, 'series' => $series];
}

/** Đếm số tháng mà cả 5 chuỗi đều có giá. */
function vneMacroLabCompleteMonths(array $payload): int {
    $c = 0;
    foreach (($payload['months'] ?? []) as $i => $_) {
        $ok = true;
        foreach (($payload['series'] ?? []) as $s) if (($s[$i] ?? null) === null) { $ok = false; break; }
        if ($ok) $c++;
    }
    return $c;
}

function vneGetMacroLab(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_macro_lab_v2', VNE_MACRO_LAB_TTL, 'market');
    if (is_array($cached) && !empty($cached['months'])) return $cached;

    if ($allowNetwork && !is_array(vneCacheGet('market_macro_lab_fail', 900, 'market'))) {
        $urls = [];
        foreach (VNE_MACRO_LAB_YAHOO as $k => $sym) {
            $urls[$k] = 'https://query1.finance.yahoo.com/v8/finance/chart/' . rawurlencode($sym) . '?range=15y&interval=1mo&includePrePost=false';
        }
        $now = time();
        $fromTs = (int)gmmktime(0, 0, 0, 12, 1, 2011);
        $urls['vn'] = VNE_STOCK_HIST_API . '?' . http_build_query(['symbol' => 'VNINDEX', 'resolution' => 'D', 'from' => $fromTs, 'to' => $now]);
        $raw = vneStockFetchMany($urls, 15);

        $maps = [];
        foreach (array_keys(VNE_MACRO_LAB_YAHOO) as $k) $maps[$k] = vneMacroLabYahooMonthly($raw[$k] ?? null);
        $vnSource = 'VPS';
        $maps['vn'] = vneMacroLabDailyToMonthly(vneStockParseUdf($raw['vn'] ?? null));
        if (count($maps['vn']) < 24) {
            $dnse = VNE_STOCK_DNSE_API . 'index?' . http_build_query(['symbol' => 'VNINDEX', 'resolution' => '1D', 'from' => $fromTs, 'to' => $now]);
            $maps['vn'] = vneMacroLabDailyToMonthly(vneStockParseUdf(vneStockFetchMany(['d' => $dnse], 15)['d']));
            $vnSource = 'DNSE';
        }
        $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
        $payload = vneMacroLabAlign($maps, (new DateTimeImmutable('now', $tz))->format('Y-m'));
        $payload += [
            'sources' => [
                'vn' => $vnSource . ' (VN-Index)',
                'us' => 'Yahoo Finance (^GSPC)',
                'goldUsd' => 'Yahoo Finance (GC=F)',
                'btcUsd' => 'Yahoo Finance (BTC-USD)',
                'usdVnd' => 'Yahoo Finance (USDVND=X)',
            ],
            'counts' => array_map('count', $maps),
            'updatedAt' => gmdate('c'),
            'live' => true,
        ];
        if (vneMacroLabCompleteMonths($payload) >= 36) {
            vneCacheSet('market_macro_lab_v2', $payload, 'market', VNE_MACRO_LAB_TTL);
            vneCacheSet('market_macro_lab_v2_last_good', $payload, 'market', VNE_MACRO_LAB_LAST_GOOD_TTL);
            return $payload;
        }
        vneCacheSet('market_macro_lab_fail', ['at' => gmdate('c'), 'counts' => $payload['counts']], 'market', 900);
    }
    $last = vneCacheGet('market_macro_lab_v2_last_good', VNE_MACRO_LAB_LAST_GOOD_TTL, 'market');
    if (is_array($last) && !empty($last['months'])) return ['live' => false, 'stale' => true] + $last;
    return ['months' => [], 'series' => [], 'live' => false, 'updatedAt' => gmdate('c')];
}
