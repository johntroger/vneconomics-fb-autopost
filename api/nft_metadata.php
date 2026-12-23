<?php
/**
 * DYNAMIC NFT METADATA ENDPOINT (CHUẨN ERC-721 / CARDANO CIP-25)
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();

// Dạng mới của Web3 Hub: mọi thứ suy ra từ loại, cấp và dấu vân tay, không cần cơ sở dữ liệu. Tên người đặt nằm trên chuỗi.
$proof = strtolower((string)($_GET['h'] ?? ''));
if (preg_match('/^[0-9a-f]{64}$/', $proof)) {
    $names = ['passport' => 'VNE Digital Passport', 'certificate' => 'VNE Learning Certificate', 'proof' => 'VNE Document Proof'];
    $t = isset($names[$_GET['t'] ?? '']) ? (string)$_GET['t'] : 'passport';
    $s = max(1, min(4, (int)($_GET['s'] ?? 1)));
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: public, max-age=86400');
    echo json_encode([
        'name'         => $names[$t] . ' ' . substr($proof, 0, 8),
        'description'  => 'Self-minted learning NFT from VNEconomics Web3 Hub, testnet only, no monetary value. VNEconomics does not certify the title or content.',
        'image'        => "https://vneconomics.com/api/nft_art.php?t={$t}&s={$s}&h=" . substr($proof, 0, 16),
        'external_url' => 'https://vneconomics.com/web3-hub/',
        'attributes'   => [
            ['trait_type' => 'Type', 'value' => strtoupper($t)],
            ['trait_type' => 'Milestone Stage', 'value' => $s],
            ['trait_type' => 'SHA256 Proof', 'value' => $proof],
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$code = vneSanitizePlainText((string)($_GET['code'] ?? ''), 64);
if ($code === '') {
    vneJsonError('Thiếu mã NFT code.', 400);
}

$pdo = getDbConnection();
$record = null;
$bookRecord = null;
if ($pdo) {
    try {
        $bStmt = $pdo->prepare("SELECT * FROM vne_book_nfts WHERE verify_code = :c LIMIT 1");
        $bStmt->execute([':c' => $code]);
        $bookRecord = $bStmt->fetch();
    } catch (\Throwable $e) {}

    if (!$bookRecord) {
        $stmt = $pdo->prepare("SELECT * FROM user_nfts WHERE verify_code = :c LIMIT 1");
        $stmt->execute([':c' => $code]);
        $record = $stmt->fetch();
    }
}

if ($bookRecord) {
    $cover = trim((string)($bookRecord['cover_image'] ?? ''));
    if ($cover === '') {
        $cover = 'https://vneconomics.com/logo-vneconomics.png';
    } elseif (!str_starts_with($cover, 'http')) {
        $cover = 'https://vneconomics.com/' . ltrim($cover, '/');
    }
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'name'         => $bookRecord['book_title'] . ' (' . $code . ')',
        'description'  => 'Chứng nhận Sở hữu Sách Độc bản 1-of-1 On-chain - VNEconomics (vneconomics.com). Chủ sở hữu: ' . ($bookRecord['owner_name'] ?? '') . '. Mã SHA-256: ' . ($bookRecord['sha256_proof'] ?? ''),
        'image'        => $cover,
        'external_url' => 'https://vneconomics.com/verify/' . rawurlencode($code),
        'attributes'   => [
            ['trait_type' => 'Tựa Sách', 'value' => $bookRecord['book_title'] ?? ''],
            ['trait_type' => 'Chủ Sở Hữu', 'value' => $bookRecord['owner_name'] ?? ''],
            ['trait_type' => 'Mã Xác Thực', 'value' => $code],
            ['trait_type' => 'Bằng Chứng SHA-256', 'value' => $bookRecord['sha256_proof'] ?? ''],
            ['trait_type' => 'Sổ Cái', 'value' => $bookRecord['network'] ?? 'Ethereum Sepolia Testnet'],
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$title = $record['title'] ?? 'VNEconomics Digital Certificate (Testnet)';
$nftType = $record['nft_type'] ?? 'passport';
$network = $record['network'] ?? 'Base Sepolia Testnet';
$sha256 = $record['sha256_proof'] ?? hash('sha256', $code);

header('Content-Type: application/json; charset=utf-8');
echo json_encode([
    'name'         => $title,
    'description'  => 'Chứng nhận/Hộ chiếu Kinh tế số VNEconomics.com (100% Testnet - 0đ tiền thật).',
    'image'        => 'https://vneconomics.com/api/nft_art.php?t=' . rawurlencode($nftType) . '&s=' . (int)($record['milestone_stage'] ?? 1) . '&h=' . substr($sha256, 0, 16),
    'external_url' => 'https://vneconomics.com/verify/' . rawurlencode($code),
    'attributes'   => [
        ['trait_type' => 'Type', 'value' => strtoupper($nftType)],
        ['trait_type' => 'Network', 'value' => $network],
        ['trait_type' => 'Milestone Stage', 'value' => (int)($record['milestone_stage'] ?? 1)],
        ['trait_type' => 'SHA256 Proof', 'value' => $sha256],
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
