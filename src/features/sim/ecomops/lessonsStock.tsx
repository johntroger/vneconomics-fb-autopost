/** Bài 1–4: dự báo nhu cầu · tồn kho an toàn · nhập hàng ngày sale · ABC–XYZ. */
import React, { useEffect, useMemo, useState } from 'react';
import { Boxes, CalendarRange, ClipboardPaste, Layers, LineChart as LineIcon, PackagePlus, Warehouse } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { DEMO_SKUS } from './opData.ts';
import { OP_QUIZZES } from './opContent.ts';
import {
  averageStock, backtest, classify, DEMO_EVENTS, DEMO_START, demoDemand, expectedSaleProfit, parseSeries, parseSkus, reorderPlan, saleOutcomes, saleQuantity, simulateStock, stockPlan, TEST_WEEKS, tune, twoStage,
  type Abc, type CoverTargets, type MethodId, type Sku, type StockParams, type Xyz,
} from './opModels.ts';
import { Assumption, axisM, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, type LessonProps, LineChart, money, Note, p100, Panel, SectionCard, Seg, Slider, Stat, t3, textareaCls, TriQuiz, TryIt, units } from './opUi.tsx';

const COLORS: Record<MethodId, string> = { naive: C.slate, ma: C.teal, ses: C.violet, snaive: C.amber, hw: C.blue, event: C.green };

/* ─────────────── Bài 1 ─────────────── */

export const ForecastLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [noise, setNoise] = useState(10);
  const [trend, setTrend] = useState(3);
  const [seed, setSeed] = useState(7);
  const [method, setMethod] = useState<MethodId>('ma');
  const [text, setText] = useState('');
  const [own, setOwn] = useState<number[] | null>(null);
  const [err, setErr] = useState('');

  const y = useMemo(() => own ?? demoDemand(seed, noise / 100, trend), [own, seed, noise, trend]);
  const events = own ? [] : DEMO_EVENTS;
  const testDays = own ? Math.min(TEST_WEEKS * 7, Math.floor(y.length / 3 / 7) * 7) : TEST_WEEKS * 7;
  const from = y.length - testDays;
  const names: Record<MethodId, string> = {
    naive: t3('Lấy số hôm qua', 'Copy yesterday', '照搬昨天'),
    ma: t3('Trung bình trượt', 'Moving average', '移动平均'),
    ses: t3('San bằng mũ', 'Exponential smoothing', '指数平滑'),
    snaive: t3('Cùng thứ tuần trước', 'Same weekday last week', '上周同日'),
    hw: t3('Holt–Winters', 'Holt–Winters', 'Holt–Winters'),
    event: t3('Holt–Winters + lịch sale', 'Holt–Winters + sale calendar', 'Holt–Winters + 促销日历'),
  };
  const results = useMemo(() => {
    const ids: MethodId[] = own ? ['naive', 'ma', 'ses', 'snaive', 'hw'] : ['naive', 'ma', 'ses', 'snaive', 'hw', 'event'];
    return ids.map((id) => {
      const params = tune(y, id, events, from);
      return { id, params, ...backtest(y, id, params, events, from, y.length) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [y, from, own]);
  const cur = results.find((r) => r.id === method) ?? results[0];
  const best = results.reduce((a, b) => (b.wape < a.wape ? b : a));
  const label = (t: number) => {
    if (own) return t3(`ngày ${Math.round(t) + 1}`, `day ${Math.round(t) + 1}`, `第 ${Math.round(t) + 1} 天`);
    const d = new Date(DEMO_START + Math.round(t) * 864e5);
    return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
  };
  const view = Math.max(0, from - 28);

  useEffect(() => {
    onSummary(`Demand forecasting on ${own ? 'the student’s own' : 'a sample'} daily sales series (${y.length} days), scored on the last ${testDays} days with weekly rolling 7-day forecasts. ${results.map((r) => `${r.id}: WAPE ${(r.wape * 100).toFixed(1)}%, bias ${(r.bias * 100).toFixed(1)}%, MASE ${r.mase.toFixed(2)}`).join('; ')}. Selected: ${cur.id}. Best: ${best.id}.`);
  }, [results, cur.id, best.id, own, y.length, testDays, onSummary]);

  const load = () => {
    const v = parseSeries(text);
    if (v.length < 42) {
      setErr(t3(`Cần ít nhất 42 ngày, mới đọc được ${v.length}.`, `At least 42 days are needed; only ${v.length} were read.`, `至少需要 42 天，仅读到 ${v.length} 天。`));
      return;
    }
    setErr('');
    setOwn(v.slice(-730));
    if (method === 'event') setMethod('hw');
  };

  return (
    <div className="space-y-4">
      <Explain title={t3('Nhập hàng là đặt cược vào một dự báo', 'Every purchase order is a bet on a forecast', '每次进货都是对预测下注')}>
        <p>
          {t3(
            'Mỗi tuần, từng cách dự báo chỉ được xem số bán đến hôm nay rồi đoán 7 ngày tới. Ta lặp lại qua các tuần cuối và so với thực bán. Tham số của từng cách được dò trên phần dữ liệu trước đó, nên điểm số không bị "học thuộc đáp án".',
            'Each week, every method sees sales only up to today and predicts the next 7 days. We repeat this over the final weeks and compare with actual sales. Parameters are tuned on earlier data, so no method gets to memorise the answers.',
            '每周，每种方法只能看到截至当天的销量，并预测未来 7 天。我们在最后几周重复这一过程并与实际比较。参数在更早的数据上调整，因此不会“背答案”。',
          )}
        </p>
        <Formula>{t3('WAPE = Σ|dự báo − thực| / Σ thực     Độ lệch = Σ(dự báo − thực) / Σ thực', 'WAPE = Σ|forecast − actual| / Σ actual     Bias = Σ(forecast − actual) / Σ actual', 'WAPE = Σ|预测 − 实际| / Σ 实际     偏差 = Σ(预测 − 实际) / Σ 实际')}</Formula>
      </Explain>

      <SectionCard title={t3('Thi đấu trên dữ liệu chưa thấy', 'A contest on unseen data', '未见数据上的比拼')} icon={<LineIcon className="w-5 h-5 text-[#C2410C]" />}>
        {!own && (
          <div className="grid sm:grid-cols-3 gap-2 items-start">
            <Slider label={t3('Độ thất thường của khách', 'Randomness of demand', '需求波动')} value={noise} min={0} max={40} onChange={setNoise} display={`${noise}%`} />
            <Slider label={t3('Tăng trưởng mỗi tháng', 'Growth per month', '每月增长')} value={trend} min={-8} max={15} onChange={setTrend} display={`${trend}%`} />
            <button type="button" className={`${btnGhost} min-h-11`} onClick={() => setSeed((s) => s + 1)}>
              {t3('Đổi cửa hàng khác', 'Try another shop', '换一家店')}
            </button>
          </div>
        )}
        <Seg<MethodId> value={cur.id} onChange={setMethod} options={results.map((r) => ({ id: r.id, label: names[r.id] }))} />
        <LineChart
          series={[
            { points: y.slice(view).map((v, i) => [view + i, v]), color: '#94A3B8', label: t3('Thực bán', 'Actual sales', '实际销量'), width: 1.6 },
            { points: cur.pred.map((v, i) => [from + i, v]), color: COLORS[cur.id], label: `${t3('Dự báo', 'Forecast', '预测')}: ${names[cur.id]}` },
          ]}
          vMarkers={[{ x: from, label: t3('bắt đầu chấm', 'scoring starts', '开始评分') }, ...events.filter((e) => e >= from).map((e) => ({ x: e, label: label(e), color: C.red }))]}
          xFmt={label}
          yFmt={(v) => fmtNum(v, 0)}
          height={250}
          ariaLabel={t3('Thực bán và dự báo theo ngày', 'Daily actual sales and forecast', '每日实际销量与预测')}
        />
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Sai số WAPE', 'WAPE error', 'WAPE 误差')} value={p100(cur.wape)} tone={cur.id === best.id ? 'good' : 'default'} hint={`${t3('tốt nhất', 'best', '最佳')}: ${names[best.id]} (${p100(best.wape)})`} />
          <Stat label={t3('Độ lệch', 'Bias', '偏差')} value={p100(cur.bias)} tone={Math.abs(cur.bias) > 0.05 ? 'bad' : 'default'} hint={cur.bias < 0 ? t3('dự báo thấp, dễ hết hàng', 'too low, risks stockouts', '偏低，易缺货') : t3('dự báo cao, dễ tồn', 'too high, risks excess', '偏高，易积压')} />
          <Stat label="MASE" value={fmtNum(cur.mase, 2)} tone={cur.mase < 1 ? 'good' : 'bad'} hint={t3('dưới 1 là hơn cách đơn giản', 'below 1 beats the simple rule', '小于 1 优于简单规则')} />
        </div>
        <CompareTable
          head={[t3('Cách dự báo', 'Method', '方法'), 'WAPE', t3('Độ lệch', 'Bias', '偏差'), 'MASE', t3('Tham số đã dò', 'Tuned settings', '调得参数')]}
          rows={[...results].sort((a, b) => a.wape - b.wape).map((r) => [names[r.id], p100(r.wape), p100(r.bias), fmtNum(r.mase, 2), r.id === 'ma' ? t3(`${r.params.window} ngày`, `${r.params.window} days`, `${r.params.window} 天`) : r.id === 'ses' ? `α ${fmtNum(r.params.alpha)}` : r.id === 'hw' || r.id === 'event' ? `α ${fmtNum(r.params.alpha)} · β ${fmtNum(r.params.beta)} · γ ${fmtNum(r.params.gamma)}` : '—'])}
          strongCol={1}
        />
        {!own && (
          <Assumption>
            {t3(
              'Chuỗi mẫu là số giả lập. Hình dạng ngày sale dựa trên báo cáo Ecomobi về TikTok Shop Việt Nam: doanh số ngày sau sale (D+1) gấp 1,67 lần ngày thường và còn cao hơn 24–51% từ D+2 đến D+4. Shop mẫu được đặt nhạy hơn mức bình quân đó.',
              'The sample series is simulated. The sale-day shape follows Ecomobi’s report on TikTok Shop Vietnam: sales the day after the event (D+1) run at 1.67 times normal and stay 24–51% higher from D+2 to D+4. The sample shop is set to react more strongly than that average.',
              '示例序列为模拟数据。大促形状参考 Ecomobi 关于越南 TikTok Shop 的报告：活动次日（D+1）销量为平日的 1.67 倍，D+2 至 D+4 仍高出 24–51%。示例店铺的反应设定得比该均值更强。',
            )}
          </Assumption>
        )}
        <TryIt>{t3('Kéo độ thất thường lên 35%. Khoảng cách giữa cách đơn giản và cách phức tạp còn lại bao nhiêu?', 'Raise randomness to 35%. How much of the gap between simple and complex methods is left?', '把波动调到 35%。简单方法与复杂方法的差距还剩多少？')}</TryIt>
      </SectionCard>

      <SectionCard title={t3('Dùng số bán của bạn', 'Use your own sales', '使用你自己的销量')} icon={<ClipboardPaste className="w-5 h-5 text-[#C2410C]" />}>
        <p className="text-sm">{t3('Dán cột số bán theo ngày, mỗi dòng một ngày, từ cũ đến mới, ít nhất 42 ngày. Dữ liệu được tính trên trình duyệt.', 'Paste daily sales, one day per line, oldest first, at least 42 days. Everything is computed in your browser.', '粘贴每日销量，每行一天，从旧到新，至少 42 天。所有计算在浏览器中完成。')}</p>
        <textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} placeholder={'01/10/2026\t42\n02/10/2026\t51\n03/10/2026\t47'} aria-label={t3('Số bán theo ngày', 'Daily sales', '每日销量')} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} onClick={load} disabled={!text.trim()}>
            {t3('Dự báo từ số này', 'Forecast from this data', '用此数据预测')}
          </button>
          {own && (
            <button type="button" className={btnGhost} onClick={() => setOwn(null)}>
              {t3('Quay lại dữ liệu mẫu', 'Back to the sample', '返回示例')}
            </button>
          )}
        </div>
        {err && <Note tone="warn">{err}</Note>}
        {own && <Note tone="good">{t3(`Đang dùng ${own.length} ngày của bạn, chấm trên ${testDays} ngày cuối.`, `Using your ${own.length} days, scored on the last ${testDays}.`, `正在使用你的 ${own.length} 天数据，在最后 ${testDays} 天上评分。`)}</Note>}
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.forecast} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

export const StockLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [p, setP] = useState<StockParams>({ daily: 20, cv: 0.35, lead: 10, leadSd: 3, orderCost: 600e3, unitCost: 85e3, margin: 45e3, holdPct: 25, service: 95 });
  const [mine, setMine] = useState({ rop: 200, q: 300 });
  const set = (x: Partial<StockParams>) => setP((s) => ({ ...s, ...x }));
  const plan = useMemo(() => reorderPlan(p), [p]);
  const a = useMemo(() => averageStock(p, mine.rop, mine.q), [p, mine]);
  const b = useMemo(() => averageStock(p, plan.rop, plan.q), [p, plan]);
  const one = useMemo(() => simulateStock(p, mine.rop, mine.q, 180, 5), [p, mine]);
  const curve = useMemo(() => [80, 85, 90, 93, 95, 97, 98, 99, 99.5].map((s) => ({ s, stock: reorderPlan({ ...p, service: s }).safety * p.unitCost })), [p]);

  useEffect(() => {
    onSummary(`Inventory: ${p.daily}/day, CV ${p.cv}, lead time ${p.lead}±${p.leadSd} days, order cost ${p.orderCost}, unit cost ${p.unitCost}, margin ${p.margin}, holding ${p.holdPct}%/year, target cycle service ${p.service}%. Formula: EOQ ${plan.q}, reorder point ${plan.rop} (safety stock ${plan.safety.toFixed(0)}). Student policy: reorder at ${mine.rop}, order ${mine.q}: fill rate ${(a.fill * 100).toFixed(1)}%, ${a.stockoutDays.toFixed(0)} stockout days/year, yearly cost ${Math.round(a.total)} VND versus ${Math.round(b.total)} with the formula.`);
  }, [p, plan, mine, a, b, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Hai câu hỏi của mọi kho hàng', 'The two questions every warehouse asks', '每个仓库都要回答的两个问题')}>
        <p>
          {t3(
            'Đặt bao nhiêu mỗi lần? Đặt nhiều thì ít tốn phí đặt hàng nhưng vốn nằm kho. Đặt khi nào? Phải đặt đủ sớm để bán được trong lúc chờ hàng về, cộng thêm một phần dự phòng cho những hôm khách đông hoặc xe về trễ.',
            'How much per order? Large orders save ordering costs but tie up cash. When? Early enough to keep selling while goods are on the way, plus a buffer for busy days and late trucks.',
            '每次订多少？订得多可省订货费，但占用资金。何时订？要足够早，以便在途期间仍有货可卖，再加上应对客流高峰或到货延迟的缓冲。',
          )}
        </p>
        <Formula>{t3('Lô đặt = √(2 × nhu cầu năm × phí mỗi lần đặt / phí giữ một món một năm)\nĐiểm đặt hàng = bán/ngày × số ngày chờ + z × √(chờ × σ²ngày + bán² × σ²chờ)', 'EOQ = √(2 × yearly demand × cost per order / yearly holding cost per unit)\nReorder point = daily sales × lead time + z × √(lead × σ²day + sales² × σ²lead)', '订货量 = √(2 × 年需求 × 每次订货费 / 每件年持有成本)\n再订货点 = 日销量 × 交货期 + z × √(交货期 × σ²日 + 日销量² × σ²交货期)')}</Formula>
      </Explain>
      <SectionCard title={t3('Chạy kho của bạn một năm', 'Run your warehouse for a year', '让你的仓库运行一年')} icon={<Warehouse className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={t3('Bán mỗi ngày', 'Daily sales', '日销量')} value={p.daily} min={2} max={200} onChange={(v) => set({ daily: v })} display={units(p.daily)} />
          <Slider label={t3('Khách thất thường', 'Demand variability', '需求波动')} value={p.cv * 100} min={0} max={100} step={5} onChange={(v) => set({ cv: v / 100 })} display={p100(p.cv, 0)} />
          <Slider label={t3('Số ngày chờ hàng', 'Lead time', '交货期')} value={p.lead} min={1} max={45} onChange={(v) => set({ lead: v })} display={t3(`${p.lead} ngày`, `${p.lead} days`, `${p.lead} 天`)} />
          <Slider label={t3('Hàng về lệch', 'Lead time variation', '到货偏差')} value={p.leadSd} min={0} max={12} onChange={(v) => set({ leadSd: v })} display={t3(`± ${p.leadSd} ngày`, `± ${p.leadSd} days`, `± ${p.leadSd} 天`)} />
          <Slider label={t3('Phí mỗi lần đặt', 'Cost per order', '每次订货费')} value={p.orderCost} min={50e3} max={5e6} step={50e3} onChange={(v) => set({ orderCost: v })} display={money(p.orderCost)} hint={t3('vận chuyển, kiểm đếm', 'freight, receiving', '运输、验收')} />
          <Slider label={t3('Giá vốn một món', 'Unit cost', '单件成本')} value={p.unitCost} min={10e3} max={1e6} step={5e3} onChange={(v) => set({ unitCost: v })} display={money(p.unitCost)} />
          <Slider label={t3('Lãi mất khi thiếu một món', 'Profit lost per missed sale', '缺货一件损失利润')} value={p.margin} min={5e3} max={500e3} step={5e3} onChange={(v) => set({ margin: v })} display={money(p.margin)} />
          <Slider label={t3('Phí giữ hàng mỗi năm', 'Yearly holding cost', '年持有成本')} value={p.holdPct} min={5} max={60} onChange={(v) => set({ holdPct: v })} display={`${p.holdPct}%`} hint={t3('lãi vay, thuê kho, hao hụt', 'interest, rent, shrinkage', '利息、租金、损耗')} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={t3('Chính sách của bạn', 'Your policy', '你的策略')}>
            <Slider label={t3('Đặt hàng khi tồn còn', 'Reorder when stock falls to', '库存降至此时订货')} value={mine.rop} min={0} max={Math.max(100, Math.ceil(plan.rop * 2.5))} step={5} onChange={(v) => setMine((m) => ({ ...m, rop: v }))} display={units(mine.rop)} />
            <Slider label={t3('Mỗi lần đặt', 'Order size', '每次订货')} value={mine.q} min={10} max={Math.max(200, Math.ceil(plan.q * 2.5))} step={5} onChange={(v) => setMine((m) => ({ ...m, q: v }))} display={units(mine.q)} />
          </Panel>
          <Panel title={t3('Công thức gợi ý', 'What the formula suggests', '公式建议')}>
            <Slider label={t3('Xác suất không hết hàng mỗi kỳ chờ', 'Chance of no stockout per cycle', '每周期不缺货概率')} value={p.service} min={80} max={99.5} step={0.5} onChange={(v) => set({ service: v })} display={`${fmtNum(p.service, 1)}%`} />
            <p className="text-sm">
              {t3(`Đặt ${fmtNum(plan.q, 0)} món khi tồn còn ${fmtNum(plan.rop, 0)}, trong đó ${fmtNum(plan.safety, 0)} món là dự phòng.`, `Order ${fmtNum(plan.q, 0)} units when stock reaches ${fmtNum(plan.rop, 0)}, of which ${fmtNum(plan.safety, 0)} are safety stock.`, `库存降至 ${fmtNum(plan.rop, 0)} 件时订 ${fmtNum(plan.q, 0)} 件，其中 ${fmtNum(plan.safety, 0)} 件为安全库存。`)}
            </p>
            <button type="button" className={btnGhost} onClick={() => setMine({ rop: plan.rop, q: plan.q })}>
              {t3('Dùng gợi ý này', 'Use this suggestion', '采用该建议')}
            </button>
          </Panel>
        </div>
        <LineChart
          series={[{ points: one.onHand.map((v, i) => [i + 1, v]), color: C.blue, label: t3('Tồn kho cuối ngày, chính sách của bạn', 'End-of-day stock, your policy', '日末库存（你的策略）') }]}
          hLines={[{ y: mine.rop, label: t3('điểm đặt hàng', 'reorder point', '再订货点'), color: C.amber }]}
          xFmt={(v) => t3(`ngày ${fmtNum(v, 0)}`, `day ${fmtNum(v, 0)}`, `第 ${fmtNum(v, 0)} 天`)}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={t3('Tồn kho trong 180 ngày', 'Stock over 180 days', '180 天库存')}
        />
        <CompareTable
          head={[t3('Bình quân 30 năm mô phỏng', 'Average of 30 simulated years', '30 个模拟年平均'), t3('Của bạn', 'Yours', '你的'), t3('Theo công thức', 'Formula', '公式')]}
          rows={[
            [t3('Nhu cầu đáp ứng được', 'Demand served', '满足的需求'), p100(a.fill), p100(b.fill)],
            [t3('Số ngày thiếu hàng', 'Days with shortages', '缺货天数'), fmtNum(a.stockoutDays, 0), fmtNum(b.stockoutDays, 0)],
            [t3('Tồn bình quân', 'Average stock', '平均库存'), units(a.avgStock), units(b.avgStock)],
            [t3('Phí giữ hàng', 'Holding cost', '持有成本'), money(a.holdCost), money(b.holdCost)],
            [t3('Phí đặt hàng', 'Ordering cost', '订货成本'), money(a.orderCostTotal), money(b.orderCostTotal)],
            [t3('Lãi mất vì hết hàng', 'Profit lost to stockouts', '缺货损失利润'), money(a.lostMargin), money(b.lostMargin)],
            [t3('Tổng chi phí một năm', 'Total yearly cost', '年总成本'), money(a.total), money(b.total)],
          ]}
          strongCol={1}
        />
        <Note tone={a.total > b.total * 1.05 ? 'warn' : 'good'}>
          {a.total > b.total * 1.05
            ? t3(`Chính sách của bạn tốn hơn công thức ${money(a.total - b.total)} mỗi năm, nặng nhất ở ${a.lostMargin > a.holdCost && a.lostMargin > a.orderCostTotal ? 'lãi mất vì hết hàng' : a.holdCost > a.orderCostTotal ? 'phí giữ hàng' : 'phí đặt hàng'}.`, `Your policy costs ${money(a.total - b.total)} a year more than the formula, mostly in ${a.lostMargin > a.holdCost && a.lostMargin > a.orderCostTotal ? 'lost sales' : a.holdCost > a.orderCostTotal ? 'holding costs' : 'ordering costs'}.`, `你的策略每年比公式多花 ${money(a.total - b.total)}，主要在${a.lostMargin > a.holdCost && a.lostMargin > a.orderCostTotal ? '缺货损失' : a.holdCost > a.orderCostTotal ? '持有成本' : '订货成本'}。`)
            : t3('Chính sách của bạn ngang hoặc tốt hơn công thức. Công thức chỉ là điểm xuất phát, không phải tối ưu tuyệt đối.', 'Your policy matches or beats the formula. The formula is a starting point, not a perfect optimum.', '你的策略与公式相当或更好。公式只是起点，并非绝对最优。')}
        </Note>
      </SectionCard>
      <SectionCard title={t3('Giá của sự chắc chắn', 'The price of certainty', '确定性的代价')} icon={<Layers className="w-5 h-5 text-[#C2410C]" />}>
        <LineChart
          series={[{ points: curve.map((c) => [c.s, c.stock]), color: C.violet, label: t3('Vốn nằm trong tồn an toàn', 'Cash tied up in safety stock', '安全库存占用资金') }]}
          xFmt={(v) => `${fmtNum(v, 0)}%`}
          yFmt={axisM}
          ariaLabel={t3('Vốn tồn an toàn theo mức phục vụ', 'Safety stock value by service level', '不同服务水平下的安全库存资金')}
        />
        <TryIt>{t3('Giảm "Hàng về lệch" từ 3 xuống 0 ngày. Một nhà cung cấp đúng hẹn đáng giá bao nhiêu tiền tồn kho?', 'Cut lead time variation from 3 days to 0. How much stock is a punctual supplier worth?', '把到货偏差从 3 天降到 0。一个准时的供应商值多少库存资金？')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.stock} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

export const SaleLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [mu, setMu] = useState(1000);
  const [cv, setCv] = useState(35);
  const [net, setNet] = useState(160e3);
  const [cost, setCost] = useState(100e3);
  const [salvage, setSalvage] = useState(60e3);
  const [penalty, setPenalty] = useState(0);
  const [q, setQ] = useState(1400);
  const [signal, setSignal] = useState(60);
  const [premium, setPremium] = useState(8);
  // Thanh lý bằng hoặc cao hơn giá vốn thì bài toán không còn rủi ro, nên chặn dưới giá vốn
  const p = useMemo(() => ({ mu, cv: cv / 100, net, cost, salvage: Math.min(salvage, cost - 1000), penalty }), [mu, cv, net, cost, salvage, penalty]);
  const opt = saleQuantity(p);
  const top = Math.round((mu * (1 + 3 * p.cv)) / 10) * 10;
  const mine = Math.min(q, top);
  const out = useMemo(() => saleOutcomes(p, mine), [p, mine]);
  const best = useMemo(() => saleOutcomes(p, opt.q), [p, opt.q]);
  const curve = useMemo(() => Array.from({ length: 61 }, (_, i) => [(top * i) / 60, expectedSaleProfit(p, (top * i) / 60)] as [number, number]), [p, top]);
  const two = useMemo(() => twoStage(p, signal / 100, premium), [p, signal, premium]);
  const bestExp = expectedSaleProfit(p, opt.q);

  useEffect(() => {
    onSummary(`Sale-day buying (newsvendor): mean demand ${mu}, CV ${cv}%, net revenue/unit ${net}, unit cost ${cost}, clearance value ${p.salvage}, stockout penalty ${penalty}. Critical ratio ${(opt.ratio * 100).toFixed(0)}%, optimal quantity ${opt.q}, expected profit ${Math.round(bestExp)}. Student buys ${mine}: average profit ${Math.round(out.mean)}, loss probability ${(out.lossProb * 100).toFixed(0)}%, stockout probability ${(out.stockout * 100).toFixed(0)}%, average leftovers ${out.leftover.toFixed(0)}. Two-stage: first order ${two.q1}, average top-up ${two.q2.toFixed(0)}, profit ${Math.round(two.profit)}.`);
  }, [mu, cv, net, cost, p.salvage, penalty, opt.ratio, opt.q, bestExp, mine, out, two, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Bài toán người bán báo', 'The newsvendor problem', '报童问题')}>
        <p>
          {t3(
            'Người bán báo mua báo buổi sáng, tối ế thì coi như giấy vụn. Ngày sale cũng vậy: nhập thiếu thì mất lãi, nhập dư thì phải thanh lý. Số lượng tốt nhất không phải là mức bán bình quân, mà tùy cái nào đau hơn.',
            'A newsvendor buys papers in the morning; unsold copies are scrap by night. A sale day is the same: buy too few and you miss profit, too many and you clear them at a loss. The best quantity is not average demand; it depends on which mistake hurts more.',
            '报童早上进报纸，晚上卖不掉就成废纸。大促也一样：备少了丢利润，备多了要清仓。最优数量不是平均需求，而取决于哪种错误更痛。',
          )}
        </p>
        <Formula>{t3('Xác suất đủ hàng nên nhắm = lãi khi bán / (lãi khi bán + lỗ khi ế)', 'Target chance of having enough = profit per sale / (profit per sale + loss per leftover)', '目标“够卖”概率 = 售出利润 / (售出利润 + 滞销损失)')}</Formula>
      </Explain>
      <SectionCard title={t3('Đặt hàng cho đợt sale', 'Buy for the sale', '为大促备货')} icon={<PackagePlus className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Dự kiến bán', 'Expected demand', '预计需求')} value={mu} min={50} max={5000} step={50} onChange={setMu} display={units(mu)} />
          <Slider label={t3('Độ bất định', 'Uncertainty', '不确定性')} value={cv} min={5} max={60} onChange={setCv} display={`± ${cv}%`} hint={t3('sai số dự báo ở bài 1', 'your forecast error from lesson 1', '第 1 课的预测误差')} />
          <Slider label={t3('Tiền thu về mỗi món', 'Net revenue per unit', '每件净收入')} value={net} min={20e3} max={1e6} step={5e3} onChange={setNet} display={money(net)} hint={t3('sau phí sàn, voucher, giao hàng', 'after fees, vouchers and shipping', '扣除平台费、优惠券、运费后')} />
          <Slider label={t3('Giá vốn', 'Unit cost', '成本')} value={cost} min={10e3} max={900e3} step={5e3} onChange={setCost} display={money(cost)} />
          <Slider label={t3('Thanh lý hàng dư', 'Clearance value', '清仓价值')} value={p.salvage} min={0} max={cost - 1000} step={1000} onChange={setSalvage} display={money(p.salvage)} />
          <Slider label={t3('Thiệt thêm khi hết hàng', 'Extra stockout penalty', '缺货额外损失')} value={penalty} min={0} max={200e3} step={5e3} onChange={setPenalty} display={money(penalty)} hint={t3('tụt hạng, khách bỏ đi', 'lower ranking, lost customers', '排名下降、顾客流失')} />
        </div>
        <Slider label={t3('Bạn nhập', 'You buy', '你备货')} value={mine} min={0} max={top} step={10} onChange={setQ} display={units(mine)} />
        <LineChart
          series={[{ points: curve, color: C.blue, label: t3('Lợi nhuận kỳ vọng theo số lượng nhập', 'Expected profit by quantity bought', '不同备货量的期望利润') }]}
          dots={[
            { x: Math.min(opt.q, top), y: bestExp, color: C.green, label: t3('tốt nhất', 'best', '最优') },
            { x: mine, y: expectedSaleProfit(p, mine), color: C.red, label: t3('bạn', 'you', '你') },
          ]}
          xFmt={(v) => fmtNum(v, 0)}
          yFmt={axisM}
          height={240}
          ariaLabel={t3('Lợi nhuận kỳ vọng theo số lượng nhập', 'Expected profit by quantity', '期望利润与备货量')}
        />
        <CompareTable
          head={[t3('4.000 đợt sale mô phỏng', '4,000 simulated sales', '4,000 次模拟大促'), t3('Bạn', 'You', '你'), t3('Tốt nhất', 'Best', '最优')]}
          rows={[
            [t3('Số lượng nhập', 'Quantity', '备货量'), units(mine), units(opt.q)],
            [t3('Lãi bình quân', 'Average profit', '平均利润'), money(out.mean), money(best.mean)],
            [t3('Khả năng lỗ', 'Chance of a loss', '亏损概率'), p100(out.lossProb, 0), p100(best.lossProb, 0)],
            [t3('Khả năng hết hàng', 'Chance of a stockout', '缺货概率'), p100(out.stockout, 0), p100(best.stockout, 0)],
            [t3('Hàng dư bình quân', 'Average leftovers', '平均剩余'), units(out.leftover), units(best.leftover)],
            [t3('10% trường hợp xấu nhất, lãi dưới', 'Worst 10% of cases, profit below', '最差 10% 情形利润低于'), money(out.p10), money(best.p10)],
          ]}
          strongCol={1}
        />
        <Note tone={opt.under <= 0 ? 'warn' : 'info'}>
          {opt.under <= 0
            ? t3('Tiền thu về thấp hơn giá vốn: mỗi món bán ra đều lỗ, nên không nhập món nào.', 'Net revenue is below cost: every unit sold loses money, so buy none.', '净收入低于成本：每卖一件都亏，因此不应备货。')
            : t3(`Mỗi món thiếu mất ${money(opt.under)}, mỗi món ế mất ${money(opt.over)}. Vì vậy nên nhắm xác suất đủ hàng ${p100(opt.ratio, 0)}, tức nhập ${opt.q >= mu ? 'nhiều hơn hoặc bằng' : 'ít hơn'} mức dự kiến.`, `Each unit short costs ${money(opt.under)}; each unsold unit costs ${money(opt.over)}. So aim for a ${p100(opt.ratio, 0)} chance of having enough, which means buying ${opt.q >= mu ? 'at least' : 'less than'} the expected demand.`, `每缺一件损失 ${money(opt.under)}，每滞销一件损失 ${money(opt.over)}。因此应使“够卖”概率为 ${p100(opt.ratio, 0)}，即备货量${opt.q >= mu ? '不低于' : '低于'}预计需求。`)}
        </Note>
      </SectionCard>
      <SectionCard title={t3('Chia làm hai đợt nhập', 'Split the order in two', '分两批备货')} icon={<CalendarRange className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Lượt thêm giỏ và đặt trước cho biết', 'What cart adds and pre-orders reveal', '加购与预售能揭示')} value={signal} min={0} max={95} step={5} onChange={setSignal} display={t3(`${signal}% độ bất định`, `${signal}% of the uncertainty`, `${signal}% 的不确定性`)} />
          <Slider label={t3('Đợt hai đắt hơn', 'Second order costs more by', '第二批加价')} value={premium} min={0} max={40} onChange={setPremium} display={`${premium}%`} hint={t3('hàng gấp, vận chuyển nhanh', 'rush production, fast freight', '加急生产、快运')} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Đợt đầu nhập', 'First order', '第一批')} value={units(two.q1)} />
          <Stat label={t3('Đợt hai bình quân', 'Average second order', '第二批平均')} value={units(two.q2)} />
          <Stat label={t3('Lãi thêm so với nhập một lần', 'Extra profit versus one order', '比一次备货多赚')} value={money(two.profit - bestExp)} tone={two.profit > bestExp ? 'good' : 'default'} hint={`${t3('tổng', 'total', '合计')} ${money(two.profit)}`} />
        </div>
        <TryIt>{t3('Tăng phần chênh giá đợt hai cho đến khi đợt hai gần như bằng 0. Đó là mức tối đa bạn nên trả cho sự linh hoạt.', 'Raise the second-order premium until the top-up falls to almost nothing. That is the most you should pay for flexibility.', '提高第二批加价，直到补货量接近零。这就是你为灵活性最多应付的价格。')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.sale} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4 ─────────────── */

const ABC_TONE: Record<Abc, string> = { A: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', B: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200', C: 'bg-paper-200 text-ink-700 dark:bg-ink-800 dark:text-ink-200' };

export const AbcLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [by, setBy] = useState<'profit' | 'revenue'>('profit');
  const [recent, setRecent] = useState<number>(2);
  const [target, setTarget] = useState<CoverTargets>({ A: 30, B: 25, C: 20 });
  const [text, setText] = useState('');
  const [own, setOwn] = useState<Sku[] | null>(null);
  const [msg, setMsg] = useState<{ bad: boolean; text: string } | null>(null);
  const skus = own ?? DEMO_SKUS.map((s) => ({ ...s, name: tx(s.name) }));
  const rows = classify(skus, by, recent || undefined);
  const plan = stockPlan(rows, target);
  const dead = rows.filter((r) => r.stock > 0 && r.cover > 180);
  const deadValue = dead.reduce((s, r) => s + r.stockValue, 0);
  const cells = (['A', 'B', 'C'] as Abc[]).map((a) => (['X', 'Y', 'Z'] as Xyz[]).map((x) => rows.filter((r) => r.abc === a && r.xyz === x)));
  const days = (v: number) => (Number.isFinite(v) ? (v > 999 ? '> 999' : fmtNum(v, 0)) : '∞');

  const summary = `ABC-XYZ on ${own ? 'the student’s own' : 'a sample'} catalogue of ${rows.length} products, ranked by ${by}, daily sales from ${recent ? `the last ${recent} months` : 'all months'}. Stock value ${Math.round(plan.now)} VND, target ${Math.round(plan.need)}, excess ${Math.round(plan.freed)}, shortages to buy ${Math.round(plan.buyCost)}. Products with over 180 days of cover: ${dead.length}, worth ${Math.round(deadValue)}. Targets A ${target.A}, B ${target.B}, C ${target.C} days. Top rows: ${rows.slice(0, 6).map((r) => `${r.abc}${r.xyz} cover ${days(r.cover)}d GMROI ${Number.isFinite(r.gmroi) ? r.gmroi.toFixed(1) : 'n/a'}`).join('; ')}.`;
  useEffect(() => onSummary(summary), [summary, onSummary]);

  const load = () => {
    const r = parseSkus(text);
    if (r.skus.length < 3) {
      setMsg({ bad: true, text: t3('Cần ít nhất 3 dòng hợp lệ: tên, giá vốn, giá bán, tồn, rồi số bán của 3 tháng trở lên.', 'At least 3 valid rows are needed: name, cost, price, stock, then 3 or more months of sales.', '至少需要 3 行有效数据：名称、成本、售价、库存，以及 3 个月以上的销量。') });
      return;
    }
    setOwn(r.skus);
    setMsg({ bad: false, text: t3(`Đã đọc ${r.skus.length} mặt hàng, bỏ qua ${r.bad} dòng.`, `Read ${r.skus.length} products, skipped ${r.bad} rows.`, `已读取 ${r.skus.length} 种商品，跳过 ${r.bad} 行。`) });
  };

  return (
    <div className="space-y-4">
      <Explain title={t3('Không phải món nào cũng đáng được chăm như nhau', 'Not every product deserves equal attention', '并非每种商品都值得同等对待')}>
        <p>
          {t3(
            'A là những món góp 80% lãi đầu tiên, B là 15% tiếp theo, C là phần còn lại. X bán đều, Y lên xuống vừa, Z thất thường. Ghép hai chữ lại sẽ ra cách quản lý từng món.',
            'A items bring in the first 80% of profit, B the next 15%, C the rest. X sells steadily, Y swings a little, Z is erratic. Together the two letters tell you how to manage each item.',
            'A 类贡献前 80% 的利润，B 类为接下来的 15%，C 类为其余。X 销量稳定，Y 有些波动，Z 不规则。两个字母合起来就说明该如何管理每种商品。',
          )}
        </p>
        <Formula>{t3('Số ngày tồn = tồn / bán mỗi ngày     GMROI = lãi gộp một năm / vốn nằm trong hàng', 'Days of cover = stock / daily sales     GMROI = yearly gross profit / stock value', '库存天数 = 库存 / 日销量     GMROI = 年毛利 / 库存资金')}</Formula>
      </Explain>
      <SectionCard title={t3('Bản đồ kho hàng', 'Your stock map', '库存地图')} icon={<Boxes className="w-5 h-5 text-[#C2410C]" />}>
        <div className="flex flex-wrap gap-2">
          <Seg value={by} onChange={setBy} options={[{ id: 'profit', label: t3('Xếp theo lãi gộp', 'Rank by profit', '按毛利排序') }, { id: 'revenue', label: t3('Xếp theo doanh thu', 'Rank by revenue', '按收入排序') }]} />
          <Seg value={recent} onChange={setRecent} options={[{ id: 2, label: t3('Sức bán 2 tháng gần nhất', 'Last 2 months’ sales', '近 2 个月销速') }, { id: 0, label: t3('Bình quân mọi tháng', 'Average of all months', '全部月份平均') }]} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Vốn đang nằm trong hàng', 'Cash in stock', '库存占用资金')} value={money(plan.now)} />
          <Stat label={t3('Vốn cần theo mục tiêu', 'Cash needed at target', '目标所需资金')} value={money(plan.need)} />
          <Stat label={t3('Phần dư có thể rút', 'Excess to release', '可释放的过剩')} value={money(plan.freed)} tone="bad" />
          <Stat label={t3('Hàng đủ bán trên 180 ngày', 'Over 180 days of cover', '库存超过 180 天')} value={money(deadValue)} hint={t3(`${dead.length} mặt hàng`, `${dead.length} products`, `${dead.length} 种商品`)} tone={dead.length ? 'bad' : 'good'} />
        </div>
        <div className="grid grid-cols-[auto_1fr_1fr_1fr] gap-1.5 text-xs">
          <span />
          {[t3('X · bán đều', 'X · steady', 'X · 稳定'), t3('Y · dao động', 'Y · varies', 'Y · 波动'), t3('Z · thất thường', 'Z · erratic', 'Z · 不规则')].map((h) => (
            <span key={h} className="font-semibold text-center text-ink-600 dark:text-ink-400">{h}</span>
          ))}
          {(['A', 'B', 'C'] as Abc[]).map((a, i) => (
            <React.Fragment key={a}>
              <span className="font-bold self-center px-1">{a}</span>
              {cells[i].map((list, j) => (
                <div key={j} className={`rounded-lg p-2 min-h-14 ${ABC_TONE[a]}`}>
                  <b className="tabular-nums">{list.length}</b> <span className="opacity-80">{money(list.reduce((s, r) => s + r.stockValue, 0))}</span>
                  <span className="hidden sm:block truncate">{list.slice(0, 3).map((r) => r.name).join(', ')}</span>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          {(['A', 'B', 'C'] as Abc[]).map((a) => (
            <Slider key={a} label={t3(`Số ngày tồn mục tiêu nhóm ${a}`, `Target days of cover, group ${a}`, `${a} 类目标库存天数`)} value={target[a]} min={5} max={120} step={5} onChange={(v) => setTarget((s) => ({ ...s, [a]: v }))} display={t3(`${target[a]} ngày`, `${target[a]} days`, `${target[a]} 天`)} />
          ))}
        </div>
        <CompareTable
          head={[t3('Mặt hàng', 'Product', '商品'), t3('Nhóm', 'Group', '类别'), t3('Góp', 'Share', '占比'), t3('Tồn', 'Stock', '库存'), t3('Đủ bán (ngày)', 'Cover (days)', '可售天数'), 'GMROI', t3('Nên làm', 'Action', '建议')]}
          rows={plan.lines.slice(0, 60).map((l) => [
            l.row.name,
            <span key="g" className={`rounded px-1.5 py-0.5 font-bold ${ABC_TONE[l.row.abc]}`}>{l.row.abc}{l.row.xyz}</span>,
            p100(l.row.share),
            fmtNum(l.row.stock, 0),
            days(l.row.cover),
            Number.isFinite(l.row.gmroi) ? fmtNum(l.row.gmroi, 1) : '—',
            l.buy > 0 ? <span key="b" className="text-emerald-700 dark:text-emerald-400 font-semibold">{t3(`nhập ${fmtNum(l.buy, 0)}`, `buy ${fmtNum(l.buy, 0)}`, `补 ${fmtNum(l.buy, 0)}`)}</span> : l.excess > 0 ? <span key="e" className="text-red-700 dark:text-red-400 font-semibold">{t3(`dư ${fmtNum(l.excess, 0)}`, `excess ${fmtNum(l.excess, 0)}`, `多 ${fmtNum(l.excess, 0)}`)}</span> : t3('vừa đủ', 'on target', '正好'),
          ])}
        />
        <Assumption>{t3('Ngưỡng dùng ở đây: hệ số biến thiên theo tháng đến 25% là X, đến 60% là Y, trên nữa là Z. Mỗi doanh nghiệp có thể đặt ngưỡng khác.', 'Cut-offs used here: a monthly coefficient of variation up to 25% is X, up to 60% is Y, above that Z. Companies set their own.', '此处阈值：月度变异系数不超过 25% 为 X，不超过 60% 为 Y，更高为 Z。各企业可自定。')}</Assumption>
        <TryIt>{t3('Đổi sang "Bình quân mọi tháng" rồi nhìn chăn lông giữa mùa lạnh. Vì sao số cần nhập tụt từ 175 xuống 36?', 'Switch to “Average of all months” and look at the fleece blanket in the cold season. Why does the suggested order fall from 175 to 36?', '切换到“全部月份平均”，看看寒冷季节的绒毯。为何建议补货量从 175 降到 36？')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Phân tích kho của bạn', 'Analyse your own stock', '分析你自己的库存')} icon={<ClipboardPaste className="w-5 h-5 text-[#C2410C]" />}>
        <p className="text-sm">{t3('Chép từ bảng tính các cột: tên, giá vốn, giá bán, tồn, rồi số bán từng tháng từ cũ đến mới. Dữ liệu được tính trên trình duyệt.', 'Copy these columns from a spreadsheet: name, cost, price, stock, then monthly sales, oldest first. Everything is computed in your browser.', '从表格复制以下列：名称、成本、售价、库存，以及由旧到新的月销量。所有计算在浏览器中完成。')}</p>
        <textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} placeholder={'SKU-01\t85000\t189000\t420\t610\t640\t625\nSKU-02\t210000\t399000\t95\t240\t255\t250'} aria-label={t3('Bảng hàng', 'Product table', '商品表')} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} onClick={load} disabled={!text.trim()}>
            {t3('Phân tích', 'Analyse', '分析')}
          </button>
          {own && (
            <button type="button" className={btnGhost} onClick={() => { setOwn(null); setMsg(null); }}>
              {t3('Quay lại cửa hàng mẫu', 'Back to the sample shop', '返回示例店铺')}
            </button>
          )}
        </div>
        {msg && <Note tone={msg.bad ? 'warn' : 'good'}>{msg.text}</Note>}
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.abc} onPass={onPass} done={done} />
    </div>
  );
};
