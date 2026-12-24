/**
 * Bộ phân tích nhật ký giao dịch của 5 sàn mô phỏng, chạy trên trình duyệt, không cần khóa AI.
 * Chỉ số: kỳ vọng mỗi lệnh, hệ số lợi nhuận, tỷ lệ thắng hòa vốn, khoảng tin cậy Wilson 95% của tỷ lệ thắng, kiểm định t cho
 * lãi/lỗ trung bình, sụt giảm tối đa, chuỗi thua, mức tập trung (HHI), thói quen tăng cỡ lệnh sau khi thua, thời gian giữ lệnh
 * lãi so với lệnh lỗ (hiệu ứng ngược vị thế, Shefrin và Statman 1985).
 */
import type { SimExchangePosition, SimTradeSettlement } from '../simExchangeService.ts';
import { curveChart } from './reportCharts.ts';
import { footerText, pickLang } from './labEngine.ts';
import { fmt, localeOf, signed } from './reportNumbers.ts';
import type { Block, ReportDoc, ReportLang, Tone } from './reportTypes.ts';

export interface GroupStat {
  key: string;
  trades: number;
  winRate: number;
  pnl: number;
  margin: number;
}
export interface TradeAnalysis {
  n: number;
  wins: number;
  losses: number;
  winRate: number;
  wilson: [number, number];
  pnl: number;
  costs: number;
  avgWin: number;
  avgLoss: number;
  /** Lãi bình quân lệnh thắng chia lỗ bình quân lệnh thua. */
  payoff: number;
  breakevenWinRate: number;
  profitFactor: number;
  expectancy: number;
  /** Tổng lãi/lỗ chia tổng vốn đã đặt, %. */
  avgReturnPct: number;
  tStat: number;
  equity: number[];
  maxDrawdown: number;
  worstStreak: number;
  bySymbol: GroupStat[];
  bySide: GroupStat[];
  byLeverage: GroupStat[];
  byReason: GroupStat[];
  hhi: number;
  sizeAfterLoss: number;
  sizeAfterWin: number;
  holdWinH: number;
  holdLossH: number;
  liquidations: number;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);

export function wilson95(wins: number, n: number): [number, number] {
  if (!n) return [0, 1];
  const z = 1.959964;
  const p = wins / n;
  const d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

function group(rows: SimTradeSettlement[], key: (r: SimTradeSettlement) => string): GroupStat[] {
  const map = new Map<string, SimTradeSettlement[]>();
  rows.forEach((r) => map.set(key(r), [...(map.get(key(r)) ?? []), r]));
  return [...map.entries()]
    .map(([k, xs]) => ({ key: k, trades: xs.length, winRate: xs.filter((x) => x.pnlVne > 0).length / xs.length, pnl: xs.reduce((s, x) => s + x.pnlVne, 0), margin: xs.reduce((s, x) => s + x.marginVne, 0) }))
    .sort((a, b) => b.trades - a.trades || b.pnl - a.pnl);
}

/** history: lệnh mới nhất đứng đầu, đúng như nhật ký của sàn. */
export function analyseTrades(history: SimTradeSettlement[]): TradeAnalysis {
  const rows = [...history].reverse();
  const n = rows.length;
  const pnls = rows.map((r) => r.pnlVne);
  const win = pnls.filter((x) => x > 0);
  const loss = pnls.filter((x) => x < 0);
  const grossWin = win.reduce((s, x) => s + x, 0);
  const grossLoss = -loss.reduce((s, x) => s + x, 0);
  const pnl = grossWin - grossLoss;
  const m = n ? pnl / n : 0;
  const sd = n > 1 ? Math.sqrt(pnls.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)) : NaN;
  const equity = [0];
  pnls.forEach((x) => equity.push(equity[equity.length - 1] + x));
  let peak = 0;
  let dd = 0;
  equity.forEach((e) => {
    peak = Math.max(peak, e);
    dd = Math.max(dd, peak - e);
  });
  let run = 0;
  let worst = 0;
  pnls.forEach((x) => {
    run = x < 0 ? run + 1 : 0;
    worst = Math.max(worst, run);
  });
  const bySymbol = group(rows, (r) => r.pairLabel);
  const totalMargin = bySymbol.reduce((s, g) => s + g.margin, 0) || 1;
  const after = (ok: (x: number) => boolean) => mean(rows.slice(1).filter((_, i) => ok(pnls[i])).map((r) => r.marginVne));
  const held = (ok: (x: number) => boolean) =>
    mean(rows.filter((r) => ok(r.pnlVne) && r.openedAt).map((r) => (Date.parse(r.settledAt) - Date.parse(r.openedAt as string)) / 3.6e6).filter((h) => Number.isFinite(h) && h >= 0));
  const avgWin = win.length ? grossWin / win.length : 0;
  const avgLoss = loss.length ? grossLoss / loss.length : 0;
  const payoff = avgLoss > 0 ? avgWin / avgLoss : avgWin > 0 ? Infinity : 0;
  return {
    n,
    wins: win.length,
    losses: loss.length,
    winRate: n ? win.length / n : 0,
    wilson: wilson95(win.length, n),
    pnl,
    costs: rows.reduce((s, r) => s + (r.feeVne || 0) + (r.taxVne || 0), 0),
    avgWin,
    avgLoss,
    payoff,
    breakevenWinRate: win.length && loss.length ? 1 / (1 + payoff) : NaN,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0,
    expectancy: m,
    avgReturnPct: (pnl / totalMargin) * 100,
    tStat: n > 1 && sd > 0 ? m / (sd / Math.sqrt(n)) : NaN,
    equity,
    maxDrawdown: dd,
    worstStreak: worst,
    bySymbol,
    bySide: group(rows, (r) => r.side),
    byLeverage: group(rows, (r) => `${r.leverage}x`),
    byReason: group(rows, (r) => r.reason),
    hhi: bySymbol.reduce((s, g) => s + (g.margin / totalMargin) ** 2, 0),
    sizeAfterLoss: after((x) => x < 0),
    sizeAfterWin: after((x) => x > 0),
    holdWinH: held((x) => x > 0),
    holdLossH: held((x) => x < 0),
    liquidations: rows.filter((r) => r.reason === 'liquidated').length,
  };
}

/** Giá trị t hai phía 95% (xấp xỉ, sai dưới 1% từ 3 bậc tự do trở lên). */
export function tCrit95(df: number): number {
  if (df <= 0) return Infinity;
  if (df === 1) return 12.706;
  if (df === 2) return 4.303;
  const z = 1.959964;
  return z + (z ** 3 + z) / (4 * df) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df ** 2) + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * df ** 3);
}

export interface OpenRisk {
  count: number;
  margin: number;
  exposure: number;
  unrealized: number;
  noStop: number;
  /** Khoảng cách tới giá thanh lý gần nhất, % giá hiện tại. */
  nearestLiq: { label: string; pct: number } | null;
  topShare: number;
  topLabel: string;
}

export function analyseOpen(positions: SimExchangePosition[], marks: Record<string, number>): OpenRisk {
  const rows = positions.map((p) => {
    const mark = marks[p.symbol] > 0 ? marks[p.symbol] : p.entryPriceVne;
    const move = p.entryPriceVne > 0 ? ((mark - p.entryPriceVne) / p.entryPriceVne) * (p.side === 'long' ? 1 : -1) : 0;
    return { p, mark, pnl: Math.max(-p.marginVne, p.marginVne * move * p.leverage), exposure: p.marginVne * p.leverage };
  });
  const exposure = rows.reduce((s, r) => s + r.exposure, 0);
  const bySym = new Map<string, number>();
  rows.forEach((r) => bySym.set(r.p.pairLabel, (bySym.get(r.p.pairLabel) ?? 0) + r.exposure));
  const top = [...bySym.entries()].sort((a, b) => b[1] - a[1])[0];
  const liq = rows
    .filter((r) => r.p.liquidationPriceVne)
    .map((r) => ({ label: r.p.pairLabel, pct: (Math.abs(r.mark - (r.p.liquidationPriceVne as number)) / r.mark) * 100 }))
    .sort((a, b) => a.pct - b.pct)[0];
  return {
    count: rows.length,
    margin: rows.reduce((s, r) => s + r.p.marginVne, 0),
    exposure,
    unrealized: rows.reduce((s, r) => s + r.pnl, 0),
    noStop: rows.filter((r) => !r.p.stopLossVne).length,
    nearestLiq: liq ?? null,
    topShare: top && exposure > 0 ? top[1] / exposure : 0,
    topLabel: top?.[0] ?? '',
  };
}

const MIN_SAMPLE = 10;

export function tradeFindings(a: TradeAnalysis, o: OpenRisk, lang: ReportLang): { tone: Tone; text: string }[] {
  const t = pickLang(lang);
  const f = (v: number, d = 1) => fmt(v, lang, d);
  const pct = (v: number) => `${f(v * 100, 0)}%`;
  const out: { tone: Tone; text: string }[] = [];
  const add = (tone: Tone, vi: string, en: string, zh: string) => out.push({ tone, text: t(vi, en, zh) });
  if (a.n) {
    add(
      a.pnl > 0 ? 'good' : a.pnl < 0 ? 'warn' : 'info',
      `${a.n} lệnh đã đóng, tổng ${signed(a.pnl, lang, 0)} VNE. Trung bình mỗi lệnh ${signed(a.expectancy, lang)} VNE, tức ${signed(a.avgReturnPct, lang)}% tổng vốn đã đặt.`,
      `${a.n} closed trade(s), ${signed(a.pnl, lang, 0)} VNE in total. The average trade made ${signed(a.expectancy, lang)} VNE, or ${signed(a.avgReturnPct, lang)}% of the capital put in.`,
      `已平仓 ${a.n} 笔，合计 ${signed(a.pnl, lang, 0)} VNE。平均每笔 ${signed(a.expectancy, lang)} VNE，即投入资金的 ${signed(a.avgReturnPct, lang)}%。`,
    );
    const sure = Number.isFinite(a.tStat) && Math.abs(a.tStat) >= tCrit95(a.n - 1);
    if (a.n < MIN_SAMPLE)
      add('info', `Mới có ${a.n} lệnh nên chưa kết luận được về kỹ năng. Tỷ lệ thắng thật có thể nằm đâu đó từ ${pct(a.wilson[0])} đến ${pct(a.wilson[1])}.`, `With only ${a.n} trade(s) nothing can be said about skill yet. The true win rate could be anywhere from ${pct(a.wilson[0])} to ${pct(a.wilson[1])}.`, `仅有 ${a.n} 笔交易，尚不能判断水平。真实胜率可能在 ${pct(a.wilson[0])} 到 ${pct(a.wilson[1])} 之间。`);
    else if (!sure)
      add('info', `Kết quả này chưa phân biệt được với may rủi (kiểm định t, mức 95%). Tỷ lệ thắng thật có thể nằm từ ${pct(a.wilson[0])} đến ${pct(a.wilson[1])}.`, `This result cannot yet be told apart from luck (t-test, 95% level). The true win rate could be between ${pct(a.wilson[0])} and ${pct(a.wilson[1])}.`, `该结果尚无法与运气区分（t 检验，95% 水平）。真实胜率可能在 ${pct(a.wilson[0])} 到 ${pct(a.wilson[1])} 之间。`);
    if (Number.isFinite(a.breakevenWinRate)) {
      const ok = a.winRate >= a.breakevenWinRate;
      add(ok ? 'good' : 'warn', `Lệnh thắng lãi bình quân ${f(a.avgWin)} VNE, lệnh thua lỗ bình quân ${f(a.avgLoss)} VNE. Với tỷ lệ này cần thắng ít nhất ${pct(a.breakevenWinRate)} số lệnh mới hòa vốn; bạn đang thắng ${pct(a.winRate)}.`, `Winners average ${f(a.avgWin)} VNE and losers ${f(a.avgLoss)} VNE. At that ratio you need to win at least ${pct(a.breakevenWinRate)} of trades to break even; you win ${pct(a.winRate)}.`, `盈利单平均赚 ${f(a.avgWin)} VNE，亏损单平均亏 ${f(a.avgLoss)} VNE。按此比例至少要赢 ${pct(a.breakevenWinRate)} 才能保本，你目前赢 ${pct(a.winRate)}。`);
    }
    if (a.liquidations) add('bad', `${a.liquidations} lệnh bị thanh lý, mất trọn ký quỹ. Đây là lỗi tốn kém nhất và tránh được bằng đòn bẩy thấp hơn hoặc lệnh cắt lỗ.`, `${a.liquidations} trade(s) were liquidated and lost the whole margin. This is the costliest mistake and lower leverage or a stop loss avoids it.`, `${a.liquidations} 笔被强平，损失全部保证金。这是代价最高的错误，降低杠杆或设置止损即可避免。`);
    if (a.wins >= 2 && a.losses >= 2 && a.holdLossH > a.holdWinH * 1.5) add('warn', `Bạn giữ lệnh lỗ lâu hơn lệnh lãi (${f(a.holdLossH)} giờ so với ${f(a.holdWinH)} giờ). Đây là dấu hiệu của hiệu ứng ngược vị thế: vội chốt lãi, chần chừ cắt lỗ.`, `You hold losers longer than winners (${f(a.holdLossH)} h against ${f(a.holdWinH)} h). This is a sign of the disposition effect: quick to take profit, slow to cut losses.`, `你持有亏损单的时间长于盈利单（${f(a.holdLossH)} 小时对 ${f(a.holdWinH)} 小时），这是处置效应的迹象：急于止盈、迟于止损。`);
    if (a.n >= 6 && a.sizeAfterLoss > a.sizeAfterWin * 1.3) add('warn', `Sau lệnh thua, cỡ lệnh kế tiếp của bạn lớn hơn ${f((a.sizeAfterLoss / a.sizeAfterWin - 1) * 100, 0)}% so với sau lệnh thắng. Tăng tiền để gỡ làm một chuỗi thua gây hại nhanh hơn.`, `After a loss your next trade is ${f((a.sizeAfterLoss / a.sizeAfterWin - 1) * 100, 0)}% larger than after a win. Betting more to win it back makes a losing streak hurt faster.`, `亏损之后你的下一笔比盈利之后大 ${f((a.sizeAfterLoss / a.sizeAfterWin - 1) * 100, 0)}%。加码翻本会让连败的伤害更快放大。`);
    if (a.n >= 5 && a.hhi > 0.5) add('warn', `Vốn dồn vào ít mã: riêng ${a.bySymbol.slice().sort((x, y) => y.margin - x.margin)[0].key} chiếm phần lớn tiền đã đặt. Kết quả vì thế phản ánh một mã hơn là phương pháp.`, `Capital is concentrated: ${a.bySymbol.slice().sort((x, y) => y.margin - x.margin)[0].key} took most of the money placed, so the result says more about one market than about your method.`, `资金集中：${a.bySymbol.slice().sort((x, y) => y.margin - x.margin)[0].key} 占了大部分投入，因此结果更多反映单一品种而非方法。`);
    const grossWin = a.avgWin * a.wins;
    if (grossWin > 0 && a.costs / grossWin > 0.2) add('warn', `Phí và thuế đã ăn hết ${pct(a.costs / grossWin)} tổng lãi của các lệnh thắng. Giao dịch ít hơn và chọn lọc hơn sẽ có lợi.`, `Fees and taxes equal ${pct(a.costs / grossWin)} of all winning profits. Fewer, more selective trades would help.`, `费用和税相当于全部盈利的 ${pct(a.costs / grossWin)}。减少交易、更加精选会更有利。`);
  }
  if (o.count) {
    if (o.noStop) add('warn', `${o.noStop}/${o.count} vị thế đang mở chưa có lệnh cắt lỗ.`, `${o.noStop} of ${o.count} open position(s) have no stop loss.`, `${o.count} 个持仓中有 ${o.noStop} 个未设止损。`);
    if (o.nearestLiq && o.nearestLiq.pct < 15) add('bad', `${o.nearestLiq.label} chỉ còn cách giá thanh lý ${f(o.nearestLiq.pct)}%.`, `${o.nearestLiq.label} is only ${f(o.nearestLiq.pct)}% from its liquidation price.`, `${o.nearestLiq.label} 距强平价仅 ${f(o.nearestLiq.pct)}%。`);
    if (o.count > 1 && o.topShare > 0.6) add('warn', `${pct(o.topShare)} giá trị đang mở nằm ở ${o.topLabel}.`, `${pct(o.topShare)} of open exposure is in ${o.topLabel}.`, `${pct(o.topShare)} 的持仓敞口集中在 ${o.topLabel}。`);
  }
  return out;
}

export interface TradeReportInput {
  lang: ReportLang;
  marketName: string;
  url: string;
  at: Date;
  history: SimTradeSettlement[];
  positions: SimExchangePosition[];
  marks: Record<string, number>;
  learner?: { name?: string; group?: string; comment?: string };
  ai?: { text: string; model: string; stale: boolean } | null;
}

export function buildTradeReport(p: TradeReportInput): { doc: ReportDoc; findings: { tone: Tone; text: string }[]; analysis: TradeAnalysis } {
  const { lang } = p;
  const t = pickLang(lang);
  const f = (v: number, d = 1) => fmt(v, lang, d);
  const pc = (v: number) => `${f(v * 100, 1)}%`;
  const a = analyseTrades(p.history);
  const o = analyseOpen(p.positions, p.marks);
  const findings = tradeFindings(a, o, lang);
  const when = (iso: string) => new Date(iso).toLocaleString(localeOf(lang), { dateStyle: 'short', timeStyle: 'short' });
  const side = (s: string) => (s === 'long' ? t('Mua', 'Long', '做多') : t('Bán khống', 'Short', '做空'));
  const reason = (r: string) => (r === 'take_profit' ? t('Chốt lời', 'Take profit', '止盈') : r === 'stop_loss' ? t('Cắt lỗ', 'Stop loss', '止损') : r === 'liquidated' ? t('Thanh lý', 'Liquidated', '强平') : t('Tự đóng', 'Manual', '手动'));
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const b: Block[] = [];
  const h = (text: string) => b.push({ t: 'h', text });
  h(t('Kết luận chính', 'Key findings', '主要结论'));
  findings.forEach((x) => b.push({ t: 'callout', ...x }));
  if (a.n) {
    h(t('Hiệu quả giao dịch', 'Trading performance', '交易绩效'));
    b.push({
      t: 'table',
      title: t('Hiệu quả', 'Performance', '绩效'),
      head: [t('Chỉ số', 'Figure', '指标'), t('Giá trị', 'Value', '数值'), t('Ý nghĩa', 'Meaning', '含义')],
      rows: [
        [t('Số lệnh đã đóng', 'Closed trades', '已平仓笔数'), a.n, t(`${a.wins} thắng, ${a.losses} thua`, `${a.wins} won, ${a.losses} lost`, `${a.wins} 胜 ${a.losses} 负`)],
        [t('Tổng lãi/lỗ (VNE)', 'Total P/L (VNE)', '总盈亏 (VNE)'), r2(a.pnl), t('Đã trừ phí, thuế', 'After fees and tax', '已扣除费用和税')],
        [t('Tỷ lệ thắng', 'Win rate', '胜率'), pc(a.winRate), t(`Khoảng tin cậy 95%: ${pc(a.wilson[0])} – ${pc(a.wilson[1])}`, `95% confidence: ${pc(a.wilson[0])} – ${pc(a.wilson[1])}`, `95% 置信区间：${pc(a.wilson[0])} – ${pc(a.wilson[1])}`)],
        [t('Hệ số lợi nhuận', 'Profit factor', '盈利因子'), Number.isFinite(a.profitFactor) ? r2(a.profitFactor) : '∞', t('Tổng lãi chia tổng lỗ, trên 1 là có lãi', 'Gross profit over gross loss; above 1 is profitable', '总盈利除以总亏损，大于 1 为盈利')],
        [t('Lãi bình quân lệnh thắng (VNE)', 'Average win (VNE)', '平均盈利 (VNE)'), r2(a.avgWin), ''],
        [t('Lỗ bình quân lệnh thua (VNE)', 'Average loss (VNE)', '平均亏损 (VNE)'), r2(a.avgLoss), ''],
        [t('Sụt giảm tối đa (VNE)', 'Maximum drawdown (VNE)', '最大回撤 (VNE)'), r2(a.maxDrawdown), t('Từ đỉnh xuống đáy của lãi cộng dồn', 'Peak to trough of cumulative P/L', '累计盈亏从峰值到谷底')],
        [t('Chuỗi thua dài nhất', 'Longest losing streak', '最长连亏'), a.worstStreak, t('lệnh liên tiếp', 'trades in a row', '笔连续')],
        [t('Phí và thuế (VNE)', 'Fees and tax (VNE)', '费用和税 (VNE)'), r2(a.costs), ''],
        ...(Number.isFinite(a.holdWinH) || Number.isFinite(a.holdLossH) ? [[t('Thời gian giữ lệnh thắng / thua (giờ)', 'Holding time, wins / losses (h)', '持仓时间 盈/亏（小时）'), `${f(a.holdWinH)} / ${f(a.holdLossH)}`, t('Chỉ tính lệnh có ghi giờ mở', 'Only trades with a recorded opening time', '仅统计记录了开仓时间的交易')]] : []),
      ],
    });
    if (a.n > 1)
      b.push({ t: 'chart', title: t('Lãi/lỗ cộng dồn (VNE)', 'Cumulative P/L (VNE)', '累计盈亏 (VNE)'), ...curveChart(a.equity.map((y, i) => ({ x: i === 0 ? t('Bắt đầu', 'Start', '开始') : t(`Lệnh ${i}`, `Trade ${i}`, `第 ${i} 笔`), y, yText: signed(y, lang, 0) })), { zero: true, dots: a.n <= 8 }) });
    const g = (title: string, rows: GroupStat[], name: (k: string) => string = (k) => k) =>
      b.push({ t: 'table', title, head: [title, t('Số lệnh', 'Trades', '笔数'), t('Tỷ lệ thắng', 'Win rate', '胜率'), t('Lãi/lỗ (VNE)', 'P/L (VNE)', '盈亏 (VNE)'), t('Vốn đặt (VNE)', 'Capital placed (VNE)', '投入 (VNE)')], rows: rows.slice(0, 15).map((x) => [name(x.key), x.trades, pc(x.winRate), r2(x.pnl), r2(x.margin)]) });
    h(t('Lãi lỗ đến từ đâu', 'Where the result came from', '盈亏来源'));
    g(t('Theo mã', 'By market', '按品种'), a.bySymbol);
    if (a.bySide.length > 1) g(t('Theo chiều', 'By side', '按方向'), a.bySide, side);
    if (a.byLeverage.length > 1) g(t('Theo đòn bẩy', 'By leverage', '按杠杆'), a.byLeverage);
    g(t('Theo cách đóng', 'By exit', '按平仓方式'), a.byReason, reason);
  }
  if (o.count) {
    h(t('Vị thế đang mở', 'Open positions', '当前持仓'));
    b.push({ t: 'p', text: t(`${o.count} vị thế, ký quỹ ${f(o.margin, 0)} VNE, giá trị sau đòn bẩy ${f(o.exposure, 0)} VNE, tạm tính ${signed(o.unrealized, lang, 0)} VNE.`, `${o.count} position(s), ${f(o.margin, 0)} VNE margin, ${f(o.exposure, 0)} VNE exposure after leverage, ${signed(o.unrealized, lang, 0)} VNE unrealised.`, `${o.count} 个持仓，保证金 ${f(o.margin, 0)} VNE，杠杆后敞口 ${f(o.exposure, 0)} VNE，浮动盈亏 ${signed(o.unrealized, lang, 0)} VNE。`) });
    b.push({
      t: 'table',
      title: t('Vị thế mở', 'Open positions', '持仓'),
      head: [t('Mã', 'Market', '品种'), t('Chiều', 'Side', '方向'), t('Đòn bẩy', 'Leverage', '杠杆'), t('Ký quỹ (VNE)', 'Margin (VNE)', '保证金 (VNE)'), t('Giá vào', 'Entry', '开仓价'), t('Giá hiện tại', 'Current', '现价'), t('Cắt lỗ', 'Stop', '止损')],
      rows: p.positions.map((x) => [x.pairLabel, side(x.side), `${x.leverage}x`, r2(x.marginVne), x.entryPriceVne, p.marks[x.symbol] ?? '—', x.stopLossVne ?? t('chưa đặt', 'none', '未设')]),
    });
  }
  const adv: string[] = [];
  if (a.n < MIN_SAMPLE) adv.push(t('Giữ nguyên một cách vào lệnh trong ít nhất 20–30 lệnh rồi phân tích lại; đổi cách liên tục thì không biết cách nào có tác dụng.', 'Keep one entry method for at least 20–30 trades, then analyse again. Switching all the time hides what works.', '至少用同一方法做 20–30 笔再分析；频繁更换就无法判断哪种有效。'));
  if (Number.isFinite(a.breakevenWinRate) && a.winRate < a.breakevenWinRate) adv.push(t('Có hai cách để có lãi: cắt lỗ sớm hơn để lỗ bình quân nhỏ lại, hoặc bỏ bớt nhóm lệnh thua nhiều nhất trong bảng trên.', 'There are two ways to turn profitable: cut losses sooner so the average loss shrinks, or drop the group that loses most in the tables above.', '扭亏有两种办法：更早止损以缩小平均亏损，或放弃上表中亏损最多的那类交易。'));
  if (o.noStop || a.liquidations) adv.push(t('Đặt mức cắt lỗ trước khi vào lệnh và tính cỡ lệnh sao cho mỗi lần thua chỉ mất 1–2% số dư.', 'Set the stop before entering and size each trade so a loss costs only 1–2% of the balance.', '开仓前先设止损，并控制仓位，使每次亏损仅占余额的 1–2%。'));
  adv.push(t('Ghi lý do vào từng lệnh ngay lúc đặt. Khi xem lại, so lý do với kết quả thay vì chỉ nhìn lãi lỗ.', 'Write down why you entered at the time. When reviewing, compare the reason with the outcome, not just the profit.', '下单时记录理由，复盘时对照理由与结果，而不仅看盈亏。'));
  h(t('Nên làm gì tiếp', 'What to do next', '下一步'));
  b.push({ t: 'list', items: adv });
  if (p.ai?.text) {
    h(t('Nhận xét của AI', 'AI commentary', 'AI 点评'));
    b.push({ t: 'p', muted: true, text: t(`Do mô hình ${p.ai.model} viết qua khóa AI cá nhân của người dùng. AI có thể sai, cần đối chiếu với số liệu ở trên.`, `Written by ${p.ai.model} using the reader’s own AI key. AI can be wrong; check it against the figures above.`, `由 ${p.ai.model} 通过用户个人 AI 密钥生成。AI 可能出错，请与上文数据核对。`) });
    p.ai.text.split(/\n+/).map((x) => x.replace(/\*\*|^#+\s*/g, '').trim()).filter(Boolean).forEach((x) => b.push({ t: 'p', text: x }));
  }
  if (p.learner?.comment?.trim()) {
    h(t('Nhận định của người học', 'Learner’s own assessment', '学习者的看法'));
    p.learner.comment.trim().split(/\n+/).forEach((x) => b.push({ t: 'p', text: x }));
  }
  if (a.n) {
    h(t('Nhật ký lệnh', 'Trade log', '交易记录'));
    b.push({
      t: 'table',
      title: t('Nhật ký lệnh', 'Trade log', '交易记录'),
      head: [t('Đóng lúc', 'Closed', '平仓时间'), t('Mã', 'Market', '品种'), t('Chiều', 'Side', '方向'), t('Đòn bẩy', 'Leverage', '杠杆'), t('Vốn (VNE)', 'Capital (VNE)', '资金 (VNE)'), t('Giá vào', 'Entry', '开仓价'), t('Giá ra', 'Exit', '平仓价'), t('Lãi/lỗ (VNE)', 'P/L (VNE)', '盈亏 (VNE)'), t('Cách đóng', 'Exit type', '平仓方式')],
      rows: p.history.map((x) => [when(x.settledAt), x.pairLabel, side(x.side), `${x.leverage}x`, r2(x.marginVne), x.entryPriceVne, x.exitPriceVne, x.pnlVne, reason(x.reason)]),
    });
  }
  h(t('Cách tính và giới hạn', 'Method and limits', '方法与局限'));
  b.push({
    t: 'list',
    items: [
      t('Tính từ nhật ký lệnh lưu trên trình duyệt này. Sàn chỉ giữ một số lệnh gần nhất, nên hãy tải báo cáo định kỳ nếu muốn lưu lâu dài.', 'Computed from the trade log kept in this browser. The exchange keeps only the most recent trades, so download reports regularly if you want a long record.', '根据本浏览器保存的交易记录计算。交易所只保留最近的若干笔，如需长期留存请定期下载报告。'),
      t('Sàn mô phỏng giới hạn lãi tối đa mỗi ngày, nên lãi ghi trong nhật ký có thể thấp hơn lãi theo giá.', 'The simulator caps daily profit, so logged profits can be lower than the price move implies.', '模拟交易所设有每日盈利上限，因此记录的盈利可能低于按价格计算的盈利。'),
      t('Giao dịch bằng điểm VNE ảo, giá tham khảo. Báo cáo không phải tư vấn đầu tư.', 'Trades use virtual VNE points and reference prices. This is not investment advice.', '交易使用虚拟 VNE 积分和参考价格。本报告不构成投资建议。'),
    ],
  });
  const meta: [string, string][] = [
    [t('Sàn', 'Exchange', '交易所'), p.marketName],
    ...(p.learner?.name?.trim() ? [[t('Người thực hiện', 'Prepared by', '完成人'), p.learner.name.trim()] as [string, string]] : []),
    ...(p.learner?.group?.trim() ? [[t('Lớp / mã số', 'Class / ID', '班级 / 学号'), p.learner.group.trim()] as [string, string]] : []),
    [t('Thời điểm', 'Created', '生成时间'), p.at.toLocaleString(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' })],
    [t('Trang', 'Page', '页面'), p.url],
  ];
  return { analysis: a, findings, doc: { lang, title: t('Báo cáo giao dịch mô phỏng', 'Simulated trading report', '模拟交易报告'), subtitle: p.marketName, meta, blocks: b, footer: footerText(lang) } };
}
