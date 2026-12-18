import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, ChevronDown, GraduationCap, ShieldAlert } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { TerminalLang } from './cryptoTerminalModel.ts';
import { FAQ, GLOSSARY, LEARN_STEPS, RISK_NOTE, pick } from './cryptoExchangeContent.ts';

export const CryptoLearnSection: React.FC<{ lang: TerminalLang }> = ({ lang }) => (
  <section className="space-y-5" aria-labelledby="cx-learn">
    <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-6 space-y-4">
      <h2 id="cx-learn" className="font-serif text-xl font-bold flex items-center gap-2">
        <GraduationCap className="w-5 h-5 text-[#146EBE]" />
        {tx({ vi: "Học giao dịch trong 3 bước", en: "Learn to trade in 3 steps", zh: "三步学会交易" })}
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {LEARN_STEPS.map((s) => (
          <div key={s.title.en} className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <h3 className="font-bold text-sm">{pick(s.title, lang)}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-600 dark:text-ink-300">{pick(s.body, lang)}</p>
          </div>
        ))}
      </div>
    </div>

    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-6 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <BookOpenCheck className="w-5 h-5 text-[#146EBE]" />
          {tx({ vi: "Thuật ngữ cần biết", en: "Key terms", zh: "关键术语" })}
        </h2>
        <dl className="grid gap-2.5 sm:grid-cols-2">
          {GLOSSARY.map((g) => (
            <div key={g.term.en} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <dt className="font-bold text-xs">{pick(g.term, lang)}</dt>
              <dd className="mt-1 text-[11px] leading-relaxed text-ink-600 dark:text-ink-300">{pick(g.def, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-6 space-y-3">
        <h2 className="font-serif text-lg font-bold">{tx({ vi: "Câu hỏi thường gặp", en: "Frequently asked questions", zh: "常见问题" })}</h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {FAQ.map((f, i) => (
            <details key={f.q.en} className="group py-2.5" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                {pick(f.q, lang)}
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">{pick(f.a, lang)}</p>
            </details>
          ))}
        </div>
        <div className="flex gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{pick(RISK_NOTE, lang)}</span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
          <Link to="/gia-crypto/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE]">
            {tx({ vi: "Bảng giá crypto →", en: "Crypto prices →", zh: "加密货币行情 →" })}
          </Link>
          <Link to="/mo-phong/blockchain/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE]">
            {tx({ vi: "Mô phỏng Blockchain →", en: "Blockchain demo →", zh: "区块链演示 →" })}
          </Link>
          <Link to="/mo-phong/defi-lab/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE]">
            {tx({ vi: "Phòng thí nghiệm DeFi →", en: "DeFi lab →", zh: "DeFi 实验室 →" })}
          </Link>
        </div>
      </div>
    </div>
  </section>
);
