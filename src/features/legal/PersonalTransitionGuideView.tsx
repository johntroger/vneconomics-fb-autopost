import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Info,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import { CitationBadge, CitationDownloadList } from './LegalCitationLinks.tsx';

export type ActivityPostDeadlineStatus = 'allowed' | 'caution_gap' | 'prohibited';

export interface PersonalActivityComparison {
  id: string;
  title: string;
  category: 'exchange' | 'wallet_defi' | 'payment_promo' | 'aml_tax';
  beforeDec2026: string;
  duringTransition: string;
  afterJun24_2027: string;
  statusAfter: ActivityPostDeadlineStatus;
  penaltyOrRisk: string;
  referenceNote: string;
  citations: string[];
  selfCheckPrompt: string;
}

export const SCEX_LICENSE_DATE = '2026-12-24';
export const TRANSITION_DEADLINE_DATE = '2027-06-24';

export const PERSONAL_ACTIVITIES_MATRIX: PersonalActivityComparison[] = [
  {
    id: 'spot-offshore',
    title: '1. Mua bán Spot trên sàn quốc tế chưa được Bộ Tài chính cấp phép (Binance, OKX, Bybit...)',
    category: 'exchange',
    beforeDec2026:
      'Thuộc "vùng xám" chưa có sàn thí điểm trong nước; chưa có chế tài xử phạt hành chính chuyên biệt cho hành vi giao dịch trên sàn quốc tế.',
    duringTransition:
      'Giai đoạn chuyển tiếp 06 tháng (24/12/2026 – 24/06/2027): Nhà đầu tư được mở tài khoản tại VASP được BTC cấp phép (như SCEX) để chuẩn bị chuyển đổi và lưu ký hợp pháp.',
    afterJun24_2027:
      'KHÔNG ĐƯỢC PHÉP đối với nhà đầu tư trong nước. Mọi giao dịch tài sản mã hóa phải thực hiện qua VASP được Bộ Tài chính cấp phép.',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt 30 – 50 triệu đồng (Điều 9 K1 NĐ 284/2026) hoặc truy cứu hình sự tùy tính chất, mức độ (K2 Đ7 NQ 05).',
    referenceNote:
      'Tham khảo: Rà soát danh mục tài sản đang để trên sàn offshore, xuất đầy đủ lịch sử giao dịch (CSV/sao kê) làm bằng chứng nguồn gốc tài sản và theo dõi danh sách các VASP được Bộ Tài chính cấp phép trước mốc 24/06/2027.',
    citations: ['Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP', 'Khoản 1 Điều 9 Nghị định 284/2026/NĐ-CP'],
    selfCheckPrompt: 'Tôi vẫn đang mua bán Spot trên các sàn quốc tế (chưa được Bộ Tài chính cấp phép)',
  },
  {
    id: 'p2p-offshore',
    title: '2. Giao dịch P2P đổi USDT ↔ VNĐ qua tài khoản ngân hàng cá nhân trên sàn quốc tế',
    category: 'exchange',
    beforeDec2026:
      'Phổ biến nhưng tiềm ẩn rủi ro cao bị khóa tài khoản ngân hàng do vô tình nhận tiền từ tài khoản liên quan lừa đảo/rửa tiền.',
    duringTransition:
      'Rủi ro AML tăng mạnh sau khi Luật 23/2026/QH16 có hiệu lực (01/12/2026) và Quy chế liên ngành BTC – BCA – NHNN vận hành (30/12/2026).',
    afterJun24_2027:
      'KHÔNG ĐƯỢC PHÉP (vừa là giao dịch ngoài VASP cấp phép, vừa có nguy cơ cực cao dính dòng tiền bẩn/rửa tiền P2P).',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt 30 – 50 triệu đồng (NĐ 284/2026) + rủi ro phong tỏa tài khoản ngân hàng / liên đới Điều 324 BLHS nếu dính tiền phạm tội.',
    referenceNote:
      'Tham khảo: Hạn chế tối đa giao dịch P2P với các thương nhân/tài khoản ngân hàng cá nhân không rõ nguồn gốc; ưu tiên kênh nạp/rút VNĐ chính chủ qua hệ thống VASP được cấp phép.',
    citations: ['Điều 9 Nghị định 284/2026/NĐ-CP', 'Điều 33a Luật 23/2026/QH16'],
    selfCheckPrompt: 'Tôi thường mua/bán USDT qua P2P bằng tài khoản ngân hàng cá nhân trên sàn nước ngoài',
  },
  {
    id: 'futures-margin-offshore',
    title: '3. Giao dịch Phái sinh (Futures), Đòn bẩy (Margin) & Copy Trading trên sàn quốc tế',
    category: 'exchange',
    beforeDec2026:
      'Không được pháp luật Việt Nam bảo vệ khi xảy ra tranh chấp, sập sàn hoặc thao túng thanh khoản.',
    duringTransition:
      'Giai đoạn chuyển tiếp cần cân nhắc đóng dần vị thế mở dài hạn và rút tài sản ký quỹ về kênh hợp pháp trước hạn 24/06/2027.',
    afterJun24_2027:
      'KHÔNG ĐƯỢC PHÉP thực hiện qua tổ chức không có giấy phép của Bộ Tài chính.',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt 30 – 50 triệu đồng (Điều 9 K1 NĐ 284/2026); không được bảo vệ quyền tài sản khi tranh chấp.',
    referenceNote:
      'Tham khảo: Không duy trì hợp đồng phái sinh hoặc tài sản ký quỹ trên các nền tảng không phép sau ngày 24/06/2027; kiểm tra kỹ danh mục sản phẩm được phép giao dịch trên VASP nội địa.',
    citations: ['Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP', 'Khoản 1 Điều 9 Nghị định 284/2026/NĐ-CP'],
    selfCheckPrompt: 'Tôi đang giao dịch Futures / Margin / Copy Trading trên sàn quốc tế',
  },
  {
    id: 'spot-licensed-vn',
    title: '4. Mở tài khoản, lưu ký & mua bán trên Sàn được Bộ Tài chính cấp phép (SCEX & tối đa 05 VASP)',
    category: 'exchange',
    beforeDec2026:
      'Chưa có sàn nội địa nào được cấp phép chính thức cho tới ngày 24/12/2026.',
    duringTransition:
      'ĐƯỢC PHÉP NGAY: Nhà đầu tư trong nước đang có tài sản mã hóa được mở tài khoản tại VASP cấp phép (mỗi VASP 01 tài khoản) để lưu ký và mua bán bằng VNĐ.',
    afterJun24_2027:
      'ĐƯỢC PHÉP & BẢO VỆ ĐẦY ĐỦ: Kênh giao dịch hợp pháp duy nhất cho NĐT trong nước; sàn khấu trừ thuế TNCN 0,1%/lần bán và cấp chứng từ điện tử năm Mẫu 01/CTKT-TSMH.',
    statusAfter: 'allowed',
    penaltyOrRisk: '0 đ phạt — Được bảo vệ quyền sở hữu (Luật 71), tách biệt tài sản lưu ký và quyền đòi bồi thường nếu sàn mất an toàn bảo mật (Đ15 K2m NQ 05).',
    referenceNote:
      'Tham khảo: Kiểm tra xác thực danh sách VASP chính thức trên cổng thông tin Bộ Tài chính / UBCKNN; chuẩn bị CCCD/Căn cước điện tử và tài khoản ngân hàng chính chủ để eKYC.',
    citations: ['Điều 7 & Điều 16 Nghị quyết 05/2025/NQ-CP', 'Điều 5 Thông tư 32/2026/TT-BTC', 'Điều 4–5 Thông tư 41/2026/TT-BTC'],
    selfCheckPrompt: 'Tôi dự định mở tài khoản trên sàn được Bộ Tài chính cấp phép (SCEX hoặc các VASP tiếp theo)',
  },
  {
    id: 'self-custody-hodl',
    title: '5. Nắm giữ dài hạn (HODL) trên ví cá nhân tự quản (Ledger, Trezor, MetaMask, ví lạnh)',
    category: 'wallet_defi',
    beforeDec2026:
      'Chưa có quy định cụ thể về quyền sở hữu dân sự đối với dữ liệu số trong ví cá nhân.',
    duringTransition:
      'Từ 01/01/2026, Luật 71/2025/QH15 công nhận tài sản số là tài sản hợp pháp theo Bộ luật Dân sự. NQ 05 cho phép NĐT đang có tài sản mã hóa đưa về lưu ký tại VASP cấp phép.',
    afterJun24_2027:
      'CẦN LƯU Ý KỸ: Pháp luật công nhận quyền sở hữu tài sản số, nhưng hành vi GIAO DỊCH (mua/bán/chuyển nhượng) của NĐT trong nước sau 24/06/2027 phải thông qua VASP cấp phép. Khi nạp từ ví tự quản lên sàn nội địa để bán, cần chứng minh nguồn gốc sạch.',
    statusAfter: 'caution_gap',
    penaltyOrRisk: 'Sở hữu hợp pháp không bị phạt; nhưng bán chui ngoài sàn phạt 30–50tr; ví có lịch sử mixer/bridge rủi ro cao dễ bị kích hoạt báo cáo STR (Điều 33a).',
    referenceNote:
      'Tham khảo: Lưu trữ đầy đủ bằng chứng lịch sử mua/nhận tài sản (TxHash, sao kê sàn cũ, chứng từ ngân hàng) để phục vụ xác minh nguồn gốc tài sản (Source of Funds) khi chuyển về VASP trong nước.',
    citations: ['Điều 46 Luật 71/2025/QH15', 'Điều 7 Nghị quyết 05/2025/NQ-CP', 'Điều 33a Luật 23/2026/QH16'],
    selfCheckPrompt: 'Tôi đang lưu trữ tài sản mã hóa dài hạn (HODL) trên ví cá nhân tự quản (MetaMask, Ledger...)',
  },
  {
    id: 'defi-dex-bridge',
    title: '6. Hoán đổi trên sàn phi tập trung (DEX), Lending DeFi & Cầu nối liên chuỗi (Bridge)',
    category: 'wallet_defi',
    beforeDec2026:
      'Không có cơ quan giám sát trực tiếp nhưng người dùng tự chịu toàn bộ rủi ro smart contract, hack và rug-pull.',
    duringTransition:
      'Luật 23/2026/QH16 (hiệu lực 01/12/2026) chính thức đưa giao dịch qua cầu nối liên chuỗi rủi ro cao (Dấu hiệu #10) và dịch vụ trộn/ẩn danh (Dấu hiệu #6) vào diện cảnh báo đáng ngờ.',
    afterJun24_2027:
      'VÙNG RỦI RO CAO: Giao dịch mua bán tài sản mã hóa ngoài VASP cấp phép có rủi ro bị xem là vi phạm K2 Đ7 NQ 05; tài sản qua bridge/mixer rủi ro cao rất dễ bị VASP nội địa từ chối nạp hoặc báo cáo STR.',
    statusAfter: 'caution_gap',
    penaltyOrRisk: 'Rủi ro bị coi là giao dịch ngoài VASP cấp phép (30–50tr) + rủi ro bị gắn cờ AML Điều 33a khi đưa tài sản về hệ thống ngân hàng VN.',
    referenceNote:
      'Tham khảo: Tuyệt đối tránh các công cụ trộn giao dịch (mixer/tumbler), privacy coin và các bridge không rõ uy tín; theo dõi thêm hướng dẫn chi tiết của Bộ Tài chính đối với tài sản tương tác on-chain.',
    citations: ['Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP', 'Điều 33a Luật 23/2026/QH16'],
    selfCheckPrompt: 'Tôi thường xuyên swap trên DEX, gửi Lending DeFi hoặc dùng Cross-chain Bridge',
  },
  {
    id: 'airdrop-staking-earn',
    title: '7. Tham gia Staking, Earn, nhận Airdrop / Retroactive từ dự án nước ngoài',
    category: 'wallet_defi',
    beforeDec2026:
      'Chưa có quy định thuế và khung pháp lý riêng cho phần thưởng staking hay airdrop.',
    duringTransition:
      'Chưa có thông tư thuế riêng cho thu nhập từ staking/airdrop; tuy nhiên nếu gửi Earn trên sàn offshore thì tài sản đang nằm ngoài sự bảo vệ của pháp luật VN.',
    afterJun24_2027:
      'CẦN LƯU Ý KỸ: Khi thanh khoản (bán ra VNĐ) sau 24/06/2027 phải thực hiện qua VASP được cấp phép (chịu 0,1% TNCN trên giá bán). Cần chứng minh nguồn tài sản không xuất phát từ ICO gian lận (Dấu hiệu #12 Điều 33a).',
    statusAfter: 'caution_gap',
    penaltyOrRisk: 'Bán ngoài sàn cấp phép phạt 30–50tr; tài sản từ dự án/ICO thiếu minh bạch có thể bị yêu cầu giải trình nguồn gốc.',
    referenceNote:
      'Tham khảo: Ghi chép lại thời điểm nhận thưởng/airdrop và dự án phát hành; cân nhắc rút các khoản gửi tiết kiệm/Earn linh hoạt khỏi sàn không phép trước mốc 24/06/2027.',
    citations: ['Điều 5 Thông tư 32/2026/TT-BTC', 'Điều 33a Luật 23/2026/QH16'],
    selfCheckPrompt: 'Tôi đang gửi Staking/Earn trên sàn quốc tế hoặc làm Airdrop/Retroactive',
  },
  {
    id: 'foreign-only-rwa-token',
    title: '8. Mua bán tài sản mã hóa phát hành mới (RWA) chỉ chào bán cho NĐT nước ngoài',
    category: 'exchange',
    beforeDec2026:
      'Chưa có cơ chế phát hành tài sản mã hóa gắn tài sản thực thí điểm tại Việt Nam.',
    duringTransition:
      'KHÔNG ĐƯỢC PHÉP NGAY TỪ BÂY GIỜ: Điều 6 NQ 05 quy định tài sản mã hóa phát hành mới chỉ chào bán và giao dịch giữa các nhà đầu tư nước ngoài.',
    afterJun24_2027:
      'KHÔNG ĐƯỢC PHÉP (vẫn áp dụng mức phạt nặng nhất trong khung hành vi giao dịch của nhà đầu tư).',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt 70 – 100 triệu đồng đối với nhà đầu tư cá nhân trong nước (Khoản 2 Điều 9 NĐ 284/2026/NĐ-CP).',
    referenceNote:
      'Tham khảo: Kiểm tra rõ phân loại tài sản mã hóa trên sàn trước khi đặt lệnh; không tìm cách lách luật nhờ người nước ngoài mua hộ tài sản mã hóa thuộc diện chỉ chào bán cho khối ngoại.',
    citations: ['Điều 6 Nghị quyết 05/2025/NQ-CP', 'Khoản 2 Điều 9 Nghị định 284/2026/NĐ-CP'],
    selfCheckPrompt: 'Tôi quan tâm mua các đợt phát hành tài sản mã hóa mới (RWA) dành cho NĐT nước ngoài',
  },
  {
    id: 'kol-affiliate-promo',
    title: '9. Làm KOL, chia sẻ link giới thiệu (Referral/Affiliate), quảng cáo sàn hoặc dự án chưa cấp phép',
    category: 'payment_promo',
    beforeDec2026:
      'Diễn ra tràn lan trên mạng xã hội, nhiều trường hợp chỉ bị xử lý khi dự án sập thành vụ án lừa đảo.',
    duringTransition:
      'ĐÃ BỊ CẤM NGAY TỪ 01/09/2026 (không chờ 6 tháng!): Chỉ tổ chức được Bộ Tài chính cấp phép mới được quảng cáo, tiếp thị liên quan đến tài sản mã hóa (K4 Đ4 NQ 05).',
    afterJun24_2027:
      'TUYỆT ĐỐI CẤM: Hành vi quảng cáo, tiếp thị không phép chịu khung phạt kịch trần của NĐ 284/2026.',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt 90 – 100 triệu đồng với cá nhân (180 – 200 triệu đồng với tổ chức) + buộc gỡ bỏ, cải chính thông tin (Điểm b K4 Đ7 NĐ 284/2026).',
    referenceNote:
      'Tham khảo: Ngừng ngay việc gắn link ref, nhận booking quảng cáo, kêu gọi nạp tiền vào các sàn quốc tế hoặc dự án token chưa được Bộ Tài chính cấp phép; phân biệt rõ nội dung giáo dục/nghiên cứu trung lập với hoạt động tiếp thị thương mại.',
    citations: ['Khoản 4 Điều 4 Nghị quyết 05/2025/NQ-CP', 'Điểm b Khoản 4 Điều 7 Nghị định 284/2026/NĐ-CP'],
    selfCheckPrompt: 'Tôi có chia sẻ link giới thiệu (Ref/Affiliate) hoặc quảng bá cho sàn quốc tế / dự án crypto',
  },
  {
    id: 'crypto-payment',
    title: '10. Dùng USDT, Bitcoin, ETH thanh toán mua hàng hóa, dịch vụ, bất động sản tại Việt Nam',
    category: 'payment_promo',
    beforeDec2026:
      'Đã bị cấm từ lâu theo quy định thanh toán không dùng tiền mặt của NHNN.',
    duringTransition:
      'TUYỆT ĐỐI CẤM: Mọi giao dịch trên thị trường tài sản mã hóa cũng phải thanh toán bằng Đồng Việt Nam (K7 Đ4 NQ 05).',
    afterJun24_2027:
      'TUYỆT ĐỐI CẤM: Tài sản mã hóa là tài sản đầu tư, KHÔNG phải tiền tệ hay phương tiện thanh toán hợp pháp.',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Phạt hành chính 50–100 triệu đ (NĐ 88/2019 & 143/2021) hoặc truy cứu Điều 206 BLHS (06 tháng – 20 năm tù nếu thiệt hại ≥ 100 triệu – 3 tỷ đ).',
    referenceNote:
      'Tham khảo: Luôn quy đổi tài sản mã hóa ra VNĐ hợp pháp qua VASP được cấp phép trước khi chi tiêu mua hàng hóa, dịch vụ hoặc bất động sản.',
    citations: ['Khoản 7 Điều 4 Nghị quyết 05/2025/NQ-CP', 'Nghị định 52/2024/NĐ-CP'],
    selfCheckPrompt: 'Tôi từng hoặc dự định dùng USDT/BTC thanh toán trực tiếp hàng hóa, dịch vụ tại VN',
  },
  {
    id: 'vpn-proxy-account-sharing',
    title: '11. Dùng VPN/Tor truy cập sàn, chia nhỏ lệnh né ngưỡng 400tr hoặc đứng tên hộ tài khoản',
    category: 'aml_tax',
    beforeDec2026:
      'Nhiều nhà đầu tư có thói quen bật VPN hoặc dùng chung tài khoản người thân để giao dịch.',
    duringTransition:
      'ĐÃ VÀO DIỆN GIÁM SÁT BẮT BUỘC TỪ 01/12/2026: Trực tiếp vi phạm các dấu hiệu #1, #8, #11 và #14 tại Điều 33a Luật 23/2026/QH16.',
    afterJun24_2027:
      'RỦI RO KHÓA TÀI KHOẢN & XỬ PHẠT NẶNG: VASP lưu lịch sử IP/thiết bị 10 năm trên máy chủ tại VN; mua bán thông tin tài khoản bị phạt 75–100tr (cá nhân).',
    statusAfter: 'prohibited',
    penaltyOrRisk: 'Kích hoạt báo cáo giao dịch đáng ngờ (STR); phạt 75–100 triệu đ nếu mua bán/tặng cho thông tin tài khoản (Điều 11 NĐ 284/2026).',
    referenceNote:
      'Tham khảo: Tắt VPN/Tor khi đăng nhập sàn nội địa; tuyệt đối chỉ dùng 01 tài khoản chính chủ tại mỗi VASP và không bao giờ đứng tên hộ hay cho mượn tài khoản.',
    citations: ['Điều 33a Luật 23/2026/QH16', 'Điều 11 Nghị định 284/2026/NĐ-CP', 'Điểm l Khoản 2 Điều 15 Nghị quyết 05/2025/NQ-CP'],
    selfCheckPrompt: 'Tôi hay bật VPN khi vào sàn, hoặc dùng chung / đứng tên hộ tài khoản với người khác',
  },
  {
    id: 'large-fiat-onofframp',
    title: '12. Nạp/rút VNĐ giá trị lớn (≥ 400 triệu/ngày, ≥ 500 triệu nội địa hoặc ≥ 1.000 USD quốc tế)',
    category: 'aml_tax',
    beforeDec2026:
      'Các giao dịch ngân hàng lớn vốn đã nằm trong ngưỡng báo cáo PCRT nhưng thiếu kênh khớp nối hợp pháp với tài sản mã hóa.',
    duringTransition:
      'ĐƯỢC PHÉP NẾU HỢP PHÁP & CHÍNH CHỦ, nhưng tự động phát sinh nghĩa vụ báo cáo của ngân hàng và VASP lên Cục PCRT (NHNN).',
    afterJun24_2027:
      'ĐƯỢC PHÉP & MINH BẠCH: Dòng tiền qua VASP cấp phép có chứng từ khấu trừ thuế Mẫu 01/CTKT-TSMH giúp chứng minh thu nhập hợp pháp rõ ràng.',
    statusAfter: 'allowed',
    penaltyOrRisk: '0 đ phạt nếu giao dịch hợp pháp, minh bạch nguồn tiền; ngược lại nếu cố tình chia nhỏ lệnh né 400tr sẽ dính Dấu hiệu #1 Điều 33a.',
    referenceNote:
      'Tham khảo: Thực hiện nạp/rút công khai bằng tài khoản ngân hàng chính chủ, lưu giữ đầy đủ chứng từ khấu trừ thuế điện tử hàng năm (Mẫu 01/CTKT-TSMH) để giải trình nguồn tiền khi cần.',
    citations: ['Quyết định 11/2023/QĐ-TTg', 'Thông tư 09/2023/TT-NHNN', 'Thông tư 41/2026/TT-BTC'],
    selfCheckPrompt: 'Tôi có kế hoạch nạp hoặc rút VNĐ giá trị từ 400 triệu đồng trở lên',
  },
];

export function computeTransitionCountdown(nowDate: Date = new Date()) {
  const start = new Date(`${SCEX_LICENSE_DATE}T00:00:00+07:00`).getTime();
  const deadline = new Date(`${TRANSITION_DEADLINE_DATE}T23:59:59+07:00`).getTime();
  const now = nowDate.getTime();
  const totalDays = Math.max(1, Math.round((deadline - start) / 86_400_000));
  const elapsedDays = Math.max(0, Math.floor((now - start) / 86_400_000));
  const remainingDays = Math.max(0, Math.ceil((deadline - now) / 86_400_000));
  const progressPct = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));
  const isExpired = now > deadline;
  return { totalDays, elapsedDays, remainingDays, progressPct, isExpired };
}

export const PersonalTransitionGuideView: React.FC = () => {
  const [filterStatus, setFilterStatus] = useState<ActivityPostDeadlineStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<PersonalActivityComparison['category'] | 'all'>('all');
  const [activityQuery, setActivityQuery] = useState<string>('');
  const [checkedIds, setCheckedIds] = useState<string[]>([
    'spot-offshore',
    'p2p-offshore',
    'self-custody-hodl',
  ]);

  const countdown = useMemo(() => computeTransitionCountdown(new Date()), []);

  const filteredActivities = useMemo(() => {
    const kw = activityQuery.trim().toLowerCase();
    return PERSONAL_ACTIVITIES_MATRIX.filter((a) => {
      if (filterStatus !== 'all' && a.statusAfter !== filterStatus) return false;
      if (filterCategory !== 'all' && a.category !== filterCategory) return false;
      if (!kw) return true;
      return [a.title, a.beforeDec2026, a.duringTransition, a.afterJun24_2027, a.penaltyOrRisk]
        .join(' ')
        .toLowerCase()
        .includes(kw);
    });
  }, [filterStatus, filterCategory, activityQuery]);

  const applyProfilePreset = (preset: 'offshore_trader' | 'defi_hodler' | 'kol_affiliate' | 'clear') => {
    if (preset === 'offshore_trader') {
      setCheckedIds(['spot-offshore', 'p2p-offshore', 'futures-margin-offshore', 'large-fiat-onofframp']);
    } else if (preset === 'defi_hodler') {
      setCheckedIds(['self-custody-hodl', 'defi-dex-bridge', 'airdrop-staking-earn', 'vpn-proxy-account-sharing']);
    } else if (preset === 'kol_affiliate') {
      setCheckedIds(['kol-affiliate-promo', 'foreign-only-rwa-token', 'spot-offshore']);
    } else {
      setCheckedIds([]);
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedActivities = useMemo(
    () => PERSONAL_ACTIVITIES_MATRIX.filter((a) => checkedIds.includes(a.id)),
    [checkedIds],
  );
  const prohibitedCount = selectedActivities.filter((a) => a.statusAfter === 'prohibited').length;
  const cautionCount = selectedActivities.filter((a) => a.statusAfter === 'caution_gap').length;

  const statusBadge = (st: ActivityPostDeadlineStatus) => {
    if (st === 'allowed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5" /> Được phép
        </span>
      );
    }
    if (st === 'caution_gap') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-3.5 h-3.5" /> Cần lưu ý / Vùng thận trọng
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300">
        <XCircle className="w-3.5 h-3.5" /> Không được phép / Rủi ro phạt
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner Đếm ngược mốc 24/12/2026 -> 24/06/2027 */}
      <section className="rounded-2xl border-2 border-amber-400/80 dark:border-amber-700/70 bg-gradient-to-br from-amber-50/90 via-paper-50 to-red-50/40 dark:from-amber-950/30 dark:via-ink-900 dark:to-red-950/20 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-600/15 text-amber-900 dark:text-amber-300">
              <CalendarClock className="w-3.5 h-3.5" />
              Chuyên mục Đặc biệt cho NĐT Cá nhân • Mốc 06 Tháng Chuyển tiếp
            </span>
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-ink-950 dark:text-paper-50 leading-tight">
              Được phép & Không được phép: Trước{' '}
              <span className="font-mono text-amber-800 dark:text-amber-300">24/12/2026</span>, Giai đoạn Chuyển tiếp & Sau{' '}
              <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
            </h2>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
              Kể từ ngày sàn giao dịch tài sản mã hóa đầu tiên <strong>SCEX</strong> được cấp phép (<strong>24/12/2026</strong>), đồng hồ <strong>06 tháng chuyển tiếp</strong> theo{' '}
              <CitationBadge text="Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP" /> chính thức chạy đến hết ngày <strong>24/06/2027</strong>. Chuyên mục này đối chiếu 12 hoạt động quen thuộc nhất của nhà đầu tư cá nhân trên sàn quốc tế để bạn nhìn rõ ranh giới pháp lý.
            </p>
          </div>

          {/* Đồng hồ đếm ngược trực quan */}
          <div className="rounded-2xl border border-amber-400/70 dark:border-amber-700 bg-white/90 dark:bg-ink-950/80 p-4 min-w-[230px] text-center space-y-1.5 shadow-xs shrink-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {countdown.isExpired
                ? 'Đã hết 06 tháng chuyển tiếp'
                : 'Thời gian chuyển tiếp còn lại đến 24/06/2027'}
            </div>
            <div className="font-serif font-bold text-3xl sm:text-4xl text-red-700 dark:text-red-400 tabular-nums">
              {countdown.isExpired ? '0 ngày' : `${countdown.remainingDays} ngày`}
            </div>
            <div className="w-full h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-red-600 transition-all"
                style={{ width: `${countdown.progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-ink-500 dark:text-ink-400">
              <span>24/12/2026 (SCEX)</span>
              <span>24/06/2027</span>
            </div>
          </div>
        </div>

        {/* Khung Miễn trừ trách nhiệm rõ ràng theo yêu cầu */}
        <div className="rounded-xl border border-[#146EBE]/30 bg-white/80 dark:bg-ink-950/60 p-3.5 flex items-start gap-2.5 text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
          <Info className="w-4 h-4 text-[#146EBE] shrink-0 mt-0.5" />
          <div>
            <strong className="text-ink-950 dark:text-paper-50">Tuyên bố Miễn trừ Trách nhiệm (Chỉ mang tính chất tham khảo):</strong>{' '}
            Các phân tích và khuyến nghị pháp lý dưới đây được tổng hợp từ văn bản quy phạm pháp luật hiện hành nhằm mục đích <em>cung cấp thông tin tham khảo và phổ cập kiến thức</em> — <strong>KHÔNG phải là lời khuyên đầu tư tài chính hay ý kiến tư vấn pháp lý chính thức</strong>. Đối với các tình huống tài sản phức tạp, nhà đầu tư nên theo dõi thông báo mới nhất của Bộ Tài chính / UBCKNN hoặc tham vấn luật sư hành nghề.
          </div>
        </div>
      </section>

      {/* CÔNG CỤ TƯƠNG TÁC: BỘ TỰ RÀ SOÁT HÀNH VI CÁ NHÂN TRƯỚC MỐC 24/06/2027 */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              Công cụ Tương tác • Cá nhân hóa theo thói quen giao dịch của bạn
            </span>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
              <ClipboardCheck className="w-5 h-5 text-[#146EBE]" />
              <span>
                Tự Rà soát Hành vi của Bạn trước Mốc{' '}
                <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
              </span>
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-ink-500 font-semibold inline-flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[#146EBE]" /> Mẫu nhanh:
            </span>
            <button
              type="button"
              onClick={() => applyProfilePreset('offshore_trader')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-600/12 text-sky-800 dark:text-sky-300 border border-sky-600/25 hover:bg-sky-600/20"
            >
              Trader Sàn quốc tế & P2P
            </button>
            <button
              type="button"
              onClick={() => applyProfilePreset('defi_hodler')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-violet-600/12 text-violet-800 dark:text-violet-300 border border-violet-600/25 hover:bg-violet-600/20"
            >
              HODL Ví lạnh & DeFi
            </button>
            <button
              type="button"
              onClick={() => applyProfilePreset('kol_affiliate')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-600/12 text-amber-900 dark:text-amber-300 border border-amber-600/25 hover:bg-amber-600/20"
            >
              KOL / Chia sẻ Link Ref
            </button>
            {checkedIds.length > 0 && (
              <button
                type="button"
                onClick={() => applyProfilePreset('clear')}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-paper-300"
              >
                Bỏ chọn ({checkedIds.length})
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cột chọn hành vi */}
          <div className="lg:col-span-6 space-y-2">
            <div className="text-xs font-bold text-ink-700 dark:text-paper-300 mb-1">
              Tick vào những hoạt động bạn đang làm (hoặc từng làm trên sàn quốc tế):
            </div>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {PERSONAL_ACTIVITIES_MATRIX.map((act) => {
                const isChecked = checkedIds.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleCheck(act.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-colors ${
                      isChecked
                        ? 'border-[#146EBE] bg-[#146EBE]/8 dark:bg-sky-500/12 text-ink-950 dark:text-paper-50 font-semibold'
                        : 'border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 text-ink-700 dark:text-paper-300 hover:border-ink-400'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#146EBE] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-ink-400 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-snug">{act.selfCheckPrompt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cột kết quả rà soát & Khuyến nghị tham khảo */}
          <div className="lg:col-span-6 space-y-3.5">
            <div
              className={`rounded-xl border p-4 space-y-1.5 ${
                prohibitedCount > 0
                  ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30'
                  : cautionCount > 0
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Đánh giá Sơ bộ Danh mục Hành vi Sau Ngày 24/06/2027
              </div>
              <div className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50">
                {prohibitedCount > 0
                  ? `Phát hiện ${prohibitedCount} hành vi KHÔNG ĐƯỢC PHÉP & ${cautionCount} vùng cần thận trọng`
                  : cautionCount > 0
                    ? `Không có hành vi cấm trực tiếp, nhưng có ${cautionCount} vùng cần lưu ý chứng từ`
                    : 'Các hành vi bạn chọn đều phù hợp khung tuân thủ sau 24/06/2027'}
              </div>
            </div>

            {selectedActivities.length > 0 ? (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {selectedActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-ink-950 dark:text-paper-50">{act.title}</strong>
                      {statusBadge(act.statusAfter)}
                    </div>
                    <p className="text-red-700 dark:text-red-300 font-medium leading-snug">
                      <strong>Rủi ro / Chế tài:</strong> {act.penaltyOrRisk}
                    </p>
                    <p className="text-ink-700 dark:text-ink-300 leading-relaxed bg-paper-100 dark:bg-ink-900 rounded-lg p-2.5">
                      {act.referenceNote}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {act.citations.map((c) => (
                        <CitationBadge key={c} text={c} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-6 text-center text-xs text-ink-500">
                Hãy tick chọn ít nhất 1 hành vi ở cột bên trái để xem phân tích rủi ro và khuyến nghị tham khảo.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MA TRẬN SO SÁNH CHI TIẾT 12 HÀNH VI QUA 3 GIAI ĐOẠN THỜI GIAN */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#146EBE]" />
              <span>
                Bảng Đối chiếu 12 Hoạt động Quen thuộc: Trước{' '}
                <span className="font-mono">24/12/2026</span> → Chuyển tiếp → Sau{' '}
                <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
              </span>
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              Lọc theo trạng thái pháp lý, nhóm nghiệp vụ hoặc tìm nhanh hoạt động bạn quan tâm.
            </p>
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={activityQuery}
              onChange={(e) => setActivityQuery(e.target.value)}
              placeholder="Tìm nhanh (P2P, Futures, ví lạnh, KOL, VPN...)"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all' as const, label: `Tất cả (${PERSONAL_ACTIVITIES_MATRIX.length})` },
              { id: 'allowed' as const, label: 'Được phép (2)' },
              { id: 'caution_gap' as const, label: 'Cần lưu ý (3)' },
              { id: 'prohibited' as const, label: 'Không được phép (7)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  filterStatus === f.id
                    ? 'bg-[#146EBE] text-white'
                    : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300 hover:bg-paper-300/70'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all' as const, label: 'Mọi nhóm' },
              { id: 'exchange' as const, label: 'Sàn & P2P' },
              { id: 'wallet_defi' as const, label: 'Ví lạnh & DeFi' },
              { id: 'payment_promo' as const, label: 'Thanh toán & KOL' },
              { id: 'aml_tax' as const, label: 'AML & Ngân hàng' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  filterCategory === cat.id
                    ? 'bg-ink-900 text-white dark:bg-paper-100 dark:text-ink-950 border-transparent'
                    : 'bg-white dark:bg-ink-950 text-ink-600 dark:text-ink-300 border-paper-300 dark:border-ink-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3.5">
          {filteredActivities.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="font-serif font-bold text-sm sm:text-base text-ink-950 dark:text-paper-50">
                  {item.title}
                </h4>
                {statusBadge(item.statusAfter)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-paper-100/90 dark:bg-ink-900 p-3 space-y-1">
                  <div className="font-bold text-[10px] uppercase tracking-wider text-ink-500">
                    Trước 24/12/2026 (Vùng xám)
                  </div>
                  <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{item.beforeDec2026}</p>
                </div>
                <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 p-3 space-y-1">
                  <div className="font-bold text-[10px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    24/12/2026 → 24/06/2027 (06 tháng chuyển tiếp)
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{item.duringTransition}</p>
                </div>
                <div
                  className={`rounded-lg p-3 space-y-1 border ${
                    item.statusAfter === 'allowed'
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                      : item.statusAfter === 'caution_gap'
                        ? 'bg-amber-50/50 dark:bg-amber-950/15 border-amber-300/70 dark:border-amber-900/50'
                        : 'bg-red-50/70 dark:bg-red-950/25 border-red-200 dark:border-red-900/50'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase tracking-wider text-ink-800 dark:text-paper-200">
                    Từ sau ngày 24/06/2027
                  </div>
                  <p className="text-ink-900 dark:text-paper-100 font-medium leading-relaxed">
                    {item.afterJun24_2027}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-paper-200 dark:border-ink-800 text-xs">
                <span className="text-ink-700 dark:text-ink-300">
                  <strong>Khung chế tài / Hệ quả:</strong> {item.penaltyOrRisk}
                </span>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {item.citations.map((c) => (
                    <CitationBadge key={c} text={c} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LỘ TRÌNH THAM KHẢO 4 BƯỚC TRONG 06 THÁNG CHUYỂN TIẾP (CHỈ MANG TÍNH CHẤT THAM KHẢO) */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Lộ trình Tham khảo 4 Bước cho Nhà đầu tư Cá nhân (Q1/2027 → 24/06/2027)
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              Mang tính chất tham khảo về quản trị tuân thủ pháp lý cá nhân — không phải lời khuyên đầu tư.
            </p>
          </div>
          <CitationDownloadList
            citations={['Nghị quyết 05/2025/NQ-CP', 'Nghị định 284/2026/NĐ-CP', 'Thông tư 41/2026/TT-BTC']}
            label="Tải bộ 3 văn bản gốc:"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {[
            {
              step: 'Bước 1 • Tháng 01 – 02/2027',
              title: 'Kiểm kê & Xuất Chứng từ Nguồn gốc',
              body: 'Tổng hợp toàn bộ tài sản đang nằm trên sàn quốc tế/ví cá nhân; xuất file lịch sử giao dịch (CSV/PDF), TxHash và sao kê chuyển khoản ngân hàng để lưu trữ bằng chứng nguồn gốc hợp pháp.',
            },
            {
              step: 'Bước 2 • Tháng 02 – 04/2027',
              title: 'Chấm dứt Hành vi Cấm Ngay Lập Tức',
              body: 'Dừng quảng cáo/chia sẻ link ref cho sàn chưa cấp phép (đã bị phạt 90–100tr từ 01/09/2026), dừng thanh toán hàng hóa bằng crypto, không dùng VPN/mixer, không đứng tên hộ tài khoản.',
            },
            {
              step: 'Bước 3 • Tháng 04 – 05/2027',
              title: 'Mở Tài khoản VASP Cấp phép & Chuyển dịch',
              body: 'Theo dõi danh sách VASP chính thức (SCEX và các sàn tiếp theo trong tối đa 05 sàn) trên website Bộ Tài chính/UBCKNN; hoàn tất eKYC chính chủ và chuyển dần tài sản cần giao dịch về lưu ký nội địa.',
            },
            {
              step: 'Bước 4 • Trước 24/06/2027',
              title: 'Hoàn tất Đóng Vị thế Offshore & Lưu Chứng từ Thuế',
              body: 'Đóng các vị thế Spot/Futures trên sàn chưa được cấp phép trước hạn 24/06/2027; từ nay giao dịch bằng VNĐ qua VASP cấp phép và lưu Chứng từ khấu trừ thuế điện tử năm Mẫu 01/CTKT-TSMH.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
                {item.step}
              </div>
              <h4 className="font-serif font-bold text-sm text-ink-950 dark:text-paper-50 flex items-center gap-1">
                <span>{item.title}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-ink-400" />
              </h4>
              <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ghi chú nhấn mạnh về khoảng trống đang chờ hướng dẫn */}
      <section className="rounded-xl border border-amber-300/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/15 p-4 flex items-start gap-2.5 text-xs text-ink-800 dark:text-paper-200 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong>Lưu ý về các điểm cần theo dõi văn bản hướng dẫn tiếp theo trong năm 2027:</strong>{' '}
          Một số nghiệp vụ đặc thù như quy trình kỹ thuật chuyển tài sản từ ví tự quản (self-custody) hoặc từ sàn quốc tế về lưu ký tại SCEX/VASP nội địa, danh mục cụ thể các mã tài sản mã hóa được phép niêm yết cho NĐT trong nước, và chính sách thuế đối với staking/airdrop sẽ tiếp tục được Bộ Tài chính, UBCKNN và các VASP công bố chi tiết trong quá trình vận hành thí điểm. Chuyên mục này sẽ cập nhật ngay khi có văn bản mới.
        </div>
      </section>
    </div>
  );
};
