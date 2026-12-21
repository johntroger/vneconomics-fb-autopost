/**
 * Dữ liệu tham chiếu của Phòng Thí nghiệm Marketing: biểu phí sàn TMĐT Việt Nam 2026 (viết tay, có nguồn và ngày),
 * nhãn các chiều của thí nghiệm Hillstrom, thông số đúng của các bộ dữ liệu mô phỏng có đáp án.
 * Biểu phí phải rà lại mỗi khi sàn công bố thay đổi (ghi trong FEE_UPDATED).
 */
import { rng, type HillCell, type HillDim, type JourneyChannel, type MmmChannelTruth } from './mkModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

/* ─────────────── Biểu phí sàn ─────────────── */

export type PlatformId = 'shopee' | 'tiktok' | 'lazada' | 'website';

export interface PlatformPreset {
  id: PlatformId;
  name: Tri;
  fixedPct: number;
  fixedRange: [number, number];
  transactionPct: number;
  serviceXtraPct: number;
  perOrderVnd: number;
  affiliatePct: number;
  note: Tri;
}

export const FEE_UPDATED = '12/2026';

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: 'shopee',
    name: { vi: 'Shopee (shop thường)', en: 'Shopee (regular shop)', zh: 'Shopee（普通店铺）' },
    fixedPct: 10,
    fixedRange: [1.5, 18],
    transactionPct: 6,
    serviceXtraPct: 4,
    perOrderVnd: 3000,
    affiliatePct: 0,
    note: {
      vi: 'Phí cố định 1,5–18% tùy ngành (từ 23/05/2026, đã gồm VAT; ví dụ điện thoại 2%, sắc đẹp 17%); phí xử lý giao dịch 6% (từ 01/05/2026); Voucher Xtra 4%, tối đa 50.000 ₫/sản phẩm; phí hạ tầng 3.000 ₫/đơn.',
      en: 'Fixed fee 1.5–18% by category (from 23 May 2026, VAT included; e.g. phones 2%, beauty 17%); 6% transaction fee (from 1 May 2026); Voucher Xtra 4%, capped at 50,000 VND per item; 3,000 VND infrastructure fee per order.',
      zh: '固定费按品类 1.5–18%（2026 年 5 月 23 日起，含增值税；如手机 2%、美妆 17%）；交易处理费 6%（2026 年 5 月 1 日起）；Voucher Xtra 4%，每件上限 50,000 越南盾；基础设施费每单 3,000 越南盾。',
    },
  },
  {
    id: 'tiktok',
    name: { vi: 'TikTok Shop', en: 'TikTok Shop', zh: 'TikTok Shop' },
    fixedPct: 9,
    fixedRange: [1, 17],
    transactionPct: 6,
    serviceXtraPct: 0,
    perOrderVnd: 3000,
    affiliatePct: 10,
    note: {
      vi: 'Hoa hồng nền tảng 1–17% tùy ngành (thời trang, làm đẹp 8–10%; điện tử 3–5%; mặc định 12,5%), phí giao dịch 6% (từ 09/05/2026), phí xử lý 3.000 ₫/đơn (từ 27/10/2025); hoa hồng affiliate do người bán đặt, thường 10–20%.',
      en: 'Platform commission 1–17% by category (fashion and beauty 8–10%, electronics 3–5%, default 12.5%), 6% transaction fee (from 9 May 2026), 3,000 VND processing fee per order (from 27 Oct 2025); affiliate commission set by the seller, usually 10–20%.',
      zh: '平台佣金按品类 1–17%（服饰、美妆 8–10%；电子 3–5%；默认 12.5%），交易费 6%（2026 年 5 月 9 日起），每单处理费 3,000 越南盾（2025 年 10 月 27 日起）；联盟佣金由卖家设定，通常 10–20%。',
    },
  },
  {
    id: 'lazada',
    name: { vi: 'Lazada (shop thường)', en: 'Lazada (regular shop)', zh: 'Lazada（普通店铺）' },
    fixedPct: 4,
    fixedRange: [3.3, 12],
    transactionPct: 4.903,
    serviceXtraPct: 0,
    perOrderVnd: 0,
    affiliatePct: 0,
    note: {
      vi: 'Phí cố định khoảng 3,3–4,4% với shop thường, 5–12% với LazMall; phí xử lý đơn 4,903% (gồm VAT, từ 01/07/2025).',
      en: 'Fixed fee about 3.3–4.4% for regular shops, 5–12% for LazMall; 4.903% order handling fee (VAT included, from 1 Jul 2025).',
      zh: '普通店铺固定费约 3.3–4.4%，LazMall 为 5–12%；订单处理费 4.903%（含增值税，2025 年 7 月 1 日起）。',
    },
  },
  {
    id: 'website',
    name: { vi: 'Website riêng', en: 'Own website', zh: '自有网站' },
    fixedPct: 0,
    fixedRange: [0, 5],
    transactionPct: 2,
    serviceXtraPct: 0,
    perOrderVnd: 0,
    affiliatePct: 0,
    note: {
      vi: 'Không có phí sàn; phí cổng thanh toán 2% là giả định để bạn sửa theo hợp đồng thật. Đổi lại phải tự kéo toàn bộ lượt truy cập.',
      en: 'No marketplace fee; the 2% payment-gateway fee is an assumption to edit to your real contract. In exchange you must bring all the traffic yourself.',
      zh: '没有平台费；2% 的支付网关费为假设值，请按实际合同修改。代价是全部流量都要自己获取。',
    },
  },
];

export const FEE_SOURCES: Tri = {
  vi: 'Biểu phí tổng hợp từ thông báo cho người bán và các bài cập nhật của GHN, Eimskip (đọc ngày 21/12/2026). Sàn đổi phí nhiều lần mỗi năm và khác nhau theo ngành hàng cấp 3: hãy đối chiếu Seller Center trước khi ra quyết định.',
  en: 'Fees compiled from seller notices and GHN and Eimskip updates (read 21 Dec 2026). Platforms change fees several times a year and by level-3 category: check Seller Center before deciding.',
  zh: '费率综合自平台卖家公告及 GHN、Eimskip 的更新文章（2026 年 12 月 21 日读取）。平台每年多次调整费率，且按三级类目而异：决策前请核对卖家中心。',
};

/* ─────────────── Thí nghiệm Hillstrom ─────────────── */

export const ARM_NAMES: Tri[] = [
  { vi: 'Không gửi email', en: 'No e-mail', zh: '不发邮件' },
  { vi: 'Email đồ nam', en: "Men's e-mail", zh: '男装邮件' },
  { vi: 'Email đồ nữ', en: "Women's e-mail", zh: '女装邮件' },
];

export const DIM_META: Record<HillDim, { name: Tri; levels: Tri[] }> = {
  recency: {
    name: { vi: 'Độ mới (lần mua cuối)', en: 'Recency (last purchase)', zh: '最近购买时间' },
    levels: [
      { vi: '1–2 tháng', en: '1–2 months', zh: '1–2 个月' },
      { vi: '3–5 tháng', en: '3–5 months', zh: '3–5 个月' },
      { vi: '6–9 tháng', en: '6–9 months', zh: '6–9 个月' },
      { vi: '10–12 tháng', en: '10–12 months', zh: '10–12 个月' },
    ],
  },
  history: {
    name: { vi: 'Chi tiêu năm qua', en: 'Spend last year', zh: '过去一年消费' },
    levels: ['$0–100', '$100–200', '$200–350', '$350–500', '$500–750', '$750–1.000', '$1.000+'].map((s) => ({ vi: s, en: s.replace('.', ','), zh: s.replace('.', ',') })),
  },
  channel: {
    name: { vi: 'Kênh mua năm qua', en: 'Purchase channel', zh: '购买渠道' },
    levels: [
      { vi: 'Điện thoại', en: 'Phone', zh: '电话' },
      { vi: 'Web', en: 'Web', zh: '网站' },
      { vi: 'Đa kênh', en: 'Multichannel', zh: '多渠道' },
    ],
  },
  zip: {
    name: { vi: 'Khu vực', en: 'Area', zh: '地区' },
    levels: [
      { vi: 'Đô thị', en: 'Urban', zh: '城市' },
      { vi: 'Ven đô', en: 'Suburban', zh: '郊区' },
      { vi: 'Nông thôn', en: 'Rural', zh: '农村' },
    ],
  },
  newbie: {
    name: { vi: 'Khách mới (12 tháng)', en: 'New customer (12 months)', zh: '新客户（12 个月）' },
    levels: [
      { vi: 'Khách cũ', en: 'Returning', zh: '老客户' },
      { vi: 'Khách mới', en: 'New', zh: '新客户' },
    ],
  },
  buyer: {
    name: { vi: 'Từng mua', en: 'Bought before', zh: '曾购买' },
    levels: [
      { vi: 'Chỉ đồ nam', en: "Men's only", zh: '仅男装' },
      { vi: 'Chỉ đồ nữ', en: "Women's only", zh: '仅女装' },
      { vi: 'Cả hai', en: 'Both', zh: '两者都有' },
    ],
  },
};

export interface MarketingLabFeed {
  hillstrom?: { cells?: number[][]; rows?: number; source?: string; live?: boolean } | null;
  updatedAt?: string;
}

export interface HillData {
  cells: HillCell[];
  rows: number;
  real: boolean;
}

/** Ô gộp từ feed → HillCell (thứ tự trường khớp api/core/marketing_lab.php). Trả null nếu dữ liệu không đủ. */
export function hillFromFeed(raw: number[][] | undefined | null): HillData | null {
  if (!Array.isArray(raw) || raw.length < 50) return null;
  const cells: HillCell[] = [];
  let rows = 0;
  for (const c of raw) {
    if (!Array.isArray(c) || c.length < 13 || c.some((v) => typeof v !== 'number' || !Number.isFinite(v))) continue;
    const [arm, fold, recency, history, channel, zip, newbie, buyer, n, visit, conv, spend, spend2] = c;
    if (arm < 0 || arm > 2 || n <= 0 || visit > n || conv > n) continue;
    cells.push({ arm: arm as 0 | 1 | 2, fold: (fold ? 1 : 0) as 0 | 1, recency, history, channel, zip, newbie, buyer, n, visit, conv, spend, spend2 });
    rows += n;
  }
  return rows >= 50000 ? { cells, rows, real: true } : null;
}

/**
 * Dữ liệu dự phòng khi feed lỗi: 64.000 khách MÔ PHỎNG theo cấu trúc Hillstrom, gắn nhãn rõ trên trang.
 * Hiệu ứng email do mô hình đặt ra (email đồ nam hợp khách từng mua đồ nam, khách gần đây phản hồi mạnh hơn).
 */
export function syntheticHillstrom(): HillData {
  const r = rng(2008);
  const map = new Map<string, HillCell>();
  for (let i = 0; i < 64000; i++) {
    const arm = (i % 3) as 0 | 1 | 2;
    const recM = 1 + Math.floor(r() * 12);
    const recency = recM <= 2 ? 0 : recM <= 5 ? 1 : recM <= 9 ? 2 : 3;
    const history = Math.min(6, Math.floor(Math.pow(r(), 1.6) * 7));
    const channel = r() < 0.44 ? 1 : r() < 0.8 ? 0 : 2;
    const zip = r() < 0.4 ? 0 : r() < 0.75 ? 1 : 2;
    const newbie = r() < 0.5 ? 1 : 0;
    const buyer = r() < 0.45 ? 0 : r() < 0.82 ? 1 : 2;
    const fresh = 1.35 - recency * 0.15;
    let pv = 0.1 * fresh * (1 + history * 0.05) * (newbie ? 0.85 : 1.05) * (channel === 2 ? 1.3 : 1);
    if (arm === 1) pv += (buyer === 1 ? 0.03 : 0.1) * fresh;
    if (arm === 2) pv += (buyer === 0 ? 0.015 : 0.07) * fresh;
    const visit = r() < Math.min(0.9, pv);
    const conv = visit && r() < 0.055 * (1 + history * 0.08) * (arm === 1 ? 1.25 : 1);
    const spend = conv ? 30 + 230 * Math.pow(r(), 2) : 0;
    const fold = (i % 2) as 0 | 1;
    const key = [arm, fold, recency, history, channel, zip, newbie, buyer].join('|');
    const cell = map.get(key) ?? { arm, fold, recency, history, channel, zip, newbie, buyer, n: 0, visit: 0, conv: 0, spend: 0, spend2: 0 };
    cell.n++;
    cell.visit += visit ? 1 : 0;
    cell.conv += conv ? 1 : 0;
    cell.spend += spend;
    cell.spend2 += spend * spend;
    map.set(key, cell);
  }
  return { cells: [...map.values()], rows: 64000, real: false };
}

/* ─────────────── MMM: đáp án đúng của bộ dữ liệu mô phỏng ─────────────── */

export interface MediaChannelMeta {
  id: string;
  name: Tri;
  color: string;
}

export const MMM_CHANNELS: MediaChannelMeta[] = [
  { id: 'meta', name: { vi: 'Meta (Facebook, Instagram)', en: 'Meta (Facebook, Instagram)', zh: 'Meta（Facebook、Instagram）' }, color: '#2563EB' },
  { id: 'google', name: { vi: 'Google Search', en: 'Google Search', zh: 'Google 搜索' }, color: '#059669' },
  { id: 'tiktok', name: { vi: 'TikTok Ads', en: 'TikTok Ads', zh: 'TikTok 广告' }, color: '#DB2777' },
  { id: 'kol', name: { vi: 'KOL / KOC', en: 'KOL / KOC', zh: 'KOL / KOC' }, color: '#D97706' },
];

/** Thông số thật (ẩn với mô hình) của thương hiệu mô phỏng. Đơn vị: triệu VND/tuần. */
export const MMM_TRUTH: MmmChannelTruth[] = [
  { id: 'meta', decay: 0.3, half: 120, shape: 1.5, beta: 500, meanSpend: 80 },
  { id: 'google', decay: 0.1, half: 60, shape: 1.5, beta: 300, meanSpend: 50 },
  { id: 'tiktok', decay: 0.4, half: 150, shape: 1.5, beta: 450, meanSpend: 70 },
  { id: 'kol', decay: 0.6, half: 150, shape: 1.5, beta: 250, meanSpend: 40 },
];

/* ─────────────── Phân bổ đa điểm chạm: kênh mô phỏng ─────────────── */

export const JOURNEY_META: Record<string, { name: Tri; color: string }> = {
  social: { name: { vi: 'Quảng cáo mạng xã hội', en: 'Social ads', zh: '社交广告' }, color: '#2563EB' },
  kol: { name: { vi: 'KOL / video ngắn', en: 'KOL / short video', zh: 'KOL / 短视频' }, color: '#D97706' },
  email: { name: { vi: 'Email / Zalo OA', en: 'Email / Zalo OA', zh: '邮件 / Zalo OA' }, color: '#0D9488' },
  search: { name: { vi: 'Tìm kiếm có trả phí', en: 'Paid search', zh: '付费搜索' }, color: '#059669' },
  direct: { name: { vi: 'Truy cập trực tiếp', en: 'Direct visit', zh: '直接访问' }, color: '#64748B' },
};

export const DEFAULT_JOURNEY_CHANNELS: JourneyChannel[] = [
  { id: 'social', reach: 0.6, lift: 0.02, stage: 0.1 },
  { id: 'kol', reach: 0.3, lift: 0.03, stage: 0.3 },
  { id: 'email', reach: 0.3, lift: 0.01, stage: 0.7 },
  { id: 'search', reach: 0.5, lift: 0.008, stage: 0.9 },
  { id: 'direct', reach: 0.4, lift: 0.002, stage: 1 },
];
