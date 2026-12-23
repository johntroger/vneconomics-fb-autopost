import { FAQ, SOURCES } from '../../sim/carbon/carbonSimContent.ts';
import { formatNative, formatVnd, type CarbonQuote } from '../../sim/carbon/carbonSimModel.ts';
import type { FaqItem } from '../shared/marketSeo.ts';
import type { MarketLang } from '../shared/text.ts';

export { SOURCES as CARBON_SOURCES };

/** Hai câu riêng của trang giá, phần còn lại dùng chung với sàn mô phỏng (bỏ câu chỉ nói về sàn mô phỏng). */
export function carbonPageFaq(eua: CarbonQuote, lang: MarketLang): FaqItem[] {
  const price = `${formatNative(eua.native, 'EUR', lang)}`;
  const vnd = formatVnd(eua.vnd, lang);
  const own: Record<MarketLang, FaqItem[]> = {
    vi: [
      { q: 'Giá tín chỉ carbon hôm nay bao nhiêu?', a: `Hạn ngạch châu Âu (EUA), loại được giao dịch nhiều nhất thế giới, đang ở mức ${price} một tấn CO2, khoảng ${vnd}. Ở Việt Nam, giá giao dịch gần nhất trên sàn HNX là 130.000 đồng một tấn. Tín chỉ tự nguyện từ dự án rừng có thể chỉ vài USD một tấn.` },
      { q: 'Cá nhân ở Việt Nam có mua được tín chỉ carbon không?', a: 'Sàn thí điểm ở HNX hiện dành cho các cơ sở được phân bổ hạn ngạch. Cá nhân muốn hiểu cách giao dịch có thể tập trên sàn tín chỉ carbon mô phỏng của VNEconomics.' },
    ],
    en: [
      { q: 'What is the carbon price today?', a: `EU allowances (EUA), the most traded carbon product in the world, are at ${price} per tonne of CO2, or about ${vnd}. In Vietnam the last trade on HNX was at 130,000 VND per tonne. Voluntary credits from forest projects can cost only a few dollars.` },
      { q: 'Can individuals in Vietnam buy carbon credits?', a: 'The HNX pilot is currently for facilities that received quotas. To learn how trading works, you can practise on the VNEconomics carbon exchange simulator.' },
    ],
    zh: [
      { q: '今天碳价是多少？', a: `全球交易量最大的欧盟配额（EUA）目前为每吨二氧化碳 ${price}，约 ${vnd}。越南河内证券交易所最近一次成交价为每吨 130,000 越南盾。来自森林项目的自愿信用可能只需几美元。` },
      { q: '越南个人可以购买碳信用吗？', a: '河内证券交易所的试点目前面向获得配额的设施。想了解交易方式的个人可以在 VNEconomics 碳信用模拟交易所练习。' },
    ],
  };
  return [...own[lang], ...FAQ.slice(1, 4).map((f) => ({ q: f.q[lang], a: f.a[lang] }))];
}

export function carbonSeoDesc(eua: CarbonQuote, today: string, lang: MarketLang): string {
  if (!eua.fromFeed) return '';
  const p = formatNative(eua.native, 'EUR', lang);
  const v = formatVnd(eua.vnd, lang);
  if (lang === 'zh') return `${today} 欧盟碳价每吨 ${p}（约 ${v}）。加州、英国、中国及越南 HNX 碳价，五年走势与出口欧盟 CBAM 计算器。`;
  if (lang === 'en') return `EU carbon price ${today}: ${p} per tonne (about ${v}). California, UK, China and Vietnam’s HNX prices, five-year charts and a CBAM calculator for exporters.`;
  return `Giá tín chỉ carbon ${today}: EU ${p} một tấn (khoảng ${v}). Giá ở California, Anh, Trung Quốc và sàn HNX, biểu đồ 5 năm và máy tính CBAM cho hàng xuất khẩu.`;
}
