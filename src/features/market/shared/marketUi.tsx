import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HelpCircle, RefreshCw } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { PriceLineChart } from '../macro/MacroCharts.tsx';
import { formatPct, historyStats, formatNum, signClass, type HistoryRange } from '../macro/macroModel.ts';
import type { FaqItem } from './marketSeo.ts';

/** Các mảnh giao diện dùng chung cho trang thị trường. Màu nhấn đi theo accentColor của trang. */
export const cardClass = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
export const inputClass = 'w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-sm';
export const labelClass = 'text-xs font-semibold text-ink-700 dark:text-paper-300';

export const Section: React.FC<{ id: string; icon: React.ElementType; accent: string; title: string; sub?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode }> = ({ id, icon: Icon, accent, title, sub, right, children }) => (
  <section aria-labelledby={id} className={`${cardClass} p-4 sm:p-6 space-y-4 min-w-0`}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
          <Icon className="w-4 h-4 shrink-0" style={{ color: accent }} />
          <span>{title}</span>
        </h2>
        {sub && <p className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed">{sub}</p>}
      </div>
      {right}
    </div>
    {children}
  </section>
);

export function Chips<T extends string | number>({ options, value, onChange, accent, label }: { options: Array<{ id: T; label: string }>; value: T; onChange: (id: T) => void; accent: string; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          style={value === o.id ? { backgroundColor: accent, borderColor: accent } : undefined}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            value === o.id ? 'text-white' : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-paper-200 hover:border-ink-400'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const Stat: React.FC<{ label: string; value: React.ReactNode; sub?: React.ReactNode; big?: boolean }> = ({ label, value, sub, big }) => (
  <div className="rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 p-3 min-w-0">
    <div className="text-[11px] text-ink-500 dark:text-ink-400">{label}</div>
    <div className={`${big ? 'text-xl sm:text-2xl' : 'text-base'} font-bold tabular-nums text-ink-950 dark:text-paper-50 break-words`}>{value}</div>
    {sub && <div className="text-[11px] text-ink-500 dark:text-ink-400 tabular-nums">{sub}</div>}
  </div>
);

export const Pct: React.FC<{ v: number | null | undefined; decimals?: number }> = ({ v, decimals = 2 }) => <span className={`tabular-nums font-semibold ${signClass(v)}`}>{formatPct(v, getLanguage(), decimals)}</span>;

export const RefreshButton: React.FC<{ loading: boolean; onClick: () => void }> = ({ loading, onClick }) => (
  <button type="button" onClick={onClick} disabled={loading} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 text-[11px] font-semibold text-ink-700 dark:text-paper-200 hover:border-ink-400">
    <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
    {tx({ vi: 'Làm mới', en: 'Refresh', zh: '刷新' })}
  </button>
);

/** Ô thay cho bảng hay biểu đồ khi đang tải hoặc nguồn hỏng. */
export const FeedPlaceholder: React.FC<{ loading: boolean; onRetry?: () => void }> = ({ loading, onRetry }) => (
  <div className="min-h-[180px] rounded-xl bg-paper-100 dark:bg-ink-950 flex flex-col items-center justify-center gap-3 text-xs text-ink-500 dark:text-ink-400 text-center px-4" role="status">
    {loading ? tx({ vi: 'Đang tải số liệu...', en: 'Loading data...', zh: '正在加载数据…' }) : tx({ vi: 'Nguồn dữ liệu tạm thời không trả lời. Bạn thử lại sau ít phút.', en: 'The data source is not responding. Please try again in a few minutes.', zh: '数据源暂时无响应，请稍后重试。' })}
    {!loading && onRetry && <RefreshButton loading={false} onClick={onRetry} />}
  </div>
);

type Points = Array<{ t: number; v: number }>;

/** Biểu đồ lịch sử kèm dòng thay đổi, cao nhất, thấp nhất của khoảng đang xem. */
export const HistoryBlock: React.FC<{
  points: Points;
  range: HistoryRange;
  color: string;
  decimals: number;
  unit: string;
  compare?: { points: Points; color: string; label: string } | null;
  loading: boolean;
  onRetry?: () => void;
}> = ({ points, range, color, decimals, unit, compare, loading, onRetry }) => {
  const lang = getLanguage();
  const st = historyStats(points);
  if (!st) return <FeedPlaceholder loading={loading} onRetry={onRetry} />;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-700 dark:text-paper-300 tabular-nums">
        <span>{tx({ vi: 'Thay đổi', en: 'Change', zh: '涨跌' })}: <Pct v={st.changePct} /></span>
        <span>{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}: <strong>{formatNum(st.high, lang, decimals)}</strong></span>
        <span>{tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' })}: <strong>{formatNum(st.low, lang, decimals)}</strong></span>
        {compare && compare.points.length > 1 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed" style={{ borderColor: compare.color }} />
            {compare.label}
          </span>
        )}
      </div>
      <PriceLineChart points={points} range={range} lang={lang} color={color} decimals={decimals} unitLabel={unit} compare={compare} />
    </div>
  );
};

export const FaqSection: React.FC<{ faq: FaqItem[]; accent: string }> = ({ faq, accent }) => (
  <Section id="market-faq" icon={HelpCircle} accent={accent} title={tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}>
    <div className="divide-y divide-paper-200 dark:divide-ink-800">
      {faq.map((f, i) => (
        <details key={f.q} className="group py-2.5" open={i === 0}>
          <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-ink-900 dark:text-paper-100">
            <h3 className="text-sm font-semibold">{f.q}</h3>
            <span className="group-open:rotate-45 transition-transform text-lg leading-none" style={{ color: accent }}>+</span>
          </summary>
          <p className="mt-2 text-sm text-ink-700 dark:text-paper-300 leading-relaxed">{f.a}</p>
        </details>
      ))}
    </div>
  </Section>
);

export interface SourceLink {
  label: string;
  url: string;
}

export const SourcesFooter: React.FC<{ sources: SourceLink[]; note?: string }> = ({ sources, note }) => (
  <footer className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed space-y-2">
    <p>
      {tx({ vi: 'Nguồn', en: 'Sources', zh: '来源' })}:{' '}
      {sources.map((s, i) => (
        <React.Fragment key={s.url + s.label}>
          {i > 0 && ' · '}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#146EBE]">{s.label}</a>
        </React.Fragment>
      ))}
    </p>
    {note && <p>{note}</p>}
  </footer>
);

export interface RelatedLink {
  to: string;
  title: string;
  desc: string;
}

export const RelatedCard: React.FC<{ links: RelatedLink[] }> = ({ links }) => (
  <div className={`${cardClass} p-5 space-y-1`}>
    <h2 className="font-serif text-lg font-bold">{tx({ vi: 'Xem tiếp', en: 'Keep exploring', zh: '继续浏览' })}</h2>
    <ul className="divide-y divide-paper-200 dark:divide-ink-800">
      {links.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className="group flex items-center justify-between gap-3 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink-900 dark:text-paper-100 group-hover:text-[#146EBE]">{l.title}</span>
              <span className="block text-xs text-ink-500 dark:text-ink-400">{l.desc}</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-ink-400 group-hover:text-[#146EBE]" />
          </Link>
        </li>
      ))}
    </ul>
  </div>
);
