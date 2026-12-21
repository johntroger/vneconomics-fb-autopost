<?php
/**
 * DỮ LIỆU THẬT CHO PHÒNG THÍ NGHIỆM MARKETING (/mo-phong/marketing-sim/)
 * feed=marketing_lab trả thí nghiệm email Hillstrom (Kevin Hillstrom, MineThatData E-Mail Analytics and Data Mining
 * Challenge, 2008): 64.000 khách mua trong 12 tháng, chia ngẫu nhiên 1/3 nhận email đồ nam, 1/3 email đồ nữ, 1/3 không
 * nhận; đo ghé web, mua hàng và doanh thu trong 2 tuần sau đó.
 * Máy chủ gộp 64.000 dòng thành các ô (nhóm thí nghiệm × nửa dữ liệu × độ mới × giá trị mua × kênh × vùng × khách mới ×
 * loại hàng đã mua) để trình duyệt tự tính kiểm định A/B và uplift. Thứ tự trường khớp src/features/sim/marketing/mkData.ts.
 * Dữ liệu tĩnh: đệm 90 ngày, bản tốt gần nhất 1 năm.
 */

const VNE_MK_LAB_HILLSTROM_URLS = [
    'http://www.minethatdata.com/Kevin_Hillstrom_MineThatData_E-MailAnalytics_DataMiningChallenge_2008.03.20.csv',
    'https://hillstorm1.s3.us-east-2.amazonaws.com/hillstorm_no_indices.csv.gz',
];

/** Nhóm độ mới (số tháng từ lần mua cuối, 1–12) thành 4 bậc. */
function vneMkRecencyBucket(int $m): int {
    if ($m <= 2) return 0;
    if ($m <= 5) return 1;
    if ($m <= 9) return 2;
    return 3;
}

/**
 * CSV Hillstrom → các ô gộp. Mỗi ô: [arm, fold, recency, history, channel, zip, newbie, buyer, n, visit, conv, spend, spend2].
 * arm 0 = No E-Mail, 1 = Mens E-Mail, 2 = Womens E-Mail. fold = số thứ tự dòng chẵn/lẻ (chia nửa để kiểm định trung thực).
 * buyer 0 = chỉ từng mua đồ nam, 1 = chỉ đồ nữ, 2 = cả hai.
 */
function vneMkParseHillstrom(?string $raw): ?array {
    if ($raw === null || $raw === '') return null;
    if (strncmp($raw, "\x1f\x8b", 2) === 0) {
        $raw = @gzdecode($raw);
        if (!is_string($raw)) return null;
    }
    $lines = preg_split('/\r?\n/', $raw);
    $head = array_map(static fn($h) => strtolower(trim($h, " \t\"")), str_getcsv((string)array_shift($lines)));
    $col = array_flip($head);
    foreach (['recency', 'history_segment', 'mens', 'womens', 'zip_code', 'newbie', 'channel', 'segment', 'visit', 'conversion', 'spend'] as $need) {
        if (!isset($col[$need])) return null;
    }
    $arms = ['no e-mail' => 0, 'mens e-mail' => 1, 'womens e-mail' => 2];
    $zips = ['urban' => 0, 'surburban' => 1, 'suburban' => 1, 'rural' => 2];
    $channels = ['phone' => 0, 'web' => 1, 'multichannel' => 2];
    $cells = [];
    $rows = 0;
    foreach ($lines as $line) {
        if (trim($line) === '') continue;
        $f = str_getcsv($line);
        if (count($f) < count($head)) continue;
        $arm = $arms[strtolower(trim($f[$col['segment']]))] ?? null;
        $zip = $zips[strtolower(trim($f[$col['zip_code']]))] ?? null;
        $chan = $channels[strtolower(trim($f[$col['channel']]))] ?? null;
        $rec = (int)$f[$col['recency']];
        $hist = (int)substr(trim($f[$col['history_segment']]), 0, 1) - 1;
        if ($arm === null || $zip === null || $chan === null || $rec < 1 || $rec > 12 || $hist < 0 || $hist > 6) continue;
        $mens = (int)$f[$col['mens']] === 1;
        $womens = (int)$f[$col['womens']] === 1;
        $buyer = $mens && $womens ? 2 : ($womens ? 1 : 0);
        $newbie = (int)$f[$col['newbie']] === 1 ? 1 : 0;
        $spend = max(0.0, (float)$f[$col['spend']]);
        $fold = $rows % 2;
        $key = "$arm|$fold|" . vneMkRecencyBucket($rec) . "|$hist|$chan|$zip|$newbie|$buyer";
        if (!isset($cells[$key])) {
            $cells[$key] = [$arm, $fold, vneMkRecencyBucket($rec), $hist, $chan, $zip, $newbie, $buyer, 0, 0, 0, 0.0, 0.0];
        }
        $cells[$key][8]++;
        $cells[$key][9] += (int)$f[$col['visit']] === 1 ? 1 : 0;
        $cells[$key][10] += (int)$f[$col['conversion']] === 1 ? 1 : 0;
        $cells[$key][11] += $spend;
        $cells[$key][12] += $spend * $spend;
        $rows++;
    }
    if ($rows < 60000) return null;
    $out = [];
    foreach ($cells as $c) {
        $c[11] = round($c[11], 2);
        $c[12] = round($c[12], 2);
        $out[] = $c;
    }
    return ['cells' => $out, 'rows' => $rows];
}

/** Đệm một phần: thử mạng khi hết hạn (không quá 1 lần/30 phút nếu lỗi), lỗi thì trả bản tốt gần nhất. */
function vneMkLabPart(string $key, int $ttl, int $lastGoodTtl, bool $allowNetwork, callable $build): ?array {
    $cached = vneCacheGet($key, $ttl, 'market');
    if (is_array($cached)) return $cached + ['live' => true];
    if ($allowNetwork && !is_array(vneCacheGet($key . '_fail', 1800, 'market'))) {
        $fresh = $build();
        if (is_array($fresh)) {
            $fresh['updatedAt'] = gmdate('c');
            vneCacheSet($key, $fresh, 'market', $ttl);
            vneCacheSet($key . '_last_good', $fresh, 'market', $lastGoodTtl);
            return $fresh + ['live' => true];
        }
        vneCacheSet($key . '_fail', ['at' => gmdate('c')], 'market', 1800);
    }
    $last = vneCacheGet($key . '_last_good', $lastGoodTtl, 'market');
    return is_array($last) ? $last + ['live' => false, 'stale' => true] : null;
}

function vneGetMarketingLab(bool $allowNetwork = true): array {
    $hill = vneMkLabPart('market_mk_lab_hillstrom_v1', 90 * 86400, 365 * 86400, $allowNetwork, static function () {
        foreach (VNE_MK_LAB_HILLSTROM_URLS as $url) {
            $raw = vneStockFetchMany(['h' => $url], 25)['h'] ?? null;
            $parsed = vneMkParseHillstrom($raw);
            if ($parsed) return $parsed + ['source' => 'Kevin Hillstrom, MineThatData E-Mail Analytics and Data Mining Challenge (2008)'];
        }
        return null;
    });
    return [
        'hillstrom' => $hill ? ['cells' => $hill['cells'] ?? [], 'rows' => $hill['rows'] ?? 0, 'source' => $hill['source'] ?? '', 'live' => $hill['live'] ?? false] : null,
        'updatedAt' => gmdate('c'),
    ];
}
