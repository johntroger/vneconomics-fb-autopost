/**
 * Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu (/mo-phong/quyet-dinh-nghi-huu/).
 * Dựa trên 8 văn bản pháp lý hiện hành năm 2027:
 * Luật BHXH 41/2024/QH15, NĐ 158/2025, NĐ 159/2025, NĐ 176/2025, NĐ 135/2020,
 * Luật Việc làm 74/2025/QH15, NĐ 28/2015 & NĐ 61/2020.
 */
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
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
      <div className="space-y-6 pb-10">
        {/* 1. Hero Header */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a5f] to-[#0f766e] text-white p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-teal-200 mb-2">
            <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-0.5 rounded-full">
              <Scale className="w-3.5 h-3.5" />
              {tx({ vi: 'Luật BHXH 41/2024/QH15 & Luật Việc làm 74/2025/QH15', en: 'Law 41/2024/QH15 & Law 74/2025/QH15', zh: '2024 社保法 & 2025 就业法' })}
            </span>
            <span className="bg-white/10 px-2.5 py-0.5 rounded-full">
              {tx({ vi: `Cập nhật ${RETIREMENT_UPDATED}`, en: `Updated ${RETIREMENT_UPDATED}`, zh: `更新 ${RETIREMENT_UPDATED}` })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {tx({
              vi: 'Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu',
              en: 'Optimal Retirement Decision Simulator',
              zh: '最优退休决策模拟实验室',
            })}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
            {tx({
              vi: 'Thay đổi 10 thông số về tuổi, lịch sử đóng, khu vực lương, sức khỏe, lãi suất và mức ưu tiên tự do để tìm thời điểm dừng làm việc tối ưu nhất — tích hợp trọn vẹn Cầu nối BHTN 12 tháng, Bẫy pha loãng M_bq, điểm hòa vốn tuổi thọ và 8 văn bản pháp lý gốc.',
              en: 'Adjust 10 parameters across age, contribution history, sector, health, discount rate, and leisure preference to find the optimal stopping age — featuring the 12-month UI bridge, M_bq dilution trap, longevity break-even, and 8 downloadable legal texts.',
              zh: '调节年龄、缴费年限、行业、健康、折现率与闲暇偏好等 10 项参数，测算最优退休时机——完整涵盖 12 个月失业险衔接、M_bq 稀释陷阱、寿命盈亏平衡及 8 份官方法律原文。',
            })}
          </p>

          {/* Key 2027 Statutory Data Strip */}
          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-200 tabular-nums">
            <span>
              {tx({ vi: 'Mức tham chiếu 2027:', en: '2027 Ref. level:', zh: '2027 基准：' })}{' '}
              <strong className="text-white">{fmtMillions(REFERENCE_LEVEL_2027)}</strong>
            </span>
            <span>
              {tx({ vi: 'Trần đóng BHXH (20×):', en: 'SI Cap (20×):', zh: '社保上限 (20×)：' })}{' '}
              <strong className="text-white">{fmtMillions(BHXH_CAP_2027)}</strong>
            </span>
            <span>
              {tx({ vi: 'Trần BHTN Vùng I (5×):', en: 'Region I UI Cap (5×):', zh: '一类区失业金上限：' })}{' '}
              <strong className="text-white">{fmtMillions(5 * REGION_MIN_WAGE_2027[1])}</strong>
            </span>
            <span>
              {tx({ vi: 'Hưu trí xã hội (75t):', en: 'Social pension (75+):', zh: '社会养老金 (75+)：' })}{' '}
              <strong className="text-white">{(SOCIAL_PENSION_MONTHLY / 1e3).toFixed(0)}k/th</strong>
            </span>
          </div>
        </section>

        {/* 2. Bộ chọn 8 Tình huống Giả định (8 Persona Presets) */}
        <section className="rounded-2xl border border-ink-200 bg-paper-50 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0284C7]" />
              <h2 className="text-sm sm:text-base font-bold text-ink-950">
                {tx({
                  vi: 'Chọn nhanh 8 Tình huống Giả định điển hình (hoặc tự nhập số liệu VssID bên dưới)',
                  en: 'Quick-Load 8 Real-World Scenarios (or customize below)',
                  zh: '快速切换 8 大典型情景（或在下方自定义参数）',
                })}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => selectPreset(activePresetId)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950 px-2.5 py-1 rounded-lg border border-ink-200 bg-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tx({ vi: 'Đặt lại tình huống', en: 'Reset scenario', zh: '重置情景' })}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RETIREMENT_PRESETS.map((preset) => {
              const active = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`text-left rounded-xl p-2.5 border transition-all ${
                    active
                      ? 'border-[#0284C7] bg-sky-50/80 shadow-xs ring-1 ring-[#0284C7]/30'
                      : 'border-ink-200 bg-white hover:border-ink-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: preset.badgeColor }}
                    >
                      {preset.code}
                    </span>
                    <span className="text-xs font-bold text-ink-900 truncate">{tx(preset.shortTitle)}</span>
                  </div>
                  <p className="text-[11px] text-ink-600 line-clamp-2 leading-snug">{tx(preset.title)}</p>
                </button>
              );
            })}
          </div>

          {/* Active Scenario Context Box */}
          <div className="rounded-xl bg-white border border-sky-200/80 p-3.5 text-xs space-y-1.5">
            <div className="font-bold text-ink-950 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>
                {activePreset.code}: {tx(activePreset.title)}
              </span>
            </div>
            <p className="text-ink-700 leading-relaxed">{tx(activePreset.story)}</p>
            <p className="text-sky-900 font-medium">
              {tx({ vi: 'Câu hỏi quyết định: ', en: 'Decision question: ', zh: '核心决策问题：' })}
              {tx(activePreset.keyQuestion)}
            </p>
            <p className="text-emerald-800 bg-emerald-50/80 rounded-lg px-2.5 py-1.5">
              <strong>{tx({ vi: 'Gợi ý thử nghiệm: ', en: 'Try this: ', zh: '实验建议：' })}</strong>
              {tx(activePreset.tryTip)}
            </p>
          </div>
        </section>

        {/* 3. Main 2-Column Interactive Lab */}
        <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
          {/* LEFT: 10 Sensitivity Parameters */}
          <aside className="rounded-2xl border border-ink-200 bg-white p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-ink-100 pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-ink-950">
                <Sliders className="w-4 h-4 text-[#0284C7]" />
                <span>{tx({ vi: '10 Thông số Điều chỉnh Mô hình', en: '10 Model Parameters', zh: '10 项模型参数' })}</span>
              </div>
              <span className="text-[11px] font-semibold text-ink-500">
                {tx({ vi: `Tuổi luật định: ${fmtAgeMonths(result.statutory.ageMonths)}`, en: `Stat.: ${fmtAgeMonths(result.statutory.ageMonths)}`, zh: `法定：${fmtAgeMonths(result.statutory.ageMonths)}` })}
              </span>
            </div>

            {/* Tiêu chuẩn tối ưu hóa */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-ink-800 block">
                {tx({ vi: 'Tiêu chuẩn "Tối ưu nhất"', en: 'Optimization Objective', zh: '“最优”衡量标准' })}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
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
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                      input.objective === item.id
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-paper-50 text-ink-700 border-ink-200 hover:bg-ink-100'
                    }`}
                  >
                    {tx(item.label)}
                  </button>
                ))}
              </div>
            </div>

            {/* Nhóm 1: Nhân khẩu & Điều kiện pháp lý */}
            <div className="space-y-2.5 pt-2 border-t border-ink-100">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                {tx({ vi: '1. Hồ sơ & Điều kiện pháp lý', en: '1. Profile & Legal Eligibility', zh: '1. 个人档案与法定条件' })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Giới tính', en: 'Sex', zh: '性别' })}
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {(['m', 'f'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => patch({ sex: s })}
                        className={`py-1 rounded-lg text-xs font-semibold border ${
                          input.sex === s ? 'bg-ink-900 text-white border-ink-900' : 'bg-paper-50 text-ink-700 border-ink-200'
                        }`}
                      >
                        {s === 'm' ? tx({ vi: 'Nam', en: 'Male', zh: '男' }) : tx({ vi: 'Nữ', en: 'Female', zh: '女' })}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Vùng lương tối thiểu', en: 'Min-Wage Region', zh: '最低工资地区' })}
                  </label>
                  <select
                    value={input.region}
                    onChange={(e) => patch({ region: Number(e.target.value) as WageRegion })}
                    className="w-full rounded-lg border border-ink-200 bg-paper-50 px-2 py-1 text-xs font-semibold text-ink-900"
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
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Năm sinh', en: 'Birth Year', zh: '出生年份' })}: <strong>{input.birthYear}</strong>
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
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Tháng sinh', en: 'Birth Month', zh: '出生月份' })}: <strong>T{input.birthMonth}</strong>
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
                <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                  {tx({ vi: 'Khu vực / Loại hình đóng BHXH', en: 'Sector / SI Type', zh: '参保类型/部门' })}
                </label>
                <select
                  value={input.sector}
                  onChange={(e) => patch({ sector: e.target.value as SectorType })}
                  className="w-full rounded-lg border border-ink-200 bg-paper-50 px-2.5 py-1.5 text-xs font-semibold text-ink-900"
                >
                  <option value="private">{tx({ vi: 'Doanh nghiệp Tư nhân (NLĐ đóng 8% + 1% BHTN)', en: 'Private Sector (8% SI + 1% UI)', zh: '私营企业（个人缴 8% 社保 + 1% 失业险）' })}</option>
                  <option value="public">{tx({ vi: 'Khu vực Nhà nước (tính 5–20 năm cuối theo Đ72)', en: 'Public Sector (last 5–20y avg)', zh: '公职部门（按末 5–20 年均薪）' })}</option>
                  <option value="household_declared">{tx({ vi: 'Chủ hộ KD kê khai thuế (tự đóng 22%, bắt buộc 2025)', en: 'Household Biz - Declared (22% self-paid)', zh: '申报个体户（自缴 22%）' })}</option>
                  <option value="voluntary">{tx({ vi: 'BHXH Tự nguyện (22% trừ hỗ trợ NSNN)', en: 'Voluntary SI (22% minus subsidy)', zh: '自愿社保（22% 减国家补贴）' })}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Điều kiện lao động', en: 'Work Condition', zh: '劳动条件' })}
                  </label>
                  <select
                    value={input.workCondition}
                    onChange={(e) => patch({ workCondition: e.target.value as WorkCondition })}
                    className="w-full rounded-lg border border-ink-200 bg-paper-50 px-2 py-1 text-xs font-semibold text-ink-900"
                  >
                    <option value="normal">{tx({ vi: 'Bình thường', en: 'Normal', zh: '正常' })}</option>
                    <option value="hazardous">{tx({ vi: 'NNĐHNH / Vùng ĐBKK (-5t)', en: 'Hazardous (-5y)', zh: '繁重有害 (-5岁)' })}</option>
                    <option value="underground_coal">{tx({ vi: 'Than hầm lò (-10t)', en: 'Coal mining (-10y)', zh: '井下采煤 (-10岁)' })}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                    {tx({ vi: 'Suy giảm KNLĐ (Đ65)', en: 'Disability (Art. 65)', zh: '劳动能力下降' })}
                  </label>
                  <select
                    value={input.disability}
                    onChange={(e) => patch({ disability: e.target.value as DisabilityLevel })}
                    className="w-full rounded-lg border border-ink-200 bg-paper-50 px-2 py-1 text-xs font-semibold text-ink-900"
                  >
                    <option value="none">{tx({ vi: 'Không (<61%)', en: 'None (<61%)', zh: '无 (<61%)' })}</option>
                    <option value="61_80">61% – 80% (-5t)</option>
                    <option value="81_plus">≥ 81% (-10t)</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-ink-800 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={input.joinedBeforeJuly2025}
                  onChange={(e) => patch({ joinedBeforeJuly2025: e.target.checked })}
                  className="rounded border-ink-300 accent-[#0284C7]"
                />
                <span>
                  {tx({
                    vi: 'Bắt đầu đóng BHXH trước 01/07/2025 (còn quyền rút 1 lần Đ70)',
                    en: 'Joined SI before 01/07/2025 (retains lump-sum option)',
                    zh: '2025/07/01 前参保（保留一次性提取权）',
                  })}
                </span>
              </label>
            </div>

            {/* Nhóm 2: Lịch sử đóng & Lương */}
            <div className="space-y-2.5 pt-2 border-t border-ink-100">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                {tx({ vi: '2. Lịch sử đóng BHXH / BHTN & Lương', en: '2. Contribution History & Salary', zh: '2. 缴费历史与薪资' })}
              </div>

              <div>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Số năm đã đóng BHXH', en: 'Years already paid', zh: '已缴社保年限' })}</span>
                  <strong className="tabular-nums text-ink-950">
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
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Tháng BHTN chưa hưởng', en: 'Unused UI months', zh: '未领失业险月数' })}</span>
                  <strong className="tabular-nums text-ink-950">{input.paidUiMonths} {tx({ vi: 'tháng', en: 'm', zh: '月' })}</strong>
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
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Lương bình quân đã đóng (M_bq)', en: 'Current M_bq', zh: '当前平均基数 M_bq' })}</span>
                  <strong className="tabular-nums text-ink-950">{fmtMillions(input.currentMbq)}</strong>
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
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Lương đóng BHXH hiện tại', en: 'Current insured wage', zh: '当前缴费工资' })}</span>
                  <strong className="tabular-nums text-ink-950">{fmtMillions(input.currentInsuredWage)}</strong>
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
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Đóng nối BHXH tự nguyện (nếu nghỉ sớm)', en: 'Voluntary continue income', zh: '早退续缴自愿社保基数' })}</span>
                  <strong className="tabular-nums text-ink-950">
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
                <label className="text-[11px] font-semibold text-ink-700 block mb-1">
                  {tx({ vi: 'Nhóm hỗ trợ NSNN (BHXH tự nguyện — Đ5 NĐ 159)', en: 'State Subsidy Tier (Art. 5 Decree 159)', zh: '自愿社保国家补贴等级' })}
                </label>
                <select
                  value={input.subsidyGroup}
                  onChange={(e) => patch({ subsidyGroup: e.target.value as SubsidyGroup })}
                  className="w-full rounded-lg border border-ink-200 bg-paper-50 px-2 py-1 text-xs font-semibold text-ink-900"
                >
                  <option value="other">{tx({ vi: 'Đối tượng khác (20%)', en: 'Standard (20%)', zh: '其他对象 (20%)' })}</option>
                  <option value="ethnic">{tx({ vi: 'Dân tộc thiểu số (30%)', en: 'Ethnic minority (30%)', zh: '少数民族 (30%)' })}</option>
                  <option value="near_poor">{tx({ vi: 'Hộ cận nghèo (40%, hưu XH 70t)', en: 'Near-poor (40%, 70y social)', zh: '近贫户 (40%, 70岁)' })}</option>
                  <option value="poor_island">{tx({ vi: 'Hộ nghèo / Xã đảo, đặc khu (50%)', en: 'Poor / Island commune (50%)', zh: '贫困户/海岛特区 (50%)' })}</option>
                </select>
              </div>
            </div>

            {/* Nhóm 3: Tham số Kinh tế & Hành vi */}
            <div className="space-y-2.5 pt-2 border-t border-ink-100">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                {tx({ vi: '3. Tham số Kinh tế & Chất lượng sống', en: '3. Economic & Lifestyle Levers', zh: '3. 经济与生活质量参数' })}
              </div>

              <div>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Lãi suất chiết khấu / tự đầu tư thực (r)', en: 'Real discount / return (r)', zh: '实际折现/投资收益率 (r)' })}</span>
                  <strong className="tabular-nums text-ink-950">{input.discountRatePct.toFixed(1)}%/năm</strong>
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
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Tuổi thọ kỳ vọng', en: 'Life expectancy', zh: '预期寿命' })}</span>
                  <strong className="tabular-nums text-ink-950">{input.lifeExpectancy} {tx({ vi: 'tuổi', en: 'yrs', zh: '岁' })}</strong>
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
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-semibold text-ink-700">{tx({ vi: 'Giá trị thời gian tự do / áp lực việc (θ)', en: 'Leisure value / work stress (θ)', zh: '闲暇价值/工作压力 (θ)' })}</span>
                  <strong className="tabular-nums text-ink-950">{fmtMillions(input.leisureValueMonthly)}/th</strong>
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
            </div>
          </aside>

          {/* RIGHT: Optimal Result, Alerts, 2 Charts & Strategy Table */}
          <div className="space-y-5 min-w-0">
            {/* Optimal Decision Card */}
            <section className="rounded-2xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/50 p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    <Award className="w-4 h-4" />
                    {tx({ vi: 'Quyết định Nghỉ hưu Tối ưu Đề xuất', en: 'Recommended Optimal Retirement Decision', zh: '推荐最优退休决策' })}
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-ink-950">{tx(opt.label)}</h2>
                  <p className="text-xs text-ink-600 mt-1">{tx(result.statutory.basis)}</p>
                </div>
                <div className="text-right bg-white rounded-xl border border-emerald-200 px-3.5 py-2 shrink-0">
                  <div className="text-[11px] font-semibold text-ink-500">
                    {tx({ vi: 'Tuổi dừng làm tối ưu (R*)', en: 'Optimal Stop Age (R*)', zh: '最优停工年龄 (R*)' })}
                  </div>
                  <div className="text-xl font-extrabold text-emerald-700 tabular-nums">
                    {fmtAgeMonths(opt.stopAgeMonths)}
                  </div>
                  <div className="text-[11px] text-ink-600 tabular-nums">
                    {tx({ vi: 'Lĩnh hưu từ:', en: 'Claim at:', zh: '起领年龄：' })} <strong>{fmtAgeMonths(opt.claimAgeMonths)}</strong>
                  </div>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-white border border-ink-200 p-3">
                  <div className="text-[11px] font-semibold text-ink-500">
                    {tx({ vi: 'Lương hưu / Trợ cấp tháng', en: 'Monthly Pension / Allow.', zh: '月养老金/补助' })}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-ink-950 tabular-nums mt-0.5">
                    {opt.monthlyPension > 0
                      ? fmtMillions(opt.monthlyPension)
                      : opt.under15MonthlyAllowance > 0
                        ? `${Math.round(opt.under15MonthlyAllowance / 1e3)}k`
                        : tx({ vi: 'Rút 1 lần', en: 'Lump-sum', zh: '一次性' })}
                  </div>
                  <div className="text-[11px] text-ink-500 tabular-nums">
                    {opt.monthlyPension > 0
                      ? `${tx({ vi: 'Tỷ lệ', en: 'Rate', zh: '比例' })} ${(opt.pensionRate * 100).toFixed(1)}%${opt.penaltyRate > 0 ? ` (−${(opt.penaltyRate * 100).toFixed(0)}%)` : ''}`
                      : opt.lumpSumCash > 0
                        ? fmtVndShort(opt.lumpSumCash)
                        : tx({ vi: '+ BHYT miễn phí', en: '+ Free BHYT', zh: '+ 免费医保' })}
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-ink-200 p-3">
                  <div className="text-[11px] font-semibold text-ink-500">
                    {tx({ vi: 'Cầu nối BHTN / Thưởng 1 lần', en: 'UI Bridge / 1-Time Bonus', zh: '失业险衔接/一次性补助' })}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0284C7] tabular-nums mt-0.5">
                    {fmtVndShort(opt.uiBridgeCash + opt.oneTimeRetirementBonus + opt.lumpSumCash)}
                  </div>
                  <div className="text-[11px] text-ink-500 tabular-nums">
                    {opt.uiBridgeMonths > 0
                      ? `${opt.uiBridgeMonths} ${tx({ vi: 'tháng BHTN', en: 'm UI', zh: '个月失业金' })}`
                      : opt.oneTimeRetirementBonus > 0
                        ? tx({ vi: 'Trợ cấp Đ68', en: 'Art. 68 bonus', zh: '第 68 条补助' })
                        : tx({ vi: 'Không có khoản 1 lần', en: 'No lump-sum', zh: '无一次性款' })}
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-ink-200 p-3">
                  <div className="text-[11px] font-semibold text-ink-500">
                    {tx({ vi: 'NPV ròng BHXH + BHTN', en: 'Net SI + UI NPV', zh: '社保+失业险净现值' })}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-emerald-700 tabular-nums mt-0.5">
                    {fmtVndShort(opt.npvSocialSecurity)}
                  </div>
                  <div className="text-[11px] text-ink-500 tabular-nums">
                    {tx({ vi: 'Chiết khấu', en: 'Disc.', zh: '折现' })} {input.discountRatePct}%/năm
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-ink-200 p-3">
                  <div className="text-[11px] font-semibold text-ink-500">
                    {tx({ vi: 'Tuổi hòa vốn (Break-even)', en: 'Break-even Age', zh: '盈亏平衡年龄' })}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-amber-700 tabular-nums mt-0.5">
                    {result.breakEvenAge
                      ? `${result.breakEvenAge} ${tx({ vi: 'tuổi', en: 'yrs', zh: '岁' })}`
                      : tx({ vi: 'Thắng tuyệt đối', en: 'Dominant', zh: '绝对占优' })}
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">
                    {tx({ vi: `Đủ tuổi luật: T${result.statutory.retireMonth}/${result.statutory.retireYear}`, en: `Stat.: ${result.statutory.retireMonth}/${result.statutory.retireYear}`, zh: `法定：${result.statutory.retireYear}/${result.statutory.retireMonth}` })}
                  </div>
                </div>
              </div>

              {opt.legalNotes.length > 0 && (
                <div className="space-y-1 pt-1">
                  {opt.legalNotes.map((n, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-ink-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tx(n)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Smart Legal Kink Alerts */}
            {result.alerts.length > 0 && (
              <section className="space-y-2">
                {result.alerts.map((al) => {
                  const style =
                    al.severity === 'danger'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : al.severity === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-sky-50 border-sky-200 text-sky-950';
                  return (
                    <div key={al.id} className={`rounded-xl border p-3.5 text-xs space-y-1 ${style}`}>
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          {al.severity === 'danger' ? (
                            <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                          )}
                          {tx(al.title)}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/70 shrink-0">
                          {al.legalRef}
                        </span>
                      </div>
                      <p className="leading-relaxed opacity-90">{tx(al.detail)}</p>
                    </div>
                  );
                })}
              </section>
            )}

            {/* Chart 1: Optimization Curve */}
            <section className="rounded-2xl border border-ink-200 bg-white p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#0284C7]" />
                  <h3 className="text-sm sm:text-base font-bold text-ink-950">
                    {tx({
                      vi: 'Biểu đồ 1: Đường cong Tối ưu hóa theo Tuổi dừng làm việc',
                      en: 'Chart 1: Optimization Curve by Stopping Age',
                      zh: '图表 1：按停工年龄的优化曲线',
                    })}
                  </h3>
                </div>
                <span className="text-[11px] text-ink-500">
                  {tx({ vi: 'Trục hoành: Tuổi dừng làm việc • Trục tung: Giá trị quy về hiện tại', en: 'X: Stopping age • Y: Present value', zh: '横轴：停工年龄 • 纵轴：现值' })}
                </span>
              </div>
              <OptimizationCurveChart
                points={result.ageCurve}
                objective={input.objective}
                statutoryAgeYears={result.statutory.ageMonths / 12}
                optimalAgeYears={opt.stopAgeMonths / 12}
              />
            </section>

            {/* Chart 2: Longevity Break-even */}
            <section className="rounded-2xl border border-ink-200 bg-white p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm sm:text-base font-bold text-ink-950">
                    {tx({
                      vi: 'Biểu đồ 2: Tổng tiền mặt thực nhận lũy kế theo Tuổi thọ (50–95 tuổi)',
                      en: 'Chart 2: Cumulative Real Cash Flow by Longevity (Age 50–95)',
                      zh: '图表 2：按寿命累计实得现金流（50–95 岁）',
                    })}
                  </h3>
                </div>
                {result.breakEvenPairLabel && (
                  <span className="text-[11px] font-semibold text-amber-700">
                    {tx(result.breakEvenPairLabel)}
                  </span>
                )}
              </div>
              <LongevityBreakEvenChart
                strategies={result.comparedStrategies}
                breakEvenAge={result.breakEvenAge}
                lifeExpectancy={input.lifeExpectancy}
              />
            </section>

            {/* Comparison Table */}
            <section className="rounded-2xl border border-ink-200 bg-white p-4 sm:p-5 space-y-3 overflow-x-auto">
              <h3 className="text-sm sm:text-base font-bold text-ink-950">
                {tx({
                  vi: 'Bảng So sánh Định lượng các Chiến lược Cạnh tranh',
                  en: 'Quantitative Comparison of Competing Strategies',
                  zh: '各竞争策略定量对比表',
                })}
              </h3>
              <table className="w-full text-xs text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-ink-200 text-ink-500 uppercase text-[10.5px]">
                    <th className="py-2 pr-3">{tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' })}</th>
                    <th className="py-2 px-2 text-right">{tx({ vi: 'Dừng / Lĩnh', en: 'Stop / Claim', zh: '停工 / 起领' })}</th>
                    <th className="py-2 px-2 text-right">{tx({ vi: 'Tỷ lệ / Tháng', en: 'Rate / Month', zh: '比例 / 月领' })}</th>
                    <th className="py-2 px-2 text-right">{tx({ vi: 'BHTN / 1 lần', en: 'UI / Lump-sum', zh: '失业金 / 一次性' })}</th>
                    <th className="py-2 px-2 text-right">{tx({ vi: 'NPV BHXH+BHTN', en: 'SI+UI NPV', zh: '社保净现值' })}</th>
                    <th className="py-2 pl-2 text-right">{tx({ vi: 'Điểm Hữu dụng', en: 'Life Utility', zh: '综合效用' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100 tabular-nums">
                  {result.comparedStrategies.map((s, idx) => (
                    <tr key={s.strategyId} className={idx === 0 ? 'bg-emerald-50/50 font-semibold' : ''}>
                      <td className="py-2.5 pr-3 text-ink-900">
                        {idx === 0 && <span className="text-emerald-700 mr-1">★</span>}
                        {tx(s.label)}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap text-ink-700">
                        {fmtAgeMonths(s.stopAgeMonths)} / {fmtAgeMonths(s.claimAgeMonths)}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap text-ink-900">
                        {s.monthlyPension > 0
                          ? `${(s.pensionRate * 100).toFixed(0)}% • ${fmtMillions(s.monthlyPension)}`
                          : s.under15MonthlyAllowance > 0
                            ? `${Math.round(s.under15MonthlyAllowance / 1e3)}k/th`
                            : '—'}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap text-[#0284C7]">
                        {fmtVndShort(s.uiBridgeCash + s.oneTimeRetirementBonus + s.lumpSumCash - s.buyInCost)}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap text-emerald-700 font-bold">
                        {fmtVndShort(s.npvSocialSecurity)}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap text-ink-950">
                        {fmtVndShort(s.utilityScore)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </div>

        {/* 4. Kho 8 Văn bản Pháp lý Gốc trên Web & Link Nguồn Chính thức */}
        <section id="co-so-phap-ly" className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                <BookOpen className="w-4 h-4" />
                {tx({ vi: 'Thư viện Văn bản Pháp lý Gốc (8 Văn bản)', en: 'Full Legal Documents Library (8 Texts)', zh: '官方法律文本库（8 份原文）' })}
              </div>
              <h2 className="text-lg font-extrabold text-ink-950 mt-0.5">
                {tx({
                  vi: 'Tải toàn văn Pháp lý trên VNEconomics & Dẫn link nguồn Cổng TTĐT Chính phủ',
                  en: 'Download Full Legal Texts on VNEconomics & Official Government Portal Links',
                  zh: '在 VNEconomics 下载完整法律文本并查阅政府门户官方来源',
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
                  className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                    docFilter === tab.id
                      ? 'bg-ink-900 text-white border-ink-900'
                      : 'bg-paper-50 text-ink-700 border-ink-200 hover:bg-ink-100'
                  }`}
                >
                  {tx(tab.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3.5">
            {filteredDocs.map((doc) => (
              <article
                key={doc.id}
                className="rounded-xl border border-ink-200 bg-paper-50/70 p-4 flex flex-col justify-between gap-3 hover:border-[#0284C7]/50 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        doc.category === 'bhxh' ? 'bg-sky-100 text-sky-900' : 'bg-teal-100 text-teal-900'
                      }`}
                    >
                      <FileText className="w-3 h-3" />
                      {doc.code}
                    </span>
                    <span className="text-[11px] text-ink-500 tabular-nums">
                      {tx({ vi: 'Hiệu lực:', en: 'Effective:', zh: '生效：' })} <strong>{doc.effectiveDate}</strong>
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink-950">{tx(doc.title)}</h3>
                  <p className="text-[11px] text-ink-500">
                    {tx(doc.issuer)} • {tx({ vi: 'Ban hành', en: 'Issued', zh: '颁布' })}: {doc.issuedDate}
                  </p>
                  <p className="text-xs text-ink-700 leading-relaxed">{tx(doc.keyProvisions)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ink-200/70">
                  <a
                    href={doc.localUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {tx({ vi: `Tải bản gốc (${doc.fileFormat})`, en: `Download (${doc.fileFormat})`, zh: `下载原文 (${doc.fileFormat})` })}
                  </a>

                  {doc.formsZipUrl && doc.formsLabel && (
                    <a
                      href={doc.formsZipUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-ink-100 border border-ink-300 text-ink-800 text-xs font-semibold transition"
                    >
                      <Archive className="w-3.5 h-3.5 text-amber-600" />
                      {tx(doc.formsLabel)}
                    </a>
                  )}

                  <a
                    href={doc.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0284C7] hover:underline ml-auto"
                  >
                    <span>{doc.officialSourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="text-[11px] text-ink-500 leading-relaxed">
            {tx({
              vi: 'Lưu ý: Công cụ mô phỏng mang tính nghiên cứu – phân tích tài chính & chính sách công theo hệ thống văn bản pháp lý hiện hành tại Việt Nam. Trước khi nộp hồ sơ hưu trí hoặc chấm dứt hợp đồng lao động, người lao động nên kiểm tra số liệu đóng thực tế trên ứng dụng VssID và xác nhận trực tiếp với cơ quan BHXH hoặc Trung tâm Dịch vụ việc làm địa phương.',
              en: 'Disclaimer: This simulator is built for financial & public-policy education based on current Vietnamese statutory formulas. Always verify your actual contribution ledger on VssID and confirm with local Social Insurance / Employment Service authorities before filing.',
              zh: '免责声明：本模拟器基于现行越南法律法规构建，用于个人理财与公共政策研究。正式提交退休或失业申请前，请先通过 VssID 核对实际缴费记录并向当地社保及就业服务中心确认。',
            })}
          </p>
        </section>
      </div>
    </SimSidebarLayout>
  );
};
