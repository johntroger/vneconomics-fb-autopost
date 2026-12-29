<?php
/**
 * VNECONOMICS SSR INTERNAL LINKING ENGINE (Layer 1 + Layer 2)
 * Reads precomputed public/internal-links/graph.json and lexicon.json
 * so search crawlers & AI bots receive the exact same balanced internal link graph as the SPA.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneSsrLoadInternalGraph(): array {
    static $graph = null;
    if ($graph !== null) {
        return $graph;
    }
    $path = dirname(__DIR__, 2) . '/internal-links/graph.json';
    if (!is_file($path)) {
        // Fallback when running from source repo root before dist copy
        $path = dirname(__DIR__, 2) . '/public/internal-links/graph.json';
    }
    if (!is_file($path)) {
        $graph = ['meta' => [], 'nodes' => []];
        return $graph;
    }
    $decoded = json_decode((string)@file_get_contents($path), true);
    $graph = is_array($decoded) ? $decoded : ['meta' => [], 'nodes' => []];
    return $graph;
}

function vneSsrLoadInternalLexicon(string $lang): array {
    static $lexiconAll = null;
    if ($lexiconAll === null) {
        $path = dirname(__DIR__, 2) . '/internal-links/lexicon.json';
        if (!is_file($path)) {
            $path = dirname(__DIR__, 2) . '/public/internal-links/lexicon.json';
        }
        if (is_file($path)) {
            $decoded = json_decode((string)@file_get_contents($path), true);
            $lexiconAll = is_array($decoded) ? $decoded : [];
        } else {
            $lexiconAll = [];
        }
    }
    $list = $lexiconAll[$lang] ?? [];
    return is_array($list) ? $list : [];
}

function vneSsrNormalizeBasePath(string $rawPath): string {
    $p = preg_replace('#^https?://(?:www\.)?vneconomics\.com#i', '', trim($rawPath));
    $p = explode('?', explode('#', (string)$p)[0])[0];
    if ($p === '' || $p[0] !== '/') {
        $p = '/' . $p;
    }
    $p = (string)preg_replace('#/{2,}#', '/', $p);
    if ($p === '/en' || $p === '/en/') {
        $p = '/';
    } elseif (str_starts_with($p, '/en/')) {
        $p = substr($p, 3);
    } elseif ($p === '/zh' || $p === '/zh/') {
        $p = '/';
    } elseif (str_starts_with($p, '/zh/')) {
        $p = substr($p, 3);
    }
    if ($p !== '/' && !str_ends_with($p, '/')) {
        $p .= '/';
    }
    return $p;
}

/**
 * Layer 2 SSR Renderer: outputs semantic <aside> with Related + Cross-Silo internal links.
 */
function vneSsrRenderInternalLinksSection(string $baseCleanPath, string $lang, string $baseUrl, string $localePrefix): string {
    $graph = vneSsrLoadInternalGraph();
    $clean = vneSsrNormalizeBasePath($baseCleanPath);
    $entry = $graph['nodes'][$clean] ?? null;
    if (!is_array($entry)) {
        return '';
    }
    $meta = is_array($graph['meta'] ?? null) ? $graph['meta'] : [];
    $h = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');

    $renderList = static function (array $paths) use ($meta, $lang, $baseUrl, $localePrefix, $h): string {
        $items = '';
        foreach ($paths as $targetPath) {
            if (!is_string($targetPath) || !isset($meta[$targetPath])) {
                continue;
            }
            $m = $meta[$targetPath];
            $label = (string)($m[$lang] ?? $m['en'] ?? $m['vi'] ?? $targetPath);
            $href = $baseUrl . $localePrefix . $targetPath;
            $items .= '<li><a href="' . $h($href) . '">' . $h($label) . '</a></li>';
        }
        return $items;
    };

    $relHtml = $renderList(is_array($entry['r'] ?? null) ? $entry['r'] : []);
    $crossHtml = $renderList(is_array($entry['x'] ?? null) ? $entry['x'] : []);
    if ($relHtml === '' && $crossHtml === '') {
        return '';
    }

    $relHeading = $lang === 'zh' ? '相关内容' : ($lang === 'en' ? 'Related Content' : 'Nội dung liên quan');
    $crossHeading = $lang === 'zh'
        ? '探索 VNEconomics 跨栏目资源'
        : ($lang === 'en' ? 'Explore Related Resources Across VNEconomics' : 'Khám phá liên kết chéo trên VNEconomics');

    $out = '<aside aria-label="' . $h($relHeading) . '" data-vne-internal-links="true">';
    if ($relHtml !== '') {
        $out .= '<section><h2>' . $h($relHeading) . '</h2><ul>' . $relHtml . '</ul></section>';
    }
    if ($crossHtml !== '') {
        $out .= '<section><h2>' . $h($crossHeading) . '</h2><ul>' . $crossHtml . '</ul></section>';
    }
    $out .= '</aside>';
    return $out;
}

/**
 * Layer 1 SSR Contextual Auto-Linker (Safe HTML AST Scanner + Link Budget).
 * Only injects inside <p>, <li>, <dd> and skips <a>, <h1>-<h6>, <code>, <pre>, <strong>, etc.
 */
function vneSsrAutoLinkHtml(
    string $html,
    string $selfBasePath,
    string $lang,
    string $baseUrl,
    string $localePrefix,
    int $maxLinksPerDoc = 4,
    int $maxLinksPerBlock = 2
): string {
    if ($html === '' || $maxLinksPerDoc <= 0) {
        return $html;
    }
    $lexicon = vneSsrLoadInternalLexicon($lang);
    if (empty($lexicon)) {
        return $html;
    }

    // Prioritize top 120 highest-priority terms for fast O(N) PHP SSR execution (< 3ms)
    $entries = array_slice($lexicon, 0, 120);
    // Sort longest term first to preserve Longest-Match-First semantics
    usort($entries, static function ($a, $b) {
        $lenDiff = mb_strlen((string)$b[0], 'UTF-8') - mb_strlen((string)$a[0], 'UTF-8');
        if ($lenDiff !== 0) {
            return $lenDiff;
        }
        return ((int)$b[2]) - ((int)$a[2]);
    });

    $selfCanonical = vneSsrNormalizeBasePath($selfBasePath);
    $seenTargets = [$selfCanonical => true];

    if (preg_match_all('/<a\b[^>]*\bhref\s*=\s*["\']([^"\']+)["\']/i', $html, $hm)) {
        foreach ($hm[1] as $rawHref) {
            if (str_starts_with($rawHref, '/') || preg_match('#^https?://(?:www\.)?vneconomics\.com/#i', $rawHref)) {
                $seenTargets[vneSsrNormalizeBasePath($rawHref)] = true;
            }
        }
    }

    if (!preg_match_all('/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/', $html, $tokMatches)) {
        return $html;
    }
    $tokens = $tokMatches[0];

    $allowedParents = ['p' => true, 'li' => true, 'dd' => true];
    $forbiddenAncestors = [
        'a' => true, 'h1' => true, 'h2' => true, 'h3' => true, 'h4' => true, 'h5' => true, 'h6' => true,
        'code' => true, 'pre' => true, 'kbd' => true, 'script' => true, 'style' => true, 'button' => true,
        'strong' => true, 'b' => true, 'th' => true, 'dt' => true, 'figcaption' => true, 'figure' => true, 'svg' => true,
    ];
    $voidTags = [
        'area' => true, 'base' => true, 'br' => true, 'col' => true, 'embed' => true, 'hr' => true,
        'img' => true, 'input' => true, 'link' => true, 'meta' => true, 'param' => true, 'source' => true, 'track' => true, 'wbr' => true,
    ];

    $tagStack = [];
    $forbiddenDepth = 0;
    $allowedDepth = 0;
    $docRemaining = $maxLinksPerDoc;
    $blockRemaining = $maxLinksPerBlock;

    foreach ($tokens as $idx => $tok) {
        if (str_starts_with($tok, '<!--')) {
            continue;
        }
        if (str_starts_with($tok, '<')) {
            $isClose = str_starts_with($tok, '</');
            $tagName = '';
            if (preg_match('/^<\/?([a-zA-Z0-9]+)/', $tok, $nm)) {
                $tagName = strtolower($nm[1]);
            }
            $isSelfClosing = str_ends_with($tok, '/>') || isset($voidTags[$tagName]);
            if (!$isClose && !$isSelfClosing && $tagName !== '') {
                $tagStack[] = $tagName;
                if (isset($forbiddenAncestors[$tagName])) {
                    $forbiddenDepth++;
                }
                if (isset($allowedParents[$tagName])) {
                    $allowedDepth++;
                    $blockRemaining = $maxLinksPerBlock;
                }
            } elseif ($isClose && $tagName !== '') {
                while (!empty($tagStack)) {
                    $popped = array_pop($tagStack);
                    if (isset($forbiddenAncestors[$popped])) {
                        $forbiddenDepth = max(0, $forbiddenDepth - 1);
                    }
                    if (isset($allowedParents[$popped])) {
                        $allowedDepth = max(0, $allowedDepth - 1);
                    }
                    if ($popped === $tagName) {
                        break;
                    }
                }
            }
            continue;
        }

        if ($allowedDepth <= 0 || $forbiddenDepth > 0 || $docRemaining <= 0 || $blockRemaining <= 0) {
            continue;
        }
        if (strlen($tok) < 3) {
            continue;
        }

        $updated = $tok;
        foreach ($entries as $entry) {
            if ($docRemaining <= 0 || $blockRemaining <= 0) {
                break;
            }
            [$term, $href, , $cs] = $entry;
            if (isset($seenTargets[$href])) {
                continue;
            }
            // Fast pre-check before regex
            if ($cs ? !str_contains($updated, (string)$term) : mb_stripos($updated, (string)$term, 0, 'UTF-8') === false) {
                continue;
            }
            $isCjk = (bool)preg_match('/[\x{4e00}-\x{9fff}]/u', (string)$term);
            $quoted = preg_quote((string)$term, '/');
            $flags = $cs ? 'u' : 'iu';
            $pattern = $isCjk
                ? '/(?<![\/@\-\.])(' . $quoted . ')(?![\/@\-]|\.[a-zA-Z0-9])/'. $flags
                : '/(?<![\p{L}\p{N}_\/@\-\.])(' . $quoted . ')(?![\p{L}\p{N}_\/@\-]|\.[a-zA-Z0-9])/' . $flags;

            $replaced = false;
            $fullHref = htmlspecialchars($baseUrl . $localePrefix . $href, ENT_QUOTES, 'UTF-8');
            $nextUpdated = preg_replace_callback($pattern, static function ($m) use (&$replaced, $fullHref) {
                if ($replaced) {
                    return $m[0];
                }
                $replaced = true;
                return '<a href="' . $fullHref . '" data-internal-link="true">' . $m[1] . '</a>';
            }, $updated, 1);

            if ($replaced && is_string($nextUpdated)) {
                $updated = $nextUpdated;
                $seenTargets[$href] = true;
                $docRemaining--;
                $blockRemaining--;
            }
        }
        $tokens[$idx] = $updated;
    }

    return implode('', $tokens);
}
