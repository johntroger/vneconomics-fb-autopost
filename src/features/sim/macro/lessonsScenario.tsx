/**
 * Bài 6–7: Kiểm tra sức chịu đựng (giai đoạn lịch sử + mô hình nhân tố) · Kiểm định lại và tái cân bằng.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Flame, History, LineChart as LineIcon, RotateCcw, Save, Sliders } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { spendVnePoints } from '../../game/vneGameService.ts';
import { ASSET_KEYS, ASSET_META, type AssetLevels, type MacroAssetKey } from './macroData.ts';
import { backtestPortfolio, changeBetween, factorImpact, shockReturn, type RebalanceRule } from './macroModels.ts';
import { FACTOR_BETAS, HISTORICAL_EPISODES, HYPO_SCENARIOS, MACRO_QUIZZES, type HistoricalEpisode } from './macroContent.ts';
import type { LessonProps } from './lessonsBasics.tsx';
import { assetName, Explain, fmtNum, fmtVndShort, Formula, LineChart, pct, periodLabel, SectionCard, Seg, Slider, Stat, toneOf, TriQuiz, TryIt } from './macroUi.tsx';

/* ─────────────── Giai đoạn lịch sử ─────────────── */

/** Thay đổi từng tài sản trong một giai đoạn: tính từ dữ liệu nếu có đủ, nếu không dùng số làm tròn. */
export function episodeImpacts(ep: HistoricalEpisode, full: AssetLevels): { impacts: number[]; fromData: boolean } {
  const labels = full.labels;
  let from = -1;
  let to = -1;
  if (full.ppy === 12) {
    from = labels.indexOf(ep.from);
    to = labels.indexOf(ep.to);
  } else if (ep.from.endsWith('-12') && ep.to.endsWith('-12')) {
    from = labels.indexOf(ep.from.slice(0, 4));
    to = labels.indexOf(ep.to.slice(0, 4));
  }
  if (from >= 0 && to > from) {
    const vals = ASSET_KEYS.map((k) => changeBetween(full.levels[k], from, to));
    if (vals.every((v) => v !== null)) return { impacts: vals as number[], fromData: true };
  }
  return { impacts: ASSET_KEYS.map((k) => ep.fallback[k] / 100), fromData: false };
}

interface StressRun {
  id: string;
  name: string;
  capital: number;
  ret: number;
  createdAt: string;
}

const RUNS_KEY = 'vne_macro_stress_runs_v2';

function readRuns(): StressRun[] {
  try {
    const raw = localStorage.getItem(RUNS_KEY);
    const arr = raw ? (JSON.parse(raw) as StressRun[]) : [];
    return Array.isArray(arr) ? arr.slice(0, 10) : [];
  } catch {
    return [];
  }
}

const ImpactTable: React.FC<{ impacts: number[]; w: number[]; capital: number }> = ({ impacts, w, capital }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-xs tabular-nums min-w-[480px]">
      <thead>
        <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
          <th className="py-1.5 font-semibold">{tx({ vi: 'Tài sản', en: 'Asset', zh: '资产' })}</th>
          <th className="py-1.5 text-right font-semibold">{tx({ vi: 'Tỷ trọng', en: 'Weight', zh: '权重' })}</th>
          <th className="py-1.5 text-right font-semibold">{tx({ vi: 'Biến động giá', en: 'Price move', zh: '价格变动' })}</th>
          <th className="py-1.5 text-right font-semibold">{tx({ vi: 'Lời / lỗ', en: 'Gain / loss', zh: '盈亏' })}</th>
        </tr>
      </thead>
      <tbody>
        {ASSET_KEYS.map((k, i) => (
          <tr key={k} className="border-b border-paper-100 dark:border-ink-900">
            <td className="py-1.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ASSET_META[k].color }} />
                {assetName(k)}
              </span>
            </td>
            <td className="py-1.5 text-right">{fmtNum(w[i] * 100, 0)}%</td>
            <td className={`py-1.5 text-right font-bold ${impacts[i] >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{pct(impacts[i], 1, true)}</td>
            <td className={`py-1.5 text-right ${impacts[i] * w[i] >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{fmtVndShort(capital * w[i] * impacts[i])}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ─────────────── Bài 6 ─────────────── */

export const StressLesson: React.FC<LessonProps> = ({ full, w, capital, done, onPass, onSummary, notify }) => {
  // Giai đoạn lịch sử tính trên toàn bộ dữ liệu (không theo khung thời gian đang chọn).
  const [epId, setEpId] = useState(HISTORICAL_EPISODES[0].id);
  const episodes = useMemo(
    () =>
      HISTORICAL_EPISODES.map((ep) => {
        const { impacts, fromData } = episodeImpacts(ep, full);
        return { ep, impacts, fromData, ret: shockReturn(w, impacts) };
      }),
    [full, w],
  );
  const ep = episodes.find((e) => e.ep.id === epId) ?? episodes[0];
  const worst = episodes.reduce((m, e) => (e.ret < m.ret ? e : m), episodes[0]);

  const [scId, setScId] = useState(HYPO_SCENARIOS[0].id);
  const sc = HYPO_SCENARIOS.find((s) => s.id === scId) ?? HYPO_SCENARIOS[0];
  const [rate, setRate] = useState(sc.delta.rate);
  const [cpi, setCpi] = useState(sc.delta.cpi);
  const [fx, setFx] = useState(sc.delta.fx);
  useEffect(() => {
    setRate(sc.delta.rate);
    setCpi(sc.delta.cpi);
    setFx(sc.delta.fx);
  }, [sc]);
  const extra = { rate: rate - sc.delta.rate, cpi: cpi - sc.delta.cpi, fx: fx - sc.delta.fx };
  const hypoImpacts = ASSET_KEYS.map((k: MacroAssetKey) => factorImpact(sc.impacts[k], FACTOR_BETAS[k], extra) / 100);
  const hypoRet = shockReturn(w, hypoImpacts);

  const [runs, setRuns] = useState<StressRun[]>(() => readRuns());
  const saveRun = () => {
    const spend = spendVnePoints(15, `Macro stress test: ${sc.id}`);
    if (!spend.ok) {
      notify(false, spend.message);
      return;
    }
    const rec: StressRun = { id: `r${Date.now()}`, name: tx(sc.title), capital, ret: hypoRet, createdAt: new Date().toISOString() };
    const next = [rec, ...runs].slice(0, 10);
    setRuns(next);
    try {
      localStorage.setItem(RUNS_KEY, JSON.stringify(next));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
    notify(true, tx({ vi: `Đã lưu báo cáo (−15 VNE): ${pct(hypoRet, 1, true)}.`, en: `Report saved (−15 VNE): ${pct(hypoRet, 1, true)}.`, zh: `报告已保存（−15 VNE）：${pct(hypoRet, 1, true)}。` }));
  };

  useEffect(() => {
    onSummary(
      `Historical replays on student portfolio: ${episodes.map((e) => `${e.ep.id} ${pct(e.ret, 1, true)}`).join(', ')}. ` +
        `Hypothetical "${sc.title.en}" with rate ${rate >= 0 ? '+' : ''}${rate}pp, CPI ${cpi >= 0 ? '+' : ''}${cpi}pp, USD/VND ${fx >= 0 ? '+' : ''}${fx}%: portfolio ${pct(hypoRet, 1, true)} (${fmtVndShort(capital * hypoRet)}) over 3 months.`,
    );
  }, [episodes, sc, rate, cpi, fx, hypoRet, capital, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hỏi "nếu điều tệ xảy ra thì sao?" trước khi nó xảy ra', en: 'Ask "what if?" before it happens', zh: '在坏事发生前先问"如果……会怎样？"' })}>
        <p>
          {tx({
            vi: 'Kiểm tra sức chịu đựng (stress test) đặt danh mục vào một cú sốc cụ thể. Có hai cách: phát lại một giai đoạn đã xảy ra, hoặc giả định thay đổi của lãi suất, lạm phát, tỷ giá rồi suy ra tác động qua hệ số nhạy β của từng tài sản (mô hình nhân tố kiểu APT của Ross 1976).',
            en: 'A stress test puts the portfolio through one specific shock. Two ways: replay a period that really happened, or assume moves in rates, inflation and the exchange rate and derive the impact through each asset\'s sensitivity β (an APT-style factor model, Ross 1976).',
            zh: '压力测试让组合经历一次具体冲击。两种做法：重放真实发生过的时期，或假设利率、通胀、汇率变动，再通过各资产的敏感系数 β 推算影响（Ross 1976 的 APT 式因子模型）。',
          })}
        </p>
        <Formula>{'Δrᵢ = rᵢ(kịch bản/scenario) + β_rate·Δrate + β_cpi·ΔCPI + β_fx·ΔFX      R_p = Σ wᵢ·Δrᵢ'}</Formula>
      </Explain>

      <SectionCard icon={<History className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Phát lại 5 giai đoạn có thật', en: 'Replay five real periods', zh: '重放 5 段真实时期' })}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {episodes.map((e) => (
            <button
              key={e.ep.id}
              type="button"
              onClick={() => setEpId(e.ep.id)}
              aria-pressed={e.ep.id === epId}
              className={`text-left rounded-xl border p-3 space-y-1 transition-colors ${e.ep.id === epId ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/30' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
            >
              <span className="block text-[11px] font-bold leading-snug">{tx(e.ep.title)}</span>
              <span className={`block text-lg font-bold tabular-nums ${e.ret >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{pct(e.ret, 1, true)}</span>
              <span className="block text-[10px] text-ink-500">{fmtVndShort(capital * e.ret)}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-700 dark:text-ink-200">{tx(ep.ep.story)}</p>
        <ImpactTable impacts={ep.impacts} w={w} capital={capital} />
        <p className="text-[11px] text-ink-500">
          {ep.fromData
            ? tx({ vi: `Tính từ giá cuối tháng ${periodLabel(ep.ep.from)} đến ${periodLabel(ep.ep.to)}, quy VND.`, en: `Computed from month-end prices ${periodLabel(ep.ep.from)} to ${periodLabel(ep.ep.to)}, in VND.`, zh: `根据 ${periodLabel(ep.ep.from)} 至 ${periodLabel(ep.ep.to)} 的月末价格计算，折合越南盾。` })
            : tx({ vi: 'Số làm tròn từ giá đóng cửa công khai (chưa có dữ liệu tháng cho giai đoạn này).', en: 'Rounded figures from public closing prices (no monthly data for this period yet).', zh: '根据公开收盘价取整（该时期暂无月度数据）。' })}
        </p>
        <TryIt>
          {tx({
            vi: `Giai đoạn tệ nhất với danh mục hiện tại là "${tx(worst.ep.title)}" (${pct(worst.ret, 1, true)}). Thêm 10–20% vàng hoặc USD rồi xem con số này thay đổi thế nào.`,
            en: `The worst period for your current portfolio is "${tx(worst.ep.title)}" (${pct(worst.ret, 1, true)}). Add 10–20% gold or USD and watch it change.`,
            zh: `当前组合表现最差的时期是"${tx(worst.ep.title)}"（${pct(worst.ret, 1, true)}）。加入 10–20% 黄金或美元，看看数字如何变化。`,
          })}
        </TryIt>
      </SectionCard>

      <SectionCard
        icon={<Sliders className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: 'Tự tạo cú sốc vĩ mô (tác động trong 3 tháng)', en: 'Build your own macro shock (3-month impact)', zh: '自建宏观冲击（3 个月影响）' })}
        right={
          <button type="button" onClick={saveRun} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-2.5 py-1.5">
            <Save className="w-3.5 h-3.5" /> {tx({ vi: 'Lưu báo cáo (15 VNE)', en: 'Save report (15 VNE)', zh: '保存报告（15 VNE）' })}
          </button>
        }
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {HYPO_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScId(s.id)}
              aria-pressed={s.id === scId}
              className={`text-left rounded-xl border p-3 space-y-1 ${s.id === scId ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/30' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
            >
              <span className="block text-xs font-bold">{tx(s.title)}</span>
              <span className="block text-[11px] text-ink-600 dark:text-ink-400 leading-snug">{tx(s.story)}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Tinh chỉnh biến số vĩ mô:', en: 'Fine-tune the macro variables:', zh: '微调宏观变量：' })}</span>
          <button
            type="button"
            onClick={() => {
              setRate(sc.delta.rate);
              setCpi(sc.delta.cpi);
              setFx(sc.delta.fx);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-[#146EBE]"
          >
            <RotateCcw className="w-3 h-3" /> {tx({ vi: 'Về mặc định', en: 'Reset', zh: '重置' })}
          </button>
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Lãi suất điều hành', en: 'Policy rate', zh: '政策利率' })} value={rate} min={-3} max={3} step={0.25} onChange={setRate} display={`${rate > 0 ? '+' : ''}${fmtNum(rate, 2)} ${tx({ vi: 'điểm %', en: 'pts', zh: '个百分点' })}`} />
          <Slider label={tx({ vi: 'Lạm phát CPI', en: 'CPI inflation', zh: 'CPI 通胀' })} value={cpi} min={-3} max={6} step={0.25} onChange={setCpi} display={`${cpi > 0 ? '+' : ''}${fmtNum(cpi, 2)} ${tx({ vi: 'điểm %', en: 'pts', zh: '个百分点' })}`} />
          <Slider label={tx({ vi: 'Tỷ giá USD/VND', en: 'USD/VND', zh: '美元/越南盾' })} value={fx} min={-5} max={10} step={0.5} onChange={setFx} display={`${fx > 0 ? '+' : ''}${fmtNum(fx, 1)}%`} hint={tx({ vi: 'dương = VND mất giá', en: 'positive = dong weakens', zh: '正值 = 越南盾贬值' })} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Danh mục thay đổi', en: 'Portfolio change', zh: '组合变动' })} value={pct(hypoRet, 1, true)} tone={toneOf(hypoRet)} />
          <Stat label={tx({ vi: 'Lời / lỗ', en: 'Gain / loss', zh: '盈亏' })} value={fmtVndShort(capital * hypoRet)} tone={toneOf(hypoRet)} />
          <Stat label={tx({ vi: 'Giá trị sau cú sốc', en: 'Value after the shock', zh: '冲击后价值' })} value={fmtVndShort(capital * (1 + hypoRet))} />
        </div>
        <ImpactTable impacts={hypoImpacts} w={w} capital={capital} />
        <details className="text-[11px] text-ink-600 dark:text-ink-400">
          <summary className="cursor-pointer font-semibold">{tx({ vi: 'Hệ số nhạy β đang dùng', en: 'Sensitivities (β) used', zh: '所用敏感系数 β' })}</summary>
          <table className="mt-2 tabular-nums">
            <thead>
              <tr className="text-ink-500">
                <th className="pr-4 text-left" />
                <th className="pr-4 text-right">β {tx({ vi: 'lãi suất', en: 'rate', zh: '利率' })}</th>
                <th className="pr-4 text-right">β CPI</th>
                <th className="text-right">β {tx({ vi: 'tỷ giá', en: 'FX', zh: '汇率' })}</th>
              </tr>
            </thead>
            <tbody>
              {ASSET_KEYS.map((k) => (
                <tr key={k}>
                  <td className="pr-4">{assetName(k)}</td>
                  <td className="pr-4 text-right">{fmtNum(FACTOR_BETAS[k].rate, 2)}</td>
                  <td className="pr-4 text-right">{fmtNum(FACTOR_BETAS[k].cpi, 2)}</td>
                  <td className="text-right">{fmtNum(FACTOR_BETAS[k].fx, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1">
            {tx({
              vi: 'Hệ số viết tay theo hướng tác động được ghi nhận trong nghiên cứu (Chen, Roll & Ross 1986), dùng để minh họa, không phải ước lượng hồi quy.',
              en: 'Hand-set coefficients following the direction of effects documented in research (Chen, Roll & Ross 1986); illustrative, not regression estimates.',
              zh: '系数依据研究记录的影响方向手工设定（Chen、Roll 与 Ross 1986），仅作示意，并非回归估计。',
            })}
          </p>
        </details>
        {runs.length > 0 && (
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-ink-500 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {tx({ vi: 'Báo cáo đã lưu', en: 'Saved reports', zh: '已保存报告' })}
            </p>
            {runs.map((r) => (
              <div key={r.id} className="flex flex-wrap justify-between gap-2 text-[11px] rounded-lg bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-1.5 tabular-nums">
                <span className="font-semibold">{r.name}</span>
                <span className={r.ret >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
                  {pct(r.ret, 1, true)} · {fmtVndShort(r.capital * r.ret)}
                </span>
                <span className="text-ink-500">{new Date(r.createdAt).toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }))}</span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.stress} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

export const BacktestLesson: React.FC<LessonProps> = ({ a, w, capital, done, onPass, onSummary }) => {
  const monthly = a.ppy === 12;
  const [rule, setRule] = useState<RebalanceRule>(monthly ? 'quarterly' : 'annual');
  const [costBps, setCostBps] = useState(20);
  const cost = costBps / 10000;
  const lang = tx({ vi: 'vi', en: 'en', zh: 'zh' });
  const vec = (m: Partial<Record<MacroAssetKey, number>>) => ASSET_KEYS.map((k) => m[k] ?? 0);
  const strategies = useMemo(
    () => [
      { id: 'you', name: tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' }), color: '#DC2626', w },
      { id: 'dep', name: tx({ vi: '100% tiết kiệm', en: '100% deposits', zh: '100% 存款' }), color: ASSET_META.dep.color, w: vec({ dep: 1 }) },
      { id: 'vn', name: tx({ vi: '100% VN-Index', en: '100% VN-Index', zh: '100% VN 指数' }), color: ASSET_META.vn.color, w: vec({ vn: 1 }) },
      { id: '6040', name: tx({ vi: '60% VN-Index + 40% tiết kiệm', en: '60% VN-Index + 40% deposits', zh: '60% VN 指数 + 40% 存款' }), color: '#6366F1', w: vec({ vn: 0.6, dep: 0.4 }) },
      { id: 'gold', name: tx({ vi: '100% vàng', en: '100% gold', zh: '100% 黄金' }), color: ASSET_META.gold.color, w: vec({ gold: 1 }) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, lang],
  );
  const results = useMemo(() => strategies.map((s) => ({ ...s, r: backtestPortfolio(a.R, s.w, a.ppy, rule, a.rfAnn, { costPct: cost }) })), [strategies, a.R, a.ppy, a.rfAnn, rule, cost]);
  const rules: { id: RebalanceRule; label: string }[] = useMemo(() => [
    { id: 'none', label: tx({ vi: 'Mua rồi để yên', en: 'Buy and hold', zh: '买入持有' }) },
    ...(monthly
      ? [
          { id: 'monthly' as RebalanceRule, label: tx({ vi: 'Hằng tháng', en: 'Monthly', zh: '每月' }) },
          { id: 'quarterly' as RebalanceRule, label: tx({ vi: 'Hằng quý', en: 'Quarterly', zh: '每季' }) },
        ]
      : []),
    { id: 'annual', label: tx({ vi: 'Hằng năm', en: 'Yearly', zh: '每年' }) },
    { id: 'band', label: tx({ vi: 'Khi lệch quá 5 điểm %', en: 'When off by 5 pts', zh: '偏离超过 5 个百分点时' }) },
  ], [monthly, lang]);
  const ruleCompare = useMemo(() => rules.map((r) => ({ ...r, res: backtestPortfolio(a.R, w, a.ppy, r.id, a.rfAnn, { costPct: cost }) })), [rules, a.R, w, a.ppy, a.rfAnn, cost]);
  const n = a.labels.length;
  const xFmt = (v: number) => periodLabel(a.labels[Math.max(0, Math.min(n - 1, Math.round(v)))] ?? '');
  const mine = results[0].r;

  useEffect(() => {
    onSummary(
      `Backtest ${a.labels[0]}–${a.labels[n - 1]}, rule ${rule}, cost ${costBps}bp per trade. ` +
        results.map((x) => `${x.id}: CAGR ${pct(x.r.cagr)}, vol ${pct(x.r.vol)}, Sharpe ${fmtNum(x.r.sharpe, 2)}, maxDD ${pct(x.r.maxDd)}`).join('; ') +
        `. Rules for student portfolio: ${ruleCompare.map((r) => `${r.id} CAGR ${pct(r.res.cagr)} maxDD ${pct(r.res.maxDd)} (${r.res.rebalances} rebalances)`).join('; ')}.`,
    );
  }, [a.labels, n, rule, costBps, results, ruleCompare, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Nếu bạn đã giữ danh mục này từ đầu giai đoạn', en: 'If you had held this portfolio from the start', zh: '若你从期初就持有这个组合' })}>
        <p>
          {tx({
            vi: 'Kiểm định lại (backtest) chạy danh mục qua giá thật trong quá khứ. Theo thời gian, tài sản tăng mạnh sẽ chiếm tỷ trọng lớn hơn và đẩy rủi ro lên; tái cân bằng đưa tỷ trọng về mục tiêu bằng cách bán bớt phần đã tăng, mua thêm phần đã giảm, mỗi lần mất phí giao dịch.',
            en: 'A backtest runs the portfolio through real past prices. Over time the winners grow into a bigger share and push risk up; rebalancing restores the target by trimming winners and topping up losers, paying a trading cost each time.',
            zh: '回测让组合经历过去的真实价格。随着时间推移，上涨资产占比变大、推高风险；再平衡通过卖出涨多的、买入跌多的恢复目标权重，每次都需支付交易成本。',
          })}
        </p>
      </Explain>

      <SectionCard
        icon={<LineIcon className="w-5 h-5 text-[#146EBE]" />}
        title={tx({ vi: `${fmtVndShort(capital)} lớn lên thế nào`, en: `How ${fmtVndShort(capital)} would have grown`, zh: `${fmtVndShort(capital)} 的增长轨迹` })}
        right={<Seg size="xs" value={rule} onChange={setRule} options={rules} />}
      >
        <LineChart
          series={results.map((x) => ({ points: x.r.equity.map((v, i) => [i, v * capital] as [number, number]), color: x.color, label: x.name, width: x.id === 'you' ? 3 : 1.8, dashed: x.id === 'dep' }))}
          xFmt={xFmt}
          yFmt={(v) => fmtVndShort(v)}
          height={260}
          ariaLabel={tx({ vi: 'Đường giá trị danh mục', en: 'Portfolio value curves', zh: '组合价值曲线' })}
        />
        <div className="w-full sm:w-72">
          <Slider label={tx({ vi: 'Phí mỗi lần mua bán', en: 'Cost per trade', zh: '每次交易成本' })} value={costBps} min={0} max={100} step={5} onChange={setCostBps} display={`${fmtNum(costBps / 100, 2)}%`} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums min-w-[560px]">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 font-semibold">{tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Giá trị cuối', en: 'Final value', zh: '期末价值' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Lợi suất kép/năm', en: 'CAGR', zh: '年复合收益' })}</th>
                <th className="py-2 text-right font-semibold">σ</th>
                <th className="py-2 text-right font-semibold">Sharpe</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Sụt giảm lớn nhất', en: 'Max drawdown', zh: '最大回撤' })}</th>
              </tr>
            </thead>
            <tbody>
              {results.map((x) => (
                <tr key={x.id} className={`border-b border-paper-100 dark:border-ink-900 ${x.id === 'you' ? 'font-bold' : ''}`}>
                  <td className="py-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ background: x.color }} />
                      {x.name}
                    </span>
                  </td>
                  <td className="py-2 text-right">{fmtVndShort(x.r.equity[x.r.equity.length - 1] * capital)}</td>
                  <td className={`py-2 text-right ${x.r.cagr >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{pct(x.r.cagr)}</td>
                  <td className="py-2 text-right">{pct(x.r.vol)}</td>
                  <td className="py-2 text-right">{fmtNum(x.r.sharpe, 2)}</td>
                  <td className="py-2 text-right text-red-700 dark:text-red-400">{pct(x.r.maxDd, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard icon={<RotateCcw className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Danh mục của bạn với từng quy tắc tái cân bằng', en: 'Your portfolio under each rebalancing rule', zh: '你的组合在各再平衡规则下的表现' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums min-w-[520px]">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 font-semibold">{tx({ vi: 'Quy tắc', en: 'Rule', zh: '规则' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Lợi suất kép/năm', en: 'CAGR', zh: '年复合收益' })}</th>
                <th className="py-2 text-right font-semibold">σ</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Sụt giảm lớn nhất', en: 'Max drawdown', zh: '最大回撤' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Số lần cân bằng', en: 'Rebalances', zh: '再平衡次数' })}</th>
                <th className="py-2 text-right font-semibold">{tx({ vi: 'Doanh số giao dịch', en: 'Turnover', zh: '换手' })}</th>
              </tr>
            </thead>
            <tbody>
              {ruleCompare.map((r) => (
                <tr key={r.id} className={`border-b border-paper-100 dark:border-ink-900 ${r.id === rule ? 'bg-sky-50 dark:bg-sky-950/30 font-bold' : ''}`}>
                  <td className="py-2">{r.label}</td>
                  <td className="py-2 text-right">{pct(r.res.cagr)}</td>
                  <td className="py-2 text-right">{pct(r.res.vol)}</td>
                  <td className="py-2 text-right text-red-700 dark:text-red-400">{pct(r.res.maxDd, 0)}</td>
                  <td className="py-2 text-right">{r.res.rebalances}</td>
                  <td className="py-2 text-right">{fmtNum(r.res.turnover * 100, 0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rule === 'none' && (
          <p className="text-xs text-ink-600 dark:text-ink-300">
            {tx({ vi: 'Tỷ trọng cuối kỳ nếu để yên:', en: 'Weights at the end if left alone:', zh: '若不调整，期末权重：' })}{' '}
            {ASSET_KEYS.map((k, i) => `${assetName(k)} ${fmtNum(mine.finalWeights[i] * 100, 0)}%`).join(' · ')}
          </p>
        )}
        <TryIt>
          {tx({
            vi: 'So "Mua rồi để yên" với "Hằng quý": để yên thường lời hơn khi một tài sản tăng mạnh liên tục, nhưng tỷ trọng trôi xa mục tiêu và sụt giảm sâu hơn. Tăng phí lên 0,5% để thấy cân bằng quá dày ăn mòn lợi suất ra sao.',
            en: 'Compare "Buy and hold" with "Quarterly": holding often wins when one asset trends up for years, but weights drift far from target and drawdowns deepen. Raise the cost to 0.5% to see how frequent rebalancing erodes returns.',
            zh: '比较"买入持有"与"每季"：某资产持续上涨时持有往往收益更高，但权重偏离目标、回撤更深。把成本提高到 0.5%，看看频繁再平衡如何侵蚀收益。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MACRO_QUIZZES.backtest} onPass={onPass} done={done} />
    </div>
  );
};
