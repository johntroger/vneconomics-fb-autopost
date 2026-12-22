import React, { useEffect, useState } from 'react';
import { Fuel } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { formatNum, formatVnd, type FuelData, type MacroLang } from '../macro/macroModel.ts';
import { fetchFuel, getCachedFuel } from '../macro/macroService.ts';
import { fuelName, priceOf } from './fuelModel.ts';

const AMOUNTS = [30000, 50000, 100000, 200000, 500000];

/** Sidebar: how many litres a given amount of money buys at today's zone 1 price. */
export const FuelSidebarCard: React.FC<{ lang: MacroLang }> = ({ lang }) => {
  const [fuel, setFuel] = useState<FuelData | null>(() => getCachedFuel());
  useEffect(() => {
    let alive = true;
    void fetchFuel().then((d) => {
      if (alive && d) setFuel(d);
    });
    return () => {
      alive = false;
    };
  }, []);
  const cols = ['ron95-iii', 'ron92', 'do-005s'].filter((id) => priceOf(fuel, id) > 0);
  if (!cols.length) return null;
  return (
    <>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Fuel className="w-4 h-4 text-[#EA580C]" />
        {tx({ vi: 'Đổ bao nhiêu tiền được mấy lít?', en: 'How many litres for your money?', zh: '花多少钱能加几升？' })}
      </h2>
      <table className="w-full text-xs tabular-nums">
        <thead>
          <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 align-bottom">
            <th className="py-1.5 pr-1 text-left font-semibold">{tx({ vi: 'Số tiền (đ)', en: 'Amount (VND)', zh: '金额（越南盾）' })}</th>
            {cols.map((id) => (
              <th key={id} className="py-1.5 pl-1 text-right font-semibold">
                {id === 'do-005s' ? tx({ vi: 'Diesel', en: 'Diesel', zh: '柴油' }) : <span title={fuelName(id, lang)}>{id === 'ron92' ? 'E5 RON 92' : 'E10 RON 95'}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
          {AMOUNTS.map((a) => (
            <tr key={a}>
              <td className="py-1.5 font-semibold">{formatVnd(a, lang)}</td>
              {cols.map((id) => (
                <td key={id} className="py-1.5 text-right">{formatNum(a / priceOf(fuel, id), lang, 2)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] text-ink-500">{tx({ vi: 'Đơn vị: lít, theo giá Petrolimex vùng 1.', en: 'In litres, at Petrolimex zone 1 prices.', zh: '单位：升，按 Petrolimex 一区价格计算。' })}</p>
    </>
  );
};
