import { formatNum } from '../macro/macroModel.ts';
import type { FaqItem } from '../shared/marketSeo.ts';
import type { MarketLang } from '../shared/text.ts';
import { RE, latestPriced, quarterLabel } from './realEstateModel.ts';

export function realEstateSeoDesc(lang: MarketLang): string {
  const q = latestPriced();
  const bits = RE.cities.map((c) => `${c[lang]} ${formatNum(q.price[c.id], lang, 1)}`);
  if (lang === 'zh') return `${quarterLabel(q.q, lang)}公寓均价：${bits.join('，')} 百万越南盾/平方米。较 2019 年涨幅、成交量、库存、信贷与购房年收入计算器。`;
  if (lang === 'en') return `Average apartment price, ${quarterLabel(q.q, lang)}: ${bits.join(', ')} million VND/m2. Growth since 2019, transactions, inventory, credit and a years-of-income calculator.`;
  return `Giá chung cư bình quân ${quarterLabel(q.q, lang)}: ${bits.join(', ')} triệu đồng/m2. Mức tăng so với 2019, số giao dịch, tồn kho, tín dụng và máy tính số năm thu nhập để mua nhà.`;
}

export function realEstateFaq(lang: MarketLang): FaqItem[] {
  const q = latestPriced();
  const n = (v: number, d = 1) => formatNum(v, lang, d);
  const { hn, hcm, dn } = q.price;
  const last = RE.quarters[RE.quarters.length - 1];
  const deals = last.deals;
  const T: Record<MarketLang, FaqItem[]> = {
    vi: [
      { q: 'Giá chung cư Hà Nội và TP.HCM hiện nay bao nhiêu một mét vuông?', a: `Theo mẫu theo dõi của VARS, ${quarterLabel(q.q, lang)} giá bình quân ở Hà Nội là ${n(hn)} triệu đồng/m2, TP.HCM ${n(hcm)} triệu và Đà Nẵng ${n(dn)} triệu. Giá chủ đầu tư chào bán ở dự án mới cao hơn nhiều vì hàng mới tập trung ở phân khúc cao cấp.` },
      { q: 'Vì sao mỗi nguồn đưa ra một mức giá khác nhau?', a: 'Mỗi nơi đo một thứ khác nhau: giá bán lại của nhóm dự án cố định, giá chào của dự án mới, có hay không gồm thuế và phí bảo trì. Vì vậy chỉ nên so sánh các quý trong cùng một nguồn.' },
      { q: 'Giá so với năm 2019 nghĩa là gì?', a: `VARS lấy quý 1/2019 làm mốc và theo dõi cùng một nhóm dự án. Con số ${n(q.vs2019.hn, 0)}% của Hà Nội nghĩa là giá bình quân đã tăng thêm ngần đó kể từ mốc, chưa trừ lạm phát.` },
      { q: 'Thị trường đang nóng hay nguội?', a: `${deals ? `Trong ${quarterLabel(last.q, lang)} cả nước có ${n(deals.total, 0)} giao dịch thành công theo Bộ Xây dựng, ` : ''}tồn kho tăng ở cả chung cư, nhà riêng và đất nền, còn giá bình quân gần như đi ngang so với quý trước. Nhiều hàng hơn mà ít người mua hơn là dấu hiệu thị trường chậm lại.` },
      { q: 'Trả nợ mua nhà bao nhiêu phần thu nhập là vừa?', a: 'Nhiều ngân hàng và chuyên gia tài chính cá nhân dùng mốc khoảng 40% thu nhập. Hãy tính theo lãi suất thả nổi sau thời gian ưu đãi, vì đó là mức bạn trả trong phần lớn thời gian vay.' },
    ],
    en: [
      { q: 'How much is an apartment per square metre in Hanoi and Ho Chi Minh City?', a: `In the projects tracked by VARS, the ${quarterLabel(q.q, lang)} average was ${n(hn)} million VND/m2 in Hanoi, ${n(hcm)} million in Ho Chi Minh City and ${n(dn)} million in Da Nang. Asking prices at new projects are much higher because new supply is mostly high-end.` },
      { q: 'Why do sources give different prices?', a: 'They measure different things: resale prices in a fixed group of projects, asking prices at new launches, with or without tax and maintenance fees. Only compare quarters within the same source.' },
      { q: 'What does growth since 2019 mean?', a: `VARS uses Q1 2019 as its base and follows the same group of projects. Hanoi’s ${n(q.vs2019.hn, 0)}% means the average price has risen that much since then, before inflation.` },
      { q: 'Is the market hot or cooling?', a: `${deals ? `In ${quarterLabel(last.q, lang)} the Ministry of Construction counted ${n(deals.total, 0)} completed transactions nationwide. ` : ''}Inventory rose for apartments, houses and land, while average prices were almost flat on the quarter. More stock with fewer buyers points to a slower market.` },
      { q: 'How much of my income should go to a home loan?', a: 'Many banks and personal finance advisers use roughly 40% of income. Work it out with the floating rate after the promotional period, since that is what you will pay for most of the loan.' },
    ],
    zh: [
      { q: '河内与胡志明市公寓每平方米多少钱？', a: `根据 VARS 跟踪的项目，${quarterLabel(q.q, lang)}河内均价为每平方米 ${n(hn)} 百万越南盾，胡志明市 ${n(hcm)} 百万，岘港 ${n(dn)} 百万。新项目多为高端，开发商报价要高得多。` },
      { q: '为什么各来源的价格不同？', a: '各机构衡量的对象不同：固定项目组的转售价、新项目报价、是否含税费与维修基金。因此只宜在同一来源内比较不同季度。' },
      { q: '较 2019 年涨幅是什么意思？', a: `VARS 以 2019 年第一季度为基准，跟踪同一组项目。河内的 ${n(q.vs2019.hn, 0)}% 表示均价自基准以来上涨的幅度，未扣除通胀。` },
      { q: '市场是热还是冷？', a: `${deals ? `据建设部统计，${quarterLabel(last.q, lang)}全国成交 ${n(deals.total, 0)} 宗。` : ''}公寓、独立住宅与地块库存均上升，均价与上一季度基本持平。库存增加而买家减少，说明市场正在放缓。` },
      { q: '房贷月供占收入多少合适？', a: '许多银行与理财顾问以收入的 40% 左右为参考。请按优惠期后的浮动利率计算，因为大部分贷款期内支付的是该利率。' },
    ],
  };
  return T[lang];
}
