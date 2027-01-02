import { tx } from '../../core/i18n/i18nService.ts';

export type LegalDocLevel =
  | 'law'
  | 'na_resolution'
  | 'gov_resolution'
  | 'decree'
  | 'circular'
  | 'inter_agency';

export type LegalDocStatus = 'effective' | 'pilot' | 'amended';

export type LegalTopicTag =
  | 'definition'
  | 'exchange_pilot'
  | 'tax_accounting'
  | 'sanctions'
  | 'aml_kyc'
  | 'payment_banking'
  | 'ifc_sandbox';

export interface LegalDocument {
  id: string;
  code: string;
  shortTitle: string;
  fullTitle: string;
  issuer: string;
  level: LegalDocLevel;
  issuedDate: string;
  effectiveDate: string;
  status: LegalDocStatus;
  statusNote: string;
  topics: LegalTopicTag[];
  keyArticles: string[];
  summary: string;
  deepAnalysis: string[];
  affectedEntities: string[];
  complianceChecklist: string[];
  referenceUrl: string;
  downloadUrl?: string;
  formsZipUrl?: string;
  formsLabel?: string;
}

export interface LegalAnalysisTheme {
  id: string;
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  accentColor: string;
  legalBasis: string[];
  executiveSummary: string;
  keyFindings: Array<{
    heading: string;
    detail: string;
    citation: string;
  }>;
  gapsAndRisks: string[];
  recommendations: string[];
}

export interface LegalTimelineMilestone {
  period: string;
  date: string;
  title: string;
  docCode: string;
  phase: 'foundation' | 'legalization' | 'pilot_launch' | 'enforcement';
  significance: string;
}

export interface ComplianceProfile {
  id: 'retail_vn' | 'enterprise_vn' | 'vasp_issuer' | 'foreign_investor';
  label: string;
  subtitle: string;
  accentColor: string;
  allowed: string[];
  prohibitedOrRestricted: string[];
  taxObligation: string;
  keyPenalties: string;
  legalRefs: string[];
}

export interface LegalFaqItem {
  id: string;
  question: string;
  answer: string;
  citations: string[];
}

export const LEGAL_LAST_UPDATED = '01/2027';

export const LEGAL_LEVEL_META: Record<LegalDocLevel, { label: string; color: string }> = {
  law: { label: 'Luật của Quốc hội', color: '#B91C1C' },
  na_resolution: { label: 'Nghị quyết Quốc hội', color: '#991B1B' },
  gov_resolution: { label: 'Nghị quyết Chính phủ', color: '#1D4ED8' },
  decree: { label: 'Nghị định Chính phủ', color: '#0F766E' },
  circular: { label: 'Thông tư Bộ ngành', color: '#7C3AED' },
  inter_agency: { label: 'Quy chế Liên ngành', color: '#B45309' },
};

export const LEGAL_TOPIC_META: Record<LegalTopicTag, { label: string; color: string }> = {
  definition: { label: 'Định danh & Quyền tài sản', color: '#1D4ED8' },
  exchange_pilot: { label: 'Thí điểm Sàn & Lưu ký', color: '#0F766E' },
  tax_accounting: { label: 'Thuế & Kế toán', color: '#7C3AED' },
  sanctions: { label: 'Xử phạt & Hình sự', color: '#DC2626' },
  aml_kyc: { label: 'PCRT (AML/KYC) & FATF', color: '#D97706' },
  payment_banking: { label: 'Thanh toán & Ngân hàng', color: '#0284C7' },
  ifc_sandbox: { label: 'TT Tài chính QT & Sandbox', color: '#059669' },
};

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: 'luat-71-2025-qh15',
    code: 'Luật số 71/2025/QH15',
    shortTitle: 'Luật Công nghiệp công nghệ số',
    fullTitle: 'Luật Công nghiệp công nghệ số năm 2025 (Luật hóa khái niệm và phân loại Tài sản số)',
    issuer: 'Quốc hội khóa XV',
    level: 'law',
    issuedDate: '14/06/2025',
    effectiveDate: '01/01/2026',
    status: 'effective',
    statusNote: 'Đang có hiệu lực thi hành toàn quốc',
    topics: ['definition', 'ifc_sandbox'],
    keyArticles: [
      'Điều 46: Định nghĩa Tài sản số là tài sản theo Bộ luật Dân sự, thể hiện dưới dạng dữ liệu số, được tạo lập, phát hành, lưu trữ, chuyển giao và xác thực bằng công nghệ số.',
      'Điều 47: Phân loại Tài sản số gồm 3 nhóm: (1) Tài sản ảo trên môi trường điện tử, (2) Tài sản mã hóa dùng công nghệ mã hóa/blockchain để xác thực, và (3) Tài sản số khác.',
      'Loại trừ rạch ròi: Tài sản ảo và tài sản mã hóa không bao gồm chứng khoán, các dạng số của tiền pháp định và tài sản tài chính truyền thống theo pháp luật chuyên ngành.',
    ],
    summary:
      'Đạo luật đầu tiên trong lịch sử lập pháp Việt Nam chính thức thừa nhận "Tài sản số" là một loại tài sản hợp pháp theo Bộ luật Dân sự, chấm dứt hơn một thập kỷ khoảng trống pháp lý đối với tài sản ảo và tài sản mã hóa.',
    deepAnalysis: [
      'Luật 71/2025/QH15 tạo ra "mỏ neo dân sự" tối quan trọng: khi tài sản số được công nhận là tài sản theo Bộ luật Dân sự, quyền sở hữu, quyền chuyển nhượng, thừa kế, góp vốn và bảo vệ trước tòa án khi xảy ra tranh chấp hoặc bị chiếm đoạt lần đầu tiên có cơ sở luật định rõ ràng.',
      'Cấu trúc phân loại 3 tầng tại Điều 47 (Tài sản ảo — Tài sản mã hóa — Tài sản số khác) giúp tách bạch vật phẩm trong game/điểm thưởng (tài sản ảo) với crypto/token chạy trên blockchain (tài sản mã hóa), đồng thời tránh chồng lấn thẩm quyền quản lý với Luật Chứng khoán và Luật Ngân hàng Nhà nước.',
      'Luật trao thẩm quyền cho Chính phủ quy định chi tiết về quyền, nghĩa vụ, quản lý rủi ro, an toàn thông tin và cơ chế thử nghiệm có kiểm soát (sandbox), làm cơ sở trực tiếp cho Nghị định 353/2025/NĐ-CP và hệ thống văn bản thí điểm thị trường tài sản mã hóa.',
    ],
    affectedEntities: [
      'Cá nhân, tổ chức sở hữu và giao dịch tài sản số tại Việt Nam',
      'Doanh nghiệp công nghệ số, blockchain, Web3, AI',
      'Cơ quan tư pháp, thuế và quản lý thị trường tài chính',
    ],
    complianceChecklist: [
      'Phân loại đúng bản chất tài sản đang nắm giữ hoặc phát hành (tài sản mã hóa vs chứng khoán số hóa vs tài sản ảo).',
      'Lưu giữ chứng từ xác thực quyền sở hữu hợp pháp trên môi trường điện tử để được bảo vệ theo Bộ luật Dân sự.',
      'Không đánh đồng tài sản mã hóa với tiền pháp định hoặc chứng khoán khi công bố thông tin.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'nq-05-2025-nq-cp',
    code: 'Nghị quyết số 05/2025/NQ-CP',
    shortTitle: 'Thí điểm thị trường Tài sản mã hóa (5 năm)',
    fullTitle: 'Nghị quyết của Chính phủ về việc triển khai thí điểm thị trường tài sản mã hóa tại Việt Nam',
    issuer: 'Chính phủ',
    level: 'gov_resolution',
    issuedDate: '09/09/2025',
    effectiveDate: '09/09/2025',
    status: 'pilot',
    statusNote: 'Thí điểm 5 năm (09/2025 – 09/2030); bắt đầu vận hành thực tế từ đầu năm 2027',
    topics: ['exchange_pilot', 'definition', 'aml_kyc'],
    keyArticles: [
      'Thời hạn thí điểm 05 năm (từ 09/09/2025) dưới sự quản lý trực tiếp của Bộ Tài chính phối hợp với Bộ Công an và Ngân hàng Nhà nước.',
      'Điều kiện vốn & cơ cấu cổ đông của VASP: Vốn điều lệ thực góp tối thiểu 10.000 tỷ đồng (VNĐ); tối thiểu 65% vốn thuộc cổ đông là tổ chức (kinh doanh có lãi 02 năm liền trước, BCTC kiểm toán chấp thuận toàn phần); trong đó ít nhất 35% vốn do tối thiểu 02 định chế tài chính/công nghệ nắm giữ; trần sở hữu nước ngoài tối đa 49%.',
      'Điều kiện hạ tầng & nhân sự (Điểm c Khoản 5 Điều 8): Hệ thống CNTT đạt chuẩn An toàn thông tin Cấp độ 4 (thang 5 cấp); tối thiểu 10 nhân sự công nghệ có văn bằng/chứng chỉ ATTT mạng và tối thiểu 10 nhân sự nghiệp vụ có chứng chỉ hành nghề chứng khoán; Tổng giám đốc tối thiểu 02 năm kinh nghiệm quản lý.',
      'Phát hành & Lưu ký (Khoản 3 Điều 6): Tài sản mã hóa phát hành phải dựa trên tài sản cơ sở là tài sản thực (không gồm chứng khoán, tiền pháp định); công bố Bản cáo bạch (Mẫu số 01) trước tối thiểu 15 ngày; tách biệt hoàn toàn hệ thống giao dịch – lưu ký và lưu trữ phần lớn tài sản khách hàng trên ví lạnh (cold wallet) đa chữ ký.',
    ],
    summary:
      'Văn bản trung tâm đưa thị trường giao dịch tài sản mã hóa từ "vùng xám" ra ánh sáng với mô hình quản lý thận trọng, ngưỡng vốn và an ninh mạng cực cao; cuối tháng 12/2026 UBCKNN đã cấp phép sàn đầu tiên (SCEX).',
    deepAnalysis: [
      'Ngưỡng vốn điều lệ tối thiểu 10.000 tỷ đồng cho thấy định hướng chính sách rất rõ của Việt Nam: chỉ cho phép các định chế tài chính/công nghệ có tiềm lực vốn cực mạnh, năng lực quản trị rủi ro và khả năng bồi thường thiệt hại tham gia vận hành sàn giao dịch trong giai đoạn thí điểm.',
      'Yêu cầu tách bạch hệ thống giao dịch – lưu ký và bắt buộc dùng ví lạnh đa chữ ký trực tiếp khắc phục bài học sụp đổ của các sàn tập trung quốc tế (như FTX) do trộn lẫn tài sản khách hàng và tự doanh.',
      'Với việc cấp phép cho Công ty CP Sàn Giao dịch Tài sản mã hóa Sacom (SCEX) cuối tháng 12/2026, năm 2027 là năm bản lề kiểm chứng thực tế thanh khoản, cơ chế chuyển dịch dòng tiền của nhà đầu tư Việt Nam từ sàn quốc tế về sàn nội địa được cấp phép.',
    ],
    affectedEntities: [
      'Tổ chức xin cấp phép vận hành sàn giao dịch & lưu ký tài sản mã hóa',
      'Tổ chức phát hành tài sản mã hóa trong khuôn khổ thí điểm',
      'Nhà đầu tư cá nhân và tổ chức (trong nước & nước ngoài) giao dịch tại Việt Nam',
    ],
    complianceChecklist: [
      'Nhà đầu tư trong nước chỉ giao dịch tài sản mã hóa thông qua tổ chức cung cấp dịch vụ được Bộ Tài chính cấp phép.',
      'Sàn giao dịch phải duy trì tách biệt tuyệt đối tài sản lưu ký của khách hàng với tài sản tự doanh.',
      'Hoàn tất thẩm định an ninh hệ thống thông tin và quy trình lưu ký ví lạnh đa chữ ký trước khi vận hành.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'tt-32-2026-tt-btc',
    code: 'Thông tư số 32/2026/TT-BTC',
    shortTitle: 'Chính sách Thuế đối với Tài sản mã hóa',
    fullTitle: 'Thông tư hướng dẫn về thuế GTGT, thuế TNDN và thuế TNCN đối với giao dịch, chuyển nhượng và kinh doanh tài sản mã hóa trong giai đoạn thí điểm',
    issuer: 'Bộ Tài chính',
    level: 'circular',
    issuedDate: '27/03/2026',
    effectiveDate: '27/03/2026',
    status: 'effective',
    statusNote: 'Áp dụng đồng bộ cùng Thông tư 41/2026/TT-BTC về kê khai, khấu trừ thuế',
    topics: ['tax_accounting', 'exchange_pilot'],
    keyArticles: [
      'Thuế GTGT: Hoạt động chuyển nhượng và kinh doanh tài sản mã hóa thuộc đối tượng KHÔNG chịu thuế GTGT (dịch vụ phụ trợ thu phí của sàn vẫn chịu thuế GTGT theo quy định chung).',
      'Thuế TNCN (Cá nhân cư trú & không cư trú): Áp dụng thuế suất 0,1% trên giá trị chuyển nhượng từng lần giao dịch (tương đồng cơ chế chuyển nhượng chứng khoán).',
      'Thuế TNDN: Tổ chức nước ngoài chịu 0,1% trên doanh thu chuyển nhượng từng lần; Doanh nghiệp trong nước chịu thuế suất phổ thông 20% trên thu nhập chịu thuế (giá bán trừ giá mua và chi phí hợp lý).',
    ],
    summary:
      'Bịt kín khoảng trống về nghĩa vụ tài chính với ngân sách nhà nước: thiết lập cơ chế thuế đơn giản 0,1%/lần chuyển nhượng cho cá nhân và tổ chức nước ngoài, 20% trên lợi nhuận ròng cho doanh nghiệp nội địa, và miễn GTGT cho giao dịch tài sản mã hóa.',
    deepAnalysis: [
      'Áp dụng cơ chế 0,1% trên giá trị chuyển nhượng cho cá nhân (thay vì tính thuế trên chênh lệch lãi/lỗ từng năm) là lựa chọn thực tế cao về quản trị thuế: dễ khấu trừ tự động tại nguồn, tránh tranh chấp xác định giá vốn lịch sử của tài sản mã hóa đã nắm giữ nhiều năm.',
      'Tuy nhiên, dưới góc độ kinh tế học tài chính, thuế suất 0,1% theo doanh thu giao dịch có tác động lớn hơn lên nhóm nhà giao dịch tần suất cao (high-frequency / day traders) so với nhà đầu tư nắm giữ dài hạn (HODL), kể cả khi giao dịch bị lỗ.',
      'Điểm đáng chú ý với doanh nghiệp Việt Nam là sự khác biệt cơ chế: doanh nghiệp nội địa nộp 20% trên thu nhập chịu thuế (được khấu trừ giá vốn và chi phí hợp lệ), đòi hỏi hệ thống hạch toán theo Thông tư 15/2026/TT-BTC phải chứng minh đầy đủ giá gốc và chi phí giao dịch.',
    ],
    affectedEntities: [
      'Nhà đầu tư cá nhân (cư trú & không cư trú)',
      'Doanh nghiệp Việt Nam đầu tư/kinh doanh tài sản mã hóa',
      'Quỹ và tổ chức nước ngoài giao dịch qua sàn cấp phép tại VN',
      'Sàn giao dịch tài sản mã hóa (đơn vị khấu trừ, nộp thay)',
    ],
    complianceChecklist: [
      'Theo dõi chứng từ khấu trừ thuế 0,1% do sàn cấp phép thực hiện theo Thông tư 41/2026/TT-BTC.',
      'Doanh nghiệp nội địa lưu trữ đầy đủ sao kê giao dịch, giá mua bình quân/FIFO và phí sàn để tính đúng thu nhập chịu thuế 20%.',
      'Phân tách doanh thu phí dịch vụ chịu thuế GTGT với hoạt động chuyển nhượng tài sản mã hóa không chịu thuế GTGT.',
    ],
    referenceUrl: 'https://mof.gov.vn/',
    downloadUrl: '/vbpl/thong-tu-32-2026-tt-btc-thue-tai-san-ma-hoa.docx',
  },
  {
    id: 'tt-41-2026-tt-btc',
    code: 'Thông tư số 41/2026/TT-BTC',
    shortTitle: 'Kê khai, Khấu trừ, Nộp & Quyết toán Thuế Tài sản mã hóa',
    fullTitle: 'Thông tư hướng dẫn việc kê khai, khấu trừ, nộp thuế, quyết toán thuế trên thị trường tài sản mã hóa',
    issuer: 'Bộ Tài chính',
    level: 'circular',
    issuedDate: '06/04/2026',
    effectiveDate: '06/04/2026',
    status: 'effective',
    statusNote: 'Áp dụng đồng bộ cùng Thông tư 32/2026/TT-BTC; kèm 3 biểu mẫu chuẩn (01/TSMH, 01-1/BK-TSMH, 01/CTKT-TSMH)',
    topics: ['tax_accounting', 'exchange_pilot'],
    keyArticles: [
      'Điều 3 khoản 2: Doanh nghiệp nội địa & VASP tạm nộp thuế TNDN hàng quý; nộp hồ sơ quyết toán thuế năm bằng phương thức điện tử chậm nhất là ngày cuối cùng của tháng thứ 3 kể từ ngày kết thúc năm dương lịch/năm tài chính.',
      'Điều 4 khoản 1–3: VASP khấu trừ thuế 0,1% đối với cá nhân và tổ chức nước ngoài ngay tại thời điểm xác nhận giao dịch chuyển nhượng thành công; kê khai theo tháng theo Mẫu số 01/TSMH & Bảng kê chi tiết 01-1/BK-TSMH (xuất định dạng XML có mã tài sản, địa chỉ smart contract, UBO).',
      'Điều 4 khoản 3 điểm c: Hạn nộp hồ sơ khai thuế và nộp số thuế đã khấu trừ chậm nhất là ngày thứ 20 của tháng tiếp theo tháng phát sinh nghĩa vụ thuế.',
      'Điều 5 khoản 3: VASP cấp Chứng từ khấu trừ thuế điện tử theo năm theo Mẫu số 01/CTKT-TSMH cho nhà đầu tư.',
    ],
    summary:
      'Chuẩn hóa toàn bộ quy trình hành chính thuế điện tử cho thị trường tài sản mã hóa: ấn định hạn nộp ngày 20 hàng tháng cho VASP khấu trừ thay, hạn quyết toán năm cuối tháng thứ 3 cho doanh nghiệp và cấp chứng từ điện tử năm cho cá nhân.',
    deepAnalysis: [
      'Bảng kê 01-1/BK-TSMH yêu cầu VASP ghi nhận đầy đủ cả Mã tài sản (BTC, ETH, USDT...), Địa chỉ hợp đồng thông minh (smart contract address), thời điểm giao dịch và thông tin Cá nhân kiểm soát thực tế (UBO) của tổ chức nước ngoài, kết xuất định dạng XML để đối soát trực tiếp với cơ quan thuế.',
      'Với nhà đầu tư cá nhân, quy định tại Điều 4 và Điều 5 giúp đơn giản hóa tối đa thủ tục: sàn tự khấu trừ tại thời điểm khớp lệnh bán thành công và cuối năm cấp chứng từ khấu trừ điện tử Mẫu 01/CTKT-TSMH.',
    ],
    affectedEntities: [
      'Tổ chức cung cấp dịch vụ tài sản mã hóa (VASP — đơn vị khấu trừ & nộp thay)',
      'Doanh nghiệp nội địa đầu tư tài sản mã hóa',
      'Cá nhân (cư trú & không cư trú) và Tổ chức nước ngoài giao dịch qua sàn cấp phép',
    ],
    complianceChecklist: [
      'VASP lập tờ khai Mẫu 01/TSMH và Bảng kê XML 01-1/BK-TSMH nộp điện tử chậm nhất ngày 20 hàng tháng.',
      'Cá nhân lưu trữ Chứng từ khấu trừ thuế điện tử Mẫu 01/CTKT-TSMH do sàn cấp cuối năm.',
      'Doanh nghiệp Việt Nam tạm nộp TNDN hàng quý và quyết toán năm chậm nhất cuối tháng thứ 3 năm sau.',
    ],
    referenceUrl: 'https://mof.gov.vn/',
    downloadUrl: '/vbpl/thong-tu-41-2026-tt-btc-ke-khai-khau-tru-thue-tai-san-ma-hoa.docx',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-thong-tu-41-2026-tt-btc.zip',
    formsLabel: 'Tải 3 Biểu mẫu thuế gốc (TT 41/2026)',
  },
  {
    id: 'luat-23-2026-qh16',
    code: 'Luật số 23/2026/QH16',
    shortTitle: 'Sửa đổi Luật NHNN, Luật PCRT (Điều 33a: 15 Dấu hiệu) & Luật TCTD',
    fullTitle: 'Luật sửa đổi, bổ sung một số điều của Luật Ngân hàng Nhà nước Việt Nam, Luật Phòng, chống rửa tiền và Luật Các tổ chức tín dụng',
    issuer: 'Quốc hội khóa XVI',
    level: 'law',
    issuedDate: '24/08/2026',
    effectiveDate: '01/12/2026',
    status: 'effective',
    statusNote: 'Chính thức bổ sung Dịch vụ tài sản mã hóa vào Luật PCRT & ban hành Điều 33a (15 dấu hiệu đáng ngờ)',
    topics: ['aml_kyc', 'sanctions'],
    keyArticles: [
      'Điều 2 khoản 2 (bổ sung điểm n khoản 1 Điều 4 Luật PCRT): Chính thức đưa "Dịch vụ tài sản mã hóa" vào nhóm đối tượng báo cáo bắt buộc của Luật Phòng, chống rửa tiền.',
      'Điều 2 khoản 9 (bổ sung Điều 33a Luật PCRT): Luật hóa nguyên văn 15 dấu hiệu giao dịch đáng ngờ đặc thù trong lĩnh vực tài sản mã hóa (chia nhỏ lệnh né ngưỡng, dùng mixer/privacy coin, tài khoản ngủ đông, VPN/Tor, đứng tên hộ, cầu nối liên chuỗi rủi ro cao, vùng tài phán FATF...).',
      'Điều 2 khoản 13 (sửa đổi Điều 51 Luật PCRT): Giao Bộ Tài chính chủ trì thanh tra, kiểm tra, giám sát hoạt động phòng, chống rửa tiền đối với lĩnh vực tài sản mã hóa.',
      'Điều 1 khoản 3 (bổ sung Điều 31a Luật NHNN): Tái khẳng định nguyên tắc cấm giao dịch, thanh toán, niêm yết, quảng cáo, định giá bằng ngoại hối trên lãnh thổ Việt Nam trừ trường hợp được phép.',
    ],
    summary:
      'Đạo luật nâng tầm toàn bộ nghĩa vụ phòng, chống rửa tiền cho tài sản mã hóa lên cấp Luật của Quốc hội, thiết lập bộ 15 dấu hiệu đáng ngờ tại Điều 33a và giao thẩm quyền thanh tra PCRT lĩnh vực tài sản mã hóa cho Bộ Tài chính.',
    deepAnalysis: [
      'Trước khi có Luật 23/2026/QH16, việc giám sát PCRT đối với dịch vụ tài sản mã hóa chủ yếu nằm ở văn bản thí điểm. Từ 01/12/2026, Điều 33a trở thành chuẩn mực luật định bắt buộc cho cả hệ thống VASP và cơ quan thanh tra.',
      'Cả cá nhân lẫn tổ chức cần nắm kỹ 15 dấu hiệu tại Điều 33a: nhiều hành vi phổ biến của người chơi crypto cũ như dùng VPN/Tor đăng nhập sàn, chia nhỏ lệnh nạp rút, dùng tài khoản đứng tên hộ hoặc nhận crypto từ mixer/bridge rủi ro cao đều sẽ tự động kích hoạt báo cáo giao dịch đáng ngờ (STR).',
    ],
    affectedEntities: [
      'Tổ chức cung cấp dịch vụ tài sản mã hóa (VASP)',
      'Nhà đầu tư cá nhân và tổ chức giao dịch tài sản mã hóa',
      'Ngân hàng thương mại, Bộ Tài chính và Cục PCRT (NHNN)',
    ],
    complianceChecklist: [
      'VASP lập trình đủ 15 quy tắc cảnh báo Điều 33a vào hệ thống KYT và lưu hồ sơ khách hàng/giao dịch đầy đủ.',
      'Cá nhân không dùng VPN/Tor khi giao dịch sàn nội địa, không dùng mixer, không cho mượn tài khoản đứng tên hộ.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
    downloadUrl: '/vbpl/luat-23-2026-qh16-sua-doi-luat-nhnn-pcrt-tctd.docx',
  },
  {
    id: 'qd-96-qd-btc',
    code: 'Quyết định số 96/QĐ-BTC',
    shortTitle: 'Công bố 03 Thủ tục Hành chính Cấp phép Sàn Tài sản mã hóa',
    fullTitle: 'Quyết định về việc công bố thủ tục hành chính mới ban hành triển khai thí điểm thị trường tài sản mã hóa thuộc phạm vi chức năng quản lý của Bộ Tài chính',
    issuer: 'Bộ Tài chính',
    level: 'circular',
    issuedDate: '20/01/2026',
    effectiveDate: '20/01/2026',
    status: 'effective',
    statusNote: 'Quy định chi tiết quy trình 5 bước nộp hồ sơ tại UBCKNN, phí/lệ phí: 0 đồng',
    topics: ['exchange_pilot'],
    keyArticles: [
      'Công bố 03 thủ tục hành chính cấp trung ương do Ủy ban Chứng khoán Nhà nước tiếp nhận: (1) Cấp Giấy phép VASP, (2) Điều chỉnh Giấy phép VASP, (3) Thu hồi Giấy phép VASP.',
      'Quy trình cấp phép 2 chặng (Điều 10 NQ 05): 20 ngày duyệt hồ sơ bước 1 → tối đa 12 tháng hoàn thiện vốn 10.000 tỷ & văn bản thẩm định ATTT Cấp độ 4 của Bộ Công an → 30 ngày Bộ Tài chính phối hợp BCA & NHNN cấp phép.',
      'Thời hạn giải quyết Điều chỉnh Giấy phép: 07 ngày làm việc; Thu hồi theo đề nghị: 05 ngày làm việc. Phí, lệ phí giải quyết thủ tục hành chính: Không có (0 đồng).',
    ],
    summary:
      'Văn bản hướng dẫn thực hành quan trọng nhất cho các doanh nghiệp, liên danh ngân hàng – chứng khoán – công nghệ chuẩn bị hồ sơ xin cấp phép sàn giao dịch tài sản mã hóa tại Bộ Tài chính / UBCKNN.',
    deepAnalysis: [
      'Quyết định 96/QĐ-BTC chi tiết hóa toàn bộ thành phần hồ sơ từ Mẫu số 02 đến Mẫu số 08 của Nghị quyết 05/2025/NQ-CP, giúp doanh nghiệp tránh sai sót thủ tục hành chính và tận dụng khung thời gian 12 tháng sau khi được chấp thuận bước 1 để hoàn thiện hạ tầng bảo mật Cấp độ 4 và góp đủ 10.000 tỷ đồng.',
    ],
    affectedEntities: [
      'Liên danh ngân hàng, công ty chứng khoán, doanh nghiệp công nghệ xin cấp phép VASP',
      'Tổ chức cung cấp dịch vụ tài sản mã hóa thực hiện điều chỉnh hoặc thu hồi giấy phép',
    ],
    complianceChecklist: [
      'Nộp 01 bộ hồ sơ gốc bằng tiếng Việt trực tiếp tại Bộ phận Một cửa UBCKNN hoặc qua Cổng Dịch vụ công quốc gia.',
      'Đảm bảo hoàn tất đầy đủ 10 quy trình nghiệp vụ (Khoản 6 Điều 8 NQ 05) và văn bản thẩm định ATTT Cấp độ 4 của Bộ Công an trong hạn 12 tháng.',
    ],
    referenceUrl: 'https://mof.gov.vn/',
    downloadUrl: '/vbpl/quyet-dinh-96-qd-btc-thu-tuc-hanh-chinh-tai-san-ma-hoa.docx',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-quyet-05-2025-nq-cp.zip',
    formsLabel: 'Tải trọn bộ Mẫu 02–08 (Hồ sơ cấp phép VASP)',
  },
  {
    id: 'tt-15-2026-tt-btc',
    code: 'Thông tư số 15/2026/TT-BTC',
    shortTitle: 'Nguyên tắc Kế toán Tài sản mã hóa',
    fullTitle: 'Thông tư hướng dẫn nguyên tắc kế toán đối với các tổ chức tham gia thị trường tài sản mã hóa trong giai đoạn thí điểm',
    issuer: 'Bộ Tài chính',
    level: 'circular',
    issuedDate: '04/03/2026',
    effectiveDate: '04/03/2026',
    status: 'effective',
    statusNote: 'Áp dụng song hành Chế độ kế toán doanh nghiệp Thông tư 99/2025/TT-BTC',
    topics: ['tax_accounting', 'exchange_pilot'],
    keyArticles: [
      'Đối tượng áp dụng: Tổ chức cung cấp dịch vụ tài sản mã hóa (VASP), tổ chức phát hành tài sản mã hóa, và nhà đầu tư là tổ chức thành lập theo pháp luật Việt Nam (áp dụng trên nền Chế độ kế toán doanh nghiệp Thông tư 99/2025/TT-BTC).',
      'Tách bạch tài sản lưu ký (ngoại bảng): Tiền và tài sản mã hóa của khách hàng gửi lưu ký bắt buộc quản lý tách biệt, KHÔNG được ghi nhận là tài sản trên Bảng cân đối kế toán của VASP, chỉ theo dõi chi tiết theo từng khách hàng/từng mã tài sản và thuyết minh rõ trên BCTC.',
      'Tự doanh, Phát hành & Đầu tư tổ chức: Tự doanh của VASP ghi nhận doanh thu, chi phí và trích lập dự phòng rủi ro tương tự kinh doanh chứng khoán/đầu tư tài chính (chỉ phục vụ mục đích kế toán); Tổ chức phát hành hạch toán theo bản chất nghĩa vụ (nếu huy động vốn thì ghi nhận như khoản vay/nợ phải trả); Nhà đầu tư tổ chức hạch toán như đầu tư tài chính ngắn hạn hoặc dài hạn.',
      'Tách biệt kế toán & thuế: Thông tư 15/2026/TT-BTC chỉ hướng dẫn hạch toán kế toán và lập BCTC, KHÔNG áp dụng để xác định nghĩa vụ thuế với ngân sách nhà nước.',
    ],
    summary:
      'Chuẩn hóa lần đầu cách hạch toán, ghi nhận doanh thu và trình bày báo cáo tài chính đối với tài sản mã hóa tại doanh nghiệp và sàn giao dịch Việt Nam, ngăn chặn tình trạng thổi phồng tài sản lưu ký của khách hàng.',
    deepAnalysis: [
      'Quy định cấm sàn giao dịch ghi nhận tài sản mã hóa và tiền gửi của khách hàng vào tài sản doanh nghiệp là hàng rào kế toán cốt lõi giúp bảo vệ quyền đòi lại tài sản của nhà đầu tư trong trường hợp tổ chức vận hành sàn gặp rủi ro phá sản.',
      'Doanh thu của tổ chức cung cấp dịch vụ từ tổ chức thị trường, lưu ký và nền tảng phát hành được ghi nhận chuẩn vào tài khoản "Doanh thu bán hàng và cung cấp dịch vụ" theo nền tảng Thông tư 99/2025/TT-BTC.',
      'Lưu ý nguyên tắc "tách biệt kế toán và thuế": sự chênh lệch giữa ghi nhận kế toán (ví dụ đánh giá giảm giá trị tài sản mã hóa nắm giữ) và chi phí được trừ khi tính thuế TNDN cần được doanh nghiệp theo dõi riêng qua chênh lệch tạm thời/vĩnh viễn.',
    ],
    affectedEntities: [
      'Sàn giao dịch & tổ chức lưu ký tài sản mã hóa',
      'Tổ chức phát hành tài sản mã hóa thí điểm',
      'Doanh nghiệp trong nước nắm giữ/đầu tư tài sản mã hóa',
      'Công ty kiểm toán độc lập',
    ],
    complianceChecklist: [
      'Thiết lập hệ thống tài khoản chi tiết tách biệt tài sản tự doanh và tài sản khách hàng lưu ký (theo dõi ngoài bảng cân đối).',
      'Đối chiếu định kỳ số dư ví lạnh/ví nóng on-chain với sổ sách kế toán lưu ký.',
      'Lập thuyết minh báo cáo tài chính minh bạch về phương pháp định giá và rủi ro biến động giá tài sản mã hóa.',
    ],
    referenceUrl: 'https://mof.gov.vn/',
  },
  {
    id: 'nd-284-2026-nd-cp',
    code: 'Nghị định số 284/2026/NĐ-CP',
    shortTitle: 'Xử phạt vi phạm hành chính Tài sản mã hóa',
    fullTitle: 'Nghị định quy định về xử phạt vi phạm hành chính về tài sản mã hóa và thị trường tài sản mã hóa',
    issuer: 'Chính phủ',
    level: 'decree',
    issuedDate: '16/07/2026',
    effectiveDate: '01/09/2026',
    status: 'effective',
    statusNote: 'Chế tài chuyên ngành trực tiếp điều chỉnh hành vi trên thị trường thí điểm',
    topics: ['sanctions', 'exchange_pilot'],
    keyArticles: [
      'Khoản 1 Điều 4 (Trần phạt tiền): Tối đa 200.000.000 đồng đối với tổ chức và 100.000.000 đồng đối với cá nhân (bằng 1/2 mức phạt tổ chức cho cùng hành vi).',
      'Nhóm hành vi giao dịch (30 – 100 triệu đồng): Phạt 30–50 triệu đồng nếu NĐT trong nước giao dịch không qua VASP được Bộ Tài chính cấp phép (hoặc NĐT nước ngoài dùng sai tài khoản thanh toán); phạt 70–100 triệu đồng nếu giao dịch tài sản mã hóa chưa được phép hoặc chỉ dành chào bán riêng cho NĐT nước ngoài.',
      'Nhóm hành vi vận hành VASP & CBTT (50 – 150 triệu đồng đối với tổ chức): Phạt 50–70 triệu đồng nếu không xác minh danh tính khách hàng (KYC); phạt 70–100 triệu đồng nếu không công bố ngày chính thức hoạt động trong vòng 07 ngày làm việc sau cấp phép; phạt 100–150 triệu đồng nếu cung cấp thông tin sai lệch, không đầy đủ hoặc vi phạm công bố Bản cáo bạch.',
      'Nhóm hành vi kịch trần (150 – 200 triệu đồng đối với tổ chức): Tự ý tổ chức sàn giao dịch/cung cấp dịch vụ VASP không phép; chào bán, phát hành tài sản mã hóa trái quy định; thu thập, mua bán, công khai hóa trái phép dữ liệu tài khoản tài sản mã hóa. Đi kèm đình chỉ 01–03 tháng, buộc hủy đợt chào bán và hoàn trả toàn bộ tiền cho nhà đầu tư.',
    ],
    summary:
      'Lần đầu tiên thiết lập chế tài hành chính chuyên biệt cho thị trường tài sản mã hóa tại Việt Nam, tạo sức răn đe trực tiếp với giao dịch ngoài sàn cấp phép và hoạt động phát hành token trái phép.',
    deepAnalysis: [
      'Điểm tác động rộng nhất tới cộng đồng nhà đầu tư cá nhân là mức phạt 30–50 triệu đồng đối với hành vi giao dịch không thông qua tổ chức được Bộ Tài chính cấp phép — đây là công cụ pháp lý buộc dòng thanh khoản chuyển từ các sàn offshore không phép sang các sàn thí điểm nội địa.',
      'Nghị định 284/2026/NĐ-CP cũng thiết lập "bức tường phân tách đối tượng" khi phạt 70–100 triệu đồng nếu nhà đầu tư nội địa mua bán sản phẩm chỉ dành cho nhà đầu tư nước ngoài, nhằm kiểm soát rủi ro dòng vốn ngoại tệ và bảo vệ nhà đầu tư cá nhân.',
      'Đối với tổ chức cung cấp dịch vụ và dự án phát hành, ngoài phạt tiền tới 200 triệu đồng, các biện pháp khắc phục hậu quả và đình chỉ hoạt động có thể khiến doanh nghiệp mất tư cách tham gia thí điểm.',
    ],
    affectedEntities: [
      'Nhà đầu tư cá nhân trong nước',
      'Tổ chức phát hành tài sản mã hóa',
      'Sàn giao dịch, đơn vị lưu ký và trung gian môi giới',
    ],
    complianceChecklist: [
      'Kiểm tra danh sách tổ chức cung cấp dịch vụ tài sản mã hóa được Bộ Tài chính / UBCKNN cấp phép trước khi mở tài khoản.',
      'Không tham gia chào bán/quảng bá dự án phát hành token chưa đủ điều kiện hoặc không có bản cáo bạch hợp lệ.',
      'Phân biệt rõ danh mục tài sản mã hóa được phép giao dịch cho nhà đầu tư trong nước.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'nd-353-2025-nd-cp',
    code: 'Nghị định số 353/2025/NĐ-CP',
    shortTitle: 'Hướng dẫn Luật CN Công nghệ số & Sandbox số',
    fullTitle: 'Nghị định quy định chi tiết một số điều và biện pháp thi hành Luật Công nghiệp công nghệ số',
    issuer: 'Chính phủ',
    level: 'decree',
    issuedDate: '31/12/2025',
    effectiveDate: '01/01/2026',
    status: 'effective',
    statusNote: 'Ban hành đồng bộ cùng Nghị định 354/2025/NĐ-CP về khu công nghệ số tập trung',
    topics: ['definition', 'ifc_sandbox'],
    keyArticles: [
      'Quy định chi tiết hoạt động công nghiệp công nghệ số, tiêu chí doanh nghiệp công nghệ số và chính sách ưu đãi nhân lực chất lượng cao.',
      'Thiết lập khung cơ chế thử nghiệm có kiểm soát (sandbox) cho các sản phẩm, dịch vụ ứng dụng công nghệ số mới (bao gồm ứng dụng blockchain, AI, dữ liệu số).',
      'Phân định trách nhiệm quản lý nhà nước của Bộ Khoa học và Công nghệ cùng các bộ chuyên ngành trong giám sát công nghệ và tiêu chuẩn kỹ thuật.',
    ],
    summary:
      'Văn bản dưới luật quan trọng nhất cụ thể hóa Luật 71/2025/QH15, mở hành lang sandbox kỹ thuật cho các mô hình công nghệ số mới, đồng thời bổ trợ cho chính sách phát triển hạ tầng công nghệ số.',
    deepAnalysis: [
      'Nghị định 353/2025/NĐ-CP giải quyết bài toán kỹ thuật và hạ tầng: trong khi Bộ Tài chính quản lý khía cạnh thị trường tài chính – thuế – kế toán của tài sản mã hóa, khung sandbox công nghệ số tại Nghị định 353 tạo không gian cho doanh nghiệp thử nghiệm giải pháp blockchain, xác thực số, RWA kỹ thuật và AI.',
      'Các startup công nghệ số đáp ứng tiêu chí nhân lực chất lượng cao và đầu tư R&D theo Nghị định 353 & 354/2025/NĐ-CP có thể tiếp cận ưu đãi thuế và hạ tầng tại các khu công nghệ số tập trung.',
    ],
    affectedEntities: [
      'Doanh nghiệp công nghệ số, startup blockchain & AI',
      'Chủ đầu tư khu công nghệ số tập trung',
      'Chuyên gia, nhân lực công nghệ số chất lượng cao',
    ],
    complianceChecklist: [
      'Xác định rõ mô hình kinh doanh thuộc phạm vi sandbox công nghệ số (NĐ 353) hay thí điểm thị trường tài sản mã hóa (NQ 05).',
      'Đáp ứng tiêu chuẩn kỹ thuật, an toàn thông tin và báo cáo định kỳ khi đăng ký thử nghiệm.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'nq-222-2025-qh15',
    code: 'Nghị quyết số 222/2025/QH15',
    shortTitle: 'Trung tâm Tài chính Quốc tế tại Việt Nam',
    fullTitle: 'Nghị quyết của Quốc hội về thành lập và vận hành Trung tâm tài chính quốc tế tại Việt Nam (TP.HCM và Đà Nẵng)',
    issuer: 'Quốc hội khóa XV',
    level: 'na_resolution',
    issuedDate: '06/2025',
    effectiveDate: '01/09/2025',
    status: 'effective',
    statusNote: 'Tạo không gian thể chế đặc thù cho Fintech & Tài sản số tại TP.HCM và Đà Nẵng',
    topics: ['ifc_sandbox', 'aml_kyc', 'exchange_pilot'],
    keyArticles: [
      'Thành lập Trung tâm Tài chính Quốc tế (IFC) tại TP. Hồ Chí Minh và TP. Đà Nẵng với cơ chế chính sách đặc thù về ngoại hối, thuế, nhân lực và giải quyết tranh chấp.',
      'Cho phép hình thành hệ sinh thái tổ chức công nghệ tài chính (Fintech) và thử nghiệm tài sản số/tài sản mã hóa trong phạm vi IFC.',
      'Nguyên tắc bắt buộc tại điều khoản thi hành: mọi thành viên hoạt động trong IFC phải tuân thủ tuyệt đối pháp luật Việt Nam về phòng, chống rửa tiền và chống tài trợ khủng bố.',
    ],
    summary:
      'Mở cực tăng trưởng thể chế cho tài chính số và tài sản số quốc tế tại TP.HCM và Đà Nẵng, kết hợp cơ chế ưu đãi đặc thù với kỷ luật tuân thủ phòng chống rửa tiền nghiêm ngặt.',
    deepAnalysis: [
      'Nghị quyết 222/2025/QH15 đặt Việt Nam vào cuộc đua trực tiếp với các trung tâm tài sản số khu vực (Singapore, Hong Kong, Dubai VARA) thông qua mô hình "một quốc gia – hai trung tâm bổ trợ" (TP.HCM thiên về thị trường vốn/định chế, Đà Nẵng thiên về đổi mới sáng tạo/Fintech/blockchain).',
      'Điểm then chốt cần lưu ý là IFC KHÔNG phải là "vùng miễn trừ AML": mọi giao dịch tài sản số xuyên biên giới trong IFC vẫn chịu sự giám sát chặt chẽ về phòng chống rửa tiền, chủ sở hữu hưởng lợi và báo cáo giao dịch đáng ngờ.',
    ],
    affectedEntities: [
      'Định chế tài chính quốc tế, quỹ đầu tư và sàn giao dịch muốn đặt trụ sở tại IFC',
      'Doanh nghiệp Fintech, Web3, token hóa tài sản thực (RWA)',
      'Cơ quan điều hành IFC tại TP.HCM và Đà Nẵng',
    ],
    complianceChecklist: [
      'Đánh giá điều kiện gia nhập thành viên IFC TP.HCM hoặc Đà Nẵng đối với các mô hình tài sản số xuyên biên giới.',
      'Xây dựng hệ thống tuân thủ AML/CFT theo chuẩn FATF và pháp luật Việt Nam ngay từ giai đoạn xin phép.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'quy-che-lien-nganh-2026',
    code: 'Quy chế phối hợp 30/12/2026',
    shortTitle: 'Quy chế liên ngành BTC – BCA – NHNN',
    fullTitle: 'Quy chế phối hợp trong công tác quản lý nhà nước đối với thị trường tài sản mã hóa giữa Bộ Tài chính, Bộ Công an và Ngân hàng Nhà nước',
    issuer: 'Bộ Tài chính • Bộ Công an • NHNN',
    level: 'inter_agency',
    issuedDate: '30/12/2026',
    effectiveDate: '30/12/2026',
    status: 'effective',
    statusNote: 'Cơ chế giám sát tam trụ phục vụ vận hành thị trường thực tế từ 2027',
    topics: ['exchange_pilot', 'aml_kyc', 'sanctions'],
    keyArticles: [
      'Thiết lập cơ chế chia sẻ dữ liệu giám sát giao dịch thời gian thực và cảnh báo rủi ro giữa 3 cơ quan đầu mối.',
      'Phân công rõ trụ cột: Bộ Tài chính (cấp phép, thuế, kế toán, giám sát thị trường); Bộ Công an (an ninh mạng hệ thống sàn, phòng chống tội phạm công nghệ cao & rửa tiền); NHNN (kiểm soát dòng tiền thanh toán VNĐ, ngoại hối, báo cáo PCRT).',
      'Cơ chế phản ứng nhanh khi xảy ra sự cố tấn công mạng, thất thoát ví lưu ký hoặc dấu hiệu lừa đảo chiếm đoạt tài sản.',
    ],
    summary:
      'Hoàn tất mảnh ghép quản trị liên ngành trước thời điểm vận hành thực tế thị trường tài sản mã hóa năm 2027, xóa bỏ tình trạng "cắt khúc" dữ liệu giữa dòng tiền ngân hàng và dòng tài sản trên blockchain.',
    deepAnalysis: [
      'Trong thị trường tài sản mã hóa, rủi ro lớn nhất nằm ở điểm giao thoa giữa hệ thống ngân hàng truyền thống (fiat on/off-ramp) và sổ cái blockchain. Quy chế phối hợp tam trụ BTC – BCA – NHNN cho phép truy vết khép kín từ tài khoản ngân hàng tới ví giao dịch trên sàn cấp phép.',
      'Với nhà đầu tư hợp pháp, cơ chế này gia tăng mức độ an toàn hệ thống; ngược lại, các đường dây rửa tiền, đa cấp biến tướng hoặc chuyển tiền bất hợp pháp qua crypto sẽ đối mặt khả năng phát hiện và phong tỏa nhanh hơn nhiều.',
    ],
    affectedEntities: [
      'Sàn giao dịch tài sản mã hóa được cấp phép (như SCEX và các đơn vị tiếp theo)',
      'Ngân hàng thương mại cung cấp dịch vụ thanh toán/lưu ký tiền cho sàn',
      'Tổ chức báo cáo PCRT',
    ],
    complianceChecklist: [
      'Thiết lập đầu mối kết nối báo cáo an ninh mạng và giao dịch đáng ngờ theo yêu cầu của 3 cơ quan.',
      'Đảm bảo khớp nối định danh (KYC) thống nhất giữa tài khoản ngân hàng thanh toán và tài khoản giao dịch tài sản mã hóa.',
    ],
    referenceUrl: 'https://mof.gov.vn/',
  },
  {
    id: 'luat-pcrt-14-2022-nd-19-2023',
    code: 'Luật số 14/2022/QH15 & NĐ 19/2023/NĐ-CP',
    shortTitle: 'Phòng, chống rửa tiền (AML/KYC) & VASP',
    fullTitle: 'Luật Phòng, chống rửa tiền năm 2022 (và sửa đổi bổ sung đưa VASP vào quản lý) cùng Nghị định 19/2023/NĐ-CP',
    issuer: 'Quốc hội & Chính phủ',
    level: 'law',
    issuedDate: '15/11/2022',
    effectiveDate: '01/03/2023',
    status: 'amended',
    statusNote: 'Đã nâng cấp mở rộng sang tổ chức cung cấp dịch vụ tài sản mã hóa với 15 dấu hiệu đáng ngờ đặc thù',
    topics: ['aml_kyc', 'sanctions'],
    keyArticles: [
      'Đưa tổ chức cung cấp dịch vụ tài sản mã hóa (VASP) vào nhóm đối tượng báo cáo bắt buộc tương đương ngân hàng và công ty chứng khoán; thời hạn lưu trữ hồ sơ KYC/giao dịch tối thiểu 05 năm.',
      'Các ngưỡng định lượng bắt buộc báo cáo Cục PCRT (NHNN): Giao dịch có giá trị lớn từ 400.000.000 đồng trở lên/ngày (Quyết định 11/2023/QĐ-TTg); Giao dịch chuyển tiền điện tử nội địa từ 500.000.000 đồng trở lên và quốc tế từ 1.000 USD trở lên (Thông tư 09/2023/TT-NHNN).',
      'Áp dụng bộ 15 dấu hiệu nhận biết giao dịch đáng ngờ đặc thù trong lĩnh vực tài sản mã hóa (chia nhỏ giao dịch né ngưỡng 400 triệu, sử dụng mixer/tumbler, luân chuyển nhanh qua nhiều ví trung gian không rõ mục đích kinh tế...).',
    ],
    summary:
      'Trụ cột pháp lý giúp Việt Nam đáp ứng Khuyến nghị số 15 của Lực lượng Đặc nhiệm Tài chính Quốc tế (FATF) và lộ trình ra khỏi Danh sách Xám, buộc các sàn và tổ chức tài sản mã hóa áp dụng chuẩn AML/KYC nghiêm ngặt.',
    deepAnalysis: [
      'Một trong những lý do trọng tâm khiến Việt Nam từng bị đưa vào Danh sách Xám của FATF là thiếu khung giám sát PCRT đối với nhà cung cấp dịch vụ tài sản ảo (VASP). Việc luật hóa nghĩa vụ báo cáo và ban hành 15 dấu hiệu đáng ngờ đặc thù đã xử lý trực diện điểm nghẽn này.',
      'Trong thực tiễn vận hành, các sàn giao dịch được cấp phép tại Việt Nam sẽ áp dụng nguyên tắc tương đương "Travel Rule" (xác thực thông tin người gửi – người nhận), đồng nghĩa giao dịch ẩn danh hoàn toàn trên sàn nội địa là không thể.',
    ],
    affectedEntities: [
      'Tổ chức cung cấp dịch vụ tài sản mã hóa (VASP)',
      'Ngân hàng thương mại, trung gian thanh toán',
      'Nhà đầu tư thực hiện giao dịch giá trị lớn hoặc xuyên biên giới',
    ],
    complianceChecklist: [
      'Hoàn tất xác thực định danh điện tử (eKYC) chính chủ; tuyệt đối không mượn hoặc cho thuê tài khoản giao dịch.',
      'Lưu giữ hồ sơ chứng minh nguồn gốc dòng tiền hợp pháp khi nạp/rút giá trị lớn.',
      'VASP triển khai công cụ phân tích on-chain (KYT) để sàng lọc 15 dấu hiệu giao dịch đáng ngờ.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'nd-94-2025-nd-cp',
    code: 'Nghị định số 94/2025/NĐ-CP',
    shortTitle: 'Sandbox lĩnh vực Ngân hàng (Phân định ranh giới)',
    fullTitle: 'Nghị định quy định về Cơ chế thử nghiệm có kiểm soát (Sandbox) trong lĩnh vực ngân hàng',
    issuer: 'Chính phủ',
    level: 'decree',
    issuedDate: '29/04/2025',
    effectiveDate: '01/07/2025',
    status: 'effective',
    statusNote: 'Quan trọng để phân biệt: KHÔNG áp dụng cho tài sản mã hóa/crypto',
    topics: ['payment_banking', 'ifc_sandbox'],
    keyArticles: [
      'Quy định 3 giải pháp Fintech được tham gia thử nghiệm có kiểm soát tại Ngân hàng Nhà nước: (1) Chấm điểm tín dụng, (2) Chia sẻ dữ liệu qua Open API, và (3) Cho vay ngang hàng (P2P Lending).',
      'Ranh giới loại trừ: Các mô hình sàn giao dịch crypto, phát hành token hoặc thanh toán bằng tài sản mã hóa KHÔNG thuộc phạm vi Sandbox Ngân hàng theo Nghị định 94/2025/NĐ-CP.',
    ],
    summary:
      'Văn bản quan trọng giúp doanh nghiệp và nhà đầu tư tránh nhầm lẫn phổ biến trên thị trường: Sandbox Ngân hàng của NHNN chỉ dành cho 3 mảng Fintech truyền thống, không phải nơi cấp phép cho sàn crypto hay dự án token.',
    deepAnalysis: [
      'Rất nhiều dự án Fintech/Web3 từng hiểu nhầm rằng có thể xin vào Sandbox Ngân hàng để thử nghiệm ví crypto hoặc thanh toán bằng stablecoin. Nghị định 94/2025/NĐ-CP đã xác lập ranh giới rất rõ ràng: NHNN chỉ thí điểm Chấm điểm tín dụng, Open API và P2P Lending.',
      'Mọi mô hình liên quan đến phát hành, giao dịch và lưu ký tài sản mã hóa phải đi theo hành lang riêng là Nghị quyết 05/2025/NQ-CP (Bộ Tài chính chủ trì) hoặc cơ chế đặc thù tại Trung tâm Tài chính Quốc tế (Nghị quyết 222/2025/QH15).',
    ],
    affectedEntities: [
      'Ngân hàng thương mại và công ty Fintech',
      'Startup Web3 cần xác định đúng cơ quan cấp phép chủ quản',
    ],
    complianceChecklist: [
      'Không nộp hồ sơ mô hình crypto/token vào cơ chế Sandbox Ngân hàng theo Nghị định 94/2025/NĐ-CP.',
      'Kiểm tra sự tương thích khi tích hợp Open API ngân hàng vào ứng dụng công nghệ tài chính.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'nd-52-2024-nd-cp',
    code: 'Nghị định số 52/2024/NĐ-CP',
    shortTitle: 'Thanh toán không dùng tiền mặt (Cấm dùng làm phương tiện thanh toán)',
    fullTitle: 'Nghị định quy định về thanh toán không dùng tiền mặt (thay thế Nghị định 101/2012/NĐ-CP)',
    issuer: 'Chính phủ',
    level: 'decree',
    issuedDate: '15/05/2024',
    effectiveDate: '01/07/2024',
    status: 'effective',
    statusNote: 'Khẳng định tài sản mã hóa KHÔNG phải phương tiện thanh toán hợp pháp',
    topics: ['payment_banking', 'sanctions'],
    keyArticles: [
      'Xác định rõ các phương tiện thanh toán không dùng tiền mặt hợp pháp (séc, lệnh chi, ủy nhiệm chi, nhờ thu, thẻ ngân hàng, ví điện tử, tiền điện tử do ngân hàng/trung gian thanh toán cung ứng theo quy định).',
      'Tiền mã hóa / tài sản mã hóa KHÔNG phải là tiền tệ và KHÔNG phải là phương tiện thanh toán hợp pháp tại Việt Nam.',
      'Nghiêm cấm hành vi phát hành, cung ứng, sử dụng phương tiện thanh toán không hợp pháp; siết chặt quản lý tài khoản thanh toán và ví điện tử để ngăn tài khoản "rác" rửa tiền.',
    ],
    summary:
      'Phân định rõ nguyên tắc tối thượng của chính sách tiền tệ Việt Nam: tài sản mã hóa được công nhận là tài sản (để sở hữu, đầu tư trong khuôn khổ pháp luật) nhưng tuyệt đối KHÔNG được dùng làm phương tiện thanh toán hàng hóa, dịch vụ.',
    deepAnalysis: [
      'Nhà đầu tư và doanh nghiệp cần phân biệt rạch ròi 2 khái niệm dễ gây nhầm lẫn: "Tiền điện tử" (e-money định danh gắn 1:1 với VNĐ trong ví điện tử/thẻ trả trước theo NĐ 52/2024/NĐ-CP) khác hoàn toàn với "Tài sản mã hóa" (crypto/stablecoin phi tập trung theo Luật 71/2025/QH15).',
      'Việc một cửa hàng, doanh nghiệp hoặc cá nhân chấp nhận thanh toán hàng hóa, bất động sản hay dịch vụ trực tiếp bằng USDT, Bitcoin, ETH tại Việt Nam vẫn là hành vi sử dụng phương tiện thanh toán không hợp pháp, đối mặt rủi ro bị xử phạt hành chính hoặc truy cứu hình sự theo Điều 206 Bộ luật Hình sự.',
    ],
    affectedEntities: [
      'Doanh nghiệp bán lẻ, thương mại điện tử, bất động sản',
      'Cá nhân giao dịch P2P và thanh toán hàng hóa',
      'Ngân hàng và tổ chức trung gian thanh toán',
    ],
    complianceChecklist: [
      'Tuyệt đối không niêm yết giá hoặc chấp nhận thanh toán hàng hóa, dịch vụ bằng crypto/stablecoin tại Việt Nam.',
      'Mọi nghĩa vụ thanh toán hàng hóa, dịch vụ trên lãnh thổ Việt Nam phải thực hiện bằng Đồng Việt Nam (VNĐ) qua phương tiện thanh toán hợp pháp.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
  {
    id: 'blds-2015-blhs-2015',
    code: 'BLDS 91/2015/QH13 & BLHS 100/2015/QH13',
    shortTitle: 'Nền tảng Dân sự & Ranh giới Trách nhiệm Hình sự',
    fullTitle: 'Bộ luật Dân sự năm 2015 (Quyền tài sản) & Bộ luật Hình sự năm 2015 sửa đổi 2017 (Điều 206, 290, 324)',
    issuer: 'Quốc hội',
    level: 'law',
    issuedDate: '24/11/2015',
    effectiveDate: '01/01/2017',
    status: 'effective',
    statusNote: 'Nền tảng pháp lý gốc bảo vệ quyền sở hữu và răn đe tội phạm tài sản số',
    topics: ['definition', 'sanctions'],
    keyArticles: [
      'Điều 105 & Điều 115 Bộ luật Dân sự 2015: Quy định về tài sản và quyền tài sản — nay kết nối trực tiếp với Điều 46 Luật 71/2025/QH15 để xác lập quyền sở hữu, chuyển nhượng, thừa kế và bồi thường thiệt hại dân sự đối với tài sản số.',
      'Điều 206 Bộ luật Hình sự (Phương tiện thanh toán không hợp pháp): Thiệt hại 100tr – <300tr (phạt tiền 50–300tr hoặc tù 06 tháng – 03 năm); 300tr – <1 tỷ (03–07 năm tù); 1 tỷ – <3 tỷ (07–12 năm tù); ≥ 3 tỷ đồng (12–20 năm tù). Dưới ngưỡng hình sự bị phạt hành chính 50–150 triệu đồng theo NĐ 88/2019 & 143/2021.',
      'Điều 290 BLHS (Chiếm đoạt tài sản qua mạng — rug-pull, dự án ma, hack ví): Khung 1 (06 tháng – 03 năm tù); 50tr – <200tr (02–07 năm tù); 200tr – <500tr (07–15 năm tù); ≥ 500 triệu đồng (12–20 năm tù).',
      'Điều 324 BLHS (Tội rửa tiền): Khung 1 (01–05 năm tù); Khung 2 có tổ chức/chuyên nghiệp (05–10 năm tù); Khung 3 tiền/tài sản phạm tội ≥ 500 triệu đồng (10–15 năm tù).',
    ],
    summary:
      'Hai bộ luật gốc tạo nên "hai mặt của tấm khiên pháp lý": Bộ luật Dân sự bảo vệ quyền sở hữu hợp pháp đối với tài sản số, còn Bộ luật Hình sự vạch ranh giới đỏ đối với hành vi thanh toán trái phép, lừa đảo dự án crypto và rửa tiền.',
    deepAnalysis: [
      'Trước ngày 01/01/2026, khi xảy ra vụ án chiếm đoạt tiền mã hóa hoặc tranh chấp hợp đồng góp vốn bằng crypto, cơ quan tố tụng thường gặp khó khăn trong việc định giá và xác định tư cách "tài sản". Từ khi Luật 71/2025/QH15 có hiệu lực, tài sản số chính thức nằm trong phạm vi tài sản của BLDS 2015, mở đường cho việc xử lý tranh chấp dân sự, thừa kế và định giá thiệt hại hình sự minh bạch hơn.',
      'Ranh giới giữa vi phạm hành chính (Nghị định 284/2026/NĐ-CP) và tội phạm hình sự (BLHS) nằm ở yếu tố gian dối chiếm đoạt tài sản (Điều 290), rửa tiền (Điều 324), kinh doanh đa cấp trái phép hoặc sử dụng phương tiện thanh toán bất hợp pháp đủ yếu tố cấu thành tội phạm (Điều 206).',
    ],
    affectedEntities: [
      'Toàn bộ cá nhân, tổ chức tham gia hệ sinh thái tài sản số',
      'Nhà đầu tư bị hại trong các vụ lừa đảo, hack ví hoặc dự án gian lận',
    ],
    complianceChecklist: [
      'Ký kết hợp đồng dân sự minh bạch, không sử dụng tài sản mã hóa để thanh toán hàng hóa/dịch vụ thay VNĐ.',
      'Tránh tuyệt đối các mô hình kêu gọi góp vốn trả lãi cố định kiểu Ponzi/đa cấp gắn mác crypto.',
      'Khi bị chiếm đoạt tài sản số, thu thập ngay bằng chứng on-chain (TxHash, địa chỉ ví), sao kê ngân hàng và trình báo cơ quan công an.',
    ],
    referenceUrl: 'https://vanban.chinhphu.vn/',
  },
];

export const LEGAL_ANALYSIS_THEMES: LegalAnalysisTheme[] = [
  {
    id: 'taxonomy-property',
    slug: 'dinh-danh-ban-chat-phap-ly',
    badge: 'Chuyên đề 01 • Bản chất Pháp lý',
    title: 'Định danh Tài sản số: Ranh giới giữa Tài sản ảo, Tài sản mã hóa, Chứng khoán và Tiền tệ',
    subtitle: 'Giải phẫu Điều 46–47 Luật Công nghiệp công nghệ số 71/2025/QH15 trong mối tương quan với BLDS 2015 và Nghị định 52/2024/NĐ-CP.',
    accentColor: '#1D4ED8',
    legalBasis: [
      'Luật Công nghiệp công nghệ số 71/2025/QH15 (Điều 46, 47)',
      'Bộ luật Dân sự 91/2015/QH13 (Điều 105, 115)',
      'Nghị định 52/2024/NĐ-CP về thanh toán không dùng tiền mặt',
    ],
    executiveSummary:
      'Việt Nam đã lựa chọn mô hình lập pháp thực dụng và rõ ràng: công nhận tài sản số là "tài sản" dưới góc độ dân sự, nhưng tách bạch tuyệt đối khỏi "tiền tệ/phương tiện thanh toán" và "chứng khoán truyền thống".',
    keyFindings: [
      {
        heading: 'Công nhận quyền sở hữu dân sự từ 01/01/2026',
        detail:
          'Tài sản số là tài sản thể hiện dưới dạng dữ liệu số, được tạo lập, phát hành, lưu trữ, chuyển giao và xác thực bằng công nghệ số. Nhờ đó, chủ sở hữu có cơ sở pháp lý để xác lập quyền tài sản, giải quyết tranh chấp và yêu cầu bảo vệ trước pháp luật.',
        citation: 'Điều 46, Luật số 71/2025/QH15',
      },
      {
        heading: 'Cấu trúc phân loại 3 nhóm tránh chồng lấn luật chuyên ngành',
        detail:
          'Luật phân tách Tài sản ảo (dùng cho trao đổi/đầu tư không dùng mã hóa xác thực đặc thù), Tài sản mã hóa (dùng công nghệ mã hóa/blockchain xác thực) và Tài sản số khác; đồng thời loại trừ chứng khoán và tiền pháp định số hóa.',
        citation: 'Điều 47, Luật số 71/2025/QH15',
      },
      {
        heading: 'Vẫn cấm sử dụng làm phương tiện thanh toán',
        detail:
          'Được công nhận là tài sản KHÔNG có nghĩa là được dùng để trả tiền mua cà phê, bất động sản hay dịch vụ. Tiền điện tử hợp pháp (e-money) chỉ là giá trị VNĐ lưu trữ trên ví điện tử/thẻ trả trước do tổ chức được NHNN cấp phép cung ứng.',
        citation: 'Nghị định 52/2024/NĐ-CP',
      },
    ],
    gapsAndRisks: [
      'Cơ chế định giá tài sản số phục vụ thế chấp vay vốn ngân hàng, kê biên thi hành án và phân chia thừa kế vẫn cần thêm hướng dẫn chi tiết từ ngành tư pháp và thẩm định giá.',
      'Ranh giới giữa "token tiện ích", "token quản trị (DAO)" và "token mang bản chất chứng khoán (security token)" cần tiêu chí định lượng cụ thể hơn để tránh rủi ro chào bán chứng khoán trái phép.',
    ],
    recommendations: [
      'Doanh nghiệp phát hành token cần rà soát bản chất quyền lợi gắn với token: nếu cam kết chia cổ tức/lợi nhuận như cổ phiếu, dự án có nguy cơ bị điều chỉnh bởi Luật Chứng khoán.',
      'Nhà đầu tư cần tách bạch hoạt động đầu tư/chuyển nhượng tài sản mã hóa (hợp pháp trên sàn cấp phép) với hoạt động thanh toán hàng hóa bằng crypto (bị cấm).',
    ],
  },
  {
    id: 'exchange-custody-pilot',
    slug: 'thi-diem-san-giao-dich-luu-ky',
    badge: 'Chuyên đề 02 • Cấu trúc Thị trường',
    title: 'Thí điểm Sàn giao dịch Tài sản mã hóa 5 năm: Hàng rào 10.000 tỷ & Chuẩn Lưu ký Ví lạnh',
    subtitle: 'Phân tích mô hình vận hành thận trọng theo Nghị quyết 05/2025/NQ-CP và cột mốc cấp phép sàn đầu tiên SCEX cuối năm 2026.',
    accentColor: '#0F766E',
    legalBasis: [
      'Nghị quyết 05/2025/NQ-CP (thí điểm 5 năm từ 09/09/2025)',
      'Giấy phép tổ chức thị trường tài sản mã hóa đầu tiên (SCEX, 12/2026)',
      'Quy chế phối hợp BTC – BCA – NHNN (30/12/2026)',
    ],
    executiveSummary:
      'Việt Nam áp dụng triết lý "mở có kiểm soát nghiêm ngặt": chỉ chọn lọc rất ít tổ chức đủ năng lực tài chính (10.000 tỷ đồng), đạt thẩm định an ninh mạng của Bộ Công an và tuân thủ lưu ký tách biệt ví lạnh đa chữ ký để vận hành thị trường thực tế từ 2027.',
    keyFindings: [
      {
        heading: 'Hàng rào vốn điều lệ 10.000 tỷ đồng lọc bỏ sàn yếu kém',
        detail:
          'Mức vốn tối thiểu 10.000 tỷ đồng cao hơn nhiều so với mức vốn tối thiểu của công ty chứng khoán hay nhiều ngân hàng thương mại nhỏ, đảm bảo sàn có đệm tài chính đủ lớn để ứng phó rủi ro vận hành và bảo vệ nhà đầu tư.',
        citation: 'Nghị quyết 05/2025/NQ-CP',
      },
      {
        heading: 'Tách biệt tuyệt đối Giao dịch – Lưu ký & Ví lạnh đa chữ ký',
        detail:
          'Sàn bắt buộc tách rời hệ thống khớp lệnh với hệ thống lưu ký tài sản; phần lớn tài sản của khách hàng phải lưu ngoại tuyến trong ví lạnh đa chữ ký (multi-sig cold wallet) nhằm triệt tiêu rủi ro hacker và lạm dụng tài sản khách hàng.',
        citation: 'Nghị quyết 05/2025/NQ-CP & Thông tư 15/2026/TT-BTC',
      },
      {
        heading: 'Bước ngoặt vận hành thực tế năm 2027',
        detail:
          'Sau khi UBCKNN cấp phép cho Công ty CP Sàn Giao dịch Tài sản mã hóa Sacom (SCEX) vào cuối tháng 12/2026 cùng Quy chế phối hợp 3 Bộ ký ngày 30/12/2026, thị trường chính thức chuyển từ giai đoạn chuẩn bị văn bản sang vận hành thực tế.',
        citation: 'UBCKNN / Bộ Tài chính (12/2026)',
      },
    ],
    gapsAndRisks: [
      'Thách thức về độ sâu thanh khoản và chênh lệch giá (spread) trong giai đoạn đầu vận hành sàn nội địa so với các sàn quốc tế lớn.',
      'Chưa có cơ chế liên thông trực tiếp cho các giao thức tài chính phi tập trung (DeFi) không có pháp nhân vận hành.',
    ],
    recommendations: [
      'Nhà đầu tư cá nhân nên chủ động tìm hiểu quy trình mở tài khoản, xác thực eKYC và chuyển dịch tài sản về các sàn được Bộ Tài chính cấp phép để tránh rủi ro bị phạt theo Nghị định 284/2026/NĐ-CP.',
      'Các tổ chức cung cấp dịch vụ cần đầu tư đồng bộ kiểm toán bảo mật định kỳ, bằng chứng dự trữ (Proof of Reserves) và quản trị rủi ro vận hành.',
    ],
  },
  {
    id: 'tax-accounting-regime',
    slug: 'thue-va-ke-toan-tai-san-ma-hoa',
    badge: 'Chuyên đề 03 • Thuế & Kế toán',
    title: 'Cơ chế Thuế 0,1% vs 20% và Chuẩn mực Kế toán Lưu ký Tài sản mã hóa',
    subtitle: 'Phân tích chi tiết Thông tư 32/2026/TT-BTC, Thông tư 41/2026/TT-BTC và Thông tư 15/2026/TT-BTC của Bộ Tài chính.',
    accentColor: '#7C3AED',
    legalBasis: [
      'Thông tư 32/2026/TT-BTC (27/03/2026) về GTGT, TNDN, TNCN',
      'Thông tư 41/2026/TT-BTC về kê khai, khấu trừ, nộp thuế thay',
      'Thông tư 15/2026/TT-BTC (04/03/2026) & Thông tư 99/2025/TT-BTC về kế toán',
    ],
    executiveSummary:
      'Bộ Tài chính áp dụng mô hình thuế tương đồng thị trường chứng khoán cho cá nhân và tổ chức nước ngoài (0,1% trên giá trị chuyển nhượng, khấu trừ tại nguồn), trong khi doanh nghiệp Việt Nam nộp 20% trên lợi nhuận ròng và hạch toán tách biệt tài sản lưu ký.',
    keyFindings: [
      {
        heading: 'Không chịu thuế GTGT đối với giao dịch chuyển nhượng',
        detail:
          'Việc xếp hoạt động chuyển nhượng, kinh doanh tài sản mã hóa vào đối tượng không chịu thuế GTGT giúp tránh đánh thuế trùng và giữ chi phí giao dịch cạnh tranh. Chỉ các dịch vụ phụ trợ thu phí của sàn mới chịu GTGT thông thường.',
        citation: 'Thông tư 32/2026/TT-BTC',
      },
      {
        heading: 'Thuế suất 0,1%/lần chuyển nhượng & Khấu trừ tại nguồn',
        detail:
          'Cá nhân (cư trú và không cư trú) nộp TNCN 0,1% trên giá chuyển nhượng từng lần; tổ chức nước ngoài nộp TNDN 0,1% trên doanh thu chuyển nhượng từng lần. Sàn giao dịch được cấp phép có trách nhiệm khấu trừ, kê khai và nộp thay.',
        citation: 'Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC',
      },
      {
        heading: 'Doanh nghiệp nội địa nộp 20% TNDN & Tách bảng cân đối kế toán',
        detail:
          'Doanh nghiệp thành lập tại Việt Nam tính thuế TNDN 20% trên thu nhập chịu thuế (giá bán trừ giá mua và chi phí hợp pháp). Về kế toán, tài sản mã hóa của khách hàng lưu ký không được ghi nhận là tài sản của sàn.',
        citation: 'Thông tư 32/2026/TT-BTC & Thông tư 15/2026/TT-BTC',
      },
    ],
    gapsAndRisks: [
      'Với cá nhân giao dịch lướt sóng tần suất cao hoặc bị lỗ, cơ chế thu 0,1% trên doanh thu bán mỗi lần vẫn phát sinh nghĩa vụ thuế bất kể lãi hay lỗ ròng cả năm.',
      'Chưa có hướng dẫn chi tiết cho các hình thức thu nhập on-chain đặc thù như staking rewards, airdrop, khai thác (mining) hoặc cung cấp thanh khoản (LP) ngoài sàn tập trung.',
    ],
    recommendations: [
      'Nhà đầu tư cá nhân cần tính trước chi phí thuế 0,1% mỗi lần bán vào biên lợi nhuận chiến lược (đặc biệt với chiến lược scalping/grid trading).',
      'Doanh nghiệp Việt Nam đầu tư tài sản mã hóa cần thiết lập sổ phụ kế toán theo dõi chính xác giá vốn và chứng từ giao dịch để đủ điều kiện khấu trừ khi quyết toán thuế TNDN 20%.',
    ],
  },
  {
    id: 'sanctions-criminal-boundary',
    slug: 'che-tai-xu-phat-va-ranh-gioi-hinh-su',
    badge: 'Chuyên đề 04 • Rủi ro & Chế tài',
    title: 'Nghị định 284/2026/NĐ-CP và Ranh giới Đỏ với Bộ luật Hình sự',
    subtitle: 'Hệ thống hóa các mức phạt hành chính 30–200 triệu đồng và các hành vi có nguy cơ bị truy cứu trách nhiệm hình sự.',
    accentColor: '#DC2626',
    legalBasis: [
      'Nghị định 284/2026/NĐ-CP (hiệu lực 01/09/2026)',
      'Bộ luật Hình sự 2015 sửa đổi 2017 (Điều 206, 290, 324)',
      'Nghị định 52/2024/NĐ-CP',
    ],
    executiveSummary:
      'Từ ngày 01/09/2026, giao dịch tài sản mã hóa ngoài hệ thống tổ chức được Bộ Tài chính cấp phép không còn là "vùng xám không bị xử lý" mà đã có khung phạt tiền cụ thể 30–100 triệu đồng với cá nhân và tới 200 triệu đồng với tổ chức.',
    keyFindings: [
      {
        heading: 'Phạt 30 – 50 triệu đồng khi giao dịch ngoài sàn cấp phép',
        detail:
          'Nhà đầu tư trong nước thực hiện giao dịch tài sản mã hóa không thông qua tổ chức cung cấp dịch vụ được Bộ Tài chính cấp phép bị xử phạt hành chính từ 30 đến 50 triệu đồng.',
        citation: 'Nghị định 284/2026/NĐ-CP',
      },
      {
        heading: 'Phạt 70 – 100 triệu đồng khi giao dịch sản phẩm chỉ dành cho NĐT nước ngoài',
        detail:
          'Hành vi nhà đầu tư trong nước mua bán các tài sản mã hóa chỉ được phép chào bán, phát hành riêng cho nhà đầu tư nước ngoài chịu khung phạt nặng hơn (70 – 100 triệu đồng).',
        citation: 'Nghị định 284/2026/NĐ-CP',
      },
      {
        heading: 'Ranh giới truy cứu trách nhiệm hình sự',
        detail:
          'Các hành vi lập dự án crypto giả mạo/lừa đảo chiếm đoạt tài sản (Điều 290 BLHS), sử dụng crypto làm phương tiện thanh toán bất hợp pháp đủ yếu tố cấu thành tội phạm (Điều 206 BLHS), hoặc dùng crypto để rửa tiền (Điều 324 BLHS) sẽ bị xử lý hình sự thay vì chỉ phạt hành chính.',
        citation: 'Điều 206, 290, 324 Bộ luật Hình sự',
      },
    ],
    gapsAndRisks: [
      'Trong giai đoạn chuyển tiếp 2026–2027 khi số lượng sàn được cấp phép còn hạn chế, nhà đầu tư nắm giữ tài sản trên ví tự quản (self-custody) hoặc sàn quốc tế cần theo dõi sát thông báo hướng dẫn chuyển đổi của Bộ Tài chính.',
      'Rủi ro lớn với các KOL/người ảnh hưởng quảng bá dự án phát hành token chưa đủ điều kiện hoặc sàn không phép.',
    ],
    recommendations: [
      'Không tham gia môi giới, quảng bá, tổ chức sự kiện kêu gọi vốn cho các dự án phát hành token chưa được phép tại Việt Nam.',
      'Tuyệt đối tránh giao dịch P2P với các tài khoản ngân hàng không rõ nguồn gốc để không vô tình dính líu tới đường dây lừa đảo hoặc rửa tiền (Điều 324 BLHS).',
    ],
  },
  {
    id: 'aml-kyc-fatf',
    slug: 'phong-chong-rua-tien-va-fatf',
    badge: 'Chuyên đề 05 • AML/KYC & FATF',
    title: 'Phòng, chống Rửa tiền (AML/KYC), 15 Dấu hiệu Đáng ngờ & Cam kết FATF',
    subtitle: 'Cách Việt Nam khóa lỗ hổng rửa tiền qua tài sản ảo để đáp ứng Khuyến nghị 15 của FATF.',
    accentColor: '#D97706',
    legalBasis: [
      'Luật Phòng, chống rửa tiền 14/2022/QH15 & Luật sửa đổi bổ sung',
      'Nghị định 19/2023/NĐ-CP hướng dẫn Luật PCRT',
      'Quy chế phối hợp BTC – BCA – NHNN (30/12/2026)',
    ],
    executiveSummary:
      'Toàn bộ kiến trúc pháp lý tài sản số của Việt Nam giai đoạn 2025–2027 gắn chặt với mục tiêu chiến lược: tuân thủ chuẩn mực chống rửa tiền của FATF, đưa VASP thành đối tượng báo cáo đầy đủ và kiểm soát khép kín dòng tiền giữa ngân hàng và blockchain.',
    keyFindings: [
      {
        heading: 'VASP trở thành đối tượng báo cáo bắt buộc',
        detail:
          'Tổ chức cung cấp dịch vụ tài sản mã hóa chịu nghĩa vụ tương đương ngân hàng: nhận biết khách hàng (KYC/CDD), xác định chủ sở hữu hưởng lợi (UBO), lưu hồ sơ tối thiểu theo luật định và báo cáo giao dịch giá trị lớn/đáng ngờ.',
        citation: 'Luật PCRT & Nghị định 19/2023/NĐ-CP',
      },
      {
        heading: 'Bộ 15 dấu hiệu giao dịch đáng ngờ đặc thù tài sản mã hóa',
        detail:
          'Pháp luật PCRT bổ sung nhóm 15 dấu hiệu nhận diện hành vi bất thường như chia nhỏ giao dịch dưới ngưỡng báo cáo, luân chuyển nhanh qua nhiều địa chỉ ví không có mục đích kinh tế, sử dụng công cụ trộn giao dịch (mixer) hoặc giao dịch gắn với ví bị trừng phạt.',
        citation: 'Luật sửa đổi, bổ sung Luật PCRT',
      },
      {
        heading: 'Giám sát liên thông 3 Bộ ngành',
        detail:
          'Quy chế phối hợp ký ngày 30/12/2026 kết nối thông tin giám sát giữa Bộ Tài chính, Bộ Công an và Ngân hàng Nhà nước giúp phát hiện sớm dòng tiền rửa tiền đi qua cổng ngân hàng – sàn tài sản mã hóa.',
        citation: 'Quy chế phối hợp 30/12/2026',
      },
    ],
    gapsAndRisks: [
      'Chi phí tuân thủ công nghệ giám sát on-chain (KYT/Travel Rule) và đội ngũ nhân sự tuân thủ AML rất cao đối với doanh nghiệp mới.',
      'Nguy cơ khóa tài khoản hoặc bị yêu cầu giải trình nguồn tiền đối với nhà đầu tư cá nhân nếu lịch sử giao dịch có tương tác với ví rủi ro cao.',
    ],
    recommendations: [
      'Nhà đầu tư nên duy trì hồ sơ giao dịch minh bạch, chỉ nạp/rút bằng tài khoản ngân hàng chính chủ và tránh tương tác với các dịch vụ trộn tiền (mixers) hoặc địa chỉ ví không rõ nguồn gốc.',
      'Doanh nghiệp VASP cần tích hợp giải pháp KYT (Know Your Transaction) tự động ngay từ lõi hệ thống.',
    ],
  },
  {
    id: 'ifc-and-sandboxes',
    slug: 'trung-tam-tai-chinh-quoc-te-va-sandbox',
    badge: 'Chuyên đề 06 • Thể chế & Sandbox',
    title: 'Phân định 3 Không gian Thử nghiệm: Trung tâm Tài chính Quốc tế, Sandbox Số và Sandbox Ngân hàng',
    subtitle: 'Bản đồ thẩm quyền giữa Nghị quyết 222/2025/QH15, Nghị định 353/2025/NĐ-CP và Nghị định 94/2025/NĐ-CP.',
    accentColor: '#059669',
    legalBasis: [
      'Nghị quyết 222/2025/QH15 (Trung tâm Tài chính Quốc tế TP.HCM & Đà Nẵng)',
      'Nghị định 353/2025/NĐ-CP (Sandbox công nghệ số)',
      'Nghị định 94/2025/NĐ-CP (Sandbox lĩnh vực ngân hàng)',
    ],
    executiveSummary:
      'Việt Nam hiện vận hành song song 3 cơ chế thử nghiệm khác nhau về phạm vi, đối tượng và cơ quan chủ quản. Hiểu đúng bản đồ thẩm quyền giúp doanh nghiệp Fintech, Web3 và nhà đầu tư tránh đi sai cửa pháp lý.',
    keyFindings: [
      {
        heading: 'Trung tâm Tài chính Quốc tế (NQ 222/2025/QH15)',
        detail:
          'Triển khai tại TP.HCM và Đà Nẵng từ 01/09/2025; mở không gian thể chế đặc thù cho tổ chức tài chính quốc tế, Fintech và tài sản số/tài sản mã hóa, nhưng bắt buộc tuân thủ tuyệt đối luật phòng chống rửa tiền Việt Nam.',
        citation: 'Nghị quyết 222/2025/QH15',
      },
      {
        heading: 'Sandbox Công nghệ số (NĐ 353/2025/NĐ-CP)',
        detail:
          'Cụ thể hóa Luật Công nghiệp công nghệ số 71/2025/QH15; dành cho sản phẩm, dịch vụ ứng dụng công nghệ số mới (blockchain hạ tầng, AI, định danh/dữ liệu số) gắn với tiêu chuẩn kỹ thuật và phát triển khu công nghệ số tập trung.',
        citation: 'Nghị định 353/2025/NĐ-CP',
      },
      {
        heading: 'Sandbox Ngân hàng (NĐ 94/2025/NĐ-CP) — Không dành cho Crypto',
        detail:
          'Do Ngân hàng Nhà nước quản lý từ 01/07/2025, chỉ áp dụng cho 3 giải pháp: Chấm điểm tín dụng, Open API và P2P Lending. Tài sản mã hóa không nằm trong phạm vi điều chỉnh của Nghị định này.',
        citation: 'Nghị định 94/2025/NĐ-CP',
      },
    ],
    gapsAndRisks: [
      'Các mô hình lai (ví dụ: tài sản thực token hóa RWA gắn với tín dụng hoặc bất động sản) có thể giao thoa thẩm quyền giữa Bộ Tài chính, NHNN và cơ quan điều hành IFC.',
    ],
    recommendations: [
      'Doanh nghiệp cần lập ma trận phân loại sản phẩm trước khi xin phép: Sàn/phát hành crypto → Bộ Tài chính (NQ 05); Hạ tầng/ứng dụng công nghệ số → Bộ KH&CN (NĐ 353); P2P/Open API/Credit Scoring → NHNN (NĐ 94); Mô hình tài chính xuyên biên giới → IFC TP.HCM/Đà Nẵng (NQ 222).',
    ],
  },
];

export const LEGAL_TIMELINE: LegalTimelineMilestone[] = [
  {
    period: '2015 – 2023',
    date: '2015 – 03/2023',
    title: 'Giai đoạn "Vùng xám" & Nền tảng Dân sự – PCRT',
    docCode: 'BLDS 2015 • Luật PCRT 14/2022 • NĐ 19/2023',
    phase: 'foundation',
    significance:
      'Tài sản mã hóa chưa có định nghĩa luật định; không được công nhận là phương tiện thanh toán. Luật PCRT 2022 và NĐ 19/2023 đặt nền móng đánh giá rủi ro rửa tiền theo lộ trình FATF.',
  },
  {
    period: '07/2024',
    date: '01/07/2024',
    title: 'Siết chặt Thanh toán Không dùng Tiền mặt',
    docCode: 'Nghị định 52/2024/NĐ-CP',
    phase: 'foundation',
    significance:
      'Thay thế NĐ 101/2012, chuẩn hóa khái niệm "tiền điện tử" gắn với VNĐ và tái khẳng định tiền mã hóa/crypto không phải phương tiện thanh toán hợp pháp.',
  },
  {
    period: '04 – 06/2025',
    date: '14/06/2025',
    title: 'Bước ngoặt Lập pháp: Thông qua Luật Công nghiệp Công nghệ số & NQ IFC',
    docCode: 'Luật 71/2025/QH15 • NQ 222/2025/QH15 • NĐ 94/2025',
    phase: 'legalization',
    significance:
      'Quốc hội lần đầu luật hóa "Tài sản số" (Điều 46–47) và thông qua Nghị quyết thành lập Trung tâm Tài chính Quốc tế tại TP.HCM & Đà Nẵng; Chính phủ tách bạch Sandbox Ngân hàng tại NĐ 94/2025.',
  },
  {
    period: '09/2025',
    date: '09/09/2025',
    title: 'Khởi động Thí điểm Thị trường Tài sản mã hóa (5 năm)',
    docCode: 'Nghị quyết 05/2025/NQ-CP',
    phase: 'pilot_launch',
    significance:
      'Chính phủ chính thức mở hành lang thí điểm thị trường giao dịch tài sản mã hóa có kiểm soát với ngưỡng vốn điều lệ sàn 10.000 tỷ đồng và chuẩn lưu ký ví lạnh đa chữ ký.',
  },
  {
    period: '01/2026',
    date: '01/01/2026',
    title: 'Luật Công nghiệp Công nghệ số chính thức có hiệu lực',
    docCode: 'Luật 71/2025/QH15 • NĐ 353/2025 • NĐ 354/2025',
    phase: 'legalization',
    significance:
      'Tài sản số chính thức trở thành tài sản hợp pháp theo Bộ luật Dân sự trên toàn lãnh thổ Việt Nam cùng các Nghị định hướng dẫn thi hành đồng bộ.',
  },
  {
    period: '03/2026',
    date: '04/03 & 27/03/2026',
    title: 'Ban hành Thông tư Kế toán & Thông tư Thuế Tài sản mã hóa',
    docCode: 'TT 15/2026/TT-BTC • TT 32/2026/TT-BTC • TT 41/2026/TT-BTC',
    phase: 'pilot_launch',
    significance:
      'Bộ Tài chính hoàn thiện khung kế toán tách bạch lưu ký và cơ chế thuế (miễn GTGT, 0,1% TNCN/lần, 20% TNDN doanh nghiệp nội địa, sàn khấu trừ tại nguồn).',
  },
  {
    period: '09/2026',
    date: '01/09/2026',
    title: 'Chế tài Xử phạt Hành chính chính thức có hiệu lực',
    docCode: 'Nghị định 284/2026/NĐ-CP',
    phase: 'enforcement',
    significance:
      'Áp dụng khung phạt 30–100 triệu đồng với cá nhân và tới 200 triệu đồng với tổ chức vi phạm quy định giao dịch ngoài sàn cấp phép hoặc chào bán trái phép.',
  },
  {
    period: '12/2026 – 2027',
    date: '30/12/2026 → 2027',
    title: 'Cấp phép Sàn đầu tiên (SCEX) & Bước vào Vận hành Thực tế',
    docCode: 'Giấy phép SCEX • Quy chế phối hợp BTC – BCA – NHNN',
    phase: 'enforcement',
    significance:
      'UBCKNN cấp giấy phép đầu tiên cho Sàn Giao dịch Tài sản mã hóa Sacom (SCEX); 3 Bộ ngành ký Quy chế phối hợp liên ngành, mở màn giai đoạn vận hành thực tế từ đầu năm 2027.',
  },
];

export const COMPLIANCE_PROFILES: ComplianceProfile[] = [
  {
    id: 'retail_vn',
    label: 'Nhà đầu tư Cá nhân VN',
    subtitle: 'Cá nhân cư trú tại Việt Nam sở hữu, mua bán tài sản mã hóa',
    accentColor: '#1D4ED8',
    allowed: [
      'Sở hữu hợp pháp tài sản số với tư cách tài sản theo Bộ luật Dân sự từ 01/01/2026.',
      'Mua bán, chuyển nhượng tài sản mã hóa thông qua các tổ chức cung cấp dịch vụ được Bộ Tài chính cấp phép (như SCEX và các sàn thí điểm được phê duyệt).',
      'Được miễn thuế GTGT đối với giao dịch chuyển nhượng tài sản mã hóa.',
    ],
    prohibitedOrRestricted: [
      'KHÔNG được dùng tài sản mã hóa làm phương tiện thanh toán hàng hóa, dịch vụ tại Việt Nam.',
      'KHÔNG được giao dịch qua tổ chức chưa được Bộ Tài chính cấp phép (phạt 30–50 triệu đồng).',
      'KHÔNG được giao dịch sản phẩm chỉ dành riêng chào bán cho nhà đầu tư nước ngoài (phạt 70–100 triệu đồng).',
    ],
    taxObligation: 'Thuế TNCN 0,1% trên giá trị chuyển nhượng từng lần giao dịch (sàn cấp phép khấu trừ và nộp thay); không chịu thuế GTGT.',
    keyPenalties: '30 – 100 triệu đồng (NĐ 284/2026/NĐ-CP); truy cứu hình sự nếu lừa đảo, rửa tiền hoặc thanh toán bất hợp pháp đủ yếu tố cấu thành tội phạm.',
    legalRefs: ['Luật 71/2025/QH15', 'TT 32/2026/TT-BTC', 'TT 41/2026/TT-BTC', 'NĐ 284/2026/NĐ-CP', 'NĐ 52/2024/NĐ-CP'],
  },
  {
    id: 'enterprise_vn',
    label: 'Doanh nghiệp / Tổ chức VN',
    subtitle: 'Pháp nhân thành lập theo pháp luật Việt Nam đầu tư hoặc nắm giữ tài sản mã hóa',
    accentColor: '#0F766E',
    allowed: [
      'Đầu tư, giao dịch tài sản mã hóa qua các sàn được cấp phép trong giai đoạn thí điểm.',
      'Hạch toán tài sản mã hóa trên sổ sách theo Thông tư 15/2026/TT-BTC và Thông tư 99/2025/TT-BTC.',
      'Được trừ giá mua và chi phí hợp pháp liên quan khi xác định thu nhập chịu thuế TNDN.',
    ],
    prohibitedOrRestricted: [
      'KHÔNG chấp nhận thanh toán hàng hóa, dịch vụ bằng crypto/stablecoin.',
      'KHÔNG hạch toán sai lệch hoặc che giấu nghĩa vụ thuế TNDN (Thông tư 15 không thay thế quy định thuế).',
      'Không tự ý huy động vốn hoặc phát hành token ra công chúng khi chưa đủ điều kiện thí điểm.',
    ],
    taxObligation: 'Thuế TNDN phổ thông 20% trên thu nhập chịu thuế (Giá bán − Giá mua − Chi phí hợp pháp); chuyển nhượng không chịu thuế GTGT.',
    keyPenalties: 'Phạt tiền tối đa 200 triệu đồng theo NĐ 284/2026/NĐ-CP; cộng thêm chế tài xử phạt hành chính về thuế và kế toán nếu kê khai sai.',
    legalRefs: ['TT 15/2026/TT-BTC', 'TT 32/2026/TT-BTC', 'TT 99/2025/TT-BTC', 'NĐ 284/2026/NĐ-CP'],
  },
  {
    id: 'vasp_issuer',
    label: 'Sàn giao dịch, Lưu ký & Tổ chức phát hành (VASP)',
    subtitle: 'Đơn vị tổ chức thị trường, cung cấp dịch vụ lưu ký hoặc phát hành tài sản mã hóa',
    accentColor: '#7C3AED',
    allowed: [
      'Tổ chức thị trường giao dịch, lưu ký, cung cấp nền tảng phát hành sau khi được Bộ Tài chính / UBCKNN cấp phép.',
      'Ghi nhận doanh thu cung cấp dịch vụ theo Thông tư 15/2026/TT-BTC.',
      'Tham gia cơ chế đặc thù tại Trung tâm Tài chính Quốc tế (TP.HCM, Đà Nẵng) khi đáp ứng điều kiện thành viên.',
    ],
    prohibitedOrRestricted: [
      'Bắt buộc đáp ứng vốn điều lệ tối thiểu 10.000 tỷ đồng và thẩm định an toàn thông tin của Bộ Công an.',
      'TUYỆT ĐỐI không trộn lẫn tài sản/tiền lưu ký của khách hàng vào tài sản của tổ chức; phải dùng ví lạnh đa chữ ký.',
      'Bắt buộc tuân thủ KYC/AML, 15 dấu hiệu giao dịch đáng ngờ và khấu trừ thuế thay nhà đầu tư.',
    ],
    taxObligation: 'TNDN 20% trên thu nhập từ cung cấp dịch vụ; dịch vụ phụ trợ thu phí chịu thuế GTGT theo quy định chung; thực hiện nghĩa vụ khấu trừ & nộp thuế thay nhà đầu tư (TT 41/2026/TT-BTC).',
    keyPenalties: 'Phạt tiền tới 200 triệu đồng, đình chỉ hoặc thu hồi giấy phép thí điểm theo NĐ 284/2026/NĐ-CP; chế tài PCRT và trách nhiệm hình sự nếu để xảy ra chiếm đoạt/rửa tiền.',
    legalRefs: ['NQ 05/2025/NQ-CP', 'TT 15/2026/TT-BTC', 'TT 41/2026/TT-BTC', 'NĐ 284/2026/NĐ-CP', 'Luật PCRT', 'Quy chế 30/12/2026'],
  },
  {
    id: 'foreign_investor',
    label: 'Nhà đầu tư & Tổ chức Nước ngoài',
    subtitle: 'Cá nhân không cư trú và quỹ/tổ chức không thành lập theo pháp luật Việt Nam',
    accentColor: '#D97706',
    allowed: [
      'Tham gia giao dịch tài sản mã hóa qua các tổ chức cung cấp dịch vụ được cấp phép tại Việt Nam.',
      'Tiếp cận các đợt chào bán, phát hành tài sản mã hóa dành cho nhà đầu tư nước ngoài trong khuôn khổ thí điểm và Trung tâm Tài chính Quốc tế.',
      'Áp dụng cơ chế thuế suất ấn định 0,1% trên doanh thu chuyển nhượng từng lần, minh bạch và dễ quyết toán.',
    ],
    prohibitedOrRestricted: [
      'Phải tuân thủ đầy đủ kiểm soát ngoại hối, xác thực định danh (KYC) và quy định PCRT của Việt Nam.',
      'Không thực hiện giao dịch chui ngoài hệ thống tổ chức được cấp phép.',
    ],
    taxObligation: 'Tổ chức nước ngoài: Thuế TNDN 0,1% trên doanh thu chuyển nhượng từng lần. Cá nhân không cư trú: Thuế TNCN 0,1% trên giá trị chuyển nhượng từng lần. Không chịu thuế GTGT.',
    keyPenalties: 'Khung phạt theo NĐ 284/2026/NĐ-CP và quy định quản lý ngoại hối, phòng chống rửa tiền.',
    legalRefs: ['TT 32/2026/TT-BTC', 'TT 41/2026/TT-BTC', 'NQ 05/2025/NQ-CP', 'NQ 222/2025/QH15'],
  },
];

export const LEGAL_FAQS: LegalFaqItem[] = [
  {
    id: 'faq-is-crypto-legal',
    question: 'Từ năm 2026–2027, sở hữu Bitcoin và tài sản mã hóa tại Việt Nam có hợp pháp không?',
    answer:
      'Có. Theo Điều 46–47 Luật Công nghiệp công nghệ số số 71/2025/QH15 (hiệu lực từ 01/01/2026), tài sản số và tài sản mã hóa chính thức được công nhận là tài sản theo Bộ luật Dân sự. Tuy nhiên, việc giao dịch phải thực hiện qua tổ chức được Bộ Tài chính cấp phép thí điểm và KHÔNG được sử dụng làm phương tiện thanh toán hàng hóa, dịch vụ.',
    citations: ['Luật 71/2025/QH15 (Điều 46–47)', 'Nghị quyết 05/2025/NQ-CP', 'Nghị định 52/2024/NĐ-CP'],
  },
  {
    id: 'faq-tax-rate',
    question: 'Nhà đầu tư cá nhân bán tài sản mã hóa phải nộp bao nhiêu thuế và nộp như thế nào?',
    answer:
      'Theo Thông tư 32/2026/TT-BTC, giao dịch chuyển nhượng tài sản mã hóa không chịu thuế GTGT. Cá nhân (cư trú và không cư trú) nộp thuế TNCN 0,1% trên giá trị chuyển nhượng từng lần giao dịch — tương tự giao dịch chứng khoán. Theo Thông tư 41/2026/TT-BTC, sàn giao dịch được cấp phép sẽ khấu trừ, kê khai và nộp thuế thay ngay khi phát sinh giao dịch.',
    citations: ['Thông tư 32/2026/TT-BTC', 'Thông tư 41/2026/TT-BTC'],
  },
  {
    id: 'faq-offshore-exchange',
    question: 'Giao dịch trên sàn quốc tế chưa được Bộ Tài chính cấp phép có bị phạt không?',
    answer:
      'Có rủi ro xử phạt trực tiếp. Theo Nghị định 284/2026/NĐ-CP (hiệu lực từ 01/09/2026), nhà đầu tư trong nước giao dịch tài sản mã hóa không thông qua tổ chức cung cấp dịch vụ được Bộ Tài chính cấp phép có thể bị phạt tiền từ 30.000.000 đồng đến 50.000.000 đồng.',
    citations: ['Nghị định 284/2026/NĐ-CP'],
  },
  {
    id: 'faq-enterprise-tax',
    question: 'Doanh nghiệp Việt Nam đầu tư tài sản mã hóa nộp thuế 0,1% hay 20%?',
    answer:
      'Doanh nghiệp thành lập theo pháp luật Việt Nam nộp thuế TNDN theo thuế suất phổ thông 20% trên thu nhập chịu thuế (bằng giá bán trừ giá mua và các chi phí hợp pháp liên quan), KHÔNG áp dụng mức 0,1% trên doanh thu như tổ chức nước ngoài. Đồng thời doanh nghiệp phải hạch toán theo Thông tư 15/2026/TT-BTC và Thông tư 99/2025/TT-BTC.',
    citations: ['Thông tư 32/2026/TT-BTC', 'Thông tư 15/2026/TT-BTC'],
  },
  {
    id: 'faq-bank-sandbox',
    question: 'Dự án ví crypto hoặc phát hành token có thể đăng ký Sandbox Ngân hàng theo Nghị định 94/2025/NĐ-CP không?',
    answer:
      'Không. Nghị định 94/2025/NĐ-CP về cơ chế thử nghiệm có kiểm soát trong lĩnh vực ngân hàng chỉ áp dụng cho 3 giải pháp Fintech là Chấm điểm tín dụng, Open API và Cho vay ngang hàng (P2P Lending). Các mô hình tài sản mã hóa chịu sự điều chỉnh của Nghị quyết 05/2025/NQ-CP (Bộ Tài chính) hoặc cơ chế tại Trung tâm Tài chính Quốc tế (Nghị quyết 222/2025/QH15).',
    citations: ['Nghị định 94/2025/NĐ-CP', 'Nghị quyết 05/2025/NQ-CP', 'Nghị quyết 222/2025/QH15'],
  },
  {
    id: 'faq-payment-ban',
    question: 'Cửa hàng hoặc doanh nghiệp có được nhận thanh toán bằng USDT hoặc Bitcoin không?',
    answer:
      'Tuyệt đối không. Dù tài sản mã hóa đã được công nhận là tài sản dân sự, Nghị định 52/2024/NĐ-CP vẫn quy định rõ tài sản mã hóa không phải là phương tiện thanh toán hợp pháp tại Việt Nam. Việc sử dụng crypto để thanh toán hàng hóa, dịch vụ vi phạm pháp luật thanh toán và có thể bị xử phạt hành chính hoặc truy cứu trách nhiệm hình sự theo Điều 206 Bộ luật Hình sự.',
    citations: ['Nghị định 52/2024/NĐ-CP', 'Điều 206 Bộ luật Hình sự'],
  },
];

export interface TaxEstimationInput {
  investorType: 'retail_vn' | 'enterprise_vn' | 'foreign_org';
  sellValueVnd: number;
  buyCostVnd: number;
  feeVnd: number;
  tradesCount: number;
}

export interface TaxEstimationResult {
  vatVnd: number;
  incomeTaxVnd: number;
  taxRateLabel: string;
  netProfitBeforeTaxVnd: number;
  netProfitAfterTaxVnd: number;
  effectiveRateOnProfitPct: number | null;
  withholdingNote: string;
  legalBasis: string;
}

/**
 * Ước tính nghĩa vụ thuế tài sản mã hóa theo Thông tư 32/2026/TT-BTC và Thông tư 41/2026/TT-BTC.
 */
export function estimateDigitalAssetTax(input: TaxEstimationInput): TaxEstimationResult {
  const sell = Math.max(0, Number.isFinite(input.sellValueVnd) ? input.sellValueVnd : 0);
  const buy = Math.max(0, Number.isFinite(input.buyCostVnd) ? input.buyCostVnd : 0);
  const fee = Math.max(0, Number.isFinite(input.feeVnd) ? input.feeVnd : 0);
  const trades = Math.max(1, Math.round(Number.isFinite(input.tradesCount) ? input.tradesCount : 1));

  const vatVnd = 0; // Hoạt động chuyển nhượng tài sản mã hóa không chịu thuế GTGT (TT 32/2026/TT-BTC)
  const netProfitBeforeTaxVnd = sell - buy - fee;

  if (input.investorType === 'enterprise_vn') {
    const taxableIncome = Math.max(0, netProfitBeforeTaxVnd);
    const incomeTaxVnd = Math.round(taxableIncome * 0.2);
    const netProfitAfterTaxVnd = netProfitBeforeTaxVnd - incomeTaxVnd;
    return {
      vatVnd,
      incomeTaxVnd,
      taxRateLabel: tx({
        vi: 'Thuế TNDN 20% trên thu nhập chịu thuế',
        en: '20% CIT on taxable net income',
        zh: '按应税净所得缴纳 20% 企业所得税',
      }),
      netProfitBeforeTaxVnd,
      netProfitAfterTaxVnd,
      effectiveRateOnProfitPct: netProfitBeforeTaxVnd > 0 ? (incomeTaxVnd / netProfitBeforeTaxVnd) * 100 : null,
      withholdingNote: tx({
        vi: 'Doanh nghiệp nội địa tự hạch toán theo Thông tư 15/2026/TT-BTC & Thông tư 99/2025/TT-BTC, kê khai và quyết toán thuế TNDN 20% trên lợi nhuận ròng (được trừ giá vốn và chi phí hợp lệ).',
        en: 'Domestic enterprises account under Circular 15/2026/TT-BTC & Circular 99/2025/TT-BTC, make quarterly provisional CIT payments, and finalize 20% CIT on net profit (deducting cost basis and documented fees).',
        zh: '越南境内企业依据第 15/2026/TT-BTC 号与第 99/2025/TT-BTC 号通告进行会计核算，按季预缴并按净利润（扣除成本与合规费用）汇算清缴 20% 企业所得税。',
      }),
      legalBasis: tx({
        vi: 'Thông tư 32/2026/TT-BTC & Thông tư 15/2026/TT-BTC',
        en: 'Circular 32/2026/TT-BTC & Circular 15/2026/TT-BTC',
        zh: '第 32/2026/TT-BTC 号与第 15/2026/TT-BTC 号通告',
      }),
    };
  }

  // Cá nhân (cư trú / không cư trú) và Tổ chức nước ngoài: 0,1% trên tổng giá trị chuyển nhượng từng lần
  // Lưu ý: nếu người dùng nhập giá trị chuyển nhượng trung bình mỗi lần và số lần giao dịch,
  // hoặc tổng giá trị chuyển nhượng (hàm nhận sellValueVnd là tổng giá trị bán của các lần giao dịch).
  const incomeTaxVnd = Math.round(sell * 0.001);
  const netProfitAfterTaxVnd = netProfitBeforeTaxVnd - incomeTaxVnd;
  const isForeign = input.investorType === 'foreign_org';

  return {
    vatVnd,
    incomeTaxVnd,
    taxRateLabel: isForeign
      ? tx({
          vi: 'Thuế TNDN 0,1% trên doanh thu chuyển nhượng từng lần',
          en: '0.1% CIT on transfer revenue per transaction',
          zh: '按每次转让收入缴纳 0.1% 企业所得税',
        })
      : tx({
          vi: 'Thuế TNCN 0,1% trên giá trị chuyển nhượng từng lần',
          en: '0.1% PIT on transfer value per transaction',
          zh: '按每次转让金额缴纳 0.1% 个人所得税',
        }),
    netProfitBeforeTaxVnd,
    netProfitAfterTaxVnd,
    effectiveRateOnProfitPct: netProfitBeforeTaxVnd > 0 ? (incomeTaxVnd / netProfitBeforeTaxVnd) * 100 : null,
    withholdingNote: tx({
      vi: `Sàn giao dịch được Bộ Tài chính cấp phép thực hiện khấu trừ, kê khai và nộp thuế thay ngay trong mỗi lần bán (${trades} giao dịch bán). Nghĩa vụ 0,1% phát sinh theo doanh thu chuyển nhượng kể cả khi giao dịch lỗ.`,
      en: `The MOF-licensed exchange withholds, declares, and remits tax automatically upon each sell execution (${trades} sell trades). The 0.1% turnover levy applies even on losing trades.`,
      zh: `财政部持牌交易所将在每次卖出成交时自动代扣代缴税款（共 ${trades} 笔卖出）。该 0.1% 交易额税在亏损交易中同样适用。`,
    }),
    legalBasis: tx({
      vi: 'Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC',
      en: 'Circular 32/2026/TT-BTC & Circular 41/2026/TT-BTC',
      zh: '第 32/2026/TT-BTC 号与第 41/2026/TT-BTC 号通告',
    }),
  };
}
