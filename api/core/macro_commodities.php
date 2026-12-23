<?php
/**
 * Trang Vĩ mô & Hàng hóa (/thi-truong/vi-mo-hang-hoa/): giá hàng hóa thế giới, giá xăng dầu
 * Petrolimex và số liệu vĩ mô Việt Nam (IMF WEO + World Bank).
 *
 * Nguồn keyless (kiểm 18/12/2026 bằng trình duyệt):
 *   - Yahoo Finance  GET https://query1.finance.yahoo.com/v8/finance/chart/{SYM}?range=1y&interval=1d
 *       hợp đồng tương lai: dầu Brent BZ=F, WTI CL=F, khí NG=F, xăng RB=F, dầu diesel HO=F, vàng GC=F,
 *       bạc SI=F, bạch kim PL=F, đồng HG=F, nhôm ALI=F, thép HRC=F, cà phê KC=F, gạo ZR=F, đường SB=F,
 *       bông CT=F, ca cao CC=F, lúa mì ZW=F, ngô ZC=F, đậu tương ZS=F, heo HE=F; chỉ số DXY, lợi suất
 *       Mỹ 10 năm ^TNX, USD/VND. (TIO=F quặng sắt và RC=F cà phê Robusta không còn dữ liệu.)
 *   - Petrolimex     GET portals.petrolimex.com.vn/~apis/portals/cms.item/search?x-request=<base64 JSON>
 *       bảng giá bán lẻ vùng 1 / vùng 2 (Zone1Price, Zone2Price, LastModified).
 *   - IMF DataMapper GET https://www.imf.org/external/datamapper/api/v1/{INDICATOR}
 *       (WEO tháng 10/2026: số thực tế + dự báo tới 2031; trả về mọi nước, lọc ở máy chủ).
 *   - World Bank     GET https://api.worldbank.org/v2/country/VNM/indicator/{CODE}?format=json&date=2000:2026
 *
 * Feeds (api/market_feed.php):
 *   ?feed=commodities                              bảng giá + thay đổi 1N/1T/1Th/YTD/1N + sparkline
 *   ?feed=commodity_history&symbol=BZ=F&range=1y    1mo|3mo|6mo|1y|5y|10y
 *   ?feed=fuel_vn                                  giá xăng dầu Petrolimex + lịch sử điều chỉnh tự lưu
 *   ?feed=macro_vn                                 IMF (Việt Nam + 8 nước so sánh) + World Bank
 */

require_once __DIR__ . '/fuel_history.php';

const VNE_COMMODITY_SYMBOLS = [
    'BZ=F', 'CL=F', 'NG=F', 'RB=F', 'HO=F',
    'GC=F', 'SI=F', 'PL=F', 'HG=F', 'ALI=F', 'HRC=F',
    'KC=F', 'ZR=F', 'SB=F', 'CT=F', 'CC=F', 'ZW=F', 'ZC=F', 'ZS=F', 'HE=F',
    'DX-Y.NYB', '^TNX', 'USDVND=X',
];
const VNE_COMMODITY_TTL = 600;
const VNE_COMMODITY_LAST_GOOD_TTL = 7 * 86400;
const VNE_COMMODITY_HISTORY_RANGES = [
    '1mo' => ['range' => '1mo', 'interval' => '1d', 'ttl' => 1800],
    '3mo' => ['range' => '3mo', 'interval' => '1d', 'ttl' => 1800],
    '6mo' => ['range' => '6mo', 'interval' => '1d', 'ttl' => 3600],
    '1y' => ['range' => '1y', 'interval' => '1d', 'ttl' => 3600],
    '5y' => ['range' => '5y', 'interval' => '1wk', 'ttl' => 21600],
    '10y' => ['range' => '10y', 'interval' => '1mo', 'ttl' => 43200],
];

const VNE_FUEL_TTL = 3600;
const VNE_FUEL_LAST_GOOD_TTL = 30 * 86400;
const VNE_FUEL_HISTORY_KEY = 'market_fuel_history_v1';

const VNE_MACRO_VN_TTL = 86400;
const VNE_MACRO_VN_LAST_GOOD_TTL = 60 * 86400;
const VNE_MACRO_COUNTRIES = ['VNM', 'CHN', 'IND', 'IDN', 'THA', 'MYS', 'PHL', 'SGP', 'KHM'];
const VNE_IMF_INDICATORS = [
    'NGDP_RPCH' => '%',
    'PCPIPCH' => '%',
    'NGDPDPC' => 'USD',
    'NGDPD' => 'bn USD',
    'PPPPC' => 'USD PPP',
    'LUR' => '%',
    'BCA_NGDPD' => '% GDP',
    'GGXWDG_NGDP' => '% GDP',
    'GGXCNL_NGDP' => '% GDP',
];
const VNE_WB_INDICATORS = [
    'exportsPctGdp' => ['code' => 'NE.EXP.GNFS.ZS', 'unit' => '% GDP'],
    'importsPctGdp' => ['code' => 'NE.IMP.GNFS.ZS', 'unit' => '% GDP'],
    'fdiPctGdp' => ['code' => 'BX.KLT.DINV.WD.GD.ZS', 'unit' => '% GDP'],
    'fdiUsd' => ['code' => 'BX.KLT.DINV.CD.WD', 'unit' => 'USD'],
    'remittancesPctGdp' => ['code' => 'BX.TRF.PWKR.DT.GD.ZS', 'unit' => '% GDP'],
    'manufacturingPctGdp' => ['code' => 'NV.IND.MANF.ZS', 'unit' => '% GDP'],
    'population' => ['code' => 'SP.POP.TOTL', 'unit' => 'people'],
];

/** Parallel GET (reuses the FX helper when loaded). */
function vneMacroFetchMany(array $urls, int $timeout = 10): array {
    if (function_exists('vneFxFetchMany')) {
        return vneFxFetchMany($urls, $timeout);
    }
    $out = [];
    foreach ($urls as $k => $url) {
        $ctx = stream_context_create(['http' => ['timeout' => $timeout, 'header' => "User-Agent: Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.3)\r\n"]]);
        $body = @file_get_contents($url, false, $ctx);
        $out[$k] = $body !== false ? (string)$body : null;
    }
    return $out;
}

/** Single GET with diagnostics: ['code'=>int,'body'=>?string,'err'=>string,'ms'=>int]. */
function vneMacroHttp(string $url, int $timeout = 12, array $headers = [], ?string $ua = null, bool $ipv4 = false): array {
    $t0 = microtime(true);
    if (!function_exists('curl_init')) {
        $ctx = stream_context_create(['http' => ['timeout' => $timeout, 'ignore_errors' => true, 'header' => 'User-Agent: ' . ($ua ?? 'VNEconomics-MarketBot/1.0') . "\r\n" . implode("\r\n", $headers)]]);
        $body = @file_get_contents($url, false, $ctx);
        $code = 0;
        foreach (($http_response_header ?? []) as $h) if (preg_match('#^HTTP/\S+\s+(\d+)#', $h, $m)) $code = (int)$m[1];
        return ['code' => $code, 'body' => ($body !== false && $code >= 200 && $code < 400) ? (string)$body : null, 'err' => $body === false ? 'stream failed' : '', 'ms' => (int)((microtime(true) - $t0) * 1000)];
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_USERAGENT => $ua ?? 'VNEconomics-MarketBot/1.0 (+https://vneconomics.com)',
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_ENCODING => '',
        CURLOPT_HTTPHEADER => $headers,
    ]);
    if ($ipv4) {
        curl_setopt($ch, CURLOPT_IPRESOLVE, CURL_IPRESOLVE_V4);
        curl_setopt($ch, CURLOPT_HTTP_VERSION, CURL_HTTP_VERSION_1_1);
    }
    $body = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    $ok = $body !== false && $code >= 200 && $code < 400;
    return ['code' => $code, 'body' => $ok ? (string)$body : null, 'err' => $err ?: ($ok ? '' : 'HTTP ' . $code . ' ' . substr(is_string($body) ? $body : '', 0, 80)), 'ms' => (int)((microtime(true) - $t0) * 1000)];
}

const VNE_BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

/** Petrolimex API ways to try, in order: [label, url, ipv4]. www.petrolimex.com.vn serves the same API. */
function vnePetrolimexVariants(): array {
    $url = vnePetrolimexUrl();
    $www = str_replace('https://portals.petrolimex.com.vn/', 'https://www.petrolimex.com.vn/', $url);
    return [['portals', $url, false], ['www', $www, true]];
}

/** Petrolimex API, with the headers a browser on petrolimex.com.vn sends; first variant that answers. */
function vneFetchPetrolimex(?array &$tried = null): array {
    $tried = [];
    $headers = [
        'Accept: application/json, text/plain, */*',
        'Accept-Language: vi-VN,vi;q=0.9,en;q=0.8',
        'Referer: https://www.petrolimex.com.vn/',
    ];
    $r = ['code' => 0, 'body' => null, 'err' => 'not tried', 'ms' => 0];
    foreach (vnePetrolimexVariants() as [$label, $url, $v4]) {
        $r = vneMacroHttp($url, 8, $headers, VNE_BROWSER_UA, $v4);
        $tried[$label] = ['ok' => $r['body'] !== null, 'code' => $r['code'], 'ms' => $r['ms'], 'err' => substr($r['err'], 0, 100)];
        if ($r['body'] !== null && vneParsePetrolimex($r['body']) !== null) return $r;
    }
    return $r;
}

/** World Bank GET, retried over IPv4 when the default route times out. */
function vneFetchWorldBank(string $code, int $timeout = 8): array {
    $r = vneMacroHttp(vneWorldBankUrl($code), $timeout);
    if ($r['body'] === null) $r = vneMacroHttp(vneWorldBankUrl($code), $timeout, [], null, true);
    return $r;
}

function vneWorldBankUrl(string $code): string {
    return 'https://api.worldbank.org/v2/country/VNM/indicator/' . $code . '?format=json&per_page=40';
}

/** Pure: World Bank JSON → [year => value] ascending. */
function vneParseWorldBank(?string $raw): array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    $series = [];
    if (isset($j[1]) && is_array($j[1])) {
        foreach ($j[1] as $pt) {
            if (!isset($pt['value']) || $pt['value'] === null) continue;
            $series[(string)$pt['date']] = round((float)$pt['value'], 3);
        }
    }
    ksort($series);
    return $series;
}

/** Live reachability of every upstream (for ?feed=source_check). */
function vneMacroSourceCheck(): array {
    $cached = vneCacheGet('market_source_check_v3', 600, 'market');
    if (is_array($cached)) return $cached;
    $checks = [
        'yahoo' => fn() => vneMacroHttp(vneYahooChartUrl('BZ=F', '5d', '1d'), 10),
        'imf' => fn() => vneMacroHttp('https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH/VNM', 12),
        'worldbank' => fn() => vneMacroHttp(vneWorldBankUrl('SP.POP.TOTL'), 8),
        'worldbank_ipv4' => fn() => vneMacroHttp(vneWorldBankUrl('SP.POP.TOTL'), 8, [], null, true),
        'webgia_fuel' => fn() => vneMacroHttp(VNE_WEBGIA_FUEL_URL, 10, ['Accept: text/html'], VNE_BROWSER_UA),
    ];
    $out = ['checkedAt' => gmdate('c'), 'sources' => []];
    vneFetchPetrolimex($tried);
    foreach ($tried as $label => $t) $out['sources']['petrolimex_' . $label] = $t;
    foreach ($checks as $k => $fn) {
        $r = $fn();
        $out['sources'][$k] = ['ok' => $r['body'] !== null, 'code' => $r['code'], 'ms' => $r['ms'], 'bytes' => strlen((string)$r['body']), 'err' => substr($r['err'], 0, 120)];
    }
    vneCacheSet('market_source_check_v3', $out, 'market', 600);
    return $out;
}

function vneYahooChartUrl(string $symbol, string $range, string $interval): string {
    return 'https://query1.finance.yahoo.com/v8/finance/chart/' . rawurlencode($symbol) . '?range=' . $range . '&interval=' . $interval . '&includePrePost=false';
}

/** Daily closes [[t, close], ...] from a Yahoo chart payload, nulls dropped. */
function vneYahooCloses(?string $raw): array {
    if ($raw === null) return [[], []];
    $j = json_decode($raw, true);
    $r = $j['chart']['result'][0] ?? null;
    if (!is_array($r)) return [[], []];
    $ts = $r['timestamp'] ?? [];
    $cl = $r['indicators']['quote'][0]['close'] ?? [];
    $pts = [];
    foreach ($ts as $i => $t) {
        $v = $cl[$i] ?? null;
        if ($v === null || !is_numeric($v) || (float)$v <= 0) continue;
        $pts[] = [(int)$t, (float)$v];
    }
    return [$pts, is_array($r['meta'] ?? null) ? $r['meta'] : []];
}

/** Percent change from the last close on or before $t to $last. */
function vneCloseChange(array $pts, int $t, float $last): ?float {
    $base = null;
    foreach ($pts as $p) {
        if ($p[0] <= $t) $base = $p[1];
        else break;
    }
    if ($base === null || $base <= 0) return null;
    return round(($last - $base) / $base * 100, 2);
}

/** Pure: summarise one symbol's year of daily closes. */
function vneSummariseCommodity(string $symbol, array $pts, array $meta, int $now): ?array {
    if (count($pts) < 2) return null;
    $lastPt = $pts[count($pts) - 1];
    $last = isset($meta['regularMarketPrice']) && (float)$meta['regularMarketPrice'] > 0 ? (float)$meta['regularMarketPrice'] : $lastPt[1];
    $lastT = isset($meta['regularMarketTime']) ? (int)$meta['regularMarketTime'] : $lastPt[0];
    // Previous close = last daily close strictly before the latest session's day
    $prev = null;
    $lastDay = gmdate('Y-m-d', $lastPt[0]);
    for ($i = count($pts) - 1; $i >= 0; $i--) {
        if (gmdate('Y-m-d', $pts[$i][0]) !== $lastDay) {
            $prev = $pts[$i][1];
            break;
        }
    }
    if ($prev === null) $prev = $pts[count($pts) - 2][1];
    $vals = array_column($pts, 1);
    $yearStart = (int)gmmktime(0, 0, 0, 1, 1, (int)gmdate('Y', $lastT)) - 1;
    $spark = array_map(static fn($p) => round($p[1], 4), array_slice($pts, -30));
    return [
        'symbol' => $symbol,
        'name' => (string)($meta['shortName'] ?? $meta['longName'] ?? $symbol),
        'currency' => (string)($meta['currency'] ?? 'USD'),
        'exchange' => (string)($meta['exchangeName'] ?? ''),
        'price' => round($last, 4),
        'prevClose' => round($prev, 4),
        'ch1d' => $prev > 0 ? round(($last - $prev) / $prev * 100, 2) : null,
        'ch1w' => vneCloseChange($pts, $lastT - 7 * 86400, $last),
        'ch1m' => vneCloseChange($pts, $lastT - 30 * 86400, $last),
        'ch3m' => vneCloseChange($pts, $lastT - 91 * 86400, $last),
        'chYtd' => $pts[0][0] <= $yearStart ? vneCloseChange($pts, $yearStart, $last) : null,
        'ch1y' => $pts[0][0] <= $lastT - 360 * 86400 ? round(($last - $pts[0][1]) / $pts[0][1] * 100, 2) : null,
        'high52' => round(max(max($vals), $last), 4),
        'low52' => round(min(min($vals), $last), 4),
        'spark' => $spark,
        'time' => $lastT,
        // Stale = no print for 5+ days (expired contract or dead symbol)
        'stale' => ($now - $lastT) > 5 * 86400,
    ];
}

/** Bảng giá nhiều mã Yahoo từ một năm giá đóng cửa: [mã => tóm tắt]. $eachPts nhận (mã, điểm giá) nếu cần tính thêm. */
function vneYahooBoard(array $symbols, ?callable $eachPts = null): array {
    $urls = [];
    foreach ($symbols as $s) $urls[$s] = vneYahooChartUrl($s, '1y', '1d');
    $raw = vneMacroFetchMany($urls, 10);
    $items = [];
    $now = time();
    foreach ($symbols as $s) {
        [$pts, $meta] = vneYahooCloses($raw[$s] ?? null);
        $sum = vneSummariseCommodity($s, $pts, $meta, $now);
        if ($sum === null) continue;
        $items[$s] = $sum;
        if ($eachPts) $eachPts($s, $pts);
    }
    return $items;
}

function vneGetCommodities(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_commodities_v1', VNE_COMMODITY_TTL, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;

    $recentFail = $allowNetwork ? vneCacheGet('market_commodities_fail', 600, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $items = array_values(vneYahooBoard(VNE_COMMODITY_SYMBOLS));
        if (count($items) >= 8) {
            $out = ['items' => $items, 'live' => true, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance (CME, ICE, NYMEX, COMEX, CBOT futures)'];
            vneCacheSet('market_commodities_v1', $out, 'market', VNE_COMMODITY_TTL);
            vneCacheSet('market_commodities_last_good', $out, 'market', VNE_COMMODITY_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('market_commodities_fail', ['at' => gmdate('c'), 'count' => count($items)], 'market', 600);
    }
    $lastGood = vneCacheGet('market_commodities_last_good', VNE_COMMODITY_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['items'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance'];
}

function vneGetCommodityHistory(string $symbol, string $range): array {
    $symbol = strtoupper(trim($symbol));
    if (!in_array($symbol, VNE_COMMODITY_SYMBOLS, true)) $symbol = 'BZ=F';
    return vneYahooHistory($symbol, $range, 'market_commodity_hist_v1_');
}

/** Lịch sử giá đóng cửa một mã Yahoo; nơi gọi phải kiểm mã trong danh sách cho phép trước. */
function vneYahooHistory(string $symbol, string $range, string $keyPrefix): array {
    if (!isset(VNE_COMMODITY_HISTORY_RANGES[$range])) $range = '1y';
    $spec = VNE_COMMODITY_HISTORY_RANGES[$range];
    $key = $keyPrefix . preg_replace('/[^A-Z0-9]/', '_', $symbol) . '_' . $range;
    $cached = vneCacheGet($key, $spec['ttl'], 'market');
    if (is_array($cached) && !empty($cached['points'])) return $cached;
    $raw = vneMacroFetchMany(['h' => vneYahooChartUrl($symbol, $spec['range'], $spec['interval'])], 10)['h'];
    [$pts, $meta] = vneYahooCloses($raw);
    if (count($pts) >= 2) {
        $out = [
            'symbol' => $symbol,
            'range' => $range,
            'currency' => (string)($meta['currency'] ?? 'USD'),
            'points' => array_map(static fn($p) => ['t' => $p[0], 'v' => round($p[1], 4)], $pts),
            'source' => 'Yahoo Finance',
        ];
        vneCacheSet($key, $out, 'market', $spec['ttl']);
        vneCacheSet($key . '_last_good', $out, 'market', 30 * 86400);
        return $out;
    }
    $lastGood = vneCacheGet($key . '_last_good', 30 * 86400, 'market');
    if (is_array($lastGood)) return $lastGood;
    return ['symbol' => $symbol, 'range' => $range, 'currency' => 'USD', 'points' => [], 'source' => 'Yahoo Finance'];
}

/** Petrolimex price list request (base64 JSON filter on the public CMS API). */
function vnePetrolimexUrl(): string {
    $req = [
        'FilterBy' => ['And' => [
            ['SystemID' => ['Equals' => '6783dc1271ff449e95b74a9520964169']],
            ['RepositoryID' => ['Equals' => 'a95451e23b474fe5886bfb7cf843f53c']],
            ['RepositoryEntityID' => ['Equals' => '3801378fe1e045b1afa10de7c5776124']],
            ['Status' => ['Equals' => 'Published']],
        ]],
        'SortBy' => ['LastModified' => 'Descending'],
        'Pagination' => ['TotalRecords' => -1, 'TotalPages' => 0, 'PageSize' => 0, 'PageNumber' => 0],
    ];
    return 'https://portals.petrolimex.com.vn/~apis/portals/cms.item/search?x-request=' . rtrim(base64_encode(json_encode($req)), '=');
}

/** Stable product id from a Vietnamese fuel name, the same for Petrolimex and webgia.com. */
function vneFuelId(string $name): string {
    $n = mb_strtolower($name, 'UTF-8');
    if (str_contains($n, 'hỏa') || str_contains($n, 'kerosene')) return 'kerosene';
    if (str_contains($n, 'mazut') || preg_match('/\bfo\b/u', $n)) return 'mazut-' . (preg_match('/(\d+(?:[,.]\d+)?)\s*s/u', $n, $m) ? str_replace([',', '.'], '', $m[1]) : 'x');
    if (preg_match('/\bdo\b|diesel/u', $n)) {
        if (str_contains($n, '0,001') || str_contains($n, '0.001')) return 'do-0001s';
        if (str_contains($n, '0,05') || str_contains($n, '0.05')) return 'do-005s';
        return 'do';
    }
    if (str_contains($n, '92')) return 'ron92';
    if (str_contains($n, '95')) {
        if (preg_match('/iii|mức\s*3/u', $n)) return 'ron95-iii';
        if (preg_match('/-v\b|mức\s*5|\bv\b/u', $n)) return 'ron95-v';
        return 'ron95';
    }
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $n) ?: ''), '-');
    return $slug !== '' ? $slug : 'fuel-' . substr(md5($n), 0, 6);
}

const VNE_FUEL_EN = [
    'ron95-v' => 'RON 95 gasoline (Euro 5)',
    'ron95-iii' => 'RON 95 gasoline (Euro 3)',
    'ron95' => 'RON 95 gasoline',
    'ron92' => 'E5 RON 92 gasoline',
    'do-0001s' => 'Diesel 0.001S (Euro 5)',
    'do-005s' => 'Diesel 0.05S (Euro 2)',
    'do' => 'Diesel',
    'kerosene' => 'Kerosene 2-K',
];

const VNE_WEBGIA_FUEL_URL = 'https://webgia.com/gia-xang-dau/petrolimex/';

/** Pure: webgia.com Petrolimex page → same shape as vneParsePetrolimex (fallback when Petrolimex refuses the server). */
function vneParseWebgiaFuel(?string $html): ?array {
    if ($html === null || $html === '') return null;
    if (!preg_match('#<table[^>]*>\s*<thead>.*?Vùng 1.*?</thead>\s*<tbody>(.*?)</tbody>#su', $html, $tb)) return null;
    preg_match_all('#<tr>\s*<th>(.*?)</th>\s*<td[^>]*>([\d.,]+)</td>\s*<td[^>]*>([\d.,]+)</td>#su', $tb[1], $rows, PREG_SET_ORDER);
    $items = [];
    foreach ($rows as $i => $r) {
        $name = trim(html_entity_decode(strip_tags($r[1]), ENT_QUOTES, 'UTF-8'));
        $z1 = (int)str_replace(['.', ','], '', $r[2]);
        $z2 = (int)str_replace(['.', ','], '', $r[3]);
        if ($name === '' || $z1 < 5000 || $z1 > 100000) continue;
        $id = vneFuelId($name);
        $items[] = ['id' => $id, 'name' => $name, 'nameEn' => VNE_FUEL_EN[$id] ?? ('Fuel product ' . ($i + 1)), 'zone1' => $z1, 'zone2' => $z2, 'order' => $i, 'modifiedAt' => ''];
    }
    if (count($items) < 3) return null;
    $at = '';
    if (preg_match('#cập nhật (?:mới nhất )?(?:vào )?lúc\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s+(\d{1,2})/(\d{1,2})/(\d{4})#iu', $html, $m)) {
        $at = sprintf('%04d-%02d-%02dT%02d:%02d:%02d+07:00', $m[6], $m[5], $m[4], $m[1], $m[2], (int)($m[3] ?? 0));
    }
    foreach ($items as &$it) $it['modifiedAt'] = $at;
    unset($it);
    return ['items' => $items, 'effectiveAt' => $at];
}

/** Pure: Petrolimex JSON → sorted product list. */
function vneParsePetrolimex(?string $raw): ?array {
    if ($raw === null) return null;
    $j = json_decode($raw, true);
    $objs = $j['Objects'] ?? null;
    if (!is_array($objs)) return null;
    $items = [];
    $latest = '';
    foreach ($objs as $o) {
        $z1 = (float)($o['Zone1Price'] ?? 0);
        $title = trim((string)($o['Title'] ?? ''));
        if ($z1 <= 0 || $title === '') continue;
        $mod = (string)($o['LastModified'] ?? '');
        if ($mod > $latest) $latest = $mod;
        $items[] = [
            'id' => vneFuelId($title),
            'name' => $title,
            'nameEn' => VNE_FUEL_EN[vneFuelId($title)] ?? trim((string)($o['EnglishTitle'] ?? $title)),
            'zone1' => (int)round($z1),
            'zone2' => (int)round((float)($o['Zone2Price'] ?? 0)),
            'order' => (int)($o['DIsplayOrder'] ?? 99),
            'modifiedAt' => $mod,
        ];
    }
    if (count($items) < 3) return null;
    usort($items, static fn($a, $b) => $a['order'] <=> $b['order']);
    return ['items' => $items, 'effectiveAt' => $latest];
}

/** Append a snapshot when Petrolimex publishes new prices; returns the full history. */
function vneRecordFuelHistory(array $items, string $effectiveAt): array {
    $hist = vneHistoryGet(VNE_FUEL_HISTORY_KEY);
    if (!is_array($hist)) $hist = [];
    $prices = [];
    foreach ($items as $it) $prices[$it['id']] = $it['zone1'];
    $last = $hist[count($hist) - 1] ?? null;
    if (!$last || ($last['prices'] ?? []) != $prices) {
        $hist[] = ['at' => $effectiveAt ?: gmdate('c'), 'prices' => $prices];
        $hist = array_slice($hist, -400);
        vneHistorySet(VNE_FUEL_HISTORY_KEY, $hist);
    }
    return $hist;
}

/** Current Petrolimex list + full history (seed table and recorded changes). */
function vneGetFuelPrices(bool $allowNetwork = true): array {
    $out = vneLoadFuelPrices($allowNetwork);
    $out['history'] = vneMergeFuelHistory(is_array($out['history'] ?? null) ? $out['history'] : []);
    return $out;
}

function vneLoadFuelPrices(bool $allowNetwork): array {
    $cached = vneCacheGet('market_fuel_v1', VNE_FUEL_TTL, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;
    $recentFail = $allowNetwork ? vneCacheGet('market_fuel_fail', 900, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $resp = vneFetchPetrolimex();
        $parsed = vneParsePetrolimex($resp['body']);
        $via = 'Petrolimex';
        $viaUrl = 'https://www.petrolimex.com.vn/';
        if ($parsed === null) {
            $alt = vneMacroHttp(VNE_WEBGIA_FUEL_URL, 10, ['Accept: text/html', 'Accept-Language: vi-VN,vi;q=0.9'], VNE_BROWSER_UA);
            $parsed = vneParseWebgiaFuel($alt['body']);
            if ($parsed !== null) { $via = 'Petrolimex (qua webgia.com)'; $viaUrl = VNE_WEBGIA_FUEL_URL; }
            else $resp['err'] .= ' | webgia: ' . $alt['err'];
        }
        if ($parsed !== null) {
            $hist = vneRecordFuelHistory($parsed['items'], $parsed['effectiveAt']);
            $out = $parsed + ['history' => $hist, 'live' => true, 'updatedAt' => gmdate('c'), 'source' => $via, 'sourceUrl' => $viaUrl];
            vneCacheSet('market_fuel_v1', $out, 'market', VNE_FUEL_TTL);
            vneCacheSet('market_fuel_last_good', $out, 'market', VNE_FUEL_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('market_fuel_fail', ['at' => gmdate('c'), 'code' => $resp['code'], 'err' => substr($resp['err'], 0, 160)], 'market', 1800);
    }
    $lastGood = vneCacheGet('market_fuel_last_good', VNE_FUEL_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['items'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['items' => [], 'effectiveAt' => '', 'history' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Petrolimex'];
}

/** Pure: keep only the wanted countries and years from an IMF DataMapper payload. */
function vneParseImfIndicator(?string $raw, string $id, array $countries, int $fromYear): array {
    if ($raw === null) return [];
    $j = json_decode($raw, true);
    $vals = $j['values'][$id] ?? null;
    if (!is_array($vals)) return [];
    $out = [];
    foreach ($countries as $c) {
        if (!isset($vals[$c]) || !is_array($vals[$c])) continue;
        $series = [];
        foreach ($vals[$c] as $year => $v) {
            if ((int)$year < $fromYear || !is_numeric($v)) continue;
            $series[(string)$year] = round((float)$v, 3);
        }
        ksort($series);
        if ($series) $out[$c] = $series;
    }
    return $out;
}

function vneGetMacroVn(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_macro_vn_v1', VNE_MACRO_VN_TTL, 'market');
    $wbStale = is_array($cached) && empty($cached['wb']) && strtotime((string)($cached['updatedAt'] ?? '')) < time() - 3600;
    if (is_array($cached) && !empty($cached['imf']) && (!$allowNetwork || !$wbStale)) return $cached;
    $recentFail = $allowNetwork ? vneCacheGet('market_macro_vn_fail', 3600, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $urls = [];
        foreach (array_keys(VNE_IMF_INDICATORS) as $id) {
            $urls['imf_' . $id] = 'https://www.imf.org/external/datamapper/api/v1/' . $id . '/' . implode('/', VNE_MACRO_COUNTRIES);
        }
        foreach (VNE_WB_INDICATORS as $key => $meta) {
            $urls['wb_' . $key] = vneWorldBankUrl($meta['code']);
        }
        $urls['imf_meta'] = 'https://www.imf.org/external/datamapper/api/v1/indicators/NGDP_RPCH';
        $raw = vneMacroFetchMany($urls, 15);
        $imf = [];
        foreach (VNE_IMF_INDICATORS as $id => $unit) {
            $data = vneParseImfIndicator($raw['imf_' . $id] ?? null, $id, VNE_MACRO_COUNTRIES, 2000);
            if ($data) $imf[$id] = ['unit' => $unit, 'countries' => $data];
        }
        $wb = [];
        $wbRetryOk = true;
        foreach (VNE_WB_INDICATORS as $key => $meta) {
            $series = vneParseWorldBank($raw['wb_' . $key] ?? null);
            if (!$series && $wbRetryOk) {
                // The parallel batch can be throttled by the World Bank: retry one by one.
                $series = vneParseWorldBank(vneFetchWorldBank($meta['code'])['body']);
                $wbRetryOk = (bool)$series; // stop retrying once the World Bank is unreachable
            }
            if ($series) $wb[$key] = ['unit' => $meta['unit'], 'code' => $meta['code'], 'series' => $series];
        }
        if (!$wb && is_array($cached) && !empty($cached['wb'])) $wb = $cached['wb'];
        $metaJ = isset($raw['imf_meta']) && $raw['imf_meta'] !== null ? json_decode($raw['imf_meta'], true) : null;
        $weo = (string)($metaJ['indicators']['NGDP_RPCH']['source'] ?? '');
        if (isset($imf['NGDP_RPCH']['countries']['VNM'])) {
            $out = [
                'imf' => $imf,
                'wb' => $wb,
                'weo' => $weo ?: 'World Economic Outlook',
                'currentYear' => (int)gmdate('Y'),
                'live' => true,
                'updatedAt' => gmdate('c'),
                'source' => 'IMF DataMapper (WEO) • World Bank Open Data',
            ];
            vneCacheSet('market_macro_vn_v1', $out, 'market', VNE_MACRO_VN_TTL);
            vneCacheSet('market_macro_vn_last_good', $out, 'market', VNE_MACRO_VN_LAST_GOOD_TTL);
            return $out;
        }
        vneCacheSet('market_macro_vn_fail', ['at' => gmdate('c')], 'market', 3600);
    }
    $lastGood = vneCacheGet('market_macro_vn_last_good', VNE_MACRO_VN_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['imf'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return ['imf' => [], 'wb' => [], 'weo' => '', 'currentYear' => (int)gmdate('Y'), 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'IMF • World Bank'];
}
