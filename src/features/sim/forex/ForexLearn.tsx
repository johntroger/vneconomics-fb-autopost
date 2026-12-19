import React, { useState } from 'react';
import { BookOpen, Calculator, ChevronDown, ScrollText } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { STANDARD_LOT, pairLabelOf, pick, positionSizeLots, type FxLang, type FxPair } from './forexSimModel.ts';
import { FAQ, LEARN, RULES } from './forexSimContent.ts';

const PositionSizer: React.FC<{ lang: FxLang; x: FxPair; vnd: Record<string, number> }> = ({ lang, x, vnd }) => {
  const [account, setAccount] = useState('10000');
  const [risk, setRisk] = useState('1');
  const [stop, setStop] = useState('25');
  const loc = lang === 'vi' ? 'vi-VN' : 'en-US';
  const quoteUsd = vnd[x.quote] && vnd.USD ? vnd[x.quote] / vnd.USD : 0;
  const pipLotUsd = STANDARD_LOT * x.pip * quoteUsd;
  const lots = positionSizeLots(Number(account), Number(risk), Number(stop), pipLotUsd);
  const riskUsd = (Number(account) || 0) * ((Number(risk) || 0) / 100);
  const inputCls = 'w-full px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-xs';
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3">
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Calculator className="w-5 h-5 text-teal-600" />
        {tx({ vi: 'Máy tính khối lượng lệnh', en: 'Position size calculator', zh: '仓位计算器' })}
      </h2>
      <p className="text-xs text-ink-600 dark:text-ink-300">
        {tx({
          vi: `Bao nhiêu lot ${pairLabelOf(x)} thì nếu chạm cắt lỗ bạn chỉ mất đúng phần trăm tài khoản đã định?`,
          en: `How many lots of ${pairLabelOf(x)} make a stop-out cost exactly the share of the account you chose?`,
          zh: `交易多少手 ${pairLabelOf(x)}，才能在止损时只损失账户的设定比例？`,
        })}
      </p>
      <div className="grid grid-cols-3 gap-2 text-[11px]">
        <label className="space-y-1">
          <span className="font-semibold">{tx({ vi: 'Tài khoản (USD)', en: 'Account (USD)', zh: '账户（美元）' })}</span>
          <input type="number" min={0} inputMode="decimal" value={account} onChange={(e) => setAccount(e.target.value)} className={inputCls} />
        </label>
        <label className="space-y-1">
          <span className="font-semibold">{tx({ vi: 'Rủi ro (%)', en: 'Risk (%)', zh: '风险（%）' })}</span>
          <input type="number" min={0} step="0.1" inputMode="decimal" value={risk} onChange={(e) => setRisk(e.target.value)} className={inputCls} />
        </label>
        <label className="space-y-1">
          <span className="font-semibold">{tx({ vi: 'Cắt lỗ (pip)', en: 'Stop (pips)', zh: '止损（点）' })}</span>
          <input type="number" min={0} inputMode="decimal" value={stop} onChange={(e) => setStop(e.target.value)} className={inputCls} />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
        <div className="p-2 rounded-xl bg-teal-500/10">
          <div className="text-[10px] text-ink-500">{tx({ vi: 'Khối lượng', en: 'Size', zh: '手数' })}</div>
          <div className="text-base font-extrabold text-teal-700 dark:text-teal-300">{lots > 0 ? lots.toLocaleString(loc, { maximumFractionDigits: 2 }) : '—'} lot</div>
        </div>
        <div className="p-2 rounded-xl bg-paper-100 dark:bg-ink-950">
          <div className="text-[10px] text-ink-500">{tx({ vi: 'Số tiền rủi ro', en: 'Amount at risk', zh: '风险金额' })}</div>
          <div className="text-base font-extrabold">{riskUsd.toLocaleString(loc, { maximumFractionDigits: 0 })} USD</div>
        </div>
        <div className="p-2 rounded-xl bg-paper-100 dark:bg-ink-950">
          <div className="text-[10px] text-ink-500">{tx({ vi: '1 pip / 1 lot', en: '1 pip / 1 lot', zh: '1 点 / 1 手' })}</div>
          <div className="text-base font-extrabold">{pipLotUsd > 0 ? pipLotUsd.toLocaleString(loc, { maximumFractionDigits: 2 }) : '—'} USD</div>
        </div>
      </div>
      <p className="text-[10px] text-ink-500">
        {tx({ vi: 'Công thức: lot = (tài khoản × % rủi ro) ÷ (số pip cắt lỗ × giá trị 1 pip của 1 lot). Giá trị pip quy đổi sang USD theo tỷ giá hiện tại.', en: 'Formula: lots = (account × risk %) ÷ (stop pips × pip value of one lot). Pip value converted to USD at current rates.', zh: '公式：手数 = （账户 × 风险%）÷（止损点数 × 1 手每点价值）。每点价值按当前汇率换算为美元。' })}
      </p>
    </section>
  );
};

export const ForexLearn: React.FC<{ lang: FxLang; x: FxPair; vnd: Record<string, number> }> = ({ lang, x, vnd }) => (
  <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
    <section className="xl:col-span-2 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3">
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-teal-600" />
        {tx({ vi: 'Học nhanh về thị trường ngoại hối', en: 'Forex in six cards', zh: '六张卡片了解外汇' })}
      </h2>
      <p className="text-xs text-ink-600 dark:text-ink-300">
        {tx({
          vi: 'Ngoại hối là thị trường tài chính lớn nhất thế giới: khoảng 9.600 tỷ USD mỗi ngày (khảo sát BIS tháng 4/2025), đô la Mỹ có mặt ở 89% giao dịch.',
          en: 'Forex is the world’s largest financial market: about 9.6 trillion USD a day (BIS survey, April 2025), with the dollar on one side of 89% of trades.',
          zh: '外汇是全球最大的金融市场：日均约 9.6 万亿美元（国际清算银行 2025 年 4 月调查），89% 的交易一方为美元。',
        })}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LEARN.map((card) => (
          <article key={card.title.en} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <h3 className="font-bold text-sm mb-1">{pick(card.title, lang)}</h3>
            <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(card.body, lang)}</p>
          </article>
        ))}
      </div>
    </section>

    <div className="space-y-4">
      <PositionSizer lang={lang} x={x} vnd={vnd} />
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-teal-600" />
          {tx({ vi: 'Luật của sàn mô phỏng', en: 'Simulator rules', zh: '模拟交易规则' })}
        </h2>
        <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-200 list-disc pl-4">
          {RULES.map((r) => (
            <li key={r.en}>{pick(r, lang)}</li>
          ))}
        </ul>
      </section>
    </div>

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
