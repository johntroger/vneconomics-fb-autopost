/**
 * Các thành phần giao diện chuyên biệt cho La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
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
        label: tx({ vi: 'Tăng mạnh ++', en: 'Strong Overweight ++', zh: '大幅增配 ++' }),
        cls: 'bg-emerald-600 text-white',
        icon: ArrowUpRight,
      };
    case 'increase':
      return {
        label: tx({ vi: 'Tăng +', en: 'Overweight +', zh: '增配 +' }),
        cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        icon: TrendingUp,
      };
    case 'strong_decrease':
      return {
        label: tx({ vi: 'Giảm mạnh --', en: 'Strong Underweight --', zh: '大幅减配 --' }),
        cls: 'bg-rose-600 text-white',
        icon: ArrowDownRight,
      };
    case 'decrease':
      return {
        label: tx({ vi: 'Giảm −', en: 'Underweight −', zh: '减配 −' }),
        cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
        icon: TrendingDown,
      };
    default:
      return {
        label: tx({ vi: 'Giữ nguyên =', en: 'Neutral =', zh: '维持 =' }),
        cls: 'bg-paper-200 text-ink-700 dark:bg-ink-800 dark:text-ink-300',
        icon: Minus,
      };
  }
}

/* ─────────────── 1. Thanh Hồ sơ Cá nhân ─────────────── */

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
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              value === o.value
                ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                : 'bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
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
  const isDefault =
    profile.risk === DEFAULT_PROFILE.risk &&
    profile.capitalTier === DEFAULT_PROFILE.capitalTier &&
    profile.emergency === DEFAULT_PROFILE.emergency &&
    profile.debtLevel === DEFAULT_PROFILE.debtLevel &&
    profile.horizon === DEFAULT_PROFILE.horizon;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0e7490] dark:text-sky-400" />
          <h2 className="font-bold text-sm sm:text-base">
            {tx({
              vi: 'Hồ sơ Tài chính Cá nhân (Cá nhân hóa kết quả)',
              en: 'Personal Financial Profile (Personalizes allocation)',
              zh: '个人财务档案（个性化配置约束）',
            })}
          </h2>
        </div>
        {!isDefault && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_PROFILE })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 dark:text-ink-400 hover:text-[#146EBE]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tx({ vi: 'Đặt lại mặc định', en: 'Reset defaults', zh: '恢复默认' })}
          </button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <SegGroup<CapitalTier>
          label={tx({ vi: 'Quy mô vốn đầu tư', en: 'Investable capital', zh: '可投资本金' })}
          value={profile.capitalTier}
          onChange={(capitalTier) => onChange({ ...profile, capitalTier })}
          options={[
            { value: 'small', label: tx({ vi: '< 100 triệu', en: '< 100M VND', zh: '< 1 亿盾' }) },
            { value: 'mid', label: tx({ vi: '100tr – 1 tỷ', en: '100M – 1B', zh: '1–10 亿' }) },
            { value: 'large', label: tx({ vi: '> 1 tỷ VNĐ', en: '> 1B VND', zh: '> 10 亿盾' }) },
          ]}
        />

        <SegGroup<EmergencyLevel>
          label={tx({ vi: 'Quỹ khẩn cấp', en: 'Emergency fund', zh: '应急基金' })}
          value={profile.emergency}
          onChange={(emergency) => onChange({ ...profile, emergency })}
          options={[
            { value: 'low', label: tx({ vi: '< 3 tháng', en: '< 3 mos', zh: '< 3 个月' }) },
            { value: 'mid', label: tx({ vi: '3–6 tháng', en: '3–6 mos', zh: '3–6 个月' }) },
            { value: 'high', label: tx({ vi: '> 6 tháng', en: '> 6 mos', zh: '> 6 个月' }) },
          ]}
        />

        <div className="space-y-1.5">
          <SegGroup<DebtLevel>
            label={tx({ vi: 'Nợ vay lãi thả nổi', en: 'Floating-rate debt', zh: '浮动利率贷款' })}
            value={profile.debtLevel}
            onChange={(debtLevel) => onChange({ ...profile, debtLevel })}
            options={[
              { value: 'none', label: tx({ vi: 'Không nợ', en: 'None', zh: '无负债' }) },
              { value: 'moderate', label: tx({ vi: 'Vừa', en: 'Moderate', zh: '适中' }) },
              { value: 'high', label: tx({ vi: 'Cao (>30% TN)', en: 'High', zh: '偏高' }) },
            ]}
          />
          {profile.debtLevel !== 'none' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-ink-500">
                {tx({ vi: 'Lãi vay gốc:', en: 'Base loan rate:', zh: '基准贷款利率：' })}
              </span>
              <input
                type="range"
                min={7}
                max={15}
                step={0.5}
                value={profile.debtRate}
                onChange={(e) => onChange({ ...profile, debtRate: Number(e.target.value) })}
                className="w-20 accent-amber-600"
                aria-label={tx({ vi: 'Lãi suất vay thả nổi', en: 'Floating debt interest rate', zh: '浮动贷款利率' })}
              />
              <span className="text-xs font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {profile.debtRate.toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        <SegGroup<HorizonLevel>
          label={tx({ vi: 'Kỳ hạn vốn', en: 'Investment horizon', zh: '投资期限' })}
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
            { value: 'conservative', label: tx({ vi: 'Thận trọng', en: 'Conservative', zh: '稳健型' }) },
            { value: 'balanced', label: tx({ vi: 'Cân bằng', en: 'Balanced', zh: '平衡型' }) },
            { value: 'growth', label: tx({ vi: 'Tăng trưởng', en: 'Growth', zh: '成长型' }) },
          ]}
        />
      </div>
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
    <div className="grid md:grid-cols-2 gap-3">
      {debtAction.active && (
        <div
          className={`rounded-2xl border p-4 space-y-1.5 ${
            debtAction.priority === 'critical'
              ? 'border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                debtAction.priority === 'critical' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
              }`}
            />
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                {tx({ vi: 'Hành động Bảng Cân đối #0 · Ưu tiên Nợ vay', en: 'Balance-Sheet Action #0 · Debt Priority', zh: '资产负债表行动 #0 · 债务优先' })}
              </div>
              <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">{tx(debtAction.headline)}</h3>
              <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(debtAction.explanation)}</p>
            </div>
          </div>
        </div>
      )}

      {humanCapitalNote.active && (
        <div className="rounded-2xl border border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 p-4 space-y-1.5">
          <div className="flex items-start gap-2.5">
            <Briefcase className="w-5 h-5 shrink-0 mt-0.5 text-sky-700 dark:text-sky-400" />
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                {tx({ vi: 'Hành động Bổ trợ · Vốn Con người & Kinh doanh nhỏ', en: 'Complementary Lever · Human Capital', zh: '补充杠杆 · 人力资本与副业' })}
              </div>
              <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">{tx(humanCapitalNote.headline)}</h3>
              <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(humanCapitalNote.explanation)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────── 3. Bảng Chuyển dịch 12 Kênh / 4 Nhóm ─────────────── */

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
              vi: 'So sánh Danh mục Gốc Chiến lược (SAA) → Tỷ trọng Chiến thuật sau tình huống (TAA). Tổng luôn cân bằng 100%.',
              en: 'Comparing Strategic Baseline (SAA) → Tactical Allocation (TAA). Total always sums to 100%.',
              zh: '对比战略基准（SAA）→ 情景战术配置（TAA），总权重恒为 100%。',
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

      {viewMode === 'grouped' ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {CHANNEL_GROUPS.map((g) => {
            const sum = groups.find((x) => x.id === g.id)!;
            const positive = sum.delta > 0.5;
            const negative = sum.delta < -0.5;
            return (
              <div key={g.id} className="rounded-xl border border-paper-200 dark:border-ink-800 p-4 space-y-2.5">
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
                <div className="flex items-baseline gap-2 text-xs tabular-nums">
                  <span className="text-ink-500">SAA {fmtPct(sum.baseWeight)}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-ink-400" />
                  <span className="text-base font-extrabold text-ink-950 dark:text-white">TAA {fmtPct(sum.targetWeight)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, sum.targetWeight)}%`, background: g.color }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {CHANNEL_GROUPS.map((g) => {
            const gSum = groups.find((x) => x.id === g.id)!;
            const rows = byGroup(g.id);
            return (
              <div key={g.id} className="space-y-2">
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

                <div className="space-y-2">
                  {rows.map((row) => {
                    const meta = CHANNEL_BY_ID[row.id];
                    const vm = verdictMeta(row.verdict);
                    const Icon = vm.icon;
                    return (
                      <div
                        key={row.id}
                        className="rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50/50 dark:bg-ink-900/40 p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-ink-950 dark:text-paper-50">{tx(meta.name)}</div>
                          </div>
                          <div className="flex items-center gap-2.5 tabular-nums">
                            <span className="text-xs text-ink-500">
                              {fmtPct(row.baseWeight)} → <strong className="text-sm text-ink-950 dark:text-white">{fmtPct(row.targetWeight)}</strong>
                            </span>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${vm.cls}`}>
                              <Icon className="w-3 h-3" />
                              {vm.label} ({fmtPct(row.delta, true)})
                            </span>
                          </div>
                        </div>

                        {/* Thanh tỷ trọng trực quan */}
                        <div className="relative h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, row.targetWeight * 2.2)}%`, background: meta.color }}
                          />
                        </div>

                        <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{tx(row.reason)}</p>

                        {row.lockedByProfile && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg">
                            <Lock className="w-3 h-3 shrink-0" />
                            {tx(row.lockedByProfile)}
                          </div>
                        )}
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

/* ─────────────── 4. Chuỗi Truyền dẫn & Bẫy Hành vi ─────────────── */

export const CausalAndBehavioralSection: React.FC<{
  causalChain: CausalStep[];
  behavioralChecks: BehavioralComparison[];
}> = ({ causalChain, behavioralChecks }) => (
  <div className="grid lg:grid-cols-2 gap-4">
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3">
      <h2 className="font-serif text-base font-bold flex items-center gap-2">
        <ArrowRight className="w-4 h-4 text-[#146EBE]" />
        {tx({
          vi: 'Chuỗi Truyền dẫn Nhân quả (Vì sao tăng / giảm?)',
          en: 'Economic Transmission Chain (Why this shift?)',
          zh: '经济学因果传导链（为何增减配？）',
        })}
      </h2>
      <div className="space-y-3">
        {causalChain.map((step, idx) => (
          <div key={idx} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-1.5 bg-paper-50/50 dark:bg-ink-900/40">
            <div className="text-xs font-extrabold text-[#0e7490] dark:text-sky-300">{tx(step.from)}</div>
            <div className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
              <span className="font-semibold text-ink-900 dark:text-paper-100">
                {tx({ vi: 'Cơ chế lý thuyết: ', en: 'Mechanism: ', zh: '传导机制：' })}
              </span>
              {tx(step.mechanism)}
            </div>
            <div className="text-xs text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">
              <span className="font-bold">→ </span>
              {tx(step.impact)}
            </div>
          </div>
        ))}
      </div>
    </section>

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
          <div key={idx} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-extrabold text-ink-950 dark:text-paper-50">{tx(b.trapTitle)}</span>
              <span className="text-[10px] font-mono text-ink-500">{b.citation}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-2.5 space-y-1">
                <div className="font-bold text-rose-700 dark:text-rose-300">
                  {tx({ vi: 'Đám đông hay làm sai', en: 'Common crowd mistake', zh: '常见大众误区' })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{tx(b.crowdAction)}</p>
              </div>
              <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-2.5 space-y-1">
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
