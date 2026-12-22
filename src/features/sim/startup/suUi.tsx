/** Giao diện dùng chung của Phòng Thí nghiệm Khởi nghiệp & Gọi vốn: hồ sơ dự án dùng chung, ô nhập tiền, thanh cổ phần, tải CSV. */
import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { btnGhost, fmtNum, t3 } from '../finance/pfUi.tsx';
import { clamp, type CashPlan } from './suModels.ts';

export { btnGhost, btnPrimary, C, Explain, fmtNum, Formula, money, Note, Panel, pc, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from '../finance/pfUi.tsx';
export { LineChart, wholeTick } from '../monetary/mpUi.tsx';
export { CompareTable } from '../platform/pfUi.tsx';

export const BN = 1e9;
export const HOLDER = { founders: '#146EBE', pool: '#D97706', inv: ['#0F766E', '#7C3AED', '#DB2777', '#64748B'] };

/** Tỷ đồng → chữ ngắn trên trục. */
export const bn = (v: number, d = 1): string => fmtNum(v / BN, d);
/** Giá trị tính bằng tỷ đồng (trò chơi). */
export const ty = (v: number, d = 1): string =>
  tx({ vi: `${fmtNum(v, d)} tỷ`, en: `${fmtNum(v, d)}B VND`, zh: `${fmtNum(v * 10, Math.max(0, d - 1))} 亿越南盾` });

/* ─────────────── Hồ sơ dự án ─────────────── */

const KEY = 'vne_su_project_v1';
export const DEFAULT_PROJECT: CashPlan = { cash: 2e9, revenue: 150e6, growth: 10, decay: 4, margin: 65, fixed: 260e6, collectDays: 30 };
const LIMITS: Record<keyof CashPlan, [number, number]> = { cash: [0, 1e12], revenue: [0, 1e11], growth: [-20, 40], decay: [0, 20], margin: [5, 95], fixed: [1e6, 1e11], collectDays: [0, 120] };

export function useProject() {
  const [project, setProject] = useState<CashPlan>(() => {
    const next = { ...DEFAULT_PROJECT };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, unknown>;
      (Object.keys(LIMITS) as (keyof CashPlan)[]).forEach((k) => {
        const v = raw[k];
        if (typeof v === 'number' && Number.isFinite(v)) next[k] = clamp(v, LIMITS[k][0], LIMITS[k][1]);
      });
    } catch {
      // dữ liệu hỏng thì dùng mặc định
    }
    return next;
  });
  const patch = useCallback((p: Partial<CashPlan>) => {
    setProject((s) => {
      const next = { ...s, ...p };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // bỏ qua lỗi bộ nhớ
      }
      return next;
    });
  }, []);
  return { project, patch };
}

export interface LessonProps {
  project: CashPlan;
  patch: (p: Partial<CashPlan>) => void;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

/* ─────────────── Ô nhập tiền ─────────────── */

/** Gõ số hoặc kéo thanh. Đơn vị tỷ hoặc triệu đồng; số gõ được phép vượt thanh kéo tới 20 lần. */
export const AmountInput: React.FC<{ label: string; value: number; max: number; step: number; unit?: 'B' | 'M'; onChange: (v: number) => void; hint?: string }> = ({ label, value, max, step, unit = 'B', onChange, hint }) => {
  const k = unit === 'B' ? 1e9 : 1e6;
  const shown = String(Math.round((value / k) * 100) / 100);
  const [text, setText] = useState(shown);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus) setText(shown);
  }, [shown, focus]);
  const unitName = unit === 'B' ? t3('tỷ', 'B', '十亿') : t3('triệu', 'M', '百万');
  const commit = (raw: string) => {
    setText(raw);
    const v = Number(raw.replace(',', '.'));
    if (raw.trim() && Number.isFinite(v)) onChange(clamp(v * k, 0, max * 20));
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
            aria-label={`${label} (${unitName})`}
            className="w-16 rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-1.5 py-0.5 text-right tabular-nums"
          />
          <span className="text-ink-500">{unitName}</span>
        </span>
      </div>
      <input type="range" min={0} max={max} step={step} value={Math.min(max, value)} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#146EBE]" aria-label={label} />
      {hint && <span className="block text-[10px] text-ink-500">{hint}</span>}
    </div>
  );
};

/* ─────────────── Thanh cổ phần ─────────────── */

export interface Slice { label: string; value: number; color: string }

export const StackRow: React.FC<{ title: React.ReactNode; right?: React.ReactNode; slices: Slice[] }> = ({ title, right, slices }) => {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2 text-xs">
        <span className="font-semibold">{title}</span>
        <span className="tabular-nums text-ink-600 dark:text-ink-400 text-right">{right}</span>
      </div>
      <div className="flex h-7 rounded-lg overflow-hidden bg-paper-100 dark:bg-ink-900 gap-px" role="img" aria-label={slices.map((x) => `${x.label} ${fmtNum((x.value / total) * 100, 1)}%`).join(', ')}>
        {slices.map((x) => {
          const w = (Math.max(0, x.value) / total) * 100;
          return w > 0 ? (
            <span key={x.label} style={{ width: `${w}%`, background: x.color }} title={`${x.label}: ${fmtNum(w, 1)}%`} className="flex items-center justify-center text-[11px] font-bold text-white overflow-hidden">
              {w >= 9 ? `${fmtNum(w, w < 15 ? 0 : 1)}%` : ''}
            </span>
          ) : null;
        })}
      </div>
    </div>
  );
};

export const Legend: React.FC<{ items: { label: string; color: string }[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600 dark:text-ink-400">
    {items.map((x) => (
      <li key={x.label} className="inline-flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: x.color }} /> {x.label}
      </li>
    ))}
  </ul>
);

/* ─────────────── Tải bảng ─────────────── */

/** CSV có BOM để Excel đọc đúng tiếng Việt. */
export const CsvButton: React.FC<{ name: string; rows: () => (string | number)[][] }> = ({ name, rows }) => {
  const save = () => {
    const cell = (v: string | number) => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : `"${v.replace(/"/g, '""')}"`);
    const url = URL.createObjectURL(new Blob([`\ufeff${rows().map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <button type="button" onClick={save} className={btnGhost}>
      <Download className="w-3.5 h-3.5" /> {t3('Tải bảng CSV', 'Download CSV', '下载 CSV 表格')}
    </button>
  );
};
