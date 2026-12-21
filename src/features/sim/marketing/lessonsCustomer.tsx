/**
 * Bài 7–8: Phân bổ đa điểm chạm so với đóng góp thật · Cohort, sBG, LTV và RFM (kèm đọc CSV của người dùng).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, GitMerge, RefreshCw, Route, Upload, UsersRound } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { DEFAULT_JOURNEY_CHANNELS, JOURNEY_META } from './mkData.ts';
import {
  cohortMatrix,
  fitSbg,
  ltvGeometric,
  ltvSbg,
  markovAttribution,
  parseOrdersCsv,
  rfm,
  rng,
  ruleAttribution,
  sbgSurvival,
  shapleyAttribution,
  shareError,
  simulateCohorts,
  simulateJourneys,
  toShares,
  trueIncremental,
  type AttributionModel,
  type JourneyChannel,
  type OrderRow,
  type RfmSegment,
} from './mkModels.ts';
import { MK_QUIZZES } from './mkContent.ts';
import type { LessonProps } from './lessonsBusiness.tsx';
import { btnGhost, Explain, fmtNum, Formula, Heatmap, LineChart, num, Panel, pct, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, vnd } from './mkUi.tsx';

/* ─────────────── Bài 7: Phân bổ đa điểm chạm ─────────────── */

const MODEL_NAMES: Record<AttributionModel, { vi: string; en: string; zh: string }> = {
  last: { vi: 'Last-click', en: 'Last-click', zh: '末次点击' },
  first: { vi: 'First-click', en: 'First-click', zh: '首次点击' },
  linear: { vi: 'Tuyến tính', en: 'Linear', zh: '线性' },
  decay: { vi: 'Suy giảm theo thời gian', en: 'Time decay', zh: '时间衰减' },
  position: { vi: 'Theo vị trí 40/20/40', en: 'Position 40/20/40', zh: '位置 40/20/40' },
  markov: { vi: 'Markov (loại bỏ)', en: 'Markov (removal)', zh: '马尔可夫（移除）' },
  shapley: { vi: 'Shapley', en: 'Shapley', zh: 'Shapley' },
  truth: { vi: 'Đóng góp tăng thêm thật', en: 'True incremental', zh: '真实增量' },
};
const MODELS: AttributionModel[] = ['last', 'first', 'linear', 'decay', 'position', 'markov', 'shapley'];

export const AttributionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [channels, setChannels] = useState<JourneyChannel[]>(DEFAULT_JOURNEY_CHANNELS);
  const [base, setBase] = useState(1);
  const [seed, setSeed] = useState(5);
  const [focus, setFocus] = useState<AttributionModel>('last');
  const ids = channels.map((c) => c.id);

  const res = useMemo(() => {
    const journeys = simulateJourneys(channels, 40_000, base / 100, seed);
    const truth = toShares(trueIncremental(channels, journeys, base / 100));
    const mk = markovAttribution(journeys, ids);
    const shares: Record<AttributionModel, Record<string, number>> = {
      last: toShares(ruleAttribution(journeys, ids, 'last')),
      first: toShares(ruleAttribution(journeys, ids, 'first')),
      linear: toShares(ruleAttribution(journeys, ids, 'linear')),
      decay: toShares(ruleAttribution(journeys, ids, 'decay')),
      position: toShares(ruleAttribution(journeys, ids, 'position')),
      markov: toShares(mk.credit),
      shapley: toShares(shapleyAttribution(journeys, ids)),
      truth,
    };
    const errors = Object.fromEntries(MODELS.map((m) => [m, shareError(shares[m], truth)])) as Record<AttributionModel, number>;
    const conv = journeys.filter((j) => j.converted).length;
    const avgLen = journeys.reduce((s, j) => s + j.path.length, 0) / Math.max(1, journeys.length);
    return { journeys, shares, errors, conv, avgLen, removal: mk.removal };
  }, [channels, base, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const best = [...MODELS].sort((a, b) => res.errors[a] - res.errors[b])[0];
  const setLift = (id: string, lift: number) => setChannels((cs) => cs.map((c) => (c.id === id ? { ...c, lift } : c)));
  const setReach = (id: string, reach: number) => setChannels((cs) => cs.map((c) => (c.id === id ? { ...c, reach } : c)));

  useEffect(() => {
    onSummary(
      `Attribution on 40,000 simulated journeys (${res.conv} conversions, avg ${res.avgLen.toFixed(2)} touches, base rate ${base}%). True incremental shares: ${ids.map((id) => `${id} ${res.shares.truth[id].toFixed(1)}%`).join(', ')}. Last-click: ${ids.map((id) => `${id} ${res.shares.last[id].toFixed(1)}%`).join(', ')}. Mean abs error vs truth (pp): ${MODELS.map((m) => `${m} ${res.errors[m].toFixed(1)}`).join(', ')}. Best model here: ${best}.`,
    );
  }, [res, base, best, onSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = (id: string) => tx(JOURNEY_META[id]?.name ?? { vi: id, en: id, zh: id });

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ai được ghi công cho một đơn hàng?', en: 'Who gets credit for a sale?', zh: '一笔订单该归功于谁？' })}>
        <p>
          {tx({
            vi: 'Một khách thấy quảng cáo Facebook, xem video KOL, nhận email rồi gõ tên thương hiệu trên Google và mua. Last-click trao 100% công cho Google. Các mô hình đa điểm chạm chia công theo quy tắc hoặc theo dữ liệu (Markov, Shapley). Nhưng mọi mô hình đều chỉ nhìn hành trình, không thấy được khách có mua hay không nếu thiếu một kênh. Ở đây ta biết đóng góp thật nên chấm được từng mô hình.',
            en: 'A shopper sees a Facebook ad, watches a KOL video, gets an e-mail, then searches the brand on Google and buys. Last-click gives Google 100%. Multi-touch models share credit by rule or by data (Markov, Shapley). Yet every model only sees journeys, never whether the shopper would have bought without a channel. Here the true contributions are known, so each model can be graded.',
            zh: '顾客看到 Facebook 广告、观看 KOL 视频、收到邮件，然后在 Google 搜索品牌并购买。末次点击把 100% 功劳给 Google。多触点模型按规则或数据（马尔可夫、Shapley）分配功劳。但所有模型只能看到旅程，看不到缺少某渠道时顾客是否还会购买。这里真实贡献已知，可以给每个模型打分。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'P(mua | hành trình) = 1 − (1 − nền) · Π (1 − lift_kênh)\nĐóng góp thật của kênh c = Σ [P(mua | hành trình) − P(mua | hành trình bỏ c)]',
            en: 'P(buy | journey) = 1 − (1 − base) · Π (1 − lift_channel)\nTrue contribution of channel c = Σ [P(buy | journey) − P(buy | journey without c)]',
            zh: 'P（购买 | 旅程）= 1 − (1 − 基线) · Π (1 − 渠道提升)\n渠道 c 的真实贡献 = Σ [P（购买 | 旅程）− P（购买 | 去掉 c 的旅程）]',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Thiết lập sự thật (ẩn với các mô hình)', en: 'Set the truth (hidden from the models)', zh: '设定真相（对模型隐藏）' })} icon={<Route className="w-5 h-5 text-[#146EBE]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1 pr-2">{tx({ vi: 'Kênh', en: 'Channel', zh: '渠道' })}</th>
                <th className="pr-2 min-w-[10rem]">{tx({ vi: 'Tăng xác suất mua thật', en: 'True lift in purchase probability', zh: '真实购买概率提升' })}</th>
                <th className="min-w-[10rem]">{tx({ vi: 'Tỷ lệ khách chạm kênh', en: 'Share of shoppers reached', zh: '触达顾客比例' })}</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => (
                <tr key={c.id}>
                  <td className="py-1 pr-2 font-semibold whitespace-nowrap">
                    <span className="inline-block w-2.5 h-2.5 rounded-sm mr-1.5" style={{ background: JOURNEY_META[c.id]?.color }} />
                    {name(c.id)}
                  </td>
                  <td className="pr-2">
                    <input type="range" min={0} max={0.05} step={0.001} value={c.lift} onChange={(e) => setLift(c.id, Number(e.target.value))} className="w-full accent-[#146EBE]" aria-label={`${name(c.id)} lift`} />
                    <span className="tabular-nums text-[10px]">+{num(c.lift * 100, 1)} {tx({ vi: 'điểm %', en: 'pp', zh: '个百分点' })}</span>
                  </td>
                  <td>
                    <input type="range" min={0.05} max={0.9} step={0.05} value={c.reach} onChange={(e) => setReach(c.id, Number(e.target.value))} className="w-full accent-[#146EBE]" aria-label={`${name(c.id)} reach`} />
                    <span className="tabular-nums text-[10px]">{pct(c.reach, 0)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-56">
            <Slider label={tx({ vi: 'Tỷ lệ mua tự nhiên (không quảng cáo)', en: 'Organic purchase rate (no ads)', zh: '自然购买率（无广告）' })} value={base} min={0} max={5} step={0.1} onChange={setBase} display={`${num(base, 1)}%`} />
          </div>
          <button type="button" onClick={() => setSeed((s) => s + 1)} className={btnGhost}>
            <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Sinh lại hành trình', en: 'Regenerate journeys', zh: '重新生成旅程' })}
          </button>
          <button type="button" onClick={() => setChannels(DEFAULT_JOURNEY_CHANNELS)} className={btnGhost}>
            {tx({ vi: 'Về mặc định', en: 'Reset', zh: '恢复默认' })}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Hành trình', en: 'Journeys', zh: '旅程' })} value={fmtNum(res.journeys.length, 0)} />
          <Stat label={tx({ vi: 'Đơn hàng', en: 'Conversions', zh: '转化' })} value={fmtNum(res.conv, 0)} />
          <Stat label={tx({ vi: 'Điểm chạm / hành trình', en: 'Touches / journey', zh: '每条旅程触点' })} value={num(res.avgLen, 2)} />
        </div>
        <div className="text-[11px] space-y-1">
          <p className="font-semibold">{tx({ vi: 'Vài hành trình mẫu:', en: 'Sample journeys:', zh: '示例旅程：' })}</p>
          {res.journeys.slice(0, 5).map((j, i) => (
            <p key={i} className="tabular-nums text-ink-600 dark:text-ink-400">
              {j.path.map(name).join(' → ')} → <strong className={j.converted ? 'text-emerald-700 dark:text-emerald-400' : 'text-ink-500'}>{j.converted ? tx({ vi: 'MUA', en: 'BUY', zh: '购买' }) : tx({ vi: 'không mua', en: 'no sale', zh: '未购买' })}</strong>
            </p>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Bảy mô hình được chấm điểm', en: 'Seven models graded', zh: '七个模型的评分' })} icon={<GitMerge className="w-5 h-5 text-[#146EBE]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1.5 pr-2">{tx({ vi: 'Kênh', en: 'Channel', zh: '渠道' })}</th>
                <th className="pr-2 text-emerald-700 dark:text-emerald-400">{tx(MODEL_NAMES.truth)}</th>
                {MODELS.map((m) => (
                  <th key={m} className="pr-2">
                    {tx(MODEL_NAMES[m])}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {ids.map((id) => (
                <tr key={id}>
                  <td className="py-1.5 pr-2 font-semibold whitespace-nowrap">{name(id)}</td>
                  <td className="pr-2 font-bold text-emerald-700 dark:text-emerald-400">{num(res.shares.truth[id], 1)}%</td>
                  {MODELS.map((m) => {
                    const d = res.shares[m][id] - res.shares.truth[id];
                    return (
                      <td key={m} className={`pr-2 ${Math.abs(d) > 10 ? 'text-red-700 dark:text-red-400 font-semibold' : ''}`}>
                        {num(res.shares[m][id], 1)}%
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-1.5 pr-2">{tx({ vi: 'Sai lệch TB (điểm %)', en: 'Mean error (pp)', zh: '平均误差（百分点）' })}</td>
                <td className="pr-2">0</td>
                {MODELS.map((m) => (
                  <td key={m} className={`pr-2 ${m === best ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>
                    {num(res.errors[m], 1)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="space-y-2">
          <Seg size="xs" options={MODELS.map((m) => ({ id: m, label: tx(MODEL_NAMES[m]) }))} value={focus} onChange={setFocus} />
          <div className="space-y-1.5">
            {ids.map((id) => (
              <div key={id} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-2 text-[11px]">
                <span className="truncate font-semibold">{name(id)}</span>
                <span className="space-y-0.5">
                  <span className="block h-2.5 rounded bg-emerald-500" style={{ width: `${res.shares.truth[id]}%` }} title={`${tx(MODEL_NAMES.truth)} ${num(res.shares.truth[id], 1)}%`} />
                  <span className="block h-2.5 rounded" style={{ width: `${res.shares[focus][id]}%`, background: JOURNEY_META[id]?.color }} title={`${tx(MODEL_NAMES[focus])} ${num(res.shares[focus][id], 1)}%`} />
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Thanh xanh lá: đóng góp thật. Thanh màu: mô hình đang chọn.', en: 'Green bar: true contribution. Coloured bar: selected model.', zh: '绿色条：真实贡献。彩色条：所选模型。' })}</p>
        </div>
        <TryIt>
          {tx({
            vi: 'Kéo "tăng xác suất mua" của tìm kiếm về 0 nhưng giữ tỷ lệ chạm 50%: last-click vẫn ghi cho tìm kiếm bao nhiêu phần trăm? Đó chính là khách vốn đã định mua. Tăng tỷ lệ mua tự nhiên lên 4% và xem mô hình nào sai nhiều nhất.',
            en: 'Set search’s true lift to 0 but keep its reach at 50%: how much does last-click still credit it? Those are shoppers who had already decided. Raise the organic rate to 4% and see which model goes most wrong.',
            zh: '把搜索的真实提升调为 0，但触达保持 50%：末次点击仍归功给它多少？这些是本来就决定购买的顾客。把自然购买率提高到 4%，看哪个模型错得最离谱。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MK_QUIZZES.attribution} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8: Cohort, sBG, LTV, RFM ─────────────── */

const SEGMENT_NAMES: Record<RfmSegment, { vi: string; en: string; zh: string }> = {
  champions: { vi: 'Khách tốt nhất', en: 'Champions', zh: '冠军客户' },
  loyal: { vi: 'Trung thành', en: 'Loyal', zh: '忠诚客户' },
  potential: { vi: 'Tiềm năng', en: 'Potential', zh: '潜力客户' },
  new: { vi: 'Khách mới', en: 'New', zh: '新客户' },
  at_risk: { vi: 'Có nguy cơ mất', en: 'At risk', zh: '流失风险' },
  hibernating: { vi: 'Ngủ đông', en: 'Hibernating', zh: '休眠' },
  lost: { vi: 'Đã mất', en: 'Lost', zh: '已流失' },
};

const SIZES = [1800, 2100, 1900, 2400, 2600, 2200, 2000, 2900, 3100, 2500, 2300, 2700];

/** CSV mẫu để học viên thử phần tải tệp (đơn hàng mô phỏng 12 tháng). */
function sampleCsv(): string {
  const r = rng(99);
  const lines = ['customer_id,order_date,amount'];
  const start = Date.UTC(2026, 0, 1);
  for (let c = 0; c < 900; c++) {
    let t = start + Math.floor(r() * 330) * 86400_000;
    const churn = 0.15 + 0.5 * r();
    const aov = 150_000 + Math.floor(r() * 600_000);
    while (t < Date.UTC(2026, 11, 20)) {
      const d = new Date(t);
      lines.push(`KH${String(c).padStart(4, '0')},${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')},${Math.round(aov * (0.7 + 0.6 * r()))}`);
      if (r() < churn) break;
      t += (15 + Math.floor(r() * 60)) * 86400_000;
    }
  }
  return lines.join('\n');
}

export const CohortLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [a, setA] = useState(0.7);
  const [b, setB] = useState(2.5);
  const [seed, setSeed] = useState(3);
  const [margin, setMargin] = useState(120_000);
  const [cac, setCac] = useState(250_000);
  const [orders, setOrders] = useState<{ rows: OrderRow[]; skipped: number; name: string } | null>(null);
  const [err, setErr] = useState('');

  const cohorts = useMemo(() => simulateCohorts({ a, b, sizes: SIZES, months: 12, seed }), [a, b, seed]);
  const fit = useMemo(() => fitSbg(cohorts), [cohorts]);
  const first = cohorts[0];
  const r1 = first.length > 1 ? first[1] / first[0] : 0;
  const ltvTrue = ltvSbg(margin, a, b);
  const ltvFit = ltvSbg(margin, fit.a, fit.b);
  const ltvNaive = ltvGeometric(margin, r1, 0.01, 60);
  const horizon = 36;
  const surv = (f: (t: number) => number): [number, number][] => Array.from({ length: horizon + 1 }, (_, t) => [t, f(t) * 100]);

  const csv = useMemo(() => (orders ? { cm: cohortMatrix(orders.rows), seg: rfm(orders.rows) } : null), [orders]);

  useEffect(() => {
    onSummary(
      `Cohort lesson: 12 monthly cohorts simulated from sBG with true a=${a}, b=${b} (mean churn ${(a / (a + b)).toFixed(2)}). MLE fit a=${fit.a.toFixed(2)}, b=${fit.b.toFixed(2)}. Month-1 retention ${(r1 * 100).toFixed(1)}%. Margin per active month ${margin} VND. LTV (60 months, 1%/month discount): true ${Math.round(ltvTrue)}, sBG fit ${Math.round(ltvFit)}, constant-retention ${Math.round(ltvNaive)} VND. CAC ${cac} -> LTV:CAC ${(ltvFit / cac).toFixed(2)}.${
        csv ? ` User CSV: ${orders?.rows.length} orders, ${csv.seg.customers} customers, segments ${Object.entries(csv.seg.segments).map(([k, v]) => `${k} ${v.count}`).join(', ')}.` : ''
      }`,
    );
  }, [a, b, fit, r1, margin, ltvTrue, ltvFit, ltvNaive, cac, csv, orders, onSummary]);

  const onFile = (f: File | undefined) => {
    setErr('');
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) {
      setErr(tx({ vi: 'Tệp lớn hơn 25 MB.', en: 'File is larger than 25 MB.', zh: '文件大于 25 MB。' }));
      return;
    }
    f.text().then((text) => {
      const p = parseOrdersCsv(text);
      if (!p.rows.length) setErr(tx({ vi: 'Không đọc được dòng nào. Cần 3 cột: mã khách, ngày đơn, số tiền.', en: 'No rows could be read. Need 3 columns: customer id, order date, amount.', zh: '无法读取任何行。需要 3 列：客户编号、订单日期、金额。' }));
      else setOrders({ rows: p.rows, skipped: p.skipped, name: f.name });
    });
  };

  const download = () => {
    const blob = new Blob([sampleCsv()], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'vneconomics-don-hang-mau.csv';
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Khách không rời đi đều đặn', en: 'Customers do not churn at a steady rate', zh: '客户并非匀速流失' })}>
        <p>
          {tx({
            vi: 'Bảng cohort gom khách theo tháng mua đầu tiên và theo dõi bao nhiêu người còn ở lại. Tháng đầu thường rơi mạnh, về sau chậm dần, vì khách dễ rời đã rời trước. Mô hình shifted-beta-geometric (sBG) của Fader & Hardie (2007) mô tả đúng điều đó bằng hai tham số, đủ để dự báo xa hơn dữ liệu và tính LTV.',
            en: 'A cohort table groups customers by their first purchase month and tracks how many remain. The first month usually drops sharply and later months more slowly, because churn-prone customers leave first. Fader and Hardie’s (2007) shifted-beta-geometric (sBG) model captures this with two parameters, enough to forecast beyond the data and compute LTV.',
            zh: '同期群表按首次购买月份对客户分组，追踪有多少人留下。第一个月通常大幅下降，之后逐渐放缓，因为易流失的客户先离开。Fader 与 Hardie（2007）的 shifted-beta-geometric（sBG）模型用两个参数刻画这一点，足以外推预测并计算 LTV。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'Mỗi khách rời đi mỗi kỳ với xác suất θ, θ ~ Beta(a, b)\nS(t) = B(a, b + t) / B(a, b)      LTV = biên · Σ S(t) / (1 + d)^t',
            en: 'Each customer churns each period with probability θ, θ ~ Beta(a, b)\nS(t) = B(a, b + t) / B(a, b)      LTV = margin · Σ S(t) / (1 + d)^t',
            zh: '每位客户每期以概率 θ 流失，θ ~ Beta(a, b)\nS(t) = B(a, b + t) / B(a, b)      LTV = 毛利 · Σ S(t) / (1 + d)^t',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Bảng cohort 12 tháng và mô hình sBG', en: '12-month cohort table and the sBG model', zh: '12 个月同期群表与 sBG 模型' })} icon={<UsersRound className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Tham số a thật', en: 'True a', zh: '真实参数 a' })} value={a} min={0.2} max={3} step={0.1} onChange={setA} display={num(a, 1)} />
          <Slider label={tx({ vi: 'Tham số b thật', en: 'True b', zh: '真实参数 b' })} value={b} min={0.5} max={8} step={0.1} onChange={setB} display={num(b, 1)} hint={`${tx({ vi: 'xác suất rời TB', en: 'mean churn', zh: '平均流失率' })} ${pct(a / (a + b), 0)}`} />
          <Slider label={tx({ vi: 'Biên mỗi tháng còn hoạt động', en: 'Margin per active month', zh: '每活跃月毛利' })} value={margin} min={10_000} max={1_000_000} step={10_000} onChange={setMargin} display={vnd(margin)} />
          <Slider label="CAC" value={cac} min={10_000} max={2_000_000} step={10_000} onChange={setCac} display={vnd(cac)} />
        </div>
        <button type="button" onClick={() => setSeed((s) => s + 1)} className={btnGhost}>
          <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Sinh lại khách', en: 'Regenerate customers', zh: '重新生成客户' })}
        </button>
        <Heatmap
          rows={cohorts.map((_, i) => `${tx({ vi: 'Tháng', en: 'Month', zh: '月份' })} ${i + 1} (${fmtNum(SIZES[i], 0)})`)}
          cols={Array.from({ length: 12 }, (_, k) => `M${k}`)}
          values={cohorts.map((c) => c.map((v) => v / c[0]))}
          ariaLabel={tx({ vi: 'Bảng cohort tỷ lệ còn hoạt động', en: 'Cohort retention table', zh: '同期群留存表' })}
        />
        <LineChart
          series={[
            { points: first.map((v, t) => [t, (v / first[0]) * 100]), color: '#0F172A', label: tx({ vi: 'Cohort đầu tiên (quan sát)', en: 'First cohort (observed)', zh: '首个同期群（观测）' }), width: 3 },
            { points: surv((t) => sbgSurvival(fit.a, fit.b, t)), color: '#0D9488', label: tx({ vi: 'sBG ước lượng', en: 'sBG fit', zh: 'sBG 拟合' }) },
            { points: surv((t) => Math.pow(r1, t)), color: '#DC2626', label: tx({ vi: 'Giữ chân không đổi', en: 'Constant retention', zh: '固定留存' }), dashed: true },
            { points: surv((t) => sbgSurvival(a, b, t)), color: '#94A3B8', label: tx({ vi: 'Sự thật', en: 'Truth', zh: '真相' }), dashed: true, width: 1.2 },
          ]}
          vMarkers={[{ x: 11, label: tx({ vi: 'hết dữ liệu', en: 'end of data', zh: '数据结束' }) }]}
          xFmt={(v) => `M${fmtNum(v, 0)}`}
          yFmt={(v) => `${fmtNum(v, 0)}%`}
          yMin={0}
          ariaLabel={tx({ vi: 'Tỷ lệ khách còn lại theo tháng', en: 'Share of customers remaining by month', zh: '各月剩余客户比例' })}
        />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
          <Stat label={tx({ vi: 'a, b ước lượng', en: 'Estimated a, b', zh: '估计 a、b' })} value={`${num(fit.a, 2)} · ${num(fit.b, 2)}`} />
          <Stat label={tx({ vi: 'LTV thật', en: 'True LTV', zh: '真实 LTV' })} value={vnd(ltvTrue, true)} />
          <Stat label={tx({ vi: 'LTV theo sBG', en: 'LTV by sBG', zh: 'sBG 的 LTV' })} value={vnd(ltvFit, true)} tone="good" />
          <Stat label={tx({ vi: 'LTV giữ chân không đổi', en: 'Constant-retention LTV', zh: '固定留存 LTV' })} value={vnd(ltvNaive, true)} tone="bad" hint={`${ltvTrue > 0 ? pct(ltvNaive / ltvTrue - 1, 0) : ''} ${tx({ vi: 'so với thật', en: 'vs truth', zh: '与真实相比' })}`} />
          <Stat label="LTV : CAC" value={`${num(ltvFit / cac, 2)}×`} tone={ltvFit / cac >= 3 ? 'good' : ltvFit / cac < 1 ? 'bad' : 'default'} />
        </div>
        <TryIt>
          {tx({
            vi: 'Giữ trung bình rời bỏ gần như cũ nhưng tăng cả a và b (ví dụ a = 2,8; b = 8): khách giống nhau hơn nên đường cong gần với "giữ chân không đổi". Giảm a xuống 0,3: khác biệt giữa khách lớn, LTV kiểu cũ sai bao nhiêu?',
            en: 'Keep the mean churn similar but raise both a and b (say a = 2.8, b = 8): customers are more alike, so the curve nears constant retention. Lower a to 0.3: with very different customers, how wrong is the old LTV?',
            zh: '保持平均流失率相近，但同时提高 a 和 b（如 a = 2.8、b = 8）：客户更相似，曲线接近固定留存。把 a 降到 0.3：客户差异很大时，旧式 LTV 错得有多离谱？',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Dữ liệu của bạn: bảng cohort và phân khúc RFM', en: 'Your data: cohort table and RFM segments', zh: '你的数据：同期群表与 RFM 分群' })} icon={<FileSpreadsheet className="w-5 h-5 text-[#146EBE]" />}>
        <p className="text-xs text-ink-600 dark:text-ink-400">
          {tx({
            vi: 'Tải tệp CSV đơn hàng có 3 cột: mã khách, ngày đơn (YYYY-MM-DD hoặc DD/MM/YYYY), số tiền. Tệp được đọc ngay trên máy bạn, không gửi đi đâu. Có thể xuất từ Shopee, TikTok Shop, Haravan, Sapo, WooCommerce rồi giữ 3 cột này.',
            en: 'Upload an order CSV with 3 columns: customer id, order date (YYYY-MM-DD or DD/MM/YYYY), amount. The file is read on your device and sent nowhere. Export from Shopee, TikTok Shop, Haravan, Sapo or WooCommerce and keep these 3 columns.',
            zh: '上传包含 3 列的订单 CSV：客户编号、订单日期（YYYY-MM-DD 或 DD/MM/YYYY）、金额。文件在你的设备上读取，不会发送到任何地方。可从 Shopee、TikTok Shop、Haravan、Sapo、WooCommerce 导出并保留这 3 列。',
          })}
        </p>
        <div className="flex flex-wrap gap-2">
          <label className={`${btnGhost} cursor-pointer`}>
            <Upload className="w-3.5 h-3.5" /> {tx({ vi: 'Chọn tệp CSV', en: 'Choose CSV file', zh: '选择 CSV 文件' })}
            <input type="file" accept=".csv,text/csv,.txt" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <button type="button" onClick={download} className={btnGhost}>
            <Download className="w-3.5 h-3.5" /> {tx({ vi: 'Tải CSV mẫu', en: 'Download sample CSV', zh: '下载示例 CSV' })}
          </button>
          <button type="button" onClick={() => setOrders({ ...parseOrdersCsv(sampleCsv()), name: tx({ vi: 'dữ liệu mẫu', en: 'sample data', zh: '示例数据' }) })} className={btnGhost}>
            {tx({ vi: 'Dùng thử dữ liệu mẫu', en: 'Try with sample data', zh: '用示例数据试试' })}
          </button>
        </div>
        {err && <p className="text-xs text-red-700 dark:text-red-400">{err}</p>}
        {orders && csv && (
          <div className="space-y-3">
            <p className="text-[11px] text-ink-600 dark:text-ink-400">
              {orders.name}: {fmtNum(orders.rows.length, 0)} {tx({ vi: 'đơn', en: 'orders', zh: '订单' })}, {fmtNum(csv.seg.customers, 0)} {tx({ vi: 'khách', en: 'customers', zh: '客户' })}
              {orders.skipped > 0 ? `, ${fmtNum(orders.skipped, 0)} ${tx({ vi: 'dòng bỏ qua', en: 'rows skipped', zh: '行被跳过' })}` : ''}
            </p>
            <Heatmap
              rows={csv.cm.labels.map((l, i) => `${l} (${fmtNum(csv.cm.sizes[i], 0)})`)}
              cols={Array.from({ length: csv.cm.labels.length }, (_, k) => `M${k}`)}
              values={csv.cm.matrix.map((row) => row.map((v) => (row[0] ? v / row[0] : 0)))}
              ariaLabel={tx({ vi: 'Bảng cohort từ dữ liệu của bạn', en: 'Cohort table from your data', zh: '基于你数据的同期群表' })}
            />
            <Panel title={tx({ vi: 'Phân khúc RFM', en: 'RFM segments', zh: 'RFM 分群' })}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs tabular-nums">
                  <thead className="text-left text-ink-500">
                    <tr>
                      <th className="py-1 pr-2">{tx({ vi: 'Phân khúc', en: 'Segment', zh: '分群' })}</th>
                      <th className="pr-2">{tx({ vi: 'Khách', en: 'Customers', zh: '客户' })}</th>
                      <th className="pr-2">{tx({ vi: 'Doanh thu', en: 'Revenue', zh: '收入' })}</th>
                      <th>{tx({ vi: '% doanh thu', en: '% of revenue', zh: '收入占比' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                    {(Object.keys(SEGMENT_NAMES) as RfmSegment[]).map((k) => {
                      const s = csv.seg.segments[k];
                      const totalRev = Object.values(csv.seg.segments).reduce((x, v) => x + v.revenue, 0) || 1;
                      return (
                        <tr key={k}>
                          <td className="py-1 pr-2 font-semibold">{tx(SEGMENT_NAMES[k])}</td>
                          <td className="pr-2">{fmtNum(s.count, 0)}</td>
                          <td className="pr-2">{vnd(s.revenue, true)}</td>
                          <td>{pct(s.revenue / totalRev, 0)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-ink-500">
                {tx({ vi: 'R, F, M chấm 1–5 theo ngũ phân vị. Khách tốt nhất: R ≥ 4 và F, M ≥ 4; Có nguy cơ mất: R ≤ 2 nhưng F, M ≥ 3.', en: 'R, F and M scored 1–5 by quintile. Champions: R ≥ 4 and F, M ≥ 4; At risk: R ≤ 2 but F, M ≥ 3.', zh: 'R、F、M 按五分位打 1–5 分。冠军客户：R ≥ 4 且 F、M ≥ 4；流失风险：R ≤ 2 但 F、M ≥ 3。' })}
              </p>
            </Panel>
          </div>
        )}
      </SectionCard>

      <TriQuiz items={MK_QUIZZES.cohort} onPass={onPass} done={done} />
    </div>
  );
};
