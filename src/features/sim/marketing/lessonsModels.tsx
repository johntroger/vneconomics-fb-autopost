/**
 * Bài 5–6: Marketing Mix Modeling trên dữ liệu có đáp án · Tối ưu ngân sách theo ROAS biên và Đấu trường CMO.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Coins, History, LineChart as LineIcon, RefreshCw, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { claimPracticePoints, getPointsState, spendVnePoints } from '../../game/vneGameService.ts';
import {
  generateChannelSaturationCurve,
  INDUSTRY_PRESETS,
  MARKETING_CHANNELS,
  MARKETING_CRISIS_SCENARIOS,
  optimizeBudgetMarginalRoas,
  runFourWeekCampaignSprint,
  simulateMmmPortfolio,
  type CampaignSprintResult,
  type IndustryPresetId,
  type MarketingChannelId,
  type MarketingCrisisId,
} from '../marketingModelsService.ts';
import { MMM_CHANNELS, MMM_TRUTH, type Tri } from './mkData.ts';
import { allocateBudget, fitMmm, mean, simulateMmmData, steadyResponse, sum } from './mkModels.ts';
import { MK_QUIZZES } from './mkContent.ts';
import type { LessonProps } from './lessonsBusiness.tsx';
import { btnGhost, btnPrimary, Explain, fmtNum, Formula, LineChart, num, Panel, pct, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, trVnd } from './mkUi.tsx';

/* ─────────────── Bài 5: MMM ─────────────── */

const chName = (id: string) => tx(MMM_CHANNELS.find((c) => c.id === id)?.name ?? { vi: id, en: id, zh: id });
const chColor = (id: string) => MMM_CHANNELS.find((c) => c.id === id)?.color ?? '#64748B';

export const MmmLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [weeks, setWeeks] = useState(156);
  const [noise, setNoise] = useState(3);
  const [collinear, setCollinear] = useState(10);
  const [includeEvent, setIncludeEvent] = useState(true);
  const [lambda, setLambda] = useState(1);
  const [seed, setSeed] = useState(11);
  const [curveCh, setCurveCh] = useState('meta');

  const data = useMemo(() => simulateMmmData({ weeks, noisePct: noise, collinear: collinear / 100, eventLift: 250, seed, truth: MMM_TRUTH }), [weeks, noise, collinear, seed]);
  const fit = useMemo(() => fitMmm(data, { includeEvent, lambda }), [data, includeEvent, lambda]);
  const nTrain = Math.max(20, Math.floor(weeks * 0.75));

  const rows = MMM_TRUTH.map((t) => {
    const est = fit.channels.find((c) => c.id === t.id);
    const spend = sum(data.spend[t.id]);
    const trueC = sum(data.trueContrib[t.id]);
    const estC = est ? sum(est.contrib) : 0;
    return { t, est, spend, trueRoi: trueC / spend, estRoi: estC / spend, err: trueC > 0 ? estC / trueC - 1 : 0 };
  });
  const meanAbsErr = mean(rows.map((r) => Math.abs(r.err)));

  const budget = useMemo(() => {
    const total = sum(MMM_TRUTH.map((t) => t.meanSpend));
    const fromTruth = allocateBudget(MMM_TRUTH.map((t) => ({ id: t.id, decay: t.decay, half: t.half, beta: t.beta })), total);
    const fromModel = allocateBudget(fit.channels.map((c) => ({ id: c.id, decay: c.decay, half: c.half, beta: Math.max(0, c.beta) })), total);
    const onTruth = (alloc: Record<string, number>) => sum(MMM_TRUTH.map((t) => steadyResponse(alloc[t.id] ?? 0, t.decay, t.half, t.beta)));
    const current = onTruth(Object.fromEntries(MMM_TRUTH.map((t) => [t.id, t.meanSpend])));
    return { total, fromTruth, fromModel, truthSales: onTruth(fromTruth.alloc), modelSales: onTruth(fromModel.alloc), current };
  }, [fit]);

  const ct = MMM_TRUTH.find((t) => t.id === curveCh) ?? MMM_TRUTH[0];
  const ce = fit.channels.find((c) => c.id === curveCh);
  const maxX = ct.meanSpend * 3;
  const curvePts = (f: (x: number) => number): [number, number][] => Array.from({ length: 41 }, (_, i) => [(maxX * i) / 40, f((maxX * i) / 40)]);

  useEffect(() => {
    onSummary(
      `MMM on simulated brand with known truth: ${weeks} weeks, noise ${noise}%, channel collinearity ${collinear}%, event dummy ${includeEvent ? 'included' : 'omitted'}, ridge lambda ${lambda}. Fit R2 ${fit.r2.toFixed(3)}, train MAPE ${(fit.mape * 100).toFixed(1)}%, holdout MAPE ${(fit.holdoutMape * 100).toFixed(1)}%. Per channel (true vs estimated decay, ROI): ${rows
        .map((r) => `${r.t.id} decay ${r.t.decay}/${r.est?.decay ?? '-'} ROI ${r.trueRoi.toFixed(2)}/${r.estRoi.toFixed(2)}`)
        .join('; ')}. Mean absolute contribution error ${(meanAbsErr * 100).toFixed(0)}%. Budget re-allocation using the model recovers ${(((budget.modelSales - budget.current) / Math.max(1e-9, budget.truthSales - budget.current)) * 100).toFixed(0)}% of the achievable gain.`,
    );
  }, [weeks, noise, collinear, includeEvent, lambda, fit, rows, meanAbsErr, budget, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'MMM: hồi quy doanh số theo chi tiêu, nhưng có hai đặc điểm', en: 'MMM: regress sales on spend, with two twists', zh: 'MMM：用支出回归销量，但有两个特点' })}>
        <p>
          {tx({
            vi: 'Marketing Mix Modeling (Google Meridian, Meta Robyn) dùng số liệu tuần tổng hợp, không cần theo dõi từng người dùng nên không sợ mất cookie. Tác dụng quảng cáo kéo dài sang tuần sau (adstock) và nhỏ dần khi chi nhiều (bão hòa Hill). Ở đây bạn ước lượng trên dữ liệu của một thương hiệu mô phỏng mà ta biết đáp án đúng, để thấy mô hình đáng tin tới đâu.',
            en: 'Marketing mix modelling (Google Meridian, Meta Robyn) uses aggregated weekly data and needs no user tracking, so it survives the loss of cookies. Ad effects carry over to later weeks (adstock) and shrink as you spend more (Hill saturation). Here you estimate on a simulated brand whose true answer is known, to see how far the model can be trusted.',
            zh: '营销组合模型（Google Meridian、Meta Robyn）使用汇总的周度数据，无需追踪单个用户，因此不怕 cookie 消失。广告效果会延续到之后几周（广告存量），且投入越多边际越小（Hill 饱和）。这里你在一个已知真实答案的模拟品牌上做估计，看模型有多可靠。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'adstock_t = chi_t + θ·adstock_(t−1)\nđóng góp_t = β · adstock_t^s / (K^s + adstock_t^s)\ndoanh số_t = nền + xu hướng + mùa vụ + sự kiện + Σ đóng góp_kênh + nhiễu',
            en: 'adstock_t = spend_t + θ·adstock_(t−1)\ncontribution_t = β · adstock_t^s / (K^s + adstock_t^s)\nsales_t = base + trend + seasonality + events + Σ channel contributions + noise',
            zh: '广告存量_t = 支出_t + θ·广告存量_(t−1)\n贡献_t = β · 存量_t^s / (K^s + 存量_t^s)\n销量_t = 基线 + 趋势 + 季节性 + 节日 + Σ 渠道贡献 + 噪声',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Ước lượng MMM và so với sự thật', en: 'Fit the MMM and compare with the truth', zh: '估计 MMM 并与真相对比' })} icon={<LineIcon className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="space-y-1">
            <span className="text-xs font-semibold">{tx({ vi: 'Số tuần dữ liệu', en: 'Weeks of data', zh: '数据周数' })}</span>
            <Seg size="xs" options={[52, 104, 156].map((w) => ({ id: w, label: `${w}` }))} value={weeks} onChange={setWeeks} />
          </div>
          <Slider label={tx({ vi: 'Nhiễu doanh số', en: 'Sales noise', zh: '销量噪声' })} value={noise} min={1} max={15} onChange={setNoise} display={`${noise}%`} />
          <Slider label={tx({ vi: 'Các kênh cùng tăng chi mùa sale', en: 'Channels ramp up together in sales', zh: '各渠道在大促同时加投' })} value={collinear} min={0} max={95} step={5} onChange={setCollinear} display={`${collinear}%`} />
          <div className="space-y-1">
            <span className="text-xs font-semibold">{tx({ vi: 'Phạt ridge λ', en: 'Ridge penalty λ', zh: '岭惩罚 λ' })}</span>
            <Seg size="xs" options={[0.01, 1, 50, 500].map((l) => ({ id: l, label: `${l}` }))} value={lambda} onChange={setLambda} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={includeEvent} onChange={(e) => setIncludeEvent(e.target.checked)} className="w-4 h-4 accent-[#146EBE]" />
            {tx({ vi: 'Có biến đánh dấu tuần sự kiện (Tết, 9.9, 10.10, 11.11, 12.12)', en: 'Include event-week indicator (Tet, 9.9, 10.10, 11.11, 12.12)', zh: '包含节日周指示变量（春节、9.9、10.10、11.11、12.12）' })}
          </label>
          <button type="button" onClick={() => setSeed((s) => s + 1)} className={btnGhost}>
            <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Bộ dữ liệu khác', en: 'Another dataset', zh: '换一组数据' })}
          </button>
        </div>
        <LineChart
          series={[
            { points: data.sales.map((v, t) => [t + 1, v]), color: '#94A3B8', label: tx({ vi: 'Doanh số thực tế', en: 'Actual sales', zh: '实际销量' }), width: 1.5 },
            { points: fit.fitted.map((v, t) => [t + 1, v]), color: '#146EBE', label: tx({ vi: 'Mô hình', en: 'Model', zh: '模型' }) },
            { points: fit.baseline.map((v, t) => [t + 1, v]), color: '#F59E0B', label: tx({ vi: 'Nền ước lượng (không quảng cáo)', en: 'Estimated base (no ads)', zh: '估计基线（无广告）' }), dashed: true },
          ]}
          vMarkers={[{ x: nTrain + 0.5, label: tx({ vi: 'bắt đầu kiểm tra', en: 'holdout starts', zh: '留出期开始' }), color: '#DC2626' }]}
          xFmt={(v) => `${tx({ vi: 'tuần', en: 'wk', zh: '周' })} ${fmtNum(v, 0)}`}
          yFmt={(v) => fmtNum(v, 0)}
          height={220}
          ariaLabel={tx({ vi: 'Doanh số và mô hình theo tuần', en: 'Weekly sales and model', zh: '每周销量与模型' })}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label="R²" value={num(fit.r2, 3)} />
          <Stat label={tx({ vi: 'MAPE huấn luyện', en: 'Train MAPE', zh: '训练 MAPE' })} value={pct(fit.mape, 1)} />
          <Stat label={tx({ vi: 'MAPE kiểm tra (25% cuối)', en: 'Holdout MAPE (last 25%)', zh: '留出 MAPE（最后 25%）' })} value={pct(fit.holdoutMape, 1)} />
          <Stat label={tx({ vi: 'Sai số đóng góp kênh (TB)', en: 'Channel contribution error (avg)', zh: '渠道贡献误差（平均）' })} value={pct(meanAbsErr, 0)} tone={meanAbsErr < 0.2 ? 'good' : 'bad'} hint={tx({ vi: 'R² cao không có nghĩa là đúng', en: 'High R² does not mean right', zh: 'R² 高不等于正确' })} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1.5 pr-2">{tx({ vi: 'Kênh', en: 'Channel', zh: '渠道' })}</th>
                <th className="pr-2">{tx({ vi: 'Tổng chi', en: 'Total spend', zh: '总支出' })}</th>
                <th className="pr-2">{tx({ vi: 'Độ trễ θ thật / ước lượng', en: 'Carry-over θ true / est.', zh: '衰减 θ 真实 / 估计' })}</th>
                <th className="pr-2">{tx({ vi: 'ROI thật', en: 'True ROI', zh: '真实 ROI' })}</th>
                <th className="pr-2">{tx({ vi: 'ROI ước lượng', en: 'Estimated ROI', zh: '估计 ROI' })}</th>
                <th>{tx({ vi: 'Lệch đóng góp', en: 'Contribution error', zh: '贡献偏差' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {rows.map((r) => (
                <tr key={r.t.id}>
                  <td className="py-1.5 pr-2 font-semibold">
                    <span className="inline-block w-2.5 h-2.5 rounded-sm mr-1.5" style={{ background: chColor(r.t.id) }} />
                    {chName(r.t.id)}
                  </td>
                  <td className="pr-2">{trVnd(r.spend)}</td>
                  <td className="pr-2">
                    {num(r.t.decay, 1)} / {num(r.est?.decay ?? 0, 1)}
                  </td>
                  <td className="pr-2">{num(r.trueRoi, 2)}</td>
                  <td className="pr-2">{num(r.estRoi, 2)}</td>
                  <td className={Math.abs(r.err) < 0.2 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
                    {r.err >= 0 ? '+' : ''}
                    {pct(r.err, 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TryIt>
          {tx({
            vi: 'Bỏ biến sự kiện: kênh nào "ăn" công của mùa sale? Đẩy độ tương quan lên 80% rồi bấm "Bộ dữ liệu khác" vài lần: ROI ước lượng nhảy lung tung dù R² vẫn đẹp. Rút còn 52 tuần thì sao?',
            en: 'Drop the event indicator: which channel absorbs the sale-season demand? Push correlation to 80% and click "Another dataset" a few times: estimated ROI jumps around while R² still looks great. What about only 52 weeks?',
            zh: '去掉节日变量：哪个渠道"吃掉"了大促需求？把相关性调到 80%，多点几次"换一组数据"：估计 ROI 上下乱跳，而 R² 依然漂亮。只有 52 周时又如何？',
          })}
        </TryIt>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tx({ vi: 'Đường đáp ứng: thật và ước lượng', en: 'Response curves: true and estimated', zh: '响应曲线：真实与估计' })}>
          <Seg size="xs" options={MMM_CHANNELS.map((c) => ({ id: c.id, label: tx(c.name).split(' (')[0] }))} value={curveCh} onChange={setCurveCh} />
          <LineChart
            series={[
              { points: curvePts((x) => steadyResponse(x, ct.decay, ct.half, ct.beta)), color: chColor(curveCh), label: tx({ vi: 'Thật', en: 'True', zh: '真实' }) },
              ...(ce ? [{ points: curvePts((x) => steadyResponse(x, ce.decay, ce.half, Math.max(0, ce.beta))), color: '#0F172A', label: tx({ vi: 'Ước lượng', en: 'Estimated', zh: '估计' }), dashed: true }] : []),
            ]}
            vMarkers={[{ x: ct.meanSpend, label: tx({ vi: 'mức chi hiện tại', en: 'current spend', zh: '当前支出' }) }]}
            xFmt={(v) => trVnd(v)}
            yFmt={(v) => fmtNum(v, 0)}
            height={190}
            ariaLabel={tx({ vi: 'Đường đáp ứng của kênh', en: 'Channel response curve', zh: '渠道响应曲线' })}
          />
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Doanh số tăng thêm mỗi tuần (triệu ₫) khi chi đều mỗi tuần một mức (trục ngang).', en: 'Weekly incremental sales (M VND) at a steady weekly spend (horizontal axis).', zh: '以固定周支出（横轴）投放时每周的增量销量（百万越南盾）。' })}</p>
        </Panel>
        <Panel title={tx({ vi: 'Chia lại ngân sách theo mô hình: lời hay lỗ?', en: 'Re-allocate by the model: gain or loss?', zh: '按模型重新分配预算：赚还是亏？' })}>
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead className="text-left text-ink-500">
                <tr>
                  <th className="py-1 pr-2">{tx({ vi: 'Kênh', en: 'Channel', zh: '渠道' })}</th>
                  <th className="pr-2">{tx({ vi: 'Hiện tại', en: 'Current', zh: '当前' })}</th>
                  <th className="pr-2">{tx({ vi: 'Theo mô hình', en: 'By model', zh: '按模型' })}</th>
                  <th>{tx({ vi: 'Theo sự thật', en: 'By truth', zh: '按真相' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {MMM_TRUTH.map((t) => (
                  <tr key={t.id}>
                    <td className="py-1 pr-2">{chName(t.id)}</td>
                    <td className="pr-2">{trVnd(t.meanSpend)}</td>
                    <td className="pr-2">{trVnd(budget.fromModel.alloc[t.id] ?? 0)}</td>
                    <td>{trVnd(budget.fromTruth.alloc[t.id] ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Tăng thêm / tuần hiện tại', en: 'Incremental / wk now', zh: '当前每周增量' })} value={trVnd(budget.current)} />
            <Stat label={tx({ vi: 'Theo mô hình', en: 'Using the model', zh: '按模型' })} value={trVnd(budget.modelSales)} tone={budget.modelSales >= budget.current ? 'good' : 'bad'} />
            <Stat label={tx({ vi: 'Tối đa có thể', en: 'Best possible', zh: '最大可能' })} value={trVnd(budget.truthSales)} />
          </div>
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            {tx({
              vi: `Cùng tổng ngân sách ${trVnd(budget.total)}/tuần. Kết quả của mỗi cách chia đều được chấm bằng đường đáp ứng thật. Mô hình sai thì quyết định ngân sách cũng sai; vì vậy các đội làm MMM nghiêm túc hiệu chỉnh mô hình bằng thử nghiệm tăng thêm (lift test, geo test).`,
              en: `Same total budget of ${trVnd(budget.total)} per week. Each allocation is scored on the true response curves. A wrong model means wrong budget decisions, which is why serious MMM teams calibrate with lift or geo experiments.`,
              zh: `总预算相同，每周 ${trVnd(budget.total)}。每种分配都用真实响应曲线评分。模型错了预算决策也会错，因此严谨的 MMM 团队会用增量实验（lift test、geo test）校准模型。`,
            })}
          </p>
        </Panel>
      </div>

      <TriQuiz items={MK_QUIZZES.mmm} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6: Tối ưu ngân sách & Đấu trường CMO ─────────────── */

const INDUSTRY_ZH: Record<IndustryPresetId, string> = {
  d2c_beauty: 'D2C 美妆与时尚',
  edtech: '教育科技与数字课程',
  saas_b2b: 'B2B SaaS / 软件',
  fb_retail: '餐饮与全渠道零售',
  fintech_re: '金融与高客单价咨询',
};
const CRISIS_ZH: Record<MarketingCrisisId, string> = {
  baseline: '标准市场',
  mega_sale: '大促竞价风暴（11.11 / 春节）',
  ios_cookieless: 'iOS ATT 与无 Cookie 信号流失',
  consumer_tightening: '消费支出收紧',
  marketplace_fee_hike: '平台佣金上涨（+5%）',
  kol_crisis: 'KOL / KOC 信任危机',
  ai_creative_boom: 'AI 创意与个性化浪潮',
};
const CHANNEL_ZH: Record<MarketingChannelId, string> = {
  sem: '搜索 SEM',
  paid_social: '付费社交',
  seo: 'SEO 与内容',
  kol: 'KOL / KOC',
  marketplace: '电商平台广告',
  crm: 'CRM 留存',
};

const tri = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

interface SprintHistoryEntry {
  id: string;
  industryName: string;
  crisisName: string;
  totalSpendM: number;
  totalRevenueM: number;
  totalProfitM: number;
  avgPoas: number;
  ltvCac: number;
  passed: boolean;
  rewardVne: number;
  createdAt: string;
}

const KEY_SPRINT_HISTORY = 'vne_marketing_sprint_history_v1';
const SPRINT_ENTRY_COST_VNE = 15;
const SPRINT_WIN_REWARD_VNE = 25;
const DAILY_SPRINT_REWARD_CAP = 3;

function readSprintHistory(): SprintHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY_SPRINT_HISTORY);
    return raw ? (JSON.parse(raw) as SprintHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export const BudgetLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [industryId, setIndustryId] = useState<IndustryPresetId>('d2c_beauty');
  const industry = INDUSTRY_PRESETS.find((p) => p.id === industryId) ?? INDUSTRY_PRESETS[0];
  const [crisisId, setCrisisId] = useState<MarketingCrisisId>('baseline');
  const crisis = MARKETING_CRISIS_SCENARIOS.find((c) => c.id === crisisId) ?? MARKETING_CRISIS_SCENARIOS[0];
  const [budget, setBudget] = useState(120);
  const [voucher, setVoucher] = useState(10);
  const [weights, setWeights] = useState<Record<MarketingChannelId, number>>({ ...industry.recommendedWeights });
  const [curveCh, setCurveCh] = useState<MarketingChannelId>('paid_social');
  const [sprint, setSprint] = useState<CampaignSprintResult | null>(null);
  const [history, setHistory] = useState<SprintHistoryEntry[]>(() => readSprintHistory());
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setWeights({ ...industry.recommendedWeights });
    setSprint(null);
  }, [industry]);

  const totalW = sum(Object.values(weights)) || 1;
  const norm = Object.fromEntries(Object.entries(weights).map(([k, v]) => [k, (v / totalW) * 100])) as Record<MarketingChannelId, number>;
  const sim = useMemo(() => simulateMmmPortfolio({ totalBudgetM: budget, weights: norm, industry, crisis, cogsPct: industry.cogsPct, voucherPct: voucher }), [budget, weights, industry, crisis, voucher]); // eslint-disable-line react-hooks/exhaustive-deps
  const curve = useMemo(() => generateChannelSaturationCurve({ channelId: curveCh, maxSpendM: Math.max(60, budget), industry, crisis }), [curveCh, budget, industry, crisis]);
  const curCh = sim.channels.find((c) => c.id === curveCh);

  const optimize = () => {
    const o = optimizeBudgetMarginalRoas({ totalBudgetM: budget, industry, crisis, cogsPct: industry.cogsPct, voucherPct: voucher });
    setWeights(o.optimalWeights);
    setNotice({ ok: true, msg: tx({ vi: `Đã cân bằng ROAS biên: ROAS tổng từ ${num(o.baselineRoas, 2)} (chia đều) lên ${num(o.optimizedRoas, 2)}.`, en: `Marginal ROAS equalised: blended ROAS from ${num(o.baselineRoas, 2)} (equal split) to ${num(o.optimizedRoas, 2)}.`, zh: `已使边际 ROAS 相等：综合 ROAS 从 ${num(o.baselineRoas, 2)}（平均分配）升至 ${num(o.optimizedRoas, 2)}。` }) });
  };

  const runSprint = () => {
    const spend = spendVnePoints(SPRINT_ENTRY_COST_VNE, 'CMO 4-Week Campaign Sprint');
    if (!spend.ok) {
      setNotice({ ok: false, msg: spend.message });
      return;
    }
    const res = runFourWeekCampaignSprint({ weeklyBudgetM: Math.round(budget / 4), weights: norm, industry, crisis, cogsPct: industry.cogsPct, voucherPct: voucher, monthlyRetentionPct: industry.defaultRetentionPct });
    setSprint(res);
    let reward = 0;
    const today = new Date().toLocaleDateString('en-CA');
    const wins = history.filter((h) => h.createdAt.slice(0, 10) === today && h.rewardVne > 0).length;
    if (res.passedBenchmark && wins < DAILY_SPRINT_REWARD_CAP) {
      const claim = claimPracticePoints(SPRINT_WIN_REWARD_VNE, `CMO Campaign Sprint Win (POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x)`);
      if (claim.ok) reward = SPRINT_WIN_REWARD_VNE;
    }
    const entry: SprintHistoryEntry = {
      id: `sprint_${Date.now()}`,
      industryName: tx(tri(industry.titleVi, industry.titleEn, INDUSTRY_ZH[industry.id])),
      crisisName: tx(tri(crisis.titleVi, crisis.titleEn, CRISIS_ZH[crisis.id])),
      totalSpendM: res.totalSpendM,
      totalRevenueM: res.totalRevenueM,
      totalProfitM: res.totalGrossProfitM,
      avgPoas: res.avgPoas,
      ltvCac: res.ltvCacRatio,
      passed: res.passedBenchmark,
      rewardVne: reward,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 10);
    setHistory(next);
    try {
      localStorage.setItem(KEY_SPRINT_HISTORY, JSON.stringify(next));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
    setNotice(
      res.passedBenchmark
        ? {
            ok: true,
            msg:
              reward > 0
                ? tx({ vi: `Chiến dịch ĐẠT CHUẨN (POAS ${res.avgPoas}×, LTV:CAC ${res.ltvCacRatio}×). Nhận +${reward} VNE.`, en: `Campaign PASSED (POAS ${res.avgPoas}×, LTV:CAC ${res.ltvCacRatio}×). Earned +${reward} VNE.`, zh: `活动达标（POAS ${res.avgPoas}×，LTV:CAC ${res.ltvCacRatio}×）。获得 +${reward} VNE。` })
                : tx({ vi: `Chiến dịch ĐẠT CHUẨN (POAS ${res.avgPoas}×). Hôm nay đã đủ ${DAILY_SPRINT_REWARD_CAP} lượt thưởng hoặc bạn cần đăng ký tài khoản để nhận điểm.`, en: `Campaign PASSED (POAS ${res.avgPoas}×). Daily reward cap (${DAILY_SPRINT_REWARD_CAP}) reached or an account is needed to earn points.`, zh: `活动达标（POAS ${res.avgPoas}×）。今日奖励已达 ${DAILY_SPRINT_REWARD_CAP} 次上限，或需注册账户才能获得积分。` }),
          }
        : { ok: false, msg: tx({ vi: `Chưa đạt: POAS ${res.avgPoas}×, LTV:CAC ${res.ltvCacRatio}×. Cần POAS > 1,15 và LTV:CAC ≥ 2,5 để nhận +${SPRINT_WIN_REWARD_VNE} VNE.`, en: `Not yet: POAS ${res.avgPoas}×, LTV:CAC ${res.ltvCacRatio}×. You need POAS > 1.15 and LTV:CAC ≥ 2.5 to earn +${SPRINT_WIN_REWARD_VNE} VNE.`, zh: `未达标：POAS ${res.avgPoas}×，LTV:CAC ${res.ltvCacRatio}×。需 POAS > 1.15 且 LTV:CAC ≥ 2.5 才能获得 +${SPRINT_WIN_REWARD_VNE} VNE。` }) },
    );
  };

  useEffect(() => {
    onSummary(
      `Budget allocation sim: industry ${industry.titleEn}, scenario ${crisis.titleEn}, monthly budget ${budget}M VND, voucher ${voucher}%. Weights ${Object.entries(norm)
        .map(([k, v]) => `${k} ${v.toFixed(0)}%`)
        .join(', ')}. Blended ROAS ${sim.blendedRoas}, POAS ${sim.blendedPoas}, CAC ${sim.blendedCacVnd} VND. Channels: ${sim.channels.map((c) => `${c.id} ROAS ${c.roas} mROAS ${c.marginalRoas} ${c.status}`).join('; ')}.${sprint ? ` Last 4-week sprint: POAS ${sprint.avgPoas}, LTV:CAC ${sprint.ltvCacRatio}, ${sprint.passedBenchmark ? 'passed' : 'failed'}.` : ''}`,
    );
  }, [industry, crisis, budget, voucher, weights, sim, sprint, onSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const chLabel = (id: MarketingChannelId) => {
    const c = MARKETING_CHANNELS.find((x) => x.id === id);
    return c ? tx(tri(c.shortVi, c.shortEn, CHANNEL_ZH[id])) : id;
  };
  const statusTone = (s: string) => (s === 'saturated' ? 'text-red-700 dark:text-red-400' : s === 'underfunded' ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400');
  const statusLabel = (s: string) => (s === 'saturated' ? tx({ vi: 'Bão hòa', en: 'Saturated', zh: '饱和' }) : s === 'underfunded' ? tx({ vi: 'Còn đói', en: 'Underfunded', zh: '投入不足' }) : tx({ vi: 'Hợp lý', en: 'Healthy', zh: '合理' }));

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Đồng tiền cuối cùng quyết định', en: 'The last dong decides', zh: '最后一元决定一切' })}>
        <p>
          {tx({
            vi: 'Mỗi kênh có đường cong bão hòa riêng. Ngân sách tối ưu là khi đồng chi cuối ở mọi kênh mang về cùng một mức doanh thu (ROAS biên bằng nhau). Bạn chia ngân sách cho 6 kênh, xem kênh nào đã bão hòa, để trình tối ưu cân bằng, rồi đưa kế hoạch vào chiến dịch 4 tuần dưới một cú sốc thị trường.',
            en: 'Each channel has its own saturation curve. The optimal budget is reached when the last dong in every channel brings the same revenue (equal marginal ROAS). Split the budget across six channels, spot the saturated ones, let the optimiser rebalance, then run the plan as a four-week campaign under a market shock.',
            zh: '每个渠道都有自己的饱和曲线。当每个渠道最后一元带来的收入相同（边际 ROAS 相等）时，预算达到最优。把预算分给 6 个渠道，找出已饱和的渠道，让优化器重新平衡，再在某种市场冲击下运行 4 周活动。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'Doanh thu(x) = α · x^γ / (K^γ + x^γ)      ROAS biên = dDoanh thu/dx\nTối ưu: ROAS biên kênh 1 = ROAS biên kênh 2 = … = ROAS biên kênh 6',
            en: 'Revenue(x) = α · x^γ / (K^γ + x^γ)      Marginal ROAS = dRevenue/dx\nOptimum: mROAS channel 1 = mROAS channel 2 = … = mROAS channel 6',
            zh: '收入(x) = α · x^γ / (K^γ + x^γ)      边际 ROAS = d收入/dx\n最优：渠道 1 边际 ROAS = 渠道 2 = … = 渠道 6',
          })}
        </Formula>
      </Explain>

      <SectionCard
        title={tx({ vi: 'Kế hoạch ngân sách tháng', en: 'Monthly budget plan', zh: '月度预算计划' })}
        icon={<Activity className="w-5 h-5 text-[#146EBE]" />}
        right={
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {getPointsState().totalPoints} VNE
          </span>
        }
      >
        <div className="grid sm:grid-cols-2 gap-2">
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Ngành hàng', en: 'Industry', zh: '行业' })}</span>
            <select value={industryId} onChange={(e) => setIndustryId(e.target.value as IndustryPresetId)} className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1.5">
              {INDUSTRY_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {tx(tri(p.titleVi, p.titleEn, INDUSTRY_ZH[p.id]))}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Kịch bản thị trường', en: 'Market scenario', zh: '市场情景' })}</span>
            <select value={crisisId} onChange={(e) => setCrisisId(e.target.value as MarketingCrisisId)} className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1.5">
              {MARKETING_CRISIS_SCENARIOS.map((c) => (
                <option key={c.id} value={c.id}>
                  {tx(tri(c.titleVi, c.titleEn, CRISIS_ZH[c.id]))}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-[11px] text-ink-600 dark:text-ink-400 inline-flex gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-500" />
          {tx(tri(crisis.descVi, crisis.descEn, CRISIS_ZH[crisis.id]))}
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Ngân sách tháng', en: 'Monthly budget', zh: '月度预算' })} value={budget} min={20} max={500} step={5} onChange={setBudget} display={trVnd(budget)} />
          <Slider label={tx({ vi: 'Voucher / giảm giá', en: 'Voucher / discount', zh: '优惠券 / 折扣' })} value={voucher} min={0} max={40} onChange={setVoucher} display={`${voucher}%`} />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {MARKETING_CHANNELS.map((c) => (
            <Slider key={c.id} label={chLabel(c.id)} value={weights[c.id]} min={0} max={60} onChange={(v) => setWeights((w) => ({ ...w, [c.id]: v }))} display={`${fmtNum(norm[c.id], 0)}%`} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={optimize} className={btnPrimary}>
            <Sparkles className="w-4 h-4" /> {tx({ vi: 'Tối ưu theo ROAS biên', en: 'Optimise by marginal ROAS', zh: '按边际 ROAS 优化' })}
          </button>
          <button type="button" onClick={() => setWeights({ ...industry.recommendedWeights })} className={btnGhost}>
            <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Về phân bổ gợi ý của ngành', en: 'Reset to industry default', zh: '恢复行业默认分配' })}
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Doanh thu', en: 'Revenue', zh: '收入' })} value={trVnd(sim.totalRevenueM, 1)} />
          <Stat label="ROAS" value={num(sim.blendedRoas, 2)} />
          <Stat label="POAS" value={num(sim.blendedPoas, 2)} tone={sim.blendedPoas >= 1 ? 'good' : 'bad'} />
          <Stat label="CAC" value={`${fmtNum(sim.blendedCacVnd, 0)} ₫`} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1.5 pr-2">{tx({ vi: 'Kênh', en: 'Channel', zh: '渠道' })}</th>
                <th className="pr-2">{tx({ vi: 'Chi', en: 'Spend', zh: '支出' })}</th>
                <th className="pr-2">ROAS</th>
                <th className="pr-2">{tx({ vi: 'ROAS biên', en: 'Marginal ROAS', zh: '边际 ROAS' })}</th>
                <th className="pr-2">POAS</th>
                <th>{tx({ vi: 'Trạng thái', en: 'Status', zh: '状态' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {sim.channels.map((c) => (
                <tr key={c.id} className="cursor-pointer hover:bg-paper-50 dark:hover:bg-ink-900" onClick={() => setCurveCh(c.id)}>
                  <td className="py-1.5 pr-2 font-semibold">{chLabel(c.id)}</td>
                  <td className="pr-2">{trVnd(c.spendM, 1)}</td>
                  <td className="pr-2">{num(c.roas, 2)}</td>
                  <td className="pr-2">{num(c.marginalRoas, 2)}</td>
                  <td className="pr-2">{num(c.poas, 2)}</td>
                  <td className={statusTone(c.status)}>{statusLabel(c.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <p className="text-xs font-semibold mb-1">
            {tx({ vi: 'Đường bão hòa:', en: 'Saturation curve:', zh: '饱和曲线：' })} {chLabel(curveCh)} <span className="font-normal text-ink-500">({tx({ vi: 'bấm vào một dòng để đổi kênh', en: 'click a row to switch', zh: '点击某行切换渠道' })})</span>
          </p>
          <LineChart
            series={[
              { points: curve.map((p) => [p.spendM, p.revenueM]), color: '#146EBE', label: tx({ vi: 'Doanh thu (triệu ₫)', en: 'Revenue (M VND)', zh: '收入（百万越南盾）' }) },
              { points: curve.map((p) => [p.spendM, p.spendM]), color: '#DC2626', label: tx({ vi: 'Hòa vốn ROAS 1', en: 'ROAS 1 line', zh: 'ROAS 1 线' }), dashed: true, width: 1.2 },
            ]}
            vMarkers={curCh ? [{ x: curCh.spendM, label: tx({ vi: 'đang chi', en: 'current', zh: '当前' }) }] : []}
            xFmt={(v) => fmtNum(v, 0)}
            yFmt={(v) => fmtNum(v, 0)}
            height={180}
            ariaLabel={tx({ vi: 'Đường bão hòa của kênh', en: 'Channel saturation curve', zh: '渠道饱和曲线' })}
          />
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Đấu trường CMO: chiến dịch 4 tuần', en: 'CMO Arena: four-week campaign', zh: 'CMO 竞技场：4 周活动' })} icon={<Zap className="w-5 h-5 text-amber-500" />}>
        <p className="text-xs text-ink-600 dark:text-ink-400">
          {tx({
            vi: `Phí vào ${SPRINT_ENTRY_COST_VNE} VNE. Đạt POAS > 1,15 và LTV:CAC ≥ 2,5 để nhận +${SPRINT_WIN_REWARD_VNE} VNE (tối đa ${DAILY_SPRINT_REWARD_CAP} lần thưởng mỗi ngày, cần tài khoản). Ngân sách mỗi tuần = ngân sách tháng / 4; adstock cộng dồn qua các tuần.`,
            en: `Entry costs ${SPRINT_ENTRY_COST_VNE} VNE. Reach POAS > 1.15 and LTV:CAC ≥ 2.5 to earn +${SPRINT_WIN_REWARD_VNE} VNE (up to ${DAILY_SPRINT_REWARD_CAP} rewards a day, account required). Weekly budget = monthly budget / 4; adstock compounds across weeks.`,
            zh: `入场费 ${SPRINT_ENTRY_COST_VNE} VNE。达到 POAS > 1.15 且 LTV:CAC ≥ 2.5 可获得 +${SPRINT_WIN_REWARD_VNE} VNE（每天最多 ${DAILY_SPRINT_REWARD_CAP} 次奖励，需账户）。每周预算 = 月预算 / 4；广告存量逐周累积。`,
          })}
        </p>
        <button type="button" onClick={runSprint} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2.5">
          <Zap className="w-4 h-4" /> {tx({ vi: `Chạy chiến dịch (${SPRINT_ENTRY_COST_VNE} VNE)`, en: `Run campaign (${SPRINT_ENTRY_COST_VNE} VNE)`, zh: `运行活动（${SPRINT_ENTRY_COST_VNE} VNE）` })}
        </button>
        {notice && <p className={`text-xs font-semibold ${notice.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-300'}`}>{notice.msg}</p>}
        {sprint && (
          <div className="space-y-2">
            <LineChart
              series={[
                { points: sprint.weeks.map((w) => [w.week, w.revenueM]), color: '#146EBE', label: tx({ vi: 'Doanh thu tuần', en: 'Weekly revenue', zh: '周收入' }) },
                { points: sprint.weeks.map((w) => [w.week, w.cumulativeProfitM]), color: '#059669', label: tx({ vi: 'Lãi gộp cộng dồn', en: 'Cumulative gross profit', zh: '累计毛利' }) },
              ]}
              xFmt={(v) => `${tx({ vi: 'Tuần', en: 'Week', zh: '第' })} ${fmtNum(v, 0)}`}
              yFmt={(v) => fmtNum(v, 0)}
              height={160}
              ariaLabel={tx({ vi: 'Kết quả chiến dịch 4 tuần', en: 'Four-week campaign result', zh: '4 周活动结果' })}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'Tổng chi', en: 'Total spend', zh: '总支出' })} value={trVnd(sprint.totalSpendM, 1)} />
              <Stat label={tx({ vi: 'Doanh thu', en: 'Revenue', zh: '收入' })} value={trVnd(sprint.totalRevenueM, 1)} />
              <Stat label="POAS" value={num(sprint.avgPoas, 2)} tone={sprint.avgPoas > 1.15 ? 'good' : 'bad'} />
              <Stat label="LTV:CAC" value={`${num(sprint.ltvCacRatio, 2)}×`} tone={sprint.ltvCacRatio >= 2.5 ? 'good' : 'bad'} />
            </div>
          </div>
        )}
        {history.length > 0 && (
          <details className="text-xs">
            <summary className="cursor-pointer font-semibold inline-flex items-center gap-1">
              <History className="w-3.5 h-3.5" /> {tx({ vi: 'Lịch sử chiến dịch', en: 'Campaign history', zh: '活动历史' })} ({history.length})
            </summary>
            <ul className="mt-2 space-y-1 tabular-nums">
              {history.map((h) => (
                <li key={h.id} className="flex flex-wrap gap-x-3">
                  <span className={h.passed ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-ink-500'}>{h.passed ? '✓' : '✗'}</span>
                  <span>{new Date(h.createdAt).toLocaleDateString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }))}</span>
                  <span>{h.industryName}</span>
                  <span className="text-ink-500">{h.crisisName}</span>
                  <span>POAS {num(h.avgPoas, 2)}</span>
                  {h.rewardVne > 0 && <span className="text-amber-600 font-bold">+{h.rewardVne} VNE</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
        <TryIt>
          {tx({
            vi: 'Chọn "Siết tracking iOS ATT": Paid Social mất hiệu quả, trình tối ưu dời tiền sang đâu? Chọn "Sàn tăng phí": vì sao ROAS gần như không đổi mà POAS giảm?',
            en: 'Choose "iOS ATT signal loss": Paid Social weakens, so where does the optimiser move money? Choose "marketplace fee hike": why does ROAS barely move while POAS falls?',
            zh: '选择"iOS ATT 信号流失"：付费社交效果变差，优化器把钱挪到哪里？选择"平台涨佣"：为什么 ROAS 几乎不变而 POAS 下降？',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MK_QUIZZES.budget} onPass={onPass} done={done} />
    </div>
  );
};

