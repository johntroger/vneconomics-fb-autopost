<?php
/**
 * GIÁ CHỨNG KHOÁN: CHỈ SỐ, BẢNG GIÁ HOSE/HNX, KHỐI NGOẠI, LỊCH SỬ GIÁ
 * (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn công khai, miễn phí, không cần khóa (kiểm 18/12/2026):
 *   - Chỉ số     GET https://bgapidatafeed.vps.com.vn/getlistindexdetail/10,11,02,03
 *       (mc 10 = VN-Index, 11 = VN30, 02 = HNX-Index, 03 = UPCoM-Index; cIndex, oIndex = tham chiếu,
 *        vol = cổ phiếu, ot = "thay đổi|%|giá trị (triệu đồng)|số mã tăng|giảm|đứng giá")
 *   - Danh sách  GET https://bgapidatafeed.vps.com.vn/getlistckindex/{hose|hnx|VN30}
 *   - Bảng giá   GET https://bgapidatafeed.vps.com.vn/getliststockdata/FPT,VCB,...
 *       (giá theo nghìn đồng: r tham chiếu, c trần, f sàn, lastPrice, highPrice, lowPrice, avePrice;
 *        lot = khối lượng khớp / 10; fBVol, fSVolume = khối ngoại mua/bán / 10; fBValue, fSValue = nghìn đồng)
 *   - Lịch sử    GET https://histdatafeed.vps.com.vn/tradingview/history?symbol=VNINDEX&resolution=D&from=&to=
 *       (định dạng TradingView UDF: t, o, h, l, c, v; chỉ số theo điểm, cổ phiếu theo nghìn đồng)
 *   - Dự phòng lịch sử: DNSE https://services.entrade.com.vn/chart-api/v2/ohlcs/{index|stock}
 *
 * Bảng giá được cache 30 giây trong giờ giao dịch, 10 phút ngoài giờ, kèm bản tốt 5 ngày (qua cuối tuần, lễ).
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_STOCK_LAST_GOOD_TTL = 432000; // 5 ngày
const VNE_STOCK_BOARD_API = 'https://bgapidatafeed.vps.com.vn';
const VNE_STOCK_HIST_API = 'https://histdatafeed.vps.com.vn/tradingview/history';
const VNE_STOCK_DNSE_API = 'https://services.entrade.com.vn/chart-api/v2/ohlcs/';
/** Mã chỉ số VPS → mã hiển thị. */
const VNE_STOCK_INDEX_CODES = ['10' => 'VNINDEX', '11' => 'VN30', '02' => 'HNXINDEX', '03' => 'UPCOMINDEX'];
const VNE_STOCK_INDEX_SYMBOLS = ['VNINDEX', 'VN30', 'HNXINDEX', 'UPCOMINDEX'];
const VNE_STOCK_RANGES = ['1d', '1w', '1m', '3m', '6m', '1y', '5y'];

function vneStockNow(): DateTimeImmutable {
    return new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
}

/** Đang trong khung giờ giao dịch (thứ Hai đến thứ Sáu, 8:45 đến 15:05 giờ Việt Nam). */
function vneStockInSession(?DateTimeImmutable $now = null): bool {
    $now = $now ?? vneStockNow();
    if ((int)$now->format('N') >= 6) return false;
    $hm = (int)$now->format('Hi');
    return $hm >= 845 && $hm <= 1505;
}

/** Tải nhiều URL song song. Dùng chung bộ tải của trang tỷ giá nếu có. */
function vneStockFetchMany(array $urls, int $timeout = 8): array {
    if (function_exists('vneFxFetchMany')) return vneFxFetchMany($urls, $timeout);
    $out = [];
    foreach ($urls as $k => $url) {
        $ctx = stream_context_create(['http' => ['timeout' => $timeout, 'header' => "User-Agent: Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.3)\r\n"]]);
        $body = @file_get_contents($url, false, $ctx);
        $out[$k] = $body !== false ? (string)$body : null;
    }
    return $out;
}

function vneStockNum($v): float {
    $s = trim((string)$v);
    if ($s === '' || !is_numeric($s)) return 0.0;
    return (float)$s;
}

/** Chuẩn hóa một dòng chỉ số VPS. */
function vneStockParseIndex(array $d): ?array {
    $code = VNE_STOCK_INDEX_CODES[(string)($d['mc'] ?? '')] ?? null;
    $value = vneStockNum($d['cIndex'] ?? 0);
    if ($code === null || $value <= 0) return null;
    $parts = explode('|', (string)($d['ot'] ?? ''));
    $ref = vneStockNum($d['oIndex'] ?? 0);
    $change = isset($parts[0]) && is_numeric($parts[0]) ? (float)$parts[0] : ($ref > 0 ? $value - $ref : 0.0);
    if ($ref <= 0) $ref = $value - $change;
    return [
        'symbol' => $code,
        'value' => round($value, 2),
        'ref' => round($ref, 2),
        'change' => round($change, 2),
        'pct' => $ref > 0 ? round(($value - $ref) / $ref * 100, 2) : 0.0,
        'volume' => (int)vneStockNum($d['vol'] ?? 0),
        'valueMn' => round(isset($parts[2]) ? vneStockNum($parts[2]) : vneStockNum($d['value'] ?? 0), 1),
        'up' => isset($parts[3]) ? (int)$parts[3] : null,
        'down' => isset($parts[4]) ? (int)$parts[4] : null,
        'flat' => isset($parts[5]) ? (int)$parts[5] : null,
        'time' => (string)($d['time'] ?? ''),
        'status' => (string)($d['status'] ?? ''),
    ];
}

/**
 * Chuẩn hóa một mã cổ phiếu VPS. Giá theo nghìn đồng, khối lượng theo cổ phiếu,
 * giá trị (val, fb, fs) theo triệu đồng.
 */
function vneStockParseQuote(array $d): ?array {
    $sym = strtoupper(trim((string)($d['sym'] ?? '')));
    if (!preg_match('/^[A-Z0-9]{3,8}$/', $sym)) return null;
    $ref = vneStockNum($d['r'] ?? 0);
    if ($ref <= 0) return null;
    $last = vneStockNum($d['lastPrice'] ?? 0);
    $vol = (int)round(vneStockNum($d['lot'] ?? 0) * 10);
    $avg = vneStockNum($d['avePrice'] ?? 0);
    if ($avg <= 0) $avg = $last;
    $market = (string)($d['marketId'] ?? '');
    return [
        's' => $sym,
        'ex' => $market === 'STX' ? 'HNX' : ($market === 'UPX' ? 'UPCOM' : 'HOSE'),
        'p' => round($last, 2),
        'r' => round($ref, 2),
        'c' => round(vneStockNum($d['c'] ?? 0), 2),
        'f' => round(vneStockNum($d['f'] ?? 0), 2),
        'o' => round(vneStockNum($d['openPrice'] ?? 0), 2),
        'h' => round(vneStockNum($d['highPrice'] ?? 0), 2),
        'l' => round(vneStockNum($d['lowPrice'] ?? 0), 2),
        'vol' => $vol,
        'val' => round($vol * $avg / 1000, 1),
        'fb' => round(vneStockNum($d['fBValue'] ?? 0) / 1000, 1),
        'fs' => round(vneStockNum($d['fSValue'] ?? 0) / 1000, 1),
    ];
}

/** Danh sách mã của sàn/rổ, cache 1 ngày. */
function vneStockSymbolLists(): array {
    $cached = vneCacheGet('stock_lists_v1', 86400, 'market');
    if (is_array($cached) && !empty($cached['hose'])) return $cached;
    $raw = vneStockFetchMany([
        'hose' => VNE_STOCK_BOARD_API . '/getlistckindex/hose',
        'hnx' => VNE_STOCK_BOARD_API . '/getlistckindex/hnx',
        'vn30' => VNE_STOCK_BOARD_API . '/getlistckindex/VN30',
    ], 8);
    $lists = [];
    foreach ($raw as $k => $body) {
        $arr = $body !== null ? json_decode($body, true) : null;
        $lists[$k] = is_array($arr)
            ? array_values(array_filter(array_map(static fn($s) => strtoupper(trim((string)$s)), $arr), static fn($s) => (bool)preg_match('/^[A-Z0-9]{3,8}$/', $s)))
            : [];
    }
    $old = vneCacheGet('stock_lists_last', 30 * 86400, 'market');
    foreach (['hose', 'hnx', 'vn30'] as $k) {
        if (empty($lists[$k]) && is_array($old) && !empty($old[$k])) $lists[$k] = $old[$k];
    }
    if (!empty($lists['hose'])) {
        vneCacheSet('stock_lists_v1', $lists, 'market', 86400);
        vneCacheSet('stock_lists_last', $lists, 'market', 30 * 86400);
    }
    return $lists;
}

/**
 * Bảng chứng khoán: 4 chỉ số, toàn bộ mã HOSE + HNX có giá, danh sách VN30.
 * $allowNetwork=false (SSR): chỉ đọc cache, không gọi mạng.
 */
function vneGetStockBoard(bool $allowNetwork = true): array {
    $ttl = vneStockInSession() ? 30 : 600;
    $cached = vneCacheGet('stock_board_v1', $ttl, 'market');
    if (is_array($cached) && !empty($cached['indices'])) return $cached;
    $lastGood = vneCacheGet('stock_board_last', VNE_STOCK_LAST_GOOD_TTL, 'market');
    if (!$allowNetwork) {
        return is_array($lastGood) ? $lastGood + ['stale' => true] : ['indices' => [], 'stocks' => [], 'vn30' => [], 'updatedAt' => '', 'stale' => true];
    }

    $lists = vneStockSymbolLists();
    $symbols = array_values(array_unique(array_merge($lists['hose'] ?? [], $lists['hnx'] ?? [], $lists['vn30'] ?? [])));
    $urls = ['idx' => VNE_STOCK_BOARD_API . '/getlistindexdetail/' . implode(',', array_keys(VNE_STOCK_INDEX_CODES))];
    foreach (array_chunk($symbols, 150) as $i => $chunk) {
        $urls['q' . $i] = VNE_STOCK_BOARD_API . '/getliststockdata/' . implode(',', $chunk);
    }
    $raw = vneStockFetchMany($urls, 10);

    $indices = [];
    $idxRows = $raw['idx'] !== null ? json_decode($raw['idx'], true) : null;
    foreach (is_array($idxRows) ? $idxRows : [] as $row) {
        if (!is_array($row)) continue;
        $p = vneStockParseIndex($row);
        if ($p !== null) $indices[$p['symbol']] = $p;
    }
    $order = array_flip(VNE_STOCK_INDEX_SYMBOLS);
    uksort($indices, static fn($a, $b) => ($order[$a] ?? 9) <=> ($order[$b] ?? 9));

    $stocks = [];
    foreach ($raw as $k => $body) {
        if ($k === 'idx' || $body === null) continue;
        $rows = json_decode($body, true);
        foreach (is_array($rows) ? $rows : [] as $row) {
            if (!is_array($row)) continue;
            $q = vneStockParseQuote($row);
            if ($q !== null) $stocks[$q['s']] = $q;
        }
    }
    ksort($stocks);

    $payload = [
        'indices' => array_values($indices),
        'stocks' => array_values($stocks),
        'vn30' => $lists['vn30'] ?? [],
        'session' => vneStockInSession(),
        'updatedAt' => gmdate('c'),
        'source' => 'VPS',
    ];
    if (!empty($indices) && count($stocks) >= 30) {
        vneCacheSet('stock_board_v1', $payload, 'market', $ttl);
        vneCacheSet('stock_board_last', $payload, 'market', VNE_STOCK_LAST_GOOD_TTL);
        return $payload;
    }
    if (is_array($lastGood)) return $lastGood + ['stale' => true];
    return $payload + ['stale' => true];
}

/** Đọc mảng UDF {t,o,h,l,c,v} thành danh sách nến. */
function vneStockParseUdf(?string $raw): array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    if (!is_array($j) || !is_array($j['t'] ?? null) || !is_array($j['c'] ?? null)) return [];
    $bars = [];
    foreach ($j['t'] as $i => $t) {
        $c = $j['c'][$i] ?? null;
        if (!is_numeric($t) || !is_numeric($c) || $c <= 0) continue;
        $bars[] = [
            't' => (int)$t,
            'o' => round((float)($j['o'][$i] ?? $c), 2),
            'h' => round((float)($j['h'][$i] ?? $c), 2),
            'l' => round((float)($j['l'][$i] ?? $c), 2),
            'c' => round((float)$c, 2),
            'v' => (int)($j['v'][$i] ?? 0),
        ];
    }
    usort($bars, static fn($a, $b) => $a['t'] <=> $b['t']);
    return $bars;
}

/** Giữ các nến thuộc N ngày giao dịch cuối (theo giờ Việt Nam). */
function vneStockLastSessions(array $bars, int $sessions): array {
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $days = [];
    foreach ($bars as $b) {
        $days[(new DateTimeImmutable('@' . $b['t']))->setTimezone($tz)->format('Y-m-d')] = true;
    }
    $keep = array_slice(array_keys($days), -$sessions);
    $keep = array_flip($keep);
    return array_values(array_filter($bars, static fn($b) => isset($keep[(new DateTimeImmutable('@' . $b['t']))->setTimezone($tz)->format('Y-m-d')])));
}

/** Gộp nến ngày thành nến tuần (cho khoảng 5 năm). */
function vneStockWeekly(array $bars): array {
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $weeks = [];
    foreach ($bars as $b) {
        $key = (new DateTimeImmutable('@' . $b['t']))->setTimezone($tz)->format('o-W');
        if (!isset($weeks[$key])) {
            $weeks[$key] = $b;
            continue;
        }
        $w = &$weeks[$key];
        $w['h'] = max($w['h'], $b['h']);
        $w['l'] = min($w['l'], $b['l']);
        $w['c'] = $b['c'];
        $w['v'] += $b['v'];
        unset($w);
    }
    return array_values($weeks);
}

/** Lịch sử giá một chỉ số hoặc mã cổ phiếu. */
function vneGetStockHistory(string $symbol, string $range): array {
    $symbol = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $symbol) ?? 'VNINDEX');
    if (!preg_match('/^[A-Z0-9]{3,10}$/', $symbol)) $symbol = 'VNINDEX';
    if (!in_array($range, VNE_STOCK_RANGES, true)) $range = '3m';
    $intraday = $range === '1d' || $range === '1w';
    $ttl = $intraday ? (vneStockInSession() ? 60 : 1800) : (vneStockInSession() ? 300 : 3600);

    $key = "stock_hist_v1_{$symbol}_{$range}";
    $cached = vneCacheGet($key, $ttl, 'market');
    if (is_array($cached) && !empty($cached['bars'])) return $cached;

    $now = time();
    $spanDays = ['1d' => 7, '1w' => 14, '1m' => 35, '3m' => 95, '6m' => 186, '1y' => 370, '5y' => 1830][$range];
    $resolution = $range === '1d' ? '5' : ($range === '1w' ? '30' : 'D');
    $from = $now - $spanDays * 86400;
    $isIndex = in_array($symbol, VNE_STOCK_INDEX_SYMBOLS, true);

    $raw = vneStockFetchMany(['vps' => VNE_STOCK_HIST_API . '?' . http_build_query(['symbol' => $symbol, 'resolution' => $resolution, 'from' => $from, 'to' => $now])], 10)['vps'];
    $bars = vneStockParseUdf($raw);
    $source = 'VPS';
    if (count($bars) < 2) {
        $dnseRes = $resolution === 'D' ? '1D' : $resolution;
        $url = VNE_STOCK_DNSE_API . ($isIndex ? 'index' : 'stock') . '?' . http_build_query(['symbol' => $symbol, 'resolution' => $dnseRes, 'from' => $from, 'to' => $now]);
        $bars = vneStockParseUdf(vneStockFetchMany(['dnse' => $url], 10)['dnse']);
        $source = 'DNSE';
    }
    if ($range === '1d') $bars = vneStockLastSessions($bars, 1);
    if ($range === '1w') $bars = vneStockLastSessions($bars, 5);
    if ($range === '5y') $bars = vneStockWeekly($bars);

    $payload = [
        'symbol' => $symbol,
        'range' => $range,
        'isIndex' => $isIndex,
        'bars' => $bars,
        'updatedAt' => gmdate('c'),
        'source' => $source,
    ];
    if (count($bars) >= 2) {
        vneCacheSet($key, $payload, 'market', $ttl);
        vneCacheSet("stock_hist_last_{$symbol}_{$range}", $payload, 'market', VNE_STOCK_LAST_GOOD_TTL);
        return $payload;
    }
    $last = vneCacheGet("stock_hist_last_{$symbol}_{$range}", VNE_STOCK_LAST_GOOD_TTL, 'market');
    return is_array($last) ? $last + ['stale' => true] : $payload + ['stale' => true];
}

/** Đọc một bước giá VPS "giá|khối lượng/10|cờ" thành [giá nghìn đồng, cổ phiếu]. Giá ATO/ATC hoặc 0 bị bỏ. */
function vneStockParseLevel($raw): ?array {
    $parts = explode('|', (string)$raw);
    $price = isset($parts[0]) && is_numeric($parts[0]) ? (float)$parts[0] : 0.0;
    $vol = isset($parts[1]) && is_numeric($parts[1]) ? (int)round((float)$parts[1] * 10) : 0;
    if ($price <= 0 || $vol <= 0) return null;
    return [round($price, 2), $vol];
}

/** Một mã kèm 3 bước giá mua (g1..g3, cao → thấp) và 3 bước giá bán (g4..g6, thấp → cao). */
function vneStockParseDepth(array $d): ?array {
    $q = vneStockParseQuote($d);
    if ($q === null) return null;
    $bids = [];
    $asks = [];
    foreach (['g1', 'g2', 'g3'] as $k) {
        $lv = vneStockParseLevel($d[$k] ?? '');
        if ($lv !== null) $bids[] = $lv;
    }
    foreach (['g4', 'g5', 'g6'] as $k) {
        $lv = vneStockParseLevel($d[$k] ?? '');
        if ($lv !== null) $asks[] = $lv;
    }
    return $q + [
        'bids' => $bids,
        'asks' => $asks,
        'lastVol' => (int)round(vneStockNum($d['lastVolume'] ?? 0) * 10),
        'room' => (int)round(vneStockNum($d['fRoom'] ?? 0)),
    ];
}

/**
 * Giá và sổ lệnh 3 bước của tối đa 20 mã (cho sàn mô phỏng). Cache 5 giây trong giờ giao dịch,
 * 5 phút ngoài giờ, kèm bản tốt 5 ngày.
 */
function vneGetStockQuotes(string $symbolsCsv): array {
    $symbols = [];
    foreach (explode(',', strtoupper($symbolsCsv)) as $s) {
        $s = preg_replace('/[^A-Z0-9]/', '', $s) ?? '';
        if (preg_match('/^[A-Z0-9]{3,8}$/', $s)) $symbols[$s] = true;
        if (count($symbols) >= 20) break;
    }
    $symbols = array_keys($symbols);
    sort($symbols);
    if (!$symbols) return ['quotes' => [], 'session' => vneStockInSession(), 'updatedAt' => gmdate('c'), 'source' => 'VPS'];

    $ttl = vneStockInSession() ? 5 : 300;
    $key = 'stock_quotes_v1_' . substr(md5(implode(',', $symbols)), 0, 16);
    $cached = vneCacheGet($key, $ttl, 'market');
    if (is_array($cached) && !empty($cached['quotes'])) return $cached;

    $raw = vneStockFetchMany(['q' => VNE_STOCK_BOARD_API . '/getliststockdata/' . implode(',', $symbols)], 6)['q'];
    $rows = $raw !== null ? json_decode($raw, true) : null;
    $quotes = [];
    foreach (is_array($rows) ? $rows : [] as $row) {
        if (!is_array($row)) continue;
        $q = vneStockParseDepth($row);
        if ($q !== null) $quotes[] = $q;
    }
    $payload = ['quotes' => $quotes, 'session' => vneStockInSession(), 'updatedAt' => gmdate('c'), 'source' => 'VPS'];
    if ($quotes) {
        vneCacheSet($key, $payload, 'market', $ttl);
        vneCacheSet($key . '_last', $payload, 'market', VNE_STOCK_LAST_GOOD_TTL);
        return $payload;
    }
    $last = vneCacheGet($key . '_last', VNE_STOCK_LAST_GOOD_TTL, 'market');
    return is_array($last) ? $last + ['stale' => true] : $payload + ['stale' => true];
}
