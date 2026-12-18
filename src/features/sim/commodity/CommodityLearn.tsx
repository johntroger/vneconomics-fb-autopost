import React from 'react';
import { BookOpen, ChevronDown, ScrollText } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { MONTH_CODES, pick, type CommodityLang } from './commoditySimModel.ts';
import { FAQ, LEARN, RULES } from './commoditySimContent.ts';

export const CommodityLearn: React.FC<{ lang: CommodityLang }> = ({ lang }) => {
  const monthName = (i: number) => new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, i, 1)));
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <section className="xl:col-span-2 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-600" />
          {tx({ vi: 'Học nhanh về hợp đồng tương lai hàng hóa', en: 'Commodity futures in six cards', zh: '六张卡片了解商品期货' })}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LEARN.map((card) => (
            <article key={card.title.en} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <h3 className="font-bold text-sm mb-1">{pick(card.title, lang)}</h3>
              <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(card.body, lang)}</p>
            </article>
          ))}
        </div>
        <div>
          <h3 className="font-bold text-xs mb-1.5">{tx({ vi: 'Bảng chữ cái tháng đáo hạn', en: 'Month codes', zh: '月份代码' })}</h3>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1 text-center text-[11px] tabular-nums">
            {MONTH_CODES.map((code, i) => (
              <div key={code} className="py-1 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                <div className="font-extrabold text-amber-700 dark:text-amber-300">{code}</div>
                <div className="text-[10px] text-ink-500">{monthName(i)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-amber-600" />
          {tx({ vi: 'Luật của sàn mô phỏng', en: 'Simulator rules', zh: '模拟交易规则' })}
        </h2>
        <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-200 list-disc pl-4">
          {RULES.map((r) => (
            <li key={r.en}>{pick(r, lang)}</li>
          ))}
        </ul>
      </section>

      <section className="xl:col-span-3 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5">
        <h2 className="font-serif text-lg font-bold mb-2">{tx({ vi: 'Câu hỏi thường gặp', en: 'FAQ', zh: '常见问题' })}</h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {FAQ.map((f) => (
            <details key={f.q.en} className="group py-2.5">
              <summary className="flex items-center justify-between gap-2 cursor-pointer list-none font-semibold text-sm">
                {pick(f.q, lang)}
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-1.5 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(f.a, lang)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
