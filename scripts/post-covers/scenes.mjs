/**
 * Hình vẽ phẳng cho ảnh bìa bài viết (1600 x 900). Không có chữ trong hình để dùng chung cho VI, EN, ZH.
 * SCENES: một hình riêng cho từng bài cũ chưa có ảnh. PILLAR_SCENES: hình dự phòng theo chuyên mục, mỗi hình 3 bảng màu.
 */
const BASE = { bg: '#F3EDE4', soft: '#A9C8C5', dark: '#16364A', main: '#238A84', warm: '#E5AB4C', hot: '#D2654B', white: '#FFFFFF' };
export const PALETTES = [
  BASE,
  { ...BASE, bg: '#E4EEF4', soft: '#A8C4DA', dark: '#1B2F55', main: '#2F6FB0', warm: '#EDB458', hot: '#D9694F' },
  { ...BASE, bg: '#F6E9DC', soft: '#E3BFA2', dark: '#3A2B45', main: '#B5563F', warm: '#E8B04F', hot: '#2B7F79' },
];

const r = (x, y, w, h, f, rx = 0, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${a}/>`;
const c = (x, y, R, f, a = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${a}/>`;
const p = (d, f, a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
const l = (d, s, w = 10, a = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
const g = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
const lines = (x, y, widths, f, gap = 34, h = 12) => widths.map((w, i) => r(x, y + i * gap, w, h, f, h / 2)).join('');
const star = (x, y, R, f) => p(Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5; const k = i % 2 ? R * 0.42 : R;
  return `${i ? 'L' : 'M'}${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
}).join('') + 'Z', f);
const tree = (C, x, y, s = 1, f = C.main) => g(x, y, r(-9, -70, 18, 70, C.dark) + p('M0 -300 L85 -150 H45 L105 -50 H-105 L-45 -150 H-85Z', f), s);
const round = (C, x, y, s = 1, f = C.main) => g(x, y, r(-10, -120, 20, 120, C.dark) + c(0, -180, 90, f) + c(-55, -140, 55, f) + c(58, -140, 55, f), s);
const sprout = (C, x, y, s = 1) => g(x, y, l('M0 0 V-90', C.dark, 12) + p('M0 -70 C-80 -70 -100 -130 -100 -160 C-40 -160 0 -130 0 -70Z', C.main) + p('M0 -90 C70 -90 95 -150 95 -185 C35 -185 0 -150 0 -90Z', C.warm), s);
const cube = (C, x, y, s = 1, f = C.main) => g(x, y, p('M0 -100 L90 -50 L0 0 L-90 -50Z', C.white) + p('M-90 -50 L0 0 V105 L-90 55Z', f) + p('M90 -50 L0 0 V105 L90 55Z', C.dark), s);
const page = (C, w, h, inner = '', f = C.white) => r(14, 16, w, h, C.dark, 14, 'opacity=".16"') + r(0, 0, w, h, f, 14) + inner;
const tick = (x, y, s, col, w = 14) => l(`M${x - s} ${y} L${x - s * 0.2} ${y + s * 0.75} L${x + s} ${y - s * 0.7}`, col, w);
const coin = (C, x, y, R = 60) => c(x, y, R, C.warm) + c(x, y, R * 0.72, 'none', `stroke="${C.white}" stroke-width="${R * 0.1}"`) + p(`M${x} ${y - R * 0.38} L${x + R * 0.3} ${y} L${x} ${y + R * 0.38} L${x - R * 0.3} ${y}Z`, C.white);
const journal = (C, x, y, f, inner = '', rot = 0) => g(x, y, r(14, 16, 290, 390, C.dark, 10, 'opacity=".16"') + r(0, 0, 290, 390, f, 10) + r(0, 0, 30, 390, C.dark, 10, 'opacity=".28"') + r(62, 44, 190, 46, C.white, 6) + inner, 1, rot);
const ground = (C, y, f = C.main) => r(0, y, 1600, 900 - y, f);
const sun = (C, x = 1240, y = 230, R = 120) => c(x, y, R, C.warm);
const arrow = (x1, y1, x2, y2, col, w = 12) => {
  const a = Math.atan2(y2 - y1, x2 - x1); const k = 34; const q = (t) => `${(x2 - k * Math.cos(a + t)).toFixed(1)} ${(y2 - k * Math.sin(a + t)).toFixed(1)}`;
  return l(`M${x1} ${y1} L${x2} ${y2}`, col, w) + l(`M${q(0.55)} L${x2} ${y2} L${q(-0.55)}`, col, w);
};
const warn = (C, x, y, s = 1) => g(x, y, p('M0 -70 L78 62 H-78Z', C.hot, `stroke="${C.hot}" stroke-width="20" stroke-linejoin="round"`) + r(-8, -30, 16, 54, C.white, 8) + c(0, 45, 10, C.white), s);
const chip = (C, x, y, s = 1) => g(x, y, [-90, -30, 30, 90].map((o) => l(`M${o} -230 V230 M-230 ${o} H230`, C.dark, 12)).join('') + r(-165, -165, 330, 330, C.dark, 34) + r(-105, -105, 210, 210, C.main, 22) + l('M-50 40 L0 -45 L50 40', C.white, 10) + [[-50, 40], [0, -45], [50, 40]].map(([a, b]) => c(a, b, 20, C.warm)).join(''), s);
const city = (C, x, y, col, hs, w = 92) => hs.map((h, i) => r(x + i * (w + 14), y - h, w, h, col)).join('');
const newspaper = (C, x, y, inner) => g(x, y, page(C, 620, 560, r(44, 44, 532, 54, C.dark, 6) + r(44, 122, 532, 8, C.soft) + inner + lines(44, 420, [250, 250, 200], C.soft) + lines(326, 420, [250, 220, 250], C.soft)));
const candles = (C, x, y, d, w = 34, gap = 58) => d.map(([o, k, hi, lo], i) => { const f = k > o ? C.main : C.hot; const X = x + i * gap; return l(`M${X + w / 2} ${y - hi} V${y - lo}`, f, 6) + r(X, y - Math.max(o, k), w, Math.abs(k - o), f, 4); }).join('');

export const SCENES = {
  'hay-tro-thanh-dai-su-trong-rung-cung-blocktree-chua-lanh-dat-me': (C) =>
    sun(C, 1290, 210, 100) + c(800, 980, 520, C.soft) + c(800, 1000, 480, C.main) +
    p('M470 760 C540 660 660 690 700 750 C740 820 620 850 560 900 H420Z', C.soft) + p('M880 640 C980 600 1080 660 1120 740 C1060 800 980 760 930 800 C880 780 840 700 880 640Z', C.soft) +
    round(C, 800, 535, 1.45, C.dark) + tree(C, 545, 610, 0.72, C.dark) + tree(C, 1050, 600, 0.78, C.dark) + sprout(C, 390, 705, 0.85) + sprout(C, 1205, 705, 0.85) + sprout(C, 660, 560, 0.55) + sprout(C, 940, 560, 0.55),
  'du-lich-sinh-thai-quyen-gop-trong-rung-ung-dung-blockchain-trong-cong-cuoc-chong-bien-doi-khi-hau': (C) =>
    sun(C, 1080, 230, 115) + p('M0 620 L330 240 L620 560 L860 330 L1200 620 L1600 430 V900 H0Z', C.soft) + p('M330 240 L250 332 L330 380 L405 322Z', C.white) + ground(C, 610) +
    p('M700 610 C660 700 980 720 760 900 H1120 C1160 760 880 700 790 610Z', C.bg) +
    [[150, 700, 0.9], [330, 660, 0.7], [500, 720, 0.95], [1050, 660, 0.7], [1230, 720, 1]].map(([x, y, s]) => tree(C, x, y, s, C.dark)).join('') +
    l('M240 800 L460 800 M1040 800 L1230 800', C.warm, 10, 'stroke-dasharray="2 24"') + [[190, 780], [520, 780], [1010, 780], [1290, 780]].map(([x, y]) => cube({ ...C, main: C.warm }, x, y, 0.55, C.warm)).join(''),
  'dien-dat-mot-bieu-do-thong-ke-trong-van-ban-khoa-hoc': (C) =>
    r(0, 0, 560, 900, C.main) + g(300, 90, page(C, 640, 720, lines(60, 60, [380, 520], C.soft) + r(60, 160, 520, 340, C.bg, 8) + l('M110 200 V450 H545', C.dark, 8) + [90, 150, 120, 205].map((h, i) => r(150 + i * 98, 446 - h, 58, h, i === 3 ? C.warm : C.main)).join('') + lines(60, 536, [520, 500, 520, 300], C.soft))) +
    c(773, 420, 105, 'none', `stroke="${C.hot}" stroke-width="12"`) + l('M875 390 L1010 330', C.hot, 12) + r(1010, 190, 430, 250, C.dark, 26) + lines(1056, 246, [330, 280, 330, 190], C.white, 42, 14) +
    g(1130, 700, r(0, -26, 270, 52, C.warm) + p('M0 -26 L-74 0 L0 26Z', C.white) + p('M-74 0 L-48 -9 V9Z', C.dark) + r(270, -26, 46, 52, C.hot, 10), 1, -28),
  'mot-chut-lich-su-randomization': (C) => {
    const f = [0, 1, 2, 1, 0, 2, 0, 1, 2, 2, 1, 0, 1, 0, 2, 0, 2, 1, 1, 2]; const col = [C.main, C.warm, C.soft];
    return sun(C, 1300, 190, 95) + p('M0 330 C400 240 900 350 1600 270 V900 H0Z', C.soft) + g(130, 380, f.map((k, i) => { const x = (i % 5) * 172, y = Math.floor(i / 5) * 118; return r(x, y, 158, 104, col[k], 8, `stroke="${C.white}" stroke-width="6"`) + [36, 79, 122].map((o) => l(`M${x + o} ${y + 78} v-46`, C.dark, 7) + l(`M${x + o - 14} ${y + 38} l14 16 l14 -16`, C.dark, 6)).join(''); }).join('')) +
      g(1230, 560, g(0, 0, r(-120, -120, 240, 240, C.dark, 38) + [[-58, -58], [58, 58], [0, 0], [-58, 58], [58, -58]].map(([x, y]) => c(x, y, 20, C.white)).join(''), 1, -12)) + g(1090, 760, g(0, 0, r(-72, -72, 144, 144, C.hot, 24) + [[-32, -32], [32, 32]].map(([x, y]) => c(x, y, 14, C.white)).join(''), 1, 14));
  },
  'hai-sai-sot-pho-bien-trong-nghien-cuu-y-khoa': (C) =>
    r(800, 0, 800, 900, C.main) + g(130, 170, page(C, 560, 540, l('M80 70 V450 H500', C.dark, 8) + [[150, 210], [205, 300], [260, 250], [320, 380]].map(([a, b]) => l(`M150 ${a} L430 ${b}`, C.main, 8) + c(150, a, 17, C.main) + c(430, b, 17, C.warm)).join(''))) +
    g(890, 170, page(C, 560, 540, l('M60 450 H500', C.dark, 8) + p('M70 446 C190 446 190 110 280 110 C370 110 370 446 490 446Z', C.soft) + [190, 280, 370].map((x) => l(`M${x} 80 V446`, C.hot, 8, 'stroke-dasharray="18 18"')).join(''))) + warn(C, 660, 180) + warn(C, 1420, 180),
  'van-nan-tap-san-khoa-hoc-dom': (C) =>
    r(0, 610, 1600, 290, C.main) + p('M0 610 q50 -34 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V660 H0Z', C.main) +
    journal(C, 190, 270, C.dark, lines(62, 130, [190, 150], C.soft) + c(155, 285, 58, C.main) + tick(155, 285, 28, C.white)) + journal(C, 520, 270, C.main, lines(62, 130, [190, 150], C.bg) + c(155, 285, 58, C.dark) + tick(155, 285, 28, C.white)) +
    l('M1085 0 V190', C.dark, 8) + c(1085, 205, 18, 'none', `stroke="${C.dark}" stroke-width="10"`) + journal(C, 940, 290, C.hot, lines(62, 130, [190, 150], C.white) + l('M115 245 L195 325 M195 245 L115 325', C.white, 18), 0) + l('M1085 222 V400 C1085 500 1210 500 1210 400 L1178 432', C.dark, 14) + r(0, 700, 1600, 200, C.dark, 0, 'opacity=".22"'),
  'tai-sao-cong-bo-tren-tap-san-dom': (C) =>
    sun(C, 1090, 190, 85) + ground(C, 520, C.soft) + p('M650 900 C680 740 620 640 180 520 H330 C700 600 780 660 800 720 C820 660 900 600 1270 520 H1420 C980 640 920 740 950 900Z', C.white) +
    r(786, 300, 28, 400, C.dark) + p('M800 330 H590 L530 375 L590 420 H800Z', C.main) + p('M800 445 H1010 L1070 490 L1010 535 H800Z', C.hot) + tick(680, 372, 24, C.white) + l('M890 465 l50 50 m0 -50 l-50 50', C.white, 13) +
    g(110, 235, r(0, 60, 220, 225, C.main) + p('M-20 60 L110 -30 L240 60Z', C.dark) + [30, 90, 150].map((x) => r(x, 100, 40, 185, C.bg)).join('')) +
    g(1270, 275, r(0, 0, 230, 160, C.white, 12, `stroke="${C.dark}" stroke-width="10"`) + l('M10 15 L115 95 L220 15', C.dark, 10)) + coin(C, 1290, 465, 46) + coin(C, 1375, 485, 40) + coin(C, 1450, 460, 46),
  'co-the-sai-lam-neu-xet-cong-nhan-giao-su-dua-vao-scopus-pubmed': (C) =>
    c(800, 450, 390, C.soft) + r(782, 210, 36, 520, C.dark) + r(620, 720, 360, 40, C.dark, 14) + g(800, 230, r(-430, -14, 860, 28, C.dark, 14), 1, -9) + c(800, 230, 36, C.warm) +
    l('M385 300 L265 540 M385 300 L505 540', C.dark, 7) + p('M235 540 H535 C520 630 250 630 235 540Z', C.main) + l('M1215 165 L1095 400 M1215 165 L1335 400', C.dark, 7) + p('M1065 400 H1365 C1350 490 1080 490 1065 400Z', C.main) +
    [0, 1, 2, 3, 4, 5, 6].map((i) => r(300 + (i % 2) * 14, 508 - i * 30, 170, 24, i % 3 ? C.white : C.warm, 4, `stroke="${C.dark}" stroke-width="4"`)).join('') +
    g(1215, 325, p('M0 -70 L125 -15 L0 40 L-125 -15Z', C.dark) + p('M-65 15 V55 C-30 80 30 80 65 55 V15 L0 45Z', C.hot) + l('M108 -10 V50', C.warm, 8) + c(108, 58, 12, C.warm)),
  'tro-chuyen-dau-tuan-dang-bai-tren-tap-san-dom-va-dao-duc-cong-bo': (C) =>
    ground(C, 700) + p('M210 170 H690 a40 40 0 0 1 40 40 V470 a40 40 0 0 1 -40 40 H420 L320 610 V510 H210 a40 40 0 0 1 -40 -40 V210 a40 40 0 0 1 40 -40Z', C.dark) + lines(240, 240, [400, 340, 400, 250], C.soft, 58, 18) +
    p('M910 230 H1390 a40 40 0 0 1 40 40 V530 a40 40 0 0 1 -40 40 H1300 V670 L1200 570 H910 a40 40 0 0 1 -40 -40 V270 a40 40 0 0 1 40 -40Z', C.white) + p('M1150 280 L1250 315 V400 C1250 470 1195 505 1150 525 C1105 505 1050 470 1050 400 V315Z', C.main) + tick(1150, 398, 42, C.white, 18) +
    g(800, 640, r(-46, -160, 92, 190, C.hot, 46) + l('M-80 -40 V-20 a80 80 0 0 0 160 0 V-40 M0 62 V150 M-70 150 H70', C.dark, 14) + l('M-22 -100 H22 M-22 -65 H22', C.white, 8)),
  'mo-hinh-do-luong-chat-luong-dich-vu-website-godwin-j-udo-va-cong-su-2008': (C) =>
    r(0, 0, 1600, 900, C.main) + g(190, 140, page(C, 960, 610, r(0, 0, 960, 74, C.dark, 14) + [0, 1, 2].map((i) => c(48 + i * 42, 37, 12, [C.hot, C.warm, C.soft][i])).join('') + r(190, 20, 620, 34, C.white, 17, 'opacity=".25"') + [0, 1, 2, 3, 4].map((i) => star(130 + i * 82, 190, 36, i < 4 ? C.warm : C.soft)).join('') + lines(95, 270, [380, 330], C.soft, 40, 14) +
      [300, 230, 340].map((w, i) => r(95, 380 + i * 56, 380, 24, C.bg, 12) + r(95, 380 + i * 56, w, 24, [C.main, C.warm, C.hot][i], 12)).join('') + g(0, 90, l('M570 400 A130 130 0 0 1 830 400', C.bg, 44) + l('M570 400 A130 130 0 0 1 778 298', C.warm, 44) + l('M700 400 L755 320', C.dark, 14) + c(700, 400, 20, C.dark)))) +
    g(1290, 330, c(0, 0, 150, C.warm) + l('M-85 -60 H-55 L-30 40 H60 L82 -30 H-46', C.dark, 15) + c(-18, 78, 15, C.dark) + c(48, 78, 15, C.dark)),
  'mo-hinh-y-dinh-mua-hang-noi-nguyen-dinh-tho-2008': (C) =>
    r(0, 0, 760, 900, C.soft) + [[190, 210], [190, 450], [190, 690]].map(([x, y], i) => arrow(x + 120, y, 430, 450 + (i - 1) * 45, C.dark, 10) + r(x - 110, y - 60, 220, 120, [C.main, C.white, C.warm][i], 24) + lines(x - 65, y - 18, [130, 90], [C.white, C.soft, C.white][i], 30, 12)).join('') + c(530, 450, 88, C.dark) + tick(530, 448, 34, C.white, 16) + arrow(640, 450, 830, 450, C.dark, 14) +
    r(985, 290, 90, 230, C.main, 16) + r(1005, 240, 50, 60, C.dark, 8) + r(1100, 330, 150, 190, C.warm, 10) + c(1175, 420, 38, C.white) + r(1280, 360, 96, 160, C.hot, 18) + r(1272, 330, 112, 40, C.dark, 10) + r(1296, 410, 64, 60, C.white, 8) +
    l('M950 520 C950 210 1390 210 1390 520', C.dark, 16) + p('M880 500 H1460 L1400 780 H940Z', C.dark) + [960, 1060, 1160, 1260, 1360].map((x) => r(x, 550, 24, 180, C.soft, 12)).join('') + g(1170, 640, c(0, 0, 92, '#D32F2F', `stroke="${C.white}" stroke-width="12"`) + star(0, 0, 58, '#FFD54A')),
  'what-is-a-crypto-address': (C) => {
    const q = '1110111100010110111011100000001010110101110110111'.split('');
    return r(0, 620, 1600, 280, C.main) + g(210, 250, r(0, 0, 560, 400, C.dark, 44) + r(0, 60, 560, 340, C.main, 44, `stroke="${C.dark}" stroke-width="14"`) + r(400, 180, 190, 110, C.warm, 55, `stroke="${C.dark}" stroke-width="14"`) + c(456, 235, 20, C.dark) + r(60, -50, 330, 90, C.white, 14, `stroke="${C.dark}" stroke-width="10"`) + lines(90, -18, [230], C.soft)) +
      g(980, 170, page(C, 400, 400, q.map((v, i) => (v === '1' ? r(39 + (i % 7) * 46, 39 + Math.floor(i / 7) * 46, 46, 46, C.dark) : '')).join('') + [[39, 39], [269, 39], [39, 269]].map(([x, y]) => r(x - 6, y - 6, 106, 106, C.white) + r(x, y, 92, 92, C.dark, 8) + r(x + 18, y + 18, 56, 56, C.white) + r(x + 30, y + 30, 32, 32, C.hot)).join(''))) +
      g(900, 760, c(0, 0, 70, C.warm) + c(-8, 0, 26, C.main) + r(60, -16, 330, 32, C.warm, 8) + r(300, 10, 30, 56, C.warm, 4) + r(350, 10, 30, 42, C.warm, 4));
  },
};

export const PILLAR_SCENES = {
  'kinh-te-so': (C) =>
    sun(C, 1270, 220, 110) + city(C, 40, 690, C.soft, [260, 390, 320, 460, 300, 380, 440, 280, 400, 350, 430, 300, 380, 270, 330]) + ground(C, 690) + city(C, 120, 690, C.dark, [230, 330, 260]) + city(C, 1120, 690, C.dark, [280, 370, 230]) +
    g(610, 130, r(0, 0, 380, 660, C.dark, 48) + r(24, 24, 332, 612, C.white, 30) + r(60, 80, 260, 130, C.main, 18) + l('M90 170 L150 130 L205 155 L290 105', C.white, 12) + [0, 1, 2].map((i) => r(60, 245 + i * 100, 76, 76, [C.warm, C.hot, C.soft][i], 18) + lines(160, 262 + i * 100, [160, 110], C.soft, 30, 13)).join('') + r(110, 560, 160, 36, C.main, 18)),
  'blockchain-tai-san-so': (C) =>
    c(800, 440, 330, C.soft) + r(0, 720, 1600, 180, C.main) + l('M330 480 L560 390 M640 390 L790 480 M850 480 L1010 390 M1080 390 L1280 480', C.warm, 20) + cube(C, 260, 510, 1.35) + cube({ ...C, main: C.warm }, 590, 380, 1.35, C.warm) + cube(C, 820, 520, 1.6, C.hot) + cube({ ...C, main: C.warm }, 1050, 370, 1.35, C.warm) + cube(C, 1340, 510, 1.35),
  'ai-cong-nghe': (C) => r(0, 0, 1600, 900, C.dark) + c(800, 450, 380, C.main, 'opacity=".45"') + [[250, 200], [200, 460], [270, 710], [1350, 200], [1400, 450], [1310, 700]].map(([x, y], i) => l(`M${x} ${y} H${x < 800 ? 460 : 1140} L800 450`, C.soft, 8) + c(x, y, 46, [C.warm, C.hot, C.main][i % 3]) + c(x, y, 18, C.white)).join('') + chip({ ...C, dark: C.bg === '#F3EDE4' ? '#0B2333' : C.dark }, 800, 450, 1.15),
  'digital-marketing': (C) =>
    r(0, 690, 1600, 210, C.main) + g(520, 430, p('M-200 -80 L160 -240 V240 L-200 80Z', C.hot) + r(-290, -80, 100, 160, C.dark, 26) + r(160, -265, 44, 530, C.dark, 22) + p('M-170 90 L-90 118 L-60 260 H-140Z', C.dark), 1, -8) + [[780, 330, 880, 270], [800, 420, 920, 420], [780, 510, 880, 570]].map((a) => l(`M${a[0]} ${a[1]} L${a[2]} ${a[3]}`, C.warm, 18)).join('') +
    g(980, 230, page(C, 420, 460, l('M60 60 V390 H370', C.dark, 8) + [90, 150, 210, 280].map((h, i) => r(90 + i * 70, 386 - h, 46, h, [C.soft, C.main, C.warm, C.hot][i], 4)).join('') + arrow(90, 250, 330, 60, C.dark, 10))),
  'nghien-cuu-khoa-hoc': (C) =>
    r(0, 700, 1600, 200, C.main) + c(520, 390, 290, C.soft) + g(520, 420, g(0, -60, r(-46, -210, 92, 250, C.dark, 14) + r(-30, -260, 60, 60, C.warm, 8) + r(-28, 40, 56, 50, C.warm, 6), 1, 24) + l('M90 -120 C230 -60 230 170 90 220', C.dark, 40) + r(-190, 130, 240, 26, C.dark, 10) + r(-190, 215, 400, 65, C.dark, 20)) +
    g(930, 190, page(C, 470, 340, l('M60 50 V280 H420', C.dark, 8) + l('M80 262 C190 262 200 80 250 80 C300 80 310 262 415 262', C.main, 12) + [[130, 200], [190, 235], [330, 190], [380, 150]].map(([x, y]) => c(x, y, 13, C.warm)).join(''))) + [[930, 640, 470, C.dark], [960, 580, 400, C.hot], [945, 700, 480, C.warm]].map(([x, y, w, f]) => r(x, y, w, 60, f, 10) + r(x + 40, y + 14, 22, 32, C.white, 4)).join(''),
  'tin-kinh-te-viet-nam': (C) => r(0, 0, 1600, 900, C.main) + city(C, -30, 900, C.dark, [300, 430, 340, 520, 380], 110) + city(C, 1010, 900, C.dark, [420, 330, 540, 400, 470], 110) + newspaper(C, 490, 150, r(44, 160, 532, 230, C.bg, 8) + [60, 95, 80, 130, 160].map((h, i) => r(90 + i * 92, 380 - h, 56, h, i === 4 ? C.hot : C.main)).join('') + arrow(100, 290, 545, 180, C.warm, 12)),
  'tin-tai-san-so': (C) => r(0, 0, 1600, 900, C.dark) + candles({ ...C }, 30, 640, [[60, 150, 180, 20], [150, 90, 170, 60], [90, 220, 250, 70], [220, 180, 260, 140], [180, 300, 330, 150], [300, 240, 320, 200], [240, 380, 420, 220]]) + candles({ ...C }, 1160, 760, [[60, 190, 230, 20], [190, 130, 240, 100], [130, 300, 330, 110], [300, 260, 360, 210], [260, 420, 470, 240], [420, 360, 450, 320], [360, 520, 560, 330]]) + newspaper(C, 490, 150, r(44, 160, 532, 230, C.bg, 8) + coin(C, 200, 275, 85) + coin(C, 420, 275, 85) + arrow(275, 245, 350, 245, C.dark, 9) + arrow(350, 305, 275, 305, C.dark, 9)),
  'tin-tri-tue-nhan-tao': (C) => r(0, 0, 1600, 900, C.soft) + [[120, 160], [260, 420], [130, 700], [1480, 180], [1330, 440], [1440, 640]].map(([x, y], i) => l(`M${x} ${y} L800 430`, C.dark, 7) + c(x, y, 54, [C.main, C.warm, C.hot][i % 3]) + c(x, y, 20, C.white)).join('') + newspaper(C, 490, 150, r(44, 160, 532, 230, C.bg, 8) + chip(C, 310, 275, 0.46)),
};

export function svg(scene, palette, badge) {
  const C = PALETTES[palette];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${r(0, 0, 1600, 900, C.bg)}${scene(C)}`
    + `${r(1430, 730, 130, 130, '#FFFFFF', 24)}<image href="${badge}" x="1441" y="741" width="108" height="108"/></svg>`;
}
