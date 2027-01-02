/**
 * La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
 * - Chọn tình huống đơn lẻ đối xứng (Lãi suất tăng/giảm, Vàng tăng/giảm, Lạm phát, Tỷ giá, Chứng khoán, Tín dụng)
 *   hoặc ghép tổ hợp đa tín hiệu tự do + 6 preset thực tế tại Việt Nam.
 * - Cá nhân hóa theo 5 thông số hồ sơ (vốn, quỹ khẩn cấp, nợ vay thả nổi, kỳ hạn, khẩu vị rủi ro).
 * - Hiển thị chuyển dịch tỷ trọng 12 kênh đầu tư Việt Nam + 2 hành động bảng cân đối + chuỗi truyền dẫn lý thuyết.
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
  Sliders,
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
  type SignalLevel,
  type SignalState,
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

export const InvestmentScenarioPage: React.FC = () => {
  useSEO({
    title: tx(SCENARIO_SEO_TITLE),
    description: tx(SCENARIO_SEO_DESC),
    canonicalPath: SCENARIO_BASE,
  });

  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [mode, setMode] = useState<'single' | 'combo'>('single');
  const [activeSingleId, setActiveSingleId] = useState<string>('rate_up');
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
    setRatePhase(ratePhase === 'rising' ? 'falling' : ratePhase === 'falling' ? 'rising' : ratePhase === 'peaking' ? 'trough' : 'peaking');
    setAiAdvice('');
  };

  const applyComboPreset = (presetId: string) => {
    const p = COMBO_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSignals({ ...p.signals });
    setRatePhase(p.ratePhase);
    setAiAdvice('');
    setAiErr('');
  };

  const resetNeutral = () => {
    setSignals({ ...NEUTRAL_SIGNALS });
    setRatePhase('trough');
    setActiveSingleId('');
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
      <div className="space-y-5">
        {/* Hero */}
        <header className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#134e4a] to-[#0e7490] text-white p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 text-teal-100">
              <Compass className="w-3.5 h-3.5" />
              {tx({
                vi: 'La bàn Chiến thuật · 12+2 Kênh Đầu tư Cá nhân VN',
                en: 'Tactical Compass · 12+2 Vietnam Personal Channels',
                zh: '战术罗盘 · 越南 12+2 个人投资渠道',
              })}
            </span>
            <button
              type="button"
              onClick={flipOpposite}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3.5 py-2 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {tx({
                vi: 'Đảo ngược tình huống (Tăng ⇄ Giảm)',
                en: 'Invert Scenario (Up ⇄ Down)',
                zh: '反转情景（上升 ⇄ 下行）',
              })}
            </button>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
            {tx({
              vi: 'Mô phỏng Tình huống Đầu tư Cá nhân',
              en: 'Personal Investment Scenario Simulator',
              zh: '个人投资情景模拟器',
            })}
          </h1>
          <p className="text-sm text-sky-100/95 max-w-3xl leading-relaxed">
            {tx({
              vi: 'Chọn một tình huống thị trường (lãi suất tăng/giảm, vàng tăng/giảm, lạm phát, tỷ giá…) hoặc ghép tổ hợp nhiều tín hiệu cùng lúc để xem nên TĂNG kênh nào, GIẢM kênh nào — cá nhân hóa theo nợ vay, quỹ khẩn cấp và giải thích bằng lý thuyết kinh tế – tài chính.',
              en: 'Pick a single market move (rates, gold, inflation, FX…) or combine multiple signals at once to see which of 12 channels to overweight or underweight — personalized by your debt & emergency fund and grounded in economic theory.',
              zh: '选择单一市场情景（利率、黄金、通胀、汇率等）或自由组合多重信号，立即查看 12 类投资渠道的增减配方向，并结合个人债务、应急基金与经济学理论传导机制解析。',
            })}
          </p>
        </header>

        {/* Tầng 1: Thanh Hồ sơ Cá nhân */}
        <ProfileBar profile={profile} onChange={setProfile} />

        {/* Tầng 2: La bàn Chọn Tình huống (Đơn lẻ / Tổ hợp) */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 p-0.5 bg-paper-100 dark:bg-ink-900">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'single'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                {tx({ vi: 'Chọn Tình huống Đơn lẻ (Đối xứng)', en: 'Single Scenarios (Symmetric)', zh: '单一对称情景' })}
              </button>
              <button
                type="button"
                onClick={() => setMode('combo')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'combo'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {tx({ vi: 'Ghép Tổ hợp Đa tín hiệu', en: 'Multi-Signal Combiner', zh: '多信号自由组合' })}
              </button>
            </div>

            <button
              type="button"
              onClick={resetNeutral}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 dark:text-ink-400 hover:text-[#146EBE]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tx({ vi: 'Về trạng thái Trung lập (SAA)', en: 'Reset to Neutral (SAA)', zh: '恢复中性基准（SAA）' })}
            </button>
          </div>

          {mode === 'single' ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {SINGLE_SCENARIOS.map((sc) => {
                const selected = activeSingleId === sc.id;
                const badgeCls =
                  sc.direction === 'up'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : sc.direction === 'down'
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-amber-700 dark:text-amber-400';
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectSingle(sc.id)}
                    aria-pressed={selected}
                    className={`text-left rounded-xl border p-3 space-y-1 transition-all ${
                      selected
                        ? 'border-[#0e7490] bg-sky-50/80 dark:bg-sky-950/40 ring-1 ring-[#0e7490]'
                        : 'border-paper-300 dark:border-ink-700 hover:border-[#0e7490] bg-paper-50/40 dark:bg-ink-900/30'
                    }`}
                  >
                    <div className={`text-xs font-extrabold leading-snug ${badgeCls}`}>{tx(sc.title)}</div>
                    <p className="text-[11px] text-ink-600 dark:text-ink-400 leading-relaxed">{tx(sc.subtitle)}</p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {/* 6 Preset Tổ hợp Thực tế VN */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  {tx({ vi: '6 Tổ hợp Kịch bản Thực tế tại Việt Nam', en: '6 Real-World Vietnam Macro Combos', zh: '6 个越南实战宏观组合' })}
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {COMBO_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyComboPreset(p.id)}
                      className="text-left rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#0e7490] p-3 space-y-1 bg-paper-50/40 dark:bg-ink-900/30 transition-colors"
                    >
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                        {tx(p.tag)}
                      </span>
                      <div className="text-xs font-bold text-ink-950 dark:text-paper-50">{tx(p.title)}</div>
                      <p className="text-[11px] text-ink-600 dark:text-ink-400 leading-relaxed">{tx(p.desc)}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 6 Thanh gạt tự do */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-paper-200 dark:border-ink-800">
                {SIGNAL_AXES.map((ax) => {
                  const val = signals[ax.key];
                  return (
                    <div key={ax.key} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-ink-400" />
                          {tx(ax.label)}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold tabular-nums px-2 py-0.5 rounded-full ${
                            val > 0
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : val < 0
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-paper-200 text-ink-700 dark:bg-ink-800 dark:text-ink-300'
                          }`}
                        >
                          {tx(ax.levels[val])}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={2}
                        step={1}
                        value={val}
                        onChange={(e) => {
                          const nextVal = Number(e.target.value) as SignalLevel;
                          setSignals((prev) => ({ ...prev, [ax.key]: nextVal }));
                          if (ax.key === 'rate') {
                            setRatePhase(nextVal > 0 ? 'rising' : nextVal < 0 ? 'falling' : 'trough');
                          }
                          setActiveSingleId('');
                        }}
                        className="w-full accent-[#0e7490]"
                        aria-label={tx(ax.label)}
                      />
                      <div className="flex justify-between text-[10px] text-ink-500">
                        <span>{tx(ax.negLabel)}</span>
                        <span>0</span>
                        <span>{tx(ax.posLabel)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pha chu kỳ lãi suất (cho quy tắc khóa kỳ hạn dài) */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="font-bold text-ink-600 dark:text-ink-400">
                  {tx({ vi: 'Vị trí chu kỳ lãi suất:', en: 'Rate-cycle phase:', zh: '利率周期位置：' })}
                </span>
                {(
                  [
                    ['rising', { vi: 'Đang tăng', en: 'Rising', zh: '加息期' }],
                    ['peaking', { vi: 'Đạt đỉnh, sắp hạ', en: 'Peaking (pivot)', zh: '见顶待降' }],
                    ['falling', { vi: 'Đang giảm', en: 'Falling', zh: '降息期' }],
                    ['trough', { vi: 'Vùng đáy thấp', en: 'Low trough', zh: '低位底部' }],
                  ] as const
                ).map(([ph, label]) => (
                  <button
                    key={ph}
                    type="button"
                    onClick={() => setRatePhase(ph)}
                    className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors ${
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
          )}
        </section>

        {/* Chẩn đoán Pha Đồng hồ Đầu tư & Tóm tắt Tăng / Giảm nhanh */}
        <section className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/20 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0e7490] dark:text-sky-300">
                {tx({ vi: 'Chẩn đoán Pha Vĩ mô & Lãi suất thực', en: 'Macro Regime & Real-Rate Diagnosis', zh: '宏观阶段与实际利率诊断' })}
              </div>
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">{tx(result.regime.label)}</h2>
              <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed max-w-3xl">{tx(result.regime.summary)}</p>
            </div>
            <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 px-3.5 py-2 text-right tabular-nums shrink-0">
              <div className="text-[10px] font-bold uppercase text-ink-500">
                {tx({ vi: 'Xung lực Lãi suất thực', en: 'Real-Rate Impulse', zh: '实际利率脉冲' })}
              </div>
              <div className="text-base font-extrabold text-ink-950 dark:text-white">
                Δr_real = {result.regime.realRateDelta > 0 ? `+${result.regime.realRateDelta}` : result.regime.realRateDelta}
              </div>
            </div>
          </div>

          {result.regime.consistencyWarning && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{tx(result.regime.consistencyWarning)}</span>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white dark:bg-ink-950 border border-emerald-200 dark:border-emerald-900 p-3.5 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4" />
                {tx({ vi: 'Ưu tiên TĂNG tỷ trọng', en: 'Top Overweight Shifts', zh: '优先增配方向' })}
              </div>
              {result.topIncreases.length === 0 ? (
                <p className="text-xs text-ink-500">{tx({ vi: 'Giữ cân bằng theo danh mục gốc SAA.', en: 'Hold balanced at your SAA baseline.', zh: '按战略基准保持均衡。' })}</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {result.topIncreases.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-2 tabular-nums">
                      <span className="font-semibold text-ink-900 dark:text-paper-100">{tx(CHANNEL_BY_ID[c.id].name)}</span>
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {fmtPct(c.delta, true)} → {fmtPct(c.targetWeight)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-white dark:bg-ink-950 border border-rose-200 dark:border-rose-900 p-3.5 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-400 inline-flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4" />
                {tx({ vi: 'Nên GIẢM tỷ trọng / Hạn chế', en: 'Top Underweight Shifts', zh: '建议减配 / 回避方向' })}
              </div>
              {result.topDecreases.length === 0 ? (
                <p className="text-xs text-ink-500">{tx({ vi: 'Chưa cần hạ tỷ trọng kênh nào.', en: 'No reductions required right now.', zh: '当前无需减配渠道。' })}</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {result.topDecreases.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-2 tabular-nums">
                      <span className="font-semibold text-ink-900 dark:text-paper-100">{tx(CHANNEL_BY_ID[c.id].name)}</span>
                      <span className="font-extrabold text-rose-700 dark:text-rose-400 shrink-0">
                        {fmtPct(c.delta, true)} → {fmtPct(c.targetWeight)}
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

        {/* Tầng 3: Bản đồ 12 kênh / 4 nhóm */}
        <AllocationMatrix
          channels={result.channels}
          groups={result.groups}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Tầng 4: Chuỗi Truyền dẫn Lý thuyết & Bẫy Hành vi */}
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

        {/* Liên kết chéo trong hệ sinh thái VNEconomics */}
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
