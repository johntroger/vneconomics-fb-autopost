/**
 * Các thành phần giao diện chuyên biệt cho La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
 * Thiết kế tối ưu khả năng quét nhanh:
 *  - Thanh Hồ sơ Cá nhân gọn 1 dòng (mở rộng khi cần chỉnh).
 *  - Bản đồ 12 kênh với thanh Delta phân kỳ đối xứng (trái = giảm, phải = tăng) + vạch mốc SAA rõ ràng.
 *  - Chuỗi truyền dẫn nhân quả & Bẫy hành vi dàn toàn chiều rộng để tránh cột hẹp bị bóp chữ.
 */
import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Lock,
  Minus,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CHANNEL_BY_ID, CHANNEL_GROUPS, THEORY_PILLARS, type ChannelGroupId } from './scenarioData.ts';
import {
  DEFAULT_PROFILE,
  type ActionVerdict,
  type BehavioralComparison,
  type CapitalTier,
  type CausalStep,
  type ChannelResult,
  type DebtAction,
  type DebtLevel,
  type EmergencyLevel,
  type GroupSummary,
  type HorizonLevel,
  type HumanCapitalNote,
  type RiskProfile,
  type UserProfile,
} from './scenarioEngine.ts';

/* ─────────────── Helpers ─────────────── */

export function fmtPct(v: number, signed = false): string {
  const s = v.toFixed(1).replace('.', ',');
  if (signed && v > 0) return `+${s}%`;
  return `${s}%`;
}

function verdictMeta(v: ActionVerdict) {
  switch (v) {
    case 'strong_increase':
      return {
        label: tx({ vi: 'Tăng mạnh', en: 'Strong +', zh: '大幅增配' }),
        cls: 'bg-emerald-600 text-white',
        icon: ArrowUpRight,
      };
    case 'increase':
      return {
        label: tx({ vi: 'Tăng', en: 'Add', zh: '增配' }),
        cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
        icon: TrendingUp,
      };
    case 'strong_decrease':
      return {
        label: tx({ vi: 'Giảm mạnh', en: 'Strong −', zh: '大幅减配' }),
        cls: 'bg-rose-600 text-white',
        icon: ArrowDownRight,
      };
    case 'decrease':
      return {
        label: tx({ vi: 'Giảm', en: 'Trim', zh: '减配' }),
        cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300',
        icon: TrendingDown,
      };
    default:
      return {
        label: tx({ vi: 'Giữ', en: 'Hold', zh: '维持' }),
        cls: 'bg-paper-200 text-ink-700 dark:bg-ink-800 dark:text-ink-300',
        icon: Minus,
      };
  }
}

/* ─────────────── 1. Thanh Hồ sơ Cá nhân (Gọn 1 dòng, mở rộng khi bấm) ─────────────── */

interface PillOption<T extends string> {
  value: T;
  label: string;
}

function SegGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: PillOption<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">{label}</div>
      <div className="grid grid-cols-3 gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors border text-center whitespace-nowrap ${
              value === o.value
                ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                : 'bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-[#0e7490]'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export const ProfileBar: React.FC<{
  profile: UserProfile;
  onChange: (next: UserProfile) => void;
}> = ({ profile, onChange }) => {
  const [expanded, setExpanded] = useState(false);

  const isDefault =
    profile.risk === DEFAULT_PROFILE.risk &&
    profile.capitalTier === DEFAULT_PROFILE.capitalTier &&
    profile.emergency === DEFAULT_PROFILE.emergency &&
    profile.debtLevel === DEFAULT_PROFILE.debtLevel &&
    profile.horizon === DEFAULT_PROFILE.horizon;

  const capitalLabel =
    profile.capitalTier === 'small'
      ? tx({ vi: 'Vốn <100tr', en: '<100M VND', zh: '<1亿' })
      : profile.capitalTier === 'mid'
        ? tx({ vi: 'Vốn 100tr–1 tỷ', en: '100M–1B', zh: '1–10亿' })
        : tx({ vi: 'Vốn >1 tỷ', en: '>1B VND', zh: '>10亿' });

  const emergencyLabel =
    profile.emergency === 'low'
      ? tx({ vi: 'Quỹ KC <3T ⚠', en: 'EF <3m ⚠', zh: '应急<3月 ⚠' })
      : profile.emergency === 'mid'
        ? tx({ vi: 'Quỹ KC 3–6T', en: 'EF 3–6m', zh: '应急3–6月' })
        : tx({ vi: 'Quỹ KC >6T', en: 'EF >6m', zh: '应急>6月' });

  const debtLabel =
    profile.debtLevel === 'none'
      ? tx({ vi: 'Không nợ', en: 'No debt', zh: '无负债' })
      : profile.debtLevel === 'moderate'
        ? tx({ vi: `Nợ vừa (${profile.debtRate}%)`, en: `Mod debt (${profile.debtRate}%)`, zh: `适中负债(${profile.debtRate}%)` })
        : tx({ vi: `Nợ cao (${profile.debtRate}%) ⚠`, en: `High debt (${profile.debtRate}%) ⚠`, zh: `高负债(${profile.debtRate}%) ⚠` });

  const horizonLabel =
    profile.horizon === 'short'
      ? tx({ vi: '<1 năm', en: '<1 yr', zh: '<1年' })
      : profile.horizon === 'medium'
        ? tx({ vi: '1–3 năm', en: '1–3 yrs', zh: '1–3年' })
        : tx({ vi: '>5 năm', en: '>5 yrs', zh: '>5年' });

  const riskLabel =
    profile.risk === 'conservative'
      ? tx({ vi: 'Thận trọng', en: 'Conservative', zh: '稳健' })
      : profile.risk === 'balanced'
        ? tx({ vi: 'Cân bằng', en: 'Balanced', zh: '平衡' })
        : tx({ vi: 'Tăng trưởng', en: 'Growth', zh: '成长' });

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 overflow-hidden">
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-paper-50/70 dark:bg-ink-900/50">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink-900 dark:text-paper-100 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0e7490] dark:text-sky-400" />
            {tx({ vi: 'Hồ sơ:', en: 'Profile:', zh: '档案：' })}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold text-ink-700 dark:text-ink-200">
            {capitalLabel}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border font-semibold ${
              profile.emergency === 'low'
                ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300'
                : 'bg-white dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-ink-200'
            }`}
          >
            {emergencyLabel}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border font-semibold ${
              profile.debtLevel === 'high'
                ? 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300'
                : 'bg-white dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-ink-200'
            }`}
          >
            {debtLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 font-semibold text-ink-700 dark:text-ink-200">
            {horizonLabel} · {riskLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {!isDefault && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_PROFILE })}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-[#0e7490]"
            >
              <RotateCcw className="w-3 h-3" />
              {tx({ vi: 'Mặc định', en: 'Reset', zh: '重置' })}
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 hover:border-[#0e7490] px-2.5 py-1 text-xs font-bold text-[#0e7490] dark:text-sky-300 transition-colors"
          >
            {expanded
              ? tx({ vi: 'Thu gọn', en: 'Done', zh: '收起' })
              : tx({ vi: 'Tùy chỉnh hồ sơ', en: 'Edit profile', zh: '调整档案' })}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 border-t border-paper-200 dark:border-ink-800 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SegGroup<CapitalTier>
            label={tx({ vi: 'Quy mô vốn đầu tư', en: 'Investable capital', zh: '可投资本金' })}
            value={profile.capitalTier}
            onChange={(capitalTier) => onChange({ ...profile, capitalTier })}
            options={[
              { value: 'small', label: tx({ vi: '< 100tr', en: '< 100M', zh: '< 1 亿' }) },
              { value: 'mid', label: tx({ vi: '100tr–1 tỷ', en: '100M–1B', zh: '1–10 亿' }) },
              { value: 'large', label: tx({ vi: '> 1 tỷ', en: '> 1B', zh: '> 10 亿' }) },
            ]}
          />

          <SegGroup<EmergencyLevel>
            label={tx({ vi: 'Quỹ khẩn cấp hiện có', en: 'Emergency fund', zh: '应急基金' })}
            value={profile.emergency}
            onChange={(emergency) => onChange({ ...profile, emergency })}
            options={[
              { value: 'low', label: tx({ vi: '< 3 tháng', en: '< 3 mos', zh: '< 3 月' }) },
              { value: 'mid', label: tx({ vi: '3–6 tháng', en: '3–6 mos', zh: '3–6 月' }) },
              { value: 'high', label: tx({ vi: '> 6 tháng', en: '> 6 mos', zh: '> 6 月' }) },
            ]}
          />

          <SegGroup<HorizonLevel>
            label={tx({ vi: 'Kỳ hạn vốn', en: 'Horizon', zh: '投资期限' })}
            value={profile.horizon}
            onChange={(horizon) => onChange({ ...profile, horizon })}
            options={[
              { value: 'short', label: tx({ vi: '< 1 năm', en: '< 1 yr', zh: '< 1 年' }) },
              { value: 'medium', label: tx({ vi: '1–3 năm', en: '1–3 yrs', zh: '1–3 年' }) },
              { value: 'long', label: tx({ vi: '> 5 năm', en: '> 5 yrs', zh: '> 5 年' }) },
            ]}
          />

          <SegGroup<RiskProfile>
            label={tx({ vi: 'Khẩu vị rủi ro', en: 'Risk tolerance', zh: '风险偏好' })}
            value={profile.risk}
            onChange={(risk) => onChange({ ...profile, risk })}
            options={[
              { value: 'conservative', label: tx({ vi: 'Thận trọng', en: 'Safe', zh: '稳健' }) },
              { value: 'balanced', label: tx({ vi: 'Cân bằng', en: 'Balanced', zh: '平衡' }) },
              { value: 'growth', label: tx({ vi: 'Tăng trưởng', en: 'Growth', zh: '成长' }) },
            ]}
          />

          <div className="sm:col-span-2 space-y-1.5">
            <div className="grid sm:grid-cols-2 gap-3 items-end">
              <SegGroup<DebtLevel>
                label={tx({ vi: 'Nợ vay lãi thả nổi / Margin', en: 'Floating-rate debt', zh: '浮动利率贷款' })}
                value={profile.debtLevel}
                onChange={(debtLevel) => onChange({ ...profile, debtLevel })}
                options={[
                  { value: 'none', label: tx({ vi: 'Không nợ', en: 'None', zh: '无负债' }) },
                  { value: 'moderate', label: tx({ vi: 'Vừa', en: 'Moderate', zh: '适中' }) },
                  { value: 'high', label: tx({ vi: 'Cao (>30%)', en: 'High', zh: '偏高' }) },
                ]}
              />
              {profile.debtLevel !== 'none' && (
                <div className="flex items-center gap-2.5 pb-1">
                  <span className="text-[11px] font-semibold text-ink-600 dark:text-ink-400 whitespace-nowrap">
                    {tx({ vi: 'Lãi vay gốc:', en: 'Loan rate:', zh: '贷款利率：' })}
                  </span>
                  <input
                    type="range"
                    min={7}
                    max={15}
                    step={0.5}
                    value={profile.debtRate}
                    onChange={(e) => onChange({ ...profile, debtRate: Number(e.target.value) })}
                    className="flex-1 accent-amber-600"
                    aria-label={tx({ vi: 'Lãi suất vay thả nổi', en: 'Floating debt interest rate', zh: '浮动贷款利率' })}
                  />
                  <span className="text-xs font-extrabold tabular-nums text-amber-700 dark:text-amber-300 w-11 text-right">
                    {profile.debtRate.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

/* ─────────────── 2. Banner Hành động Nợ & Vốn Con người ─────────────── */

export const PersonalActionsStrip: React.FC<{
  debtAction: DebtAction;
  humanCapitalNote: HumanCapitalNote;
}> = ({ debtAction, humanCapitalNote }) => {
  if (!debtAction.active && !humanCapitalNote.active) return null;

  return (
    <div className={`grid gap-3 ${debtAction.active && humanCapitalNote.active ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
      {debtAction.active && (
        <div
          className={`rounded-xl border p-3.5 flex items-start gap-2.5 ${
            debtAction.priority === 'critical'
              ? 'border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/35'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/35'
          }`}
        >
          <ShieldAlert
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              debtAction.priority === 'critical' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          />
          <div className="space-y-0.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              {tx({ vi: 'Ưu tiên Bảng Cân đối #0', en: 'Balance-Sheet Priority #0', zh: '资产负债表优先 #0' })}
            </div>
            <div className="font-bold text-xs sm:text-sm text-ink-950 dark:text-paper-50">{tx(debtAction.headline)}</div>
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(debtAction.explanation)}</p>
          </div>
        </div>
      )}

      {humanCapitalNote.active && (
        <div className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/35 p-3.5 flex items-start gap-2.5">
          <Briefcase className="w-4 h-4 shrink-0 mt-0.5 text-sky-700 dark:text-sky-400" />
          <div className="space-y-0.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              {tx({ vi: 'Đòn bẩy Vốn Con người', en: 'Human Capital Lever', zh: '人力资本杠杆' })}
            </div>
            <div className="font-bold text-xs sm:text-sm text-ink-950 dark:text-paper-50">{tx(humanCapitalNote.headline)}</div>
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(humanCapitalNote.explanation)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────── 3. Bảng Chuyển dịch 12 Kênh / 4 Nhóm (Thanh Delta phân kỳ) ─────────────── */

const DivergingDeltaBar: React.FC<{ delta: number; maxAbs?: number }> = ({ delta, maxAbs = 18 }) => {
  const pctWidth = Math.min(100, (Math.abs(delta) / maxAbs) * 100);
  const isPos = delta > 0.2;
  const isNeg = delta < -0.2;

  return (
    <div className="flex items-center gap-1 w-full" aria-hidden="true">
      {/* Nửa trái: Giảm (rose) */}
      <div className="flex-1 flex justify-end h-2.5 bg-paper-200/80 dark:bg-ink-800 rounded-l-full overflow-hidden">
        {isNeg && (
          <div
            className="h-full bg-rose-500 dark:bg-rose-400 rounded-l-full transition-all duration-300"
            style={{ width: `${pctWidth}%` }}
          />
        )}
      </div>
      {/* Trục 0 ở giữa */}
      <div className="w-0.5 h-3.5 bg-ink-400 dark:bg-ink-500 shrink-0 rounded-full" />
      {/* Nửa phải: Tăng (emerald) */}
      <div className="flex-1 flex justify-start h-2.5 bg-paper-200/80 dark:bg-ink-800 rounded-r-full overflow-hidden">
        {isPos && (
          <div
            className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-r-full transition-all duration-300"
            style={{ width: `${pctWidth}%` }}
          />
        )}
      </div>
    </div>
  );
};

export const AllocationMatrix: React.FC<{
  channels: ChannelResult[];
  groups: GroupSummary[];
  viewMode: 'detailed' | 'grouped';
  onViewModeChange: (m: 'detailed' | 'grouped') => void;
}> = ({ channels, groups, viewMode, onViewModeChange }) => {
  const byGroup = (gid: ChannelGroupId) => channels.filter((c) => c.group === gid);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-bold">
            {tx({
              vi: 'Bản đồ Chuyển dịch 12 Kênh Đầu tư Cá nhân',
              en: '12-Channel Personal Allocation Shift',
              zh: '12 类个人投资渠道配置偏移图',
            })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Trục giữa = 0%. Thanh xanh sang phải là TĂNG tỷ trọng (+Δw), thanh đỏ sang trái là GIẢM (−Δw). Tổng luôn = 100%.',
              en: 'Center = 0%. Green right bar = Overweight (+Δw), red left bar = Underweight (−Δw). Always sums to 100%.',
              zh: '中线为 0%；向右绿条表示增配（+Δw），向左红条表示减配（−Δw），总权重恒为 100%。',
            })}
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 p-0.5 bg-paper-100 dark:bg-ink-900">
          <button
            type="button"
            onClick={() => onViewModeChange('detailed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'detailed'
                ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                : 'text-ink-600 dark:text-ink-400'
            }`}
          >
            {tx({ vi: 'Đủ 12 kênh', en: 'All 12 channels', zh: '全部 12 渠道' })}
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('grouped')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'grouped'
                ? 'bg-white dark:bg-ink-800 text-ink-950 dark:text-white shadow-sm'
                : 'text-ink-600 dark:text-ink-400'
            }`}
          >
            {tx({ vi: 'Gom 4 nhóm', en: '4 asset groups', zh: '按 4 大类汇总' })}
          </button>
        </div>
      </div>

      {/* Chú thích trục */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-500 border-y border-paper-200 dark:border-ink-800 py-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-emerald-500" />
          {tx({ vi: 'Tăng tỷ trọng so với gốc SAA', en: 'Overweight vs SAA', zh: '相对基准增配' })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-rose-500" />
          {tx({ vi: 'Giảm tỷ trọng so với gốc SAA', en: 'Underweight vs SAA', zh: '相对基准减配' })}
        </span>
        <span className="ml-auto tabular-nums">
          {tx({ vi: 'Thang đo chuẩn: ±18% (tổng danh mục = 100%)', en: 'Uniform scale: ±18% (total = 100%)', zh: '统一刻度：±18%（总计 100%）' })}
        </span>
      </div>

      {viewMode === 'grouped' ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {CHANNEL_GROUPS.map((g) => {
            const sum = groups.find((x) => x.id === g.id)!;
            const positive = sum.delta > 0.5;
            const negative = sum.delta < -0.5;
            return (
              <div key={g.id} className="rounded-xl border border-paper-200 dark:border-ink-800 p-4 space-y-2.5 bg-paper-50/40 dark:bg-ink-900/30">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-sm">
                    <span className="w-3 h-3 rounded-sm" style={{ background: g.color }} />
                    {tx(g.name)}
                  </span>
                  <span
                    className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-full ${
                      positive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : negative
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-paper-200 text-ink-700 dark:bg-ink-800 dark:text-ink-300'
                    }`}
                  >
                    {fmtPct(sum.delta, true)}
                  </span>
                </div>
                <p className="text-xs text-ink-600 dark:text-ink-400">{tx(g.desc)}</p>
                <div className="flex items-baseline justify-between text-xs tabular-nums">
                  <span className="text-ink-500">SAA {fmtPct(sum.baseWeight)}</span>
                  <span className="text-base font-extrabold text-ink-950 dark:text-white">TAA {fmtPct(sum.targetWeight)}</span>
                </div>
                {/* Thanh 0..100% có vạch mốc SAA */}
                <div className="relative h-3 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, sum.targetWeight)}%`, background: g.color }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-ink-950 dark:bg-white"
                    style={{ left: `${Math.min(99, sum.baseWeight)}%` }}
                    title={`SAA ${fmtPct(sum.baseWeight)}`}
                  />
                </div>
                <div className="text-[10px] text-ink-500">
                  {tx({ vi: 'Vạch dọc = tỷ trọng gốc SAA · Thang 0–100%', en: 'Vertical tick = SAA baseline · 0–100% scale', zh: '竖线为基准 SAA · 0–100% 刻度' })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {CHANNEL_GROUPS.map((g) => {
            const gSum = groups.find((x) => x.id === g.id)!;
            const rows = byGroup(g.id);
            return (
              <div key={g.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-paper-200 dark:border-ink-800">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-700 dark:text-ink-300">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: g.color }} />
                    {tx(g.name)}
                  </span>
                  <span className="text-xs font-bold tabular-nums text-ink-600 dark:text-ink-400">
                    {fmtPct(gSum.baseWeight)} → <strong className="text-ink-950 dark:text-white">{fmtPct(gSum.targetWeight)}</strong>{' '}
                    <span className={gSum.delta > 0.5 ? 'text-emerald-700 dark:text-emerald-400' : gSum.delta < -0.5 ? 'text-rose-700 dark:text-rose-400' : ''}>
                      ({fmtPct(gSum.delta, true)})
                    </span>
                  </span>
                </div>

                <div className="divide-y divide-paper-200/80 dark:divide-ink-800 rounded-xl border border-paper-200 dark:border-ink-800 overflow-hidden">
                  {rows.map((row) => {
                    const meta = CHANNEL_BY_ID[row.id];
                    const vm = verdictMeta(row.verdict);
                    const Icon = vm.icon;
                    return (
                      <div
                        key={row.id}
                        className="p-3 bg-white dark:bg-ink-950 hover:bg-paper-50/70 dark:hover:bg-ink-900/40 transition-colors"
                      >
                        <div className="grid md:grid-cols-12 gap-2.5 items-center">
                          {/* Tên & lý do (6 cột) */}
                          <div className="md:col-span-6 space-y-0.5 min-w-0">
                            <div className="font-bold text-sm text-ink-950 dark:text-paper-50 flex flex-wrap items-center gap-1.5">
                              <span>{tx(meta.name)}</span>
                              {row.lockedByProfile && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                                  <Lock className="w-2.5 h-2.5" />
                                  {tx({ vi: 'Khóa theo hồ sơ', en: 'Profile cap', zh: '档案锁定' })}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-ink-600 dark:text-ink-400 leading-snug">{tx(row.reason)}</p>
                            {row.lockedByProfile && (
                              <p className="text-[11px] text-amber-800 dark:text-amber-300">{tx(row.lockedByProfile)}</p>
                            )}
                          </div>

                          {/* Thanh phân kỳ (3 cột) */}
                          <div className="md:col-span-3">
                            <DivergingDeltaBar delta={row.delta} />
                          </div>

                          {/* Số liệu & Nhãn (3 cột) */}
                          <div className="md:col-span-3 flex items-center md:justify-end justify-between gap-2 tabular-nums">
                            <div className="text-right">
                              <div className="text-sm font-extrabold text-ink-950 dark:text-white">{fmtPct(row.targetWeight)}</div>
                              <div className="text-[10px] text-ink-500">SAA {fmtPct(row.baseWeight)}</div>
                            </div>
                            <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${vm.cls}`}>
                              <Icon className="w-3 h-3" />
                              {fmtPct(row.delta, true)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

/* ─────────────── 4. Chuỗi Truyền dẫn & Bẫy Hành vi (Dàn toàn chiều rộng cân đối) ─────────────── */

export const CausalAndBehavioralSection: React.FC<{
  causalChain: CausalStep[];
  behavioralChecks: BehavioralComparison[];
}> = ({ causalChain, behavioralChecks }) => (
  <div className="space-y-4">
    {/* Chuỗi truyền dẫn: dàn ngang 3 bước rõ ràng trên màn hình lớn */}
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3">
      <h2 className="font-serif text-base font-bold flex items-center gap-2">
        <ArrowRight className="w-4 h-4 text-[#0e7490]" />
        {tx({
          vi: 'Chuỗi Truyền dẫn Nhân quả (Vì sao tăng / giảm?)',
          en: 'Economic Transmission Chain (Why this shift?)',
          zh: '经济学因果传导链（为何增减配？）',
        })}
      </h2>
      <div className="space-y-2.5">
        {causalChain.map((step, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50/50 dark:bg-ink-900/40 p-3 grid md:grid-cols-3 gap-3 items-start"
          >
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                {tx({ vi: '1. Tín hiệu đầu vào', en: '1. Signal', zh: '1. 触发信号' })}
              </div>
              <div className="text-xs font-extrabold text-[#0e7490] dark:text-sky-300">{tx(step.from)}</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                {tx({ vi: '2. Cơ chế Lý thuyết', en: '2. Theory Mechanism', zh: '2. 理论传导机制' })}
              </div>
              <div className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(step.mechanism)}</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {tx({ vi: '3. Hành động Danh mục', en: '3. Portfolio Action', zh: '3. 组合应对' })}
              </div>
              <div className="text-xs text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">{tx(step.impact)}</div>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Bẫy hành vi: toàn chiều rộng để 2 cột Đám đông vs Lý thuyết thoáng, dễ đọc */}
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3">
      <h2 className="font-serif text-base font-bold flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600" />
        {tx({
          vi: 'Bẫy Hành vi Đám đông vs. Kỷ luật Lý thuyết',
          en: 'Crowd Behavioral Traps vs. Theory Discipline',
          zh: '大众行为陷阱 vs. 理论纪律',
        })}
      </h2>
      <div className="space-y-3">
        {behavioralChecks.map((b, idx) => (
          <div key={idx} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-ink-950 dark:text-paper-50">{tx(b.trapTitle)}</span>
              <span className="text-[11px] font-mono text-ink-500">{b.citation}</span>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3 space-y-1">
                <div className="font-bold text-rose-700 dark:text-rose-300">
                  {tx({ vi: 'Đám đông hay làm sai', en: 'Common crowd mistake', zh: '常见大众误区' })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{tx(b.crowdAction)}</p>
              </div>
              <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 space-y-1">
                <div className="font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {tx({ vi: 'Kỷ luật chuẩn lý thuyết', en: 'Theory-backed discipline', zh: '理论纪律做法' })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{tx(b.theoryAction)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

/* ─────────────── 5. Cơ sở Lý thuyết Kinh tế – Tài chính ─────────────── */

export const TheoryFoundationsPanel: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-paper-50 dark:hover:bg-ink-900/50 transition-colors"
      >
        <span className="inline-flex items-center gap-2 font-serif font-bold text-sm sm:text-base">
          <BookOpen className="w-4 h-4 text-[#0e7490] dark:text-sky-400" />
          {tx({
            vi: '6 Trụ cột Lý thuyết Kinh tế – Tài chính làm nền cho Mô phỏng',
            en: '6 Academic Economic & Financial Pillars Behind This Simulator',
            zh: '本模拟器背后的 6 大经济与金融理论支柱',
          })}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-5 pt-1 grid md:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-paper-200 dark:border-ink-800">
          {THEORY_PILLARS.map((p) => (
            <div key={p.id} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3.5 space-y-1.5 bg-paper-50/40 dark:bg-ink-900/40">
              <div className="text-[10px] font-mono text-[#0e7490] dark:text-sky-400">{p.citation}</div>
              <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">{tx(p.name)}</h3>
              {p.formula && (
                <div className="font-mono text-xs bg-ink-950 text-amber-300 px-2.5 py-1 rounded-lg inline-block">
                  {p.formula}
                </div>
              )}
              <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(p.summary)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
