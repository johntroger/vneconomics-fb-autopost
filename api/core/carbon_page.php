<?php
/** Nội dung cho bot của trang /gia-tin-chi-carbon/. Giá trực tiếp dùng chung carbon_sim.php với sàn mô phỏng. */

require_once __DIR__ . '/macro_commodities.php';
require_once __DIR__ . '/commodity_sim.php';
require_once __DIR__ . '/carbon_sim.php';

function vneCarbonPageSsr(int $li, string $today, string $marketUrl): array {
    $t = new VneSsrText($li);
    $d = vneGetCarbonQuotes(false);
    $by = array_column($d['items'] ?? [], null, 'id');
    $eua = $by['EUA'] ?? $by['EUA_MI'] ?? null;
    $eurVnd = (float)($by['EURVND']['price'] ?? 0);
    $vnd = $eua && $eurVnd > 0 ? $t->L(' (khoảng ', ' (about ', '（约 ') . $t->num($eua['price'] * $eurVnd) . $t->L(' đồng)', ' VND)', ' 越南盾）') : '';
    $desc = ($eua ? $t->L('Giá tín chỉ carbon châu Âu ', 'EU carbon price ', '欧盟碳价 ') . $today . $t->L(': ', ': ', '：') . $t->num($eua['price'], 2) . $t->L(' euro/tấn CO2', ' euros per tonne of CO2', ' 欧元/吨二氧化碳') . $vnd . $t->L('. ', '. ', '。') : '')
        . $t->L('Giá carbon EU, California, Anh, Trung Quốc và phiên đầu tiên ở Việt Nam, máy tính CBAM cho hàng xuất khẩu.', 'Carbon prices in the EU, California, the UK, China and Vietnam’s first session, with a CBAM calculator for exporters.', '欧盟、加州、英国、中国碳价与越南首场交易，并附出口商 CBAM 计算器。');
    $body = '<p>' . $t->esc($t->L(
        'Phiên giao dịch hạn ngạch phát thải đầu tiên của Việt Nam trên HNX ngày 29/06/2026 có giá 130.000 đồng/tấn CO2.',
        'Vietnam’s first emission-allowance session on HNX, on 29 June 2026, cleared at 130,000 VND per tonne of CO2.',
        '2026 年 6 月 29 日，越南在河内证券交易所的首场排放配额交易成交价为每吨二氧化碳 130,000 越南盾。'
    )) . '</p>' . $t->table($t->L('Giá chứng chỉ CBAM', 'CBAM certificate prices', 'CBAM 证书价格'), [$t->L('Quý', 'Quarter', '季度'), $t->L('Euro/tấn', 'EUR per tonne', '欧元/吨')], array_map(static fn($c) => [$c['quarter'], $t->num($c['eur'], 2)], vneCbamPrices()));
    return $t->page($t->L('Giá tín chỉ carbon hôm nay ', 'Carbon Credit Prices Today ', '今日碳信用价格 ') . $today, $t->L('EU, Việt Nam, CBAM', 'EU, Vietnam, CBAM', '欧盟、越南、CBAM'), $desc, $body, 'Yahoo Finance, HNX, ' . $t->L('Ủy ban châu Âu', 'European Commission', '欧盟委员会'), $marketUrl);
}
