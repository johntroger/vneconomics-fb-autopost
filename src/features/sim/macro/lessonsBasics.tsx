/**
 * Bài 1–3: Lợi suất, rủi ro, tương quan thật · Biên hiệu quả Markowitz · Ngang bằng rủi ro và Kelly.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Gauge, Scale, Target, TrendingUp } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { ASSET_KEYS, ASSET_META, vecToWeights, type AssetLevels, type Weights } from './macroData.ts';
import { conservativeMu, type MacroAnalysis } from './macroAnalysis.ts';
import {
  cumulative,
  efficientFrontier,
  equalRiskContributionWeights,
  inverseVolWeights,
  kellyFraction,
  maxDrawdown,
  maxSharpePoint,
  portfolioReturns,
  portfolioStats,
  randomPortfolios,
  riskContributions,
} from './macroModels.ts';
import { MACRO_QUIZZES } from './macroContent.ts';
import {
  assetName,
  CorrHeatmap,
  DualBars,
  Explain,
  fmtNum,
  fmtVndShort,
  Formula,
  LineChart,
  Panel,
  pct,
  periodLabel,
  RiskReturnChart,
  SectionCard,
  Seg,
  Stat,
  toneOf,
  TriQuiz,
  TryIt,
  WeightBar,
} from './macroUi.tsx';

export interface LessonProps {
  a: MacroAnalysis;
  /** Toàn bộ chuỗi giá (không theo khung thời gian đang chọn), dùng cho các giai đoạn lịch sử. */
  full: AssetLevels;
  /** Tỷ trọng đã chuẩn hóa (tổng 1) theo ASSET_KEYS. */
  w: number[];
  weights: Weights;
  setWeights: (w: Weights) => void;
  capital: number;
  live: boolean;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
  notify: (ok: boolean, msg: string) => void;
}

const btnApply = 'inline-flex items-center justify-center gap-1 rounded-lg bg-[#146EBE] hover:bg-[#0f5a9c] text-white text-[11px] font-bold px-2.5 py-1.5';

export const WeightsMini: React.FC<{ w: number[] }> = ({ w }) => (
  <div className="space-y-1">
    <WeightBar weights={vecToWeights(w)} height="h-2" />
    <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] tabular-nums text-ink-600 dark:text-ink-300">
      {ASSET_KEYS.map((k, i) =>
        w[i] >= 0.005 ? (
          <span key={k}>
            {assetName(k)} <strong>{fmtNum(w[i] * 100, 0)}%</strong>
          </span>
        ) : null,
      )}
    </div>
  </div>
);

const periodWord = (ppy: number) => (ppy === 12 ? tx({ vi: 'tháng', en: 'month', zh: '月' }) : tx({ vi: 'năm', en: 'year', zh: '年' }));

/* ─────────────── Bài 1 ─────────────── */

export const DataLesson: React.FC<LessonProps> = ({ a, w, capital, done, onPass, onSummary }) => {
  const [logScale, setLogScale] = useState(true);
  const portRets = useMemo(() => portfolioReturns(a.R, w), [a.R, w]);
  const portPath = useMemo(() => cumulative(portRets), [portRets]);
  const port = portfolioStats(w, a.mu, a.cov, a.ppy, a.rfAnn);
  const portDd = maxDrawdown(portPath).mdd;
  const n = a.labels.length;
  const xFmt = (v: number) => periodLabel(a.labels[Math.max(0, Math.min(n - 1, Math.round(v)))] ?? '');
  const series = [
    ...ASSET_KEYS.map((k, j) => {
      const path = cumulative(a.R.map((r) => r[j]), capital);
      return { points: path.map((v, i) => [i, logScale ? Math.log10(v) : v] as [number, number]), color: ASSET_META[k].color, label: assetName(k), width: 1.8 };
    }),
    { points: portPath.map((v, i) => [i, logScale ? Math.log10(v * capital) : v * capital] as [number, number]), color: '#111827', label: tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' }), width: 3, dashed: true },
  ];
  const best = [...ASSET_KEYS].sort((x, y) => a.stats[y].cagr - a.stats[x].cagr)[0];
  const calmest = [...ASSET_KEYS].filter((k) => k !== 'dep').sort((x, y) => a.stats[x].volAnn - a.stats[y].volAnn)[0];

  useEffect(() => {
    onSummary(
      `Window ${a.labels[0]}–${a.labels[n - 1]} (${a.ppy === 12 ? 'monthly' : 'annual'} data, VND terms). ` +
        ASSET_KEYS.map((k) => `${ASSET_META[k].short.en}: CAGR ${pct(a.stats[k].cagr)}, vol ${pct(a.stats[k].volAnn)}, maxDD ${pct(a.stats[k].maxDd)}`).join('; ') +
        `. Student portfolio: return ${pct(port.ret)}, vol ${pct(port.vol)}, Sharpe ${fmtNum(port.sharpe, 2)}, maxDD ${pct(portDd)}.`,
    );
  }, [a, n, port.ret, port.vol, port.sharpe, portDd, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ba con số mô tả một tài sản', en: 'Three numbers describe an asset', zh: '描述资产的三个数字' })}>
        <p>
          {tx({
            vi: 'Lợi suất cho biết tiền lớn lên nhanh cỡ nào. Độ biến động (độ lệch chuẩn năm, σ) cho biết giá nhảy lên xuống mạnh ra sao. Mức sụt giảm lớn nhất cho biết nếu mua đúng đỉnh thì từng lỗ bao nhiêu. Thêm một con số thứ tư cho cả danh mục: tương quan, tức các tài sản có hay tăng giảm cùng lúc không.',
            en: 'Return says how fast money grows. Volatility (annual standard deviation, σ) says how hard the price swings. Maximum drawdown says how much you would have lost buying at the top. For a portfolio add a fourth: correlation, whether assets rise and fall together.',
            zh: '收益率表示资金增长快慢；波动率（年化标准差 σ）表示价格起伏剧烈程度；最大回撤表示在最高点买入曾亏多少。对组合还有第四个：相关性，即资产是否同涨同跌。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'σ_năm = σ_kỳ × √(số kỳ mỗi năm)     CAGR = (Giá cuối / Giá đầu)^(1/số năm) − 1',
            en: 'σ_annual = σ_period × √(periods per year)     CAGR = (End / Start)^(1/years) − 1',
            zh: 'σ_年 = σ_期 × √(每年期数)     CAGR = (期末 / 期初)^(1/年数) − 1',
          })}
        </Formula>
      </Explain>

      <SectionCard
        icon={<Activity className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: 'Bảng thống kê 6 kênh đầu tư (quy VND)', en: 'Six asset classes at a glance (in VND)', zh: '6 类资产统计（折合越南盾）' })}
        right={<span className="text-[11px] text-ink-500">{periodLabel(a.labels[0])} – {periodLabel(a.labels[n - 1])}</span>}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums min-w-[640px]">
            <thead>
              <tr className="text-ink-500 text-left border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 font-semibold">{tx({ vi: 'Tài sản', en: 'Asset', zh: '资产' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Lợi suất kép/năm', en: 'CAGR', zh: '年复合收益' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Độ biến động', en: 'Volatility', zh: '波动率' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Sụt giảm lớn nhất', en: 'Max drawdown', zh: '最大回撤' })}</th>
                <th className="py-2 text-right font-semibold">
                  {tx({ vi: 'Kỳ tệ nhất', en: 'Worst', zh: '最差' })} ({periodWord(a.ppy)})
                </th>
                <th className="py-2 text-right font-semibold">
                  {tx({ vi: 'Kỳ tốt nhất', en: 'Best', zh: '最佳' })} ({periodWord(a.ppy)})
                </th>
                <th className="py-2 text-right font-semibold">Sharpe</th>
              </tr>
            </thead>
            <tbody>
              {ASSET_KEYS.map((k) => {
                const s = a.stats[k];
                const sharpe = s.volAnn > 1e-6 && k !== 'dep' ? (s.meanAnn - a.rfAnn) / s.volAnn : null;
                return (
                  <tr key={k} className="border-b border-paper-100 dark:border-ink-900" title={tx(ASSET_META[k].note)}>
                    <td className="py-2 pr-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ASSET_META[k].color }} />
                        {assetName(k, false)}
                      </span>
                    </td>
                    <td className={`py-2 text-right font-bold ${s.cagr >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{pct(s.cagr)}</td>
                    <td className="py-2 text-right">{pct(s.volAnn)}</td>
                    <td className="py-2 text-right text-red-700 dark:text-red-400">{pct(s.maxDd, 0)}</td>
                    <td className="py-2 text-right">{pct(s.worst)}</td>
                    <td className="py-2 text-right">{pct(s.best)}</td>
                    <td className="py-2 text-right">{sharpe === null ? '—' : fmtNum(sharpe, 2)}</td>
                  </tr>
                );
              })}
              <tr className="font-bold bg-paper-50 dark:bg-ink-900">
                <td className="py-2 pr-2">{tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' })}</td>
                <td className="py-2 text-right">{pct(Math.pow(portPath[portPath.length - 1], 1 / Math.max(1e-9, a.years)) - 1)}</td>
                <td className="py-2 text-right">{pct(port.vol)}</td>
                <td className="py-2 text-right text-red-700 dark:text-red-400">{pct(portDd, 0)}</td>
                <td className="py-2 text-right">{pct(Math.min(...portRets))}</td>
                <td className="py-2 text-right">{pct(Math.max(...portRets))}</td>
                <td className="py-2 text-right">{fmtNum(port.sharpe, 2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-ink-500">
          {tx({
            vi: `Sharpe dùng lãi tiết kiệm ${pct(a.rfAnn)}/năm của cùng giai đoạn làm mức phi rủi ro. Rê chuột lên tên tài sản để xem cách tính.`,
            en: `Sharpe uses the ${pct(a.rfAnn)} a year deposit rate of the same period as the risk-free rate. Hover an asset for how it is measured.`,
            zh: `夏普比率以同期 ${pct(a.rfAnn)} 的年存款利率为无风险利率。将鼠标移到资产名称可查看计算方式。`,
          })}
        </p>
      </SectionCard>

      <SectionCard
        icon={<TrendingUp className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: `Nếu bỏ ${fmtVndShort(capital)} vào từ đầu giai đoạn`, en: `If you had put ${fmtVndShort(capital)} in at the start`, zh: `若期初投入 ${fmtVndShort(capital)}` })}
        right={
          <Seg
            size="xs"
            value={logScale ? 'log' : 'lin'}
            onChange={(v) => setLogScale(v === 'log')}
            options={[
              { id: 'log', label: tx({ vi: 'Thang log', en: 'Log scale', zh: '对数刻度' }) },
              { id: 'lin', label: tx({ vi: 'Thang thường', en: 'Linear', zh: '线性' }) },
            ]}
          />
        }
      >
        <LineChart series={series} height={260} xFmt={xFmt} yFmt={(v) => fmtVndShort(logScale ? Math.pow(10, v) : v)} ariaLabel={tx({ vi: 'Tăng trưởng của từng tài sản', en: 'Growth of each asset', zh: '各资产增长' })} />
        <TryIt>
          {tx({
            vi: `Thang log giúp so sánh tốc độ tăng: đường dốc như nhau là tăng cùng tỷ lệ. Trong giai đoạn này ${assetName(best)} lớn lên nhanh nhất, còn ${assetName(calmest)} êm nhất ngoài tiết kiệm. Đổi khung thời gian ở đầu trang để xem kết luận có đổi không.`,
            en: `A log scale compares growth rates: equal slopes mean equal percentage growth. In this window ${assetName(best)} grew fastest and ${assetName(calmest)} was the calmest besides deposits. Change the window at the top to see if that holds.`,
            zh: `对数刻度便于比较增速：斜率相同即增长比例相同。此期间 ${assetName(best)} 增长最快，除存款外 ${assetName(calmest)} 最平稳。在页面顶部更换时间窗口，看看结论是否改变。`,
          })}
        </TryIt>
      </SectionCard>

      <SectionCard icon={<Scale className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Ma trận tương quan', en: 'Correlation matrix', zh: '相关系数矩阵' })}>
        <CorrHeatmap corr={a.corr} />
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {tx({
            vi: `Tương quan giữa VN-Index và vàng là ${fmtNum(a.corr[0][2], 2)}, giữa VN-Index và USD là ${fmtNum(a.corr[0][4], 2)}. Hệ số càng thấp, ghép hai tài sản càng giảm dao động của danh mục. Bài 2 dùng chính ma trận này để tìm danh mục tối ưu.`,
            en: `VN-Index vs gold: ${fmtNum(a.corr[0][2], 2)}; VN-Index vs USD: ${fmtNum(a.corr[0][4], 2)}. The lower the number, the more combining the two dampens portfolio swings. Lesson 2 uses this exact matrix to find the optimal mix.`,
            zh: `VN 指数与黄金相关系数 ${fmtNum(a.corr[0][2], 2)}，与美元 ${fmtNum(a.corr[0][4], 2)}。系数越低，组合二者越能降低波动。第 2 课正是用此矩阵寻找最优组合。`,
          })}
        </p>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.data} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

export const FrontierLesson: React.FC<LessonProps> = ({ a, w, setWeights, done, onPass, onSummary, notify }) => {
  const [muMode, setMuMode] = useState<'hist' | 'conservative'>('conservative');
  const [withBtc, setWithBtc] = useState(true);
  const mask = useMemo(() => ASSET_KEYS.map((k) => withBtc || k !== 'btc'), [withBtc]);
  const mu = useMemo(() => (muMode === 'hist' ? a.mu : conservativeMu(a)), [a, muMode]);
  const frontier = useMemo(() => efficientFrontier(mu, a.cov, a.ppy, a.rfAnn, mask), [mu, a.cov, a.ppy, a.rfAnn, mask]);
  const cloud = useMemo(() => randomPortfolios(mu, a.cov, a.ppy, a.rfAnn, 1200, 11, mask), [mu, a.cov, a.ppy, a.rfAnn, mask]);
  const minVar = frontier[0];
  const tangency = maxSharpePoint(frontier);
  const me = portfolioStats(w, mu, a.cov, a.ppy, a.rfAnn);
  const divBenefit = me.volNoDiversification - me.vol;
  const sameRisk = frontier.reduce((best, p) => (Math.abs(p.vol - me.vol) < Math.abs(best.vol - me.vol) ? p : best), frontier[0]);
  const gap = sameRisk ? sameRisk.ret - me.ret : 0;

  useEffect(() => {
    onSummary(
      `Expected returns mode: ${muMode}. Student portfolio: return ${pct(me.ret)}, vol ${pct(me.vol)}, Sharpe ${fmtNum(me.sharpe, 2)}, diversification benefit ${pct(divBenefit)}. ` +
        (tangency ? `Max-Sharpe portfolio: ${ASSET_KEYS.map((k, i) => `${k} ${fmtNum(tangency.w[i] * 100, 0)}%`).join(', ')}, Sharpe ${fmtNum(tangency.sharpe, 2)}. ` : '') +
        (minVar ? `Min-variance vol ${pct(minVar.vol)}. ` : '') +
        `Frontier portfolio at the same risk earns ${pct(gap)} more a year.`,
    );
  }, [muMode, me.ret, me.vol, me.sharpe, divBenefit, tangency, minVar, gap, onSummary]);

  const apply = (v: number[], name: string) => {
    setWeights(vecToWeights(v));
    notify(true, tx({ vi: `Đã áp dụng ${name} vào danh mục của bạn.`, en: `Applied ${name} to your portfolio.`, zh: `已将${name}应用到你的组合。` }));
  };

  const dots = [
    ...ASSET_KEYS.filter((_, i) => mask[i]).map((k) => {
      const i = ASSET_KEYS.indexOf(k);
      return { x: Math.sqrt(a.cov[i][i] * a.ppy), y: mu[i] * a.ppy, color: ASSET_META[k].color, label: assetName(k), r: 4.5 };
    }),
    ...(minVar ? [{ x: minVar.vol, y: minVar.ret, color: '#0F766E', label: tx({ vi: 'Rủi ro thấp nhất', en: 'Min risk', zh: '最小风险' }), r: 6 }] : []),
    ...(tangency ? [{ x: tangency.vol, y: tangency.ret, color: '#F59E0B', label: tx({ vi: 'Sharpe cao nhất', en: 'Max Sharpe', zh: '最高夏普' }), r: 7 }] : []),
    { x: me.vol, y: me.ret, color: '#DC2626', label: tx({ vi: 'Bạn', en: 'You', zh: '你' }), r: 7, ring: true },
  ];

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bữa trưa miễn phí duy nhất trong tài chính', en: 'The only free lunch in finance', zh: '金融学唯一的免费午餐' })}>
        <p>
          {tx({
            vi: 'Harry Markowitz (Nobel 1990) chỉ ra: khi các tài sản không tăng giảm hoàn toàn cùng lúc, độ biến động của danh mục nhỏ hơn bình quân độ biến động từng tài sản. Với mỗi mức rủi ro có một danh mục cho lợi suất cao nhất; nối chúng lại được biên hiệu quả. Đường màu cam là đường thị trường vốn: kết hợp tiết kiệm với danh mục Sharpe cao nhất.',
            en: 'Harry Markowitz (Nobel 1990) showed that when assets do not move in lockstep, portfolio volatility is below the average of individual volatilities. For every risk level one portfolio gives the highest return; joining them gives the efficient frontier. The orange line is the capital market line: deposits combined with the maximum-Sharpe portfolio.',
            zh: '马科维茨（1990 年诺贝尔奖）证明：资产并非完全同步变动时，组合波动率低于各资产波动率的平均值。每个风险水平都有一个收益最高的组合，连起来就是有效前沿。橙色线为资本市场线：存款与最高夏普组合的组合。',
          })}
        </p>
        <Formula>{'E[R_p] = Σ wᵢ·E[Rᵢ]     σ_p = √(wᵀ Σ w)     Sharpe = (E[R_p] − r_f) / σ_p'}</Formula>
      </Explain>

      <SectionCard
        icon={<Target className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: 'Biên hiệu quả (chỉ mua, không vay)', en: 'Efficient frontier (long only, no leverage)', zh: '有效前沿（只做多、无杠杆）' })}
        right={
          <div className="flex flex-wrap gap-2">
            <Seg
              size="xs"
              value={muMode}
              onChange={setMuMode}
              options={[
                { id: 'conservative', label: tx({ vi: 'Kỳ vọng thận trọng', en: 'Conservative', zh: '保守预期' }) },
                { id: 'hist', label: tx({ vi: 'Bình quân lịch sử', en: 'Historical mean', zh: '历史均值' }) },
              ]}
            />
            <Seg
              size="xs"
              value={withBtc ? 'y' : 'n'}
              onChange={(v) => setWithBtc(v === 'y')}
              options={[
                { id: 'y', label: tx({ vi: 'Có Bitcoin', en: 'With Bitcoin', zh: '含比特币' }) },
                { id: 'n', label: tx({ vi: 'Bỏ Bitcoin', en: 'No Bitcoin', zh: '不含比特币' }) },
              ]}
            />
          </div>
        }
      >
        <RiskReturnChart cloud={cloud} frontier={frontier} cml={tangency ? { rf: a.rfAnn, slope: tangency.sharpe } : null} dots={dots} ariaLabel={tx({ vi: 'Biểu đồ rủi ro – lợi suất', en: 'Risk–return chart', zh: '风险收益图' })} />
        <p className="text-[11px] text-ink-500">
          {tx({
            vi: '"Kỳ vọng thận trọng" dùng lợi suất kép lịch sử và giới hạn tối đa 15%/năm cho mỗi tài sản; "Bình quân lịch sử" dùng nguyên lợi suất trung bình. Chấm xám là 1.200 danh mục ngẫu nhiên.',
            en: '"Conservative" uses historical compound returns capped at 15% a year per asset; "Historical mean" uses raw average returns. Grey dots are 1,200 random portfolios.',
            zh: '"保守预期"使用历史复合收益并将每类资产上限设为每年 15%；"历史均值"直接使用平均收益。灰点为 1,200 个随机组合。',
          })}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Lợi suất kỳ vọng của bạn', en: 'Your expected return', zh: '你的预期收益' })} value={pct(me.ret)} tone={toneOf(me.ret)} />
          <Stat label={tx({ vi: 'Độ biến động của bạn', en: 'Your volatility', zh: '你的波动率' })} value={pct(me.vol)} hint={tx({ vi: `nếu không đa dạng hóa: ${pct(me.volNoDiversification)}`, en: `without diversification: ${pct(me.volNoDiversification)}`, zh: `不分散时：${pct(me.volNoDiversification)}` })} />
          <Stat label="Sharpe" value={fmtNum(me.sharpe, 2)} tone={toneOf(me.sharpe)} hint={tangency ? tx({ vi: `tối đa ${fmtNum(tangency.sharpe, 2)}`, en: `max ${fmtNum(tangency.sharpe, 2)}`, zh: `最高 ${fmtNum(tangency.sharpe, 2)}` }) : undefined} />
          <Stat label={tx({ vi: 'Rủi ro giảm nhờ đa dạng hóa', en: 'Risk cut by diversification', zh: '分散化降低的风险' })} value={pct(divBenefit)} tone="good" />
        </div>
        {gap > 0.002 && (
          <p className="text-xs rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-3 py-2">
            {tx({
              vi: `Danh mục của bạn nằm dưới biên: ở cùng mức rủi ro ${pct(me.vol)}, một danh mục trên biên kỳ vọng lời thêm ${pct(gap)} mỗi năm.`,
              en: `Your portfolio sits below the frontier: at the same ${pct(me.vol)} risk, a frontier portfolio is expected to earn ${pct(gap)} more a year.`,
              zh: `你的组合位于前沿下方：在同样 ${pct(me.vol)} 的风险下，前沿组合预期每年多赚 ${pct(gap)}。`,
            })}
          </p>
        )}
        <div className="grid md:grid-cols-3 gap-3">
          {minVar && (
            <Panel title={tx({ vi: 'Danh mục rủi ro thấp nhất', en: 'Minimum-variance portfolio', zh: '最小方差组合' })}>
              <WeightsMini w={minVar.w} />
              <p className="text-[11px] text-ink-500 tabular-nums">
                {pct(minVar.ret)} / σ {pct(minVar.vol)}
              </p>
              <button type="button" className={btnApply} onClick={() => apply(minVar.w, tx({ vi: 'danh mục rủi ro thấp nhất', en: 'the minimum-variance portfolio', zh: '最小方差组合' }))}>
                {tx({ vi: 'Dùng tỷ trọng này', en: 'Use these weights', zh: '使用此权重' })}
              </button>
            </Panel>
          )}
          {tangency && (
            <Panel title={tx({ vi: 'Danh mục Sharpe cao nhất', en: 'Maximum-Sharpe portfolio', zh: '最高夏普组合' })}>
              <WeightsMini w={tangency.w} />
              <p className="text-[11px] text-ink-500 tabular-nums">
                {pct(tangency.ret)} / σ {pct(tangency.vol)} · Sharpe {fmtNum(tangency.sharpe, 2)}
              </p>
              <button type="button" className={btnApply} onClick={() => apply(tangency.w, tx({ vi: 'danh mục Sharpe cao nhất', en: 'the maximum-Sharpe portfolio', zh: '最高夏普组合' }))}>
                {tx({ vi: 'Dùng tỷ trọng này', en: 'Use these weights', zh: '使用此权重' })}
              </button>
            </Panel>
          )}
          {sameRisk && (
            <Panel title={tx({ vi: 'Trên biên, cùng rủi ro với bạn', en: 'On the frontier at your risk', zh: '与你同风险的前沿组合' })}>
              <WeightsMini w={sameRisk.w} />
              <p className="text-[11px] text-ink-500 tabular-nums">
                {pct(sameRisk.ret)} / σ {pct(sameRisk.vol)}
              </p>
              <button type="button" className={btnApply} onClick={() => apply(sameRisk.w, tx({ vi: 'danh mục trên biên', en: 'the frontier portfolio', zh: '前沿组合' }))}>
                {tx({ vi: 'Dùng tỷ trọng này', en: 'Use these weights', zh: '使用此权重' })}
              </button>
            </Panel>
          )}
        </div>
        <TryIt>
          {tx({
            vi: 'Bấm qua lại "Kỳ vọng thận trọng" và "Bình quân lịch sử": tỷ trọng tối ưu thay đổi mạnh dù dữ liệu rủi ro giữ nguyên. Đó là lý do quỹ chuyên nghiệp ít khi dùng thẳng kết quả tối ưu Markowitz.',
            en: 'Toggle "Conservative" and "Historical mean": the optimal weights swing widely even though the risk data stays the same. That is why professional funds rarely use raw Markowitz output.',
            zh: '在"保守预期"与"历史均值"之间切换：风险数据不变，最优权重却大幅变动。这就是专业基金很少直接使用马科维茨优化结果的原因。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.frontier} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

export const RiskParityLesson: React.FC<LessonProps> = ({ a, w, setWeights, done, onPass, onSummary, notify }) => {
  const [withDeposits, setWithDeposits] = useState(false);
  const mask = useMemo(() => ASSET_KEYS.map((k) => withDeposits || k !== 'dep'), [withDeposits]);
  const rc = riskContributions(w, a.cov);
  const lang = tx({ vi: 'vi', en: 'en', zh: 'zh' });
  const candidates = useMemo(() => {
    const k = mask.filter(Boolean).length;
    const equal = mask.map((m) => (m ? 1 / k : 0));
    return [
      { id: 'you', name: tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' }), w },
      { id: 'equal', name: tx({ vi: 'Chia đều tiền', en: 'Equal money', zh: '资金均分' }), w: equal },
      { id: 'invvol', name: tx({ vi: 'Nghịch đảo biến động (1/σ)', en: 'Inverse volatility (1/σ)', zh: '逆波动率（1/σ）' }), w: inverseVolWeights(a.cov, mask) },
      { id: 'erc', name: tx({ vi: 'Ngang bằng rủi ro (ERC)', en: 'Equal risk contribution (ERC)', zh: '风险平价（ERC）' }), w: equalRiskContributionWeights(a.cov, mask) },
    ].map((c) => {
      const s = portfolioStats(c.w, a.mu, a.cov, a.ppy, a.rfAnn);
      const r = riskContributions(c.w, a.cov);
      return { ...c, s, maxRc: Math.max(...r), topAsset: ASSET_KEYS[r.indexOf(Math.max(...r))] };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, w, mask, lang]);

  // Kelly cho phần rủi ro: tỷ lệ f giữa "rổ tài sản rủi ro của bạn" và tiết kiệm.
  const iDep = ASSET_KEYS.indexOf('dep');
  const riskyShare = 1 - w[iDep];
  const riskyW = riskyShare > 1e-6 ? w.map((x, i) => (i === iDep ? 0 : x / riskyShare)) : ASSET_KEYS.map((k) => (k === 'vn' ? 1 : 0));
  const risky = portfolioStats(riskyW, a.mu, a.cov, a.ppy, a.rfAnn);
  const kelly = kellyFraction(risky.ret, risky.vol, a.rfAnn);
  const fMax = Math.max(1.5, Math.min(6, kelly.full * 2.4));
  const growth = Array.from({ length: 61 }, (_, i) => {
    const f = (fMax * i) / 60;
    return [f * 100, kelly.growthAt(f) * 100] as [number, number];
  });
  const topRc = ASSET_KEYS[rc.indexOf(Math.max(...rc))];

  useEffect(() => {
    onSummary(
      `Risk contributions of student portfolio: ${ASSET_KEYS.map((k, i) => `${k} weight ${fmtNum(w[i] * 100, 0)}% → risk ${fmtNum(rc[i], 0)}%`).join(', ')}. ` +
        `ERC weights: ${ASSET_KEYS.map((k, i) => `${k} ${fmtNum(candidates[3].w[i] * 100, 0)}%`).join(', ')}. ` +
        `Kelly for the risky basket: full ${fmtNum(kelly.full * 100, 0)}%, half ${fmtNum(kelly.half * 100, 0)}%, current risky share ${fmtNum(riskyShare * 100, 0)}%.`,
    );
  }, [w, rc, candidates, kelly.full, kelly.half, riskyShare, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Tiền chia đều chưa chắc rủi ro chia đều', en: 'Equal money is not equal risk', zh: '资金均分不等于风险均分' })}>
        <p>
          {tx({
            vi: 'Đóng góp rủi ro của một tài sản là phần độ biến động danh mục do nó gây ra, có tính cả tương quan. Ray Dalio (Bridgewater) xây quỹ All-Weather trên ý tưởng mỗi lớp tài sản gánh một phần rủi ro như nhau, để danh mục sống được qua mọi mùa kinh tế.',
            en: "An asset's risk contribution is the share of portfolio volatility it causes, correlation included. Ray Dalio (Bridgewater) built the All-Weather fund on giving every asset class the same share of risk, so the portfolio survives every economic season.",
            zh: '资产的风险贡献是其对组合波动率的贡献份额，已计入相关性。达利欧（桥水）的全天候基金即基于让每类资产承担相同风险，使组合能穿越各种经济周期。',
          })}
        </p>
        <Formula>{'RCᵢ = wᵢ · (Σw)ᵢ / σ_p      Σ RCᵢ = σ_p      ERC: RC₁ = RC₂ = … = RCₙ'}</Formula>
      </Explain>

      <SectionCard icon={<Scale className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Tỷ trọng tiền và tỷ trọng rủi ro trong danh mục của bạn', en: 'Money weight versus risk weight in your portfolio', zh: '你的组合中资金权重与风险权重' })}>
        <DualBars a={w.map((x) => x * 100)} b={rc} aLabel={tx({ vi: 'Tỷ trọng tiền', en: 'Money weight', zh: '资金权重' })} bLabel={tx({ vi: 'Tỷ trọng rủi ro', en: 'Risk weight', zh: '风险权重' })} />
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {tx({
            vi: `${assetName(topRc)} gánh ${fmtNum(Math.max(...rc), 0)}% rủi ro dù chỉ chiếm ${fmtNum(w[ASSET_KEYS.indexOf(topRc)] * 100, 0)}% tiền. Đóng góp âm (màu xanh) nghĩa là tài sản đó đang giảm rủi ro chung nhờ đi ngược chiều.`,
            en: `${assetName(topRc)} carries ${fmtNum(Math.max(...rc), 0)}% of the risk with only ${fmtNum(w[ASSET_KEYS.indexOf(topRc)] * 100, 0)}% of the money. A negative contribution (blue) means that asset lowers overall risk by moving the other way.`,
            zh: `${assetName(topRc)} 仅占 ${fmtNum(w[ASSET_KEYS.indexOf(topRc)] * 100, 0)}% 资金，却承担 ${fmtNum(Math.max(...rc), 0)}% 风险。负贡献（蓝色）表示该资产因反向变动而降低了整体风险。`,
          })}
        </p>
      </SectionCard>

      <SectionCard
        icon={<Gauge className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: 'So sánh bốn cách chia tỷ trọng', en: 'Four ways to set weights', zh: '四种权重分配方式' })}
        right={
          <Seg
            size="xs"
            value={withDeposits ? 'y' : 'n'}
            onChange={(v) => setWithDeposits(v === 'y')}
            options={[
              { id: 'n', label: tx({ vi: '5 tài sản rủi ro', en: '5 risky assets', zh: '5 类风险资产' }) },
              { id: 'y', label: tx({ vi: 'Gồm cả tiết kiệm', en: 'Include deposits', zh: '含存款' }) },
            ]}
          />
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums min-w-[620px]">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 font-semibold">{tx({ vi: 'Cách chia', en: 'Method', zh: '方法' })}</th>
                <th className="py-2 font-semibold w-1/3">{tx({ vi: 'Tỷ trọng', en: 'Weights', zh: '权重' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Lợi suất', en: 'Return', zh: '收益' })}</th>
                <th className="py-2 text-right font-semibold">σ</th>
                <th className="py-2 text-right font-semibold">Sharpe</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Rủi ro dồn vào', en: 'Risk concentrated in', zh: '风险集中于' })}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id} className="border-b border-paper-100 dark:border-ink-900 align-top">
                  <td className="py-2 pr-2 font-semibold">{c.name}</td>
                  <td className="py-2 pr-2">
                    <WeightsMini w={c.w} />
                  </td>
                  <td className="py-2 text-right">{pct(c.s.ret)}</td>
                  <td className="py-2 text-right">{pct(c.s.vol)}</td>
                  <td className="py-2 text-right font-bold">{fmtNum(c.s.sharpe, 2)}</td>
                  <td className="py-2 text-right">
                    {assetName(c.topAsset)} {fmtNum(c.maxRc, 0)}%
                  </td>
                  <td className="py-2 pl-2 text-right">
                    {c.id !== 'you' && (
                      <button
                        type="button"
                        className={btnApply}
                        onClick={() => {
                          setWeights(vecToWeights(c.w));
                          notify(true, tx({ vi: `Đã áp dụng "${c.name}".`, en: `Applied "${c.name}".`, zh: `已应用"${c.name}"。` }));
                        }}
                      >
                        {tx({ vi: 'Dùng', en: 'Use', zh: '使用' })}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TryIt>
          {tx({
            vi: 'Danh mục ngang bằng rủi ro dồn nhiều tiền vào tài sản ít biến động (USD, tiết kiệm) nên lợi suất thấp. Quỹ Risk Parity thật dùng đòn bẩy vay thêm để nâng lợi suất, điều nhà đầu tư cá nhân ở Việt Nam khó làm với chi phí hợp lý.',
            en: 'An equal-risk portfolio puts a lot of money in calm assets (USD, deposits), so its return is low. Real risk-parity funds borrow to lever it up, which individual investors in Vietnam can rarely do cheaply.',
            zh: '风险平价组合把大量资金放在低波动资产（美元、存款）上，因此收益较低。真正的风险平价基金借助杠杆提升收益，而越南个人投资者很难以合理成本做到。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard icon={<TrendingUp className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Tiêu chuẩn Kelly: nên bỏ bao nhiêu phần vốn vào rổ rủi ro?', en: 'Kelly criterion: how much capital to put at risk?', zh: '凯利公式：应把多少资金投入风险资产？' })}>
        <Formula>{'f* = (μ − r_f) / σ²      g(f) = r_f + f·(μ − r_f) − f²σ²/2'}</Formula>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Rổ rủi ro của bạn: μ / σ', en: 'Your risky basket: μ / σ', zh: '你的风险篮子：μ / σ' })} value={`${pct(risky.ret)} / ${pct(risky.vol)}`} />
          <Stat label={tx({ vi: 'Kelly đầy đủ', en: 'Full Kelly', zh: '全凯利' })} value={`${fmtNum(kelly.full * 100, 0)}%`} hint={kelly.full > 1 ? tx({ vi: 'trên 100% nghĩa là phải vay thêm', en: 'above 100% means borrowing', zh: '超过 100% 意味着需借款' }) : undefined} />
          <Stat label={tx({ vi: 'Nửa Kelly', en: 'Half Kelly', zh: '半凯利' })} value={`${fmtNum(kelly.half * 100, 0)}%`} tone="good" />
          <Stat label={tx({ vi: 'Bạn đang để vào rổ rủi ro', en: 'Your current risky share', zh: '你当前的风险资产占比' })} value={`${fmtNum(riskyShare * 100, 0)}%`} />
        </div>
        <LineChart
          series={[{ points: growth, color: '#146EBE', label: tx({ vi: 'Tăng trưởng kép kỳ vọng g(f)', en: 'Expected compound growth g(f)', zh: '预期复合增长 g(f)' }) }]}
          vMarkers={[
            { x: kelly.full * 100, label: 'f*', color: '#F59E0B' },
            { x: kelly.half * 100, label: '½ f*', color: '#059669' },
            { x: riskyShare * 100, label: tx({ vi: 'Bạn', en: 'You', zh: '你' }), color: '#DC2626' },
          ]}
          hLines={[{ y: a.rfAnn * 100, label: tx({ vi: 'Lãi tiết kiệm', en: 'Deposit rate', zh: '存款利率' }), color: '#64748B' }]}
          xFmt={(v) => `${fmtNum(v, 0)}%`}
          yFmt={(v) => `${fmtNum(v, 1)}%`}
          height={220}
          ariaLabel={tx({ vi: 'Đường tăng trưởng Kelly', en: 'Kelly growth curve', zh: '凯利增长曲线' })}
        />
        <p className="text-xs text-ink-600 dark:text-ink-300">
          {kelly.full <= 0
            ? tx({ vi: 'Trong giai đoạn này rổ rủi ro của bạn không lời hơn gửi tiết kiệm, nên Kelly khuyên 0%.', en: 'In this window your risky basket did not beat deposits, so Kelly says 0%.', zh: '此期间你的风险篮子收益未超过存款，凯利建议 0%。' })
            : riskyShare > kelly.full
              ? tx({ vi: 'Bạn đang vượt Kelly đầy đủ: rủi ro tăng mà tăng trưởng kép dài hạn lại giảm.', en: 'You are beyond full Kelly: more risk for less long-run compound growth.', zh: '你已超过全凯利：风险更高，长期复合增长反而更低。' })
              : tx({ vi: 'Đường cong là parabol: vượt quá f* thì rủi ro tăng mà tăng trưởng kép giảm. Ước lượng μ luôn có sai số, nên nửa Kelly là lựa chọn phổ biến.', en: 'The curve is a parabola: beyond f* risk rises while compound growth falls. μ is always estimated with error, so half Kelly is a popular choice.', zh: '曲线为抛物线：超过 f* 后风险上升而复合增长下降。μ 的估计总有误差，因此半凯利是常见选择。' })}
        </p>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.riskparity} onPass={onPass} done={done} />
    </div>
  );
};
