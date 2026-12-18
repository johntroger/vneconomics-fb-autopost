import React from 'react';
import { GraduationCap } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { HOSE_TIMETABLE, pick, timelinePos, type SimLang } from './stockSimModel.ts';
import { FAQ, GLOSSARY, RULES } from './stockSimContent.ts';

const SLOT_COLOR: Record<string, string> = {
  ato: 'bg-amber-400',
  continuous: 'bg-emerald-500',
  lunch: 'bg-paper-300 dark:bg-ink-700',
  atc: 'bg-amber-400',
  putthrough: 'bg-sky-400',
};

function hmLabel(hm: number): string {
  return `${Math.floor(hm / 100)}:${String(hm % 100).padStart(2, '0')}`;
}

/** Market rules, the HOSE session timeline with a "now" marker, glossary and FAQ. */
export const StockSimLearn: React.FC<{ lang: SimLang; nowHm: number; tradingDay: boolean }> = ({ lang, nowHm, tradingDay }) => {
  const pos = tradingDay ? timelinePos(nowHm) : null;
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-5">
      <h2 className="font-serif text-xl font-bold inline-flex items-center gap-2">
        <GraduationCap className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Luật chơi của thị trường chứng khoán Việt Nam', en: 'How the Vietnamese stock market works', zh: '越南股市交易规则' })}
      </h2>

      <div>
        <h3 className="text-sm font-bold mb-2">{tx({ vi: 'Lịch một phiên giao dịch HOSE (giờ Việt Nam)', en: 'A HOSE trading day (Vietnam time)', zh: 'HOSE 交易日时间表（越南时间）' })}</h3>
        <div className="relative">
          <div className="flex h-8 rounded-lg overflow-hidden text-[10px] font-bold text-white">
            {HOSE_TIMETABLE.map((s) => {
              const w = ((timelinePos(s.to) ?? 1) - (timelinePos(s.from) ?? 0)) * 100;
              return (
                <div key={s.from} className={`${SLOT_COLOR[s.phase]} flex items-center justify-center px-1 truncate`} style={{ width: `${w}%` }} title={`${hmLabel(s.from)}–${hmLabel(s.to)} ${pick(s.label, lang)}`}>
                  <span className={`truncate ${s.phase === 'lunch' ? 'text-ink-600 dark:text-ink-300' : ''}`}>{pick(s.label, lang)}</span>
                </div>
              );
            })}
          </div>
          {pos !== null && (
            <div className="absolute -top-1 -bottom-1 w-0.5 bg-rose-600" style={{ left: `${pos * 100}%` }} aria-label={tx({ vi: 'Bây giờ', en: 'Now', zh: '现在' })}>
              <span className="absolute -top-4 -translate-x-1/2 text-[10px] font-bold text-rose-600 whitespace-nowrap">{tx({ vi: 'Bây giờ', en: 'Now', zh: '现在' })}</span>
            </div>
          )}
          <div className="flex justify-between text-[10px] text-ink-500 mt-1 tabular-nums">
            {['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-ink-500 mt-1.5">
          {tx({ vi: 'HNX không có phiên ATO: khớp liên tục từ 9:00. UPCoM khớp liên tục cả ngày, không có ATO và ATC.', en: 'HNX has no opening auction: continuous trading from 9:00. UPCoM trades continuously all day, without ATO or ATC.', zh: 'HNX 没有开盘竞价，9:00 起连续竞价。UPCoM 全天连续竞价，无 ATO 和 ATC。' })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {RULES.map((r) => (
          <div key={r.title.vi} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <h3 className="text-sm font-bold mb-1">{pick(r.title, lang)}</h3>
            <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(r.body, lang)}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-bold mb-2">{tx({ vi: 'Thuật ngữ trên bảng điện', en: 'Price board terms', zh: '行情表术语' })}</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          {GLOSSARY.map((g) => (
            <div key={g.term.vi} className="flex gap-2">
              <dt className="font-bold shrink-0 min-w-[120px]">{pick(g.term, lang)}</dt>
              <dd className="text-ink-600 dark:text-ink-300">{pick(g.def, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <h3 className="text-sm font-bold mb-2">{tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}</h3>
        <div className="space-y-2">
          {FAQ.map((f) => (
            <details key={f.q.vi} className="group p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <summary className="cursor-pointer text-sm font-semibold">{pick(f.q, lang)}</summary>
              <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(f.a, lang)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
