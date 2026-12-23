<?php
/**
 * CONTENT IMPORT (CI → MySQL). Upsert theo slug, idempotent.
 * Auth: X-Admin-Token (security.admin_token trong api/config.php trên server) hoặc admin Firebase.
 * Payload: {"posts":[{slug,title,tldr_summary,excerpt,content_html,pillar_slug,featured_image,
 *           seo_title,seo_desc,reading_minutes,published_at,faq_json,citations_json}]}
 * Nội dung HTML đã được pipeline kiểm tra ở CI (cấm script/style/on*), nên không sanitize lại để giữ <figure>.
 */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/post_cover.php';

vneBootstrapApi();
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    vneJsonError('Chỉ chấp nhận POST.', 405, 'METHOD_NOT_ALLOWED');
}
vneEnforceRateLimit('content_import', 10, 60);
vneVerifyAdminAccess();

$pdo = getDbConnection();
if (!$pdo) {
    vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
}

$body = vneReadJsonBody();
$posts = $body['posts'] ?? [];
if (!is_array($posts) || count($posts) < 1 || count($posts) > 50) {
    vneJsonError('posts phải là mảng 1–50 bài.', 400, 'INVALID_PAYLOAD');
}

$allowedPillars = [
    'kinh-te-so',
    'blockchain-tai-san-so',
    'ai-cong-nghe',
    'digital-marketing',
    'nghien-cuu-khoa-hoc',
    'tin-kinh-te-viet-nam',
    'tin-tai-san-so',
    'tin-tri-tue-nhan-tao',
];

try {
    $pdo->exec(
        "INSERT IGNORE INTO pillars (slug, name, short_label, description, seo_title, seo_desc, accent_color, sort_order) VALUES
        ('tin-kinh-te-viet-nam', 'Tin tức Kinh tế Việt Nam', 'Kinh tế VN',
         'Tổng hợp và phân tích kinh tế vĩ mô Việt Nam theo Ngày, Tuần, Tháng, Năm.',
         'Tin tức Kinh tế Việt Nam — Tổng hợp Ngày, Tuần, Tháng, Năm | VNEconomics',
         'Chuyên mục Tin tức Kinh tế Việt Nam: tổng hợp diễn biến vĩ mô, tiền tệ, tỷ giá, thương mại, FDI và chính sách.',
         '#DC2626', 6),
        ('tin-tai-san-so', 'Bản tin Tài sản số', 'Tài sản số',
         'Tổng hợp và phân tích thị trường tài sản số, dòng tiền ETF, on-chain, DeFi, RWA và pháp lý theo Ngày, Tuần, Tháng, Năm.',
         'Bản tin Tài sản số — Tổng hợp Ngày, Tuần, Tháng, Năm | VNEconomics',
         'Chuyên mục Bản tin Tài sản số: tổng hợp diễn biến BTC, ETH, dòng tiền ETF, on-chain, DeFi, stablecoin, RWA và pháp lý.',
         '#0284C7', 7),
        ('tin-tri-tue-nhan-tao', 'Bản tin Trí tuệ nhân tạo', 'Bản tin AI',
         'Tổng hợp và phân tích diễn biến Trí tuệ nhân tạo, mô hình nền tảng, AI Agent, hạ tầng GPU, đầu tư và chính sách AI theo Ngày, Tuần, Tháng, Năm.',
         'Bản tin Trí tuệ nhân tạo — Tổng hợp Ngày, Tuần, Tháng, Năm | VNEconomics',
         'Chuyên mục Bản tin Trí tuệ nhân tạo: tổng hợp diễn biến mô hình nền tảng, AI Agent, hạ tầng GPU, đầu tư, mã nguồn mở và chính sách AI.',
         '#4F46E5', 8)"
    );
} catch (Throwable $e) {}

// Tự kiểm tra và bổ sung các cột mở rộng nếu DB trên server chưa chạy đủ migration (tránh HTTP 500 khi prepare)
$existingCols = [];
try {
    foreach ($pdo->query('SHOW COLUMNS FROM posts')->fetchAll() as $colRow) {
        if (!empty($colRow['Field'])) {
            $existingCols[(string)$colRow['Field']] = true;
        }
    }
    foreach ([
        'quiz_json'      => 'ALTER TABLE posts ADD COLUMN quiz_json JSON DEFAULT NULL',
        'news_meta_json' => 'ALTER TABLE posts ADD COLUMN news_meta_json JSON DEFAULT NULL',
        'charts_json'    => 'ALTER TABLE posts ADD COLUMN charts_json JSON DEFAULT NULL',
    ] as $optCol => $alterSql) {
        if (!isset($existingCols[$optCol])) {
            try {
                $pdo->exec($alterSql);
                $existingCols[$optCol] = true;
            } catch (Throwable $e) {}
        }
    }
} catch (Throwable $e) {
    vneJsonError('Không kiểm tra được cấu trúc bảng posts.', 500, 'SCHEMA_CHECK_FAILED');
}

$insertCols = [
    'post_type', 'slug', 'title', 'tldr_summary', 'excerpt', 'content_html',
    'faq_json', 'citations_json', 'pillar_id', 'featured_image',
    'seo_title', 'seo_desc', 'status', 'reading_minutes', 'published_at',
];
$optionalCols = [
    'quiz_json', 'news_meta_json', 'charts_json',
    'title_en', 'tldr_summary_en', 'excerpt_en', 'content_html_en', 'seo_title_en', 'seo_desc_en',
    'title_zh', 'tldr_summary_zh', 'excerpt_zh', 'content_html_zh', 'seo_title_zh', 'seo_desc_zh',
];
foreach ($optionalCols as $oc) {
    if (isset($existingCols[$oc])) {
        $insertCols[] = $oc;
    }
}

$colListSql = implode(', ', $insertCols);
$valListSql = implode(', ', array_map(static function (string $c): string {
    if ($c === 'post_type') return "'post'";
    if ($c === 'status') return "'published'";
    return ':' . $c;
}, $insertCols));

$updateParts = [];
foreach ($insertCols as $c) {
    if ($c === 'post_type' || $c === 'slug') continue;
    if ($c === 'status') {
        $updateParts[] = "status = 'published'";
    } elseif ($c === 'quiz_json' || $c === 'news_meta_json' || $c === 'charts_json') {
        $updateParts[] = "{$c} = COALESCE(VALUES({$c}), {$c})";
    } else {
        $updateParts[] = "{$c} = VALUES({$c})";
    }
}

$results = [];
try {
    $pillarStmt = $pdo->prepare('SELECT id FROM pillars WHERE slug = :s LIMIT 1');
    $upsert = $pdo->prepare(
        "INSERT INTO posts ({$colListSql}) VALUES ({$valListSql}) ON DUPLICATE KEY UPDATE " . implode(', ', $updateParts)
    );
    $pdo->beginTransaction();
    foreach ($posts as $i => $p) {
        $slug = vneSanitizeSlug((string)($p['slug'] ?? ''));
        $pillar = (string)($p['pillar_slug'] ?? '');
        $html = (string)($p['content_html'] ?? '');
        $title = trim((string)($p['title'] ?? ''));
        if ($slug === '' || $title === '' || $html === '' || !in_array($pillar, $allowedPillars, true)) {
            throw new InvalidArgumentException("Bài #{$i}: thiếu slug/title/content hoặc pillar_slug không hợp lệ.");
        }
        $pillarStmt->execute([':s' => $pillar]);
        $pid = $pillarStmt->fetchColumn();
        if (!$pid) {
            throw new InvalidArgumentException("Bài {$slug}: pillar '{$pillar}' chưa có trong bảng pillars.");
        }
        $pub = (string)($p['published_at'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $pub)) {
            throw new InvalidArgumentException("Bài {$slug}: published_at sai định dạng.");
        }
        $params = [
            ':slug'            => $slug,
            ':title'           => mb_substr($title, 0, 500, 'UTF-8'),
            ':tldr_summary'    => (string)($p['tldr_summary'] ?? ''),
            ':excerpt'         => (string)($p['excerpt'] ?? ''),
            ':content_html'    => $html,
            ':faq_json'        => isset($p['faq_json']) ? json_encode($p['faq_json'], JSON_UNESCAPED_UNICODE) : null,
            ':citations_json'  => isset($p['citations_json']) ? json_encode($p['citations_json'], JSON_UNESCAPED_UNICODE) : null,
            ':pillar_id'       => (int)$pid,
            ':featured_image'  => mb_substr(vnePostCover($p['featured_image'] ?? null, $slug, $pillar), 0, 500, 'UTF-8'),
            ':seo_title'       => mb_substr((string)($p['seo_title'] ?? $title), 0, 255, 'UTF-8'),
            ':seo_desc'        => mb_substr((string)($p['seo_desc'] ?? ''), 0, 500, 'UTF-8'),
            ':reading_minutes' => max(1, min(60, (int)($p['reading_minutes'] ?? 5))),
            ':published_at'    => $pub,
        ];
        if (isset($existingCols['quiz_json'])) {
            $params[':quiz_json'] = isset($p['quiz_json']) ? json_encode($p['quiz_json'], JSON_UNESCAPED_UNICODE) : null;
        }
        if (isset($existingCols['news_meta_json'])) {
            $params[':news_meta_json'] = isset($p['news_meta_json']) ? json_encode($p['news_meta_json'], JSON_UNESCAPED_UNICODE) : null;
        }
        if (isset($existingCols['charts_json'])) {
            $params[':charts_json'] = isset($p['charts_json']) ? json_encode($p['charts_json'], JSON_UNESCAPED_UNICODE) : null;
        }
        foreach (['en', 'zh'] as $loc) {
            if (isset($existingCols["title_{$loc}"])) {
                $params[":title_{$loc}"] = mb_substr((string)($p["title_{$loc}"] ?? ''), 0, 500, 'UTF-8') ?: null;
            }
            if (isset($existingCols["tldr_summary_{$loc}"])) {
                $params[":tldr_summary_{$loc}"] = $p["tldr_summary_{$loc}"] ?? null;
            }
            if (isset($existingCols["excerpt_{$loc}"])) {
                $params[":excerpt_{$loc}"] = $p["excerpt_{$loc}"] ?? null;
            }
            if (isset($existingCols["content_html_{$loc}"])) {
                $params[":content_html_{$loc}"] = $p["content_html_{$loc}"] ?? null;
            }
            if (isset($existingCols["seo_title_{$loc}"])) {
                $params[":seo_title_{$loc}"] = mb_substr((string)($p["seo_title_{$loc}"] ?? ''), 0, 255, 'UTF-8') ?: null;
            }
            if (isset($existingCols["seo_desc_{$loc}"])) {
                $params[":seo_desc_{$loc}"] = mb_substr((string)($p["seo_desc_{$loc}"] ?? ''), 0, 500, 'UTF-8') ?: null;
            }
        }
        $upsert->execute($params);
        $rc = $upsert->rowCount(); // 1 = thêm mới, 2 = cập nhật, 0 = không đổi
        $results[] = ['slug' => $slug, 'action' => $rc === 1 ? 'inserted' : ($rc === 2 ? 'updated' : 'unchanged')];
        vneCacheInvalidatePrefix("post_detail_{$slug}");
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    vneJsonError($e instanceof InvalidArgumentException ? $e->getMessage() : 'Lỗi nhập bài: ' . $e->getMessage(), 400, 'IMPORT_FAILED');
}

vneCacheInvalidatePrefix('posts_list_');
vneCacheInvalidatePrefix('sitemap');
vneJsonSuccess(['imported' => count($results), 'results' => $results]);
