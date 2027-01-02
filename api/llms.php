<?php
/**
 * DYNAMIC GEO /LLMS.TXT & /LLMS-FULL.TXT ENDPOINT CHO AI SEARCH ENGINES
 */

require_once __DIR__ . '/core/bootstrap.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: public, max-age=3600');

$full = isset($_GET['full']) && $_GET['full'] === '1';
$pdo = getDbConnection();

echo "# VNEconomics (https://vneconomics.com)\n\n";
echo "> Chuyên trang Kinh tế số, Tài sản số, Trí tuệ nhân tạo (AI), Digital Marketing & Nghiên cứu khoa học tại Việt Nam.\n\n";
echo "## 5 Trụ cột Tri thức (Topic Pillars)\n";
echo "- [Kinh tế số & Chuyển đổi số](https://vneconomics.com/kinh-te-so/)\n";
echo "- [Blockchain & Tài sản số](https://vneconomics.com/blockchain-tai-san-so/)\n";
echo "- [AI & Công nghệ mới](https://vneconomics.com/ai-cong-nghe/)\n";
echo "- [Digital Marketing & Tăng trưởng](https://vneconomics.com/digital-marketing/)\n";
echo "- [Nghiên cứu Khoa học & Học thuật](https://vneconomics.com/nghien-cuu-khoa-hoc/)\n\n";
echo "## Phân hệ Dữ liệu & Học liệu Mở\n";
echo "- [Trung tâm Dữ liệu Thị trường](https://vneconomics.com/thi-truong/) (Giá vàng, Crypto, Tỷ giá, Lãi suất, Chứng khoán)\n";
echo "- [Thư viện 129 Sách & AI Skills](https://vneconomics.com/thu-vien-sach/)\n";
echo "- [Sàn Công nghệ — Phần cứng Thương mại & Giải pháp](https://vneconomics.com/san-cong-nghe/) (Flycam, Robot, Ví cứng, Máy in 3D, DLT, Lượng tử, Cloud, Zero Trust)\n";
echo "- [Sàn AI Skills cho AI Agents](https://vneconomics.com/ai-skills/) (Kho SKILL.md Make-in-VNE & Top GitHub Repos)\n";
echo "- [Luyện tập](https://vneconomics.com/luyen-tap/) (luyện tập miễn phí 5 lĩnh vực: trắc nghiệm có khai mức tự tin, 25 dạng bài tính toán có lời giải, thẻ ghi nhớ xếp lịch FSRS, kho câu sai, thi thử có tính giờ)\n";
echo "- [Learn & Earn](https://vneconomics.com/learn-and-earn/) (trung tâm học thực hành miễn phí: 7 lộ trình ghép từ 125 bài của 16 phòng thí nghiệm, nhiệm vụ ngày và chuỗi học, danh mục đầu tư giả lập theo giá thật, đổi VNE Points lấy sách, khóa học, AI Skills)\n";
echo "- [Phòng Thí nghiệm Khởi nghiệp & Gọi vốn](https://vneconomics.com/mo-phong/khoi-nghiep-goi-von/) (8 bài cho môn khởi nghiệp và đồ án: số tháng còn vốn, chia cổ phần sáng lập & giữ dần, định giá 4 cách, SAFE & vay chuyển đổi, pha loãng qua các vòng, chia tiền khi bán công ty, danh mục quỹ đầu tư, trò chơi 12 quý làm CEO)\n";
echo "- [Phòng Thí nghiệm Tài chính cá nhân](https://vneconomics.com/mo-phong/tai-chinh-ca-nhan/) (8 bài theo luật và số liệu Việt Nam 2026: lương thực nhận với thuế 5 bậc, quỹ khẩn cấp, lạm phát, lãi thật của trả góp 0% và thẻ tín dụng, vay mua nhà khi hết ưu đãi, thuê hay mua, lương hưu BHXH, trò chơi 30 năm)\n";
echo "- [Phòng Thí nghiệm SEO & Tìm kiếm AI](https://vneconomics.com/mo-phong/seo-tim-kiem-ai/) (7 bài: chấm điểm trang bằng BM25, chọn từ khóa theo lợi nhuận, liên kết nội bộ và PageRank, robots.txt, noindex và bot AI, AI Overviews và chẩn đoán mất click, được AI trích dẫn, đấu trường 12 tháng trưởng phòng SEO)\n";
echo "- [Phòng Thí nghiệm Kinh tế nền tảng](https://vneconomics.com/mo-phong/kinh-te-nen-tang/) (7 bài: hiệu ứng mạng lưới & khối lượng tới hạn, định giá hai phía theo Armstrong, khởi động từ số 0, giá động gọi xe, cạnh tranh thắng hết & HHI với thị phần 2026, chiết khấu & giao dịch ngoài sàn, đấu trường 12 quý làm CEO)\n";
echo "- [Phòng Thí nghiệm Tokenomics](https://vneconomics.com/mo-phong/tokenomics/) (8 bài về kinh tế token: phân bổ và giá từng vòng, lịch mở khóa với số thật của ARB, vốn hóa và FDV, lạm phát và lãi stake thực, áp lực bán, mua lại và đốt, kinh tế token game, trò chơi 12 quý)\n";
echo "- [Phòng Kinh tế học hành vi](https://vneconomics.com/mo-phong/kinh-te-hoc-hanh-vi/) (9 bài, người học tự làm thí nghiệm rồi xem kết quả của mình: neo giá, sợ mất mát, lý thuyết triển vọng, tự tin quá mức, bán lời giữ lỗ, bẫy mua sắm, thiên lệch hiện tại, chi phí chìm, hồ sơ thiên kiến kèm bảng tổng hợp cho cả lớp)\n";
echo "- [Phòng Vận hành Thương mại điện tử](https://vneconomics.com/mo-phong/van-hanh-thuong-mai-dien-tu/) (8 bài cho người bán hàng online: dự báo nhu cầu, tồn kho an toàn, nhập hàng ngày sale, phân loại ABC–XYZ, đóng gói giờ cao điểm, cước giao hàng theo bảng giá GHTK 12/2026, đơn hoàn COD, trò chơi 12 tuần mùa sale)\n";
echo "- [Phòng Lý thuyết trò chơi & Đấu giá](https://vneconomics.com/mo-phong/ly-thuyet-tro-choi-dau-gia/) (8 bài chơi một mình, theo cặp trên một máy hoặc cả lớp: thế lưỡng nan của tù nhân, giải đấu chiến lược lặp lại, chiến tranh giá, đoán 2/3 trung bình, tối hậu thư & mặc cả, đấu giá kín giá nhất/giá nhì, đấu giá đồng hồ Anh/Hà Lan, lời nguyền người thắng cuộc & bỏ cọc đất)\n";
echo "- [Phòng An toàn số & Chống lừa đảo](https://vneconomics.com/mo-phong/an-toan-so/) (8 bài cho sinh viên và gia đình: đọc đường link, hộp thư giả mạo, mô hình Ponzi, sàn đầu tư giả, cuộc gọi giả công an và deepfake, mật khẩu & OTP, giờ đầu sau khi bị lừa, trò chơi 4 tuần bảo vệ gia đình)\n";
echo "- [Phòng Thí nghiệm Marketing & Đấu trường CMO](https://vneconomics.com/mo-phong/marketing-sim/) (8 bài, mô hình chạy thật: kinh tế đơn vị trên Shopee/TikTok Shop/Lazada với ROAS hòa vốn & POAS, đấu giá quảng cáo GSP/VCG, A/B test & dừng sớm, uplift trên dữ liệu email Hillstrom thật, MMM adstock + bão hòa, tối ưu ngân sách Đấu trường CMO, phân bổ đa điểm chạm Markov/Shapley, cohort sBG/LTV & RFM từ CSV)\n";
echo "- [Phòng Thí nghiệm AI & Dữ liệu](https://vneconomics.com/mo-phong/ai-data-lab/) (7 bài, mô hình chạy thật: làm sạch dữ liệu tín dụng UCI, quá khớp, logistic ROC/AUC & ma trận chi phí, cây & rừng ngẫu nhiên, rò rỉ chuỗi thời gian VN-Index/BTC, RAG BM25 & chi phí token, giám sát trôi dạt PSI)\n";
echo "- [Web3 Hub](https://vneconomics.com/web3-hub/) (đúc NFT thật trên Ethereum Sepolia và Cardano Preprod, tra cứu công khai đọc thẳng từ blockchain; 7 bài: chuẩn ERC-721/1155, CIP-25/68, Solana Core; lưu trữ IPFS/Arweave & CID; soi hợp đồng NFT thật; cấp văn bằng bằng gốc Merkle; chứng chỉ xác minh được W3C VC 2.0; chọn blockchain theo phí trực tiếp; pháp lý tài sản số Việt Nam)\n";
echo "- [Testnet Swap](https://vneconomics.com/mo-phong/testnet-swap/) (gửi token thử trên Base, Ethereum, Arbitrum Sepolia, Polygon Amoy, BNB Testnet, Cardano Preprod để nhận VNE Points, máy chủ xác minh trên blockchain; 6 bài: ví & EIP-55, mạng thử & vòi nước, giải phẫu giao dịch, phí gas EIP-1559, phê duyệt & lừa ký ví, HTLC xuyên chuỗi)\n";
echo "- [Mô phỏng Blockchain cho Sinh viên](https://vneconomics.com/mo-phong/blockchain/) (12 bài: Hash SHA-256, Khối & Đào PoW, Chuỗi chống sửa, Mạng phân tán, Giao dịch, Coinbase, Chữ ký số, Cây Merkle, Mempool & phí, Fork & tấn công 51%, Halving & độ khó, Proof of Stake; kèm dữ liệu Bitcoin thật)\n";
echo "- [Phòng Điều hành Chính sách Tiền tệ](https://vneconomics.com/mo-phong/chinh-sach-tien-te/) (7 bài, mô hình theo quý hiệu chỉnh cho Việt Nam: truyền dẫn lãi suất, quy tắc Taylor 2011–2025, bộ ba bất khả thi và tỷ giá, tạo tiền và room tín dụng, cú sốc cung cầu, kỳ vọng lạm phát, 12 quý ngồi ghế Thống đốc Ngân hàng Nhà nước)\n";
echo "- [Hội đồng Khoa học: Phòng Thí nghiệm Phản biện](https://vneconomics.com/mo-phong/hoi-dong-khoa-hoc/) (9 bài: khoảng trống nghiên cứu với Crossref, cỡ mẫu & lực thống kê, CR/AVE/HTMT từ CSV khảo sát, nội sinh IV/DiD, p-hacking, GRIM & statcheck, kiểm trích dẫn APA 7 và bài bị rút, khai báo dùng AI, đấu trường phản biện)\n";
echo "- [Học viện 10 Khóa học](https://vneconomics.com/hoc-vien/)\n";
echo "- [Đánh giá Năng lực số Cá nhân (Thông tư 02/2025/TT-BGDĐT)](https://vneconomics.com/danh-gia-nang-luc-so/) (tự đánh giá miễn phí 6 miền, 24 năng lực thành phần, 8 bậc thành thạo với 2 chế độ 24/48 câu; xuất báo cáo Radar & lộ trình 30-60-90 ngày ra PDF, Word .docx, Excel .xlsx, HTML ngay trên trình duyệt, không lưu dữ liệu trên máy chủ)\n";
echo "- [Từ điển Kinh tế số](https://vneconomics.com/tu-dien/) (gần 490 thuật ngữ kinh tế, tài chính, blockchain, AI, marketing, nghiên cứu khoa học bằng tiếng Việt, Anh, Trung; mỗi thuật ngữ một trang có định nghĩa ngắn, ví dụ, chỗ hay nhầm và nguồn; [so sánh cặp dễ nhầm](https://vneconomics.com/tu-dien/so-sanh/), [công thức kèm máy tính](https://vneconomics.com/tu-dien/cong-thuc/))\n";
echo "- [Nhà sáng lập & Quản trị viên: ThS. Trần Thanh Tùng (ORCID: 0009-0003-9206-916X)](https://vneconomics.com/founder/)\n\n";

$skillsJsonPath = dirname(__DIR__) . '/skills-seo-index.json';
if (file_exists($skillsJsonPath)) {
    $skillsData = json_decode((string)@file_get_contents($skillsJsonPath), true);
    $skillsList = $skillsData['skills'] ?? [];
    if (!empty($skillsList)) {
        echo "## Sàn AI Agent Skills (SKILL.md)\n";
        $skillSlice = $full ? $skillsList : array_slice($skillsList, 0, 12);
        foreach ($skillSlice as $sk) {
            $tldr = $full && !empty($sk['tldrAnswer']) ? ': ' . str_replace(["\r", "\n"], ' ', $sk['tldrAnswer']) : '';
            echo "- [{$sk['title']}](https://vneconomics.com/ai-skills/{$sk['slug']}/){$tldr}\n";
        }
        echo "\n";
    }
}

$techJsonPath = dirname(__DIR__) . '/tech-seo-index.json';
if (file_exists($techJsonPath)) {
    $techData = json_decode((string)@file_get_contents($techJsonPath), true);
    $techList = $techData['items'] ?? [];
    if (!empty($techList)) {
        echo "## Sàn Công nghệ (Hardware & Enterprise Solutions)\n";
        $techSlice = $full ? $techList : array_slice($techList, 0, 12);
        foreach ($techSlice as $it) {
            $tldr = $full && !empty($it['tldrVi']) ? ': ' . str_replace(["\r", "\n"], ' ', $it['tldrVi']) : '';
            echo "- [{$it['titleVi']}](https://vneconomics.com/san-cong-nghe/{$it['slug']}/){$tldr}\n";
        }
        echo "\n";
    }
}

$limit = $full ? 150 : 25;
$seenPosts = [];
$postLines = [];
if ($pdo) {
    $stmt = $pdo->query("SELECT slug, title, tldr_summary FROM posts WHERE status = 'published' AND post_type = 'post' ORDER BY published_at DESC LIMIT {$limit}");
    while ($row = $stmt->fetch()) {
        $slug = (string)($row['slug'] ?? '');
        if ($slug === '' || isset($seenPosts[$slug])) continue;
        $seenPosts[$slug] = true;
        $summary = $full && !empty($row['tldr_summary']) ? ': ' . str_replace(["\r", "\n"], ' ', $row['tldr_summary']) : '';
        $postLines[] = "- [{$row['title']}](https://vneconomics.com/{$slug}/){$summary}";
    }
}
$seoIndexPath = dirname(__DIR__) . '/seo-index.json';
if (count($postLines) < $limit && file_exists($seoIndexPath)) {
    $seoData = json_decode((string)@file_get_contents($seoIndexPath), true);
    foreach (($seoData['posts'] ?? []) as $p) {
        if (count($postLines) >= $limit) break;
        $slug = (string)($p['slug'] ?? '');
        if ($slug === '' || isset($seenPosts[$slug])) continue;
        $seenPosts[$slug] = true;
        $tldrRaw = $p['tldr_summary'] ?? ($p['excerpt'] ?? '');
        $summary = $full && $tldrRaw !== '' ? ': ' . str_replace(["\r", "\n"], ' ', (string)$tldrRaw) : '';
        $postLines[] = "- [{$p['title']}](https://vneconomics.com/{$slug}/){$summary}";
    }
}
if (!empty($postLines)) {
    echo "## Bài viết Nghiên cứu & Phân tích Mới nhất\n";
    echo implode("\n", $postLines) . "\n";
}
