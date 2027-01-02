/**
 * Dữ liệu pháp lý & bảng tra cứu chuẩn hóa cho Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu.
 * Toàn bộ công thức đối chiếu trực tiếp 8 văn bản pháp lý hiện hành (áp dụng năm 2027):
 * - Luật BHXH 41/2024/QH15 (hiệu lực 01/07/2025)
 * - Nghị định 158/2025/NĐ-CP (BHXH bắt buộc)
 * - Nghị định 159/2025/NĐ-CP (BHXH tự nguyện)
 * - Nghị định 176/2025/NĐ-CP (Trợ cấp hưu trí xã hội)
 * - Nghị định 135/2020/NĐ-CP (Lộ trình tuổi nghỉ hưu Phụ lục I, II)
 * - Luật Việc làm 74/2025/QH15 (hiệu lực 01/01/2026)
 * - Nghị định 28/2015/NĐ-CP & Nghị định 61/2020/NĐ-CP (BHTN)
 */

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const RETIREMENT_BASE = '/mo-phong/quyet-dinh-nghi-huu/';
export const RETIREMENT_UPDATED = '01/2027';

export const RETIREMENT_SEO_TITLE: Tri = {
  vi: 'Mô phỏng Quyết định Nghỉ hưu Tối ưu (Luật BHXH 2024 & Luật Việc làm 2025) — VNEconomics',
  en: 'Optimal Retirement Decision Simulator (Vietnam Social Insurance 2024 & Employment Law 2025) — VNEconomics',
  zh: '最优退休决策模拟器（越南 2024 社保法与 2025 就业法）— VNEconomics',
};

export const RETIREMENT_SEO_DESC: Tri = {
  vi: 'Phòng mô phỏng tối ưu hóa tuổi nghỉ hưu theo Luật BHXH 41/2024/QH15 & Luật Việc làm 74/2025/QH15: 8 tình huống giả định, 10 thông số độ nhạy, Cầu nối BHTN 12 tháng, Bẫy pha loãng lương bình quân, điểm hòa vốn tuổi thọ và kho 8 văn bản pháp lý gốc.',
  en: 'Interactive retirement timing optimizer under Vietnam Social Insurance Law 41/2024/QH15 & Employment Law 74/2025/QH15: 8 scenarios, 10 sensitivity levers, 12-month UI bridge, average-wage dilution trap, longevity break-even, and 8 full legal texts.',
  zh: '基于越南《2024 社会保险法》与《2025 就业法》的交互式退休时机优化模拟器：8 大假设情景、10 项灵敏度参数、12 个月失业保险衔接、平均工资稀释陷阱、寿命盈亏平衡点及 8 份官方法律文本下载。',
};

/* ─────────────── Hằng số pháp lý & kinh tế năm 2027 ─────────────── */

/** Mức tham chiếu (bằng mức lương cơ sở theo K13 Đ141 Luật BHXH 41/2024 & NĐ 161/2026). */
export const REFERENCE_LEVEL_2027 = 2_530_000;
/** Trần tiền lương đóng BHXH bắt buộc & BHXH tự nguyện = 20 lần mức tham chiếu (Đ31 Luật BHXH). */
export const BHXH_CAP_2027 = 20 * REFERENCE_LEVEL_2027; // 50.600.000 đ

export type WageRegion = 1 | 2 | 3 | 4;

/** Lương tối thiểu tháng theo 4 vùng năm 2027 (Vùng I: 5,70 triệu theo NĐ 399/2026). */
export const REGION_MIN_WAGE_2027: Record<WageRegion, number> = {
  1: 5_700_000,
  2: 5_070_000,
  3: 4_440_000,
  4: 3_970_000,
};

/** Mức trợ cấp hưu trí xã hội hằng tháng chuẩn (Điều 3 Nghị định 176/2025/NĐ-CP). */
export const SOCIAL_PENSION_MONTHLY = 500_000;

/** Mức chuẩn hộ nghèo khu vực nông thôn dùng làm sàn BHXH tự nguyện & căn cứ hỗ trợ NSNN. */
export const RURAL_POVERTY_LINE = 1_500_000;

/** Tỷ lệ đóng vào quỹ hưu trí & tử tuất (Điều 32, 33, 34, 36 Luật BHXH 41/2024). */
export const PENSION_FUND_RATES = {
  employee: 0.08,
  employer: 0.14,
  total: 0.22,
  /** Chủ hộ kinh doanh / tự đóng bắt buộc (3% ốm đau thai sản + 22% hưu trí tử tuất). */
  householdBusinessTotal: 0.25,
  /** BHTN: người lao động đóng 1% (Khoản 1 Điều 33 Luật Việc làm 74/2025). */
  uiEmployee: 0.01,
  /** BHYT người lao động đóng 1,5%. */
  hiEmployee: 0.015,
};

/**
 * Tỷ lệ NSNN hỗ trợ tiền đóng BHXH tự nguyện theo Điều 5 Nghị định 159/2025/NĐ-CP
 * (tính trên 22% mức chuẩn nghèo nông thôn, tối đa 120 tháng = 10 năm).
 */
export type SubsidyGroup = 'other' | 'ethnic' | 'near_poor' | 'poor_island';
export const VOLUNTARY_SUBSIDY_RATE: Record<SubsidyGroup, number> = {
  other: 0.2,
  ethnic: 0.3,
  near_poor: 0.4,
  poor_island: 0.5,
};

/**
 * Lãi suất đầu tư quỹ BHXH bình quân tháng của năm trước liền kề (r_q) dùng trong Điều 6 & Điều 7 NĐ 159/2025.
 * Giá trị mặc định 0,35%/tháng (~4,28%/năm), người dùng có thể hiệu chỉnh.
 */
export const DEFAULT_FUND_MONTHLY_RATE = 0.0035;

/** Giá trị quy đổi thẻ BHYT hộ gia đình / hưu trí ước tính mỗi năm (theo mức tham chiếu 4,5% × 12 tháng ≈ 1,37 triệu/năm). */
export const ANNUAL_BHYT_VALUE = Math.round(REFERENCE_LEVEL_2027 * 0.045 * 12);

/** Mức trợ cấp mai táng = 10 lần mức tham chiếu (Điều 85 & Điều 109 Luật BHXH 41/2024). */
export const FUNERAL_GRANT = 10 * REFERENCE_LEVEL_2027;

/** Giá trị năm hiện tại mặc định của mô phỏng. */
export const SIM_CURRENT_YEAR = 2027;
export const SIM_CURRENT_MONTH = 1;

/* ─────────────── Lộ trình tuổi nghỉ hưu chính xác (Phụ lục I & II NĐ 135/2020/NĐ-CP) ─────────────── */

export type Sex = 'm' | 'f';
export type WorkCondition = 'normal' | 'hazardous' | 'underground_coal';

export interface StatutoryRetirementResult {
  /** Tuổi nghỉ hưu quy định (tính bằng tổng số tháng, ví dụ 62 tuổi = 744 tháng). */
  ageMonths: number;
  /** Năm đủ tuổi nghỉ hưu (tháng nghỉ hưu). */
  retireYear: number;
  /** Tháng đủ tuổi nghỉ hưu (1–12). */
  retireMonth: number;
  /** Năm bắt đầu hưởng lương hưu (tháng liền kề sau tháng nghỉ hưu). */
  claimYear: number;
  /** Tháng bắt đầu hưởng lương hưu (1–12). */
  claimMonth: number;
  /** Ghi chú căn cứ pháp lý áp dụng. */
  basis: Tri;
}

/**
 * Tra cứu chính xác tuổi nghỉ hưu theo tháng/năm sinh căn cứ Phụ lục I (điều kiện bình thường)
 * và Phụ lục II (nghề NNĐHNH / vùng ĐBKK — thấp hơn tối đa 5 tuổi) Nghị định 135/2020/NĐ-CP,
 * đồng thời xử lý khai thác than hầm lò (thấp hơn 10 tuổi theo Điểm c K1 Đ64 Luật BHXH)
 * và quy định chuyển tiếp BHXH tự nguyện trước 01/01/2021 đủ 20 năm (60/55 tuổi theo Đ13 NĐ 159/2025).
 */
export function lookupStatutoryRetirement(
  birthYear: number,
  birthMonth: number,
  sex: Sex,
  condition: WorkCondition = 'normal',
  pre2021Voluntary20y = false,
): StatutoryRetirementResult {
  const m = Math.min(12, Math.max(1, Math.round(birthMonth)));
  const y = Math.round(birthYear);

  // Quy định chuyển tiếp Điều 13 Nghị định 159/2025/NĐ-CP: tham gia BHXH tự nguyện trước 01/01/2021 và đủ 20 năm TN
  if (pre2021Voluntary20y) {
    const ageMonths = sex === 'm' ? 60 * 12 : 55 * 12;
    return buildDateResult(y, m, ageMonths, {
      vi: 'Điều 13 Nghị định 159/2025/NĐ-CP (BHXH tự nguyện trước 01/01/2021 đủ 20 năm: Nam 60, Nữ 55)',
      en: 'Art. 13 Decree 159/2025 (Pre-2021 voluntary ≥20y: Men 60, Women 55)',
      zh: '第 159/2025 号议定第 13 条（2021 年前自愿参保满 20 年：男 60 岁、女 55 岁）',
    });
  }

  const ym = y * 12 + (m - 1);
  let normalAgeMonths: number;

  if (sex === 'm') {
    // Phụ lục I NĐ 135/2020 — Lao động nam:
    // 01/1961–09/1961: 60t3th | 10/1961–06/1962: 60t6th | 07/1962–03/1963: 60t9th
    // 04/1963–12/1963: 61t | 01/1964–09/1964: 61t3th | 10/1964–06/1965: 61t6th
    // 07/1965–03/1966: 61t9th | Từ 04/1966 trở đi: 62t
    const anchor = 1961 * 12 + 0; // 01/1961
    if (ym < anchor) {
      normalAgeMonths = 60 * 12;
    } else if (ym >= 1966 * 12 + 3) {
      normalAgeMonths = 62 * 12;
    } else {
      const step = Math.floor((ym - anchor) / 9);
      normalAgeMonths = 60 * 12 + 3 + step * 3;
    }
  } else {
    // Phụ lục I NĐ 135/2020 — Lao động nữ:
    // 01/1966–08/1966: 55t4th | 09/1966–04/1967: 55t8th | 05/1967–12/1967: 56t
    // ... cứ mỗi 8 tháng sinh tăng thêm 4 tháng tuổi nghỉ hưu, cho tới từ 05/1975 trở đi: 60t
    const anchor = 1966 * 12 + 0; // 01/1966
    if (ym < anchor) {
      normalAgeMonths = 55 * 12;
    } else if (ym >= 1975 * 12 + 4) {
      normalAgeMonths = 60 * 12;
    } else {
      const step = Math.floor((ym - anchor) / 8);
      normalAgeMonths = 55 * 12 + 4 + step * 4;
    }
  }

  if (condition === 'hazardous') {
    // Phụ lục II NĐ 135/2020: cấu trúc bậc giống hệt Phụ lục I nhưng dịch sớm đúng 5 năm sinh (60 tháng)
    const hazAnchor = sex === 'm' ? 1966 * 12 + 0 : 1971 * 12 + 0;
    const hazCapYm = sex === 'm' ? 1971 * 12 + 3 : 1980 * 12 + 4;
    let hazAgeMonths: number;
    if (sex === 'm') {
      if (ym < hazAnchor) hazAgeMonths = 55 * 12;
      else if (ym >= hazCapYm) hazAgeMonths = 57 * 12;
      else hazAgeMonths = 55 * 12 + 3 + Math.floor((ym - hazAnchor) / 9) * 3;
    } else {
      if (ym < hazAnchor) hazAgeMonths = 50 * 12;
      else if (ym >= hazCapYm) hazAgeMonths = 55 * 12;
      else hazAgeMonths = 50 * 12 + 4 + Math.floor((ym - hazAnchor) / 8) * 4;
    }
    return buildDateResult(y, m, hazAgeMonths, {
      vi: 'Điểm b Khoản 1 Điều 64 Luật BHXH 41/2024 & Phụ lục II Nghị định 135/2020/NĐ-CP (nghề NNĐHNH / vùng ĐBKK)',
      en: 'Art. 64.1b Law 41/2024 & Appendix II Decree 135/2020 (Hazardous / disadvantaged region)',
      zh: '第 41/2024 号法律第 64 条 1b 款及第 135/2020 号议定附录 II（繁重有害/特困地区）',
    });
  }

  if (condition === 'underground_coal') {
    // Điểm c Khoản 1 Điều 64 Luật BHXH 41/2024 & Phụ lục I NĐ 158/2025: thấp hơn tối đa 10 tuổi so với tuổi bình thường
    const coalAnchor = sex === 'm' ? 1971 * 12 + 0 : 1976 * 12 + 0;
    const coalCapYm = sex === 'm' ? 1976 * 12 + 3 : 1985 * 12 + 4;
    let coalAgeMonths: number;
    if (sex === 'm') {
      if (ym < coalAnchor) coalAgeMonths = 50 * 12;
      else if (ym >= coalCapYm) coalAgeMonths = 52 * 12;
      else coalAgeMonths = 50 * 12 + 3 + Math.floor((ym - coalAnchor) / 9) * 3;
    } else {
      if (ym < coalAnchor) coalAgeMonths = 45 * 12;
      else if (ym >= coalCapYm) coalAgeMonths = 50 * 12;
      else coalAgeMonths = 45 * 12 + 4 + Math.floor((ym - coalAnchor) / 8) * 4;
    }
    return buildDateResult(y, m, coalAgeMonths, {
      vi: 'Điểm c Khoản 1 Điều 64 Luật BHXH 41/2024 & Phụ lục I Nghị định 158/2025/NĐ-CP (khai thác than hầm lò)',
      en: 'Art. 64.1c Law 41/2024 & Appendix I Decree 158/2025 (Underground coal mining)',
      zh: '第 41/2024 号法律第 64 条 1c 款及第 158/2025 号议定附录 I（井下采煤）',
    });
  }

  return buildDateResult(y, m, normalAgeMonths, {
    vi: 'Điểm a Khoản 1 Điều 64 Luật BHXH 41/2024 & Phụ lục I Nghị định 135/2020/NĐ-CP (điều kiện bình thường)',
    en: 'Art. 64.1a Law 41/2024 & Appendix I Decree 135/2020 (Normal working conditions)',
    zh: '第 41/2024 号法律第 64 条 1a 款及第 135/2020 号议定附录 I（正常劳动条件）',
  });
}

function buildDateResult(
  birthYear: number,
  birthMonth: number,
  ageMonths: number,
  basis: Tri,
): StatutoryRetirementResult {
  const totalBirthMonths = birthYear * 12 + (birthMonth - 1);
  const retireTotal = totalBirthMonths + ageMonths;
  const retireYear = Math.floor(retireTotal / 12);
  const retireMonth = (retireTotal % 12) + 1;
  const claimTotal = retireTotal + 1;
  const claimYear = Math.floor(claimTotal / 12);
  const claimMonth = (claimTotal % 12) + 1;
  return { ageMonths, retireYear, retireMonth, claimYear, claimMonth, basis };
}

/* ─────────────── Kho 8 Văn bản Pháp lý Gốc (Lưu trên Web & Dẫn link nguồn chính thức) ─────────────── */

export interface RetirementLegalDoc {
  id: string;
  code: string;
  category: 'bhxh' | 'bhtn';
  title: Tri;
  issuer: Tri;
  issuedDate: string;
  effectiveDate: string;
  keyProvisions: Tri;
  /** Đường dẫn tải file gốc trực tiếp trên VNEconomics (/vbpl/...). */
  localUrl: string;
  fileFormat: 'DOCX' | 'DOC';
  /** Đường dẫn gói Phụ lục / Biểu mẫu đi kèm (nếu có). */
  formsZipUrl?: string;
  formsLabel?: Tri;
  /** Link nguồn chính thức trên Cổng TTĐT Chính phủ / CSDL Quốc gia về VBPL. */
  officialSourceUrl: string;
  officialSourceLabel: string;
}

export const RETIREMENT_LEGAL_DOCS: RetirementLegalDoc[] = [
  {
    id: 'luat-41-2024-qh15',
    code: 'Luật số 41/2024/QH15',
    category: 'bhxh',
    title: {
      vi: 'Luật Bảo hiểm xã hội 2024',
      en: 'Law on Social Insurance 2024 (No. 41/2024/QH15)',
      zh: '2024 年社会保险法（第 41/2024/QH15 号）',
    },
    issuer: { vi: 'Quốc hội khóa XV', en: '15th National Assembly', zh: '第十五届国会' },
    issuedDate: '29/06/2024',
    effectiveDate: '01/07/2025',
    keyProvisions: {
      vi: 'Điều 5 (làm tròn tháng lẻ 6/7), Điều 21–23 (hưu trí xã hội & trợ cấp tháng <15 năm), Điều 64–73 (tuổi hưu, tỷ lệ 40–75%, phạt nghỉ sớm 2%/năm, trợ cấp 1 lần 0,5x/2,0x, rút 1 lần mốc 01/07/2025, bình quân lương Nhà nước/Tư nhân), Điều 85–89 (tử tuất).',
      en: 'Art. 5 (odd-month rounding), Art. 21–23 (social pension & <15y monthly allowance), Art. 64–73 (pension rate 40–75%, 2%/yr early penalty, 0.5x/2.0x one-time bonus, 01/07/2025 lump-sum cutoff, wage averaging), Art. 85–89 (survivor benefits).',
      zh: '第 5 条（零月取整）、第 21–23 条（社会养老金及未满 15 年按月补助）、第 64–73 条（替代率 40–75%、提前退休扣 2%/年、超限一次性补助 0.5x/2.0x、2025/07/01 一次性提取分界）、第 85–89 条（抚恤金）。',
    },
    localUrl: '/vbpl/luat-41-2024-qh15-bao-hiem-xa-hoi.docx',
    fileFormat: 'DOCX',
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=210772',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-158-2025-nd-cp',
    code: 'Nghị định 158/2025/NĐ-CP',
    category: 'bhxh',
    title: {
      vi: 'Quy định chi tiết Luật BHXH về Bảo hiểm xã hội bắt buộc',
      en: 'Decree 158/2025/ND-CP on Compulsory Social Insurance',
      zh: '第 158/2025/ND-CP 号议定（强制社保实施细则）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '25/06/2025',
    effectiveDate: '01/07/2025',
    keyProvisions: {
      vi: 'Điều 3 (lộ trình chủ hộ kinh doanh kê khai 2025 & hộ khác 2029), Điều 13 (mốc tuổi trừ phạt nghỉ sớm), Điều 15 (bảo vệ chống tụt lương cuối khối Nhà nước), Điều 16 (trượt giá CPI gốc 1994), Điều 23–24 (công thức trợ cấp hằng tháng dưới 15 năm).',
      en: 'Art. 3 (household business 2025/2029 roadmap), Art. 13 (early penalty anchor age), Art. 15 (public-sector anti-drop wage protection), Art. 16 (1994-base CPI indexing), Art. 23–24 (<15y monthly allowance formula).',
      zh: '第 3 条（个体户 2025/2029 参保路线图）、第 13 条（提前退休扣减基准年龄）、第 15 条（公职末期工资保护）、第 16 条（1994 基期 CPI 系数）、第 23–24 条（未满 15 年按月补助公式）。',
    },
    localUrl: '/vbpl/nghi-dinh-158-2025-nd-cp-bhxh-bat-buoc.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-158-2025-nd-cp.zip',
    formsLabel: {
      vi: 'Phụ lục I (24 nghề hầm lò) & Mẫu 01–03',
      en: 'Appendix I (24 mining jobs) & Forms 01–03',
      zh: '附录 I（24 项井下工种）及表格 01–03',
    },
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=214174',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-159-2025-nd-cp',
    code: 'Nghị định 159/2025/NĐ-CP',
    category: 'bhxh',
    title: {
      vi: 'Quy định chi tiết Luật BHXH về Bảo hiểm xã hội tự nguyện',
      en: 'Decree 159/2025/ND-CP on Voluntary Social Insurance',
      zh: '第 159/2025/ND-CP 号议定（自愿社保实施细则）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '25/06/2025',
    effectiveDate: '01/07/2025',
    keyProvisions: {
      vi: 'Điều 5 & Điều 9 (NSNN hỗ trợ 20%–50% chuẩn nghèo tối đa 10 năm & khấu trừ khi rút 1 lần), Điều 6–7 (công thức đóng trước MĐ1 chiết khấu & đóng bù MĐ2 lãi gộp), Điều 10 (hệ số = 1 khi đóng bù), Điều 11 (công thức ghép BB+TN), Điều 13 (chuyển tiếp 60/55 tuổi).',
      en: 'Art. 5 & 9 (20%–50% state subsidy up to 10y & clawback on lump-sum), Art. 6–7 (discounted prepay MĐ1 & compounded buy-in MĐ2), Art. 10 (factor = 1 on buy-in), Art. 11 (mixed compulsory+voluntary averaging), Art. 13 (60/55 grandfather rule).',
      zh: '第 5、9 条（国家补贴 20%–50% 及一次性提取扣除）、第 6–7 条（预缴折现 MĐ1 与补缴复利 MĐ2）、第 10 条（补缴系数为 1）、第 11 条（强制+自愿合并均薪）、第 13 条（60/55 岁过渡条款）。',
    },
    localUrl: '/vbpl/nghi-dinh-159-2025-nd-cp-bhxh-tu-nguyen.docx',
    fileFormat: 'DOCX',
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=214175',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-176-2025-nd-cp',
    code: 'Nghị định 176/2025/NĐ-CP',
    category: 'bhxh',
    title: {
      vi: 'Quy định chi tiết Luật BHXH về Trợ cấp hưu trí xã hội',
      en: 'Decree 176/2025/ND-CP on Social Retirement Allowance',
      zh: '第 176/2025/ND-CP 号议定（社会养老补助细则）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '30/06/2025',
    effectiveDate: '01/07/2025',
    keyProvisions: {
      vi: 'Điều 2 (đối tượng từ đủ 75 tuổi hoặc 70–75 tuổi hộ nghèo/cận nghèo), Điều 3 (mức chuẩn 500.000 đ/tháng — làm sàn cho chế độ Điều 23), Điều 5 (hỗ trợ chi phí mai táng).',
      en: 'Art. 2 (age 75+, or 70–74 for poor/near-poor), Art. 3 (VND 500,000/month statutory floor — also floor for Art. 23), Art. 5 (funeral grant).',
      zh: '第 2 条（75 岁及以上，贫困/近贫户 70–74 岁）、第 3 条（50 万越盾/月基准，同时为第 23 条下限）、第 5 条（丧葬补助）。',
    },
    localUrl: '/vbpl/nghi-dinh-176-2025-nd-cp-tro-cap-huu-tri-xa-hoi.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-176-2025-nd-cp.zip',
    formsLabel: {
      vi: 'Mẫu 01–02 (Đề nghị hưu trí xã hội & mai táng)',
      en: 'Forms 01–02 (Social pension & funeral claim)',
      zh: '表格 01–02（社会养老与丧葬申请表）',
    },
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=214275',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-135-2020-nd-cp',
    code: 'Nghị định 135/2020/NĐ-CP',
    category: 'bhxh',
    title: {
      vi: 'Quy định về tuổi nghỉ hưu (kèm Phụ lục I & II theo từng tháng sinh)',
      en: 'Decree 135/2020/ND-CP on Statutory Retirement Age',
      zh: '第 135/2020/ND-CP 号议定（法定退休年龄及附录 I、II）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '18/11/2020',
    effectiveDate: '01/01/2021',
    keyProvisions: {
      vi: 'Điều 4–5 & Phụ lục I, II: Lộ trình tăng tuổi nghỉ hưu chi tiết đến từng tháng/năm sinh (Nam đạt 62 tuổi từ 2028; Nữ đạt 60 tuổi từ 2035; nghề NNĐHNH thấp hơn 5 tuổi).',
      en: 'Art. 4–5 & Appendices I, II: Month-by-month birth cohort retirement schedule (Men reach 62 in 2028; Women reach 60 in 2035; hazardous jobs 5 years earlier).',
      zh: '第 4–5 条及附录 I、II：按出生年月精确对应的延迟退休表（男 2028 年达 62 岁，女 2035 年达 60 岁，繁重有害工种提前 5 岁）。',
    },
    localUrl: '/vbpl/nghi-dinh-135-2020-nd-cp-tuoi-nghi-huu.doc',
    fileFormat: 'DOC',
    formsZipUrl: '/vbpl/bieu-mau/phu-luc-nghi-dinh-135-2020-nd-cp.zip',
    formsLabel: {
      vi: 'Phụ lục I, II, III (Bảng tra từng tháng sinh)',
      en: 'Appendices I, II, III (Birth-month tables)',
      zh: '附录 I、II、III（出生年月对照表）',
    },
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=201655',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'luat-74-2025-qh15',
    code: 'Luật số 74/2025/QH15',
    category: 'bhtn',
    title: {
      vi: 'Luật Việc làm 2025 (Quy định mới về Bảo hiểm thất nghiệp)',
      en: 'Law on Employment 2025 (No. 74/2025/QH15 — Unemployment Insurance)',
      zh: '2025 年就业法（第 74/2025/QH15 号 — 失业保险新规）',
    },
    issuer: { vi: 'Quốc hội khóa XV', en: '15th National Assembly', zh: '第十五届国会' },
    issuedDate: '16/06/2025',
    effectiveDate: '01/01/2026',
    keyProvisions: {
      vi: 'Điều 31 (miễn đóng BHTN khi đủ ĐK hưởng hưu), Điều 38 (chặn TCTN nếu nghỉ việc khi đủ ĐK hưởng lương hưu; chờ 10 ngày làm việc), Điều 39 (60% lương 6 tháng cuối, trần thống nhất 5× LTT vùng, tối đa 12 tháng + BHYT), Điều 41 (chấm dứt khi hưởng lương hưu).',
      en: 'Art. 31 (UI exemption once pension-eligible), Art. 38 (bars UI if quitting when pension-eligible; 10-working-day wait), Art. 39 (60% of last 6m wage, unified 5× regional min-wage cap, max 12m + BHYT), Art. 41 (termination on claiming pension).',
      zh: '第 31 条（达退休条件免缴失业险）、第 38 条（达退休条件离职不可领失业金；10 个工作日等待期）、第 39 条（末 6 月均薪 60%，统一上限 5 倍地区最低工资，最多 12 个月+医保）、第 41 条（领取养老金即终止）。',
    },
    localUrl: '/vbpl/luat-74-2025-qh15-viec-lam.docx',
    fileFormat: 'DOCX',
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=214451',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-28-2015-nd-cp',
    code: 'Nghị định 28/2015/NĐ-CP',
    category: 'bhtn',
    title: {
      vi: 'Quy định chi tiết thi hành một số điều của Luật Việc làm về BHTN',
      en: 'Decree 28/2015/ND-CP on Unemployment Insurance Procedures',
      zh: '第 28/2015/ND-CP 号议定（失业保险实施细则）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '12/03/2015',
    effectiveDate: '01/05/2015',
    keyProvisions: {
      vi: 'Điều 16–23: Hồ sơ, thời điểm chấm dứt hưởng TCTN khi có quyết định hưởng lương hưu hằng tháng, nguyên tắc hưởng trọn tháng bị chấm dứt (Khoản 4 Điều 21) và cấp thẻ BHYT trong thời gian hưởng TCTN.',
      en: 'Art. 16–23: Claim procedures, exact termination date upon pension decision, full-month payout rule for termination month (Art. 21.4), and BHYT card issuance.',
      zh: '第 16–23 条：申领材料、退休批复终止日期、终止当月全额发放规则（第 21 条 4 款）及医保卡发放。',
    },
    localUrl: '/vbpl/nghi-dinh-28-2015-nd-cp-bao-hiem-that-nghiep.docx',
    fileFormat: 'DOCX',
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=179244',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
  {
    id: 'nd-61-2020-nd-cp',
    code: 'Nghị định 61/2020/NĐ-CP',
    category: 'bhtn',
    title: {
      vi: 'Sửa đổi, bổ sung một số điều của Nghị định 28/2015/NĐ-CP về BHTN',
      en: 'Decree 61/2020/ND-CP Amending Decree 28/2015 on UI',
      zh: '第 61/2020/ND-CP 号议定（修订第 28/2015 号失业保险议定）',
    },
    issuer: { vi: 'Chính phủ', en: 'Government of Vietnam', zh: '越南政府' },
    issuedDate: '29/05/2020',
    effectiveDate: '15/07/2020',
    keyProvisions: {
      vi: 'Khoản 9 Điều 1 (sửa Điều 21 NĐ 28): Xác định ngày hưởng lương hưu hằng tháng làm căn cứ chấm dứt TCTN, nguyên tắc bảo lưu tháng đóng BHTN chưa hưởng và quy định thu hồi nếu chi sai thời điểm.',
      en: 'Art. 1.9 (amending Art. 21 Decree 28): Defines pension start date for UI termination, preservation of unused UI months, and clawback rules for overlapping payouts.',
      zh: '第 1 条 9 款（修订第 28 号议定第 21 条）：界定终止失业金的养老金起领日、未领缴费月数保留及重叠领取追回规则。',
    },
    localUrl: '/vbpl/nghi-dinh-61-2020-nd-cp-sua-doi-bhtn.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-61-2020-nd-cp.zip',
    formsLabel: {
      vi: 'Mẫu 01–05 (Phiếu hẹn & Quyết định BHTN)',
      en: 'Forms 01–05 (UI receipt & decisions)',
      zh: '表格 01–05（失业保险受理与决定书）',
    },
    officialSourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=200153',
    officialSourceLabel: 'vanban.chinhphu.vn',
  },
];
