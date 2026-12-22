<?php
/**
 * API Từ điển (chỉ đọc). Dữ liệu lấy từ glossary-content/*.json, cùng nguồn với trang /tu-dien/.
 * GET /api/glossary.php[?lang=vi|en|zh]            : danh sách
 * GET /api/glossary.php?slug=<slug>[&lang=...]     : một thuật ngữ
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/ssr/glossary.php';

vneBootstrapApi();
$lang = in_array($_GET['lang'] ?? '', ['en', 'zh'], true) ? (string)$_GET['lang'] : 'vi';
$li = $lang === 'zh' ? 2 : ($lang === 'en' ? 1 : 0);
$index = vneGlossaryJson("index.{$lang}");
if (!$index) {
    vneJsonError('Chưa tải được dữ liệu từ điển.', 503, 'GLOSSARY_UNAVAILABLE');
}

$slug = isset($_GET['slug']) ? vneSanitizeSlug((string)$_GET['slug']) : '';
if ($slug !== '') {
    $slug = $index['aliases'][$slug] ?? $slug;
    foreach ($index['domains'] as $d) {
        if (in_array($slug, array_column($d['terms'], 0), true)) {
            $t = vneGlossaryJson("{$d['id']}.{$lang}")[$slug] ?? null;
            if ($t) {
                vneJsonSuccess([
                    'slug' => $slug,
                    'term' => $t['n'][1],
                    'name' => $t['n'][$li],
                    'domain' => $d['id'],
                    'short_definition' => $t['def'],
                    'full_explanation' => $t['more'] ?? '',
                    'example' => $t['ex'] ?? '',
                    'common_mistake' => $t['mix'] ?? '',
                    'sources' => $t['src'],
                ]);
            }
        }
    }
    vneJsonError('Không tìm thấy thuật ngữ.', 404, 'NOT_FOUND');
}

$rows = [];
foreach ($index['domains'] as $d) {
    foreach ($d['terms'] as $t) {
        $rows[] = ['slug' => $t[0], 'name' => $t[1], 'short_definition' => $t[2], 'domain' => $d['id']];
    }
}
vneJsonSuccess($rows);
