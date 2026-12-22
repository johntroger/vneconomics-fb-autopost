/**
 * Số liệu viết tay của Phòng Thí nghiệm Tài chính cá nhân. Mỗi khi luật hoặc thị trường đổi thì sửa ở đây:
 * - Thuế TNCN: Luật 109/2025/QH15 (biểu 5 bậc, giảm trừ 15,5 triệu và 6,2 triệu), kỳ tính thuế 2026.
 * - Lương cơ sở 2,53 triệu từ 01/7/2026 (Nghị định 161/2026): trần đóng BHXH, BHYT = 20 lần = 50,6 triệu.
 * - Lương tối thiểu vùng I: 5,31 triệu (2026, Nghị định 293/2025); 5,70 triệu từ 01/01/2027 (Nghị định 399/2026).
 * - Lương hưu: Luật BHXH 41/2024/QH15.
 * - Lãi vay mua nhà: khảo sát báo chí tháng 12/2026 (Thanh Niên 18/12, Thương Gia 07/12, Dân Việt 13/12).
 * - CPI bình quân năm: Cục Thống kê.
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const PF_UPDATED = '12/2026';

/* ─────────────── Thuế và bảo hiểm ─────────────── */

export const TAX = {
  personalDeduction: 15_500_000,
  dependantDeduction: 6_200_000,
  /** [trần thu nhập tính thuế tháng, thuế suất] */
  brackets: [
    [10e6, 0.05],
    [30e6, 0.1],
    [60e6, 0.2],
    [100e6, 0.3],
    [Infinity, 0.35],
  ] as [number, number][],
};

export type RuleYear = 2026 | 2027;
export const BASE_SALARY = 2_530_000;
export const REGION1_MIN_WAGE: Record<RuleYear, number> = { 2026: 5_310_000, 2027: 5_700_000 };
export const INSURANCE = { bhxh: 0.08, bhyt: 0.015, bhtn: 0.01 };

/* ─────────────── Lạm phát ─────────────── */

/** CPI bình quân năm so với năm trước (%). 2026 là bình quân 11 tháng. */
export const CPI_YEARS: { year: number; cpi: number; partial?: boolean }[] = [
  { year: 2013, cpi: 6.6 },
  { year: 2014, cpi: 4.09 },
  { year: 2015, cpi: 0.63 },
  { year: 2016, cpi: 2.66 },
  { year: 2017, cpi: 3.53 },
  { year: 2018, cpi: 3.54 },
  { year: 2019, cpi: 2.79 },
  { year: 2020, cpi: 3.23 },
  { year: 2021, cpi: 1.84 },
  { year: 2022, cpi: 3.15 },
  { year: 2023, cpi: 3.25 },
  { year: 2024, cpi: 3.63 },
  { year: 2025, cpi: 3.31 },
  { year: 2026, cpi: 4.44, partial: true },
];

/** Lãi tiết kiệm 12 tháng dự phòng khi chưa tải được bảng lãi suất thật (%/năm). */
export const DEPOSIT_FALLBACK = 5.8;

/* ─────────────── Vay mua nhà ─────────────── */

export interface HomeLoanOffer {
  id: string;
  bank: string;
  promoRate: number;
  promoMonths: number;
  /** Lãi sau ưu đãi (%/năm) khi báo có nêu đủ lãi cơ sở và biên độ; null khi không công bố. */
  floatRate: number | null;
}

export const HOME_LOAN_OFFERS: HomeLoanOffer[] = [
  { id: 'vietcombank', bank: 'Vietcombank', promoRate: 9, promoMonths: 12, floatRate: null },
  { id: 'bidv', bank: 'BIDV', promoRate: 9.5, promoMonths: 18, floatRate: null },
  { id: 'vietinbank', bank: 'VietinBank', promoRate: 7.3, promoMonths: 36, floatRate: null },
  { id: 'acb', bank: 'ACB', promoRate: 8.8, promoMonths: 24, floatRate: null },
  { id: 'hongleong', bank: 'Hong Leong', promoRate: 9.5, promoMonths: 12, floatRate: 12.8 },
  { id: 'tpbank', bank: 'TPBank', promoRate: 11.9, promoMonths: 12, floatRate: 14.3 },
];
/** Lãi thả nổi giả định khi ngân hàng không công bố: nằm giữa hai mức báo nêu được (12,8% và 14,3%). */
export const FLOAT_ASSUMPTION = 13;

/* ─────────────── Giả định dài hạn (sau khi trừ lạm phát) ─────────────── */

/** Lợi suất thực giả định, không phải dự báo. Cổ phiếu biến động mạnh, tiền gửi chỉ nhỉnh hơn lạm phát. */
export const REAL_RETURNS = {
  stock: { mean: 0.06, vol: 0.24 },
  deposit: { mean: 0.015, vol: 0.015 },
};

export const PF_SOURCES: { name: string; url: string }[] = [
  { name: 'Luật Thuế TNCN 109/2025/QH15 (HT Legal)', url: 'https://www.htlegalvn.com/tin-tuc/thue-thu-nhap-ca-nhan-nam-2026-muc-giam-tru-155-trieu-dong-bieu-thue-5-bac-va-cach-tinh' },
  { name: 'Trần đóng BHXH 50,6 triệu (VNEN)', url: 'https://vnen.vn/bai-viet/luong-co-so-2-53-trieu-tran-dong-bhxh-2026' },
  { name: 'Lương hưu theo Luật BHXH 2024 (Luật Quang Huy)', url: 'https://luatquanghuy.vn/tu-van-luat/bao-hiem-xa-hoi/huong-dan-chi-tiet-huong-luong-huu-bhxh-bat-buoc-nam-2026-tuoi-cach-tinh-muc-huong/' },
  { name: 'Lãi vay mua nhà (Thanh Niên, 18/12/2026)', url: 'https://thanhnien.vn/lai-suat-cho-vay-mua-nha-van-neo-cao-185261217213913272.htm' },
  { name: 'Lãi vay mua nhà (Thương Gia, 07/12/2026)', url: 'https://thuonggiaonline.vn/lai-suat-cho-vay-mua-nha-ngan-hang-nao-thap-nhat-thang-122026-post574865.html' },
  { name: 'CPI 11 tháng 2026 (Nhân Dân)', url: 'https://nhandan.vn/chi-so-gia-tieu-dung-11-thang-nam-2026-tang-444-post1007250.html' },
  { name: 'CPI 2021–2025 (Cục Thống kê)', url: 'https://www.nso.gov.vn/wp-content/uploads/2026/01/Loi-van-CPI-thang-12-quy-IV-va-nam-2025.pdf' },
  { name: 'Biểu phí thẻ Home Credit (04/9/2026)', url: 'https://www.homecredit.vn/upload/2609_Credit_Card_tariff_VN_ff1e281fb6.pdf' },
];
