<?php
/**
 * VNECONOMICS SSR HELPERS
 * Tách các hàm tra cứu SEO Index và dựng Metadata/JSON-LD dùng chung cho api/ssr_render.php
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneSsrSeoBucket(string $bucket): array {
    static $seoData = null;
    if ($seoData === null) {
        $path = dirname(__DIR__, 2) . '/seo-index.json';
        $raw = file_exists($path) ? @file_get_contents($path) : '';
        $decoded = $raw ? json_decode($raw, true) : null;
        $seoData = is_array($decoded) ? $decoded : [];
    }
    return is_array($seoData[$bucket] ?? null) ? $seoData[$bucket] : [];
}

function vneSsrFindInSeoIndex(string $bucket, string $slug): ?array {
    foreach (vneSsrSeoBucket($bucket) as $entry) {
        if (($entry['slug'] ?? '') === $slug) {
            return $entry;
        }
    }
    return null;
}

/** Bài giới thiệu sách tĩnh theo ngôn ngữ; chưa có bản Trung thì lấy bản Anh. */
function vneSsrProductHtml(string $slug, string $lang): string {
    foreach (['vi' => [''], 'en' => ['.en'], 'zh' => ['.zh', '.en']][$lang] ?? [''] as $suffix) {
        $path = dirname(__DIR__, 2) . '/products-content/' . $slug . $suffix . '.json';
        $data = is_file($path) ? json_decode((string)@file_get_contents($path), true) : null;
        if (!empty($data['description_html'])) {
            return (string)$data['description_html'];
        }
    }
    return '';
}

function vneSsrResolveProduct(?PDO $pdo, string $slug, string $baseUrl, string $canonical, string $defaultDesc, string $lang = 'vi'): ?array {
    $item = null;
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE slug = :s AND status = 'published' LIMIT 1");
        $stmt->execute([':s' => $slug]);
        $item = $stmt->fetch() ?: null;
    }
    $indexed = vneSsrFindInSeoIndex('products', $slug);
    if (!$item) {
        $item = $indexed;
    }
    if (!$item) {
        return null;
    }
    $name = (string)$item['title'];
    $desc = $item['short_description'] ?: $defaultDesc;
    // CSDL chỉ có tiếng Việt: bản Anh/Trung lấy chữ từ chỉ mục đã dịch.
    if ($lang !== 'vi' && $indexed) {
        $name = (string)(($indexed['title_' . $lang] ?? '') ?: $name);
        $desc = (string)(($indexed['short_description_' . $lang] ?? '') ?: $desc);
    }
    $html = $lang === 'vi' ? (string)($item['description_html'] ?? '') : '';
    if ($html === '') {
        $html = vneSsrProductHtml($slug, $lang);
    }
    $ogImage = null;
    if (!empty($item['cover_image'])) {
        $ogImage = str_starts_with($item['cover_image'], 'http') ? $item['cover_image'] : $baseUrl . $item['cover_image'];
    }
    $suffix = ['vi' => 'Thư viện VNEconomics', 'en' => 'VNEconomics Library', 'zh' => 'VNEconomics 图书馆'][$lang] ?? 'VNEconomics';
    return [
        'title' => $name . ' | ' . $suffix,
        'desc' => $desc,
        'ogImage' => $ogImage,
        'bodyHtml' => '<article><h1>' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '</h1>'
            . '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
            . vneSanitizeHtml($html) . '</article>',
        'schema' => [
            '@context' => 'https://schema.org',
            '@type' => 'Book',
            'name' => $name,
            'description' => $desc,
            'url' => $canonical,
            'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'VND'],
        ],
    ];
}

/** Trang danh sách Thư viện sách: tiêu đề, mô tả và toàn bộ đầu sách theo ngôn ngữ, nhóm theo chuyên mục. */
function vneSsrLibrary(string $lang, string $localeBase, string $canonical): array {
    $h = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
    $books = vneSsrSeoBucket('products');
    $n = count($books);
    [$title, $h1, $desc] = [
        'vi' => ['Thư viện sách Kinh tế số, AI, Blockchain & Marketing | VNEconomics', 'Thư viện sách VNEconomics',
            "Thư viện {$n} đầu sách Kinh tế số, Trí tuệ nhân tạo, Blockchain, Digital Marketing và Phương pháp nghiên cứu, mở khóa bằng VNE Points, 0đ tiền thật."],
        'en' => ['Digital Economy, AI, Blockchain & Marketing Books | VNEconomics Library', 'VNEconomics Library',
            "A library of {$n} books on the digital economy, artificial intelligence, blockchain, digital marketing and research methods, unlocked with VNE Points and no real money."],
        'zh' => ['数字经济、人工智能、区块链与营销图书 | VNEconomics 图书馆', 'VNEconomics 图书馆',
            "收录 {$n} 种图书，涵盖数字经济、人工智能、区块链、数字营销与研究方法，用 VNE 积分解锁，零成本（¥0）。"],
    ][$lang];
    $suffix = $lang === 'vi' ? '' : '_' . $lang;
    $groups = [];
    $list = [];
    foreach ($books as $i => $b) {
        $name = (string)(($b['title' . $suffix] ?? '') ?: $b['title']);
        $url = $localeBase . '/product/' . $b['slug'] . '/';
        $groups[(string)(($b['category_name' . $suffix] ?? '') ?: ($b['category_name'] ?? ''))][] = '<li><a href="' . $h($url) . '">' . $h($name) . '</a></li>';
        $list[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'url' => $url];
    }
    $body = '<h1>' . $h($h1) . '</h1><p>' . $h($desc) . '</p>';
    foreach ($groups as $cat => $items) {
        $body .= '<h2>' . $h((string)$cat) . '</h2><ul>' . implode('', $items) . '</ul>';
    }
    return [
        'title' => $title,
        'desc' => $desc,
        'bodyHtml' => $body,
        'schema' => [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $h1,
            'description' => $desc,
            'url' => $canonical,
            'mainEntity' => ['@type' => 'ItemList', 'numberOfItems' => $n, 'itemListElement' => $list],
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
