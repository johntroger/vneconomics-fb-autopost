import React, { useMemo, useState } from 'react';
import { Calculator, Coins, LineChart, Scale } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { vnTodayLabel } from '../gold/goldModel.ts';
import { formatNum, vnDateTime, type CommodityHistory } from '../macro/macroModel.ts';
import { MarketPageFrame } from '../shared/MarketPageFrame.tsx';
import { marketPage } from '../marketPages.ts';
import { Chips, FeedPlaceholder, HistoryBlock, Pct, RefreshButton, Section, Stat, cardClass, inputClass, labelClass } from '../shared/marketUi.tsx';
import { pickTri } from '../shared/text.ts';
import { useFeed } from '../shared/useFeed.ts';
import { SILVER_SOURCES, silverFaq, silverSeoDesc } from './silverContent.ts';
import { SILVER_RANGES, TAELS_PER_KG, holding, silverFacts, vndTael, worldLine, type SilverBoard, type SilverDays, type SilverHistory } from './silverModel.ts';

const ACCENT = marketPage('silver').accentColor;

const HoldingCalculator: React.FC<{ buy: number; sell: number }> = ({ buy, sell }) => {
  const lang = getLanguage();
  const [unit, setUnit] = useState<'tael' | 'kg'>('tael');
  const [qty, setQty] = useState('10');
  const [paid, setPaid] = useState('');
  const paidNum = paid === '' ? sell : Number(paid) * 1000;
  const r = holding(Number(qty) * (unit === 'kg' ? TAELS_PER_KG : 1), paidNum, buy);
  return (
    <div className={`${cardClass} p-5 space-y-4`}>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2">
        <Calculator className="w-4 h-4" style={{ color: ACCENT }} />
        {tx({ vi: 'Bán lại hôm nay lãi hay lỗ?', en: 'Profit or loss if you sell today', zh: '今天卖出是赚是亏？' })}
      </h2>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className={labelClass}>{tx({ vi: 'Số lượng', en: 'Quantity', zh: '数量' })}</span>
          <input type="number" min={0} step="any" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} className={inputClass} />
        </label>
        <label className="space-y-1">
          <span className={labelClass}>{tx({ vi: 'Đơn vị', en: 'Unit', zh: '单位' })}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value as 'tael' | 'kg')} className={inputClass}>
            <option value="tael">{tx({ vi: 'lượng', en: 'tael', zh: '两' })}</option>
            <option value="kg">kg</option>
          </select>
        </label>
      </div>
      <label className="space-y-1 block">
        <span className={labelClass}>{tx({ vi: 'Giá đã mua (nghìn đồng/lượng)', en: 'Price paid (thousand VND per tael)', zh: '买入价（千越南盾/两）' })}</span>
        <input type="number" min={0} step="any" inputMode="decimal" value={paid} placeholder={sell ? String(Math.round(sell / 1000)) : ''} onChange={(e) => setPaid(e.target.value)} className={inputClass} />
      </label>
      {r ? (
        <dl className="text-sm divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
          {[
            [tx({ vi: 'Tiền đã bỏ ra', en: 'You paid', zh: '买入成本' }), vndTael(r.cost, lang)],
            [tx({ vi: 'Bán lại hôm nay được', en: 'You would get today', zh: '今天可得' }), vndTael(r.value, lang)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-ink-500 dark:text-ink-400">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
          <div className="flex justify-between gap-3 py-2">
            <dt className="text-ink-500 dark:text-ink-400">{r.profit >= 0 ? tx({ vi: 'Lãi', en: 'Profit', zh: '盈利' }) : tx({ vi: 'Lỗ', en: 'Loss', zh: '亏损' })}</dt>
            <dd className="font-bold">{formatNum(Math.abs(r.profit), lang, 0)} (<Pct v={r.profitPct} decimals={1} />)</dd>
          </div>
          {r.needPct > 0 && (
            <p className="pt-3 text-xs text-ink-700 dark:text-paper-300">
              {tx({
                vi: `Giá mua vào của cửa hàng cần tăng thêm ${formatNum(r.needPct, 'vi', 1)}%, lên ${vndTael(r.breakEvenBuy, 'vi')} đồng/lượng, thì bạn hòa vốn.`,
                en: `The shop’s buying price has to rise another ${formatNum(r.needPct, 'en', 1)}%, to ${vndTael(r.breakEvenBuy, 'en')} VND per tael, for you to break even.`,
                zh: `店铺买入价需再上涨 ${formatNum(r.needPct, 'zh', 1)}%，至每两 ${vndTael(r.breakEvenBuy, 'zh')} 越南盾，您才能保本。`,
              })}
            </p>
          )}
        </dl>
      ) : (
        <p className="text-xs text-ink-500">{tx({ vi: 'Nhập số lượng và giá đã mua để tính.', en: 'Enter a quantity and the price you paid.', zh: '请输入数量与买入价。' })}</p>
      )}
    </div>
  );
};

export const SilverPage: React.FC = () => {
  const lang = getLanguage();
  const board = useFeed<SilverBoard>('feed=silver_vn', { ttlMs: 60_000, pollMs: 5 * 60_000 });
  const [days, setDays] = useState<SilverDays>(90);
  const range = SILVER_RANGES.find((r) => r.id === days)!;
  const hist = useFeed<SilverHistory>(`feed=silver_history&days=${days}`, { ttlMs: 30 * 60_000 });
  const world = useFeed<CommodityHistory>(`feed=commodity_history&symbol=${encodeURIComponent('SI=F')}&range=${range.world}`, { ttlMs: 30 * 60_000 });
  const d = board.data;
  const f = useMemo(() => silverFacts(d), [d]);
  const usdVnd = d?.world.usdVnd ?? 0;
  // Biểu đồ tính theo nghìn đồng để nhãn trục đủ chỗ trên điện thoại
  const points = useMemo(() => (hist.data?.points ?? []).map((p) => ({ t: p.t, v: p.sell / 1000 })), [hist.data]);
  const compare = useMemo(() => worldLine(world.data?.points ?? [], usdVnd / 1000, points[0]?.t ?? 0), [world.data, usdVnd, points]);
  const faq = useMemo(() => silverFaq(f, lang), [f, lang]);
  const unit = (u: 'tael' | 'kg') => (u === 'kg' ? 'kg' : tx({ vi: 'lượng', en: 'tael', zh: '两' }));
  const perTael = tx({ vi: 'đồng/lượng', en: 'VND per tael', zh: '越南盾/两' });

  return (
    <MarketPageFrame
      type="silver"
      titleTail={tx({ vi: 'bạc miếng, bạc thỏi 999 Phú Quý', en: 'Phu Quy 999 bars', zh: 'Phu Quy 999 银条' })}
      seoDesc={silverSeoDesc(f, vnTodayLabel(), lang)}
      faq={faq}
      sources={SILVER_SOURCES}
      note={tx({
        vi: 'Giá niêm yết của một thương hiệu, cửa hàng khác có thể chênh. Bạc thế giới là hợp đồng tương lai COMEX, đổi ra đồng theo tỷ giá Yahoo. Trang chỉ để tham khảo, không phải lời khuyên mua bán.',
        en: 'Listed prices of one brand; other shops may differ. World silver is the COMEX futures price converted at the Yahoo exchange rate. For reference only, not investment advice.',
        zh: '以上为单一品牌的挂牌价，其他店铺可能不同。国际银价为 COMEX 期货价，按 Yahoo 汇率折算。仅供参考，不构成投资建议。',
      })}
      related={[
        { to: '/gia-vang/', title: tx({ vi: 'Giá vàng', en: 'Gold prices', zh: '金价' }), desc: tx({ vi: 'SJC, nhẫn 9999 và chênh lệch thế giới', en: 'SJC bars, 9999 rings and the world gap', zh: 'SJC、9999 金戒指与国际价差' }) },
        { to: '/thi-truong/vi-mo-hang-hoa/', title: tx({ vi: 'Vĩ mô & Hàng hóa', en: 'Macro & commodities', zh: '宏观与大宗商品' }), desc: tx({ vi: 'Đồng, bạch kim, dầu Brent và 17 mặt hàng khác', en: 'Copper, platinum, Brent and 17 more', zh: '铜、铂、布伦特原油等' }) },
        { to: '/mo-phong/san-hang-hoa/', title: tx({ vi: 'Tập giao dịch bạc', en: 'Practise trading silver', zh: '模拟交易白银' }), desc: tx({ vi: 'Sàn hàng hóa mô phỏng với giá thật', en: 'Commodity simulator with real prices', zh: '真实价格的商品模拟交易所' }) },
      ]}
      aiContext={() => `Phu Quy 999 bar buy=${f.buy}, sell=${f.sell} VND/tael; world silver=${d?.world.silver?.price ?? 'n/a'} USD/oz; premium=${f.premiumPct.toFixed(1)}%; gold/silver ratio=${f.ratio.toFixed(0)}`}
      sidebar={<HoldingCalculator buy={f.buy} sell={f.sell} />}
    >
      <Section
        id="silver-board"
        icon={Coins}
        accent={ACCENT}
        title={tx({ vi: 'Bảng giá bạc Phú Quý', en: 'Phu Quy silver board', zh: 'Phu Quy 银价表' })}
        sub={d?.priceAt ? tx({ vi: `Cửa hàng cập nhật lúc ${vnDateTime(d.priceAt)}. Giá đã gồm thuế GTGT.`, en: `Updated by the shop at ${vnDateTime(d.priceAt)}, Vietnam time. VAT included.`, zh: `店铺更新时间：${vnDateTime(d.priceAt)}（越南时间），含增值税。` }) : undefined}
        right={<RefreshButton loading={board.loading} onClick={board.refresh} />}
      >
        {f.bar ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat big label={tx({ vi: 'Bán ra, 1 lượng', en: 'Sell, 1 tael', zh: '卖出，1 两' })} value={vndTael(f.sell, lang)} sub={<><Pct v={d?.ch1d} /> {tx({ vi: 'so với hôm qua', en: 'vs yesterday', zh: '较昨日' })}</>} />
              <Stat big label={tx({ vi: 'Mua vào, 1 lượng', en: 'Buy, 1 tael', zh: '买入，1 两' })} value={vndTael(f.buy, lang)} sub={tx({ vi: `Chênh mua bán ${formatNum(f.spreadPct, 'vi', 1)}%`, en: `Spread ${formatNum(f.spreadPct, 'en', 1)}%`, zh: `买卖价差 ${formatNum(f.spreadPct, 'zh', 1)}%` })} />
              <Stat big label={tx({ vi: 'Thế giới quy đổi, 1 lượng', en: 'World price, 1 tael', zh: '国际折算，1 两' })} value={vndTael(f.worldVnd, lang)} sub={d?.world.silver ? <>{formatNum(d.world.silver.price, lang, 2)} USD/oz <Pct v={d.world.silver.ch1d} /></> : undefined} />
              <Stat big label={tx({ vi: 'Trong nước cao hơn', en: 'Domestic premium', zh: '国内溢价' })} value={f.worldVnd ? `${formatNum(f.premiumPct, lang, 1)}%` : '—'} sub={f.worldVnd ? `${vndTael(f.premium, lang)} ${perTael}` : undefined} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead>
                  <tr className="text-xs text-ink-500 border-b border-paper-200 dark:border-ink-800">
                    <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Sản phẩm', en: 'Product', zh: '产品' })}</th>
                    <th className="py-2 px-2 text-right font-semibold">{tx({ vi: 'Mua vào', en: 'Buy', zh: '买入' })}</th>
                    <th className="py-2 pl-2 text-right font-semibold">{tx({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {d!.items.map((i) => (
                    <tr key={i.id}>
                      <td className="py-2.5 pr-2">
                        <span className="font-semibold">{pickTri(i.name, lang)}</span>
                        <span className="block text-xs text-ink-500">{tx({ vi: `đồng/${unit(i.unit)}`, en: `VND per ${unit(i.unit)}`, zh: `越南盾/${i.unit === 'kg' ? '公斤' : '两'}` })}</span>
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">{formatNum(i.buy, lang, 0)}</td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap font-bold">{i.sell ? formatNum(i.sell, lang, 0) : tx({ vi: 'chỉ mua lại', en: 'buy-back only', zh: '仅回收' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <FeedPlaceholder loading={board.loading} onRetry={board.refresh} />
        )}
      </Section>

      <Section
        id="silver-chart"
        icon={LineChart}
        accent={ACCENT}
        title={tx({ vi: 'Giá bán ra theo thời gian', en: 'Selling price over time', zh: '卖出价走势' })}
        sub={tx({ vi: 'Nghìn đồng/lượng. Đường đứt là bạc thế giới đổi ra đồng theo tỷ giá hôm nay. Khoảng cách giữa hai đường là phần trong nước cao hơn.', en: 'Thousand VND per tael. The dashed line is world silver converted at today’s exchange rate. The gap between the lines is the domestic premium.', zh: '单位：千越南盾/两。虚线为按今日汇率折算的国际银价，两线之间即国内溢价。' })}
        right={<Chips accent={ACCENT} label={tx({ vi: 'Khoảng thời gian', en: 'Time range', zh: '时间范围' })} options={SILVER_RANGES.map((r) => ({ id: r.id, label: pickTri(r.label, lang) }))} value={days} onChange={setDays} />}
      >
        <HistoryBlock
          points={points}
          range={days === 7 ? '1mo' : range.world}
          color={ACCENT}
          decimals={0}
          unit={tx({ vi: 'nghìn đồng/lượng', en: 'thousand VND/tael', zh: '千越南盾/两' })}
          loading={hist.loading}
          onRetry={hist.refresh}
          compare={compare.length > 1 ? { points: compare, color: '#D97706', label: tx({ vi: 'Bạc thế giới quy đổi', en: 'World silver, converted', zh: '国际银价折算' }) } : null}
        />
        {d && d.high52 !== null && d.low52 !== null && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label={tx({ vi: '1 tuần', en: '1 week', zh: '1 周' })} value={<Pct v={d.ch1w} />} />
            <Stat label={tx({ vi: '1 tháng', en: '1 month', zh: '1 个月' })} value={<Pct v={d.ch1m} />} />
            <Stat label={tx({ vi: '1 năm', en: '1 year', zh: '1 年' })} value={<Pct v={d.ch1y} />} />
            <Stat label={tx({ vi: 'Thấp nhất, cao nhất 1 năm', en: '1-year low and high', zh: '一年最低与最高' })} value={<span className="text-sm">{vndTael(d.low52, lang)} – {vndTael(d.high52, lang)}</span>} />
          </div>
        )}
      </Section>

      {f.ratio > 0 && (
        <Section
          id="silver-ratio"
          icon={Scale}
          accent={ACCENT}
          title={tx({ vi: `Một ounce vàng đổi được ${formatNum(f.ratio, 'vi', 0)} ounce bạc`, en: `One ounce of gold buys ${formatNum(f.ratio, 'en', 0)} ounces of silver`, zh: `一盎司黄金可换 ${formatNum(f.ratio, 'zh', 0)} 盎司白银` })}
          sub={tx({ vi: 'Tỷ lệ càng cao, bạc càng rẻ so với vàng.', en: 'The higher the ratio, the cheaper silver is relative to gold.', zh: '比值越高，白银相对黄金越便宜。' })}
        >
          <div className="relative h-3 rounded-full" style={{ background: 'linear-gradient(90deg, #64748B, #D6D3D1 50%, #D97706)' }} aria-hidden="true">
            <span className="absolute top-1/2 w-5 h-5 rounded-full border-4 border-white bg-ink-950 shadow" style={{ left: `${Math.max(0, Math.min(100, ((f.ratio - 30) / 90) * 100))}%`, transform: 'translate(-50%, -50%)' }} />
          </div>
          <div className="flex justify-between text-xs text-ink-500 tabular-nums">
            <span>{tx({ vi: '30: bạc đắt', en: '30: silver expensive', zh: '30：白银偏贵' })}</span>
            <span>{tx({ vi: '120: bạc rẻ', en: '120: silver cheap', zh: '120：白银偏便宜' })}</span>
          </div>
          {f.kiloSaving !== null && Math.abs(f.kiloSaving) >= 0.05 && (
            <p className="text-sm text-ink-700 dark:text-paper-300">
              {f.kiloSaving > 0
                ? tx({ vi: `Tính trên mỗi lượng, thỏi 1 kg rẻ hơn bạc miếng 1 lượng ${formatNum(f.kiloSaving, 'vi', 2)}%.`, en: `Per tael, the 1 kg bar costs ${formatNum(f.kiloSaving, 'en', 2)}% less than the 1 tael bar.`, zh: `按每两计算，1 公斤银条比 1 两银片便宜 ${formatNum(f.kiloSaving, 'zh', 2)}%。` })
                : tx({ vi: `Tính trên mỗi lượng, thỏi 1 kg đắt hơn bạc miếng 1 lượng ${formatNum(-f.kiloSaving, 'vi', 2)}%.`, en: `Per tael, the 1 kg bar costs ${formatNum(-f.kiloSaving, 'en', 2)}% more than the 1 tael bar.`, zh: `按每两计算，1 公斤银条比 1 两银片贵 ${formatNum(-f.kiloSaving, 'zh', 2)}%。` })}
            </p>
          )}
        </Section>
      )}
    </MarketPageFrame>
  );
};
