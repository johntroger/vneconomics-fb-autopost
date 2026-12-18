/**
 * Trilingual FAQ copy for /gia-crypto/. Answers embed live numbers so the visible FAQ
 * and the FAQPage JSON-LD always say the same thing.
 */
import { type CryptoLang, fearGreedZone, formatCompactUsd, formatUsdPrice, formatVndPrice, usdtPremiumPct } from './cryptoModel.ts';

export interface CryptoFaqInput {
  btcUsd: number;
  btcCh24h: number;
  ethUsd: number;
  usdVnd: number;
  totalMarketCapUsd: number;
  btcDominance: number;
  fearGreed: number;
  usdtBuy: number; // Binance P2P, VND per USDT (0 when unavailable)
  usdtSell: number;
  updatedLabel: string;
}

export interface CryptoFaqItem {
  q: string;
  a: string;
}

export function buildCryptoFaq(lang: CryptoLang, d: CryptoFaqInput): CryptoFaqItem[] {
  const btc = formatUsdPrice(d.btcUsd);
  const btcVnd = formatVndPrice(d.btcUsd * d.usdVnd, lang);
  const eth = formatUsdPrice(d.ethUsd);
  const ch = `${d.btcCh24h > 0 ? '+' : ''}${d.btcCh24h.toFixed(2)}%`;
  const mcap = formatCompactUsd(d.totalMarketCapUsd, lang);
  const dom = d.btcDominance.toFixed(1);
  const fng = Math.round(d.fearGreed);
  const zone = fearGreedZone(d.fearGreed, lang).label;
  const fx = Math.round(d.usdVnd).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  const hasP2p = d.usdtBuy > 0 && d.usdtSell > 0;
  const usdtBuy = Math.round(d.usdtBuy).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  const usdtSell = Math.round(d.usdtSell).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  const prem = usdtPremiumPct(d.usdtBuy, d.usdVnd).toFixed(1);

  if (lang === 'en') {
    return [
      {
        q: 'What is the Bitcoin price today?',
        a: `As of ${d.updatedLabel}, Bitcoin (BTC) trades at about ${btc}, roughly ${btcVnd} at the Vietcombank rate of ${fx} VND per USD, ${ch} over 24 hours. Ethereum (ETH) is at ${eth}. Major coins update every second from Binance; the top-100 table refreshes every 5 minutes.`,
      },
      {
        q: 'How much is 1 USDT in Vietnamese dong?',
        a: hasP2p
          ? `On Binance P2P, buying 1 USDT costs about ${usdtBuy} VND and selling one brings about ${usdtSell} VND (median of the first 10 offers). That is ${prem}% versus the Vietcombank USD selling rate of ${fx} VND. The P2P price moves with local demand, so it often sits above the bank rate.`
          : `USDT is pegged to the US dollar, so it trades close to the bank USD rate (${fx} VND at Vietcombank). Peer-to-peer prices in Vietnam usually run slightly above that because of local demand.`,
      },
      {
        q: 'What are total market cap and Bitcoin dominance?',
        a: `Total market cap is the sum of price times circulating supply across all coins, currently about ${mcap}. Bitcoin dominance is Bitcoin's share of that total, now ${dom}%. A rising dominance usually means money is moving into Bitcoin; a falling one often marks an "altcoin season".`,
      },
      {
        q: 'How do I read the Crypto Fear & Greed Index?',
        a: `The Alternative.me index runs from 0 (extreme fear) to 100 (extreme greed), built from volatility, volume, social media, Bitcoin dominance and search trends. Today it reads ${fng}, "${zone}". Extreme fear has often matched local lows and extreme greed local highs, but it is a sentiment gauge, not a trading signal.`,
      },
      {
        q: 'Is trading crypto legal in Vietnam?',
        a: 'Under Resolution 05/2025/NQ-CP, Vietnam runs a five-year pilot crypto-asset market from 9 September 2025: offering, issuing and trading crypto assets may only go through service providers licensed by the Ministry of Finance, and crypto assets cannot be used as a means of payment. The Law on Digital Technology Industry, in force from 1 January 2026, recognises digital assets, including virtual assets and crypto assets. Check the list of licensed providers before you trade.',
      },
      {
        q: 'Why do prices here differ slightly from my exchange?',
        a: 'Each exchange has its own order book. This page shows the Binance spot price for major coins and the CoinGecko volume-weighted average across many exchanges for the rest, so a gap of a few tenths of a percent is normal. VND figures use the Vietcombank USD rate, before fees.',
      },
      {
        q: 'What are stablecoins and wrapped tokens, and why can I hide them?',
        a: 'Stablecoins such as USDT and USDC track the US dollar, so their price barely moves. Wrapped or staked tokens such as WBTC or stETH are copies of another coin on a different network. Both rank high by market cap but add little to price comparisons, so the table lets you hide them.',
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今天比特币价格是多少？',
        a: `截至 ${d.updatedLabel}，比特币 (BTC) 约为 ${btc}，按 Vietcombank 汇率 ${fx} 越南盾/美元换算约 ${btcVnd}，24 小时涨跌 ${ch}。以太坊 (ETH) 为 ${eth}。主流币价格每秒来自币安更新，前 100 名列表每 5 分钟刷新。`,
      },
      {
        q: '1 USDT 等于多少越南盾？',
        a: hasP2p
          ? `在币安 P2P 上，买入 1 USDT 约需 ${usdtBuy} 越南盾，卖出约得 ${usdtSell} 越南盾（前 10 个报价的中位数），较 Vietcombank 美元卖出价 ${fx} 越南盾高出 ${prem}%。P2P 价格随本地供需变化，通常略高于银行汇率。`
          : `USDT 与美元挂钩，价格接近银行美元汇率（Vietcombank 为 ${fx} 越南盾）。由于本地需求，越南 P2P 价格通常略高于该汇率。`,
      },
      {
        q: '什么是总市值和比特币市占率？',
        a: `总市值是所有币种价格乘以流通量之和，目前约 ${mcap}。比特币市占率是比特币在总市值中的占比，目前为 ${dom}%。市占率上升通常意味着资金流入比特币，下降则常被视为“山寨币季节”。`,
      },
      {
        q: '如何解读加密货币恐慌与贪婪指数？',
        a: `Alternative.me 指数从 0（极度恐慌）到 100（极度贪婪），由波动率、成交量、社交媒体、比特币市占率与搜索趋势合成。今天为 ${fng}，处于“${zone}”。极度恐慌常对应阶段低点、极度贪婪常对应阶段高点，但它只是情绪指标，不是交易信号。`,
      },
      {
        q: '在越南交易加密货币合法吗？',
        a: '根据第 05/2025/NQ-CP 号决议，越南自 2025 年 9 月 9 日起试点加密资产市场，为期五年：加密资产的发售、发行与交易只能通过财政部许可的服务机构进行，且加密资产不得用作支付手段。自 2026 年 1 月 1 日起施行的《数字技术产业法》确认了数字资产，包括虚拟资产与加密资产。交易前请核对获许可机构名单。',
      },
      {
        q: '为什么这里的价格与我使用的交易所略有不同？',
        a: '每个交易所都有自己的订单簿。本页主流币显示币安现货价，其余币种显示 CoinGecko 多交易所成交量加权均价，因此相差零点几个百分点属正常。越南盾数值按 Vietcombank 美元汇率换算，未含手续费。',
      },
      {
        q: '什么是稳定币和包装代币？为什么可以隐藏？',
        a: '稳定币（如 USDT、USDC）锚定美元，价格几乎不变。包装或质押代币（如 WBTC、stETH）是另一币种在其他网络上的映射。两者市值排名靠前，但对价格比较意义不大，因此列表支持隐藏。',
      },
    ];
  }

  return [
    {
      q: 'Giá Bitcoin hôm nay bao nhiêu?',
      a: `Lúc ${d.updatedLabel}, Bitcoin (BTC) giao dịch quanh ${btc}, tương đương khoảng ${btcVnd} theo tỷ giá Vietcombank ${fx} đồng/USD, thay đổi ${ch} trong 24 giờ. Ethereum (ETH) ở mức ${eth}. Giá các đồng lớn cập nhật từng giây từ Binance; bảng 100 đồng làm mới 5 phút một lần.`,
    },
    {
      q: '1 USDT bằng bao nhiêu tiền Việt?',
      a: hasP2p
        ? `Trên Binance P2P, mua 1 USDT tốn khoảng ${usdtBuy} đồng, bán 1 USDT nhận khoảng ${usdtSell} đồng (trung vị 10 quảng cáo đầu). Mức này chênh ${prem}% so với giá bán USD của Vietcombank là ${fx} đồng. Giá P2P phụ thuộc cung cầu trong nước nên thường cao hơn tỷ giá ngân hàng.`
        : `USDT neo theo đô la Mỹ nên giá gần với tỷ giá USD ngân hàng (Vietcombank: ${fx} đồng). Giá mua bán ngang hàng (P2P) ở Việt Nam thường nhỉnh hơn một chút do cung cầu trong nước.`,
    },
    {
      q: 'Vốn hóa thị trường và tỷ lệ thống trị của Bitcoin là gì?',
      a: `Vốn hóa thị trường là tổng giá nhân lượng cung lưu hành của mọi đồng, hiện vào khoảng ${mcap}. Tỷ lệ thống trị (BTC dominance) là phần của Bitcoin trong tổng đó, hiện ${dom}%. Tỷ lệ này tăng thường cho thấy dòng tiền chảy về Bitcoin; giảm mạnh thường gắn với "mùa altcoin".`,
    },
    {
      q: 'Đọc Chỉ số Sợ hãi và Tham lam (Fear & Greed) thế nào?',
      a: `Chỉ số của Alternative.me đi từ 0 (sợ hãi tột độ) đến 100 (tham lam tột độ), tổng hợp từ biến động giá, khối lượng, mạng xã hội, tỷ lệ thống trị Bitcoin và xu hướng tìm kiếm. Hôm nay chỉ số ở mức ${fng}, vùng "${zone}". Vùng sợ hãi tột độ hay trùng đáy ngắn hạn và tham lam tột độ hay trùng đỉnh, nhưng đây là thước đo tâm lý, không phải tín hiệu mua bán.`,
    },
    {
      q: 'Giao dịch tiền mã hóa ở Việt Nam có hợp pháp không?',
      a: 'Theo Nghị quyết 05/2025/NQ-CP, Việt Nam thí điểm thị trường tài sản mã hóa trong 5 năm từ ngày 9/9/2025: việc chào bán, phát hành, giao dịch tài sản mã hóa chỉ được thực hiện qua tổ chức cung cấp dịch vụ được Bộ Tài chính cấp phép, và tài sản mã hóa không được dùng làm phương tiện thanh toán. Luật Công nghiệp công nghệ số, hiệu lực từ 1/1/2026, công nhận tài sản số gồm tài sản ảo và tài sản mã hóa. Bạn nên kiểm tra danh sách tổ chức được cấp phép trước khi giao dịch.',
    },
    {
      q: 'Vì sao giá trên trang lệch một chút so với sàn tôi dùng?',
      a: 'Mỗi sàn có sổ lệnh riêng. Trang này hiển thị giá giao ngay của Binance cho các đồng lớn và giá bình quân theo khối lượng của nhiều sàn (CoinGecko) cho các đồng còn lại, nên lệch vài phần mười phần trăm là bình thường. Giá tiền đồng quy đổi theo tỷ giá USD của Vietcombank, chưa gồm phí.',
    },
    {
      q: 'Stablecoin và token bọc là gì, sao lại có nút ẩn?',
      a: 'Stablecoin như USDT, USDC neo theo đô la Mỹ nên giá gần như đứng yên. Token bọc hoặc token stake như WBTC, stETH là bản sao của một đồng khác trên mạng khác. Cả hai có vốn hóa lớn nhưng ít ý nghĩa khi so sánh biến động giá, nên bảng cho phép ẩn đi.',
    },
  ];
}
