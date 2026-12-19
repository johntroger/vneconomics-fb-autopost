/**
 * Written content for /du-bao/: Vietnam forecasts by institution (entered by hand with links), the
 * "how prediction markets work" guide and a trilingual FAQ whose answers embed live numbers, so the
 * visible FAQ and the FAQPage JSON-LD say the same thing.
 *
 * Forecasts checked 19/12/2026: World Bank and ADB (Asian Development Outlook December 2026) both
 * released on 09/12/2026 (VietNamNet, VIR). IMF comes live from the WEO via the macro page cache,
 * with the October 2026 WEO values below as fallback. Update VN_FORECASTS when a new round is out
 * (ADB April, World Bank June / October, IMF April / October) and after the GSO full-year release.
 */
import {
  type FedMeeting,
  type PredLang,
  type PredictionAnchors,
  type Tri,
  type WorldEvent,
  formatDate,
  formatNum,
  formatProb,
  pick,
  translateWorldTitle,
} from './predictionLiveModel.ts';

export interface InstitutionForecast {
  id: 'gso' | 'wb' | 'adb' | 'imf' | 'target';
  name: Tri;
  gdp: Record<string, number | null>;
  cpi: Record<string, number | null>;
  released: Tri;
  url: string;
}

export const VN_FORECASTS: InstitutionForecast[] = [
  {
    id: 'gso',
    name: { vi: 'Thực tế (Cục Thống kê)', en: 'Actual (GSO)', zh: '实际（统计局）' },
    gdp: { '2026': 9.01, '2027': null },
    cpi: { '2026': 4.44, '2027': null },
    released: { vi: 'GDP 9 tháng, CPI bình quân 11 tháng', en: 'GDP Jan–Sep, CPI Jan–Nov average', zh: 'GDP 前 9 个月，CPI 前 11 个月平均' },
    url: 'https://www.nso.gov.vn/',
  },
  {
    id: 'wb',
    name: { vi: 'Ngân hàng Thế giới (WB)', en: 'World Bank', zh: '世界银行' },
    gdp: { '2026': 9.2, '2027': 8.6 },
    cpi: { '2026': null, '2027': null },
    released: { vi: '09/12/2026', en: '9 Dec 2026', zh: '2026 年 12 月 9 日' },
    url: 'https://vietnamnet.vn/en/world-bank-adb-forecast-vietnam-s-gdp-growth-at-9-9-2-a-30-year-high-2583594.html',
  },
  {
    id: 'adb',
    name: { vi: 'Ngân hàng Phát triển châu Á (ADB)', en: 'Asian Development Bank', zh: '亚洲开发银行' },
    gdp: { '2026': 9.0, '2027': 8.2 },
    cpi: { '2026': 4.6, '2027': 4.2 },
    released: { vi: 'ADO tháng 12/2026, ngày 09/12', en: 'ADO December 2026, 9 Dec', zh: '2026 年 12 月《亚洲发展展望》，12 月 9 日' },
    url: 'https://vir.com.vn/adb-lifts-vietnams-2026-forecast-to-9-per-cent-167005.html',
  },
  {
    id: 'imf',
    name: { vi: 'Quỹ Tiền tệ Quốc tế (IMF)', en: 'International Monetary Fund', zh: '国际货币基金组织' },
    gdp: { '2026': 8.4, '2027': 7.5 },
    cpi: { '2026': null, '2027': null },
    released: { vi: 'Triển vọng Kinh tế Thế giới (WEO) tháng 10/2026', en: 'World Economic Outlook, October 2026', zh: '2026 年 10 月《世界经济展望》' },
    url: 'https://www.imf.org/external/datamapper/NGDP_RPCH@WEO/VNM',
  },
];

/** IMF values from the live cache replace the hand-entered fallback. */
export function forecastsWithLiveImf(anchors: PredictionAnchors | null | undefined): InstitutionForecast[] {
  const imf = anchors?.imfVn;
  if (!imf) return VN_FORECASTS;
  return VN_FORECASTS.map((f) => {
    if (f.id !== 'imf') return f;
    const gdp = { ...f.gdp };
    const cpi = { ...f.cpi };
    for (const y of Object.keys(gdp)) if (typeof imf.gdp?.[y] === 'number') gdp[y] = imf.gdp[y] as number;
    for (const y of Object.keys(cpi)) if (typeof imf.cpi?.[y] === 'number') cpi[y] = imf.cpi[y] as number;
    return { ...f, gdp, cpi };
  });
}

export const HOW_IT_WORKS: { id: string; title: Tri; body: Tri }[] = [
  {
    id: 'price',
    title: { vi: 'Giá chính là xác suất', en: 'The price is the probability', zh: '价格就是概率' },
    body: {
      vi: 'Mỗi cổ phần YES trả 1 USD (trên VNEconomics là 100 VNE) nếu sự kiện xảy ra, 0 nếu không. Ai sẵn sàng trả 82 xu cho một cổ phần là đang nói "tôi thấy khả năng xảy ra từ 82% trở lên".',
      en: 'Each YES share pays $1 (100 VNE here) if the event happens and nothing if it does not. Paying 82 cents for a share says "I think the chance is at least 82%".',
      zh: '每份“是”份额在事件发生时支付 1 美元（本站为 100 VNE），否则为 0。愿意为一份支付 82 美分，就是在说“我认为发生概率至少为 82%”。',
    },
  },
  {
    id: 'crowd',
    title: { vi: 'Đám đông có tiền đặt cược', en: 'A crowd with skin in the game', zh: '有真金白银的群体' },
    body: {
      vi: 'Người biết nhiều hơn sẽ mua khi giá quá thấp và bán khi giá quá cao, nên giá gom thông tin rải rác của hàng nghìn người. Đây là ý tưởng của Hayek về giá cả như một hệ thống truyền tin.',
      en: 'Better-informed traders buy when the price is too low and sell when it is too high, so the price pools what thousands of people know. It is Hayek’s idea of prices as a signalling system.',
      zh: '信息更充分的交易者在价格过低时买入、过高时卖出，因此价格汇集了成千上万人的分散信息。这正是哈耶克“价格即信息传递系统”的思想。',
    },
  },
  {
    id: 'score',
    title: { vi: 'Chấm điểm bằng Brier', en: 'Scored with the Brier score', zh: '用布里尔分数评分' },
    body: {
      vi: 'Điểm Brier = (xác suất dự báo − kết quả)², kết quả là 1 nếu xảy ra, 0 nếu không. 0 là hoàn hảo, 0,25 là đoán bừa 50/50. Dự báo tốt là dự báo "đúng tỷ lệ": các sự kiện được báo 70% thì xảy ra khoảng 7/10 lần.',
      en: 'Brier score = (forecast − outcome)², where the outcome is 1 if it happened and 0 if not. 0 is perfect, 0.25 is a 50/50 guess. Good forecasts are calibrated: events given 70% happen about 7 times in 10.',
      zh: '布里尔分数 =（预测概率 − 结果）²，发生为 1，未发生为 0。0 为完美，0.25 相当于五五开瞎猜。好的预测是“校准”的：给出 70% 的事件约有 7/10 会发生。',
    },
  },
  {
    id: 'limits',
    title: { vi: 'Giới hạn cần biết', en: 'Known limits', zh: '需要了解的局限' },
    body: {
      vi: 'Thị trường mỏng dễ bị vài lệnh lớn kéo lệch; người chơi hay trả quá cao cho kèo "ăn đậm" xác suất thấp (thiên lệch long-shot); và luật phân xử mơ hồ có thể làm giá sai. Hãy đọc kỹ quy tắc trước khi tin con số.',
      en: 'Thin markets can be pushed around by a few large orders; traders overpay for long shots (the favourite–long-shot bias); and vague resolution rules can distort prices. Read the rules before trusting the number.',
      zh: '流动性薄的市场容易被少数大单推动；交易者往往为小概率高赔率的结果付出过高价格（冷门偏差）；结算规则含糊也会扭曲价格。相信数字之前请先读规则。',
    },
  },
];

export const DISCLAIMER: Tri = {
  vi: 'Kèo trên VNEconomics dùng token testnet và VNE Points, không có giá trị tiền thật, phục vụ học tập. Xác suất Polymarket và Kalshi chỉ để tham khảo; VNEconomics không khuyến khích tham gia cá cược hay giao dịch trên nền tảng nước ngoài. Pháp luật Việt Nam không cho phép cá cược bằng tiền thật ngoài các trường hợp được cấp phép.',
  en: 'Markets on VNEconomics use testnet tokens and VNE Points with no cash value, for learning. Polymarket and Kalshi odds are shown for reference only; VNEconomics does not encourage betting or trading on foreign platforms. Vietnamese law does not allow real-money betting outside licensed cases.',
  zh: 'VNEconomics 上的市场使用测试网代币和 VNE 积分，没有现金价值，仅供学习。Polymarket 和 Kalshi 的概率仅供参考；VNEconomics 不鼓励在境外平台下注或交易。越南法律不允许在许可范围之外进行真钱博彩。',
};

export interface PredictionFaqInput {
  world: WorldEvent[];
  fedPath: FedMeeting[];
  currentFedUpper: number | null;
  anchors: PredictionAnchors | null;
  houseCount: number;
}

export function buildPredictionFaq(input: PredictionFaqInput, lang: PredLang): { q: string; a: string }[] {
  const L = (t: Tri) => pick(t, lang);
  const n = (v: number | null | undefined, d = 1) => formatNum(v, lang, d);
  const faq: { q: string; a: string }[] = [];

  faq.push({
    q: L({ vi: 'Thị trường dự báo là gì?', en: 'What is a prediction market?', zh: '什么是预测市场？' }),
    a: L({
      vi: 'Là nơi người tham gia mua bán cổ phần gắn với một sự kiện tương lai, ví dụ "Fed có tăng lãi suất tháng 1 không". Cổ phần đúng được trả 1 USD, sai về 0, nên giá giao dịch phản ánh xác suất mà đám đông gán cho sự kiện.',
      en: 'A market where people trade shares tied to a future event, such as "will the Fed hike in January". A correct share pays $1 and a wrong one pays nothing, so the traded price reflects the probability the crowd assigns to the event.',
      zh: '参与者买卖与未来事件挂钩份额的市场，例如“美联储 1 月会加息吗”。猜对的份额支付 1 美元，猜错归零，因此成交价反映了群体赋予该事件的概率。',
    }),
  });

  const first = input.fedPath[0];
  if (first && input.currentFedUpper !== null) {
    const cur = input.currentFedUpper;
    let hike = 0;
    let hold = 0;
    let cut = 0;
    for (const d of first.distribution) {
      if (d.upper > cur + 0.001) hike += d.prob;
      else if (d.upper < cur - 0.001) cut += d.prob;
      else hold += d.prob;
    }
    const range = `${n(cur - 0.25, 2)}–${n(cur, 2)}%`;
    faq.push({
      q: L({ vi: 'Thị trường đang kỳ vọng Fed làm gì ở cuộc họp tới?', en: 'What does the market expect from the Fed’s next meeting?', zh: '市场预期美联储下次会议会怎么做？' }),
      a: lang === 'zh'
        ? `据 Kalshi，${formatDate(first.date, lang)}会议加息概率 ${formatProb(hike)}，维持 ${formatProb(hold)}，降息 ${formatProb(cut)}。当前区间为 ${range}，会后上限的期望值为 ${n(first.expectedUpper, 2)}%。`
        : lang === 'en'
          ? `On Kalshi, the ${formatDate(first.date, lang)} meeting is priced at ${formatProb(hike)} for a hike, ${formatProb(hold)} for a hold and ${formatProb(cut)} for a cut. The range today is ${range}; the expected upper bound after the meeting is ${n(first.expectedUpper, 2)}%.`
          : `Theo Kalshi, cuộc họp ${formatDate(first.date, lang)} được định giá ${formatProb(hike)} khả năng tăng lãi suất, ${formatProb(hold)} giữ nguyên và ${formatProb(cut)} giảm. Biên độ hiện tại là ${range}; mức trần kỳ vọng sau cuộc họp là ${n(first.expectedUpper, 2)}%.`,
    });
  }

  const imf = forecastsWithLiveImf(input.anchors).find((f) => f.id === 'imf');
  faq.push({
    q: L({ vi: 'Các tổ chức dự báo GDP Việt Nam năm 2026 và 2027 bao nhiêu?', en: 'What do institutions forecast for Vietnam’s GDP in 2026 and 2027?', zh: '各机构对越南 2026 和 2027 年 GDP 的预测是多少？' }),
    a: lang === 'zh'
      ? `世界银行预测 2026 年 9.2%、2027 年 8.6%；亚开行预测 9.0% 和 8.2%；国际货币基金组织预测 ${n(imf?.gdp['2026'])}% 和 ${n(imf?.gdp['2027'])}%。前 9 个月实际增长 9.01%。`
      : lang === 'en'
        ? `The World Bank forecasts 9.2% for 2026 and 8.6% for 2027; the ADB 9.0% and 8.2%; the IMF ${n(imf?.gdp['2026'])}% and ${n(imf?.gdp['2027'])}%. Actual growth in the first nine months was 9.01%.`
        : `World Bank dự báo 9,2% cho 2026 và 8,6% cho 2027; ADB 9,0% và 8,2%; IMF ${n(imf?.gdp['2026'])}% và ${n(imf?.gdp['2027'])}%. Thực tế 9 tháng đầu năm tăng 9,01%.`,
  });

  const btc = input.anchors?.btc?.value;
  faq.push({
    q: L({ vi: 'Kèo trên VNEconomics hoạt động thế nào?', en: 'How do the markets on VNEconomics work?', zh: 'VNEconomics 上的市场如何运作？' }),
    a: (lang === 'zh'
      ? `目前有 ${input.houseCount} 个市场，用测试网代币 (tETH/tADA) 或零成本签名下注，结果按官方来源（统计局、HOSE、SJC、美联储、币安）结算，猜对可领取 VNE 积分。每个市场都附带真实指标`
      : lang === 'en'
        ? `There are ${input.houseCount} markets. You trade with testnet tokens (tETH/tADA) or a zero-cost signature, results are settled from official sources (GSO, HOSE, SJC, the Fed, Binance) and correct shares earn VNE Points. Each market shows a live indicator`
        : `Hiện có ${input.houseCount} kèo. Bạn đặt bằng token testnet (tETH/tADA) hoặc chữ ký 0 đồng, kết quả phân xử theo nguồn chính thức (Cục Thống kê, HOSE, SJC, Fed, Binance) và cổ phần đúng nhận VNE Points. Mỗi kèo đều kèm chỉ báo thật`)
      + (btc
        ? lang === 'zh' ? `，例如比特币现价 ${formatNum(btc, lang, 0)} 美元。` : lang === 'en' ? `, for example Bitcoin at $${formatNum(btc, lang, 0)} now.` : `, ví dụ giá Bitcoin hiện ${formatNum(btc, lang, 0)} USD.`
        : lang === 'zh' ? '。' : '.'),
  });

  faq.push({
    q: L({ vi: 'Thị trường dự báo chính xác đến đâu?', en: 'How accurate are prediction markets?', zh: '预测市场有多准确？' }),
    a: L({
      vi: 'Nghiên cứu về Iowa Electronic Markets cho thấy giá thị trường thường sát kết quả bầu cử Mỹ hơn thăm dò dư luận. Nhưng độ chính xác phụ thuộc thanh khoản: kèo khối lượng lớn đáng tin hơn kèo vài nghìn USD, và xác suất 80% vẫn có nghĩa là 1/5 lần sẽ trật.',
      en: 'Studies of the Iowa Electronic Markets found market prices often beat polls on US elections. Accuracy depends on liquidity, though: a market with large volume is more reliable than one with a few thousand dollars, and 80% still means it misses one time in five.',
      zh: '对爱荷华电子市场的研究发现，市场价格在美国选举上常常比民调更准。但准确度取决于流动性：成交量大的市场比只有几千美元的更可靠，而且 80% 仍意味着五次中会错一次。',
    }),
  });

  faq.push({
    q: L({ vi: 'Người Việt có nên tham gia Polymarket hay Kalshi?', en: 'Should people in Vietnam use Polymarket or Kalshi?', zh: '越南用户应该使用 Polymarket 或 Kalshi 吗？' }),
    a: L(DISCLAIMER),
  });

  const topEvent = [...input.world].sort((a, b) => b.volume - a.volume)[0];
  if (topEvent) {
    const top = { ...topEvent, title: translateWorldTitle(topEvent.title, lang).text };
    faq.push({
      q: L({ vi: 'Sự kiện kinh tế nào đang được đặt cược nhiều nhất thế giới?', en: 'Which economic event has the most money on it?', zh: '哪个经济事件的交易额最大？' }),
      a: lang === 'zh'
        ? `在本页跟踪的经济、加密、商品与科技市场中，交易额最大的是 Polymarket 上的“${top.title}”，累计约 ${formatNum(top.volume / 1e6, lang, 1)} 百万美元。`
        : lang === 'en'
          ? `Among the economy, crypto, commodity and tech markets tracked here, the largest is "${top.title}" on Polymarket, with about $${formatNum(top.volume / 1e6, lang, 1)} million traded.`
          : `Trong các kèo kinh tế, crypto, hàng hóa và công nghệ trang này theo dõi, lớn nhất là "${top.title}" trên Polymarket với khoảng ${formatNum(top.volume / 1e6, lang, 1)} triệu USD đã giao dịch.`,
    });
  }
  return faq;
}
