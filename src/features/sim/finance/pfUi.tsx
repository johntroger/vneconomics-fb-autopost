/**
 * Giao diện dùng chung của Phòng Thí nghiệm Tài chính cá nhân: hồ sơ tiền bạc dùng chung cho 8 bài,
 * ô nhập tiền có thanh kéo, thẻ số liệu xuống dòng được.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { fetchMarketBundle, getCachedMarketBundle } from '../../market/marketFeedService.ts';
import { termStats } from '../../market/rates/ratesModel.ts';
import { fmtNum, LineChart as BaseChart } from '../defi/defiLabUi.tsx';
import { DEPOSIT_FALLBACK, type RuleYear } from './pfData.ts';

export { Explain, Formula, Panel, SectionCard, Seg, Slider, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { fmtVndShort as money, fmtVnd } from '../macro/macroUi.tsx';
export { btnGhost, btnPrimary } from '../aidata/aiUi.tsx';

/** Biểu đồ đo bề rộng thật của khung, để chữ trên trục giữ cỡ dễ đọc cả trên điện thoại lẫn màn hình rộng. */
export const LineChart: React.FC<React.ComponentProps<typeof BaseChart>> = (props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => el.clientWidth > 0 && setWidth(Math.max(280, Math.min(1000, Math.round(el.clientWidth))));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-w-0">
      <BaseChart {...props} width={width} />
    </div>
  );
};

export const t3 = (vi: string, en: string, zh: string): string => tx({ vi, en, zh });

export const C = { blue: '#146EBE', teal: '#0E7490', green: '#059669', amber: '#D97706', red: '#DC2626', violet: '#7C3AED', slate: '#64748B' };

/** Nhận % (5,2 → "5,2%"). */
export const pc = (v: number, digits = 1): string => (Number.isFinite(v) ? `${fmtNum(v, digits)}%` : '—');

export const duration = (months: number): string => {
  if (!Number.isFinite(months)) return t3('không bao giờ hết', 'never', '永远还不清');
  const y = Math.floor(months / 12);
  const m = Math.round(months % 12);
  const ys = y ? t3(`${y} năm`, `${y} yr`, `${y} 年`) : '';
  const ms = m || !y ? t3(`${m} tháng`, `${m} mo`, `${m} 个月`) : '';
  return [ys, ms].filter(Boolean).join(' ');
};

/* ─────────────── Hồ sơ dùng chung ─────────────── */

export interface Profile {
  gross: number;
  dependants: number;
  expenses: number;
  savings: number;
  age: number;
  sex: 'f' | 'm';
  ruleYear: RuleYear;
}

const PROFILE_KEY = 'vne_pf_profile_v1';
const DEFAULT_PROFILE: Profile = { gross: 20e6, dependants: 0, expenses: 12e6, savings: 60e6, age: 28, sex: 'f', ruleYear: new Date().getFullYear() >= 2027 ? 2027 : 2026 };

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}') as Record<string, unknown>;
      const num = (k: 'gross' | 'dependants' | 'expenses' | 'savings' | 'age', lo: number, hi: number) => {
        const v = Number(raw[k]);
        return raw[k] !== undefined && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : DEFAULT_PROFILE[k];
      };
      return {
        ...DEFAULT_PROFILE,
        gross: num('gross', 3e6, 300e6),
        dependants: Math.round(num('dependants', 0, 6)),
        expenses: num('expenses', 1e6, 200e6),
        savings: num('savings', 0, 20e9),
        age: Math.round(num('age', 18, 59)),
        sex: raw.sex === 'm' ? 'm' : 'f',
      };
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const patch = useCallback((p: Partial<Profile>) => {
    setProfile((s) => {
      const next = { ...s, ...p };
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      } catch {
        // bỏ qua lỗi bộ nhớ
      }
      return next;
    });
  }, []);
  return { profile, patch };
}

/** Lãi tiết kiệm 12 tháng bình quân tại quầy và theo từng ngân hàng, từ bảng lãi suất thật của trang. */
export function useDepositRate(): { rate: number; live: boolean; bankM12: Record<string, number> } {
  const read = () => {
    const b = getCachedMarketBundle().rates;
    const s = termStats(b.banks, 'm12', 'counter');
    const bankM12: Record<string, number> = {};
    for (const row of b.banks) {
      if (row.key && typeof row.m12 === 'number' && row.m12 > 0) bankM12[row.key] = row.m12;
    }
    return { avg: s.avg, count: s.count, bankM12 };
  };
  const [state, setState] = useState<{ rate: number; live: boolean; bankM12: Record<string, number> }>(() => {
    const s = read();
    return s.count >= 20 && s.avg > 0.5 && s.avg < 20
      ? { rate: Math.round(s.avg * 100) / 100, live: true, bankM12: s.bankM12 }
      : { rate: DEPOSIT_FALLBACK, live: false, bankM12: s.bankM12 };
  });
  useEffect(() => {
    let on = true;
    fetchMarketBundle(false)
      .then(() => {
        const s = read();
        if (on && s.count >= 20 && s.avg > 0.5 && s.avg < 20) {
          setState({ rate: Math.round(s.avg * 100) / 100, live: true, bankM12: s.bankM12 });
        }
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  return state;
}

export interface LessonProps {
  profile: Profile;
  patch: (p: Partial<Profile>) => void;
  deposit: { rate: number; live: boolean; bankM12?: Record<string, number> };
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

/* ─────────────── Điều khiển và thẻ số ─────────────── */

/** Ô nhập tiền: gõ số (đơn vị triệu) hoặc kéo thanh. */
export const MoneyInput: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; hint?: string }> = ({ label, value, min, max, step, onChange, hint }) => {
  const shown = Math.round(value / 1e4) / 100;
  const [text, setText] = useState(String(shown));
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus) setText(String(shown));
  }, [shown, focus]);
  const commit = (raw: string) => {
    setText(raw);
    const v = Number(raw.replace(',', '.'));
    if (raw.trim() && Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v * 1e6)));
  };
  return (
    <div className="rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="text-ink-600 dark:text-ink-300">{label}</span>
        <span className="inline-flex items-center gap-1 shrink-0">
          <input
            type="text"
            inputMode="decimal"
            value={text}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onChange={(e) => commit(e.target.value)}
            aria-label={`${label} (${t3('triệu đồng', 'million VND', '百万越南盾')})`}
            className="w-16 rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-1.5 py-0.5 text-right tabular-nums"
          />
          <span className="text-ink-500">{t3('triệu', 'M', '百万')}</span>
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#146EBE]" aria-label={label} />
      {hint && <span className="block text-[10px] text-ink-500">{hint}</span>}
    </div>
  );
};

export const Stat: React.FC<{ label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: 'default' | 'good' | 'bad' }> = ({ label, value, hint, tone = 'default' }) => (
  <div data-rp="stat" data-tone={tone} className="rounded-lg border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-3 py-2 min-w-0">
    <div className="text-[11px] leading-snug text-ink-600 dark:text-ink-400 font-semibold">{label}</div>
    <div className={`text-base sm:text-lg font-bold tabular-nums leading-tight mt-0.5 ${tone === 'good' ? 'text-emerald-700 dark:text-emerald-400' : tone === 'bad' ? 'text-red-700 dark:text-red-400' : ''}`}>{value}</div>
    {hint && <div className="text-[11px] leading-snug text-ink-500 mt-0.5">{hint}</div>}
  </div>
);

export const Note: React.FC<{ tone?: 'info' | 'warn' | 'good'; children: React.ReactNode }> = ({ tone = 'info', children }) => (
  <p
    data-rp="note"
    data-tone={tone}
    className={`text-sm leading-relaxed rounded-lg px-3 py-2 ${
      tone === 'warn'
        ? 'bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200'
        : tone === 'good'
          ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
          : 'bg-paper-100 dark:bg-ink-900 text-ink-800 dark:text-paper-200'
    }`}
  >
    {children}
  </p>
);

/** Thanh chồng ngang có chú giải kèm số tiền. */
export const SplitBar: React.FC<{ parts: { label: string; value: number; color: string; note?: string }[]; ariaLabel: string }> = ({ parts, ariaLabel }) => {
  const total = useMemo(() => parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1, [parts]);
  return (
    <div className="space-y-2">
      <div className="flex h-7 rounded-lg overflow-hidden bg-paper-100 dark:bg-ink-900 gap-px" role="img" aria-label={ariaLabel}>
        {parts.map((p) => (p.value > 0 ? <span key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} /> : null))}
      </div>
      <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
        {parts.map((p) => (
          <li key={p.label} className="flex items-baseline gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: p.color }} />
            <span className="text-ink-700 dark:text-ink-300">{p.label}</span>
            <span className="ml-auto font-semibold tabular-nums whitespace-nowrap">{p.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
