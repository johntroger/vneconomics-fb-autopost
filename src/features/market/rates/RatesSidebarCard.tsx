import React from 'react';
import { Landmark } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { BankRateItem } from '../marketFeedService.ts';
import { type RateChannel, type RatesLang, TERMS, formatRatePct, rateOf, termLabel, termStats } from './ratesModel.ts';

/** Sidebar: the selected bank's full rate sheet against the market average and the best rate per term. */
export const RatesSidebarCard: React.FC<{ banks: BankRateItem[]; channel: RateChannel; selectedBank: string; lang: RatesLang }> = ({ banks, channel, selectedBank, lang }) => {
  const bank = banks.find((b) => b.bank === selectedBank) || banks[0];
  if (!bank) return null;
  return (
    <>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Landmark className="w-4 h-4 text-emerald-600" />
        {tx({ vi: `Biểu lãi suất ${bank.bank}`, en: `${bank.bank} rate sheet`, zh: `${bank.bank} 利率表` })}
      </h2>
      <p className="text-[11px] text-ink-500">
        {tx({
          vi: 'So với bình quân và mức cao nhất thị trường. Bấm ngân hàng trong bảng để đổi.',
          en: 'Against the market average and best rate. Click a bank in the table to switch.',
          zh: '与市场平均和最高利率对比。点击表中银行可切换。',
        })}
      </p>
      <table className="w-full text-xs tabular-nums">
        <thead>
          <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
            <th className="py-1.5 text-left">{tx({ vi: 'Kỳ hạn', en: 'Term', zh: '期限' })}</th>
            <th className="py-1.5 text-right">{bank.bank}</th>
            <th className="py-1.5 text-right">{tx({ vi: 'Bình quân', en: 'Avg', zh: '平均' })}</th>
            <th className="py-1.5 text-right">{tx({ vi: 'Cao nhất', en: 'Best', zh: '最高' })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
          {TERMS.map((t) => {
            const v = rateOf(bank, t, channel);
            const s = termStats(banks, t, channel);
            const above = v > 0 && v >= s.avg;
            return (
              <tr key={t}>
                <td className="py-1.5 font-semibold">{termLabel(t, lang, true)}</td>
                <td className={`py-1.5 text-right font-bold ${v === 0 ? 'text-ink-400' : above ? 'text-emerald-600' : 'text-rose-600'}`}>{formatRatePct(v, lang)}</td>
                <td className="py-1.5 text-right text-ink-600 dark:text-ink-300">{formatRatePct(s.avg, lang)}</td>
                <td className="py-1.5 text-right text-ink-600 dark:text-ink-300">{formatRatePct(s.max, lang)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
};
