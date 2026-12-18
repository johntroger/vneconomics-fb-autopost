<?php
/**
 * TỶ GIÁ NGOẠI TỆ: SO SÁNH NGÂN HÀNG, LỊCH SỬ VIETCOMBANK, TỶ GIÁ QUỐC TẾ
 * (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn chính thức, miễn phí, không cần khóa (kiểm 18/12/2026):
 *   - Vietcombank XML   GET https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx
 *   - Vietcombank JSON  GET https://www.vietcombank.com.vn/api/exchangerates?date=YYYY-MM-DD
 *       (Data[].currencyCode, cash, transfer, sell). Có ngày quá khứ, dùng cho biểu đồ lịch sử.
 *   - BIDV              GET https://bidv.com.vn/ServicesBIDV/ExchangeDetailServlet
 *       (data[].currency, muaTm, muaCk, ban; số có dấu phẩy nghìn, "-" là không giao dịch)
 *   - Techcombank       GET https://techcombank.com/content/techcombank/web/vn/vi/cong-cu-tien-ich/ty-gia/_jcr_content.exchange-rates.integration.json
 *       (exchangeRate.data[].sourceCurrency, label, bidRateTM, bidRateCK, askRate, askRateTM)
 *   - Eximbank          GET https://eximbank.com.vn/api/front/v1/exchange-rate?strNoticeday=YYYYMMDD&strBRCD=1000&lang=1
 *       (CCYCD, Cur_Type, CSHBUYRT, TTBUYRT, TTSELLRT, CSHSELLRT)
 *   - Quốc tế           GET https://query1.finance.yahoo.com/v8/finance/chart/USDVND=X (giá liên ngân hàng tham khảo)
 *
 * Mọi tỷ giá trả về là đồng cho 1 đơn vị ngoại tệ. Ngân hàng nào lỗi thì bị bỏ qua (giữ bản tốt 3 ngày).
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_FX_BANKS_TTL = 600;
const VNE_FX_LAST_GOOD_TTL = 259200; // 3 ngày
const VNE_FX_VCB_XML = 'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx';
const VNE_FX_VCB_JSON = 'https://www.vietcombank.com.vn/api/exchangerates?date=';
const VNE_FX_BIDV = 'https://bidv.com.vn/ServicesBIDV/ExchangeDetailServlet';
const VNE_FX_TCB = 'https://techcombank.com/content/techcombank/web/vn/vi/cong-cu-tien-ich/ty-gia/_jcr_content.exchange-rates.integration.json';
const VNE_FX_EXIM = 'https://eximbank.com.vn/api/front/v1/exchange-rate?strBRCD=1000&lang=1&strNoticeday=';
const VNE_FX_HISTORY_DAYS = [7, 30, 90, 365];
/** Mã ngoại tệ Vietcombank niêm yết (dùng để lọc tham số đầu vào). */
const VNE_FX_CODES = ['USD', 'EUR', 'JPY', 'GBP', 'CNY', 'KRW', 'AUD', 'SGD', 'THB', 'CAD', 'CHF', 'HKD', 'NZD', 'TWD', 'MYR', 'SEK', 'NOK', 'DKK', 'RUB', 'INR', 'KWD', 'SAR'];

function vneFxNow(): DateTimeImmutable {
    return new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
}

/** Tải nhiều URL song song (curl_multi). Trả về mảng cùng khóa, null nếu lỗi. */
function vneFxFetchMany(array $urls, int $timeout = 8): array {
    $out = array_fill_keys(array_keys($urls), null);
    if (empty($urls)) return $out;
    $opts = static function (string $url) use ($timeout): array {
        return [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.3; +https://vneconomics.com)',
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_HTTPHEADER => ['Accept: application/json, text/xml, */*'],
        ];
    };
    if (!function_exists('curl_multi_init')) {
        foreach ($urls as $k => $url) {
            $ctx = stream_context_create(['http' => ['timeout' => $timeout, 'header' => "User-Agent: VNEconomics-MarketBot/1.3\r\n"]]);
            $body = @file_get_contents($url, false, $ctx);
            $out[$k] = $body !== false ? (string)$body : null;
        }
        return $out;
    }
    $mh = curl_multi_init();
    $handles = [];
    foreach ($urls as $k => $url) {
        $ch = curl_init($url);
        curl_setopt_array($ch, $opts($url));
        curl_multi_add_handle($mh, $ch);
        $handles[$k] = $ch;
    }
    $running = 0;
    do {
        $status = curl_multi_exec($mh, $running);
        if ($running > 0) curl_multi_select($mh, 0.5);
    } while ($running > 0 && $status === CURLM_OK);
    foreach ($handles as $k => $ch) {
        $body = curl_multi_getcontent($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $out[$k] = (is_string($body) && $body !== '' && $code >= 200 && $code < 400) ? $body : null;
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);
    return $out;
}

/** "25,863" → 25863; "-" hoặc rỗng → 0. */
function vneFxNum($v): float {
    $s = trim((string)$v);
    if ($s === '' || $s === '-') return 0.0;
    $s = str_replace([',', ' '], '', $s);
    return is_numeric($s) ? round((float)$s, 4) : 0.0;
}

function vneFxRow(float $buyCash, float $buyTransfer, float $sell, float $sellCash = 0.0): ?array {
    if ($buyCash <= 0 && $buyTransfer <= 0 && $sell <= 0) return null;
    return [
        'buyCash' => $buyCash,
        'buyTransfer' => $buyTransfer,
        'sell' => $sell > 0 ? $sell : $sellCash,
        'sellCash' => $sellCash > 0 ? $sellCash : null,
    ];
}

function vneFxParseVcbXml(?string $xmlStr): ?array {
    if ($xmlStr === null || !str_contains($xmlStr, '<ExrateList>')) return null;
    $prev = libxml_use_internal_errors(true);
    $xml = simplexml_load_string($xmlStr);
    libxml_use_internal_errors($prev);
    if ($xml === false) return null;
    $rates = [];
    $names = [];
    foreach ($xml->Exrate as $node) {
        $a = $node->attributes();
        $code = strtoupper(trim((string)($a['CurrencyCode'] ?? '')));
        if ($code === '') continue;
        $row = vneFxRow(vneFxNum($a['Buy'] ?? ''), vneFxNum($a['Transfer'] ?? ''), vneFxNum($a['Sell'] ?? ''));
        if ($row === null) continue;
        $rates[$code] = $row;
        $names[$code] = trim((string)($a['CurrencyName'] ?? $code));
    }
    if (empty($rates)) return null;
    $updated = '';
    $ts = strtotime((string)($xml->DateTime ?? ''));
    if ($ts) $updated = date('H:i d/m/Y', $ts);
    return ['rates' => $rates, 'names' => $names, 'updatedAt' => $updated];
}

/** Bảng Vietcombank một ngày từ API JSON (cũng dùng cho lịch sử). */
function vneFxParseVcbJson(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    if (!is_array($j) || !is_array($j['Data'] ?? null)) return null;
    $rates = [];
    $names = [];
    foreach ($j['Data'] as $d) {
        $code = strtoupper(trim((string)($d['currencyCode'] ?? '')));
        if ($code === '') continue;
        $row = vneFxRow(vneFxNum($d['cash'] ?? ''), vneFxNum($d['transfer'] ?? ''), vneFxNum($d['sell'] ?? ''));
        if ($row === null) continue;
        $rates[$code] = $row;
        $names[$code] = trim((string)($d['currencyName'] ?? $code));
    }
    if (empty($rates)) return null;
    $updated = '';
    $ts = strtotime((string)($j['UpdatedDate'] ?? ''));
    if ($ts) $updated = (new DateTimeImmutable('@' . $ts))->setTimezone(new DateTimeZone('Asia/Ho_Chi_Minh'))->format('H:i d/m/Y');
    return ['rates' => $rates, 'names' => $names, 'updatedAt' => $updated];
}

function vneFxParseBidv(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    if (!is_array($j) || !is_array($j['data'] ?? null)) return null;
    $rates = [];
    foreach ($j['data'] as $d) {
        $code = strtoupper(trim((string)($d['currency'] ?? '')));
        // Bỏ dòng mệnh giá nhỏ như "USD(1-2-5)"
        if (!preg_match('/^[A-Z]{3}$/', $code) || isset($rates[$code])) continue;
        $row = vneFxRow(vneFxNum($d['muaTm'] ?? ''), vneFxNum($d['muaCk'] ?? ''), vneFxNum($d['ban'] ?? ''));
        if ($row !== null) $rates[$code] = $row;
    }
    if (empty($rates)) return null;
    $hour = trim((string)($j['hour'] ?? ''));
    return ['rates' => $rates, 'updatedAt' => $hour !== '' ? $hour . ' ' . vneFxNow()->format('d/m/Y') : ''];
}

function vneFxParseTcb(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    $data = $j['exchangeRate']['data'] ?? null;
    if (!is_array($data)) return null;
    $rates = [];
    $updated = '';
    foreach ($data as $d) {
        $code = strtoupper(trim((string)($d['sourceCurrency'] ?? '')));
        if (!preg_match('/^[A-Z]{3}$/', $code)) continue;
        $label = (string)($d['label'] ?? $code);
        // USD có 3 dòng theo mệnh giá: chỉ lấy dòng 50-100 (có giá chuyển khoản)
        if ($code === 'USD' && !str_contains($label, '50')) continue;
        if (isset($rates[$code])) continue;
        $row = vneFxRow(vneFxNum($d['bidRateTM'] ?? ''), vneFxNum($d['bidRateCK'] ?? ''), vneFxNum($d['askRate'] ?? ''), vneFxNum($d['askRateTM'] ?? ''));
        if ($row !== null) $rates[$code] = $row;
        if ($updated === '' && !empty($d['inputDate'])) {
            // inputDate ghi giờ Việt Nam nhưng kèm hậu tố Z: đọc như giờ địa phương
            $local = preg_replace('/\.\d+Z$|Z$/', '', (string)$d['inputDate']);
            $ts = strtotime((string)$local);
            if ($ts) $updated = date('H:i d/m/Y', $ts);
        }
    }
    return empty($rates) ? null : ['rates' => $rates, 'updatedAt' => $updated];
}

function vneFxParseExim(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    if (!is_array($j) || !isset($j[0])) return null;
    $rates = [];
    $updated = '';
    foreach ($j as $d) {
        if (!is_array($d)) continue;
        $code = strtoupper(trim((string)($d['CCYCD'] ?? '')));
        if (!preg_match('/^[A-Z]{3}$/', $code) || $code === 'VND' || isset($rates[$code])) continue;
        $row = vneFxRow(vneFxNum($d['CSHBUYRT'] ?? ''), vneFxNum($d['TTBUYRT'] ?? ''), vneFxNum($d['TTSELLRT'] ?? ''), vneFxNum($d['CSHSELLRT'] ?? ''));
        if ($row !== null) $rates[$code] = $row;
        if ($updated === '' && !empty($d['QUOTETM'])) {
            $ts = strtotime((string)$d['QUOTETM']);
            if ($ts) $updated = (new DateTimeImmutable('@' . $ts))->setTimezone(new DateTimeZone('Asia/Ho_Chi_Minh'))->format('H:i d/m/Y');
        }
    }
    return empty($rates) ? null : ['rates' => $rates, 'updatedAt' => $updated];
}

/**
 * Bảng tỷ giá các ngân hàng (VCB, BIDV, Techcombank, Eximbank) + tỷ giá quốc tế.
 * $allowNetwork=false (SSR): chỉ đọc cache, không gọi mạng.
 */
function vneGetFxBanks(bool $allowNetwork = true): array {
    $cached = vneCacheGet('fx_banks_v1', VNE_FX_BANKS_TTL, 'market');
    if (is_array($cached) && !empty($cached['banks'])) return $cached;
    $lastGood = vneCacheGet('fx_banks_last', VNE_FX_LAST_GOOD_TTL, 'market');
    if (!$allowNetwork) {
        return is_array($lastGood) ? $lastGood + ['stale' => true] : ['banks' => [], 'names' => [], 'market' => null, 'updatedAt' => '', 'stale' => true];
    }

    $today = vneFxNow();
    $raw = vneFxFetchMany([
        'vcbXml' => VNE_FX_VCB_XML,
        'vcbJson' => VNE_FX_VCB_JSON . $today->format('Y-m-d'),
        'bidv' => VNE_FX_BIDV,
        'tcb' => VNE_FX_TCB,
        'exim' => VNE_FX_EXIM . $today->format('Ymd'),
        'market' => 'https://query1.finance.yahoo.com/v8/finance/chart/USDVND=X?range=5d&interval=1d',
    ], 8);

    $vcbJson = vneFxParseVcbJson($raw['vcbJson']);
    $vcb = vneFxParseVcbXml($raw['vcbXml']);
    if ($vcb !== null && $vcbJson !== null) {
        // XML là nguồn nhanh nhất; JSON bổ sung mã nào XML thiếu
        $vcb['rates'] += $vcbJson['rates'];
        $vcb['names'] += $vcbJson['names'];
    }
    $vcb = $vcb ?? $vcbJson;

    $parsed = [
        'vcb' => ['name' => 'Vietcombank', 'data' => $vcb],
        'bidv' => ['name' => 'BIDV', 'data' => vneFxParseBidv($raw['bidv'])],
        'tcb' => ['name' => 'Techcombank', 'data' => vneFxParseTcb($raw['tcb'])],
        'exim' => ['name' => 'Eximbank', 'data' => vneFxParseExim($raw['exim'])],
    ];
    $oldBanks = [];
    foreach ((is_array($lastGood['banks'] ?? null) ? $lastGood['banks'] : []) as $ob) {
        if (isset($ob['id'])) $oldBanks[$ob['id']] = $ob;
    }
    $banks = [];
    $liveCount = 0;
    foreach ($parsed as $id => $p) {
        if ($p['data'] !== null) {
            $liveCount++;
            $banks[] = ['id' => $id, 'name' => $p['name'], 'updatedAt' => (string)$p['data']['updatedAt'], 'rates' => $p['data']['rates']];
        } elseif (isset($oldBanks[$id])) {
            $banks[] = $oldBanks[$id] + ['stale' => true];
        }
    }

    $market = vneFxParseYahooMeta($raw['market']) ?? ($lastGood['market'] ?? null);
    $names = ($vcb['names'] ?? null) ?: ($lastGood['names'] ?? []);

    $payload = [
        'banks' => $banks,
        'names' => $names,
        'market' => $market,
        'updatedAt' => gmdate('c'),
        'source' => 'Vietcombank • BIDV • Techcombank • Eximbank • Yahoo Finance',
    ];
    if ($liveCount > 0) {
        vneCacheSet('fx_banks_v1', $payload, 'market', VNE_FX_BANKS_TTL);
        vneCacheSet('fx_banks_last', $payload, 'market', VNE_FX_LAST_GOOD_TTL);
        return $payload;
    }
    if (is_array($lastGood)) return $lastGood + ['stale' => true];
    return $payload + ['stale' => true];
}

function vneFxParseYahooMeta(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    $meta = $j['chart']['result'][0]['meta'] ?? null;
    if (!is_array($meta)) return null;
    $price = (float)($meta['regularMarketPrice'] ?? 0);
    if ($price <= 0) return null;
    $closes = $j['chart']['result'][0]['indicators']['quote'][0]['close'] ?? [];
    $closes = array_values(array_filter(is_array($closes) ? $closes : [], static fn($v) => is_numeric($v) && $v > 0));
    $prev = count($closes) >= 2 ? (float)$closes[count($closes) - 2] : (float)($meta['chartPreviousClose'] ?? 0);
    return [
        'usdVnd' => round($price, 2),
        'prevClose' => $prev > 0 ? round($prev, 2) : null,
        'high52w' => isset($meta['fiftyTwoWeekHigh']) ? (float)$meta['fiftyTwoWeekHigh'] : null,
        'low52w' => isset($meta['fiftyTwoWeekLow']) ? (float)$meta['fiftyTwoWeekLow'] : null,
        'time' => (int)($meta['regularMarketTime'] ?? time()),
        'source' => 'Yahoo Finance (USDVND=X)',
    ];
}

/** Các ngày cần lấy cho một khoảng: dày ở khoảng ngắn, thưa dần ở khoảng dài (≤ 60 lượt gọi). */
function vneFxHistoryDates(int $days, ?DateTimeImmutable $today = null): array {
    $today = $today ?? vneFxNow();
    $step = $days <= 30 ? 1 : ($days <= 90 ? 2 : 7);
    $dates = [];
    for ($i = 0; $i <= $days; $i += $step) {
        $dates[] = $today->modify("-{$i} days")->format('Y-m-d');
    }
    $last = $today->modify("-{$days} days")->format('Y-m-d');
    if (end($dates) !== $last) $dates[] = $last;
    return array_reverse($dates);
}

/**
 * Lịch sử tỷ giá Vietcombank của một mã (mua tiền mặt, mua chuyển khoản, bán)
 * + đường tỷ giá quốc tế Yahoo cho cùng khoảng. Mỗi ngày quá khứ được cache 60 ngày.
 */
function vneGetFxHistory(string $code, int $days): array {
    $code = strtoupper(preg_replace('/[^A-Za-z]/', '', $code) ?? 'USD');
    if (!in_array($code, VNE_FX_CODES, true)) $code = 'USD';
    if (!in_array($days, VNE_FX_HISTORY_DAYS, true)) $days = 30;

    $key = "fx_history_v1_{$code}_{$days}";
    $cached = vneCacheGet($key, 1800, 'market');
    if (is_array($cached) && !empty($cached['points'])) return $cached;

    $today = vneFxNow();
    $todayStr = $today->format('Y-m-d');
    $dates = vneFxHistoryDates($days, $today);
    $tables = [];
    $missing = [];
    foreach ($dates as $d) {
        $hit = vneCacheGet('fx_vcb_day_' . $d, $d === $todayStr ? 1800 : 5184000, 'fxdays');
        if (is_array($hit)) $tables[$d] = $hit;
        else $missing[$d] = VNE_FX_VCB_JSON . $d;
    }
    // Gọi song song theo lô 12 để không dồn tải lên máy chủ Vietcombank
    foreach (array_chunk($missing, 12, true) as $chunk) {
        foreach (vneFxFetchMany($chunk, 10) as $d => $raw) {
            $t = vneFxParseVcbJson($raw);
            if ($t === null) continue;
            $tables[$d] = $t['rates'];
            vneCacheSet('fx_vcb_day_' . $d, $t['rates'], 'fxdays', $d === $todayStr ? 1800 : 5184000);
        }
    }

    $points = [];
    foreach ($dates as $d) {
        $r = $tables[$d][$code] ?? null;
        if (!is_array($r) || ($r['sell'] ?? 0) <= 0) continue;
        $points[] = [
            't' => (new DateTimeImmutable($d . ' 12:00:00', new DateTimeZone('Asia/Ho_Chi_Minh')))->getTimestamp(),
            'buyCash' => (float)$r['buyCash'],
            'buyTransfer' => (float)$r['buyTransfer'],
            'sell' => (float)$r['sell'],
        ];
    }

    $range = $days <= 7 ? '5d' : ($days <= 30 ? '1mo' : ($days <= 90 ? '3mo' : '1y'));
    $yahoo = vneFxFetchMany(['y' => "https://query1.finance.yahoo.com/v8/finance/chart/{$code}VND=X?range={$range}&interval=1d"], 8)['y'];
    $market = [];
    $yj = $yahoo !== null ? json_decode($yahoo, true) : null;
    $ts = $yj['chart']['result'][0]['timestamp'] ?? [];
    $cl = $yj['chart']['result'][0]['indicators']['quote'][0]['close'] ?? [];
    if (is_array($ts) && is_array($cl)) {
        foreach ($ts as $i => $t) {
            $v = $cl[$i] ?? null;
            if (is_numeric($v) && $v > 0) $market[] = ['t' => (int)$t, 'v' => round((float)$v, 4)];
        }
    }

    $payload = [
        'code' => $code,
        'days' => $days,
        'points' => $points,
        'market' => $market,
        'updatedAt' => gmdate('c'),
        'source' => 'Vietcombank' . (!empty($market) ? ' • Yahoo Finance' : ''),
    ];
    if (count($points) >= 2) {
        vneCacheSet($key, $payload, 'market', 1800);
    }
    return $payload;
}
