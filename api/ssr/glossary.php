<?php
/**
 * Bản SSR của Từ điển (/tu-dien/...), đủ ba ngôn ngữ.
 * Dữ liệu và câu chữ nằm ở glossary-content/*.json do npm run sync:glossary sinh ra,
 * nên bot và người đọc luôn thấy cùng một nội dung.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneGlossaryJson(string $name): ?array {
    if (!preg_match('/^[a-z-]+\.(vi|en|zh)$/', $name)) {
        return null;
    }
    // Trên máy chủ thư mục nằm ở gốc web; trong mã nguồn nằm ở public/.
    foreach (['/glossary-content/', '/public/glossary-content/'] as $dir) {
        $file = dirname(__DIR__, 2) . $dir . $name . '.json';
        if (is_file($file)) {
            $data = json_decode((string)@file_get_contents($file), true);
            return is_array($data) ? $data : null;
        }
    }
    return null;
}

/** Đường dẫn cho sitemap: trang lĩnh vực, so sánh, công thức và (nếu cần) từng thuật ngữ. */
function vneGlossaryPaths(bool $terms): array {
    $ix = vneGlossaryJson('index.vi');
    if (!$ix) {
        return [];
    }
    $out = [];
    if (!$terms) {
        $out = ['/tu-dien/so-sanh/', '/tu-dien/cong-thuc/'];
        foreach ($ix['domains'] as $d) {
            $out[] = "/tu-dien/linh-vuc/{$d['id']}/";
        }
        foreach ($ix['pairs'] as $p) {
            $out[] = "/tu-dien/so-sanh/{$p[0]}/";
        }
        return $out;
    }
    foreach ($ix['domains'] as $d) {
        foreach ($d['terms'] as $t) {
            $out[] = "/tu-dien/{$t[0]}/";
        }
    }
    return $out;
}

/**
 * @param string[] $segments ['tu-dien', ...]
 * @return array{title?:string,desc?:string,body?:string,schemas?:array,redirect?:string,notFound?:bool}
 */
function vneSsrGlossary(array $segments, string $lang, string $siteUrl): array {
    $ix = vneGlossaryJson("index.{$lang}");
    if (!$ix) {
        return [];
    }
    $L = static fn(string $vi, string $en, string $zh): string => $lang === 'zh' ? $zh : ($lang === 'en' ? $en : $vi);
    $h = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
    $heads = $ix['heads'];
    $root = $siteUrl . '/tu-dien/';
    $a = static fn(string $url, string $text): string => '<a href="' . $h($url) . '">' . $h($text) . '</a>';
    $set = ['@type' => 'DefinedTermSet', '@id' => $root, 'name' => $heads['site'], 'url' => $root];
    $crumbs = static function (array $items) use ($heads, $root): array {
        $list = [['@type' => 'ListItem', 'position' => 1, 'name' => $heads['site'], 'item' => $root]];
        foreach ($items as [$name, $url]) {
            $list[] = ['@type' => 'ListItem', 'position' => count($list) + 1, 'name' => $name, 'item' => $url];
        }
        return ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => $list];
    };
    $faq = static fn(array $qa): array => [
        '@context' => 'https://schema.org',
        '@type' => 'FAQPage',
        'mainEntity' => array_map(static fn($x) => ['@type' => 'Question', 'name' => $x[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $x[1]]], $qa),
    ];
    $foot = '<p>' . $a($root, '← ' . $heads['site']) . '</p>';
    $page = static fn(array $head, string $body, array $schemas): array => [
        'title' => $head['title'],
        'desc' => $head['desc'],
        'body' => '<article><h1>' . $h($head['h1']) . '</h1><p>' . $h($head['desc']) . '</p>' . $body . '</article>',
        'schemas' => $schemas,
    ];
    $first = $segments[1] ?? '';
    $second = $segments[2] ?? '';

    // /tu-dien/
    if ($first === '') {
        $body = '<ul><li>' . $a($root . 'so-sanh/', $heads['compare']['h1']) . '</li><li>' . $a($root . 'cong-thuc/', $heads['formulas']['h1']) . '</li></ul>';
        foreach ($ix['domains'] as $d) {
            $body .= '<h2>' . $a($root . 'linh-vuc/' . $d['id'] . '/', $d['name']) . '</h2><p>' . $h($d['desc']) . '</p><ul>';
            foreach ($d['terms'] as $t) {
                $body .= '<li>' . $a($root . $t[0] . '/', $t[1]) . '</li>';
            }
            $body .= '</ul>';
        }
        return $page($heads['home'], $body, [['@context' => 'https://schema.org'] + $set + ['description' => $heads['home']['desc'], 'inLanguage' => $lang === 'zh' ? 'zh-Hans' : $lang], $crumbs([])]);
    }

    // /tu-dien/linh-vuc/<id>/
    if ($first === 'linh-vuc') {
        foreach ($ix['domains'] as $d) {
            if ($d['id'] !== $second) {
                continue;
            }
            $url = $root . 'linh-vuc/' . $d['id'] . '/';
            $body = '<dl>';
            foreach ($d['terms'] as $t) {
                $body .= '<dt>' . $a($root . $t[0] . '/', $t[1]) . '</dt><dd>' . $h($t[2]) . '</dd>';
            }
            $head = ['h1' => $d['name'], 'title' => str_replace('{n}', $d['name'], $heads['domainTitle']), 'desc' => $d['desc']];
            return $page($head, $body . '</dl>' . $foot, [$crumbs([[$d['name'], $url]])]);
        }
        return ['notFound' => true];
    }

    // /tu-dien/so-sanh/ và /tu-dien/so-sanh/<a-vs-b>/
    if ($first === 'so-sanh') {
        $list = '<ul>';
        foreach ($ix['pairs'] as $p) {
            $list .= '<li>' . $a($root . 'so-sanh/' . $p[0] . '/', strtr($heads['pairH1'], ['{a}' => $p[1], '{b}' => $p[2]])) . '</li>';
        }
        $list .= '</ul>';
        if ($second === '') {
            return $page($heads['compare'], $list . $foot, [$crumbs([[$heads['compare']['h1'], $root . 'so-sanh/']])]);
        }
        foreach (vneGlossaryJson("so-sanh.{$lang}") ?? [] as $c) {
            if ($c['slug'] !== $second) {
                continue;
            }
            $q = strtr($heads['pairH1'], ['{a}' => $c['na'], '{b}' => $c['nb']]);
            $body = '<table><thead><tr><th></th><th>' . $a($root . $c['a'] . '/', $c['na']) . '</th><th>' . $a($root . $c['b'] . '/', $c['nb']) . '</th></tr></thead><tbody>';
            foreach ($c['rows'] as $r) {
                $body .= '<tr><th>' . $h($r[0]) . '</th><td>' . $h($r[1]) . '</td><td>' . $h($r[2]) . '</td></tr>';
            }
            $body .= '</tbody></table><h2>' . $h($c['na']) . '</h2><p>' . $h($c['defA']) . '</p><h2>' . $h($c['nb']) . '</h2><p>' . $h($c['defB']) . '</p>' . $list . $foot;
            return $page(['h1' => $q, 'title' => $q . ' | ' . $heads['site'], 'desc' => $c['sum']], $body, [
                $faq([[$q, $c['sum']]]),
                $crumbs([[$heads['compare']['h1'], $root . 'so-sanh/'], [$q, $root . 'so-sanh/' . $c['slug'] . '/']]),
            ]);
        }
        return ['notFound' => true];
    }

    // /tu-dien/cong-thuc/
    if ($first === 'cong-thuc') {
        $body = '<ul>';
        foreach ($ix['formulas'] as $f) {
            $body .= '<li>' . $a($root . $f[0] . '/', $f[1]) . ': ' . $h($f[2]) . '</li>';
        }
        return $page($heads['formulas'], $body . '</ul>' . $foot, [$crumbs([[$heads['formulas']['h1'], $root . 'cong-thuc/']])]);
    }

    // /tu-dien/so-tay/ : nội dung riêng của từng trình duyệt
    if ($first === 'so-tay') {
        return $page($heads['notebook'], $foot, []);
    }

    // /tu-dien/<thuật ngữ>/
    if (isset($ix['aliases'][$first])) {
        return ['redirect' => $root . $ix['aliases'][$first] . '/'];
    }
    foreach ($ix['domains'] as $d) {
        if (!in_array($first, array_column($d['terms'], 0), true)) {
            continue;
        }
        $t = vneGlossaryJson("{$d['id']}.{$lang}")[$first] ?? null;
        if (!$t) {
            break;
        }
        $name = $t['n'][$lang === 'zh' ? 2 : ($lang === 'en' ? 1 : 0)];
        $url = $root . $first . '/';
        $question = $L("{$name} là gì?", "What is {$name}?", "什么是{$name}？");
        $qa = [[$question, $t['def']]];
        $body = $name === $t['n'][1] ? '' : '<p>' . $h($t['n'][1]) . '</p>';
        $parts = [
            'more' => $L('Cách hoạt động', 'How it works', '运作方式'),
            'ex' => $L('Ví dụ', 'Example', '示例'),
            'mix' => $L('Dễ nhầm ở đâu', 'Where people go wrong', '易混之处'),
            'f' => $L('Công thức', 'Formula', '公式'),
        ];
        foreach ($parts as $k => $label) {
            if (!empty($t[$k])) {
                $body .= '<h2>' . $h($label) . '</h2><p>' . $h($t[$k]) . '</p>';
            }
        }
        if (!empty($t['mix'])) {
            $qa[] = [$L("{$name} hay bị nhầm ở đâu?", "What do people get wrong about {$name}?", "{$name}容易在哪里混淆？"), $t['mix']];
        }
        if (!empty($t['ex'])) {
            $qa[] = [$L("Ví dụ về {$name}?", "What is an example of {$name}?", "{$name}的例子是什么？"), $t['ex']];
        }
        $rel = array_merge($t['rel'], $t['back']);
        if ($rel) {
            $body .= '<h2>' . $h($L('Thuật ngữ liên quan', 'Related terms', '相关术语')) . '</h2><ul>';
            foreach ($rel as $r) {
                $body .= '<li>' . $a($root . $r[0] . '/', $r[1]) . '</li>';
            }
            $body .= '</ul>';
        }
        foreach ($ix['pairs'] as $p) {
            if (in_array($p[0], $t['cmp'], true)) {
                $body .= '<p>' . $a($root . 'so-sanh/' . $p[0] . '/', strtr($heads['pairH1'], ['{a}' => $p[1], '{b}' => $p[2]])) . '</p>';
            }
        }
        if ($t['src']) {
            $body .= '<h2>' . $h($L('Nguồn', 'Sources', '来源')) . '</h2><ul>';
            foreach ($t['src'] as $s) {
                $body .= '<li>' . $a($s[1], $s[0]) . '</li>';
            }
            $body .= '</ul>';
        }
        $domainUrl = $root . 'linh-vuc/' . $d['id'] . '/';
        $body .= '<p>' . $a($domainUrl, $d['name']) . '</p>' . $foot;
        return $page(['h1' => $name, 'title' => str_replace('{n}', $name, $heads['termTitle']), 'desc' => $t['def']], $body, [
            [
                '@context' => 'https://schema.org',
                '@type' => 'DefinedTerm',
                'name' => $name,
                'alternateName' => $t['n'][1],
                'termCode' => $first,
                'description' => $t['def'],
                'url' => $url,
                'inDefinedTermSet' => $set,
            ],
            $faq($qa),
            $crumbs([[$d['name'], $domainUrl], [$name, $url]]),
        ]);
    }
    return ['notFound' => true, 'title' => $L('Từ điển chưa có mục này', 'This entry does not exist yet', '词典中暂无此条目') . ' | ' . $heads['site']];
}
