<?php
/**
 * Chứng khoán thế giới cho trang /chung-khoan-the-gioi/: danh sách ở world_indices.json.
 * Giá từ Yahoo Finance (một năm giá đóng cửa mỗi mã), riêng VN-Index từ VPS.
 *
 * Feeds: ?feed=world_indices, ?feed=world_history&symbol=^GSPC&range=1mo|3mo|6mo|1y|5y
 * Cần stock_prices.php, macro_commodities.php và market_pages.php nạp trước.
 */

function vneWorldIndexSpecs(): array {
    static $specs = null;
    return $specs ??= array_column(json_decode((string)file_get_contents(__DIR__ . '/world_indices.json'), true)['indices'] ?? [], null, 'symbol');
}

/** Thuần: mức thay đổi từng tuần trong $weeks tuần gần nhất, null khi thiếu dữ liệu tuần đó. */
function vneWeeklyReturns(array $pts, int $now, int $weeks = 52): array {
    $closes = [];
    $i = count($pts) - 1;
    for ($w = 0; $w <= $weeks; $w++) {
        $t = $now - $w * 7 * 86400;
        while ($i >= 0 && $pts[$i][0] > $t) $i--;
        $closes[$w] = $i >= 0 && $pts[$i][0] > $t - 14 * 86400 ? $pts[$i][1] : null;
    }
    $out = [];
    for ($w = 0; $w < $weeks; $w++) $out[$w] = $closes[$w] && $closes[$w + 1] ? $closes[$w] / $closes[$w + 1] - 1 : null;
    return $out;
}

/** Thuần: hệ số tương quan Pearson trên các tuần cả hai cùng có số; null khi dưới 30 tuần. */
function vneCorrelation(array $a, array $b): ?float {
    $x = $y = [];
    foreach ($a as $i => $v) {
        if ($v === null || ($b[$i] ?? null) === null) continue;
        $x[] = $v;
        $y[] = $b[$i];
    }
    $n = count($x);
    if ($n < 30) return null;
    $mx = array_sum($x) / $n;
    $my = array_sum($y) / $n;
    $sxy = $sxx = $syy = 0.0;
    for ($i = 0; $i < $n; $i++) {
        $sxy += ($x[$i] - $mx) * ($y[$i] - $my);
        $sxx += ($x[$i] - $mx) ** 2;
        $syy += ($y[$i] - $my) ** 2;
    }
    return $sxx > 0 && $syy > 0 ? round($sxy / sqrt($sxx * $syy), 2) : null;
}

/** Giá đóng cửa VN-Index từ VPS theo cùng dạng điểm của Yahoo. */
function vneVnIndexCloses(string $range): array {
    return array_map(static fn($b) => [(int)$b['t'], (float)$b['c']], vneGetStockHistory('VNINDEX', $range)['bars']);
}

function vneGetWorldIndices(bool $allowNetwork = true): array {
    $out = vneMarketCached('world_indices_v1', 300, 7 * 86400, 300, $allowNetwork, static function () {
        $now = time();
        $weekly = [];
        $keep = static function (string $s, array $pts) use (&$weekly, $now): void { $weekly[$s] = vneWeeklyReturns($pts, $now); };
        $symbols = array_values(array_diff(array_keys(vneWorldIndexSpecs()), ['VNINDEX']));
        $board = vneYahooBoard($symbols, $keep);
        if (count($board) < 10) return null;
        $vnPts = vneVnIndexCloses('1y');
        // Nến ngày của VPS ghi mốc đầu ngày: nếu là nến hôm nay thì giá vừa cập nhật lúc này
        $vnDay = static fn(int $t) => gmdate('Y-m-d', $t + 7 * 3600);
        $lastT = $vnPts ? $vnPts[count($vnPts) - 1][0] : 0;
        $vn = vneSummariseCommodity('VNINDEX', $vnPts, ['currency' => 'VND', 'regularMarketTime' => $vnDay($lastT) === $vnDay($now) ? $now : $lastT], $now);
        if ($vn) $keep('VNINDEX', $vnPts);
        $items = [];
        foreach (array_keys(vneWorldIndexSpecs()) as $s) {
            $it = $s === 'VNINDEX' ? $vn : ($board[$s] ?? null);
            if (!$it) continue;
            $it['corrVn'] = $s !== 'VNINDEX' && isset($weekly['VNINDEX'], $weekly[$s]) ? vneCorrelation($weekly[$s], $weekly['VNINDEX']) : null;
            $items[] = $it;
        }
        return ['items' => $items, 'source' => 'Yahoo Finance, VPS'];
    });
    return $out ?? ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Yahoo Finance, VPS'];
}

function vneGetWorldHistory(string $symbol, string $range): ?array {
    $symbol = strtoupper(trim($symbol));
    $vnRanges = ['1mo' => '1m', '3mo' => '3m', '6mo' => '6m', '1y' => '1y', '5y' => '5y'];
    if (!isset(vneWorldIndexSpecs()[$symbol], $vnRanges[$range])) return null;
    if ($symbol !== 'VNINDEX') return vneYahooHistory($symbol, $range, 'world_hist_v1_');
    return ['symbol' => $symbol, 'range' => $range, 'currency' => 'VND', 'points' => array_map(static fn($p) => ['t' => $p[0], 'v' => $p[1]], vneVnIndexCloses($vnRanges[$range])), 'source' => 'VPS'];
}

function vneWorldIndicesSsr(int $li, string $today, string $marketUrl): array {
    $t = new VneSsrText($li);
    $specs = vneWorldIndexSpecs();
    $items = vneGetWorldIndices(false)['items'];
    $by = array_column($items, null, 'symbol');
    $bits = [];
    foreach (['^DJI', '^GSPC', '^N225', '^HSI', 'VNINDEX'] as $s) {
        if (isset($by[$s])) $bits[] = $specs[$s]['name'] . ' ' . $t->num($by[$s]['price'], 2) . ' (' . $t->pct($by[$s]['ch1d']) . ')';
    }
    $desc = ($bits ? $t->L("Chứng khoán thế giới $today: ", "World stocks $today: ", "$today 全球股市：") . implode($t->L(', ', ', ', '，'), $bits) . $t->L('. ', '. ', '。') : '')
        . $t->L('Bảng chỉ số Mỹ, châu Á, châu Âu, giờ giao dịch theo giờ Việt Nam và mức đi cùng nhịp với VN-Index.', 'US, Asian and European indices, trading hours in Vietnam time and how closely each moves with the VN-Index.', '美国、亚洲、欧洲指数，越南时间交易时段，以及与 VN-Index 的同步程度。');
    $rows = array_map(static fn($i) => [$specs[$i['symbol']]['name'], $t->tri($specs[$i['symbol']]['place']), $t->num($i['price'], 2), $t->pct($i['ch1d']), $t->pct($i['ch1m']), $t->pct($i['chYtd']), $t->pct($i['ch1y'])], $items);
    $body = $t->table($t->L('Các chỉ số chứng khoán chính', 'Major stock indices', '主要股指'), [$t->L('Chỉ số', 'Index', '指数'), $t->L('Thị trường', 'Market', '市场'), $t->L('Điểm', 'Level', '点位'), $t->L('1 ngày', '1 day', '1 日'), $t->L('1 tháng', '1 month', '1 个月'), $t->L('Từ đầu năm', 'YTD', '年初至今'), $t->L('1 năm', '1 year', '1 年')], $rows);
    return $t->page($t->L('Chứng khoán thế giới hôm nay ', 'World Stock Markets Today ', '今日全球股市 ') . $today, 'Dow Jones, S&P 500, Nikkei, Hang Seng', $desc, $body, 'Yahoo Finance, VPS', $marketUrl);
}
