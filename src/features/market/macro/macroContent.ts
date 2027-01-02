/**
 * Content for /thi-truong/vi-mo-hang-hoa/: the latest official Vietnam figures (General
 * Statistics Office, entered by hand with links), "why it matters" cards and a trilingual FAQ
 * whose answers embed live numbers so the visible FAQ and the FAQPage JSON-LD say the same thing.
 *
 * Official figures checked on 18/12/2026 against the GSO release of early December 2026
 * (reported by VnEconomy 05/12/2026, VOV, Tạp chí Kinh tế Tài chính). Update OFFICIAL_VN
 * when the GSO publishes the full-year 2026 report in early January 2027.
 */
import { type MacroLang, formatNum, formatPct, formatVnd, pick } from './macroModel.ts';

type Tri = { vi: string; en: string; zh: string };

export interface OfficialFigure {
  id: string;
  label: Tri;
  value: number;
  unit: '%' | 'bnUSD';
  /** Comparison basis shown under the value. */
  basis: Tri;
  period: Tri;
  extra?: Tri;
  source: string;
}

export const OFFICIAL_DATA_YEAR = 2026;

export const OFFICIAL_AS_OF: Tri = {
  vi: 'Cục Thống kê (Bộ Tài chính) công bố đầu tháng 12/2026',
  en: 'General Statistics Office (Ministry of Finance), released early December 2026',
  zh: '越南统计局 (财政部)，2026 年 12 月初发布',
};

export const OFFICIAL_NEXT: Tri = {
  vi: 'Số liệu quý IV và cả năm 2026 dự kiến công bố đầu tháng 1/2027.',
  en: 'Q4 and full-year 2026 figures are due in early January 2027.',
  zh: '2026 年第四季度及全年数据预计于 2027 年 1 月初发布。',
};

export const OFFICIAL_VN: OfficialFigure[] = [
  {
    id: 'gdp_q3', value: 9.95, unit: '%',
    label: { vi: 'GDP quý III/2026', en: 'GDP, Q3 2026', zh: '2026 年第三季度 GDP' },
    basis: { vi: 'so với cùng kỳ', en: 'year on year', zh: '同比' },
    period: { vi: 'Quý III/2026', en: 'Q3 2026', zh: '2026 年 Q3' },
    extra: { vi: '9 tháng tăng 9,01%', en: '9 months: +9.01%', zh: '前 9 个月增长 9.01%' },
    source: 'https://www.nso.gov.vn/du-lieu-va-so-lieu-thong-ke/2026/10/tang-truong-gdp-quy-iii-va-9-thang-nam-2026-ba-dong-luc-tao-da-cho-muc-tieu-tang-truong-cao/',
  },
  {
    id: 'cpi_nov', value: 3.14, unit: '%',
    label: { vi: 'CPI tháng 11/2026', en: 'CPI, November 2026', zh: '2026 年 11 月 CPI' },
    basis: { vi: 'so với cùng kỳ (giảm 1,41% so với tháng trước)', en: 'year on year (−1.41% month on month)', zh: '同比 (环比下降 1.41%)' },
    period: { vi: 'Tháng 11/2026', en: 'Nov 2026', zh: '2026 年 11 月' },
    extra: { vi: 'Bình quân 11 tháng tăng 4,44%, lạm phát cơ bản 4,19%', en: '11-month average +4.44%, core +4.19%', zh: '前 11 个月平均 4.44%，核心通胀 4.19%' },
    source: 'https://thitruongtaichinhtiente.vn/11-thang-nam-2026-cpi-tang-4-44-lam-phat-co-ban-tang-4-19-87488.html',
  },
  {
    id: 'iip', value: 13, unit: '%',
    label: { vi: 'Sản xuất công nghiệp (IIP)', en: 'Industrial production (IIP)', zh: '工业生产指数 (IIP)' },
    basis: { vi: '11 tháng so với cùng kỳ', en: '11 months, year on year', zh: '前 11 个月同比' },
    period: { vi: '11 tháng 2026', en: 'Jan–Nov 2026', zh: '2026 年 1–11 月' },
    extra: { vi: 'Cao nhất cùng kỳ giai đoạn 2019–2026', en: 'Highest for the period since 2019', zh: '2019 年以来同期最高' },
    source: 'https://vneconomy.vn/diem-nhan-buc-tranh-kinh-te-11-thang-nam-2026.htm',
  },
  {
    id: 'exports', value: 564.68, unit: 'bnUSD',
    label: { vi: 'Kim ngạch xuất khẩu', en: 'Merchandise exports', zh: '货物出口额' },
    basis: { vi: 'tăng 31% so với cùng kỳ', en: 'up 31% year on year', zh: '同比增长 31%' },
    period: { vi: '11 tháng 2026', en: 'Jan–Nov 2026', zh: '2026 年 1–11 月' },
    extra: { vi: 'Nhập khẩu 572,49 tỷ USD (+39,5%), nhập siêu 7,81 tỷ USD', en: 'Imports $572.49 bn (+39.5%), deficit $7.81 bn', zh: '进口 5724.9 亿美元 (+39.5%)，逆差 78.1 亿美元' },
    source: 'https://vneconomy.vn/diem-nhan-buc-tranh-kinh-te-11-thang-nam-2026.htm',
  },
  {
    id: 'fdi', value: 58.11, unit: 'bnUSD',
    label: { vi: 'Vốn FDI đăng ký', en: 'Registered FDI', zh: '外国直接投资登记额' },
    basis: { vi: 'tăng 72,5% so với cùng kỳ', en: 'up 72.5% year on year', zh: '同比增长 72.5%' },
    period: { vi: '11 tháng 2026', en: 'Jan–Nov 2026', zh: '2026 年 1–11 月' },
    extra: { vi: 'Singapore dẫn đầu với 9,69 tỷ USD vốn cấp mới', en: 'Singapore leads with $9.69 bn of new capital', zh: '新加坡以 96.9 亿美元新增资本居首' },
    source: 'https://vneconomy.vn/diem-nhan-buc-tranh-kinh-te-11-thang-nam-2026.htm',
  },
];

export function formatOfficial(f: OfficialFigure, lang: MacroLang): string {
  if (f.unit === '%') return formatPct(f.value, lang, f.value % 1 === 0 ? 1 : 2);
  if (lang === 'zh') return `${formatNum(f.value * 10, lang, 1)} 亿美元`;
  if (lang === 'en') return `$${formatNum(f.value, lang, 2)} bn`;
  return `${formatNum(f.value, lang, 2)} tỷ USD`;
}

/** How world commodity moves reach Vietnam: short teaching cards. */
export const TRANSMISSION: { id: string; title: Tri; body: Tri }[] = [
  {
    id: 'oil',
    title: { vi: 'Dầu thô → xăng dầu → CPI', en: 'Crude → pump prices → CPI', zh: '原油 → 成品油价 → CPI' },
    body: {
      vi: 'Giá xăng dầu trong nước điều chỉnh theo giá thành phẩm thế giới (Platts Singapore) mỗi thứ Năm. Nhóm giao thông chiếm khoảng 10% rổ CPI, nên giá xăng giảm 10% có thể kéo CPI xuống gần 0,4 điểm phần trăm.',
      en: 'Vietnam reprices fuel every Thursday from world product prices (Platts Singapore). Transport is about 10% of the CPI basket, so a 10% fall in fuel can trim CPI by roughly 0.4 points.',
      zh: '越南每周四根据国际成品油价格 (新加坡普氏) 调整油价。交通约占 CPI 篮子的 10%，油价下跌 10% 可使 CPI 下降约 0.4 个百分点。',
    },
  },
  {
    id: 'agri',
    title: { vi: 'Nông sản → thu nhập nông thôn', en: 'Farm prices → rural incomes', zh: '农产品 → 农村收入' },
    body: {
      vi: 'Việt Nam xuất khẩu cà phê Robusta nhiều nhất thế giới và nằm trong top 3 xuất khẩu gạo. Giá cà phê, gạo, hồ tiêu thế giới tăng giúp tăng thu ngoại tệ và thu nhập nông dân Tây Nguyên, đồng bằng sông Cửu Long.',
      en: 'Vietnam is the largest Robusta coffee exporter and a top-3 rice exporter. Higher world coffee, rice and pepper prices lift export earnings and farm incomes in the Central Highlands and Mekong Delta.',
      zh: '越南是最大的罗布斯塔咖啡出口国和前三大大米出口国。国际咖啡、大米与胡椒价格上涨可增加出口收入与西原和湄公河三角洲农民收入。',
    },
  },
  {
    id: 'inputs',
    title: { vi: 'Kim loại, bông, ngô → chi phí sản xuất', en: 'Metals, cotton, corn → input costs', zh: '金属、棉花、玉米 → 生产成本' },
    body: {
      vi: 'Doanh nghiệp Việt Nam nhập khẩu phần lớn bông cho dệt may, ngô và đậu tương cho thức ăn chăn nuôi, quặng và phôi cho ngành thép. Giá đầu vào tăng làm co biên lợi nhuận nếu không chuyển được sang giá bán.',
      en: 'Vietnamese firms import most of their cotton for textiles, corn and soybeans for feed, and ore and billets for steel. Rising input prices squeeze margins unless passed on to customers.',
      zh: '越南企业的纺织用棉、饲料用玉米和大豆、钢铁用矿石与钢坯大多依赖进口。原料上涨若无法转嫁将压缩利润。',
    },
  },
  {
    id: 'dollar',
    title: { vi: 'Đô la Mỹ và lợi suất Mỹ → tỷ giá, lãi suất', en: 'US dollar and yields → FX and rates', zh: '美元与美债收益率 → 汇率与利率' },
    body: {
      vi: 'Khi DXY và lợi suất trái phiếu Mỹ 10 năm tăng, dòng vốn có xu hướng rời thị trường mới nổi, tạo áp lực lên tỷ giá USD/VND và hạn chế dư địa hạ lãi suất của Ngân hàng Nhà nước.',
      en: 'When the DXY and 10-year Treasury yields rise, capital tends to leave emerging markets, pushing USD/VND up and limiting the State Bank’s room to cut rates.',
      zh: '当美元指数与美国 10 年期国债收益率上升时，资金往往流出新兴市场，推高美元兑越南盾汇率并限制越南国家银行降息空间。',
    },
  },
];

export interface MacroFaqInput {
  brentUsd: number;
  brentCh1d: number | null;
  wtiUsd: number;
  goldUsd: number;
  usdVnd: number;
  ron95: number;
  e5: number;
  diesel: number;
  fuelEffective: string;
  gdpThisYear: number | null;
  gdpNextYear: number | null;
  cpiThisYear: number | null;
  gdpPerCapita: number | null;
  thisYear: number;
  weo: string;
  updatedLabel: string;
}

export interface MacroFaqItem {
  q: string;
  a: string;
}

export function buildMacroFaq(lang: MacroLang, d: MacroFaqInput): MacroFaqItem[] {
  const usd = (v: number, dec = 2) => formatNum(v, lang, dec);
  const pct = (v: number | null) => (v === null ? '—' : formatNum(v, lang, 1) + '%');
  const vnd = (v: number) => formatVnd(v, lang);
  const gso = OFFICIAL_VN;
  const gdpQ3 = gso.find((f) => f.id === 'gdp_q3');
  const cpiNov = gso.find((f) => f.id === 'cpi_nov');
  const ny = d.thisYear + 1;
  const hasBrent = d.brentUsd > 0;
  const hasFuel = d.ron95 > 0;
  const ch = d.brentCh1d === null ? '' : formatPct(d.brentCh1d, lang);

  if (lang === 'en') {
    return [
      {
        q: 'What is the Brent oil price today?',
        a: hasBrent
          ? `As of ${d.updatedLabel}, Brent crude futures trade at $${usd(d.brentUsd)} a barrel${ch ? ` (${ch} on the day)` : ''} and WTI at $${usd(d.wtiUsd)}. At ${vnd(d.usdVnd)} VND per dollar that is about ${vnd((d.brentUsd / 158.987) * d.usdVnd)} VND per litre of crude, before refining, freight, taxes and fees.`
          : 'Brent crude is the world benchmark for oil, quoted in US dollars per barrel (159 litres). The table on this page shows the latest futures price with 1-day to 1-year changes.',
      },
      {
        q: 'How much is petrol in Vietnam today?',
        a: hasFuel
          ? `Petrolimex zone 1 retail prices (list updated ${d.fuelEffective}): E10 RON 95-V ${vnd(d.ron95)} VND/litre, E5 RON 92 ${vnd(d.e5)} VND/litre and diesel 0.001S-V ${vnd(d.diesel)} VND/litre. Zone 2 (remote areas) is about 2% higher. Prices are reviewed every Thursday by the Ministry of Industry and Trade and the Ministry of Finance.`
          : 'Petrolimex publishes zone 1 and zone 2 retail prices after each Thursday review by the Ministry of Industry and Trade and the Ministry of Finance. The fuel table on this page shows the latest list.',
      },
      {
        q: `How fast is Vietnam's economy growing in ${d.thisYear}?`,
        a: `The General Statistics Office reported GDP growth of ${gdpQ3 ? formatPct(gdpQ3.value, lang) : '—'} in Q3 ${OFFICIAL_DATA_YEAR} and +9.01% for the first nine months of ${OFFICIAL_DATA_YEAR}. The IMF (${d.weo || 'World Economic Outlook'}) projects ${pct(d.gdpThisYear)} for ${d.thisYear} and ${pct(d.gdpNextYear)} for ${ny}.`,
      },
      {
        q: 'What is the inflation rate in Vietnam?',
        a: `CPI rose ${cpiNov ? formatPct(cpiNov.value, lang) : '—'} year on year in November ${OFFICIAL_DATA_YEAR}; the 11-month average in ${OFFICIAL_DATA_YEAR} was +4.44% and core inflation +4.19%. The IMF expects average inflation of ${pct(d.cpiThisYear)} in ${d.thisYear}.`,
      },
      {
        q: 'What is Vietnam’s GDP per capita?',
        a: d.gdpPerCapita
          ? `The IMF estimates Vietnam's GDP per capita at about $${usd(d.gdpPerCapita, 0)} in ${d.thisYear} at market exchange rates. Use the comparison table to see how it ranks against China, India and ASEAN neighbours.`
          : 'The IMF World Economic Outlook publishes GDP per capita in US dollars; see the comparison table on this page.',
      },
      {
        q: 'Why do world commodity prices matter for Vietnam?',
        a: 'Vietnam is a very open economy: exports and imports together exceed 160% of GDP. Oil feeds straight into pump prices and CPI, coffee and rice prices drive farm incomes, while cotton, corn and steel are key imported inputs. A strong US dollar and high US yields also pressure the dong.',
      },
      {
        q: 'Where do the figures on this page come from?',
        a: 'Commodity futures come from Yahoo Finance (CME, ICE, NYMEX, COMEX, CBOT), refreshed every 10 minutes; pump prices from Petrolimex; annual macro data and forecasts from the IMF World Economic Outlook and the World Bank; the latest monthly figures from the General Statistics Office. Data are for reference only, not investment advice.',
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今日布伦特原油价格是多少？',
        a: hasBrent
          ? `截至 ${d.updatedLabel}，布伦特原油期货报每桶 ${usd(d.brentUsd)} 美元${ch ? ` (日内 ${ch})` : ''}，WTI 为 ${usd(d.wtiUsd)} 美元。按 1 美元兑 ${vnd(d.usdVnd)} 越南盾计算，约合每升原油 ${vnd((d.brentUsd / 158.987) * d.usdVnd)} 越南盾 (未含炼化、运费、税费)。`
          : '布伦特原油是全球油价基准，以美元/桶 (159 升) 报价。本页表格显示最新期货价格及 1 日至 1 年涨跌。',
      },
      {
        q: '今天越南汽油多少钱？',
        a: hasFuel
          ? `Petrolimex 一区零售价 (价格表更新于 ${d.fuelEffective})：E10 RON 95-V 每升 ${vnd(d.ron95)} 越南盾，E5 RON 92 每升 ${vnd(d.e5)} 越南盾，柴油 0.001S-V 每升 ${vnd(d.diesel)} 越南盾。二区 (偏远地区) 约高 2%。油价每周四由工贸部与财政部审议调整。`
          : 'Petrolimex 在每周四工贸部与财政部审议后公布一区和二区零售价，本页油价表显示最新价格。',
      },
      {
        q: `${d.thisYear} 年越南经济增长多快？`,
        a: `越南统计局公布 ${OFFICIAL_DATA_YEAR} 年第三季度 GDP 增长 ${gdpQ3 ? formatPct(gdpQ3.value, lang) : '—'}，${OFFICIAL_DATA_YEAR} 年前 9 个月增长 9.01%。国际货币基金组织 (${d.weo || 'World Economic Outlook'}) 预测 ${d.thisYear} 年增长 ${pct(d.gdpThisYear)}，${ny} 年增长 ${pct(d.gdpNextYear)}。`,
      },
      {
        q: '越南通胀率是多少？',
        a: `${OFFICIAL_DATA_YEAR} 年 11 月 CPI 同比上涨 ${cpiNov ? formatPct(cpiNov.value, lang) : '—'}；${OFFICIAL_DATA_YEAR} 年前 11 个月平均上涨 4.44%，核心通胀 4.19%。IMF 预计 ${d.thisYear} 年平均通胀为 ${pct(d.cpiThisYear)}。`,
      },
      {
        q: '越南人均 GDP 是多少？',
        a: d.gdpPerCapita
          ? `IMF 估计 ${d.thisYear} 年越南人均 GDP 约为 ${usd(d.gdpPerCapita, 0)} 美元 (按市场汇率)。可在对比表中查看其与中国、印度及东盟邻国的排名。`
          : 'IMF《世界经济展望》以美元公布人均 GDP，详见本页对比表。',
      },
      {
        q: '国际大宗商品价格为何对越南重要？',
        a: '越南经济高度开放，进出口总额超过 GDP 的 160%。原油直接影响油价和 CPI，咖啡和大米价格决定农民收入，而棉花、玉米和钢铁是主要进口原料。美元走强与美债收益率上升也会给越南盾带来压力。',
      },
      {
        q: '本页数据来自哪里？',
        a: '大宗商品期货来自 Yahoo Finance (CME、ICE、NYMEX、COMEX、CBOT)，每 10 分钟更新；零售油价来自 Petrolimex；年度宏观数据与预测来自 IMF《世界经济展望》和世界银行；最新月度数据来自越南统计局。数据仅供参考，不构成投资建议。',
      },
    ];
  }

  return [
    {
      q: 'Giá dầu Brent hôm nay bao nhiêu?',
      a: hasBrent
        ? `Lúc ${d.updatedLabel}, dầu Brent kỳ hạn giao dịch ở ${usd(d.brentUsd)} USD/thùng${ch ? ` (${ch} trong ngày)` : ''}, dầu WTI ${usd(d.wtiUsd)} USD/thùng. Với tỷ giá ${vnd(d.usdVnd)} đồng/USD, mỗi lít dầu thô tương đương khoảng ${vnd((d.brentUsd / 158.987) * d.usdVnd)} đồng, chưa gồm chi phí lọc, vận chuyển, thuế và phí.`
        : 'Dầu Brent là giá tham chiếu dầu thô thế giới, tính bằng USD/thùng (159 lít). Bảng giá trên trang hiển thị giá hợp đồng kỳ hạn mới nhất và mức thay đổi từ 1 ngày đến 1 năm.',
    },
    {
      q: 'Giá xăng hôm nay bao nhiêu một lít?',
      a: hasFuel
        ? `Giá bán lẻ Petrolimex vùng 1 (bảng giá cập nhật lúc ${d.fuelEffective}): xăng E10 RON 95-V ${vnd(d.ron95)} đồng/lít, xăng E5 RON 92 ${vnd(d.e5)} đồng/lít, dầu DO 0,001S-V ${vnd(d.diesel)} đồng/lít. Vùng 2 (vùng xa cảng, kho) cao hơn khoảng 2%. Giá được Bộ Công Thương và Bộ Tài chính điều hành vào thứ Năm hằng tuần.`
        : 'Petrolimex công bố giá bán lẻ vùng 1 và vùng 2 sau mỗi kỳ điều hành vào thứ Năm của Bộ Công Thương và Bộ Tài chính. Bảng giá xăng dầu trên trang luôn hiển thị bảng mới nhất.',
    },
    {
      q: `Tăng trưởng GDP Việt Nam năm ${d.thisYear} là bao nhiêu?`,
      a: `Cục Thống kê công bố GDP quý III/${OFFICIAL_DATA_YEAR} tăng ${gdpQ3 ? formatPct(gdpQ3.value, lang) : '—'} và 9 tháng năm ${OFFICIAL_DATA_YEAR} tăng 9,01% so với cùng kỳ. IMF (${d.weo || 'World Economic Outlook'}) dự báo cả năm ${d.thisYear} tăng ${pct(d.gdpThisYear)} và năm ${ny} tăng ${pct(d.gdpNextYear)}.`,
    },
    {
      q: 'Lạm phát Việt Nam hiện nay là bao nhiêu?',
      a: `CPI tháng 11/${OFFICIAL_DATA_YEAR} tăng ${cpiNov ? formatPct(cpiNov.value, lang) : '—'} so với cùng kỳ; bình quân 11 tháng năm ${OFFICIAL_DATA_YEAR} tăng 4,44%, lạm phát cơ bản tăng 4,19%. IMF dự báo lạm phát bình quân năm ${d.thisYear} khoảng ${pct(d.cpiThisYear)}.`,
    },
    {
      q: 'GDP bình quân đầu người Việt Nam là bao nhiêu?',
      a: d.gdpPerCapita
        ? `IMF ước tính GDP bình quân đầu người của Việt Nam năm ${d.thisYear} khoảng ${usd(d.gdpPerCapita, 0)} USD theo tỷ giá thị trường. Xem bảng so sánh để biết Việt Nam đứng ở đâu so với Trung Quốc, Ấn Độ và các nước ASEAN.`
        : 'IMF công bố GDP bình quân đầu người bằng USD trong báo cáo Triển vọng Kinh tế Thế giới; xem bảng so sánh trên trang.',
    },
    {
      q: 'Vì sao giá hàng hóa thế giới quan trọng với Việt Nam?',
      a: 'Việt Nam là nền kinh tế rất mở: tổng xuất nhập khẩu vượt 160% GDP. Giá dầu đi thẳng vào giá xăng và CPI, giá cà phê và gạo quyết định thu nhập nông dân, còn bông, ngô, thép là đầu vào nhập khẩu chính. Đồng USD mạnh và lợi suất Mỹ cao cũng gây áp lực lên tiền đồng.',
    },
    {
      q: 'Số liệu trên trang lấy từ đâu?',
      a: 'Giá hàng hóa kỳ hạn lấy từ Yahoo Finance (sàn CME, ICE, NYMEX, COMEX, CBOT), cập nhật 10 phút một lần; giá xăng dầu từ Petrolimex; số liệu vĩ mô năm và dự báo từ IMF (Triển vọng Kinh tế Thế giới) và World Bank; số liệu tháng mới nhất từ Cục Thống kê. Dữ liệu chỉ để tham khảo, không phải khuyến nghị đầu tư.',
    },
  ];
}

export const DISCLAIMER: Tri = {
  vi: 'Giá hàng hóa là giá hợp đồng tương lai kỳ gần nhất trên sàn quốc tế, có thể trễ 10–20 phút. Giá quy đổi ra tiền đồng chỉ để hình dung, chưa gồm thuế, phí, vận chuyển và chênh lệch chất lượng.',
  en: 'Commodity prices are front-month futures on international exchanges and may be delayed 10–20 minutes. Dong conversions are indicative only and exclude taxes, fees, freight and quality differences.',
  zh: '大宗商品价格为国际交易所近月期货价格，可能延迟 10–20 分钟。越南盾换算仅供参考，未含税费、运费及品质差异。',
};

export const t = pick;
