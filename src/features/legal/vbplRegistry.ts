export interface VbplFileRecord {
  id: string;
  code: string;
  shortTitle: string;
  issuedDate: string;
  effectiveDate: string;
  issuer: string;
  downloadUrl: string;
  fileName: string;
  fileFormat: 'DOCX' | 'DOC';
  formsZipUrl?: string;
  formsLabel?: string;
  audience: 'both' | 'individual' | 'organization';
  matchPatterns: string[];
}

export const VBPL_FILES: VbplFileRecord[] = [
  {
    id: 'luat-71-2025-qh15',
    code: 'Luật số 71/2025/QH15',
    shortTitle: 'Luật Công nghiệp công nghệ số (Điều 46–48: Tài sản số)',
    issuedDate: '14/06/2025',
    effectiveDate: '01/01/2026',
    issuer: 'Quốc hội khóa XV',
    downloadUrl: '/vbpl/luat-71-2025-qh15-cong-nghiep-cong-nghe-so.docx',
    fileName: 'Luat-71-2025-QH15-Cong-nghiep-cong-nghe-so.docx',
    fileFormat: 'DOCX',
    audience: 'both',
    matchPatterns: ['71/2025/qh15', 'luật 71/2025', 'luật 71', 'law 71', '71/2025', 'luật công nghiệp công nghệ số'],
  },
  {
    id: 'nq-05-2025-nq-cp',
    code: 'Nghị quyết số 05/2025/NQ-CP',
    shortTitle: 'Thí điểm thị trường tài sản mã hóa tại Việt Nam (5 năm)',
    issuedDate: '09/09/2025',
    effectiveDate: '09/09/2025',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-quyet-05-2025-nq-cp-thi-diem-thi-truong-tai-san-ma-hoa.docx',
    fileName: 'Nghi-quyet-05-2025-NQ-CP-Thi-diem-tai-san-ma-hoa.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-quyet-05-2025-nq-cp.zip',
    formsLabel: 'Tải 9 Biểu mẫu gốc (Mẫu 01–09 NQ 05)',
    audience: 'both',
    matchPatterns: ['05/2025/nq-cp', 'nq 05/2025', 'nq 05', 'nghị quyết 05', 'resolution 05', '05/2025'],
  },
  {
    id: 'nd-284-2026-nd-cp',
    code: 'Nghị định số 284/2026/NĐ-CP',
    shortTitle: 'Xử phạt vi phạm hành chính về tài sản mã hóa & thị trường tài sản mã hóa',
    issuedDate: '16/07/2026',
    effectiveDate: '01/09/2026',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-dinh-284-2026-nd-cp-xu-phat-vi-pham-tai-san-ma-hoa.docx',
    fileName: 'Nghi-dinh-284-2026-ND-CP-Xu-phat-tai-san-ma-hoa.docx',
    fileFormat: 'DOCX',
    audience: 'both',
    matchPatterns: ['284/2026/nđ-cp', '284/2026/nd-cp', '284/2026', 'nđ 284', 'nghị định 284', 'decree 284'],
  },
  {
    id: 'tt-32-2026-tt-btc',
    code: 'Thông tư số 32/2026/TT-BTC',
    shortTitle: 'Hướng dẫn thuế GTGT, TNDN và TNCN đối với tài sản mã hóa',
    issuedDate: '27/03/2026',
    effectiveDate: '27/03/2026',
    issuer: 'Bộ Tài chính',
    downloadUrl: '/vbpl/thong-tu-32-2026-tt-btc-thue-tai-san-ma-hoa.docx',
    fileName: 'Thong-tu-32-2026-TT-BTC-Thue-tai-san-ma-hoa.docx',
    fileFormat: 'DOCX',
    audience: 'both',
    matchPatterns: ['32/2026/tt-btc', 'tt 32/2026', 'tt 32', 'thông tư 32', 'circular 32', '32/2026'],
  },
  {
    id: 'tt-41-2026-tt-btc',
    code: 'Thông tư số 41/2026/TT-BTC',
    shortTitle: 'Hướng dẫn kê khai, khấu trừ, nộp thuế, quyết toán thuế tài sản mã hóa',
    issuedDate: '06/04/2026',
    effectiveDate: '06/04/2026',
    issuer: 'Bộ Tài chính',
    downloadUrl: '/vbpl/thong-tu-41-2026-tt-btc-ke-khai-khau-tru-thue-tai-san-ma-hoa.docx',
    fileName: 'Thong-tu-41-2026-TT-BTC-Ke-khai-khau-tru-thue-TSMH.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-thong-tu-41-2026-tt-btc.zip',
    formsLabel: 'Tải 3 Biểu mẫu thuế (01/TSMH, 01-1/BK-TSMH, 01/CTKT-TSMH)',
    audience: 'both',
    matchPatterns: ['41/2026/tt-btc', 'tt 41/2026', 'tt 41', 'thông tư 41', 'circular 41', '41/2026', '01/tsmh', '01/ctkt-tsmh'],
  },
  {
    id: 'luat-23-2026-qh16',
    code: 'Luật số 23/2026/QH16',
    shortTitle: 'Sửa đổi Luật NHNN, Luật Phòng chống rửa tiền (Điều 33a: 15 dấu hiệu) & Luật TCTD',
    issuedDate: '24/08/2026',
    effectiveDate: '01/12/2026',
    issuer: 'Quốc hội khóa XVI',
    downloadUrl: '/vbpl/luat-23-2026-qh16-sua-doi-luat-nhnn-pcrt-tctd.docx',
    fileName: 'Luat-23-2026-QH16-Sua-doi-Luat-NHNN-PCRT-TCTD.docx',
    fileFormat: 'DOCX',
    audience: 'both',
    matchPatterns: ['23/2026/qh16', 'luật 23/2026', 'law 23/2026', '23/2026', 'điều 33a', 'article 33a', '第33a条', '15 dấu hiệu'],
  },
  {
    id: 'qd-96-qd-btc',
    code: 'Quyết định số 96/QĐ-BTC',
    shortTitle: 'Công bố 03 thủ tục hành chính cấp, điều chỉnh, thu hồi giấy phép VASP',
    issuedDate: '20/01/2026',
    effectiveDate: '20/01/2026',
    issuer: 'Bộ Tài chính',
    downloadUrl: '/vbpl/quyet-dinh-96-qd-btc-thu-tuc-hanh-chinh-tai-san-ma-hoa.docx',
    fileName: 'Quyet-dinh-96-QD-BTC-Thu-tuc-hanh-chinh-TSMH.docx',
    fileFormat: 'DOCX',
    audience: 'organization',
    matchPatterns: ['96/qđ-btc', '96/qd-btc', 'qđ 96', 'quyết định 96', 'decision 96'],
  },
  {
    id: 'nd-353-2025-nd-cp',
    code: 'Nghị định số 353/2025/NĐ-CP',
    shortTitle: 'Hướng dẫn Luật Công nghiệp công nghệ số & Cơ chế thử nghiệm (Sandbox số)',
    issuedDate: '31/12/2025',
    effectiveDate: '01/01/2026',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-dinh-353-2025-nd-cp-huong-dan-luat-cong-nghiep-cong-nghe-so.docx',
    fileName: 'Nghi-dinh-353-2025-ND-CP-Huong-dan-Luat-CNCNS.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-353-2025-nd-cp.zip',
    formsLabel: 'Tải 11 Biểu mẫu Sandbox công nghệ số (TNCNS01–11)',
    audience: 'organization',
    matchPatterns: ['353/2025/nđ-cp', '353/2025/nd-cp', '353/2025', 'nđ 353', 'nghị định 353', 'decree 353'],
  },
  {
    id: 'nq-222-2025-qh15',
    code: 'Nghị quyết số 222/2025/QH15',
    shortTitle: 'Về Trung tâm Tài chính Quốc tế tại Việt Nam (TP.HCM và Đà Nẵng)',
    issuedDate: '27/06/2025',
    effectiveDate: '01/09/2025',
    issuer: 'Quốc hội khóa XV',
    downloadUrl: '/vbpl/nghi-quyet-222-2025-qh15-trung-tam-tai-chinh-quoc-te.docx',
    fileName: 'Nghi-quyet-222-2025-QH15-Trung-tam-tai-chinh-quoc-te.docx',
    fileFormat: 'DOCX',
    audience: 'organization',
    matchPatterns: ['222/2025/qh15', '222/2025', 'nq 222', 'nghị quyết 222', 'resolution 222'],
  },
  {
    id: 'nd-94-2025-nd-cp',
    code: 'Nghị định số 94/2025/NĐ-CP',
    shortTitle: 'Cơ chế thử nghiệm có kiểm soát (Sandbox) trong lĩnh vực ngân hàng',
    issuedDate: '29/04/2025',
    effectiveDate: '01/07/2025',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-dinh-94-2025-nd-cp-sandbox-ngan-hang.docx',
    fileName: 'Nghi-dinh-94-2025-ND-CP-Sandbox-ngan-hang.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-94-2025-nd-cp.zip',
    formsLabel: 'Tải 17 Biểu mẫu & Phụ lục Sandbox Ngân hàng',
    audience: 'organization',
    matchPatterns: ['94/2025/nđ-cp', '94/2025/nd-cp', '94/2025', 'nđ 94', 'nghị định 94', 'decree 94'],
  },
  {
    id: 'nd-52-2024-nd-cp',
    code: 'Nghị định số 52/2024/NĐ-CP',
    shortTitle: 'Quy định về thanh toán không dùng tiền mặt',
    issuedDate: '15/05/2024',
    effectiveDate: '01/07/2024',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-dinh-52-2024-nd-cp-thanh-toan-khong-dung-tien-mat.docx',
    fileName: 'Nghi-dinh-52-2024-ND-CP-Thanh-toan-khong-dung-tien-mat.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-nghi-dinh-52-2024-nd-cp.zip',
    formsLabel: 'Tải 16 Biểu mẫu NĐ 52/2024/NĐ-CP',
    audience: 'both',
    matchPatterns: ['52/2024/nđ-cp', '52/2024/nd-cp', '52/2024', 'nđ 52', 'nghị định 52', 'decree 52'],
  },
  {
    id: 'luat-14-2022-qh15',
    code: 'Luật số 14/2022/QH15',
    shortTitle: 'Luật Phòng, chống rửa tiền năm 2022',
    issuedDate: '15/11/2022',
    effectiveDate: '01/03/2023',
    issuer: 'Quốc hội khóa XV',
    downloadUrl: '/vbpl/luat-14-2022-qh15-phong-chong-rua-tien.doc',
    fileName: 'Luat-14-2022-QH15-Phong-chong-rua-tien.doc',
    fileFormat: 'DOC',
    audience: 'both',
    matchPatterns: ['14/2022/qh15', '14/2022', 'luật pcrt', 'luật phòng, chống rửa tiền', 'aml law'],
  },
  {
    id: 'nd-19-2023-nd-cp',
    code: 'Nghị định số 19/2023/NĐ-CP',
    shortTitle: 'Hướng dẫn chi tiết thi hành Luật Phòng, chống rửa tiền',
    issuedDate: '28/04/2023',
    effectiveDate: '28/04/2023',
    issuer: 'Chính phủ',
    downloadUrl: '/vbpl/nghi-dinh-19-2023-nd-cp-huong-dan-luat-phong-chong-rua-tien.docx',
    fileName: 'Nghi-dinh-19-2023-ND-CP-Huong-dan-Luat-PCRT.docx',
    fileFormat: 'DOCX',
    formsZipUrl: '/vbpl/phu-luc-danh-gia-rui-ro-quoc-gia-ve-rua-tien-nd-19-2023.docx',
    formsLabel: 'Tải Phụ lục Đánh giá Rủi ro Quốc gia về Rửa tiền',
    audience: 'organization',
    matchPatterns: ['19/2023/nđ-cp', '19/2023/nd-cp', '19/2023', 'nđ 19/2023', 'nghị định 19', 'decree 19'],
  },
  {
    id: 'qd-11-2023-qd-ttg',
    code: 'Quyết định số 11/2023/QĐ-TTg',
    shortTitle: 'Mức giao dịch có giá trị lớn phải báo cáo (400 triệu đồng)',
    issuedDate: '27/04/2023',
    effectiveDate: '01/12/2023',
    issuer: 'Thủ tướng Chính phủ',
    downloadUrl: '/vbpl/quyet-dinh-11-2023-qd-ttg-muc-giao-dich-gia-tri-lon-400-trieu.doc',
    fileName: 'Quyet-dinh-11-2023-QD-TTg-Muc-400-trieu.doc',
    fileFormat: 'DOC',
    audience: 'both',
    matchPatterns: ['11/2023/qđ-ttg', '11/2023/qd-ttg', '11/2023', 'qđ 11/2023', 'quyết định 11', 'decision 11'],
  },
  {
    id: 'tt-09-2023-tt-nhnn',
    code: 'Thông tư số 09/2023/TT-NHNN',
    shortTitle: 'Hướng dẫn thực hiện Luật Phòng, chống rửa tiền (500tr / 1.000 USD)',
    issuedDate: '28/07/2023',
    effectiveDate: '28/07/2023',
    issuer: 'Ngân hàng Nhà nước Việt Nam',
    downloadUrl: '/vbpl/thong-tu-09-2023-tt-nhnn-huong-dan-phong-chong-rua-tien.doc',
    fileName: 'Thong-tu-09-2023-TT-NHNN-Huong-dan-PCRT.doc',
    fileFormat: 'DOC',
    formsZipUrl: '/vbpl/bieu-mau/bieu-mau-thong-tu-09-2023-tt-nhnn.zip',
    formsLabel: 'Tải 8 Biểu mẫu Báo cáo PCRT (Mẫu 01–07 & Phụ lục I)',
    audience: 'both',
    matchPatterns: ['09/2023/tt-nhnn', '09/2023', 'tt 09/2023', 'thông tư 09', 'circular 09'],
  },
];

export const VBPL_BY_ID: Record<string, VbplFileRecord> = Object.fromEntries(
  VBPL_FILES.map((item) => [item.id, item]),
);

/**
 * Tìm tất cả các tệp văn bản gốc khớp với một chuỗi trích dẫn pháp lý
 * (ví dụ "Điều 46 Luật 71/2025/QH15 & NQ 05/2025/NQ-CP").
 */
export function resolveVbplMatches(citationText: string): VbplFileRecord[] {
  const lower = citationText.toLowerCase();
  const seen = new Set<string>();
  const matches: VbplFileRecord[] = [];
  for (const doc of VBPL_FILES) {
    if (seen.has(doc.id)) continue;
    if (doc.matchPatterns.some((pat) => lower.includes(pat))) {
      seen.add(doc.id);
      matches.push(doc);
    }
  }
  return matches;
}

export function resolvePrimaryVbpl(citationText: string): VbplFileRecord | undefined {
  return resolveVbplMatches(citationText)[0];
}

/**
 * Nguyên văn 15 dấu hiệu giao dịch đáng ngờ trong lĩnh vực tài sản mã hóa
 * theo Điều 33a Luật Phòng, chống rửa tiền (bổ sung bởi Khoản 9 Điều 2 Luật số 23/2026/QH16, hiệu lực 01/12/2026).
 */
export const ARTICLE_33A_SUSPICIOUS_SIGNS: Array<{
  num: number;
  title: string;
  exactRule: string;
  individualTip: string;
  organizationControl: string;
}> = [
  {
    num: 1,
    title: 'Chia nhỏ giao dịch né ngưỡng hoặc giao dịch dồn dập',
    exactRule:
      'Chia nhỏ giao dịch tài sản mã hóa thành nhiều khoản có giá trị thấp hơn mức quy định về nhận biết khách hàng hoặc báo cáo, hoặc thực hiện nhiều giao dịch giá trị lớn trong thời gian ngắn không có mục đích kinh doanh rõ ràng.',
    individualTip: 'Không cố tình chia nhỏ lệnh nạp/rút dưới 400 triệu đ hay 1.000 USD để né báo cáo.',
    organizationControl: 'Thiết lập cảnh báo Structuring / Smurfing tự động gom tổng theo ngày/tuần.',
  },
  {
    num: 2,
    title: 'Bất thường ngay sau khi mở tài khoản hoặc tài khoản "ngủ đông"',
    exactRule:
      'Nạp, giao dịch và rút liên tiếp trong thời gian rất ngắn ngay sau khi mở tài khoản; nạp lần đầu giá trị rất lớn; hoặc tài khoản không hoạt động lâu ngày bỗng phát sinh giao dịch giá trị/tần suất cao bất thường.',
    individualTip: 'Nếu nạp khoản tiền lớn lần đầu hoặc kích hoạt lại tài khoản cũ, chuẩn bị sẵn chứng từ nguồn tiền.',
    organizationControl: 'Kích hoạt quy trình soát xét EDD đối với tài khoản mới/dormant có biến động đột biến.',
  },
  {
    num: 3,
    title: 'Chuyển ngay tới VASP ở quốc gia rủi ro cao (danh sách FATF)',
    exactRule:
      'Chuyển ngay tài sản mã hóa tới nhiều VASP tại quốc gia/vùng lãnh thổ nằm trong danh sách cảnh báo của FATF hoặc chưa có đủ khung pháp lý PCRT mà không có mối liên hệ hợp lý với nơi cư trú/hoạt động.',
    individualTip: 'Tránh rút tài sản sang các sàn offshore đặt tại vùng tài phán rủi ro cao theo danh sách FATF.',
    organizationControl: 'Cập nhật tự động danh sách quốc gia rủi ro cao FATF và Travel Rule counterparty screening.',
  },
  {
    num: 4,
    title: 'Chuyển đổi lòng vòng hoặc chấp nhận lỗ/phí bất thường',
    exactRule:
      'Chuyển đổi sang nhiều loại tài sản mã hóa khác nhau không vì mục đích đầu tư hợp lý, hoặc đổi sang tiền pháp định trong điều kiện bất lợi về giá, chấp nhận thua lỗ hoặc chịu phí cao bất thường.',
    individualTip: 'Tránh thực hiện chuỗi swap lòng vòng vô nghĩa giữa nhiều token chỉ để rút tiền mặt.',
    organizationControl: 'Giám sát hành vi chain-hopping / rapid asset conversion bất lợi về kinh tế.',
  },
  {
    num: 5,
    title: 'Tập trung nhiều ví về một đích hoặc phân tán đồng loạt (Fan-in / Fan-out)',
    exactRule:
      'Nhiều tài khoản hoặc nhiều địa chỉ ví không có mối liên hệ rõ ràng cùng chuyển về cùng một địa chỉ ví, hoặc một tài khoản chuyển tới nhiều địa chỉ ví với giá trị tương đương nhau liên tiếp trong thời gian ngắn.',
    individualTip: 'Không dùng tài khoản sàn cá nhân để thu gom hộ hoặc phân phối tiền/token cho nhiều người lạ.',
    organizationControl: 'Phân tích đồ thị on-chain phát hiện mô hình fan-in / fan-out bất thường.',
  },
  {
    num: 6,
    title: 'Dùng coin ẩn danh hoặc dịch vụ trộn giao dịch (Mixer / Tumbler)',
    exactRule:
      'Thực hiện giao dịch tài sản mã hóa có tính năng tăng cường ẩn danh, dịch vụ trộn giao dịch hoặc chuyển đổi nhiều lần từ sổ cái công khai sang tài sản ẩn danh làm gián đoạn truy vết.',
    individualTip: 'Tuyệt đối không sử dụng mixer/tumbler hoặc privacy coin để nạp vào sàn cấp phép.',
    organizationControl: 'Chặn và báo cáo ngay lập tức tài sản có lịch sử tương tác với mixer/privacy protocols.',
  },
  {
    num: 7,
    title: 'Liên quan đến ví darknet, tống tiền, lừa đảo, cờ bạc hoặc tài sản bị đánh cắp',
    exactRule:
      'Giao dịch từ địa chỉ ví hoặc VASP đã được cơ quan có thẩm quyền xác định/cảnh báo liên quan đến trang mạng ẩn danh bất hợp pháp, tống tiền, lừa đảo, cờ bạc trực tuyến trái phép hoặc tài sản bị hack.',
    individualTip: 'Không nhận crypto từ nguồn cờ bạc online, P2P lạ hoặc dự án không minh bạch.',
    organizationControl: 'Tích hợp KYT (Know Your Transaction) kiểm tra danh sách đen/sanctions theo thời gian thực.',
  },
  {
    num: 8,
    title: 'Dùng công cụ ẩn danh IP (VPN/Tor) hoặc nhiều tài khoản chung thiết bị',
    exactRule:
      'Truy cập nền tảng VASP qua công cụ ẩn danh danh tính/IP hoặc nhiều tài khoản đứng tên danh tính khác nhau nhưng vận hành từ cùng một thiết bị hoặc địa chỉ IP.',
    individualTip: 'Tắt VPN/Tor khi đăng nhập sàn cấp phép; không đăng nhập hộ tài khoản của người khác trên cùng máy.',
    organizationControl: 'Lưu trữ & đối soát lịch sử IP, device fingerprint tối thiểu 10 năm trên máy chủ tại VN (Đ.15 NQ 05).',
  },
  {
    num: 9,
    title: 'Từ chối/trì hoãn KYC hoặc tài liệu có dấu hiệu giả mạo',
    exactRule:
      'Khách hàng từ chối, trì hoãn cung cấp tài liệu KYC/nguồn gốc tài sản; cung cấp giấy tờ giả mạo, thông tin không nhất quán hoặc không giải thích hợp lý về mục đích giao dịch và bên đối tác.',
    individualTip: 'Cập nhật Căn cước điện tử/CCCD chính chủ và trả lời trung thực khi sàn yêu cầu xác minh.',
    organizationControl: 'Từ chối giao dịch và lập báo cáo STR khi khách hàng không vượt qua KYC/EDD.',
  },
  {
    num: 10,
    title: 'Ví xuất hiện trên nguồn công khai bất hợp pháp hoặc qua cầu nối liên chuỗi rủi ro cao',
    exactRule:
      'Địa chỉ ví xuất hiện trên nguồn thông tin công khai liên quan đến hoạt động bất hợp pháp hoặc tài sản nạp/rút có lịch sử đi qua các cầu nối liên chuỗi (cross-chain bridge) được đánh giá rủi ro cao.',
    individualTip: 'Kiểm tra độ uy tín của cầu nối liên chuỗi trước khi chuyển tài sản về sàn.',
    organizationControl: 'Đánh giá rủi ro cross-chain bridge trong bộ quy tắc chấm điểm KYT.',
  },
  {
    num: 11,
    title: 'Đứng tên hộ, bị lợi dụng làm trung gian hoặc nạn nhân lừa đảo',
    exactRule:
      'Khách hàng có dấu hiệu đứng tên hộ, bị lợi dụng làm trung gian hoặc là nạn nhân lừa đảo (kể cả hiểu biết hạn chế nhưng giao dịch tần suất/giá trị lớn không tương xứng hồ sơ hoặc giao dịch theo chỉ dẫn bên thứ ba).',
    individualTip: 'Tuyệt đối KHÔNG cho thuê, cho mượn, đứng tên hộ tài khoản sàn hoặc tài khoản ngân hàng.',
    organizationControl: 'Cảnh báo rủi ro "tài khoản cho thuê/mule account" và liên hệ xác minh trực tiếp khách hàng.',
  },
  {
    num: 12,
    title: 'Nguồn tài sản từ ICO gian lận hoặc sàn thiếu kiểm soát PCRT',
    exactRule:
      'Nguồn tài sản chủ yếu hình thành từ đợt phát hành lần đầu (ICO) thiếu minh bạch/có dấu hiệu gian lận, hoặc trực tiếp từ dịch vụ trộn giao dịch hay VASP thiếu kiểm soát PCRT.',
    individualTip: 'Lưu giữ lịch sử mua bán minh bạch chứng minh nguồn gốc tài sản trước khi nạp lên sàn nội địa.',
    organizationControl: 'Xác minh nguồn gốc tài sản (Source of Wealth / Source of Funds) khi nạp lớn.',
  },
  {
    num: 13,
    title: 'Giao dịch với VASP không rõ tư cách pháp lý hoặc bị đình chỉ/thu hồi phép',
    exactRule:
      'Giao dịch với VASP không xác định được tư cách pháp lý hợp lệ, hoạt động tại nước chưa có khung pháp lý, không có trong danh sách cấp phép sở tại hoặc đã bị cảnh báo/đình chỉ/thu hồi phép.',
    individualTip: 'Chỉ giao dịch với VASP nằm trong danh sách được Bộ Tài chính công bố cấp phép.',
    organizationControl: 'Duy trì danh sách VASP đối tác được phép (VASP whitelist) và rà soát định kỳ.',
  },
  {
    num: 14,
    title: 'Ghi chú giao dịch bất thường, đổi thông tin xác thực liên tục hoặc IP không khớp',
    exactRule:
      'Nội dung ghi chú giao dịch có dấu hiệu bất hợp pháp; khách hàng thường xuyên đổi thông tin nhận dạng/xác thực; giao dịch từ IP không nhất quán với nơi cư trú hoặc mở nhiều tài khoản từ cùng một IP.',
    individualTip: 'Ghi nội dung chuyển khoản rõ ràng, tránh đổi số điện thoại/email/thiết bị xác thực liên tục bất thường.',
    organizationControl: 'Giám sát từ khóa nội dung chuyển tiền và tần suất thay đổi thông tin bảo mật.',
  },
  {
    num: 15,
    title: 'Giao dịch qua VASP có trụ sở tại vùng tài phán rủi ro cao theo FATF',
    exactRule:
      'Khách hàng thực hiện giao dịch thông qua VASP có trụ sở hoặc hoạt động tại quốc gia/vùng lãnh thổ nằm trong danh sách cảnh báo của FATF hoặc chưa ban hành đủ khung pháp lý PCRT đối với tài sản mã hóa.',
    individualTip: 'Hạn chế nạp/rút qua các nền tảng đặt trụ sở tại vùng lãnh thổ không chịu giám sát PCRT.',
    organizationControl: 'Áp dụng biện pháp tăng cường (EDD) hoặc chặn luồng chuyển đến/từ vùng tài phán danh sách đen/xám FATF.',
  },
];
