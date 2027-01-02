<?php
/**
 * QUỸ MỞ, ETF VÀ TRÁI PHIẾU VIỆT NAM
 * (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn công khai, không cần khóa (kiểm 22/12/2026):
 *   - Quỹ mở       POST https://api.fmarket.vn/res/products/filter (NAV/CCQ, phí quản lý, tăng trưởng 1T..5N)
 *   - Lịch sử NAV  POST https://api.fmarket.vn/res/product/get-nav-history {isAllData,productId,toDate:YYYYMMDD}
 *   - Chi tiết quỹ GET  https://api.fmarket.vn/res/products/{id} (danh mục lớn nhất, ngành, phí mua/bán)
 *   - ETF          VPS (xem stock_prices.php); danh sách mã viết tay vì VPS không có rổ ETF
 *   - Đường cong lợi suất TPCP  POST https://www.hnx.vn/ModuleReportBonds/Bond_YieldCurve/SearchAndNextPageYieldCurveData
 *       pDate=dd/mm/yyyy, có dữ liệu quá khứ; ngày nghỉ trả bảng rỗng
 *   - Kết quả đấu thầu          GET  https://www.hnx.vn/ModuleReportBonds/Bond_DauThau/Bond_KetQua_DauThau (10 đợt gần nhất; POST bị lỗi 500)
 *   - Trái phiếu doanh nghiệp   GET  https://cbonds.hnx.vn/ (5 đợt chào bán mới nhất) và /thong-ke/bien-dong-lai-suat
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

require_once __DIR__ . '/stock_prices.php';

const VNE_FB_FMARKET = 'https://api.fmarket.vn/res/';
const VNE_FB_HNX = 'https://www.hnx.vn/ModuleReportBonds/';
const VNE_FB_CBONDS = 'https://cbonds.hnx.vn/';
const VNE_FB_ADB = 'https://asianbondsonline.adb.org/vietnam/';
const VNE_FB_LAST_GOOD_TTL = 1209600; // 14 ngày
const VNE_FB_STORE_TTL = 63072000; // 2 năm (kho lịch sử tự lưu)

/** ETF nội địa trên HOSE: mã => [chỉ số, công ty quản lý quỹ]. Quỹ mới niêm yết thì thêm vào đây. */
const VNE_FB_ETFS = [
    'E1VFVN30' => ['VN30', 'Dragon Capital'],
    'FUESSV30' => ['VN30', 'SSIAM'],
    'FUEMAV30' => ['VN30', 'Mirae Asset'],
    'FUEKIV30' => ['VN30', 'KIM Vietnam'],
    'FUEVFVND' => ['VN Diamond', 'Dragon Capital'],
    'FUEMAVND' => ['VN Diamond', 'Mirae Asset'],
    'FUEKIVND' => ['VN Diamond', 'KIM Vietnam'],
    'FUETPVND' => ['VN Diamond', 'VFC'],
    'FUEBFVND' => ['VN Diamond', 'Bao Viet Fund'],
    'FUEABVND' => ['VN Diamond', 'ABF'],
    'FUESSVFL' => ['VNFin Lead', 'SSIAM'],
    'FUEKIVFS' => ['VNFin Select', 'KIM Vietnam'],
    'FUEVN100' => ['VN100', 'VinaCapital'],
    'FUEIP100' => ['VN100', 'IPA Partner'],
    'FUEDCMID' => ['VN Midcap', 'Dragon Capital'],
    'FUESSV50' => ['VNX50', 'SSIAM'],
    'FUETCC50' => ['VNX50', 'Techcom Capital'],
    'FUEFCV50' => ['VNX50', 'FPT Capital'],
    'FUEPHVNS' => ['VNShine', 'PHFM'],
    'FUEVN50G' => ['VN50 Growth', 'VinaCapital'],
    'FUEMITEC' => ['VNMITECH', 'VinaCapital'],
];
const VNE_FB_BENCHMARKS = ['VNINDEX', 'VN30'];
const VNE_FB_TENORS = ['m3', 'm6', 'm9', 'y1', 'y2', 'y3', 'y5', 'y7', 'y10', 'y15', 'y20'];

/**
 * Tải song song. $reqs: khóa => ['url'=>, 'post'=>?string, 'headers'=>?array].
 * Trả về khóa => ['code','body'(null khi lỗi),'err','ms'].
 */
function vneFbFetchMany(array $reqs, int $timeout = 12): array {
    $out = [];
    $ua = 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.3; +https://vneconomics.com)';
    if (!function_exists('curl_multi_init')) {
        foreach ($reqs as $k => $r) {
            $ctx = stream_context_create(['http' => [
                'method' => isset($r['post']) ? 'POST' : 'GET',
                'timeout' => $timeout,
                'content' => $r['post'] ?? '',
                'header' => "User-Agent: {$ua}\r\n" . implode("\r\n", $r['headers'] ?? []),
            ]]);
            $b = @file_get_contents($r['url'], false, $ctx);
            $out[$k] = ['code' => $b === false ? 0 : 200, 'body' => $b === false ? null : (string)$b, 'err' => $b === false ? 'stream failed' : '', 'ms' => 0];
        }
        return $out;
    }
    foreach (array_chunk($reqs, 6, true) as $chunk) {
        $mh = curl_multi_init();
        $handles = [];
        foreach ($chunk as $k => $r) {
            $ch = curl_init($r['url']);
            $opt = [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_TIMEOUT => $timeout,
                CURLOPT_CONNECTTIMEOUT => 6,
                CURLOPT_USERAGENT => $ua,
                CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_HTTPHEADER => $r['headers'] ?? [],
            ];
            if (isset($r['cainfo'])) $opt[CURLOPT_CAINFO] = $r['cainfo'];
            if (isset($r['post'])) {
                $opt[CURLOPT_POST] = true;
                $opt[CURLOPT_POSTFIELDS] = $r['post'];
            }
            $opt[CURLOPT_PRIVATE] = (string)count($handles);
            curl_setopt_array($ch, $opt);
            curl_multi_add_handle($mh, $ch);
            $handles[$k] = $ch;
        }
        do {
            $status = curl_multi_exec($mh, $running);
            if ($running > 0) curl_multi_select($mh, 0.5);
        } while ($running > 0 && $status === CURLM_OK);
        // curl_multi chỉ báo lý do lỗi kết nối (DNS, chứng chỉ...) qua curl_multi_info_read
        $why = [];
        while ($info = curl_multi_info_read($mh)) {
            if ($info['result'] !== CURLE_OK) $why[(int)curl_getinfo($info['handle'], CURLINFO_PRIVATE)] = $info['result'] . ' ' . curl_strerror($info['result']);
        }
        foreach ($handles as $k => $ch) {
            $b = curl_multi_getcontent($ch);
            $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $ok = is_string($b) && $b !== '' && $code >= 200 && $code < 400;
            $out[$k] = [
                'code' => $code,
                'body' => $ok ? $b : null,
                'errno' => curl_errno($ch) ?: (int)($why[(int)curl_getinfo($ch, CURLINFO_PRIVATE)] ?? 0),
                'err' => curl_error($ch) ?: ($why[(int)curl_getinfo($ch, CURLINFO_PRIVATE)] ?? ($ok ? '' : 'HTTP ' . $code)),
                'ms' => (int)round(curl_getinfo($ch, CURLINFO_TOTAL_TIME) * 1000),
            ];
            curl_multi_remove_handle($mh, $ch);
            curl_close($ch);
        }
        curl_multi_close($mh);
    }
    return $out;
}

/** Nơi các tổ chức cấp chứng chỉ công bố chứng chỉ trung gian (AIA). Ngoài danh sách này thì không tải. */
const VNE_FB_AIA_HOSTS = ['secure.globalsign.com', 'cacerts.digicert.com', 'crt.sectigo.com', 'cacerts.geotrust.com', 'cacerts.rapidssl.com', 'cacerts.thawte.com'];

/** Pure: địa chỉ "CA Issuers" trong chứng chỉ máy chủ, chỉ nhận tên miền trong $hosts. */
function vneFbAiaUrl(array $parsed, array $hosts = VNE_FB_AIA_HOSTS): ?string {
    $aia = (string)($parsed['extensions']['authorityInfoAccess'] ?? '');
    if (!preg_match('~CA Issuers - URI:(https?://\S+)~', $aia, $m)) return null;
    return in_array(strtolower((string)parse_url($m[1], PHP_URL_HOST)), $hosts, true) ? $m[1] : null;
}

/** Chỉ nhận chứng chỉ trung gian nối được về gốc mà hệ thống đã tin. */
function vneFbTrustedIntermediate(string $raw, array $roots): ?string {
    $pem = str_contains($raw, 'BEGIN CERTIFICATE') ? $raw : "-----BEGIN CERTIFICATE-----\n" . chunk_split(base64_encode($raw), 64, "\n") . "-----END CERTIFICATE-----\n";
    if (@openssl_x509_read($pem) === false) return null;
    return @openssl_x509_checkpurpose($pem, X509_PURPOSE_ANY, $roots) === true ? $pem : null;
}

function vneFbSystemRoots(): array {
    $loc = openssl_get_cert_locations();
    $try = [ini_get('curl.cainfo'), ini_get('openssl.cafile'), $loc['default_cert_file'] ?? '', $loc['default_cert_dir'] ?? '', '/etc/ssl/certs/ca-certificates.crt', '/etc/pki/tls/certs/ca-bundle.crt'];
    return array_values(array_unique(array_filter($try, static fn($p) => is_string($p) && $p !== '' && @file_exists($p))));
}

/**
 * www.hnx.vn quên gửi chứng chỉ trung gian nên curl không nối được về gốc (trình duyệt tự tải phần thiếu).
 * Làm như trình duyệt: đọc địa chỉ AIA trong chứng chỉ, tải chứng chỉ trung gian, kiểm nó nối về gốc tin cậy.
 * Kết nối đọc chứng chỉ không gửi hay nhận dữ liệu; mọi lần lấy số liệu vẫn kiểm chứng chỉ đầy đủ.
 */
function vneFbIntermediateFor(string $host): ?string {
    if (!function_exists('openssl_x509_parse')) return null;
    $key = 'fb_intermediate_' . preg_replace('/[^a-z0-9]/', '_', $host);
    $hit = vneCacheGet($key, 604800, 'market');
    if (is_array($hit) && ($hit['pem'] !== '' || $hit['at'] > time() - 3600)) return $hit['pem'] ?: null;
    $pem = null;
    $ctx = stream_context_create(['ssl' => ['capture_peer_cert' => true, 'verify_peer' => false, 'verify_peer_name' => false, 'peer_name' => $host, 'SNI_enabled' => true]]);
    $sock = @stream_socket_client("ssl://{$host}:443", $eno, $estr, 8, STREAM_CLIENT_CONNECT, $ctx);
    if ($sock) {
        $cert = stream_context_get_params($sock)['options']['ssl']['peer_certificate'] ?? null;
        fclose($sock);
        $url = $cert ? vneFbAiaUrl(openssl_x509_parse($cert) ?: []) : null;
        if ($url !== null) {
            $raw = vneFbFetchMany(['ca' => ['url' => $url]], 8)['ca']['body'];
            if ($raw !== null) $pem = vneFbTrustedIntermediate($raw, vneFbSystemRoots());
        }
    }
    // Không tìm được thì 1 giờ sau mới thử lại
    vneCacheSet($key, ['pem' => (string)$pem, 'at' => time()], 'market', 604800);
    return $pem;
}

/** Như vneFbFetchMany, thêm một lần thử lại khi máy chủ HNX thiếu chứng chỉ trung gian (lỗi curl 60). */
function vneFbFetchHnx(array $reqs, int $timeout = 12): array {
    $tmp = null;
    $pem = vneCacheGet('fb_intermediate_www_hnx_vn', 604800, 'market')['pem'] ?? '';
    $withCa = static function (array $list, string $pem) use (&$tmp): array {
        $tmp = tempnam(sys_get_temp_dir(), 'vnefb');
        if ($tmp === false) return $list;
        file_put_contents($tmp, $pem);
        foreach ($list as $k => $r) if (str_starts_with($r['url'], VNE_FB_HNX)) $list[$k]['cainfo'] = $tmp;
        return $list;
    };
    $out = vneFbFetchMany($pem !== '' ? $withCa($reqs, $pem) : $reqs, $timeout);
    $bad = array_filter($reqs, static fn($r, $k) => str_starts_with($r['url'], VNE_FB_HNX) && ($out[$k]['errno'] ?? 0) === 60, ARRAY_FILTER_USE_BOTH);
    if ($bad) {
        if ($tmp) @unlink($tmp);
        if ($pem !== '') vneCacheInvalidatePrefix('fb_intermediate_www_hnx_vn', 'market');
        $pem = vneFbIntermediateFor('www.hnx.vn');
        if ($pem) $out = array_replace($out, vneFbFetchMany($withCa($bad, $pem), $timeout));
    }
    if ($tmp) @unlink($tmp);
    return $out;
}

function vneFbJsonReq(string $path, array $body): array {
    return ['url' => VNE_FB_FMARKET . $path, 'post' => (string)json_encode($body), 'headers' => ['Content-Type: application/json', 'Accept: application/json']];
}

function vneFbFundListReq(): array {
    return vneFbJsonReq('products/filter', [
        'types' => ['NEW_FUND', 'TRADING_FUND'], 'issuerIds' => [], 'sortOrder' => 'DESC', 'sortField' => 'navTo6Months',
        'page' => 1, 'pageSize' => 200, 'isIpo' => false, 'fundAssetTypes' => [], 'bondRemainPeriods' => [],
        'searchField' => '', 'isBuyByReward' => false, 'thirdAppIds' => [],
    ]);
}

function vneFbCurveReq(string $ymd): array {
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $ymd);
    return [
        'url' => VNE_FB_HNX . 'Bond_YieldCurve/SearchAndNextPageYieldCurveData',
        'post' => 'pDate=' . rawurlencode($d ? $d->format('d/m/Y') : ''),
        'headers' => ['Content-Type: application/x-www-form-urlencoded', 'X-Requested-With: XMLHttpRequest'],
    ];
}

function vneFbAuctionReq(): array {
    return ['url' => VNE_FB_HNX . 'Bond_DauThau/Bond_KetQua_DauThau', 'headers' => ['X-Requested-With: XMLHttpRequest']];
}

/** Số hoặc null (giữ nguyên số 0 thật, khác với "không có"). */
function vneFbNum($v): ?float {
    return is_numeric($v) ? (float)$v : null;
}

/** "4.000.000.000.000" / "4,72" (HNX, kiểu Việt) → số. Ô trống → null. */
function vneFbVnNum(string $s): ?float {
    $s = str_replace(['.', ','], ['', '.'], trim($s));
    return is_numeric($s) ? (float)$s : null;
}

/** "90,000" / "11.5" (CBIS, kiểu Anh) → số. */
function vneFbEnNum(string $s): ?float {
    $s = str_replace(',', '', trim($s));
    return is_numeric($s) ? (float)$s : null;
}

/** "17/12/2026" → "2026-12-17"; sai định dạng → ''. */
function vneFbDate(string $s): string {
    return preg_match('#(\d{2})/(\d{2})/(\d{4})#', $s, $m) ? "{$m[3]}-{$m[2]}-{$m[1]}" : '';
}

/** Ô <td> của mọi dòng trong một đoạn HTML bảng. */
function vneFbTableRows(string $html): array {
    $rows = [];
    preg_match_all('#<tr\b[^>]*>(.*?)</tr>#is', $html, $trs);
    foreach ($trs[1] as $tr) {
        if (!preg_match_all('#<td\b[^>]*>(.*?)</td>#is', $tr, $tds)) continue;
        $rows[] = array_map(static function ($c) {
            $t = html_entity_decode(strip_tags($c), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            return trim((string)preg_replace('/\s+/u', ' ', $t));
        }, $tds[1]);
    }
    return $rows;
}

/** Bảng có id cho trước (không lồng bảng). */
function vneFbTableById(string $html, string $id): string {
    return preg_match('#<table\b[^>]*\bid="' . preg_quote($id, '#') . '"[^>]*>(.*?)</table>#is', $html, $m) ? $m[1] : '';
}

/** Danh sách quỹ Fmarket → bản gọn. */
function vneFbParseFunds(?string $raw): array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    $rows = $j['data']['rows'] ?? null;
    if (!is_array($rows)) return [];
    $out = [];
    foreach ($rows as $r) {
        $nav = vneFbNum($r['nav'] ?? null);
        $id = (int)($r['id'] ?? 0);
        $type = (string)($r['dataFundAssetType']['code'] ?? '');
        if ($id <= 0 || !$nav || !in_array($type, ['STOCK', 'BOND', 'BALANCED'], true)) continue;
        $c = is_array($r['productNavChange'] ?? null) ? $r['productNavChange'] : [];
        $navMs = (float)($r['extra']['lastNAVDate'] ?? 0);
        $issue = (float)($r['firstIssueAt'] ?? 0);
        $name = (string)preg_replace('/\s+/u', ' ', trim((string)($r['name'] ?? '')));
        $out[] = [
            'id' => $id,
            'code' => (string)($r['shortName'] ?? $r['code'] ?? ''),
            'name' => $name,
            'type' => $type,
            'manager' => (string)($r['owner']['shortName'] ?? ''),
            'nav' => $nav,
            'navDate' => $navMs > 0 ? vneStockNow()->setTimestamp((int)($navMs / 1000))->format('Y-m-d') : '',
            'fee' => vneFbNum($r['managementFee'] ?? null),
            // 1970 là giá trị trống của nguồn
            'since' => $issue > 31536000000 ? (int)gmdate('Y', (int)($issue / 1000)) : null,
            'd1' => vneFbNum($c['navToPrevious'] ?? null),
            'm1' => vneFbNum($c['navTo1Months'] ?? null),
            'm3' => vneFbNum($c['navTo3Months'] ?? null),
            'm6' => vneFbNum($c['navTo6Months'] ?? null),
            'ytd' => vneFbNum($c['navToLastYear'] ?? null),
            'y1' => vneFbNum($c['navTo12Months'] ?? null),
            'y3' => vneFbNum($c['navTo36Months'] ?? null),
            'y5' => vneFbNum($c['navTo60Months'] ?? null),
            'cagr3' => vneFbNum($c['annualizedReturn36Months'] ?? null),
            'all' => vneFbNum($c['navToEstablish'] ?? null),
        ];
    }
    return $out;
}

/** Danh sách quỹ mở. $allowNetwork=false (SSR): chỉ đọc cache. */
function vneGetOpenFunds(bool $allowNetwork = true): array {
    $empty = ['funds' => [], 'updatedAt' => '', 'source' => 'Fmarket', 'stale' => true];
    $last = vneCacheGet('fb_funds_last_v1', VNE_FB_LAST_GOOD_TTL, 'market');
    if (!$allowNetwork) return is_array($last) ? $last : $empty;
    $built = vneCacheGetOrBuild('fb_funds_v1', 1800, static function () use ($last, $empty) {
        $funds = vneFbParseFunds(vneFbFetchMany(['f' => vneFbFundListReq()])['f']['body']);
        if (count($funds) < 20) return is_array($last) ? ['stale' => true] + $last : $empty;
        $p = ['funds' => $funds, 'updatedAt' => gmdate('c'), 'source' => 'Fmarket'];
        vneCacheSet('fb_funds_last_v1', $p, 'market', VNE_FB_LAST_GOOD_TTL);
        return $p;
    }, 'market');
    return is_array($built) ? $built : $empty;
}

/** Lịch sử NAV: giữ mọi điểm trong 1 năm gần nhất, trước đó mỗi tuần một điểm. */
function vneFbParseNavHistory(?string $raw, int $now): array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    if (!is_array($j['data'] ?? null)) return [];
    $by = [];
    foreach ($j['data'] as $p) {
        $d = (string)($p['navDate'] ?? '');
        $v = vneFbNum($p['nav'] ?? null);
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && $v) $by[$d] = $v;
    }
    ksort($by);
    $cut = gmdate('Y-m-d', $now - 372 * 86400);
    $out = [];
    $lastWeek = '';
    foreach ($by as $d => $v) {
        if ($d < $cut) {
            $w = (new DateTimeImmutable($d))->format('o-W');
            // Điểm cuối cùng của tuần
            if ($w === $lastWeek) array_pop($out);
            $lastWeek = $w;
        }
        $out[] = [$d, round($v, 2)];
    }
    return $out;
}

function vneFbKnownFund(int $id): ?array {
    foreach (vneGetOpenFunds(true)['funds'] ?? [] as $f) if ($f['id'] === $id) return $f;
    return null;
}

function vneGetFundHistory(int $id): array {
    $fund = vneFbKnownFund($id);
    $payload = ['id' => $id, 'code' => $fund['code'] ?? '', 'points' => [], 'updatedAt' => gmdate('c'), 'source' => 'Fmarket'];
    if ($fund === null) return $payload + ['stale' => true];
    $key = "fb_nav_v1_{$id}";
    $cached = vneCacheGet($key, 21600, 'market');
    if (is_array($cached) && !empty($cached['points'])) return $cached;
    $req = vneFbJsonReq('product/get-nav-history', ['isAllData' => 1, 'productId' => $id, 'fromDate' => null, 'toDate' => vneStockNow()->format('Ymd')]);
    $payload['points'] = vneFbParseNavHistory(vneFbFetchMany(['h' => $req])['h']['body'], time());
    if ($payload['points']) {
        vneCacheSet($key, $payload, 'market', 21600);
        vneCacheSet($key . '_last', $payload, 'market', VNE_FB_LAST_GOOD_TTL);
        return $payload;
    }
    $last = vneCacheGet($key . '_last', VNE_FB_LAST_GOOD_TTL, 'market');
    return (is_array($last) ? $last : $payload) + ['stale' => true];
}

/** Chi tiết quỹ: danh mục lớn nhất, ngành, biểu phí mua/bán của gói linh hoạt. */
function vneFbParseFundDetail(?string $raw): ?array {
    $j = $raw !== null ? json_decode($raw, true) : null;
    $d = $j['data'] ?? null;
    if (!is_array($d) || empty($d['id'])) return null;
    $hold = [];
    foreach (array_merge($d['productTopHoldingList'] ?? [], $d['productTopHoldingBondList'] ?? []) as $h) {
        $pct = vneFbNum($h['netAssetPercent'] ?? null);
        if ($pct === null || $pct <= 0) continue;
        $hold[] = ['code' => (string)($h['stockCode'] ?? ''), 'industry' => (string)($h['industry'] ?? ''), 'pct' => $pct, 'bond' => str_contains((string)($h['type'] ?? ''), 'BOND')];
    }
    usort($hold, static fn($a, $b) => $b['pct'] <=> $a['pct']);
    $ind = [];
    foreach ($d['productIndustriesHoldingList'] ?? [] as $i) {
        $pct = vneFbNum($i['assetPercent'] ?? null);
        if ($pct !== null && $pct > 0) $ind[] = ['name' => (string)($i['industry'] ?? ''), 'pct' => $pct];
    }
    usort($ind, static fn($a, $b) => $b['pct'] <=> $a['pct']);
    $fees = ['buy' => [], 'sell' => []];
    foreach ($d['productFeeList'] ?? [] as $f) {
        $side = ['BUY' => 'buy', 'SELL' => 'sell'][(string)($f['type'] ?? '')] ?? null;
        if ($side === null || (($f['productProgram']['scheme']['code'] ?? 'NORMAL') !== 'NORMAL')) continue;
        $row = [
            'from' => vneFbNum($f['beginVolume'] ?? null) ?? 0.0,
            'to' => vneFbNum($f['endVolume'] ?? null),
            'fee' => vneFbNum($f['fee'] ?? null),
            'unit' => (string)($f['feeUnitType'] ?? ''),
        ];
        if ($row['fee'] !== null && !in_array($row, $fees[$side], true)) $fees[$side][] = $row;
    }
    foreach ($fees as &$list) usort($list, static fn($a, $b) => $a['from'] <=> $b['from']);
    unset($list);
    return [
        'id' => (int)$d['id'],
        'code' => (string)($d['shortName'] ?? ''),
        'website' => preg_match('#^https://#', (string)($d['websiteURL'] ?? '')) ? (string)$d['websiteURL'] : '',
        'buyMin' => vneFbNum($d['buyMinValue'] ?? null),
        'holdingsAsOf' => (string)($d['productFund']['updateAssetHoldingTime'] ?? ''),
        'holdings' => array_slice($hold, 0, 10),
        'industries' => array_slice($ind, 0, 8),
        'fees' => $fees,
    ];
}

function vneGetFundDetail(int $id): array {
    $miss = ['id' => $id, 'holdings' => [], 'industries' => [], 'fees' => ['buy' => [], 'sell' => []], 'stale' => true];
    if (vneFbKnownFund($id) === null) return $miss;
    $key = "fb_detail_v1_{$id}";
    $cached = vneCacheGet($key, 43200, 'market');
    if (is_array($cached)) return $cached;
    $p = vneFbParseFundDetail(vneFbFetchMany(['d' => ['url' => VNE_FB_FMARKET . 'products/' . $id]])['d']['body']);
    if ($p !== null) {
        $p['updatedAt'] = gmdate('c');
        vneCacheSet($key, $p, 'market', 43200);
        vneCacheSet($key . '_last', $p, 'market', VNE_FB_LAST_GOOD_TTL);
        return $p;
    }
    $last = vneCacheGet($key . '_last', VNE_FB_LAST_GOOD_TTL, 'market');
    return is_array($last) ? $last + ['stale' => true] : $miss;
}

/** Tăng trưởng và thanh khoản từ nến ngày. Thiếu lịch sử cho một mốc → null. */
/** Quỹ hiếm khớp lệnh: giá cũ hơn 45 ngày so với mốc không dùng để tính mức tăng giảm. */
const VNE_FB_STALE_BAR = 45 * 86400;

function vneFbSummariseBars(array $bars, int $now, int $sessions = 20): ?array {
    if (count($bars) < 2) return null;
    $last = $bars[count($bars) - 1];
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $local = (new DateTimeImmutable('@' . $now))->setTimezone($tz);
    $fresh = $last['t'] >= $now - VNE_FB_STALE_BAR;
    $at = static function (int $t) use ($bars, $last, $fresh): ?float {
        $base = null;
        foreach ($bars as $b) {
            if ($b['t'] <= $t) $base = $b;
            else break;
        }
        if (!$fresh || !$base || !$base['c'] || $base['t'] < $t - VNE_FB_STALE_BAR) return null;
        return round(($last['c'] - $base['c']) / $base['c'] * 100, 2);
    };
    $yearStart = $local->setDate((int)$local->format('Y'), 1, 1)->setTime(0, 0)->getTimestamp() - 1;
    $val = 0.0;
    foreach ($bars as $b) if ($b['t'] >= $now - 28 * 86400) $val += $b['c'] * $b['v'] / 1000;
    $weekly = array_slice(vneStockWeekly(array_values(array_filter($bars, static fn($b) => $b['t'] >= $now - 372 * 86400))), -53);
    return [
        'm1' => $at($local->modify('-1 month')->getTimestamp()),
        'm3' => $at($local->modify('-3 months')->getTimestamp()),
        'm6' => $at($local->modify('-6 months')->getTimestamp()),
        'ytd' => $at($yearStart),
        'y1' => $at($local->modify('-1 year')->getTimestamp()),
        'y3' => $at($local->modify('-3 years')->getTimestamp()),
        // Giá trị khớp lệnh 28 ngày chia đều cho số phiên của thị trường, triệu đồng: phiên không ai mua bán tính là 0
        'avgValMn' => round($val / max(1, $sessions), 1),
        'spark' => array_map(static fn($b) => $b['c'], $weekly),
    ];
}

/** Hiệu suất ETF + VN-Index, VN30 từ lịch sử VPS, cache 3 giờ. */
function vneFbEtfPerf(): array {
    $cached = vneCacheGet('fb_etf_perf_v2', 10800, 'market');
    if (is_array($cached)) return $cached;
    $now = time();
    $urls = [];
    foreach (array_merge(VNE_FB_BENCHMARKS, array_keys(VNE_FB_ETFS)) as $s) {
        $urls[$s] = ['url' => VNE_STOCK_HIST_API . '?' . http_build_query(['symbol' => $s, 'resolution' => 'D', 'from' => $now - 1130 * 86400, 'to' => $now])];
    }
    $out = [];
    $raw = array_map(static fn($r) => vneStockParseUdf($r['body']), vneFbFetchMany($urls, 10));
    $sessions = count(array_filter($raw['VNINDEX'] ?? [], static fn($b) => $b['t'] >= $now - 28 * 86400)) ?: 20;
    foreach ($raw as $s => $bars) {
        $sum = vneFbSummariseBars($bars, $now, $sessions);
        if ($sum !== null) $out[$s] = $sum;
    }
    $last = vneCacheGet('fb_etf_perf_last_v2', VNE_FB_LAST_GOOD_TTL, 'market');
    if (is_array($last)) $out += $last;
    if (count($out) >= 5) {
        vneCacheSet('fb_etf_perf_v2', $out, 'market', 10800);
        vneCacheSet('fb_etf_perf_last_v2', $out, 'market', VNE_FB_LAST_GOOD_TTL);
    }
    return $out;
}

function vneGetEtfBoard(bool $allowNetwork = true): array {
    $empty = ['etfs' => [], 'benchmarks' => [], 'session' => false, 'updatedAt' => '', 'source' => 'VPS', 'stale' => true];
    $last = vneCacheGet('fb_etf_last_v1', VNE_FB_LAST_GOOD_TTL, 'market');
    if (!$allowNetwork) return is_array($last) ? $last : $empty;
    $built = vneCacheGetOrBuild('fb_etf_v1', vneStockInSession() ? 30 : 600, static function () use ($last, $empty) {
        $raw = vneFbFetchMany(['q' => ['url' => VNE_STOCK_BOARD_API . '/getliststockdata/' . implode(',', array_keys(VNE_FB_ETFS))]], 8)['q']['body'];
        $rows = $raw !== null ? json_decode($raw, true) : null;
        $perf = vneFbEtfPerf();
        $etfs = [];
        foreach (is_array($rows) ? $rows : [] as $row) {
            $q = is_array($row) ? vneStockParseQuote($row) : null;
            if ($q === null || !isset(VNE_FB_ETFS[$q['s']])) continue;
            [$index, $manager] = VNE_FB_ETFS[$q['s']];
            // Chưa khớp lệnh trong phiên: giá = tham chiếu, traded=false
            $etfs[] = [
                's' => $q['s'], 'index' => $index, 'manager' => $manager,
                'price' => $q['p'] > 0 ? $q['p'] : $q['r'], 'ref' => $q['r'], 'traded' => $q['p'] > 0,
                'pct' => $q['p'] > 0 ? round(($q['p'] - $q['r']) / $q['r'] * 100, 2) : 0.0,
                'vol' => $q['vol'], 'valMn' => $q['val'], 'foreignNetMn' => round($q['fb'] - $q['fs'], 1),
            ] + ($perf[$q['s']] ?? ['m1' => null, 'm3' => null, 'm6' => null, 'ytd' => null, 'y1' => null, 'y3' => null, 'avgValMn' => null, 'spark' => []]);
        }
        if (count($etfs) < 5) return is_array($last) ? ['stale' => true] + $last : $empty;
        $p = ['etfs' => $etfs, 'benchmarks' => array_intersect_key($perf, array_flip(VNE_FB_BENCHMARKS)), 'session' => vneStockInSession(), 'updatedAt' => gmdate('c'), 'source' => 'VPS'];
        vneCacheSet('fb_etf_last_v1', $p, 'market', VNE_FB_LAST_GOOD_TTL);
        return $p;
    }, 'market');
    return is_array($built) ? $built : $empty;
}

/**
 * Bảng đường cong HNX → [kỳ hạn => %/năm]. Từ 1 năm dùng Par yield; dưới 1 năm nguồn
 * không có Par yield nên dùng Spot rate theo năm. Ngày không giao dịch → [].
 */
function vneFbParseCurve(?string $html): array {
    if ($html === null) return [];
    $map = ['3 tháng' => 'm3', '6 tháng' => 'm6', '9 tháng' => 'm9', '1 năm' => 'y1', '2 năm' => 'y2', '3 năm' => 'y3', '5 năm' => 'y5', '7 năm' => 'y7', '10 năm' => 'y10', '15 năm' => 'y15', '20 năm' => 'y20'];
    $out = [];
    foreach (vneFbTableRows($html) as $c) {
        $k = $map[$c[0] ?? ''] ?? null;
        if ($k === null || count($c) < 4) continue;
        $v = vneFbVnNum($c[2]) ?? vneFbVnNum($c[3]);
        if ($v !== null && $v > -2 && $v < 40) $out[$k] = round($v, 3);
    }
    return count($out) >= 8 ? $out : [];
}

/** Ngày cần có: 8 ngày làm việc gần nhất, thứ Tư mỗi tuần trong 1 năm, thứ Tư đầu mỗi tháng trong 5 năm. Mới nhất trước. */
function vneFbCurveDates(DateTimeImmutable $today): array {
    $out = [];
    for ($i = 0; count($out) < 8; $i++) {
        $d = $today->modify("-{$i} days");
        if ((int)$d->format('N') < 6) $out[$d->format('Y-m-d')] = true;
    }
    $wed = $today->modify('last wednesday');
    for ($i = 0; $i < 54; $i++) $out[$wed->modify("-{$i} weeks")->format('Y-m-d')] = true;
    $first = $today->modify('first day of this month');
    for ($i = 12; $i <= 60; $i++) $out[$first->modify("-{$i} months")->modify('first wednesday of this month')->format('Y-m-d')] = true;
    return array_keys($out);
}

/** Đường cong lợi suất TPCP + lịch sử tự lưu. Mỗi lần dựng lấy bù tối đa 12 ngày còn thiếu. */
function vneGetBondCurve(bool $allowNetwork = true): array {
    $store = vneCacheGet('fb_curve_store_v1', VNE_FB_STORE_TTL, 'market');
    $store = is_array($store) ? $store : [];
    if (!$allowNetwork) {
        if (!vneFbCurveTooOld($store, vneStockNow())) return vneFbCurvePayload($store, 0, true);
        $adb = vneCacheGet('fb_adb_store_v1', VNE_FB_STORE_TTL, 'market');
        return vneFbCurvePayload(is_array($adb) ? $adb + $store : $store, 0, true);
    }
    $built = vneCacheGetOrBuild('fb_curve_v1', 1800, static function () use ($store) {
        $today = vneStockNow();
        $ymd = $today->format('Y-m-d');
        $settled = $today->modify('-3 days')->format('Y-m-d');
        $missing = [];
        foreach (vneFbCurveDates($today) as $d) {
            // Hôm nay luôn đọc lại; ngày nghỉ đã qua 3 ngày được nhớ bằng mảng rỗng
            if ($d === $ymd || !array_key_exists($d, $store)) $missing[] = $d;
        }
        $reqs = [];
        foreach (array_slice($missing, 0, 12) as $d) $reqs[$d] = vneFbCurveReq($d);
        $ok = 0;
        $reached = false;
        foreach (vneFbFetchHnx($reqs) as $d => $r) {
            if ($r['body'] === null) continue;
            $reached = true;
            $c = vneFbParseCurve($r['body']);
            if ($c) {
                $store[$d] = $c;
                $ok++;
            } elseif ($d <= $settled && str_contains($r['body'], '_tableDatas')) {
                $store[$d] = [];
            }
        }
        krsort($store);
        if ($store) vneCacheSet('fb_curve_store_v1', $store, 'market', VNE_FB_STORE_TTL);
        $tooOld = vneFbCurveTooOld($store, $today);
        if ($ok === 0 && $tooOld) {
            $adb = vneFbAdbCurve(vneFbFetchMany(['adb' => ['url' => VNE_FB_ADB]])['adb']['body']);
            if ($adb) return $adb;
        }
        // Ngày nghỉ lễ / cuối tuần HNX trả bảng rỗng nhưng nguồn vẫn sống và đường cong chưa quá 6 ngày → không gắn stale
        $isStale = $tooOld || ($reqs && !$reached);
        return vneFbCurvePayload($store, max(0, count($missing) - count($reqs)), $isStale);
    }, 'market');
    $built = is_array($built) ? $built : vneFbCurvePayload($store, 0, true);
    // Đang lấy bù lịch sử: rút ngắn thời hạn để lần gọi sau lấy tiếp
    if (($built['pending'] ?? 0) > 0 && strtotime((string)$built['updatedAt']) < time() - 45) {
        vneCacheInvalidatePrefix('fb_curve_v1', 'market');
    }
    return $built;
}

/** Kho HNX trống hoặc cũ hơn 6 ngày thì phải nhờ nguồn dự phòng. */
function vneFbCurveTooOld(array $store, DateTimeImmutable $today): bool {
    $dates = array_keys(array_filter($store));
    return !$dates || max($dates) < $today->modify('-6 days')->format('Y-m-d');
}

/**
 * Bảng "Market Watch" của ADB AsianBondsOnline: lợi suất 2, 5, 10 năm và mức thay đổi (điểm cơ bản)
 * so với hôm trước, tuần trước, đầu năm. Trả về [] nếu trang đổi cấu trúc.
 */
function vneFbParseAdb(?string $html): array {
    if ($html === null || !preg_match('~Close of\s*(?:<br\s*/?>)?\s*([A-Z][a-z]+ \d{1,2}, \d{4})~', $html, $m)) return [];
    $date = DateTimeImmutable::createFromFormat('!F j, Y', $m[1]);
    if (!$date) return [];
    $out = ['date' => $date->format('Y-m-d'), 'curve' => [], 'change' => ['d1' => [], 'w1' => [], 'ytd' => []]];
    foreach (vneFbTableRows($html) as $c) {
        if (count($c) < 5 || !preg_match('/^(2|5|10) Year$/', $c[0], $t) || !is_numeric($c[1])) continue;
        $k = 'y' . $t[1];
        if (isset($out['curve'][$k])) continue;
        $out['curve'][$k] = (float)$c[1];
        foreach (['d1', 'w1', 'ytd'] as $i => $p) {
            if (preg_match('/([▲▼◆])\s*([\d.]+)/u', $c[2 + $i], $v)) $out['change'][$p][$k] = ($v[1] === '▼' ? -1 : 1) * (float)$v[2] / 100;
        }
    }
    return count($out['curve']) === 3 ? $out : [];
}

/** Payload cùng dạng với vneFbCurvePayload, chỉ có 3 kỳ hạn; lịch sử 2/5/10 năm tự tích lũy mỗi ngày. */
function vneFbAdbCurve(?string $html): ?array {
    $a = vneFbParseAdb($html);
    if (!$a) return null;
    $store = vneCacheGet('fb_adb_store_v1', VNE_FB_STORE_TTL, 'market');
    $store = is_array($store) ? $store : [];
    $store[$a['date']] = $a['curve'];
    vneCacheSet('fb_adb_store_v1', $store, 'market', VNE_FB_STORE_TTL);
    $p = vneFbCurvePayload($store, 0, false);
    $p['source'] = 'ADB AsianBondsOnline';
    $base = new DateTimeImmutable($a['date']);
    $when = ['d1' => $base->modify('-1 weekday'), 'w1' => $base->modify('-7 days'), 'ytd' => $base->modify('first day of january this year')->modify('-1 day')];
    $p['compare'] = [];
    foreach ($a['change'] as $k => $ch) {
        if (!$ch) continue;
        $curve = [];
        foreach ($ch as $t => $v) $curve[$t] = round($a['curve'][$t] - $v, 3);
        $p['compare'][$k] = ['date' => $when[$k]->format('Y-m-d'), 'curve' => $curve];
    }
    return $p;
}

/** Pure: kho ngày => đường cong → payload (mới nhất, các mốc so sánh, chuỗi 2/5/10/20 năm). */
function vneFbCurvePayload(array $store, int $pending, bool $stale): array {
    $store = array_filter($store);
    krsort($store);
    $dates = array_keys($store);
    $p = ['date' => '', 'curve' => (object)[], 'compare' => [], 'history' => [], 'pending' => $pending, 'updatedAt' => gmdate('c'), 'source' => 'HNX'];
    if ($stale) $p['stale'] = true;
    if (!$dates) return $p;
    $p['date'] = $dates[0];
    $p['curve'] = $store[$dates[0]];
    $base = new DateTimeImmutable($dates[0]);
    foreach (['d1' => '-1 day', 'w1' => '-7 days', 'm1' => '-1 month', 'y1' => '-1 year'] as $k => $mod) {
        $target = $base->modify($mod)->format('Y-m-d');
        $floor = $base->modify($mod)->modify($k === 'd1' ? '-6 days' : '-12 days')->format('Y-m-d');
        foreach ($dates as $d) {
            if ($d > $target) continue;
            if ($d >= $floor) $p['compare'][$k] = ['date' => $d, 'curve' => $store[$d]];
            break;
        }
    }
    foreach (array_reverse($dates) as $d) {
        $c = $store[$d];
        $p['history'][] = [$d, $c['y2'] ?? null, $c['y5'] ?? null, $c['y10'] ?? null, $c['y20'] ?? null];
    }
    return $p;
}

/** Kết quả đấu thầu trái phiếu HNX. Đợt không trúng thầu có won = 0 và yield = null. */
function vneFbParseAuctions(?string $html): array {
    if ($html === null) return [];
    $out = [];
    foreach (vneFbTableRows(vneFbTableById($html, '_tableDatas')) as $c) {
        if (count($c) < 21 || !preg_match('/^\d+$/', $c[0])) continue;
        $date = vneFbDate($c[6]);
        $offered = vneFbVnNum($c[9]);
        if ($date === '' || !$offered) continue;
        $won = vneFbVnNum($c[11]) ?? 0.0;
        $yield = vneFbVnNum($c[18]);
        $out[] = [
            'round' => $c[1], 'code' => $c[2], 'issuer' => $c[3],
            'years' => preg_match('/(\d+)\s*Năm/iu', $c[5], $m) ? (int)$m[1] : null,
            'date' => $date,
            // tỷ đồng
            'offered' => round($offered / 1e9, 1),
            'bid' => round((vneFbVnNum($c[10]) ?? 0) / 1e9, 1),
            'won' => round($won / 1e9, 1),
            'coupon' => vneFbVnNum($c[17]),
            'yield' => $won > 0 && $yield ? $yield : null,
        ];
    }
    return $out;
}

/** Đợt chào bán trái phiếu doanh nghiệp mới công bố (bảng tbReleaseResult trên trang chủ CBIS). */
function vneFbParseReleases(?string $html): array {
    if ($html === null) return [];
    $out = [];
    foreach (vneFbTableRows(vneFbTableById($html, 'tbReleaseResult')) as $c) {
        if (count($c) < 18 || !preg_match('/^\d+$/', $c[0])) continue;
        $qty = vneFbEnNum($c[9]);
        $par = vneFbEnNum($c[10]);
        $issued = vneFbDate($c[6]);
        if ($c[3] === '' || $issued === '') continue;
        $vnd = in_array(mb_strtoupper($c[4], 'UTF-8'), ['VNĐ', 'VND'], true);
        $out[] = [
            'code' => $c[3],
            'issuer' => trim((string)preg_replace('/^[A-Z0-9]+ - /u', '', $c[2])),
            'term' => $c[5], 'issued' => $issued, 'matures' => vneFbDate($c[7]),
            'valueBn' => $vnd && $qty && $par ? round($qty * $par / 1e9, 1) : null,
            'rateType' => $c[12], 'coupon' => vneFbEnNum($c[16]),
        ];
    }
    return $out;
}

/** Vùng lãi suất trái phiếu doanh nghiệp theo kỳ hạn (năm hiện tại), gộp "12 tháng" với "1 năm". */
function vneFbParseCorpRates(?string $html): array {
    if ($html === null) return [];
    $by = [];
    foreach (vneFbTableRows(vneFbTableById($html, 'tbReleaseResult')) as $c) {
        if (count($c) < 7 || !in_array($c[1], ['VNĐ', 'VND'], true)) continue;
        if (!preg_match('/^(\d+)\s*(tháng|năm)$/iu', $c[0], $m)) continue;
        $months = (int)$m[1] * (mb_strtolower($m[2], 'UTF-8') === 'năm' ? 12 : 1);
        $value = vneFbEnNum($c[2]) ?? 0.0;
        $row = $by[$months] ?? ['months' => $months, 'valueBn' => 0.0, 'lo' => null, 'hi' => null];
        $row['valueBn'] = round($row['valueBn'] + $value / 1e9, 1);
        if (preg_match('/([\d.]+)\s*-\s*([\d.]+)/', $c[6], $r)) {
            $row['lo'] = $row['lo'] === null ? (float)$r[1] : min($row['lo'], (float)$r[1]);
            $row['hi'] = $row['hi'] === null ? (float)$r[2] : max($row['hi'], (float)$r[2]);
        }
        $by[$months] = $row;
    }
    ksort($by);
    return array_values($by);
}

/** Gộp dòng mới vào kho đã lưu theo khóa, mới nhất trước. */
function vneFbMergeStore(array $old, array $new, string $idKey, string $dateKey, int $max): array {
    $by = [];
    foreach (array_merge($old, $new) as $r) $by[$r[$idKey]] = $r;
    $rows = array_values($by);
    usort($rows, static fn($a, $b) => [$b[$dateKey], $b[$idKey]] <=> [$a[$dateKey], $a[$idKey]]);
    return array_slice($rows, 0, $max);
}

/** Đấu thầu TPCP + trái phiếu doanh nghiệp. Hai bảng "mới nhất" được tích lũy qua từng lần đọc. */
function vneGetBondMarket(bool $allowNetwork = true): array {
    $empty = ['auctions' => [], 'releases' => [], 'corpRates' => [], 'corpYear' => 0, 'updatedAt' => '', 'source' => 'HNX', 'stale' => true];
    $last = vneCacheGet('fb_bond_market_store_v1', VNE_FB_STORE_TTL, 'market');
    if (!$allowNetwork) return is_array($last) ? $last : $empty;
    $built = vneCacheGetOrBuild('fb_bond_market_v1', 3600, static function () use ($last, $empty) {
        $r = vneFbFetchHnx([
            'auction' => vneFbAuctionReq(),
            'home' => ['url' => VNE_FB_CBONDS],
            'rates' => ['url' => VNE_FB_CBONDS . 'thong-ke/bien-dong-lai-suat'],
        ], 15);
        $a = vneFbParseAuctions($r['auction']['body']);
        $h = vneFbParseReleases($r['home']['body']);
        $c = vneFbParseCorpRates($r['rates']['body']);
        $old = is_array($last) ? $last : $empty;
        if (!$a && !$h && !$c) return ['stale' => true] + $old;
        $p = [
            'auctions' => vneFbMergeStore($old['auctions'], $a, 'round', 'date', 60),
            'releases' => vneFbMergeStore($old['releases'], $h, 'code', 'issued', 40),
            'corpRates' => $c ?: $old['corpRates'],
            'corpYear' => $c ? (int)vneStockNow()->format('Y') : $old['corpYear'],
            'updatedAt' => gmdate('c'),
            'source' => 'HNX',
        ];
        vneCacheSet('fb_bond_market_store_v1', $p, 'market', VNE_FB_STORE_TTL);
        return $p;
    }, 'market');
    return is_array($built) ? $built : $empty;
}

/** Pure: tiêu đề, mô tả và bảng số liệu của trang /quy-mo-etf-trai-phieu/ cho bot tìm kiếm. */
function vneFundsSsr(string $lang, string $today, array $open, array $etf, array $curve, array $bonds): array {
    $L = static fn(string $vi, string $en, string $zh): string => ['vi' => $vi, 'en' => $en, 'zh' => $zh][$lang] ?? $vi;
    [$sepT, $sepD] = $lang === 'vi' ? ['.', ','] : [',', '.'];
    $esc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
    $num = static fn($v, int $d = 2): string => is_numeric($v) ? number_format((float)$v, $d, $sepD, $sepT) : '—';
    $pct = static fn($v): string => is_numeric($v) ? ((float)$v > 0 ? '+' : ((float)$v < 0 ? '−' : '')) . number_format(abs((float)$v), 1, $sepD, $sepT) . '%' : '—';
    $table = static function (string $cap, array $head, array $rows) use ($esc): string {
        if (!$rows) return '';
        $tr = static fn(array $r, string $tag): string => '<tr>' . implode('', array_map(static fn($c) => "<{$tag}>" . $esc($c) . "</{$tag}>", $r)) . '</tr>';
        return '<table><caption>' . $esc($cap) . '</caption><thead>' . $tr($head, 'th') . '</thead><tbody>' . implode('', array_map(static fn($r) => $tr($r, 'td'), $rows)) . '</tbody></table>';
    };
    $median = static function (string $type) use ($open): ?float {
        $v = [];
        foreach ($open['funds'] ?? [] as $f) if ($f['type'] === $type && $f['y1'] !== null) $v[] = (float)$f['y1'];
        sort($v);
        $n = count($v);
        return $n ? ($n % 2 ? $v[intdiv($n, 2)] : ($v[$n / 2 - 1] + $v[$n / 2]) / 2) : null;
    };
    $funds = $open['funds'] ?? [];
    usort($funds, static fn($a, $b) => ($b['y1'] ?? -999) <=> ($a['y1'] ?? -999));
    $etfs = $etf['etfs'] ?? [];
    usort($etfs, static fn($a, $b) => ($b['avgValMn'] ?? 0) <=> ($a['avgValMn'] ?? 0));
    $types = ['STOCK' => $L('Cổ phiếu', 'Equity', '股票型'), 'BALANCED' => $L('Cân bằng', 'Balanced', '平衡型'), 'BOND' => $L('Trái phiếu', 'Bond', '债券型')];
    $y = (array)($curve['curve'] ?? []);
    $eq = $median('STOCK');
    $bd = $median('BOND');
    $h1 = $L('Quỹ mở, ETF và trái phiếu hôm nay ', 'Vietnam Funds, ETFs and Bonds Today ', '今日越南基金、ETF 与债券 ') . $today;
    $gov = isset($y['y10']) ? $L(', trái phiếu Chính phủ 10 năm ', ', 10-year government bond ', '，10 年期政府债 ') . $num($y['y10']) . '%' : '';
    $lead = $eq !== null && $bd !== null
        ? $L('Quỹ trái phiếu 1 năm ' . $pct($bd) . ', quỹ cổ phiếu ' . $pct($eq) . ' (trung vị)', 'Median bond fund ' . $pct($bd) . ' and equity fund ' . $pct($eq) . ' over 1 year', '债券型基金 1 年中位数 ' . $pct($bd) . '，股票型 ' . $pct($eq)) . $gov . $L('. ', '. ', '。')
        : '';
    $desc = $lead . $L(
        'So sánh quỹ mở và ETF Việt Nam theo lãi lỗ, phí, thanh khoản, lợi suất trái phiếu và tiền nhận về sau thuế.',
        'Compare Vietnamese open-end funds and ETFs by return, fees and liquidity, with bond yields and an after-tax calculator.',
        '比较越南开放式基金与 ETF 的收益、费用、流动性，查看债券收益率并计算税后收益。'
    );
    $m1 = $L('1 tháng', '1M', '1个月'); $y1 = $L('1 năm', '1Y', '1年'); $y3 = $L('3 năm', '3Y', '3年');
    $yRows = [];
    foreach (['y1' => 1, 'y2' => 2, 'y3' => 3, 'y5' => 5, 'y7' => 7, 'y10' => 10, 'y15' => 15, 'y20' => 20] as $k => $n) {
        if (isset($y[$k])) $yRows[] = [$L("{$n} năm", "{$n}Y", "{$n}年"), $num($y[$k]) . '%'];
    }
    $cRows = [];
    foreach ($bonds['corpRates'] ?? [] as $r) {
        if ($r['lo'] !== null && $r['valueBn'] >= 1000) $cRows[] = [$L("{$r['months']} tháng", "{$r['months']}M", "{$r['months']}个月"), $num($r['lo'], 1) . '–' . $num($r['hi'], 1) . '%'];
    }
    return [
        'h1' => $h1,
        'title' => $h1 . $L(': so sánh lãi lỗ, phí, lợi suất', ': returns, fees and yields compared', '：收益、费用与收益率对比') . ' | VNEconomics',
        'desc' => $desc,
        'back' => $L('← Quay về Tổng quan Thị trường VNEconomics', '← Back to Market Hub', '← 返回市场全景'),
        'tables' => $table($L('Quỹ mở', 'Open-end funds', '开放式基金'), [$L('Quỹ', 'Fund', '基金'), $L('Loại', 'Type', '类型'), 'NAV', $m1, $y1, $y3, $L('Phí/năm', 'Fee/yr', '年费')],
                array_map(static fn($f) => [$f['code'], $types[$f['type']] ?? '', $num($f['nav'], 0), $pct($f['m1']), $pct($f['y1']), $pct($f['y3']), $f['fee'] === null ? '—' : $num($f['fee']) . '%'], $funds))
            . $table('ETF', ['ETF', $L('Chỉ số', 'Index', '指数'), $L('Giá (đồng)', 'Price (VND)', '价格（越南盾）'), $m1, $y1, $y3],
                array_map(static fn($e) => [$e['s'], $e['index'], $num($e['price'] * 1000, 0), $pct($e['m1']), $pct($e['y1']), $pct($e['y3'])], $etfs))
            . $table($L('Lợi suất trái phiếu Chính phủ', 'Government bond yields', '政府债券收益率') . (!empty($curve['date']) ? ' · ' . $curve['date'] : ''), [$L('Kỳ hạn', 'Maturity', '期限'), '%'], $yRows)
            . $table($L('Lãi suất trái phiếu doanh nghiệp', 'Corporate bond coupons', '企业债票面利率') . (!empty($bonds['corpYear']) ? ' · ' . $bonds['corpYear'] : ''), [$L('Kỳ hạn', 'Maturity', '期限'), '%'], $cRows),
    ];
}

/** Máy chủ gọi được từng nguồn không (cho ?feed=funds_source_check), cache 10 phút. */
function vneFbSourceCheck(): array {
    $cached = vneCacheGet('fb_source_check_v3', 600, 'market');
    if (is_array($cached)) return $cached;
    $out = ['checkedAt' => gmdate('c'), 'sources' => []];
    $parsers = [
        'fmarket' => static fn($b) => count(vneFbParseFunds($b)),
        'hnx_curve' => static fn($b) => count(vneFbParseCurve($b)),
        'hnx_auction' => static fn($b) => count(vneFbParseAuctions($b)),
        'cbonds_home' => static fn($b) => count(vneFbParseReleases($b)),
        'cbonds_rates' => static fn($b) => count(vneFbParseCorpRates($b)),
        'adb_yields' => static fn($b) => count(vneFbParseAdb($b)['curve'] ?? []),
    ];
    $res = vneFbFetchHnx([
        'fmarket' => vneFbFundListReq(),
        'hnx_curve' => vneFbCurveReq('2026-12-21'),
        'hnx_auction' => vneFbAuctionReq(),
        'cbonds_home' => ['url' => VNE_FB_CBONDS],
        'cbonds_rates' => ['url' => VNE_FB_CBONDS . 'thong-ke/bien-dong-lai-suat'],
        'adb_yields' => ['url' => VNE_FB_ADB],
    ], 15);
    foreach ($res as $k => $r) {
        $out['sources'][$k] = ['ok' => $r['body'] !== null, 'code' => $r['code'], 'ms' => $r['ms'], 'bytes' => strlen((string)$r['body']), 'rows' => $parsers[$k]($r['body']), 'err' => substr($r['err'], 0, 120)];
    }
    vneCacheSet('fb_source_check_v3', $out, 'market', 600);
    return $out;
}
