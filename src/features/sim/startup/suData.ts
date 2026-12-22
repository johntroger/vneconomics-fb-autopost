/**
 * Số liệu viết tay của Phòng Thí nghiệm Khởi nghiệp & Gọi vốn. Khi có số mới thì sửa ở đây (SU_UPDATED):
 * - Vốn mạo hiểm Việt Nam: báo cáo NIC, VPCA, BCG công bố tháng 5/2026 (số năm 2025). Báo cáo mới thường ra tháng 5.
 * - Trung vị vòng gọi vốn ở Mỹ: Carta, đọc qua trang tổng hợp ngày 8/12/2026 (sáu tháng tới 7/2026).
 * - Luật: Nghị định 210/2025 (quỹ và công cụ chuyển đổi), Nghị định 20/2026 và Nghị quyết 198/2025 (ưu đãi thuế).
 */
export interface Tri { vi: string; en: string; zh: string }

export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const SU_UPDATED = '12/2026';

/** Vốn đầu tư mạo hiểm vào Việt Nam năm 2025. */
export const VN_VC = { year: 2025, totalUsdM: 509, growthPct: 28, deals: 103, dealsPrev: 122, seriesA: 23, preA: 70, seriesC: 6 };

/** Trung vị ở Mỹ theo Carta: % cổ phần bán mỗi vòng, giá trị sau vốn (triệu USD), phần còn lại của đội sáng lập (%). */
export const CARTA = {
  seed: { dilution: 18, postM: 24.3, founders: 56 },
  a: { dilution: 18, postM: 80, founders: 36 },
  b: { dilution: 12, postM: 191, founders: null },
  c: { dilution: 10, postM: 391, founders: 16.1 },
  downRoundPct: 12.8,
  seedToADays: 664,
};

/** CB Insights: 431 startup có vốn mạo hiểm đóng cửa từ 2023; một công ty có thể có nhiều lý do. */
export const FAIL_REASONS: { label: Tri; pct: number }[] = [
  { label: T('Hết vốn', 'Ran out of capital', '资金耗尽'), pct: 70 },
  { label: T('Sản phẩm không hợp thị trường', 'Poor product-market fit', '产品与市场不匹配'), pct: 43 },
  { label: T('Sai thời điểm', 'Bad timing', '时机不对'), pct: 29 },
  { label: T('Lãi lỗ mỗi khách không bền', 'Unsustainable unit economics', '单位经济不可持续'), pct: 19 },
];

export const SU_SOURCES: { name: string; url: string }[] = [
  { name: 'Vietnam Innovation & Private Capital Report 2026 (VPCA)', url: 'https://www.vpca.vn/insights/vietnam-innovation-private-capital-report-2026' },
  { name: 'TechNode Global, 29/5/2026', url: 'https://technode.global/2026/05/29/vietnams-private-capital-surges-to-4-5b-as-pe-hits-record-high-ipo-remains-shut-for-technology/' },
  { name: 'Carta medians 2026 (Equity Dilution Calculator)', url: 'https://equitydilutioncalculator.com/benchmarks' },
  { name: 'Carta Q3 2026 (The Fund CFO)', url: 'https://thefundcfo.substack.com/p/389-higher-vals-fewer-deals-carta' },
  { name: 'Carta: pre-money & post-money SAFE', url: 'https://carta.com/learn/startups/fundraising/convertible-securities/pre-money-vs-post-money-safes/' },
  { name: 'CB Insights: Why startups fail', url: 'https://www.cbinsights.com/blog/startup-failure-reasons-top/' },
  { name: 'Correlation Ventures 2004–2013 (Seth Levine)', url: 'https://sethlevine.com/archives/2014/08/venture-outcomes-are-even-more-skewed-than-you-think.html' },
  { name: 'NĐ 210/2025/NĐ-CP', url: 'https://thuvienphapluat.vn/van-ban/Doanh-nghiep/Nghi-dinh-210-2025-ND-CP-sua-doi-Nghi-dinh-38-2018-ND-CP-630031.aspx' },
  { name: 'NĐ 20/2026/NĐ-CP (LuatVietnam)', url: 'https://luatvietnam.vn/tin-van-ban-moi/mien-thue-tncn-cho-ca-nhan-dau-tu-chuyen-nhuong-von-vao-doanh-nghiep-khoi-nghiep-sang-tao-186-106658-article.html' },
  { name: 'NĐ 20/2026/NĐ-CP (The Leader)', url: 'https://theleader.vn/chinh-sach-moi-mien-giam-thue-thu-nhap-doanh-nghiep-theo-nghi-dinh-20-2026-d44027.html' },
];
