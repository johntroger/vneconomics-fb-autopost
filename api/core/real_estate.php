<?php
/** Nội dung cho bot của trang /gia-bat-dong-san/, đọc cùng real_estate.json với giao diện. */

function vneRealEstateData(): array {
    return json_decode((string)file_get_contents(__DIR__ . '/real_estate.json'), true) ?: [];
}

function vneRealEstateSsr(int $li, string $today, string $marketUrl): array {
    $t = new VneSsrText($li);
    $d = vneRealEstateData();
    $qLabel = static fn(string $q) => $t->L('quý ', 'Q', '') . ($li === 2 ? substr($q, 0, 4) . ' 年第 ' . substr($q, 5) . ' 季度' : substr($q, 5) . ($li ? ' ' : '/') . substr($q, 0, 4));
    $priced = array_values(array_filter($d['quarters'], static fn($q) => !empty($q['price'])));
    $last = end($priced);
    $q = $qLabel($last['q']);
    $unit = $t->L(' triệu đồng/m2', ' million VND/m2', ' 百万越南盾/平方米');
    $bits = array_map(static fn($c) => $t->tri($c) . ' ' . $t->num($last['price'][$c['id']], 1), $d['cities']);
    $desc = $t->L("Giá chung cư bình quân $q: ", "Average apartment price, $q: ", "{$q}公寓均价：") . implode($t->L(', ', ', ', '，'), $bits) . $unit . $t->L('. ', '. ', '。')
        . $t->L('Mức tăng so với đầu năm 2019, số giao dịch, tồn kho, dư nợ tín dụng và máy tính số năm thu nhập để mua nhà.', 'Growth since early 2019, transactions, inventory, credit and a years-of-income calculator.', '较 2019 年初涨幅、成交量、库存、信贷与购房所需年收入计算器。');
    $rows = [];
    foreach ($priced as $p) foreach ($d['cities'] as $c) $rows[] = [$qLabel($p['q']), $t->tri($c), $t->num($p['price'][$c['id']], 1), $t->pct($p['vs2019'][$c['id']], 1)];
    $deals = [];
    foreach ($d['quarters'] as $p) if (isset($p['deals'])) $deals[] = [$qLabel($p['q']), $t->num($p['deals']['homes']), $t->num($p['deals']['land']), $t->num($p['deals']['total'])];
    $body = $t->table($t->L('Giá chung cư bình quân theo VARS (triệu đồng/m2)', 'Average apartment price, VARS (million VND/m2)', 'VARS 公寓均价（百万越南盾/平方米）'), [$t->L('Quý', 'Quarter', '季度'), $t->L('Thành phố', 'City', '城市'), $t->L('Giá', 'Price', '价格'), $t->L('So với quý 1/2019', 'vs Q1 2019', '较 2019 年第 1 季度')], $rows)
        . $t->table($t->L('Số giao dịch theo Bộ Xây dựng', 'Transactions, Ministry of Construction', '建设部成交量'), [$t->L('Quý', 'Quarter', '季度'), $t->L('Căn hộ, nhà ở', 'Homes', '住宅'), $t->L('Đất nền', 'Land plots', '地块'), $t->L('Tổng', 'Total', '合计')], $deals);
    return $t->page($t->L('Giá bất động sản ', 'Vietnam Property Prices, ', '越南房价 ') . $q, $t->L('chung cư Hà Nội, TP.HCM, Đà Nẵng', 'Hanoi, Ho Chi Minh City, Da Nang', '河内、胡志明市、岘港'), $desc, $body, $t->L('VARS, Bộ Xây dựng (qua báo chí)', 'VARS, Ministry of Construction (via press)', 'VARS、建设部（经媒体）'), $marketUrl);
}
