/** Thành phần giao diện và hook dùng chung của Trung tâm Learn & Earn. */
import React, { useCallback, useEffect, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { LABS, type LabId, type Tri } from '../hubContent.ts';
import { vnDayKey, type StreakState } from '../hubModels.ts';
import { getLabProgress, type LabProgress } from '../hubService.ts';
import { getEconomySimState, getPointsState, getStreakState, POINTS_UPDATED_EVENT, type EconomySimState } from '../vneGameService.ts';
import type { VnePointsState } from '../../../core/types/index.ts';

export const CARD = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 sm:p-5';
export const BTN = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold px-4 py-2.5 transition-colors';
export const BTN_GHOST = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold px-4 py-2.5 transition-colors';

const locale = () => tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });
export const fmt = (v: number, digits = 0): string => (Number.isFinite(v) ? v.toLocaleString(locale(), { maximumFractionDigits: digits }) : '—');
export const fmtVnd = (v: number): string => `${fmt(Math.round(v))} ${tx({ vi: '₫', en: 'VND', zh: '越南盾' })}`;
export const fmtSigned = (v: number, digits = 1): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), digits)}`;
export const fmtDay = (d: string): string => new Date(`${d}T00:00:00Z`).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

export const Bar: React.FC<{ value: number; max: number; color?: string; label: string; className?: string }> = ({ value, max, color = '#146EBE', label, className = '' }) => (
  <div
    role="progressbar"
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={Math.min(value, max)}
    aria-label={label}
    className={`h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden ${className}`}
  >
    <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`, background: color }} />
  </div>
);

export const Heading: React.FC<{ id?: string; icon?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode }> = ({ id, icon, children, right }) => (
  <div className="flex flex-wrap items-center gap-2">
    <h2 id={id} className="font-serif text-lg sm:text-xl font-bold inline-flex items-center gap-2 text-ink-950 dark:text-paper-50">
      {icon}
      {children}
    </h2>
    {right && <div className="ml-auto">{right}</div>}
  </div>
);

/* ─────────────── Trạng thái chung ─────────────── */

export interface HubState {
  points: VnePointsState;
  sim: EconomySimState;
  streak: StreakState;
  labs: LabProgress;
  today: string;
}

const readHub = (): HubState => ({ points: getPointsState(), sim: getEconomySimState(), streak: getStreakState(), labs: getLabProgress(), today: vnDayKey() });

/** Đọc lại khi điểm đổi, khi quay lại thẻ trình duyệt và khi thẻ khác ghi dữ liệu. */
export function useHubState(): HubState & { refresh: () => void } {
  const [state, setState] = useState<HubState>(readHub);
  const refresh = useCallback(() => setState(readHub()), []);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    window.addEventListener(POINTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(POINTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);
  return { ...state, refresh };
}

export interface SectionProps {
  hub: HubState & { refresh: () => void };
  notify: (ok: boolean, msg: string) => void;
}

/* ─────────────── Tên bài của các phòng thí nghiệm (tải khi cần) ─────────────── */

export interface LessonInfo {
  id: string;
  slug: string;
  minutes: number;
  title: Tri;
}
export type LessonCatalog = Record<LabId, LessonInfo[]>;

let catalogCache: LessonCatalog | null = null;

async function loadCatalog(): Promise<LessonCatalog> {
  if (catalogCache) return catalogCache;
  const [startup, finance, blockchain, defi, dao, tokenomics, macro, monetary, ai, marketing, seo, ecomops, safety, behavior, platform, gametheory] = await Promise.all([
    import('../../sim/startup/suContent.ts').then((m) => m.SU_MODULES),
    import('../../sim/finance/pfContent.ts').then((m) => m.PF_MODULES),
    import('../../sim/blockchain/blockchainContent.ts').then((m) => m.BLOCKCHAIN_LESSONS),
    import('../../sim/defi/defiLabContent.ts').then((m) => m.DEFI_MODULES),
    import('../../sim/dao/daoContent.ts').then((m) => m.DAO_MODULES),
    import('../../sim/tokenomics/tkContent.ts').then((m) => m.TK_MODULES),
    import('../../sim/macro/macroContent.ts').then((m) => m.MACRO_MODULES),
    import('../../sim/monetary/mpContent.ts').then((m) => m.MP_MODULES),
    import('../../sim/aidata/aiContent.ts').then((m) => m.AI_MODULES),
    import('../../sim/marketing/mkContent.ts').then((m) => m.MK_MODULES),
    import('../../sim/seo/seContent.ts').then((m) => m.SE_MODULES),
    import('../../sim/ecomops/opContent.ts').then((m) => m.OP_MODULES),
    import('../../sim/safety/saContent.ts').then((m) => m.SA_MODULES),
    import('../../sim/behavior/bhContent.ts').then((m) => m.BH_MODULES),
    import('../../sim/platform/pfContent.ts').then((m) => m.PF_MODULES),
    import('../../sim/gametheory/gtContent.ts').then((m) => m.GT_MODULES),
  ]);
  catalogCache = { startup, finance, blockchain, defi, dao, tokenomics, macro, monetary, ai, marketing, seo, ecomops, safety, behavior, platform, gametheory };
  return catalogCache;
}

export function useLessonCatalog(): LessonCatalog | null {
  const [cat, setCat] = useState<LessonCatalog | null>(catalogCache);
  useEffect(() => {
    let on = true;
    loadCatalog()
      .then((c) => on && setCat(c))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  return cat;
}

/** Đường dẫn và tên một bài; khi danh mục chưa tải xong thì trỏ về trang phòng thí nghiệm. */
export function lessonRef(cat: LessonCatalog | null, lab: LabId, lesson: string): { to: string; title: string; minutes?: number } {
  const meta = LABS.find((l) => l.id === lab)!;
  const info = cat?.[lab].find((x) => x.id === lesson);
  return info ? { to: `${meta.path}${info.slug}/`, title: tx(info.title), minutes: info.minutes } : { to: meta.path, title: tx(meta.name) };
}
