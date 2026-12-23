import { formatNum } from '../macro/macroModel.ts';
import type { FaqItem } from '../shared/marketSeo.ts';
import type { SourceLink } from '../shared/marketUi.tsx';
import type { MarketLang } from '../shared/text.ts';
import { vndTael, type SilverFacts } from './silverModel.ts';

export const SILVER_SOURCES: SourceLink[] = [
  { label: 'Phú Quý', url: 'https://giabac.phuquygroup.vn/' },
  { label: 'Yahoo Finance (SI=F, GC=F)', url: 'https://finance.yahoo.com/quote/SI=F/' },
];

export function silverSeoDesc(f: SilverFacts, today: string, lang: MarketLang): string {
  if (!f.sell) return '';
  const [b, s, p] = [vndTael(f.buy, lang), vndTael(f.sell, lang), formatNum(f.premiumPct, lang, 1)];
  const has = f.worldVnd > 0;
  if (lang === 'zh') return `${today} 越南银价：Phu Quy 999 银片买入 ${b}、卖出 ${s} 越南盾/两${has ? `，比国际银价高 ${p}%` : ''}。一年走势、金银比与保本计算器。`;
  if (lang === 'en') return `Silver price in Vietnam ${today}: Phu Quy 999 bar buys at ${b}, sells at ${s} VND per tael${has ? `, ${p}% above world silver` : ''}. One-year chart, gold/silver ratio and break-even calculator.`;
  return `Giá bạc hôm nay ${today}: bạc miếng Phú Quý 999 mua vào ${b}, bán ra ${s} đồng/lượng${has ? `, cao hơn bạc thế giới ${p}%` : ''}. Biểu đồ một năm, tỷ lệ vàng/bạc và máy tính hòa vốn.`;
}

export function silverFaq(f: SilverFacts, lang: MarketLang): FaqItem[] {
  const n = (v: number, d = 1) => formatNum(v, lang, d);
  const s = vndTael(f.sell, lang);
  const b = vndTael(f.buy, lang);
  const live = f.sell > 0;
  const T: Record<MarketLang, FaqItem[]> = {
    vi: [
      { q: 'Giá bạc hôm nay bao nhiêu một lượng?', a: live ? `Bạc miếng Phú Quý 999 đang được mua vào ${b} đồng và bán ra ${s} đồng một lượng, giá đã gồm thuế GTGT. Một lượng bằng 37,5 gam, một kg bằng khoảng 26,67 lượng.` : 'Bảng giá ở đầu trang lấy trực tiếp từ Phú Quý, tính theo lượng (37,5 gam) và theo kg.' },
      { q: 'Vì sao giá bạc trong nước cao hơn giá thế giới?', a: `Giá bán trong nước đã gồm thuế nhập khẩu, thuế GTGT, phí vận chuyển, gia công và lợi nhuận của cửa hàng, còn giá thế giới là giá bạc nguyên liệu.${f.premiumPct ? ` Lúc này giá bán ra cao hơn giá thế giới quy đổi khoảng ${n(f.premiumPct)}%.` : ''}` },
      { q: 'Mua bạc rồi bán lại ngay thì lỗ bao nhiêu?', a: `Bạn mua theo giá bán ra và bán lại theo giá mua vào.${live ? ` Với bạc miếng, chênh lệch đang là ${vndTael(f.spread, lang)} đồng một lượng, tức khoảng ${n(f.spreadPct)}%.` : ''} Giá mua vào phải tăng qua mức bạn đã trả thì mới có lãi.` },
      { q: 'Tỷ lệ vàng/bạc dùng để làm gì?', a: `Tỷ lệ này cho biết một ounce vàng đổi được bao nhiêu ounce bạc.${f.ratio ? ` Hiện tại là khoảng ${n(f.ratio, 0)}.` : ''} Tỷ lệ cao nghĩa là bạc đang rẻ so với vàng, tỷ lệ thấp là ngược lại. Đây là công cụ so sánh, không phải tín hiệu mua bán chắc chắn.` },
      { q: 'Bạc biến động mạnh hơn vàng không?', a: 'Có. Thị trường bạc nhỏ hơn và hơn một nửa nhu cầu đến từ công nghiệp như pin mặt trời, điện tử, nên giá bạc thường dao động mạnh hơn vàng ở cả hai chiều.' },
    ],
    en: [
      { q: 'How much is a tael of silver in Vietnam today?', a: live ? `Phu Quy 999 bars are bought at ${b} VND and sold at ${s} VND per tael, VAT included. One tael is 37.5 grams, so one kilogram is about 26.67 taels.` : 'The board at the top of the page comes straight from Phu Quy, per tael (37.5 grams) and per kilogram.' },
      { q: 'Why is silver in Vietnam more expensive than the world price?', a: `The domestic price includes import duty, VAT, shipping, fabrication and the shop’s margin, while the world price is for raw metal.${f.premiumPct ? ` Right now the selling price is about ${n(f.premiumPct)}% above the converted world price.` : ''}` },
      { q: 'How much do I lose if I buy silver and sell it straight back?', a: `You buy at the shop’s selling price and sell at its buying price.${live ? ` For bars the gap is ${vndTael(f.spread, lang)} VND per tael, or about ${n(f.spreadPct)}%.` : ''} You only make money once the buying price rises above what you paid.` },
      { q: 'What is the gold/silver ratio for?', a: `It shows how many ounces of silver one ounce of gold can buy.${f.ratio ? ` It is now about ${n(f.ratio, 0)}.` : ''} A high ratio means silver is cheap relative to gold. It is a comparison tool, not a guaranteed trading signal.` },
      { q: 'Is silver more volatile than gold?', a: 'Yes. The silver market is smaller and more than half of demand is industrial, such as solar panels and electronics, so silver usually moves more than gold in both directions.' },
    ],
    zh: [
      { q: '今天越南白银一两多少钱？', a: live ? `Phu Quy 999 银片每两买入 ${b} 越南盾、卖出 ${s} 越南盾，已含增值税。越南一两为 37.5 克，一公斤约 26.67 两。` : '页面顶部的报价直接来自Phu Quy，按两（37.5 克）与公斤计价。' },
      { q: '为什么越南银价高于国际银价？', a: `国内价格包含进口税、增值税、运输、加工与店铺利润，国际价格则是原料银价。${f.premiumPct ? `目前卖出价比折算后的国际价高约 ${n(f.premiumPct)}%。` : ''}` },
      { q: '买入白银后立即卖出会亏多少？', a: `您按店铺卖出价买入，按其买入价卖出。${live ? `银片目前每两差价为 ${vndTael(f.spread, lang)} 越南盾，约 ${n(f.spreadPct)}%。` : ''}店铺买入价高于您的成本时才开始盈利。` },
      { q: '金银比有什么用？', a: `金银比表示一盎司黄金可换多少盎司白银。${f.ratio ? `目前约为 ${n(f.ratio, 0)}。` : ''}比值高说明白银相对黄金便宜。这是比较工具，并非确定的买卖信号。` },
      { q: '白银的波动比黄金大吗？', a: '是的。白银市场较小，且一半以上的需求来自太阳能、电子等工业领域，因此涨跌幅通常大于黄金。' },
    ],
  };
  return T[lang];
}
