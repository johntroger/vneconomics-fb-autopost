import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { type AgriItem, type AgriLang, formatPrice, harvestResult, pickTri } from './agriModel.ts';

const input = 'w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-xs';

/** Sidebar: revenue and break-even price of one harvest at the price on the page. */
export const AgriHarvestCard: React.FC<{ items: AgriItem[]; lang: AgriLang }> = ({ items, lang }) => {
  const options = useMemo(() => items.filter((i) => i.currency === 'VND' && (i.stage === '' || i.stage === 'thu-mua')), [items]);
  const [id, setId] = useState('cf-dak-lak');
  const [area, setArea] = useState(1);
  const [yieldT, setYieldT] = useState(3);
  const [cost, setCost] = useState(0);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const item = options.find((i) => i.id === id) || options[0];
  if (!item) return null;
  const price = customPrice ?? item.price;
  const r = harvestResult({ areaHa: area, yieldTonneHa: yieldT, price, costPerHa: cost * 1e6 });
  const money = (v: number) => `${v < 0 ? '−' : ''}${formatPrice(Math.abs(v), lang).replace('—', '0')} ${tx({ vi: 'đ', en: 'VND', zh: '越南盾' })}`;
  const num = (v: string) => Math.max(0, Number(v) || 0);
  return (
    <>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Calculator className="w-4 h-4 text-[#4D7C0F]" />
        {tx({ vi: 'Tính tiền một vụ', en: 'Harvest revenue', zh: '一季收入计算' })}
      </h2>
      <div className="space-y-3 text-xs">
        <label className="block">
          <span className="font-semibold block mb-1">{tx({ vi: 'Mặt hàng', en: 'Product', zh: '品种' })}</span>
          <select value={item.id} onChange={(e) => { setId(e.target.value); setCustomPrice(null); }} className={input}>
            {options.map((i) => (
              <option key={i.id} value={i.id}>{pickTri(i.name, lang)}, {pickTri(i.region, lang)}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="font-semibold block mb-1">{tx({ vi: 'Diện tích (ha)', en: 'Area (ha)', zh: '面积（公顷）' })}</span>
            <input type="number" min={0} step={0.1} value={area} onChange={(e) => setArea(num(e.target.value))} className={input} /></label>
          <label className="block"><span className="font-semibold block mb-1">{tx({ vi: 'Năng suất (tấn/ha)', en: 'Yield (t/ha)', zh: '单产（吨/公顷）' })}</span>
            <input type="number" min={0} step={0.1} value={yieldT} onChange={(e) => setYieldT(num(e.target.value))} className={input} /></label>
          <label className="block"><span className="font-semibold block mb-1">{tx({ vi: 'Giá bán (đ/kg)', en: 'Price (VND/kg)', zh: '售价（越南盾/公斤）' })}</span>
            <input type="number" min={0} step={100} value={price} onChange={(e) => setCustomPrice(num(e.target.value))} className={input} /></label>
          <label className="block"><span className="font-semibold block mb-1">{tx({ vi: 'Chi phí (triệu đ/ha)', en: 'Cost (m VND/ha)', zh: '成本（百万盾/公顷）' })}</span>
            <input type="number" min={0} step={5} value={cost} onChange={(e) => setCost(num(e.target.value))} className={input} /></label>
        </div>
        <dl className="p-3.5 rounded-xl bg-lime-50/70 dark:bg-lime-950/30 border border-lime-700/30 space-y-1.5 tabular-nums">
          <div><dt className="text-[11px] text-ink-500">{tx({ vi: 'Doanh thu', en: 'Revenue', zh: '收入' })}</dt><dd className="text-xl font-bold text-[#3F6212] dark:text-lime-300">{money(r.revenue)}</dd></div>
          {cost > 0 && (
            <>
              <div className="flex justify-between"><dt>{tx({ vi: 'Lãi (lỗ)', en: 'Profit (loss)', zh: '盈亏' })}</dt><dd className={`font-bold ${r.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{money(r.profit)}</dd></div>
              <div className="flex justify-between"><dt>{tx({ vi: 'Giá hòa vốn', en: 'Break-even price', zh: '保本价' })}</dt><dd className="font-bold">{formatPrice(r.breakEven, lang)} {tx({ vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' })}</dd></div>
            </>
          )}
        </dl>
        <p className="text-[11px] text-ink-500">{tx({ vi: 'Năng suất ban đầu chỉ là số ví dụ. Nhập số của vườn, ruộng và chi phí thật để ra lãi, giá hòa vốn.', en: 'The starting yield is only an example. Enter your own yield and costs to get profit and break-even price.', zh: '初始单产仅为示例。输入实际单产与成本即可得到盈亏和保本价。' })}</p>
      </div>
    </>
  );
};
