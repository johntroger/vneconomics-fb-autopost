<?php
/**
 * GIÁ VÀNG TRONG NƯỚC & LỊCH SỬ (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn chính thức, miễn phí, không cần khóa:
 *   - SJC:  POST https://sjc.com.vn/GoldPrice/Services/PriceService.ashx
 *           method=GetCurrentGoldPrices            → bảng giá hiện tại (đồng/lượng)
 *           method=GetGoldPriceHistory&goldPriceId=1&fromDate=dd/mm/yyyy&toDate=dd/mm/yyyy
 *           (mỗi lần gọi tối đa < 90 ngày, nên 1 năm phải chia thành nhiều đoạn)
 *   - PNJ:  GET https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00
 *           (đơn vị: 10.000 đồng/chỉ → nhân 10.000 ra đồng/lượng)
 *   - Thế giới: Binance PAXGUSDT (1 PAXG = 1 troy oz vàng), nến ngày/4 giờ.
 *
 * Mọi hàm đều trả dữ liệu đã chuẩn hóa về đồng/lượng (1 lượng = 37,5 g = 1,20565303 oz).
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_TAEL_TO_OZ = 1.20565303;
const VNE_SJC_PRICE_URL = 'https://sjc.com.vn/GoldPrice/Services/PriceService.ashx';
const VNE_PNJ_PRICE_URL = 'https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00';

function vneGoldHttp(string $url, ?array $postFields = null, int $timeout = 8): ?string {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.1; +https://vneconomics.com)',
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => ['Accept: application/json, text/plain, */*'],
        ];
        if ($postFields !== null) {
            $opts[CURLOPT_POST] = true;
            $opts[CURLOPT_POSTFIELDS] = http_build_query($postFields);
            $opts[CURLOPT_HTTPHEADER][] = 'Content-Type: application/x-www-form-urlencoded; charset=UTF-8';
            $opts[CURLOPT_HTTPHEADER][] = 'X-Requested-With: XMLHttpRequest';
        }
        curl_setopt_array($ch, $opts);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ($body !== false && $code >= 200 && $code < 400) ? (string)$body : null;
    }

    $http = [
        'timeout' => $timeout,
        'header' => "User-Agent: VNEconomics-MarketBot/1.1\r\nAccept: application/json\r\n",
    ];
    if ($postFields !== null) {
        $http['method'] = 'POST';
        $http['header'] .= "Content-Type: application/x-www-form-urlencoded; charset=UTF-8\r\n";
        $http['content'] = http_build_query($postFields);
    }
    $body = @file_get_contents($url, false, stream_context_create(['http' => $http]));
    return $body !== false ? $body : null;
}

function vneGoldJson(string $url, ?array $postFields = null, int $timeout = 8): ?array {
    $raw = vneGoldHttp($url, $postFields, $timeout);
    if ($raw === null) return null;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

/** Phân loại dòng giá: miếng (bar), nhẫn (ring), nữ trang (jewelry). */
function vneGoldClassify(string $name): string {
    $lower = mb_strtolower($name, 'UTF-8');
    if (str_contains($lower, 'nhẫn') || str_contains($lower, 'nhan ')) return 'ring';
    if (str_contains($lower, 'nữ trang') || str_contains($lower, 'trang sức') || preg_match('/\b(18k|14k|10k|22k|9k|8k|16\.3k|15\.6k|14\.6k)\b/i', $lower)) return 'jewelry';
    if (str_contains($lower, 'miếng') || str_contains($lower, 'sjc') || str_contains($lower, 'kim bảo') || str_contains($lower, 'phúc lộc') || str_contains($lower, 'phượng hoàng')) return 'bar';
    return 'jewelry';
}

/** Rút tuổi vàng (999.9, 750...) từ tên sản phẩm để hiển thị cột "Hàm lượng". */
function vneGoldKarat(string $name): string {
    if (preg_match('/(99[,.]99|999[,.]9)\s*%?/u', $name)) return '999.9';
    if (preg_match('/\b999\b/', $name)) return '999';
    if (preg_match('/\b(916|750|680|650|610|585|416|375|333)\b/', $name, $m)) return $m[1];
    if (preg_match('/(\d{2})[,.]?\d*\s*%/u', $name, $m)) return $m[1] . '%';
    if (preg_match('/\b(9920|99)\b/', $name, $m)) return $m[1];
    return '999.9';
}

/** Bảng giá SJC hiện tại (chỉ chi nhánh Hồ Chí Minh để tránh lặp dòng). */
function vneFetchSjcCurrent(): ?array {
    $raw = vneGoldJson(VNE_SJC_PRICE_URL, ['method' => 'GetCurrentGoldPrices'], 8);
    if (!is_array($raw) || empty($raw['success']) || !is_array($raw['data'] ?? null)) {
        return null;
    }
    $items = [];
    $seen = [];
    foreach ($raw['data'] as $row) {
        if (!is_array($row)) continue;
        $branch = (string)($row['BranchName'] ?? '');
        if ($branch !== '' && $branch !== 'Hồ Chí Minh') continue;
        $name = trim((string)($row['TypeName'] ?? ''));
        $buy = (float)($row['BuyValue'] ?? 0);
        $sell = (float)($row['SellValue'] ?? 0);
        if ($name === '' || isset($seen[$name]) || ($buy <= 0 && $sell <= 0)) continue;
        $seen[$name] = true;
        $items[] = [
            'id' => 'sjc-' . (int)($row['Id'] ?? count($items)),
            'name' => $name,
            'karat' => vneGoldKarat($name),
            'group' => vneGoldClassify($name),
            'buyVnd' => (int)round($buy),
            'sellVnd' => (int)round($sell),
            'buyChangeVnd' => (int)round((float)($row['BuyDifferValue'] ?? 0)),
            'sellChangeVnd' => (int)round((float)($row['SellDifferValue'] ?? 0)),
        ];
    }
    if (empty($items)) return null;
    return [
        'id' => 'sjc',
        'name' => 'SJC',
        'region' => 'Hồ Chí Minh',
        'updatedAt' => (string)($raw['latestDate'] ?? ''),
        'sourceUrl' => 'https://sjc.com.vn/',
        'items' => $items,
    ];
}

/** Bảng giá PNJ hiện tại (khu vực TP.HCM). */
function vneFetchPnjCurrent(): ?array {
    $raw = vneGoldJson(VNE_PNJ_PRICE_URL, null, 8);
    if (!is_array($raw) || !is_array($raw['data'] ?? null)) {
        return null;
    }
    $items = [];
    foreach ($raw['data'] as $row) {
        if (!is_array($row)) continue;
        $name = trim((string)($row['tensp'] ?? ''));
        $buy = is_numeric($row['giamua'] ?? null) ? (float)$row['giamua'] : 0.0;
        $sell = is_numeric($row['giaban'] ?? null) ? (float)$row['giaban'] : 0.0;
        // Bỏ dòng "nguyên liệu mua ngoài" (chỉ có giá mua, không bán lẻ)
        if ($name === '' || $sell <= 0 || $buy <= 0) continue;
        $items[] = [
            'id' => 'pnj-' . preg_replace('/[^a-z0-9]+/i', '', (string)($row['masp'] ?? count($items))),
            'name' => $name,
            'karat' => vneGoldKarat($name),
            'group' => vneGoldClassify($name),
            'buyVnd' => (int)round($buy * 10000),
            'sellVnd' => (int)round($sell * 10000),
            'buyChangeVnd' => 0,
            'sellChangeVnd' => 0,
        ];
    }
    if (empty($items)) return null;
    return [
        'id' => 'pnj',
        'name' => 'PNJ',
        'region' => 'Hồ Chí Minh',
        'updatedAt' => (string)($raw['updateDate'] ?? ''),
        'sourceUrl' => 'https://www.pnj.com.vn/site/gia-vang',
        'items' => $items,
    ];
}

/**
 * Bảng giá trong nước theo thương hiệu, cache 5 phút; nếu nguồn lỗi thì dùng bản
 * thành công gần nhất (tối đa 3 ngày) và gắn cờ stale.
 */
function vneGetDomesticGoldBrands(bool $allowNetwork = true): array {
    $fresh = vneCacheGet('gold_domestic_v2', 300, 'market');
    if (is_array($fresh)) return $fresh;

    $lastGood = vneCacheGet('gold_domestic_last_v2', 259200, 'market');
    if (!$allowNetwork) {
        return is_array($lastGood) ? array_merge($lastGood, ['stale' => true]) : ['brands' => [], 'stale' => true];
    }

    $brands = [];
    $sjc = vneFetchSjcCurrent();
    if ($sjc) $brands[] = $sjc;
    $pnj = vneFetchPnjCurrent();
    if ($pnj) $brands[] = $pnj;

    // Giữ thương hiệu đã lấy được trước đó nếu lần này một nguồn bị lỗi
    if (is_array($lastGood) && !empty($lastGood['brands'])) {
        $have = array_column($brands, 'id');
        foreach ($lastGood['brands'] as $old) {
            if (is_array($old) && !in_array($old['id'] ?? '', $have, true)) {
                $old['stale'] = true;
                $brands[] = $old;
            }
        }
    }

    $payload = ['brands' => $brands, 'fetchedAt' => gmdate('c'), 'stale' => false];
    if ($sjc || $pnj) {
        vneCacheSet('gold_domestic_last_v2', $payload, 'market', 259200);
    }
    vneCacheSet('gold_domestic_v2', $payload, 'market', 300);
    return $payload;
}

/** Tìm dòng giá theo thương hiệu + nhóm (dòng đầu tiên khớp). */
function vneFindGoldItem(array $brands, string $brandId, string $group): ?array {
    foreach ($brands as $b) {
        if (($b['id'] ?? '') !== $brandId) continue;
        foreach (($b['items'] ?? []) as $it) {
            if (($it['group'] ?? '') === $group) return $it;
        }
    }
    return null;
}

/** Lịch sử SJC (goldPriceId=1: miếng 1L; 49: nhẫn 1-5 chỉ), chia đoạn < 90 ngày.
 * SJC cắt bớt phần cuối khi đoạn có quá nhiều dòng (thường chỉ trả khoảng 45 ngày đầu), nên phải hỏi tiếp từ ngày cuối nhận được.
 * $fetch chỉ dùng để kiểm thử.
 */
function vneFetchSjcHistory(int $goldPriceId, int $days, ?callable $fetch = null): array {
    $fetch ??= static fn(array $post) => vneGoldJson(VNE_SJC_PRICE_URL, $post, 10);
    $deadline = microtime(true) + 25;
    $points = [];
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $end = new DateTimeImmutable('now', $tz);
    $start = $end->modify('-' . $days . ' days');
    $cursor = $start;
    $guard = 0;
    while ($cursor < $end && $guard++ < 24 && microtime(true) < $deadline) {
        $chunkEnd = $cursor->modify('+85 days');
        if ($chunkEnd > $end) $chunkEnd = $end;
        $raw = $fetch([
            'method' => 'GetGoldPriceHistory',
            'goldPriceId' => (string)$goldPriceId,
            'fromDate' => $cursor->format('d/m/Y'),
            'toDate' => $chunkEnd->format('d/m/Y'),
        ]);
        $lastTs = 0;
        if (is_array($raw) && !empty($raw['success']) && is_array($raw['data'] ?? null)) {
            foreach ($raw['data'] as $row) {
                if (!is_array($row)) continue;
                if (!preg_match('/Date\((\d+)\)/', (string)($row['GroupDate'] ?? ''), $m)) continue;
                $ts = (int)floor(((int)$m[1]) / 1000);
                $buy = (int)round((float)($row['BuyValue'] ?? 0));
                $sell = (int)round((float)($row['SellValue'] ?? 0));
                if ($ts <= 0 || $sell <= 0) continue;
                $points[$ts] = ['t' => $ts, 'buy' => $buy, 'sell' => $sell];
                $lastTs = max($lastTs, $ts);
            }
        }
        // Bị cắt: hỏi lại từ ngày của dòng cuối, vì ngày đó có thể mới nhận một phần. Đoạn trống (nghỉ lễ, lỗi): sang đoạn kế.
        $cut = $lastTs > $cursor->getTimestamp() - 86400 && $lastTs < $chunkEnd->getTimestamp() - 3 * 86400;
        $cursor = $cut ? max($cursor->modify('+1 day'), $cursor->setTimestamp($lastTs)) : $chunkEnd->modify('+1 day');
    }
    ksort($points);
    return array_values($points);
}

/** Gộp nhiều điểm trong ngày thành điểm cuối ngày (giờ Việt Nam). */
function vneGoldDailyClose(array $points): array {
    $byDay = [];
    foreach ($points as $p) {
        $day = gmdate('Y-m-d', $p['t'] + 7 * 3600);
        $byDay[$day] = $p;
    }
    ksort($byDay);
    return array_values($byDay);
}

/** Giá vàng thế giới quy đổi đồng/lượng từ nến Binance PAXGUSDT. */
function vneFetchWorldGoldHistory(int $days, float $usdVnd): array {
    $interval = $days <= 7 ? '4h' : '1d';
    $limit = $days <= 7 ? 42 + 6 : min(1000, $days + 2);
    $raw = vneGoldJson('https://api.binance.com/api/v3/klines?symbol=PAXGUSDT&interval=' . $interval . '&limit=' . $limit, null, 8);
    $out = [];
    if (!is_array($raw)) return $out;
    $cutoff = time() - $days * 86400;
    foreach ($raw as $k) {
        if (!is_array($k) || count($k) < 5) continue;
        $ts = (int)floor(((int)$k[0]) / 1000) + ($interval === '1d' ? 86399 : 14399);
        if ($ts < $cutoff) continue;
        $usd = (float)$k[4];
        if ($usd <= 0) continue;
        $out[] = [
            't' => min($ts, time()),
            'usd' => round($usd, 2),
            'vnd' => (int)round($usd * VNE_TAEL_TO_OZ * $usdVnd),
        ];
    }
    return $out;
}

/** Bộ dữ liệu biểu đồ: SJC miếng + nhẫn + thế giới quy đổi, cache theo khoảng. */
function vneGetGoldHistory(int $days, float $usdVnd): array {
    $days = in_array($days, [7, 30, 90, 365], true) ? $days : 30;
    $ttl = $days <= 7 ? 900 : ($days <= 90 ? 3600 : 21600);
    $key = 'gold_history_v3_' . $days;
    return vneCacheGetOrBuild($key, $ttl, static function () use ($days, $usdVnd) {
        $bar = vneFetchSjcHistory(1, $days);
        $ring = vneFetchSjcHistory(49, $days);
        if ($days > 7) {
            $bar = vneGoldDailyClose($bar);
            $ring = vneGoldDailyClose($ring);
        }
        $world = vneFetchWorldGoldHistory($days, $usdVnd);
        if (empty($bar) && empty($world)) {
            return null;
        }
        return [
            'days' => $days,
            'sjcBar' => $bar,
            'sjcRing' => $ring,
            'world' => $world,
            'usdVnd' => $usdVnd,
            'updatedAt' => gmdate('c'),
            'source' => 'SJC (sjc.com.vn) • Binance PAXG/USDT',
        ];
    }, 'market') ?? [
        'days' => $days,
        'sjcBar' => [],
        'sjcRing' => [],
        'world' => [],
        'usdVnd' => $usdVnd,
        'updatedAt' => gmdate('c'),
        'source' => 'unavailable',
    ];
}
