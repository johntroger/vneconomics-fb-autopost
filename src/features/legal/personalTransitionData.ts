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
