/**
 * Bộ phân tích thị trường chạy trên trình duyệt, không cần khóa AI: đọc một chuỗi giá, tự viết kết luận và dựng báo cáo.
 * Chỉ mô tả số liệu đã có. Không đưa khuyến nghị mua, bán, nắm giữ hay giá mục tiêu: việc đó cần giấy phép tư vấn
 * đầu tư chứng khoán (Luật Chứng khoán, khoản 32 Điều 4 và khoản 4 Điều 12).
 */
import type { Extras } from '../../sim/report/ReportPanel.tsx';
import { fmt, localeOf, signed } from '../../sim/report/reportNumbers.ts';
import type { Block, Cell, ReportDoc, ReportLang, Tone } from '../../sim/report/reportTypes.ts';
import { barChart, lineChart, SERIES, type Svg } from './charts.ts';
import {
  bootstrapCone, cleanSeries, coneCheck, correlation, driftT, drawdown, ewmaVol, isoDay, lastDays, logReturns, monthly, perYear, quantile, ruleTest, sma, stdev, varianceRatio, weeklyReturns,
  type Cone, type Corr, type Drawdown, type MonthRow, type Pt, type RuleTest,
} from './stats.ts';

export type RangeId = '3m' | '6m' | '1y' | '5y';
export const RANGE_DAYS: Record<RangeId, number> = { '3m': 92, '6m': 183, '1y': 366, '5y': 1830 };

export interface Finding {
  tone: Tone;
  text: string;
}
export interface Facts {
  findings: Finding[];
  blocks: Block[];
}
export interface SeriesInfo {
  name: string;
  unit: string;
  source: string;
  points: Pt[];
  /** false: chỉ số theo dõi, không mua bán được (TVL, giá xăng bán lẻ…) */
  tradable: boolean;
  /** tính bằng tiền đồng */
  vnd: boolean;
  note?: string;
}
export interface MarketInput {
  lang: ReportLang;
  pageTitle: string;
  url: string;
  at: Date;
  range: RangeId;
  /** số tháng nhìn tới */
  months: number;
  /** số tiền minh họa, đồng */
  amount: number;
  /** phí và chênh lệch cho một vòng mua rồi bán, % */
  costPct: number;
  /** lãi suất tiết kiệm để so sánh, %/năm */
  depositPct: number | null;
  main: SeriesInfo | null;
  peers: SeriesInfo[];
  facts: Facts | null;
  /** tên các chuỗi không tải được */
  missing: string[];
}

export const MIN_POINTS = 20;

export interface SeriesStats {
  pts: Pt[];
  n: number;
  ppy: number;
  first: Pt;
  last: Pt;
  change: number;
  cagr: number | null;
  high: Pt;
  low: Pt;
  /** 0 = đáy khung, 1 = đỉnh khung */
  position: number;
  vol: number;
  recentVol: number;
  dd: Drawdown;
  fast: number;
  slow: number;
  maFast: (number | null)[];
  maSlow: (number | null)[];
  trend: 'up' | 'down' | 'mixed' | 'unknown';
  tDrift: number;
  vr: { q: number; vr: number; z: number };
  var95: number | null;
  es95: number | null;
  best: { t: number; ch: number };
  worst: { t: number; ch: number };
  rule: RuleTest | null;
  cone: Cone | null;
  coneSteps: number;
  check: { hits: number; total: number };
  months: MonthRow[];
  /** số ngày từ điểm giá cuối tới lúc phân tích */
  ageDays: number;
}

export function analyseSeries(raw: Pt[], opts: { range: RangeId; months: number; costPct: number; now: number }): SeriesStats | null {
  const pts = lastDays(cleanSeries(raw), RANGE_DAYS[opts.range]);
  const n = pts.length;
  if (n < MIN_POINTS) return null;
  const r = logReturns(pts);
  const ppy = perYear(pts);
  const first = pts[0];
  const last = pts[n - 1];
  const years = (last.t - first.t) / (365.25 * 86_400);
  const high = pts.reduce((a, b) => (b.v > a.v ? b : a));
  const low = pts.reduce((a, b) => (b.v < a.v ? b : a));
  const daily = ppy > 150;
  const [fast, slow] = daily ? [20, 50] : [10, 40];
  const maFast = sma(pts, fast);
  const maSlow = sma(pts, slow);
  const [f, s] = [maFast[n - 1], maSlow[n - 1]];
  const trend = f === null || s === null ? 'unknown' : last.v > f && f > s ? 'up' : last.v < f && f < s ? 'down' : 'mixed';
  const sd = stdev(r);
  const q = daily ? 5 : 4;
  const steps = Math.max(1, Math.round((opts.months / 12) * ppy));
  // Nhìn xa hơn một nửa khung dữ liệu thì vùng dao động không còn cơ sở
  const cone = r.length >= 40 && steps <= r.length / 2 && sd > 0 ? bootstrapCone(r, steps, 2000) : null;
  const simple = r.map((x) => Math.exp(x) - 1);
  const v5 = quantile(simple, 0.05);
  const at = (i: number) => ({ t: pts[i + 1].t, ch: simple[i] });
  const recent = ewmaVol(r);
  return {
    pts,
    n,
    ppy,
    first,
    last,
    change: last.v / first.v - 1,
    cagr: years >= 1.5 ? (last.v / first.v) ** (1 / years) - 1 : null,
    high,
    low,
    position: high.v > low.v ? (last.v - low.v) / (high.v - low.v) : 0.5,
    vol: sd * Math.sqrt(ppy),
    recentVol: recent * Math.sqrt(ppy),
    dd: drawdown(pts),
    fast,
    slow,
    maFast,
    maSlow,
    trend,
    tDrift: sd > 0 ? driftT(r) : NaN,
    vr: { q, ...varianceRatio(r, q) },
    var95: r.length >= 60 ? v5 : null,
    es95: r.length >= 60 ? simple.filter((x) => x <= v5).reduce((a, x, _, arr) => a + x / arr.length, 0) : null,
    best: at(simple.indexOf(simple.reduce((a, b) => Math.max(a, b), -Infinity))),
    worst: at(simple.indexOf(simple.reduce((a, b) => Math.min(a, b), Infinity))),
    rule: ruleTest(pts, fast, slow, opts.costPct),
    cone,
    coneSteps: steps,
    check: cone ? coneCheck(pts, steps) : { hits: 0, total: 0 },
    months: monthly(pts, opts.now / 1000),
    ageDays: Math.max(0, Math.floor((opts.now / 1000 - last.t) / 86_400)),
  };
}

export interface PeerRow {
  info: SeriesInfo;
  pts: Pt[];
  change: number;
  vol: number;
  maxDd: number;
  corr: Corr | null;
}
/** So sánh trên đúng khoảng thời gian mà mọi chuỗi đều có giá. Dòng đầu là chuỗi chính. */
export function comparePeers(main: SeriesInfo, peers: SeriesInfo[], range: RangeId): PeerRow[] {
  const all = [main, ...peers].map((info) => ({ info, pts: lastDays(cleanSeries(info.points), RANGE_DAYS[range]) })).filter((x, i) => i === 0 || x.pts.length >= MIN_POINTS);
  if (all.length < 2) return [];
  const from = Math.max(...all.map((x) => x.pts[0].t)) - 3 * 86_400;
  const to = Math.min(...all.map((x) => x.pts[x.pts.length - 1].t)) + 3 * 86_400;
  const cut = all.map((x) => ({ ...x, pts: x.pts.filter((p) => p.t >= from && p.t <= to) })).filter((x, i) => i === 0 || x.pts.length >= 10);
  if (cut.length < 2 || cut[0].pts.length < 10) return [];
  return cut.map((x, i) => {
    const w = weeklyReturns(x.pts, x.pts).map((p) => p[0]);
    return {
      ...x,
      change: x.pts[x.pts.length - 1].v / x.pts[0].v - 1,
      vol: stdev(w) * Math.sqrt(52),
      maxDd: drawdown(x.pts).max,
      corr: i ? correlation(weeklyReturns(cut[0].pts, x.pts)) : null,
    };
  });
}

const picker = (lang: ReportLang) => (vi: string, en: string, zh: string) => (lang === 'vi' ? vi : lang === 'zh' ? zh : en);
export const digitsFor = (v: number): number => (Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 10 ? 2 : Math.abs(v) >= 0.1 ? 4 : 8);

export interface MarketResult {
  findings: Finding[];
  stats: SeriesStats | null;
  peers: PeerRow[];
  /** các khối biểu đồ và bảng để xem ngay trên màn hình, vẽ theo bề rộng cho trước */
  blocks: (width: number) => Block[];
  build: (x: Extras) => ReportDoc;
}

export function runMarketAnalysis(p: MarketInput): MarketResult {
  const { lang, main } = p;
  const t = picker(lang);
  const f = (v: number, d = 1) => fmt(v, lang, d);
  const pc = (v: number, d = 1) => `${f(v * 100, d)}%`;
  const sp = (v: number, d = 1) => `${signed(v * 100, lang, d)}%`;
  const date = (s: number) => new Date(`${isoDay(s)}T00:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-GB' : localeOf(lang), { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
  const monthLabel = (ym: string) => (lang === 'zh' ? ym : `${ym.slice(5)}/${ym.slice(2, 4)}`);
  const price = (v: number) => `${f(v, digitsFor(v))} ${main?.unit ?? ''}`.trim();
  const money = (v: number) => (lang === 'vi' ? `${f(v / 1e6, 1)} triệu đồng` : lang === 'zh' ? `${f(v / 1e4, 0)} 万越南盾` : `VND ${f(v / 1e6, 1)}M`);
  const s = main ? analyseSeries(main.points, { range: p.range, months: p.months, costPct: main.tradable ? p.costPct : 0, now: p.at.getTime() }) : null;
  const peers = main && s ? comparePeers(main, p.peers, p.range) : [];
  const months = t(`${p.months} tháng`, p.months === 1 ? '1 month' : `${p.months} months`, `${p.months} 个月`);
  const step = s && s.ppy > 150 ? t('ngày', 'day', '日') : s && s.ppy > 40 && s.ppy < 70 ? t('tuần', 'week', '周') : t('kỳ', 'period', '期');
  const out: Finding[] = [];
  const add = (tone: Tone, vi: string, en: string, zh: string) => out.push({ tone, text: t(vi, en, zh) });

  if (main && !s) add('warn', `${main.name}: chưa đủ ${MIN_POINTS} mức giá trong khung này để phân tích. Hãy chọn khung dài hơn.`, `${main.name}: fewer than ${MIN_POINTS} prices in this window. Choose a longer one.`, `${main.name}：该区间价格不足 ${MIN_POINTS} 个，请选择更长区间。`);
  if (main && s) {
    const nm = main.name;
    const up = s.change >= 0;
    add('info',
      `Từ ${date(s.first.t)} đến ${date(s.last.t)}, ${nm} ${up ? 'tăng' : 'giảm'} ${pc(Math.abs(s.change))}, từ ${price(s.first.v)} ${up ? 'lên' : 'xuống'} ${price(s.last.v)}${s.cagr !== null ? `, tức ${sp(s.cagr)} mỗi năm` : ''}. Giá đang ở mức ${f(s.position * 100, 0)}/100 giữa đáy và đỉnh của khung.`,
      `From ${date(s.first.t)} to ${date(s.last.t)}, ${nm} ${up ? 'rose' : 'fell'} ${pc(Math.abs(s.change))}, from ${price(s.first.v)} to ${price(s.last.v)}${s.cagr !== null ? `, or ${sp(s.cagr)} a year` : ''}. It sits at ${f(s.position * 100, 0)}/100 between the low and the high of the window.`,
      `${date(s.first.t)} 至 ${date(s.last.t)}，${nm}${up ? '上涨' : '下跌'} ${pc(Math.abs(s.change))}，从 ${price(s.first.v)} 到 ${price(s.last.v)}${s.cagr !== null ? `，年化 ${sp(s.cagr)}` : ''}。当前位于区间低点到高点的 ${f(s.position * 100, 0)}/100 处。`);
    const sure = Number.isFinite(s.tDrift) && Math.abs(s.tDrift) >= 1.96;
    const shape = s.trend === 'up' ? t(`Giá nằm trên trung bình ${s.fast} và ${s.slow} ${step}, cấu trúc tăng.`, `Price is above its ${s.fast}- and ${s.slow}-${step} averages, an upward structure.`, `价格高于 ${s.fast} 与 ${s.slow} ${step}均线，呈上行结构。`)
      : s.trend === 'down' ? t(`Giá nằm dưới trung bình ${s.fast} và ${s.slow} ${step}, cấu trúc giảm.`, `Price is below its ${s.fast}- and ${s.slow}-${step} averages, a downward structure.`, `价格低于 ${s.fast} 与 ${s.slow} ${step}均线，呈下行结构。`)
      : s.trend === 'mixed' ? t(`Giá và hai đường trung bình ${s.fast}, ${s.slow} ${step} không cùng hướng.`, `Price and its ${s.fast}- and ${s.slow}-${step} averages disagree.`, `价格与 ${s.fast}、${s.slow} ${step}均线方向不一致。`)
      : t('Khung này quá ngắn để tính đủ hai đường trung bình.', 'The window is too short for both moving averages.', '区间过短，无法计算两条均线。');
    if (s.vol > 0)
      out.push({ tone: 'info', text: `${shape} ${sure
        ? t(`Đà ${s.tDrift > 0 ? 'tăng' : 'giảm'} trong khung đủ rõ để khó giải thích chỉ bằng may rủi (t = ${f(s.tDrift, 2)}), nhưng đó là chuyện đã qua.`, `The ${s.tDrift > 0 ? 'rise' : 'fall'} is clear enough that chance alone is an unlikely explanation (t = ${f(s.tDrift, 2)}), though it describes the past.`, `区间内的${s.tDrift > 0 ? '涨势' : '跌势'}较明显，难以仅用偶然解释（t = ${f(s.tDrift, 2)}），但这只说明过去。`)
        : Number.isFinite(s.tDrift) ? t(`Mức tăng giảm cả khung chưa vượt được dao động ngẫu nhiên (t = ${f(s.tDrift, 2)}, cần ít nhất 1,96).`, `The move over the window does not stand out from random noise (t = ${f(s.tDrift, 2)}; 1.96 is needed).`, `区间涨跌尚未超出随机波动（t = ${f(s.tDrift, 2)}，需达到 1.96）。`) : ''}` });
    if (s.dd.max < 0) {
      const lost = main.tradable ? t(` ${money(p.amount)} mua đúng đỉnh có lúc chỉ còn ${money(p.amount * (1 + s.dd.max))}.`, ` ${money(p.amount)} invested at the peak was worth ${money(p.amount * (1 + s.dd.max))} at the worst point.`, ` 在最高点投入 ${money(p.amount)}，最低时仅剩 ${money(p.amount * (1 + s.dd.max))}。`) : '';
      add(s.dd.max <= -0.2 ? 'bad' : 'warn',
        `Đợt giảm sâu nhất là ${pc(-s.dd.max)} (${date(s.dd.peakT)} đến ${date(s.dd.troughT)}), ${s.dd.recoverT ? `về lại đỉnh cũ ngày ${date(s.dd.recoverT)}` : 'đến nay chưa về lại đỉnh cũ'}.${lost}`,
        `The deepest fall was ${pc(-s.dd.max)} (${date(s.dd.peakT)} to ${date(s.dd.troughT)}), ${s.dd.recoverT ? `recovered on ${date(s.dd.recoverT)}` : 'not yet recovered'}.${lost}`,
        `最大跌幅为 ${pc(-s.dd.max)}（${date(s.dd.peakT)} 至 ${date(s.dd.troughT)}），${s.dd.recoverT ? `于 ${date(s.dd.recoverT)} 收复` : '至今尚未收复'}。${lost}`);
    }
    if (s.vol > 0) {
      const k = s.recentVol / s.vol;
      if (Number.isFinite(k)) add(k > 1.3 ? 'warn' : 'info',
        `Mức dao động ${pc(s.vol)}/năm; gần đây ${pc(s.recentVol)}, ${k > 1.3 ? 'mạnh hơn hẳn bình thường' : k < 0.75 ? 'êm hơn bình thường' : 'quanh mức bình thường'}.`,
        `Volatility is ${pc(s.vol)} a year; lately ${pc(s.recentVol)}, ${k > 1.3 ? 'well above normal' : k < 0.75 ? 'calmer than usual' : 'about normal'}.`,
        `年化波动率 ${pc(s.vol)}；近期为 ${pc(s.recentVol)}，${k > 1.3 ? '明显高于常态' : k < 0.75 ? '低于常态' : '接近常态'}。`);
    } else add('info', 'Giá không đổi trong cả khung nên không có gì để đo rủi ro.', 'The price did not move in this window, so there is no risk to measure.', '区间内价格未变动，无法衡量风险。');
    if (s.cone) {
      const e = s.cone.steps[s.cone.steps.length - 1];
      const good = s.check.total >= 5;
      const c = good ? t(` Thử lại trên quá khứ: giá thật nằm trong vùng ${s.check.hits}/${s.check.total} lần.`, ` Tested on the past: the real price landed inside ${s.check.hits} of ${s.check.total} times.`, ` 历史回测：实际价格落入区间 ${s.check.hits}/${s.check.total} 次。`)
        : t(' Khung này chưa đủ dài để thử lại vùng đó trên quá khứ.', ' The window is too short to test that range on the past.', ' 区间过短，无法对该范围进行历史检验。');
      const bad = good && s.check.hits / s.check.total < 0.75;
      add(bad ? 'warn' : 'info',
        `Nếu dao động như trong khung và không giả định xu hướng, sau ${months} có 90% khả năng thay đổi từ ${sp(e.lo)} đến ${sp(e.hi)}.${c}${bad ? ' Tỷ lệ này thấp hơn 90%, nên rủi ro thật có thể lớn hơn.' : ''}`,
        `If it keeps moving as in this window, with no trend assumed, the ${months} change falls between ${sp(e.lo)} and ${sp(e.hi)} with 90% probability.${c}${bad ? ' That is below 90%, so the true risk may be larger.' : ''}`,
        `若保持区间内的波动方式且不假设趋势，${months}后的变动有 90% 概率在 ${sp(e.lo)} 至 ${sp(e.hi)} 之间。${c}${bad ? ' 低于 90%，实际风险可能更大。' : ''}`);
    }
    if (Number.isFinite(s.vr.z)) {
      const v = Math.abs(s.vr.z) < 1.96
        ? t('Biến động quá khứ không cho thấy quy luật rõ để đoán bước tiếp theo.', 'Past moves show no clear pattern for guessing the next step.', '历史波动未显示可用于推测下一步的明显规律。')
        : s.vr.vr > 1 ? t('Giá có quán tính: các bước liền nhau hay cùng chiều.', 'Moves show inertia: neighbouring steps tend to share a direction.', '价格有惯性：相邻变动往往同向。')
          : t('Giá hay đảo chiều: bước sau thường bù lại bước trước.', 'Moves tend to reverse: one step often offsets the last.', '价格易反转：后一步常抵消前一步。');
      const rl = s.rule && main.tradable ? t(` Thử quy tắc trung bình ${s.rule.fast}/${s.rule.slow} ${step} trong khung: ${sp(s.rule.rule)} sau phí, so với ${sp(s.rule.hold)} nếu chỉ giữ.`, ` The ${s.rule.fast}/${s.rule.slow}-${step} average rule made ${sp(s.rule.rule)} after costs, against ${sp(s.rule.hold)} for simply holding.`, ` 区间内 ${s.rule.fast}/${s.rule.slow} ${step}均线规则扣费后为 ${sp(s.rule.rule)}，单纯持有为 ${sp(s.rule.hold)}。`) : '';
      out.push({ tone: 'info', text: v + rl });
    }
    if (main.tradable && p.depositPct !== null) {
      const yrs = (s.last.t - s.first.t) / (365.25 * 86_400);
      const dep = (1 + p.depositPct / 100) ** yrs - 1;
      const net = (1 + s.change) * (1 - p.costPct / 200) ** 2 - 1;
      const fx = main.vnd ? '' : t(' Chưa tính thay đổi tỷ giá.', ' Exchange-rate changes are not included.', ' 未计汇率变动。');
      add(net >= dep ? 'good' : 'warn',
        `Mua đầu khung và bán hôm nay được ${sp(net)} sau phí ${f(p.costPct, 2)}%; gửi tiết kiệm ${f(p.depositPct, 2)}%/năm cùng thời gian được ${sp(dep)}.${fx}`,
        `Buying at the start and selling now gives ${sp(net)} after ${f(p.costPct, 2)}% costs; a ${f(p.depositPct, 2)}% deposit over the same time gives ${sp(dep)}.${fx}`,
        `期初买入、现在卖出，扣除 ${f(p.costPct, 2)}% 成本后为 ${sp(net)}；同期 ${f(p.depositPct, 2)}% 年利率存款为 ${sp(dep)}。${fx}`);
    }
    const c = peers.filter((x) => x.corr).sort((a, b) => Math.abs((b.corr as Corr).r) - Math.abs((a.corr as Corr).r))[0];
    if (c?.corr) {
      const k = c.corr;
      const none = k.lo <= 0 && k.hi >= 0;
      add('info',
        none ? `Chưa thấy ${nm} đi cùng nhịp rõ rệt với các kênh đã chọn. Gần nhất là ${c.info.name}, tương quan theo tuần ${f(k.r, 2)}.` : `${nm} đi ${k.r > 0 ? 'cùng' : 'ngược'} chiều rõ nhất với ${c.info.name}: tương quan theo tuần ${f(k.r, 2)} (khoảng tin cậy ${f(k.lo, 2)} đến ${f(k.hi, 2)}).`,
        none ? `${nm} shows no clear link with the chosen markets. The closest is ${c.info.name}, weekly correlation ${f(k.r, 2)}.` : `${nm} moves most clearly ${k.r > 0 ? 'with' : 'against'} ${c.info.name}: weekly correlation ${f(k.r, 2)} (confidence range ${f(k.lo, 2)} to ${f(k.hi, 2)}).`,
        none ? `${nm}与所选市场没有明显联动。最接近的是${c.info.name}，周相关系数 ${f(k.r, 2)}。` : `${nm}与${c.info.name}${k.r > 0 ? '同向' : '反向'}最明显：周相关系数 ${f(k.r, 2)}（置信区间 ${f(k.lo, 2)} 至 ${f(k.hi, 2)}）。`);
    }
    const holes = s.pts.slice(1).filter((x, i) => x.t - s.pts[i].t > Math.max(20, (8 * 365) / s.ppy) * 86_400).length;
    if (holes) add('warn', `Nguồn thiếu giá ở ${holes} quãng dài trong khung, nên mức dao động và đường trung bình kém chính xác hơn.`, `The source has ${holes} long ${holes === 1 ? 'gap' : 'gaps'} in this window, so volatility and averages are less accurate.`, `数据源在该区间有 ${holes} 段较长缺口，波动率与均线准确性较低。`);
    if (s.ageDays > Math.max(7, (3 * 365) / s.ppy)) add('warn', `Giá mới nhất đã ${s.ageDays} ngày tuổi, có thể nguồn đang chậm.`, `The latest price is ${s.ageDays} days old; the source may be delayed.`, `最新价格已是 ${s.ageDays} 天前，数据源可能延迟。`);
  }
  if (p.missing.length) add('warn', `Không tải được: ${p.missing.join(', ')}. Các phần khác vẫn tính bình thường.`, `Could not load: ${p.missing.join(', ')}. The rest was computed as usual.`, `无法加载：${p.missing.join('、')}。其余部分正常计算。`);
  const findings = [...(p.facts?.findings ?? []), ...out];

  const svg = (title: string, c: Svg, legend?: { label: string; color: string }[]): Block => ({ t: 'chart', title, ...c, legend });
  const blocks = (W: number): Block[] => {
    const b: Block[] = [...(p.facts?.blocks ?? [])];
    if (!main || !s) return b;
    const h = (text: string) => b.push({ t: 'h', text });
    const kd = (v: number) => (Math.abs(v) >= 1e6 ? 0 : digitsFor(v));
    const ax = (v: number) => (Math.abs(v) >= 1e12 ? `${f(v / 1e12, 2)}T` : Math.abs(v) >= 1e9 ? `${f(v / 1e9, 1)}B` : Math.abs(v) >= 1e6 ? `${f(v / 1e6, 1)}M` : f(v, Math.min(kd(v), 4)));
    h(t(`Diễn biến ${main.name}`, `${main.name}: price history`, `${main.name}走势`));
    const stepSec = (365.25 * 86_400) / s.ppy;
    const band = s.cone ? [{ t: s.last.t, lo: s.last.v, hi: s.last.v }, ...s.cone.steps.map((c, i) => ({ t: s.last.t + (i + 1) * stepSec, lo: s.last.v * (1 + c.lo), hi: s.last.v * (1 + c.hi) }))] : [];
    const line = (m: (number | null)[]) => s.pts.flatMap((x, i) => (m[i] === null ? [] : [{ t: x.t, v: m[i] as number }]));
    const lines = [
      { points: s.pts, color: SERIES[0], label: main.name },
      { points: line(s.maFast), color: SERIES[1], width: 1.5, label: t(`Trung bình ${s.fast} ${step}`, `${s.fast}-${step} average`, `${s.fast} ${step}均线`) },
      { points: line(s.maSlow), color: SERIES[2], width: 1.5, dash: true, label: t(`Trung bình ${s.slow} ${step}`, `${s.slow}-${step} average`, `${s.slow} ${step}均线`) },
    ].filter((x) => x.points.length > 1);
    b.push(svg(`${main.name} (${main.unit})`, lineChart({ width: W, height: 270, lines, band, fmt: ax, date }), [...lines.map((x) => ({ label: x.label, color: x.color })), ...(band.length ? [{ label: t(`Vùng dao động 90% trong ${months} tới, không phải dự báo giá`, `90% range for the next ${months}, not a price forecast`, `未来${months} 90% 波动区间，非价格预测`), color: '#CFE2F9' }] : [])]));
    if (s.dd.max < 0) b.push(svg(t('Mức giảm so với đỉnh gần nhất', 'Fall from the latest peak', '较前高的跌幅'), lineChart({ width: W, height: 170, lines: [{ points: s.dd.path, color: SERIES[1] }], fmt: (v) => `${f(v * 100, 0)}%`, date, zero: true, fill: true })));
    const ms = s.months.slice(-24);
    if (ms.length >= 3) b.push(svg(t('Tăng giảm từng tháng', 'Change by month', '每月涨跌'), barChart(ms.map((m) => ({ label: monthLabel(m.ym), v: m.ch, text: `${signed(m.ch * 100, lang, 1)}%` })), W)));

    h(t('Bảng chỉ số', 'Key figures', '关键指标'));
    const row = (a: string, v: Cell, c: string): Cell[] => [a, v, c];
    const rows: Cell[][] = [
      row(t('Giá mới nhất', 'Latest price', '最新价格'), price(s.last.v), date(s.last.t)),
      row(t('Thay đổi cả khung', 'Change over the window', '区间涨跌'), sp(s.change), t(`${s.n} mức giá từ ${date(s.first.t)}`, `${s.n} prices since ${date(s.first.t)}`, `自 ${date(s.first.t)} 起 ${s.n} 个价格`)),
      ...(s.cagr !== null ? [row(t('Bình quân mỗi năm', 'Annual average', '年化涨跌'), sp(s.cagr), t('Lãi kép', 'Compounded', '复利计算'))] : []),
      row(t('Cao nhất', 'Highest', '最高'), price(s.high.v), date(s.high.t)),
      row(t('Thấp nhất', 'Lowest', '最低'), price(s.low.v), date(s.low.t)),
      row(t('Dao động một năm', 'Yearly volatility', '年化波动率'), pc(s.vol), t('Độ lệch chuẩn của lợi suất, quy ra năm', 'Standard deviation of returns, annualised', '收益率标准差年化')),
      ...(Number.isFinite(s.recentVol) ? [row(t('Dao động gần đây', 'Recent volatility', '近期波动率'), pc(s.recentVol), t('Trọng số dồn về các phiên mới', 'Weighted towards recent sessions', '近期数据权重更高'))] : []),
      row(t('Giảm sâu nhất', 'Deepest fall', '最大回撤'), sp(s.dd.max), `${date(s.dd.peakT)} – ${date(s.dd.troughT)}`),
      row(t('Đang cách đỉnh', 'Below the peak now', '距前高'), sp(s.dd.current), ''),
      ...(s.var95 !== null && s.es95 !== null ? [
        row(t(`Mức lỗ một ${step} hiếm gặp (VaR 95%)`, `Rare one-${step} loss (95% VaR)`, `单${step}罕见亏损 (95% VaR)`), sp(s.var95, 2), t(`Cứ 20 ${step} có khoảng 1 ${step} tệ hơn mức này`, `About 1 ${step} in 20 was worse`, `约每 20 ${step}有 1 ${step}更差`)),
        row(t('Lỗ bình quân khi vượt mức đó', 'Average loss beyond it', '超出时的平均亏损'), sp(s.es95, 2), 'Expected Shortfall 95%'),
      ] : []),
      row(t(`${step[0].toUpperCase()}${step.slice(1)} tăng mạnh nhất`, `Best ${step}`, `最大单${step}涨幅`), sp(s.best.ch, 2), date(s.best.t)),
      row(t(`${step[0].toUpperCase()}${step.slice(1)} giảm mạnh nhất`, `Worst ${step}`, `最大单${step}跌幅`), sp(s.worst.ch, 2), date(s.worst.t)),
      ...(Number.isFinite(s.tDrift) ? [row(t('Độ rõ của xu hướng (t)', 'Trend clarity (t)', '趋势显著性 (t)'), f(s.tDrift, 2), t('Vượt ±1,96 mới coi là rõ', 'Beyond ±1.96 counts as clear', '超过 ±1.96 才算显著'))] : []),
      ...(Number.isFinite(s.vr.z) ? [row(t(`Tỷ số phương sai ${s.vr.q} ${step}`, `${s.vr.q}-${step} variance ratio`, `${s.vr.q} ${step}方差比`), f(s.vr.vr, 2), t(`z = ${f(s.vr.z, 2)}; trên 1 là có quán tính, dưới 1 là hay đảo chiều`, `z = ${f(s.vr.z, 2)}; above 1 inertia, below 1 reversal`, `z = ${f(s.vr.z, 2)}；大于 1 为惯性，小于 1 为反转`))] : []),
    ];
    b.push({ t: 'table', title: t('Chỉ số chính', 'Key figures', '关键指标'), head: [t('Chỉ số', 'Figure', '指标'), t('Giá trị', 'Value', '数值'), t('Ghi chú', 'Note', '说明')], rows });

    if (s.cone && main.tradable) {
      const e = s.cone.final;
      const cell = (v: number): Cell[] => [sp(v), price(s.last.v * (1 + v)), money(p.amount * (1 + v) * (1 - p.costPct / 200) ** 2)];
      h(t(`${months} tới có thể dao động tới đâu`, `How far it could move in ${months}`, `未来${months}可能的波动范围`));
      b.push({ t: 'p', muted: true, text: t('Lấy mẫu lại 2.000 lần từ biến động trong khung, giả định xu hướng bằng 0. Đây là thước đo rủi ro, không phải dự báo giá.', '2,000 resamples of the moves in this window with zero trend assumed. This measures risk; it is not a price forecast.', '对区间内波动重抽样 2,000 次，假设趋势为零。用于衡量风险，不是价格预测。') });
      b.push({ t: 'table', title: t('Các kịch bản', 'Scenarios', '情景'), head: [t('Trường hợp', 'Case', '情形'), t('Thay đổi', 'Change', '变动'), t('Mức giá', 'Price', '价格'), t(`${money(p.amount)} còn lại, sau phí`, `${money(p.amount)} becomes, after costs`, `${money(p.amount)} 扣费后变为`)], rows: [
        [t('Xấu (5% tệ nhất bắt đầu từ đây)', 'Bad (worst 5% starts here)', '较差（最差 5% 的起点）'), ...cell(quantile(e, 0.05))],
        [t('Hơi xấu (1/4 trường hợp tệ hơn)', 'Weak (1 in 4 is worse)', '偏弱（四分之一更差）'), ...cell(quantile(e, 0.25))],
        [t('Giữa', 'Middle', '中间'), ...cell(quantile(e, 0.5))],
        [t('Hơi tốt (1/4 trường hợp tốt hơn)', 'Firm (1 in 4 is better)', '偏强（四分之一更好）'), ...cell(quantile(e, 0.75))],
        [t('Tốt (5% tốt nhất bắt đầu từ đây)', 'Good (best 5% starts here)', '较好（最好 5% 的起点）'), ...cell(quantile(e, 0.95))],
      ] });
    }
    if (s.rule && main.tradable) {
      h(t('Thử một quy tắc đơn giản', 'Testing one simple rule', '检验一条简单规则'));
      b.push({ t: 'table', title: t('Quy tắc trung bình động', 'Moving-average rule', '均线规则'), head: ['', t('Theo quy tắc', 'With the rule', '按规则'), t('Chỉ giữ', 'Just holding', '单纯持有')], rows: [
        [t('Kết quả sau phí', 'Result after costs', '扣费后结果'), sp(s.rule.rule), sp(s.rule.hold)],
        [t('Giảm sâu nhất', 'Deepest fall', '最大回撤'), sp(s.rule.ruleDd), sp(s.rule.holdDd)],
        [t('Số lần đổi trạng thái', 'Switches', '切换次数'), String(s.rule.switches), '—'],
        [t('Thời gian đứng trong thị trường', 'Time in the market', '持仓时间占比'), pc(s.rule.inMarket, 0), '100%'],
      ] });
      b.push({ t: 'p', muted: true, text: t(`Tính từ ${date(s.rule.fromT)}. Quy tắc: giữ khi trung bình ${s.rule.fast} ${step} cao hơn trung bình ${s.rule.slow} ${step}, ngược lại đứng ngoài. Một khung thời gian không đủ để kết luận quy tắc tốt hay kém.`, `From ${date(s.rule.fromT)}. Rule: hold while the ${s.rule.fast}-${step} average is above the ${s.rule.slow}-${step} average, otherwise stay out. One window cannot prove a rule good or bad.`, `自 ${date(s.rule.fromT)} 起计算。规则：${s.rule.fast} ${step}均线高于 ${s.rule.slow} ${step}均线时持有，否则空仓。单一区间不足以判断规则优劣。`) });
    }
    if (peers.length > 1) {
      h(t('So với kênh khác', 'Against other markets', '与其他市场比较'));
      const [a, z] = [peers[0].pts[0].t, peers[0].pts[peers[0].pts.length - 1].t];
      b.push(svg(t(`Nếu cùng bắt đầu từ 100 (${date(a)} – ${date(z)})`, `All starting at 100 (${date(a)} – ${date(z)})`, `同以 100 起步（${date(a)} – ${date(z)}）`), lineChart({ width: W, height: 250, lines: peers.map((x, i) => ({ points: x.pts.map((q) => ({ t: q.t, v: (q.v / x.pts[0].v) * 100 })), color: SERIES[i] })), fmt: (v) => f(v, 0), date }), peers.map((x, i) => ({ label: `${x.info.name} ${sp(x.change)}`, color: SERIES[i] }))));
      b.push({ t: 'table', title: t('So sánh', 'Comparison', '比较'), head: [t('Kênh', 'Market', '市场'), t('Thay đổi', 'Change', '涨跌'), t('Dao động một năm', 'Yearly volatility', '年化波动率'), t('Giảm sâu nhất', 'Deepest fall', '最大回撤'), t(`Tương quan với ${main.name}`, `Correlation with ${main.name}`, `与${main.name}的相关性`)], rows: peers.map((x, i) => [x.info.name, sp(x.change), Number.isFinite(x.vol) ? pc(x.vol) : '—', sp(x.maxDd), i ? (x.corr ? `${f(x.corr.r, 2)} (${f(x.corr.lo, 2)} … ${f(x.corr.hi, 2)})` : t('chưa đủ dữ liệu', 'not enough data', '数据不足')) : '—']) });
      b.push({ t: 'p', muted: true, text: t('Mỗi kênh tính theo đồng tiền niêm yết của nó. Tương quan dùng mức thay đổi theo tuần; trong ngoặc là khoảng tin cậy 95%. Đi cùng nhịp không có nghĩa bên này gây ra bên kia.', 'Each market is measured in its own quote currency. Correlations use weekly changes with a 95% confidence range in brackets. Moving together does not mean one causes the other.', '各市场按其报价货币计算。相关性采用周变动，括号内为 95% 置信区间。同步变动不代表因果关系。') });
    }
    return b;
  };

  const build = (x: Extras): ReportDoc => {
    const b: Block[] = [{ t: 'callout', tone: 'info', text: t('Báo cáo mô tả số liệu quá khứ để tham khảo và học tập. Đây không phải khuyến nghị mua, bán hay nắm giữ và không phải dự báo giá.', 'This report describes past data for reference and study. It is not a recommendation to buy, sell or hold, and it is not a price forecast.', '本报告描述历史数据，仅供参考和学习，不构成买入、卖出或持有建议，也不是价格预测。') }];
    b.push({ t: 'h', text: t('Kết luận chính', 'Key findings', '主要结论') });
    findings.forEach((y) => b.push({ t: 'callout', ...y }));
    b.push(...blocks(680));
    const paras = (text: string) => text.split(/\n+/).map((y) => y.replace(/\*\*|^#+\s*/g, '').trim()).filter(Boolean).forEach((y) => b.push({ t: 'p', text: y }));
    if (x.ai?.text) {
      b.push({ t: 'h', text: t('Nhận xét của AI', 'AI commentary', 'AI 点评') });
      b.push({ t: 'p', muted: true, text: t(`Do mô hình ${x.ai.model} viết qua khóa AI cá nhân của người dùng. AI có thể sai, cần đối chiếu với số liệu ở trên.`, `Written by ${x.ai.model} using the reader’s own AI key. AI can be wrong; check it against the figures above.`, `由 ${x.ai.model} 通过用户个人 AI 密钥生成。AI 可能出错，请与上文数据核对。`) });
      paras(x.ai.text);
    }
    if (x.learner.comment.trim()) {
      b.push({ t: 'h', text: t('Nhận định của người lập', 'Author’s own view', '编制人看法') });
      paras(x.learner.comment);
    }
    b.push({ t: 'h', text: t('Cách tính và giới hạn', 'Method and limits', '方法与局限') });
    b.push({ t: 'list', items: [
      ...(main ? [t(`Nguồn giá ${main.name}: ${main.source}.`, `${main.name} prices: ${main.source}.`, `${main.name}价格来源：${main.source}。`)] : []),
      ...(main?.note ? [main.note] : []),
      ...(s ? [
        t('Xu hướng kiểm bằng thống kê t với sai số chuẩn Newey–West; quán tính kiểm bằng tỷ số phương sai Lo–MacKinlay (1988).', 'Trend is tested with a t-statistic using Newey–West standard errors; inertia with the Lo–MacKinlay (1988) variance ratio.', '趋势采用 Newey–West 标准误的 t 统计量检验；惯性采用 Lo–MacKinlay (1988) 方差比检验。'),
        t('Vùng dao động lấy mẫu lại theo khối (Politis và Romano, 1994). Cú sốc chưa từng xảy ra trong khung sẽ không có trong vùng này.', 'The range uses the stationary bootstrap (Politis and Romano, 1994). Shocks that never happened in the window are not reflected.', '波动区间采用平稳自助法（Politis 与 Romano，1994）。区间内未发生过的冲击不会体现。'),
        t('Nghiên cứu về việc đoán giá từ giá quá khứ cho kết quả trái chiều: Huang và cộng sự (2020) thấy bằng chứng yếu, còn Metghalchi (2013) thấy một số quy tắc từng có hiệu quả ở Việt Nam giai đoạn 2002–2012.', 'Research on predicting prices from past prices is mixed: Huang et al. (2020) find weak evidence, while Metghalchi (2013) finds some rules worked in Vietnam in 2002–2012.', '关于用历史价格预测价格的研究结论不一：Huang 等 (2020) 认为证据薄弱，Metghalchi (2013) 则发现部分规则在 2002–2012 年的越南市场曾有效。'),
      ] : []),
      t('Giá trong báo cáo chưa gồm cổ tức, lãi coupon và thuế, trừ khoản phí bạn đã nhập.', 'Prices exclude dividends, coupons and tax, apart from the costs you entered.', '价格不含股息、票息和税费，仅计入你输入的成本。'),
    ] });
    if (main && s) b.push({ t: 'table', only: 'xlsx', title: t('Dữ liệu giá', 'Price data', '价格数据'), head: [t('Ngày', 'Date', '日期'), `${main.name} (${main.unit})`, t('Cách đỉnh (%)', 'Below peak (%)', '距前高 (%)')], rows: s.pts.map((q, i) => [isoDay(q.t), q.v, Math.round(s.dd.path[i].v * 1e4) / 100]) });
    const meta: [string, string][] = [
      [t('Chuyên mục', 'Section', '栏目'), p.pageTitle],
      ...(s ? [[t('Khung dữ liệu', 'Window', '数据区间'), `${date(s.first.t)} – ${date(s.last.t)}`] as [string, string]] : []),
      ...(x.learner.name.trim() ? [[t('Người lập', 'Prepared by', '编制人'), x.learner.name.trim()] as [string, string]] : []),
      ...(x.learner.group.trim() ? [[t('Lớp, đơn vị', 'Class or organisation', '班级或单位'), x.learner.group.trim()] as [string, string]] : []),
      [t('Thời điểm', 'Created', '生成时间'), p.at.toLocaleString(lang === 'en' ? 'en-GB' : localeOf(lang), { dateStyle: 'long', timeStyle: 'short' })],
      [t('Trang', 'Page', '页面'), p.url],
    ];
    return {
      lang,
      title: t('Báo cáo phân tích thị trường', 'Market analysis report', '市场分析报告'),
      subtitle: main?.name ?? p.pageTitle,
      meta,
      blocks: b,
      footer: t('Tạo trên trình duyệt tại vneconomics.com, không lưu trên máy chủ. Không phải khuyến nghị đầu tư.', 'Created in the browser at vneconomics.com, not stored on the server. Not investment advice.', '在 vneconomics.com 的浏览器中生成，服务器不保存。不构成投资建议。'),
    };
  };
  return { findings, stats: s, peers, blocks, build };
}
