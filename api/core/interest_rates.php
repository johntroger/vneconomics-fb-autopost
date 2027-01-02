<?php
/**
 * LÃI SUẤT NGÂN HÀNG: TIỀN GỬI 30+ NGÂN HÀNG, LÃI SUẤT NHNN, LỊCH SỬ HẰNG NGÀY
 * (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn miễn phí, không cần khóa (kiểm 18/12/2026):
 *   - Bảng so sánh lãi suất tiết kiệm của Techcombank (34 ngân hàng, hai bảng Tại quầy và Online)
 *       GET https://techcombank.com/thong-tin/blog/lai-suat-tiet-kiem
 *   - Ngân hàng Nhà nước (HTML dựng sẵn trên máy chủ):
 *       GET https://sbv.gov.vn/vi/l%C3%A3i-su%E1%BA%A5t1
 *       bảng "Loại lãi suất" (tái chiết khấu, tái cấp vốn) và bảng .bi01-table
 *       "Lãi suất thị trường liên ngân hàng" (qua đêm → 12 tháng, doanh số tỷ đồng).
 *
 * Lịch sử: mỗi lần lấy được bảng mới, máy chủ lưu một ảnh chụp theo ngày (giờ Việt Nam)
 * vào cache/history/rates_history_v1.json, giữ tối đa 800 ngày. Biểu đồ diễn biến đọc từ đây.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_RATES_TCB_URL = 'https://techcombank.com/thong-tin/blog/lai-suat-tiet-kiem';
const VNE_RATES_SBV_URL = 'https://sbv.gov.vn/vi/l%C3%A3i-su%E1%BA%A5t1';
const VNE_RATES_TTL = 21600;            // 6 giờ: ngân hàng đổi biểu lãi suất vài lần mỗi tháng
const VNE_RATES_LAST_GOOD_TTL = 1209600; // 14 ngày
const VNE_RATES_SBV_TTL = 10800;         // 3 giờ
const VNE_RATES_SBV_LAST_GOOD_TTL = 604800;
const VNE_RATES_HISTORY_KEY = 'rates_history_v1';
const VNE_RATES_HISTORY_KEEP = 800;
const VNE_RATES_HISTORY_DAYS = [30, 90, 180, 365, 730];
const VNE_RATES_TERMS = ['m1', 'm3', 'm6', 'm12', 'm18', 'm24', 'm36'];

/** Ngân hàng quốc doanh (nhóm Big4). */
const VNE_RATES_BIG4 = ['vietcombank', 'bidv', 'vietinbank', 'agribank'];

function vneRatesNow(): DateTimeImmutable {
    return new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
}

/** Lỗi lần tải gần nhất (mã curl / HTTP), để chẩn đoán khi nguồn không trả dữ liệu. */
$GLOBALS['vneRatesLastError'] = '';

function vneRatesFetch(string $url, int $timeout = 12): ?string {
    $GLOBALS['vneRatesLastError'] = '';
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 6,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.3; +https://vneconomics.com)',
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_HTTPHEADER => ['Accept: text/html,application/xhtml+xml', 'Accept-Language: vi-VN,vi;q=0.9'],
        ]);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $errno = curl_errno($ch);
        $err = curl_error($ch);
        curl_close($ch);
        if ($body !== false && $code >= 200 && $code < 400) return (string)$body;
        $GLOBALS['vneRatesLastError'] = $errno ? ('curl ' . $errno . ': ' . mb_substr($err, 0, 120)) : ('http ' . $code);
        return null;
    }
    $ctx = stream_context_create(['http' => ['timeout' => $timeout, 'header' => "User-Agent: VNEconomics-MarketBot/1.3\r\n"]]);
    $body = @file_get_contents($url, false, $ctx);
    return $body !== false ? (string)$body : null;
}

function vneLoadHtmlDom(string $html): ?DOMXPath {
    $prev = libxml_use_internal_errors(true);
    $dom = new DOMDocument();
    $ok = @$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NOWARNING | LIBXML_NOERROR);
    libxml_clear_errors();
    libxml_use_internal_errors($prev);
    return $ok ? new DOMXPath($dom) : null;
}

function vneCleanText(?string $text): string {
    $t = html_entity_decode(strip_tags((string)$text), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $t = str_replace("\xc2\xa0", ' ', $t);
    return trim(preg_replace('/\s+/u', ' ', $t) ?? $t);
}

/** "5,85%" → 5.85; chỉ nhận 0 < x ≤ 30 (lãi suất %/năm hợp lý). */
function vneExtractRateNumber(string $text): ?float {
    $clean = str_replace(',', '.', vneCleanText($text));
    if (preg_match('/(\d+(?:\.\d+)?)/', $clean, $m)) {
        $val = (float)$m[1];
        if ($val > 0 && $val <= 30) {
            return round($val, 2);
        }
    }
    return null;
}

function vneNormalizeBankKey(string $name): string {
    $lower = mb_strtolower(trim($name), 'UTF-8');
    $lower = preg_replace('/\s+/', ' ', $lower) ?? $lower;
    if (str_contains($lower, 'cbbank') || str_contains($lower, 'vcb neo')) return 'cbbank';
    if (str_contains($lower, 'bvbank') || str_contains($lower, 'viet capital')) return 'bvbank';
    $alnum = preg_replace('/[^a-z0-9]/', '', $lower) ?? $lower;
    if ($alnum === 'mb' || $alnum === 'mbbank') return 'mbbank';
    return $alnum;
}

function vneDetectBankGroup(string $bankName): string {
    return in_array(vneNormalizeBankKey($bankName), VNE_RATES_BIG4, true) ? 'Big4' : 'TMCP';
}

function vneParseTechcombankTable(DOMElement $table): array {
    $rows = $table->getElementsByTagName('tr');
    if ($rows->length < 2) return [];

    $colMap = [];
    $headerCells = $rows->item(0)->getElementsByTagName('th');
    if ($headerCells->length === 0) $headerCells = $rows->item(0)->getElementsByTagName('td');
    for ($i = 0; $i < $headerCells->length; $i++) {
        $label = mb_strtolower(vneCleanText($headerCells->item($i)->textContent ?? ''), 'UTF-8');
        if (str_contains($label, 'ngân hàng')) {
            $colMap['bank'] = $i;
            continue;
        }
        foreach ([1, 3, 6, 12, 18, 24, 36] as $m) {
            if (preg_match('/\b' . $m . '\s*tháng\b/u', $label)) {
                $colMap['m' . $m] = $i;
                break;
            }
        }
    }
    if (!isset($colMap['bank'], $colMap['m1'], $colMap['m12'])) return [];

    $parsed = [];
    for ($r = 1; $r < $rows->length; $r++) {
        $cells = $rows->item($r)->getElementsByTagName('td');
        if ($cells->length < 5) continue;
        $bankName = vneCleanText($cells->item($colMap['bank'])->textContent ?? '');
        if ($bankName === '' || mb_stripos($bankName, 'lưu ý') !== false) continue;
        $entry = ['bank' => $bankName];
        foreach (VNE_RATES_TERMS as $term) {
            $idx = $colMap[$term] ?? null;
            $entry[$term] = ($idx !== null && $idx < $cells->length) ? vneExtractRateNumber($cells->item($idx)->textContent ?? '') : null;
        }
        if ($entry['m1'] !== null || $entry['m12'] !== null) {
            $parsed[vneNormalizeBankKey($bankName)] = $entry;
        }
    }
    return $parsed;
}

/** Đọc trang so sánh của Techcombank: trả về bảng ngân hàng (Tại quầy + Online) hoặc null. */
function vneParseTechcombankRates(string $html): ?array {
    if (strlen($html) < 10000) return null;
    $xpath = vneLoadHtmlDom($html);
    if (!$xpath) return null;
    $nodes = $xpath->query('//h1 | //h2 | //h3 | //h4 | //table');
    if (!$nodes) return null;

    $counterTable = null;
    $onlineTable = null;
    $section = '';
    foreach ($nodes as $node) {
        if (strtolower($node->nodeName) !== 'table') {
            $heading = mb_strtolower(vneCleanText($node->textContent ?? ''), 'UTF-8');
            if (str_contains($heading, 'tại quầy')) {
                $section = 'counter';
            } elseif (str_contains($heading, 'online') || str_contains($heading, 'trực tuyến')) {
                $section = 'online';
            }
            continue;
        }
        if (!($node instanceof DOMElement) || $node->getElementsByTagName('tr')->length < 10) continue;
        if ($section === 'counter' && $counterTable === null) {
            $counterTable = vneParseTechcombankTable($node);
        } elseif ($section === 'online' && $onlineTable === null) {
            $onlineTable = vneParseTechcombankTable($node);
        }
    }
    if (empty($counterTable) || count($counterTable) < 15) return null;

    // Lãi vay tham khảo cũ (chỉ trang chủ dùng). Trang lãi suất tính lãi vay = tiết kiệm 12T + biên độ.
    $loanRef = [
        'vietcombank' => 6.8, 'bidv' => 6.9, 'vietinbank' => 6.9, 'agribank' => 6.7,
        'techcombank' => 7.4, 'mbbank' => 7.3, 'acb' => 7.5, 'vpbank' => 8.1,
        'tpbank' => 7.8, 'hdbank' => 7.9, 'vib' => 7.6, 'sacombank' => 7.7,
    ];
    $pick = static function (array $row): array {
        $out = [];
        foreach (VNE_RATES_TERMS as $t) $out[$t] = (float)($row[$t] ?? 0);
        return $out;
    };

    $banks = [];
    foreach ($counterTable as $key => $c) {
        $o = $onlineTable[$key] ?? null;
        $banks[] = array_merge(
            ['bank' => $c['bank'], 'key' => $key, 'group' => vneDetectBankGroup($c['bank'])],
            $pick($c),
            ['loanAvg' => $loanRef[$key] ?? null, 'online' => $o ? $pick($o) : null]
        );
    }

    $sourceDate = null;
    if (preg_match('/(\d{2})\/(\d{2})\/(\d{4})/', $html, $dm)) {
        $now = vneRatesNow();
        $parsedDate = DateTimeImmutable::createFromFormat('!d/m/Y', $dm[0], new DateTimeZone('Asia/Ho_Chi_Minh'));
        // Nguồn đôi khi gắn sẵn ngày mai theo giờ UTC vào tiêu đề; chặn không vượt quá hôm nay theo giờ VN
        $sourceDate = ($parsedDate && $parsedDate > $now) ? $now->format('d/m/Y') : $dm[0];
    }

    return [
        'updatedAt' => gmdate('c'),
        'sourceDate' => $sourceDate,
        'source' => 'Techcombank — bảng so sánh lãi suất tiết kiệm các ngân hàng',
        'sourceUrl' => VNE_RATES_TCB_URL,
        'live' => true,
        'banks' => $banks,
    ];
}

/** Bảng tiết kiệm 30+ ngân hàng. $allowNetwork=false: chỉ đọc cache (dùng khi SSR). */
function vneGetBankRatesFeed(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_rates_tcb_v4', VNE_RATES_TTL, 'market');
    if (is_array($cached) && !empty($cached['banks'])) return $cached;

    $recentFail = $allowNetwork ? vneCacheGet('market_rates_tcb_fail', 900, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $html = vneRatesFetch(VNE_RATES_TCB_URL);
        $live = $html !== null ? vneParseTechcombankRates($html) : null;
        if (!is_array($live) || empty($live['banks'])) {
            vneCacheSet('market_rates_tcb_fail', ['at' => gmdate('c'), 'error' => $html === null ? (string)$GLOBALS['vneRatesLastError'] : 'parse'], 'market', 900);
        }
        if (is_array($live) && !empty($live['banks'])) {
            vneCacheSet('market_rates_tcb_v4', $live, 'market', VNE_RATES_TTL);
            vneCacheSet('market_rates_tcb_last_good', $live, 'market', VNE_RATES_LAST_GOOD_TTL);
            vneRatesRecordHistory($live, null);
            return $live;
        }
    }

    $lastGood = vneCacheGet('market_rates_tcb_last_good', VNE_RATES_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['banks'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }

    // Bảng dự phòng khi nguồn tạm thời không vào được (đánh dấu live=false để giao diện cảnh báo)
    $row = static fn(string $bank, string $group, array $r, ?float $loan) => array_merge(
        ['bank' => $bank, 'key' => vneNormalizeBankKey($bank), 'group' => $group],
        array_combine(VNE_RATES_TERMS, $r),
        ['loanAvg' => $loan, 'online' => null]
    );
    return [
        'updatedAt' => gmdate('c'),
        'sourceDate' => null,
        'source' => 'VNEconomics — bảng tham khảo dự phòng',
        'live' => false,
        'banks' => [
            $row('Vietcombank', 'Big4', [2.1, 2.4, 3.5, 5.9, 5.9, 6.0, 6.0], 6.8),
            $row('BIDV', 'Big4', [2.1, 2.4, 3.5, 5.9, 5.9, 6.0, 6.0], 6.9),
            $row('VietinBank', 'Big4', [2.1, 2.4, 3.5, 5.9, 5.9, 6.0, 6.0], 6.9),
            $row('Agribank', 'Big4', [2.6, 2.9, 4.0, 5.9, 5.9, 6.0, 6.0], 6.7),
            $row('Techcombank', 'TMCP', [4.15, 4.45, 5.65, 5.85, 4.95, 4.95, 4.95], 7.4),
            $row('MBBank', 'TMCP', [3.7, 4.1, 4.6, 6.2, 6.2, 7.0, 7.0], 7.3),
            $row('ACB', 'TMCP', [4.0, 4.4, 4.5, 5.3, 5.4, 5.4, 5.4], 7.5),
            $row('VPBank', 'TMCP', [4.75, 4.75, 6.2, 6.2, 6.0, 6.0, 6.0], 8.1),
            $row('TPBank', 'TMCP', [4.2, 4.2, 5.5, 5.5, 5.9, 5.9, 6.0], 7.8),
            $row('HDBank', 'TMCP', [3.5, 3.6, 4.9, 5.2, 5.5, 4.9, 4.9], 7.9),
            $row('VIB', 'TMCP', [4.25, 4.35, 5.5, 6.5, 5.7, 5.8, 5.8], 7.6),
            $row('SHB', 'TMCP', [4.4, 4.5, 5.8, 6.2, 6.3, 6.4, 6.5], null),
        ],
    ];
}

/* ---------------------------------------------------------------------------
 * NGÂN HÀNG NHÀ NƯỚC: LÃI SUẤT ĐIỀU HÀNH + LIÊN NGÂN HÀNG
 * ------------------------------------------------------------------------- */

/** Mức trần và lãi suất điều hành đang áp dụng (dùng khi trang NHNN không trả bảng). */
function vneSbvPolicyDefaults(): array {
    return [
        ['id' => 'refinancing', 'name' => 'Lãi suất tái cấp vốn', 'rate' => 4.5, 'decision' => '1123/QĐ-NHNN', 'effective' => '19/06/2023'],
        ['id' => 'rediscount', 'name' => 'Lãi suất tái chiết khấu', 'rate' => 3.0, 'decision' => '1123/QĐ-NHNN', 'effective' => '19/06/2023'],
        ['id' => 'overnight', 'name' => 'Cho vay qua đêm trong thanh toán điện tử liên ngân hàng', 'rate' => 5.0, 'decision' => '1123/QĐ-NHNN', 'effective' => '19/06/2023'],
        ['id' => 'cap_short', 'name' => 'Trần lãi suất tiền gửi kỳ hạn 1 đến dưới 6 tháng', 'rate' => 4.75, 'decision' => '', 'effective' => ''],
        ['id' => 'cap_demand', 'name' => 'Trần lãi suất tiền gửi không kỳ hạn và dưới 1 tháng', 'rate' => 0.5, 'decision' => '', 'effective' => ''],
    ];
}

/** "1 Tuần" → w1, "Qua đêm" → on, "3 Tháng" → m3. */
function vneSbvTermKey(string $label): ?string {
    $l = mb_strtolower(vneCleanText($label), 'UTF-8');
    if (str_contains($l, 'qua đêm')) return 'on';
    if (preg_match('/(\d+)\s*tuần/u', $l, $m)) return 'w' . (int)$m[1];
    if (preg_match('/(\d+)\s*tháng/u', $l, $m)) return 'm' . (int)$m[1];
    return null;
}

function vneParseNumberVn(string $text): ?float {
    $t = vneCleanText($text);
    if ($t === '' || !preg_match('/[\d]/', $t)) return null;
    $t = str_replace(['.', ','], ['', '.'], $t);
    return is_numeric($t) ? (float)$t : null;
}

/** Đọc trang Lãi suất của NHNN. Trả về ['policy'=>[], 'interbank'=>[], 'interbankDate'=>] hoặc null. */
function vneParseSbvRates(string $html): ?array {
    $xpath = vneLoadHtmlDom($html);
    if (!$xpath) return null;

    $policy = [];
    $interbank = [];
    $interbankDate = '';
    foreach ($xpath->query('//table') ?: [] as $table) {
        if (!($table instanceof DOMElement)) continue;
        $text = mb_strtolower(vneCleanText($table->textContent ?? ''), 'UTF-8');
        $rows = $table->getElementsByTagName('tr');
        if (str_contains($text, 'tái cấp vốn') || str_contains($text, 'tái chiết khấu')) {
            for ($r = 0; $r < $rows->length; $r++) {
                $cells = $rows->item($r)->getElementsByTagName('td');
                if ($cells->length < 2) continue;
                $name = vneCleanText($cells->item(0)->textContent ?? '');
                $rate = vneExtractRateNumber($cells->item(1)->textContent ?? '');
                if ($name === '' || $rate === null) continue;
                $lname = mb_strtolower($name, 'UTF-8');
                $id = str_contains($lname, 'tái cấp vốn') ? 'refinancing' : (str_contains($lname, 'tái chiết khấu') ? 'rediscount' : 'other');
                $decision = $cells->length > 2 ? vneCleanText($cells->item(2)->textContent ?? '') : '';
                $effective = $cells->length > 3 ? vneCleanText($cells->item(3)->textContent ?? '') : '';
                $policy[] = ['id' => $id, 'name' => $name, 'rate' => $rate, 'decision' => $decision, 'effective' => $effective];
            }
        } elseif (str_contains($text, 'liên ngân hàng') || str_contains($text, 'qua đêm')) {
            for ($r = 0; $r < $rows->length; $r++) {
                $cells = $rows->item($r)->getElementsByTagName('td');
                if ($cells->length < 2) continue;
                $key = vneSbvTermKey($cells->item(0)->textContent ?? '');
                $rate = vneExtractRateNumber($cells->item(1)->textContent ?? '');
                if ($key === null || $rate === null) continue;
                $volume = $cells->length > 2 ? vneParseNumberVn($cells->item(2)->textContent ?? '') : null;
                $interbank[] = ['term' => $key, 'label' => vneCleanText($cells->item(0)->textContent ?? ''), 'rate' => $rate, 'volumeBn' => $volume];
            }
            if ($interbankDate === '') {
                $wrap = $table->parentNode;
                for ($i = 0; $i < 4 && $wrap; $i++, $wrap = $wrap->parentNode) {
                    if (preg_match('/Ngày áp dụng:?\s*(\d{2}\/\d{2}\/\d{4})/u', vneCleanText($wrap->textContent ?? ''), $dm)) {
                        $interbankDate = $dm[1];
                        break;
                    }
                }
            }
        }
    }
    if (empty($policy) && empty($interbank)) return null;
    return ['policy' => $policy, 'interbank' => $interbank, 'interbankDate' => $interbankDate];
}

/** Gộp lãi suất điều hành đọc được với các mức trần mặc định (NHNN không đăng trần trên trang này). */
function vneSbvMergePolicy(array $parsed): array {
    $byId = [];
    foreach (vneSbvPolicyDefaults() as $p) $byId[$p['id']] = $p;
    foreach ($parsed as $p) {
        if (isset($byId[$p['id']])) {
            $byId[$p['id']]['rate'] = $p['rate'];
            if ($p['decision'] !== '') $byId[$p['id']]['decision'] = $p['decision'];
        }
    }
    return array_values($byId);
}

function vneGetSbvRates(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_rates_sbv_v1', VNE_RATES_SBV_TTL, 'market');
    if (is_array($cached) && !empty($cached['policy'])) return $cached;

    // sbv.gov.vn đặt lớp chống bot (F5 TSPD) nên máy chủ thường chỉ nhận trang thử thách ~250 byte.
    // Không vượt lớp này; lỗi được nhớ 6 giờ rồi mới thử lại, trong lúc đó dùng mức điều hành mặc định.
    $recentFail = $allowNetwork ? vneCacheGet('market_rates_sbv_fail', 21600, 'market') : null;
    if ($allowNetwork && !is_array($recentFail)) {
        $html = vneRatesFetch(VNE_RATES_SBV_URL, 10);
        $parsed = $html !== null ? vneParseSbvRates($html) : null;
        if (!is_array($parsed)) {
            $recentFail = ['at' => gmdate('c'), 'error' => $html === null ? (string)$GLOBALS['vneRatesLastError'] : 'parse: ' . strlen($html) . ' bytes'];
            vneCacheSet('market_rates_sbv_fail', $recentFail, 'market', 21600);
        }
        if (is_array($parsed)) {
            $out = [
                'updatedAt' => gmdate('c'),
                'live' => true,
                'source' => 'Ngân hàng Nhà nước Việt Nam (sbv.gov.vn)',
                'sourceUrl' => 'https://sbv.gov.vn/vi/l%C3%A3i-su%E1%BA%A5t1',
                'policy' => vneSbvMergePolicy($parsed['policy']),
                'interbank' => $parsed['interbank'],
                'interbankDate' => $parsed['interbankDate'],
            ];
            vneCacheSet('market_rates_sbv_v1', $out, 'market', VNE_RATES_SBV_TTL);
            vneCacheSet('market_rates_sbv_last_good', $out, 'market', VNE_RATES_SBV_LAST_GOOD_TTL);
            if (!empty($out['interbank'])) vneRatesRecordHistory(null, $out);
            return $out;
        }
    }

    $lastGood = vneCacheGet('market_rates_sbv_last_good', VNE_RATES_SBV_LAST_GOOD_TTL, 'market');
    if (is_array($lastGood) && !empty($lastGood['policy'])) {
        $lastGood['live'] = false;
        return $lastGood;
    }
    return [
        'updatedAt' => gmdate('c'),
        'live' => false,
        'diag' => is_array($recentFail) ? ($recentFail['error'] ?? '') : '',
        'source' => 'Ngân hàng Nhà nước Việt Nam (mức đang áp dụng)',
        'sourceUrl' => 'https://sbv.gov.vn/vi/l%C3%A3i-su%E1%BA%A5t1',
        'policy' => vneSbvPolicyDefaults(),
        'interbank' => [],
        'interbankDate' => '',
    ];
}

/* ---------------------------------------------------------------------------
 * LỊCH SỬ: ẢNH CHỤP HẰNG NGÀY
 * ------------------------------------------------------------------------- */

/** Thống kê một kênh (c = tại quầy, o = online) của một ngày: trung bình, Big4, cao nhất theo kỳ hạn. */
function vneRatesDayStats(array $banks, string $channel): array {
    $out = ['avg' => [], 'big4' => [], 'max' => []];
    foreach (VNE_RATES_TERMS as $t) {
        $all = [];
        $big4 = [];
        foreach ($banks as $b) {
            $src = $channel === 'o' ? ($b['online'] ?? null) : $b;
            $v = is_array($src) ? (float)($src[$t] ?? 0) : 0.0;
            if ($v <= 0) continue;
            $all[] = $v;
            if (($b['group'] ?? '') === 'Big4') $big4[] = $v;
        }
        $out['avg'][$t] = $all ? round(array_sum($all) / count($all), 3) : null;
        $out['big4'][$t] = $big4 ? round(array_sum($big4) / count($big4), 3) : null;
        $out['max'][$t] = $all ? max($all) : null;
    }
    return $out;
}

/** Ghi ảnh chụp hôm nay (bảng ngân hàng và/hoặc liên ngân hàng) vào file lịch sử. */
function vneRatesRecordHistory(?array $deposit, ?array $sbv): void {
    $day = vneRatesNow()->format('Y-m-d');
    $hist = vneHistoryGet(VNE_RATES_HISTORY_KEY);
    if (!is_array($hist) || !is_array($hist['days'] ?? null)) $hist = ['days' => []];
    $entry = is_array($hist['days'][$day] ?? null) ? $hist['days'][$day] : [];

    if ($deposit && !empty($deposit['banks'])) {
        $banks = $deposit['banks'];
        $entry['n'] = count($banks);
        $entry['c'] = vneRatesDayStats($banks, 'c');
        $entry['o'] = vneRatesDayStats($banks, 'o');
        // Giữ riêng 6T và 12T của từng ngân hàng để vẽ diễn biến theo ngân hàng
        $per = [];
        foreach ($banks as $b) {
            $k = $b['key'] ?? vneNormalizeBankKey((string)($b['bank'] ?? ''));
            $per[$k] = [(float)($b['m6'] ?? 0), (float)($b['m12'] ?? 0), (float)($b['online']['m6'] ?? 0), (float)($b['online']['m12'] ?? 0)];
        }
        $entry['b'] = $per;
    }
    if ($sbv && !empty($sbv['interbank'])) {
        $ib = [];
        foreach ($sbv['interbank'] as $row) $ib[$row['term']] = $row['rate'];
        $entry['ib'] = $ib;
        if (!empty($sbv['interbankDate'])) $entry['ibDate'] = $sbv['interbankDate'];
    }
    if (empty($entry)) return;
    if (($hist['days'][$day] ?? null) == $entry) return;

    $hist['days'][$day] = $entry;
    ksort($hist['days']);
    if (count($hist['days']) > VNE_RATES_HISTORY_KEEP) {
        $hist['days'] = array_slice($hist['days'], -VNE_RATES_HISTORY_KEEP, null, true);
    }
    vneHistorySet(VNE_RATES_HISTORY_KEY, $hist);
}

/** Diễn biến theo ngày: trung bình/Big4/cao nhất từng kỳ hạn hai kênh, liên ngân hàng qua đêm, và (tuỳ chọn) một ngân hàng. */
function vneGetRatesHistory(int $days, string $bankKey = ''): array {
    if (!in_array($days, VNE_RATES_HISTORY_DAYS, true)) $days = 365;
    $bankKey = preg_replace('/[^a-z0-9]/', '', strtolower($bankKey)) ?? '';
    $hist = vneHistoryGet(VNE_RATES_HISTORY_KEY);
    $all = is_array($hist['days'] ?? null) ? $hist['days'] : [];
    $from = vneRatesNow()->modify('-' . $days . ' days')->format('Y-m-d');

    $points = [];
    foreach ($all as $day => $e) {
        if ($day < $from) continue;
        $p = ['date' => $day];
        if (isset($e['c'])) $p['c'] = $e['c'];
        if (isset($e['o'])) $p['o'] = $e['o'];
        if (isset($e['ib']['on'])) $p['ibOn'] = $e['ib']['on'];
        if ($bankKey !== '' && isset($e['b'][$bankKey])) $p['bank'] = $e['b'][$bankKey];
        $points[] = $p;
    }
    return [
        'days' => $days,
        'bank' => $bankKey,
        'firstDate' => array_key_first($all),
        'points' => $points,
    ];
}
