/** Trilingual copy for /gia-xang-dau/. FAQ answers embed live numbers so the visible FAQ and JSON-LD match. */
import type { MacroLang } from '../macro/macroModel.ts';
import { TAX_AS_OF as TAX_DATE } from './fuelModel.ts';

type Tri = { vi: string; en: string; zh: string };

export interface FuelFaqInput {
  todayLabel: string;
  /** Date of the last price change, already formatted. */
  reviewLabel: string;
  ron95: number;
  ron95Change: number | null;
  e5: number;
  diesel: number;
  dieselChange: number | null;
  ron95Zone2: number;
  year: number;
  ups: number;
  downs: number;
  high: number;
  highLabel: string;
  low: number;
  lowLabel: string;
}

export interface FuelFaqItem {
  q: string;
  a: string;
}

export function buildFuelFaq(lang: MacroLang, d: FuelFaqInput): FuelFaqItem[] {
  const loc = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  const n = (v: number) => Math.round(v).toLocaleString(loc);
  const has = d.ron95 > 0;
  if (lang === 'en') {
    const move = (v: number | null) => (v === null || v === 0 ? '' : v > 0 ? `, up ${n(v)}` : `, down ${n(-v)}`);
    return [
      {
        q: 'How much is a litre of petrol in Vietnam today?',
        a: has
          ? `Petrolimex zone 1 prices on ${d.todayLabel}, unchanged since the ${d.reviewLabel} review: E10 RON 95-III ${n(d.ron95)} VND/litre${move(d.ron95Change)}, E5 RON 92 ${n(d.e5)} VND/litre and diesel 0.05S ${n(d.diesel)} VND/litre${move(d.dieselChange)}.`
          : 'The table on this page shows the latest Petrolimex list for zone 1 and zone 2.',
      },
      { q: 'When do fuel prices change?', a: 'The Ministry of Industry and Trade and the Ministry of Finance have been reviewing prices every Thursday, with new prices from 15:00. A review can move because of public holidays, and extra reviews are possible when world prices swing sharply, as happened several times in March and April 2026.' },
      { q: 'What is the difference between zone 1 and zone 2?', a: `Zone 2 covers places far from ports, depots and refineries, where delivery costs more. Prices there may exceed the announced ceiling by at most 2%.${d.ron95Zone2 ? ` E10 RON 95-III costs ${n(d.ron95Zone2)} VND/litre in zone 2 today, ${n(d.ron95Zone2 - d.ron95)} VND more than in zone 1.` : ''}` },
      { q: `How often did petrol rise and fall in ${d.year}?`, a: d.ups + d.downs > 0 ? `So far in ${d.year}, RON 95-III petrol has risen ${d.ups} times and fallen ${d.downs} times in our records. The highest price was ${n(d.high)} VND/litre on ${d.highLabel} and the lowest ${n(d.low)} VND/litre on ${d.lowLabel}.` : 'The review table on this page lists every recorded change.' },
      { q: 'Are E10 and E5 petrol different from mineral petrol?', a: 'E10 contains about 10% ethanol and E5 about 5%. E10 replaced mineral RON 95 at Petrolimex in June 2026. Check the owner’s manual if your vehicle is old or a classic model.' },
      { q: 'What taxes are in the price of fuel?', a: `As checked on ${TAX_DATE}: from 1 January 2027 VAT on fuel returned to 10%, while under Resolution 54/2026/NQ-CP (31 December 2026) and Resolution 45/2026/NQ-CP the environmental tax (0 VND/litre), preferential import duty (0%) and petrol excise (0%) remain at zero through 31 March 2027.` },
      { q: 'Will petrol be dearer after 31 March 2027?', a: `It could be if the Q1 2027 relief is not extended. Under Resolution 579/2018 the statutory environmental tax is 4,000 VND/litre for petrol (excluding the ethanol portion) and 2,000 VND/litre for diesel, plus VAT on top, and statutory petrol excise is 7–8%. The calculator on this page shows the effect; it is not a forecast.` },
      { q: 'Where do these prices come from?', a: 'Current prices are the Petrolimex retail list, refreshed every hour. The history combines published price reviews since February 2025. Other brands may sell below the ceiling, so your local station can differ slightly.' },
    ];
  }
  if (lang === 'zh') {
    const move = (v: number | null) => (v === null || v === 0 ? '' : v > 0 ? `（上涨 ${n(v)}）` : `（下跌 ${n(-v)}）`);
    return [
      {
        q: '越南今天汽油多少钱一升？',
        a: has
          ? `${d.todayLabel} Petrolimex 一区价格（自 ${d.reviewLabel} 调价后未变）：E10 RON 95-III 每升 ${n(d.ron95)} 越南盾${move(d.ron95Change)}，E5 RON 92 每升 ${n(d.e5)} 越南盾，柴油 0.05S 每升 ${n(d.diesel)} 越南盾${move(d.dieselChange)}。`
          : '本页表格显示 Petrolimex 一区与二区的最新价格。',
      },
      { q: '油价什么时候调整？', a: '目前工贸部与财政部每周四调价，新价格自 15:00 起执行。遇节假日可能改期；国际油价剧烈波动时也可能临时调价，2026 年 3 月和 4 月就多次出现。' },
      { q: '一区与二区有什么区别？', a: `二区指远离港口、油库和炼油厂、运输成本较高的地区，售价最多可比公布的最高价高 2%。${d.ron95Zone2 ? `今天二区 E10 RON 95-III 每升 ${n(d.ron95Zone2)} 越南盾，比一区高 ${n(d.ron95Zone2 - d.ron95)} 越南盾。` : ''}` },
      { q: `${d.year} 年汽油涨跌了多少次？`, a: d.ups + d.downs > 0 ? `根据本站记录，${d.year} 年至今 RON 95-III 汽油上涨 ${d.ups} 次、下跌 ${d.downs} 次。最高为 ${d.highLabel} 的每升 ${n(d.high)} 越南盾，最低为 ${d.lowLabel} 的每升 ${n(d.low)} 越南盾。` : '本页调价表列出了所有已记录的变动。' },
      { q: 'E10、E5 与普通矿物汽油有何不同？', a: 'E10 含约 10% 乙醇，E5 含约 5%。自 2026 年 6 月起，Petrolimex 以 E10 取代矿物 RON 95 汽油。老旧或经典车型请先查阅用户手册。' },
      { q: '油价中包含哪些税？', a: `截至 ${TAX_DATE} 核对：自 2027 年 1 月 1 日起成品油增值税恢复为 10%；根据第 54/2026/NQ-CP 号决议（2026 年 12 月 31 日）及第 45/2026/NQ-CP 号决议，环保税（0 越南盾/升）、优惠进口税（0%）及汽油特别消费税（0%）继续维持零税率至 2027 年 3 月 31 日。` },
      { q: '2027 年 4 月 1 日起油价会上涨吗？', a: `如果一季度税收优惠不延期，有可能上涨。按第 579/2018 号决议，法定环保税为汽油每升 4,000 越南盾（乙醇部分除外）、柴油每升 2,000 越南盾（另加增值税），汽油法定特别消费税为 7%–8%。本页计算器用于测算影响，并非预测。` },
      { q: '价格数据来自哪里？', a: '当前价格为 Petrolimex 零售价，每小时更新一次；历史数据汇总自 2025 年 2 月以来公布的各期调价。其他品牌可低于最高限价销售，因此当地加油站价格可能略有不同。' },
    ];
  }
  const move = (v: number | null) => (v === null || v === 0 ? '' : v > 0 ? ` (tăng ${n(v)} đồng)` : ` (giảm ${n(-v)} đồng)`);
  return [
    {
      q: 'Giá xăng hôm nay bao nhiêu một lít?',
      a: has
        ? `Giá Petrolimex vùng 1 ngày ${d.todayLabel}, giữ nguyên từ kỳ điều chỉnh ${d.reviewLabel}: xăng E10 RON 95-III ${n(d.ron95)} đồng/lít${move(d.ron95Change)}, xăng E5 RON 92 ${n(d.e5)} đồng/lít, dầu diesel 0,05S ${n(d.diesel)} đồng/lít${move(d.dieselChange)}.`
        : 'Bảng giá trên trang hiển thị giá Petrolimex vùng 1 và vùng 2 mới nhất.',
    },
    { q: 'Mấy giờ và ngày nào điều chỉnh giá xăng?', a: 'Hiện Bộ Công Thương và Bộ Tài chính điều hành giá vào thứ Năm hằng tuần, giá mới áp dụng từ 15 giờ. Kỳ điều hành có thể dời vì ngày lễ, và có thể thêm kỳ đột xuất khi giá thế giới biến động mạnh, như nhiều lần trong tháng 3 và tháng 4/2026.' },
    { q: 'Vùng 1 và vùng 2 khác nhau thế nào?', a: `Vùng 2 là nơi xa cảng, kho và nhà máy lọc dầu nên chi phí vận chuyển cao hơn. Giá bán ở đó được cao hơn giá điều hành tối đa 2%.${d.ron95Zone2 ? ` Hôm nay xăng E10 RON 95-III vùng 2 là ${n(d.ron95Zone2)} đồng/lít, cao hơn vùng 1 ${n(d.ron95Zone2 - d.ron95)} đồng.` : ''}` },
    { q: `Năm ${d.year} giá xăng tăng giảm bao nhiêu lần?`, a: d.ups + d.downs > 0 ? `Theo dữ liệu trang ghi nhận, từ đầu năm ${d.year} xăng RON 95-III tăng ${d.ups} lần và giảm ${d.downs} lần. Giá cao nhất là ${n(d.high)} đồng/lít ngày ${d.highLabel}, thấp nhất là ${n(d.low)} đồng/lít ngày ${d.lowLabel}.` : 'Bảng các kỳ điều chỉnh trên trang liệt kê mọi lần thay đổi đã ghi nhận.' },
    { q: 'Xăng E10 và E5 khác xăng khoáng thế nào?', a: 'E10 pha khoảng 10% ethanol, E5 pha khoảng 5%. Từ tháng 6/2026, xăng E10 thay xăng khoáng RON 95 tại Petrolimex. Nếu xe của bạn đời cũ hoặc xe cổ, hãy xem sách hướng dẫn của hãng trước khi đổ.' },
    { q: 'Giá xăng dầu đang gồm những loại thuế nào?', a: `Kiểm tra ngày ${TAX_DATE}: từ 01/01/2027, thuế VAT xăng dầu quay lại mức 10%; trong khi theo Nghị quyết 54/2026/NQ-CP (ký ngày 31/12/2026) và Nghị quyết 45/2026/NQ-CP, thuế bảo vệ môi trường (0 đồng/lít), thuế nhập khẩu ưu đãi (0%) và thuế tiêu thụ đặc biệt với xăng (0%) tiếp tục được giữ mức 0 đến hết 31/03/2027.` },
    { q: 'Sau 31/03/2027 giá xăng có tăng không?', a: `Có thể tăng nếu ưu đãi thuế quý I/2027 không được gia hạn. Theo Nghị quyết 579/2018/UBTVQH14, mức trần thuế bảo vệ môi trường là 4.000 đồng/lít xăng (trừ phần ethanol) và 2.000 đồng/lít dầu diesel (cộng thêm VAT trên phần thuế này), cùng thuế tiêu thụ đặc biệt 7–8% với xăng. Phần tính thử trên trang cho thấy mức ảnh hưởng, không phải dự báo giá.` },
    { q: 'Số liệu lấy từ đâu?', a: 'Giá hiện hành là bảng giá bán lẻ Petrolimex, cập nhật mỗi giờ. Lịch sử tổng hợp các kỳ điều chỉnh đã công bố từ tháng 2/2025. Thương hiệu khác có thể bán thấp hơn giá trần nên giá tại cây xăng gần bạn có thể chênh nhẹ.' },
  ];
}

export const PRICE_PARTS: { title: Tri; body: Tri }[] = [
  {
    title: { vi: '1. Giá thế giới', en: '1. World price', zh: '1. 国际价格' },
    body: {
      vi: 'Giá xăng dầu thành phẩm bình quân giữa hai kỳ điều hành, cộng chi phí đưa hàng về cảng và quy đổi theo tỷ giá USD. Đây là phần lớn nhất.',
      en: 'The average finished-fuel price between two reviews, plus freight to port, converted at the USD rate. This is the largest part.',
      zh: '两次调价之间的国际成品油均价，加上到港运费，再按美元汇率换算。这是最大的一部分。',
    },
  },
  {
    title: { vi: '2. Thuế', en: '2. Taxes', zh: '2. 税收' },
    body: {
      vi: 'Thuế nhập khẩu, tiêu thụ đặc biệt (chỉ với xăng), bảo vệ môi trường và VAT. Nhà nước đã hạ nhiều loại về 0 trong năm 2026 để kìm giá.',
      en: 'Import duty, excise (petrol only), environmental tax and VAT. Several were cut to zero during 2026 to hold prices down.',
      zh: '进口税、特别消费税（仅汽油）、环保税和增值税。2026 年多项税收降至零以抑制油价。',
    },
  },
  {
    title: { vi: '3. Chi phí và lợi nhuận định mức', en: '3. Standard costs and margin', zh: '3. 标准成本与利润' },
    body: {
      vi: 'Chi phí kinh doanh và lợi nhuận của doanh nghiệp do Bộ Tài chính công bố mức chung, không phụ thuộc từng cây xăng.',
      en: 'Operating costs and profit at standard levels announced by the Ministry of Finance, the same for every station.',
      zh: '经营成本与利润由财政部公布统一标准，与具体加油站无关。',
    },
  },
  {
    title: { vi: '4. Quỹ bình ổn giá', en: '4. Stabilisation fund', zh: '4. 价格平准基金' },
    body: {
      vi: 'Trích thêm vào giá khi thị trường êm, chi ra khi giá tăng sốc. Mức trích và chi được quyết định ở từng kỳ.',
      en: 'A small levy is added in calm markets and paid out when prices jump. The amount is set at each review.',
      zh: '市场平稳时少量提取，油价急涨时支出。每期调价时决定提取与支出额度。',
    },
  },
];
