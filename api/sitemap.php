<?php
/**
 * DYNAMIC XML SITEMAP INDEX & SUB-SITEMAPS (YOAST COMPATIBLE)
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/ssr/glossary.php';
require_once __DIR__ . '/core/market_pages.php';

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=1800');

$baseUrl = 'https://vneconomics.com';
$type = $_GET['type'] ?? '';
$pdo = getDbConnection();

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";

if ($type === '') {
    $types = ['post', 'product', 'course', 'glossary', 'market', 'pages', 'en', 'zh'];
    echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach ($types as $t) {
        echo "  <sitemap><loc>{$baseUrl}/{$t}-sitemap.xml</loc><lastmod>" . gmdate('c') . "</lastmod></sitemap>\n";
    }
    echo '</sitemapindex>';
    exit;
}

echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

if ($type === 'en' || $type === 'zh') {
    $prefix = '/' . $type;
    $localizedRoutes = [
        '/',
        '/kinh-te-so/',
        '/blockchain-tai-san-so/',
        '/ai-cong-nghe/',
        '/digital-marketing/',
        '/nghien-cuu-khoa-hoc/',
        '/tin-kinh-te-viet-nam/',
        '/tin-kinh-te-viet-nam/theo-ngay/',
        '/tin-kinh-te-viet-nam/theo-tuan/',
        '/tin-kinh-te-viet-nam/theo-thang/',
        '/tin-kinh-te-viet-nam/theo-nam/',
        '/tin-tai-san-so/',
        '/tin-tai-san-so/theo-ngay/',
        '/tin-tai-san-so/theo-tuan/',
        '/tin-tai-san-so/theo-thang/',
        '/tin-tai-san-so/theo-nam/',
        '/phap-ly-tai-san-so/',
        '/phap-ly-tai-san-so/ca-nhan/',
        '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
        '/phap-ly-tai-san-so/to-chuc/',
        '/phap-ly-tai-san-so/con-so-mo-phong/',
        '/phap-ly-tai-san-so/he-thong-van-ban/',
        '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
        '/phap-ly-tai-san-so/thue-ke-toan/',
        '/phap-ly-tai-san-so/che-tai-tuan-thu/',
        '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
        '/tin-tri-tue-nhan-tao/',
        '/tin-tri-tue-nhan-tao/theo-ngay/',
        '/tin-tri-tue-nhan-tao/theo-tuan/',
        '/tin-tri-tue-nhan-tao/theo-thang/',
        '/tin-tri-tue-nhan-tao/theo-nam/',
        '/thu-vien-sach/',
        '/nguon-hoc-lieu-mo/',
        '/san-cong-nghe/',
        '/ai-skills/',
        '/hoc-vien/',
        '/danh-gia-nang-luc-so/',
        '/luyen-tap/',
        '/luyen-tap/phien-hom-nay/',
        '/luyen-tap/trac-nghiem/',
        '/luyen-tap/bai-tap-tinh-toan/',
        '/luyen-tap/the-ghi-nho/',
        '/luyen-tap/cau-sai/',
        '/luyen-tap/thi-thu/',
        '/luyen-tap/phan-tich/',
        '/tu-dien/',
        ...vneGlossaryPaths(false),
        ...vneGlossaryPaths(true),
        '/ai-lab/',
        ...vneMarketPaths(),
        '/du-bao/',
        '/mo-phong/san-vi-mo/',
        '/mo-phong/san-vi-mo/loi-suat-rui-ro-tuong-quan/',
        '/mo-phong/san-vi-mo/bien-hieu-qua-markowitz/',
        '/mo-phong/san-vi-mo/ngang-bang-rui-ro-kelly/',
        '/mo-phong/san-vi-mo/var-cvar-kiem-dinh/',
        '/mo-phong/san-vi-mo/monte-carlo-muc-tieu/',
        '/mo-phong/san-vi-mo/kich-ban-cu-soc-vi-mo/',
        '/mo-phong/san-vi-mo/kiem-dinh-tai-can-bang/',
        '/mo-phong/chinh-sach-tien-te/',
        '/mo-phong/chinh-sach-tien-te/truyen-dan-lai-suat/',
        '/mo-phong/chinh-sach-tien-te/quy-tac-taylor-viet-nam/',
        '/mo-phong/chinh-sach-tien-te/bo-ba-bat-kha-thi-ty-gia/',
        '/mo-phong/chinh-sach-tien-te/tao-tien-tin-dung/',
        '/mo-phong/chinh-sach-tien-te/cu-soc-cung-cau/',
        '/mo-phong/chinh-sach-tien-te/ky-vong-lam-phat-do-tin-cay/',
        '/mo-phong/chinh-sach-tien-te/ghe-thong-doc/',
        '/mo-phong/defi-lab/',
        '/mo-phong/defi-lab/amm-hoan-doi/',
        '/mo-phong/defi-lab/thanh-khoan-lp/',
        '/mo-phong/defi-lab/cho-vay-thanh-ly/',
        '/mo-phong/defi-lab/staking-lai-kep/',
        '/mo-phong/defi-lab/khung-hoang-defi/',
        '/mo-phong/defi-lab/mev-flash-loan/',
        '/web3-hub/',
        '/web3-hub/chuan-nft-da-chuoi/',
        '/web3-hub/luu-tru-metadata-ipfs/',
        '/web3-hub/soi-nft-that/',
        '/web3-hub/cap-van-bang-merkle/',
        '/web3-hub/chung-chi-xac-minh-did/',
        '/web3-hub/chon-blockchain/',
        '/web3-hub/phap-ly-tai-san-so-viet-nam/',
        '/mo-phong/testnet-swap/',
        '/mo-phong/testnet-swap/vi-khoa-dia-chi/',
        '/mo-phong/testnet-swap/mang-thu-va-faucet/',
        '/mo-phong/testnet-swap/giai-phau-giao-dich/',
        '/mo-phong/testnet-swap/phi-gas-eip-1559/',
        '/mo-phong/testnet-swap/chu-ky-phe-duyet-lua-dao/',
        '/mo-phong/testnet-swap/hoan-doi-xuyen-chuoi-htlc/',
        '/mo-phong/dao-drep/',
        '/mo-phong/dao-drep/dao-va-luat-bieu-quyet/',
        '/mo-phong/dao-drep/uy-quyen-drep/',
        '/mo-phong/dao-drep/ba-co-quan-cip-1694/',
        '/mo-phong/dao-drep/vong-doi-de-xuat/',
        '/mo-phong/dao-drep/ngan-kho-ngan-sach/',
        '/mo-phong/dao-drep/tan-cong-quan-tri/',
        '/mo-phong/dao-drep/nghi-truong-mo-phong/',
        '/mo-phong/khoi-nghiep-goi-von/',
        '/mo-phong/khoi-nghiep-goi-von/dong-tien-thang-con-von/',
        '/mo-phong/khoi-nghiep-goi-von/chia-co-phan-sang-lap/',
        '/mo-phong/khoi-nghiep-goi-von/dinh-gia-startup/',
        '/mo-phong/khoi-nghiep-goi-von/safe-vay-chuyen-doi/',
        '/mo-phong/khoi-nghiep-goi-von/pha-loang-co-phan/',
        '/mo-phong/khoi-nghiep-goi-von/ban-cong-ty-chia-tien/',
        '/mo-phong/khoi-nghiep-goi-von/quy-dau-tu-nghi-gi/',
        '/mo-phong/khoi-nghiep-goi-von/tro-choi-12-quy-ceo/',
        '/mo-phong/tai-chinh-ca-nhan/',
        '/mo-phong/tai-chinh-ca-nhan/luong-thuc-nhan-ngan-sach/',
        '/mo-phong/tai-chinh-ca-nhan/quy-khan-cap/',
        '/mo-phong/tai-chinh-ca-nhan/lam-phat-suc-mua/',
        '/mo-phong/tai-chinh-ca-nhan/tra-gop-the-tin-dung/',
        '/mo-phong/tai-chinh-ca-nhan/vay-mua-nha/',
        '/mo-phong/tai-chinh-ca-nhan/thue-hay-mua-nha/',
        '/mo-phong/tai-chinh-ca-nhan/huu-tri-luong-huu/',
        '/mo-phong/tai-chinh-ca-nhan/tro-choi-30-nam/',
        '/mo-phong/tinh-huong-dau-tu/',
        '/mo-phong/quyet-dinh-nghi-huu/',
        '/mo-phong/tokenomics/',
        '/mo-phong/tokenomics/phan-bo-token/',
        '/mo-phong/tokenomics/lich-mo-khoa/',
        '/mo-phong/tokenomics/von-hoa-va-fdv/',
        '/mo-phong/tokenomics/lam-phat-va-lai-stake-thuc/',
        '/mo-phong/tokenomics/ap-luc-ban/',
        '/mo-phong/tokenomics/mua-lai-va-dot-token/',
        '/mo-phong/tokenomics/kinh-te-token-game/',
        '/mo-phong/tokenomics/tro-choi-12-quy/',
        '/mo-phong/an-toan-so/',
        '/mo-phong/an-toan-so/doc-duong-link/',
        '/mo-phong/an-toan-so/hop-thu-gia-mao/',
        '/mo-phong/an-toan-so/mo-hinh-ponzi/',
        '/mo-phong/an-toan-so/san-dau-tu-gia/',
        '/mo-phong/an-toan-so/cuoc-goi-lua-dao/',
        '/mo-phong/an-toan-so/mat-khau-va-otp/',
        '/mo-phong/an-toan-so/gio-dau-sau-khi-bi-lua/',
        '/mo-phong/an-toan-so/tro-choi-bao-ve-gia-dinh/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/du-bao-nhu-cau/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/ton-kho-diem-dat-hang/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/nhap-hang-ngay-sale/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/phan-loai-abc-xyz/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/dong-goi-gio-cao-diem/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/giao-hang-mot-hay-hai-kho/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/don-hoan-cod/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/tro-choi-mua-sale-12-tuan/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/the-luong-nan-tu-nhan/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/choi-lap-lai-hop-tac/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/chien-tranh-gia/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/doan-hai-phan-ba-trung-binh/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/toi-hau-thu-mac-ca/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/dau-gia-kin/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/dau-gia-dong-ho/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/loi-nguyen-nguoi-thang-cuoc/',
        '/mo-phong/kinh-te-hoc-hanh-vi/',
        '/mo-phong/kinh-te-hoc-hanh-vi/neo-gia-uoc-luong/',
        '/mo-phong/kinh-te-hoc-hanh-vi/so-mat-mat/',
        '/mo-phong/kinh-te-hoc-hanh-vi/cach-dien-dat-va-may-rui/',
        '/mo-phong/kinh-te-hoc-hanh-vi/tu-tin-qua-muc/',
        '/mo-phong/kinh-te-hoc-hanh-vi/ban-loi-giu-lo/',
        '/mo-phong/kinh-te-hoc-hanh-vi/bay-mua-sam/',
        '/mo-phong/kinh-te-hoc-hanh-vi/thien-lech-hien-tai/',
        '/mo-phong/kinh-te-hoc-hanh-vi/chi-phi-chim/',
        '/mo-phong/kinh-te-hoc-hanh-vi/ho-so-thien-kien-va-lop-hoc/',
        '/mo-phong/kinh-te-nen-tang/',
        '/mo-phong/kinh-te-nen-tang/hieu-ung-mang-luoi/',
        '/mo-phong/kinh-te-nen-tang/dinh-gia-hai-phia/',
        '/mo-phong/kinh-te-nen-tang/con-ga-qua-trung/',
        '/mo-phong/kinh-te-nen-tang/gia-dong-goi-xe/',
        '/mo-phong/kinh-te-nen-tang/canh-tranh-thang-het/',
        '/mo-phong/kinh-te-nen-tang/chiet-khau-giao-dich-ngoai-san/',
        '/mo-phong/kinh-te-nen-tang/dau-truong-dieu-hanh-san/',
        '/mo-phong/seo-tim-kiem-ai/',
        '/mo-phong/seo-tim-kiem-ai/bm25-xep-hang-tu-khoa/',
        '/mo-phong/seo-tim-kiem-ai/chon-tu-khoa-theo-loi-nhuan/',
        '/mo-phong/seo-tim-kiem-ai/lien-ket-noi-bo-pagerank/',
        '/mo-phong/seo-tim-kiem-ai/robots-noindex-bot-ai/',
        '/mo-phong/seo-tim-kiem-ai/ai-overviews-mat-click-chan-doan/',
        '/mo-phong/seo-tim-kiem-ai/duoc-ai-trich-dan-geo/',
        '/mo-phong/seo-tim-kiem-ai/dau-truong-truong-phong-seo/',
        '/mo-phong/marketing-sim/',
        '/mo-phong/marketing-sim/kinh-te-don-vi-roas-poas/',
        '/mo-phong/marketing-sim/dau-gia-quang-cao-gsp/',
        '/mo-phong/marketing-sim/thu-nghiem-ab-email/',
        '/mo-phong/marketing-sim/uplift-nham-dung-khach/',
        '/mo-phong/marketing-sim/mmm-adstock-bao-hoa/',
        '/mo-phong/marketing-sim/toi-uu-ngan-sach-dau-truong-cmo/',
        '/mo-phong/marketing-sim/phan-bo-da-diem-cham/',
        '/mo-phong/marketing-sim/cohort-ltv-rfm/',
        '/mo-phong/ai-data-lab/',
        '/mo-phong/ai-data-lab/du-lieu-ban-lam-sach/',
        '/mo-phong/ai-data-lab/qua-khop-bias-variance/',
        '/mo-phong/ai-data-lab/cham-diem-tin-dung-roc/',
        '/mo-phong/ai-data-lab/cay-quyet-dinh-rung-ngau-nhien/',
        '/mo-phong/ai-data-lab/chuoi-thoi-gian-ro-ri/',
        '/mo-phong/ai-data-lab/rag-truy-hoi-chi-phi-token/',
        '/mo-phong/ai-data-lab/giam-sat-drift-mlops/',
        '/mo-phong/blockchain/',
        '/mo-phong/blockchain/ham-bam/',
        '/mo-phong/blockchain/khoi-va-dao/',
        '/mo-phong/blockchain/chuoi-khoi/',
        '/mo-phong/blockchain/mang-phan-tan/',
        '/mo-phong/blockchain/giao-dich/',
        '/mo-phong/blockchain/coinbase/',
        '/mo-phong/blockchain/chu-ky-so/',
        '/mo-phong/blockchain/merkle-tree/',
        '/mo-phong/blockchain/mempool-phi-giao-dich/',
        '/mo-phong/blockchain/fork-tan-cong-51/',
        '/mo-phong/blockchain/halving-do-kho/',
        '/mo-phong/blockchain/proof-of-stake/',
        '/mo-phong/hoi-dong-khoa-hoc/',
        '/mo-phong/hoi-dong-khoa-hoc/khoang-trong-nghien-cuu/',
        '/mo-phong/hoi-dong-khoa-hoc/co-mau-luc-thong-ke/',
        '/mo-phong/hoi-dong-khoa-hoc/thang-do-cr-ave-htmt/',
        '/mo-phong/hoi-dong-khoa-hoc/noi-sinh-nhan-qua/',
        '/mo-phong/hoi-dong-khoa-hoc/p-hacking-tai-lap/',
        '/mo-phong/hoi-dong-khoa-hoc/thanh-tra-so-lieu-grim-statcheck/',
        '/mo-phong/hoi-dong-khoa-hoc/trich-dan-apa-bai-bi-rut/',
        '/mo-phong/hoi-dong-khoa-hoc/khai-bao-ai-liem-chinh/',
        '/mo-phong/hoi-dong-khoa-hoc/dau-truong-phan-bien/',
        '/founder/',
    ];
    foreach ($localizedRoutes as $lr) {
        echo "  <url><loc>{$baseUrl}{$prefix}{$lr}</loc><changefreq>daily</changefreq><priority>0.85</priority></url>\n";
    }
    if ($pdo) {
        try {
            $stmt = $pdo->query("SELECT slug, updated_at FROM vne_posts WHERE status = 'published' ORDER BY id DESC LIMIT 500");
            while ($row = $stmt->fetch()) {
                $lastmod = !empty($row['updated_at']) ? gmdate('c', strtotime((string)$row['updated_at'])) : gmdate('c');
                echo "  <url><loc>{$baseUrl}{$prefix}/" . htmlspecialchars((string)$row['slug'], ENT_XML1, 'UTF-8') . "/</loc><lastmod>{$lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.75</priority></url>\n";
            }
        } catch (\Throwable $e) {}
    }
    echo '</urlset>';
    exit;
}

if ($type === 'market') {
    $marketPaths = [...vneMarketPaths(true), '/du-bao/'];
    foreach ($marketPaths as $p) {
        echo "  <url><loc>{$baseUrl}{$p}</loc><changefreq>hourly</changefreq><priority>0.9</priority></url>\n";
    }
} elseif ($type === 'pages') {
    $corePaths = [
        '/',
        '/kinh-te-so/',
        '/blockchain-tai-san-so/',
        '/ai-cong-nghe/',
        '/digital-marketing/',
        '/nghien-cuu-khoa-hoc/',
        '/tin-kinh-te-viet-nam/',
        '/tin-kinh-te-viet-nam/theo-ngay/',
        '/tin-kinh-te-viet-nam/theo-tuan/',
        '/tin-kinh-te-viet-nam/theo-thang/',
        '/tin-kinh-te-viet-nam/theo-nam/',
        '/tin-tai-san-so/',
        '/tin-tai-san-so/theo-ngay/',
        '/tin-tai-san-so/theo-tuan/',
        '/tin-tai-san-so/theo-thang/',
        '/tin-tai-san-so/theo-nam/',
        '/phap-ly-tai-san-so/',
        '/phap-ly-tai-san-so/ca-nhan/',
        '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
        '/phap-ly-tai-san-so/to-chuc/',
        '/phap-ly-tai-san-so/con-so-mo-phong/',
        '/phap-ly-tai-san-so/he-thong-van-ban/',
        '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
        '/phap-ly-tai-san-so/thue-ke-toan/',
        '/phap-ly-tai-san-so/che-tai-tuan-thu/',
        '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
        '/tin-tri-tue-nhan-tao/',
        '/tin-tri-tue-nhan-tao/theo-ngay/',
        '/tin-tri-tue-nhan-tao/theo-tuan/',
        '/tin-tri-tue-nhan-tao/theo-thang/',
        '/tin-tri-tue-nhan-tao/theo-nam/',
        '/thu-vien-sach/',
        '/nguon-hoc-lieu-mo/',
        '/san-cong-nghe/',
        '/ai-skills/',
        '/hoc-vien/',
        '/danh-gia-nang-luc-so/',
        '/luyen-tap/',
        '/luyen-tap/phien-hom-nay/',
        '/luyen-tap/trac-nghiem/',
        '/luyen-tap/bai-tap-tinh-toan/',
        '/luyen-tap/the-ghi-nho/',
        '/luyen-tap/cau-sai/',
        '/luyen-tap/thi-thu/',
        '/luyen-tap/phan-tich/',
        '/tu-dien/',
        ...vneGlossaryPaths(false),
        '/ai-lab/',
        '/tin-kinh-te-viet-nam/',
        '/tin-kinh-te-viet-nam/theo-ngay/',
        '/tin-kinh-te-viet-nam/theo-tuan/',
        '/tin-kinh-te-viet-nam/theo-thang/',
        '/tin-kinh-te-viet-nam/theo-nam/',
        '/tin-tai-san-so/',
        '/tin-tai-san-so/theo-ngay/',
        '/tin-tai-san-so/theo-tuan/',
        '/tin-tai-san-so/theo-thang/',
        '/tin-tai-san-so/theo-nam/',
        '/phap-ly-tai-san-so/',
        '/phap-ly-tai-san-so/ca-nhan/',
        '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
        '/phap-ly-tai-san-so/to-chuc/',
        '/phap-ly-tai-san-so/con-so-mo-phong/',
        '/phap-ly-tai-san-so/he-thong-van-ban/',
        '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
        '/phap-ly-tai-san-so/thue-ke-toan/',
        '/phap-ly-tai-san-so/che-tai-tuan-thu/',
        '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
        '/tin-tri-tue-nhan-tao/',
        '/tin-tri-tue-nhan-tao/theo-ngay/',
        '/tin-tri-tue-nhan-tao/theo-tuan/',
        '/tin-tri-tue-nhan-tao/theo-thang/',
        '/tin-tri-tue-nhan-tao/theo-nam/',
        '/tin-quoc-te/',
        '/learn-and-earn/',
        '/learn-and-earn/nhiem-vu/',
        '/learn-and-earn/lo-trinh/',
        '/learn-and-earn/van-hanh-tai-san/',
        '/learn-and-earn/danh-muc-gia-lap/',
        '/learn-and-earn/doi-thuong/',
        '/learn-and-earn/thanh-tich/',
        '/mo-phong/san-crypto/',
        '/mo-phong/san-chung-khoan/',
        '/mo-phong/san-hang-hoa/',
        '/mo-phong/san-ngoai-hoi/',
        '/mo-phong/san-tin-chi-carbon/',
        '/mo-phong/san-vi-mo/',
        '/mo-phong/san-vi-mo/loi-suat-rui-ro-tuong-quan/',
        '/mo-phong/san-vi-mo/bien-hieu-qua-markowitz/',
        '/mo-phong/san-vi-mo/ngang-bang-rui-ro-kelly/',
        '/mo-phong/san-vi-mo/var-cvar-kiem-dinh/',
        '/mo-phong/san-vi-mo/monte-carlo-muc-tieu/',
        '/mo-phong/san-vi-mo/kich-ban-cu-soc-vi-mo/',
        '/mo-phong/san-vi-mo/kiem-dinh-tai-can-bang/',
        '/mo-phong/chinh-sach-tien-te/',
        '/mo-phong/chinh-sach-tien-te/truyen-dan-lai-suat/',
        '/mo-phong/chinh-sach-tien-te/quy-tac-taylor-viet-nam/',
        '/mo-phong/chinh-sach-tien-te/bo-ba-bat-kha-thi-ty-gia/',
        '/mo-phong/chinh-sach-tien-te/tao-tien-tin-dung/',
        '/mo-phong/chinh-sach-tien-te/cu-soc-cung-cau/',
        '/mo-phong/chinh-sach-tien-te/ky-vong-lam-phat-do-tin-cay/',
        '/mo-phong/chinh-sach-tien-te/ghe-thong-doc/',
        '/mo-phong/defi-lab/',
        '/mo-phong/defi-lab/amm-hoan-doi/',
        '/mo-phong/defi-lab/thanh-khoan-lp/',
        '/mo-phong/defi-lab/cho-vay-thanh-ly/',
        '/mo-phong/defi-lab/staking-lai-kep/',
        '/mo-phong/defi-lab/khung-hoang-defi/',
        '/mo-phong/defi-lab/mev-flash-loan/',
        '/web3-hub/',
        '/web3-hub/chuan-nft-da-chuoi/',
        '/web3-hub/luu-tru-metadata-ipfs/',
        '/web3-hub/soi-nft-that/',
        '/web3-hub/cap-van-bang-merkle/',
        '/web3-hub/chung-chi-xac-minh-did/',
        '/web3-hub/chon-blockchain/',
        '/web3-hub/phap-ly-tai-san-so-viet-nam/',
        '/mo-phong/testnet-swap/',
        '/mo-phong/testnet-swap/vi-khoa-dia-chi/',
        '/mo-phong/testnet-swap/mang-thu-va-faucet/',
        '/mo-phong/testnet-swap/giai-phau-giao-dich/',
        '/mo-phong/testnet-swap/phi-gas-eip-1559/',
        '/mo-phong/testnet-swap/chu-ky-phe-duyet-lua-dao/',
        '/mo-phong/testnet-swap/hoan-doi-xuyen-chuoi-htlc/',
        '/mo-phong/khoi-nghiep-goi-von/',
        '/mo-phong/khoi-nghiep-goi-von/dong-tien-thang-con-von/',
        '/mo-phong/khoi-nghiep-goi-von/chia-co-phan-sang-lap/',
        '/mo-phong/khoi-nghiep-goi-von/dinh-gia-startup/',
        '/mo-phong/khoi-nghiep-goi-von/safe-vay-chuyen-doi/',
        '/mo-phong/khoi-nghiep-goi-von/pha-loang-co-phan/',
        '/mo-phong/khoi-nghiep-goi-von/ban-cong-ty-chia-tien/',
        '/mo-phong/khoi-nghiep-goi-von/quy-dau-tu-nghi-gi/',
        '/mo-phong/khoi-nghiep-goi-von/tro-choi-12-quy-ceo/',
        '/mo-phong/tai-chinh-ca-nhan/',
        '/mo-phong/tai-chinh-ca-nhan/luong-thuc-nhan-ngan-sach/',
        '/mo-phong/tai-chinh-ca-nhan/quy-khan-cap/',
        '/mo-phong/tai-chinh-ca-nhan/lam-phat-suc-mua/',
        '/mo-phong/tai-chinh-ca-nhan/tra-gop-the-tin-dung/',
        '/mo-phong/tai-chinh-ca-nhan/vay-mua-nha/',
        '/mo-phong/tai-chinh-ca-nhan/thue-hay-mua-nha/',
        '/mo-phong/tai-chinh-ca-nhan/huu-tri-luong-huu/',
        '/mo-phong/tai-chinh-ca-nhan/tro-choi-30-nam/',
        '/mo-phong/tinh-huong-dau-tu/',
        '/mo-phong/quyet-dinh-nghi-huu/',
        '/mo-phong/tokenomics/',
        '/mo-phong/tokenomics/phan-bo-token/',
        '/mo-phong/tokenomics/lich-mo-khoa/',
        '/mo-phong/tokenomics/von-hoa-va-fdv/',
        '/mo-phong/tokenomics/lam-phat-va-lai-stake-thuc/',
        '/mo-phong/tokenomics/ap-luc-ban/',
        '/mo-phong/tokenomics/mua-lai-va-dot-token/',
        '/mo-phong/tokenomics/kinh-te-token-game/',
        '/mo-phong/tokenomics/tro-choi-12-quy/',
        '/mo-phong/an-toan-so/',
        '/mo-phong/an-toan-so/doc-duong-link/',
        '/mo-phong/an-toan-so/hop-thu-gia-mao/',
        '/mo-phong/an-toan-so/mo-hinh-ponzi/',
        '/mo-phong/an-toan-so/san-dau-tu-gia/',
        '/mo-phong/an-toan-so/cuoc-goi-lua-dao/',
        '/mo-phong/an-toan-so/mat-khau-va-otp/',
        '/mo-phong/an-toan-so/gio-dau-sau-khi-bi-lua/',
        '/mo-phong/an-toan-so/tro-choi-bao-ve-gia-dinh/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/du-bao-nhu-cau/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/ton-kho-diem-dat-hang/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/nhap-hang-ngay-sale/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/phan-loai-abc-xyz/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/dong-goi-gio-cao-diem/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/giao-hang-mot-hay-hai-kho/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/don-hoan-cod/',
        '/mo-phong/van-hanh-thuong-mai-dien-tu/tro-choi-mua-sale-12-tuan/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/the-luong-nan-tu-nhan/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/choi-lap-lai-hop-tac/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/chien-tranh-gia/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/doan-hai-phan-ba-trung-binh/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/toi-hau-thu-mac-ca/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/dau-gia-kin/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/dau-gia-dong-ho/',
        '/mo-phong/ly-thuyet-tro-choi-dau-gia/loi-nguyen-nguoi-thang-cuoc/',
        '/mo-phong/kinh-te-hoc-hanh-vi/',
        '/mo-phong/kinh-te-hoc-hanh-vi/neo-gia-uoc-luong/',
        '/mo-phong/kinh-te-hoc-hanh-vi/so-mat-mat/',
        '/mo-phong/kinh-te-hoc-hanh-vi/cach-dien-dat-va-may-rui/',
        '/mo-phong/kinh-te-hoc-hanh-vi/tu-tin-qua-muc/',
        '/mo-phong/kinh-te-hoc-hanh-vi/ban-loi-giu-lo/',
        '/mo-phong/kinh-te-hoc-hanh-vi/bay-mua-sam/',
        '/mo-phong/kinh-te-hoc-hanh-vi/thien-lech-hien-tai/',
        '/mo-phong/kinh-te-hoc-hanh-vi/chi-phi-chim/',
        '/mo-phong/kinh-te-hoc-hanh-vi/ho-so-thien-kien-va-lop-hoc/',
        '/mo-phong/kinh-te-nen-tang/',
        '/mo-phong/kinh-te-nen-tang/hieu-ung-mang-luoi/',
        '/mo-phong/kinh-te-nen-tang/dinh-gia-hai-phia/',
        '/mo-phong/kinh-te-nen-tang/con-ga-qua-trung/',
        '/mo-phong/kinh-te-nen-tang/gia-dong-goi-xe/',
        '/mo-phong/kinh-te-nen-tang/canh-tranh-thang-het/',
        '/mo-phong/kinh-te-nen-tang/chiet-khau-giao-dich-ngoai-san/',
        '/mo-phong/kinh-te-nen-tang/dau-truong-dieu-hanh-san/',
        '/mo-phong/seo-tim-kiem-ai/',
        '/mo-phong/seo-tim-kiem-ai/bm25-xep-hang-tu-khoa/',
        '/mo-phong/seo-tim-kiem-ai/chon-tu-khoa-theo-loi-nhuan/',
        '/mo-phong/seo-tim-kiem-ai/lien-ket-noi-bo-pagerank/',
        '/mo-phong/seo-tim-kiem-ai/robots-noindex-bot-ai/',
        '/mo-phong/seo-tim-kiem-ai/ai-overviews-mat-click-chan-doan/',
        '/mo-phong/seo-tim-kiem-ai/duoc-ai-trich-dan-geo/',
        '/mo-phong/seo-tim-kiem-ai/dau-truong-truong-phong-seo/',
        '/mo-phong/marketing-sim/',
        '/mo-phong/marketing-sim/kinh-te-don-vi-roas-poas/',
        '/mo-phong/marketing-sim/dau-gia-quang-cao-gsp/',
        '/mo-phong/marketing-sim/thu-nghiem-ab-email/',
        '/mo-phong/marketing-sim/uplift-nham-dung-khach/',
        '/mo-phong/marketing-sim/mmm-adstock-bao-hoa/',
        '/mo-phong/marketing-sim/toi-uu-ngan-sach-dau-truong-cmo/',
        '/mo-phong/marketing-sim/phan-bo-da-diem-cham/',
        '/mo-phong/marketing-sim/cohort-ltv-rfm/',
        '/mo-phong/ai-data-lab/',
        '/mo-phong/ai-data-lab/du-lieu-ban-lam-sach/',
        '/mo-phong/ai-data-lab/qua-khop-bias-variance/',
        '/mo-phong/ai-data-lab/cham-diem-tin-dung-roc/',
        '/mo-phong/ai-data-lab/cay-quyet-dinh-rung-ngau-nhien/',
        '/mo-phong/ai-data-lab/chuoi-thoi-gian-ro-ri/',
        '/mo-phong/ai-data-lab/rag-truy-hoi-chi-phi-token/',
        '/mo-phong/ai-data-lab/giam-sat-drift-mlops/',
        '/mo-phong/blockchain/',
        '/mo-phong/blockchain/ham-bam/',
        '/mo-phong/blockchain/khoi-va-dao/',
        '/mo-phong/blockchain/chuoi-khoi/',
        '/mo-phong/blockchain/mang-phan-tan/',
        '/mo-phong/blockchain/giao-dich/',
        '/mo-phong/blockchain/coinbase/',
        '/mo-phong/blockchain/chu-ky-so/',
        '/mo-phong/blockchain/merkle-tree/',
        '/mo-phong/blockchain/mempool-phi-giao-dich/',
        '/mo-phong/blockchain/fork-tan-cong-51/',
        '/mo-phong/blockchain/halving-do-kho/',
        '/mo-phong/blockchain/proof-of-stake/',
        '/mo-phong/hoi-dong-khoa-hoc/',
        '/mo-phong/hoi-dong-khoa-hoc/khoang-trong-nghien-cuu/',
        '/mo-phong/hoi-dong-khoa-hoc/co-mau-luc-thong-ke/',
        '/mo-phong/hoi-dong-khoa-hoc/thang-do-cr-ave-htmt/',
        '/mo-phong/hoi-dong-khoa-hoc/noi-sinh-nhan-qua/',
        '/mo-phong/hoi-dong-khoa-hoc/p-hacking-tai-lap/',
        '/mo-phong/hoi-dong-khoa-hoc/thanh-tra-so-lieu-grim-statcheck/',
        '/mo-phong/hoi-dong-khoa-hoc/trich-dan-apa-bai-bi-rut/',
        '/mo-phong/hoi-dong-khoa-hoc/khai-bao-ai-liem-chinh/',
        '/mo-phong/hoi-dong-khoa-hoc/dau-truong-phan-bien/',
        '/mo-phong/dao-drep/',
        '/mo-phong/dao-drep/dao-va-luat-bieu-quyet/',
        '/mo-phong/dao-drep/uy-quyen-drep/',
        '/mo-phong/dao-drep/ba-co-quan-cip-1694/',
        '/mo-phong/dao-drep/vong-doi-de-xuat/',
        '/mo-phong/dao-drep/ngan-kho-ngan-sach/',
        '/mo-phong/dao-drep/tan-cong-quan-tri/',
        '/mo-phong/dao-drep/nghi-truong-mo-phong/',
        '/founder/',
    ];
    foreach ($corePaths as $p) {
        echo "  <url><loc>{$baseUrl}{$p}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>\n";
    }
    $skillsJsonPath = dirname(__DIR__) . '/skills-seo-index.json';
    if (file_exists($skillsJsonPath)) {
        $skillsData = json_decode((string)@file_get_contents($skillsJsonPath), true);
        foreach (($skillsData['skills'] ?? []) as $sk) {
            if (!empty($sk['slug'])) {
                echo "  <url><loc>{$baseUrl}/ai-skills/{$sk['slug']}/</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>\n";
            }
        }
    }
    $techJsonPath = dirname(__DIR__) . '/tech-seo-index.json';
    if (file_exists($techJsonPath)) {
        $techData = json_decode((string)@file_get_contents($techJsonPath), true);
        foreach (($techData['items'] ?? []) as $it) {
            if (!empty($it['slug'])) {
                echo "  <url><loc>{$baseUrl}/san-cong-nghe/{$it['slug']}/</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>\n";
            }
        }
    }
} elseif ($pdo || file_exists(dirname(__DIR__) . '/seo-index.json')) {
    $seoJson = null;
    $loadSeoJson = static function () use (&$seoJson): array {
        if ($seoJson !== null) return $seoJson;
        $path = dirname(__DIR__) . '/seo-index.json';
        if (file_exists($path)) {
            $decoded = json_decode((string)@file_get_contents($path), true);
            if (is_array($decoded)) {
                $seoJson = $decoded;
                return $seoJson;
            }
        }
        $seoJson = [];
        return $seoJson;
    };

    if ($type === 'post') {
        $seen = [];
        $rows = $pdo ? $pdo->query("SELECT slug, updated_at FROM posts WHERE status = 'published' ORDER BY published_at DESC")->fetchAll() : [];
        foreach ($rows as $r) {
            $slug = (string)($r['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            echo "  <url><loc>{$baseUrl}/{$slug}/</loc><lastmod>" . gmdate('c', strtotime($r['updated_at'])) . "</lastmod></url>\n";
        }
        foreach (($loadSeoJson()['posts'] ?? []) as $p) {
            $slug = (string)($p['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            $ts = !empty($p['published_at']) ? strtotime((string)$p['published_at']) : time();
            echo "  <url><loc>{$baseUrl}/{$slug}/</loc><lastmod>" . gmdate('c', $ts ?: time()) . "</lastmod></url>\n";
        }
    } elseif ($type === 'product') {
        $seen = [];
        $rows = $pdo ? $pdo->query("SELECT slug, updated_at FROM products WHERE status = 'published' ORDER BY id DESC")->fetchAll() : [];
        foreach ($rows as $r) {
            $slug = (string)($r['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            echo "  <url><loc>{$baseUrl}/product/{$slug}/</loc><lastmod>" . gmdate('c', strtotime($r['updated_at'])) . "</lastmod></url>\n";
        }
        foreach (($loadSeoJson()['products'] ?? []) as $p) {
            $slug = (string)($p['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            echo "  <url><loc>{$baseUrl}/product/{$slug}/</loc></url>\n";
        }
    } elseif ($type === 'course') {
        $seen = [];
        $rows = $pdo ? $pdo->query("SELECT slug, updated_at FROM courses WHERE status = 'published' ORDER BY id DESC")->fetchAll() : [];
        foreach ($rows as $r) {
            $slug = (string)($r['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            echo "  <url><loc>{$baseUrl}/course/{$slug}/</loc><lastmod>" . gmdate('c', strtotime($r['updated_at'])) . "</lastmod></url>\n";
        }
        foreach (($loadSeoJson()['courses'] ?? []) as $cItem) {
            $slug = (string)($cItem['slug'] ?? '');
            if ($slug === '' || isset($seen[$slug])) continue;
            $seen[$slug] = true;
            echo "  <url><loc>{$baseUrl}/course/{$slug}/</loc></url>\n";
        }
    } elseif ($type === 'glossary') {
        foreach (vneGlossaryPaths(true) as $p) {
            echo "  <url><loc>{$baseUrl}{$p}</loc></url>\n";
        }
    }
}

echo '</urlset>';
