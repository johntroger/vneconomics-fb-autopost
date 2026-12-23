<?php
/**
 * POSTS & PILLARS REST API (CACHE TTL + KHÔNG TRẢ CONTENT_HTML Ở DANH SÁCH)
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/post_cover.php';

vneBootstrapApi();
$pdo = getDbConnection();
if (!$pdo) {
    vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

/**
 * Tự động sinh 1 câu hỏi trắc nghiệm 4 đáp án (VI/EN) bằng Gemini API khi tạo bài mới
 */
function vneAutoGenerateQuizWithGemini(string $title, string $tldr, string $contentHtml): ?array {
    $config = getVneConfig();
    $geminiConf = $config['gemini'] ?? [];
    $apiKey = trim((string)($geminiConf['api_key'] ?? ''));
    if ($apiKey === '' || str_starts_with($apiKey, 'YOUR_') || !function_exists('curl_init')) {
        return null;
    }

    $plain = trim(preg_replace('/\s+/u', ' ', strip_tags($contentHtml)) ?? '');
    $excerptText = mb_substr($tldr . "\n\n" . $plain, 0, 4200, 'UTF-8');
    $model = trim((string)($geminiConf['model'] ?? 'gemini-2.5-flash'));
    $timeout = max(10, min(30, (int)($geminiConf['timeout'] ?? 20)));

    $prompt = <<<PROMPT
Bạn là biên tập viên kinh tế & công nghệ của VNEconomics. Hãy tạo 1 câu hỏi trắc nghiệm tóm tắt cốt lõi bài viết (song ngữ Việt và Anh) để người đọc kiểm tra mức độ hiểu bài.
Yêu cầu:
- Mỗi ngôn ngữ ("vi" và "en") gồm:
  - "prompt": câu hỏi ngắn gọn, rõ ràng kiểm tra ý chính của bài.
  - "options": mảng đúng 4 đáp án lựa chọn (1 đáp án đúng, 3 đáp án nhiễu hợp lý).
  - "correctIndex": số nguyên 0..3 chỉ vị trí đáp án đúng.
  - "explanation": 1-2 câu giải thích ngắn gọn vì sao đáp án đó đúng.
  - "diagnosticTag": chọn 1 trong 4 nhãn: "nham-lan-khai-niem", "bay-ky-thuat", "ngu-canh-vi-mo", "ao-giac-ai".
- Bản "en" phải hoàn toàn bằng tiếng Anh, không chứa chữ tiếng Việt.
Trả về JSON đúng schema {"vi":{"prompt":string,"options":[string,string,string,string],"correctIndex":number,"explanation":string,"diagnosticTag":string},"en":{"prompt":string,"options":[string,string,string,string],"correctIndex":number,"explanation":string,"diagnosticTag":string}}.

Tiêu đề: {$title}
Nội dung:
{$excerptText}
PROMPT;

    $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($model) . ':generateContent?key=' . urlencode($apiKey);
    $payload = json_encode([
        'contents' => [['parts' => [['text' => $prompt]]]],
        'generationConfig' => ['responseMimeType' => 'application/json', 'temperature' => 0.3],
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_TIMEOUT => $timeout,
    ]);
    $raw = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if (!is_string($raw) || $httpCode < 200 || $httpCode >= 300) {
        return null;
    }
    $decoded = json_decode($raw, true);
    $text = $decoded['candidates'][0]['content']['parts'][0]['text'] ?? '';
    $quiz = is_string($text) ? json_decode($text, true) : null;
    if (!is_array($quiz) || !isset($quiz['vi'], $quiz['en'])) {
        return null;
    }
    foreach (['vi', 'en'] as $lang) {
        $q = $quiz[$lang];
        if (
            !is_array($q) ||
            empty($q['prompt']) ||
            !is_array($q['options'] ?? null) ||
            count($q['options']) !== 4 ||
            !isset($q['correctIndex']) ||
            (int)$q['correctIndex'] < 0 ||
            (int)$q['correctIndex'] > 3
        ) {
            return null;
        }
    }
    return $quiz;
}

if ($method === 'POST') {
    vneEnforceRateLimit('posts_admin_write', 20, 60);
    vneVerifyAdminAccess();

    $body = vneReadJsonBody();
    $title = vneSanitizePlainText((string)($body['title'] ?? ''), 500);
    $slug = vneSanitizeSlug((string)($body['slug'] ?? ''));
    $tldr = vneSanitizePlainText((string)($body['tldr_summary'] ?? ''), 1000);
    $excerpt = vneSanitizePlainText((string)($body['excerpt'] ?? $tldr), 1000);
    $contentHtml = vneSanitizeHtml((string)($body['content_html'] ?? ''));
    $pillarSlug = vneSanitizeSlug((string)($body['pillar_slug'] ?? 'kinh-te-so'));
    $featuredImage = vneSanitizePlainText((string)($body['featured_image'] ?? ''), 500);
    $readingMinutes = max(1, min(60, (int)($body['reading_minutes'] ?? 4)));
    $quizData = isset($body['quiz_json']) && is_array($body['quiz_json']) ? $body['quiz_json'] : null;

    if ($title === '' || $slug === '' || $contentHtml === '') {
        vneJsonError('Thiếu tiêu đề, slug hoặc nội dung bài viết.', 400, 'INVALID_POST_PAYLOAD');
    }

    if ($quizData === null) {
        $quizData = vneAutoGenerateQuizWithGemini($title, $tldr, $contentHtml);
    }
    $quizEncoded = $quizData !== null ? json_encode($quizData, JSON_UNESCAPED_UNICODE) : null;

    $pillarId = 1;
    try {
        $pStmt = $pdo->prepare("SELECT id FROM pillars WHERE slug = :ps LIMIT 1");
        $pStmt->execute([':ps' => $pillarSlug]);
        $pRow = $pStmt->fetch();
        if ($pRow && !empty($pRow['id'])) {
            $pillarId = (int)$pRow['id'];
        }
    } catch (\Throwable $e) {}

    $wpId = random_int(900000, 999999);
    $stmt = $pdo->prepare(
        "INSERT INTO posts (wp_id, post_type, slug, title, tldr_summary, excerpt, content_html, quiz_json, pillar_id, author_id, featured_image, seo_title, seo_desc, status, reading_minutes, published_at)
         VALUES (:wpid, 'post', :slug, :title, :tldr, :excerpt, :html, :quiz, :pid, 1, :img, :seot, :seod, 'published', :mins, NOW())
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           tldr_summary = VALUES(tldr_summary),
           excerpt = VALUES(excerpt),
           content_html = VALUES(content_html),
           quiz_json = COALESCE(VALUES(quiz_json), quiz_json),
           pillar_id = VALUES(pillar_id),
           featured_image = VALUES(featured_image),
           seo_title = VALUES(seo_title),
           seo_desc = VALUES(seo_desc),
           reading_minutes = VALUES(reading_minutes),
           status = 'published'"
    );
    $stmt->execute([
        ':wpid' => $wpId,
        ':slug' => $slug,
        ':title' => $title,
        ':tldr' => $tldr ?: mb_substr(strip_tags($contentHtml), 0, 220, 'UTF-8'),
        ':excerpt' => $excerpt ?: mb_substr(strip_tags($contentHtml), 0, 220, 'UTF-8'),
        ':html' => $contentHtml,
        ':quiz' => $quizEncoded,
        ':pid' => $pillarId,
        ':img' => vnePostCover($featuredImage, $slug, $pillarSlug),
        ':seot' => "{$title} | VNEconomics",
        ':seod' => mb_substr($tldr ?: strip_tags($contentHtml), 0, 240, 'UTF-8'),
        ':mins' => $readingMinutes,
    ]);

    vneCacheInvalidatePrefix('posts_list_');
    vneCacheInvalidatePrefix("post_detail_{$slug}");
    vneJsonSuccess([
        'published' => true,
        'slug' => $slug,
        'quiz_generated' => $quizData !== null,
        'url' => "https://vneconomics.com/{$slug}/",
    ], 201);
}

$slug = isset($_GET['slug']) ? vneSanitizeSlug((string)$_GET['slug']) : '';

if ($slug !== '') {
    $cacheKey = "post_detail_{$slug}";
    $post = vneCacheGetOrBuild($cacheKey, 300, static function () use ($pdo, $slug) {
        $stmt = $pdo->prepare(
            "SELECT p.id, p.wp_id, p.post_type, p.slug, p.title, p.tldr_summary, p.excerpt, p.content_html,
                    p.faq_json, p.citations_json, p.quiz_json, p.news_meta_json, p.charts_json, p.featured_image, p.seo_title, p.seo_desc,
                    p.reading_minutes, p.views, p.published_at, p.updated_at,
                    pl.slug AS pillar_slug, pl.name AS pillar_name,
                    u.display_name AS author_name, u.slug AS author_slug
             FROM posts p
             LEFT JOIN pillars pl ON p.pillar_id = pl.id
             LEFT JOIN users u ON p.author_id = u.id
             WHERE p.slug = :slug AND p.status = 'published'
             LIMIT 1"
        );
        $stmt->execute([':slug' => $slug]);
        $row = $stmt->fetch() ?: null;
        if ($row) $row['featured_image'] = vnePostCover($row['featured_image'], $row['slug'], $row['pillar_slug']);
        return $row;
    });

    if (!$post) {
        vneJsonError('Không tìm thấy bài viết.', 404, 'NOT_FOUND');
    }

    if (!empty($post['id'])) {
        vneBufferPostView($pdo, (int)$post['id']);
    }
    vneJsonSuccess($post);
}

$pillar = isset($_GET['pillar']) ? vneSanitizeSlug((string)$_GET['pillar']) : '';
$page = max(1, (int)($_GET['page'] ?? 1));
$limit = min(50, max(1, (int)($_GET['limit'] ?? 12)));
$withContent = !empty($_GET['with_content']);
$offset = ($page - 1) * $limit;

$cacheKey = 'posts_list_' . ($withContent ? 'full_' : '') . "{$pillar}_{$page}_{$limit}";
$cached = vneCacheGet($cacheKey, 180);
if ($cached !== null) {
    vneJsonSuccess($cached['items'], 200, $cached['meta']);
}

$where = "p.status = 'published' AND p.post_type = 'post'";
$params = [];
if ($pillar !== '') {
    $where .= " AND pl.slug = :pillar";
    $params[':pillar'] = $pillar;
}

$countStmt = $pdo->prepare("SELECT COUNT(*) FROM posts p LEFT JOIN pillars pl ON p.pillar_id = pl.id WHERE {$where}");
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();

$contentCol = $withContent ? ', p.content_html' : '';
$sql = "SELECT p.id, p.wp_id, p.slug, p.title, p.tldr_summary, p.excerpt{$contentCol}, p.featured_image,
               p.reading_minutes, p.views, p.published_at,
               pl.slug AS pillar_slug, pl.name AS pillar_name, pl.short_label AS pillar_label
        FROM posts p
        LEFT JOIN pillars pl ON p.pillar_id = pl.id
        WHERE {$where}
        ORDER BY p.published_at DESC
        LIMIT {$limit} OFFSET {$offset}";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$items = $stmt->fetchAll();
foreach ($items as &$item) $item['featured_image'] = vnePostCover($item['featured_image'], $item['slug'], $item['pillar_slug']);
unset($item);

$meta = [
    'page'        => $page,
    'limit'       => $limit,
    'total'       => $total,
    'total_pages' => (int)ceil($total / $limit),
];

vneCacheSet($cacheKey, ['items' => $items, 'meta' => $meta]);
vneJsonSuccess($items, 200, $meta);
