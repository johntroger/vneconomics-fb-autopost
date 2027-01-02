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

  const checks: VaspCriterionCheck[] = [
    {
      id: 'capital',
      label: 'Vốn điều lệ đã góp bằng VNĐ',
      targetText: '≥ 10.000 tỷ đồng',
      actualText: `${cap.toLocaleString('vi-VN')} tỷ đồng`,
      passed: cap >= 10000,
      gapNote:
        cap >= 10000
          ? `Đạt (dư ${(cap - 10000).toLocaleString('vi-VN')} tỷ đồng đệm vốn).`
          : `Thiếu ${(10000 - cap).toLocaleString('vi-VN')} tỷ đồng vốn thực góp.`,
    },
    {
      id: 'corp-share',
      label: 'Tỷ lệ sở hữu của cổ đông Tổ chức (Pháp nhân)',
      targetText: '≥ 65% vốn điều lệ',
      actualText: `${corpPct.toFixed(1)}% (${Math.round((cap * corpPct) / 100).toLocaleString('vi-VN')} tỷ)`,
      passed: corpPct >= 65,
      gapNote:
        corpPct >= 65
          ? 'Đạt chuẩn cơ cấu pháp nhân có lãi 02 năm liền trước.'
          : `Cần tăng tỷ lệ cổ đông pháp nhân thêm ${(65 - corpPct).toFixed(1)} điểm %.`,
    },
    {
      id: 'inst-share',
      label: 'Nhóm Định chế Tài chính / Công nghệ lớn',
      targetText: '> 35% vốn & ≥ 02 định chế',
      actualText: `${instPct.toFixed(1)}% từ ${instCount} định chế`,
      passed: instPct > 35 && instCount >= 2,
      gapNote:
        instPct > 35 && instCount >= 2
          ? 'Đạt yêu cầu Điểm a Khoản 3 Điều 8 NQ 05 (trên 35% từ ít nhất 02 định chế).'
          : instCount < 2
            ? `Cần tối thiểu 02 định chế tham gia (hiện mới có ${instCount}).`
            : `Phải TRÊN 35% vốn điều lệ (hiện tại ${instPct.toFixed(1)}% chưa vượt 35%).`,
    },
    {
      id: 'fol-cap',
      label: 'Trần sở hữu Nhà đầu tư Nước ngoài (FOL)',
      targetText: '≤ 49% vốn điều lệ',
      actualText: `${folPct.toFixed(1)}% (${Math.round((cap * folPct) / 100).toLocaleString('vi-VN')} tỷ)`,
      passed: folPct <= 49,
      gapNote:
        folPct <= 49
          ? `Đạt (khối nội nắm ${(100 - folPct).toFixed(1)}% quyền chi phối).`
          : `Vượt trần sở hữu nước ngoài ${(folPct - 49).toFixed(1)} điểm % — hồ sơ sẽ bị từ chối.`,
    },
    {
      id: 'infosec-level',
      label: 'Cấp độ An toàn hệ thống thông tin',
      targetText: '≥ Cấp độ 4 (thang 5 cấp)',
      actualText: `Cấp độ ${secLvl} / 5`,
      passed: secLvl >= 4,
      gapNote:
        secLvl >= 4
          ? 'Đạt chuẩn thẩm định an ninh mạng trọng yếu (Cục A05 - Bộ Công an).'
          : `Chưa đạt: phải nâng cấp hạ tầng lưu ký ví lạnh & bảo mật lên tối thiểu Cấp độ 4.`,
    },
    {
      id: 'it-staff',
      label: 'Nhân sự CNTT có chứng chỉ An toàn thông tin',
      targetText: '≥ 10 nhân sự (Điểm c K5 Đ8)',
      actualText: `${itStaff} nhân sự`,
      passed: itStaff >= 10,
      gapNote:
        itStaff >= 10
          ? 'Đủ nhân sự vận hành bảo mật theo Luật ATTT mạng.'
          : `Thiếu ${10 - itStaff} nhân sự có văn bằng/chứng chỉ ATTT mạng.`,
    },
    {
      id: 'sec-staff',
      label: 'Nhân sự có chứng chỉ Hành nghề Chứng khoán',
      targetText: '≥ 10 nhân sự (Điểm c K5 Đ8)',
      actualText: `${secStaff} nhân sự`,
      passed: secStaff >= 10,
      gapNote:
        secStaff >= 10
          ? 'Đủ nhân sự nghiệp vụ vận hành thị trường giao dịch.'
          : `Thiếu ${10 - secStaff} nhân sự có chứng chỉ hành nghề chứng khoán.`,
    },
    {
      id: 'ceo-exp',
      label: 'Kinh nghiệm quản lý của Tổng Giám đốc (CEO)',
      targetText: '≥ 02 năm quản lý TC/NH/CN',
      actualText: `${ceoYrs} năm`,
      passed: ceoYrs >= 2,
      gapNote:
        ceoYrs >= 2
          ? 'Đạt tiêu chuẩn năng lực điều hành.'
          : `CEO thiếu ${(2 - ceoYrs).toFixed(1)} năm kinh nghiệm quản lý chuyên ngành.`,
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

  const taxDiff = Math.abs(retailTaxVnd - enterpriseTaxVnd).toLocaleString('vi-VN');
  const insightText =
    netProfitBeforeTaxVnd <= 0
      ? `Khi giao dịch lỗ hoặc chưa bù đủ phí sàn, Cá nhân vẫn bị khấu trừ ${retailTaxVnd.toLocaleString('vi-VN')} đ (0,1% doanh thu bán qua ${turns} vòng), trong khi Doanh nghiệp nội địa nộp 0 đ thuế TNDN.`
      : recommendedModel === 'retail_01_pct'
        ? `Với biên lợi nhuận tốt trên mỗi vòng giao dịch, cơ chế Cá nhân 0,1%/lần bán giúp tiết kiệm ${taxDiff} đ tiền thuế so với mức 20% TNDN của Doanh nghiệp nội địa.`
        : recommendedModel === 'enterprise_20_pct'
          ? `Do tần suất quay vòng cao (${turns} vòng/năm) với biên lợi nhuận mỏng (< 0,5% doanh thu/lệnh), thuế doanh thu 0,1% của Cá nhân cộng dồn cao hơn thuế 20% lợi nhuận của Doanh nghiệp ${taxDiff} đ.`
          : 'Nghĩa vụ thuế của hai mô hình đang ở đúng ngưỡng cân bằng toán học (biên lãi ròng ~0,5% trên doanh thu bán).';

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

  const amlFlags = [
    {
      code: 'CTR-400M',
      triggered: amtM >= 400,
      thresholdText: '≥ 400 triệu đồng (QĐ 11/2023/QĐ-TTg)',
      detail:
        amtM >= 400
          ? `Kích hoạt báo cáo Giao dịch giá trị lớn (${amtM.toLocaleString('vi-VN')} triệu đ ≥ 400 triệu đ) gửi Cục PCRT (NHNN).`
          : 'Chưa chạm ngưỡng 400 triệu đồng báo cáo giao dịch giá trị lớn (lưu ý: cố tình chia nhỏ lệnh để né 400tr sẽ dính dấu hiệu đáng ngờ STR).',
    },
    {
      code: 'EFT-DOM-500M',
      triggered: input.transferChannel === 'domestic_bank' && amtM >= 500,
      thresholdText: '≥ 500 triệu đồng chuyển tiền ĐT nội địa (TT 09/2023/TT-NHNN)',
      detail:
        input.transferChannel === 'domestic_bank' && amtM >= 500
          ? `Kích hoạt báo cáo Chuyển tiền điện tử nội địa (${amtM.toLocaleString('vi-VN')} triệu đ ≥ 500 triệu đ).`
          : 'Không vượt ngưỡng báo cáo chuyển tiền điện tử nội địa 500 triệu đồng.',
    },
    {
      code: 'EFT-INTL-1000USD',
      triggered: input.transferChannel === 'cross_border_wire' && amtM >= usd1000ThresholdMillionVnd,
      thresholdText: '≥ 1.000 USD chuyển tiền ĐT quốc tế / Travel Rule (TT 09/2023/TT-NHNN)',
      detail:
        input.transferChannel === 'cross_border_wire' && amtM >= usd1000ThresholdMillionVnd
          ? `Kích hoạt báo cáo Chuyển tiền điện tử quốc tế & Travel Rule (≥ 1.000 USD ~ 25,5 triệu đ).`
          : 'Dưới ngưỡng 1.000 USD chuyển tiền điện tử quốc tế.',
    },
  ];

  if (input.scenario === 'compliant_licensed_trade') {
    return {
      severity: 'safe',
      adminFineRangeText: '0 đ (Tuân thủ đúng pháp luật)',
      adminMinVnd: 0,
      adminMaxVnd: 0,
      remedialMeasures: [
        'Sàn cấp phép tự động khấu trừ thuế 0,1%/lần bán (đối với cá nhân/tổ chức NN) theo Thông tư 41/2026/TT-BTC.',
        'Lưu giữ sao kê giao dịch và chứng từ nguồn tiền hợp pháp (đặc biệt khi giao dịch ≥ 400 triệu đồng).',
      ],
      criminalExposureText: null,
      amlFlags,
      citations: ['Luật 71/2025/QH15', 'Nghị quyết 05/2025/NQ-CP', 'Thông tư 32 & 41/2026/TT-BTC'],
    };
  }

  if (input.scenario === 'offshore_unlicensed_trade') {
    // Khung trực tiếp cho NĐT trong nước: 30-50tr (cá nhân); nếu tổ chức vi phạm gấp đôi = 60-100tr
    const min = isInd ? 30_000_000 : 60_000_000;
    const max = isInd ? 50_000_000 : 100_000_000;
    return {
      severity: 'admin_warning',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        'Buộc chấm dứt hành vi giao dịch qua tổ chức chưa được Bộ Tài chính cấp phép.',
        'Buộc nộp lại số lợi bất hợp pháp (nếu có) và thực hiện đầy đủ nghĩa vụ thuế truy thu.',
      ],
      criminalExposureText: null,
      amlFlags,
      citations: ['Nghị định 284/2026/NĐ-CP (hiệu lực 01/09/2026)'],
    };
  }

  if (input.scenario === 'foreign_only_token_trade') {
    // NĐT cá nhân trong nước phạt 70-100tr (trần cá nhân 100tr); tổ chức 140-200tr
    const min = isInd ? 70_000_000 : 140_000_000;
    const max = isInd ? 100_000_000 : 200_000_000;
    return {
      severity: 'admin_severe',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        'Đình chỉ hoạt động giao dịch tài sản mã hóa có thời hạn (01 – 03 tháng).',
        'Buộc nộp lại số lợi bất hợp pháp có được từ giao dịch tài sản không được phép.',
      ],
      criminalExposureText: null,
      amlFlags,
      citations: ['Nghị định 284/2026/NĐ-CP', 'Nghị quyết 05/2025/NQ-CP'],
    };
  }

  if (input.scenario === 'vasp_missing_kyc') {
    const min = Math.round(50_000_000 * orgScale);
    const max = Math.round(70_000_000 * orgScale);
    return {
      severity: 'admin_warning',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        'Buộc hoàn tất xác minh danh tính khách hàng (KYC/CDD) và báo cáo khắc phục theo Luật PCRT.',
        'Có thể bị xử phạt đồng thời về vi phạm quy định Phòng, chống rửa tiền nếu bỏ lọt giao dịch đáng ngờ.',
      ],
      criminalExposureText: null,
      amlFlags,
      citations: ['Nghị định 284/2026/NĐ-CP', 'Luật PCRT 14/2022/QH15'],
    };
  }

  if (input.scenario === 'vasp_late_disclosure_7d') {
    const min = Math.round(70_000_000 * orgScale);
    const max = Math.round(150_000_000 * orgScale);
    return {
      severity: 'admin_severe',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        '70–100 triệu đ (tổ chức) nếu không công bố ngày chính thức hoạt động trong vòng 07 ngày làm việc sau khi cấp phép.',
        '100–150 triệu đ (tổ chức) nếu cung cấp thông tin sai lệch, không đầy đủ cho cơ quan quản lý hoặc nhà đầu tư; buộc cải chính thông tin.',
      ],
      criminalExposureText: null,
      amlFlags,
      citations: ['Nghị định 284/2026/NĐ-CP', 'Khoản 3 Điều 6 Nghị quyết 05/2025/NQ-CP'],
    };
  }

  if (input.scenario === 'unlicensed_exchange_or_issuance' || input.scenario === 'account_data_breach_sale') {
    const isUnlicensed = input.scenario === 'unlicensed_exchange_or_issuance';
    // Điều 7 khoản 4 NĐ 284/2026: cung cấp dịch vụ hoặc quảng cáo không phép phạt 180-200tr (tổ chức) / 90-100tr (cá nhân)
    // Điều 11 NĐ 284/2026: mua bán/công khai trái phép dữ liệu tài khoản phạt 150-200tr (tổ chức) / 75-100tr (cá nhân)
    const min = Math.round((isUnlicensed ? 180_000_000 : 150_000_000) * orgScale);
    const max = Math.round(200_000_000 * orgScale);
    return {
      severity: 'admin_severe',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng (Khung tối đa NĐ 284)`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures:
        isUnlicensed
          ? [
              'Tịch thu tang vật, phương tiện vi phạm; buộc gỡ bỏ website, phần mềm, hệ thống giao dịch trái phép (Điều 7 khoản 5–6 NĐ 284/2026/NĐ-CP).',
              'Nếu chào bán/phát hành trái phép: phạt 150–200 triệu đ (tổ chức), đình chỉ 06–12 tháng, buộc hủy đợt chào bán & hoàn trả toàn bộ tiền cho nhà đầu tư (Điều 6 NĐ 284/2026/NĐ-CP).',
              'Lưu ý: Quảng cáo, tiếp thị liên quan đến tài sản mã hóa khi chưa có giấy phép cũng bị phạt 180–200 triệu đ (tổ chức) / 90–100 triệu đ (cá nhân) theo Điểm b Khoản 4 Điều 7 NĐ 284/2026/NĐ-CP.',
            ]
          : [
              'Đình chỉ hoạt động giao dịch tài sản mã hóa từ 01 – 03 tháng (Điều 11 khoản 2 NĐ 284/2026/NĐ-CP).',
              'Buộc nộp lại toàn bộ số lợi bất hợp pháp có được từ hành vi vi phạm (Điều 11 khoản 3 NĐ 284/2026/NĐ-CP).',
            ],
      criminalExposureText:
        isUnlicensed && amtM >= 50
          ? 'CẢNH BÁO HÌNH SỰ: Nếu việc phát hành token / mở sàn không phép đi kèm gian dối chiếm đoạt tiền của nhà đầu tư hoặc mô hình đa cấp trái phép, hồ sơ sẽ bị chuyển cơ quan điều tra theo Điều 290 hoặc Điều 217a Bộ luật Hình sự (khung phạt tới 20 năm tù).'
          : 'Nếu xâm phạm trái phép mạng máy tính hoặc mua bán dữ liệu cá nhân quy mô lớn, có thể bị truy cứu theo Điều 288 / Điều 289 Bộ luật Hình sự.',
      amlFlags,
      citations: ['Điều 6, Điều 7 & Điều 11 Nghị định 284/2026/NĐ-CP', 'Bộ luật Hình sự 2015 (sửa đổi 2017)'],
    };
  }

  if (input.scenario === 'crypto_payment_goods') {
    let crim: string | null = null;
    if (amtVnd >= 3_000_000_000) {
      crim = 'ĐIỀU 206 BLHS — KHUNG 4: Gây thiệt hại ≥ 3 tỷ đồng → Phạt tù từ 12 năm đến 20 năm.';
    } else if (amtVnd >= 1_000_000_000) {
      crim = 'ĐIỀU 206 BLHS — KHUNG 3: Gây thiệt hại từ 1 tỷ đến dưới 3 tỷ đồng → Phạt tù từ 07 năm đến 12 năm.';
    } else if (amtVnd >= 300_000_000) {
      crim = 'ĐIỀU 206 BLHS — KHUNG 2: Gây thiệt hại từ 300 triệu đến dưới 1 tỷ đồng → Phạt tù từ 03 năm đến 07 năm.';
    } else if (amtVnd >= 100_000_000) {
      crim =
        'ĐIỀU 206 BLHS — KHUNG 1: Gây thiệt hại từ 100 triệu đến dưới 300 triệu đồng → Phạt tiền 50–300 triệu đồng hoặc phạt tù từ 06 tháng đến 03 năm.';
    } else {
      crim =
        'Chưa chạm ngưỡng thiệt hại 100 triệu đồng của Điều 206 BLHS, nhưng hợp đồng thanh toán bằng crypto bị vô hiệu dân sự và bị xử phạt hành chính nghiêm khắc về thanh toán không hợp pháp.';
    }
    const min = isInd ? 50_000_000 : 100_000_000;
    const max = isInd ? 100_000_000 : 200_000_000;
    return {
      severity: amtVnd >= 100_000_000 ? 'criminal_danger' : 'admin_severe',
      adminFineRangeText: `${(min / 1e6).toFixed(0)} – ${(max / 1e6).toFixed(0)} triệu đồng (NĐ 88/2019 & 143/2021)`,
      adminMinVnd: min,
      adminMaxVnd: max,
      remedialMeasures: [
        'Giao dịch thanh toán hàng hóa/dịch vụ bằng tài sản mã hóa có nguy cơ bị tuyên vô hiệu do vi phạm điều cấm của luật.',
        'Tịch thu phương tiện vi phạm, buộc nộp lại số lợi bất hợp pháp.',
      ],
      criminalExposureText: crim,
      amlFlags,
      citations: ['Nghị định 52/2024/NĐ-CP', 'Nghị định 88/2019/NĐ-CP & 143/2021/NĐ-CP', 'Điều 206 Bộ luật Hình sự'],
    };
  }

  if (input.scenario === 'fraud_rugpull_cyber') {
    let crim = 'ĐIỀU 290 BLHS — KHUNG 1: Cải tạo không giam giữ đến 03 năm hoặc phạt tù từ 06 tháng đến 03 năm.';
    if (amtVnd >= 500_000_000) {
      crim = 'ĐIỀU 290 BLHS — KHUNG 4 (CAO NHẤT): Chiếm đoạt ≥ 500 triệu đồng → Phạt tù từ 12 năm đến 20 năm (+ phạt tiền bổ sung 20–100 triệu đồng).';
    } else if (amtVnd >= 200_000_000) {
      crim = 'ĐIỀU 290 BLHS — KHUNG 3: Chiếm đoạt từ 200 triệu đến dưới 500 triệu đồng → Phạt tù từ 07 năm đến 15 năm.';
    } else if (amtVnd >= 50_000_000) {
      crim = 'ĐIỀU 290 BLHS — KHUNG 2: Chiếm đoạt từ 50 triệu đến dưới 200 triệu đồng (hoặc có tổ chức) → Phạt tù từ 02 năm đến 07 năm.';
    }
    return {
      severity: 'criminal_danger',
      adminFineRangeText: 'Chuyển thẳng truy cứu Trách nhiệm Hình sự',
      adminMinVnd: 0,
      adminMaxVnd: 0,
      remedialMeasures: [
        'Phong tỏa tài khoản ngân hàng, truy vết và thu hồi tài sản số chiếm đoạt (theo Quy chế phối hợp BTC – BCA – NHNN 30/12/2026).',
        'Buộc bồi thường toàn bộ thiệt hại dân sự cho bị hại theo Bộ luật Dân sự & Luật 71/2025/QH15.',
      ],
      criminalExposureText: crim,
      amlFlags,
      citations: ['Điều 290 Bộ luật Hình sự', 'Điều 46 Luật 71/2025/QH15', 'Quy chế phối hợp 30/12/2026'],
    };
  }

  // money_laundering_crypto
  const mlCrim =
    amtVnd >= 500_000_000
      ? 'ĐIỀU 324 BLHS — KHUNG 3 (CAO NHẤT): Tiền/tài sản phạm tội trị giá ≥ 500 triệu đồng → Phạt tù từ 10 năm đến 15 năm (Pháp nhân thương mại có thể bị phạt tiền hàng tỷ đồng hoặc đình chỉ hoạt động).'
      : amtVnd >= 100_000_000
        ? 'ĐIỀU 324 BLHS — KHUNG 2: Phạm tội có tổ chức / chuyên nghiệp / thủ đoạn tinh vi (mixer, chuỗi ví) → Phạt tù từ 05 năm đến 10 năm.'
        : 'ĐIỀU 324 BLHS — KHUNG 1: Hành vi rửa tiền → Phạt tù từ 01 năm đến 05 năm (+ phạt tiền bổ sung 20–100 triệu đồng).';

  return {
    severity: 'criminal_danger',
    adminFineRangeText: 'Chuyển thẳng truy cứu Trách nhiệm Hình sự',
    adminMinVnd: 0,
    adminMaxVnd: 0,
    remedialMeasures: [
      'Tịch thu một phần hoặc toàn bộ tài sản liên quan đến hành vi rửa tiền.',
      'Đóng băng ngay giao dịch theo 15 dấu hiệu giao dịch đáng ngờ đặc thù tài sản mã hóa.',
    ],
    criminalExposureText: mlCrim,
    amlFlags,
    citations: ['Điều 324 Bộ luật Hình sự', 'Luật PCRT 14/2022/QH15', 'Nghị định 19/2023/NĐ-CP'],
  };
}
