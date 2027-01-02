import type { FaqItem } from '../shared/marketSeo.ts';
import type { SourceLink } from '../shared/marketUi.tsx';
import type { MarketLang } from '../shared/text.ts';
import { KINDS, allEvents, formatDay, upcoming, vnTime, type CalendarEvent } from './calendarModel.ts';

const LABELS: Record<string, string> = { 'Nghị định 13/2026/NĐ-CP': 'baochinhphu.vn', 'Bộ Nội vụ': 'moha.gov.vn', 'HNX / VSDC': 'hnx.vn' };
export const CALENDAR_SOURCES: SourceLink[] = [
  ...new Map(KINDS.map((k) => [k.url, { label: LABELS[k.source] ?? k.source, url: k.url }])).values(),
  { label: 'Forex Factory', url: 'https://www.forexfactory.com/calendar' },
];

const when = (e: CalendarEvent, lang: MarketLang): string => `${formatDay(e.day, lang)}${e.at === null ? '' : `${lang === 'vi' ? ' lúc ' : ' '}${vnTime(e.at)}`}`;

export function calendarSeoDesc(next: CalendarEvent | null, lang: MarketLang): string {
  if (!next) return '';
  const name = next.kind.name[lang];
  if (lang === 'zh') return `下一项重要事件：${name}，${when(next, lang)}（越南时间）。美联储、欧洲央行、日本央行会议，美国 CPI 与就业，越南 GDP、CPI 发布日期。`;
  if (lang === 'en') return `Next major event: ${name}, ${when(next, lang)} Vietnam time. Fed, ECB and BoJ meetings, US CPI and jobs, and Vietnam GDP and CPI release dates.`;
  return `Sự kiện lớn sắp tới: ${name}, ngày ${when(next, lang)} giờ Việt Nam. Lịch họp Fed, ECB, BoJ, CPI và việc làm Mỹ, ngày công bố GDP và CPI Việt Nam.`;
}

export function calendarFaq(now: number, lang: MarketLang): FaqItem[] {
  const next = (id: string) => upcoming(allEvents(KINDS.filter((k) => k.id === id)), now)[0];
  const [fed, cpi, vn] = [next('fomc'), next('us_cpi'), next('vn_gdp')];
  const w = (e: CalendarEvent | undefined) => (e ? when(e, lang) : '');
  const T: Record<MarketLang, FaqItem[]> = {
    vi: [
      ...(fed ? [{ q: 'Fed họp lần tới vào ngày nào?', a: `Fed công bố quyết định lãi suất ngày ${w(fed)} giờ Việt Nam. Mỗi năm Fed họp định kỳ tám lần, bốn lần trong số đó có thêm dự báo kinh tế. Cuộc họp tháng 10/2027 chỉ bàn về chiến lược, không quyết định lãi suất.` }] : []),
      ...(cpi ? [{ q: 'CPI Mỹ công bố lúc mấy giờ Việt Nam?', a: `Số CPI được công bố lúc 8:30 sáng ở Washington, tức 20:30 giờ Việt Nam vào mùa đông và 19:30 vào mùa hè. Kỳ tới là ngày ${w(cpi)}.` }] : []),
      ...(vn ? [{ q: 'GDP Việt Nam công bố khi nào?', a: `Theo Nghị định 13/2026/NĐ-CP, GDP quý được công bố ngày 3 của tháng đầu quý sau, CPI được công bố ngày 3 hằng tháng. Kỳ GDP gần nhất là ngày ${w(vn)}.` }] : []),
      { q: 'Dự báo và kỳ trước dùng để làm gì?', a: 'Thị trường thường đã phản ánh con số dự báo vào giá. Giá biến động mạnh khi số thực tế lệch xa dự báo, vì vậy hãy so sánh số công bố với dự báo chứ không chỉ với kỳ trước.' },
      { q: 'Lịch nghỉ giao dịch chứng khoán năm 2027 đã chính thức chưa?', a: 'Đã chính thức theo thông báo của VNX, HOSE, HNX và VSDC (gồm Tết Dương lịch, Tết Nguyên đán 04–10/02, Giỗ Tổ Hùng Vương 16/04, dịp 30/04–03/05, Ngày Thương binh liệt sĩ 27/07, Quốc khánh 02–03/09 và Ngày Văn hóa Việt Nam 24/11). Trong các ngày này VSDC cũng tạm dừng bù trừ, thanh toán.' },
    ],
    en: [
      ...(fed ? [{ q: 'When is the next Fed meeting?', a: `The Fed announces its next rate decision on ${w(fed)} Vietnam time. It meets eight times a year on schedule, and four of those meetings come with economic projections. The October 2027 meeting covers strategy only, with no rate decision.` }] : []),
      ...(cpi ? [{ q: 'What time is US CPI released in Vietnam?', a: `CPI comes out at 8:30 am in Washington, which is 20:30 in Vietnam in winter and 19:30 in summer. The next release is ${w(cpi)}.` }] : []),
      ...(vn ? [{ q: 'When does Vietnam publish GDP?', a: `Under Decree 13/2026/ND-CP, quarterly GDP is published on the 3rd of the month after the quarter ends, and CPI on the 3rd of every month. The next GDP release is ${w(vn)}.` }] : []),
      { q: 'How should I read forecast and previous?', a: 'Markets usually price in the forecast beforehand. Prices move most when the actual figure is far from the forecast, so compare the release with the forecast and not only with the previous figure.' },
      { q: 'Are the 2027 market holidays official?', a: 'Yes. The schedule follows the official 2027 trading and settlement calendar announced by VNX, HOSE, HNX and VSDC (including New Year’s Day, Lunar New Year 4–10 Feb, Hung Kings’ Day 16 Apr, 30 Apr–3 May, War Invalids and Martyrs’ Day 27 Jul, National Day 2–3 Sep and Vietnam Culture Day 24 Nov).' },
    ],
    zh: [
      ...(fed ? [{ q: '美联储下次议息会议是哪天？', a: `美联储将于越南时间 ${w(fed)} 公布利率决议。每年定期召开八次会议，其中四次附经济预测。2027 年 10 月的会议只讨论策略，不作利率决定。` }] : []),
      ...(cpi ? [{ q: '美国 CPI 在越南时间几点公布？', a: `CPI 于华盛顿时间上午 8:30 公布，冬季为越南时间 20:30，夏季为 19:30。下一次为 ${w(cpi)}。` }] : []),
      ...(vn ? [{ q: '越南 GDP 什么时候公布？', a: `根据第 13/2026/ND-CP 号议定，季度 GDP 于次季度首月 3 日公布，CPI 于每月 3 日公布。最近一次 GDP 公布日为 ${w(vn)}。` }] : []),
      { q: '预测值与前值有什么用？', a: '市场通常已提前反映预测值。实际数据与预测相差较大时价格波动最剧烈，因此应将公布值与预测比较，而不仅是与前值比较。' },
      { q: '2027 年休市安排已确定吗？', a: '已确定。页面采用越南证券交易所、胡志明与河内交易所及登记结算总公司公布的 2027 年正式休市与结算日历（含元旦、春节 2 月 4 日至 10 日、雄王祭祖日 4 月 16 日、4 月 30 日至 5 月 3 日、7 月 27 日、国庆节 9 月 2 日至 3 日及越南文化日 11 月 24 日）。' },
    ],
  };
  return T[lang];
}
