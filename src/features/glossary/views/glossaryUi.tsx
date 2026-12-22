/** Khối giao diện dùng chung của Từ điển. */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { tx, type SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import type { Tri3 } from '../data/types.ts';
import type { LexiconEntry } from '../glossaryEnrichment.ts';
import { domainMeta, domainPath, termPath, type ComparisonDetail } from '../glossaryMeta.ts';
import { calculatorFor, type CalcUnit } from '../glossaryCalculators.ts';
import { fetchComparisons, linkify } from '../glossaryData.ts';

export interface ViewProps {
  lang: SupportedLanguage;
  entries: LexiconEntry[];
  bySlug: Map<string, LexiconEntry>;
  saved: string[];
  onToggleSave: (slug: string) => void;
}

export const tri = (t: Tri3): string => tx({ vi: t[0], en: t[1], zh: t[2] });
export const LINK = 'font-semibold text-[#146EBE] dark:text-sky-300 hover:underline';

export const DomainPill: React.FC<{ id: string; link?: boolean }> = ({ id, link }) => {
  const d = domainMeta(id);
  if (!d) return null;
  const body = (
    <>
      <span aria-hidden className="w-2 h-2 rounded-full shrink-0" style={{ background: d.color }} />
      {tri(d.name)}
    </>
  );
  const cls = 'inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-ink-400';
  return link ? (
    <Link to={domainPath(id)} className={`${cls} hover:underline`}>
      {body}
    </Link>
  ) : (
    <span className={cls}>{body}</span>
  );
};

/** Một thuật ngữ trong danh sách: tên, tên tiếng Anh, định nghĩa rút gọn hai dòng. */
export const TermRow: React.FC<{ e: LexiconEntry; showDomain?: boolean }> = ({ e, showDomain }) => (
  <li>
    <Link to={termPath(e.slug)} className="group block h-full rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3 hover:border-[#146EBE] focus-visible:outline-2 focus-visible:outline-[#146EBE]">
      <span className="flex items-start gap-2">
        <span className="flex-1 font-bold leading-snug group-hover:text-[#146EBE] dark:group-hover:text-sky-300">{e.name}</span>
        {e.isFlagship && <Star aria-label={tx({ vi: 'Nên học trước', en: 'Learn first', zh: '建议先学' })} className="w-4 h-4 mt-0.5 shrink-0 fill-amber-400 text-amber-500" />}
      </span>
      {e.term !== e.name && <span className="block text-xs text-ink-500 dark:text-ink-400">{e.term}</span>}
      <span className="mt-1 text-sm text-ink-700 dark:text-ink-400 line-clamp-2">{e.coreDefinition}</span>
      {showDomain && (
        <span className="mt-1.5 block">
          <DomainPill id={e.domain} />
        </span>
      )}
    </Link>
  </li>
);

export const LinkedText: React.FC<{ text: string; links: [string, string][]; used: Set<string>; className?: string }> = ({ text, links, used, className }) => (
  <p className={className}>
    {linkify(text, links, used).map((p, i) =>
      typeof p === 'string' ? (
        <React.Fragment key={i}>{p}</React.Fragment>
      ) : (
        <Link key={i} to={termPath(p.slug)} className="underline decoration-dotted decoration-[#146EBE] underline-offset-4 hover:text-[#146EBE] dark:hover:text-sky-300">
          {p.text}
        </Link>
      ),
    )}
  </p>
);

export function useComparisons(lang: SupportedLanguage): { list: ComparisonDetail[] | null; failed: boolean } {
  const [state, setState] = useState<{ list: ComparisonDetail[] | null; failed: boolean }>({ list: null, failed: false });
  useEffect(() => {
    let on = true;
    fetchComparisons(lang)
      .then((list) => on && setState({ list, failed: false }))
      .catch(() => on && setState({ list: null, failed: true }));
    return () => {
      on = false;
    };
  }, [lang]);
  return state;
}

export const LoadFailed: React.FC = () => (
  <p role="alert" className="text-sm rounded-xl border border-amber-500 bg-amber-50 dark:bg-amber-950/40 px-4 py-3">
    {tx({ vi: 'Chưa tải được nội dung. Kiểm tra kết nối mạng rồi tải lại trang.', en: 'The content could not be loaded. Check your connection and reload the page.', zh: '内容加载失败。请检查网络后刷新页面。' })}
  </p>
);

/* ─────────────── Máy tính công thức ─────────────── */

const unitLabel = (u: CalcUnit): string => (u === 'pct' ? '%' : u === 'vnd' ? tx({ vi: 'đồng', en: 'VND', zh: '越南盾' }) : u === 'x' ? tx({ vi: 'lần', en: '×', zh: '倍' }) : '');

export const CalculatorCard: React.FC<{ slug: string }> = ({ slug }) => {
  const calc = calculatorFor(slug);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries((calc?.inputs ?? []).map((i) => [i.k, String(i.v)])));
  if (!calc) return null;
  const locale = tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });
  // Chấp nhận dấu phẩy thập phân kiểu Việt Nam: "3,5".
  const nums = Object.fromEntries(calc.inputs.map((i) => [i.k, values[i.k].trim() === '' ? NaN : Number(values[i.k].replace(',', '.'))]));
  const bad = calc.inputs.filter((i) => !Number.isFinite(nums[i.k]) || nums[i.k] < (i.min ?? 0));
  const out = bad.length ? [] : calc.run(nums);
  const broken = !bad.length && out.some((x) => !Number.isFinite(x.v));
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {calc.inputs.map((i) => (
          <label key={i.k} className="block text-sm space-y-1">
            <span className="font-semibold">{tri(i.label)}</span>
            <span className="flex items-center gap-2">
              <input
                inputMode="decimal"
                value={values[i.k]}
                onChange={(e) => setValues((v) => ({ ...v, [i.k]: e.target.value }))}
                aria-invalid={bad.includes(i)}
                className={`w-full min-w-0 rounded-xl border bg-white dark:bg-ink-950 px-3 py-2 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#146EBE] ${bad.includes(i) ? 'border-red-600' : 'border-paper-300 dark:border-ink-700'}`}
              />
              {unitLabel(i.unit) && <span className="text-ink-500 dark:text-ink-400 shrink-0">{unitLabel(i.unit)}</span>}
            </span>
            {i.unit === 'vnd' && Math.abs(nums[i.k]) >= 10_000 && <span className="block text-xs text-ink-500 dark:text-ink-400 tabular-nums">{nums[i.k].toLocaleString(locale)}</span>}
          </label>
        ))}
      </div>
      <dl aria-live="polite" className="rounded-xl bg-sky-50 dark:bg-ink-950 px-4 py-3 space-y-1">
        {bad.length || broken ? (
          <p className="text-sm">{tx({ vi: 'Nhập số hợp lệ để xem kết quả.', en: 'Enter valid numbers to see the result.', zh: '请输入有效数字以查看结果。' })}</p>
        ) : (
          out.map((x) => (
            <div key={x.label[1]} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <dt className="text-sm">{tri(x.label)}</dt>
              <dd className="text-lg font-bold tabular-nums">
                {x.v.toLocaleString(locale, { maximumFractionDigits: x.digits ?? 2 })}
                {unitLabel(x.unit) && (x.unit === 'pct' ? '%' : ` ${unitLabel(x.unit)}`)}
              </dd>
            </div>
          ))
        )}
      </dl>
    </div>
  );
};
