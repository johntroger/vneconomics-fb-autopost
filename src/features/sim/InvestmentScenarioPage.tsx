/**
 * La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
 * Bố cục 2 cột tương tác trực tiếp (Split Compass):
 *  - Trái: Bộ chọn Tình huống theo 6 cặp đối xứng gọn gàng (hoặc Ghép Tổ hợp 5 nấc −2..+2 + 6 Preset VN).
 *  - Phải: Kết quả TĂNG / GIẢM & Chẩn đoán Pha Vĩ mô hiển thị NGAY TRONG MÀN HÌNH ĐẦU TIÊN (above-the-fold).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Bot,
  Compass,
  Layers,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { SimSidebarLayout } from './SimSidebarLayout.tsx';
import {
  CHANNEL_BY_ID,
  COMBO_PRESETS,
  NEUTRAL_SIGNALS,
  SCENARIO_BASE,
  SCENARIO_DISCLAIMER,
  SCENARIO_SEO_DESC,
  SCENARIO_SEO_TITLE,
  SIGNAL_AXES,
  SINGLE_SCENARIOS,
  type RatePhase,
  type SignalKey,
  type SignalLevel,
  type SignalState,
  type Tri,
} from './scenario/scenarioData.ts';
import {
  computeScenarioResult,
  DEFAULT_PROFILE,
  type UserProfile,
} from './scenario/scenarioEngine.ts';
import {
  AllocationMatrix,
  CausalAndBehavioralSection,
  fmtPct,
  PersonalActionsStrip,
  ProfileBar,
  TheoryFoundationsPanel,
} from './scenario/scenarioUi.tsx';

const PROFILE_STORAGE_KEY = 'vne_inv_scenario_profile_v1';

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      debtRate: typeof parsed.debtRate === 'number' && parsed.debtRate >= 5 && parsed.debtRate <= 20 ? parsed.debtRate : DEFAULT_PROFILE.debtRate,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

interface AxisRowSpec {
  axis: SignalKey;
  label: Tri;
  items: Array<{ id: string; short: Tri }>;
}

const PAIRED_AXIS_ROWS: AxisRowSpec[] = [
  {
    axis: 'rate',
    label: { vi: 'Lãi suất', en: 'Interest Rates', zh: '利率' },
    items: [
      { id: 'rate_up', short: { vi: 'Đang tăng ↑', en: 'Rising ↑', zh: '加息 ↑' } },
      { id: 'rate_peak_cut', short: { vi: 'Đạt đỉnh ↘', en: 'Peaking ↘', zh: '见顶 ↘' } },
      { id: 'rate_down', short: { vi: 'Đang giảm ↓', en: 'Falling ↓', zh: '降息 ↓' } },
    ],
  },
  {
    axis: 'gold',
    label: { vi: 'Giá Vàng', en: 'Gold Price', zh: '黄金价格' },
    items: [
      { id: 'gold_up_macro', short: { vi: 'Tăng vĩ mô ↑', en: 'Macro Up ↑', zh: '宏观涨 ↑' } },
      { id: 'gold_up_fomo', short: { vi: 'Nóng FOMO ⚠', en: 'FOMO ⚠', zh: '过热 ⚠' } },
      { id: 'gold_down', short: { vi: 'Giảm sâu ↓', en: 'Falling ↓', zh: '深跌 ↓' } },
    ],
  },
  {
    axis: 'cpi',
    label: { vi: 'Lạm phát (CPI)', en: 'Inflation (CPI)', zh: '通胀（CPI）' },
    items: [
      { id: 'cpi_up', short: { vi: 'Tăng vọt ↑', en: 'Surging ↑', zh: '飙升 ↑' } },
      { id: 'cpi_down', short: { vi: 'Hạ nhiệt ↓', en: 'Cooling ↓', zh: '回落 ↓' } },
    ],
  },
  {
    axis: 'fx',
    label: { vi: 'Tỷ giá USD/VND', en: 'USD/VND FX', zh: '美元/越南盾' },
    items: [
      { id: 'fx_up', short: { vi: 'Căng thẳng ↑', en: 'Stress ↑', zh: '承压 ↑' } },
      { id: 'fx_down', short: { vi: 'Ổn định ↓', en: 'Stable ↓', zh: '企稳 ↓' } },
    ],
  },
  {
    axis: 'equity',
    label: { vi: 'Chứng khoán (P/E)', en: 'Equities (P/E)', zh: '股市估值' },
    items: [
      { id: 'eq_euphoria', short: { vi: 'Hưng phấn ↑', en: 'Euphoric ↑', zh: '狂热 ↑' } },
      { id: 'eq_panic', short: { vi: 'Hoảng loạn ↓', en: 'Panic ↓', zh: '恐慌 ↓' } },
    ],
  },
  {
    axis: 'credit',
    label: { vi: 'Tín dụng BĐS', en: 'Property Credit', zh: '地产信贷' },
    items: [
      { id: 'credit_tight', short: { vi: 'Thắt chặt ↓', en: 'Tight ↓', zh: '收紧 ↓' } },
      { id: 'credit_loose', short: { vi: 'Nới lỏng ↑', en: 'Easing ↑', zh: '宽松 ↑' } },
    ],
  },
];

const SIGNAL_STEPS: SignalLevel[] = [-2, -1, 0, 1, 2];

export const InvestmentScenarioPage: React.FC = () => {
  useSEO({
    title: tx(SCENARIO_SEO_TITLE),
    description: tx(SCENARIO_SEO_DESC),
    canonicalPath: SCENARIO_BASE,
  });

  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [mode, setMode] = useState<'single' | 'combo'>('single');
  const [activeSingleId, setActiveSingleId] = useState<string>('rate_up');
  const [activeComboId, setActiveComboId] = useState<string>('');
  const [signals, setSignals] = useState<SignalState>(() => ({ ...SINGLE_SCENARIOS[0].signals }));
  const [ratePhase, setRatePhase] = useState<RatePhase>(SINGLE_SCENARIOS[0].ratePhase);
  const [viewMode, setViewMode] = useState<'detailed' | 'grouped'>('detailed');

  // Cố vấn AI tùy chọn (BYOK)
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // bỏ qua lỗi bộ nhớ trình duyệt
    }
  }, [profile]);

  const activeSingle = useMemo(
    () => SINGLE_SCENARIOS.find((s) => s.id === activeSingleId) ?? null,
    [activeSingleId],
  );

  const selectSingle = (id: string) => {
    const sc = SINGLE_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    setActiveSingleId(id);
    setActiveComboId('');
    setSignals({ ...sc.signals });
    setRatePhase(sc.ratePhase);
    setAiAdvice('');
    setAiErr('');
  };

  const flipOpposite = () => {
    if (mode === 'single' && activeSingle) {
      selectSingle(activeSingle.pairId);
      return;
    }
    const inverted: SignalState = {
      rate: (-signals.rate) as SignalLevel,
      cpi: (-signals.cpi) as SignalLevel,
      fx: (-signals.fx) as SignalLevel,
      gold: (-signals.gold) as SignalLevel,
      equity: (-signals.equity) as SignalLevel,
      credit: (-signals.credit) as SignalLevel,
    };
    setSignals(inverted);
    setActiveComboId('');
    setRatePhase(ratePhase === 'rising' ? 'falling' : ratePhase === 'falling' ? 'rising' : ratePhase === 'peaking' ? 'trough' : 'peaking');
    setAiAdvice('');
  };

  const applyComboPreset = (presetId: string) => {
    const p = COMBO_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setActiveComboId(presetId);
    setActiveSingleId('');
    setSignals({ ...p.signals });
    setRatePhase(p.ratePhase);
    setAiAdvice('');
    setAiErr('');
  };

  const resetNeutral = () => {
    setSignals({ ...NEUTRAL_SIGNALS });
    setRatePhase('trough');
    setActiveSingleId('');
    setActiveComboId('');
    setAiAdvice('');
  };

  const result = useMemo(
    () => computeScenarioResult(profile, signals, ratePhase),
    [profile, signals, ratePhase],
  );

  const askAI = async () => {
    setAiBusy(true);
    setAiAdvice('');
    setAiErr('');
    try {
      const lang = tx({ vi: 'tiếng Việt', en: 'English', zh: '简体中文' });
      const topUp = result.topIncreases.map((c) => `${CHANNEL_BY_ID[c.id].shortName.en} (${fmtPct(c.targetWeight)}, ${fmtPct(c.delta, true)})`).join('; ');
      const topDown = result.topDecreases.map((c) => `${CHANNEL_BY_ID[c.id].shortName.en} (${fmtPct(c.targetWeight)}, ${fmtPct(c.delta, true)})`).join('; ');
      const prompt = `You are a rigorous personal-finance and macro-allocation educator in Vietnam. Reply in ${lang}, under 220 words, concise numbered points.
Active scenario regime: ${result.regime.label.en}.
Signals (-2 to +2): rate=${signals.rate} (phase=${ratePhase}), cpi=${signals.cpi}, fx=${signals.fx}, gold=${signals.gold}, equity=${signals.equity}, credit=${signals.credit}.
User profile: capital=${profile.capitalTier}, emergency=${profile.emergency}, debt=${profile.debtLevel} (${profile.debtRate}%), horizon=${profile.horizon}, risk=${profile.risk}.
Model top increases: ${topUp || 'none'}. Top decreases: ${topDown || 'none'}.
Debt action active: ${result.debtAction.active ? `${result.debtAction.recommendedShare}% at ${result.debtAction.effectiveDebtRate}%` : 'no'}.
1) Summarize the core economic logic behind this shift in 2 plain sentences.
2) Point out the #1 risk or assumption the user must watch in Vietnam.
3) Give 2 practical execution tips (e.g. laddering, DCA, rebalancing discipline). Do not recommend specific tickers or banks.`;
      const text = await callUserAI({ prompt });
      setAiAdvice(text);
    } catch (e) {
      setAiErr(
        e instanceof Error
          ? e.message
          : tx({
              vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI để dùng nhận xét AI.',
              en: 'Connect your personal AI key in AI Lab to use AI review.',
              zh: '请在 AI 实验室连接个人 AI 密钥以使用点评功能。',
            }),
      );
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <SimSidebarLayout activeSlug="tinh-huong-dau-tu">
      <div className="space-y-4">
        {/* Hero gọn gàng để dành không gian màn hình đầu tiên cho La bàn & Kết quả */}
        <header className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#134e4a] to-[#0e7490] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-200">
              <Compass className="w-3.5 h-3.5" />
              {tx({
                vi: 'La bàn Chiến thuật · 12+2 Kênh Đầu tư Cá nhân VN',
                en: 'Tactical Compass · 12+2 Vietnam Channels',
                zh: '战术罗盘 · 越南 12+2 个人投资渠道',
              })}
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
              {tx({
                vi: 'Mô phỏng Tình huống Đầu tư Cá nhân',
                en: 'Personal Investment Scenario Simulator',
                zh: '个人投资情景模拟器',
              })}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={flipOpposite}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3.5 py-2 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {tx({ vi: 'Đảo ngược (Tăng ⇄ Giảm)', en: 'Invert (Up ⇄ Down)', zh: '反转情景' })}
            </button>
            <button
              type="button"
              onClick={resetNeutral}
              title={tx({ vi: 'Về trung lập (SAA)', en: 'Reset to Neutral (SAA)', zh: '恢复中性基准' })}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tx({ vi: 'Trung lập', en: 'Reset', zh: '重置' })}</span>
            </button>
          </div>
        </header>

        {/* Thanh Hồ sơ Cá nhân gọn 1 dòng (bấm để mở rộng) */}
        <ProfileBar profile={profile} onChange={setProfile} />

        {/* Không gian tương tác chính 2 cột: Trái chọn tình huống — Phải thấy kết quả ngay lập tức! */}
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          {/* Cột Trái (5/12): Bộ Chọn Tình huống */}
          <section className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 space-y-3">
            <div className="grid grid-cols-2 rounded-xl border border-paper-300 dark:border-ink-700 p-0.5 bg-paper-100 dark:bg-ink-900">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'single'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                {tx({ vi: 'Tình huống Đơn lẻ', en: 'Single Scenario', zh: '单一情景' })}
              </button>
              <button
                type="button"
                onClick={() => setMode('combo')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'combo'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {tx({ vi: 'Ghép Tổ hợp', en: 'Multi-Signal', zh: '多信号组合' })}
              </button>
            </div>

            {mode === 'single' ? (
              <div className="space-y-2.5">
                {PAIRED_AXIS_ROWS.map((row) => (
                  <div key={row.axis} className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                      {tx(row.label)}
                    </div>
                    <div className={`grid gap-1.5 ${row.items.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                      {row.items.map((item) => {
                        const selected = activeSingleId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectSingle(item.id)}
                            aria-pressed={selected}
                            className={`px-2 py-2 rounded-lg text-xs font-bold border transition-all text-center leading-tight ${
                              selected
                                ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500 shadow-sm'
                                : 'bg-paper-50/70 dark:bg-ink-900/50 text-ink-800 dark:text-ink-200 border-paper-300 dark:border-ink-700 hover:border-[#0e7490]'
                            }`}
                          >
                            {tx(item.short)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {activeSingle && (
                  <div className="rounded-xl bg-paper-100/80 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 p-2.5 text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                    <strong className="text-ink-950 dark:text-paper-50">{tx(activeSingle.title)}:</strong>{' '}
                    {tx(activeSingle.subtitle)}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {/* 6 Preset Tổ hợp Thực tế VN gọn gàng có trạng thái active rõ ràng */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                    {tx({ vi: 'Chọn nhanh Tổ hợp Thực tế VN', en: 'Vietnam Macro Presets', zh: '越南实战组合预设' })}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COMBO_PRESETS.map((p) => {
                      const active = activeComboId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applyComboPreset(p.id)}
                          aria-pressed={active}
                          className={`text-left rounded-xl border p-2 transition-all space-y-0.5 ${
                            active
                              ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                              : 'bg-paper-50/70 dark:bg-ink-900/50 border-paper-300 dark:border-ink-700 hover:border-[#0e7490]'
                          }`}
                        >
                          <div className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-amber-300 dark:text-slate-800' : 'text-[#0e7490] dark:text-sky-400'}`}>
                            {tx(p.tag)}
                          </div>
                          <div className="text-[11px] font-bold leading-snug line-clamp-2">{tx(p.title)}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6 Trục tín hiệu với 5 nút nấc rõ ràng (−2, −1, 0, +1, +2) thay vì slider gây hiểu nhầm điểm giữa */}
                <div className="space-y-2 pt-2 border-t border-paper-200 dark:border-ink-800">
                  {SIGNAL_AXES.map((ax) => {
                    const val = signals[ax.key];
                    return (
                      <div key={ax.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-ink-900 dark:text-paper-100">{tx(ax.label)}</span>
                          <span className="text-[11px] font-semibold text-[#0e7490] dark:text-sky-300 whitespace-nowrap">
                            {tx(ax.levels[val])}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1">
                          {SIGNAL_STEPS.map((step) => {
                            const selected = val === step;
                            return (
                              <button
                                key={step}
                                type="button"
                                onClick={() => {
                                  setSignals((prev) => ({ ...prev, [ax.key]: step }));
                                  if (ax.key === 'rate') {
                                    setRatePhase(step > 0 ? 'rising' : step < 0 ? 'falling' : 'trough');
                                  }
                                  setActiveSingleId('');
                                  setActiveComboId('');
                                }}
                                aria-pressed={selected}
                                className={`py-1 rounded-md text-[11px] font-bold tabular-nums border transition-colors ${
                                  selected
                                    ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                                    : 'bg-paper-50 dark:bg-ink-900 text-ink-600 dark:text-ink-400 border-paper-300 dark:border-ink-700 hover:border-[#0e7490]'
                                }`}
                              >
                                {step > 0 ? `+${step}` : step}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pha chu kỳ lãi suất */}
                <div className="pt-2 border-t border-paper-200 dark:border-ink-800 space-y-1">
                  <div className="text-[11px] font-bold text-ink-500">
                    {tx({ vi: 'Vị trí chu kỳ lãi suất:', en: 'Rate-cycle phase:', zh: '利率周期位置：' })}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                    {(
                      [
                        ['rising', { vi: 'Đang tăng', en: 'Rising', zh: '加息期' }],
                        ['peaking', { vi: 'Đạt đỉnh', en: 'Peaking', zh: '见顶' }],
                        ['falling', { vi: 'Đang giảm', en: 'Falling', zh: '降息期' }],
                        ['trough', { vi: 'Vùng đáy', en: 'Trough', zh: '低位' }],
                      ] as const
                    ).map(([ph, label]) => (
                      <button
                        key={ph}
                        type="button"
                        onClick={() => setRatePhase(ph)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          ratePhase === ph
                            ? 'bg-[#0e7490] text-white border-[#0e7490]'
                            : 'border-paper-300 dark:border-ink-700 text-ink-700 dark:text-ink-300'
                        }`}
                      >
                        {tx(label)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Cột Phải (7/12): Kết quả Chẩn đoán & Ưu tiên TĂNG / GIẢM ngay lập tức */}
          <div className="lg:col-span-7 space-y-3">
            <section className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/25 p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0e7490] dark:text-sky-300">
                    {tx({ vi: 'Chẩn đoán Pha Vĩ mô', en: 'Macro Regime Diagnosis', zh: '宏观阶段诊断' })}
                  </div>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 leading-snug">
                    {tx(result.regime.label)}
                  </h2>
                </div>
                <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 px-3 py-1.5 text-right tabular-nums shrink-0">
                  <div className="text-[10px] font-bold uppercase text-ink-500">
                    {tx({ vi: 'Lãi suất thực', en: 'Real Rate', zh: '实际利率' })}
                  </div>
                  <div className="text-sm font-extrabold text-ink-950 dark:text-white">
                    Δr = {result.regime.realRateDelta > 0 ? `+${result.regime.realRateDelta}` : result.regime.realRateDelta}
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{tx(result.regime.summary)}</p>

              {result.regime.consistencyWarning && (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{tx(result.regime.consistencyWarning)}</span>
                </div>
              )}

              {/* 2 Cột Trả lời trực diện: NÊN TĂNG vs NÊN GIẢM */}
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-white dark:bg-ink-950 border border-emerald-200 dark:border-emerald-900 p-3.5 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <ArrowUpRight className="w-4 h-4" />
                    {tx({ vi: 'Ưu tiên TĂNG tỷ trọng', en: 'Overweight First', zh: '优先增配' })}
                  </div>
                  {result.topIncreases.length === 0 ? (
                    <p className="text-xs text-ink-500">{tx({ vi: 'Giữ cân bằng theo gốc SAA.', en: 'Hold balanced at SAA.', zh: '按战略基准保持均衡。' })}</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {result.topIncreases.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-2 tabular-nums">
                          <span className="font-semibold text-ink-900 dark:text-paper-100 leading-tight">
                            {tx(CHANNEL_BY_ID[c.id].shortName)}
                          </span>
                          <span className="font-extrabold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                            {fmtPct(c.delta, true)} <span className="text-ink-400 font-normal">→</span> {fmtPct(c.targetWeight)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl bg-white dark:bg-ink-950 border border-rose-200 dark:border-rose-900 p-3.5 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-400 inline-flex items-center gap-1">
                    <ArrowDownRight className="w-4 h-4" />
                    {tx({ vi: 'Nên GIẢM / Hạn chế', en: 'Underweight / Trim', zh: '建议减配 / 回避' })}
                  </div>
                  {result.topDecreases.length === 0 ? (
                    <p className="text-xs text-ink-500">{tx({ vi: 'Chưa cần hạ tỷ trọng kênh nào.', en: 'No reductions needed.', zh: '当前无需减配。' })}</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {result.topDecreases.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-2 tabular-nums">
                          <span className="font-semibold text-ink-900 dark:text-paper-100 leading-tight">
                            {tx(CHANNEL_BY_ID[c.id].shortName)}
                          </span>
                          <span className="font-extrabold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                            {fmtPct(c.delta, true)} <span className="text-ink-400 font-normal">→</span> {fmtPct(c.targetWeight)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>

            {/* Hành động Bảng cân đối #0 (Nợ vay thả nổi & Vốn con người) */}
            <PersonalActionsStrip debtAction={result.debtAction} humanCapitalNote={result.humanCapitalNote} />
          </div>
        </div>

        {/* Bản đồ 12 kênh / 4 nhóm với Thanh Delta phân kỳ */}
        <AllocationMatrix
          channels={result.channels}
          groups={result.groups}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Chuỗi Truyền dẫn Lý thuyết & Bẫy Hành vi (toàn chiều rộng) */}
        <CausalAndBehavioralSection causalChain={result.causalChain} behavioralChecks={result.behavioralChecks} />

        {/* 6 Trụ cột Lý thuyết Học thuật */}
        <TheoryFoundationsPanel />

        {/* Cố vấn AI tùy chọn (BYOK) */}
        <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-base font-bold inline-flex items-center gap-2">
                <Bot className="w-5 h-5 text-violet-600" />
                {tx({ vi: 'Hỏi AI nhận xét kịch bản của bạn', en: 'Ask AI to review your scenario', zh: '让 AI 点评你的情景方案' })}
              </h2>
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({
                  vi: 'Dùng khóa AI cá nhân (BYOK) của bạn. Không bấm thì không có dữ liệu nào rời khỏi trình duyệt.',
                  en: 'Uses your own AI key (BYOK). Nothing leaves your browser unless you click.',
                  zh: '使用您自己的 AI 密钥（BYOK）；不点击则不会向外部发送任何数据。',
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={askAI}
              disabled={aiBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5"
            >
              {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {tx({ vi: 'Nhận xét kịch bản này', en: 'Review this scenario', zh: '点评此情景' })}
            </button>
          </div>
          {aiErr && (
            <p className="text-xs text-amber-800 dark:text-amber-300">
              {aiErr}{' '}
              <Link to="/ai-lab/" className="underline font-bold">
                {tx({ vi: 'Mở Trợ lý AI', en: 'Open AI Lab', zh: '打开 AI 实验室' })}
              </Link>
            </p>
          )}
          {aiAdvice && (
            <div className="rounded-xl bg-white dark:bg-ink-950 border border-violet-200 dark:border-violet-900 p-3.5 text-sm whitespace-pre-wrap leading-relaxed">
              {aiAdvice}
            </div>
          )}
        </section>

        {/* Liên kết chéo */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-paper-50/70 dark:bg-ink-900/50 p-4 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-bold text-ink-700 dark:text-ink-300">
            {tx({ vi: 'Bước tiếp theo trên VNEconomics:', en: 'Next steps on VNEconomics:', zh: 'VNEconomics 下一步工具：' })}
          </span>
          <Link to="/mo-phong/tai-chinh-ca-nhan/" className="px-3 py-1.5 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0e7490]">
            {tx({ vi: 'Tính Quỹ khẩn cấp & Vay mua nhà →', en: 'Emergency Fund & Mortgage Lab →', zh: '应急基金与房贷实验室 →' })}
          </Link>
          <Link to="/mo-phong/san-vi-mo/" className="px-3 py-1.5 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0e7490]">
            {tx({ vi: 'Kiểm định Markowitz & Stress Test →', en: 'Markowitz & Stress Test Lab →', zh: '马科维茨与压力测试 →' })}
          </Link>
          <Link to="/lai-suat-ngan-hang/" className="px-3 py-1.5 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0e7490]">
            {tx({ vi: 'Bảng Lãi suất Ngân hàng →', en: 'Bank Rates Table →', zh: '银行利率表 →' })}
          </Link>
          <Link to="/gia-vang/" className="px-3 py-1.5 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0e7490]">
            {tx({ vi: 'Giá Vàng hôm nay →', en: 'Live Gold Prices →', zh: '今日金价 →' })}
          </Link>
        </section>

        {/* Tuyên bố miễn trừ */}
        <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
          {tx(SCENARIO_DISCLAIMER)}
        </p>
      </div>
    </SimSidebarLayout>
  );
};
