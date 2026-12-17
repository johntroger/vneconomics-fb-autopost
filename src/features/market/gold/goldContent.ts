/**
 * Trilingual explainer + FAQ copy for /gia-vang/. Answers embed live numbers so the
 * visible FAQ and the FAQPage JSON-LD always say the same thing.
 */
import { formatMillions, formatThousands, type GoldLang, TAEL_TO_OZ } from './goldModel.ts';

export interface GoldFaqInput {
  sjcBuy: number;
  sjcSell: number;
  ringSell: number;
  xauUsd: number;
  usdVnd: number;
  worldVnd: number;
  premium: number;
  premiumPct: number;
  updatedLabel: string;
  domesticLive: boolean;
}

export interface GoldFaqItem {
  q: string;
  a: string;
}

export function buildGoldFaq(lang: GoldLang, d: GoldFaqInput): GoldFaqItem[] {
  const sjcSell = formatThousands(d.sjcSell, lang);
  const sjcBuy = formatThousands(d.sjcBuy, lang);
  const ring = formatThousands(d.ringSell, lang);
  const world = formatMillions(d.worldVnd, lang);
  const premium = formatMillions(d.premium, lang);
  const pctTxt = d.premiumPct.toFixed(1);
  const xau = d.xauUsd.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const fx = Math.round(d.usdVnd).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  const oz = TAEL_TO_OZ.toFixed(4);

  if (lang === 'en') {
    return [
      {
        q: 'What is the SJC gold price today?',
        a: `As of ${d.updatedLabel}, SJC 1-tael gold bars trade at ${sjcBuy} (buy) and ${sjcSell} (sell), in thousand VND per tael. SJC 99.99% plain rings sell at ${ring}. ${d.domesticLive ? 'Figures come straight from the official SJC price board.' : 'The live SJC board is temporarily unavailable, so the bar price shown is an estimate.'}`,
      },
      {
        q: 'Why is gold in Vietnam more expensive than world gold?',
        a: `World gold at $${xau}/oz converts to about ${world} VND per tael at USD/VND ${fx}. The SJC bar sells ${premium} VND (${pctTxt}%) above that. The premium exists because gold bar production and imports are tightly controlled by the State Bank of Vietnam, so domestic supply cannot freely follow world prices.`,
      },
      {
        q: 'How do you convert world gold prices into VND per tael?',
        a: `One tael (luong) weighs 37.5 g, which equals ${oz} troy ounces. Multiply the XAU/USD price by ${oz}, then by the USD/VND rate. This page does that automatically and does not add import taxes or fees, so the result is a reference price only.`,
      },
      {
        q: 'How many chi are in one tael, and how many grams?',
        a: 'One tael (luong or cay) equals 10 chi. One chi weighs 3.75 g, so a tael weighs 37.5 g. Board prices are quoted per tael; divide by 10 for the price per chi.',
      },
      {
        q: 'What is the buy–sell gap and why does it matter?',
        a: 'The buy price is what a dealer pays you; the sell price is what you pay the dealer. The gap is your immediate cost: if you buy and sell back the same day you lose that amount. Gold must rise by more than the gap before an investment breaks even.',
      },
      {
        q: 'Should I buy SJC bars or 9999 plain rings?',
        a: 'Bars carry a larger premium over world gold but are the most liquid form in Vietnam. Plain 99.99% rings usually track world gold more closely and come in smaller sizes. This page is market data for learning, not investment advice.',
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今天 SJC 金价是多少？',
        a: `截至 ${d.updatedLabel}，SJC 1两金条买入价 ${sjcBuy}、卖出价 ${sjcSell}（单位：千越南盾/两）。SJC 99.99% 素金戒指卖出价 ${ring}。${d.domesticLive ? '数据直接来自 SJC 官方报价。' : 'SJC 官方报价暂时无法获取，金条价格为估算值。'}`,
      },
      {
        q: '为什么越南金价高于国际金价？',
        a: `国际金价 ${xau} 美元/盎司，按美元兑越南盾 ${fx} 换算约为每两 ${world} 越南盾。SJC 金条卖出价比其高 ${premium} 越南盾（${pctTxt}%）。原因是越南国家银行严格管理金条生产与黄金进口，国内供给无法随国际价格自由调整。`,
      },
      {
        q: '如何把国际金价换算成每两越南盾？',
        a: `1两重 37.5 克，等于 ${oz} 金衡盎司。用 XAU/USD 价格乘以 ${oz}，再乘以美元兑越南盾汇率即可。本页自动计算，不含进口税费，仅供参考。`,
      },
      {
        q: '1两等于多少钱？多少克？',
        a: '越南的 1两（luong）等于 10钱（chi），1钱重 3.75 克，所以 1两重 37.5 克。报价按每两计算，除以 10 即为每钱价格。',
      },
      {
        q: '买卖差价是什么？为什么重要？',
        a: '买入价是金店向你收购的价格，卖出价是你向金店购买的价格。两者之差就是你的即时成本：当天买入再卖出就会损失这部分。金价必须上涨超过这个差价，投资才能回本。',
      },
      {
        q: '应该买 SJC 金条还是 9999 素金戒指？',
        a: '金条相对国际金价的溢价更高，但在越南流动性最好；99.99% 素金戒指通常更贴近国际金价，规格也更小。本页为学习用市场数据，不构成投资建议。',
      },
    ];
  }

  return [
    {
      q: 'Giá vàng SJC hôm nay bao nhiêu?',
      a: `Cập nhật lúc ${d.updatedLabel}: vàng miếng SJC 1 lượng mua vào ${sjcBuy}, bán ra ${sjcSell} (nghìn đồng/lượng). Nhẫn SJC 99,99% bán ra ${ring}. ${d.domesticLive ? 'Số liệu lấy trực tiếp từ bảng giá chính thức của SJC.' : 'Bảng giá SJC tạm thời chưa lấy được nên giá vàng miếng đang là số ước tính.'}`,
    },
    {
      q: 'Vì sao giá vàng trong nước cao hơn thế giới?',
      a: `Vàng thế giới ${xau} USD/oz, quy đổi theo tỷ giá ${fx} đồng/USD là khoảng ${world} đồng/lượng. Vàng miếng SJC đang bán cao hơn ${premium} đồng (${pctTxt}%). Khoản chênh này tồn tại vì sản xuất vàng miếng và nhập khẩu vàng do Ngân hàng Nhà nước quản lý chặt, nguồn cung trong nước không điều chỉnh tự do theo giá thế giới.`,
    },
    {
      q: 'Cách quy đổi giá vàng thế giới ra đồng/lượng?',
      a: `1 lượng nặng 37,5 g, bằng ${oz} ounce. Lấy giá XAU/USD nhân ${oz} rồi nhân tỷ giá USD/VND. Trang này tự tính và chưa cộng thuế, phí nhập khẩu nên đây chỉ là giá tham chiếu.`,
    },
    {
      q: '1 lượng bằng bao nhiêu chỉ, bao nhiêu gram?',
      a: '1 lượng (1 cây) bằng 10 chỉ. 1 chỉ nặng 3,75 g nên 1 lượng nặng 37,5 g. Bảng giá niêm yết theo lượng; chia 10 sẽ ra giá mỗi chỉ.',
    },
    {
      q: 'Chênh lệch mua – bán là gì, vì sao quan trọng?',
      a: 'Giá mua vào là giá cửa hàng mua lại của bạn, giá bán ra là giá bạn phải trả khi mua. Khoảng chênh là chi phí tức thời: mua rồi bán lại ngay trong ngày sẽ lỗ đúng khoản này. Giá vàng phải tăng hơn mức chênh thì khoản đầu tư mới hòa vốn.',
    },
    {
      q: 'Nên mua vàng miếng SJC hay nhẫn trơn 9999?',
      a: 'Vàng miếng chênh với thế giới nhiều hơn nhưng dễ mua bán nhất ở Việt Nam. Nhẫn trơn 99,99% thường bám sát giá thế giới hơn và có loại nhỏ. Trang này cung cấp dữ liệu để học và tham khảo, không phải lời khuyên đầu tư.',
    },
  ];
}
