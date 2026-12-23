<?php
/**
 * Giá nông sản trong nước cho trang /gia-nong-san/ (dùng chung market_feed.php và ssr_render.php).
 *
 * Nguồn (công khai, không cần khóa):
 *   - Bộ Nông nghiệp và Môi trường, thitruongnongsan.gov.vn: cà phê Tây Nguyên, sàn London/New York,
 *     lúa ĐBSCL, gạo 5% tấm xuất khẩu, rau quả trong nước, rau quả tại chợ Tân Phát Địa (Bắc Kinh).
 *   - chocaphe.vn: giá cà phê trong ngày theo 4 tỉnh (Bộ thường chậm vài ngày).
 *   - giatieu.com: giá hồ tiêu trong ngày theo 5 tỉnh (không có lịch sử, máy chủ tự lưu mỗi ngày).
 *   - Hiệp hội Lương thực Việt Nam, vietfood.org.vn: lúa gạo trong nước theo tuần, gạo xuất khẩu.
 *
 * Khi mọi nguồn đều lỗi, trang dùng bản lưu gần nhất hoặc agri_seed.json (số thật, ghi đúng ngày của nó).
 */

const VNE_AGRI_TTL = 1800;
const VNE_AGRI_KEEP = 315360000; // 10 năm: kho lịch sử tự lưu
const VNE_AGRI_SUB = 'agri';     // không dùng 'market': thư mục đó tự dọn tệp cũ hơn 72 giờ
const VNE_AGRI_MAE = 'https://thitruongnongsan.gov.vn/vn/api_nganhhang.ashx?ma=';
const VNE_AGRI_SOURCES = [
    'mae' => ['ttl' => 10800, 'urls' => ['LUAGAO' => VNE_AGRI_MAE . 'LUAGAO', 'CAPHE' => VNE_AGRI_MAE . 'CAPHE', 'RAUQUA' => VNE_AGRI_MAE . 'RAUQUA']],
    'coffee' => ['ttl' => 3600, 'urls' => [
        'dak-lak' => 'https://chocaphe.vn/gia-ca-phe-dak-lak.cfx',
        'lam-dong' => 'https://chocaphe.vn/gia-ca-phe-lam-dong.cfx',
        'gia-lai' => 'https://chocaphe.vn/gia-ca-phe-gia-lai.cfx',
        'dak-nong' => 'https://chocaphe.vn/gia-ca-phe-dak-nong.cfx',
    ]],
    'pepper' => ['ttl' => 3600, 'urls' => ['pepper' => 'https://giatieu.com/gia-tieu-hom-nay/']],
    'vfa' => ['ttl' => 21600, 'urls' => ['vfa' => 'https://vietfood.org.vn/']],
];
/** Tên hiển thị [vi, en, zh] theo slug. Mục chưa có trong bảng: vi giữ tên gốc, en/zh dùng tên không dấu. */
const VNE_AGRI_REGIONS = [
    'dak-lak' => ['Đắk Lắk', 'Dak Lak', '得乐省'], 'lam-dong' => ['Lâm Đồng', 'Lam Dong', '林同省'],
    'gia-lai' => ['Gia Lai', 'Gia Lai', '嘉莱省'], 'dak-nong' => ['Đắk Nông', 'Dak Nong', '得农省'],
    'ba-ria-vung-tau' => ['Bà Rịa - Vũng Tàu', 'Ba Ria - Vung Tau', '巴地头顿省'], 'binh-phuoc' => ['Bình Phước', 'Binh Phuoc', '平福省'],
    'dong-nai' => ['Đồng Nai', 'Dong Nai', '同奈省'], 'can-tho' => ['Cần Thơ', 'Can Tho', '芹苴市'], 'tp-can-tho' => ['TP. Cần Thơ', 'Can Tho', '芹苴市'],
    'vinh-long' => ['Vĩnh Long', 'Vinh Long', '永隆省'], 'dong-thap' => ['Đồng Tháp', 'Dong Thap', '同塔省'], 'an-giang' => ['An Giang', 'An Giang', '安江省'],
    'tay-ninh' => ['Tây Ninh', 'Tay Ninh', '西宁省'], 'ca-mau' => ['Cà Mau', 'Ca Mau', '金瓯省'],
    'viet-nam' => ['Việt Nam', 'Vietnam', '越南'], 'thai-lan' => ['Thái Lan', 'Thailand', '泰国'], 'an-do' => ['Ấn Độ', 'India', '印度'],
    'pakistan' => ['Pakistan', 'Pakistan', '巴基斯坦'], 'mien-dien' => ['Miến Điện', 'Myanmar', '缅甸'],
];
const VNE_AGRI_STAGES = [
    'thu-mua' => ['Thu mua', 'Farm gate', '收购价'], 'ban-buon' => ['Bán buôn', 'Wholesale', '批发价'], 'ban-le' => ['Bán lẻ', 'Retail', '零售价'],
];
const VNE_AGRI_NAMES = [
    'ca-phe-nhan-xo' => ['Cà phê nhân xô', 'Robusta green beans', '罗布斯塔生豆'], 'ho-tieu-den' => ['Hồ tiêu đen', 'Black pepper', '黑胡椒'],
    'robusta-london' => ['Robusta London', 'London Robusta', '伦敦罗布斯塔'], 'arabica-new-york' => ['Arabica New York', 'New York Arabica', '纽约阿拉比卡'],
    'ir50404' => ['Lúa IR50404', 'IR50404 paddy', 'IR50404 稻谷'], 'om5451' => ['Lúa OM5451', 'OM5451 paddy', 'OM5451 稻谷'], 'jasmine' => ['Lúa Jasmine', 'Jasmine paddy', '茉莉香稻谷'],
    'gao-5-tam' => ['Gạo 5% tấm', '5% broken rice', '5% 碎米'],
    'sau-rieng-ri6-loai-dep' => ['Sầu riêng Ri6 loại đẹp', 'Ri6 durian, select', 'Ri6 榴莲（优选）'], 'sau-rieng-ri6-loai-xo' => ['Sầu riêng Ri6 loại xô', 'Ri6 durian, ungraded', 'Ri6 榴莲（统货）'],
    'sau-rieng-monthong-loai-xo' => ['Sầu riêng Monthong loại xô', 'Monthong durian, ungraded', '金枕榴莲（统货）'], 'sau-rieng-monthong-loai-dep' => ['Sầu riêng Monthong loại đẹp', 'Monthong durian, select', '金枕榴莲（优选）'],
    'nhan-tieu-da-bo' => ['Nhãn tiêu da bò', 'Tieu Da Bo longan', '牛皮龙眼'], 'xoai-cat-chu' => ['Xoài cát Chu', 'Cat Chu mango', '吉珠芒果'], 'xoai-cat-hoa-loc' => ['Xoài cát Hòa Lộc', 'Hoa Loc mango', '和禄芒果'],
    'thanh-long-ruot-do' => ['Thanh long ruột đỏ', 'Red dragon fruit', '红肉火龙果'], 'thanh-long-ruot-trang' => ['Thanh long ruột trắng', 'White dragon fruit', '白肉火龙果'],
    'chuoi-sim-chuoi-tay' => ['Chuối sim (chuối tây)', 'Pisang Awak banana', '粉蕉'], 'chuoi-gia-chuoi-tieu' => ['Chuối già (chuối tiêu)', 'Cavendish banana', '香牙蕉'],
    'ca-chua' => ['Cà chua', 'Tomato', '番茄'], 'dua-leo' => ['Dưa leo', 'Cucumber', '黄瓜'], 'bap-cai' => ['Bắp cải', 'Cabbage', '卷心菜'],
    'sau-rieng' => ['Sầu riêng', 'Durian', '榴莲'], 'thanh-long' => ['Thanh long', 'Dragon fruit', '火龙果'], 'nhan' => ['Nhãn', 'Longan', '龙眼'], 'mang-cut' => ['Măng cụt', 'Mangosteen', '山竹'], 'chuoi' => ['Chuối', 'Banana', '香蕉'],
    'lua-thom' => ['Lúa thơm (tươi tại ruộng)', 'Fragrant paddy (fresh, at field)', '香稻谷（田头湿谷）'], 'lua-thuong' => ['Lúa thường (tươi tại ruộng)', 'Regular paddy (fresh, at field)', '普通稻谷（田头湿谷）'],
    'lut-loai-1' => ['Gạo lứt loại 1', 'Brown rice, grade 1', '糙米 1 级'], 'lut-loai-2' => ['Gạo lứt loại 2', 'Brown rice, grade 2', '糙米 2 级'],
    'xat-trang-loai-1' => ['Gạo xát trắng loại 1', 'Milled rice, grade 1', '白米 1 级'], 'xat-trang-loai-2' => ['Gạo xát trắng loại 2', 'Milled rice, grade 2', '白米 2 级'],
    'tam-1-2' => ['Tấm 1/2', 'Broken rice 1/2', '碎米 1/2'], 'cam-xat-lau' => ['Cám xát/lau', 'Rice bran', '米糠'],
    'gao-thom-5-tam' => ['Gạo thơm 5% tấm', 'Fragrant rice, 5% broken', '香米 5% 碎'], '5-tam' => ['Gạo 5% tấm', '5% broken', '5% 碎米'], '100-tam' => ['100% tấm', '100% broken', '100% 碎米'],
];

/** @return array{vi:string,en:string,zh:string} */
function vneAgriLabel(array $dict, string $raw): array {
    if ($raw === '') return ['vi' => '', 'en' => '', 'zh' => ''];
    $slug = vneAgriSlug($raw);
    if (isset($dict[$slug])) return ['vi' => $dict[$slug][0], 'en' => $dict[$slug][1], 'zh' => $dict[$slug][2]];
    $plain = ucwords(str_replace('-', ' ', $slug));
    return ['vi' => $raw, 'en' => $plain, 'zh' => $plain];
}

/** Mặt hàng tại chợ Tân Phát Địa có liên quan tới trái cây Việt Nam. */
const VNE_AGRI_CN_ITEMS = ['sau-rieng', 'thanh-long', 'nhan', 'mang-cut', 'chuoi'];

/** "Sầu riêng Ri6 (loại đẹp)" → "sau-rieng-ri6-loai-dep". */
function vneAgriSlug(string $s): string {
    $s = mb_strtolower(trim($s), 'UTF-8');
    $map = [
        'a' => 'àáạảãâầấậẩẫăằắặẳẵ', 'e' => 'èéẹẻẽêềếệểễ', 'i' => 'ìíịỉĩ', 'o' => 'òóọỏõôồốộổỗơờớợởỡ',
        'u' => 'ùúụủũưừứựửữ', 'y' => 'ỳýỵỷỹ', 'd' => 'đ',
    ];
    foreach ($map as $to => $chars) $s = preg_replace('/[' . $chars . ']/u', $to, $s);
    return trim((string)preg_replace('/[^a-z0-9]+/', '-', $s), '-');
}

/** "13.500", "130,500" → 13500 / 130500 (giá nguyên đồng). */
function vneAgriInt(string $s): int {
    return (int)preg_replace('/\D/', '', $s);
}

function vneAgriText(string $html): string {
    $t = html_entity_decode(strip_tags((string)preg_replace('/<!--.*?-->/s', '', $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    return trim((string)preg_replace('/[\s\x{00A0}]+/u', ' ', $t));
}

/** Bỏ các điểm nhập nhầm đơn lẻ: lệch quá 35% so với cả hai bên trong khi hai bên gần nhau (≤ 12%). */
function vneAgriDespike(array $pts): array {
    $n = count($pts);
    if ($n < 3) return $pts;
    $out = [$pts[0]];
    for ($i = 1; $i < $n - 1; $i++) {
        $a = $out[count($out) - 1][1];
        $v = $pts[$i][1];
        $b = $pts[$i + 1][1];
        $mid = ($a + $b) / 2;
        if (abs($a - $b) / $mid <= 0.12 && abs($v - $mid) / $mid > 0.35) continue;
        $out[] = $pts[$i];
    }
    $out[] = $pts[$n - 1];
    return $out;
}

/** Pure: một bảng của cổng Bộ → [tên dòng => [[ngày, giá], ...]] tăng dần theo ngày. */
function vneAgriTableRows(array $table): array {
    $periods = $table['periods'] ?? [];
    $out = [];
    foreach (($table['rows'] ?? []) as $row) {
        $pts = [];
        foreach (($row['v'] ?? []) as $i => $v) {
            if (!is_numeric($v) || $v <= 0 || !isset($periods[$i])) continue;
            $d = (string)$periods[$i];
            if (preg_match('/^\d{4}-\d{2}$/', $d)) $d .= '-01';
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) continue;
            $pts[$d] = [$d, $v + 0];
        }
        ksort($pts);
        if ($pts) $out[trim((string)$row['n'])] = array_values($pts);
    }
    return $out;
}

/** Pure: JSON ba ngành hàng của Bộ → [id => series]. Mỗi series: group, name, stage, region, currency, unit, freq, p. */
function vneParseAgriMinistry(array $raw): array {
    $series = [];
    foreach ($raw as $body) {
        $j = is_array($body) ? $body : json_decode((string)$body, true);
        foreach (($j['tables'] ?? []) as $t) {
            $rows = null;
            $id = (string)($t['id'] ?? '');
            $add = static function (string $key, array $meta, array $pts) use (&$series): void {
                $series[$key] = $meta + ['stage' => '', 'region' => '', 'currency' => 'VND', 'unit' => 'kg', 'freq' => 'D', 'p' => $pts];
            };
            if ($id === 'gia-ca-phe-tai-tay-nguyen') {
                foreach (vneAgriTableRows($t) as $n => $p) $add('cf-' . vneAgriSlug($n), ['group' => 'coffee', 'name' => 'Cà phê nhân xô', 'region' => $n], vneAgriDespike($p));
            } elseif ($id === 'gia-ca-phe-tren-hai-san-giao-dich-london-va-new-york') {
                foreach (vneAgriTableRows($t) as $n => $p) {
                    $rob = stripos($n, 'Robusta') !== false;
                    $add($rob ? 'cfw-robusta' : 'cfw-arabica', ['group' => 'coffeeWorld', 'name' => $rob ? 'Robusta London' : 'Arabica New York', 'currency' => 'USD', 'unit' => 't'], vneAgriDespike($p));
                }
            } elseif ($id === 'gia-trong-nuoc') {
                foreach (vneAgriTableRows($t) as $n => $p) {
                    [$v, $r] = array_map('trim', explode('–', $n, 2) + [1 => '']);
                    $add('rc-' . vneAgriSlug($v), ['group' => 'paddy', 'name' => $v, 'region' => $r], vneAgriDespike($p));
                }
            } elseif ($id === 'gia-the-gioi') {
                foreach (vneAgriTableRows($t) as $n => $p) $add('re-' . vneAgriSlug($n), ['group' => 'riceExport', 'name' => 'Gạo 5% tấm', 'region' => $n, 'currency' => 'USD', 'unit' => 't', 'freq' => 'W'], vneAgriDespike($p));
            } elseif ($id === 'gia-rau-qua-viet-nam') {
                foreach (vneAgriTableRows($t) as $n => $p) {
                    $parts = array_map('trim', explode('–', $n));
                    if (count($parts) < 3) continue;
                    [$v, $stage, $r] = $parts;
                    $veg = (bool)preg_match('/^(cà chua|dưa leo|bắp cải|cải |ớt|khoai|hành|rau)/iu', $v);
                    $add('fr-' . vneAgriSlug("$v $stage $r"), ['group' => $veg ? 'veg' : 'fruit', 'name' => $v, 'stage' => vneAgriSlug($stage), 'region' => $r], vneAgriDespike($p));
                }
            } elseif ($id === 'gia-rau-qua-tai-trung-quoc-xinfadi') {
                foreach (vneAgriTableRows($t) as $n => $p) {
                    $slug = vneAgriSlug($n);
                    if (in_array($slug, VNE_AGRI_CN_ITEMS, true)) $add('cn-' . $slug, ['group' => 'china', 'name' => $n, 'currency' => 'CNY', 'unit' => 'half-kg', 'freq' => 'M'], $p);
                }
            }
        }
    }
    return $series;
}

/** Pure: trang tỉnh của chocaphe.vn → [[ngày, giá], ...] tăng dần. */
function vneParseAgriCoffeePage(?string $html): array {
    if (!$html) return [];
    preg_match_all('#(\d{2})/(\d{2})/(\d{4})\s*</td>\s*<td[^>]*>(.*?)</td>#s', $html, $m, PREG_SET_ORDER);
    $pts = [];
    foreach ($m as $r) {
        $v = vneAgriInt(vneAgriText($r[4]));
        if ($v < 15000 || $v > 400000 || !checkdate((int)$r[2], (int)$r[1], (int)$r[3])) continue;
        $d = "{$r[3]}-{$r[2]}-{$r[1]}";
        $pts[$d] = [$d, $v];
    }
    ksort($pts);
    return array_values($pts);
}

/** Pure: giatieu.com → ['date'=>'YYYY-MM-DD', 'rows'=>[id => ['region','price','change']]] hoặc null. */
function vneParseAgriPepper(?string $html): ?array {
    if (!$html || !preg_match('/<time[^>]+datetime="(\d{4}-\d{2}-\d{2})/', $html, $d)) return null;
    preg_match_all('#<tr>\s*<td[^>]*>([^<]+)</td>\s*<td[^>]*td-v-gia[^>]*>([^<]+)</td>\s*<td([^>]*)>#s', $html, $m, PREG_SET_ORDER);
    $rows = [];
    foreach ($m as $r) {
        $region = vneAgriText($r[1]);
        $v = vneAgriInt($r[2]);
        if ($v < 20000 || $v > 900000) continue;
        $ch = preg_match('/data-price-change="(-?\d+)"/', $r[3], $c) ? (int)$c[1] : null;
        $rows['pp-' . vneAgriSlug($region)] = ['region' => $region, 'price' => $v, 'change' => $ch];
    }
    return count($rows) >= 3 ? ['date' => $d[1], 'rows' => $rows] : null;
}

/** Pure: trang chủ VFA → bảng gạo xuất khẩu + bảng lúa gạo trong nước theo tuần, hoặc null. */
function vneParseAgriVfa(?string $html): ?array {
    if (!$html) return null;
    $cells = static function (string $table): array {
        preg_match_all('#<tr[^>]*>(.*?)</tr>#s', $table, $tr);
        return array_map(static function ($row) {
            preg_match_all('#<td[^>]*>(.*?)</td>#s', $row, $td);
            return array_map('vneAgriText', $td[1]);
        }, $tr[1]);
    };
    $chg = static function (string $s): int {
        return preg_match('/([+\-−])\s*([\d.]+)/u', $s, $m) ? ($m[1] === '+' ? 1 : -1) * vneAgriInt($m[2]) : 0;
    };
    $iso = static fn(string $d) => implode('-', array_reverse(explode('/', $d)));
    $out = ['export' => null, 'domestic' => null];
    if (preg_match('#<h6[^>]*>(?:<[^>]+>)*\s*Ngày\s+(\d{2}/\d{2}/\d{4}).*?</h6>\s*.*?(<table.*?</table>)#su', $html, $m)) {
        $rows = [];
        $country = '';
        foreach ($cells($m[2]) as $c) {
            if (count($c) === 5) $country = $c[0];
            if (count($c) !== 5 && count($c) !== 4) continue;
            [$grade, $lo, $hi, $ch] = array_slice($c, -4);
            $lo = vneAgriInt($lo);
            $hi = vneAgriInt($hi);
            if ($lo < 100 || $hi < $lo || $hi > 5000) continue;
            $rows[] = ['country' => $country, 'grade' => $grade, 'low' => $lo, 'high' => $hi, 'change' => $chg($ch)];
        }
        if (count($rows) >= 3) $out['export'] = ['date' => $iso($m[1]), 'rows' => $rows];
    }
    if (preg_match('#Từ ngày\s+(\d{2}/\d{2}/\d{4})\s*[-–]\s*(\d{2}/\d{2}/\d{4}).*?(<table.*?</table>)#su', $html, $m)) {
        $rows = [];
        foreach ($cells($m[3]) as $c) {
            if (count($c) !== 4) continue;
            $max = vneAgriInt($c[1]);
            $avg = vneAgriInt($c[2]);
            if ($avg < 1000 || $avg > 100000) continue;
            $rows[] = ['id' => 'vf-' . vneAgriSlug($c[0]), 'name' => $c[0], 'max' => $max, 'avg' => $avg, 'change' => $chg($c[3])];
        }
        if (count($rows) >= 3) $out['domestic'] = ['from' => $iso($m[1]), 'to' => $iso($m[2]), 'rows' => $rows];
    }
    return $out['export'] || $out['domestic'] ? $out : null;
}

function vneAgriSeed(): array {
    static $seed = null;
    if ($seed === null) $seed = json_decode((string)@file_get_contents(__DIR__ . '/agri_seed.json'), true) ?: [];
    return $seed;
}

/** Gộp hai chuỗi theo ngày; $b thắng khi trùng ngày. */
function vneAgriMerge(array $a, array $b): array {
    $m = [];
    foreach ($a as $p) $m[$p[0]] = $p;
    foreach ($b as $p) $m[$p[0]] = $p;
    ksort($m);
    return array_values($m);
}

/** Kho tự lưu: [id => [[ngày, giá], ...]] cho cà phê theo tỉnh, hồ tiêu, lúa gạo VFA. */
function vneAgriDailyStore(): array {
    $store = vneCacheGet('agri_daily_v1', VNE_AGRI_KEEP, VNE_AGRI_SUB);
    $out = vneAgriSeed()['daily'] ?? [];
    foreach (is_array($store) ? $store : [] as $id => $pts) $out[$id] = vneAgriMerge($out[$id] ?? [], $pts);
    return $out;
}

/** Bản dữ liệu mới nhất của một nguồn: tự lưu, nếu chưa có thì dùng seed. */
function vneAgriSourceData(string $src) {
    $d = vneCacheGet('agri_src_' . $src, VNE_AGRI_KEEP, VNE_AGRI_SUB);
    if (is_array($d) && !empty($d['data'])) return $d;
    $s = vneAgriSeed();
    return ['at' => $s['at'] ?? '', 'data' => $s[$src] ?? null, 'seed' => true];
}

/** Gọi các nguồn đã tới hạn (song song), lưu lại phần đọc được. */
function vneAgriRefresh(): void {
    $urls = [];
    $due = [];
    foreach (VNE_AGRI_SOURCES as $src => $spec) {
        if (is_array(vneCacheGet('agri_try_' . $src, $spec['ttl'], 'market'))) continue;
        $due[] = $src;
        foreach ($spec['urls'] as $k => $u) $urls[$src . '|' . $k] = $u;
    }
    if (!$urls) return;
    // Đánh dấu trước khi gọi để các lượt xem cùng lúc không gọi trùng
    foreach ($due as $src) vneCacheSet('agri_try_' . $src, ['at' => gmdate('c')], 'market', 120);
    $raw = vneFxFetchMany($urls, 15);
    $of = static function (string $src) use ($raw): array {
        $out = [];
        foreach ($raw as $k => $v) {
            [$s, $key] = explode('|', $k, 2);
            if ($s === $src) $out[$key] = $v;
        }
        return $out;
    };
    $daily = vneAgriDailyStore();
    $dailyChanged = false;
    foreach ($due as $src) {
        $data = null;
        if ($src === 'mae') {
            $data = vneParseAgriMinistry(array_filter($of($src)));
            // Một ngành hàng lỗi: giữ chuỗi cũ của ngành đó
            if ($data) $data += (array)(vneAgriSourceData('mae')['data'] ?? []);
        } elseif ($src === 'coffee') {
            $data = [];
            foreach ($of($src) as $p => $html) {
                $pts = vneParseAgriCoffeePage($html);
                if (!$pts) continue;
                $data[] = $p;
                $daily['cf-' . $p] = vneAgriMerge($daily['cf-' . $p] ?? [], $pts);
                $dailyChanged = true;
            }
        } elseif ($src === 'pepper') {
            $data = vneParseAgriPepper($of($src)['pepper'] ?? null);
            foreach ($data['rows'] ?? [] as $id => $r) {
                $daily[$id] = vneAgriMerge($daily[$id] ?? [], [[$data['date'], $r['price']]]);
                $dailyChanged = true;
            }
        } else {
            $data = vneParseAgriVfa($of($src)['vfa'] ?? null);
            foreach ($data['domestic']['rows'] ?? [] as $r) {
                $daily[$r['id']] = vneAgriMerge($daily[$r['id']] ?? [], [[$data['domestic']['to'], $r['avg']]]);
                $dailyChanged = true;
            }
        }
        $ok = !empty($data);
        if ($ok) vneCacheSet('agri_src_' . $src, ['at' => gmdate('c'), 'data' => $data], VNE_AGRI_SUB, VNE_AGRI_KEEP);
        // Lỗi thì 15 phút sau thử lại, không đợi hết hạn thường
        $wait = $ok ? VNE_AGRI_SOURCES[$src]['ttl'] : 900;
        vneCacheSet('agri_try_' . $src, ['at' => gmdate('c'), 'ok' => $ok], 'market', $wait);
        if (!$ok) @touch(vneCachePath('agri_try_' . $src, 'market'), time() - VNE_AGRI_SOURCES[$src]['ttl'] + 900);
    }
    if ($dailyChanged) {
        foreach ($daily as $id => $pts) $daily[$id] = array_slice($pts, -4000);
        vneCacheSet('agri_daily_v1', $daily, VNE_AGRI_SUB, VNE_AGRI_KEEP);
    }
}

/** Mọi chuỗi giá đã gộp nguồn: [id => series]. */
function vneAgriAllSeries(): array {
    $series = (array)(vneAgriSourceData('mae')['data'] ?? []);
    foreach (vneAgriDailyStore() as $id => $pts) {
        if (!$pts) continue;
        $slug = substr($id, 3);
        if (isset($series[$id])) {
            $lastMae = $series[$id]['p'][count($series[$id]['p']) - 1][0];
            $series[$id]['p'] = vneAgriMerge($pts, $series[$id]['p']);
            if ($pts[count($pts) - 1][0] > $lastMae) $series[$id]['src'] = 'chocaphe';
            continue;
        }
        $kind = substr($id, 0, 2);
        if ($kind === 'vf') continue; // bảng VFA hiển thị riêng
        $series[$id] = [
            'group' => $kind === 'pp' ? 'pepper' : 'coffee',
            'name' => $kind === 'pp' ? 'Hồ tiêu đen' : 'Cà phê nhân xô',
            'region' => VNE_AGRI_REGIONS[$slug][0] ?? ucwords(str_replace('-', ' ', $slug)),
            'stage' => '', 'currency' => 'VND', 'unit' => 'kg', 'freq' => 'D',
            'src' => $kind === 'pp' ? 'giatieu' : 'chocaphe',
            'p' => $pts,
        ];
    }
    return $series;
}

/** Pure: % đổi so với điểm gần nhất trước mốc $days ngày; null nếu điểm đó cách mốc quá xa. */
function vneAgriPctSince(array $pts, int $days, int $slack): ?float {
    $last = $pts[count($pts) - 1];
    $target = strtotime($last[0] . ' UTC') - $days * 86400;
    for ($i = count($pts) - 2; $i >= 0; $i--) {
        $t = strtotime($pts[$i][0] . ' UTC');
        if ($t > $target) continue;
        return ($target - $t) <= $slack * 86400 ? round(($last[1] - $pts[$i][1]) / $pts[$i][1] * 100, 2) : null;
    }
    return null;
}

/** Pure: series → dòng bảng giá; null khi giá đã quá cũ. */
function vneAgriSummarise(string $id, array $s, int $now): ?array {
    $pts = $s['p'];
    $n = count($pts);
    if ($n === 0) return null;
    $last = $pts[$n - 1];
    $age = (int)floor(($now + 25200 - strtotime($last[0] . ' UTC')) / 86400);
    if ($age > ($s['freq'] === 'M' ? 100 : 60)) return null;
    $prev = $n > 1 ? $pts[$n - 2] : null;
    // Hai kỳ cách nhau quá xa thì không gọi là "so với kỳ trước"
    if ($prev && strtotime($last[0]) - strtotime($prev[0]) > ($s['freq'] === 'M' ? 100 : 21) * 86400) $prev = null;
    $from = gmdate('Y-m-d', strtotime($last[0] . ' UTC') - 365 * 86400);
    $year = array_values(array_filter($pts, static fn($p) => $p[0] >= $from));
    $vals = array_column($year, 1);
    $q = gmdate('Y-m-d', strtotime($last[0] . ' UTC') - ($s['freq'] === 'M' ? 365 : 90) * 86400);
    $recent = array_values(array_column(array_filter($pts, static fn($p) => $p[0] >= $q), 1));
    $step = max(1, (int)ceil(count($recent) / 30));
    $spark = [];
    for ($i = count($recent) - 1; $i >= 0; $i -= $step) array_unshift($spark, $recent[$i]);
    return [
        'id' => $id, 'group' => $s['group'], 'product' => vneAgriSlug($s['name']), 'name' => vneAgriLabel(VNE_AGRI_NAMES, $s['name']),
        'stage' => $s['stage'] ?? '', 'stageLabel' => vneAgriLabel(VNE_AGRI_STAGES, $s['stage'] ?? ''), 'region' => vneAgriLabel(VNE_AGRI_REGIONS, $s['region'] ?? ''),
        'currency' => $s['currency'], 'unit' => $s['unit'], 'freq' => $s['freq'], 'src' => $s['src'] ?? 'mae',
        'price' => $last[1], 'date' => $last[0], 'ageDays' => max(0, $age),
        'change' => $prev ? round($last[1] - $prev[1], 4) : null, 'prevDate' => $prev[0] ?? null,
        'ch1w' => vneAgriPctSince($pts, 7, 8), 'ch1m' => vneAgriPctSince($pts, 30, 20), 'ch1y' => vneAgriPctSince($pts, 365, 45),
        'high52' => max($vals), 'low52' => min($vals), 'points' => $n, 'since' => $pts[0][0], 'spark' => $spark,
    ];
}

function vneAgriVfaLabelled(?array $v): ?array {
    if (!$v) return null;
    foreach ($v['export']['rows'] ?? [] as $i => $r) {
        $v['export']['rows'][$i]['country'] = vneAgriLabel(VNE_AGRI_REGIONS, $r['country']);
        $v['export']['rows'][$i]['grade'] = vneAgriLabel(['jasmine' => ['Gạo Jasmine', 'Jasmine rice', '茉莉香米']] + VNE_AGRI_NAMES, $r['grade']);
    }
    foreach ($v['domestic']['rows'] ?? [] as $i => $r) $v['domestic']['rows'][$i]['name'] = vneAgriLabel(VNE_AGRI_NAMES, $r['name']);
    return $v;
}

function vneGetAgriPrices(bool $allowNetwork = true): array {
    $cached = vneCacheGet('market_agri_v1', $allowNetwork ? VNE_AGRI_TTL : 259200, 'market');
    if (is_array($cached) && !empty($cached['items'])) return $cached;
    if ($allowNetwork) vneAgriRefresh();
    $now = time();
    $items = [];
    foreach (vneAgriAllSeries() as $id => $s) {
        $row = vneAgriSummarise((string)$id, $s, $now);
        if ($row) $items[] = $row;
    }
    $sources = [];
    $live = false;
    foreach (VNE_AGRI_SOURCES as $src => $spec) {
        $d = vneAgriSourceData($src);
        $fresh = empty($d['seed']) && strtotime((string)$d['at']) > $now - 2 * 86400;
        $sources[$src] = ['ok' => $fresh, 'at' => (string)$d['at']];
        $live = $live || $fresh;
    }
    $out = [
        'items' => $items,
        'vfa' => vneAgriVfaLabelled(vneAgriSourceData('vfa')['data'] ?? null),
        'sources' => $sources,
        'live' => $live,
        'updatedAt' => gmdate('c'),
    ];
    if ($allowNetwork) vneCacheSet('market_agri_v1', $out, 'market', VNE_AGRI_TTL);
    return $out;
}

const VNE_AGRI_RANGES = ['3mo' => 92, '1y' => 366, '5y' => 1827, 'max' => 0];

function vneGetAgriHistory(string $id, string $range): ?array {
    $s = vneAgriAllSeries()[$id] ?? null;
    if ($s === null || !isset(VNE_AGRI_RANGES[$range])) return null;
    $pts = $s['p'];
    $days = VNE_AGRI_RANGES[$range];
    if ($days > 0) {
        $from = gmdate('Y-m-d', strtotime($pts[count($pts) - 1][0] . ' UTC') - $days * 86400);
        $pts = array_values(array_filter($pts, static fn($p) => $p[0] >= $from));
    }
    // Khoảng dài: giữ tối đa ~520 điểm, luôn có điểm cuối
    $step = max(1, (int)ceil(count($pts) / 520));
    $out = [];
    for ($i = count($pts) - 1; $i >= 0; $i -= $step) $out[] = ['t' => strtotime($pts[$i][0] . ' UTC'), 'v' => $pts[$i][1]];
    return [
        'id' => $id, 'range' => $range, 'points' => array_reverse($out),
        'season' => $s['freq'] === 'M' ? null : vneAgriSeasonality($s['p']),
    ];
}

/**
 * Pure: mùa vụ. Với mỗi năm đủ ít nhất 10 tháng có giá, lấy giá bình quân tháng / bình quân năm,
 * rồi lấy trung vị qua các năm. null khi chưa đủ 3 năm.
 */
function vneAgriSeasonality(array $pts): ?array {
    $by = [];
    foreach ($pts as $p) $by[substr($p[0], 0, 4)][(int)substr($p[0], 5, 2)][] = $p[1];
    $idx = [];
    $years = [];
    foreach ($by as $y => $months) {
        if (count($months) < 10) continue;
        $avg = array_map(static fn($v) => array_sum($v) / count($v), $months);
        $mean = array_sum($avg) / count($avg);
        foreach ($avg as $m => $v) $idx[$m][] = $v / $mean * 100;
        $years[] = (int)$y;
    }
    if (count($years) < 3) return null;
    $out = [];
    for ($m = 1; $m <= 12; $m++) {
        $v = $idx[$m] ?? [];
        sort($v);
        $n = count($v);
        $out[] = $n >= 2 ? round($n % 2 ? $v[intdiv($n, 2)] : ($v[$n / 2 - 1] + $v[$n / 2]) / 2, 1) : null;
    }
    return ['index' => $out, 'years' => count($years), 'from' => min($years), 'to' => max($years)];
}

/** HTML cho bot: tiêu đề, mô tả, các bảng giá. $li: 0 = vi, 1 = en, 2 = zh. */
function vneAgriSsr(int $li, string $today, string $marketUrl): array {
    $d = vneGetAgriPrices(false);
    $k = ['vi', 'en', 'zh'][$li];
    $L = static fn(string $vi, string $en, string $zh) => [$vi, $en, $zh][$li];
    $esc = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
    $num = static fn($v, int $dec = 0) => $li === 0 ? number_format((float)$v, $dec, ',', '.') : number_format((float)$v, $dec, '.', ',');
    $day = static fn(string $iso) => $li === 0 ? implode('/', array_reverse(explode('-', $iso))) : $iso;
    $pct = static fn($v) => $v === null ? '—' : ($v > 0 ? '+' : '') . $num($v, 1) . '%';
    $by = [];
    foreach ($d['items'] as $it) $by[$it['group']][] = $it;
    $avg = static fn(string $g) => empty($by[$g]) ? 0 : array_sum(array_column($by[$g], 'price')) / count($by[$g]);
    $coffee = $avg('coffee');
    $pepper = $avg('pepper');
    $durian = null;
    foreach ($by['fruit'] ?? [] as $it) if ($it['product'] === 'sau-rieng-ri6-loai-dep' && $durian === null) $durian = $it;
    $h1 = $L('Giá nông sản hôm nay ', 'Vietnam Farm Prices Today ', '今日越南农产品价格 ') . $today;
    $title = $h1 . $L(': cà phê, hồ tiêu, lúa gạo, sầu riêng', ': coffee, pepper, rice, durian', '：咖啡、胡椒、大米、榴莲') . ' | VNEconomics';
    $bits = [];
    if ($coffee) $bits[] = $L('cà phê ', 'coffee ', '咖啡 ') . $num($coffee) . $L(' đ/kg', ' VND/kg', ' 越南盾/公斤');
    if ($pepper) $bits[] = $L('hồ tiêu ', 'pepper ', '胡椒 ') . $num($pepper) . $L(' đ/kg', ' VND/kg', ' 越南盾/公斤');
    if ($durian) $bits[] = $L('sầu riêng Ri6 ', 'Ri6 durian ', 'Ri6 榴莲 ') . $num($durian['price']) . $L(' đ/kg', ' VND/kg', ' 越南盾/公斤');
    $desc = ($bits ? $L('Giá nông sản ', 'Farm prices ', '农产品价格 ') . $today . ($li === 2 ? '：' : ': ') . implode($li === 2 ? '，' : ', ', $bits) . ($li === 2 ? '。' : '. ') : '')
        . $L('Giá cà phê, hồ tiêu theo tỉnh, lúa gạo, trái cây, rau củ, biểu đồ nhiều năm và so với giá thế giới.', 'Coffee and pepper by province, paddy and rice, fruit and vegetables, multi-year charts and world price comparison.', '各省咖啡与胡椒价格、稻谷与大米、水果蔬菜、多年走势及国际价格对比。');
    $caps = [
        'coffee' => $L('Giá cà phê theo tỉnh', 'Coffee by province', '各省咖啡价格'), 'pepper' => $L('Giá hồ tiêu theo tỉnh', 'Pepper by province', '各省胡椒价格'),
        'paddy' => $L('Giá lúa Đồng bằng sông Cửu Long', 'Mekong Delta paddy', '湄公河三角洲稻谷'), 'riceExport' => $L('Gạo 5% tấm xuất khẩu', 'Export rice, 5% broken', '出口大米 5% 碎'),
        'fruit' => $L('Giá trái cây', 'Fruit prices', '水果价格'), 'veg' => $L('Giá rau củ', 'Vegetable prices', '蔬菜价格'),
    ];
    $html = '<section><h1>' . $esc($h1) . '</h1><p>' . $esc($desc) . '</p>';
    foreach ($caps as $g => $cap) {
        if (empty($by[$g])) continue;
        $unit = $by[$g][0]['currency'] === 'USD' ? $L('USD/tấn', 'USD/tonne', '美元/吨') : $L('đ/kg', 'VND/kg', '越南盾/公斤');
        $html .= '<table><caption>' . $esc($cap . ' (' . $unit . ')') . '</caption><thead><tr><th>' . $esc($L('Mặt hàng', 'Product', '品种')) . '</th><th>' . $esc($L('Nơi', 'Place', '地区')) . '</th><th>' . $esc($L('Giá', 'Price', '价格'))
            . '</th><th>' . $esc($L('1 tháng', '1 month', '1 个月')) . '</th><th>' . $esc($L('Ngày', 'Date', '日期')) . '</th></tr></thead><tbody>';
        foreach ($by[$g] as $it) {
            $st = $it['stageLabel'][$k] !== '' ? ' (' . $it['stageLabel'][$k] . ')' : '';
            $html .= '<tr><td>' . $esc($it['name'][$k] . $st) . '</td><td>' . $esc($it['region'][$k]) . '</td><td>' . $num($it['price']) . '</td><td>' . $pct($it['ch1m']) . '</td><td>' . $esc($day($it['date'])) . '</td></tr>';
        }
        $html .= '</tbody></table>';
    }
    $html .= '<p>' . $esc($L('Nguồn: Bộ Nông nghiệp và Môi trường, Hiệp hội Lương thực Việt Nam, chocaphe.vn, giatieu.com.', 'Sources: Ministry of Agriculture and Environment, Vietnam Food Association, chocaphe.vn, giatieu.com.', '来源：越南农业与环境部、越南粮食协会、chocaphe.vn、giatieu.com。')) . '</p>'
        . '<p><a href="' . $esc($marketUrl) . '">' . $esc($L('← Quay về Tổng quan Thị trường VNEconomics', '← Back to Market Hub', '← 返回市场全景')) . '</a></p></section>';
    return ['h1' => $h1, 'title' => $title, 'desc' => $desc, 'html' => $html];
}
