<?php
/**
 * Giá bạc trong nước cho trang /gia-bac/.
 *
 * Nguồn (kiểm 23/12/2026 bằng trình duyệt, không cần khóa):
 *   - Phú Quý  giabac.phuquygroup.vn/PhuQuyPrice/SilverPricePartial    bảng mua bán, giá đã gồm thuế GTGT
 *              giabac.phuquygroup.vn/PhuQuyPrice/GetDateTimeUpdate     giờ cập nhật
 *              giabac.vn/SilverInfo/ChartData?days=365&type=L          lịch sử mua bán (7, 30, 90, 365 ngày)
 *   - Bạc, vàng thế giới và USD/VND lấy từ bảng hàng hóa Yahoo (vneGetCommodities).
 *
 * Feeds: ?feed=silver_vn, ?feed=silver_history&days=7|30|90|365
 * Cần macro_commodities.php và market_pages.php nạp trước.
 */

const VNE_SILVER_BOARD_URL = 'https://giabac.phuquygroup.vn/PhuQuyPrice/SilverPricePartial';
const VNE_SILVER_TIME_URL = 'https://giabac.phuquygroup.vn/PhuQuyPrice/GetDateTimeUpdate';
const VNE_SILVER_CHART_URL = 'https://giabac.vn/SilverInfo/ChartData';
const VNE_SILVER_DAYS = [7, 30, 90, 365];
/** 1 lượng = 37,5 g = 1,20565303 ounce troy. */
const VNE_SILVER_TAEL_OZ = 1.20565303;

/** Tên hiển thị theo id; sản phẩm mới chưa có ở đây vẫn hiện bằng tên gốc. */
const VNE_SILVER_NAMES = [
    'bar1' => ['vi' => 'Bạc miếng Phú Quý 999, 1 lượng', 'en' => 'Phu Quy 999 bar, 1 tael', 'zh' => 'Phu Quy 999 银片，1 两'],
    'bar5' => ['vi' => 'Bạc thỏi Phú Quý 999, 5 và 10 lượng', 'en' => 'Phu Quy 999 bar, 5 and 10 taels', 'zh' => 'Phu Quy 999 银条，5 两与 10 两'],
    'coin' => ['vi' => 'Đồng bạc mỹ nghệ Phú Quý 999', 'en' => 'Phu Quy 999 collectible coin', 'zh' => 'Phu Quy 999 工艺银币'],
    'kilo' => ['vi' => 'Bạc thỏi Phú Quý 999, 1 kg', 'en' => 'Phu Quy 999 bar, 1 kg', 'zh' => 'Phu Quy 999 银条，1 公斤'],
    'other' => ['vi' => 'Bạc 999 thương hiệu khác (Phú Quý mua lại)', 'en' => 'Other brands’ 999 silver (Phu Quy buy-back)', 'zh' => '其他品牌 999 银（Phu Quy回收）'],
];

function vneSilverId(string $name, string $unit): string {
    $n = mb_strtolower($name, 'UTF-8');
    if (!str_contains($n, 'phú quý')) return 'other';
    if (str_contains($n, 'đồng bạc')) return 'coin';
    if ($unit === 'kg') return 'kilo';
    return str_contains($n, 'thỏi') ? 'bar5' : 'bar1';
}

/** Thuần: HTML bảng giá → danh sách sản phẩm; null khi không đọc được bạc miếng 1 lượng. */
function vneParseSilverBoard(?string $html): ?array {
    if (!$html) return null;
    $text = static fn(string $h) => trim((string)preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($h), ENT_QUOTES, 'UTF-8')));
    preg_match_all('#<td class="silver-product-name">(.*?)</td>\s*<td class="silver-unit[^"]*">(.*?)</td>\s*<td class="[^"]*silver-buy-price">(.*?)</td>\s*<td class="[^"]*silver-sell-price">(.*?)</td>#su', $html, $rows, PREG_SET_ORDER);
    $items = [];
    foreach ($rows as $r) {
        $name = $text($r[1]);
        $unit = str_contains(mb_strtolower($text($r[2]), 'UTF-8'), 'kg') ? 'kg' : 'tael';
        $buy = (int)preg_replace('/\D/', '', $text($r[3]));
        $sell = (int)preg_replace('/\D/', '', $text($r[4]));
        // Giá một lượng hay một kg ngoài khoảng này là lỗi đọc, không phải giá
        [$lo, $hi] = $unit === 'kg' ? [5e6, 5e8] : [2e5, 2e7];
        if ($buy < $lo || $buy > $hi || ($sell && ($sell < $buy || $sell > $hi))) continue;
        $id = vneSilverId($name, $unit);
        if (isset($items[$id])) continue;
        $items[$id] = ['id' => $id, 'name' => VNE_SILVER_NAMES[$id] ?? ['vi' => $name, 'en' => $name, 'zh' => $name], 'unit' => $unit, 'buy' => $buy, 'sell' => $sell ?: null];
    }
    return isset($items['bar1']['sell']) ? array_values($items) : null;
}

/** Thuần: {"lastTime":"10:07","lastDate":"23/12/2026"} → ISO giờ Việt Nam. */
function vneParseSilverTime(?string $raw): ?string {
    $j = json_decode((string)$raw, true);
    $d = DateTimeImmutable::createFromFormat('d/m/Y H:i', ($j['lastDate'] ?? '') . ' ' . ($j['lastTime'] ?? ''), new DateTimeZone('Asia/Ho_Chi_Minh'));
    return $d ? $d->format('c') : null;
}

/** Thuần: lịch sử {Dates, LastBuyPrices, LastSellPrices} → [{t, buy, sell}], mỗi ngày giữ giá cuối ngày. */
function vneParseSilverHistory(?string $raw): array {
    $j = json_decode((string)$raw, true);
    if (!is_array($j['Dates'] ?? null)) return [];
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $byDay = [];
    foreach ($j['Dates'] as $i => $iso) {
        $buy = (float)($j['LastBuyPrices'][$i] ?? 0);
        $sell = (float)($j['LastSellPrices'][$i] ?? 0);
        if ($buy < 2e5 || $sell < $buy) continue;
        $day = substr((string)$iso, 0, 10);
        // Mốc trưa giờ Việt Nam để ngày trên biểu đồ không lệch theo múi giờ
        $byDay[$day] = ['t' => (new DateTimeImmutable($day . ' 12:00', $tz))->getTimestamp(), 'buy' => (int)round($buy), 'sell' => (int)round($sell)];
    }
    ksort($byDay);
    return array_values($byDay);
}

function vneGetSilverHistory(int $days, bool $allowNetwork = true): array {
    if (!in_array($days, VNE_SILVER_DAYS, true)) $days = 30;
    $data = vneMarketCached('silver_history_v1_' . $days, 1800, 30 * 86400, 600, $allowNetwork, static function () use ($days) {
        $raw = vneMacroHttp(VNE_SILVER_CHART_URL . '?days=' . $days . '&type=L', 12, ['Accept: application/json'], VNE_BROWSER_UA)['body'];
        $points = vneParseSilverHistory($raw);
        return count($points) >= 2 ? ['days' => $days, 'points' => $points, 'source' => 'Phú Quý'] : null;
    });
    return $data ?? ['days' => $days, 'points' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Phú Quý'];
}

/** Mức thay đổi giá bán so với N ngày trước, từ lịch sử một năm. */
function vneSilverChanges(array $points, int $sellNow): array {
    $out = ['ch1d' => null, 'ch1w' => null, 'ch1m' => null, 'ch1y' => null, 'high52' => null, 'low52' => null];
    if (count($points) < 2 || $sellNow <= 0) return $out;
    $pts = array_map(static fn($p) => [$p['t'], $p['sell']], $points);
    $now = time();
    $today = (new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh')))->getTimestamp();
    $out['ch1d'] = vneCloseChange($pts, $today - 1, $sellNow);
    $out['ch1w'] = vneCloseChange($pts, $now - 7 * 86400, $sellNow);
    $out['ch1m'] = vneCloseChange($pts, $now - 30 * 86400, $sellNow);
    $out['ch1y'] = $pts[0][0] <= $now - 355 * 86400 ? vneCloseChange($pts, max($pts[0][0], $now - 365 * 86400), $sellNow) : null;
    $all = [...array_column($pts, 1), $sellNow];
    $out['high52'] = max($all);
    $out['low52'] = min($all);
    return $out;
}

function vneGetSilverVn(bool $allowNetwork = true): array {
    $data = vneMarketCached('silver_vn_v1', 300, 14 * 86400, 300, $allowNetwork, static function () {
        $items = vneParseSilverBoard(vneMacroHttp(VNE_SILVER_BOARD_URL, 12, ['Accept: text/html'], VNE_BROWSER_UA)['body']);
        if ($items === null) return null;
        $at = vneParseSilverTime(vneMacroHttp(VNE_SILVER_TIME_URL, 8, ['Accept: application/json'], VNE_BROWSER_UA)['body']);
        $sell = 0;
        foreach ($items as $it) if ($it['id'] === 'bar1') $sell = (int)$it['sell'];
        return ['items' => $items, 'priceAt' => $at, 'source' => 'Phú Quý'] + vneSilverChanges(vneGetSilverHistory(365)['points'], $sell);
    });
    $data ??= ['items' => [], 'priceAt' => null, 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Phú Quý'] + vneSilverChanges([], 0);
    // Giá thế giới có đệm riêng, ghép sau để hai nguồn không kéo nhau hỏng
    $by = array_column(vneGetCommodities($allowNetwork)['items'], null, 'symbol');
    $usdVnd = (float)($by['USDVND=X']['price'] ?? 0);
    $usd = (float)($by['SI=F']['price'] ?? 0);
    $data['world'] = [
        'silver' => $by['SI=F'] ?? null,
        'goldUsd' => $by['GC=F']['price'] ?? null,
        'usdVnd' => $usdVnd ?: null,
        'vndPerTael' => $usd > 0 && $usdVnd > 0 ? (int)round($usd * VNE_SILVER_TAEL_OZ * $usdVnd) : null,
    ];
    return $data;
}

function vneSilverSsr(int $li, string $today, string $marketUrl): array {
    $t = new VneSsrText($li);
    $d = vneGetSilverVn(false);
    $by = array_column($d['items'], null, 'id');
    $bar = $by['bar1'] ?? null;
    $world = $d['world']['silver'];
    $unit = static fn(string $u) => $u === 'kg' ? $t->L('đ/kg', 'VND/kg', '越南盾/公斤') : $t->L('đ/lượng', 'VND/tael', '越南盾/两');
    $desc = ($bar ? $t->L(
        "Giá bạc $today: bạc miếng Phú Quý 999 mua vào {$t->num($bar['buy'])}, bán ra {$t->num($bar['sell'])} đồng/lượng. ",
        "Silver price $today: Phu Quy 999 bar buys at {$t->num($bar['buy'])} and sells at {$t->num($bar['sell'])} VND per tael. ",
        "$today 银价：Phu Quy 999 银片买入 {$t->num($bar['buy'])}、卖出 {$t->num($bar['sell'])} 越南盾/两。"
    ) : '') . $t->L(
        'Bảng giá theo lượng và kg, biểu đồ một năm so với bạc thế giới, tỷ lệ vàng/bạc, máy tính hòa vốn.',
        'Prices per tael and per kg, a one-year chart against world silver, the gold/silver ratio and a break-even calculator.',
        '每两与每公斤价格、一年走势对比国际银价、金银比与保本计算器。'
    );
    $rows = array_map(static fn($i) => [$t->tri($i['name']), $unit($i['unit']), $t->num($i['buy']), $i['sell'] ? $t->num($i['sell']) : '—'], $d['items']);
    $body = $t->table($t->L('Giá bạc Phú Quý (đã gồm thuế GTGT)', 'Phu Quy silver prices (VAT included)', 'Phu Quy银价（含增值税）'), [$t->L('Sản phẩm', 'Product', '产品'), $t->L('Đơn vị', 'Unit', '单位'), $t->L('Mua vào', 'Buy', '买入'), $t->L('Bán ra', 'Sell', '卖出')], $rows);
    if ($world && $d['world']['vndPerTael']) {
        $body .= '<p>' . $t->esc($t->L(
            "Bạc thế giới: {$t->num($world['price'], 2)} USD/ounce, quy đổi {$t->num($d['world']['vndPerTael'])} đồng/lượng, chưa gồm thuế và phí.",
            "World silver: {$t->num($world['price'], 2)} USD per ounce, or {$t->num($d['world']['vndPerTael'])} VND per tael before taxes and costs.",
            "国际银价：{$t->num($world['price'], 2)} 美元/盎司，折合 {$t->num($d['world']['vndPerTael'])} 越南盾/两，未含税费。"
        )) . '</p>';
    }
    return $t->page($t->L('Giá bạc hôm nay ', 'Silver Price in Vietnam Today ', '越南今日银价 ') . $today, $t->L('bạc miếng, bạc thỏi 999 Phú Quý', 'Phu Quy 999 bars', 'Phu Quy 999 银条'), $desc, $body, 'Phú Quý, Yahoo Finance', $marketUrl);
}
