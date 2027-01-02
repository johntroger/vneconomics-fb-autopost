import { tx } from '../../core/i18n/i18nService.ts';

export type KeyNumberCategory =
  | 'capital_licensing'
  | 'tax_accounting'
  | 'admin_sanctions'
  | 'criminal_thresholds'
  | 'aml_reporting';

export interface LegalKeyNumberItem {
  id: string;
  figure: string;
  numericValue: number;
  unit: string;
  title: string;
  category: KeyNumberCategory;
  citation: string;
  explanation: string;
  practicalImpact: string;
  relatedSimulator: 'vasp' | 'tax' | 'sanctions';
}

export const KEY_NUMBER_CATEGORY_META: Record<
  KeyNumberCategory,
  { label: string; color: string }
> = {
  capital_licensing: { label: 'Vốn, Cổ đông & Cấp phép Sàn', color: '#0F766E' },
  tax_accounting: { label: 'Thuế suất & Kế toán', color: '#7C3AED' },
  admin_sanctions: { label: 'Xử phạt Hành chính (NĐ 284)', color: '#DC2626' },
  criminal_thresholds: { label: 'Ngưỡng Truy cứu Hình sự (BLHS)', color: '#991B1B' },
  aml_reporting: { label: 'Ngưỡng Báo cáo AML / PCRT', color: '#D97706' },
};

export const LEGAL_KEY_NUMBERS: LegalKeyNumberItem[] = [
  {
    id: 'num-10000-ty',
    figure: '10.000 tỷ đ',
    numericValue: 10000,
    unit: 'Tỷ VNĐ',
    title: 'Vốn điều lệ đã góp tối thiểu của Sàn giao dịch (VASP)',
    category: 'capital_licensing',
    citation: 'Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Doanh nghiệp Việt Nam xin giấy phép cung cấp dịch vụ tổ chức thị trường giao dịch tài sản mã hóa phải có vốn điều lệ thực góp tối thiểu 10.000 tỷ đồng bằng Đồng Việt Nam.',
    practicalImpact:
      'Cao gấp ~33 lần vốn tối thiểu nghiệp vụ môi giới chứng khoán thông thường, chỉ cho phép các liên danh ngân hàng – định chế tài chính – tập đoàn công nghệ lớn tham gia.',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-65-pct-org',
    figure: '≥ 65%',
    numericValue: 65,
    unit: '% Vốn điều lệ',
    title: 'Tỷ lệ sở hữu tối thiểu của cổ đông là Tổ chức (Pháp nhân)',
    category: 'capital_licensing',
    citation: 'Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Tối thiểu 65% vốn điều lệ của VASP phải thuộc sở hữu của các cổ đông/thành viên góp vốn là pháp nhân (cá nhân trong và ngoài nước tối đa chỉ nắm 35%).',
    practicalImpact:
      'Với sàn vốn 10.000 tỷ đồng, khối cổ đông tổ chức phải thực góp ít nhất 6.500 tỷ đồng; các tổ chức góp vốn phải có lãi 02 năm liền trước và BCTC kiểm toán chấp thuận toàn phần.',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-35-pct-inst',
    figure: '> 35% (≥ 2 ĐCTC)',
    numericValue: 35,
    unit: '% Vốn điều lệ',
    title: 'Tỷ lệ vốn TRÊN 35% từ ít nhất 02 Định chế Tài chính / Công nghệ',
    category: 'capital_licensing',
    citation: 'Điểm a Khoản 3 Điều 8 Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Trong tối thiểu 65% vốn của tổ chức, phải có TRÊN 35% vốn điều lệ do ít nhất 02 tổ chức là ngân hàng thương mại, công ty chứng khoán, công ty quản lý quỹ, công ty bảo hiểm hoặc doanh nghiệp công nghệ nắm giữ; mỗi tổ chức/cá nhân chỉ được góp vốn tại 01 VASP.',
    practicalImpact:
      'Ngăn chặn mô hình "một ông chủ đứng sau" lập công ty bình phong và sở hữu chéo giữa tối đa 05 sàn được cấp phép thí điểm (Điểm đ Khoản 1 Điều 17 NQ 05).',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-49-pct-fol',
    figure: '≤ 49%',
    numericValue: 49,
    unit: '% Vốn điều lệ',
    title: 'Trần sở hữu vốn đầu tư nước ngoài (Foreign Ownership Limit)',
    category: 'capital_licensing',
    citation: 'Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Tổng tỷ lệ góp vốn, mua cổ phần của các nhà đầu tư nước ngoài trong tổ chức cung cấp dịch vụ thị trường tài sản mã hóa không được vượt quá 49% vốn điều lệ.',
    practicalImpact:
      'Các sàn quốc tế muốn vào Việt Nam hợp pháp không thể lập công ty 100% vốn ngoại mà bắt buộc phải liên doanh với đối tác nội địa nắm tối thiểu 51% quyền chi phối.',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-level-4-infosec',
    figure: 'Cấp độ 4 / 5',
    numericValue: 4,
    unit: 'Cấp ATTT quốc gia',
    title: 'Chuẩn An toàn hệ thống thông tin bắt buộc của Sàn',
    category: 'capital_licensing',
    citation: 'Nghị quyết 05/2025/NQ-CP & Luật ATTT mạng',
    explanation:
      'Hệ thống CNTT của tổ chức vận hành sàn và lưu ký phải được thẩm định, phê duyệt đạt chuẩn An toàn thông tin Cấp độ 4 trên thang 5 cấp độ của Việt Nam.',
    practicalImpact:
      'Tương đương cấp độ bảo mật hệ thống lõi ngân hàng và hạ tầng tài chính trọng yếu quốc gia, chịu sự kiểm tra trực tiếp của Cục A05 (Bộ Công an).',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-20-staff',
    figure: '10 + 10 người',
    numericValue: 20,
    unit: 'Nhân sự chứng chỉ',
    title: 'Nhân sự chuyên môn tối thiểu (10 ATTT + 10 Chứng khoán)',
    category: 'capital_licensing',
    citation: 'Điểm c Khoản 5 Điều 8 Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Phải có tối thiểu 10 nhân sự bộ phận công nghệ có văn bằng/chứng chỉ an toàn thông tin mạng và tối thiểu 10 nhân sự nghiệp vụ có chứng chỉ hành nghề chứng khoán; CEO có tối thiểu 02 năm kinh nghiệm quản lý.',
    practicalImpact:
      'Kết hợp kỷ luật vận hành thị trường chứng khoán với năng lực phòng thủ an ninh mạng chuyên sâu.',
    relatedSimulator: 'vasp',
  },
  {
    id: 'num-15-days-prospectus',
    figure: '≥ 15 ngày',
    numericValue: 15,
    unit: 'Ngày trước phát hành',
    title: 'Thời hạn công bố Bản cáo bạch trước khi chào bán token',
    category: 'capital_licensing',
    citation: 'Khoản 3 Điều 6 Nghị quyết 05/2025/NQ-CP',
    explanation:
      'Tổ chức phát hành phải công bố Bản cáo bạch (Mẫu số 01 Phụ lục NQ 05) trên website của mình và của VASP tối thiểu 15 ngày trước ngày chào bán, phát hành tài sản mã hóa (dựa trên tài sản thực).',
    practicalImpact:
      'Ngoài ra, VASP phải công bố ngày chính thức hoạt động trong vòng 07 ngày làm việc kể từ khi được cấp phép (vi phạm bị phạt 70–100 triệu đồng theo NĐ 284/2026).',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-01-pct-pit',
    figure: '0,1% / lần bán',
    numericValue: 0.1,
    unit: '% Giá chuyển nhượng',
    title: 'Thuế TNCN (Cá nhân) & TNDN (Tổ chức nước ngoài)',
    category: 'tax_accounting',
    citation: 'Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC',
    explanation:
      'Cá nhân (cư trú và không cư trú) nộp thuế TNCN 0,1% trên giá trị chuyển nhượng từng lần bán; tổ chức nước ngoài nộp thuế TNDN 0,1% trên doanh thu chuyển nhượng từng lần. Sàn khấu trừ tại nguồn.',
    practicalImpact:
      'Thuế tính trên tổng giá trị lệnh bán (không phụ thuộc lệnh đó lãi hay lỗ). Giao dịch lướt sóng quay vòng vốn 100 lần/năm sẽ chịu chi phí thuế lũy kế tương đương ~10% vốn gốc.',
    relatedSimulator: 'tax',
  },
  {
    id: 'num-20-pct-cit',
    figure: '20% lãi ròng',
    numericValue: 20,
    unit: '% Thu nhập chịu thuế',
    title: 'Thuế TNDN đối với Doanh nghiệp thành lập tại Việt Nam',
    category: 'tax_accounting',
    citation: 'Thông tư 32/2026/TT-BTC & Thông tư 15/2026/TT-BTC',
    explanation:
      'Doanh nghiệp nội địa nộp thuế TNDN phổ thông 20% trên thu nhập chịu thuế (= Giá bán − Giá vốn mua − Chi phí giao dịch/lưu ký hợp pháp). Nếu kinh doanh lỗ trong kỳ thì không phát sinh thuế TNDN.',
    practicalImpact:
      'Điểm giao cắt toán học giữa thuế 0,1% doanh thu và 20% lợi nhuận nằm ở biên lợi nhuận ròng 0,5%/lệnh bán: biên lãi < 0,5% thì pháp nhân chịu thuế thấp hơn; biên lãi > 0,5% thì cá nhân có lợi thế lớn.',
    relatedSimulator: 'tax',
  },
  {
    id: 'num-0-pct-vat',
    figure: 'Không chịu GTGT',
    numericValue: 0,
    unit: '% GTGT chuyển nhượng',
    title: 'Chuyển nhượng tài sản mã hóa không chịu thuế GTGT',
    category: 'tax_accounting',
    citation: 'Thông tư 32/2026/TT-BTC',
    explanation:
      'Bản thân giao dịch mua bán, chuyển nhượng tài sản mã hóa thuộc đối tượng không chịu thuế GTGT. Tuy nhiên, dịch vụ môi giới, lưu ký, tổ chức giao dịch thu phí của VASP vẫn chịu thuế GTGT theo quy định hiện hành.',
    practicalImpact:
      'Giúp nhà đầu tư không bị mất 10% thuế GTGT trên giá trị gốc của Bitcoin/ETH khi mua bán trên sàn nội địa.',
    relatedSimulator: 'tax',
  },
  {
    id: 'num-30-50m-offshore',
    figure: '30 – 50 triệu đ',
    numericValue: 50,
    unit: 'Triệu VNĐ (Cá nhân)',
    title: 'Phạt cá nhân trong nước giao dịch không qua Sàn cấp phép',
    category: 'admin_sanctions',
    citation: 'Nghị định 284/2026/NĐ-CP (hiệu lực 01/09/2026)',
    explanation:
      'Nhà đầu tư trong nước giao dịch tài sản mã hóa không thông qua tổ chức cung cấp dịch vụ (VASP) được Bộ Tài chính cấp phép bị phạt tiền từ 30 đến 50 triệu đồng (cùng khung áp dụng với NĐT nước ngoài dùng sai tài khoản thanh toán).',
    practicalImpact:
      'Chế tài trực tiếp thúc đẩy nhà đầu tư cá nhân dịch chuyển tài khoản từ các sàn offshore không giấy phép về sàn thí điểm trong nước.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-50-70m-kyc',
    figure: '50 – 70 triệu đ',
    numericValue: 70,
    unit: 'Triệu VNĐ (Tổ chức)',
    title: 'Phạt VASP không thực hiện đúng quy trình xác minh KYC',
    category: 'admin_sanctions',
    citation: 'Nghị định 284/2026/NĐ-CP',
    explanation:
      'Tổ chức cung cấp dịch vụ tài sản mã hóa mở tài khoản cho khách hàng nhưng không thực hiện hoặc thực hiện không đầy đủ quy trình xác minh danh tính (KYC) bị phạt từ 50 đến 70 triệu đồng.',
    practicalImpact:
      'Buộc các sàn nội địa phải áp dụng eKYC nghiêm ngặt đối chiếu căn cước/tài khoản ngân hàng chính chủ 100%.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-70-100m-restricted',
    figure: '70 – 100 triệu đ',
    numericValue: 100,
    unit: 'Triệu VNĐ',
    title: 'Phạt giao dịch tài sản mã hóa chưa được phép / sai đối tượng',
    category: 'admin_sanctions',
    citation: 'Nghị định 284/2026/NĐ-CP',
    explanation:
      'Áp dụng với nhà đầu tư giao dịch tài sản mã hóa chưa được phép giao dịch hoặc chỉ dành chào bán riêng cho nhà đầu tư nước ngoài; và áp dụng với VASP chậm công bố ngày hoạt động quá 07 ngày làm việc.',
    practicalImpact:
      '100 triệu đồng cũng chính là mức phạt tiền hành chính kịch trần đối với chủ thể là Cá nhân theo Khoản 1 Điều 4 Nghị định 284/2026/NĐ-CP.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-150-200m-max',
    figure: '150 – 200 triệu đ',
    numericValue: 200,
    unit: 'Triệu VNĐ (Tổ chức)',
    title: 'Khung phạt kịch trần: Lập sàn chui, Phát hành trái phép & Lộ dữ liệu',
    category: 'admin_sanctions',
    citation: 'Khoản 1 Điều 4 Nghị định 284/2026/NĐ-CP',
    explanation:
      'Mức phạt tối đa 150–200 triệu đồng với tổ chức (cá nhân bằng 1/2 = 75–100 triệu đồng) áp dụng cho: tổ chức sàn giao dịch không giấy phép; chào bán/phát hành token trái quy định; mua bán/công khai trái phép dữ liệu tài khoản tài sản mã hóa.',
    practicalImpact:
      'Đi kèm biện pháp đình chỉ hoạt động 01–03 tháng, buộc hủy đợt chào bán, hoàn trả toàn bộ tiền cho nhà đầu tư và nộp lại số lợi bất hợp pháp.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-400m-aml',
    figure: '≥ 400 triệu đ',
    numericValue: 400,
    unit: 'Triệu VNĐ / ngày',
    title: 'Ngưỡng Báo cáo Giao dịch có Giá trị lớn (PCRT)',
    category: 'aml_reporting',
    citation: 'Quyết định 11/2023/QĐ-TTg & Luật PCRT 14/2022/QH15',
    explanation:
      'Mọi giao dịch có tổng giá trị từ 400 triệu đồng trở lên trong một ngày (thay mức 300 triệu đồng cũ từ 01/12/2023) thuộc diện đối tượng báo cáo phải báo cáo Cục Phòng, chống rửa tiền (NHNN).',
    practicalImpact:
      'Chia nhỏ nhiều lệnh nạp/rút dưới 400 triệu đồng trong ngày để né ngưỡng là một trong 15 dấu hiệu giao dịch đáng ngờ đặc thù dễ kích hoạt báo cáo STR.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-500m-1000usd-wire',
    figure: '500tr đ / 1.000 USD',
    numericValue: 500,
    unit: 'Ngưỡng chuyển tiền ĐT',
    title: 'Ngưỡng Báo cáo Chuyển tiền Điện tử Nội địa & Quốc tế',
    category: 'aml_reporting',
    citation: 'Thông tư 09/2023/TT-NHNN',
    explanation:
      'Bắt buộc báo cáo giao dịch chuyển tiền điện tử từ 500 triệu đồng trở lên (nội địa) hoặc từ 1.000 USD trở lên / ngoại tệ tương đương (quốc tế — tương thích ngưỡng Travel Rule của FATF). Hồ sơ KYC phải lưu tối thiểu 05 năm.',
    practicalImpact:
      'Các luồng tiền on/off-ramp xuyên biên giới trị giá từ 1.000 USD đều nằm trong lưới đối soát liên ngành BTC – BCA – NHNN.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-blhs-206',
    figure: '100tr → 3 tỷ đ (20 năm tù)',
    numericValue: 100,
    unit: 'Ngưỡng thiệt hại Điều 206',
    title: 'Ngưỡng Hình sự khi sử dụng Phương tiện Thanh toán Không hợp pháp',
    category: 'criminal_thresholds',
    citation: 'Điều 206 Bộ luật Hình sự 2015 (sửa đổi 2017) & NĐ 52/2024',
    explanation:
      'Sử dụng crypto làm phương tiện thanh toán gây thiệt hại: 100tr – <300tr (phạt tiền 50–300tr hoặc tù 06 tháng – 03 năm); 300tr – <1 tỷ (03–07 năm tù); 1 tỷ – <3 tỷ (07–12 năm tù); ≥ 3 tỷ đồng (12–20 năm tù). Dưới ngưỡng hình sự bị phạt hành chính 50–150tr theo NĐ 88/2019 & 143/2021.',
    practicalImpact:
      'Nhận thanh toán bất động sản, ô tô, hàng hóa giá trị lớn bằng USDT/BTC có rủi ro hình sự cực kỳ nghiêm trọng.',
    relatedSimulator: 'sanctions',
  },
  {
    id: 'num-blhs-290-324',
    figure: '50tr → 500tr đ (20 năm tù)',
    numericValue: 500,
    unit: 'Ngưỡng Điều 290 & 324',
    title: 'Ngưỡng Hình sự Chiếm đoạt Tài sản qua mạng & Tội Rửa tiền',
    category: 'criminal_thresholds',
    citation: 'Điều 290 & Điều 324 Bộ luật Hình sự 2015 (sửa đổi 2017)',
    explanation:
      'Điều 290 (lừa đảo dự án crypto, rug-pull, hack ví): chiếm đoạt 50tr – <200tr (02–07 năm tù); 200tr – <500tr (07–15 năm tù); ≥ 500 triệu đồng (12–20 năm tù). Điều 324 (Rửa tiền qua crypto): khung cao nhất 10–15 năm tù khi giá trị tiền/tài sản phạm tội ≥ 500 triệu đồng.',
    practicalImpact:
      'Nhờ Luật 71/2025/QH15 công nhận tài sản số là tài sản dân sự, việc định giá thiệt hại hình sự trong các vụ hack ví / rug-pull từ 2026 trở đi có căn cứ pháp lý vững chắc.',
    relatedSimulator: 'sanctions',
  },
];

// ============================================================================
// ENGINE 1: THẨM ĐỊNH ĐIỀU KIỆN CẤP PHÉP SÀN VASP (NGHỊ QUYẾT 05/2025/NQ-CP)
// ============================================================================

export interface VaspReadinessInput {
  charterCapitalBillionVnd: number; // Chuẩn >= 10.000 tỷ
  corporateSharePct: number; // Chuẩn >= 65%
  institutionalSharePct: number; // Chuẩn >= 35% (nằm trong corporateSharePct)
  institutionalCount: number; // Chuẩn >= 2 tổ chức có lãi 2 năm liên tiếp
  foreignSharePct: number; // Chuẩn <= 49%
  infoSecLevel: number; // Chuẩn >= 4 (thang 1..5)
  itSecurityCertStaff: number; // Chuẩn >= 10
  securitiesLicenseStaff: number; // Chuẩn >= 10
  ceoExperienceYears: number; // Chuẩn >= 2
}

export interface VaspCriterionCheck {
  id: string;
  label: string;
  targetText: string;
  actualText: string;
  passed: boolean;
  gapNote: string;
}

export interface VaspReadinessResult {
  passedCount: number;
  totalCriteria: number;
  eligible: boolean;
  corporateCapitalBillionVnd: number;
  institutionalCapitalBillionVnd: number;
  foreignCapitalBillionVnd: number;
  domesticCapitalBillionVnd: number;
  checks: VaspCriterionCheck[];
}

export function evaluateVaspLicenseReadiness(input: VaspReadinessInput): VaspReadinessResult {
  const cap = Math.max(0, input.charterCapitalBillionVnd);
  const corpPct = Math.min(100, Math.max(0, input.corporateSharePct));
  const instPct = Math.min(corpPct, Math.max(0, input.institutionalSharePct));
  const instCount = Math.max(0, Math.round(input.institutionalCount));
  const folPct = Math.min(100, Math.max(0, input.foreignSharePct));
  const secLvl = Math.min(5, Math.max(1, Math.round(input.infoSecLevel)));
  const itStaff = Math.max(0, Math.round(input.itSecurityCertStaff));
  const secStaff = Math.max(0, Math.round(input.securitiesLicenseStaff));
  const ceoYrs = Math.max(0, input.ceoExperienceYears);

  const capVi = cap.toLocaleString('vi-VN');
  const capEn = cap.toLocaleString('en-US');
  const capExcessVi = (cap - 10000).toLocaleString('vi-VN');
  const capExcessEn = (cap - 10000).toLocaleString('en-US');
  const capShortVi = (10000 - cap).toLocaleString('vi-VN');
  const capShortEn = (10000 - cap).toLocaleString('en-US');
  const corpCapVi = Math.round((cap * corpPct) / 100).toLocaleString('vi-VN');
  const corpCapEn = Math.round((cap * corpPct) / 100).toLocaleString('en-US');
  const folCapVi = Math.round((cap * folPct) / 100).toLocaleString('vi-VN');
  const folCapEn = Math.round((cap * folPct) / 100).toLocaleString('en-US');

  const checks: VaspCriterionCheck[] = [
    {
      id: 'capital',
      label: tx({
        vi: 'Vốn điều lệ đã góp bằng VNĐ',
        en: 'Paid-in Charter Capital in VND',
        zh: '实缴越南盾注册资本',
      }),
      targetText: tx({
        vi: '≥ 10.000 tỷ đồng',
        en: '≥ 10,000B VND',
        zh: '≥ 10,000十亿越南盾',
      }),
      actualText: tx({
        vi: `${capVi} tỷ đồng`,
        en: `${capEn}B VND`,
        zh: `${capEn}十亿越南盾`,
      }),
      passed: cap >= 10000,
      gapNote:
        cap >= 10000
          ? tx({
              vi: `Đạt (dư ${capExcessVi} tỷ đồng đệm vốn).`,
              en: `Passed (buffer of ${capExcessEn}B VND above minimum).`,
              zh: `达标（超出最低要求${capExcessEn}十亿越南盾缓冲资本）。`,
            })
          : tx({
              vi: `Thiếu ${capShortVi} tỷ đồng vốn thực góp.`,
              en: `Short by ${capShortEn}B VND in paid-in capital.`,
              zh: `实缴资本尚缺${capShortEn}十亿越南盾。`,
            }),
    },
    {
      id: 'corp-share',
      label: tx({
        vi: 'Tỷ lệ sở hữu của cổ đông Tổ chức (Pháp nhân)',
        en: 'Institutional (Corporate) Shareholder Ownership',
        zh: '机构（法人）股东持股比例',
      }),
      targetText: tx({
        vi: '≥ 65% vốn điều lệ',
        en: '≥ 65% of charter capital',
        zh: '≥ 注册资本的65%',
      }),
      actualText: tx({
        vi: `${corpPct.toFixed(1)}% (${corpCapVi} tỷ)`,
        en: `${corpPct.toFixed(1)}% (${corpCapEn}B VND)`,
        zh: `${corpPct.toFixed(1)}%（${corpCapEn}十亿越南盾）`,
      }),
      passed: corpPct >= 65,
      gapNote:
        corpPct >= 65
          ? tx({
              vi: 'Đạt chuẩn cơ cấu pháp nhân có lãi 02 năm liền trước.',
              en: 'Meets institutional structure requirement (profitable for 02 consecutive preceding years).',
              zh: '符合机构股东结构要求（须连续02年盈利）。',
            })
          : tx({
              vi: `Cần tăng tỷ lệ cổ đông pháp nhân thêm ${(65 - corpPct).toFixed(1)} điểm %.`,
              en: `Need to increase institutional ownership by ${(65 - corpPct).toFixed(1)} percentage points.`,
              zh: `机构股东持股比例需提高${(65 - corpPct).toFixed(1)}个百分点。`,
            }),
    },
    {
      id: 'inst-share',
      label: tx({
        vi: 'Nhóm Định chế Tài chính / Công nghệ lớn',
        en: 'Major Financial / Technology Institutions Group',
        zh: '大型金融/科技机构股东组',
      }),
      targetText: tx({
        vi: '> 35% vốn & ≥ 02 định chế',
        en: '> 35% capital & ≥ 02 institutions',
        zh: '> 35%资本且 ≥ 02家机构',
      }),
      actualText: tx({
        vi: `${instPct.toFixed(1)}% từ ${instCount} định chế`,
        en: `${instPct.toFixed(1)}% across ${instCount} institution(s)`,
        zh: `${instCount}家机构共持${instPct.toFixed(1)}%`,
      }),
      passed: instPct > 35 && instCount >= 2,
      gapNote:
        instPct > 35 && instCount >= 2
          ? tx({
              vi: 'Đạt yêu cầu Điểm a Khoản 3 Điều 8 NQ 05 (trên 35% từ ít nhất 02 định chế).',
              en: 'Meets Point a, Clause 3, Article 8 of Res. 05 (over 35% from at least 02 institutions).',
              zh: '符合第05号决议第8条第3款a点要求（至少02家机构持股超过35%）。',
            })
          : instCount < 2
            ? tx({
                vi: `Cần tối thiểu 02 định chế tham gia (hiện mới có ${instCount}).`,
                en: `Requires at least 02 participating institutions (currently ${instCount}).`,
                zh: `至少需要02家机构参与（目前仅${instCount}家）。`,
              })
            : tx({
                vi: `Phải TRÊN 35% vốn điều lệ (hiện tại ${instPct.toFixed(1)}% chưa vượt 35%).`,
                en: `Must be STRICTLY OVER 35% of charter capital (currently ${instPct.toFixed(1)}%, not above 35%).`,
                zh: `必须严格超过注册资本的35%（当前为${instPct.toFixed(1)}%，尚未超过35%）。`,
              }),
    },
    {
      id: 'fol-cap',
      label: tx({
        vi: 'Trần sở hữu Nhà đầu tư Nước ngoài (FOL)',
        en: 'Foreign Ownership Limit (FOL)',
        zh: '外资持股上限（FOL）',
      }),
      targetText: tx({
        vi: '≤ 49% vốn điều lệ',
        en: '≤ 49% of charter capital',
        zh: '≤ 注册资本的49%',
      }),
      actualText: tx({
        vi: `${folPct.toFixed(1)}% (${folCapVi} tỷ)`,
        en: `${folPct.toFixed(1)}% (${folCapEn}B VND)`,
        zh: `${folPct.toFixed(1)}%（${folCapEn}十亿越南盾）`,
      }),
      passed: folPct <= 49,
      gapNote:
        folPct <= 49
          ? tx({
              vi: `Đạt (khối nội nắm ${(100 - folPct).toFixed(1)}% quyền chi phối).`,
              en: `Passed (domestic shareholders hold ${(100 - folPct).toFixed(1)}% controlling stake).`,
              zh: `达标（本土股东持有${(100 - folPct).toFixed(1)}%控股权）。`,
            })
          : tx({
              vi: `Vượt trần sở hữu nước ngoài ${(folPct - 49).toFixed(1)} điểm % — hồ sơ sẽ bị từ chối.`,
              en: `Exceeds foreign ownership cap by ${(folPct - 49).toFixed(1)} percentage points — application will be rejected.`,
              zh: `超出外资持股上限${(folPct - 49).toFixed(1)}个百分点——申请将被驳回。`,
            }),
    },
    {
      id: 'infosec-level',
      label: tx({
        vi: 'Cấp độ An toàn hệ thống thông tin',
        en: 'Information System Security Level',
        zh: '信息系统安全等级',
      }),
      targetText: tx({
        vi: '≥ Cấp độ 4 (thang 5 cấp)',
        en: '≥ Level 4 (on 5-level scale)',
        zh: '≥ 第4级（5级体系）',
      }),
      actualText: tx({
        vi: `Cấp độ ${secLvl} / 5`,
        en: `Level ${secLvl} / 5`,
        zh: `第${secLvl}级 / 5级`,
      }),
      passed: secLvl >= 4,
      gapNote:
        secLvl >= 4
          ? tx({
              vi: 'Đạt chuẩn thẩm định an ninh mạng trọng yếu (Cục A05 - Bộ Công an).',
              en: 'Meets critical cybersecurity appraisal standard (Dept. A05, Ministry of Public Security).',
              zh: '达到关键网络安全评审标准（公安部A05局）。',
            })
          : tx({
              vi: `Chưa đạt: phải nâng cấp hạ tầng lưu ký ví lạnh & bảo mật lên tối thiểu Cấp độ 4.`,
              en: `Not met: cold-wallet custody and security infrastructure must be upgraded to at least Level 4.`,
              zh: `未达标：必须将冷钱包托管及安全基础设施升级至至少第4级。`,
            }),
    },
    {
      id: 'it-staff',
      label: tx({
        vi: 'Nhân sự CNTT có chứng chỉ An toàn thông tin',
        en: 'IT Personnel with InfoSec Certification',
        zh: '持有信息安全证书的IT人员',
      }),
      targetText: tx({
        vi: '≥ 10 nhân sự (Điểm c K5 Đ8)',
        en: '≥ 10 staff (Art. 8 Cl. 5c)',
        zh: '≥ 10名人员（第8条第5款c点）',
      }),
      actualText: tx({
        vi: `${itStaff} nhân sự`,
        en: `${itStaff} staff`,
        zh: `${itStaff}名人员`,
      }),
      passed: itStaff >= 10,
      gapNote:
        itStaff >= 10
          ? tx({
              vi: 'Đủ nhân sự vận hành bảo mật theo Luật ATTT mạng.',
              en: 'Sufficient security operations staff under the Law on Cyberinformation Security.',
              zh: '符合《网络信息安全法》规定的安全运营人员配置。',
            })
          : tx({
              vi: `Thiếu ${10 - itStaff} nhân sự có văn bằng/chứng chỉ ATTT mạng.`,
              en: `Short by ${10 - itStaff} staff with cyberinformation security degrees/certificates.`,
              zh: `尚缺${10 - itStaff}名持有网络信息安全学历/证书的人员。`,
            }),
    },
    {
      id: 'sec-staff',
      label: tx({
        vi: 'Nhân sự có chứng chỉ Hành nghề Chứng khoán',
        en: 'Staff with Securities Practicing Certificates',
        zh: '持有证券从业资格证的人员',
      }),
      targetText: tx({
        vi: '≥ 10 nhân sự (Điểm c K5 Đ8)',
        en: '≥ 10 staff (Art. 8 Cl. 5c)',
        zh: '≥ 10名人员（第8条第5款c点）',
      }),
      actualText: tx({
        vi: `${secStaff} nhân sự`,
        en: `${secStaff} staff`,
        zh: `${secStaff}名人员`,
      }),
      passed: secStaff >= 10,
      gapNote:
        secStaff >= 10
          ? tx({
              vi: 'Đủ nhân sự nghiệp vụ vận hành thị trường giao dịch.',
              en: 'Sufficient licensed personnel for trading market operations.',
              zh: '具备充足的交易市场运营专业持证人员。',
            })
          : tx({
              vi: `Thiếu ${10 - secStaff} nhân sự có chứng chỉ hành nghề chứng khoán.`,
              en: `Short by ${10 - secStaff} staff holding securities practicing certificates.`,
              zh: `尚缺${10 - secStaff}名持有证券从业资格证的人员。`,
            }),
    },
    {
      id: 'ceo-exp',
      label: tx({
        vi: 'Kinh nghiệm quản lý của Tổng Giám đốc (CEO)',
        en: 'Chief Executive Officer (CEO) Management Experience',
        zh: '总经理（CEO）管理经验',
      }),
      targetText: tx({
        vi: '≥ 02 năm quản lý TC/NH/CN',
        en: '≥ 02 years Finance/Banking/Tech mgmt',
        zh: '≥ 02年金融/银行/科技管理经验',
      }),
      actualText: tx({
        vi: `${ceoYrs} năm`,
        en: `${ceoYrs} year(s)`,
        zh: `${ceoYrs}年`,
      }),
      passed: ceoYrs >= 2,
      gapNote:
        ceoYrs >= 2
          ? tx({
              vi: 'Đạt tiêu chuẩn năng lực điều hành.',
              en: 'Meets executive governance qualification standard.',
              zh: '符合高管经营管理资质标准。',
            })
          : tx({
              vi: `CEO thiếu ${(2 - ceoYrs).toFixed(1)} năm kinh nghiệm quản lý chuyên ngành.`,
              en: `CEO is short by ${(2 - ceoYrs).toFixed(1)} years of relevant management experience.`,
              zh: `CEO尚缺${(2 - ceoYrs).toFixed(1)}年相关专业管理经验。`,
            }),
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    passedCount,
    totalCriteria: checks.length,
    eligible: passedCount === checks.length,
    corporateCapitalBillionVnd: Math.round((cap * corpPct) / 100),
    institutionalCapitalBillionVnd: Math.round((cap * instPct) / 100),
    foreignCapitalBillionVnd: Math.round((cap * folPct) / 100),
    domesticCapitalBillionVnd: Math.round((cap * (100 - folPct)) / 100),
    checks,
  };
}

// ============================================================================
// ENGINE 2: SO SÁNH CHIẾN LƯỢC THUẾ & ĐIỂM HÒA VỐN (THÔNG TƯ 32/2026/TT-BTC)
// ============================================================================

export interface TaxComparisonInput {
  capitalMillionVnd: number; // Vốn gốc quay vòng (triệu đ)
  annualTurnovers: number; // Số vòng mua-bán trong năm
  grossReturnPerTurnPct: number; // Tỷ suất lãi/lỗ gộp trung bình mỗi vòng (%)
  exchangeFeePerSidePct: number; // Phí sàn mỗi chiều mua hoặc bán (%), ví dụ 0.1%
}

export interface TaxComparisonResult {
  totalSellRevenueVnd: number;
  totalExchangeFeeIncVatVnd: number; // Phí sàn + 10% GTGT dịch vụ phụ trợ
  grossProfitBeforeFeeTaxVnd: number;
  netProfitBeforeTaxVnd: number;
  retailTaxVnd: number; // 0,1% trên tổng doanh thu bán
  retailNetAfterTaxVnd: number;
  enterpriseTaxVnd: number; // 20% trên lợi nhuận chịu thuế (>0)
  enterpriseNetAfterTaxVnd: number;
  breakEvenGrossReturnPerTurnRetailPct: number; // Biên lãi gộp tối thiểu mỗi vòng để cá nhân hòa vốn
  crossoverNetMarginPct: number; // Hằng số toán học 0,5% (0,1% / 20% = 0,005 = 0,5%)
  recommendedModel: 'retail_01_pct' | 'enterprise_20_pct' | 'equal';
  insightText: string;
}

export function compareTaxStrategies(input: TaxComparisonInput): TaxComparisonResult {
  const capVnd = Math.max(0, input.capitalMillionVnd) * 1_000_000;
  const turns = Math.max(1, Math.round(input.annualTurnovers));
  const grossRet = input.grossReturnPerTurnPct / 100;
  const feeSide = Math.max(0, input.exchangeFeePerSidePct) / 100;

  // Phí dịch vụ môi giới/giao dịch của sàn chịu thuế GTGT 10% theo TT 32/2026/TT-BTC
  const feeSideIncVat = feeSide * 1.1;

  // Mỗi vòng: mua bằng capVnd, bán với giá capVnd * (1 + grossRet)
  const sellPerTurnVnd = capVnd * Math.max(0, 1 + grossRet);
  const totalSellRevenueVnd = Math.round(sellPerTurnVnd * turns);

  const feePerTurnVnd = capVnd * feeSideIncVat + sellPerTurnVnd * feeSideIncVat;
  const totalExchangeFeeIncVatVnd = Math.round(feePerTurnVnd * turns);

  const grossProfitBeforeFeeTaxVnd = Math.round(capVnd * grossRet * turns);
  const netProfitBeforeTaxVnd = grossProfitBeforeFeeTaxVnd - totalExchangeFeeIncVatVnd;

  // 1. Cá nhân (hoặc Tổ chức nước ngoài): 0,1% trên tổng giá trị bán từng lần
  const retailTaxVnd = Math.round(totalSellRevenueVnd * 0.001);
  const retailNetAfterTaxVnd = netProfitBeforeTaxVnd - retailTaxVnd;

  // 2. Doanh nghiệp nội địa: 20% trên thu nhập chịu thuế (nếu > 0)
  const enterpriseTaxVnd = netProfitBeforeTaxVnd > 0 ? Math.round(netProfitBeforeTaxVnd * 0.2) : 0;
  const enterpriseNetAfterTaxVnd = netProfitBeforeTaxVnd - enterpriseTaxVnd;

  // Biên lãi gộp tối thiểu mỗi vòng để Cá nhân hòa vốn:
  // cap * r - cap * f' - cap*(1+r)*f' - cap*(1+r)*0.001 = 0
  // => r * (1 - f' - 0.001) = 2*f' + 0.001
  const denom = Math.max(0.0001, 1 - feeSideIncVat - 0.001);
  const breakEvenGrossReturnPerTurnRetailPct = ((2 * feeSideIncVat + 0.001) / denom) * 100;

  const crossoverNetMarginPct = 0.5; // Vì 0.20 * (0.005 * DoanhThu) = 0.001 * DoanhThu

  let recommendedModel: 'retail_01_pct' | 'enterprise_20_pct' | 'equal' = 'equal';
  if (retailTaxVnd < enterpriseTaxVnd) recommendedModel = 'retail_01_pct';
  else if (enterpriseTaxVnd < retailTaxVnd) recommendedModel = 'enterprise_20_pct';

  const taxDiffVi = Math.abs(retailTaxVnd - enterpriseTaxVnd).toLocaleString('vi-VN');
  const taxDiffEn = Math.abs(retailTaxVnd - enterpriseTaxVnd).toLocaleString('en-US');
  const retailTaxVi = retailTaxVnd.toLocaleString('vi-VN');
  const retailTaxEn = retailTaxVnd.toLocaleString('en-US');
  const insightText =
    netProfitBeforeTaxVnd <= 0
      ? tx({
          vi: `Khi giao dịch lỗ hoặc chưa bù đủ phí sàn, Cá nhân vẫn bị khấu trừ ${retailTaxVi} đ (0,1% doanh thu bán qua ${turns} vòng), trong khi Doanh nghiệp nội địa nộp 0 đ thuế TNDN.`,
          en: `When trading at a loss or not covering exchange fees, Individuals still incur ${retailTaxEn} VND withheld (0.1% of sell turnover across ${turns} cycles), whereas a Domestic Enterprise pays 0 VND CIT.`,
          zh: `当交易亏损或未能覆盖手续费时，个人仍会被扣缴${retailTaxEn}越南盾（${turns}轮卖出成交额的0.1%），而本土企业缴纳0越南盾企业所得税。`,
        })
      : recommendedModel === 'retail_01_pct'
        ? tx({
            vi: `Với biên lợi nhuận tốt trên mỗi vòng giao dịch, cơ chế Cá nhân 0,1%/lần bán giúp tiết kiệm ${taxDiffVi} đ tiền thuế so với mức 20% TNDN của Doanh nghiệp nội địa.`,
            en: `With a healthy profit margin per trading cycle, the Individual 0.1%/sale regime saves ${taxDiffEn} VND in taxes compared to the 20% CIT on Domestic Enterprises.`,
            zh: `在单轮交易利润率较高的情况下，个人每次卖出0.1%税制相比本土企业20%企业所得税可节税${taxDiffEn}越南盾。`,
          })
        : recommendedModel === 'enterprise_20_pct'
          ? tx({
              vi: `Do tần suất quay vòng cao (${turns} vòng/năm) với biên lợi nhuận mỏng (< 0,5% doanh thu/lệnh), thuế doanh thu 0,1% của Cá nhân cộng dồn cao hơn thuế 20% lợi nhuận của Doanh nghiệp ${taxDiffVi} đ.`,
              en: `Due to high turnover frequency (${turns} cycles/year) with thin margins (< 0.5% of revenue/trade), cumulative 0.1% Individual turnover tax exceeds the 20% Enterprise profit tax by ${taxDiffEn} VND.`,
              zh: `由于周转频率高（每年${turns}轮）且单笔利润率薄（< 成交额的0.5%），个人累计0.1%交易额税比企业20%利润税多出${taxDiffEn}越南盾。`,
            })
          : tx({
              vi: 'Nghĩa vụ thuế của hai mô hình đang ở đúng ngưỡng cân bằng toán học (biên lãi ròng ~0,5% trên doanh thu bán).',
              en: 'Tax liabilities under both regimes sit right at the mathematical crossover (~0.5% net profit margin on sell revenue).',
              zh: '两种税制的税负恰好处于数学平衡点（卖出成交额净利润率约0.5%）。',
            });

  return {
    totalSellRevenueVnd,
    totalExchangeFeeIncVatVnd,
    grossProfitBeforeFeeTaxVnd,
    netProfitBeforeTaxVnd,
    retailTaxVnd,
    retailNetAfterTaxVnd,
    enterpriseTaxVnd,
    enterpriseNetAfterTaxVnd,
    breakEvenGrossReturnPerTurnRetailPct,
    crossoverNetMarginPct,
    recommendedModel,
    insightText,
  };
}

// ============================================================================
// ENGINE 3: CHẨN ĐOÁN CHẾ TÀI HÀNH CHÍNH – HÌNH SỰ & CỜ AML/PCRT
// ============================================================================

export type ViolationScenarioId =
  | 'compliant_licensed_trade'
  | 'offshore_unlicensed_trade'
  | 'foreign_only_token_trade'
  | 'crypto_payment_goods'
  | 'vasp_missing_kyc'
  | 'vasp_late_disclosure_7d'
  | 'unlicensed_exchange_or_issuance'
  | 'account_data_breach_sale'
  | 'fraud_rugpull_cyber'
  | 'money_laundering_crypto';

export interface RiskDiagnosisInput {
  actorType: 'individual' | 'organization';
  scenario: ViolationScenarioId;
  amountMillionVnd: number;
  transferChannel: 'domestic_bank' | 'cross_border_wire' | 'onchain_only';
}

export interface RiskDiagnosisResult {
  severity: 'safe' | 'admin_warning' | 'admin_severe' | 'criminal_danger';
  adminFineRangeText: string;
  adminMinVnd: number;
  adminMaxVnd: number;
  remedialMeasures: string[];
  criminalExposureText: string | null;
  amlFlags: Array<{
    code: string;
    triggered: boolean;
    thresholdText: string;
    detail: string;
  }>;
  citations: string[];
}

export const VIOLATION_SCENARIOS: Array<{
  id: ViolationScenarioId;
  label: string;
  group: string;
}> = [
  {
    id: 'compliant_licensed_trade',
    label: 'Giao dịch hợp pháp qua Sàn được Bộ Tài chính cấp phép (đã eKYC)',
    group: 'Tuân thủ chuẩn',
  },
  {
    id: 'offshore_unlicensed_trade',
    label: 'NĐT trong nước giao dịch trên sàn quốc tế / tổ chức chưa được BTC cấp phép',
    group: 'Giao dịch (NĐ 284/2026)',
  },
  {
    id: 'foreign_only_token_trade',
    label: 'NĐT trong nước mua bán token chưa được phép hoặc chỉ dành cho NĐT nước ngoài',
    group: 'Giao dịch (NĐ 284/2026)',
  },
  {
    id: 'crypto_payment_goods',
    label: 'Dùng USDT / Bitcoin / ETH thanh toán mua bán hàng hóa, dịch vụ, bất động sản',
    group: 'Thanh toán & Ngân hàng (NĐ 52/2024 & Đ.206 BLHS)',
  },
  {
    id: 'vasp_missing_kyc',
    label: 'Tổ chức VASP mở tài khoản nhưng không xác minh danh tính khách hàng (KYC)',
    group: 'Vận hành VASP (NĐ 284/2026)',
  },
  {
    id: 'vasp_late_disclosure_7d',
    label: 'VASP chậm công bố ngày hoạt động quá 07 ngày làm việc / sai lệch thông tin CBTT',
    group: 'Công bố thông tin (NĐ 284/2026)',
  },
  {
    id: 'unlicensed_exchange_or_issuance',
    label: 'Tự ý mở sàn giao dịch không phép hoặc chào bán/phát hành token trái quy định',
    group: 'Phát hành & Tổ chức thị trường (NĐ 284/2026)',
  },
  {
    id: 'account_data_breach_sale',
    label: 'Thu thập, mua bán, công khai hóa trái phép dữ liệu tài khoản tài sản mã hóa',
    group: 'Dữ liệu & Bảo mật (NĐ 284/2026)',
  },
  {
    id: 'fraud_rugpull_cyber',
    label: 'Lập dự án ma, rug-pull, giả mạo website/ví để chiếm đoạt tài sản số',
    group: 'Tội phạm Mạng (Điều 290 BLHS)',
  },
  {
    id: 'money_laundering_crypto',
    label: 'Dùng tài sản mã hóa / mixer hợp thức hóa dòng tiền do phạm tội mà có',
    group: 'Tội Rửa tiền (Điều 324 BLHS)',
  },
];

export function diagnoseLegalRiskAndAml(input: RiskDiagnosisInput): RiskDiagnosisResult {
  const amtM = Math.max(0, input.amountMillionVnd);
  const amtVnd = amtM * 1_000_000;
  // Quy đổi tham chiếu 1.000 USD ~ 25,5 triệu VNĐ để cảnh báo ngưỡng TT 09/2023/TT-NHNN
  const usd1000ThresholdMillionVnd = 25.5;
  const isInd = input.actorType === 'individual';
  // Khoản 1 Điều 4 NĐ 284/2026/NĐ-CP: Mức phạt cá nhân = 1/2 mức phạt tổ chức đối với các khung quy định cho tổ chức
  const orgScale = isInd ? 0.5 : 1;

  const amtMVi = amtM.toLocaleString('vi-VN');
  const amtMEn = amtM.toLocaleString('en-US');

  const amlFlags = [
    {
      code: 'CTR-400M',
      triggered: amtM >= 400,
      thresholdText: tx({
        vi: '≥ 400 triệu đồng (QĐ 11/2023/QĐ-TTg)',
        en: '≥ VND 400M (Decision 11/2023/QĐ-TTg)',
        zh: '≥ 4亿越南盾（第11/2023/QĐ-TTg号决定）',
      }),
      detail:
        amtM >= 400
          ? tx({
              vi: `Kích hoạt báo cáo Giao dịch giá trị lớn (${amtMVi} triệu đ ≥ 400 triệu đ) gửi Cục PCRT (NHNN).`,
              en: `Triggers a Large-Value Transaction Report (${amtMEn}M VND ≥ 400M VND) to the AML Department (SBV).`,
              zh: `触发大额交易报告（${amtMEn}百万越南盾 ≥ 400百万越南盾），须向越南国家银行反洗钱局申报。`,
            })
          : tx({
              vi: 'Chưa chạm ngưỡng 400 triệu đồng báo cáo giao dịch giá trị lớn (lưu ý: cố tình chia nhỏ lệnh để né 400tr sẽ dính dấu hiệu đáng ngờ STR).',
              en: 'Below the VND 400M CTR threshold (note: deliberately splitting orders to evade 400M triggers a Suspicious Transaction Report / STR).',
              zh: '未达4亿越南盾大额交易申报门槛（注意：故意拆单规避4亿门槛将触发可疑交易报告STR）。',
            }),
    },
    {
      code: 'EFT-DOM-500M',
      triggered: input.transferChannel === 'domestic_bank' && amtM >= 500,
      thresholdText: tx({
        vi: '≥ 500 triệu đồng chuyển tiền ĐT nội địa (TT 09/2023/TT-NHNN)',
        en: '≥ VND 500M domestic EFT (Circular 09/2023/TT-NHNN)',
        zh: '≥ 5亿越南盾境内电子转账（第09/2023/TT-NHNN号通知）',
      }),
      detail:
        input.transferChannel === 'domestic_bank' && amtM >= 500
          ? tx({
              vi: `Kích hoạt báo cáo Chuyển tiền điện tử nội địa (${amtMVi} triệu đ ≥ 500 triệu đ).`,
              en: `Triggers a Domestic Electronic Funds Transfer report (${amtMEn}M VND ≥ 500M VND).`,
              zh: `触发境内电子资金转账报告（${amtMEn}百万越南盾 ≥ 500百万越南盾）。`,
            })
          : tx({
              vi: 'Không vượt ngưỡng báo cáo chuyển tiền điện tử nội địa 500 triệu đồng.',
              en: 'Does not exceed the VND 500M domestic EFT reporting threshold.',
              zh: '未超过5亿越南盾境内电子转账申报门槛。',
            }),
    },
    {
      code: 'EFT-INTL-1000USD',
      triggered: input.transferChannel === 'cross_border_wire' && amtM >= usd1000ThresholdMillionVnd,
      thresholdText: tx({
        vi: '≥ 1.000 USD chuyển tiền ĐT quốc tế / Travel Rule (TT 09/2023/TT-NHNN)',
        en: '≥ USD 1,000 cross-border EFT / Travel Rule (Circular 09/2023/TT-NHNN)',
        zh: '≥ 1,000美元跨境电子转账/旅行规则（第09/2023/TT-NHNN号通知）',
      }),
      detail:
        input.transferChannel === 'cross_border_wire' && amtM >= usd1000ThresholdMillionVnd
          ? tx({
              vi: `Kích hoạt báo cáo Chuyển tiền điện tử quốc tế & Travel Rule (≥ 1.000 USD ~ 25,5 triệu đ).`,
              en: 'Triggers a Cross-Border Electronic Funds Transfer & Travel Rule report (≥ USD 1,000 ≈ 25.5M VND).',
              zh: '触发跨境电子资金转账及旅行规则（Travel Rule）申报（≥ 1,000美元 ≈ 2,550万越南盾）。',
            })
          : tx({
              vi: 'Dưới ngưỡng 1.000 USD chuyển tiền điện tử quốc tế.',
              en: 'Below the USD 1,000 cross-border EFT reporting threshold.',
              zh: '低于1,000美元跨境电子转账申报门槛。',
            }),
    },
  ];

  if (input.scenario === 'compliant_licensed_trade') {
    return {
      severity: 'safe',
      adminFineRangeText: tx({
        vi: '0 đ (Tuân thủ đúng pháp luật)',
        en: '0 VND (Fully Compliant)',
        zh: '0越南盾（完全合规）',
      }),
      adminMinVnd: 0,
      adminMaxVnd: 0,
      remedialMeasures: [
        tx({
          vi: 'Sàn cấp phép tự động khấu trừ thuế 0,1%/lần bán (đối với cá nhân/tổ chức NN) theo Thông tư 41/2026/TT-BTC.',
          en: 'Licensed exchanges automatically withhold 0.1% tax per sale (for individuals/foreign organizations) under Circular 41/2026/TT-BTC.',
          zh: '持牌交易所按第41/2026/TT-BTC号通知自动代扣每次卖出0.1%税款（适用于个人/外国机构）。',
        }),
        tx({
          vi: 'Lưu giữ sao kê giao dịch và chứng từ nguồn tiền hợp pháp (đặc biệt khi giao dịch ≥ 400 triệu đồng).',
          en: 'Retain trading statements and lawful source-of-funds documents (especially for transactions ≥ VND 400M).',
          zh: '妥善保存交易对账单与合法资金来源证明（特别是单笔/单日≥4亿越南盾的交易）。',
        }),
      ],
      criminalExposureText: null,
      amlFlags,
      citations: [
        tx({ vi: 'Luật 71/2025/QH15', en: 'Law 71/2025/QH15', zh: '第71/2025/QH15号法' }),
        tx({ vi: 'Nghị quyết 05/2025/NQ-CP', en: 'Resolution 05/2025/NQ-CP', zh: '第05/2025/NQ-CP号决议' }),
        tx({
          vi: 'Thông tư 32 & 41/2026/TT-BTC',
          en: 'Circulars 32 & 41/2026/TT-BTC',
          zh: '第32及41/2026/TT-BTC号通知',
        }),
      ],
    };
  }

  if (input.scenario === 'offshore_unlicensed_trade') {
    // Khung trực tiếp cho NĐT trong nước: 30-50tr (cá nhân); nếu tổ chức vi phạm gấp đôi = 60-100tr
    const min = isInd ? 30_000_000 : 60_000_000;
    const max = isInd ? 50_000_000 : 100_000_000;
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: 'admin_warning',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng`,
        en: `${minM} – ${maxM} million VND`,
        zh: `${minM} – ${maxM}百万越南盾`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        tx({
          vi: 'Buộc chấm dứt hành vi giao dịch qua tổ chức chưa được Bộ Tài chính cấp phép.',
          en: 'Mandatory cessation of trading through organizations not licensed by the Ministry of Finance.',
          zh: '责令停止通过未经财政部许可的机构进行交易。',
        }),
        tx({
          vi: 'Buộc nộp lại số lợi bất hợp pháp (nếu có) và thực hiện đầy đủ nghĩa vụ thuế truy thu.',
          en: 'Mandatory disgorgement of illegal gains (if any) and payment of all back taxes.',
          zh: '责令上缴非法所得（如有）并全额补缴税款。',
        }),
      ],
      criminalExposureText: null,
      amlFlags,
      citations: [
        tx({
          vi: 'Nghị định 284/2026/NĐ-CP (hiệu lực 01/09/2026)',
          en: 'Decree 284/2026/ND-CP (effective 01/09/2026)',
          zh: '第284/2026/ND-CP号议定（2026年09月01日生效）',
        }),
      ],
    };
  }

  if (input.scenario === 'foreign_only_token_trade') {
    // NĐT cá nhân trong nước phạt 70-100tr (trần cá nhân 100tr); tổ chức 140-200tr
    const min = isInd ? 70_000_000 : 140_000_000;
    const max = isInd ? 100_000_000 : 200_000_000;
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: 'admin_severe',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng`,
        en: `${minM} – ${maxM} million VND`,
        zh: `${minM} – ${maxM}百万越南盾`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        tx({
          vi: 'Đình chỉ hoạt động giao dịch tài sản mã hóa có thời hạn (01 – 03 tháng).',
          en: 'Fixed-term suspension of crypto-asset trading activities (01 – 03 months).',
          zh: '限期暂停加密资产交易活动（01 – 03个月）。',
        }),
        tx({
          vi: 'Buộc nộp lại số lợi bất hợp pháp có được từ giao dịch tài sản không được phép.',
          en: 'Mandatory disgorgement of illegal gains derived from trading unauthorized assets.',
          zh: '责令上缴因交易未获准资产取得的非法所得。',
        }),
      ],
      criminalExposureText: null,
      amlFlags,
      citations: [
        tx({ vi: 'Nghị định 284/2026/NĐ-CP', en: 'Decree 284/2026/ND-CP', zh: '第284/2026/ND-CP号议定' }),
        tx({ vi: 'Nghị quyết 05/2025/NQ-CP', en: 'Resolution 05/2025/NQ-CP', zh: '第05/2025/NQ-CP号决议' }),
      ],
    };
  }

  if (input.scenario === 'vasp_missing_kyc') {
    const min = Math.round(50_000_000 * orgScale);
    const max = Math.round(70_000_000 * orgScale);
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: 'admin_warning',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng`,
        en: `${minM} – ${maxM} million VND`,
        zh: `${minM} – ${maxM}百万越南盾`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        tx({
          vi: 'Buộc hoàn tất xác minh danh tính khách hàng (KYC/CDD) và báo cáo khắc phục theo Luật PCRT.',
          en: 'Mandatory completion of customer identity verification (KYC/CDD) and remediation reporting under the AML Law.',
          zh: '责令完成客户身份识别（KYC/CDD）并依《反洗钱法》提交整改报告。',
        }),
        tx({
          vi: 'Có thể bị xử phạt đồng thời về vi phạm quy định Phòng, chống rửa tiền nếu bỏ lọt giao dịch đáng ngờ.',
          en: 'Subject to concurrent AML sanctions if suspicious transactions go unreported.',
          zh: '若漏报可疑交易，可能同时受到反洗钱违规处罚。',
        }),
      ],
      criminalExposureText: null,
      amlFlags,
      citations: [
        tx({ vi: 'Nghị định 284/2026/NĐ-CP', en: 'Decree 284/2026/ND-CP', zh: '第284/2026/ND-CP号议定' }),
        tx({ vi: 'Luật PCRT 14/2022/QH15', en: 'AML Law 14/2022/QH15', zh: '第14/2022/QH15号反洗钱法' }),
      ],
    };
  }

  if (input.scenario === 'vasp_late_disclosure_7d') {
    const min = Math.round(70_000_000 * orgScale);
    const max = Math.round(150_000_000 * orgScale);
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: 'admin_severe',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng`,
        en: `${minM} – ${maxM} million VND`,
        zh: `${minM} – ${maxM}百万越南盾`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        tx({
          vi: '70–100 triệu đ (tổ chức) nếu không công bố ngày chính thức hoạt động trong vòng 07 ngày làm việc sau khi cấp phép.',
          en: 'VND 70–100M (organization) for failing to announce official launch date within 07 working days of licensing.',
          zh: '获牌后07个工作日内未公告正式运营日期，处7,000万–1亿越南盾罚款（机构）。',
        }),
        tx({
          vi: '100–150 triệu đ (tổ chức) nếu cung cấp thông tin sai lệch, không đầy đủ cho cơ quan quản lý hoặc nhà đầu tư; buộc cải chính thông tin.',
          en: 'VND 100–150M (organization) for providing false or incomplete information to regulators or investors; mandatory public correction.',
          zh: '向监管机构或投资者提供虚假、不完整信息处1亿–1.5亿越南盾罚款（机构），并责令更正信息。',
        }),
      ],
      criminalExposureText: null,
      amlFlags,
      citations: [
        tx({ vi: 'Nghị định 284/2026/NĐ-CP', en: 'Decree 284/2026/ND-CP', zh: '第284/2026/ND-CP号议定' }),
        tx({
          vi: 'Khoản 3 Điều 6 Nghị quyết 05/2025/NQ-CP',
          en: 'Clause 3, Article 6, Resolution 05/2025/NQ-CP',
          zh: '第05/2025/NQ-CP号决议第6条第3款',
        }),
      ],
    };
  }

  if (input.scenario === 'unlicensed_exchange_or_issuance' || input.scenario === 'account_data_breach_sale') {
    const isUnlicensed = input.scenario === 'unlicensed_exchange_or_issuance';
    // Điều 7 khoản 4 NĐ 284/2026: cung cấp dịch vụ hoặc quảng cáo không phép phạt 180-200tr (tổ chức) / 90-100tr (cá nhân)
    // Điều 11 NĐ 284/2026: mua bán/công khai trái phép dữ liệu tài khoản phạt 150-200tr (tổ chức) / 75-100tr (cá nhân)
    const min = Math.round((isUnlicensed ? 180_000_000 : 150_000_000) * orgScale);
    const max = Math.round(200_000_000 * orgScale);
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: 'admin_severe',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng (Khung tối đa NĐ 284)`,
        en: `${minM} – ${maxM} million VND (Decree 284 Maximum Bracket)`,
        zh: `${minM} – ${maxM}百万越南盾（第284号议定顶格档）`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures:
        isUnlicensed
          ? [
              tx({
                vi: 'Tịch thu tang vật, phương tiện vi phạm; buộc gỡ bỏ website, phần mềm, hệ thống giao dịch trái phép (Điều 7 khoản 5–6 NĐ 284/2026/NĐ-CP).',
                en: 'Confiscation of infringing items and instruments; mandatory takedown of unlawful websites, software, and trading systems (Art. 7 Cl. 5–6, Decree 284/2026/ND-CP).',
                zh: '没收涉案物品与作案工具；强制下架非法网站、软件及交易系统（第284/2026/ND-CP号议定第7条第5–6款）。',
              }),
              tx({
                vi: 'Nếu chào bán/phát hành trái phép: phạt 150–200 triệu đ (tổ chức), đình chỉ 06–12 tháng, buộc hủy đợt chào bán & hoàn trả toàn bộ tiền cho nhà đầu tư (Điều 6 NĐ 284/2026/NĐ-CP).',
                en: 'For unlawful offering/issuance: VND 150–200M fine (organization), 06–12 months suspension, mandatory cancellation of offering & full refund to investors (Art. 6, Decree 284/2026/ND-CP).',
                zh: '若涉及违规发售/发行：机构罚款1.5亿–2亿越南盾，停业06–12个月，强制撤销发行并全额退还投资者资金（第284/2026/ND-CP号议定第6条）。',
              }),
              tx({
                vi: 'Lưu ý: Quảng cáo, tiếp thị liên quan đến tài sản mã hóa khi chưa có giấy phép cũng bị phạt 180–200 triệu đ (tổ chức) / 90–100 triệu đ (cá nhân) theo Điểm b Khoản 4 Điều 7 NĐ 284/2026/NĐ-CP.',
                en: 'Note: Unlicensed advertising/marketing of crypto-assets also incurs VND 180–200M (organization) / VND 90–100M (individual) under Point b, Cl. 4, Art. 7, Decree 284/2026/ND-CP.',
                zh: '注意：无牌开展加密资产广告或营销同样按第284/2026/ND-CP号议定第7条第4款b点处1.8亿–2亿越南盾（机构）/ 9,000万–1亿越南盾（个人）罚款。',
              }),
            ]
          : [
              tx({
                vi: 'Đình chỉ hoạt động giao dịch tài sản mã hóa từ 01 – 03 tháng (Điều 11 khoản 2 NĐ 284/2026/NĐ-CP).',
                en: 'Suspension of crypto-asset trading operations for 01 – 03 months (Art. 11 Cl. 2, Decree 284/2026/ND-CP).',
                zh: '暂停加密资产交易业务01 – 03个月（第284/2026/ND-CP号议定第11条第2款）。',
              }),
              tx({
                vi: 'Buộc nộp lại toàn bộ số lợi bất hợp pháp có được từ hành vi vi phạm (Điều 11 khoản 3 NĐ 284/2026/NĐ-CP).',
                en: 'Mandatory disgorgement of all illegal gains obtained from the violation (Art. 11 Cl. 3, Decree 284/2026/ND-CP).',
                zh: '责令全额上缴因违法行为获取的非法所得（第284/2026/ND-CP号议定第11条第3款）。',
              }),
            ],
      criminalExposureText:
        isUnlicensed && amtM >= 50
          ? tx({
              vi: 'CẢNH BÁO HÌNH SỰ: Nếu việc phát hành token / mở sàn không phép đi kèm gian dối chiếm đoạt tiền của nhà đầu tư hoặc mô hình đa cấp trái phép, hồ sơ sẽ bị chuyển cơ quan điều tra theo Điều 290 hoặc Điều 217a Bộ luật Hình sự (khung phạt tới 20 năm tù).',
              en: 'CRIMINAL WARNING: If unlicensed token issuance or exchange operation involves fraudulent appropriation of investor funds or an illegal multi-level scheme, the case will be referred for criminal investigation under Article 290 or Article 217a of the Penal Code (up to 20 years imprisonment).',
              zh: '刑事预警：若无牌发币或开设交易所伴随诈骗侵占投资者资金或非法传销模式，案件将移交侦查机关依刑法典第290条或第217a条追究刑责（最高可判20年徒刑）。',
            })
          : tx({
              vi: 'Nếu xâm phạm trái phép mạng máy tính hoặc mua bán dữ liệu cá nhân quy mô lớn, có thể bị truy cứu theo Điều 288 / Điều 289 Bộ luật Hình sự.',
              en: 'Unlawful computer network intrusion or large-scale personal data trafficking may trigger criminal prosecution under Article 288 / Article 289 of the Penal Code.',
              zh: '若非法侵入计算机网络或大规模买卖个人数据，可能依刑法典第288条/第289条追究刑事责任。',
            }),
      amlFlags,
      citations: [
        tx({
          vi: 'Điều 6, Điều 7 & Điều 11 Nghị định 284/2026/NĐ-CP',
          en: 'Articles 6, 7 & 11, Decree 284/2026/ND-CP',
          zh: '第284/2026/ND-CP号议定第6、7及11条',
        }),
        tx({
          vi: 'Bộ luật Hình sự 2015 (sửa đổi 2017)',
          en: '2015 Penal Code (amended 2017)',
          zh: '2015年刑法典（2017年修订）',
        }),
      ],
    };
  }

  if (input.scenario === 'crypto_payment_goods') {
    let crim: string | null = null;
    if (amtVnd >= 3_000_000_000) {
      crim = tx({
        vi: 'ĐIỀU 206 BLHS — KHUNG 4: Gây thiệt hại ≥ 3 tỷ đồng → Phạt tù từ 12 năm đến 20 năm.',
        en: 'ARTICLE 206 PENAL CODE — BRACKET 4: Damage ≥ VND 3 billion → Imprisonment from 12 to 20 years.',
        zh: '刑法典第206条 — 第4档：造成损失≥30亿越南盾 → 判处12年至20年有期徒刑。',
      });
    } else if (amtVnd >= 1_000_000_000) {
      crim = tx({
        vi: 'ĐIỀU 206 BLHS — KHUNG 3: Gây thiệt hại từ 1 tỷ đến dưới 3 tỷ đồng → Phạt tù từ 07 năm đến 12 năm.',
        en: 'ARTICLE 206 PENAL CODE — BRACKET 3: Damage from VND 1 billion to under 3 billion → Imprisonment from 07 to 12 years.',
        zh: '刑法典第206条 — 第3档：造成损失10亿至30亿越南盾以下 → 判处07年至12年有期徒刑。',
      });
    } else if (amtVnd >= 300_000_000) {
      crim = tx({
        vi: 'ĐIỀU 206 BLHS — KHUNG 2: Gây thiệt hại từ 300 triệu đến dưới 1 tỷ đồng → Phạt tù từ 03 năm đến 07 năm.',
        en: 'ARTICLE 206 PENAL CODE — BRACKET 2: Damage from VND 300 million to under 1 billion → Imprisonment from 03 to 07 years.',
        zh: '刑法典第206条 — 第2档：造成损失3亿至10亿越南盾以下 → 判处03年至07年有期徒刑。',
      });
    } else if (amtVnd >= 100_000_000) {
      crim = tx({
        vi: 'ĐIỀU 206 BLHS — KHUNG 1: Gây thiệt hại từ 100 triệu đến dưới 300 triệu đồng → Phạt tiền 50–300 triệu đồng hoặc phạt tù từ 06 tháng đến 03 năm.',
        en: 'ARTICLE 206 PENAL CODE — BRACKET 1: Damage from VND 100 million to under 300 million → Fine of VND 50–300M or imprisonment from 06 months to 03 years.',
        zh: '刑法典第206条 — 第1档：造成损失1亿至3亿越南盾以下 → 罚金5,000万–3亿越南盾或判处06个月至03年有期徒刑。',
      });
    } else {
      crim = tx({
        vi: 'Chưa chạm ngưỡng thiệt hại 100 triệu đồng của Điều 206 BLHS, nhưng hợp đồng thanh toán bằng crypto bị vô hiệu dân sự và bị xử phạt hành chính nghiêm khắc về thanh toán không hợp pháp.',
        en: 'Below the VND 100M damage threshold of Article 206 Penal Code, but crypto payment contracts are civilly void and subject to strict administrative fines for unlawful payment.',
        zh: '尚未达到刑法典第206条1亿越南盾损失门槛，但以加密资产支付的合同在民事上无效，并将因非法支付受到严厉行政处罚。',
      });
    }
    const min = isInd ? 50_000_000 : 100_000_000;
    const max = isInd ? 100_000_000 : 200_000_000;
    const minM = (min / 1e6).toFixed(0);
    const maxM = (max / 1e6).toFixed(0);
    return {
      severity: amtVnd >= 100_000_000 ? 'criminal_danger' : 'admin_severe',
      adminFineRangeText: tx({
        vi: `${minM} – ${maxM} triệu đồng (NĐ 88/2019 & 143/2021)`,
        en: `${minM} – ${maxM} million VND (Decrees 88/2019 & 143/2021)`,
        zh: `${minM} – ${maxM}百万越南盾（第88/2019及143/2021号议定）`,
      }),
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        tx({
          vi: 'Giao dịch thanh toán hàng hóa/dịch vụ bằng tài sản mã hóa có nguy cơ bị tuyên vô hiệu do vi phạm điều cấm của luật.',
          en: 'Payment transactions for goods/services using crypto-assets risk being declared void for violating statutory prohibitions.',
          zh: '以加密资产支付商品/服务的交易因违反法律禁止性规定面临被宣告无效的风险。',
        }),
        tx({
          vi: 'Tịch thu phương tiện vi phạm, buộc nộp lại số lợi bất hợp pháp.',
          en: 'Confiscation of violating instruments and mandatory disgorgement of illegal gains.',
          zh: '没收违法工具，责令上缴非法所得。',
        }),
      ],
      criminalExposureText: crim,
      amlFlags,
      citations: [
        tx({ vi: 'Nghị định 52/2024/NĐ-CP', en: 'Decree 52/2024/ND-CP', zh: '第52/2024/ND-CP号议定' }),
        tx({
          vi: 'Nghị định 88/2019/NĐ-CP & 143/2021/NĐ-CP',
          en: 'Decrees 88/2019/ND-CP & 143/2021/ND-CP',
          zh: '第88/2019/ND-CP及143/2021/ND-CP号议定',
        }),
        tx({ vi: 'Điều 206 Bộ luật Hình sự', en: 'Article 206, Penal Code', zh: '刑法典第206条' }),
      ],
    };
  }

  if (input.scenario === 'fraud_rugpull_cyber') {
    let crim = tx({
      vi: 'ĐIỀU 290 BLHS — KHUNG 1: Cải tạo không giam giữ đến 03 năm hoặc phạt tù từ 06 tháng đến 03 năm.',
      en: 'ARTICLE 290 PENAL CODE — BRACKET 1: Non-custodial reform up to 03 years or imprisonment from 06 months to 03 years.',
      zh: '刑法典第290条 — 第1档：最高03年非监禁改造或06个月至03年有期徒刑。',
    });
    if (amtVnd >= 500_000_000) {
      crim = tx({
        vi: 'ĐIỀU 290 BLHS — KHUNG 4 (CAO NHẤT): Chiếm đoạt ≥ 500 triệu đồng → Phạt tù từ 12 năm đến 20 năm (+ phạt tiền bổ sung 20–100 triệu đồng).',
        en: 'ARTICLE 290 PENAL CODE — BRACKET 4 (MAXIMUM): Appropriating ≥ VND 500M → Imprisonment from 12 to 20 years (+ additional fine of VND 20–100M).',
        zh: '刑法典第290条 — 第4档（最高）：侵占≥5亿越南盾 → 判处12年至20年有期徒刑（另并处2,000万–1亿越南盾罚金）。',
      });
    } else if (amtVnd >= 200_000_000) {
      crim = tx({
        vi: 'ĐIỀU 290 BLHS — KHUNG 3: Chiếm đoạt từ 200 triệu đến dưới 500 triệu đồng → Phạt tù từ 07 năm đến 15 năm.',
        en: 'ARTICLE 290 PENAL CODE — BRACKET 3: Appropriating VND 200M to under 500M → Imprisonment from 07 to 15 years.',
        zh: '刑法典第290条 — 第3档：侵占2亿至5亿越南盾以下 → 判处07年至15年有期徒刑。',
      });
    } else if (amtVnd >= 50_000_000) {
      crim = tx({
        vi: 'ĐIỀU 290 BLHS — KHUNG 2: Chiếm đoạt từ 50 triệu đến dưới 200 triệu đồng (hoặc có tổ chức) → Phạt tù từ 02 năm đến 07 năm.',
        en: 'ARTICLE 290 PENAL CODE — BRACKET 2: Appropriating VND 50M to under 200M (or organized) → Imprisonment from 02 to 07 years.',
        zh: '刑法典第290条 — 第2档：侵占5,000万至2亿越南盾以下（或有组织犯罪）→ 判处02年至07年有期徒刑。',
      });
    }
    return {
      severity: 'criminal_danger',
      adminFineRangeText: tx({
        vi: 'Chuyển thẳng truy cứu Trách nhiệm Hình sự',
        en: 'Direct Referral for Criminal Prosecution',
        zh: '直接移交追究刑事责任',
      }),
      adminMinVnd: 0,
      adminMaxVnd: 0,
      remedialMeasures: [
        tx({
          vi: 'Phong tỏa tài khoản ngân hàng, truy vết và thu hồi tài sản số chiếm đoạt (theo Quy chế phối hợp BTC – BCA – NHNN 30/12/2026).',
          en: 'Freeze bank accounts, trace and recover appropriated digital assets (under the MOF – MPS – SBV Coordination Regulation of 30/12/2026).',
          zh: '冻结银行账户、追踪并追缴被侵占的数字资产（依据2026年12月30日财政部–公安部–国家银行联合协作机制）。',
        }),
        tx({
          vi: 'Buộc bồi thường toàn bộ thiệt hại dân sự cho bị hại theo Bộ luật Dân sự & Luật 71/2025/QH15.',
          en: 'Mandatory full civil compensation to victims under the Civil Code & Law 71/2025/QH15.',
          zh: '依据民法典及第71/2025/QH15号法责令向受害人全额民事赔偿。',
        }),
      ],
      criminalExposureText: crim,
      amlFlags,
      citations: [
        tx({ vi: 'Điều 290 Bộ luật Hình sự', en: 'Article 290, Penal Code', zh: '刑法典第290条' }),
        tx({ vi: 'Điều 46 Luật 71/2025/QH15', en: 'Article 46, Law 71/2025/QH15', zh: '第71/2025/QH15号法第46条' }),
        tx({
          vi: 'Quy chế phối hợp 30/12/2026',
          en: 'Inter-Agency Coordination Regulation (30/12/2026)',
          zh: '2026年12月30日三部门联合协作机制',
        }),
      ],
    };
  }

  // money_laundering_crypto
  const mlCrim =
    amtVnd >= 500_000_000
      ? tx({
          vi: 'ĐIỀU 324 BLHS — KHUNG 3 (CAO NHẤT): Tiền/tài sản phạm tội trị giá ≥ 500 triệu đồng → Phạt tù từ 10 năm đến 15 năm (Pháp nhân thương mại có thể bị phạt tiền hàng tỷ đồng hoặc đình chỉ hoạt động).',
          en: 'ARTICLE 324 PENAL CODE — BRACKET 3 (MAXIMUM): Criminal proceeds ≥ VND 500M → Imprisonment from 10 to 15 years (Commercial legal entities face multi-billion VND fines or operational suspension).',
          zh: '刑法典第324条 — 第3档（最高）：涉案犯罪资金/资产≥5亿越南盾 → 判处10年至15年有期徒刑（商业法人可处数十亿越南盾罚金或停业）。',
        })
      : amtVnd >= 100_000_000
        ? tx({
            vi: 'ĐIỀU 324 BLHS — KHUNG 2: Phạm tội có tổ chức / chuyên nghiệp / thủ đoạn tinh vi (mixer, chuỗi ví) → Phạt tù từ 05 năm đến 10 năm.',
            en: 'ARTICLE 324 PENAL CODE — BRACKET 2: Organized / professional / sophisticated methods (mixers, wallet chains) → Imprisonment from 05 to 10 years.',
            zh: '刑法典第324条 — 第2档：有组织/职业化/精密手段（混币器、钱包链）→ 判处05年至10年有期徒刑。',
          })
        : tx({
            vi: 'ĐIỀU 324 BLHS — KHUNG 1: Hành vi rửa tiền → Phạt tù từ 01 năm đến 05 năm (+ phạt tiền bổ sung 20–100 triệu đồng).',
            en: 'ARTICLE 324 PENAL CODE — BRACKET 1: Money laundering offense → Imprisonment from 01 to 05 years (+ additional fine of VND 20–100M).',
            zh: '刑法典第324条 — 第1档：洗钱行为 → 判处01年至05年有期徒刑（另并处2,000万–1亿越南盾罚金）。',
          });

  return {
    severity: 'criminal_danger',
    adminFineRangeText: tx({
      vi: 'Chuyển thẳng truy cứu Trách nhiệm Hình sự',
      en: 'Direct Referral for Criminal Prosecution',
      zh: '直接移交追究刑事责任',
    }),
    adminMinVnd: 0,
    adminMaxVnd: 0,
    remedialMeasures: [
      tx({
        vi: 'Tịch thu một phần hoặc toàn bộ tài sản liên quan đến hành vi rửa tiền.',
        en: 'Confiscation of part or all assets connected to money laundering.',
        zh: '没收与洗钱行为相关的部分或全部资产。',
      }),
      tx({
        vi: 'Đóng băng ngay giao dịch theo 15 dấu hiệu giao dịch đáng ngờ đặc thù tài sản mã hóa.',
        en: 'Immediate transaction freeze under the 15 crypto-specific suspicious transaction indicators.',
        zh: '依据15项加密资产特定可疑交易特征立即冻结交易。',
      }),
    ],
    criminalExposureText: mlCrim,
    amlFlags,
    citations: [
      tx({ vi: 'Điều 324 Bộ luật Hình sự', en: 'Article 324, Penal Code', zh: '刑法典第324条' }),
      tx({ vi: 'Luật PCRT 14/2022/QH15', en: 'AML Law 14/2022/QH15', zh: '第14/2022/QH15号反洗钱法' }),
      tx({ vi: 'Nghị định 19/2023/NĐ-CP', en: 'Decree 19/2023/ND-CP', zh: '第19/2023/ND-CP号议定' }),
    ],
  };
}
