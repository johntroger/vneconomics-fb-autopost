/** Giao diện dùng chung của trang Testnet Swap. Thành phần cơ bản dùng lại từ các phòng thí nghiệm khác. */
import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { fetchStatus, type NetworkRow, type NetworkStatus } from './tnService.ts';
import type { ChainId } from './tnModels.ts';

export { CopyButton, Note, Pill, Toggle, inputCls, num } from '../council/acUi.tsx';
export { Explain, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from '../defi/defiLabUi.tsx';
export { btnGhost, btnPrimary } from '../aidata/aiUi.tsx';

export interface TnLessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
  status: NetworkStatus | null;
}

/** Trạng thái 6 mạng, tự làm mới mỗi phút khi trang đang mở. */
export function useNetworkStatus() {
  const [status, setStatus] = useState<NetworkStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setStatus(await fetchStatus());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    void load();
    const t = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 60_000);
    return () => window.clearInterval(t);
  }, [load]);
  return { status, failed, reload: load };
}
export const rowOf = (s: NetworkStatus | null, id: ChainId): NetworkRow | undefined => s?.networks.find((n) => n.id === id);

export const short = (a: string, head = 8, tail = 6): string => (a.length > head + tail + 1 ? `${a.slice(0, head)}…${a.slice(-tail)}` : a);

export const Out: React.FC<{ href: string; children: React.ReactNode; className?: string }> = ({ href, children, className = '' }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 font-semibold text-[#146EBE] dark:text-sky-400 hover:underline ${className}`}>
    {children} <ExternalLink className="w-3 h-3 shrink-0" />
  </a>
);

export const Mono: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <code className={`block break-all rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 font-mono text-xs leading-relaxed ${className}`}>{children}</code>
);

export const Row: React.FC<{ label: React.ReactNode; children: React.ReactNode; hint?: React.ReactNode }> = ({ label, children, hint }) => (
  <div className="grid sm:grid-cols-[11rem_1fr] gap-x-4 gap-y-0.5 py-2 border-b border-paper-200 dark:border-ink-800 last:border-0">
    <dt className="text-xs font-semibold text-ink-500 pt-0.5">{label}</dt>
    <dd className="min-w-0 text-sm break-words">
      {children}
      {hint && <span className="block text-xs text-ink-500">{hint}</span>}
    </dd>
  </div>
);

export function ago(sec: number | null | undefined): string {
  if (!sec) return '…';
  const d = Math.max(0, Math.round(Date.now() / 1000 - sec));
  if (d < 90) return tx({ vi: `${d} giây trước`, en: `${d} s ago`, zh: `${d} 秒前` });
  if (d < 5400) return tx({ vi: `${Math.round(d / 60)} phút trước`, en: `${Math.round(d / 60)} min ago`, zh: `${Math.round(d / 60)} 分钟前` });
  if (d < 172800) return tx({ vi: `${Math.round(d / 3600)} giờ trước`, en: `${Math.round(d / 3600)} h ago`, zh: `${Math.round(d / 3600)} 小时前` });
  return tx({ vi: `${Math.round(d / 86400)} ngày trước`, en: `${Math.round(d / 86400)} days ago`, zh: `${Math.round(d / 86400)} 天前` });
}
