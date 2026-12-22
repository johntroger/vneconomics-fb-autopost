import React from 'react';
import { Gauge } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { type BondCurve, type EtfBoard, type FundsLang, type OpenFundsData, formatGrowth, formatNum, growthTone, typeStats } from './fundsModel.ts';

/** Sidebar: how wide results spread inside each group over 12 months (worst, middle, best). */
export const FundsSidebarCard: React.FC<{ funds: OpenFundsData | null; etf: EtfBoard | null; curve: BondCurve | null; deposit12: number; lang: FundsLang }> = ({ funds, etf, curve, deposit12, lang }) => {
  const list = funds?.funds || [];
  const etfY1 = (etf?.etfs || []).filter((e) => e.y1 !== null).sort((a, b) => (a.y1 as number) - (b.y1 as number));
  const rows = [
    ...(['BOND', 'BALANCED', 'STOCK'] as const).map((t) => {
      const s = typeStats(list, t, 'y1');
      return {
        id: t as string,
        label: t === 'BOND' ? tx({ vi: 'Quỹ trái phiếu', en: 'Bond funds', zh: '债券型基金' }) : t === 'BALANCED' ? tx({ vi: 'Quỹ cân bằng', en: 'Balanced funds', zh: '平衡型基金' }) : tx({ vi: 'Quỹ cổ phiếu', en: 'Equity funds', zh: '股票型基金' }),
        lo: s.worst ? { c: s.worst.code, v: s.worst.y1 } : null,
        hi: s.best ? { c: s.best.code, v: s.best.y1 } : null,
      };
    }),
    { id: 'ETF', label: 'ETF', lo: etfY1[0] ? { c: etfY1[0].s, v: etfY1[0].y1 } : null, hi: etfY1.length ? { c: etfY1[etfY1.length - 1].s, v: etfY1[etfY1.length - 1].y1 } : null },
  ].filter((r) => r.lo && r.hi);
  const gov = curve?.curve.y10;
  return (
    <>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Gauge className="w-4 h-4 text-[#146EBE]" />
        {tx({ vi: 'Chọn sai quỹ, chênh bao nhiêu?', en: 'How much does the choice matter?', zh: '选错基金差多少？' })}
      </h2>
      <p className="text-[11px] text-ink-500 dark:text-ink-400">
        {tx({ vi: 'Quỹ kém nhất và tốt nhất mỗi nhóm trong 12 tháng qua.', en: 'Worst and best fund of each group over the past 12 months.', zh: '近 12 个月各类最差与最好的基金。' })}
      </p>
      <table className="w-full text-xs tabular-nums">
        <thead>
          <tr className="text-ink-500 dark:text-ink-400 border-b border-paper-200 dark:border-ink-800">
            <th className="py-1.5 text-left">{tx({ vi: 'Nhóm', en: 'Group', zh: '类别' })}</th>
            <th className="py-1.5 text-right">{tx({ vi: 'Kém nhất', en: 'Worst', zh: '最差' })}</th>
            <th className="py-1.5 text-right">{tx({ vi: 'Tốt nhất', en: 'Best', zh: '最好' })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="py-2 font-semibold">{r.label}</td>
              {[r.lo, r.hi].map((x, i) => (
                <td key={i} className="py-2 text-right">
                  <strong className={growthTone(x?.v)}>{formatGrowth(x?.v, lang)}</strong>
                  <span className="block text-[10px] text-ink-500 dark:text-ink-400">{x?.c}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] text-ink-700 dark:text-paper-300 leading-relaxed">
        {deposit12 > 0 &&
          tx({ vi: `Mốc an toàn để so: gửi 12 tháng ${formatNum(deposit12, 'vi')}%`, en: `Safe benchmarks: 12-month deposit ${formatNum(deposit12, 'en')}%`, zh: `安全基准：12 个月存款 ${formatNum(deposit12, 'zh')}%` })}
        {gov && deposit12 > 0 ? tx({ vi: `, trái phiếu Chính phủ 10 năm ${formatNum(gov, 'vi')}%`, en: `, 10-year government bond ${formatNum(gov, 'en')}%`, zh: `，10 年期政府债 ${formatNum(gov, 'zh')}%` }) : ''}
        {deposit12 > 0 && tx({ vi: '.', en: '.', zh: '。' })}
      </p>
    </>
  );
};
