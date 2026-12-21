/**
 * DeFi & On-chain page model: data shapes from api/core/defi_onchain.php and pure helpers
 * (formatting, filters, history ranges, network cost maths). No React, no fetch: unit-tested.
 */

export type DefiLang = 'vi' | 'en' | 'zh';
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
/** [unix seconds, value] */
export type SeriesPoint = [number, number];

export interface DefiChain {
  name: string;
  symbol: string;
  geckoId?: string;
  tvl: number;
  share: number;
}

export interface DefiProtocol {
  name: string;
  slug: string;
  symbol: string;
  category: string;
  logo: string;
  url: string;
  chain: string;
  chains: string[];
  chainCount: number;
  chainTvls: Record<string, number>;
  tvl: number;
  ch1h: number | null;
  ch1d: number | null;
  ch7d: number | null;
  mcap: number | null;
  parent: string;
}

export interface DefiCategory {
  name: string;
  tvl: number;
  count: number;
  top: string;
}

export interface DefiOverview {
  totalTvl: number;
  chainCount?: number;
  chains: DefiChain[];
  history: SeriesPoint[];
  ch1d?: number | null;
  ch7d?: number | null;
  ch30d?: number | null;
  ch1y?: number | null;
  ath?: { tvl: number; t: number };
  protocols: DefiProtocol[];
  protocolCount?: number;
  categories: DefiCategory[];
  live?: boolean;
  updatedAt?: string;
  source?: string;
}

export interface DimensionRow {
  name: string;
  slug: string;
  category: string;
  logo: string;
  chains: string[];
  chainCount: number;
  total24h: number;
  total7d: number;
  total30d: number;
  ch1d: number | null;
  ch7d: number | null;
  ch1m: number | null;
}

export interface DimensionTotals {
  total24h: number;
  total7d: number;
  total30d: number;
  total1y: number;
  ch1d: number | null;
  ch7d: number | null;
  ch1m: number | null;
}

export interface DefiActivity {
  dexs: { totals: DimensionTotals; chart: SeriesPoint[]; top: DimensionRow[]; count: number } | null;
  fees: { totals: DimensionTotals; top: DimensionRow[]; count: number } | null;
  live?: boolean;
  updatedAt?: string;
}

export interface StableRow {
  name: string;
  symbol: string;
  mechanism: string;
  supply: number;
  share: number;
  ch1d: number | null;
  ch7d: number | null;
  ch30d: number | null;
  price: number | null;
  chainCount: number;
}

export interface DefiStablecoins {
  total: number;
  ch1d?: number | null;
  ch7d?: number | null;
  ch30d?: number | null;
  ch1y?: number | null;
  count?: number;
  top: StableRow[];
  mechanisms: { name: string; supply: number }[];
  byChain: { name: string; supply: number }[];
  history: SeriesPoint[];
  live?: boolean;
  updatedAt?: string;
}

export interface YieldPool {
  chain: string;
  project: string;
  symbol: string;
  meta: string;
  tvl: number;
  apy: number | null;
  apyBase: number | null;
  apyReward: number | null;
  apyMean30d: number | null;
  il: string;
  exposure: string;
  pool: string;
  volume1d?: number | null;
}

export interface DefiYields {
  poolCount?: number;
  stableCount?: number;
  stableAvgApy?: number | null;
  stableMedianApy?: number | null;
  stable: YieldPool[];
  single: YieldPool[];
  /** Bể ETH/BTC/SOL với USDC/USDT trên DEX lớn (có từ yields v2). */
  lp?: YieldPool[];
  live?: boolean;
  updatedAt?: string;
}

export interface EthNetwork {
  baseGwei: number;
  slowGwei: number;
  standardGwei: number;
  fastGwei: number;
  gasPriceGwei: number | null;
  utilization: number | null;
  block: number | null;
}

export interface BtcNetwork {
  fastest: number | null;
  halfHour: number | null;
  hour: number | null;
  economy: number | null;
  height: number | null;
  mempoolTx: number | null;
  mempoolVsize: number | null;
  hashrate: number | null;
  difficulty: number | null;
  retargetPct: number | null;
  retargetProgress: number | null;
  retargetBlocks: number | null;
  retargetAt: number | null;
  avgBlockSec: number | null;
}

export interface OnchainNetwork {
  eth: EthNetwork | null;
  btc: BtcNetwork | null;
  live?: boolean;
  updatedAt?: string;
}

export interface ChainHistory {
  chain: string;
  history: SeriesPoint[];
}

/* ───────────── Text helpers ───────────── */

export function pick(t: Tri, lang: DefiLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

function locale(lang: DefiLang): string {
  return lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en-US' : 'vi-VN';
}

export function formatNum(v: number | null | undefined, lang: DefiLang, decimals = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toLocaleString(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function formatPct(v: number | null | undefined, lang: DefiLang, decimals = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const s = Math.abs(v).toLocaleString(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${s}%`;
}

export function signClass(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v === 0) return 'text-ink-500';
  return v > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
}

/**
 * Compact dollars: $58.53B / 58,53 tỷ USD / 585.3亿美元.
 * Vietnamese uses "nghìn tỷ / tỷ / triệu USD"; Chinese uses 万亿 / 亿 / 万.
 */
export function formatUsdCompact(v: number | null | undefined, lang: DefiLang, decimals = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const neg = v < 0 ? '−' : '';
  const a = Math.abs(v);
  const n = (x: number, d = decimals) => formatNum(x, lang, d);
  if (lang === 'zh') {
    if (a >= 1e12) return `${neg}${n(a / 1e12)}万亿美元`;
    if (a >= 1e8) return `${neg}${n(a / 1e8, a >= 1e10 ? 0 : 1)}亿美元`;
    if (a >= 1e4) return `${neg}${n(a / 1e4, 0)}万美元`;
    return `${neg}${n(a, 0)}美元`;
  }
  if (lang === 'vi') {
    if (a >= 1e12) return `${neg}${n(a / 1e12)} nghìn tỷ USD`;
    if (a >= 1e9) return `${neg}${n(a / 1e9)} tỷ USD`;
    if (a >= 1e6) return `${neg}${n(a / 1e6, 1)} triệu USD`;
    return `${neg}${n(a, 0)} USD`;
  }
  if (a >= 1e12) return `${neg}$${n(a / 1e12)}T`;
  if (a >= 1e9) return `${neg}$${n(a / 1e9)}B`;
  if (a >= 1e6) return `${neg}$${n(a / 1e6, 1)}M`;
  if (a >= 1e3) return `${neg}$${n(a / 1e3, 1)}K`;
  return `${neg}$${n(a, 0)}`;
}

/** Short axis label: $58B, $1.2T, $350M (all languages). */
export function axisUsd(v: number): string {
  const a = Math.abs(v);
  const f = (x: number) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(0) : x.toFixed(1).replace(/\.0$/, ''));
  if (a >= 1e12) return `$${f(v / 1e12)}T`;
  if (a >= 1e9) return `$${f(v / 1e9)}B`;
  if (a >= 1e6) return `$${f(v / 1e6)}M`;
  if (a >= 1e3) return `$${f(v / 1e3)}K`;
  return `$${f(v)}`;
}

/** USD → VND, compact Vietnamese money words (triệu tỷ / nghìn tỷ / tỷ đồng). */
export function formatVndCompact(usd: number, usdVnd: number, lang: DefiLang): string {
  const v = usd * usdVnd;
  if (!(v > 0)) return '—';
  if (lang === 'zh') {
    if (v >= 1e12) return `${formatNum(v / 1e12, lang, 1)}万亿越南盾`;
    if (v >= 1e8) return `${formatNum(v / 1e8, lang, 0)}亿越南盾`;
    return `${formatNum(v, lang, 0)}越南盾`;
  }
  if (lang === 'en') {
    if (v >= 1e15) return `${formatNum(v / 1e15, lang, 2)} quadrillion VND`;
    if (v >= 1e12) return `${formatNum(v / 1e12, lang, 1)} trillion VND`;
    if (v >= 1e9) return `${formatNum(v / 1e9, lang, 1)} billion VND`;
    return `${formatNum(v, lang, 0)} VND`;
  }
  if (v >= 1e15) return `${formatNum(v / 1e15, lang, 2)} triệu tỷ đồng`;
  if (v >= 1e12) return `${formatNum(v / 1e12, lang, 1)} nghìn tỷ đồng`;
  if (v >= 1e9) return `${formatNum(v / 1e9, lang, 1)} tỷ đồng`;
  if (v >= 1e6) return `${formatNum(v / 1e6, lang, 1)} triệu đồng`;
  return `${formatNum(v, lang, 0)} đồng`;
}

export function vnDateTime(iso: string | undefined | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const vn = new Date(d.getTime() + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(vn.getUTCHours())}:${p(vn.getUTCMinutes())} ${p(vn.getUTCDate())}/${p(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()}`;
}

export function formatDate(t: number, lang: DefiLang): string {
  const d = new Date(t * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  if (lang === 'zh') return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
  if (lang === 'en') return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/* ───────────── Categories ───────────── */

const CATEGORY_LABELS: Record<string, Tri> = {
  Lending: { vi: 'Cho vay', en: 'Lending', zh: '借贷' },
  'Liquid Staking': { vi: 'Staking thanh khoản', en: 'Liquid staking', zh: '流动性质押' },
  Bridge: { vi: 'Cầu nối chuỗi', en: 'Bridge', zh: '跨链桥' },
  'Canonical Bridge': { vi: 'Cầu nối chính thức', en: 'Canonical bridge', zh: '官方跨链桥' },
  Dexs: { vi: 'Sàn phi tập trung (DEX)', en: 'DEX', zh: '去中心化交易所' },
  'Staking Pool': { vi: 'Bể staking', en: 'Staking pool', zh: '质押池' },
  'Risk Curators': { vi: 'Quản lý rủi ro kho vay', en: 'Risk curators', zh: '风险策展' },
  'Basis Trading': { vi: 'Giao dịch chênh lệch cơ sở', en: 'Basis trading', zh: '基差交易' },
  'Onchain Capital Allocator': { vi: 'Phân bổ vốn on-chain', en: 'On-chain capital allocator', zh: '链上资本配置' },
  CDP: { vi: 'Vay thế chấp đúc stablecoin (CDP)', en: 'CDP', zh: '抵押债仓 (CDP)' },
  Restaking: { vi: 'Restaking', en: 'Restaking', zh: '再质押' },
  'Liquid Restaking': { vi: 'Restaking thanh khoản', en: 'Liquid restaking', zh: '流动性再质押' },
  Yield: { vi: 'Lợi suất', en: 'Yield', zh: '收益' },
  'Yield Aggregator': { vi: 'Gom lợi suất', en: 'Yield aggregator', zh: '收益聚合器' },
  RWA: { vi: 'Tài sản thực mã hóa (RWA)', en: 'Real-world assets (RWA)', zh: '现实世界资产 (RWA)' },
  Derivatives: { vi: 'Phái sinh', en: 'Derivatives', zh: '衍生品' },
  Privacy: { vi: 'Riêng tư', en: 'Privacy', zh: '隐私' },
  'CDP Manager': { vi: 'Quản lý vị thế CDP', en: 'CDP manager', zh: 'CDP 管理' },
  'Restaked BTC': { vi: 'BTC restaking', en: 'Restaked BTC', zh: '再质押 BTC' },
  'Stablecoin Issuer': { vi: 'Phát hành stablecoin', en: 'Stablecoin issuer', zh: '稳定币发行方' },
  Farm: { vi: 'Canh tác lợi suất', en: 'Farm', zh: '农场' },
  'Prediction Market': { vi: 'Thị trường dự đoán', en: 'Prediction market', zh: '预测市场' },
  'Crypto Card Issuer': { vi: 'Phát hành thẻ crypto', en: 'Crypto card issuer', zh: '加密卡发行方' },
  'Synthetics': { vi: 'Tài sản tổng hợp', en: 'Synthetics', zh: '合成资产' },
  'Cross Chain Bridge': { vi: 'Cầu nối liên chuỗi', en: 'Cross-chain bridge', zh: '跨链桥' },
  Launchpad: { vi: 'Bệ phóng dự án', en: 'Launchpad', zh: '启动平台' },
  Options: { vi: 'Quyền chọn', en: 'Options', zh: '期权' },
  Insurance: { vi: 'Bảo hiểm', en: 'Insurance', zh: '保险' },
  Services: { vi: 'Dịch vụ', en: 'Services', zh: '服务' },
  'NFT Marketplace': { vi: 'Chợ NFT', en: 'NFT marketplace', zh: 'NFT 市场' },
  'Block Builders': { vi: 'Đơn vị dựng khối', en: 'Block builders', zh: '区块构建者' },
  'Stablecoin Wrapper': { vi: 'Gói stablecoin', en: 'Stablecoin wrapper', zh: '稳定币封装' },
  Chain: { vi: 'Blockchain', en: 'Blockchain', zh: '区块链' },
  Wallets: { vi: 'Ví', en: 'Wallets', zh: '钱包' },
  'Telegram Bot': { vi: 'Bot Telegram', en: 'Telegram bot', zh: 'Telegram 机器人' },
  'Trading App': { vi: 'Ứng dụng giao dịch', en: 'Trading app', zh: '交易应用' },
  'DEX Aggregator': { vi: 'Gom thanh khoản DEX', en: 'DEX aggregator', zh: 'DEX 聚合器' },
  'Interface': { vi: 'Giao diện giao dịch', en: 'Interface', zh: '交易界面' },
  'Liquidity manager': { vi: 'Quản lý thanh khoản', en: 'Liquidity manager', zh: '流动性管理' },
  'Leveraged Farming': { vi: 'Canh tác đòn bẩy', en: 'Leveraged farming', zh: '杠杆挖矿' },
  'Uncollateralized Lending': { vi: 'Cho vay tín chấp', en: 'Uncollateralised lending', zh: '无抵押借贷' },
  'SoFi': { vi: 'Tài chính xã hội', en: 'SocialFi', zh: '社交金融' },
  'Gaming': { vi: 'Game', en: 'Gaming', zh: '游戏' },
};

export function categoryLabel(cat: string, lang: DefiLang): string {
  const t = CATEGORY_LABELS[cat];
  return t ? pick(t, lang) : cat;
}

export const MECHANISM_LABELS: Record<string, Tri> = {
  'fiat-backed': { vi: 'Tiền pháp định', en: 'Fiat-backed', zh: '法币抵押' },
  'crypto-backed': { vi: 'Thế chấp crypto', en: 'Crypto-backed', zh: '加密资产抵押' },
  algorithmic: { vi: 'Thuật toán', en: 'Algorithmic', zh: '算法' },
  other: { vi: 'Khác', en: 'Other', zh: '其他' },
};

export function mechanismLabel(m: string, lang: DefiLang): string {
  return pick(MECHANISM_LABELS[m] || MECHANISM_LABELS.other, lang);
}

/** Peg health from price: ok within 0.5%, watch within 2%, depeg beyond. */
export function pegStatus(price: number | null | undefined): 'ok' | 'watch' | 'depeg' | 'unknown' {
  if (price === null || price === undefined || !Number.isFinite(price) || price <= 0) return 'unknown';
  const dev = Math.abs(price - 1);
  if (dev <= 0.005) return 'ok';
  if (dev <= 0.02) return 'watch';
  return 'depeg';
}

/* ───────────── Series ───────────── */

export type TvlRange = '30d' | '90d' | '1y' | '3y' | 'all';
export const TVL_RANGES: { id: TvlRange; label: Tri; days: number | null }[] = [
  { id: '30d', label: { vi: '30 ngày', en: '30D', zh: '30天' }, days: 30 },
  { id: '90d', label: { vi: '90 ngày', en: '90D', zh: '90天' }, days: 90 },
  { id: '1y', label: { vi: '1 năm', en: '1Y', zh: '1年' }, days: 365 },
  { id: '3y', label: { vi: '3 năm', en: '3Y', zh: '3年' }, days: 3 * 365 },
  { id: 'all', label: { vi: 'Tất cả', en: 'All', zh: '全部' }, days: null },
];

export function sliceSeries(points: SeriesPoint[], range: TvlRange): SeriesPoint[] {
  const spec = TVL_RANGES.find((r) => r.id === range);
  if (!points.length || !spec || spec.days === null) return points;
  const cut = points[points.length - 1][0] - spec.days * 86400;
  const out = points.filter((p) => p[0] >= cut);
  return out.length >= 2 ? out : points.slice(-2);
}

/** % change over the last $days of a series (null when too short). */
export function seriesChange(points: SeriesPoint[], days: number): number | null {
  if (points.length < 2) return null;
  const [lastT, lastV] = points[points.length - 1];
  const target = lastT - days * 86400;
  if (points[0][0] > target) return null;
  for (let i = points.length - 1; i >= 0; i--) {
    if (points[i][0] <= target) {
      const b = points[i][1];
      return b > 0 ? ((lastV - b) / b) * 100 : null;
    }
  }
  return null;
}

/** Highest point and how far the latest value sits below it. */
export function peakInfo(points: SeriesPoint[]): { peak: number; peakT: number; drawdown: number | null } {
  let peak = 0;
  let peakT = 0;
  for (const [t, v] of points) if (v > peak) [peak, peakT] = [v, t];
  const last = points.length ? points[points.length - 1][1] : 0;
  return { peak, peakT, drawdown: peak > 0 ? ((last - peak) / peak) * 100 : null };
}

/** Moving average for bar charts (window in points). */
export function movingAverage(points: SeriesPoint[], window = 7): SeriesPoint[] {
  const out: SeriesPoint[] = [];
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    sum += points[i][1];
    if (i >= window) sum -= points[i - window][1];
    if (i >= window - 1) out.push([points[i][0], sum / window]);
  }
  return out;
}

export function niceTicks(lo: number, hi: number, count = 5): number[] {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
  const start = Math.ceil(lo / step) * step;
  const out: number[] = [];
  for (let v = start; v <= hi + step * 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

/* ───────────── Tables ───────────── */

/** Top N items plus an "others" bucket, shares of the given total (0..100). */
export function withOthers<T extends { name: string }>(rows: T[], value: (r: T) => number, total: number, n: number): { name: string; value: number; share: number; other?: boolean }[] {
  const head: { name: string; value: number; share: number; other?: boolean }[] = rows.slice(0, n).map((r) => ({ name: r.name, value: value(r), share: total > 0 ? (value(r) / total) * 100 : 0 }));
  const used = head.reduce((s, r) => s + r.value, 0);
  const rest = Math.max(0, total - used);
  if (rest > total * 0.0005) head.push({ name: 'others', value: rest, share: total > 0 ? (rest / total) * 100 : 0, other: true });
  return head;
}

export interface ProtocolFilter {
  chain: string; // 'All' or a chain name
  category: string; // 'All' or a category
  query: string;
}

export type ProtocolSort = 'tvl' | 'ch1d' | 'ch7d' | 'mcapTvl';

/** Filter + sort protocols; with a chain filter, TVL becomes the TVL on that chain. */
export function filterProtocols(list: DefiProtocol[], f: ProtocolFilter, sort: ProtocolSort = 'tvl'): (DefiProtocol & { shownTvl: number })[] {
  const q = f.query.trim().toLowerCase();
  const rows = list
    .filter((p) => f.category === 'All' || p.category === f.category)
    .filter((p) => f.chain === 'All' || (p.chainTvls && p.chainTvls[f.chain] > 0) || p.chains.includes(f.chain))
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.symbol.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    .map((p) => ({ ...p, shownTvl: f.chain === 'All' ? p.tvl : p.chainTvls?.[f.chain] ?? (p.chains.length === 1 ? p.tvl : 0) }));
  const key = (p: DefiProtocol & { shownTvl: number }) => {
    if (sort === 'ch1d') return p.ch1d ?? -Infinity;
    if (sort === 'ch7d') return p.ch7d ?? -Infinity;
    if (sort === 'mcapTvl') return p.mcap && p.tvl > 0 ? -(p.mcap / p.tvl) : -Infinity;
    return p.shownTvl;
  };
  return rows.sort((a, b) => key(b) - key(a));
}

/** Market cap ÷ TVL: below 1 means the token is valued at less than the deposits it holds. */
export function mcapToTvl(p: Pick<DefiProtocol, 'mcap' | 'tvl'>): number | null {
  return p.mcap && p.tvl > 0 ? p.mcap / p.tvl : null;
}

/** Biggest 24h gainers/losers among protocols above a TVL floor. */
export function protocolMovers(list: DefiProtocol[], minTvl = 1e8, n = 5): { up: DefiProtocol[]; down: DefiProtocol[] } {
  const big = list.filter((p) => p.tvl >= minTvl && p.ch1d !== null && Number.isFinite(p.ch1d));
  const up = [...big].sort((a, b) => (b.ch1d ?? 0) - (a.ch1d ?? 0)).filter((p) => (p.ch1d ?? 0) > 0).slice(0, n);
  const down = [...big].sort((a, b) => (a.ch1d ?? 0) - (b.ch1d ?? 0)).filter((p) => (p.ch1d ?? 0) < 0).slice(0, n);
  return { up, down };
}

/** Chains used by the top protocols, ordered by chain TVL, for the filter chips. */
export function chainFilterOptions(chains: DefiChain[], n = 10): string[] {
  return ['All', ...chains.slice(0, n).map((c) => c.name)];
}

export function categoryFilterOptions(cats: DefiCategory[], n = 10): string[] {
  return ['All', ...cats.slice(0, n).map((c) => c.name)];
}

/* ───────────── Network costs ───────────── */

export const GAS_UNITS = { transfer: 21_000, erc20: 65_000, swap: 150_000 } as const;

/** USD cost of an Ethereum action at a gas price in gwei. */
export function ethCostUsd(gwei: number, ethUsd: number, gas: number): number {
  if (!(gwei > 0) || !(ethUsd > 0)) return 0;
  return gwei * 1e-9 * gas * ethUsd;
}

/** USD cost of a Bitcoin payment (1 input → 2 outputs SegWit ≈ 141 vB). */
export function btcCostUsd(satPerVb: number, btcUsd: number, vbytes = 141): number {
  if (!(satPerVb > 0) || !(btcUsd > 0)) return 0;
  return satPerVb * vbytes * 1e-8 * btcUsd;
}

/** EH/s from hashes per second. */
export function toExahash(h: number | null | undefined): number | null {
  return h && h > 0 ? h / 1e18 : null;
}

/* ───────────── Yields vs bank deposits ───────────── */

/** Final value of $principal after $months at a simple annual rate (bank style) vs compounding daily (DeFi style). */
export function yieldProjection(principal: number, aprPct: number, months: number, compound: boolean): number {
  if (!(principal > 0) || !Number.isFinite(aprPct)) return principal;
  const years = months / 12;
  if (!compound) return principal * (1 + (aprPct / 100) * years);
  return principal * Math.pow(1 + aprPct / 100 / 365, 365 * years);
}

/** Impermanent loss for a 50/50 pool when one asset moves by $movePct (e.g. +50 → 1.5x). Returns % (≤ 0). */
export function impermanentLoss(movePct: number): number {
  const r = 1 + movePct / 100;
  if (!(r > 0)) return -100;
  return ((2 * Math.sqrt(r)) / (1 + r) - 1) * 100;
}

export function defillamaProtocolUrl(slug: string): string {
  return slug ? `https://defillama.com/protocol/${encodeURIComponent(slug)}` : 'https://defillama.com/';
}

export function defillamaPoolUrl(pool: string): string {
  return pool ? `https://defillama.com/yields/pool/${encodeURIComponent(pool)}` : 'https://defillama.com/yields';
}

export function defillamaChainUrl(chain: string): string {
  return `https://defillama.com/chain/${encodeURIComponent(chain)}`;
}
