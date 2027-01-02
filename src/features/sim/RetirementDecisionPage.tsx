/**
 * Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu (/mo-phong/quyet-dinh-nghi-huu/).
 * Thiết kế đồng bộ chuẩn VNEconomics (Light/Dark mode, font-serif, bố cục above-the-fold):
 * - Header gọn + nút nhảy nhanh xuống Kho 8 Văn bản Pháp lý gốc
 * - Dải chọn nhanh 8 Tình huống Giả định (1 chạm) kèm tóm tắt có thể thu gọn
 * - Không gian 2 cột cân đối: Trái (Sticky, 2 tab: Điều chỉnh nhanh / Hồ sơ VssID chi tiết) — Phải (Kết quả tối ưu, Cảnh báo Điểm gãy, 2 Biểu đồ tương tác hover & Bảng so sánh)
 * - Kho 8 Văn bản Pháp lý gốc tải trực tiếp (/vbpl/) + Link nguồn Cổng TTĐT Chính phủ
 */
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Info,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sliders,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { SimSidebarLayout } from './SimSidebarLayout.tsx';
import {
  BHXH_CAP_2027,
  REFERENCE_LEVEL_2027,
  REGION_MIN_WAGE_2027,
  RETIREMENT_BASE,
  RETIREMENT_LEGAL_DOCS,
  RETIREMENT_SEO_DESC,
  RETIREMENT_SEO_TITLE,
  RETIREMENT_UPDATED,
  SOCIAL_PENSION_MONTHLY,
  type SubsidyGroup,
  type WageRegion,
  type WorkCondition,
} from './retirement/retirementLegalData.ts';
import {
  runRetirementOptimization,
  type DisabilityLevel,
  type OptimizeObjective,
  type RetirementSimInput,
  type SectorType,
} from './retirement/retirementEngine.ts';
import { RETIREMENT_PRESETS } from './retirement/retirementPresets.ts';
import {
  fmtAgeMonths,
  fmtVndShort,
  LongevityBreakEvenChart,
  OptimizationCurveChart,
} from './retirement/RetirementCharts.tsx';

function fmtMillions(v: number): string {
  return `${(v / 1e6).toFixed(2)} ${tx({ vi: 'tr', en: 'M', zh: '百万' })}`;
}

export const RetirementDecisionPage: React.FC = () => {
  useSEO({
    title: tx(RETIREMENT_SEO_TITLE),
    description: tx(RETIREMENT_SEO_DESC),
    canonicalPath: RETIREMENT_BASE,
  });

  const [activePresetId, setActivePresetId] = useState<string>(RETIREMENT_PRESETS[0].id);
  const [input, setInput] = useState<RetirementSimInput>(() => ({ ...RETIREMENT_PRESETS[0].input }));
  const [controlTab, setControlTab] = useState<'quick' | 'profile'>('quick');
  const [chartTab, setChartTab] = useState<'curve' | 'breakeven' | 'table'>('curve');
  const [showStoryDetail, setShowStoryDetail] = useState(false);
  const [docFilter, setDocFilter] = useState<'all' | 'bhxh' | 'bhtn'>('all');

  const activePreset = useMemo(
    () => RETIREMENT_PRESETS.find((p) => p.id === activePresetId) ?? RETIREMENT_PRESETS[0],
    [activePresetId],
  );

  const selectPreset = (id: string) => {
    const found = RETIREMENT_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setActivePresetId(found.id);
    setInput({ ...found.input });
  };

  const patch = (partial: Partial<RetirementSimInput>) => {
    setInput((prev) => ({ ...prev, ...partial }));
  };

  const result = useMemo(() => runRetirementOptimization(input), [input]);
  const opt = result.optimalByObjective;

  const filteredDocs = useMemo(
    () => (docFilter === 'all' ? RETIREMENT_LEGAL_DOCS : RETIREMENT_LEGAL_DOCS.filter((d) => d.category === docFilter)),
    [docFilter],
  );

  const paidTotalYears = Math.floor((input.paidCompulsoryMonths + input.paidVoluntaryMonths) / 12);
  const paidOddMonths = (input.paidCompulsoryMonths + input.paidVoluntaryMonths) % 12;

  return (
    <SimSidebarLayout activeSlug="quyet-dinh-nghi-huu">
      <div className="space-y-4 pb-10">
        {/* 1. Compact Hero Header (chuẩn InvestmentScenarioPage — dành trọn không gian above-the-fold cho mô phỏng) */}
        <header className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a5f] to-[#0f766e] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-teal-200">
              <span className="inline-flex items-center gap-1">
                <Scale className="w-3.5 h-3.5" />
                {tx({ vi: 'Luật BHXH 41/2024 & Luật Việc làm 74/2025', en: 'SI Law 41/2024 & Employment Law 74/2025', zh: '2024 社保法 & 2025 就业法' })}
              </span>
              <span className="opacity-60">·</span>
              <span>{tx({ vi: `Cập nhật ${RETIREMENT_UPDATED}`, en: `Updated ${RETIREMENT_UPDATED}`, zh: `更新 ${RETIREMENT_UPDATED}` })}</span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
              {tx({
                vi: 'Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu',
                en: 'Optimal Retirement Decision Simulator',
                zh: '最优退休决策模拟实验室',
              })}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#co-so-phap-ly"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3 py-2 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{tx({ vi: '8 Văn bản gốc ↓', en: '8 Legal Texts ↓', zh: '8 份原文 ↓' })}</span>
            </a>
            <button
              type="button"
              onClick={() => selectPreset(activePresetId)}
              title={tx({ vi: 'Đặt lại tình huống', en: 'Reset scenario', zh: '重置情景' })}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tx({ vi: 'Đặt lại', en: 'Reset', zh: '重置' })}</span>
            </button>
          </div>
        </header>

        {/* 2. Dải chọn nhanh 8 Tình huống Giả định gọn gàng + Tóm tắt thu gọn được */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-900 dark:text-paper-100">
              <Sparkles className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-400" />
              <span>{tx({ vi: '8 Tình huống Giả định:', en: '8 Scenarios:', zh: '8 大假设情景：' })}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-500 dark:text-ink-400 tabular-nums">
              <span>{tx({ vi: 'Tham chiếu:', en: 'Ref:', zh: '基准：' })} <strong className="text-ink-900 dark:text-paper-100">{fmtMillions(REFERENCE_LEVEL_2027)}</strong></span>
              <span>{tx({ vi: 'Trần BHXH:', en: 'SI Cap:', zh: '社保上限：' })} <strong className="text-ink-900 dark:text-paper-100">{fmtMillions(BHXH_CAP_2027)}</strong></span>
              <span>{tx({ vi: 'Trần BHTN Vùng I:', en: 'UI Cap R1:', zh: '一类区失业上限：' })} <strong className="text-ink-900 dark:text-paper-100">{fmtMillions(5 * REGION_MIN_WAGE_2027[1])}</strong></span>
              <span>{tx({ vi: 'Hưu XH (75t):', en: 'Social (75+):', zh: '社会养老：' })} <strong className="text-ink-900 dark:text-paper-100">{(SOCIAL_PENSION_MONTHLY / 1e3).toFixed(0)}k</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RETIREMENT_PRESETS.map((preset) => {
              const active = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500 shadow-sm'
                      : 'bg-paper-50 dark:bg-ink-900 text-ink-800 dark:text-ink-200 border-paper-300 dark:border-ink-700 hover:border-[#0284C7]'
                  }`}
                >
                  <span
                    className="text-[10px] font-extrabold text-white px-1.5 py-0.5 rounded-md leading-none"
                    style={{ backgroundColor: preset.badgeColor }}
                  >
                    {preset.code}
                  </span>
                  <span>{tx(preset.shortTitle)}</span>
                </button>
              );
            })}
          </div>

          {/* 1-line compact scenario summary with expandable detail */}
          <div className="rounded-xl bg-paper-100/80 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5 text-ink-800 dark:text-ink-200 leading-snug">
                <Info className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink-950 dark:text-paper-50">{activePreset.code} — {tx(activePreset.title)}:</strong>{' '}
                  {tx(activePreset.keyQuestion)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowStoryDetail((v) => !v)}
                className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0284C7] dark:text-sky-400 shrink-0 hover:underline"
              >
                <span>{showStoryDetail ? tx({ vi: 'Thu gọn', en: 'Less', zh: '收起' }) : tx({ vi: 'Chi tiết', en: 'Details', zh: '详情' })}</span>
                {showStoryDetail ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {showStoryDetail && (
              <div className="mt-2 pt-2 border-t border-paper-200 dark:border-ink-800 space-y-1.5 text-ink-700 dark:text-ink-300">
                <p>{tx(activePreset.story)}</p>
                <p className="text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-2.5 py-1.5">
                  <strong>{tx({ vi: 'Gợi ý thử nghiệm: ', en: 'Try this: ', zh: '实验建议：' })}</strong>
                  {tx(activePreset.tryTip)}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 3. Không gian Mô phỏng 2 Cột (Trái: Sticky 2-Tab Controls | Phải: Kết quả Tối ưu + Biểu đồ tương tác) */}
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          {/* LEFT COLUMN (5/12, Sticky on desktop so sliders & results stay visible together!) */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 space-y-3.5">
            {/* Control Mode Switcher: Quick Levers vs. Full VssID Profile */}
            <div className="grid grid-cols-2 rounded-xl border border-paper-300 dark:border-ink-700 p-0.5 bg-paper-100 dark:bg-ink-900">
              <button
                type="button"
                onClick={() => setControlTab('quick')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  controlTab === 'quick'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                {tx({ vi: 'Điều chỉnh nhanh', en: 'Key Levers', zh: '核心参数' })}
              </button>
              <button
                type="button"
                onClick={() => setControlTab('profile')}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  controlTab === 'profile'
                    ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                    : 'text-ink-600 dark:text-ink-400'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {tx({ vi: 'Hồ sơ VssID & Pháp lý', en: 'VssID & Legal', zh: 'VssID 与法定档案' })}
              </button>
            </div>

            {/* Tiêu chuẩn tối ưu hóa — luôn hiển thị gọn ở đầu cột trái */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  {tx({ vi: 'Tiêu chuẩn Tối ưu', en: 'Optimize For', zh: '优化目标' })}
                </span>
                <span className="font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">
                  {tx({ vi: 'Luật định:', en: 'Statutory:', zh: '法定：' })} {fmtAgeMonths(result.statutory.ageMonths)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'utility', label: { vi: 'Hữu dụng sống', en: 'Life Utility', zh: '综合效用' } },
                    { id: 'npv_ss', label: { vi: 'NPV BHXH+BHTN', en: 'SI+UI NPV', zh: '社保净现值' } },
                    { id: 'npv_total', label: { vi: 'NPV Tổng thu', en: 'Total NPV', zh: '总财富净现值' } },
                  ] as Array<{ id: OptimizeObjective; label: { vi: string; en: string; zh: string } }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => patch({ objective: item.id })}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                      input.objective === item.id
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-paper-50 dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-[#0284C7]'
                    }`}
                  >
                    {tx(item.label)}
                  </button>
                ))}
              </div>
            </div>

            {controlTab === 'quick' ? (
              <div className="space-y-3 pt-2 border-t border-paper-200 dark:border-ink-800">
                {/* 6 Thanh trượt độ nhạy mạnh nhất — vừa khít 1 màn hình */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Số năm đã đóng BHXH', en: 'Years already paid', zh: '已缴社保年限' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">
                      {paidTotalYears} {tx({ vi: 'năm', en: 'y', zh: '年' })} {paidOddMonths} {tx({ vi: 'tháng', en: 'm', zh: '月' })}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={456}
                    step={1}
                    value={input.paidCompulsoryMonths + input.paidVoluntaryMonths}
                    onChange={(e) => {
                      const total = Number(e.target.value);
                      if (input.sector === 'voluntary') {
                        patch({ paidVoluntaryMonths: total, paidCompulsoryMonths: 0 });
                      } else {
                        patch({ paidCompulsoryMonths: total, paidVoluntaryMonths: 0 });
                      }
                    }}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Lương bình quân đã đóng (M_bq)', en: 'Average insured wage', zh: '平均缴费工资' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{fmtMillions(input.currentMbq)}</strong>
                  </div>
                  <input
                    type="range"
                    min={2_000_000}
                    max={BHXH_CAP_2027}
                    step={500_000}
                    value={input.currentMbq}
                    onChange={(e) => patch({ currentMbq: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Lương đóng BHXH hiện tại', en: 'Current insured wage', zh: '当前缴费工资' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{fmtMillions(input.currentInsuredWage)}</strong>
                  </div>
                  <input
                    type="range"
                    min={REFERENCE_LEVEL_2027}
                    max={BHXH_CAP_2027}
                    step={500_000}
                    value={input.currentInsuredWage}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      patch({ currentInsuredWage: v, currentGrossWage: Math.max(v, input.currentGrossWage) });
                    }}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Lãi suất chiết khấu / tự đầu tư thực (r)', en: 'Real discount / return (r)', zh: '实际折现/投资率 (r)' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{input.discountRatePct.toFixed(1)}%/năm</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={input.discountRatePct}
                    onChange={(e) => patch({ discountRatePct: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Tuổi thọ kỳ vọng', en: 'Life expectancy', zh: '预期寿命' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{input.lifeExpectancy} {tx({ vi: 'tuổi', en: 'yrs', zh: '岁' })}</strong>
                  </div>
                  <input
                    type="range"
                    min={65}
                    max={95}
                    step={1}
                    value={input.lifeExpectancy}
                    onChange={(e) => patch({ lifeExpectancy: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-ink-800 dark:text-ink-200">{tx({ vi: 'Giá trị thời gian tự do / áp lực việc (θ)', en: 'Leisure value / stress (θ)', zh: '闲暇价值/压力 (θ)' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{fmtMillions(input.leisureValueMonthly)}/th</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40_000_000}
                    step={1_000_000}
                    value={input.leisureValueMonthly}
                    onChange={(e) => patch({ leisureValueMonthly: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div className="pt-1 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between text-[11px] text-ink-500 dark:text-ink-400">
                  <span>
                    {input.sex === 'm' ? tx({ vi: 'Nam', en: 'Male', zh: '男' }) : tx({ vi: 'Nữ', en: 'Female', zh: '女' })} · T{input.birthMonth}/{input.birthYear} · {tx({ vi: `Vùng ${input.region}`, en: `R${input.region}`, zh: `${input.region}类区` })} · BHTN {input.paidUiMonths}th
                  </span>
                  <button
                    type="button"
                    onClick={() => setControlTab('profile')}
                    className="font-bold text-[#0284C7] dark:text-sky-400 hover:underline"
                  >
                    {tx({ vi: 'Sửa hồ sơ →', en: 'Edit profile →', zh: '修改档案 →' })}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 pt-2 border-t border-paper-200 dark:border-ink-800">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                      {tx({ vi: 'Giới tính', en: 'Sex', zh: '性别' })}
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      {(['m', 'f'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => patch({ sex: s })}
                          className={`py-1 rounded-lg text-xs font-bold border ${
                            input.sex === s
                              ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                              : 'bg-paper-50 dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700'
                          }`}
                        >
                          {s === 'm' ? tx({ vi: 'Nam', en: 'Male', zh: '男' }) : tx({ vi: 'Nữ', en: 'Female', zh: '女' })}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                      {tx({ vi: 'Vùng lương tối thiểu', en: 'Min-Wage Region', zh: '最低工资地区' })}
                    </label>
                    <select
                      value={input.region}
                      onChange={(e) => patch({ region: Number(e.target.value) as WageRegion })}
                      className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-2 py-1 text-xs font-semibold text-ink-900 dark:text-paper-100"
                    >
                      <option value={1}>Vùng I (5,70 tr)</option>
                      <option value={2}>Vùng II (5,07 tr)</option>
                      <option value={3}>Vùng III (4,44 tr)</option>
                      <option value={4}>Vùng IV (3,97 tr)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-0.5">
                      {tx({ vi: 'Năm sinh', en: 'Birth Year', zh: '出生年' })}: <strong>{input.birthYear}</strong>
                    </label>
                    <input
                      type="range"
                      min={1964}
                      max={2002}
                      value={input.birthYear}
                      onChange={(e) => patch({ birthYear: Number(e.target.value) })}
                      className="w-full accent-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-0.5">
                      {tx({ vi: 'Tháng sinh', en: 'Birth Month', zh: '出生月' })}: <strong>T{input.birthMonth}</strong>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={input.birthMonth}
                      onChange={(e) => patch({ birthMonth: Number(e.target.value) })}
                      className="w-full accent-[#0284C7]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                    {tx({ vi: 'Khu vực / Loại hình đóng BHXH', en: 'Sector / SI Type', zh: '参保类型/部门' })}
                  </label>
                  <select
                    value={input.sector}
                    onChange={(e) => patch({ sector: e.target.value as SectorType })}
                    className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-2.5 py-1.5 text-xs font-semibold text-ink-900 dark:text-paper-100"
                  >
                    <option value="private">{tx({ vi: 'Doanh nghiệp Tư nhân (8% BHXH + 1% BHTN)', en: 'Private Sector (8% SI + 1% UI)', zh: '私营企业（8% 社保 + 1% 失业险）' })}</option>
                    <option value="public">{tx({ vi: 'Khu vực Nhà nước (tính 5–20 năm cuối Đ72)', en: 'Public Sector (last 5–20y avg)', zh: '公职部门（末 5–20 年均薪）' })}</option>
                    <option value="household_declared">{tx({ vi: 'Chủ hộ KD kê khai thuế (tự đóng 22%)', en: 'Household Biz - Declared (22%)', zh: '申报个体户（自缴 22%）' })}</option>
                    <option value="voluntary">{tx({ vi: 'BHXH Tự nguyện (22% trừ hỗ trợ NSNN)', en: 'Voluntary SI (22% minus subsidy)', zh: '自愿社保（22% 减补贴）' })}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                      {tx({ vi: 'Điều kiện lao động', en: 'Work Condition', zh: '劳动条件' })}
                    </label>
                    <select
                      value={input.workCondition}
                      onChange={(e) => patch({ workCondition: e.target.value as WorkCondition })}
                      className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-2 py-1 text-xs font-semibold text-ink-900 dark:text-paper-100"
                    >
                      <option value="normal">{tx({ vi: 'Bình thường', en: 'Normal', zh: '正常' })}</option>
                      <option value="hazardous">{tx({ vi: 'NNĐHNH / ĐBKK (-5t)', en: 'Hazardous (-5y)', zh: '繁重有害 (-5岁)' })}</option>
                      <option value="underground_coal">{tx({ vi: 'Than hầm lò (-10t)', en: 'Coal mining (-10y)', zh: '井下采煤 (-10岁)' })}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                      {tx({ vi: 'Suy giảm KNLĐ (Đ65)', en: 'Disability (Art. 65)', zh: '劳动能力下降' })}
                    </label>
                    <select
                      value={input.disability}
                      onChange={(e) => patch({ disability: e.target.value as DisabilityLevel })}
                      className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-2 py-1 text-xs font-semibold text-ink-900 dark:text-paper-100"
                    >
                      <option value="none">{tx({ vi: 'Không (<61%)', en: 'None (<61%)', zh: '无 (<61%)' })}</option>
                      <option value="61_80">61% – 80% (-5t)</option>
                      <option value="81_plus">≥ 81% (-10t)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="font-semibold text-ink-700 dark:text-ink-300">{tx({ vi: 'Tháng BHTN chưa hưởng', en: 'Unused UI months', zh: '未领失业险月数' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">{input.paidUiMonths} {tx({ vi: 'tháng', en: 'm', zh: '月' })}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={240}
                    step={6}
                    value={input.paidUiMonths}
                    onChange={(e) => patch({ paidUiMonths: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="font-semibold text-ink-700 dark:text-ink-300">{tx({ vi: 'Đóng nối BHXH tự nguyện (khi nghỉ sớm)', en: 'Voluntary continue income', zh: '早退续缴自愿社保' })}</span>
                    <strong className="tabular-nums text-ink-950 dark:text-white">
                      {input.voluntaryContinueIncome === 0 ? tx({ vi: 'Không đóng nối', en: 'None', zh: '不续缴' }) : fmtMillions(input.voluntaryContinueIncome)}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30_000_000}
                    step={500_000}
                    value={input.voluntaryContinueIncome}
                    onChange={(e) => patch({ voluntaryContinueIncome: Number(e.target.value) })}
                    className="w-full accent-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-ink-700 dark:text-ink-300 block mb-1">
                    {tx({ vi: 'Nhóm hỗ trợ NSNN (BHXH tự nguyện — Đ5 NĐ 159)', en: 'State Subsidy Tier (Decree 159)', zh: '自愿社保补贴等级' })}
                  </label>
                  <select
                    value={input.subsidyGroup}
                    onChange={(e) => patch({ subsidyGroup: e.target.value as SubsidyGroup })}
                    className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-2 py-1 text-xs font-semibold text-ink-900 dark:text-paper-100"
                  >
                    <option value="other">{tx({ vi: 'Đối tượng khác (20%)', en: 'Standard (20%)', zh: '其他对象 (20%)' })}</option>
                    <option value="ethnic">{tx({ vi: 'Dân tộc thiểu số (30%)', en: 'Ethnic minority (30%)', zh: '少数民族 (30%)' })}</option>
                    <option value="near_poor">{tx({ vi: 'Hộ cận nghèo (40%, hưu XH 70t)', en: 'Near-poor (40%, 70y social)', zh: '近贫户 (40%, 70岁)' })}</option>
                    <option value="poor_island">{tx({ vi: 'Hộ nghèo / Xã đảo, đặc khu (50%)', en: 'Poor / Island commune (50%)', zh: '贫困户/海岛特区 (50%)' })}</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs text-ink-800 dark:text-ink-200 cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    checked={input.joinedBeforeJuly2025}
                    onChange={(e) => patch({ joinedBeforeJuly2025: e.target.checked })}
                    className="rounded border-paper-300 accent-[#0284C7]"
                  />
                  <span>
                    {tx({
                      vi: 'Đóng BHXH trước 01/07/2025 (còn quyền rút 1 lần Đ70)',
                      en: 'Joined before 01/07/2025 (retains lump-sum option)',
                      zh: '2025/07/01 前参保（保留一次性提取权）',
                    })}
                  </span>
                </label>
              </div>
            )}
          </aside>

          {/* RIGHT COLUMN (7/12): Optimal Decision, Smart Alerts & Tabbed Charts/Table */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {/* Optimal Decision Summary Card */}
            <section className="rounded-2xl border-2 border-emerald-500/40 dark:border-emerald-500/30 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/40 dark:from-emerald-950/30 dark:via-ink-950 dark:to-sky-950/20 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                    <Award className="w-3.5 h-3.5" />
                    {tx({ vi: 'Quyết định Nghỉ hưu Tối ưu Đề xuất', en: 'Recommended Optimal Decision', zh: '推荐最优退休决策' })}
                  </div>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 leading-snug">
                    {tx(opt.label)}
                  </h2>
                  <p className="text-[11px] text-ink-600 dark:text-ink-400 mt-0.5">{tx(result.statutory.basis)}</p>
                </div>

                <div className="text-right bg-white dark:bg-ink-900 rounded-xl border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 shrink-0">
                  <div className="text-[10.5px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                    {tx({ vi: 'Tuổi dừng tối ưu (R*)', en: 'Optimal Stop (R*)', zh: '最优停工年龄' })}
                  </div>
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {fmtAgeMonths(opt.stopAgeMonths)}
                  </div>
                  <div className="text-[11px] text-ink-600 dark:text-ink-300 tabular-nums">
                    {tx({ vi: 'Lĩnh hưu:', en: 'Claim:', zh: '起领：' })} <strong>{fmtAgeMonths(opt.claimAgeMonths)}</strong>
                  </div>
                </div>
              </div>

              {/* 4 Compact KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 p-2.5">
                  <div className="text-[10.5px] font-semibold text-ink-500 dark:text-ink-400">
                    {tx({ vi: 'Lương hưu / Tháng', en: 'Monthly Pension', zh: '月养老金' })}
                  </div>
                  <div className="text-base font-extrabold text-ink-950 dark:text-white tabular-nums mt-0.5">
                    {opt.monthlyPension > 0
                      ? fmtMillions(opt.monthlyPension)
                      : opt.under15MonthlyAllowance > 0
                        ? `${Math.round(opt.under15MonthlyAllowance / 1e3)}k`
                        : tx({ vi: 'Rút 1 lần', en: 'Lump-sum', zh: '一次性' })}
                  </div>
                  <div className="text-[10.5px] text-ink-500 dark:text-ink-400 tabular-nums">
                    {opt.monthlyPension > 0
                      ? `${(opt.pensionRate * 100).toFixed(1)}%${opt.penaltyRate > 0 ? ` (−${(opt.penaltyRate * 100).toFixed(0)}%)` : ''}`
                      : opt.lumpSumCash > 0
                        ? fmtVndShort(opt.lumpSumCash)
                        : tx({ vi: '+ BHYT miễn phí', en: '+ Free BHYT', zh: '+ 免费医保' })}
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 p-2.5">
                  <div className="text-[10.5px] font-semibold text-ink-500 dark:text-ink-400">
                    {tx({ vi: 'BHTN / Trợ cấp 1 lần', en: 'UI / 1-Time Bonus', zh: '失业金/一次性' })}
                  </div>
                  <div className="text-base font-extrabold text-[#0284C7] dark:text-sky-400 tabular-nums mt-0.5">
                    {fmtVndShort(opt.uiBridgeCash + opt.oneTimeRetirementBonus + opt.lumpSumCash)}
                  </div>
                  <div className="text-[10.5px] text-ink-500 dark:text-ink-400 tabular-nums">
                    {opt.uiBridgeMonths > 0
                      ? `${opt.uiBridgeMonths} ${tx({ vi: 'tháng BHTN', en: 'm UI', zh: '月失业金' })}`
                      : opt.oneTimeRetirementBonus > 0
                        ? tx({ vi: 'Thưởng Đ68', en: 'Art. 68 bonus', zh: '第 68 条' })
                        : '—'}
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 p-2.5">
                  <div className="text-[10.5px] font-semibold text-ink-500 dark:text-ink-400">
                    {tx({ vi: 'NPV BHXH + BHTN', en: 'SI + UI NPV', zh: '社保+失业净现值' })}
                  </div>
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                    {fmtVndShort(opt.npvSocialSecurity)}
                  </div>
                  <div className="text-[10.5px] text-ink-500 dark:text-ink-400 tabular-nums">
                    r = {input.discountRatePct}%/{tx({ vi: 'năm', en: 'yr', zh: '年' })}
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 p-2.5">
                  <div className="text-[10.5px] font-semibold text-ink-500 dark:text-ink-400">
                    {tx({ vi: 'Tuổi hòa vốn', en: 'Break-even', zh: '盈亏平衡' })}
                  </div>
                  <div className="text-base font-extrabold text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
                    {result.breakEvenAge
                      ? `${result.breakEvenAge} ${tx({ vi: 'tuổi', en: 'yrs', zh: '岁' })}`
                      : tx({ vi: 'Thắng tuyệt đối', en: 'Dominant', zh: '绝对占优' })}
                  </div>
                  <div className="text-[10.5px] text-ink-500 dark:text-ink-400 tabular-nums">
                    {tx({ vi: `Đủ tuổi: T${result.statutory.retireMonth}/${result.statutory.retireYear}`, en: `${result.statutory.retireMonth}/${result.statutory.retireYear}`, zh: `${result.statutory.retireYear}/${result.statutory.retireMonth}` })}
                  </div>
                </div>
              </div>

              {opt.legalNotes.length > 0 && (
                <div className="space-y-1">
                  {opt.legalNotes.map((n, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-ink-700 dark:text-ink-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{tx(n)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Tabbed Visualizations: Đường cong Tối ưu / Hòa vốn Tuổi thọ / Bảng So sánh */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 dark:border-ink-800 pb-2.5">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'curve', icon: TrendingUp, label: { vi: 'Đường cong Tối ưu', en: 'Optimization Curve', zh: '优化曲线' } },
                      { id: 'breakeven', icon: CalendarClock, label: { vi: 'Hòa vốn Tuổi thọ (50–95)', en: 'Longevity Break-even', zh: '寿命盈亏平衡' } },
                      { id: 'table', icon: Scale, label: { vi: 'So sánh 4 Chiến lược', en: 'Compare Strategies', zh: '策略对比表' } },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = chartTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setChartTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          active
                            ? 'bg-[#0f172a] text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'bg-paper-100 dark:bg-ink-900 text-ink-700 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tx(tab.label)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {chartTab === 'curve' && (
                <OptimizationCurveChart
                  points={result.ageCurve}
                  objective={input.objective}
                  statutoryAgeYears={result.statutory.ageMonths / 12}
                  optimalAgeYears={opt.stopAgeMonths / 12}
                />
              )}

              {chartTab === 'breakeven' && (
                <LongevityBreakEvenChart
                  strategies={result.comparedStrategies}
                  breakEvenAge={result.breakEvenAge}
                  lifeExpectancy={input.lifeExpectancy}
                />
              )}

              {chartTab === 'table' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[540px]">
                    <thead>
                      <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-500 dark:text-ink-400 uppercase text-[10.5px]">
                        <th className="py-2 pr-3">{tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' })}</th>
                        <th className="py-2 px-2 text-right">{tx({ vi: 'Dừng / Lĩnh', en: 'Stop / Claim', zh: '停工 / 起领' })}</th>
                        <th className="py-2 px-2 text-right">{tx({ vi: 'Tỷ lệ / Tháng', en: 'Rate / Month', zh: '比例 / 月领' })}</th>
                        <th className="py-2 px-2 text-right">{tx({ vi: 'BHTN / 1 lần', en: 'UI / Lump-sum', zh: '失业金 / 一次' })}</th>
                        <th className="py-2 px-2 text-right">{tx({ vi: 'NPV BHXH', en: 'SI NPV', zh: '社保净现值' })}</th>
                        <th className="py-2 pl-2 text-right">{tx({ vi: 'Hữu dụng', en: 'Utility', zh: '综合效用' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                      {result.comparedStrategies.map((s, idx) => (
                        <tr key={s.strategyId} className={idx === 0 ? 'bg-emerald-50/60 dark:bg-emerald-950/30 font-semibold' : ''}>
                          <td className="py-2.5 pr-3 text-ink-900 dark:text-paper-100">
                            {idx === 0 && <span className="text-emerald-700 dark:text-emerald-400 mr-1">★</span>}
                            {tx(s.label)}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap text-ink-700 dark:text-ink-300">
                            {fmtAgeMonths(s.stopAgeMonths)} / {fmtAgeMonths(s.claimAgeMonths)}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap text-ink-900 dark:text-paper-100">
                            {s.monthlyPension > 0
                              ? `${(s.pensionRate * 100).toFixed(0)}% · ${fmtMillions(s.monthlyPension)}`
                              : s.under15MonthlyAllowance > 0
                                ? `${Math.round(s.under15MonthlyAllowance / 1e3)}k/th`
                                : '—'}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap text-[#0284C7] dark:text-sky-400">
                            {fmtVndShort(s.uiBridgeCash + s.oneTimeRetirementBonus + s.lumpSumCash - s.buyInCost)}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap text-emerald-700 dark:text-emerald-400 font-bold">
                            {fmtVndShort(s.npvSocialSecurity)}
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap text-ink-950 dark:text-white">
                            {fmtVndShort(s.utilityScore)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Smart Legal Kink Alerts */}
            {result.alerts.length > 0 && (
              <section className="space-y-2">
                {result.alerts.map((al) => {
                  const style =
                    al.severity === 'danger'
                      ? 'bg-red-50/90 dark:bg-red-950/30 border-red-200 dark:border-red-800/60 text-red-950 dark:text-red-200'
                      : al.severity === 'warning'
                        ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-200'
                        : 'bg-sky-50/90 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/60 text-sky-950 dark:text-sky-200';
                  return (
                    <div key={al.id} className={`rounded-xl border p-3.5 text-xs space-y-1 ${style}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          {al.severity === 'danger' ? (
                            <ShieldAlert className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                          )}
                          {tx(al.title)}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/30 shrink-0">
                          {al.legalRef}
                        </span>
                      </div>
                      <p className="leading-relaxed opacity-90">{tx(al.detail)}</p>
                    </div>
                  );
                })}
              </section>
            )}
          </div>
        </div>

        {/* 4. Kho 8 Văn bản Pháp lý Gốc trên Web & Link Nguồn Chính thức */}
        <section
          id="co-so-phap-ly"
          className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-5 space-y-4 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                <BookOpen className="w-3.5 h-3.5" />
                {tx({ vi: 'Thư viện Văn bản Pháp lý Gốc (8 Văn bản)', en: 'Full Legal Library (8 Texts)', zh: '官方法律文本库（8 份原文）' })}
              </div>
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50 mt-0.5">
                {tx({
                  vi: 'Tải toàn văn trên VNEconomics & Dẫn link nguồn Cổng TTĐT Chính phủ',
                  en: 'Download Full Texts on VNEconomics & Official Government Portal Links',
                  zh: '在 VNEconomics 下载完整原文并查阅政府门户官方来源',
                })}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              {(
                [
                  { id: 'all', label: { vi: 'Tất cả (8)', en: 'All (8)', zh: '全部 (8)' } },
                  { id: 'bhxh', label: { vi: 'BHXH & Hưu trí (5)', en: 'Social Insurance (5)', zh: '社保与养老 (5)' } },
                  { id: 'bhtn', label: { vi: 'Thất nghiệp (3)', en: 'Unemployment (3)', zh: '失业保险 (3)' } },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDocFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold border transition ${
                    docFilter === tab.id
                      ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                      : 'bg-paper-50 dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-[#0284C7]'
                  }`}
                >
                  {tx(tab.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {filteredDocs.map((doc) => (
              <article
                key={doc.id}
                className="rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50/70 dark:bg-ink-900/60 p-4 flex flex-col justify-between gap-3 hover:border-[#0284C7]/60 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        doc.category === 'bhxh'
                          ? 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300'
                          : 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-300'
                      }`}
                    >
                      <FileText className="w-3 h-3" />
                      {doc.code}
                    </span>
                    <span className="text-[11px] text-ink-500 dark:text-ink-400 tabular-nums">
                      {tx({ vi: 'Hiệu lực:', en: 'Effective:', zh: '生效：' })} <strong className="text-ink-800 dark:text-ink-200">{doc.effectiveDate}</strong>
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50">{tx(doc.title)}</h3>
                  <p className="text-[11px] text-ink-500 dark:text-ink-400">
                    {tx(doc.issuer)} · {tx({ vi: 'Ban hành', en: 'Issued', zh: '颁布' })}: {doc.issuedDate}
                  </p>
                  <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(doc.keyProvisions)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-paper-200 dark:border-ink-800">
                  <a
                    href={doc.localUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {tx({ vi: `Tải bản gốc (${doc.fileFormat})`, en: `Download (${doc.fileFormat})`, zh: `下载原文 (${doc.fileFormat})` })}
                  </a>

                  {doc.formsZipUrl && doc.formsLabel && (
                    <a
                      href={doc.formsZipUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-ink-950 hover:bg-paper-100 dark:hover:bg-ink-800 border border-paper-300 dark:border-ink-700 text-ink-800 dark:text-ink-200 text-xs font-semibold transition"
                    >
                      <Archive className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      {tx(doc.formsLabel)}
                    </a>
                  )}

                  <a
                    href={doc.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline ml-auto"
                  >
                    <span>{doc.officialSourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed">
            {tx({
              vi: 'Lưu ý: Công cụ mô phỏng phục vụ mục đích nghiên cứu – phân tích tài chính & chính sách công theo hệ thống văn bản pháp lý hiện hành tại Việt Nam. Trước khi nộp hồ sơ hưu trí hoặc chấm dứt hợp đồng lao động, người lao động nên đối chiếu số liệu đóng thực tế trên VssID và xác nhận trực tiếp với cơ quan BHXH hoặc Trung tâm Dịch vụ việc làm địa phương.',
              en: 'Disclaimer: Built for financial & public-policy education using current Vietnamese statutory formulas. Always verify your actual contribution ledger on VssID and confirm with local Social Insurance / Employment Service authorities before filing.',
              zh: '免责声明：本模拟器基于现行越南法律法规构建，仅用于财务与公共政策研究。正式提交申请前，请通过 VssID 核对实际缴费记录并向当地社保及就业服务中心确认。',
            })}
          </p>
        </section>
      </div>
    </SimSidebarLayout>
  );
};
