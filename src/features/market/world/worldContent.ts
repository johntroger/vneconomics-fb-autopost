import { formatNum, formatPct } from '../macro/macroModel.ts';
import type { FaqItem } from '../shared/marketSeo.ts';
import type { SourceLink } from '../shared/marketUi.tsx';
import type { MarketLang } from '../shared/text.ts';
import { corrRanking, sessionBarVn, specOf, type WorldQuote } from './worldModel.ts';

export const WORLD_SOURCES: SourceLink[] = [
  { label: 'Yahoo Finance', url: 'https://finance.yahoo.com/world-indices/' },
  { label: 'VPS (VN-Index)', url: 'https://banggia.vps.com.vn/' },
];

export function worldSeoDesc(items: WorldQuote[], today: string, lang: MarketLang): string {
  const bits = ['^DJI', '^GSPC', '^N225', '^HSI', 'VNINDEX'].flatMap((s) => {
    const q = items.find((i) => i.symbol === s);
    return q ? [`${specOf(s).name} ${formatNum(q.price, lang, 2)} (${formatPct(q.ch1d, lang)})`] : [];
  });
  if (!bits.length) return '';
  if (lang === 'zh') return `${today} 全球股市：${bits.join('，')}。各市场交易时段（越南时间）、走势对比及与 VN-Index 的同步程度。`;
  if (lang === 'en') return `World stocks ${today}: ${bits.join(', ')}. Trading hours in Vietnam time, comparison charts and how closely each market moves with the VN-Index.`;
  return `Chứng khoán thế giới ${today}: ${bits.join(', ')}. Giờ mở cửa theo giờ Việt Nam, biểu đồ so sánh và thị trường nào đi cùng nhịp với VN-Index.`;
}

export function worldFaq(items: WorldQuote[], now: Date, lang: MarketLang): FaqItem[] {
  const us = sessionBarVn('ny', now).label;
  const jp = sessionBarVn('jp', now).label;
  const top = corrRanking(items)[0];
  const topName = top ? specOf(top.symbol).name : '';
  const c = top ? formatNum(top.corrVn, lang, 2) : '';
  const T: Record<MarketLang, FaqItem[]> = {
    vi: [
      { q: 'Chứng khoán Mỹ mở cửa lúc mấy giờ Việt Nam?', a: `Hiện nay phiên chính ở New York là ${us} giờ Việt Nam. Mùa hè nước Mỹ vặn đồng hồ sớm hơn một giờ nên phiên là 20:30 đến 03:00, mùa đông là 21:30 đến 04:00.` },
      { q: 'Vì sao nhà đầu tư Việt Nam theo dõi chứng khoán Mỹ?', a: 'Phiên Mỹ kết thúc trước khi HOSE mở cửa vài tiếng, nên tâm lý của phiên đêm thường ảnh hưởng tới đầu phiên sáng ở Việt Nam và tới quyết định mua bán của khối ngoại.' },
      { q: 'Chỉ số nào đi cùng nhịp với VN-Index nhất?', a: `${top ? `Trong 52 tuần qua là ${topName}, hệ số tương quan ${c}. ` : ''}Hệ số bằng 1 là luôn tăng giảm cùng nhau, bằng 0 là không liên quan. Tương quan thay đổi theo thời gian và không có nghĩa thị trường này gây ra biến động ở thị trường kia.` },
      { q: 'Dow Jones, S&P 500 và Nasdaq khác nhau thế nào?', a: 'Dow Jones gồm 30 tập đoàn lớn, tính theo giá cổ phiếu. S&P 500 gồm khoảng 500 công ty, tính theo vốn hóa nên phản ánh thị trường tốt hơn. Nasdaq Composite gồm hầu hết cổ phiếu trên sàn Nasdaq, nghiêng về công nghệ.' },
      { q: 'Số liệu trên trang có phải thời gian thực không?', a: `Không hoàn toàn. Trang làm mới vài phút một lần và một số sàn cho phép Yahoo hiển thị trễ 15 đến 20 phút. Phiên ở Tokyo theo giờ Việt Nam là ${jp}.` },
    ],
    en: [
      { q: 'What time does the US stock market open in Vietnam?', a: `The regular New York session currently runs ${us} Vietnam time. It is 20:30 to 03:00 during US daylight saving time and 21:30 to 04:00 in winter.` },
      { q: 'Why do Vietnamese investors watch US stocks?', a: 'The US session ends a few hours before HOSE opens, so overnight sentiment often shapes the start of the Vietnamese morning session and foreign investors’ orders.' },
      { q: 'Which index moves most closely with the VN-Index?', a: `${top ? `Over the past 52 weeks it is ${topName}, with a correlation of ${c}. ` : ''}A value of 1 means the two always rise and fall together, 0 means no link. Correlation changes over time and does not prove that one market drives the other.` },
      { q: 'How do the Dow Jones, S&P 500 and Nasdaq differ?', a: 'The Dow Jones holds 30 large companies weighted by share price. The S&P 500 holds about 500 companies weighted by market value, so it represents the market better. The Nasdaq Composite covers most Nasdaq-listed stocks and leans towards technology.' },
      { q: 'Are these prices real time?', a: `Not entirely. The page refreshes every few minutes and some exchanges only let Yahoo show prices with a 15 to 20 minute delay. The Tokyo session is ${jp} Vietnam time.` },
    ],
    zh: [
      { q: '美股在越南时间几点开盘？', a: `目前纽约常规交易时段为越南时间 ${us}。美国夏令时为 20:30 至 03:00，冬令时为 21:30 至 04:00。` },
      { q: '越南投资者为什么关注美股？', a: '美股收盘后数小时胡志明市交易所才开盘，隔夜情绪常影响越南早盘以及外资的买卖决定。' },
      { q: '哪个指数与 VN-Index 走势最同步？', a: `${top ? `过去 52 周为 ${topName}，相关系数 ${c}。` : ''}系数为 1 表示总是同涨同跌，0 表示没有关联。相关性会随时间变化，也不代表一个市场导致另一个市场变动。` },
      { q: '道琼斯、标普 500 与纳斯达克有何区别？', a: '道琼斯由 30 家大型企业组成，按股价加权。标普 500 约含 500 家公司，按市值加权，更能代表整体市场。纳斯达克综合指数涵盖多数纳斯达克上市股票，偏重科技股。' },
      { q: '页面数据是实时的吗？', a: `不完全是。页面每隔几分钟刷新，部分交易所仅允许 Yahoo 延迟 15 至 20 分钟显示。东京交易时段为越南时间 ${jp}。` },
    ],
  };
  return T[lang];
}
