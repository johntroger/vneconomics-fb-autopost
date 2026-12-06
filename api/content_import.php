<?php
/**
 * CONTENT IMPORT (CI → MySQL). Upsert theo slug, idempotent.
 * Auth: X-Admin-Token (security.admin_token trong api/config.php trên server) hoặc admin Firebase.
 * Payload: {"posts":[{slug,title,tldr_summary,excerpt,content_html,pillar_slug,featured_image,
 *           seo_title,seo_desc,reading_minutes,published_at,faq_json,citations_json}]}
 * Nội dung HTML đã được pipeline kiểm tra ở CI (cấm script/style/on*), nên không sanitize lại để giữ <figure>.
 */
require_once __DIR__ . '/core/bootstrap.php';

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

$allowedPillars = ['kinh-te-so', 'blockchain-tai-san-so', 'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc', 'tin-kinh-te-viet-nam'];
$pillarStmt = $pdo->prepare('SELECT id FROM pillars WHERE slug = :s LIMIT 1');
$upsert = $pdo->prepare(
    "INSERT INTO posts (post_type, slug, title, tldr_summary, excerpt, content_html, faq_json, citations_json, quiz_json, news_meta_json, charts_json,
                        pillar_id, featured_image, seo_title, seo_desc, status, reading_minutes, published_at)
     VALUES ('post', :slug, :title, :tldr, :excerpt, :html, :faq, :cit, :quiz, :nmeta, :charts, :pid, :img, :seot, :seod, 'published', :mins, :pub)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title), tldr_summary = VALUES(tldr_summary), excerpt = VALUES(excerpt),
       content_html = VALUES(content_html), faq_json = VALUES(faq_json), citations_json = VALUES(citations_json),
       quiz_json = COALESCE(VALUES(quiz_json), quiz_json),
       news_meta_json = VALUES(news_meta_json),
       charts_json = VALUES(charts_json),
       pillar_id = VALUES(pillar_id), featured_image = VALUES(featured_image),
       seo_title = VALUES(seo_title), seo_desc = VALUES(seo_desc),
       reading_minutes = VALUES(reading_minutes), published_at = VALUES(published_at), status = 'published'"
);

$results = [];
$pdo->beginTransaction();
try {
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
        $upsert->execute([
            ':slug' => $slug,
            ':title' => mb_substr($title, 0, 500, 'UTF-8'),
            ':tldr' => (string)($p['tldr_summary'] ?? ''),
            ':excerpt' => (string)($p['excerpt'] ?? ''),
            ':html' => $html,
            ':faq' => isset($p['faq_json']) ? json_encode($p['faq_json'], JSON_UNESCAPED_UNICODE) : null,
            ':cit' => isset($p['citations_json']) ? json_encode($p['citations_json'], JSON_UNESCAPED_UNICODE) : null,
            ':quiz' => isset($p['quiz_json']) ? json_encode($p['quiz_json'], JSON_UNESCAPED_UNICODE) : null,
            ':nmeta' => isset($p['news_meta_json']) ? json_encode($p['news_meta_json'], JSON_UNESCAPED_UNICODE) : null,
            ':charts' => isset($p['charts_json']) ? json_encode($p['charts_json'], JSON_UNESCAPED_UNICODE) : null,
            ':pid' => (int)$pid,
            ':img' => mb_substr((string)($p['featured_image'] ?? '/logo-vneconomics.png'), 0, 500, 'UTF-8'),
            ':seot' => mb_substr((string)($p['seo_title'] ?? $title), 0, 255, 'UTF-8'),
            ':seod' => mb_substr((string)($p['seo_desc'] ?? ''), 0, 500, 'UTF-8'),
            ':mins' => max(1, min(60, (int)($p['reading_minutes'] ?? 5))),
            ':pub' => $pub,
        ]);
        $rc = $upsert->rowCount(); // 1 = thêm mới, 2 = cập nhật, 0 = không đổi
        $results[] = ['slug' => $slug, 'action' => $rc === 1 ? 'inserted' : ($rc === 2 ? 'updated' : 'unchanged')];
        vneCacheInvalidatePrefix("post_detail_{$slug}");
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    vneJsonError($e instanceof InvalidArgumentException ? $e->getMessage() : 'Lỗi nhập bài.', 400, 'IMPORT_FAILED');
}

vneCacheInvalidatePrefix('posts_list_');
vneCacheInvalidatePrefix('sitemap');
vneJsonSuccess(['imported' => count($results), 'results' => $results]);
