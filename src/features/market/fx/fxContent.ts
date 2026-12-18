/**
 * Trilingual explainer + FAQ copy for /ty-gia-ngoai-te/. Answers embed live numbers so
 * the visible FAQ and the FAQPage JSON-LD always say the same thing.
 */
import { type FxLang, formatPct, formatRate } from './fxModel.ts';

export interface FxFaqInput {
  usdSell: number;
  usdBuyTransfer: number;
  usdBuyCash: number;
  eurSell: number;
  jpySell: number;
  updatedLabel: string;
  bestSellBank: string;
  bestSellRate: number;
  bestBuyBank: string;
  bestBuyRate: number;
  bankCount: number;
  worldUsd: number;
}

export interface FxFaqItem {
  q: string;
  a: string;
}

export function buildFxFaq(lang: FxLang, d: FxFaqInput): FxFaqItem[] {
  const sell = formatRate(d.usdSell, lang);
  const buyT = formatRate(d.usdBuyTransfer, lang);
  const buyC = formatRate(d.usdBuyCash, lang);
  const eur = formatRate(d.eurSell, lang, 'EUR');
  const jpy = formatRate(d.jpySell, lang, 'JPY');
  const world = formatRate(d.worldUsd, lang);
  const prem = d.worldUsd && d.usdSell ? formatPct(((d.usdSell - d.worldUsd) / d.worldUsd) * 100, lang, 2) : '';
  const hasBest = d.bankCount >= 2 && d.bestSellRate > 0 && d.bestBuyRate > 0;
  const bestSell = formatRate(d.bestSellRate, lang);
  const bestBuy = formatRate(d.bestBuyRate, lang);
  const ex1000 = d.usdSell ? Math.round(d.usdSell * 1000).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') : '';

  if (lang === 'en') {
    return [
      {
        q: 'What is the USD to VND exchange rate today?',
        a: `As of ${d.updatedLabel}, Vietcombank buys US dollars at ${buyC} VND in cash and ${buyT} VND by transfer, and sells at ${sell} VND. ${hasBest ? `Across the ${d.bankCount} banks tracked here, ${d.bestSellBank} sells USD cheapest (${bestSell}) and ${d.bestBuyBank} pays the most for your dollars by transfer (${bestBuy}).` : ''} The euro sells at ${eur} VND and the Japanese yen at ${jpy} VND at Vietcombank.`,
      },
      {
        q: 'What is the difference between the cash buy, transfer buy and sell rates?',
        a: 'The buy rate is what the bank pays you for foreign currency; the sell rate is what you pay the bank. Cash buy is usually lower than transfer buy because the bank has to store, check and ship banknotes. Small or worn notes (for example USD 1, 2 or 5) are often bought at an even lower price.',
      },
      {
        q: 'Why is the bank rate different from the rate on Google or Yahoo?',
        a: `Google and Yahoo show the interbank (world) mid rate${d.worldUsd ? `, currently about ${world} VND per dollar` : ''}. Banks add a margin on both sides to cover costs and risk, so their selling price is higher${prem ? ` (Vietcombank sells ${prem} above the world rate today)` : ''} and their buying price is lower. Use the world rate for reference and the bank rate for real transactions.`,
      },
      {
        q: 'What is the State Bank of Vietnam central rate?',
        a: 'Every morning the State Bank of Vietnam (SBV) announces a central USD/VND rate based on a basket of currencies and market conditions. Commercial banks may quote USD within a band of plus or minus 5% around it, and each bank then sets its own buy and sell prices within that band.',
      },
      {
        q: 'Where can I legally exchange foreign currency in Vietnam?',
        a: 'Only at licensed credit institutions (banks) and foreign-currency exchange agents authorised by them, such as some hotels, airports and gold shops with an official licence sign. Buying or selling foreign currency at unlicensed places is an administrative violation under Decree 340/2025/ND-CP and can lead to a fine and confiscation of the money.',
      },
      {
        q: 'How much cash can I carry when leaving or entering Vietnam?',
        a: 'Under SBV Circular 15/2011, travellers must declare to customs if they carry more than USD 5,000 (or the equivalent in other foreign currencies) or more than VND 15 million in cash. Amounts below these limits need no declaration.',
      },
      {
        q: 'How do I convert USD to VND on this page?',
        a: `Enter the amount in the converter and choose which price to use: the bank price (what you actually receive or pay) or the middle price for a quick estimate. For example, buying USD 1,000 by transfer at Vietcombank costs about ${ex1000} VND at today's selling rate.`,
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今天美元兑越南盾汇率是多少？',
        a: `截至 ${d.updatedLabel}，Vietcombank 现钞买入美元 ${buyC} 越南盾、现汇买入 ${buyT}、卖出 ${sell}。${hasBest ? `在本页追踪的 ${d.bankCount} 家银行中，${d.bestSellBank} 卖出价最低（${bestSell}），${d.bestBuyBank} 现汇买入价最高（${bestBuy}）。` : ''}欧元卖出价 ${eur}，日元卖出价 ${jpy}。`,
      },
      {
        q: '现钞买入、现汇买入和卖出价有什么区别？',
        a: '买入价是银行向您购买外币的价格，卖出价是您向银行购买外币的价格。由于银行需要保管、验钞和运送现钞，现钞买入价通常低于现汇买入价；小面额或破旧美元（如 1、2、5 美元）的买入价往往更低。',
      },
      {
        q: '为什么银行汇率与 Google、Yahoo 上的汇率不同？',
        a: `Google 和 Yahoo 显示的是银行间（国际）中间价${d.worldUsd ? `，目前约为 1 美元兑 ${world} 越南盾` : ''}。银行会在买卖两边加上利差以覆盖成本和风险，因此卖出价更高${prem ? `（今日 Vietcombank 卖出价比国际价高 ${prem}）` : ''}、买入价更低。`,
      },
      {
        q: '越南国家银行中心汇率是什么？',
        a: '越南国家银行（SBV）每天早上根据一篮子货币和市场情况公布美元兑越南盾中心汇率。商业银行可在中心汇率上下 5% 的区间内报价，并各自确定买卖价。',
      },
      {
        q: '在越南哪里可以合法兑换外币？',
        a: '只能在持牌信贷机构（银行）以及经其授权、挂有正式牌照的外币兑换代理点（如部分酒店、机场、金店）兑换。根据第 340/2025/ND-CP 号法令，在无牌场所买卖外币属于行政违法，可被罚款并没收外币。',
      },
      {
        q: '出入境越南可携带多少现金？',
        a: '根据越南国家银行第 15/2011 号通知，携带超过 5,000 美元（或等值其他外币）或超过 1,500 万越南盾现金出入境时，须向海关申报。',
      },
      {
        q: '如何在本页把美元换算成越南盾？',
        a: `在换算器中输入金额并选择使用银行实际价或中间价。例如按今日 Vietcombank 卖出价，以转账方式购买 1,000 美元约需 ${ex1000} 越南盾。`,
      },
    ];
  }

  return [
    {
      q: 'Tỷ giá USD hôm nay bao nhiêu?',
      a: `Cập nhật ${d.updatedLabel}: Vietcombank mua đô la Mỹ tiền mặt ${buyC} đồng, mua chuyển khoản ${buyT} đồng và bán ra ${sell} đồng. ${hasBest ? `Trong ${d.bankCount} ngân hàng trang này theo dõi, ${d.bestSellBank} bán USD rẻ nhất (${bestSell}) và ${d.bestBuyBank} mua chuyển khoản cao nhất (${bestBuy}).` : ''} Euro bán ra ${eur} đồng, Yên Nhật ${jpy} đồng tại Vietcombank.`,
    },
    {
      q: 'Giá mua tiền mặt, mua chuyển khoản và giá bán khác nhau thế nào?',
      a: 'Giá mua là giá ngân hàng trả khi bạn bán ngoại tệ cho ngân hàng; giá bán là giá bạn phải trả khi mua ngoại tệ của ngân hàng. Giá mua tiền mặt thường thấp hơn mua chuyển khoản vì ngân hàng tốn chi phí kiểm đếm, bảo quản và vận chuyển tiền giấy. Tờ mệnh giá nhỏ hoặc cũ (USD 1, 2, 5) thường bị mua với giá còn thấp hơn.',
    },
    {
      q: 'Vì sao tỷ giá ngân hàng khác tỷ giá trên Google hay Yahoo?',
      a: `Google và Yahoo hiển thị tỷ giá liên ngân hàng quốc tế (giá giữa)${d.worldUsd ? `, hiện khoảng ${world} đồng một đô la` : ''}. Ngân hàng cộng thêm biên lợi nhuận ở cả hai chiều để bù chi phí và rủi ro, nên giá bán cao hơn${prem ? ` (hôm nay Vietcombank bán cao hơn giá quốc tế ${prem})` : ''} còn giá mua thấp hơn. Dùng giá quốc tế để tham khảo, giá ngân hàng để giao dịch thật.`,
    },
    {
      q: 'Tỷ giá trung tâm của Ngân hàng Nhà nước là gì?',
      a: 'Mỗi sáng Ngân hàng Nhà nước Việt Nam công bố tỷ giá trung tâm USD/VND dựa trên rổ tiền tệ và diễn biến thị trường. Ngân hàng thương mại được giao dịch USD trong biên độ ±5% quanh tỷ giá trung tâm, rồi tự niêm yết giá mua, bán của mình trong biên độ đó.',
    },
    {
      q: 'Đổi ngoại tệ ở đâu là hợp pháp?',
      a: 'Chỉ tại tổ chức tín dụng (ngân hàng) và đại lý đổi ngoại tệ được ngân hàng ủy quyền, có biển hiệu đại lý chính thức (một số khách sạn, sân bay, tiệm vàng). Mua bán ngoại tệ ở nơi không được phép là vi phạm hành chính theo Nghị định 340/2025/NĐ-CP, có thể bị phạt tiền và tịch thu số ngoại tệ giao dịch.',
    },
    {
      q: 'Được mang bao nhiêu tiền mặt khi xuất nhập cảnh?',
      a: 'Theo Thông tư 15/2011/TT-NHNN, cá nhân mang trên 5.000 USD (hoặc ngoại tệ khác tương đương) hoặc trên 15 triệu đồng tiền mặt khi xuất cảnh, nhập cảnh phải khai báo hải quan cửa khẩu. Dưới mức này không cần khai báo.',
    },
    {
      q: 'Quy đổi USD sang VND trên trang này thế nào?',
      a: `Nhập số tiền vào máy tính quy đổi và chọn loại giá: giá ngân hàng (số tiền bạn thực nhận hoặc phải trả) hoặc giá giữa để ước tính nhanh. Ví dụ, mua 1.000 USD chuyển khoản tại Vietcombank theo giá bán hôm nay cần khoảng ${ex1000} đồng.`,
    },
  ];
}
