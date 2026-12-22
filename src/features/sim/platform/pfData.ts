/**
 * Số liệu và bộ tham số mẫu cho Phòng Thí nghiệm Kinh tế nền tảng.
 * MARKET_* là số công bố, viết tay kèm nguồn: cập nhật khi có báo cáo quý mới. *_PRESETS là tham số minh họa.
 */
import type { RideParams, SideParams, TakeParams } from './pfModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const DATA_UPDATED = '12/2026';

export interface MarketSnapshot {
  id: 'ecom' | 'ecom2025' | 'ride';
  name: Tri;
  period: string;
  rows: { name: string; share: number }[];
  note: Tri;
  source: string;
  url: string;
}

export const MARKETS: MarketSnapshot[] = [
  {
    id: 'ecom',
    name: T('Sàn thương mại điện tử', 'E-commerce marketplaces', '电商平台'),
    period: 'Q3/2026',
    rows: [
      { name: 'Shopee', share: 50.6 },
      { name: 'TikTok Shop', share: 47.7 },
      { name: 'Lazada + Tiki', share: 1.7 },
    ],
    note: T(
      'Thị phần theo GMV của 4 sàn, tổng 146.900 tỷ đồng. Lazada và Tiki là phần còn lại, tính từ hai số đầu.',
      'Share of four-platform GMV, 146.9 trillion VND in total. Lazada and Tiki are the remainder after the first two.',
      '按四大平台 GMV 计算的份额，总额 146.9 万亿越南盾。Lazada 与 Tiki 为前两者之外的剩余部分。',
    ),
    source: 'YouNet ECI (CafeBiz, 15/11/2026)',
    url: 'https://cafebiz.vn/cuoc-dua-shopee-va-tiktok-shop-khoang-cach-ngay-cang-mong-manh-176261116103030759.chn',
  },
  {
    id: 'ecom2025',
    name: T('Sàn thương mại điện tử', 'E-commerce marketplaces', '电商平台'),
    period: '2025',
    rows: [
      { name: 'Shopee', share: 57.5 },
      { name: 'TikTok Shop', share: 39.6 },
      { name: 'Lazada + Tiki', share: 2.9 },
    ],
    note: T('Cả năm 2025, tổng khoảng 458.160 tỷ đồng.', 'Full year 2025, about 458.2 trillion VND in total.', '2025 年全年，总额约 458.2 万亿越南盾。'),
    source: 'YouNet ECI (CafeBiz, 15/11/2026)',
    url: 'https://cafebiz.vn/cuoc-dua-shopee-va-tiktok-shop-khoang-cach-ngay-cang-mong-manh-176261116103030759.chn',
  },
  {
    id: 'ride',
    name: T('Gọi xe 4 bánh', 'Four-wheel ride-hailing', '四轮网约车'),
    period: 'Q1/2026',
    rows: [
      { name: 'Xanh SM', share: 54.51 },
      { name: 'Grab', share: 40.92 },
      { name: 'be', share: 4.57 },
    ],
    note: T(
      'Ước tính của Mordor Intelligence theo GMV. Grab và Be Group đều từng công khai nói họ không cung cấp số liệu cho đơn vị này, nên hãy xem là ước tính còn tranh cãi.',
      'Mordor Intelligence estimate by GMV. Grab and Be Group have both publicly said they never supplied data to the firm, so treat it as a disputed estimate.',
      'Mordor Intelligence 按 GMV 的估算。Grab 与 Be Group 均公开表示从未向其提供数据，因此应视为有争议的估算。',
    ),
    source: 'Mordor Intelligence (Người Đưa Tin, 24/04/2026)',
    url: 'https://www.nguoiduatin.vn/green-sm-chiem-gan-55-thi-phan-taxi-cong-nghe-viet-nam-trong-quy-i-2026-204260424121128473.htm',
  },
];

/** Chia tiền cuốc xe theo công bố của be, 9/2026 (Vietbao). Đơn vị: % tiền khách trả. */
export const BE_SPLIT = {
  rows: [
    { city: T('Hà Nội', 'Hanoi', '河内'), driver: 63.6, app: 30.3, tax: 6.1 },
    { city: T('TP.HCM', 'Ho Chi Minh City', '胡志明市'), driver: 69.4, app: 23.9, tax: 6.7 },
  ],
  source: 'Vietbao, 22/09/2026',
  url: 'https://vietbao.vn/cac-ung-dung-goi-xe-tai-viet-nam-dang-chia-tien-cho-tai-xe-nhu-the-nao-608206.html',
};

export type PlatformKind = 'market' | 'ride' | 'card' | 'ads' | 'game';

export interface TwoSidedPreset {
  id: PlatformKind;
  name: Tri;
  side1: Tri;
  side2: Tri;
  A: SideParams;
  B: SideParams;
  note: Tri;
}

export const TWO_SIDED_PRESETS: TwoSidedPreset[] = [
  {
    id: 'market',
    name: T('Sàn bán hàng', 'Marketplace', '电商平台'),
    side1: T('Người mua', 'Buyers', '买家'),
    side2: T('Người bán', 'Sellers', '卖家'),
    A: { v: 20, s: 100, a: 60, f: 10 },
    B: { v: 60, s: 120, a: 110, f: 15 },
    note: T('Người bán rất cần người mua, nên người mua gần như được dùng miễn phí.', 'Sellers badly need buyers, so buyers join almost for free.', '卖家非常需要买家，因此买家几乎免费加入。'),
  },
  {
    id: 'ride',
    name: T('Gọi xe', 'Ride-hailing', '网约车'),
    side1: T('Khách đi xe', 'Riders', '乘客'),
    side2: T('Tài xế', 'Drivers', '司机'),
    A: { v: 55, s: 110, a: 80, f: 20 },
    B: { v: 25, s: 90, a: 90, f: 20 },
    note: T('Hai phía cần nhau gần như ngang nhau, nên giá hai bên khá cân.', 'Both sides need each other about equally, so prices are fairly balanced.', '双方对彼此的需要大致相当，因此两边价格较为均衡。'),
  },
  {
    id: 'card',
    name: T('Thẻ thanh toán', 'Payment cards', '支付卡'),
    side1: T('Chủ thẻ', 'Cardholders', '持卡人'),
    side2: T('Cửa hàng', 'Merchants', '商户'),
    A: { v: 25, s: 70, a: 30, f: 12 },
    B: { v: 20, s: 90, a: 90, f: 6 },
    note: T('Chủ thẻ nhạy giá nên được hoàn tiền, cửa hàng trả phí quẹt thẻ.', 'Cardholders are price-sensitive and get cashback; merchants pay the swipe fee.', '持卡人对价格敏感，因而享受返现；商户支付刷卡费。'),
  },
  {
    id: 'ads',
    name: T('Mạng xã hội có quảng cáo', 'Ad-funded social network', '广告型社交网络'),
    side1: T('Người dùng', 'Users', '用户'),
    side2: T('Nhà quảng cáo', 'Advertisers', '广告主'),
    A: { v: 40, s: 90, a: -15, f: 8 },
    B: { v: 15, s: 100, a: 170, f: 5 },
    note: T('Người dùng khó chịu với quảng cáo (tác động âm), nên phải được trả bằng nội dung miễn phí.', 'Users dislike ads (a negative effect), so they are paid with free content.', '用户讨厌广告（负效应），因此要用免费内容来补偿。'),
  },
  {
    id: 'game',
    name: T('Máy chơi game', 'Game console', '游戏主机'),
    side1: T('Người chơi', 'Players', '玩家'),
    side2: T('Hãng làm game', 'Game studios', '游戏开发商'),
    A: { v: 70, s: 80, a: 50, f: 60 },
    B: { v: 40, s: 120, a: 100, f: 5 },
    note: T('Máy bán dưới giá vốn, tiền lãi đến từ phí bản quyền trên mỗi game.', 'Consoles sell below cost; the margin comes from royalties on each game.', '主机低于成本销售，利润来自每款游戏的版税。'),
  },
];

export const RIDE_PRESETS: { id: 'normal' | 'rush' | 'rain'; name: Tri; p: Pick<RideParams, 'drivers' | 'potential'> }[] = [
  { id: 'normal', name: T('Giờ thường', 'Normal hour', '平峰'), p: { drivers: 1000, potential: 3600 } },
  { id: 'rush', name: T('Giờ tan tầm', 'Rush hour', '晚高峰'), p: { drivers: 1100, potential: 6000 } },
  { id: 'rain', name: T('Mưa lớn giờ tan tầm', 'Heavy rain at rush hour', '晚高峰暴雨'), p: { drivers: 850, potential: 7500 } },
];

export const TAKE_PRESETS: { id: string; name: Tri; p: TakeParams }[] = [
  { id: 'goods', name: T('Bán hàng online', 'Online retail', '在线零售'), p: { demandElasticity: 6, supplyElasticity: 5, repeat: 0.15, protection: 22, cost: 4 } },
  { id: 'ride', name: T('Gọi xe', 'Ride-hailing', '网约车'), p: { demandElasticity: 4, supplyElasticity: 5, repeat: 0.05, protection: 25, cost: 5 } },
  { id: 'service', name: T('Gia sư, giúp việc, sửa nhà', 'Tutors, cleaners, repairs', '家教、家政、维修'), p: { demandElasticity: 4, supplyElasticity: 4, repeat: 0.8, protection: 12, cost: 4 } },
  { id: 'stay', name: T('Đặt phòng', 'Room booking', '订房'), p: { demandElasticity: 5, supplyElasticity: 4, repeat: 0.25, protection: 15, cost: 4 } },
];
