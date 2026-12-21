/**
 * Bài 4–5: VaR, CVaR và kiểm định Kupiec · Monte Carlo cho kế hoạch tích sản.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Dices, RefreshCw, ShieldAlert } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CPI_ASSUMPTION } from './macroData.ts';
import { backtestVar, excessKurtosis, kupiecTest, monteCarloWealth, portfolioReturns, skewness, valueAtRisk } from './macroModels.ts';
import { MACRO_QUIZZES } from './macroContent.ts';
import type { LessonProps } from './lessonsBasics.tsx';
import { Explain, FanChart, fmtNum, fmtVndShort, Formula, LineChart, pct, periodLabel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from './macroUi.tsx';

/* ─────────────── Biểu đồ tần suất ─────────────── */

const Histogram: React.FC<{ rets: number[]; lines: { x: number; label: string; color: string }[]; ariaLabel: string }> = ({ rets, lines, ariaLabel }) => {
  const W = 640;
  const H = 200;
  const padL = 36;
  const padR = 10;
  const padT = 16;
  const padB = 26;
  if (rets.length < 3) return null;
  const lo = Math.min(...rets, ...lines.map((l) => l.x));
  const hi = Math.max(...rets);
  const bins = Math.min(30, Math.max(8, Math.round(Math.sqrt(rets.length) * 2)));
  const width = (hi - lo) / bins || 0.01;
  const counts = new Array(bins).fill(0);
  rets.forEach((r) => {
    counts[Math.min(bins - 1, Math.max(0, Math.floor((r - lo) / width)))]++;
  });
  const maxC = Math.max(...counts);
  const sx = (v: number) => padL + ((v - lo) / (hi - lo || 1)) * (W - padL - padR);
  const sy = (c: number) => padT + (1 - c / maxC) * (H - padT - padB);
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
      {counts.map((c, i) => {
        const x0 = lo + i * width;
        return <rect key={i} x={sx(x0) + 0.5} y={sy(c)} width={Math.max(1, sx(x0 + width) - sx(x0) - 1)} height={H - padB - sy(c)} fill={x0 + width <= 0 ? '#F87171' : '#60A5FA'} opacity={0.8} />;
      })}
      {ticks.map((t, i) => (
        <text key={i} x={sx(t)} y={H - 8} textAnchor="middle" className="fill-ink-500 text-[10px]">
          {pct(t, 0)}
        </text>
      ))}
      {lines.map((l, i) => (
        <g key={i}>
          <line x1={sx(l.x)} x2={sx(l.x)} y1={padT - 6} y2={H - padB} stroke={l.color} strokeWidth={2} strokeDasharray="4 3" />
          <text x={sx(l.x) + 3} y={padT + 4 + i * 12} fill={l.color} className="text-[10px] font-bold">
            {l.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

/* ─────────────── Bài 4 ─────────────── */

export const VarLesson: React.FC<LessonProps> = ({ a, w, capital, done, onPass, onSummary }) => {
  const [conf, setConf] = useState<0.95 | 0.99>(0.95);
  const rets = useMemo(() => portfolioReturns(a.R, w), [a.R, w]);
  const v = valueAtRisk(rets, conf);
  const S = skewness(rets);
  const K = excessKurtosis(rets);
  const lookback = a.ppy === 12 ? Math.min(36, Math.max(12, Math.floor(rets.length / 3))) : Math.min(5, Math.max(3, Math.floor(rets.length / 2)));
  const btParam = useMemo(() => backtestVar(rets, conf, lookback, 'param'), [rets, conf, lookback]);
  const btHist = useMemo(() => backtestVar(rets, conf, lookback, 'hist'), [rets, conf, lookback]);
  const kp = kupiecTest(btParam.T, btParam.breaches, 1 - conf);
  const kh = kupiecTest(btHist.T, btHist.breaches, 1 - conf);
  const period = a.ppy === 12 ? tx({ vi: '1 tháng', en: '1 month', zh: '1 个月' }) : tx({ vi: '1 năm', en: '1 year', zh: '1 年' });
  const labelAt = (i: number) => periodLabel(a.labels[i + 1] ?? '');
  const confLabel = `${Math.round(conf * 100)}%`;
  const rows = [
    { id: 'param', name: tx({ vi: 'Tham số (phân phối chuẩn)', en: 'Parametric (normal)', zh: '参数法（正态）' }), var: v.varParam, cvar: v.cvarParam },
    { id: 'cf', name: 'Cornish–Fisher', var: v.varCornishFisher, cvar: null as number | null },
    { id: 'hist', name: tx({ vi: 'Lịch sử', en: 'Historical', zh: '历史法' }), var: v.varHist, cvar: v.cvarHist },
  ];

  useEffect(() => {
    onSummary(
      `${confLabel} one-${a.ppy === 12 ? 'month' : 'year'} VaR of student portfolio: parametric ${pct(v.varParam)}, Cornish-Fisher ${pct(v.varCornishFisher)}, historical ${pct(v.varHist)}; CVaR parametric ${pct(v.cvarParam)}, historical ${pct(v.cvarHist)}. ` +
        `Skew ${fmtNum(S, 2)}, excess kurtosis ${fmtNum(K, 2)}. Kupiec backtest (parametric): ${btParam.breaches} breaches in ${btParam.T} periods vs ${fmtNum(kp.expected, 1)} expected, p=${fmtNum(kp.pValue, 3)}.`,
    );
  }, [confLabel, a.ppy, v, S, K, btParam.breaches, btParam.T, kp.expected, kp.pValue, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một con số cho câu hỏi "tệ nhất lỗ bao nhiêu?"', en: 'One number for "how bad can it get?"', zh: '用一个数字回答"最坏亏多少？"' })}>
        <p>
          {tx({
            vi: 'Value at Risk (VaR) do J.P. Morgan phổ biến năm 1994 qua RiskMetrics: mức lỗ mà chỉ có 5% (hoặc 1%) khả năng bị vượt trong một kỳ. CVaR, còn gọi Expected Shortfall, là mức lỗ trung bình khi đã rơi vào nhóm xấu nhất đó. Basel III dùng ES 97,5% cho rủi ro thị trường của ngân hàng.',
            en: 'Value at Risk, popularised by J.P. Morgan\'s RiskMetrics in 1994, is the loss exceeded with only 5% (or 1%) probability in one period. CVaR, or Expected Shortfall, is the average loss once you are in that worst group. Basel III uses 97.5% ES for bank market risk.',
            zh: '风险价值（VaR）由摩根大通 1994 年通过 RiskMetrics 推广：单期内仅有 5%（或 1%）概率被超过的损失。CVaR 又称预期短缺，是落入最差情形时的平均损失。巴塞尔 III 对银行市场风险采用 97.5% ES。',
          })}
        </p>
        <Formula>{'VaR_α = −(μ + z_α·σ)      CVaR_α = −μ + σ·φ(z_α)/(1 − α)      z_CF = z + (z²−1)S/6 + (z³−3z)K/24 − (2z³−5z)S²/36'}</Formula>
      </Explain>

      <SectionCard
        icon={<ShieldAlert className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: `Mức lỗ tối đa trong ${period} của danh mục`, en: `Worst-case loss over ${period}`, zh: `${period}内的最大损失` })}
        right={
          <Seg
            size="xs"
            value={conf}
            onChange={setConf}
            options={[
              { id: 0.95, label: tx({ vi: 'Độ tin cậy 95%', en: '95% confidence', zh: '95% 置信度' }) },
              { id: 0.99, label: tx({ vi: 'Độ tin cậy 99%', en: '99% confidence', zh: '99% 置信度' }) },
            ]}
          />
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums min-w-[520px]">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 font-semibold">{tx({ vi: 'Phương pháp', en: 'Method', zh: '方法' })}</th>
                <th className="py-2 text-right font-semibold">VaR {confLabel}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Bằng tiền', en: 'In money', zh: '金额' })}</th>
                <th className="py-2 text-right font-semibold">CVaR {confLabel}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Bằng tiền', en: 'In money', zh: '金额' })}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-paper-100 dark:border-ink-900">
                  <td className="py-2 font-semibold">{r.name}</td>
                  <td className="py-2 text-right font-bold text-red-700 dark:text-red-400">−{pct(r.var)}</td>
                  <td className="py-2 text-right">−{fmtVndShort(r.var * capital)}</td>
                  <td className="py-2 text-right font-bold text-red-700 dark:text-red-400">{r.cvar === null ? '—' : `−${pct(r.cvar)}`}</td>
                  <td className="py-2 text-right">{r.cvar === null ? '—' : `−${fmtVndShort(r.cvar * capital)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Histogram
          rets={rets}
          lines={[
            { x: -v.varParam, label: `VaR ${tx({ vi: 'chuẩn', en: 'normal', zh: '正态' })}`, color: '#F59E0B' },
            { x: -v.varHist, label: `VaR ${tx({ vi: 'lịch sử', en: 'historical', zh: '历史' })}`, color: '#DC2626' },
          ]}
          ariaLabel={tx({ vi: 'Phân bố lợi suất danh mục', en: 'Distribution of portfolio returns', zh: '组合收益分布' })}
        />
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Số kỳ dữ liệu', en: 'Periods of data', zh: '数据期数' })} value={fmtNum(rets.length, 0)} />
          <Stat label={tx({ vi: 'Độ lệch (skew)', en: 'Skewness', zh: '偏度' })} value={fmtNum(S, 2)} hint={S < 0 ? tx({ vi: 'đuôi trái dài: hay sập mạnh', en: 'long left tail: sharp drops', zh: '左尾长：易暴跌' }) : tx({ vi: 'đuôi phải dài', en: 'long right tail', zh: '右尾长' })} />
          <Stat label={tx({ vi: 'Độ nhọn vượt chuẩn', en: 'Excess kurtosis', zh: '超额峰度' })} value={fmtNum(K, 2)} hint={K > 0 ? tx({ vi: 'đuôi dày hơn phân phối chuẩn', en: 'fatter tails than normal', zh: '尾部比正态更厚' }) : undefined} />
        </div>
        {a.ppy === 1 && (
          <p className="text-[11px] text-amber-700 dark:text-amber-300">
            {tx({ vi: 'Đang dùng dữ liệu năm dự phòng (ít điểm), nên VaR chỉ mang tính minh họa.', en: 'Using fallback annual data (few points), so VaR is illustrative only.', zh: '当前使用备用年度数据（样本少），VaR 仅供示意。' })}
          </p>
        )}
      </SectionCard>

      <SectionCard icon={<BarChart3 className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Kiểm định lại mô hình VaR (Kupiec 1995)', en: 'Backtesting the VaR model (Kupiec 1995)', zh: 'VaR 模型回测（Kupiec 1995）' })}>
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {tx({
            vi: `Mỗi kỳ, ước lượng VaR từ ${lookback} kỳ trước đó rồi xem kỳ tiếp theo có lỗ vượt VaR không. Mô hình tốt sẽ bị vượt khoảng ${fmtNum((1 - conf) * 100, 0)}% số kỳ.`,
            en: `Each period, VaR is estimated from the previous ${lookback} periods and checked against the next one. A good model is breached in about ${fmtNum((1 - conf) * 100, 0)}% of periods.`,
            zh: `每期用前 ${lookback} 期数据估计 VaR，再检验下一期是否突破。好的模型约在 ${fmtNum((1 - conf) * 100, 0)}% 的期数被突破。`,
          })}
        </p>
        {btParam.points.length > 1 && (
          <LineChart
            series={[
              { points: btParam.points.map((p) => [p.i, p.ret * 100] as [number, number]), color: '#64748B', label: tx({ vi: 'Lợi suất thực tế', en: 'Actual return', zh: '实际收益' }), width: 1.4 },
              { points: btParam.points.map((p) => [p.i, -p.var * 100] as [number, number]), color: '#F59E0B', label: `−VaR ${tx({ vi: 'chuẩn', en: 'normal', zh: '正态' })}`, dashed: true },
              { points: btHist.points.map((p) => [p.i, -p.var * 100] as [number, number]), color: '#DC2626', label: `−VaR ${tx({ vi: 'lịch sử', en: 'historical', zh: '历史' })}`, dashed: true },
            ]}
            dots={btParam.points.filter((p) => p.breach).map((p) => ({ x: p.i, y: p.ret * 100, color: '#DC2626' }))}
            xFmt={(x) => labelAt(Math.round(x))}
            yFmt={(y) => `${fmtNum(y, 0)}%`}
            height={220}
            ariaLabel={tx({ vi: 'Kiểm định lại VaR', en: 'VaR backtest', zh: 'VaR 回测' })}
          />
        )}
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            { name: tx({ vi: 'VaR chuẩn', en: 'Normal VaR', zh: '正态 VaR' }), bt: btParam, k: kp },
            { name: tx({ vi: 'VaR lịch sử', en: 'Historical VaR', zh: '历史 VaR' }), bt: btHist, k: kh },
          ].map((x) => (
            <div key={x.name} className={`rounded-xl border p-3 text-xs space-y-1 ${x.k.pass ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-red-300 dark:border-red-800 bg-red-50/60 dark:bg-red-950/20'}`}>
              <p className="font-bold">{x.name}</p>
              <p className="tabular-nums">
                {tx({ vi: 'Vượt VaR', en: 'Breaches', zh: '突破次数' })}: <strong>{x.bt.breaches}</strong> / {x.bt.T} · {tx({ vi: 'kỳ vọng', en: 'expected', zh: '预期' })} {fmtNum(x.k.expected, 1)}
              </p>
              <p className="tabular-nums">
                LR = {fmtNum(x.k.lr, 2)} · p = {fmtNum(x.k.pValue, 3)}
              </p>
              <p className={`font-bold ${x.k.pass ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {x.k.pass ? tx({ vi: 'Đạt: không bác bỏ ở mức 5%', en: 'Pass: not rejected at 5%', zh: '通过：5% 水平下不拒绝' }) : tx({ vi: 'Không đạt: số lần vượt khác xa kỳ vọng', en: 'Fail: breaches far from expected', zh: '未通过：突破次数与预期差距显著' })}
              </p>
            </div>
          ))}
        </div>
        <TryIt>
          {tx({
            vi: 'Chuyển sang 99% và tăng tỷ trọng Bitcoin hoặc VN-Index: VaR chuẩn thường bị vượt nhiều hơn kỳ vọng vì lợi suất thật có đuôi dày. Đây là lý do Basel chuyển từ VaR sang Expected Shortfall.',
            en: 'Switch to 99% and raise Bitcoin or VN-Index: normal VaR is usually breached more than expected because real returns have fat tails. That is why Basel moved from VaR to Expected Shortfall.',
            zh: '切换到 99% 并提高比特币或 VN 指数权重：由于真实收益厚尾，正态 VaR 往往被突破得比预期多。这就是巴塞尔从 VaR 转向预期短缺的原因。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.var} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

export const MonteCarloLesson: React.FC<LessonProps> = ({ a, w, capital, done, onPass, onSummary }) => {
  const [years, setYears] = useState(15);
  const [monthly, setMonthly] = useState(5_000_000);
  const [goalBn, setGoalBn] = useState(3);
  const [method, setMethod] = useState<'bootstrap' | 'normal'>('bootstrap');
  const [real, setReal] = useState(true);
  const [retMode, setRetMode] = useState<'hist' | 'custom'>('hist');
  const [customRet, setCustomRet] = useState(8);
  const [seed, setSeed] = useState(20261221);
  const rets = useMemo(() => portfolioReturns(a.R, w), [a.R, w]);
  const goal = goalBn * 1e9;
  const out = useMemo(
    () =>
      monteCarloWealth({
        periodRets: rets,
        ppy: a.ppy,
        capital,
        monthly,
        years,
        paths: 2000,
        seed,
        method,
        overrideRetAnn: retMode === 'custom' ? customRet / 100 : null,
        inflation: real ? CPI_ASSUMPTION / 100 : 0,
        goal,
      }),
    [rets, a.ppy, capital, monthly, years, seed, method, retMode, customRet, real, goal],
  );
  const last = out.bands[out.bands.length - 1];
  const invested = capital + monthly * 12 * years;

  useEffect(() => {
    onSummary(
      `Monte Carlo (${method}, 2000 paths, ${years} years, ${real ? `real terms at ${CPI_ASSUMPTION}% inflation` : 'nominal'}): start ${fmtVndShort(capital)}, monthly ${fmtVndShort(monthly)}, total contributed ${fmtVndShort(invested)}. ` +
        `Assumed return ${pct(out.retAnn)}, vol ${pct(out.volAnn)}. Final wealth P5 ${fmtVndShort(last.p5)}, P50 ${fmtVndShort(last.p50)}, P95 ${fmtVndShort(last.p95)}. ` +
        `Probability of reaching ${fmtVndShort(goal)}: ${pct(out.probGoal ?? 0, 0)}; probability of ending below contributions: ${pct(out.probLoss, 0)}.`,
    );
  }, [method, years, real, capital, monthly, invested, out, last, goal, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Không ai biết trước tương lai, nhưng có thể đếm các khả năng', en: 'Nobody knows the future, but we can count the possibilities', zh: '没人能预知未来，但可以统计各种可能' })}>
        <p>
          {tx({
            vi: 'Phương pháp Monte Carlo (Ulam và von Neumann, dự án Manhattan) cho máy tính tạo hàng nghìn tương lai ngẫu nhiên từ đặc điểm lợi suất của danh mục, rồi đếm xem bao nhiêu phần trăm tương lai đạt mục tiêu. Chế độ bootstrap rút ngẫu nhiên các tháng lợi suất có thật, giữ nguyên cả những cú sập.',
            en: 'The Monte Carlo method (Ulam and von Neumann, Manhattan Project) has the computer generate thousands of random futures from the portfolio\'s return profile, then counts what share reach the goal. Bootstrap mode resamples real historical months, crashes included.',
            zh: '蒙特卡洛方法（乌拉姆与冯·诺依曼，曼哈顿计划）让计算机根据组合收益特征生成数千种随机未来，再统计达成目标的比例。自助法模式随机抽取真实历史月份收益，保留暴跌。',
          })}
        </p>
        <Formula>{'W_{t+1} = W_t · (1 + r_t) + C      r_t ~ N(μ, σ²)  hoặc/or/或  r_t ∈ {r₁, …, r_T}'}</Formula>
      </Explain>

      <SectionCard
        icon={<Dices className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: 'Kế hoạch tích sản của bạn', en: 'Your saving plan', zh: '你的储蓄计划' })}
        right={
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="inline-flex items-center gap-1 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-2.5 py-1.5 text-[11px] font-bold">
            <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Chạy lại 2.000 tương lai', en: 'Re-run 2,000 futures', zh: '重新模拟 2,000 种未来' })}
          </button>
        }
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Số năm', en: 'Years', zh: '年数' })} value={years} min={3} max={35} onChange={setYears} display={tx({ vi: `${years} năm`, en: `${years} years`, zh: `${years} 年` })} />
          <Slider label={tx({ vi: 'Góp thêm mỗi tháng', en: 'Monthly contribution', zh: '每月追加' })} value={monthly} min={0} max={50_000_000} step={500_000} onChange={setMonthly} display={fmtVndShort(monthly)} />
          <Slider label={tx({ vi: 'Mục tiêu cuối kỳ', en: 'Goal at the end', zh: '期末目标' })} value={goalBn} min={0.5} max={30} step={0.5} onChange={setGoalBn} display={fmtVndShort(goal)} hint={real ? tx({ vi: 'theo sức mua hôm nay', en: "in today's money", zh: '按今日购买力' }) : undefined} />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Seg
            size="xs"
            value={method}
            onChange={setMethod}
            options={[
              { id: 'bootstrap', label: tx({ vi: 'Bootstrap lịch sử', en: 'Historical bootstrap', zh: '历史自助法' }) },
              { id: 'normal', label: tx({ vi: 'Phân phối chuẩn', en: 'Normal', zh: '正态分布' }) },
            ]}
          />
          <Seg
            size="xs"
            value={real ? 'real' : 'nominal'}
            onChange={(v) => setReal(v === 'real')}
            options={[
              { id: 'real', label: tx({ vi: `Sức mua hôm nay (lạm phát ${fmtNum(CPI_ASSUMPTION, 1)}%)`, en: `Today's money (${fmtNum(CPI_ASSUMPTION, 1)}% inflation)`, zh: `今日购买力（通胀 ${fmtNum(CPI_ASSUMPTION, 1)}%）` }) },
              { id: 'nominal', label: tx({ vi: 'Danh nghĩa', en: 'Nominal', zh: '名义值' }) },
            ]}
          />
          <Seg
            size="xs"
            value={retMode}
            onChange={setRetMode}
            options={[
              { id: 'hist', label: tx({ vi: 'Lợi suất như quá khứ', en: 'Past returns', zh: '沿用历史收益' }) },
              { id: 'custom', label: tx({ vi: 'Tự giả định', en: 'My assumption', zh: '自定假设' }) },
            ]}
          />
          {retMode === 'custom' && (
            <div className="w-56">
              <Slider label={tx({ vi: 'Lợi suất năm giả định', en: 'Assumed annual return', zh: '假设年收益' })} value={customRet} min={0} max={20} step={0.5} onChange={setCustomRet} display={`${fmtNum(customRet, 1)}%`} />
            </div>
          )}
        </div>
        <FanChart bands={out.bands} goal={goal} ariaLabel={tx({ vi: 'Biểu đồ quạt Monte Carlo', en: 'Monte Carlo fan chart', zh: '蒙特卡洛扇形图' })} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Kịch bản xấu (P5)', en: 'Bad case (P5)', zh: '坏情况（P5）' })} value={fmtVndShort(last.p5)} tone={last.p5 < invested ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Trung vị (P50)', en: 'Median (P50)', zh: '中位数（P50）' })} value={fmtVndShort(last.p50)} />
          <Stat label={tx({ vi: 'Kịch bản tốt (P95)', en: 'Good case (P95)', zh: '好情况（P95）' })} value={fmtVndShort(last.p95)} tone="good" />
          <Stat label={tx({ vi: 'Xác suất đạt mục tiêu', en: 'Chance of reaching the goal', zh: '达成目标概率' })} value={pct(out.probGoal ?? 0, 0)} tone={(out.probGoal ?? 0) >= 0.7 ? 'good' : (out.probGoal ?? 0) < 0.4 ? 'bad' : 'default'} />
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {tx({
            vi: `Tổng tiền góp ${fmtVndShort(invested)}. Có ${pct(out.probLoss, 0)} khả năng cuối kỳ còn ít hơn số tiền đã góp${real ? ' (tính theo sức mua hôm nay)' : ''}. Mô phỏng dùng lợi suất ${pct(out.retAnn)}/năm và độ biến động ${pct(out.volAnn)}/năm của danh mục.`,
            en: `Total contributed: ${fmtVndShort(invested)}. There is a ${pct(out.probLoss, 0)} chance of ending with less than you put in${real ? " (in today's money)" : ''}. The simulation uses a ${pct(out.retAnn)} annual return and ${pct(out.volAnn)} annual volatility for the portfolio.`,
            zh: `累计投入 ${fmtVndShort(invested)}。期末低于投入本金的概率为 ${pct(out.probLoss, 0)}${real ? '（按今日购买力）' : ''}。模拟采用组合年收益 ${pct(out.retAnn)}、年波动率 ${pct(out.volAnn)}。`,
          })}
        </p>
        <TryIt>
          {tx({
            vi: 'Thử giữ nguyên mọi thứ và chỉ tăng số năm từ 10 lên 25: trung vị tăng mạnh hơn nhiều so với phần tiền góp thêm. Đó là sức mạnh lãi kép. Rồi chọn "Tự giả định" 5% để xem kế hoạch mong manh ra sao khi thị trường kém hơn quá khứ.',
            en: 'Keep everything fixed and stretch the years from 10 to 25: the median grows far faster than the extra contributions. That is compounding. Then choose "My assumption" at 5% to see how fragile the plan is if markets underperform the past.',
            zh: '其他不变，仅把年数从 10 年延长到 25 年：中位数的增长远快于追加投入，这就是复利。再选择"自定假设"5%，看看市场不如过去时计划有多脆弱。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.montecarlo} onPass={onPass} done={done} />
    </div>
  );
};
