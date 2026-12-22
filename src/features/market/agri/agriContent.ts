import {
  type AgriData,
  type AgriLang,
  type Tri,
  averageChange,
  averagePrice,
  byGroup,
  coffeeBasis,
  formatDay,
  formatDelta,
  formatPrice,
} from './agriModel.ts';

export interface AgriFaqItem {
  q: string;
  a: string;
}

export const AGRI_SOURCES: { key: string; name: Tri; url: string; note: Tri }[] = [
  {
    key: 'mae',
    name: { vi: 'Bộ Nông nghiệp và Môi trường', en: 'Ministry of Agriculture and Environment', zh: '越南农业与环境部' },
    url: 'https://thitruongnongsan.gov.vn/',
    note: {
      vi: 'Lịch sử cà phê, lúa, gạo xuất khẩu, rau quả; thường chậm vài ngày',
      en: 'Coffee, paddy, export rice, fruit and vegetable history; usually a few days behind',
      zh: '咖啡、稻谷、出口大米、果蔬历史价格；通常滞后数日',
    },
  },
  {
    key: 'coffee',
    name: { vi: 'chocaphe.vn', en: 'chocaphe.vn', zh: 'chocaphe.vn' },
    url: 'https://chocaphe.vn/',
    note: { vi: 'Cà phê trong ngày theo tỉnh', en: 'Same-day coffee by province', zh: '各省当日咖啡价格' },
  },
  {
    key: 'pepper',
    name: { vi: 'giatieu.com', en: 'giatieu.com', zh: 'giatieu.com' },
    url: 'https://giatieu.com/gia-tieu-hom-nay/',
    note: { vi: 'Hồ tiêu trong ngày theo tỉnh', en: 'Same-day pepper by province', zh: '各省当日胡椒价格' },
  },
  {
    key: 'vfa',
    name: { vi: 'Hiệp hội Lương thực Việt Nam (VFA)', en: 'Vietnam Food Association (VFA)', zh: '越南粮食协会 (VFA)' },
    url: 'https://vietfood.org.vn/',
    note: { vi: 'Lúa gạo trong nước theo tuần, gạo xuất khẩu', en: 'Weekly domestic rice, export quotes', zh: '每周国内稻米价格与出口报价' },
  },
];

export const AGRI_DISCLAIMER: Tri = {
  vi: 'Giá tham khảo để theo dõi thị trường. Giá thực tế tại vườn, đại lý khác nhau theo độ ẩm, tạp chất, loại hàng, sản lượng và quãng đường. Tên tỉnh giữ theo cách ghi của nguồn, có thể là tên trước khi sáp nhập.',
  en: 'Reference prices for following the market. What a farm or dealer actually pays varies with moisture, impurities, grade, volume and distance. Province names follow the sources and may predate the 2025 mergers.',
  zh: '价格仅供了解市场参考。实际收购价因含水量、杂质、等级、数量与运输距离而异。省名沿用来源写法，可能为 2025 年合并前的名称。',
};

/** Every answer is built from the live figures; an answer whose figure is missing is left out. */
export function buildAgriFaq(lang: AgriLang, d: AgriData | null, usdVnd: number): AgriFaqItem[] {
  const L = (vi: string, en: string, zh: string) => ({ vi, en, zh })[lang];
  const items = d?.items || [];
  const out: AgriFaqItem[] = [];
  const kg = L('đ/kg', 'VND/kg', '越南盾/公斤');
  const join = lang === 'zh' ? '，' : ', ';
  const list = (rows: typeof items) => rows.map((i) => `${i.region[lang]} ${formatPrice(i.price, lang)}`).join(join);
  const newest = (rows: typeof items) => rows.reduce((a, i) => (i.date > a ? i.date : a), '');

  const coffee = byGroup(items, 'coffee');
  if (coffee.length) {
    const ch = averageChange(coffee);
    const avg = formatPrice(averagePrice(coffee), lang);
    const day = formatDay(newest(coffee), lang);
    const move = formatDelta(ch, lang);
    out.push({
      q: L('Giá cà phê hôm nay bao nhiêu một ký?', 'How much is coffee per kg in Vietnam today?', '今天越南咖啡每公斤多少钱？'),
      a: L(
        `Ngày ${day}, cà phê nhân xô Tây Nguyên bình quân ${avg} ${kg}${ch !== null ? `, thay đổi ${move} đồng so với kỳ trước` : ''}. Theo tỉnh: ${list(coffee)}.`,
        `On ${day}, robusta green beans in the Central Highlands averaged ${avg} ${kg}${ch !== null ? `, ${move} VND from the previous quote` : ''}. By province: ${list(coffee)}.`,
        `${day}，西原地区罗布斯塔生豆平均 ${avg} ${kg}${ch !== null ? `，较上期 ${move} 越南盾` : ''}。各省：${list(coffee)}。`,
      ),
    });
  }
  const pepper = byGroup(items, 'pepper');
  if (pepper.length) {
    const top = pepper.reduce((a, i) => (i.price > a.price ? i : a));
    const low = pepper.reduce((a, i) => (i.price < a.price ? i : a));
    out.push({
      q: L('Giá tiêu hôm nay ở đâu cao nhất?', 'Where is pepper most expensive today?', '今天哪里的胡椒价格最高？'),
      a: L(
        `Ngày ${formatDay(newest(pepper), lang)}, hồ tiêu bình quân ${formatPrice(averagePrice(pepper), lang)} ${kg}. Mức cao nhất ${formatPrice(top.price, lang)} ${kg} (${pepper.filter((i) => i.price === top.price).map((i) => i.region.vi).join(', ')}), thấp nhất ${formatPrice(low.price, lang)} ${kg} (${low.region.vi}).`,
        `On ${formatDay(newest(pepper), lang)}, black pepper averaged ${formatPrice(averagePrice(pepper), lang)} ${kg}. The highest was ${formatPrice(top.price, lang)} ${kg} (${pepper.filter((i) => i.price === top.price).map((i) => i.region.en).join(', ')}), the lowest ${formatPrice(low.price, lang)} ${kg} (${low.region.en}).`,
        `${formatDay(newest(pepper), lang)}，黑胡椒平均 ${formatPrice(averagePrice(pepper), lang)} ${kg}。最高 ${formatPrice(top.price, lang)} ${kg}（${pepper.filter((i) => i.price === top.price).map((i) => i.region.zh).join('、')}），最低 ${formatPrice(low.price, lang)} ${kg}（${low.region.zh}）。`,
      ),
    });
  }
  const dom = d?.vfa?.domestic;
  const fragrant = dom?.rows.find((r) => r.id === 'vf-lua-thom');
  const regular = dom?.rows.find((r) => r.id === 'vf-lua-thuong');
  if (dom && fragrant && regular) {
    out.push({
      q: L('Giá lúa tươi tại ruộng bao nhiêu?', 'What is the price of fresh paddy at the field?', '田头湿谷价格是多少？'),
      a: L(
        `Tuần ${formatDay(dom.from, lang)} đến ${formatDay(dom.to, lang)}, Hiệp hội Lương thực ghi nhận lúa thơm bình quân ${formatPrice(fragrant.avg, lang)} ${kg}, lúa thường ${formatPrice(regular.avg, lang)} ${kg}. Đây là lúa tươi cắt tại ruộng, thấp hơn lúa khô đã về kho.`,
        `For ${formatDay(dom.from, lang)} to ${formatDay(dom.to, lang)}, the Vietnam Food Association put fragrant paddy at ${formatPrice(fragrant.avg, lang)} ${kg} and regular paddy at ${formatPrice(regular.avg, lang)} ${kg} on average. This is fresh paddy at the field, cheaper than dried paddy in store.`,
        `${formatDay(dom.from, lang)}至${formatDay(dom.to, lang)}，越南粮食协会统计香稻谷平均 ${formatPrice(fragrant.avg, lang)} ${kg}，普通稻谷 ${formatPrice(regular.avg, lang)} ${kg}。此为田头湿谷价格，低于入仓干谷。`,
      ),
    });
  }
  const durian = items.filter((i) => i.product.startsWith('sau-rieng-') && i.group === 'fruit');
  const select = durian.filter((i) => i.product === 'sau-rieng-ri6-loai-dep');
  const loose = durian.filter((i) => i.product === 'sau-rieng-ri6-loai-xo');
  if (select.length && loose.length) {
    out.push({
      q: L('Sầu riêng loại đẹp và loại xô chênh nhau bao nhiêu?', 'How far apart are select and ungraded durian prices?', '优选榴莲与统货榴莲差价多少？'),
      a: L(
        `Sầu riêng Ri6 loại đẹp thu mua: ${list(select)} ${kg}. Loại xô (mua cả vườn, không lựa): ${list(loose)} ${kg}. Số liệu mới nhất ngày ${formatDay(newest(durian), lang)}.`,
        `Farm-gate Ri6 durian, select grade: ${list(select)} ${kg}. Ungraded (the whole orchard, unsorted): ${list(loose)} ${kg}. Latest figures dated ${formatDay(newest(durian), lang)}.`,
        `Ri6 榴莲优选收购价：${list(select)} ${kg}。统货（整园收购、不分级）：${list(loose)} ${kg}。最新数据日期 ${formatDay(newest(durian), lang)}。`,
      ),
    });
  }
  const b = coffeeBasis(items, usdVnd);
  if (b) {
    const above = b.diff >= 0;
    const gap = formatPrice(Math.abs(b.diff), lang);
    out.push({
      q: L('Vì sao giá cà phê trong nước đi theo sàn London?', 'Why does Vietnamese coffee follow London?', '越南咖啡价格为何跟随伦敦市场？'),
      a: L(
        `Việt Nam chủ yếu bán Robusta, và nhà xuất khẩu chốt giá theo hợp đồng Robusta London cộng hoặc trừ một mức chênh. Robusta London ngày ${formatDay(b.worldDate, lang)} là ${formatPrice(b.worldUsd, lang)} USD/tấn, quy đổi khoảng ${formatPrice(b.worldVnd, lang)} ${kg}; giá trong nước đang ${above ? 'cao hơn' : 'thấp hơn'} khoảng ${gap} đồng. Hai số có thể khác ngày.`,
        `Vietnam mostly sells Robusta, and exporters price against the London Robusta contract plus or minus a differential. London was ${formatPrice(b.worldUsd, lang)} USD/tonne on ${formatDay(b.worldDate, lang)}, about ${formatPrice(b.worldVnd, lang)} ${kg}; domestic coffee is about ${gap} VND ${above ? 'above' : 'below'} that. The two quotes may be from different days.`,
        `越南主要出口罗布斯塔，出口商按伦敦罗布斯塔合约加减升贴水定价。${formatDay(b.worldDate, lang)}伦敦为 ${formatPrice(b.worldUsd, lang)} 美元/吨，约合 ${formatPrice(b.worldVnd, lang)} ${kg}；国内价格${above ? '高' : '低'}约 ${gap} 越南盾。两个报价可能不是同一天。`,
      ),
    });
  }
  out.push({
    q: L('Giá trên trang này cập nhật khi nào?', 'How often are these prices updated?', '本页价格多久更新一次？'),
    a: L(
      'Cà phê và hồ tiêu được lấy mỗi giờ. Lúa gạo của Hiệp hội Lương thực cập nhật theo tuần. Trái cây, rau củ và lúa của Bộ Nông nghiệp và Môi trường thường chậm vài ngày, nên mỗi dòng đều ghi ngày của chính nó.',
      'Coffee and pepper are read every hour. The Vietnam Food Association publishes rice weekly. Fruit, vegetables and paddy from the Ministry of Agriculture and Environment usually lag a few days, so every row shows its own date.',
      '咖啡与胡椒每小时读取一次。越南粮食协会按周公布稻米价格。农业与环境部的水果、蔬菜和稻谷数据通常滞后数日，因此每一行都标明各自日期。',
    ),
  });
  return out;
}

export function agriSeoDescription(lang: AgriLang, d: AgriData | null, today: string, fallback: string): string {
  const items = d?.items || [];
  const coffee = averagePrice(byGroup(items, 'coffee'));
  const pepper = averagePrice(byGroup(items, 'pepper'));
  const durian = items.find((i) => i.product === 'sau-rieng-ri6-loai-dep');
  if (!coffee || !pepper) return fallback;
  const c = formatPrice(coffee, lang);
  const p = formatPrice(pepper, lang);
  const s = durian ? formatPrice(durian.price, lang) : '';
  if (lang === 'zh') return `${today} 越南农产品价格：咖啡 ${c}、胡椒 ${p}${s ? `、Ri6 榴莲 ${s}` : ''} 越南盾/公斤。各省价格、稻谷与出口大米、水果蔬菜、多年走势、季节规律及伦敦咖啡对比。`;
  if (lang === 'en') return `Vietnam farm prices ${today}: coffee ${c}, pepper ${p}${s ? `, Ri6 durian ${s}` : ''} VND/kg. Prices by province, paddy and export rice, fruit and vegetables, multi-year charts, seasonality and London coffee comparison.`;
  return `Giá nông sản hôm nay ${today}: cà phê ${c}, hồ tiêu ${p}${s ? `, sầu riêng Ri6 ${s}` : ''} đ/kg. Giá theo tỉnh, lúa gạo, trái cây, rau củ, biểu đồ nhiều năm, mùa vụ và so với cà phê London.`;
}
