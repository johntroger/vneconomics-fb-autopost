<?php
/**
 * VNECONOMICS SSR HELPERS
 * Tách các hàm tra cứu SEO Index và dựng Metadata/JSON-LD dùng chung cho api/ssr_render.php
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneSsrFindInSeoIndex(string $bucket, string $slug): ?array {
    static $seoData = null;
    if ($seoData === null) {
        $path = dirname(__DIR__, 2) . '/seo-index.json';
        $raw = file_exists($path) ? @file_get_contents($path) : '';
        $decoded = $raw ? json_decode($raw, true) : null;
        $seoData = is_array($decoded) ? $decoded : [];
    }
    foreach (($seoData[$bucket] ?? []) as $entry) {
        if (($entry['slug'] ?? '') === $slug) {
            return $entry;
        }
    }
    return null;
}

function vneSsrResolveProduct(?PDO $pdo, string $slug, string $baseUrl, string $canonical, string $defaultDesc): ?array {
    $item = null;
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE slug = :s AND status = 'published' LIMIT 1");
        $stmt->execute([':s' => $slug]);
        $item = $stmt->fetch() ?: null;
    }
    if (!$item) {
        $item = vneSsrFindInSeoIndex('products', $slug);
    }
    if (!$item) {
        return null;
    }
    $desc = $item['short_description'] ?: $defaultDesc;
    $ogImage = null;
    if (!empty($item['cover_image'])) {
        $ogImage = str_starts_with($item['cover_image'], 'http') ? $item['cover_image'] : $baseUrl . $item['cover_image'];
    }
    return [
        'title' => $item['title'] . ' | Thư viện VNEconomics',
        'desc' => $desc,
        'ogImage' => $ogImage,
        'bodyHtml' => '<article><h1>' . htmlspecialchars($item['title'], ENT_QUOTES, 'UTF-8') . '</h1>'
            . '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
            . vneSanitizeHtml((string)($item['description_html'] ?? '')) . '</article>',
        'schema' => [
            '@context' => 'https://schema.org',
            '@type' => 'Book',
            'name' => $item['title'],
            'description' => $desc,
            'url' => $canonical,
            'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'VND'],
        ],
    ];
}

function vneSsrResolveCourse(?PDO $pdo, string $slug): ?array {
    $course = null;
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT * FROM courses WHERE slug = :s AND status = 'published' LIMIT 1");
        $stmt->execute([':s' => $slug]);
        $course = $stmt->fetch() ?: null;
    }
    if (!$course) {
        $course = vneSsrFindInSeoIndex('courses', $slug);
    }
    if (!$course) {
        return null;
    }
    return [
        'title' => $course['title'] . ' | Học viện VNEconomics',
        'bodyHtml' => '<article><h1>' . htmlspecialchars($course['title'], ENT_QUOTES, 'UTF-8') . '</h1>'
            . vneSanitizeHtml((string)($course['description_html'] ?? '')) . '</article>',
        'schema' => [
            '@context' => 'https://schema.org',
            '@type' => 'Course',
            'name' => $course['title'],
            'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ],
    ];
}

function vneSsrResolveGlossary(?PDO $pdo, string $slug, string $baseUrl): ?array {
    $term = null;
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT * FROM glossary_terms WHERE slug = :s LIMIT 1");
        $stmt->execute([':s' => $slug]);
        $term = $stmt->fetch() ?: null;
    }
    if (!$term) {
        $term = vneSsrFindInSeoIndex('glossary', $slug);
    }
    if (!$term) {
        return null;
    }
    return [
        'title' => $term['term'] . ' là gì? | Từ điển VNEconomics',
        'desc' => $term['short_definition'],
        'bodyHtml' => '<article><h1>' . htmlspecialchars($term['term'], ENT_QUOTES, 'UTF-8') . ' là gì?</h1>'
            . '<p><strong>' . htmlspecialchars($term['short_definition'], ENT_QUOTES, 'UTF-8') . '</strong></p>'
            . vneSanitizeHtml((string)($term['full_explanation'] ?? '')) . '</article>',
        'schema' => [
            '@context' => 'https://schema.org',
            '@type' => 'DefinedTerm',
            'name' => $term['term'],
            'description' => $term['short_definition'],
            'inDefinedTermSet' => $baseUrl . '/tu-dien/',
        ],
    ];
}
