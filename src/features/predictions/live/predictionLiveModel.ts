/**
 * Pure helpers for the live part of /du-bao/: world prediction markets (Polymarket, Kalshi), real
 * indicators used to check the simulated house markets, title translation and forecast scoring.
 * No DOM, no fetch: unit-tested in tests/predictions_live.test.mjs.
 */

export type PredLang = 'vi' | 'en' | 'zh';
export type Tri = { vi: string; en: string; zh: string };

export type WorldGroup = 'macro' | 'crypto' | 'commodities' | 'trade' | 'ai-tech' | 'markets';

export interface WorldOutcome {
  label: string;
  /** 0–1 */
  prob: number;
  ch1d: number | null;
  ch1w: number | null;
}

export interface WorldEvent {
  id: string;
  source: 'Polymarket';
  slug: string;
  title: string;
  group: WorldGroup;
  kind: 'binary' | 'multi';
  endDate: string;
  volume: number;
  volume24h: number;
  liquidity: number;
  outcomeCount: number;
  outcomes: WorldOutcome[];
  url: string;
}

export interface FedMeeting {
  ticker: string;
  date: string;
  expectedUpper: number;
  mostLikelyUpper: number | null;
  mostLikelyProb: number | null;
  distribution: { upper: number; prob: number }[];
  url: string;
}

export interface AnchorValue {
  value: number;
  ch24h: number | null;
}

export type AnchorKey = 'btc' | 'eth' | 'vnindex' | 'sjcSell' | 'usdVcbSell' | 'eua' | 'sbvRefinancing';

export interface PredictionAnchors {
  btc: AnchorValue | null;
  eth: AnchorValue | null;
  vnindex: AnchorValue | null;
  sjcSell: AnchorValue | null;
  usdVcbSell: AnchorValue | null;
  eua: AnchorValue | null;
  sbvRefinancing: AnchorValue | null;
  imfVn: { weo: string; gdp: Record<string, number | null>; cpi: Record<string, number | null> | null } | null;
  updatedAt?: string;
}

export interface PredictionsLive {
  world: WorldEvent[];
  fedPath: FedMeeting[];
  sources: { polymarket?: boolean; kalshi?: boolean };
  worldLive: boolean;
  worldUpdatedAt: string;
  anchors: PredictionAnchors;
  updatedAt: string;
}

export const pick = (t: Tri, lang: PredLang): string => t[lang] ?? t.vi;

/* ───────────────────────────── Number formatting ───────────────────────────── */

export function formatNum(v: number | null | undefined, lang: PredLang, decimals = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Probability 0–1 as a whole percent, with "<1%" and ">99%" at the ends so a tail never reads as 0 or 100. */
export function formatProb(p: number | null | undefined): string {
  if (p === null || p === undefined || !Number.isFinite(p)) return '—';
  const pct = p * 100;
  if (pct > 0 && pct < 1) return '<1%';
  if (pct < 100 && pct > 99) return '>99%';
  return `${Math.round(pct)}%`;
}

/** Change in probability points (0–1 scale in, "+8 điểm" style out). */
export function formatProbChange(d: number | null | undefined, lang: PredLang): string {
  if (d === null || d === undefined || !Number.isFinite(d)) return '';
  const pts = Math.round(d * 100);
  if (pts === 0) return '';
  const sign = pts > 0 ? '+' : '−';
  const unit = lang === 'vi' ? ' điểm' : lang === 'zh' ? ' 个百分点' : ' pts';
  return `${sign}${Math.abs(pts)}${unit}`;
}

export function formatUsdCompact(v: number | null | undefined, lang: PredLang): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v <= 0) return '—';
  if (lang === 'zh') {
    if (v >= 1e8) return `${formatNum(v / 1e8, lang, 1)}亿美元`;
    if (v >= 1e4) return `${formatNum(v / 1e4, lang, 0)}万美元`;
    return `${formatNum(v, lang, 0)}美元`;
  }
  if (lang === 'vi') {
    if (v >= 1e9) return `${formatNum(v / 1e9, lang, 2)} tỷ USD`;
    if (v >= 1e6) return `${formatNum(v / 1e6, lang, 1)} triệu USD`;
    if (v >= 1e3) return `${formatNum(v / 1e3, lang, 0)} nghìn USD`;
    return `${formatNum(v, lang, 0)} USD`;
  }
  if (v >= 1e9) return `$${formatNum(v / 1e9, lang, 2)}B`;
  if (v >= 1e6) return `$${formatNum(v / 1e6, lang, 1)}M`;
  if (v >= 1e3) return `$${formatNum(v / 1e3, lang, 0)}K`;
  return `$${formatNum(v, lang, 0)}`;
}

/** YYYY-MM-DD → dd/mm/yyyy (vi), Mon d, yyyy (en), yyyy年m月d日 (zh). */
export function formatDate(iso: string, lang: PredLang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso || '—';
  const [, y, mo, d] = m;
  if (lang === 'zh') return `${y}年${Number(mo)}月${Number(d)}日`;
  if (lang === 'en') return `${EN_MONTHS_SHORT[Number(mo) - 1]} ${Number(d)}, ${y}`;
  return `${d}/${mo}/${y}`;
}

export function daysUntil(iso: string, now: Date = new Date()): number | null {
  const t = Date.parse(`${iso}T23:59:59Z`);
  if (!Number.isFinite(t)) return null;
  return Math.ceil((t - now.getTime()) / 86400_000);
}

/* ───────────────────────────── Title translation ───────────────────────────── */

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_RE = EN_MONTHS.join('|');

function monthNo(name: string): number {
  return EN_MONTHS.findIndex((m) => m.toLowerCase() === name.toLowerCase()) + 1;
}

const COUNTRIES: Record<string, Tri> = {
  'U.S.': { vi: 'Mỹ', en: 'U.S.', zh: '美国' },
  US: { vi: 'Mỹ', en: 'US', zh: '美国' },
  'U.K.': { vi: 'Anh', en: 'U.K.', zh: '英国' },
  UK: { vi: 'Anh', en: 'UK', zh: '英国' },
  China: { vi: 'Trung Quốc', en: 'China', zh: '中国' },
  Japan: { vi: 'Nhật Bản', en: 'Japan', zh: '日本' },
  India: { vi: 'Ấn Độ', en: 'India', zh: '印度' },
  Brazil: { vi: 'Brazil', en: 'Brazil', zh: '巴西' },
  Mexico: { vi: 'Mexico', en: 'Mexico', zh: '墨西哥' },
  Eurozone: { vi: 'Khu vực đồng euro', en: 'Eurozone', zh: '欧元区' },
  Germany: { vi: 'Đức', en: 'Germany', zh: '德国' },
  'South Korea': { vi: 'Hàn Quốc', en: 'South Korea', zh: '韩国' },
  'South Africa': { vi: 'Nam Phi', en: 'South Africa', zh: '南非' },
  Argentina: { vi: 'Argentina', en: 'Argentina', zh: '阿根廷' },
  Canada: { vi: 'Canada', en: 'Canada', zh: '加拿大' },
  Australia: { vi: 'Úc', en: 'Australia', zh: '澳大利亚' },
  Turkey: { vi: 'Thổ Nhĩ Kỳ', en: 'Turkey', zh: '土耳其' },
};

const ASSETS: Record<string, Tri> = {
  Bitcoin: { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' },
  Ethereum: { vi: 'Ethereum', en: 'Ethereum', zh: '以太坊' },
  Solana: { vi: 'Solana', en: 'Solana', zh: 'Solana' },
  XRP: { vi: 'XRP', en: 'XRP', zh: 'XRP' },
  Gold: { vi: 'Vàng', en: 'Gold', zh: '黄金' },
  Silver: { vi: 'Bạc', en: 'Silver', zh: '白银' },
  'Crude Oil': { vi: 'Dầu thô', en: 'Crude Oil', zh: '原油' },
  'WTI Crude Oil': { vi: 'Dầu WTI', en: 'WTI Crude Oil', zh: 'WTI 原油' },
  'Natural Gas': { vi: 'Khí tự nhiên', en: 'Natural Gas', zh: '天然气' },
  'S&P 500': { vi: 'S&P 500', en: 'S&P 500', zh: '标普 500' },
  NVIDIA: { vi: 'NVIDIA', en: 'NVIDIA', zh: '英伟达' },
  Nvidia: { vi: 'Nvidia', en: 'Nvidia', zh: '英伟达' },
  Apple: { vi: 'Apple', en: 'Apple', zh: '苹果' },
  Amazon: { vi: 'Amazon', en: 'Amazon', zh: '亚马逊' },
  Alphabet: { vi: 'Alphabet', en: 'Alphabet', zh: 'Alphabet' },
  Microsoft: { vi: 'Microsoft', en: 'Microsoft', zh: '微软' },
};

function asset(name: string, lang: PredLang): string {
  const clean = name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const hit = ASSETS[clean] ?? ASSETS[name.trim()];
  return hit ? pick(hit, lang) : clean;
}

/** Asset name inside a Vietnamese sentence: common nouns go lower case ("Giá vàng"), names stay ("Giá Bitcoin"). */
function assetIn(name: string, lang: PredLang): string {
  const a = asset(name, lang);
  const clean = name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const hit = ASSETS[clean] ?? ASSETS[name.trim()];
  if (lang === 'vi' && hit && hit.vi !== hit.en) return a.charAt(0).toLowerCase() + a.slice(1);
  return a;
}

function country(name: string, lang: PredLang): string {
  const hit = COUNTRIES[name.trim()];
  return hit ? pick(hit, lang) : name.trim();
}

function monthYear(month: string, year: string | undefined, lang: PredLang): string {
  const n = monthNo(month);
  if (lang === 'zh') return year ? `${year}年${n}月` : `${n}月`;
  return year ? `${n}/${year}` : `${n}`;
}

type Rule = [RegExp, (m: RegExpExecArray, lang: Exclude<PredLang, 'en'>) => string];

const TITLE_RULES: Rule[] = [
  [/^Fed decision in ([A-Za-z]+)\??$/i, (m, l) => (l === 'zh' ? `美联储 ${monthNo(m[1])} 月利率决议？` : `Quyết định lãi suất của Fed tháng ${monthNo(m[1])}?`)],
  [/^Fed decisions? (.+)$/i, (_m, l) => (l === 'zh' ? '美联储接下来几次利率决议？' : 'Chuỗi quyết định lãi suất sắp tới của Fed?')],
  [/^How many Fed rate cuts in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年美联储降息几次？` : `Fed giảm lãi suất bao nhiêu lần trong năm ${m[1]}?`)],
  [/^How many Fed rate hikes in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年美联储加息几次？` : `Fed tăng lãi suất bao nhiêu lần trong năm ${m[1]}?`)],
  [/^Fed rate cut by/i, (_m, l) => (l === 'zh' ? '美联储何时降息？' : 'Fed giảm lãi suất trước mốc nào?')],
  [/^Fed emergency rate cut before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前美联储紧急降息？` : `Fed giảm lãi suất khẩn cấp trước năm ${m[1]}?`)],
  [/^What will Fed Rate hit before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前联邦基金利率会到多少？` : `Lãi suất Fed chạm mức nào trước năm ${m[1]}?`)],
  [/^(US|U\.S\.) recession by end of (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[2]} 年底前美国陷入衰退？` : `Mỹ rơi vào suy thoái trước cuối năm ${m[2]}?`)],
  [/^(.+?) recession in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[2]} 年${country(m[1], l)}陷入衰退？` : `${country(m[1], l)} suy thoái trong năm ${m[2]}?`)],
  [/^How high will inflation get in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年美国通胀会升到多高？` : `Lạm phát Mỹ năm ${m[1]} lên cao đến đâu?`)],
  [/^(.+?) Annual Inflation (\d{4})$/i, (m, l) => (l === 'zh' ? `${country(m[1], l)} ${m[2]} 年全年通胀？` : `Lạm phát cả năm ${m[2]} của ${country(m[1], l)}?`)],
  [/^(.+?) (\d{4}) Annual Inflation$/i, (m, l) => (l === 'zh' ? `${country(m[1], l)} ${m[2]} 年全年通胀？` : `Lạm phát cả năm ${m[2]} của ${country(m[1], l)}?`)],
  [/^(.+?) Annual GDP Growth (\d{4})$/i, (m, l) => (l === 'zh' ? `${country(m[1], l)} ${m[2]} 年 GDP 增长？` : `Tăng trưởng GDP năm ${m[2]} của ${country(m[1], l)}?`)],
  [/^(.+?) Core CPI YoY in (\d{4})$/i, (m, l) => (l === 'zh' ? `${country(m[1], l)} ${m[2]} 年核心 CPI 同比？` : `CPI lõi năm ${m[2]} của ${country(m[1], l)}?`)],
  [/^US economic state at the end of (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年底美国经济状态？` : `Kinh tế Mỹ cuối năm ${m[1]} ở trạng thái nào?`)],
  [/^How (high|low) will (\d+)-year Treasury yield (go|get) before (\d{4})\??$/i, (m, l) =>
    l === 'zh'
      ? `${m[4]} 年前美国 ${m[2]} 年期国债收益率${m[1].toLowerCase() === 'high' ? '最高' : '最低'}到多少？`
      : `Lợi suất trái phiếu Mỹ ${m[2]} năm ${m[1].toLowerCase() === 'high' ? 'lên cao nhất' : 'xuống thấp nhất'} bao nhiêu trước năm ${m[4]}?`],
  [new RegExp(`^What price will (.+?) hit in (${MONTH_RE})(?: (\\d{4}))?\\??$`, 'i'), (m, l) =>
    l === 'zh' ? `${monthYear(m[2], m[3], l)}${assetIn(m[1], l)}会触及什么价格？` : `Giá ${assetIn(m[1], l)} chạm mốc nào trong tháng ${monthYear(m[2], m[3], l)}?`],
  [/^What price will (.+?) hit (?:in|before) (\d{4})\??$/i, (m, l) =>
    l === 'zh' ? `${m[2]} 年${assetIn(m[1], l)}会触及什么价格？` : `Giá ${assetIn(m[1], l)} chạm mốc nào trong năm ${m[2]}?`],
  [new RegExp(`^What will (.+?) hit_* (?:by end of|in) (${MONTH_RE})(?: (\\d{4}))?\\??$`, 'i'), (m, l) =>
    l === 'zh' ? `${monthYear(m[2], m[3], l)}${assetIn(m[1], l)}会触及什么价格？` : `Giá ${assetIn(m[1], l)} chạm mốc nào trong tháng ${monthYear(m[2], m[3], l)}?`],
  [/^When will (.+?) hit \$([\d,.]+k?)\??$/i, (m, l) => (l === 'zh' ? `${assetIn(m[1], l)}何时触及 $${m[2]}？` : `Khi nào ${assetIn(m[1], l)} chạm $${m[2]}?`)],
  [/^(.+?) all time high by/i, (m, l) => (l === 'zh' ? `${assetIn(m[1], l)}何时创历史新高？` : `${assetIn(m[1], l)} lập đỉnh mọi thời đại trước mốc nào?`)],
  [/^Bitcoin vs\.? Gold vs\.? S&P 500 in (\d{4})$/i, (m, l) => (l === 'zh' ? `${m[1]} 年比特币、黄金、标普 500 谁表现最好？` : `Bitcoin, vàng hay S&P 500 thắng trong năm ${m[1]}?`)],
  [new RegExp(`^Largest Company end of (${MONTH_RE}) (\\d{4})\\??$`, 'i'), (m, l) => (l === 'zh' ? `${monthYear(m[1], m[2], l)}底全球市值最大公司？` : `Công ty vốn hóa lớn nhất thế giới cuối tháng ${monthYear(m[1], m[2], l)}?`)],
  [/^(.+?)[’']s Market Cap end of (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[2]} 年底${assetIn(m[1], l)}市值？` : `Vốn hóa ${assetIn(m[1], l)} cuối năm ${m[2]}?`)],
  [/^Which company has (?:the )?best AI model end of (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年底哪家公司拥有最强 AI 模型？` : `Công ty nào có mô hình AI tốt nhất cuối năm ${m[1]}?`)],
  [/^Which companies will be acquired before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前哪些公司会被收购？` : `Những công ty nào bị thâu tóm trước năm ${m[1]}?`)],
  [/^IPOs before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前哪些公司上市？` : `Những công ty nào IPO trước năm ${m[1]}?`)],
  [/^Largest IPO by market cap in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年市值最大的 IPO？` : `Thương vụ IPO có vốn hóa lớn nhất năm ${m[1]}?`)],
  [/^(.+?) IPO by/i, (m, l) => (l === 'zh' ? `${m[1]} 何时上市？` : `${m[1]} IPO trước mốc nào?`)],
  [/^Will (.+?)[’']s valuation hit/i, (m, l) => (l === 'zh' ? `${m[1]} 估值会达到多少？` : `Định giá ${m[1]} đạt mức nào?`)],
  [new RegExp(`^(H100|H200|B200|B300|A100) average rental price in (${MONTH_RE}) (\\d{4})\\??$`, 'i'), (m, l) =>
    l === 'zh' ? `${monthYear(m[2], m[3], l)} ${m[1]} GPU 平均租金？` : `Giá thuê GPU ${m[1]} bình quân tháng ${monthYear(m[2], m[3], l)}?`],
  [/^Which math problems will AI labs announce solving in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年 AI 实验室会宣布解决哪些数学难题？` : `Các phòng thí nghiệm AI công bố giải được bài toán nào trong năm ${m[1]}?`)],
  [/^U\.?S\.? tariff rate on (.+?) on (.+?)\??$/i, (m, l) => (l === 'zh' ? `美国对${country(m[1], l)}的关税税率（${m[2]}）？` : `Thuế quan Mỹ áp lên ${country(m[1], l)} (${m[2]})?`)],
  [/^US effective tariff rate for (Q\d) (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[2]} 年${m[1]}美国实际关税税率？` : `Thuế suất hiệu dụng của Mỹ ${m[1]}/${m[2]}?`)],
  [/^US Trade Deficit in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年美国贸易逆差？` : `Thâm hụt thương mại Mỹ năm ${m[1]}?`)],
  [/^Which countries will Trump make new trade deals with before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前美国会与哪些国家达成新贸易协议？` : `Mỹ ký thỏa thuận thương mại mới với những nước nào trước năm ${m[1]}?`)],
  [/^Clarity Act.*signed into law in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `美国《CLARITY 法案》（数字资产市场结构）${m[1]} 年签署成法？` : `Đạo luật CLARITY (khung pháp lý tài sản số Mỹ) được ký thành luật trong năm ${m[1]}?`)],
  [/^Will (.+?) launch a token by/i, (m, l) => (l === 'zh' ? `${m[1]} 何时发行代币？` : `${m[1]} phát hành token trước mốc nào?`)],
  [/^Will China unban Bitcoin by (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前中国解禁比特币？` : `Trung Quốc gỡ lệnh cấm Bitcoin trước năm ${m[1]}?`)],
  [/^Will MicroStrategy be margin called in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年 MicroStrategy 会被追加保证金？` : `MicroStrategy bị gọi ký quỹ trong năm ${m[1]}?`)],
  [/^Bitcoin best month in (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年比特币表现最好的月份？` : `Tháng tăng mạnh nhất của Bitcoin năm ${m[1]}?`)],
  [/^(.+?) FDV above .* one day after launch\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 上线次日完全稀释估值？` : `Định giá pha loãng (FDV) của ${m[1]} một ngày sau khi ra mắt?`)],
  [/^KOSPI all-time high before (\d{4})\??$/i, (m, l) => (l === 'zh' ? `${m[1]} 年前 KOSPI 创历史新高？` : `KOSPI lập đỉnh mọi thời đại trước năm ${m[1]}?`)],
  [/^NYSE marketwide circuit breaker by/i, (_m, l) => (l === 'zh' ? '纽约证券交易所全市场熔断？' : 'Sàn NYSE kích hoạt ngắt mạch toàn thị trường?')],
];

/** Translate a Polymarket title. `translated` is false when no rule fits and the English title is kept. */
export function translateWorldTitle(title: string, lang: PredLang): { text: string; translated: boolean } {
  if (lang === 'en') return { text: title, translated: true };
  for (const [re, fn] of TITLE_RULES) {
    const m = re.exec(title.trim());
    if (m) return { text: fn(m, lang), translated: true };
  }
  return { text: title, translated: false };
}

const OUTCOME_WORDS: Record<string, Tri> = {
  yes: { vi: 'Có', en: 'Yes', zh: '是' },
  no: { vi: 'Không', en: 'No', zh: '否' },
  'no change': { vi: 'Giữ nguyên', en: 'No change', zh: '维持不变' },
  other: { vi: 'Khác', en: 'Other', zh: '其他' },
  none: { vi: 'Không có', en: 'None', zh: '无' },
  recession: { vi: 'Suy thoái', en: 'Recession', zh: '衰退' },
};

export function translateOutcome(label: string, lang: PredLang): string {
  if (lang === 'en') return label;
  const key = label.trim().toLowerCase();
  if (OUTCOME_WORDS[key]) return pick(OUTCOME_WORDS[key], lang);
  const bps = /^(\d+)(\+?) bps (increase|decrease|hike|cut)$/i.exec(label.trim());
  if (bps) {
    const up = /increase|hike/i.test(bps[3]);
    return lang === 'zh'
      ? `${up ? '加息' : '降息'} ${bps[1]}${bps[2]} 个基点`
      : `${up ? 'Tăng' : 'Giảm'} ${bps[1]}${bps[2]} điểm cơ bản`;
  }
  const cuts = /^(\d+\+?) \((\d+\+?) bps\)$/.exec(label.trim());
  if (cuts) return lang === 'zh' ? `${cuts[1]} 次（${cuts[2]} 个基点）` : `${cuts[1]} lần (${cuts[2]} điểm cơ bản)`;
  const md = new RegExp(`^(${MONTH_RE}) (\\d{1,2})(?:, (\\d{4}))?$`, 'i').exec(label.trim());
  if (md) {
    const n = monthNo(md[1]);
    if (lang === 'zh') return `${md[3] ? `${md[3]}年` : ''}${n}月${Number(md[2])}日`;
    return `${Number(md[2])}/${n}${md[3] ? `/${md[3]}` : ''}`;
  }
  const mo = new RegExp(`^(${MONTH_RE})(?: (\\d{4}))?$`, 'i').exec(label.trim());
  if (mo) return lang === 'zh' ? monthYear(mo[1], mo[2], lang) : `${lang === 'vi' ? 'Tháng ' : ''}${monthYear(mo[1], mo[2], lang)}`;
  return asset(label, lang);
}

/* ───────────────────────────── World events ───────────────────────────── */

export const WORLD_GROUPS: { id: WorldGroup | 'all'; label: Tri }[] = [
  { id: 'all', label: { vi: 'Tất cả', en: 'All', zh: '全部' } },
  { id: 'macro', label: { vi: 'Vĩ mô & Fed', en: 'Macro & Fed', zh: '宏观与美联储' } },
  { id: 'crypto', label: { vi: 'Crypto', en: 'Crypto', zh: '加密货币' } },
  { id: 'commodities', label: { vi: 'Hàng hóa', en: 'Commodities', zh: '大宗商品' } },
  { id: 'markets', label: { vi: 'Cổ phiếu & IPO', en: 'Stocks & IPOs', zh: '股票与 IPO' } },
  { id: 'ai-tech', label: { vi: 'AI & Công nghệ', en: 'AI & Tech', zh: 'AI 与科技' } },
  { id: 'trade', label: { vi: 'Thuế quan & Thương mại', en: 'Tariffs & Trade', zh: '关税与贸易' } },
];

export function filterWorld(events: WorldEvent[], group: WorldGroup | 'all', sort: 'volume' | 'active' | 'ending' = 'volume'): WorldEvent[] {
  const list = group === 'all' ? [...events] : events.filter((e) => e.group === group);
  if (sort === 'active') return list.sort((a, b) => b.volume24h - a.volume24h);
  if (sort === 'ending') return list.sort((a, b) => (a.endDate || '9999').localeCompare(b.endDate || '9999'));
  return list.sort((a, b) => b.volume - a.volume);
}

/** Biggest one-day probability swings across all outcomes, for the "Đang dịch chuyển" strip. */
export function biggestMovers(events: WorldEvent[], limit = 5): { event: WorldEvent; outcome: WorldOutcome }[] {
  const rows: { event: WorldEvent; outcome: WorldOutcome }[] = [];
  for (const e of events) {
    for (const o of e.outcomes) {
      if (o.ch1d !== null && Math.abs(o.ch1d) >= 0.02 && o.prob >= 0.03) rows.push({ event: e, outcome: o });
    }
  }
  return rows.sort((a, b) => Math.abs(b.outcome.ch1d ?? 0) - Math.abs(a.outcome.ch1d ?? 0)).slice(0, limit);
}

export function findWorldOutcome(events: WorldEvent[], slugPrefix: string, outcomeLabel: string): { event: WorldEvent; outcome: WorldOutcome } | null {
  const event = events.find((e) => e.slug.startsWith(slugPrefix));
  if (!event) return null;
  const outcome = event.outcomes.find((o) => o.label.toLowerCase() === outcomeLabel.toLowerCase());
  return outcome ? { event, outcome } : null;
}

/* ───────────────────────────── Fed path ───────────────────────────── */

/** Current upper bound implied by the ladder: the most likely level minus the expected move is not reliable,
 * so the caller passes the known current upper bound; this returns the expected move in basis points. */
export function fedExpectedMoveBps(meeting: FedMeeting, currentUpper: number): number {
  return Math.round((meeting.expectedUpper - currentUpper) * 100);
}

/** Probability that the upper bound after the meeting is above / at / below the current one. */
export function fedMoveOdds(meeting: FedMeeting, currentUpper: number): { hike: number; hold: number; cut: number } {
  let hike = 0;
  let hold = 0;
  let cut = 0;
  for (const d of meeting.distribution) {
    if (d.upper > currentUpper + 0.001) hike += d.prob;
    else if (d.upper < currentUpper - 0.001) cut += d.prob;
    else hold += d.prob;
  }
  const total = hike + hold + cut || 1;
  return { hike: hike / total, hold: hold / total, cut: cut / total };
}

/** Infer today's upper bound from the first meeting: the level with the most mass among "hold" or "hike by
 * 25" is ambiguous, so use the Polymarket "No change" outcome when available; otherwise the most likely level. */
export function inferCurrentFedUpper(fedPath: FedMeeting[], world: WorldEvent[]): number | null {
  const first = fedPath[0];
  if (!first) return null;
  const decision = world.find((e) => /^fed-decision-in-/.test(e.slug));
  if (decision) {
    const up25 = decision.outcomes.find((o) => /^25 bps increase$/i.test(o.label))?.prob ?? 0;
    const hold = decision.outcomes.find((o) => /^no change$/i.test(o.label))?.prob ?? 0;
    const down25 = decision.outcomes.find((o) => /^25 bps decrease$/i.test(o.label))?.prob ?? 0;
    const best = Math.max(up25, hold, down25);
    if (best > 0 && first.mostLikelyUpper !== null) {
      if (best === up25) return Math.round((first.mostLikelyUpper - 0.25) * 100) / 100;
      if (best === down25) return Math.round((first.mostLikelyUpper + 0.25) * 100) / 100;
      return first.mostLikelyUpper;
    }
  }
  return first.mostLikelyUpper;
}

/* ───────────────────────────── House markets vs reality ───────────────────────────── */

export interface MarketReference {
  /** Live indicator used to judge the market. */
  anchor?: AnchorKey;
  /** For binary markets: the threshold the indicator has to cross. */
  threshold?: number;
  /** Direction for the threshold, default 'above'. */
  direction?: 'above' | 'below';
  /** For multi-outcome range markets: outcome id → [min, max) of the indicator. */
  ranges?: Record<string, [number | null, number | null]>;
  /** The same question on a world market. */
  world?: { slugPrefix: string; outcome: string };
  /** Static evidence written by hand (official figures, forecasts) with its source. */
  note?: Tri;
  noteUrl?: string;
}

export const ANCHOR_META: Record<AnchorKey, { label: Tri; unit: Tri; decimals: number }> = {
  btc: { label: { vi: 'Giá Bitcoin', en: 'Bitcoin price', zh: '比特币价格' }, unit: { vi: 'USD', en: 'USD', zh: '美元' }, decimals: 0 },
  eth: { label: { vi: 'Giá Ethereum', en: 'Ethereum price', zh: '以太坊价格' }, unit: { vi: 'USD', en: 'USD', zh: '美元' }, decimals: 0 },
  vnindex: { label: { vi: 'VN-Index', en: 'VN-Index', zh: 'VN 指数' }, unit: { vi: 'điểm', en: 'pts', zh: '点' }, decimals: 2 },
  sjcSell: { label: { vi: 'Vàng miếng SJC (bán ra)', en: 'SJC gold bar (sell)', zh: 'SJC 金条（卖出）' }, unit: { vi: 'triệu đồng/lượng', en: 'million VND/tael', zh: '百万越南盾/两' }, decimals: 1 },
  usdVcbSell: { label: { vi: 'USD bán ra Vietcombank', en: 'USD sell rate, Vietcombank', zh: '越南外贸银行美元卖出价' }, unit: { vi: 'đồng', en: 'VND', zh: '越南盾' }, decimals: 0 },
  eua: { label: { vi: 'Giá tín chỉ EUA (CO2.L)', en: 'EU carbon allowance (CO2.L)', zh: '欧盟碳配额 (CO2.L)' }, unit: { vi: 'EUR', en: 'EUR', zh: '欧元' }, decimals: 2 },
  sbvRefinancing: { label: { vi: 'Lãi suất tái cấp vốn NHNN', en: 'SBV refinancing rate', zh: '越南央行再融资利率' }, unit: { vi: '%/năm', en: '% p.a.', zh: '%/年' }, decimals: 2 },
};

/** SJC is quoted in đồng; markets and labels use million đồng per tael. */
export function anchorDisplayValue(key: AnchorKey, raw: number): number {
  return key === 'sjcSell' ? raw / 1e6 : raw;
}

export function formatAnchor(key: AnchorKey, raw: number | null | undefined, lang: PredLang): string {
  if (raw === null || raw === undefined || !Number.isFinite(raw)) return '—';
  const meta = ANCHOR_META[key];
  const v = anchorDisplayValue(key, raw);
  const unit = pick(meta.unit, lang);
  if (key === 'btc' || key === 'eth') return lang === 'en' ? `$${formatNum(v, lang, meta.decimals)}` : `${formatNum(v, lang, meta.decimals)} ${unit}`;
  if (key === 'sbvRefinancing') return `${formatNum(v, lang, meta.decimals)}${lang === 'en' ? '%' : '%'}`;
  return `${formatNum(v, lang, meta.decimals)} ${unit}`;
}

export interface RealityReading {
  /** e.g. "Giá Bitcoin: 46.926 USD" */
  current: string | null;
  /** e.g. "cần +6,6% để vượt 50.000" or "đang nằm trong vùng 40.000–50.000" */
  gap: string | null;
  /** id of the outcome whose range holds the indicator now, for range markets */
  currentOutcomeId: string | null;
  /** 0–1 probability on a world market for the same question */
  worldProb: number | null;
  worldUrl: string | null;
  note: string | null;
}

export function realityReading(
  ref: MarketReference | undefined,
  live: Pick<PredictionsLive, 'anchors' | 'world'> | null,
  lang: PredLang,
  outcomeLabel?: (id: string) => string,
): RealityReading {
  const out: RealityReading = { current: null, gap: null, currentOutcomeId: null, worldProb: null, worldUrl: null, note: null };
  if (!ref) return out;
  if (ref.note) out.note = pick(ref.note, lang);
  if (ref.anchor && live?.anchors) {
    const a = live.anchors[ref.anchor];
    if (a && Number.isFinite(a.value) && a.value > 0) {
      out.current = `${pick(ANCHOR_META[ref.anchor].label, lang)}: ${formatAnchor(ref.anchor, a.value, lang)}`;
      const v = anchorDisplayValue(ref.anchor, a.value);
      if (ref.threshold !== undefined) {
        const dir = ref.direction ?? 'above';
        const thr = ref.threshold;
        const thrText = formatNum(thr, lang, thr % 1 === 0 ? 0 : 2);
        const met = dir === 'above' ? v > thr : v < thr;
        const pct = ((thr - v) / v) * 100;
        const pctText = `${pct > 0 ? '+' : '−'}${formatNum(Math.abs(pct), lang, 1)}%`;
        if (met) {
          out.gap = lang === 'zh'
            ? `目前已${dir === 'above' ? '高于' : '低于'} ${thrText}`
            : lang === 'en'
              ? `already ${dir === 'above' ? 'above' : 'below'} ${thrText}`
              : `hiện đã ${dir === 'above' ? 'trên' : 'dưới'} mốc ${thrText}`;
        } else {
          out.gap = lang === 'zh'
            ? `还需 ${pctText} 才能${dir === 'above' ? '超过' : '跌破'} ${thrText}`
            : lang === 'en'
              ? `needs ${pctText} to ${dir === 'above' ? 'clear' : 'fall below'} ${thrText}`
              : `cần ${pctText} để ${dir === 'above' ? 'vượt' : 'xuống dưới'} ${thrText}`;
        }
      }
      if (ref.ranges) {
        for (const [id, [lo, hi]] of Object.entries(ref.ranges)) {
          if ((lo === null || v >= lo) && (hi === null || v < hi)) {
            out.currentOutcomeId = id;
            const name = outcomeLabel ? outcomeLabel(id) : id;
            out.gap = lang === 'zh' ? `目前处于“${name}”区间` : lang === 'en' ? `currently in "${name}"` : `đang nằm trong vùng "${name}"`;
            break;
          }
        }
      }
    }
  }
  if (ref.world && live?.world) {
    const hit = findWorldOutcome(live.world, ref.world.slugPrefix, ref.world.outcome);
    if (hit) {
      out.worldProb = hit.outcome.prob;
      out.worldUrl = hit.event.url;
    }
  }
  return out;
}

/* ───────────────────────────── Scoring forecasts ───────────────────────────── */

/** Brier score for one binary forecast: (p − o)², 0 is perfect, 0.25 is a coin flip, 1 is the worst. */
export function brierScore(prob: number, happened: boolean): number {
  const p = Math.min(1, Math.max(0, prob));
  const o = happened ? 1 : 0;
  return Math.round((p - o) ** 2 * 10000) / 10000;
}

/** Expected payout of 1 share bought at `priceCents` if the true chance is `belief` (0–1): edge in cents. */
export function expectedEdgeCents(priceCents: number, belief: number): number {
  return Math.round((belief * 100 - priceCents) * 10) / 10;
}

/** Implied probability from decimal odds-like price after removing the overround of a set of outcomes. */
export function normalizeOutcomes(probs: number[]): number[] {
  const total = probs.reduce((s, p) => s + Math.max(0, p), 0);
  if (total <= 0) return probs.map(() => 0);
  return probs.map((p) => Math.max(0, p) / total);
}
