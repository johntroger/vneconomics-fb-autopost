/**
 * Text for the /thi-truong/ overview: FAQ built from live figures (shown on the
 * page and in FAQPage JSON-LD), data sources and the disclaimer.
 */
import {
  type OverviewSnapshot,
  type OvLang,
  type Tri,
  formatMillionVnd,
  formatNum,
  formatPct,
  formatRate,
  formatUsd,
  realRate,
} from './overviewModel.ts';

export interface OverviewFaqItem {
  q: string;
  a: string;
}

export function buildOverviewFaq(lang: OvLang, s: OverviewSnapshot, today: string): OverviewFaqItem[] {
  const n = (v: number, d = 0) => formatNum(v, lang, d);
  const real = s.best12 > 0 && s.cpi !== null ? realRate(s.best12, s.cpi) : null;
  const out: OverviewFaqItem[] = [];

  if (lang === 'en') {
    out.push({
      q: `How are Vietnam's markets doing today (${today})?`,
      a: [
        s.vnIndex ? `VN-Index is at ${n(s.vnIndex, 2)} points (${formatPct(s.vnIndexPct, lang)}).` : '',
        s.sjcSell ? `SJC gold bars sell at ${formatMillionVnd(s.sjcSell, lang, 1)} VND per tael.` : '',
        s.btcUsd ? `Bitcoin trades at ${formatUsd(s.btcUsd, lang)} (${formatPct(s.btcCh24h, lang, 1)} in 24 hours).` : '',
        s.usdSell ? `Vietcombank sells US dollars at ${n(s.usdSell)} VND.` : '',
        'Each figure links to its own page with charts and history.',
      ].filter(Boolean).join(' '),
    });
    out.push({
      q: 'Is a bank deposit beating inflation right now?',
      a: s.best12
        ? `The best 12-month deposit pays ${formatRate(s.best12, lang)} a year and the market average is ${formatRate(s.avg12, lang)}.${real !== null ? ` With inflation of ${formatRate(s.cpi, lang, 1)} (IMF estimate for ${s.thisYear}), the real return on the best rate is about ${formatRate(real, lang)} a year.` : ''} The real rate is the nominal rate adjusted for the rise in prices: (1 + rate) ÷ (1 + inflation) − 1.`
        : 'Compare the best 12-month deposit rate with consumer price inflation: the real return is (1 + rate) ÷ (1 + inflation) − 1.',
    });
    out.push({
      q: 'Why is SJC gold more expensive than world gold?',
      a: s.sjcSell && s.goldWorldVnd
        ? `SJC bars sell at ${formatMillionVnd(s.sjcSell, lang, 1)} VND per tael while world gold converted at the bank dollar rate is ${formatMillionVnd(s.goldWorldVnd, lang, 1)}, a premium of ${formatMillionVnd(s.goldPremium, lang, 1)} (${formatPct(s.goldPremiumPct, lang, 1)}). Gold imports are licensed by the State Bank, so domestic supply cannot quickly follow world prices.`
        : 'Gold imports into Vietnam are licensed by the State Bank, so domestic bar supply cannot quickly follow world prices and SJC usually trades at a premium.',
    });
    out.push({
      q: 'How does the "which asset won" table work?',
      a: 'It compares the price change of each asset over 1 day, 1 week, 1 month, the year to date and 1 year: VN-Index and SJC from their daily history, world gold, the dollar, oil, silver and coffee from futures prices, Bitcoin and Ethereum from CoinGecko, and DeFi from total value locked. The deposit line shows the simple interest a 12-month deposit at the best rate earns over the same period. Past returns do not predict future returns.',
    });
    out.push({
      q: 'Where does the data come from and how often is it updated?',
      a: 'Stocks: VPS (every 30 seconds in trading hours). Gold: SJC and PNJ. Crypto: Binance live prices and CoinGecko. Exchange rates: Vietcombank, BIDV, Techcombank and Eximbank. Deposit rates: Techcombank\'s market table and the State Bank of Vietnam. Commodities: Yahoo Finance futures and Petrolimex. Macro: IMF and World Bank. DeFi: DefiLlama. The page is for reference and is not investment advice.',
    });
    return out;
  }

  if (lang === 'zh') {
    out.push({
      q: `${today} 越南市场表现如何？`,
      a: [
        s.vnIndex ? `VN-Index 报 ${n(s.vnIndex, 2)} 点（${formatPct(s.vnIndexPct, lang)}）。` : '',
        s.sjcSell ? `SJC 金条卖出价 ${formatMillionVnd(s.sjcSell, lang, 1)} 越南盾/两。` : '',
        s.btcUsd ? `比特币报 ${formatUsd(s.btcUsd, lang)}（24 小时 ${formatPct(s.btcCh24h, lang, 1)}）。` : '',
        s.usdSell ? `Vietcombank 美元卖出价 ${n(s.usdSell)} 越南盾。` : '',
        '每个数字都可点击进入专页查看走势与历史。',
      ].filter(Boolean).join(''),
    });
    out.push({
      q: '现在存银行能跑赢通胀吗？',
      a: s.best12
        ? `12 个月存款最高年利率 ${formatRate(s.best12, lang)}，市场平均 ${formatRate(s.avg12, lang)}。${real !== null ? `按 IMF 对 ${s.thisYear} 年 ${formatRate(s.cpi, lang, 1)} 的通胀预测，最高利率的实际收益约为每年 ${formatRate(real, lang)}。` : ''}实际利率 =（1 + 名义利率）÷（1 + 通胀率）− 1。`
        : '将 12 个月最高存款利率与通胀率比较：实际收益 =（1 + 利率）÷（1 + 通胀率）− 1。',
    });
    out.push({
      q: '为什么 SJC 金价高于国际金价？',
      a: s.sjcSell && s.goldWorldVnd
        ? `SJC 金条卖出价 ${formatMillionVnd(s.sjcSell, lang, 1)} 越南盾/两，按银行美元汇率换算的国际金价为 ${formatMillionVnd(s.goldWorldVnd, lang, 1)}，溢价 ${formatMillionVnd(s.goldPremium, lang, 1)}（${formatPct(s.goldPremiumPct, lang, 1)}）。越南黄金进口须经国家银行许可，国内供应无法迅速跟随国际价格。`
        : '越南黄金进口须经国家银行许可，国内金条供应无法迅速跟随国际价格，因此 SJC 通常存在溢价。',
    });
    out.push({
      q: '"哪类资产赢了"表格如何计算？',
      a: '表格比较各类资产在 1 天、1 周、1 个月、年初至今与 1 年内的涨跌幅：VN-Index 与 SJC 取自每日历史数据，国际黄金、美元、原油、白银与咖啡取自期货价格，比特币与以太坊取自 CoinGecko，DeFi 取自总锁仓量。存款一行显示按最高 12 个月利率在同期获得的单利。过往收益不代表未来表现。',
    });
    out.push({
      q: '数据来源与更新频率？',
      a: '股票：VPS（交易时段每 30 秒）。黄金：SJC 与 PNJ。加密货币：Binance 实时价格与 CoinGecko。汇率：Vietcombank、BIDV、Techcombank、Eximbank。存款利率：Techcombank 市场利率表与越南国家银行。大宗商品：Yahoo Finance 期货与 Petrolimex。宏观：IMF 与世界银行。DeFi：DefiLlama。本页仅供参考，不构成投资建议。',
    });
    return out;
  }

  out.push({
    q: `Thị trường hôm nay ${today} thế nào?`,
    a: [
      s.vnIndex ? `VN-Index ở mức ${n(s.vnIndex, 2)} điểm (${formatPct(s.vnIndexPct, lang)}).` : '',
      s.sjcSell ? `Vàng miếng SJC bán ra ${formatMillionVnd(s.sjcSell, lang, 1)} đồng/lượng.` : '',
      s.btcUsd ? `Bitcoin giao dịch quanh ${formatUsd(s.btcUsd, lang)} (${formatPct(s.btcCh24h, lang, 1)} trong 24 giờ).` : '',
      s.usdSell ? `Vietcombank bán USD ${n(s.usdSell)} đồng.` : '',
      'Mỗi con số dẫn tới trang riêng có biểu đồ và lịch sử.',
    ].filter(Boolean).join(' '),
  });
  out.push({
    q: 'Gửi tiết kiệm bây giờ có thắng lạm phát không?',
    a: s.best12
      ? `Lãi tiết kiệm 12 tháng cao nhất là ${formatRate(s.best12, lang)}/năm, bình quân thị trường ${formatRate(s.avg12, lang)}.${real !== null ? ` Với lạm phát ${formatRate(s.cpi, lang, 1)} (IMF ước tính cho năm ${s.thisYear}), lãi suất thực của mức cao nhất khoảng ${formatRate(real, lang)}/năm.` : ''} Lãi suất thực là lãi danh nghĩa đã trừ phần mất giá do giá cả tăng: (1 + lãi suất) ÷ (1 + lạm phát) − 1.`
      : 'So lãi tiết kiệm 12 tháng cao nhất với lạm phát: lãi suất thực = (1 + lãi suất) ÷ (1 + lạm phát) − 1.',
  });
  out.push({
    q: 'Vì sao vàng SJC đắt hơn vàng thế giới?',
    a: s.sjcSell && s.goldWorldVnd
      ? `Vàng miếng SJC bán ra ${formatMillionVnd(s.sjcSell, lang, 1)} đồng/lượng, trong khi vàng thế giới quy đổi theo tỷ giá ngân hàng là ${formatMillionVnd(s.goldWorldVnd, lang, 1)}, chênh ${formatMillionVnd(s.goldPremium, lang, 1)} (${formatPct(s.goldPremiumPct, lang, 1)}). Nhập khẩu vàng phải có giấy phép của Ngân hàng Nhà nước nên nguồn cung trong nước không theo kịp giá thế giới.`
      : 'Nhập khẩu vàng phải có giấy phép của Ngân hàng Nhà nước nên nguồn cung vàng miếng trong nước không theo kịp giá thế giới, vì vậy SJC thường cao hơn.',
  });
  out.push({
    q: 'Bảng "Kênh đầu tư nào đang thắng" tính thế nào?',
    a: 'Bảng so sánh mức tăng giảm giá của từng tài sản trong 1 ngày, 1 tuần, 1 tháng, từ đầu năm và 1 năm: VN-Index và vàng SJC lấy từ lịch sử hằng ngày; vàng thế giới, USD, dầu, bạc, cà phê lấy từ giá hợp đồng tương lai; Bitcoin, Ethereum lấy từ CoinGecko; DeFi lấy theo tổng giá trị khóa. Dòng gửi tiết kiệm là tiền lãi đơn mà khoản gửi 12 tháng ở mức lãi cao nhất nhận được trong cùng khoảng thời gian. Lợi nhuận quá khứ không bảo đảm lợi nhuận tương lai.',
  });
  out.push({
    q: 'Số liệu lấy từ đâu và cập nhật bao lâu một lần?',
    a: 'Chứng khoán: VPS (30 giây một lần trong giờ giao dịch). Vàng: SJC và PNJ. Crypto: giá trực tiếp Binance và CoinGecko. Tỷ giá: Vietcombank, BIDV, Techcombank, Eximbank. Lãi suất: bảng lãi suất thị trường của Techcombank và Ngân hàng Nhà nước. Hàng hóa: giá hợp đồng tương lai Yahoo Finance và Petrolimex. Vĩ mô: IMF và Ngân hàng Thế giới. DeFi: DefiLlama. Trang chỉ để tham khảo, không phải lời khuyên đầu tư.',
  });
  return out;
}

export const OVERVIEW_DISCLAIMER: Tri = {
  vi: 'Số liệu tổng hợp tự động từ các nguồn công khai, có thể chậm vài phút so với nguồn gốc. Trang chỉ để tham khảo và học tập, không phải lời khuyên đầu tư.',
  en: 'Figures are collected automatically from public sources and may lag the originals by a few minutes. For reference and learning only, not investment advice.',
  zh: '数据自动汇总自公开来源，可能比原始来源延迟数分钟。仅供参考与学习，不构成投资建议。',
};

