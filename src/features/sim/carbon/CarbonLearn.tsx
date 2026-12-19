import React from 'react';
import { BookOpen, CalendarClock, ExternalLink, Gavel, HelpCircle } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { pick, type CarbonLang } from './carbonSimModel.ts';
import { FAQ, GLOSSARY, RULES, SOURCES, TIMELINE } from './carbonSimContent.ts';

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-5';

/** Vietnam market timeline, pilot rules, glossary, FAQ and sources. */
export const CarbonLearn: React.FC<{ lang: CarbonLang }> = ({ lang }) => (
  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
    <section className={`${card} space-y-3`}>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <CalendarClock className="w-5 h-5 text-emerald-600" />
        {tx({ vi: 'Thị trường carbon Việt Nam: các mốc chính', en: 'Vietnam’s carbon market: key milestones', zh: '越南碳市场：关键节点' })}
      </h2>
      <ol className="relative border-l-2 border-emerald-200 dark:border-emerald-900 ml-2 space-y-3">
        {TIMELINE.map((t) => (
          <li key={pick(t.title, 'en')} className="pl-4 relative">
            <span className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full ring-2 ring-paper-50 dark:ring-ink-900 ${t.done ? 'bg-emerald-600' : 'bg-paper-300 dark:bg-ink-600'}`} />
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              {pick(t.date, lang)}
              {!t.done && <span className="ml-1.5 font-normal text-ink-500">{tx({ vi: '(sắp tới)', en: '(upcoming)', zh: '（即将）' })}</span>}
            </div>
            <div className="text-sm font-bold">{pick(t.title, lang)}</div>
            <p className="text-xs text-ink-600 dark:text-ink-300">{pick(t.body, lang)}</p>
          </li>
        ))}
      </ol>
    </section>

    <div className="space-y-4">
      <section className={`${card} space-y-2`}>
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <Gavel className="w-5 h-5 text-emerald-600" />
          {tx({ vi: 'Luật chơi của sàn thí điểm', en: 'Pilot exchange rules', zh: '试点平台规则' })}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {RULES.map((r) => (
            <div key={pick(r.title, 'en')} className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <div className="text-xs font-bold">{pick(r.title, lang)}</div>
              <p className="text-[11px] text-ink-600 dark:text-ink-300">{pick(r.body, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} space-y-2`}>
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          {tx({ vi: 'Thuật ngữ cần biết', en: 'Key terms', zh: '关键术语' })}
        </h2>
        <dl className="space-y-1.5">
          {GLOSSARY.map((g) => (
            <div key={pick(g.term, 'en')}>
              <dt className="text-xs font-bold">{pick(g.term, lang)}</dt>
              <dd className="text-[11px] text-ink-600 dark:text-ink-300">{pick(g.body, lang)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>

    <section className={`${card} space-y-2 xl:col-span-2`}>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-emerald-600" />
        {tx({ vi: 'Câu hỏi thường gặp', en: 'FAQ', zh: '常见问题' })}
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {FAQ.map((f) => (
          <details key={pick(f.q, 'en')} className="group p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <summary className="cursor-pointer text-xs font-bold">{pick(f.q, lang)}</summary>
            <p className="mt-1.5 text-[11px] text-ink-600 dark:text-ink-300">{pick(f.a, lang)}</p>
          </details>
        ))}
      </div>
      <div className="pt-2">
        <div className="text-[11px] font-bold text-ink-500 mb-1">{tx({ vi: 'Nguồn dữ liệu (kiểm tra 19/12/2026)', en: 'Sources (checked 19 Dec 2026)', zh: '数据来源（2026 年 12 月 19 日核对）' })}</div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-0.5">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#146EBE] hover:underline inline-flex items-start gap-1">
                <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </div>
);
