/**
 * Câu hỏi, đáp án và số liệu nghiên cứu viết tay của Phòng Kinh tế học hành vi.
 * Số trong BH_FACTS lấy từ bài gốc ở BH_SOURCES; đáp án câu đố là số tra cứu phổ thông, ít thay đổi.
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const BH_UPDATED = '22/12/2026';

export const BH_FACTS = {
  /** Tversky & Kahneman 1981 và Kahneman & Tversky 1979: % chọn phương án chắc chắn. */
  safeShare: { sureGain: 80, smallGain: 35, sureLoss: 8, smallLoss: 58, lotto: 28, insure: 83, save: 72, lose: 22 },
  /** Ruggeri và cộng sự 2020. */
  prospect: { people: 4098, countries: 19, items: 94 },
  /** Brown, Imai, Vieider, Camerer. */
  lambda: { lo: 1.8, hi: 2.1, estimates: 607, papers: 150 },
  /** Odean 1998, cả năm. */
  odean: { accounts: 10000, pgr: 0.148, plr: 0.098 },
  /** Barber & Odean: 2/1991 – 12/1996, %/năm. */
  churn: { households: 60000, active: 10.0, average: 15.3, market: 17.1 },
  /** Many Labs 2014, cỡ tác động d gộp có trọng số. */
  manyLabs: { people: 6344, samples: 36, sunk: 0.27, framing: 0.6 },
  /** Shampanier & Ariely, thí nghiệm mua thật, % chọn món rẻ trong số người có mua. */
  zero: { people: 398, before: 27, after: 69 },
  /** Mertens 2022 và bản hiệu chỉnh của Maier 2022. */
  nudge: { effects: 455, d: 0.45, corrected: 0.04 },
};

export interface NumQ {
  id: string;
  q: Tri;
  unit: Tri;
  truth: number;
}
const M = T('m', 'm', '米');
const KM = T('km', 'km', '公里');
const YEAR = T('năm', 'year', '年');

/** Bài 1. low và high là hai mốc cho sẵn, mỗi người chỉ thấy một. */
export const ANCHOR_ITEMS: (NumQ & { low: number; high: number })[] = [
  { id: 'eiffel', q: T('Tháp Eiffel cao bao nhiêu, tính cả ăng-ten?', 'How tall is the Eiffel Tower, antennas included?', '埃菲尔铁塔含天线有多高？'), unit: M, truth: 330, low: 120, high: 800 },
  { id: 'titanic', q: T('Con tàu Titanic dài bao nhiêu?', 'How long was the Titanic?', '泰坦尼克号有多长？'), unit: M, truth: 269, low: 90, high: 650 },
  { id: 'suez', q: T('Kênh đào Suez dài bao nhiêu?', 'How long is the Suez Canal?', '苏伊士运河有多长？'), unit: KM, truth: 193, low: 60, high: 600 },
  { id: 'landmark', q: T('Tòa nhà Landmark 81 ở TP.HCM cao bao nhiêu?', 'How tall is Landmark 81 in Ho Chi Minh City?', '胡志明市的 Landmark 81 大厦有多高？'), unit: M, truth: 461, low: 220, high: 900 },
  { id: 'liberty', q: T('Tượng Nữ thần Tự do cao bao nhiêu, từ mặt đất tới ngọn đuốc?', 'How tall is the Statue of Liberty, from the ground to the torch?', '自由女神像从地面到火炬有多高？'), unit: M, truth: 93, low: 35, high: 260 },
  { id: 'mariana', q: T('Điểm sâu nhất của rãnh Mariana sâu bao nhiêu?', 'How deep is the deepest point of the Mariana Trench?', '马里亚纳海沟最深处有多深？'), unit: M, truth: 10935, low: 4000, high: 25000 },
  { id: 'bones', q: T('Người trưởng thành có bao nhiêu chiếc xương?', 'How many bones does an adult have?', '成年人有多少块骨头？'), unit: T('chiếc', 'bones', '块'), truth: 206, low: 80, high: 520 },
  { id: 'jumbo', q: T('Máy bay Boeing 747-400 dài bao nhiêu?', 'How long is a Boeing 747-400?', '波音 747-400 有多长？'), unit: M, truth: 71, low: 30, high: 190 },
];

/** Bài 4: khoảng tin cậy 90%. Không trùng câu nào của bài 1. */
export const INTERVAL_ITEMS: (NumQ & { tol?: number; year?: boolean })[] = [
  { id: 'apple', q: T('Apple được thành lập năm nào?', 'In what year was Apple founded?', '苹果公司成立于哪一年？'), unit: YEAR, truth: 1976, year: true },
  { id: 'hose', q: T('Sàn chứng khoán TP.HCM mở phiên giao dịch đầu tiên năm nào?', 'In what year did the Ho Chi Minh City stock market hold its first session?', '胡志明市证券市场首个交易日在哪一年？'), unit: YEAR, truth: 2000, year: true },
  { id: 'moon', q: T('Đường kính Mặt Trăng là bao nhiêu?', 'What is the diameter of the Moon?', '月球直径是多少？'), unit: KM, truth: 3474, tol: 10 },
  { id: 'gold', q: T('Vàng nóng chảy ở bao nhiêu độ C?', 'At what temperature does gold melt?', '黄金的熔点是多少？'), unit: T('°C', '°C', '°C'), truth: 1064, tol: 2 },
  { id: 'vietnam', q: T('Diện tích đất liền của Việt Nam là bao nhiêu?', 'What is the land area of Vietnam?', '越南的陆地面积是多少？'), unit: T('km²', 'km²', '平方公里'), truth: 331000, tol: 1000 },
  { id: 'coast', q: T('Bờ biển Việt Nam dài bao nhiêu, không kể đảo?', 'How long is Vietnam’s coastline, islands excluded?', '越南海岸线（不含岛屿）有多长？'), unit: KM, truth: 3260, tol: 10 },
  { id: 'wall', q: T('Vạn Lý Trường Thành dài bao nhiêu, tính mọi đoạn qua các triều đại?', 'How long is the Great Wall of China, counting every section from all dynasties?', '历代长城总长度是多少？'), unit: KM, truth: 21196, tol: 200 },
  { id: 'sun', q: T('Ánh sáng đi từ Mặt Trời đến Trái Đất mất bao nhiêu giây?', 'How many seconds does light take from the Sun to the Earth?', '光从太阳到地球需要多少秒？'), unit: T('giây', 'seconds', '秒'), truth: 499, tol: 9 },
  { id: 'burj', q: T('Tòa tháp Burj Khalifa ở Dubai cao bao nhiêu?', 'How tall is the Burj Khalifa in Dubai?', '迪拜哈利法塔有多高？'), unit: M, truth: 828, tol: 2 },
  { id: 'shakespeare', q: T('William Shakespeare sinh năm nào?', 'In what year was William Shakespeare born?', '莎士比亚出生于哪一年？'), unit: YEAR, truth: 1564, year: true },
];

export const BH_SOURCES: { name: Tri; url: string }[] = [
  { name: T('Ruggeri 2020, lặp lại lý thuyết triển vọng ở 19 nước', 'Ruggeri 2020, prospect theory replicated in 19 countries', 'Ruggeri 2020：19 国重复检验前景理论'), url: 'https://www.nature.com/articles/s41562-020-0886-x' },
  { name: T('Brown và cộng sự 2024, tổng hợp hệ số sợ mất mát', 'Brown et al. 2024, meta-analysis of loss aversion', 'Brown 等 2024：损失厌恶元分析'), url: 'https://www.aeaweb.org/doi/10.1257/jel.20221698' },
  { name: T('Klein 2014, Many Labs lặp lại 13 thí nghiệm', 'Klein 2014, Many Labs replication', 'Klein 2014：Many Labs 重复研究'), url: 'https://www.doi.org/10.1027/1864-9335/A000178' },
  { name: T('Odean 1998, nhà đầu tư ngại cắt lỗ', 'Odean 1998, investors reluctant to realize losses', 'Odean 1998：投资者不愿兑现亏损'), url: 'https://faculty.haas.berkeley.edu/odean/papers/disposition/disposition.html' },
  { name: T('Barber và Odean 2000, giao dịch nhiều thì lãi ít', 'Barber and Odean 2000, performance of active traders', 'Barber 与 Odean 2000：频繁交易者的业绩'), url: 'https://faculty.haas.berkeley.edu/odean/papers/returns/returns.html' },
  { name: T('Trần Thị Hải Lý và Huỳnh Ngọc Thương 2013, nhà đầu tư Việt Nam', 'Tran and Huynh 2013, Vietnamese investors', 'Tran 与 Huynh 2013：越南投资者'), url: 'https://vjol.info.vn/index.php/ed/article/view/34279' },
  { name: T('Soll và Klayman, khoảng ước lượng quá hẹp', 'Soll and Klayman, interval estimates too narrow', 'Soll 与 Klayman：区间估计过窄'), url: 'https://scispace.com/pdf/overconfidence-in-interval-estimates-3n3c6aqqan.pdf' },
  { name: T('Shampanier và Ariely, sức hút của giá 0 đồng', 'Shampanier and Ariely, zero as a special price', 'Shampanier 与 Ariely：零价格的特殊吸引力'), url: 'https://www.bostonfed.org/economic/wp/wp2006/wp0616.pdf' },
  { name: T('Frederick và cộng sự 2014, giới hạn của mồi nhử', 'Frederick et al. 2014, the limits of attraction', 'Frederick 等 2014：诱饵效应的局限'), url: 'https://marketing.wharton.upenn.edu/wp-content/uploads/2016/10/The-Limits-of-Attraction.pdf' },
  { name: T('Mertens 2022, tổng hợp tác dụng của cú hích', 'Mertens 2022, meta-analysis of nudges', 'Mertens 2022：助推元分析'), url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8740589' },
  { name: T('Maier 2022, hiệu chỉnh thiên lệch công bố', 'Maier 2022, adjusting nudges for publication bias', 'Maier 2022：校正发表偏倚'), url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9351501' },
  { name: T('Imai và cộng sự 2021, tổng hợp thiên lệch hiện tại', 'Imai et al. 2021, meta-analysis of present bias', 'Imai 等 2021：现时偏好元分析'), url: 'https://ideas.repec.org/p/osf/metaar/mjvt5.html' },
  { name: T('Thaler và Benartzi 2004, tiết kiệm tăng theo lương', 'Thaler and Benartzi 2004, Save More Tomorrow', 'Thaler 与 Benartzi 2004：随加薪提高储蓄'), url: 'https://econpapers.repec.org/RePEc:ucp:jpolec:v:112:y:2004:i:s1:p:s164-s187' },
];
