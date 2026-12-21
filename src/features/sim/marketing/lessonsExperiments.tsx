/**
 * Bài 3–4 trên dữ liệu thật của thí nghiệm email Hillstrom (64.000 khách):
 * thử nghiệm A/B (z, Welch, SRM, Bayes, cỡ mẫu, bẫy nhìn trộm) · uplift theo nhóm khách và đường Qini.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Eye, FlaskConical, Layers, Mail, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { ARM_NAMES, DIM_META } from './mkData.ts';
import { aggregateArm, normCdf, normInv, peekingSimulation, qiniCurve, sampleSizePerArm, srmTest, twoPropTest, upliftBy, welchMeans, type HillArm, type HillCell, type HillDim, type HillMetric } from './mkModels.ts';
import { MK_QUIZZES } from './mkContent.ts';
import type { LessonProps } from './lessonsBusiness.tsx';
import { Explain, fmtNum, Formula, HBars, LineChart, LiveBadge, num, Panel, pct, pp, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, usd } from './mkUi.tsx';

const DIMS: HillDim[] = ['recency', 'history', 'channel', 'zip', 'newbie', 'buyer'];

const DataBadge: React.FC<{ real: boolean; rows: number }> = ({ real, rows }) => (
  <LiveBadge
    live={real}
    label={
      real
        ? tx({ vi: `${fmtNum(rows, 0)} khách thật · Hillstrom 2008`, en: `${fmtNum(rows, 0)} real customers · Hillstrom 2008`, zh: `${fmtNum(rows, 0)} 名真实客户 · Hillstrom 2008` })
        : tx({ vi: 'Đang dùng dữ liệu mô phỏng (chưa tải được bản thật)', en: 'Using simulated data (real data not loaded)', zh: '正在使用模拟数据（未能加载真实数据）' })
    }
  />
);

const metricName = (m: HillMetric) =>
  m === 'visit'
    ? tx({ vi: 'Ghé website', en: 'Website visit', zh: '访问网站' })
    : m === 'conv'
      ? tx({ vi: 'Mua hàng', en: 'Purchase', zh: '购买' })
      : tx({ vi: 'Doanh thu / khách', en: 'Revenue / customer', zh: '每客收入' });

/** Một dòng kết quả kèm khoảng tin cậy 95% vẽ trên thang chung. */
const CiRow: React.FC<{ label: string; est: number; lo: number; hi: number; fmt: (v: number) => string; scale: number; sig: boolean }> = ({ label, est, lo, hi, fmt, scale, sig }) => {
  const pos = (v: number) => `${50 + (v / scale) * 45}%`;
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-2 text-[11px]">
      <span className="truncate font-semibold">{label}</span>
      <span className="relative h-5 rounded bg-paper-100 dark:bg-ink-900">
        <span className="absolute top-0 bottom-0 w-px bg-ink-400" style={{ left: '50%' }} />
        <span className={`absolute top-2 h-1 rounded ${sig ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ left: pos(lo), width: `calc(${pos(hi)} - ${pos(lo)})` }} />
        <span className={`absolute top-1 w-3 h-3 -ml-1.5 rounded-full border-2 border-white ${sig ? 'bg-emerald-600' : 'bg-amber-600'}`} style={{ left: pos(est) }} />
      </span>
      <span className="tabular-nums w-40 text-right">
        <strong>{fmt(est)}</strong> <span className="text-ink-500">[{fmt(lo)}; {fmt(hi)}]</span>
      </span>
    </div>
  );
};

/* ─────────────── Bài 3: A/B ─────────────── */

export const AbLesson: React.FC<LessonProps> = ({ lab, done, onPass, onSummary }) => {
  const { cells, real, rows } = lab.hill;
  const [arm, setArm] = useState<1 | 2>(1);
  const [dim, setDim] = useState<HillDim | 'all'>('all');
  const [level, setLevel] = useState(0);
  const filter = useMemo(() => (dim === 'all' ? undefined : (c: HillCell) => c[dim] === level), [dim, level]);
  const arms = useMemo(() => [0, 1, 2].map((a) => aggregateArm(cells, a as HillArm, filter)), [cells, filter]);
  const ctl = arms[0];
  const trt = arms[arm];
  const visitT = twoPropTest({ n: ctl.n, x: ctl.visit }, { n: trt.n, x: trt.visit });
  const convT = twoPropTest({ n: ctl.n, x: ctl.conv }, { n: trt.n, x: trt.conv });
  const spendT = welchMeans(ctl, trt);
  const srm = srmTest(ctl.n, trt.n, 0.5);

  const [mde, setMde] = useState(15);
  const [traffic, setTraffic] = useState(2000);
  const baseConv = ctl.n ? ctl.conv / ctl.n : 0.006;
  const nNeeded = sampleSizePerArm(baseConv, mde / 100);

  const [perDay, setPerDay] = useState(800);
  const [days, setDays] = useState(28);
  const [zCrit, setZCrit] = useState(1.96);
  const [trueLift, setTrueLift] = useState(0);
  const sim = useMemo(() => peekingSimulation({ pA: 0.1, pB: 0.1 * (1 + trueLift / 100), perDay, days, zCrit, runs: 400, seed: 17 }), [perDay, days, zCrit, trueLift]);

  useEffect(() => {
    onSummary(
      `Hillstrom e-mail experiment (${real ? 'real data' : 'simulated fallback'}), ${ARM_NAMES[arm].en} vs no e-mail${dim === 'all' ? '' : `, segment ${dim}=${level}`}. n ${trt.n} vs ${ctl.n}. Visit ${(visitT.pB * 100).toFixed(2)}% vs ${(visitT.pA * 100).toFixed(2)}% (diff ${(visitT.diff * 100).toFixed(2)} pp, p=${visitT.pValue.toExponential(2)}). Purchase ${(convT.pB * 100).toFixed(3)}% vs ${(convT.pA * 100).toFixed(3)}% (lift ${(convT.lift * 100).toFixed(1)}%, p=${convT.pValue.toExponential(2)}, power ${(convT.power * 100).toFixed(0)}%, P(B>A) ${(convT.probBBetter * 100).toFixed(1)}%). Revenue/customer $${spendT.mB.toFixed(3)} vs $${spendT.mA.toFixed(3)} (p=${spendT.pValue.toFixed(4)}). SRM p=${srm.pValue.toFixed(3)}. Sample size for ${mde}% MDE on purchase: ${nNeeded} per arm. Peeking sim: ${days} daily looks at |z|>${zCrit}, true lift ${trueLift}%: ${(sim.anyPeek * 100).toFixed(1)}% declared winners vs ${(sim.endOnly * 100).toFixed(1)}% with one final look.`,
    );
  }, [arm, dim, level, trt, ctl, visitT, convT, spendT, srm, mde, nNeeded, days, zCrit, trueLift, sim, real, onSummary]);

  const sig = (p: number) => p < 0.05;
  const pFmt = (p: number) => (p < 0.0001 ? '< 0,0001' : num(p, 4));

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một thí nghiệm thật, 64.000 khách', en: 'A real experiment with 64,000 customers', zh: '一个真实实验，64,000 名客户' })}>
        <p>
          {tx({
            vi: 'Năm 2008, Kevin Hillstrom công bố dữ liệu của một nhà bán lẻ qua catalogue và web: 64.000 khách đã mua trong 12 tháng được chia ngẫu nhiên làm ba, một phần ba nhận email giới thiệu đồ nam, một phần ba nhận email đồ nữ, một phần ba không nhận gì. Sau 2 tuần, nhà bán lẻ đo ai ghé website, ai mua và chi bao nhiêu. Vì chia ngẫu nhiên, chênh lệch giữa các nhóm chính là tác dụng nhân quả của email.',
            en: 'In 2008 Kevin Hillstrom released data from a catalogue and web retailer: 64,000 customers who bought in the last 12 months were randomly split three ways, a third received a men’s e-mail, a third a women’s e-mail and a third nothing. Two weeks later the retailer recorded who visited, who bought and how much they spent. Because the split was random, the gap between groups is the causal effect of the e-mail.',
            zh: '2008 年，Kevin Hillstrom 公布了一家目录与网店零售商的数据：过去 12 个月购买过的 64,000 名客户被随机分成三组，三分之一收到男装邮件，三分之一收到女装邮件，三分之一什么都没收到。两周后记录谁访问了网站、谁购买、花了多少。由于随机分组，组间差异就是邮件的因果效应。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'z = (p_B − p_A) / √(p̄(1−p̄)(1/n_A + 1/n_B))     p-value = 2·(1 − Φ(|z|))\nKTC 95% của chênh lệch = (p_B − p_A) ± 1,96·√(p_A(1−p_A)/n_A + p_B(1−p_B)/n_B)',
            en: 'z = (p_B − p_A) / √(p̄(1−p̄)(1/n_A + 1/n_B))     p-value = 2·(1 − Φ(|z|))\n95% CI of the difference = (p_B − p_A) ± 1.96·√(p_A(1−p_A)/n_A + p_B(1−p_B)/n_B)',
            zh: 'z = (p_B − p_A) / √(p̄(1−p̄)(1/n_A + 1/n_B))     p 值 = 2·(1 − Φ(|z|))\n差异的 95% 置信区间 = (p_B − p_A) ± 1.96·√(p_A(1−p_A)/n_A + p_B(1−p_B)/n_B)',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Kết quả thí nghiệm', en: 'Experiment results', zh: '实验结果' })} icon={<Mail className="w-5 h-5 text-[#146EBE]" />} right={<DataBadge real={real} rows={rows} />}>
        <div className="flex flex-wrap items-center gap-2">
          <Seg options={[1, 2].map((a) => ({ id: a as 1 | 2, label: `${tx(ARM_NAMES[a])} vs ${tx(ARM_NAMES[0])}` }))} value={arm} onChange={setArm} />
          <select value={dim} onChange={(e) => { setDim(e.target.value as HillDim | 'all'); setLevel(0); }} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs px-2 py-1.5" aria-label={tx({ vi: 'Lọc nhóm khách', en: 'Filter segment', zh: '筛选客群' })}>
            <option value="all">{tx({ vi: 'Tất cả khách', en: 'All customers', zh: '全部客户' })}</option>
            {DIMS.map((d) => (
              <option key={d} value={d}>
                {tx(DIM_META[d].name)}
              </option>
            ))}
          </select>
          {dim !== 'all' && <Seg size="xs" options={DIM_META[dim].levels.map((l, i) => ({ id: i, label: tx(l) }))} value={level} onChange={setLevel} />}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1.5 pr-2">{tx({ vi: 'Nhóm', en: 'Group', zh: '组别' })}</th>
                <th className="pr-2">{tx({ vi: 'Số khách', en: 'Customers', zh: '客户数' })}</th>
                <th className="pr-2">{metricName('visit')}</th>
                <th className="pr-2">{metricName('conv')}</th>
                <th>{metricName('spend')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {arms.map((a, i) => (
                <tr key={i} className={i === arm ? 'font-bold' : i === 0 ? '' : 'text-ink-500'}>
                  <td className="py-1.5 pr-2">{tx(ARM_NAMES[i])}</td>
                  <td className="pr-2">{fmtNum(a.n, 0)}</td>
                  <td className="pr-2">{pct(a.n ? a.visit / a.n : 0, 2)}</td>
                  <td className="pr-2">{pct(a.n ? a.conv / a.n : 0, 3)}</td>
                  <td>{usd(a.n ? a.spend / a.n : 0, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-2">
          <CiRow label={metricName('visit')} est={visitT.diff} lo={visitT.ciLow} hi={visitT.ciHigh} fmt={(v) => pp(v, 2)} scale={Math.max(0.01, Math.abs(visitT.ciHigh), Math.abs(visitT.ciLow))} sig={sig(visitT.pValue)} />
          <CiRow label={metricName('conv')} est={convT.diff} lo={convT.ciLow} hi={convT.ciHigh} fmt={(v) => pp(v, 3)} scale={Math.max(0.002, Math.abs(convT.ciHigh), Math.abs(convT.ciLow))} sig={sig(convT.pValue)} />
          <CiRow label={metricName('spend')} est={spendT.diff} lo={spendT.ciLow} hi={spendT.ciHigh} fmt={(v) => usd(v, 3)} scale={Math.max(0.1, Math.abs(spendT.ciHigh), Math.abs(spendT.ciLow))} sig={sig(spendT.pValue)} />
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Chấm = chênh lệch so với nhóm không gửi; vạch = khoảng tin cậy 95%. Xanh: có ý nghĩa thống kê (p < 0,05); cam: chưa đủ bằng chứng.', en: 'Dot = difference versus no e-mail; bar = 95% confidence interval. Green: significant (p < 0.05); amber: not enough evidence.', zh: '圆点 = 与不发邮件组的差异；横条 = 95% 置信区间。绿色：显著（p < 0.05）；橙色：证据不足。' })}</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Mua hàng: mức tăng tương đối', en: 'Purchase: relative lift', zh: '购买：相对提升' })} value={`${convT.lift >= 0 ? '+' : ''}${pct(convT.lift, 1)}`} hint={`p = ${pFmt(convT.pValue)}`} tone={sig(convT.pValue) ? 'good' : 'default'} />
          <Stat label={tx({ vi: 'P(email tốt hơn) theo Bayes', en: 'P(e-mail better), Bayesian', zh: '贝叶斯 P（邮件更好）' })} value={pct(convT.probBBetter, 1)} hint={tx({ vi: 'tiên nghiệm Beta(1,1)', en: 'Beta(1,1) prior', zh: 'Beta(1,1) 先验' })} />
          <Stat label={tx({ vi: 'Công suất với hiệu ứng này', en: 'Power for this effect', zh: '该效应的检验功效' })} value={pct(convT.power, 0)} tone={convT.power >= 0.8 ? 'good' : 'bad'} hint={tx({ vi: 'nên ≥ 80%', en: 'aim for ≥ 80%', zh: '应 ≥ 80%' })} />
          <Stat label={tx({ vi: 'Kiểm tra lệch chia mẫu (SRM)', en: 'Sample ratio check (SRM)', zh: '样本比例检查（SRM）' })} value={`p = ${num(srm.pValue, 3)}`} tone={srm.pValue < 0.001 ? 'bad' : 'good'} hint={srm.pValue < 0.001 ? tx({ vi: 'Lệch! Kiểm tra lại', en: 'Mismatch! Investigate', zh: '失衡！需排查' }) : tx({ vi: 'Tỷ lệ chia bình thường', en: 'Split looks fine', zh: '分流正常' })} />
        </div>
        <TryIt>
          {tx({
            vi: 'Lọc "Từng mua: chỉ đồ nữ" rồi so email đồ nam với email đồ nữ. Lọc tiếp "Khu vực: nông thôn": nhóm nhỏ đi thì khoảng tin cậy và công suất thay đổi ra sao? Kết luận "email không tác dụng ở nông thôn" có đứng được không?',
            en: 'Filter "Bought before: women’s only" and compare the men’s and women’s e-mails. Then filter "Area: rural": as the group shrinks, what happens to the interval and power? Can you claim "e-mail does not work in rural areas"?',
            zh: '筛选"曾购买：仅女装"，比较男装与女装邮件。再筛选"地区：农村"：样本变小后置信区间与功效如何变化？能否得出"邮件在农村无效"的结论？',
          })}
        </TryIt>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><Users className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: 'Cần bao nhiêu khách cho thử nghiệm kế tiếp?', en: 'How many customers for the next test?', zh: '下一次测试需要多少客户？' })}</>}>
          <Slider label={tx({ vi: 'Mức tăng nhỏ nhất muốn phát hiện (MDE)', en: 'Minimum detectable effect (MDE)', zh: '最小可检测效应（MDE）' })} value={mde} min={2} max={100} onChange={setMde} display={`+${mde}%`} />
          <Slider label={tx({ vi: 'Lượt khách mỗi ngày mỗi nhóm', en: 'Visitors per day per group', zh: '每组每日访客' })} value={traffic} min={100} max={20_000} step={100} onChange={setTraffic} display={fmtNum(traffic, 0)} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: 'Tỷ lệ mua nền (nhóm đối chứng)', en: 'Baseline purchase rate (control)', zh: '基准购买率（对照组）' })} value={pct(baseConv, 3)} />
            <Stat label={tx({ vi: 'Cỡ mẫu mỗi nhóm', en: 'Sample per group', zh: '每组样本量' })} value={Number.isFinite(nNeeded) ? fmtNum(nNeeded, 0) : '—'} hint={Number.isFinite(nNeeded) ? `≈ ${fmtNum(Math.ceil(nNeeded / traffic), 0)} ${tx({ vi: 'ngày', en: 'days', zh: '天' })}` : undefined} />
          </div>
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            {tx({
              vi: `α = 5%, công suất 80%. Tỷ lệ mua nền càng thấp thì cần càng nhiều khách: với tỷ lệ dưới 1%, muốn thấy mức tăng 15% cần hàng chục nghìn khách mỗi nhóm. Đó là lý do nhiều shop nhỏ "thử A/B" mà không bao giờ có kết luận.`,
              en: 'α = 5%, power 80%. The lower the base rate the more customers you need: below 1%, detecting a 15% lift takes tens of thousands per group. That is why many small shops "A/B test" and never reach a conclusion.',
              zh: 'α = 5%，功效 80%。基准率越低所需样本越多：低于 1% 时，要检测 15% 的提升每组需数万人。这就是许多小店"做 A/B 测试"却始终得不出结论的原因。',
            })}
          </p>
          <Formula>{`n ≈ (z₁₋α/₂·√(2p̄(1−p̄)) + z₁₋β·√(p₁(1−p₁)+p₂(1−p₂)))² / (p₂−p₁)²`}</Formula>
        </Panel>

        <Panel title={<><Eye className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: 'Bẫy nhìn trộm: xem kết quả mỗi ngày', en: 'The peeking trap: checking every day', zh: '偷看陷阱：每天查看结果' })}</>}>
          <Slider label={tx({ vi: 'Mức tăng thật của B', en: 'True lift of B', zh: 'B 的真实提升' })} value={trueLift} min={0} max={20} onChange={setTrueLift} display={trueLift === 0 ? tx({ vi: '0% (A/A: hai bản như nhau)', en: '0% (A/A: identical)', zh: '0%（A/A：完全相同）' }) : `+${trueLift}%`} />
          <Slider label={tx({ vi: 'Số ngày, mỗi ngày xem một lần', en: 'Days, one look per day', zh: '天数，每天查看一次' })} value={days} min={2} max={60} onChange={setDays} display={`${days}`} />
          <Slider label={tx({ vi: 'Khách mỗi ngày mỗi nhóm (tỷ lệ nền 10%)', en: 'Visitors per day per group (10% base)', zh: '每组每日访客（基准 10%）' })} value={perDay} min={100} max={5000} step={100} onChange={setPerDay} display={fmtNum(perDay, 0)} />
          <Slider label={tx({ vi: 'Ngưỡng |z| để dừng', en: 'Stopping threshold |z|', zh: '停止阈值 |z|' })} value={zCrit} min={1.96} max={3.5} step={0.01} onChange={setZCrit} display={`${num(zCrit, 2)} (α ${tx({ vi: 'mỗi lần', en: 'per look', zh: '每次' })} ${pct(2 * (1 - normCdf(zCrit)), 2)})`} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: 'Tuyên bố thắng khi xem mỗi ngày', en: 'Declared winner with daily looks', zh: '每天查看时宣布胜出' })} value={pct(sim.anyPeek, 1)} tone={trueLift === 0 ? (sim.anyPeek > 0.06 ? 'bad' : 'good') : 'default'} />
            <Stat label={tx({ vi: 'Chỉ xem một lần ngày cuối', en: 'Single look on the last day', zh: '仅在最后一天查看一次' })} value={pct(sim.endOnly, 1)} />
          </div>
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            {trueLift === 0
              ? tx({ vi: 'Hai phiên bản giống hệt nhau, nên mọi lần "thắng" đều là dương tính giả. 400 thí nghiệm giả lập.', en: 'Both versions are identical, so every "win" is a false positive. 400 simulated experiments.', zh: '两个版本完全相同，所以每次"胜出"都是假阳性。共模拟 400 次实验。' })
              : tx({ vi: 'B tốt hơn thật: tỷ lệ này là công suất. Ngưỡng chặt hơn giảm dương tính giả nhưng cũng giảm công suất.', en: 'B really is better: this rate is the power. Stricter thresholds cut false positives but also cut power.', zh: 'B 确实更好：该比例即功效。更严格的阈值会降低假阳性，也会降低功效。' })}
          </p>
          <TryIt>{tx({ vi: `Đặt A/A và 28 ngày: tìm ngưỡng |z| sao cho tỷ lệ "thắng" về khoảng 5%. Với 28 lần xem, ngưỡng kiểu Pocock là khoảng ${num(normInv(1 - 0.0045 / 2), 2)}.`, en: `Set A/A and 28 days: find the |z| threshold that brings the "win" rate back to about 5%. For 28 looks a Pocock-style bound is about ${num(normInv(1 - 0.0045 / 2), 2)}.`, zh: `设为 A/A、28 天：找到使"胜出"率回到约 5% 的 |z| 阈值。28 次查看时 Pocock 型界约为 ${num(normInv(1 - 0.0045 / 2), 2)}。` })}</TryIt>
        </Panel>
      </div>

      <TriQuiz items={MK_QUIZZES.ab} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4: Uplift ─────────────── */

export const UpliftLesson: React.FC<LessonProps> = ({ lab, done, onPass, onSummary }) => {
  const { cells, real, rows } = lab.hill;
  const [arm, setArm] = useState<1 | 2>(1);
  const [metric, setMetric] = useState<HillMetric>('visit');
  const [dim1, setDim1] = useState<HillDim>('buyer');
  const [dim2, setDim2] = useState<HillDim | 'none'>('recency');
  const [cost, setCost] = useState(0.1);
  const [margin, setMargin] = useState(40);

  const dims: HillDim[] = dim2 === 'none' || dim2 === dim1 ? [dim1] : [dim1, dim2];
  const groups = useMemo(() => upliftBy(cells, arm, dims, metric), [cells, arm, dims.join(','), metric]); // eslint-disable-line react-hooks/exhaustive-deps
  const qU = useMemo(() => qiniCurve(cells, arm, dims, metric, 'uplift'), [cells, arm, dims.join(','), metric]); // eslint-disable-line react-hooks/exhaustive-deps
  const qR = useMemo(() => qiniCurve(cells, arm, dims, metric, 'response'), [cells, arm, dims.join(','), metric]); // eslint-disable-line react-hooks/exhaustive-deps

  // Chính sách lợi nhuận trên doanh thu: chọn nhóm có lãi kỳ vọng > 0 ở nửa 0, đo trên nửa 1.
  const policy = useMemo(() => {
    const train = upliftBy(cells, arm, dims, 'spend', 0);
    const test = new Map(upliftBy(cells, arm, dims, 'spend', 1).map((r) => [r.key, r]));
    let all = 0;
    let picked = 0;
    let sent = 0;
    let total = 0;
    for (const r of train) {
      const t = test.get(r.key);
      if (!t) continue;
      const size = t.nT + t.nC;
      const profit = (t.uplift * margin) / 100 - cost;
      total += size;
      all += profit * size;
      if ((r.uplift * margin) / 100 - cost > 0) {
        picked += profit * size;
        sent += size;
      }
    }
    return { all, picked, share: total ? sent / total : 0, total };
  }, [cells, arm, dims.join(','), cost, margin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Nhãn gọn cho biểu đồ thanh (đơn vị "điểm %" ghi ở chú thích) để không bị xuống dòng.
  const fmtBar = (v: number) => (metric === 'spend' ? usd(v, 3) : `${v >= 0 ? '+' : ''}${num(v * 100, metric === 'conv' ? 3 : 2)}`);
  const label = (r: { levels: number[] }) => r.levels.map((l, i) => tx(DIM_META[dims[i]].levels[l])).join(' · ');
  const top = [...groups].sort((a, b) => b.uplift - a.uplift);

  useEffect(() => {
    onSummary(
      `Uplift on Hillstrom (${real ? 'real' : 'simulated'}), ${ARM_NAMES[arm].en} vs none, metric ${metric}, groups by ${dims.join(' x ')}. Top groups: ${top
        .slice(0, 3)
        .map((r) => `${r.levels.join('/')} uplift ${metric === 'spend' ? '$' + r.uplift.toFixed(3) : (r.uplift * 100).toFixed(2) + 'pp'}`)
        .join('; ')}. Bottom: ${top
        .slice(-2)
        .map((r) => `${r.levels.join('/')} ${metric === 'spend' ? '$' + r.uplift.toFixed(3) : (r.uplift * 100).toFixed(2) + 'pp'}`)
        .join('; ')}. Out-of-sample Qini: uplift ranking ${qU.qini.toFixed(3)}, response ranking ${qR.qini.toFixed(3)}. Profit policy (cost $${cost}/email, margin ${margin}%): target ${(policy.share * 100).toFixed(0)}% of customers, profit $${policy.picked.toFixed(0)} vs $${policy.all.toFixed(0)} e-mailing everyone (test half).`,
    );
  }, [arm, metric, dims.join(','), top, qU, qR, policy, cost, margin, real, onSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Đừng hỏi "ai sẽ mua", hãy hỏi "ai mua thêm vì mình"', en: 'Do not ask "who will buy" but "who buys more because of us"', zh: '别问"谁会买"，要问"谁因为我们才多买"' })}>
        <p>
          {tx({
            vi: 'Mô hình phản hồi truyền thống nhắm khách có tỷ lệ mua cao nhất, nhưng nhiều người trong số đó vẫn mua dù không nhận email. Uplift đo phần chênh lệch giữa nhận và không nhận trong từng nhóm, nhờ có nhóm đối chứng ngẫu nhiên. Có bốn kiểu khách: thuyết phục được, đằng nào cũng mua, không bao giờ mua, và "chó ngủ" (nhắc tới lại rời đi).',
            en: 'Classic response models target the highest buyers, yet many of them would buy without any e-mail. Uplift measures the gap between treated and untreated within each group, thanks to the random control group. There are four kinds of customers: persuadables, sure things, lost causes and "sleeping dogs" who react badly to contact.',
            zh: '传统响应模型锁定购买率最高的客户，但其中很多人不收邮件也会买。借助随机对照组，uplift 测量每个群体内收到与未收到邮件之间的差异。客户分四类：可说服者、必然购买者、无望者，以及被打扰后反而流失的"沉睡的狗"。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'uplift(nhóm) = tỷ lệ(nhận email | nhóm) − tỷ lệ(không nhận | nhóm)\nQini: xếp nhóm theo uplift ở nửa A → cộng dồn phần tăng thêm thật ở nửa B',
            en: 'uplift(group) = rate(e-mailed | group) − rate(not e-mailed | group)\nQini: rank groups by uplift on half A → accumulate real incremental gain on half B',
            zh: 'uplift（群体）= 比率（收到邮件 | 群体）− 比率（未收到 | 群体）\nQini：在 A 半数据上按 uplift 排序 → 在 B 半数据上累计真实增量',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Hiệu quả tăng thêm theo nhóm khách', en: 'Incremental effect by customer group', zh: '各客群的增量效果' })} icon={<Layers className="w-5 h-5 text-[#146EBE]" />} right={<DataBadge real={real} rows={rows} />}>
        <div className="flex flex-wrap gap-2 items-center">
          <Seg options={[1, 2].map((a) => ({ id: a as 1 | 2, label: tx(ARM_NAMES[a]) }))} value={arm} onChange={setArm} />
          <Seg options={(['visit', 'conv', 'spend'] as HillMetric[]).map((m) => ({ id: m, label: metricName(m) }))} value={metric} onChange={setMetric} />
        </div>
        <div className="flex flex-wrap gap-2 items-center text-xs">
          <span className="font-semibold">{tx({ vi: 'Chia nhóm theo', en: 'Group by', zh: '分组依据' })}</span>
          <select value={dim1} onChange={(e) => setDim1(e.target.value as HillDim)} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1.5" aria-label={tx({ vi: 'Chiều thứ nhất', en: 'First dimension', zh: '第一维度' })}>
            {DIMS.map((d) => (
              <option key={d} value={d}>
                {tx(DIM_META[d].name)}
              </option>
            ))}
          </select>
          <span>×</span>
          <select value={dim2} onChange={(e) => setDim2(e.target.value as HillDim | 'none')} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1.5" aria-label={tx({ vi: 'Chiều thứ hai', en: 'Second dimension', zh: '第二维度' })}>
            <option value="none">{tx({ vi: '(không)', en: '(none)', zh: '（无）' })}</option>
            {DIMS.filter((d) => d !== dim1).map((d) => (
              <option key={d} value={d}>
                {tx(DIM_META[d].name)}
              </option>
            ))}
          </select>
        </div>
        <HBars
          rows={top.slice(0, 14).map((r) => ({
            label: label(r),
            value: r.uplift,
            color: r.uplift - 1.96 * r.se > 0 ? '#059669' : r.uplift + 1.96 * r.se < 0 ? '#DC2626' : '#94A3B8',
            note: `n=${fmtNum(r.nT + r.nC, 0)}`,
          }))}
          fmt={fmtBar}
          ariaLabel={tx({ vi: 'Uplift theo nhóm', en: 'Uplift by group', zh: '各群体 uplift' })}
        />
        <p className="text-[10px] text-ink-500">
          {metric !== 'spend' && tx({ vi: 'Đơn vị: điểm phần trăm. ', en: 'Unit: percentage points. ', zh: '单位：百分点。' })}
          {tx({ vi: 'Xanh: tăng có ý nghĩa (khoảng tin cậy 95% trên 0); đỏ: email làm giảm; xám: chưa đủ bằng chứng. Hiển thị tối đa 14 nhóm có uplift cao nhất.', en: 'Green: significant gain (95% interval above 0); red: e-mail hurts; grey: not enough evidence. Up to 14 top groups shown.', zh: '绿色：显著增益（95% 区间高于 0）；红色：邮件有负面作用；灰色：证据不足。最多显示 uplift 最高的 14 个群体。' })}
        </p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Kiểm tra trung thực: đường Qini trên nửa dữ liệu chưa dùng', en: 'Honest check: Qini curve on the unused half', zh: '诚实检验：在未使用的一半数据上画 Qini 曲线' })} icon={<FlaskConical className="w-5 h-5 text-[#146EBE]" />}>
        <LineChart
          series={[
            { points: qU.curve, color: '#059669', label: tx({ vi: 'Xếp theo uplift', en: 'Ranked by uplift', zh: '按 uplift 排序' }) },
            { points: qR.curve, color: '#F59E0B', label: tx({ vi: 'Xếp theo tỷ lệ mua (mô hình phản hồi)', en: 'Ranked by response rate', zh: '按响应率排序' }) },
            { points: qU.random, color: '#94A3B8', label: tx({ vi: 'Chọn ngẫu nhiên', en: 'Random', zh: '随机' }), dashed: true },
          ]}
          xFmt={(v) => `${fmtNum(v, 0)}%`}
          yFmt={(v) => (metric === 'spend' ? `$${fmtNum(v, 0)}` : fmtNum(v, 2))}
          ariaLabel={tx({ vi: 'Đường Qini', en: 'Qini curve', zh: 'Qini 曲线' })}
        />
        <p className="text-[11px] text-ink-600 dark:text-ink-400">
          {tx({
            vi: `Trục ngang: % khách được gửi email (ưu tiên nhóm đứng đầu). Trục dọc: phần tăng thêm thật (${metric === 'spend' ? 'đô la doanh thu' : 'lượt'}) trên 100 khách của cả tập, đo ở nửa dữ liệu không dùng để xếp hạng.`,
            en: `Horizontal: % of customers e-mailed (top groups first). Vertical: real incremental ${metric === 'spend' ? 'revenue dollars' : 'outcomes'} per 100 customers of the whole base, measured on the half not used for ranking.`,
            zh: `横轴：发送邮件的客户占比（优先排名靠前的群体）。纵轴：每 100 名客户的真实增量${metric === 'spend' ? '收入（美元）' : '次数'}，在未用于排序的一半数据上测量。`,
          })}
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Hệ số Qini: uplift', en: 'Qini: uplift', zh: 'Qini：uplift' })} value={num(qU.qini, 3)} tone={qU.qini > qR.qini ? 'good' : 'default'} />
          <Stat label={tx({ vi: 'Hệ số Qini: phản hồi', en: 'Qini: response', zh: 'Qini：响应' })} value={num(qR.qini, 3)} />
          <Stat label={tx({ vi: 'Gửi bao nhiêu là tốt nhất', en: 'Best share to e-mail', zh: '最佳发送比例' })} value={`${fmtNum(qU.bestShare, 0)}%`} />
          <Stat label={tx({ vi: 'Tăng thêm khi đó / 100 khách', en: 'Gain then / 100 customers', zh: '此时每 100 名客户增量' })} value={metric === 'spend' ? usd(qU.bestGain, 1) : num(qU.bestGain, 2)} />
        </div>
      </SectionCard>

      <Panel title={<>{tx({ vi: 'Gửi cho ai để có lãi? (theo doanh thu, nửa kiểm tra)', en: 'Who is worth e-mailing? (revenue, test half)', zh: '发给谁才能盈利？（按收入，检验半数据）' })}</>}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Chi phí mỗi email (USD)', en: 'Cost per e-mail (USD)', zh: '每封邮件成本（美元）' })} value={cost} min={0} max={1} step={0.01} onChange={setCost} display={usd(cost)} hint={tx({ vi: 'Gồm phí gửi, ưu đãi kèm theo, rủi ro khách hủy đăng ký', en: 'Sending cost, attached offer, unsubscribe risk', zh: '含发送费、附带优惠、退订风险' })} />
          <Slider label={tx({ vi: 'Biên lợi nhuận trên doanh thu', en: 'Profit margin on revenue', zh: '收入利润率' })} value={margin} min={5} max={80} onChange={setMargin} display={`${margin}%`} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Gửi tất cả', en: 'E-mail everyone', zh: '全部发送' })} value={usd(policy.all, 0)} tone={policy.all >= 0 ? 'default' : 'bad'} />
          <Stat label={tx({ vi: 'Chỉ gửi nhóm có lãi', en: 'Only profitable groups', zh: '只发给盈利群体' })} value={usd(policy.picked, 0)} tone={policy.picked >= policy.all ? 'good' : 'default'} hint={`${pct(policy.share, 0)} ${tx({ vi: 'khách', en: 'of customers', zh: '客户' })}`} />
          <Stat label={tx({ vi: 'Không gửi ai', en: 'E-mail no one', zh: '全部不发' })} value={usd(0, 0)} />
        </div>
        <TryIt>
          {tx({
            vi: 'Chia theo "Từng mua" × "Độ mới" với email đồ nam: nhóm chỉ mua đồ nữ có đáng nhận email đồ nam không? Tăng chi phí email lên 0,3 USD: tỷ lệ khách nên gửi còn bao nhiêu?',
            en: 'Group by "Bought before" × "Recency" with the men’s e-mail: is it worth sending it to women’s-only buyers? Raise the cost to $0.30: what share is still worth e-mailing?',
            zh: '用男装邮件，按"曾购买"×"最近购买时间"分组：只买女装的客户值得收男装邮件吗？把成本提高到 0.30 美元：还有多少比例值得发送？',
          })}
        </TryIt>
      </Panel>

      <TriQuiz items={MK_QUIZZES.uplift} onPass={onPass} done={done} />
    </div>
  );
};
