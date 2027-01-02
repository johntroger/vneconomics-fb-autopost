<?php
/**
 * FULL PHP SSR / PRERENDER ENGINE CHO SEARCH BOT & AI CRAWLERS
 * Phục vụ Googlebot, Bingbot, GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Facebook/Zalo.
 * Bắt buộc gửi Vary: User-Agent để không cache nhầm với bản SPA của người dùng.
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/ssr/helpers.php';
require_once __DIR__ . '/ssr/internal_links.php';
require_once __DIR__ . '/core/market_pages.php';
require_once __DIR__ . '/core/post_cover.php';

$baseUrl = 'https://vneconomics.com';
$rawRoute = trim((string)($_GET['route'] ?? ''), '/');
$isZh = ($rawRoute === 'zh' || str_starts_with($rawRoute, 'zh/'));
$isEn = !$isZh && ($rawRoute === 'en' || str_starts_with($rawRoute, 'en/'));
$localePrefix = $isZh ? '/zh' : ($isEn ? '/en' : '');
if ($isZh || $isEn) {
    $rawRoute = trim(substr($rawRoute, 2), '/');
}
$baseCleanPath = '/' . ($rawRoute !== '' ? $rawRoute . '/' : '');
$cleanPath = $localePrefix . $baseCleanPath;

header('Content-Type: text/html; charset=utf-8');
header('Vary: User-Agent');
header('X-LiteSpeed-Cache-Control: no-cache');
header('Cache-Control: public, max-age=1800');

// Cache HTML SSR 5 phút (APCu + file cache) giúp Bot/Crawler nhận phản hồi < 10ms, tránh tải DB & parse JSON lớn lặp lại
$ssrCacheKey = 'ssr_html_' . substr(hash('sha256', $cleanPath), 0, 24);
$cachedHtml = vneCacheGet($ssrCacheKey, 300, 'ssr');
if (is_string($cachedHtml) && $cachedHtml !== '') {
    header('X-VNE-SSR-Cache: HIT');
    echo $cachedHtml;
    exit;
}

// Chỉ nạp 11 module thị trường / mô phỏng khi route thực sự cần dữ liệu thị trường
$firstSeg = $rawRoute === '' ? '' : explode('/', $rawRoute)[0];
$marketSsrPrefixes = [...vneMarketRootSlugs(), 'du-bao', 'mo-phong'];
if (in_array($firstSeg, $marketSsrPrefixes, true)) {
    require_once __DIR__ . '/core/gold_prices.php';
    require_once __DIR__ . '/core/crypto_prices.php';
    require_once __DIR__ . '/core/fx_rates.php';
    require_once __DIR__ . '/core/stock_prices.php';
    require_once __DIR__ . '/core/interest_rates.php';
    require_once __DIR__ . '/core/funds_bonds.php';
    require_once __DIR__ . '/core/macro_commodities.php';
    require_once __DIR__ . '/core/commodity_sim.php';
    require_once __DIR__ . '/core/forex_sim.php';
    require_once __DIR__ . '/core/carbon_sim.php';
    require_once __DIR__ . '/core/defi_onchain.php';
    require_once __DIR__ . '/core/prediction_markets.php';
}

// Cardano Hub đổi tên thành Web3 Hub (12/2026); .htaccess đã chuyển hướng, đây là lớp dự phòng
if ($firstSeg === 'cardano-hub') {
    header("Location: {$baseUrl}{$localePrefix}/web3-hub/", true, 301);
    exit;
}

$pdo = getDbConnection();

// 1. Kiểm tra bảng 301 Redirects trước
if ($pdo && $rawRoute !== '') {
    try {
        $rStmt = $pdo->prepare("SELECT id, target_url, http_code FROM redirects WHERE source_path = :p AND is_active = 1 LIMIT 1");
        $rStmt->execute([':p' => $baseCleanPath]);
        $redir = $rStmt->fetch();
        if ($redir) {
            $pdo->prepare("UPDATE redirects SET hit_count = hit_count + 1 WHERE id = :id")->execute([':id' => $redir['id']]);
            $target = str_starts_with($redir['target_url'], 'http')
                ? $redir['target_url']
                : ($baseUrl . $localePrefix . $redir['target_url']);
            header("Location: {$target}", true, (int)$redir['http_code'] ?: 301);
            exit;
        }
    } catch (\Throwable $e) {}
}

$title = $isZh
    ? 'VNEconomics — 数字经济、区块链、人工智能与商业研究'
    : ($isEn
        ? 'VNEconomics — Digital Economy, Blockchain, AI & Quantitative Research'
        : 'VNEconomics — Kinh tế số, Tài sản số, AI & Chuyển đổi số');
$desc = $isZh
    ? '聚焦数字经济、数字资产、人工智能、数字营销与定量科研的开放知识平台。'
    : ($isEn
        ? 'Open knowledge & simulation platform for Digital Economy, Digital Assets, Applied AI, Digital Marketing & Quantitative Research.'
        : 'Chuyên trang Kinh tế số, Tài sản số, Trí tuệ nhân tạo, Digital Marketing & Nghiên cứu khoa học tại Việt Nam.');
$canonical = $baseUrl . $cleanPath;
$hrefVi = $baseUrl . $baseCleanPath;
$hrefEn = $baseUrl . '/en' . $baseCleanPath;
$hrefZh = $baseUrl . '/zh' . $baseCleanPath;
$ogImage = $baseUrl . '/logo-vneconomics.png';
$bodyHtml = '';
$schemas = [];

// Trang chủ: dữ liệu có cấu trúc và liên kết tới các phân hệ chính cho bot
if ($rawRoute === '') {
    $homeUrl = $baseUrl . $localePrefix . '/';
    $schemas[] = [
        '@context' => 'https://schema.org',
        '@type' => 'WebSite',
        'name' => 'VNEconomics',
        'url' => $homeUrl,
        'description' => $desc,
        'inLanguage' => $isZh ? 'zh-Hans' : ($isEn ? 'en' : 'vi'),
        'publisher' => [
            '@type' => 'Organization',
            'name' => 'VNEconomics',
            'url' => $baseUrl . '/',
            'logo' => $ogImage,
            'sameAs' => ['https://www.facebook.com/vneconomics/', 'https://www.youtube.com/@vn-economics'],
        ],
    ];
    $homeLinks = [
        'learn-and-earn/' => ['Learn & Earn: lộ trình học thực hành', 'Learn & Earn: hands-on learning paths', '边学边赚：动手学习路线'],
        'thi-truong/' => ['Dữ liệu thị trường', 'Market data', '市场数据'],
        'thu-vien-sach/' => ['Thư viện sách', 'Library', '图书馆'],
        'hoc-vien/' => ['Học viện', 'Academy', '学院'],
        'danh-gia-nang-luc-so/' => ['Đánh giá Năng lực số (Thông tư 02/2025)', 'Digital Competence Assessment (Circular 02/2025)', '数字能力自评（02/2025通告）'],
        'san-cong-nghe/' => ['Sàn Công nghệ', 'Tech Mall', '科技商城'],
        'ai-skills/' => ['Sàn AI Skills', 'AI Skills', 'AI Skills'],
        'tu-dien/' => ['Từ điển thuật ngữ', 'Glossary', '术语词典'],
    ];
    // Trang chủ liệt kê đủ trang thị trường, bản cho bot cũng vậy
    foreach (vneMarketPages() as $p) {
        if ($p['type'] !== 'overview') $homeLinks[ltrim($p['path'], '/')] = [$p['titleVi'], $p['titleEn'], $p['titleZh']];
    }
    $bodyHtml = '<h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p><ul>';
    foreach ($homeLinks as $path => $t) {
        $bodyHtml .= '<li><a href="' . $homeUrl . $path . '">' . htmlspecialchars($t[$isZh ? 2 : ($isEn ? 1 : 0)], ENT_QUOTES, 'UTF-8') . '</a></li>';
    }
    $bodyHtml .= '</ul>';
}

if ($pdo || file_exists(dirname(__DIR__) . '/seo-index.json')) {
    $segments = $rawRoute === '' ? [] : explode('/', $rawRoute);

    // 2. Chi tiết Sản phẩm (/product/<slug>/)
    if (count($segments) >= 2 && $segments[0] === 'product') {
        $resolved = vneSsrResolveProduct($pdo, vneSanitizeSlug($segments[1]), $baseUrl, $canonical, $desc, $isZh ? 'zh' : ($isEn ? 'en' : 'vi'));
        if ($resolved) {
            $title = $resolved['title'];
            $desc = $resolved['desc'];
            if (!empty($resolved['ogImage'])) $ogImage = $resolved['ogImage'];
            $bodyHtml = $resolved['bodyHtml'];
            $schemas[] = $resolved['schema'];
        }
    }
    // 2b. Trang danh sách Thư viện sách (/thu-vien-sach/)
    elseif ($rawRoute === 'thu-vien-sach') {
        $lib = vneSsrLibrary($isZh ? 'zh' : ($isEn ? 'en' : 'vi'), $baseUrl . $localePrefix, $canonical);
        $title = $lib['title'];
        $desc = $lib['desc'];
        $bodyHtml = $lib['bodyHtml'];
        $schemas[] = $lib['schema'];
    }
    // 3. Chi tiết Khóa học (/course/<slug>/)
    elseif (count($segments) >= 2 && $segments[0] === 'course') {
        $resolved = vneSsrResolveCourse($pdo, vneSanitizeSlug($segments[1]));
        if ($resolved) {
            $title = $resolved['title'];
            $bodyHtml = $resolved['bodyHtml'];
            $schemas[] = $resolved['schema'];
        }
    }
    // 4. Từ điển (/tu-dien/ và mọi trang con), nội dung đọc từ glossary-content/*.json
    elseif (count($segments) >= 1 && $segments[0] === 'tu-dien') {
        require_once __DIR__ . '/ssr/glossary.php';
        $gl = vneSsrGlossary($segments, $isZh ? 'zh' : ($isEn ? 'en' : 'vi'), $baseUrl . $localePrefix);
        if (!empty($gl['redirect'])) {
            header('Location: ' . $gl['redirect'], true, 301);
            exit;
        }
        $title = $gl['title'] ?? $title;
        $desc = $gl['desc'] ?? $desc;
        $bodyHtml = $gl['body'] ?? '';
        array_push($schemas, ...($gl['schemas'] ?? []));
        if (!empty($gl['notFound'])) {
            http_response_code(404);
        }
    }
    // 4b. Sàn AI Skills (/ai-skills/ và /ai-skills/<slug>/)
    elseif (count($segments) >= 1 && $segments[0] === 'ai-skills') {
        $skillSlug = count($segments) >= 2 ? vneSanitizeSlug($segments[1]) : '';
        $skillsJsonPath = dirname(__DIR__) . '/skills-seo-index.json';
        $skillsIndex = file_exists($skillsJsonPath) ? json_decode((string)@file_get_contents($skillsJsonPath), true) : null;
        $skillsList = is_array($skillsIndex['skills'] ?? null) ? $skillsIndex['skills'] : [];

        if ($skillSlug !== '') {
            $matchedSkill = null;
            foreach ($skillsList as $sk) {
                if (($sk['slug'] ?? '') === $skillSlug) {
                    $matchedSkill = $sk;
                    break;
                }
            }
            if ($matchedSkill) {
                $title = $matchedSkill['title'] . ' | Sàn AI Skills VNEconomics';
                $desc = $matchedSkill['tldrAnswer'] ?: $matchedSkill['shortDesc'];
                $h = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
                $useCasesHtml = '';
                foreach (($matchedSkill['useCases'] ?? []) as $uc) {
                    $useCasesHtml .= '<li>' . $h((string)$uc) . '</li>';
                }
                $faqHtml = '';
                $faqEntities = [];
                foreach (($matchedSkill['faqs'] ?? []) as $fq) {
                    $q = (string)($fq['q'] ?? '');
                    $a = (string)($fq['a'] ?? '');
                    if ($q !== '' && $a !== '') {
                        $faqHtml .= '<h3>' . $h($q) . '</h3><p>' . $h($a) . '</p>';
                        $faqEntities[] = [
                            '@type' => 'Question',
                            'name' => $q,
                            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a],
                        ];
                    }
                }
                $starsSuffix = !empty($matchedSkill['githubStars'])
                    ? ' (GitHub Stars: ' . $h((string)$matchedSkill['githubStars']) . (!empty($matchedSkill['githubStarsAsOf']) ? ', ' . $h((string)$matchedSkill['githubStarsAsOf']) : '') . ')'
                    : '';
                $sourceLine = !empty($matchedSkill['sourceUrl'])
                    ? '<p><strong>Nguồn gốc chính thức:</strong> <a href="' . $h((string)$matchedSkill['sourceUrl']) . '" rel="noopener noreferrer">' . $h((string)$matchedSkill['sourceRepo']) . '</a>' . $starsSuffix . '</p>'
                    : '';
                $bodyHtml = '<article>'
                    . '<h1>' . $h((string)$matchedSkill['title']) . '</h1>'
                    . '<section aria-label="Tóm tắt nhanh TL;DR"><h2>Tóm tắt nhanh (TL;DR)</h2><p><strong>' . $h((string)$matchedSkill['tldrAnswer']) . '</strong></p></section>'
                    . '<p>' . $h((string)$matchedSkill['summary']) . '</p>'
                    . '<p><strong>Tác giả / Tổ chức:</strong> ' . $h((string)$matchedSkill['authorOrg']) . ' | <strong>Giấy phép:</strong> ' . $h((string)$matchedSkill['license']) . '</p>'
                    . $sourceLine
                    . ($useCasesHtml !== '' ? '<h2>Ứng dụng thực tế</h2><ul>' . $useCasesHtml . '</ul>' : '')
                    . ($faqHtml !== '' ? '<section><h2>Câu hỏi thường gặp (FAQ)</h2>' . $faqHtml . '</section>' : '')
                    . '</article>';

                $skillSchema = [
                    '@context'            => 'https://schema.org',
                    '@type'               => 'SoftwareSourceCode',
                    'name'                => $matchedSkill['title'],
                    'description'         => $desc,
                    'url'                 => $baseUrl . '/ai-skills/' . $skillSlug . '/',
                    'license'             => $matchedSkill['license'],
                    'author'              => ['@type' => 'Organization', 'name' => $matchedSkill['authorOrg']],
                    'offers'              => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'VND'],
                ];
                if (!empty($matchedSkill['sourceUrl'])) {
                    $skillSchema['codeRepository'] = $matchedSkill['sourceUrl'];
                }
                $schemas[] = $skillSchema;
                if (!empty($faqEntities)) {
                    $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
                }
            } else {
                $title = ucwords(str_replace('-', ' ', $skillSlug)) . ' | Sàn AI Skills VNEconomics';
                $desc = 'Kho AI Skills chuẩn học thuật & thực chiến dành cho Claude, Gemini, Cursor & AI Agents tại VNEconomics (mở khóa bằng 10 VNE Points, 0đ tiền thật).';
            }
        } else {
            $makeInVneCount = 0;
            $openSourceCount = 0;
            foreach ($skillsList as $sk) {
                if (!empty($sk['isMakeInVNE'])) {
                    $makeInVneCount++;
                } else {
                    $openSourceCount++;
                }
            }
            $title = 'Sàn AI Skills cho AI Agents — Kho SKILL.md Độc quyền & Top GitHub Uy tín | VNEconomics';
            $desc = ($makeInVneCount > 0 || $openSourceCount > 0)
                ? "Kho tuyển chọn {$makeInVneCount} gói kỹ năng SKILL.md độc quyền Make-in-VNE và {$openSourceCount} bộ mã nguồn mở uy tín nhất thị trường (Anthropic, Trail of Bits, Cardano Foundation, Vercel, obra/superpowers)."
                : 'Kho tuyển chọn bộ kỹ năng SKILL.md độc quyền Make-in-VNE và các bộ mã nguồn mở uy tín nhất thị trường (Anthropic, Trail of Bits, Cardano Foundation, Vercel, obra/superpowers).';
            $listItems = [];
            $linksHtml = '';
            foreach ($skillsList as $idx => $sk) {
                $skUrl = $baseUrl . '/ai-skills/' . ($sk['slug'] ?? '') . '/';
                $listItems[] = ['@type' => 'ListItem', 'position' => $idx + 1, 'name' => $sk['title'] ?? '', 'url' => $skUrl];
                $linksHtml .= '<li><a href="' . htmlspecialchars($skUrl, ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars((string)($sk['title'] ?? ''), ENT_QUOTES, 'UTF-8') . '</a> — ' . htmlspecialchars((string)($sk['shortDesc'] ?? ''), ENT_QUOTES, 'UTF-8') . '</li>';
            }
            $bodyHtml = '<main><h1>Sàn AI Skills cho AI Agents — VNEconomics Marketplace</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p><ul>' . $linksHtml . '</ul></main>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'CollectionPage',
                'name' => $title,
                'description' => $desc,
                'url' => $baseUrl . '/ai-skills/',
                'mainEntity' => ['@type' => 'ItemList', 'numberOfItems' => count($listItems), 'itemListElement' => $listItems],
            ];
            $mFaqs = $skillsIndex['marketplace_faqs'] ?? [];
            if (is_array($mFaqs) && !empty($mFaqs)) {
                $schemas[] = [
                    '@context' => 'https://schema.org',
                    '@type' => 'FAQPage',
                    'mainEntity' => array_map(static fn($f) => [
                        '@type' => 'Question',
                        'name' => $f['q'] ?? '',
                        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'] ?? ''],
                    ], $mFaqs),
                ];
            }
        }
    }
    // 4b2. Sàn Công nghệ (/san-cong-nghe/ và /san-cong-nghe/<slug>/)
    elseif (count($segments) >= 1 && $segments[0] === 'san-cong-nghe') {
        $techSlug = count($segments) >= 2 ? vneSanitizeSlug($segments[1]) : '';
        $techJsonPath = dirname(__DIR__) . '/tech-seo-index.json';
        $techIndex = file_exists($techJsonPath) ? json_decode((string)@file_get_contents($techJsonPath), true) : null;
        $techList = is_array($techIndex['items'] ?? null) ? $techIndex['items'] : [];
        $h = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');

        if ($techSlug !== '') {
            $techItem = null;
            if ($pdo) {
                try {
                    $stmt = $pdo->prepare("SELECT * FROM tech_products WHERE slug = :s AND status = 'published' LIMIT 1");
                    $stmt->execute([':s' => $techSlug]);
                    $dbRow = $stmt->fetch() ?: null;
                    if ($dbRow) {
                        $payload = json_decode((string)($dbRow['payload_json'] ?? '{}'), true) ?: [];
                        $techItem = [
                            'slug' => $dbRow['slug'],
                            'titleVi' => $dbRow['title_vi'],
                            'vendor' => $dbRow['vendor'],
                            'priceNoteVi' => $dbRow['price_note_vi'],
                            'shortDescVi' => $dbRow['short_desc_vi'],
                            'tldrVi' => $dbRow['tldr_vi'],
                            'economicImpactVi' => $payload['economicImpactVi'] ?? '',
                            'referenceUrl' => $dbRow['reference_url'],
                            'referenceDomain' => $dbRow['reference_domain'],
                            'specs' => array_map(static fn($s) => [
                                'label' => $s['labelVi'] ?? ($s['label'] ?? ''),
                                'value' => $s['valueVi'] ?? ($s['value'] ?? ''),
                            ], $payload['specs'] ?? []),
                        ];
                    }
                } catch (\Throwable $e) {}
            }
            if (!$techItem) {
                foreach ($techList as $it) {
                    if (($it['slug'] ?? '') === $techSlug) {
                        $techItem = $it;
                        break;
                    }
                }
            }
            if ($techItem) {
                $itemTitle = (string)($techItem['titleVi'] ?? $techSlug);
                $title = $itemTitle . ' | Sàn Công nghệ VNEconomics';
                $desc = (string)($techItem['shortDescVi'] ?: $desc);
                $tldr = (string)($techItem['tldrVi'] ?? $desc);
                $specsHtml = '';
                foreach (($techItem['specs'] ?? []) as $sp) {
                    if (!empty($sp['label']) && !empty($sp['value'])) {
                        $specsHtml .= '<li><strong>' . $h((string)$sp['label']) . ':</strong> ' . $h((string)$sp['value']) . '</li>';
                    }
                }
                $bodyHtml = '<article>'
                    . '<h1>' . $h($itemTitle) . '</h1>'
                    . '<p><strong>Hãng / Tổ chức:</strong> ' . $h((string)($techItem['vendor'] ?? '')) . ' | <strong>Giá / Mô hình:</strong> ' . $h((string)($techItem['priceNoteVi'] ?? '')) . '</p>'
                    . '<section><h2>Tóm tắt nhanh (TL;DR)</h2><p><strong>' . $h($tldr) . '</strong></p></section>'
                    . '<p>' . $h($desc) . '</p>'
                    . ($specsHtml !== '' ? '<h2>Thông số Kỹ thuật</h2><ul>' . $specsHtml . '</ul>' : '')
                    . (!empty($techItem['economicImpactVi']) ? '<h2>Ứng dụng Kinh tế số</h2><p>' . $h((string)$techItem['economicImpactVi']) . '</p>' : '')
                    . '<p><a href="' . $h((string)($techItem['referenceUrl'] ?? '')) . '" rel="noopener noreferrer">Xem thêm tại trang chính thức (' . $h((string)($techItem['referenceDomain'] ?? '')) . ')</a></p>'
                    . '<p><small>Biên tập &amp; Kiểm chứng: VNEconomics Tech Research Desk • Cập nhật: T12/2026 (Không bán hàng trực tiếp).</small></p>'
                    . '</article>';

                $schemas[] = [
                    '@context'    => 'https://schema.org',
                    '@type'       => 'TechArticle',
                    'headline'    => $itemTitle,
                    'description' => $desc,
                    'url'         => $canonical,
                    'author'      => ['@type' => 'Organization', 'name' => 'VNEconomics Tech Research Desk'],
                    'publisher'   => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                ];
                $schemas[] = [
                    '@context'   => 'https://schema.org',
                    '@type'      => 'FAQPage',
                    'mainEntity' => [
                        [
                            '@type' => 'Question',
                            'name' => $itemTitle . ' là gì và dùng để làm gì?',
                            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $tldr],
                        ],
                        [
                            '@type' => 'Question',
                            'name' => 'Chi phí tham khảo hoặc mô hình thương mại của ' . $itemTitle . ' là gì?',
                            'acceptedAnswer' => ['@type' => 'Answer', 'text' => (string)($techItem['priceNoteVi'] ?? '')],
                        ],
                    ],
                ];
            } else {
                $title = ucwords(str_replace('-', ' ', $techSlug)) . ' | Sàn Công nghệ VNEconomics';
                $desc = 'Thông số kỹ thuật, ứng dụng kinh tế số và link tham khảo chính thức tại Sàn Công nghệ VNEconomics.';
            }
        } else {
            $title = 'Sàn Công nghệ — Phần cứng Thương mại & Giải pháp Công nghệ | VNEconomics';
            $desc = 'Khám phá các thiết bị phần cứng đã thương mại hóa (Flycam, Robot, Ví cứng, Máy in 3D) và công nghệ giải pháp (DLT, Lượng tử, Đám mây, Zero Trust) kèm nguồn tham khảo chính thức.';
            $listItems = [];
            $linksHtml = '';
            foreach ($techList as $idx => $it) {
                $itUrl = $baseUrl . '/san-cong-nghe/' . ($it['slug'] ?? '') . '/';
                $listItems[] = ['@type' => 'ListItem', 'position' => $idx + 1, 'name' => $it['titleVi'] ?? '', 'url' => $itUrl];
                $linksHtml .= '<li><a href="' . $h($itUrl) . '">' . $h((string)($it['titleVi'] ?? '')) . '</a> — ' . $h((string)($it['shortDescVi'] ?? '')) . '</li>';
            }
            $bodyHtml = '<main><h1>Sàn Công nghệ VNEconomics — Phần cứng Thương mại &amp; Giải pháp</h1><p>' . $h($desc) . '</p><ul>' . $linksHtml . '</ul></main>';
            $schemas[] = [
                '@context'    => 'https://schema.org',
                '@type'       => 'CollectionPage',
                'name'        => $title,
                'description' => $desc,
                'url'         => $baseUrl . '/san-cong-nghe/',
                'mainEntity'  => ['@type' => 'ItemList', 'numberOfItems' => count($listItems), 'itemListElement' => $listItems],
            ];
            $mFaqs = $techIndex['marketplace_faqs'] ?? [];
            if (is_array($mFaqs) && !empty($mFaqs)) {
                $schemas[] = [
                    '@context' => 'https://schema.org',
                    '@type' => 'FAQPage',
                    'mainEntity' => array_map(static fn($f) => [
                        '@type' => 'Question',
                        'name' => $f['q'] ?? '',
                        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'] ?? ''],
                    ], $mFaqs),
                ];
            }
        }
    }
    // 4c. Hồ sơ Công khai cá nhân (/user/, /user/<handle> và legacy /u/<handle>)
    elseif (count($segments) >= 1 && ($segments[0] === 'user' || $segments[0] === 'u')) {
        if (count($segments) === 1) {
            $title = $isZh
                ? '个人中心与学习档案 | VNEconomics'
                : ($isEn
                    ? 'Personal Profile & Learning Hub | VNEconomics'
                    : 'Trang Cá Nhân & Hồ Sơ Học Tập | VNEconomics');
            $desc = $isZh
                ? '管理您的 VNE 积分、专属 /user 链接、个人书架、1/1 图书 NFT 收藏、错题本与学习进度。'
                : ($isEn
                    ? 'Manage your VNE Points, dedicated /user profile URL, personal bookshelf, 1-of-1 Book NFTs, mistake vault, and learning progress.'
                    : 'Quản lý VNE Points, đường dẫn /user riêng theo email, Tủ sách cá nhân, NFT Sách 1/1, Kho Lỗi sai và tiến độ học tập Kinh tế số, Blockchain & AI.');
            $bodyHtml = '<main><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        } else {
            $handle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', ltrim($segments[1], '@')));
            $profileRow = null;
            if ($pdo && $handle !== '') {
                try {
                    $pStmt = $pdo->prepare("SELECT * FROM vne_public_profiles WHERE original_handle = :h1 OR custom_handle = :h2 LIMIT 1");
                    $pStmt->execute([':h1' => $handle, ':h2' => $handle]);
                    $profileRow = $pStmt->fetch() ?: null;
                } catch (\Throwable $e) {}
            }
            $jsonProfilesPath = dirname(__DIR__) . '/data/public_profiles.json';
            $jsonProfilesData = file_exists($jsonProfilesPath)
                ? json_decode((string)@file_get_contents($jsonProfilesPath), true)
                : null;
            if (is_array($jsonProfilesData) && $handle !== '') {
                foreach ($jsonProfilesData as $cfg) {
                    if (is_array($cfg) && (
                        strtolower((string)($cfg['custom_handle'] ?? '')) === $handle ||
                        strtolower((string)($cfg['original_handle'] ?? '')) === $handle
                    )) {
                        $profileRow = is_array($profileRow) ? array_merge($cfg, $profileRow) : $cfg;
                        break;
                    }
                }
            }
            $canonicalHandle = $profileRow && !empty($profileRow['custom_handle'])
                ? strtolower((string)$profileRow['custom_handle'])
                : $handle;
            $baseCleanPath = '/user/' . $canonicalHandle;
            $canonical = $baseUrl . $localePrefix . $baseCleanPath;
            $hrefVi = $baseUrl . $baseCleanPath;
            $hrefEn = $baseUrl . '/en' . $baseCleanPath;
            $hrefZh = $baseUrl . '/zh' . $baseCleanPath;

            if ($profileRow && (!array_key_exists('is_public', $profileRow) || !empty($profileRow['is_public']))) {
                $pName = (string)($profileRow['display_name'] ?: $canonicalHandle);
                $pBio = (string)($profileRow['bio'] ?: $desc);
                $pSpec = (string)($profileRow['specialty_tag'] ?? 'VNEconomics Reader');
                $pRole = (string)($profileRow['role_label'] ?? '');
                $pOrg = (string)($profileRow['organization'] ?? '');
                $pLoc = (string)($profileRow['location'] ?? '');
                $title = $isZh
                    ? "{$pName} (@{$canonicalHandle}) — 个人主页 | VNEconomics"
                    : ($isEn
                        ? "{$pName} (@{$canonicalHandle}) — Profile | VNEconomics"
                        : "Hồ sơ {$pName} (@{$canonicalHandle}) | VNEconomics");
                $desc = $pBio;
                if (!empty($profileRow['avatar_url'])) {
                    $av = (string)$profileRow['avatar_url'];
                    $ogImage = str_starts_with($av, 'http') ? $av : $baseUrl . $av;
                }
                $h = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
                $metaParts = array_filter([$pSpec, $pRole, $pOrg, $pLoc]);
                $bodyHtml = '<article>'
                    . '<h1>' . $h($pName) . ' (@' . $h($canonicalHandle) . ')</h1>'
                    . (!empty($metaParts) ? '<p><strong>' . $h(implode(' • ', $metaParts)) . '</strong></p>' : '')
                    . '<p>' . $h($pBio) . '</p>'
                    . '<p><a href="' . $h($baseUrl . '/tu-sach-cua-toi/' . $canonicalHandle) . '">Tủ sách công khai của ' . $h($pName) . '</a></p>'
                    . '</article>';

                $sameAs = [];
                $rawLinks = $profileRow['social_links'] ?? ($profileRow['social_links_json'] ?? null);
                if (is_string($rawLinks) && $rawLinks !== '') {
                    $rawLinks = json_decode($rawLinks, true);
                }
                if (is_array($rawLinks)) {
                    foreach ($rawLinks as $lnk) {
                        if (is_string($lnk) && str_starts_with($lnk, 'https://')) {
                            $sameAs[] = $lnk;
                        }
                    }
                }
                $personEntity = [
                    '@type' => 'Person',
                    'name' => $pName,
                    'alternateName' => '@' . $canonicalHandle,
                    'url' => $baseUrl . '/user/' . $canonicalHandle,
                    'description' => $pBio,
                ];
                if (!empty($profileRow['avatar_url'])) {
                    $personEntity['image'] = $ogImage;
                }
                if ($pOrg !== '') {
                    $personEntity['affiliation'] = ['@type' => 'Organization', 'name' => $pOrg];
                }
                if (!empty($sameAs)) {
                    $personEntity['sameAs'] = array_values(array_unique($sameAs));
                }
                $schemas[] = [
                    '@context' => 'https://schema.org',
                    '@type' => 'ProfilePage',
                    'url' => $baseUrl . '/user/' . $canonicalHandle,
                    'mainEntity' => $personEntity,
                ];
            } else {
                $title = $isZh
                    ? "成员档案 @{$handle} | VNEconomics"
                    : ($isEn
                        ? "Member Profile @{$handle} | VNEconomics"
                        : "Hồ sơ thành viên @{$handle} | VNEconomics");
            }
        }
    }
    // 4c2. Sàn Crypto Mô phỏng (/mo-phong/san-crypto/)
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-crypto') {
        $title = $isZh
            ? '加密货币模拟交易所：Binance 真实订单簿、做多做空、止盈止损 | VNEconomics'
            : ($isEn
                ? 'Crypto Exchange Simulator: real Binance order book, Long/Short, TP/SL | VNEconomics'
                : 'Sàn Crypto Mô phỏng: sổ lệnh Binance thật, Long/Short, TP/SL | VNEconomics');
        $desc = $isZh
            ? '使用 VNE 积分（1 VNE = 1,000 越南盾）在 Binance 实时价格、订单簿和成交数据上练习交易 14 个加密货币交易对：市价/限价单、杠杆、止盈止损、强平、绩效统计和 CSV 日志。'
            : ($isEn
                ? 'Practise trading 14 crypto pairs with VNE Points (1 VNE = 1,000 VND) on live Binance prices, order book and trades: market/limit orders, leverage, TP/SL, liquidation, performance stats and a CSV journal.'
                : 'Luyện giao dịch 14 cặp crypto bằng VNE Points (1 VNE = 1.000 VNĐ) với giá, sổ lệnh và lệnh khớp thời gian thực từ Binance: lệnh thị trường/giới hạn, đòn bẩy, TP/SL, thanh lý, thống kê hiệu suất và nhật ký CSV.');
        $faqSsr = $isZh ? [
            ['这个模拟交易所使用真钱吗？', '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。价格、订单簿和最新成交均为 Binance 真实数据。'],
            ['VNE 价格如何计算？', 'VNE 价格 = Binance USDT 价格 × 美元兑越南盾汇率 ÷ 1,000。'],
            ['在越南交易加密货币合法吗？', '自 2025 年 9 月 9 日起，第 05/2025/NQ-CP 号决议开展为期五年的加密资产市场试点：只有获财政部许可的机构才能提供服务。本模拟器仅供学习，不构成投资建议。'],
        ] : ($isEn ? [
            ['Does this simulator use real money?', 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Prices, the order book and recent trades are real Binance data.'],
            ['How is the VNE price calculated?', 'VNE price = Binance USDT price × USD/VND rate ÷ 1,000.'],
            ['Is crypto trading legal in Vietnam?', 'Since 9 Sep 2025, Resolution 05/2025/NQ-CP has run a five-year pilot crypto-asset market: only providers licensed by the Ministry of Finance may offer services. This simulator is for learning only and is not investment advice.'],
        ] : [
            ['Sàn mô phỏng này có dùng tiền thật không?', 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Giá, sổ lệnh và lệnh khớp gần đây là dữ liệu thật từ Binance.'],
            ['Giá VNE được tính thế nào?', 'Giá VNE = giá USDT trên Binance × tỷ giá USD/VND ÷ 1.000.'],
            ['Giao dịch crypto ở Việt Nam có hợp pháp không?', 'Từ 9/9/2025, Nghị quyết 05/2025/NQ-CP cho thí điểm thị trường tài sản mã hóa trong 5 năm: chỉ tổ chức được Bộ Tài chính cấp phép mới được cung cấp dịch vụ. Sàn mô phỏng này chỉ phục vụ học tập, không phải lời khuyên đầu tư.'],
        ]);
        $bodyHtml = '<section><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>';
        $faqEntities = [];
        foreach ($faqSsr as [$q, $a]) {
            $bodyHtml .= '<h2>' . htmlspecialchars($q, ENT_QUOTES, 'UTF-8') . '</h2><p>' . htmlspecialchars($a, ENT_QUOTES, 'UTF-8') . '</p>';
            $faqEntities[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]];
        }
        $bodyHtml .= '</section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => 'VNEconomics Crypto Exchange Simulator',
            'applicationCategory' => 'EducationalApplication',
            'operatingSystem' => 'Web',
            'url' => $baseUrl . $localePrefix . '/mo-phong/san-crypto/',
            'description' => $desc,
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
    }
    // 4c3. Sàn Chứng khoán Mô phỏng (/mo-phong/san-chung-khoan/)
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-chung-khoan') {
        $title = $isZh
            ? '股票模拟交易所：HOSE、HNX 真实行情、盘口、T+2 | VNEconomics'
            : ($isEn
                ? 'Stock Exchange Simulator: real HOSE & HNX prices, order book, T+2 | VNEconomics'
                : 'Sàn Chứng khoán Mô phỏng: giá HOSE, HNX thật, sổ lệnh, T+2 | VNEconomics');
        $desc = $isZh
            ? '使用 VNE 积分（1 VNE = 1,000 越南盾）在 700 多只 HOSE、HNX 股票的真实行情和盘口上练习投资越南股市：LO、MP、ATO、ATC 订单，最小变动单位，零股，T+2 交收，0.15% 手续费与 0.1% 税，止盈止损。'
            : ($isEn
                ? 'Practise investing in Vietnamese stocks with VNE Points (1 VNE = 1,000 VND) on real prices and order books of 700+ HOSE and HNX tickers: LO, MP, ATO, ATC orders, tick sizes, odd lots, T+2 settlement, 0.15% fee and 0.1% tax, take-profit and stop-loss.'
                : 'Luyện đầu tư chứng khoán Việt Nam bằng VNE Points (1 VNE = 1.000 VNĐ) trên giá và sổ lệnh thật của hơn 700 mã HOSE, HNX: lệnh LO, MP, ATO, ATC, bước giá, lô lẻ, thanh toán T+2, phí 0,15% và thuế 0,1%, lệnh chốt lời, cắt lỗ.');
        $faqSsr = $isZh ? [
            ['股票模拟交易所使用真钱吗？', '不使用。您用 VNE 积分交易（约定 1 VNE = 1,000 越南盾），以千越南盾计的行情价格即为 VNE 价格。价格和盘口为经 VPS 获取的 HOSE、HNX 真实数据。'],
            ['为什么刚买的股票不能卖？', '越南市场实行 T+2 交收：T 日买入的股票在其后第二个交易日到账，13:00 起可卖出。'],
            ['手续费和税如何计算？', '买入 0.15% 手续费；卖出 0.15% 手续费加卖出金额 0.1% 的个人所得税。'],
            ['涨跌停幅度是多少？', 'HOSE ±7%，HNX ±10%，UPCoM ±15%，以参考价（前一日收盘价）为基准。'],
        ] : ($isEn ? [
            ['Does the stock simulator use real money?', 'No. You trade with VNE Points (1 VNE = 1,000 VND by convention), so a board price in thousand VND is also its VNE price. Prices and the order book are real HOSE and HNX data via VPS.'],
            ['Why can I not sell the shares I just bought?', 'Vietnam settles on T+2: shares bought on day T arrive on the second trading day after and can be sold from 13:00.'],
            ['How are fees and tax charged?', 'Buy: 0.15% fee. Sell: 0.15% fee plus 0.1% personal income tax on the sale value.'],
            ['How wide is the daily price band?', '±7% on HOSE, ±10% on HNX and ±15% on UPCoM around the reference price (the previous close).'],
        ] : [
            ['Sàn chứng khoán mô phỏng có dùng tiền thật không?', 'Không. Bạn giao dịch bằng VNE Points (quy ước 1 VNE = 1.000 VNĐ), nên giá trên bảng (nghìn đồng) cũng chính là giá VNE. Giá và sổ lệnh là dữ liệu thật của HOSE, HNX lấy qua VPS.'],
            ['Vì sao tôi chưa bán được cổ phiếu vừa mua?', 'Thị trường Việt Nam thanh toán T+2: cổ phiếu mua ngày T về tài khoản vào ngày giao dịch thứ hai sau đó và bán được từ 13:00.'],
            ['Phí và thuế được tính ra sao?', 'Mua: phí 0,15%. Bán: phí 0,15% và thuế thu nhập cá nhân 0,1% trên giá trị bán.'],
            ['Biên độ giá trần, sàn là bao nhiêu?', '±7% trên HOSE, ±10% trên HNX, ±15% trên UPCoM, tính từ giá tham chiếu (giá đóng cửa phiên trước).'],
        ]);
        $bodyHtml = '<section><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>';
        $stockBoard = function_exists('vneGetStockBoard') ? vneGetStockBoard(false) : [];
        if (!empty($stockBoard['indices']) && is_array($stockBoard['indices'])) {
            $bodyHtml .= '<ul>';
            foreach (array_slice($stockBoard['indices'], 0, 4) as $ix) {
                $bodyHtml .= '<li>' . htmlspecialchars((string)($ix['symbol'] ?? ''), ENT_QUOTES, 'UTF-8') . ': ' . number_format((float)($ix['value'] ?? 0), 2, '.', ',') . ' (' . sprintf('%+.2f', (float)($ix['pct'] ?? 0)) . '%)</li>';
            }
            $bodyHtml .= '</ul>';
        }
        $faqEntities = [];
        foreach ($faqSsr as [$q, $a]) {
            $bodyHtml .= '<h2>' . htmlspecialchars($q, ENT_QUOTES, 'UTF-8') . '</h2><p>' . htmlspecialchars($a, ENT_QUOTES, 'UTF-8') . '</p>';
            $faqEntities[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]];
        }
        $bodyHtml .= '</section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => 'VNEconomics Stock Exchange Simulator',
            'applicationCategory' => 'EducationalApplication',
            'operatingSystem' => 'Web',
            'url' => $baseUrl . $localePrefix . '/mo-phong/san-chung-khoan/',
            'description' => $desc,
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
    }
    // 4c4. Sàn Hàng hóa Mô phỏng (/mo-phong/san-hang-hoa/)
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-hang-hoa') {
        $title = $isZh
            ? '大宗商品模拟交易所：黄金、原油、咖啡、玉米真实期货价格 | VNEconomics'
            : ($isEn
                ? 'Commodity Exchange Simulator: real gold, oil, coffee and corn futures | VNEconomics'
                : 'Sàn Hàng hóa Mô phỏng: giá vàng, dầu, cà phê, ngô thật | VNEconomics');
        $desc = $isZh
            ? '使用 VNE 积分在 CME、ICE 真实价格上练习交易 23 种商品期货（黄金、白银、布伦特、WTI、天然气、铜、咖啡、可可、玉米、大豆、小麦……）：越南时间交易时段、MXV 合约代码、最小变动价位、保证金、杠杆、止盈止损。'
            : ($isEn
                ? 'Practise trading 23 commodity futures (gold, silver, Brent, WTI, gas, copper, coffee, cocoa, corn, soybeans, wheat…) with VNE Points on real CME and ICE prices: Vietnam-time sessions, MXV contract codes, tick sizes, margin, leverage, take-profit and stop-loss.'
                : 'Luyện giao dịch 23 hợp đồng tương lai hàng hóa (vàng, bạc, dầu Brent, WTI, khí, đồng, cà phê, ca cao, ngô, đậu tương, lúa mì…) bằng VNE Points trên giá thật CME, ICE: giờ giao dịch theo giờ Việt Nam, mã hợp đồng MXV, bước giá, ký quỹ, đòn bẩy, chốt lời, cắt lỗ.');
        $faqSsr = $isZh ? [
            ['大宗商品模拟交易所使用真钱吗？', '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。价格是国际交易所期货合约的真实价格。'],
            ['价格来自哪里，有延迟吗？', '价格为 CME、NYMEX、COMEX、CBOT 和 ICE US 的近月合约，经 Yahoo Finance 获取，每分钟更新。这些交易所的免费数据比实时行情延迟约 10 分钟。'],
            ['VNE 价格如何计算？', '一个单位（盎司、桶、蒲式耳、磅……）的 VNE 价格 = 美元价格 × 美元兑越南盾汇率 ÷ 1,000。以美分报价的咖啡、玉米、糖等先换算成美元。'],
            ['在越南哪里交易商品期货？', '通过越南商品交易所（MXV，隶属工贸部）及其经纪会员。根据经第 51/2018/ND-CP 号议定修订的第 158/2006/ND-CP 号议定，MXV 与 CME、ICE 等国际交易所联通。'],
        ] : ($isEn ? [
            ['Does the commodity simulator use real money?', 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Prices are real futures prices from international exchanges.'],
            ['Where do prices come from, and are they delayed?', 'Prices are the front-month contracts on CME, NYMEX, COMEX, CBOT and ICE US, taken from Yahoo Finance and refreshed every minute. Free data from these exchanges runs about 10 minutes behind real time.'],
            ['How is the VNE price calculated?', 'The VNE price of one unit (ounce, barrel, bushel, pound…) = USD price × USD/VND ÷ 1,000. Coffee, corn, sugar and other products quoted in US cents are converted to dollars first.'],
            ['Where are commodity futures traded in Vietnam?', 'Through the Mercantile Exchange of Vietnam (MXV, under the Ministry of Industry and Trade) and its brokerage members. MXV is linked to CME, ICE and other exchanges under Decree 158/2006/ND-CP as amended by Decree 51/2018/ND-CP.'],
        ] : [
            ['Sàn hàng hóa mô phỏng có dùng tiền thật không?', 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Giá là giá thật của hợp đồng tương lai trên các sàn quốc tế.'],
            ['Giá lấy từ đâu, có trễ không?', 'Giá là hợp đồng tháng gần nhất trên CME, NYMEX, COMEX, CBOT và ICE US, lấy qua Yahoo Finance và cập nhật mỗi phút. Dữ liệu miễn phí của các sàn này trễ khoảng 10 phút so với thời gian thực.'],
            ['Giá VNE được tính thế nào?', 'Giá VNE của một đơn vị hàng hóa (ounce, thùng, giạ, pound…) = giá USD × tỷ giá USD/VND ÷ 1.000. Giá cà phê, ngô, đường… niêm yết bằng cent Mỹ được đổi sang USD trước.'],
            ['Ở Việt Nam giao dịch hàng hóa phái sinh ở đâu?', 'Qua Sở Giao dịch Hàng hóa Việt Nam (MXV, thuộc Bộ Công Thương) và các thành viên kinh doanh của MXV. MXV liên thông với CME, ICE và các sàn quốc tế khác, theo Nghị định 158/2006/NĐ-CP được sửa đổi bởi Nghị định 51/2018/NĐ-CP.'],
        ]);
        $bodyHtml = '<section><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>';
        $simQuotes = function_exists('vneGetCommodityQuotes') ? vneGetCommodityQuotes(false) : [];
        if (!empty($simQuotes['items']) && is_array($simQuotes['items'])) {
            $bodyHtml .= '<ul>';
            foreach (array_slice($simQuotes['items'], 0, 23) as $it) {
                $px = (float)($it['price'] ?? 0);
                $prev = (float)($it['prevClose'] ?? 0);
                $pct = $prev > 0 ? ($px - $prev) / $prev * 100 : 0;
                $bodyHtml .= '<li>' . htmlspecialchars((string)($it['contract'] ?: $it['symbol']), ENT_QUOTES, 'UTF-8') . ': ' . number_format($px, $px < 10 ? 4 : 2, '.', ',') . ' ' . htmlspecialchars((string)($it['currency'] ?? 'USD'), ENT_QUOTES, 'UTF-8') . ' (' . sprintf('%+.2f', $pct) . '%)</li>';
            }
            $bodyHtml .= '</ul>';
        }
        $faqEntities = [];
        foreach ($faqSsr as [$q, $a]) {
            $bodyHtml .= '<h2>' . htmlspecialchars($q, ENT_QUOTES, 'UTF-8') . '</h2><p>' . htmlspecialchars($a, ENT_QUOTES, 'UTF-8') . '</p>';
            $faqEntities[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]];
        }
        $bodyHtml .= '</section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => 'VNEconomics Commodity Exchange Simulator',
            'applicationCategory' => 'EducationalApplication',
            'operatingSystem' => 'Web',
            'url' => $baseUrl . $localePrefix . '/mo-phong/san-hang-hoa/',
            'description' => $desc,
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
    }
    // 4c5. Sàn Ngoại hối Mô phỏng (/mo-phong/san-ngoai-hoi/)
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-ngoai-hoi') {
        $title = $isZh
            ? '外汇模拟交易所：欧元/美元、美元/日元、美元/越南盾真实汇率 | VNEconomics'
            : ($isEn
                ? 'Forex Exchange Simulator: real EUR/USD, USD/JPY, USD/VND rates | VNEconomics'
                : 'Sàn Ngoại hối Mô phỏng: tỷ giá thật EUR/USD, USD/JPY, USD/VND | VNEconomics');
        $desc = $isZh
            ? '使用 VNE 积分在真实汇率上练习交易 21 个货币对（欧元/美元、英镑/美元、美元/日元、交叉盘、人民币、韩元、美元/越南盾、欧元/越南盾……）：买卖价、点差、点、手数、最高 30 倍杠杆、越南时间的悉尼–东京–伦敦–纽约时段、货币强弱及越南银行牌价。'
            : ($isEn
                ? 'Practise trading 21 currency pairs (EUR/USD, GBP/USD, USD/JPY, crosses, yuan, won, USD/VND, EUR/VND…) with VNE Points on real rates: bid/ask, spreads, pips, lots, leverage up to 30x, Sydney–Tokyo–London–New York sessions in Vietnam time, currency strength and Vietnamese bank quotes.'
                : 'Luyện giao dịch 21 cặp tiền (EUR/USD, GBP/USD, USD/JPY, cặp chéo, nhân dân tệ, won, USD/VND, EUR/VND…) bằng VNE Points trên tỷ giá thật: bid/ask, spread, pip, lot, đòn bẩy đến 30x, phiên Sydney–Tokyo–London–New York theo giờ Việt Nam, sức mạnh tiền tệ, giá ngân hàng Việt Nam.');
        $faqSsr = $isZh ? [
            ['外汇模拟交易所使用真钱吗？', '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。汇率为国际银行间市场的真实汇率。在越南，个人不得通过在线外汇平台进行外汇保证金交易。'],
            ['汇率来自哪里，多久更新一次？', '21 个货币对和美元指数来自 Yahoo Finance，VNEconomics 服务器每分钟更新。越南盾货币对还会显示越南外贸银行、BIDV、Techcombank 和 Eximbank 的真实买卖价以供比较。'],
            ['什么是点（pip）和手（lot）？', '点是标准价格单位：大多数货币对为 0.0001，日元货币对为 0.01。标准手为 100,000 单位基础货币；欧元/美元 1 标准手每点价值 10 美元。'],
            ['外汇市场什么时候开放？', '外汇市场在越南时间周一 05:00 至周六 05:00 连续 24 小时交易（美国夏令时期间为 04:00）。伦敦与纽约重叠时段流动性最高、点差最窄。'],
        ] : ($isEn ? [
            ['Does the forex simulator use real money?', 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Rates are real international interbank rates. In Vietnam, individuals are not permitted to trade margin forex through online forex brokers.'],
            ['Where do the rates come from and how often do they update?', 'The 21 pairs and the DXY index come from Yahoo Finance and are refreshed by the VNEconomics server every minute. For the dong pairs the page also shows real buy and sell rates from Vietcombank, BIDV, Techcombank and Eximbank.'],
            ['What are pips and lots?', 'A pip is the standard price step: 0.0001 for most pairs, 0.01 for yen pairs. A standard lot is 100,000 units of the base currency; on EUR/USD one pip on one lot is worth 10 USD.'],
            ['When is the forex market open?', 'The FX market runs 24 hours from 05:00 Monday to 05:00 Saturday Vietnam time (04:00 during US daylight saving). The London–New York overlap has the most liquidity and the tightest spreads.'],
        ] : [
            ['Sàn ngoại hối mô phỏng có dùng tiền thật không?', 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Tỷ giá là tỷ giá thật trên thị trường liên ngân hàng quốc tế. Tại Việt Nam, cá nhân không được phép giao dịch ký quỹ ngoại hối qua các sàn forex trực tuyến.'],
            ['Tỷ giá lấy từ đâu, bao lâu cập nhật một lần?', 'Tỷ giá 21 cặp tiền và chỉ số DXY lấy từ Yahoo Finance, máy chủ VNEconomics cập nhật mỗi phút. Với các cặp có VND, trang hiện thêm giá mua bán thật của Vietcombank, BIDV, Techcombank và Eximbank để so sánh.'],
            ['Pip và lot là gì?', 'Pip là bước giá chuẩn: 0,0001 với hầu hết các cặp, 0,01 với cặp có yên Nhật. Lot chuẩn là 100.000 đơn vị đồng tiền cơ sở; với EUR/USD, mỗi pip của 1 lot chuẩn bằng 10 USD.'],
            ['Thị trường ngoại hối mở cửa khi nào?', 'Thị trường ngoại hối mở 24 giờ từ 5:00 sáng thứ Hai đến 5:00 sáng thứ Bảy giờ Việt Nam (4:00 khi Mỹ áp dụng giờ mùa hè). Lúc London và New York cùng mở là thanh khoản cao nhất, spread hẹp nhất.'],
        ]);
        $bodyHtml = '<section><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>';
        $fxQuotes = function_exists('vneGetForexQuotes') ? vneGetForexQuotes(false) : [];
        if (!empty($fxQuotes['items']) && is_array($fxQuotes['items'])) {
            $bodyHtml .= '<ul>';
            foreach ($fxQuotes['items'] as $it) {
                $id = (string)($it['id'] ?? '');
                $px = (float)($it['price'] ?? 0);
                $prev = (float)($it['prevClose'] ?? 0);
                $pct = $prev > 0 ? ($px - $prev) / $prev * 100 : 0;
                $label = $id === 'DXY' ? 'DXY' : (strlen($id) === 9 ? substr($id, 3, 3) . '/' . substr($id, 6, 3) : $id);
                $bodyHtml .= '<li>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . ': ' . number_format($px, $px >= 1000 ? 0 : ($px >= 100 ? 2 : ($px >= 10 ? 3 : 5)), '.', ',') . ' (' . sprintf('%+.2f', $pct) . '%)</li>';
            }
            $bodyHtml .= '</ul>';
        }
        $faqEntities = [];
        foreach ($faqSsr as [$q, $a]) {
            $bodyHtml .= '<h2>' . htmlspecialchars($q, ENT_QUOTES, 'UTF-8') . '</h2><p>' . htmlspecialchars($a, ENT_QUOTES, 'UTF-8') . '</p>';
            $faqEntities[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]];
        }
        $bodyHtml .= '</section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => 'VNEconomics Forex Exchange Simulator',
            'applicationCategory' => 'EducationalApplication',
            'operatingSystem' => 'Web',
            'url' => $baseUrl . $localePrefix . '/mo-phong/san-ngoai-hoi/',
            'description' => $desc,
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
    }
    // 4c6. Sàn Tín chỉ Carbon Mô phỏng (/mo-phong/san-tin-chi-carbon/)
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-tin-chi-carbon') {
        $title = $isZh
            ? '碳信用模拟交易所：越南 VN2025、欧盟 EUA 实时碳价、CBAM 计算器 | VNEconomics'
            : ($isEn
                ? 'Carbon Credit Exchange Simulator: Vietnam VN2025, live EU ETS price, CBAM calculator | VNEconomics'
                : 'Sàn Tín chỉ Carbon Mô phỏng: hạn ngạch VN2025, giá EU ETS thật, máy tính CBAM | VNEconomics');
        $desc = $isZh
            ? '用 VNE 积分练习碳交易：越南河内证券交易所 VN2025 配额、欧盟 EUA 实时价、英国、加州、中国碳价及自愿市场信用（ARR、REDD+、CORSIA、生物炭）；模拟越南火电、钢铁、水泥企业配额履约，计算出口欧盟的 CBAM 成本，并练习注销碳信用。'
            : ($isEn
                ? 'Practise carbon trading with VNE Points: Vietnam’s VN2025 allowance on HNX, the live EU allowance price, UK, California and China carbon prices and voluntary credits (ARR, REDD+, CORSIA, biochar); simulate quota compliance for a Vietnamese power, steel or cement plant, estimate CBAM costs on EU exports and practise retiring credits.'
                : 'Luyện giao dịch carbon bằng VNE Points: hạn ngạch VN2025 trên sàn HNX, giá hạn ngạch châu Âu (EUA) thật, giá carbon Anh, California, Trung Quốc và tín chỉ tự nguyện (ARR, REDD+, CORSIA, biochar); mô phỏng nhà máy nhiệt điện, thép, xi măng tuân thủ hạn ngạch, tính chi phí CBAM khi xuất khẩu sang EU và thực hành khử tín chỉ.');
        $faqSsr = $isZh ? [
            ['碳信用模拟交易所使用真钱吗？', '不使用。您使用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现。欧盟碳价为每分钟更新的实时价格；其他价格为已公布的真实价格，并注明日期和来源。'],
            ['越南已有碳交易平台吗？', '有。试点碳交易平台于 2026 年 6 月 29 日在河内证券交易所（HNX）启动，由越南证券存管结算公司负责存管和结算。110 家火电、钢铁和水泥设施获得 2025–2026 年逾 5.11 亿吨配额。首场交易 VN2025 约 1,200 吨，收盘价 130,000 越南盾/吨。'],
            ['配额与碳信用有何不同？', '配额是政府在总量上限下发放的排放权，不足时必须购买。碳信用证明某项目减少或清除了 1 吨二氧化碳当量；在越南，设施可用合格信用抵消最多 30% 的配额。'],
            ['CBAM 对越南出口企业有何影响？', '自 2026 年起，出口欧盟的钢铁、水泥、铝和化肥须按隐含排放承担 CBAM 证书成本。2026 年仅 2.5% 的排放需购买证书，2034 年逐步升至 100%。在越南实际支付的碳价可以扣除。'],
        ] : ($isEn ? [
            ['Does the carbon exchange simulator use real money?', 'No. You trade with VNE Points (learning points, 1 VNE = VND 1,000 by convention) and cannot deposit or withdraw money. The EU ETS price is live, refreshed every minute; the other prices are real published prices shown with their date and source.'],
            ['Does Vietnam have a carbon exchange?', 'Yes. The pilot carbon exchange opened on 29 June 2026 at the Hanoi Stock Exchange (HNX), with VSDC handling custody and settlement. 110 power, steel and cement facilities received over 511 million tonnes of quota for 2025–2026. The first session traded about 1,200 t of VN2025, closing at VND 130,000 per tonne.'],
            ['How do allowances differ from carbon credits?', 'An allowance is a government-issued right to emit under a cap; if you are short you must buy. A credit certifies that a project reduced or removed one tonne of CO2e; in Vietnam facilities may use eligible credits for up to 30% of their quota.'],
            ['How does CBAM affect Vietnamese exporters?', 'From 2026, steel, cement, aluminium and fertiliser exported to the EU carry a CBAM certificate cost based on embedded emissions. In 2026 only 2.5% of those emissions need certificates, rising to 100% in 2034. Carbon prices actually paid in Vietnam are deducted.'],
        ] : [
            ['Sàn tín chỉ carbon mô phỏng có dùng tiền thật không?', 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 đồng), không nạp hay rút được tiền thật. Giá EU ETS là giá thật cập nhật mỗi phút; các giá khác là giá thật đã công bố, có ghi ngày và nguồn.'],
            ['Việt Nam đã có sàn giao dịch carbon chưa?', 'Có. Sàn giao dịch carbon thí điểm khai trương ngày 29/06/2026 tại Sở Giao dịch Chứng khoán Hà Nội (HNX), VSDC lưu ký và thanh toán. 110 cơ sở nhiệt điện, thép, xi măng được phân bổ hơn 511 triệu tấn hạn ngạch cho 2025–2026. Phiên đầu khớp khoảng 1.200 tấn mã VN2025, đóng cửa 130.000 đồng/tấn.'],
            ['Hạn ngạch và tín chỉ carbon khác nhau thế nào?', 'Hạn ngạch là quyền phát thải do Nhà nước cấp trong hệ thống có trần; thiếu thì phải mua. Tín chỉ là chứng nhận một dự án đã giảm hoặc hấp thụ 1 tấn CO2e; ở Việt Nam cơ sở được dùng tín chỉ đủ điều kiện để bù trừ tối đa 30% hạn ngạch.'],
            ['CBAM ảnh hưởng gì tới doanh nghiệp xuất khẩu Việt Nam?', 'Từ 2026, thép, xi măng, nhôm, phân bón xuất sang EU phải chịu chi phí chứng chỉ CBAM theo lượng phát thải ẩn. Năm 2026 chỉ 2,5% phát thải phải mua chứng chỉ, tăng dần tới 100% năm 2034. Giá carbon đã thực trả ở Việt Nam được trừ.'],
        ]);
        $bodyHtml = '<section><h1>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p><ul>';
        $co2 = function_exists('vneGetCarbonQuotes') ? vneGetCarbonQuotes(false) : [];
        foreach (($co2['items'] ?? []) as $it) {
            $id = (string)($it['id'] ?? '');
            if (!in_array($id, ['EUA', 'KCCA', 'KRBN'], true)) continue;
            $px = (float)($it['price'] ?? 0);
            $prev = (float)($it['prevClose'] ?? 0);
            $pct = $prev > 0 ? ($px - $prev) / $prev * 100 : 0;
            $label = $id === 'EUA' ? 'EU ETS (EUA, EUR/t)' : ($id === 'KCCA' ? 'KCCA ETF (USD)' : 'KRBN ETF (USD)');
            $bodyHtml .= '<li>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . ': ' . number_format($px, 2, '.', ',') . ' (' . sprintf('%+.2f', $pct) . '%)</li>';
        }
        $refs = [
            ['VN2025 (HNX, 29/06/2026)', '130,000 VND/t'],
            ['UK ETS (11/2026)', '£63.52/t'],
            ['California CCA (18/11/2026)', '$32.88/t'],
            ['China CEA (11/2026)', '¥91.33/t'],
            ...array_map(static fn($c) => ['CBAM ' . $c['quarter'], '€' . number_format((float)$c['eur'], 2) . '/t'], array_slice(vneCbamPrices(), -1)),
            ['CORSIA (18/11/2026)', '$13.00/t'],
        ];
        foreach ($refs as [$k, $v]) {
            $bodyHtml .= '<li>' . htmlspecialchars($k . ': ' . $v, ENT_QUOTES, 'UTF-8') . '</li>';
        }
        $bodyHtml .= '</ul>';
        $faqEntities = [];
        foreach ($faqSsr as [$q, $a]) {
            $bodyHtml .= '<h2>' . htmlspecialchars($q, ENT_QUOTES, 'UTF-8') . '</h2><p>' . htmlspecialchars($a, ENT_QUOTES, 'UTF-8') . '</p>';
            $faqEntities[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]];
        }
        $bodyHtml .= '</section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => 'VNEconomics Carbon Credit Exchange Simulator',
            'applicationCategory' => 'EducationalApplication',
            'operatingSystem' => 'Web',
            'url' => $baseUrl . $localePrefix . '/mo-phong/san-tin-chi-carbon/',
            'description' => $desc,
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
    }
    // 4d. Phòng Thí nghiệm DeFi (/mo-phong/defi-lab/ và /mo-phong/defi-lab/<bài>/).
    // Danh sách bài phải khớp src/features/sim/defi/defiLabContent.ts (tests/defi_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'defi-lab') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escD = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $dfModules = [
            'amm-hoan-doi' => ['AMM và hoán đổi token', 'AMMs and token swaps', 'AMM 与代币兑换', 'Bể x·y = k định giá thế nào, trượt giá và tác động giá, vì sao Curve StableSwap hợp với stablecoin.', 'How an x·y = k pool sets prices, slippage and price impact, and why Curve StableSwap suits stablecoins.', 'x·y = k 资金池如何定价、滑点与价格影响，以及 Curve StableSwap 为何适合稳定币。'],
            'thanh-khoan-lp' => ['Cung cấp thanh khoản: tổn thất tạm thời và Uniswap v3', 'Providing liquidity: impermanent loss and Uniswap v3', '提供流动性：无常损失与 Uniswap v3', 'Phí kiếm được có bù nổi tổn thất tạm thời không? Thanh khoản tập trung v3 tăng phí nhưng tăng rủi ro ra sao.', 'Do fees cover impermanent loss? How concentrated liquidity in v3 boosts fees but also risk.', '手续费能否弥补无常损失？v3 集中流动性如何提高收益也放大风险。'],
            'cho-vay-thanh-ly' => ['Cho vay, lãi suất gấp khúc và thanh lý', 'Lending, kinked rates and liquidation', '借贷、拐点利率与清算', 'Lãi suất theo tỷ lệ sử dụng vốn, Health Factor, giá thanh lý, đòn bẩy vòng lặp và một lần thanh lý thật sự diễn ra.', 'Utilization-based rates, Health Factor, liquidation price, looping leverage and what happens in a liquidation.', '基于资金利用率的利率、健康因子、清算价、循环杠杆，以及一次清算的全过程。'],
            'staking-lai-kep' => ['Staking, vault và lãi kép', 'Staking, vaults and compounding', '质押、金库与复利', 'APR khác APY thế nào, phí gas ăn mòn lãi kép ra sao. Thử stake bằng điểm VNE hoặc ví testnet 0 đồng.', 'APR versus APY and how gas eats into compounding. Try staking with VNE points or a free testnet wallet.', 'APR 与 APY 的区别，以及 Gas 如何侵蚀复利。可用 VNE 积分或免费测试网钱包体验质押。'],
            'khung-hoang-defi' => ['Kiểm tra sức chịu đựng: 5 cú sốc có thật', 'Stress test: 5 real crises', '压力测试：5 次真实危机', 'Phát lại Black Thursday, Terra, Celsius, FTX và USDC mất chốt lên danh mục của bạn: bị thanh lý lúc nào, mất bao nhiêu.', 'Replay Black Thursday, Terra, Celsius, FTX and the USDC depeg on your portfolio: when you get liquidated and what you lose.', '把黑色星期四、Terra、Celsius、FTX 和 USDC 脱锚重放到你的组合上：何时被清算、损失多少。'],
            'mev-flash-loan' => ['MEV sandwich và flash loan', 'MEV sandwiches and flash loans', 'MEV 三明治攻击与闪电贷', 'Bot kẹp lệnh của bạn kiếm lời thế nào và cách phòng. Vay nhanh không thế chấp để kinh doanh chênh lệch giá trong một giao dịch.', 'How bots sandwich your trade and how to avoid it. Borrow with no collateral to arbitrage two DEXs in one transaction.', '机器人如何夹击你的交易以及如何防范。无抵押闪电贷在一笔交易内完成两个 DEX 的套利。'],
        ];
        $dfFaq = [
            ['DeFi là gì, khác ngân hàng ở đâu?', 'What is DeFi and how is it different from a bank?', '什么是 DeFi，与银行有何不同？', 'DeFi (tài chính phi tập trung) là các dịch vụ đổi tiền, cho vay, gửi tiết kiệm chạy bằng hợp đồng thông minh trên blockchain. Luật nằm trong mã, ai cũng kiểm tra được, giao dịch 24/7. Đổi lại, không có bảo hiểm tiền gửi và lỗi mã hoặc cú sốc thị trường có thể làm mất tiền rất nhanh.', 'DeFi (decentralized finance) means swapping, lending and saving through smart contracts on a blockchain. The rules live in code anyone can audit, and it runs 24/7. In exchange there is no deposit insurance, and bugs or market shocks can wipe out money very quickly.', 'DeFi（去中心化金融）指通过区块链上的智能合约进行兑换、借贷和储蓄。规则写在任何人都能审计的代码里，全天候运行。代价是没有存款保险，代码漏洞或市场冲击可能迅速造成损失。'],
            ['Tổn thất tạm thời (impermanent loss) là gì?', 'What is impermanent loss?', '什么是无常损失？', 'Là phần thiệt so với việc cứ giữ nguyên hai token, xuất hiện khi giá hai token lệch nhau. Với bể 50/50, giá lệch 2 lần mất khoảng 5,7%, lệch 4 lần mất 20%.', 'It is the shortfall versus simply holding both tokens, caused when their prices diverge. In a 50/50 pool a 2x divergence costs about 5.7% and a 4x divergence 20%.', '指相较于单纯持有两种代币所少赚的部分，源于两者价格背离。50/50 池中价格背离 2 倍约损失 5.7%，背离 4 倍损失 20%。'],
            ['Health Factor là gì và nên giữ ở mức nào?', 'What is the Health Factor and what level is safe?', '什么是健康因子，保持多少比较安全？', 'Health Factor = giá trị thế chấp × ngưỡng thanh lý ÷ nợ. Dưới 1 là bị thanh lý. Nhiều người dùng giữ HF từ 1,5 đến 2 trở lên; HF 2 chịu được giá thế chấp giảm khoảng 50%.', 'Health Factor = collateral value × liquidation threshold ÷ debt. Below 1 you are liquidated. Many users keep HF at 1.5 to 2 or more; an HF of 2 survives roughly a 50% drop in collateral price.', '健康因子 = 抵押品价值 × 清算阈值 ÷ 债务。低于 1 即被清算。很多用户把 HF 保持在 1.5 到 2 以上；HF 为 2 可承受抵押品价格下跌约 50%。'],
            ['MEV là gì, có ảnh hưởng tới người dùng thường không?', 'What is MEV and does it affect ordinary users?', '什么是 MEV，会影响普通用户吗？', 'MEV là lợi nhuận mà người sắp xếp giao dịch trong khối có thể lấy, ví dụ chen lệnh trước và sau lệnh của bạn (sandwich). Cách phòng: đặt trượt giá chặt, chia nhỏ lệnh, dùng kênh gửi riêng (private RPC).', 'MEV is the profit available to whoever orders transactions in a block, for example by placing orders right before and after yours (a sandwich). Defences: tight slippage, smaller orders and a private RPC.', 'MEV 是区块内交易排序者能获取的利润，例如在你的订单前后插单（三明治）。防范方法：收紧滑点、拆单、使用私有 RPC。'],
        ];
        $dfBase = $baseUrl . $localePrefix . '/mo-phong/defi-lab/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Thí nghiệm DeFi', 'DeFi Lab', 'DeFi 实验室');
        $listHtml = '<ol>';
        foreach ($dfModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escD($dfBase . $slug . '/') . '">' . $escD($t[$li]) . '</a>: ' . $escD($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($dfModules[$modSlug])) {
            $t = $dfModules[$modSlug];
            $idx = array_search($modSlug, array_keys($dfModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Thí nghiệm DeFi | VNEconomics', 'lesson ' . $idx . ' DeFi Lab | VNEconomics', '第 ' . $idx . ' 课 DeFi 实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Mô phỏng tương tác với dữ liệu thật, có câu hỏi kiểm tra, miễn phí.', 'Interactive simulation with real data and a quick check, free.', '使用真实数据的互动模拟，附测验，免费。');
            $bodyHtml = '<section><h1>' . $escD($t[$li]) . '</h1><p>' . $escD($desc) . '</p><h2>' . $escD($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escD($dfBase) . '">' . $escD('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $dfBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $dfBase],
            ];
        } else {
            $title = $L('Phòng Thí nghiệm DeFi: AMM, Uniswap v3, cho vay Aave, thanh lý, khủng hoảng, MEV | VNEconomics', 'DeFi Lab: AMMs, Uniswap v3, Aave lending, liquidation, crises and MEV | VNEconomics', 'DeFi 实验室：AMM、Uniswap v3、Aave 借贷、清算、危机与 MEV | VNEconomics');
            $desc = $L(
                '6 bài thực hành DeFi trên trình duyệt: AMM x·y=k và Curve StableSwap, tổn thất tạm thời và Uniswap v3, lãi suất gấp khúc và thanh lý Aave, staking và lãi kép, phát lại Black Thursday, Terra, Celsius, FTX, USDC, MEV sandwich và flash loan. Dữ liệu Binance và DefiLlama.',
                '6 hands-on DeFi lessons in your browser: x·y=k AMMs and Curve StableSwap, impermanent loss and Uniswap v3, kinked rates and Aave liquidation, staking and compounding, replays of Black Thursday, Terra, Celsius, FTX and USDC, MEV sandwiches and flash loans. Binance and DefiLlama data.',
                '6 个浏览器内 DeFi 实验：x·y=k AMM 与 Curve StableSwap、无常损失与 Uniswap v3、拐点利率与 Aave 清算、质押与复利、重放黑色星期四、Terra、Celsius、FTX 与 USDC 事件、MEV 三明治与闪电贷。数据来自 Binance 和 DefiLlama。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($dfFaq as $f) {
                $faqHtml .= '<h3>' . $escD($f[$li]) . '</h3><p>' . $escD($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escD($courseName) . '</h1><p>' . $escD($desc) . '</p><h2>' . $escD($L('Lộ trình 6 bài', 'The 6-lesson path', '6 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escD($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $dfBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d-tn. Testnet Swap (/mo-phong/testnet-swap/ và /mo-phong/testnet-swap/<bài>/).
    // Danh sách bài phải khớp src/features/sim/testnet/tnContent.ts (tests/testnet_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'testnet-swap') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escT = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $tnModules = [
            'vi-khoa-dia-chi' => ['Ví, khóa và địa chỉ: vì sao sai một ký tự là mất tiền', 'Wallets, keys and addresses: why one wrong character costs you', '钱包、密钥与地址：为什么错一个字符就会丢钱', 'Tạo khóa thử ngay trên trình duyệt, xem khóa công khai băm ra địa chỉ, để mã kiểm EIP-55 bắt lỗi gõ và thử nhận ra địa chỉ giả trong lịch sử ví.', 'Create a throwaway key in your browser, watch the public key hash into an address, let the EIP-55 checksum catch typos and try to spot a fake address in a wallet history.', '在浏览器中生成一次性密钥，观察公钥如何哈希成地址，用 EIP-55 校验捕捉输入错误，并尝试识别钱包历史中的假地址。'],
            'mang-thu-va-faucet' => ['Mạng thử, chain ID và vòi nước: nhận token miễn phí đúng chỗ', 'Testnets, chain IDs and faucets: get free tokens the right way', '测试网、链 ID 与水龙头：正确领取免费代币', 'So sánh 6 mạng thử đang chạy bằng số liệu trực tiếp, chọn vòi nước hợp điều kiện của bạn, và luyện phản xạ phân biệt mạng thử với mạng tiền thật.', 'Compare 6 running testnets with live figures, pick a faucet that fits your situation, and train yourself to tell testnets from real-money networks.', '用实时数据比较 6 个运行中的测试网，挑选符合你条件的水龙头，并练习区分测试网与真钱网络。'],
            'giai-phau-giao-dich' => ['Giải phẫu một giao dịch thật và chữ ký của nó', 'Anatomy of a real transaction and its signature', '解剖一笔真实交易及其签名', 'Dán txHash bất kỳ hoặc lấy giao dịch vừa xảy ra để soi từng trường. Sau đó tự ký một giao dịch, sửa một con số và xem chữ ký tố cáo ra sao.', 'Paste any txHash or grab one that just happened and inspect every field. Then sign a transaction yourself, change one number and see how the signature gives it away.', '粘贴任意 txHash 或抓取刚发生的交易，逐个字段查看。然后亲自签署一笔交易，改动一个数字，看签名如何揭穿它。'],
            'phi-gas-eip-1559' => ['Phí gas và EIP-1559: đặt phí sao cho không kẹt, không phí', 'Gas and EIP-1559: set a fee that neither sticks nor overpays', 'Gas 与 EIP-1559：费用如何设置才不卡单也不浪费', 'Kéo độ đầy của khối để thấy phí cơ sở leo thang, đặt phí tối đa và tiền boa rồi xem giao dịch được nhận hay bị kẹt, phần nào bị đốt, phần nào hoàn lại.', 'Drag block fullness to see the base fee climb, set a max fee and tip, then see whether the transaction lands or sticks, what is burned and what comes back.', '拖动区块占用率，观察基础费上升；设置最高费用与小费，看交易是被打包还是卡住，多少被销毁、多少退回。'],
            'chu-ky-phe-duyet-lua-dao' => ['Ký hay từ chối: phê duyệt vô hạn và 8 yêu cầu ký', 'Sign or reject: unlimited approvals and 8 wallet requests', '签还是拒：无限授权与8 个钱包请求', 'Giải mã dữ liệu giao dịch để đọc được approve, permit, setApprovalForAll đang xin gì. Sau đó bước vào đấu trường 8 cửa sổ ví và quyết định ký hay từ chối.', 'Decode transaction data to read what approve, permit and setApprovalForAll really ask for. Then enter an arena of 8 wallet pop-ups and decide whether to sign.', '解码交易数据，读懂 approve、permit、setApprovalForAll 究竟在索要什么。然后进入 8 个钱包弹窗的竞技场，决定签还是拒。'],
            'hoan-doi-xuyen-chuoi-htlc' => ['Hoán đổi xuyên chuỗi: HTLC và cầu nối', 'Cross-chain swaps: HTLCs and bridges', '跨链兑换：HTLC 与跨链桥', 'Hai người không tin nhau đổi ETH lấy ADA thế nào mà không cần trung gian? Chỉnh thời hạn khóa, cho một bên bỏ chạy và tìm ra cấu hình khiến một người mất trắng.', 'How can two strangers swap ETH for ADA without a middleman? Tune the timelocks, let one side walk away and find the setting that leaves someone with nothing.', '两个互不信任的人如何在没有中介的情况下用 ETH 换 ADA？调整时间锁，让一方逃跑，找出会让某人血本无归的设置。'],
        ];
        $tnFaq = [
            ['Đổi token testnet lấy VNE Points có mất tiền không?', 'Does swapping testnet tokens for VNE Points cost money?', '用测试网代币兑换 VNE 积分要花钱吗？', 'Không. Token thử được phát miễn phí ở vòi nước và không có giá trị. VNE Points là điểm học tập, không đổi ra tiền. Chỉ gửi trên mạng thử, tuyệt đối không gửi ETH, POL, BNB hay ADA thật vào địa chỉ nhận.', 'No. Test tokens are free from faucets and have no value. VNE Points are learning points and cannot be cashed out. Send on testnets only, never real ETH, POL, BNB or ADA.', '不用。测试代币由水龙头免费发放，没有价值。VNE 积分是学习积分，不能兑现。只在测试网发送，切勿发送真实的 ETH、POL、BNB 或 ADA。'],
            ['Vì sao số tiền phải gửi lại lẻ như 0.001000482913?', 'Why is the amount so odd, like 0.001000482913?', '为什么金额这么零碎，例如 0.001000482913？', 'Sáu chữ số cuối là mã riêng của tài khoản bạn. Ai cũng xem được giao dịch trên blockchain, nên mã này giúp máy chủ biết chính bạn đã gửi. Gửi số tròn thì giao dịch vẫn thành công trên mạng nhưng trang không cộng điểm được.', 'The last six digits are your account’s personal code. Anyone can see transactions on a blockchain, so the code tells the server that you were the sender. A round amount still goes through on-chain, but the page cannot credit it.', '最后六位数字是你账户的专属代码。区块链上的交易人人可见，代码让服务器知道确实是你发送的。发送整数金额在链上仍会成功，但本页无法记分。'],
            ['Phải chờ bao lâu mới được cộng điểm?', 'How long until the points arrive?', '多久才能到账？', 'Trang chờ 3 đến 10 xác nhận tùy mạng, thường dưới một phút trên Base, Arbitrum, Polygon, BNB và khoảng một phút trên Sepolia. Cardano Preprod có thể mất vài phút. Bạn đóng trang rồi quay lại vẫn được, tiến trình được giữ trên trình duyệt.', 'The page waits for 3 to 10 confirmations depending on the network: usually under a minute on Base, Arbitrum, Polygon and BNB, about a minute on Sepolia, and a few minutes on Cardano Preprod. You can close the page and return; progress is kept in your browser.', '本页按网络等待 3 至 10 次确认：Base、Arbitrum、Polygon、BNB 通常不到一分钟，Sepolia 约一分钟，Cardano Preprod 可能需要几分钟。可以关闭页面稍后回来，进度保存在浏览器中。'],
            ['Mạng Sepolia có sắp ngừng không?', 'Is Sepolia about to shut down?', 'Sepolia 快要停用了吗？', 'Kế hoạch ban đầu là ngừng vào 30/9/2026, nhưng tới tháng 12/2026 mạng vẫn chạy vì mạng thay thế chưa ra mắt. Đề xuất mới nhất là duy trì tới giữa hoặc cuối năm 2027. Khi có mạng mới, trang sẽ bổ sung.', 'The original plan was to retire it on 30 September 2026, but it is still running in December 2026 because its replacement has not launched. The latest proposal keeps it until mid to late 2027. New networks will be added here when they arrive.', '原计划于 2026 年 9 月 30 日停用，但由于替代网络尚未上线，2026 年 12 月仍在运行。最新提案是维持到 2027 年中后期。新网络上线后本页会补充。'],
            ['Không có ví thì học được không?', 'Can I learn without a wallet?', '没有钱包也能学吗？', 'Được. Cả 6 bài chạy ngay trên trình duyệt, khóa thử được tạo tại chỗ và không gửi đi đâu. Bài 3 cho bạn soi giao dịch thật đang diễn ra mà không cần ví.', 'Yes. All 6 lessons run in the browser, and practice keys are created locally and never sent anywhere. Lesson 3 lets you inspect real transactions as they happen, no wallet needed.', '可以。6 课都在浏览器中运行，练习密钥在本地生成，不会发送到任何地方。第 3 课无需钱包即可查看正在发生的真实交易。'],
        ];
        $tnBase = $baseUrl . $localePrefix . '/mo-phong/testnet-swap/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Testnet Swap', 'Testnet Swap', '测试网兑换');
        $listHtml = '<ol>';
        foreach ($tnModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escT($tnBase . $slug . '/') . '">' . $escT($t[$li]) . '</a>: ' . $escT($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($tnModules[$modSlug])) {
            $t = $tnModules[$modSlug];
            $idx = array_search($modSlug, array_keys($tnModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Testnet Swap | VNEconomics', 'lesson ' . $idx . ' Testnet Swap | VNEconomics', '第 ' . $idx . ' 课 测试网兑换 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Bài thực hành miễn phí trên trình duyệt, có câu hỏi kiểm tra.', 'Free hands-on lesson in your browser with a quick check.', '浏览器内免费动手实验，附测验。');
            $bodyHtml = '<section><h1>' . $escT($t[$li]) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escT($tnBase) . '">' . $escT('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $tnBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $tnBase],
            ];
        } else {
            $title = $L('Testnet Swap: đổi token thử lấy VNE Points, học ví, gas và chống lừa ký | VNEconomics', 'Testnet Swap: trade test tokens for VNE Points and learn wallets, gas and signing scams | VNEconomics', '测试网兑换：用测试代币换 VNE 积分，学习钱包、Gas 与签名防骗 | VNEconomics');
            $desc = $L(
                'Đổi token miễn phí trên Base, Ethereum, Arbitrum Sepolia, Polygon Amoy, BNB Testnet và Cardano Preprod lấy VNE Points, xác minh trực tiếp trên blockchain. Kèm 6 bài thực hành về ví, vòi nước, giao dịch, phí gas, ký an toàn và hoán đổi xuyên chuỗi.',
                'Swap free tokens on Base, Ethereum and Arbitrum Sepolia, Polygon Amoy, BNB Testnet and Cardano Preprod for VNE Points, verified directly on-chain. Includes 6 hands-on lessons on wallets, faucets, transactions, gas, safe signing and cross-chain swaps.',
                '将 Base、Ethereum、Arbitrum Sepolia、Polygon Amoy、BNB 测试网与 Cardano Preprod 上的免费代币兑换为 VNE 积分，直接在区块链上验证。附 6 个动手实验：钱包、水龙头、交易、Gas、安全签名与跨链兑换。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($tnFaq as $f) {
                $faqHtml .= '<h3>' . $escT($f[$li]) . '</h3><p>' . $escT($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escT($courseName) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Lộ trình 6 bài', 'The 6-lesson path', '6 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escT($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $tnBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4w3. Web3 Hub (/web3-hub/ và /web3-hub/<bài>/), trước đây là /cardano-hub/.
    // Danh sách bài phải khớp src/features/web3/hub/hubContent.ts (tests/web3_hub.test.mjs kiểm).
    elseif (($segments[0] ?? '') === 'web3-hub') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escT = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $w3Modules = [
            'chuan-nft-da-chuoi' => ['Một NFT, năm chuẩn: ERC-721, ERC-1155, CIP-25, CIP-68 và Solana Core', 'One NFT, five standards: ERC-721, ERC-1155, CIP-25, CIP-68 and Solana Core', '一个 NFT，五种标准：ERC-721、ERC-1155、CIP-25、CIP-68 与 Solana Core', 'Soạn một NFT rồi xem metadata của nó đổi hình dạng ra sao trên Ethereum, Cardano và Solana, chuẩn nào sửa được sau khi đúc và lỗi nào hay gặp.', 'Write one NFT and watch its metadata change shape across Ethereum, Cardano and Solana, see which standards stay editable after minting and which mistakes are common.', '编写一个 NFT，观察其元数据在 Ethereum、Cardano 与 Solana 上的不同形态，了解哪些标准铸造后仍可修改以及常见错误。'],
            'luu-tru-metadata-ipfs' => ['Ảnh NFT nằm ở đâu: IPFS, Arweave, máy chủ hay trên chuỗi', 'Where the NFT image lives: IPFS, Arweave, a server or on-chain', 'NFT 图片存在哪里：IPFS、Arweave、服务器还是链上', 'Tính mã CID thật của một tệp ngay trên trình duyệt, sửa một ký tự để thấy địa chỉ đổi hẳn, rồi cho công ty phá sản và xem NFT nào còn ảnh.', 'Compute the real CID of a file in your browser, change one character and watch the address change completely, then bankrupt the company and see which NFTs keep their image.', '在浏览器中计算文件的真实 CID，改动一个字符看地址彻底变化，再让公司破产，看哪些 NFT 还留得住图片。'],
            'soi-nft-that' => ['Soi một NFT thật: ai sở hữu, ảnh ở đâu, bản quyền bao nhiêu', 'Inspect a real NFT: who owns it, where the image is, what royalty it asks', '检视真实 NFT：谁拥有、图片在哪、版税多少', 'Đọc trực tiếp hợp đồng của BAYC, Azuki, Nouns, Loot hoặc địa chỉ bạn dán vào, để thấy chủ sở hữu, đường dẫn metadata, tiền bản quyền và những gì hợp đồng không hứa.', 'Read the live contracts of BAYC, Azuki, Nouns, Loot or any address you paste to see the owner, the metadata link, the royalty and what the contract does not promise.', '直接读取 BAYC、Azuki、Nouns、Loot 或你粘贴的合约，查看所有者、元数据链接、版税，以及合约没有承诺的内容。'],
            'cap-van-bang-merkle' => ['Cấp văn bằng cho cả khóa bằng một dấu vân tay', 'Issue diplomas for a whole class with one fingerprint', '用一个指纹为整届学生颁发证书', 'Gom cả danh sách tốt nghiệp vào một gốc Merkle, xác minh từng bằng, thử sửa điểm, và đóng vai kẻ tò mò dò ra điểm của bạn học khi trường quên thêm muối.', 'Fold a graduation list into one Merkle root, verify each diploma, try to change a grade, then play the snoop who recovers a classmate’s GPA because the school forgot to add salt.', '把毕业名单汇成一个 Merkle 根，逐张验证证书，尝试改成绩，再扮演窥探者：学校忘了加盐时如何猜出同学的绩点。'],
            'chung-chi-xac-minh-did' => ['Chứng chỉ xác minh được: chứng minh mà không khai hết', 'Verifiable credentials: prove it without telling everything', '可验证凭证：证明而不全盘托出', 'Tự ký một chứng chỉ số, chọn chỉ tiết lộ điều nhà tuyển dụng cần, rồi thử giả mạo, thu hồi và so với NFT gắn chặt vào ví (ERC-5192).', 'Sign a digital credential yourself, reveal only what an employer needs, then try forging and revoking it and compare it with wallet-bound NFTs (ERC-5192).', '亲手签发一张数字凭证，只披露雇主需要的内容，再尝试伪造与撤销，并与绑定钱包的 NFT（ERC-5192）比较。'],
            'chon-blockchain' => ['Chọn blockchain nào cho dự án: phí, tốc độ, bảo mật, hệ sinh thái', 'Which blockchain for your project: fees, speed, security, ecosystem', '项目该选哪条区块链：费用、速度、安全、生态', 'Phí đúc một NFT tính từ giá gas đang chạy trên 6 mạng, thêm Solana và Cardano. Kéo trọng số theo dự án của bạn để xem bảng xếp hạng đổi ngôi.', 'The cost of minting one NFT from live gas prices on 6 networks, plus Solana and Cardano. Set weights for your own project and watch the ranking change.', '根据 6 个网络的实时 Gas 价格计算铸造一个 NFT 的费用，并加入 Solana 与 Cardano。按你的项目调整权重，看排名如何变化。'],
            'phap-ly-tai-san-so-viet-nam' => ['Pháp lý tài sản số ở Việt Nam: token của bạn thuộc loại nào', 'Digital asset law in Vietnam: which category is your token', '越南数字资产法律：你的代币属于哪一类', 'Phân loại 6 tình huống theo Luật Công nghiệp công nghệ số, xem mốc thí điểm sàn tài sản mã hóa, mức phạt và thuế, kèm chỗ nào các nguồn còn nói khác nhau.', 'Classify 6 cases under the Law on Digital Technology Industry, follow the crypto-exchange pilot, fines and tax, and see where sources still disagree.', '依据《数字技术产业法》为 6 个案例分类，了解加密资产交易所试点、罚款与税收，以及各来源仍有分歧之处。'],
        ];
        $w3Faq = [
            ['Đúc NFT ở đây có mất tiền không?', 'Does minting here cost money?', '在这里铸造 NFT 要花钱吗？', 'Không. Trang chỉ dùng mạng thử, phí gas trả bằng token thử xin miễn phí ở vòi nước. NFT đúc ra cũng không có giá trị mua bán. Nếu ví đang ở mạng chính, nút đúc sẽ yêu cầu chuyển mạng trước.', 'No. The page uses testnets only, and gas is paid with test tokens that faucets give away. The NFTs have no resale value either. If your wallet is on a mainnet, the mint button asks you to switch first.', '不用。本页只使用测试网，Gas 用水龙头免费领取的测试代币支付，铸造出的 NFT 也没有买卖价值。如果钱包处于主网，铸造按钮会要求先切换网络。'],
            ['NFT chứng nhận này có phải bằng cấp do VNEconomics cấp không?', 'Is the certificate NFT a qualification issued by VNEconomics?', '这个证书 NFT 是 VNEconomics 颁发的资质吗？', 'Không. Đây là NFT bạn tự đúc và tự đặt tên để thực hành. Blockchain chứng minh ví nào đã đúc, vào lúc nào, nội dung gì. Nó không chứng minh nội dung đó đúng. Bài 4 và bài 5 giải thích vì sao văn bằng thật cần chữ ký của nơi cấp.', 'No. You mint and name it yourself as practice. The blockchain proves which wallet minted it, when, and with what content. It does not prove the content is true. Lessons 4 and 5 explain why a real diploma needs the issuer’s signature.', '不是。这是你自己铸造、自己命名的练习 NFT。区块链能证明哪个钱包、何时、以什么内容铸造，但不能证明内容属实。第 4、5 课解释为什么真正的证书需要颁发方签名。'],
            ['Tôi có NFT đúc ở trang Cardano Hub cũ, sao giờ báo chưa có trên blockchain?', 'I minted on the old Cardano Hub page. Why does it now say the NFT is not on a blockchain?', '我在旧版 Cardano Hub 铸造过 NFT，为什么现在显示不在区块链上？', 'Bản cũ chỉ lưu bản ghi trong trình duyệt ở phần lớn trường hợp, chưa gửi giao dịch lên mạng. Bản mới chỉ báo thành công khi đọc được NFT trên chuỗi. Bạn có thể đúc lại, vẫn miễn phí.', 'In most cases the old version only saved a record in your browser and never sent a transaction. The new version reports success only after it reads the NFT from the chain. You can mint again, still free.', '旧版在大多数情况下只在浏览器中保存记录，并未向网络发送交易。新版只有从链上读到 NFT 后才显示成功。你可以重新铸造，依然免费。'],
            ['Đúc loại bằng chứng tài liệu thì tệp của tôi có bị gửi đi không?', 'If I mint a document proof, is my file uploaded?', '铸造文件证明时，我的文件会被上传吗？', 'Không. Trình duyệt tính mã SHA-256 của tệp ngay trên máy bạn và chỉ ghi mã đó lên chuỗi. Sau này ai có đúng tệp gốc thì tính lại được cùng mã, còn từ mã không suy ngược ra nội dung. Tên bạn đặt cho NFT thì công khai, nên đừng ghi thông tin riêng tư.', 'No. Your browser computes the file’s SHA-256 locally and only that code goes on-chain. Anyone holding the original file can recompute the same code, but nobody can work back from the code to the content. The title you type is public, so keep private details out of it.', '不会。浏览器在你的设备上计算文件的 SHA-256，只把该代码写入链上。日后持有原文件的人能算出同样的代码，但无法由代码反推内容。你填写的标题是公开的，请勿写入隐私信息。'],
            ['Không có ví thì dùng trang này được không?', 'Can I use this page without a wallet?', '没有钱包能使用本页吗？', 'Được. Cả 7 bài chạy trên trình duyệt và không cần ví. Ví chỉ cần khi bạn muốn đúc NFT. Bài Ví, khóa và địa chỉ ở trang Testnet Swap hướng dẫn từ đầu.', 'Yes. All 7 lessons run in the browser with no wallet. You only need one to mint. The wallets, keys and addresses lesson on the Testnet Swap page starts from zero.', '可以。7 课都在浏览器中运行，无需钱包，只有铸造 NFT 时才需要。测试网兑换页的「钱包、密钥与地址」一课从零讲起。'],
        ];
        $w3Base = $baseUrl . $localePrefix . '/web3-hub/';
        $modSlug = $segments[1] ?? '';
        $courseName = 'Web3 Hub';
        $listHtml = '<ol>';
        foreach ($w3Modules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escT($w3Base . $slug . '/') . '">' . $escT($t[$li]) . '</a>: ' . $escT($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($w3Modules[$modSlug])) {
            $t = $w3Modules[$modSlug];
            $idx = array_search($modSlug, array_keys($w3Modules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Web3 Hub | VNEconomics', 'lesson ' . $idx . ' Web3 Hub | VNEconomics', '第 ' . $idx . ' 课 Web3 Hub | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Bài thực hành miễn phí trên trình duyệt, có câu hỏi kiểm tra.', 'Free hands-on lesson in your browser with a quick check.', '浏览器内免费动手实验，附测验。');
            $bodyHtml = '<section><h1>' . $escT($t[$li]) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Các bài trong Web3 Hub', 'Lessons in Web3 Hub', 'Web3 Hub 课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escT($w3Base) . '">' . $escT('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $w3Base . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $w3Base],
            ];
        } else {
            $title = $L('Web3 Hub: đúc NFT thật trên mạng thử, ví đa chuỗi và 7 bài thực hành | VNEconomics', 'Web3 Hub: mint real testnet NFTs, multi-chain wallets and 7 hands-on lessons | VNEconomics', 'Web3 Hub：在测试网铸造真实 NFT、多链钱包与 7 个动手实验 | VNEconomics');
            $desc = $L('Đúc hộ chiếu số, chứng nhận tự học hoặc bằng chứng tài liệu thành NFT thật trên Ethereum Sepolia và Cardano Preprod, miễn phí và ai cũng kiểm được. Kèm 7 bài về chuẩn NFT, IPFS, văn bằng số, chứng chỉ xác minh được, chọn blockchain và pháp lý tài sản số Việt Nam.', 'Mint a digital passport, a self-study certificate or a document proof as a real NFT on Ethereum Sepolia or Cardano Preprod, free and checkable by anyone. Includes 7 lessons on NFT standards, IPFS, digital diplomas, verifiable credentials, choosing a blockchain and Vietnamese digital asset law.', '在 Ethereum Sepolia 与 Cardano Preprod 上把数字通行证、自学证书或文件证明铸造成真实 NFT，免费且人人可验证。附 7 个实验：NFT 标准、IPFS、数字证书、可验证凭证、区块链选型与越南数字资产法律。');
            $faqHtml = '';
            $faqEntities = [];
            foreach ($w3Faq as $f) {
                $faqHtml .= '<h3>' . $escT($f[$li]) . '</h3><p>' . $escT($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escT($courseName) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Lộ trình 7 bài', 'The 7-lesson path', '7 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escT($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $w3Base,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d2. Phòng Thí nghiệm DAO & DRep (/mo-phong/dao-drep/ và /mo-phong/dao-drep/<bài>/).
    // Danh sách bài phải khớp src/features/sim/dao/daoContent.ts (tests/dao_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'dao-drep') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escG = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $gvModules = [
            'dao-va-luat-bieu-quyet' => ['DAO và các luật biểu quyết', 'DAOs and voting rules', 'DAO 与投票规则', 'Cùng một cuộc bỏ phiếu nhưng đổi luật (theo token, một người một phiếu, bậc hai) là đổi kết quả. Đo độ tập trung bằng Gini và hệ số Nakamoto.', 'Same vote, different rule (token-weighted, one person one vote, quadratic), different outcome. Measure concentration with Gini and the Nakamoto coefficient.', '同一场投票，换一种规则（按代币、一人一票、二次方投票）结果就不同。用基尼系数和中本聪系数衡量集中度。'],
            'uy-quyen-drep' => ['Ủy quyền và DRep', 'Delegation and DReps', '委托与 DRep', 'Người giữ ADA ủy quyền phiếu cho Đại diện (DRep) mà không mất quyền sở hữu. Thử chọn DRep, Always Abstain, Always No Confidence và xem DRep "ngủ quên" bị loại ra sao.', 'ADA holders delegate their vote to a representative (DRep) without giving up custody. Pick DReps, try Always Abstain and Always No Confidence, and see how dormant DReps drop out.', 'ADA 持有者把投票权委托给代表（DRep），而无需交出资产。选择 DRep，试试“始终弃权”和“始终不信任”，看看不活跃的 DRep 如何被排除。'],
            'ba-co-quan-cip-1694' => ['Ba cơ quan và ngưỡng phê chuẩn CIP-1694', 'Three bodies and CIP-1694 thresholds', '三方机构与 CIP-1694 批准门槛', 'DRep, nhà vận hành pool (SPO) và Ủy ban Hiến pháp cùng kiểm soát 7 loại hành động. Bộ kiểm phiếu đúng luật: phiếu trắng, người không bỏ phiếu và DRep mặc định được tính thế nào.', 'DReps, stake pool operators (SPOs) and the Constitutional Committee jointly control 7 action types. A rule-exact tally: how abstentions, non-voters and the default DReps are counted.', 'DRep、权益池运营者（SPO）与宪法委员会共同把关 7 类治理行动。按规则精确计票：弃权、未投票者和默认 DRep 如何计算。'],
            'vong-doi-de-xuat' => ['Vòng đời một đề xuất: cọc, epoch, ban hành', 'Life of a proposal: deposit, epochs, enactment', '提案的生命周期：押金、纪元与生效', 'Cọc 100.000 ADA, 6 epoch để bỏ phiếu, phê chuẩn ở ranh giới epoch, ban hành epoch sau. Thứ tự ưu tiên, hành động trì hoãn và hai đề xuất tranh nhau một "hành động trước".', 'A 100,000 ADA deposit, 6 epochs to vote, ratification at the epoch boundary, enactment one epoch later. Priority order, delaying actions and two proposals racing for the same previous action.', '10 万 ADA 押金、6 个纪元投票期、在纪元边界批准、下一纪元生效。优先顺序、延迟类行动，以及两个提案争夺同一“前序行动”。'],
            'ngan-kho-ngan-sach' => ['Ngân khố và ngân sách cộng đồng', 'Treasury and the community budget', '国库与社区预算', 'Tiền vào ngân khố từ đâu (ρ, τ, phí giao dịch), dự phóng nhiều năm, và tự phân bổ ngân sách trong Giới hạn Thay đổi Ròng như một DRep thật.', 'Where treasury money comes from (ρ, τ, fees), a multi-year projection, and allocating a budget within the Net Change Limit like a real DRep.', '国库资金从哪里来（ρ、τ、交易费）、多年预测，并像真正的 DRep 一样在净变动上限内分配预算。'],
            'tan-cong-quan-tri' => ['Tấn công quản trị và cách phòng thủ', 'Governance attacks and defences', '治理攻击与防御', 'Beanstalk mất 182 triệu USD vì một khoản vay chớp nhoáng. Tính chi phí chiếm đa số của một DAO và xem ảnh chụp số dư, khóa thời gian, Ủy ban Hiến pháp chặn được gì.', 'Beanstalk lost $182M to a single flash loan. Compute what it costs to capture a DAO and see what balance snapshots, timelocks and a Constitutional Committee stop.', 'Beanstalk 因一笔闪电贷损失 1.82 亿美元。计算控制一个 DAO 的成本，看看余额快照、时间锁和宪法委员会能挡住什么。'],
            'nghi-truong-mo-phong' => ['Nghị trường mô phỏng: bỏ phiếu và đệ trình', 'Simulated parliament: vote and propose', '模拟议会：投票与提案', 'Đóng vai DRep: đọc đề xuất, bỏ phiếu Có / Không / Trắng kèm lý do CIP-100, đệ trình hành động mới. Ghi nhận bằng giao dịch testnet 0 đồng và nhận điểm VNE.', 'Play a DRep: read proposals, vote Yes / No / Abstain with a CIP-100 rationale and submit new actions. Each one is recorded with a free testnet transaction and earns VNE points.', '扮演 DRep：阅读提案，附 CIP-100 理由投赞成/反对/弃权，并提交新行动。每次操作都以免费测试网交易记录，并获得 VNE 积分。'],
        ];
        $gvFaq = [
            ['DAO là gì?', 'What is a DAO?', '什么是 DAO？', 'DAO (tổ chức tự trị phi tập trung) là một nhóm ra quyết định bằng bỏ phiếu trên blockchain thay vì ban giám đốc. Luật nằm trong hợp đồng thông minh hoặc trong giao thức, kết quả công khai và có thể tự thực thi, ví dụ chi tiền từ ngân khố.', 'A DAO (decentralized autonomous organization) is a group that decides by voting on a blockchain instead of a board. Rules live in smart contracts or the protocol, results are public and can execute themselves, such as paying out from a treasury.', 'DAO（去中心化自治组织）是在区块链上投票决策、而非由董事会决策的群体。规则写在智能合约或协议中，结果公开且可自动执行，例如从国库拨款。'],
            ['DRep là ai, ai cũng làm DRep được không?', 'Who are DReps, and can anyone become one?', 'DRep 是谁？任何人都能成为 DRep 吗？', 'DRep (Delegated Representative) là đại diện được người giữ ADA ủy quyền bỏ phiếu quản trị Cardano. Ai cũng đăng ký được với khoản cọc 500 ADA (trả lại khi hủy đăng ký) và nên công bố hồ sơ, quan điểm theo CIP-119.', 'A DRep (Delegated Representative) votes on Cardano governance on behalf of ADA holders who delegate to them. Anyone can register with a 500 ADA deposit (refunded on retirement) and should publish a profile and positions under CIP-119.', 'DRep（委托代表）代表委托他们的 ADA 持有者参与 Cardano 治理投票。任何人都可缴纳 500 ADA 押金（注销时退还）注册，并应按 CIP-119 公布个人资料与立场。'],
            ['Ủy quyền có mất ADA hay ảnh hưởng phần thưởng staking không?', 'Does delegating cost ADA or affect staking rewards?', '委托会损失 ADA 或影响质押奖励吗？', 'Không. ADA vẫn ở trong ví, tiêu được bất cứ lúc nào. Ủy quyền cho DRep tách biệt với ủy quyền stake pool; từ kỷ nguyên Conway, ví phải ủy quyền cho một DRep (hoặc Always Abstain / Always No Confidence) mới rút được phần thưởng staking.', 'No. ADA stays in your wallet and can be spent at any time. DRep delegation is separate from stake pool delegation; since the Conway era, a wallet must delegate to a DRep (or Always Abstain / Always No Confidence) to withdraw staking rewards.', '不会。ADA 仍在你的钱包中，可随时使用。DRep 委托与权益池委托相互独立；自 Conway 纪元起，钱包须委托给某个 DRep（或“始终弃权”/“始终不信任”）才能提取质押奖励。'],
            ['Số liệu trong trang lấy từ đâu?', 'Where does the data on this page come from?', '页面数据来自哪里？', 'Đề xuất, kết quả bỏ phiếu, DRep và ngân khố Cardano lấy từ Koios (API công khai đọc trực tiếp sổ cái mainnet); bỏ phiếu của các DAO Ethereum lấy từ Snapshot. Máy chủ VNEconomics đệm 10 phút. Khi nguồn lỗi, trang hiện số liệu đã kiểm chứng gần nhất và ghi rõ ngày.', 'Cardano proposals, vote tallies, DReps and treasury come from Koios (a public API reading the mainnet ledger); Ethereum DAO votes come from Snapshot. The VNEconomics server caches for 10 minutes. If a source fails, the page shows the last verified figures with their date.', 'Cardano 提案、计票、DRep 与国库数据来自 Koios（直接读取主网账本的公共 API）；以太坊 DAO 投票来自 Snapshot。VNEconomics 服务器缓存 10 分钟。数据源故障时，页面显示最近一次核实的数据并注明日期。'],
            ['Bỏ phiếu trong Nghị trường mô phỏng có ảnh hưởng tới Cardano thật không?', 'Do votes in the simulated parliament affect the real Cardano?', '模拟议会中的投票会影响真实的 Cardano 吗？', 'Không. Lá phiếu được ghi bằng một giao dịch trên testnet (Base Sepolia hoặc Cardano Preprod), token không có giá trị. Muốn bỏ phiếu thật, hãy ủy quyền cho một DRep hoặc tự đăng ký DRep bằng ví Cardano mainnet.', 'No. Votes are recorded with a testnet transaction (Base Sepolia or Cardano Preprod) whose tokens have no value. To vote for real, delegate to a DRep or register as one with a Cardano mainnet wallet.', '不会。投票通过测试网（Base Sepolia 或 Cardano Preprod）交易记录，代币没有价值。若要真实投票，请委托给 DRep 或用 Cardano 主网钱包注册成为 DRep。'],
        ];
        $gvBase = $baseUrl . $localePrefix . '/mo-phong/dao-drep/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Thí nghiệm DAO & DRep', 'DAO & DRep Lab', 'DAO 与 DRep 实验室');
        $listHtml = '<ol>';
        foreach ($gvModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escG($gvBase . $slug . '/') . '">' . $escG($t[$li]) . '</a>: ' . $escG($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($gvModules[$modSlug])) {
            $t = $gvModules[$modSlug];
            $idx = array_search($modSlug, array_keys($gvModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Thí nghiệm DAO & DRep | VNEconomics', 'lesson ' . $idx . ' DAO & DRep Lab | VNEconomics', '第 ' . $idx . ' 课 DAO 与 DRep 实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Mô phỏng tương tác với dữ liệu quản trị thật, có câu hỏi kiểm tra, miễn phí.', 'Interactive simulation with real governance data and a quick check, free.', '使用真实治理数据的互动模拟，附测验，免费。');
            $bodyHtml = '<section><h1>' . $escG($t[$li]) . '</h1><p>' . $escG($desc) . '</p><h2>' . $escG($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escG($gvBase) . '">' . $escG('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $gvBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $gvBase],
            ];
        } else {
            $title = $L('Phòng Thí nghiệm DAO & DRep: quản trị Cardano CIP-1694, ủy quyền DRep, ngân khố, bỏ phiếu DAO | VNEconomics', 'DAO & DRep Lab: Cardano CIP-1694 governance, DRep delegation, treasury and DAO voting | VNEconomics', 'DAO 与 DRep 实验室：Cardano CIP-1694 治理、DRep 委托、国库与 DAO 投票 | VNEconomics');
            $desc = $L(
                '7 bài thực hành quản trị phi tập trung: luật biểu quyết DAO (theo token, một người một phiếu, bậc hai), ủy quyền DRep, ba cơ quan và ngưỡng CIP-1694, vòng đời đề xuất, ngân khố Cardano, tấn công quản trị Beanstalk, nghị trường mô phỏng. Số liệu Koios và Snapshot.',
                '7 hands-on decentralized governance lessons: DAO voting rules (token, one person one vote, quadratic), DRep delegation, the three bodies and CIP-1694 thresholds, proposal lifecycle, the Cardano treasury, the Beanstalk governance attack, and a simulated parliament. Koios and Snapshot data.',
                '7 个去中心化治理动手实验：DAO 投票规则（按代币、一人一票、二次方）、DRep 委托、三方机构与 CIP-1694 门槛、提案生命周期、Cardano 国库、Beanstalk 治理攻击与模拟议会。数据来自 Koios 和 Snapshot。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($gvFaq as $f) {
                $faqHtml .= '<h3>' . $escG($f[$li]) . '</h3><p>' . $escG($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escG($courseName) . '</h1><p>' . $escG($desc) . '</p><h2>' . $escG($L('Lộ trình 7 bài', 'The 7-lesson path', '7 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escG($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $gvBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d3. Phòng Định lượng & Danh mục Vĩ mô (/mo-phong/san-vi-mo/ và /mo-phong/san-vi-mo/<bài>/).
    // Danh sách bài phải khớp src/features/sim/macro/macroContent.ts (tests/macro_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'san-vi-mo') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escM = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $mlModules = [
            'loi-suat-rui-ro-tuong-quan' => ['Lợi suất, rủi ro và tương quan thật', 'Real returns, risk and correlation', '真实收益、风险与相关性', '6 kênh đầu tư của người Việt qua dữ liệu thật: tăng bao nhiêu mỗi năm, dao động mạnh cỡ nào, từng sụt sâu nhất bao nhiêu và đi cùng chiều hay ngược chiều nhau.', 'Six asset classes open to Vietnamese investors, on real data: yearly growth, volatility, worst drawdown and whether they move together.', '用真实数据看越南投资者的 6 类资产：年均涨幅、波动幅度、最大回撤，以及彼此同涨同跌还是此消彼长。'],
            'bien-hieu-qua-markowitz' => ['Biên hiệu quả Markowitz và tỷ số Sharpe', 'The Markowitz efficient frontier and the Sharpe ratio', '马科维茨有效前沿与夏普比率', 'Vì sao đa dạng hóa giảm rủi ro mà không giảm lời; tìm danh mục rủi ro thấp nhất, danh mục Sharpe cao nhất và xem danh mục của bạn nằm ở đâu.', 'Why diversification cuts risk without cutting return; find the minimum-risk and maximum-Sharpe portfolios and see where yours sits.', '为何分散投资能降低风险而不降低收益；找出最小风险组合与最高夏普组合，看看你的组合位于何处。'],
            'ngang-bang-rui-ro-kelly' => ['Ngang bằng rủi ro và tiêu chuẩn Kelly', 'Risk parity and the Kelly criterion', '风险平价与凯利公式', 'Tỷ trọng tiền khác tỷ trọng rủi ro: đo mỗi tài sản gánh bao nhiêu phần rủi ro, dựng danh mục ngang bằng rủi ro và tính mức vốn tối ưu theo Kelly.', 'Money weights are not risk weights: measure how much risk each asset carries, build an equal-risk portfolio and size it with Kelly.', '资金权重不等于风险权重：衡量每类资产承担多少风险，构建风险平价组合，并用凯利公式确定仓位。'],
            'var-cvar-kiem-dinh' => ['VaR, CVaR và kiểm định lại', 'VaR, CVaR and backtesting', 'VaR、CVaR 与回测检验', 'Ba cách tính mức lỗ tối đa ở độ tin cậy 95% và 99% theo chuẩn Basel, rồi kiểm tra mô hình có đánh giá thấp rủi ro không bằng kiểm định Kupiec.', 'Three ways to compute the worst loss at 95% and 99% confidence as in Basel, then test whether the model understates risk with the Kupiec test.', '按巴塞尔标准用三种方法计算 95% 与 99% 置信度下的最大损失，再用 Kupiec 检验判断模型是否低估风险。'],
            'monte-carlo-muc-tieu' => ['Monte Carlo: kế hoạch tích sản và mục tiêu', 'Monte Carlo: saving plans and goals', '蒙特卡洛：储蓄计划与目标', 'Mô phỏng 2.000 tương lai cho kế hoạch góp vốn hằng tháng: dải kết quả xấu, trung bình, tốt, xác suất đạt mục tiêu và tác động của lạm phát.', 'Simulate 2,000 futures for a monthly saving plan: bad, typical and good outcomes, the chance of reaching a goal and the bite of inflation.', '为每月定投计划模拟 2,000 种未来：差、中、好三档结果，达成目标的概率，以及通胀的侵蚀。'],
            'kich-ban-cu-soc-vi-mo' => ['Kiểm tra sức chịu đựng: cú sốc vĩ mô', 'Stress testing: macro shocks', '压力测试：宏观冲击', 'Phát lại COVID-19, năm 2018, năm 2022 lên danh mục của bạn, rồi tự tạo cú sốc lãi suất, tỷ giá, lạm phát bằng mô hình nhân tố.', 'Replay COVID-19, 2018 and 2022 on your portfolio, then build your own rate, currency and inflation shock with a factor model.', '把新冠疫情、2018 年和 2022 年重放到你的组合上，再用因子模型自建利率、汇率与通胀冲击。'],
            'kiem-dinh-tai-can-bang' => ['Kiểm định lại và tái cân bằng', 'Backtesting and rebalancing', '回测与再平衡', 'Chạy danh mục qua lịch sử thật với các quy tắc tái cân bằng khác nhau, so với chỉ gửi tiết kiệm hay chỉ mua VN-Index, có tính phí giao dịch.', 'Run your portfolio through real history under different rebalancing rules and compare it with deposits only or VN-Index only, net of trading costs.', '在真实历史中按不同再平衡规则运行你的组合，并与只存款或只买 VN 指数比较，已扣交易成本。'],
        ];
        $mlFaq = [
            ['Phòng Định lượng & Danh mục Vĩ mô dùng dữ liệu gì?', 'What data does the Quantitative Macro Portfolio Lab use?', '量化宏观投资组合实验室使用哪些数据？', 'Giá cuối tháng thật của VN-Index (VPS), S&P 500, vàng, Bitcoin và tỷ giá USD/VND (Yahoo Finance) từ năm 2014, cùng lãi suất tiết kiệm 12 tháng theo năm. Mọi tài sản quy về đồng Việt Nam. Khi chưa tải được, trang dùng bảng giá cuối năm 2013–2025.', 'Real month-end prices for the VN-Index (VPS), S&P 500, gold, Bitcoin and USD/VND (Yahoo Finance) since 2014, plus the 12-month deposit rate by year. Everything is converted to Vietnamese dong. If loading fails the page falls back to year-end prices for 2013–2025.', '自 2014 年起 VN 指数（VPS）、标普 500、黄金、比特币及美元/越南盾（Yahoo Finance）的真实月末价格，以及各年 12 个月定存利率，全部折合越南盾。若加载失败，页面改用 2013–2025 年的年末价格。'],
            ['Có nên dùng kết quả ở đây để đầu tư thật không?', 'Should I invest real money based on these results?', '可以据此进行真实投资吗？', 'Không. Đây là công cụ học tập: lợi suất quá khứ không bảo đảm tương lai, và mô hình nào cũng có giả định. Hãy dùng để hiểu đánh đổi giữa lời và rủi ro, rồi tham khảo chuyên gia được cấp phép trước khi quyết định.', 'No. It is a learning tool: past returns do not guarantee the future and every model rests on assumptions. Use it to understand the risk–return trade-off and consult a licensed adviser before deciding.', '不可以。这是学习工具：过往收益不代表未来，任何模型都有假设。请用它理解风险与收益的权衡，决策前咨询持牌顾问。'],
            ['Vì sao vàng ở đây khác giá vàng SJC?', 'Why does gold here differ from the SJC price?', '为什么这里的黄金与 SJC 金价不同？', 'Trang dùng giá vàng thế giới quy đổi VND để có chuỗi dài, đều tháng. Vàng miếng SJC còn cộng phần chênh lệch trong nước, có lúc lên tới 15–20 triệu đồng/lượng (2022–2024) rồi thu hẹp. Xem giá SJC từng ngày tại trang Giá vàng.', 'The page uses the world gold price in dong for a long, regular monthly series. SJC bars add a domestic premium that reached 15–20 million dong per tael in 2022–2024 before narrowing. See daily SJC prices on the Gold page.', '本页使用折合越南盾的国际金价，以获得长期、规则的月度序列。SJC 金条另含国内溢价，2022–2024 年曾达每两 1,500–2,000 万越南盾后收窄。每日 SJC 金价见金价页面。'],
            ['Sharpe, VaR, Risk Parity, Kelly học ở đâu thêm?', 'Where can I learn more about Sharpe, VaR, risk parity and Kelly?', '在哪里进一步学习夏普、VaR、风险平价和凯利？', 'Bài gốc: Markowitz (1952) Journal of Finance; Sharpe (1966) Journal of Business; RiskMetrics Technical Document (1996); Kupiec (1995) Journal of Derivatives; Maillard, Roncalli & Teïletche (2010) Journal of Portfolio Management; Kelly (1956) Bell System Technical Journal. Giáo trình CFA Level I–III phần Portfolio Management.', 'Original papers: Markowitz (1952) Journal of Finance; Sharpe (1966) Journal of Business; the RiskMetrics Technical Document (1996); Kupiec (1995) Journal of Derivatives; Maillard, Roncalli & Teïletche (2010) Journal of Portfolio Management; Kelly (1956) Bell System Technical Journal. The CFA Level I–III portfolio management readings.', '原始文献：Markowitz（1952）《金融学杂志》；Sharpe（1966）《商业杂志》；RiskMetrics 技术文档（1996）；Kupiec（1995）《衍生品杂志》；Maillard、Roncalli 与 Teïletche（2010）《投资组合管理杂志》；Kelly（1956）《贝尔系统技术杂志》。以及 CFA 一至三级投资组合管理教材。'],
            ['Danh mục và tiến độ của tôi có được lưu không?', 'Are my portfolio and progress saved?', '我的组合与进度会保存吗？', 'Có, lưu ngay trên trình duyệt của bạn (không gửi lên máy chủ). Danh mục bạn chỉnh ở một bài sẽ dùng chung cho cả 7 bài. Báo cáo kiểm tra sức chịu đựng có thể lưu lại bằng 15 điểm VNE.', 'Yes, in your own browser (nothing is sent to a server). The portfolio you set in one lesson is shared by all seven. Stress-test reports can be saved for 15 VNE points.', '会，保存在你的浏览器中（不上传服务器）。你在任一课设置的组合在全部 7 课中共享。压力测试报告可花 15 VNE 积分保存。'],
        ];
        $mlBase = $baseUrl . $localePrefix . '/mo-phong/san-vi-mo/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Định lượng & Danh mục Vĩ mô', 'Quantitative Macro Portfolio Lab', '量化宏观投资组合实验室');
        $listHtml = '<ol>';
        foreach ($mlModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escM($mlBase . $slug . '/') . '">' . $escM($t[$li]) . '</a>: ' . $escM($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($mlModules[$modSlug])) {
            $t = $mlModules[$modSlug];
            $idx = array_search($modSlug, array_keys($mlModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Định lượng & Danh mục Vĩ mô | VNEconomics', 'lesson ' . $idx . ' Quantitative Macro Portfolio Lab | VNEconomics', '第 ' . $idx . ' 课 量化宏观投资组合实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Mô phỏng tương tác với dữ liệu thật của VN-Index, vàng, Bitcoin, USD, tiết kiệm, miễn phí.', 'Interactive simulation on real VN-Index, gold, Bitcoin, USD and deposit data, free.', '基于 VN 指数、黄金、比特币、美元与存款真实数据的互动模拟，免费。');
            $bodyHtml = '<section><h1>' . $escM($t[$li]) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escM($mlBase) . '">' . $escM('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $mlBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $mlBase],
            ];
        } else {
            $title = $L('Phòng Định lượng & Danh mục Vĩ mô: Markowitz, Risk Parity, VaR, Monte Carlo với dữ liệu thật | VNEconomics', 'Quantitative Macro Portfolio Lab: Markowitz, risk parity, VaR and Monte Carlo on real data | VNEconomics', '量化宏观投资组合实验室：用真实数据学马科维茨、风险平价、VaR 与蒙特卡洛 | VNEconomics');
            $desc = $L(
                '7 bài thực hành quản lý danh mục trên dữ liệu thật của VN-Index, S&P 500, vàng, Bitcoin, USD và tiết kiệm quy về VND: biên hiệu quả Markowitz, Sharpe, ngang bằng rủi ro, Kelly, VaR và kiểm định Kupiec, Monte Carlo tích sản, phát lại COVID-19 và năm 2022, kiểm định lại và tái cân bằng.',
                '7 hands-on portfolio lessons on real VN-Index, S&P 500, gold, Bitcoin, USD and deposit data in VND: the Markowitz frontier, Sharpe, risk parity, Kelly, VaR with the Kupiec test, Monte Carlo saving plans, COVID-19 and 2022 replays, backtesting and rebalancing.',
                '7 个基于真实数据的投资组合实验（VN 指数、标普 500、黄金、比特币、美元与存款，折合越南盾）：马科维茨有效前沿、夏普比率、风险平价、凯利公式、VaR 与 Kupiec 检验、蒙特卡洛储蓄计划、新冠与 2022 年重放、回测与再平衡。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($mlFaq as $f) {
                $faqHtml .= '<h3>' . $escM($f[$li]) . '</h3><p>' . $escM($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escM($courseName) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Lộ trình 7 bài', 'The 7-lesson path', '7 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escM($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $mlBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d5. Phòng Thí nghiệm Khởi nghiệp & Gọi vốn (/mo-phong/khoi-nghiep-goi-von/ và từng bài).
    // Nội dung sinh từ src/features/sim/startup/suContent.ts bằng `npm run sync:startup-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'khoi-nghiep-goi-von') {
        $su = require __DIR__ . '/core/startup_lab_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escS = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $suBase = $baseUrl . $localePrefix . $su['base'];
        $suName = $su['name'][$li];
        $suSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($su['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escS($suBase . $slug . '/') . '">' . $escS($m['title'][$li]) . '</a>: ' . $escS($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escS($su['disclaimer'][$li]) . '</p>';
        if ($suSlug !== '' && isset($su['modules'][$suSlug])) {
            $m = $su['modules'][$suSlug];
            $idx = array_search($suSlug, array_keys($su['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $suName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escS($m['title'][$li]) . '</h1><p>' . $escS($desc) . '</p><h2>' . $escS($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escS($suBase) . '">← ' . $escS($suName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $suBase . $suSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $suName, 'url' => $suBase],
            ];
        } else {
            $title = $su['title'][$li];
            $desc = $su['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($su['faq'] as $f) {
                $faqHtml .= '<h3>' . $escS($f['q'][$li]) . '</h3><p>' . $escS($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escS($suName) . '</h1><p>' . $escS($desc) . '</p><h2>' . $escS($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escS($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $suName,
                'description' => $desc,
                'url' => $suBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d4. Phòng Thí nghiệm Tài chính cá nhân (/mo-phong/tai-chinh-ca-nhan/ và từng bài).
    // Nội dung sinh từ src/features/sim/finance/pfContent.ts bằng `npm run sync:finance-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'tai-chinh-ca-nhan') {
        $pf = require __DIR__ . '/core/personal_finance_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escP = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $pfBase = $baseUrl . $localePrefix . $pf['base'];
        $pfName = $pf['name'][$li];
        $pfSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($pf['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escP($pfBase . $slug . '/') . '">' . $escP($m['title'][$li]) . '</a>: ' . $escP($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escP($pf['disclaimer'][$li]) . '</p>';
        if ($pfSlug !== '' && isset($pf['modules'][$pfSlug])) {
            $m = $pf['modules'][$pfSlug];
            $idx = array_search($pfSlug, array_keys($pf['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $pfName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escP($m['title'][$li]) . '</h1><p>' . $escP($desc) . '</p><h2>' . $escP($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escP($pfBase) . '">← ' . $escP($pfName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $pfBase . $pfSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $pfName, 'url' => $pfBase],
            ];
        } else {
            $title = $pf['title'][$li];
            $desc = $pf['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($pf['faq'] as $f) {
                $faqHtml .= '<h3>' . $escP($f['q'][$li]) . '</h3><p>' . $escP($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escP($pfName) . '</h1><p>' . $escP($desc) . '</p><h2>' . $escP($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escP($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $pfName,
                'description' => $desc,
                'url' => $pfBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d4b. La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'tinh-huong-dau-tu') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escS = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $scUrl = $baseUrl . $localePrefix . '/mo-phong/tinh-huong-dau-tu/';
        $title = $L(
            'Mô phỏng Tình huống Đầu tư Cá nhân: Lãi suất, Vàng, Lạm phát, Tỷ giá | VNEconomics',
            'Personal Investment Scenario Simulator: Rates, Gold, Inflation & FX | VNEconomics',
            '个人投资情景模拟器：利率、黄金、通胀与汇率 | VNEconomics'
        );
        $desc = $L(
            'La bàn chiến thuật cho nhà đầu tư cá nhân Việt Nam: chọn tình huống đơn lẻ hoặc ghép tổ hợp (lãi suất, vàng, lạm phát, tỷ giá, chứng khoán, tín dụng) để xem nên tăng/giảm kênh nào trong 12 kênh đầu tư, cá nhân hóa theo nợ vay và quỹ khẩn cấp dựa trên cơ sở lý thuyết kinh tế – tài chính.',
            'A tactical compass for Vietnamese individual investors: pick single or combined macro scenarios (rates, gold, inflation, USD/VND, equities, credit) to see what to overweight or underweight across 12 channels, personalized by debt and emergency fund and grounded in economic theory.',
            '面向越南个人投资者的战术罗盘：选择单一或组合宏观情景（利率、黄金、通胀、汇率、股市、信贷），查看 12 类投资渠道应增配或减配的方向，并结合债务与应急基金个性化调整及经济学理论传导解释。'
        );
        $h1 = $L('Mô phỏng Tình huống Đầu tư Cá nhân', 'Personal Investment Scenario Simulator', '个人投资情景模拟器');
        $bodyHtml = '<section><h1>' . $escS($h1) . '</h1><p>' . $escS($desc) . '</p>'
            . '<h2>' . $escS($L('12 Kênh Đầu tư Cá nhân tại Việt Nam + 2 Hành động Bảng cân đối', '12 Vietnam Personal Investment Channels + 2 Balance-Sheet Actions', '越南 12 类个人投资渠道 + 2 项资产负债表行动')) . '</h2>'
            . '<ul><li>' . $escS($L('Thanh khoản & Thu nhập cố định: Tiền gửi ngắn hạn / MMF (1–6T), Tiền gửi dài hạn (12–36T), Trái phiếu & Quỹ mở Trái phiếu.', 'Liquidity & Fixed Income: Short Deposits/MMF, Long Deposits, Bond Funds.', '流动性与固收：短期存款/货基、长期定存、债券基金。')) . '</li>'
            . '<li>' . $escS($L('Chứng khoán VN: Quỹ mở & ETF nội địa (VN30…), Cổ phiếu Phòng thủ & Cổ tức (Net Cash), Cổ phiếu Tăng trưởng & Chu kỳ.', 'Vietnamese Equities: Domestic ETFs/Mutual Funds, Defensive Dividend Stocks, Growth & Cyclical Stocks.', '越南股票：指数 ETF、高息防御股、成长周期股。')) . '</li>'
            . '<li>' . $escS($L('Tài sản thực & Tích trữ: Vàng (9999/SJC), Ngoại tệ mạnh (USD/EUR/JPY), BĐS Dòng tiền / Cho thuê, BĐS Đất nền.', 'Real Assets: Gold (9999/SJC), Major FX, Cash-Flow Real Estate, Land Plots.', '实物资产：黄金、强势外币、收租房产、土地。')) . '</li>'
            . '<li>' . $escS($L('Thay thế & Hành động cá nhân: Bạc tích trữ & Hàng hóa, Crypto (BTC/ETH), Trả trước gốc nợ vay thả nổi và Đầu tư Vốn con người.', 'Alternatives & Personal Actions: Physical Silver/Commodities, Crypto, Floating-Debt Prepayment and Human Capital.', '另类与个人行动：实物白银/商品、加密货币、提前还贷与人力资本。')) . '</li></ul>'
            . '<p><a href="' . $escS($baseUrl . $localePrefix . '/mo-phong/tai-chinh-ca-nhan/') . '">' . $escS($L('Phòng Thí nghiệm Tài chính cá nhân →', 'Personal Finance Lab →', '个人理财实验室 →')) . '</a> · '
            . '<a href="' . $escS($baseUrl . $localePrefix . '/mo-phong/san-vi-mo/') . '">' . $escS($L('Phòng Định lượng & Danh mục Vĩ mô →', 'Macro Portfolio Lab →', '量化宏观组合实验室 →')) . '</a></p></section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'LearningResource',
            'name' => $h1,
            'description' => $desc,
            'url' => $scUrl,
            'learningResourceType' => 'Interactive simulation',
            'isAccessibleForFree' => true,
            'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
        ];
    }
    // 4d4c. Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu (/mo-phong/quyet-dinh-nghi-huu/).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'quyet-dinh-nghi-huu') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escR = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $retUrl = $baseUrl . $localePrefix . '/mo-phong/quyet-dinh-nghi-huu/';
        $title = $L(
            'Mô phỏng Quyết định Nghỉ hưu Tối ưu (Luật BHXH 41/2024 & Luật Việc làm 74/2025) | VNEconomics',
            'Optimal Retirement Decision Simulator (Vietnam SI Law 41/2024 & Employment Law 74/2025) | VNEconomics',
            '最优退休决策模拟器（越南 2024 社保法与 2025 就业法）| VNEconomics'
        );
        $desc = $L(
            'Phòng mô phỏng tối ưu hóa tuổi nghỉ hưu theo Luật BHXH 41/2024/QH15, 4 Nghị định hướng dẫn và Luật Việc làm 74/2025/QH15: 8 tình huống giả định, 10 thông số độ nhạy, Cầu nối BHTN 12 tháng, Bẫy pha loãng M_bq, điểm hòa vốn tuổi thọ và kho 8 văn bản pháp lý gốc.',
            'Interactive retirement timing optimizer under Vietnam Social Insurance Law 41/2024/QH15, 4 implementing decrees, and Employment Law 74/2025/QH15: 8 scenarios, 10 sensitivity levers, 12-month UI bridge, M_bq dilution trap, longevity break-even, and 8 full legal texts.',
            '基于越南《2024 社会保险法》、4 项实施议定与《2025 就业法》的交互式退休时机优化模拟器：8 大假设情景、10 项灵敏度参数、12 个月失业保险衔接、均薪稀释陷阱、寿命盈亏平衡点及 8 份官方法律原文。'
        );
        $h1 = $L('Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu', 'Optimal Retirement Decision Simulator', '最优退休决策模拟实验室');
        $bodyHtml = '<section><h1>' . $escR($h1) . '</h1><p>' . $escR($desc) . '</p>'
            . '<ul><li>' . $escR($L('8 tình huống giả định: Cầu nối BHTN 12 tháng, Ngưỡng cửa 15 năm (MĐ2 vs Điều 23), FIRE & Bẫy pha loãng M_bq, Suy giảm KNLĐ (-2%/năm), Làm tiếp sau tuổi hưu (thưởng 2,0x), Công chức vs Tư nhân, Rút 1 lần mốc 01/07/2025, Chủ hộ kinh doanh.', '8 scenarios: 12m UI bridge, 15y threshold (MĐ2 vs Art. 23), FIRE & M_bq dilution trap, early disability (-2%/yr), post-retirement work (2.0x bonus), public vs private sector, 01/07/2025 lump-sum cutoff, household business owners.', '8 大情景：12 月失业险衔接、15 年门槛、FIRE 均薪稀释陷阱、健康提前退休、超龄工作 2.0x、公职对比私企、2025/07 一次性提取分界、个体工商户。')) . '</li>'
            . '<li>' . $escR($L('Tải trực tiếp 8 văn bản pháp lý gốc: Luật 41/2024/QH15, NĐ 158/2025, NĐ 159/2025, NĐ 176/2025, NĐ 135/2020, Luật 74/2025/QH15, NĐ 28/2015 và NĐ 61/2020.', 'Download all 8 official legal texts: Law 41/2024, Decrees 158/2025, 159/2025, 176/2025, 135/2020, Law 74/2025, Decrees 28/2015 & 61/2020.', '直接下载 8 份官方原文：41/2024 号法、158/159/176/135 号议定、74/2025 号就业法及 28/61 号议定。')) . '</li></ul>'
            . '<p><a href="' . $escR($baseUrl . $localePrefix . '/mo-phong/tai-chinh-ca-nhan/') . '">' . $escR($L('Phòng Thí nghiệm Tài chính cá nhân →', 'Personal Finance Lab →', '个人理财实验室 →')) . '</a></p></section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'LearningResource',
            'name' => $h1,
            'description' => $desc,
            'url' => $retUrl,
            'learningResourceType' => 'Interactive simulation',
            'isAccessibleForFree' => true,
            'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
        ];
    }
    // 4d5. Phòng Vận hành Thương mại điện tử (/mo-phong/van-hanh-thuong-mai-dien-tu/ và từng bài).
    // Nội dung sinh từ src/features/sim/ecomops/opContent.ts bằng `npm run sync:ecom-ops-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'van-hanh-thuong-mai-dien-tu') {
        $op = require __DIR__ . '/core/ecom_ops_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escO = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $opBase = $baseUrl . $localePrefix . $op['base'];
        $opName = $op['name'][$li];
        $opSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($op['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escO($opBase . $slug . '/') . '">' . $escO($m['title'][$li]) . '</a>: ' . $escO($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escO($op['disclaimer'][$li]) . '</p>';
        if ($opSlug !== '' && isset($op['modules'][$opSlug])) {
            $m = $op['modules'][$opSlug];
            $idx = array_search($opSlug, array_keys($op['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $opName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escO($m['title'][$li]) . '</h1><p>' . $escO($desc) . '</p><h2>' . $escO($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escO($opBase) . '">← ' . $escO($opName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $opBase . $opSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $opName, 'url' => $opBase],
            ];
        } else {
            $title = $op['title'][$li];
            $desc = $op['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($op['faq'] as $f) {
                $faqHtml .= '<h3>' . $escO($f['q'][$li]) . '</h3><p>' . $escO($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escO($opName) . '</h1><p>' . $escO($desc) . '</p><h2>' . $escO($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escO($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $opName,
                'description' => $desc,
                'url' => $opBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d9. Phòng Kinh tế học hành vi (/mo-phong/kinh-te-hoc-hanh-vi/ và từng bài).
    // Nội dung sinh từ src/features/sim/behavior/bhContent.ts bằng `npm run sync:behavior-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'kinh-te-hoc-hanh-vi') {
        $bh = require __DIR__ . '/core/behavior_lab_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escB = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $bhBase = $baseUrl . $localePrefix . $bh['base'];
        $bhName = $bh['name'][$li];
        $bhSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($bh['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escB($bhBase . $slug . '/') . '">' . $escB($m['title'][$li]) . '</a>: ' . $escB($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escB($bh['disclaimer'][$li]) . '</p>';
        if ($bhSlug !== '' && isset($bh['modules'][$bhSlug])) {
            $m = $bh['modules'][$bhSlug];
            $idx = array_search($bhSlug, array_keys($bh['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $bhName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escB($m['title'][$li]) . '</h1><p>' . $escB($desc) . '</p><h2>' . $escB($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escB($bhBase) . '">← ' . $escB($bhName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $bhBase . $bhSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $bhName, 'url' => $bhBase],
            ];
        } else {
            $title = $bh['title'][$li];
            $desc = $bh['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($bh['faq'] as $f) {
                $faqHtml .= '<h3>' . $escB($f['q'][$li]) . '</h3><p>' . $escB($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escB($bhName) . '</h1><p>' . $escB($desc) . '</p><h2>' . $escB($L('Lộ trình 9 bài', 'The 9-lesson path', '9 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escB($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $bhName,
                'description' => $desc,
                'url' => $bhBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d6. Phòng Thí nghiệm Tokenomics (/mo-phong/tokenomics/ và từng bài).
    // Nội dung sinh từ src/features/sim/tokenomics/tkContent.ts bằng `npm run sync:tokenomics-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'tokenomics') {
        $tk = require __DIR__ . '/core/tokenomics_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escT = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $tkBase = $baseUrl . $localePrefix . $tk['base'];
        $tkName = $tk['name'][$li];
        $tkSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($tk['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escT($tkBase . $slug . '/') . '">' . $escT($m['title'][$li]) . '</a>: ' . $escT($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escT($tk['disclaimer'][$li]) . '</p>';
        if ($tkSlug !== '' && isset($tk['modules'][$tkSlug])) {
            $m = $tk['modules'][$tkSlug];
            $idx = array_search($tkSlug, array_keys($tk['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $tkName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escT($m['title'][$li]) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escT($tkBase) . '">← ' . $escT($tkName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $tkBase . $tkSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $tkName, 'url' => $tkBase],
            ];
        } else {
            $title = $tk['title'][$li];
            $desc = $tk['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($tk['faq'] as $f) {
                $faqHtml .= '<h3>' . $escT($f['q'][$li]) . '</h3><p>' . $escT($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escT($tkName) . '</h1><p>' . $escT($desc) . '</p><h2>' . $escT($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escT($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $tkName,
                'description' => $desc,
                'url' => $tkBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d7. Phòng An toàn số & Chống lừa đảo (/mo-phong/an-toan-so/ và từng bài).
    // Nội dung sinh từ src/features/sim/safety/saContent.ts bằng `npm run sync:safety-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'an-toan-so') {
        $sa = require __DIR__ . '/core/safety_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escSa = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $saBase = $baseUrl . $localePrefix . $sa['base'];
        $saName = $sa['name'][$li];
        $saSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($sa['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escSa($saBase . $slug . '/') . '">' . $escSa($m['title'][$li]) . '</a>: ' . $escSa($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escSa($sa['disclaimer'][$li]) . '</p>';
        if ($saSlug !== '' && isset($sa['modules'][$saSlug])) {
            $m = $sa['modules'][$saSlug];
            $idx = array_search($saSlug, array_keys($sa['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $saName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escSa($m['title'][$li]) . '</h1><p>' . $escSa($desc) . '</p><h2>' . $escSa($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escSa($saBase) . '">← ' . $escSa($saName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $saBase . $saSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $saName, 'url' => $saBase],
            ];
        } else {
            $title = $sa['title'][$li];
            $desc = $sa['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($sa['faq'] as $f) {
                $faqHtml .= '<h3>' . $escSa($f['q'][$li]) . '</h3><p>' . $escSa($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escSa($saName) . '</h1><p>' . $escSa($desc) . '</p><h2>' . $escSa($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escSa($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $saName,
                'description' => $desc,
                'url' => $saBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4d7. Phòng Lý thuyết trò chơi & Đấu giá (/mo-phong/ly-thuyet-tro-choi-dau-gia/ và từng bài).
    // Nội dung sinh từ src/features/sim/gametheory/gtContent.ts bằng `npm run sync:game-theory-ssr`.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'ly-thuyet-tro-choi-dau-gia') {
        $gt = require __DIR__ . '/core/game_theory_ssr.php';
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $L = static fn(string $vi, string $en, string $zh): string => [$vi, $en, $zh][$li];
        $escGt = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $gtBase = $baseUrl . $localePrefix . $gt['base'];
        $gtName = $gt['name'][$li];
        $gtSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($gt['modules'] as $slug => $m) {
            $listHtml .= '<li><a href="' . $escGt($gtBase . $slug . '/') . '">' . $escGt($m['title'][$li]) . '</a>: ' . $escGt($m['summary'][$li]) . '</li>';
        }
        $listHtml .= '</ol>';
        $note = '<p>' . $escGt($gt['disclaimer'][$li]) . '</p>';
        if ($gtSlug !== '' && isset($gt['modules'][$gtSlug])) {
            $m = $gt['modules'][$gtSlug];
            $idx = array_search($gtSlug, array_keys($gt['modules']), true) + 1;
            $title = $m['title'][$li] . ' | ' . $L('bài ' . $idx, 'lesson ' . $idx, '第 ' . $idx . ' 课') . ' ' . $gtName . ' | VNEconomics';
            $desc = $m['summary'][$li];
            $bodyHtml = '<section><h1>' . $escGt($m['title'][$li]) . '</h1><p>' . $escGt($desc) . '</p><h2>' . $escGt($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml . $note
                . '<p><a href="' . $escGt($gtBase) . '">← ' . $escGt($gtName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $m['title'][$li],
                'description' => $desc,
                'url' => $gtBase . $gtSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'timeRequired' => 'PT' . $m['minutes'] . 'M',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $gtName, 'url' => $gtBase],
            ];
        } else {
            $title = $gt['title'][$li];
            $desc = $gt['desc'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($gt['faq'] as $f) {
                $faqHtml .= '<h3>' . $escGt($f['q'][$li]) . '</h3><p>' . $escGt($f['a'][$li]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f['q'][$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'][$li]]];
            }
            $bodyHtml = '<section><h1>' . $escGt($gtName) . '</h1><p>' . $escGt($desc) . '</p><h2>' . $escGt($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escGt($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . $note . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $gtName,
                'description' => $desc,
                'url' => $gtBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4e. Phòng Thí nghiệm Marketing (/mo-phong/marketing-sim/ và /mo-phong/marketing-sim/<bài>/).
    // Danh sách bài phải khớp src/features/sim/marketing/mkContent.ts (tests/marketing_sim.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'marketing-sim') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escM = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $mkModules = [
            'kinh-te-don-vi-roas-poas' => ['Kinh tế đơn vị trên sàn: phí sàn, ROAS hòa vốn và POAS', 'Marketplace unit economics: fees, break-even ROAS and POAS', '平台单位经济：平台费、保本 ROAS 与 POAS', 'Tính từng đồng của một đơn hàng trên Shopee, TikTok Shop, Lazada và website riêng theo biểu phí 2026: phí cố định, phí giao dịch, voucher, affiliate, hoàn hàng. Tìm ROAS hòa vốn và thấy vì sao ROAS 4 vẫn có thể lỗ.', 'Trace every dong of one order on Shopee, TikTok Shop, Lazada and your own site with 2026 fee schedules: fixed fees, transaction fees, vouchers, affiliates and returns. Find the break-even ROAS and see why a ROAS of 4 can still lose money.', '按 2026 年费率逐项拆解 Shopee、TikTok Shop、Lazada 与自有网站上一笔订单的每一分钱：固定费、交易费、优惠券、联盟佣金与退货。求出保本 ROAS，看清为何 ROAS 为 4 仍可能亏损。'],
            'dau-gia-quang-cao-gsp' => ['Đấu giá quảng cáo: GSP, điểm chất lượng và giá thầu tối ưu', 'Ad auctions: GSP, quality score and the optimal bid', '广告竞价：GSP、质量得分与最优出价', 'Vào phiên đấu giá từ khóa với 5 đối thủ: hạng quảng cáo = giá thầu × điểm chất lượng, giá mỗi click theo luật GSP so với VCG. Dò giá thầu đem lại lợi nhuận cao nhất và thấy vì sao đặt đúng giá trị click không phải là tối ưu.', 'Enter a keyword auction against five rivals: ad rank = bid × quality score, cost per click under GSP versus VCG. Search for the most profitable bid and see why bidding your true click value is not optimal.', '与 5 个对手参加关键词竞价：广告排名 = 出价 × 质量得分，比较 GSP 与 VCG 规则下的单次点击费用。搜索利润最高的出价，理解为何按真实点击价值出价并非最优。'],
            'thu-nghiem-ab-email' => ['Thử nghiệm A/B trên 64.000 khách thật: ý nghĩa thống kê, cỡ mẫu, bẫy nhìn trộm', 'A/B testing on 64,000 real customers: significance, sample size and peeking', '基于 64,000 名真实客户的 A/B 测试：显著性、样本量与偷看陷阱', 'Phân tích thí nghiệm email Hillstrom: kiểm định z và khoảng tin cậy cho tỷ lệ ghé web, mua hàng; kiểm định Welch cho doanh thu; kiểm tra lệch chia mẫu (SRM); xác suất Bayes. Rồi mô phỏng thói quen "xem kết quả mỗi ngày" để thấy dương tính giả tăng vọt.', 'Analyse the Hillstrom e-mail experiment: z-tests and confidence intervals for visits and purchases, a Welch test for revenue, a sample-ratio-mismatch check and Bayesian probabilities. Then simulate checking results every day and watch false positives soar.', '分析 Hillstrom 邮件实验：访问率与购买率的 z 检验与置信区间、收入的 Welch 检验、样本比例失衡（SRM）检查与贝叶斯概率。再模拟"每天看结果"的习惯，看假阳性如何飙升。'],
            'uplift-nham-dung-khach' => ['Uplift: gửi cho ai thì thật sự tăng doanh số?', 'Uplift: who actually buys more because you contacted them?', 'Uplift：联系谁才真正带来增量？', 'Tách hiệu quả tăng thêm của email theo từng nhóm khách thật, xếp hạng trên một nửa dữ liệu và kiểm tra trên nửa còn lại bằng đường Qini. So với cách quen thuộc "gửi cho khách hay mua nhất" và tính lợi nhuận theo chi phí mỗi lần gửi.', 'Split the incremental effect of e-mail by real customer group, rank on one half of the data and verify on the other with a Qini curve. Compare with the familiar "target the likeliest buyers" approach and price it per message sent.', '按真实客户群拆分邮件的增量效果，在一半数据上排序、在另一半上用 Qini 曲线检验。与常见的"只发给最可能购买的人"做法比较，并按每次发送成本计算利润。'],
            'mmm-adstock-bao-hoa' => ['Marketing Mix Modeling: adstock, bão hòa và bài toán nhận dạng', 'Marketing mix modelling: adstock, saturation and identification', '营销组合模型：广告存量、饱和与识别问题', 'Ước lượng một MMM thật (ridge + dò lưới độ trễ và ngưỡng bão hòa) trên 3 năm số liệu tuần của một thương hiệu mô phỏng có sẵn đáp án. Đổi nhiễu, độ tương quan giữa các kênh, bỏ biến mùa sự kiện để thấy khi nào mô hình tìm lại đúng sự thật và khi nào thì không.', 'Estimate a real MMM (ridge plus a grid search over carry-over and saturation) on three years of weekly data from a simulated brand whose true answer is known. Change the noise, channel correlation and event controls to see when the model recovers the truth and when it does not.', '在一个已知真实答案的模拟品牌 3 年周度数据上估计真正的 MMM（岭回归 + 网格搜索衰减与饱和参数）。调整噪声、渠道相关性和节日控制变量，看模型何时能找回真相、何时不能。'],
            'toi-uu-ngan-sach-dau-truong-cmo' => ['Tối ưu ngân sách theo ROAS biên và Đấu trường CMO', 'Budget optimisation by marginal ROAS and the CMO Arena', '按边际 ROAS 优化预算与 CMO 竞技场', 'Chia ngân sách 6 kênh cho 5 ngành hàng theo đường cong bão hòa: kênh nào đã "no", kênh nào còn đói. Trình tối ưu cân bằng ROAS biên; sau đó chạy chiến dịch 4 tuần qua 7 cú sốc thị trường (Mega Sale, iOS, tăng phí sàn, khủng hoảng KOL) để nhận điểm VNE.', 'Split a six-channel budget for five industries along saturation curves: which channels are full and which are still hungry. The optimiser equalises marginal ROAS; then run a four-week campaign through seven market shocks (mega sale, iOS, fee hikes, KOL crisis) to earn VNE points.', '按饱和曲线为 5 个行业分配 6 个渠道的预算：哪些渠道已"吃饱"、哪些仍有空间。优化器使边际 ROAS 相等；再在 7 种市场冲击（大促、iOS、平台涨费、KOL 危机）下运行 4 周活动赚取 VNE 积分。'],
            'phan-bo-da-diem-cham' => ['Phân bổ đa điểm chạm: last-click, Markov, Shapley so với sự thật', 'Multi-touch attribution: last-click, Markov and Shapley versus the truth', '多触点归因：末次点击、马尔可夫、Shapley 与真相对比', 'Sinh 40.000 hành trình khách hàng qua 5 kênh với đóng góp tăng thêm thật đã biết, rồi chấm điểm 7 mô hình phân bổ. Thấy last-click "cướp công" của kênh đầu phễu ra sao và vì sao muốn biết sự thật vẫn phải thử nghiệm.', 'Generate 40,000 customer journeys across five channels with known true incremental effects, then score seven attribution models. See how last-click steals credit from upper-funnel channels and why only experiments reveal the truth.', '生成 40,000 条经过 5 个渠道、真实增量贡献已知的客户旅程，再为 7 种归因模型打分。看末次点击如何"抢走"上层漏斗渠道的功劳，以及为何只有实验才能揭示真相。'],
            'cohort-ltv-rfm' => ['Cohort, giữ chân khách, LTV và phân khúc RFM', 'Cohorts, retention, LTV and RFM segments', '同期群、留存、LTV 与 RFM 分群', 'Ước lượng mô hình sBG (Fader & Hardie) từ bảng cohort để dự báo khách còn ở lại và tính LTV đúng cách, so với công thức "tỷ lệ giữ chân không đổi" hay dùng. Tải CSV đơn hàng của bạn để dựng bảng cohort và phân khúc RFM ngay trên máy.', 'Fit the shifted-beta-geometric (sBG) model of Fader and Hardie to a cohort table to forecast survival and compute LTV properly, versus the common constant-retention formula. Upload your own order CSV to build cohorts and RFM segments on your device.', '用同期群表拟合 Fader 与 Hardie 的 sBG 模型，预测留存并正确计算 LTV，与常用的"固定留存率"公式对比。上传你的订单 CSV，在本机生成同期群与 RFM 分群。'],
        ];
        $mkFaq = [
            ['Phòng Thí nghiệm Marketing dùng dữ liệu gì?', 'What data does the Marketing Lab use?', '营销实验室使用哪些数据？', 'Bài A/B và uplift dùng dữ liệu thật của thí nghiệm email Hillstrom (64.000 khách, MineThatData 2008). Bài kinh tế đơn vị dùng biểu phí Shopee, TikTok Shop, Lazada năm 2026. Bài MMM, phân bổ đa điểm chạm và cohort dùng dữ liệu mô phỏng có đáp án đúng, để bạn kiểm tra mô hình có tìm lại được sự thật hay không; bài cohort còn cho tải CSV đơn hàng của chính bạn.', 'The A/B and uplift lessons use real data from the Hillstrom e-mail experiment (64,000 customers, MineThatData 2008). The unit-economics lesson uses 2026 fee schedules from Shopee, TikTok Shop and Lazada. The MMM, attribution and cohort lessons use simulated data with a known answer so you can check whether a model recovers the truth; the cohort lesson also accepts your own order CSV.', 'A/B 与 uplift 课程使用 Hillstrom 邮件实验的真实数据（64,000 名客户，MineThatData 2008）。单位经济课程使用 Shopee、TikTok Shop、Lazada 的 2026 年费率。MMM、归因与同期群课程使用已知答案的模拟数据，以检验模型能否找回真相；同期群课程还支持上传你自己的订单 CSV。'],
            ['Vì sao MMM và phân bổ đa điểm chạm lại dùng dữ liệu mô phỏng?', 'Why do the MMM and attribution lessons use simulated data?', '为什么 MMM 与归因课程使用模拟数据？', 'Với dữ liệu thật, không ai biết đóng góp thật của từng kênh nên không thể chấm mô hình đúng hay sai. Google Meridian và Meta Robyn cũng kiểm định phương pháp bằng dữ liệu mô phỏng có đáp án. Ở đây bạn thấy rõ khi nào mô hình đúng, khi nào nó sai vì nhiễu, đa cộng tuyến hoặc thiếu biến.', 'With real data nobody knows each channel’s true contribution, so a model cannot be graded. Google Meridian and Meta Robyn also validate methods on simulated data with a known answer. Here you can see when a model is right and when noise, multicollinearity or a missing variable make it wrong.', '真实数据中无人知道各渠道的真实贡献，因而无法评判模型对错。Google Meridian 与 Meta Robyn 也用已知答案的模拟数据验证方法。在这里你能清楚看到模型何时正确，何时因噪声、多重共线性或遗漏变量而出错。'],
            ['Biểu phí sàn có chính xác cho shop của tôi không?', 'Are the marketplace fees exact for my shop?', '平台费率对我的店铺准确吗？', 'Chỉ là mức tham khảo tại tháng 12/2026. Phí thay đổi theo ngành hàng cấp 3, loại shop (Mall hay thường), chương trình tham gia và thường được điều chỉnh vài lần mỗi năm. Mọi ô phí trên trang đều sửa được để bạn nhập đúng con số trong Seller Center.', 'They are reference values as of December 2026. Fees vary by level-3 category, shop type (Mall or regular) and enrolled programmes, and change several times a year. Every fee on the page is editable so you can enter your Seller Center numbers.', '仅为 2026 年 12 月的参考值。费率因三级类目、店铺类型（商城或普通）与参与的活动而异，每年会调整数次。页面上每项费用都可修改，以便你填入卖家中心的实际数字。'],
            ['Các mô hình có chạy thật không?', 'Do the models really run?', '模型是真的在运行吗？', 'Có, ngay trên trình duyệt: kiểm định z, Welch và SRM trên số liệu thật; uplift và đường Qini; ridge với dò lưới adstock và Hill; Markov với hiệu ứng loại bỏ; Shapley trên 32 liên minh kênh; ước lượng hợp lý cực đại cho mô hình sBG. Đổi tham số là tính lại từ đầu.', 'Yes, in your browser: z, Welch and SRM tests on real data; uplift and Qini curves; ridge regression with an adstock and Hill grid search; Markov removal effects; Shapley values over 32 channel coalitions; maximum-likelihood fitting of the sBG model. Every change recomputes from scratch.', '是的，就在浏览器里：基于真实数据的 z 检验、Welch 检验与 SRM 检查；uplift 与 Qini 曲线；带广告存量与 Hill 网格搜索的岭回归；马尔可夫移除效应；32 个渠道联盟上的 Shapley 值；sBG 模型的极大似然估计。每次改参数都会重新计算。'],
            ['Tệp CSV đơn hàng của tôi có bị gửi lên máy chủ không?', 'Is my order CSV uploaded to a server?', '我的订单 CSV 会上传到服务器吗？', 'Không. Tệp được đọc và phân tích ngay trên máy bạn. Chỉ khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt mới được gửi tới nhà cung cấp AI bằng khóa cá nhân (BYOK) của bạn.', 'No. The file is read and analysed on your device. Only when you ask the AI advisor are summary numbers sent to your AI provider with your own key (BYOK).', '不会。文件在你的设备上读取和分析。只有当你向 AI 顾问提问时，摘要数字才会用你自己的密钥（BYOK）发送给 AI 服务商。'],
        ];
        $mkBase = $baseUrl . $localePrefix . '/mo-phong/marketing-sim/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Thí nghiệm Marketing', 'Marketing Lab', '营销实验室');
        $listHtml = '<ol>';
        foreach ($mkModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escM($mkBase . $slug . '/') . '">' . $escM($t[$li]) . '</a>: ' . $escM($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($mkModules[$modSlug])) {
            $t = $mkModules[$modSlug];
            $idx = array_search($modSlug, array_keys($mkModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Thí nghiệm Marketing | VNEconomics', 'lesson ' . $idx . ' Marketing Lab | VNEconomics', '第 ' . $idx . ' 课 营销实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Mô hình chạy thật trên trình duyệt, miễn phí.', 'Real models running in your browser, free.', '真实模型在浏览器中运行，免费。');
            $bodyHtml = '<section><h1>' . $escM($t[$li]) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escM($mkBase) . '">' . $escM('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $mkBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $mkBase],
            ];
        } else {
            $title = $L('Phòng Thí nghiệm Marketing: ROAS/POAS, đấu giá quảng cáo, A/B, uplift, MMM, phân bổ đa điểm chạm, LTV | VNEconomics', 'Marketing Lab: ROAS/POAS, ad auctions, A/B tests, uplift, MMM, attribution and LTV | VNEconomics', '营销实验室：ROAS/POAS、广告竞价、A/B 测试、uplift、MMM、多触点归因与 LTV | VNEconomics');
            $desc = $L(
                '8 bài thực hành khoa học marketing với mô hình chạy thật trên trình duyệt: phí Shopee, TikTok Shop, Lazada 2026 và ROAS hòa vốn, đấu giá quảng cáo GSP, thử nghiệm A/B và uplift trên 64.000 khách thật của thí nghiệm email Hillstrom, Marketing Mix Modeling với adstock và bão hòa, tối ưu ngân sách và Đấu trường CMO, phân bổ đa điểm chạm Markov và Shapley, cohort, LTV và RFM.',
                '8 hands-on marketing-science lessons with real models running in your browser: 2026 Shopee, TikTok Shop and Lazada fees and break-even ROAS, GSP ad auctions, A/B testing and uplift on 64,000 real customers from the Hillstrom e-mail experiment, marketing mix modelling with adstock and saturation, budget optimisation and the CMO Arena, Markov and Shapley attribution, cohorts, LTV and RFM.',
                '8 个在浏览器中运行真实模型的营销科学实验：Shopee、TikTok Shop、Lazada 2026 年费率与保本 ROAS，GSP 广告竞价，基于 Hillstrom 邮件实验 64,000 名真实客户的 A/B 测试与 uplift，带广告存量与饱和的营销组合模型，预算优化与 CMO 竞技场，马尔可夫与 Shapley 归因，同期群、LTV 与 RFM。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($mkFaq as $f) {
                $faqHtml .= '<h3>' . $escM($f[$li]) . '</h3><p>' . $escM($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escM($courseName) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Lộ trình 8 bài', 'The 8-lesson path', '8 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escM($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $mkBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4e4-seo. Phòng Thí nghiệm SEO & Tìm kiếm AI. Khối này do scripts/sync-seo-lab-ssr.mjs sinh ra, đừng sửa tay.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'seo-tim-kiem-ai') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escS = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $seModules = [
            'bm25-xep-hang-tu-khoa' => ['Máy tìm kiếm chấm điểm một trang thế nào?', 'How does a search engine score a page?', '搜索引擎如何给网页打分？', 'Tự viết tiêu đề và nội dung, rồi xem BM25 cộng điểm từng từ và xếp bạn với 5 trang khác. Thử nhồi từ khóa để thấy điểm bão hòa ra sao.', 'Write a title and body, watch BM25 add up points word by word and rank you against 5 other pages. Try keyword stuffing and see the score saturate.', '自己写标题和正文，观察 BM25 逐词加分并与另外 5 个网页排名。试试堆砌关键词，看分数如何饱和。'],
            'chon-tu-khoa-theo-loi-nhuan' => ['60 giờ viết bài: chọn từ khóa nào?', '60 hours of writing: which keywords?', '60 小时写作：选哪些关键词？', 'Chọn trong 10 từ khóa của một cửa hàng máy pha cà phê. Lượt tìm, độ khó, AI Overview và ý định mua cùng quyết định lợi nhuận.', 'Pick from 10 keywords for a coffee-machine shop. Volume, difficulty, AI Overviews and buying intent together decide the profit.', '为一家咖啡机商店从 10 个关键词中选择。搜索量、难度、AI 概览与购买意图共同决定利润。'],
            'lien-ket-noi-bo-pagerank' => ['Liên kết nội bộ đưa sức mạnh về đâu?', 'Where do internal links send authority?', '内部链接把权重送往何处？', 'Nối hoặc cắt liên kết giữa 10 trang, PageRank và số lần click từ trang chủ được tính lại ngay. Nhiệm vụ: cứu trang bán hàng bị chôn sâu với tối đa 4 liên kết.', 'Add or cut links between 10 pages while PageRank and click depth recalculate at once. Your task: rescue a buried sales page with at most 4 new links.', '在 10 个页面之间增删链接，PageRank 与点击深度即时重算。任务：最多新增 4 个链接，救出被埋没的销售页。'],
            'robots-noindex-bot-ai' => ['Google và AI có được đọc trang này không?', 'May Google and AI read this page?', 'Google 与 AI 能读取这个页面吗？', 'Sửa robots.txt và thẻ meta thật để đạt 4 yêu cầu: chặn huấn luyện mà vẫn được trích dẫn, gỡ trang khỏi Google đúng cách, tắt riêng phần AI của Google.', 'Edit a real robots.txt and meta tag to meet 4 briefs: block training but stay citable, remove a page from Google properly, opt out of Google’s AI features only.', '编辑真实的 robots.txt 与 meta 标签完成 4 项要求：禁止训练但仍可被引用，正确地从 Google 移除页面，仅退出 Google 的 AI 功能。'],
            'ai-overviews-mat-click-chan-doan' => ['Mất click: do AI Overviews hay do mình?', 'Lost clicks: AI Overviews or your own site?', '点击流失：是 AI 概览还是自身问题？', 'Ước tính số click mất vì AI Overviews theo số liệu Ahrefs và Seer, rồi chẩn đoán 4 website qua số Search Console được tách thành nhu cầu, vị trí và CTR.', 'Estimate clicks lost to AI Overviews with Ahrefs and Seer data, then diagnose 4 sites whose Search Console numbers are split into demand, position and CTR.', '用 Ahrefs 与 Seer 数据估算 AI 概览造成的点击损失，再把 Search Console 数据拆成需求、排名与点击率，诊断 4 个网站。'],
            'duoc-ai-trich-dan-geo' => ['Viết gì để AI trích dẫn?', 'What should you write to be cited by AI?', '写什么才会被 AI 引用？', 'Một máy trả lời AI thu nhỏ tách câu hỏi thành 5 câu con, tìm đoạn văn và trích nguồn. Chọn nội dung cho trang của bạn rồi xem đoạn nào được trích.', 'A miniature AI answer engine splits a question into 5 sub-questions, retrieves passages and cites sources. Choose your page’s content and see which passages get cited.', '一个微型 AI 回答引擎把问题拆成 5 个子问题，检索段落并标注来源。为你的页面挑选内容，看哪些段落被引用。'],
            'dau-truong-truong-phong-seo' => ['Đấu trường: 12 tháng làm trưởng phòng SEO', 'Arena: 12 months as head of SEO', '竞技场：担任 12 个月 SEO 主管', 'Mỗi tháng chia 160 giờ cho kỹ thuật, bài mới, nâng cấp nội dung và uy tín. Vượt qua core update, chuyển website và làn sóng AI Overviews.', 'Split 160 hours a month between technical work, new pages, content upgrades and authority. Survive core updates, a site migration and the AI Overviews wave.', '每月把 160 小时分配给技术、新内容、内容升级与权威建设。挺过核心更新、网站迁移与 AI 概览浪潮。'],
        ];
        $seFaq = [
            ['Mô phỏng này có giống thuật toán thật của Google không?', 'Is this the real Google algorithm?', '这是 Google 的真实算法吗？', 'Không. Google không công bố công thức xếp hạng. Phòng này dùng các thuật toán đã công bố như BM25 và PageRank gốc, để bạn hiểu cơ chế. Đấu trường 12 tháng và hàm độ khó từ khóa là mô hình minh họa do VNEconomics dựng.', 'No. Google does not publish its ranking formula. This lab uses published algorithms such as BM25 and the original PageRank so you can understand the mechanisms. The 12-month arena and the difficulty curve are illustrative models built by VNEconomics.', '不是。Google 未公开排名公式。本实验室使用 BM25、原始 PageRank 等已公开的算法帮助理解机制。12 个月竞技场与关键词难度函数是 VNEconomics 构建的示意模型。'],
            ['SEO còn cần thiết khi đã có AI Overviews và ChatGPT không?', 'Is SEO still needed with AI Overviews and ChatGPT?', '有了 AI 概览和 ChatGPT，还需要 SEO 吗？', 'Còn. Google cho biết các tính năng AI dựa trên hệ thống xếp hạng cốt lõi, và trang phải được lập chỉ mục, đủ điều kiện hiện đoạn trích mới có thể xuất hiện. Điều thay đổi là click ít hơn với truy vấn hỏi đáp, nên cần đo thêm lượt trích dẫn và đơn hàng.', 'Yes. Google says its AI features rely on core ranking systems, and a page must be indexed and eligible for a snippet to appear. What changes is that question-type searches bring fewer clicks, so citations and orders need measuring too.', '需要。Google 表示其 AI 功能依赖核心排名系统，页面必须已编入索引且有资格显示摘要才可能出现。变化在于问答类搜索带来的点击减少，因此还需衡量引用次数与订单。'],
            ['GEO và AEO khác SEO ở đâu?', 'How do GEO and AEO differ from SEO?', 'GEO、AEO 与 SEO 有何不同？', 'GEO và AEO là tên gọi việc tối ưu để xuất hiện trong câu trả lời của AI. Theo Google, với Tìm kiếm thì đó vẫn là SEO. Phần mới đáng học là câu hỏi con, đoạn văn tự trả lời trọn một ý và cách đo lượt trích dẫn.', 'GEO and AEO are names for optimising to appear in AI answers. Google says that, for Search, this is still SEO. What is worth learning is sub-questions, passages that fully answer one point and how to measure citations.', 'GEO 与 AEO 指为出现在 AI 回答中而做的优化。Google 表示就搜索而言这仍是 SEO。值得学习的新内容是子问题、能完整回答一个要点的段落，以及如何衡量引用。'],
            ['Số liệu CTR và trích dẫn lấy từ đâu?', 'Where do the CTR and citation figures come from?', '点击率与引用数据来自哪里？', 'Từ SE Ranking, Ahrefs, Seer Interactive, Conductor, Pew Research và bài báo GEO tại KDD 2024, đường dẫn ở cuối trang. Phần lớn là số ở Mỹ và châu Âu, chưa có số riêng cho Việt Nam, nên hãy thay bằng số Search Console của bạn khi làm thật.', 'From SE Ranking, Ahrefs, Seer Interactive, Conductor, Pew Research and the GEO paper at KDD 2024, linked at the bottom. Most cover the US and Europe, with none specific to Vietnam, so use your own Search Console data in practice.', '来自 SE Ranking、Ahrefs、Seer Interactive、Conductor、Pew Research 以及 KDD 2024 的 GEO 论文，链接见页底。数据多为美国与欧洲，没有越南专项数据，实际工作请换用你自己的 Search Console 数据。'],
            ['Giảng viên dùng trên lớp như thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？', 'Mỗi bài 10 đến 15 phút, có đường dẫn riêng và câu hỏi cuối bài. Bài robots.txt có 4 yêu cầu tự chấm. Đấu trường luôn chạy cùng chuỗi sự kiện trong một kịch bản, nên cả lớp có thể so điểm.', 'Each lesson takes 10 to 15 minutes and has its own link and closing questions. The robots.txt lesson grades 4 briefs by itself. The arena plays the same events within a scenario, so a class can compare scores.', '每课 10 至 15 分钟，有独立链接与课后问题。robots.txt 课自动批改 4 项要求。竞技场在同一情景中事件顺序固定，全班可比较分数。'],
        ];
        $seBase = $baseUrl . $localePrefix . '/mo-phong/seo-tim-kiem-ai/';
        $seName = ['Phòng Thí nghiệm SEO & Tìm kiếm AI', 'SEO & AI Search Lab', 'SEO 与 AI 搜索实验室'][$li];
        $seSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($seModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escS($seBase . $slug . '/') . '">' . $escS($t[$li]) . '</a>: ' . $escS($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($seSlug !== '' && isset($seModules[$seSlug])) {
            $t = $seModules[$seSlug];
            $title = $t[$li] . ' | ' . $seName . ' | VNEconomics';
            $desc = $t[$li + 3];
            $bodyHtml = '<section><h1>' . $escS($t[$li]) . '</h1><p>' . $escS($desc) . '</p><h2>' . $escS($seName) . '</h2>' . $listHtml
                . '<p><a href="' . $escS($seBase) . '">' . $escS('← ' . $seName) . '</a></p></section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'LearningResource', 'name' => $t[$li], 'description' => $desc, 'url' => $seBase . $seSlug . '/', 'learningResourceType' => 'Interactive simulation', 'educationalLevel' => 'Intermediate', 'isAccessibleForFree' => true, 'isPartOf' => ['@type' => 'Course', 'name' => $seName, 'url' => $seBase]];
        } else {
            $title = ['Mô phỏng SEO và tìm kiếm AI: xếp hạng, liên kết nội bộ, được AI trích dẫn', 'SEO and AI search simulator: ranking, internal links, getting cited by AI', 'SEO 与 AI 搜索模拟：排名、内部链接、被 AI 引用'][$li] . ' | VNEconomics';
            $desc = ['7 bài thực hành miễn phí: chấm điểm trang bằng BM25, chọn từ khóa theo lợi nhuận, chia PageRank nội bộ, viết robots.txt cho Googlebot và bot AI, tìm nguyên nhân mất click vì AI Overviews, tối ưu để AI trích dẫn và 12 tháng làm trưởng phòng SEO.', '7 free hands-on lessons: score pages with BM25, pick keywords by profit, route internal PageRank, write robots.txt for Googlebot and AI bots, diagnose clicks lost to AI Overviews, earn AI citations and run an SEO team for 12 months.', '7 节免费实践课：用 BM25 给网页评分，按利润选关键词，分配站内 PageRank，为 Googlebot 与 AI 爬虫编写 robots.txt，诊断 AI 概览造成的点击流失，争取 AI 引用，并担任 12 个月的 SEO 主管。'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($seFaq as $f) {
                $faqHtml .= '<h3>' . $escS($f[$li]) . '</h3><p>' . $escS($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escS($seName) . '</h1><p>' . $escS($desc) . '</p>' . $listHtml . '<h2>FAQ</h2>' . $faqHtml . '</section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'Course', 'name' => $seName, 'description' => $desc, 'url' => $seBase, 'isAccessibleForFree' => true, 'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/']];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // hết 4e4-seo
    // 4e4. Phòng Thí nghiệm Kinh tế nền tảng. Khối này do scripts/sync-platform-lab-ssr.mjs sinh ra, đừng sửa tay.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'kinh-te-nen-tang') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escP = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $pfModules = [
            'hieu-ung-mang-luoi' => ['Hiệu ứng mạng lưới và khối lượng tới hạn', 'Network effects and critical mass', '网络效应与临界规模', 'Cùng một ứng dụng, cùng một mức giá, có thể bùng nổ hoặc chết yểu tùy vào số người dùng ban đầu. Tìm ngưỡng phải vượt qua và mức giá cao nhất mà mạng lưới còn đứng được.', 'The same app at the same price can take off or die depending on how many people start with it. Find the threshold it must pass and the highest price the network can bear.', '同一款应用、同样的价格，可能爆发也可能夭折，取决于初始用户数。找出必须越过的门槛，以及网络能承受的最高价格。'],
            'dinh-gia-hai-phia' => ['Định giá hai phía: ai trả tiền, ai được trợ giá', 'Two-sided pricing: who pays and who is subsidised', '双边定价：谁付费，谁被补贴', 'Tự đặt giá cho người mua và người bán, rồi so với mức giá tối ưu của mô hình Armstrong. Thấy vì sao một phía được dùng dưới giá vốn mà nền tảng vẫn lãi hơn.', 'Set prices for buyers and sellers yourself, then compare with the optimum of the Armstrong model. See why serving one side below cost can raise platform profit.', '自己为买家和卖家定价，再与 Armstrong 模型的最优价格比较。看清为何让一方低于成本使用，平台反而赚得更多。'],
            'con-ga-qua-trung' => ['Con gà và quả trứng: khởi động từ số 0', 'Chicken and egg: starting from zero', '先有鸡还是先有蛋：从零启动', 'Có một khoản vốn và 12 quận trống. Rải đều cả thành phố hay dồn vào vài quận, trợ giá người mua hay người bán, có nên tặng công cụ bán hàng miễn phí?', 'You have a budget and 12 empty districts. Spread across the city or focus on a few, subsidise buyers or sellers, give sellers a free tool?', '你有一笔资金和 12 个空白城区。全城铺开还是集中几个区？补贴买家还是卖家？要不要送卖家免费工具？'],
            'gia-dong-goi-xe' => ['Gọi xe trời mưa: giá động và thời gian chờ', 'Ride-hailing in the rain: surge pricing and waiting time', '雨天叫车：动态定价与等待时间', 'Khi khách quá đông, tài xế phải chạy xa để đón nên số chuyến lại giảm. Chỉnh hệ số giá để kéo thị trường ra khỏi vòng luẩn quẩn, và xem khách, tài xế, nền tảng được mất gì.', 'When demand is too high, drivers travel far for each pick-up and completed trips fall. Adjust the surge multiplier to break the spiral and see what riders, drivers and the platform gain or lose.', '需求过高时，司机要跑很远接客，完成的行程反而减少。调整加价倍数打破恶性循环，看乘客、司机与平台各自得失。'],
            'canh-tranh-thang-het' => ['Cuộc đua hai nền tảng: khi nào một bên thắng hết', 'Two-platform race: when does the winner take all', '双平台竞赛：何时赢家通吃', 'Dùng nhiều ứng dụng cùng lúc, chi phí chuyển đổi và sức hút mạng lưới quyết định thị trường chia đôi hay nghiêng hẳn. Đối chiếu với thị phần Shopee, TikTok Shop, Xanh SM, Grab năm 2026 và chỉ số tập trung HHI.', 'Using several apps at once, switching costs and network pull decide whether a market splits or tips. Compare with 2026 shares of Shopee, TikTok Shop, Xanh SM and Grab and the HHI concentration index.', '多平台并用、转换成本与网络吸引力决定市场是平分还是倾斜。对照 2026 年 Shopee、TikTok Shop、Xanh SM、Grab 的份额与 HHI 集中度指数。'],
            'chiet-khau-giao-dich-ngoai-san' => ['Chiết khấu bao nhiêu là vừa: chuyển phí và giao dịch ngoài sàn', 'How high should the take rate be: pass-through and off-platform deals', '抽成多少才合适：费用转嫁与场外交易', 'Tăng phí thì người bán tăng giá, đơn giảm, và khách quen hẹn nhau giao dịch riêng. Tìm mức chiết khấu có lãi nhất cho bán hàng, gọi xe, gia sư và đặt phòng.', 'Raise the fee and sellers raise prices, orders fall and regulars deal privately. Find the most profitable take rate for retail, rides, tutoring and room booking.', '提高费用后卖家涨价、订单减少，熟客转为私下交易。为零售、网约车、家教与订房找出最赚钱的抽成。'],
            'dau-truong-dieu-hanh-san' => ['Đấu trường điều hành sàn: 12 quý làm CEO', 'Platform CEO arena: 12 quarters in charge', '平台 CEO 竞技场：执掌 12 个季度', 'Cầm 2.000 tỷ đồng, đấu với một đối thủ lớn hơn. Mỗi quý chọn mức trợ giá, chiết khấu, quảng bá và đầu tư tin cậy, ứng phó chiến tranh giá, hàng giả, luật mới. Cuối 3 năm so với ba chiến lược mẫu.', 'Start with 2 trillion VND against a larger rival. Each quarter set subsidies, take rate, marketing and trust spending while handling price wars, counterfeits and new rules. After 3 years, compare with three sample strategies.', '以 2 万亿越南盾起步，对抗更大的对手。每季度决定补贴、抽成、营销与信任投入，应对价格战、假货与新法规。三年后与三种示例策略比较。'],
        ];
        $pfFaq = [
            ['Phòng thí nghiệm này dành cho ai?', 'Who is this lab for?', '这个实验室适合谁？', 'Sinh viên kinh tế số, thương mại điện tử, quản trị kinh doanh và người đang làm sản phẩm nền tảng. Không cần biết lập trình; chỉ cần kéo thanh trượt và đọc kết quả.', 'Students of the digital economy, e-commerce and business, and people building platform products. No coding needed: move the sliders and read the results.', '适合数字经济、电子商务、工商管理专业的学生以及平台产品从业者。无需编程，只需拖动滑块并阅读结果。'],
            ['Số liệu trong bài là thật hay giả lập?', 'Are the numbers real or simulated?', '课程中的数据是真实的还是模拟的？', 'Thị phần Shopee, TikTok Shop, Xanh SM, Grab, be và tỷ lệ chia tiền của be là số công bố năm 2026, có ghi nguồn. Còn tham số của các mô hình là minh họa để học cơ chế, không ước lượng từ doanh nghiệp nào.', 'Shares for Shopee, TikTok Shop, Xanh SM, Grab and be, and the be revenue split, are published 2026 figures with sources. Model parameters are illustrative, chosen to teach the mechanism, and are not estimated from any company.', 'Shopee、TikTok Shop、Xanh SM、Grab、be 的份额以及 be 的分成比例为 2026 年公开数据并注明来源。模型参数仅作教学示意，并非根据任何企业估计。'],
            ['Các mô hình dựa trên lý thuyết nào?', 'Which theories are the models based on?', '模型基于哪些理论？', 'Khối lượng tới hạn theo Rohlfs (1974) và Katz, Shapiro (1985); định giá hai phía theo Rochet, Tirole (2003) và Armstrong (2006); giá động gọi xe theo Castillo, Knoepfle, Weyl (2017). Bài khởi động, chiết khấu và đấu trường là mô hình do VNEconomics dựng từ các ý đó.', 'Critical mass follows Rohlfs (1974) and Katz and Shapiro (1985); two-sided pricing follows Rochet and Tirole (2003) and Armstrong (2006); surge pricing follows Castillo, Knoepfle and Weyl (2017). The launch, take-rate and arena lessons are VNEconomics models built on those ideas.', '临界规模依据 Rohlfs（1974）及 Katz 与 Shapiro（1985）；双边定价依据 Rochet 与 Tirole（2003）及 Armstrong（2006）；动态定价依据 Castillo、Knoepfle 与 Weyl（2017）。启动、抽成与竞技场课程为 VNEconomics 基于这些思想构建的模型。'],
            ['Giảng viên dùng trên lớp như thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？', 'Mỗi bài khoảng 7 đến 15 phút, có đường dẫn riêng và câu hỏi cuối bài. Đấu trường luôn chạy cùng một chuỗi sự kiện trong mỗi kịch bản, nên cả lớp có thể thi với nhau trên cùng điều kiện và so điểm.', 'Each lesson takes about 7 to 15 minutes and has its own link and closing questions. The arena always plays the same events within a scenario, so a class can compete under identical conditions and compare scores.', '每课约 7 至 15 分钟，有独立链接和课后问题。竞技场在每个情景中事件顺序固定，全班可在相同条件下比赛并比较分数。'],
            ['Luật Việt Nam có quy định gì với nền tảng?', 'What does Vietnamese law require of platforms?', '越南法律对平台有哪些要求？', 'Luật Thương mại điện tử 2025 (số 122/2025/QH15) có hiệu lực từ 1/7/2026. Điều 15 yêu cầu nền tảng công khai tiêu chí chính khi dùng thuật toán để hạn chế hoặc ưu tiên hiển thị hàng hóa, dịch vụ. Hãy đọc văn bản gốc trước khi áp dụng vào việc thật.', 'The 2025 E-commerce Law (No. 122/2025/QH15) took effect on 1 July 2026. Article 15 requires platforms to publish the main criteria when algorithms restrict or prioritise how goods and services are shown. Read the original text before relying on it.', '2025 年《电子商务法》（第 122/2025/QH15 号）自 2026 年 7 月 1 日起生效。第 15 条要求平台在使用算法限制或优先展示商品、服务时公开主要标准。实际应用前请阅读法律原文。'],
        ];
        $pfBase = $baseUrl . $localePrefix . '/mo-phong/kinh-te-nen-tang/';
        $pfName = ['Phòng Thí nghiệm Kinh tế nền tảng', 'Platform Economics Lab', '平台经济实验室'][$li];
        $pfSlug = $segments[2] ?? '';
        $listHtml = '<ol>';
        foreach ($pfModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escP($pfBase . $slug . '/') . '">' . $escP($t[$li]) . '</a>: ' . $escP($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($pfSlug !== '' && isset($pfModules[$pfSlug])) {
            $t = $pfModules[$pfSlug];
            $title = $t[$li] . ' | ' . $pfName . ' | VNEconomics';
            $desc = $t[$li + 3];
            $bodyHtml = '<section><h1>' . $escP($t[$li]) . '</h1><p>' . $escP($desc) . '</p><h2>' . $escP($pfName) . '</h2>' . $listHtml
                . '<p><a href="' . $escP($pfBase) . '">' . $escP('← ' . $pfName) . '</a></p></section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'LearningResource', 'name' => $t[$li], 'description' => $desc, 'url' => $pfBase . $pfSlug . '/', 'learningResourceType' => 'Interactive simulation', 'educationalLevel' => 'Intermediate', 'isAccessibleForFree' => true, 'isPartOf' => ['@type' => 'Course', 'name' => $pfName, 'url' => $pfBase]];
        } else {
            $title = ['Mô phỏng Kinh tế nền tảng: hiệu ứng mạng lưới, định giá hai phía, trợ giá, chiết khấu', 'Platform economics simulator: network effects, two-sided pricing, subsidies, take rates', '平台经济模拟：网络效应、双边定价、补贴与抽成'][$li] . ' | VNEconomics';
            $desc = ['Điều hành một sàn kiểu Shopee hoặc Grab trên trình duyệt. 7 bài: khối lượng tới hạn, định giá hai phía, khởi động từ số 0, giá động gọi xe, cuộc đua thắng hết, chiết khấu và giao dịch ngoài sàn, rồi 12 quý làm CEO.', 'Run a Shopee- or Grab-style platform in your browser. 7 lessons: critical mass, two-sided pricing, starting from zero, surge pricing, winner-take-all races, take rates and off-platform deals, then 12 quarters as CEO.', '在浏览器中经营一个类似 Shopee 或 Grab 的平台。7 课：临界规模、双边定价、冷启动、动态定价、赢家通吃、抽成与场外交易，最后担任 12 个季度的 CEO。'][$li];
            $faqHtml = '';
            $faqEntities = [];
            foreach ($pfFaq as $f) {
                $faqHtml .= '<h3>' . $escP($f[$li]) . '</h3><p>' . $escP($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escP($pfName) . '</h1><p>' . $escP($desc) . '</p>' . $listHtml . '<h2>FAQ</h2>' . $faqHtml . '</section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'Course', 'name' => $pfName, 'description' => $desc, 'url' => $pfBase, 'isAccessibleForFree' => true, 'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/']];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // hết 4e4
    // 4e2b. Chuyển hướng /hoc-vien/danh-gia-nang-luc-so/ -> /danh-gia-nang-luc-so/
    elseif (count($segments) >= 2 && $segments[0] === 'hoc-vien' && $segments[1] === 'danh-gia-nang-luc-so') {
        header("Location: {$baseUrl}{$localePrefix}/danh-gia-nang-luc-so/", true, 301);
        exit;
    }
    // 4e2c. Trang Đánh giá Năng lực số (/danh-gia-nang-luc-so/) theo Thông tư 02/2025/TT-BGDĐT
    elseif (count($segments) >= 1 && $segments[0] === 'danh-gia-nang-luc-so') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escH = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $title = $L(
            'Đánh giá Năng lực số Cá nhân & Lộ trình Nâng cao (Chuẩn Thông tư 02/2025/TT-BGDĐT) | Học viện VNEconomics',
            'Digital Competence Self-Assessment & Upskilling Roadmap (Circular 02/2025/TT-BGDDT) | VNEconomics Academy',
            '个人数字能力自评与进阶路线图（依据第 02/2025/TT-BGDDT 号通告）| VNEconomics 学院'
        );
        $desc = $L(
            'Công cụ tự đánh giá năng lực số miễn phí theo 6 miền, 24 năng lực thành phần và 8 bậc của Thông tư 02/2025/TT-BGDĐT. Xuất ngay báo cáo chi tiết và lộ trình 30-60-90 ngày (PDF, Word, Excel, HTML), không lưu dữ liệu trên website.',
            'Free self-assessment across all 6 domains, 24 sub-competencies and 8 proficiency levels of Circular 02/2025/TT-BGDDT. Download your detailed report and 30-60-90 day roadmap (PDF, Word, Excel, HTML) locally with zero server storage.',
            '依据第 02/2025/TT-BGDDT 号通告（6大能力域、24项子能力、8个等级）打造的数字能力免费自评系统。支持在浏览器本地导出详细诊断报告与 30-60-90 天学习路线图（PDF、Word、Excel、HTML），网站不保存任何个人数据。'
        );
        $dcDomains = [
            ['I. Khai thác dữ liệu và thông tin (1.1 Duyệt, tìm kiếm và lọc; 1.2 Đánh giá dữ liệu; 1.3 Quản lý dữ liệu)', 'I. Information and Data Literacy (1.1 Browsing & searching; 1.2 Evaluating data; 1.3 Managing data)', 'I. 数据与信息素养（1.1 浏览检索与筛选；1.2 评估数据；1.3 管理数据）'],
            ['II. Giao tiếp và hợp tác trong môi trường số (2.1 Tương tác; 2.2 Chia sẻ; 2.3 Trách nhiệm công dân; 2.4 Hợp tác; 2.5 Quy tắc ứng xử; 2.6 Quản lý danh tính số)', 'II. Communication and Collaboration (2.1 Interacting; 2.2 Sharing; 2.3 Digital citizenship; 2.4 Collaborating; 2.5 Netiquette; 2.6 Digital identity)', 'II. 数字沟通与协作（2.1 互动；2.2 分享；2.3 公民责任；2.4 协作；2.5 网络礼仪；2.6 数字身份管理）'],
            ['III. Sáng tạo nội dung số (3.1 Phát triển nội dung; 3.2 Tích hợp & tạo lập lại; 3.3 Bản quyền & giấy phép; 3.4 Lập trình)', 'III. Digital Content Creation (3.1 Developing content; 3.2 Integrating & remixing; 3.3 Copyright & licenses; 3.4 Programming)', 'III. 数字内容创作（3.1 内容开发；3.2 整合与重构；3.3 版权与许可；3.4 编程）'],
            ['IV. An toàn (4.1 Bảo vệ thiết bị; 4.2 Bảo vệ dữ liệu cá nhân & quyền riêng tư; 4.3 Bảo vệ sức khỏe & an sinh số; 4.4 Bảo vệ môi trường)', 'IV. Safety and Digital Wellbeing (4.1 Device protection; 4.2 Personal data & privacy; 4.3 Health & digital wellbeing; 4.4 Environmental protection)', 'IV. 数字安全与健康（4.1 设备安全；4.2 个人数据与隐私；4.3 身心健康与数字福祉；4.4 环境保护）'],
            ['V. Giải quyết vấn đề (5.1 Vấn đề kỹ thuật; 5.2 Nhu cầu & giải pháp công nghệ; 5.3 Sử dụng sáng tạo; 5.4 Xác định vấn đề cần cải thiện về năng lực số)', 'V. Problem Solving (5.1 Technical troubleshooting; 5.2 Tech needs & responses; 5.3 Creative use; 5.4 Identifying digital competence gaps)', 'V. 数字问题解决（5.1 技术故障解决；5.2 需求与方案选型；5.3 创造性运用；5.4 识别数字能力短板）'],
            ['VI. Ứng dụng trí tuệ nhân tạo (6.1 Hiểu biết về AI & Gen AI; 6.2 Sử dụng AI có đạo đức và trách nhiệm; 6.3 Đánh giá các công cụ AI)', 'VI. Artificial Intelligence Application (6.1 Understanding AI & GenAI; 6.2 Ethical & responsible AI use; 6.3 Evaluating AI tools)', 'VI. 人工智能应用（6.1 理解 AI 与生成式 AI；6.2 合乎伦理负责任地使用 AI；6.3 评估 AI 工具）'],
        ];
        $dcFaqs = [
            [
                'Bài đánh giá năng lực số này dựa trên căn cứ pháp lý và khung chuẩn nào?',
                'Which official framework is this digital competence assessment based on?',
                '本数字能力评估模块依据哪项官方标准框架设计？',
                'Module được thiết kế bám sát Khung năng lực số cho người học ban hành kèm theo Thông tư số 02/2025/TT-BGDĐT ngày 24/01/2025 của Bộ Giáo dục và Đào tạo (6 miền năng lực, 24 năng lực thành phần, 4 trình độ và 8 bậc thành thạo).',
                'It is built directly on the Learner Digital Competence Framework issued under Circular 02/2025/TT-BGDDT dated January 24, 2025 (6 domains, 24 sub-competencies, 4 tiers and 8 levels).',
                '本模块严格依据第 02/2025/TT-BGDDT 号《学习者数字能力框架》通告构建，完整覆盖 6 大能力域、24 项子能力、4 个阶段与 8 个级别。'
            ],
            [
                'Kết quả đánh giá và thông tin cá nhân của tôi có bị lưu trên website không?',
                'Are my assessment answers or personal details stored on the website?',
                '我的测评作答与个人信息会被保存在网站服务器上吗？',
                'Tuyệt đối không. Toàn bộ chấm điểm, biểu đồ Radar, lộ trình 30-60-90 ngày và tệp báo cáo (PDF, Word .docx, Excel .xlsx, HTML) đều tạo 100% cục bộ trên trình duyệt của bạn, không gửi về máy chủ.',
                'No. Scoring, radar charts, the 30-60-90 day roadmap and downloadable files (PDF, Word .docx, Excel .xlsx, HTML) are generated 100% locally in your browser with zero server storage.',
                '完全不会。评分计算、雷达图、30-60-90天路线图及报告文件（PDF、Word .docx、Excel .xlsx、HTML）均 100% 在本地浏览器生成，服务器不保存任何记录。'
            ],
        ];
        $domHtml = '<ul>';
        foreach ($dcDomains as $dm) {
            $domHtml .= '<li>' . $escH($dm[$li]) . '</li>';
        }
        $domHtml .= '</ul>';
        $faqHtml = '';
        $faqEntities = [];
        foreach ($dcFaqs as $fq) {
            $faqHtml .= '<h3>' . $escH($fq[$li]) . '</h3><p>' . $escH($fq[$li + 3]) . '</p>';
            $faqEntities[] = [
                '@type' => 'Question',
                'name' => $fq[$li],
                'acceptedAnswer' => ['@type' => 'Answer', 'text' => $fq[$li + 3]],
            ];
        }
        $bodyHtml = '<article>'
            . '<h1>' . $escH($title) . '</h1>'
            . '<p>' . $escH($desc) . '</p>'
            . '<h2>' . $escH($L('6 Miền & 24 Năng lực Thành phần theo Thông tư 02/2025/TT-BGDĐT', '6 Domains & 24 Sub-Competencies under Circular 02/2025/TT-BGDDT', '第 02/2025/TT-BGDDT 号通告六大能力域与 24 项子能力')) . '</h2>'
            . $domHtml
            . '<h2>' . $escH($L('Câu hỏi thường gặp', 'Frequently Asked Questions', '常见问题')) . '</h2>'
            . $faqHtml
            . '<p><a href="' . $escH($baseUrl . $localePrefix . '/hoc-vien/') . '">' . $escH($L('Quay lại Học viện VNEconomics', 'Back to VNEconomics Academy', '返回 VNEconomics 学院')) . '</a></p>'
            . '</article>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => ['WebPage', 'LearningResource'],
            'name' => $title,
            'description' => $desc,
            'url' => $canonical,
            'learningResourceType' => 'Assessment',
            'isAccessibleForFree' => true,
        ];
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'FAQPage',
            'mainEntity' => $faqEntities,
        ];
    }
    // 4e3. Trang Luyện tập (/luyen-tap/ và /luyen-tap/<mục>/).
    // Nội dung phải khớp src/features/practice/practiceContent.ts (tests/practice_page.test.mjs kiểm).
    elseif (count($segments) >= 1 && $segments[0] === 'luyen-tap') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escH = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $prSections = [
            'phien-hom-nay' => ['Phiên luyện tập hôm nay', 'Today\'s practice session', '今日练习', 'Mười câu do trang chọn cho bạn: câu sai đến hạn làm lại, lĩnh vực đang yếu, bài tính toán và câu mới, trộn xen kẽ các chủ đề.', 'Ten questions chosen for you: mistakes due for another try, your weaker fields, calculation problems and new questions, with topics interleaved.', '为你挑选的十道题：到期重做的错题、较弱的领域、计算题与新题，并交错安排不同主题。'],
            'trac-nghiem' => ['Trắc nghiệm có khai mức tự tin', 'Quiz with confidence ratings', '带自信度评估的测验', 'Chọn lĩnh vực và độ khó, trả lời kèm mức tự tin rồi đọc giải thích. Có lượt tốc độ 60 giây và câu hỏi rút từ hơn 200 bài viết trên trang.', 'Pick a field and level, answer with a confidence rating, then read the explanation. Includes a 60-second sprint and questions from more than 200 site articles.', '选择领域与难度，作答时标注自信度，再阅读解析。另有 60 秒速答，以及来自站内 200 多篇文章的题目（英文）。'],
            'bai-tap-tinh-toan' => ['Bài tập tính toán, số mới mỗi lần', 'Calculation problems with new numbers every time', '每次换新数字的计算题', 'Hai mươi lăm dạng bài từ ROAS hòa vốn, trượt giá AMM, F1, Bayes tới cỡ mẫu và CR/AVE. Tự gõ đáp án, có gợi ý công thức, lời giải từng bước và lỗi hay mắc.', 'Twenty-five problem types from break-even ROAS, AMM slippage, F1 and Bayes to sample size and CR/AVE. Type your own answer, with a formula hint, step-by-step solution and the usual trap.', '二十五类题目，涵盖盈亏平衡 ROAS、AMM 滑点、F1、贝叶斯、样本量与 CR/AVE。自行输入答案，附公式提示、分步解答与常见错误。'],
            'the-ghi-nho' => ['Thẻ ghi nhớ xếp lịch bằng FSRS', 'Flashcards scheduled with FSRS', '由 FSRS 安排复习的记忆卡', 'Gần 490 thuật ngữ, mỗi thẻ có lịch ôn riêng theo thuật toán FSRS-6. Nhìn thuật ngữ nhớ nghĩa, hoặc đọc nghĩa rồi tự gõ thuật ngữ.', 'Nearly 490 terms, each with its own FSRS-6 review schedule. See the term and recall the meaning, or read the meaning and type the term.', '近 490 个术语，每张卡按 FSRS-6 算法单独安排复习。可看术语回忆释义，也可看释义输入术语。'],
            'cau-sai' => ['Làm lại câu sai cho đến khi chắc', 'Redo mistakes until they stick', '反复重做错题直到掌握', 'Câu sai tự vào kho và phải làm đúng hai lần, cách nhau ít nhất 3 ngày, mới được gỡ. Đúng ngay sau khi xem đáp án chưa tính là đã nhớ.', 'Wrong answers are collected here and leave only after two correct tries at least 3 days apart. Getting it right just after seeing the answer does not count as remembering.', '答错的题会自动收录，须间隔至少 3 天答对两次才会移除。刚看过答案就答对，不算真正记住。'],
            'thi-thu' => ['Thi thử có tính giờ và phiếu điểm', 'Timed mock exam with a score report', '限时模拟考试与成绩单', 'Đề 10, 20 hoặc 30 câu trộn trắc nghiệm và tính toán. Không báo đúng sai khi đang làm, được đánh dấu câu xem lại, nộp bài mới có điểm thang 10 và lời giải.', 'Papers of 10, 20 or 30 questions mixing quiz and calculation. No feedback while you work, flags for review, then a mark out of 10 with full solutions after you submit.', '10、20 或 30 题的试卷，混合选择题与计算题。作答中不提示对错，可标记待检查，交卷后给出十分制成绩与完整解答。'],
            'phan-tich' => ['Bạn đang mạnh, yếu và tự tin đúng chỗ chưa', 'Where you are strong, weak and overconfident', '你的强项、弱项与自信是否准确', 'Tỷ lệ đúng theo lĩnh vực kèm khoảng tin cậy, so mức tự tin với kết quả thật, lịch thẻ đến hạn 14 ngày, điểm thi qua các lần và tệp sao lưu để chuyển máy.', 'Accuracy by field with confidence intervals, stated confidence against real results, cards due over 14 days, exam marks over time and a backup file for moving devices.', '各领域正确率及置信区间、自信度与实际结果对比、未来 14 天到期卡片、历次考试成绩，以及用于更换设备的备份文件。'],
        ];
        $prFaq = [
            ['Nên bắt đầu từ đâu?', 'Where should I start?', '应该从哪里开始？', 'Vào Phiên hôm nay: mười câu, khoảng 10 phút. Trang tự trộn câu sai đến hạn, lĩnh vực đang yếu và câu mới. Sau đó ôn các thẻ đến hạn.', 'Open Today\'s session: ten questions, about 10 minutes. It mixes mistakes that are due, weaker fields and new questions. Then review the cards that are due.', '打开"今日练习"：十道题，约 10 分钟。系统会混合到期错题、薄弱领域与新题。之后再复习到期的卡片。'],
            ['Vì sao phải chọn mức tự tin trước khi xem đáp án?', 'Why rate my confidence before seeing the answer?', '为什么看答案前要选择自信度？', 'Để phát hiện chỗ bạn tưởng mình biết. Sau khoảng 20 câu, mục Phân tích so mức tự tin đã khai với tỷ lệ đúng thật. Mức tự tin không ảnh hưởng tới điểm.', 'To reveal what you only think you know. After about 20 answers, Analytics compares your stated confidence with your real accuracy. Confidence never affects points.', '为了发现你"以为自己会"的地方。答完约 20 题后，"分析"会比较你标注的自信度与实际正确率。自信度不影响积分。'],
            ['FSRS khác gì cách ôn SM-2 trước đây?', 'How does FSRS differ from the earlier SM-2 schedule?', 'FSRS 与之前的 SM-2 有什么不同？', 'SM-2 nhân khoảng ôn với một hệ số cố định. FSRS ước tính xác suất bạn còn nhớ từng thẻ và hẹn ôn khi xác suất đó xuống tới mức bạn chọn (mặc định 90%). Lịch ôn cũ của bạn được chuyển sang tự động.', 'SM-2 multiplies the interval by a fixed factor. FSRS estimates the probability that you still remember each card and schedules a review when it drops to the level you choose (90% by default). Your old schedule is converted automatically.', 'SM-2 用固定系数放大间隔。FSRS 会估计你仍记得每张卡片的概率，并在其降到你设定的水平（默认 90%）时安排复习。旧的复习计划会自动转换。'],
            ['Luyện tập được bao nhiêu VNE Points?', 'How many VNE Points can I earn here?', '练习能获得多少 VNE 积分？', 'Mỗi câu đúng được 2 điểm, tối đa 40 điểm mỗi ngày. Ba nhiệm vụ ngày cộng thêm 30, 25 và 35 điểm. Cần tài khoản miễn phí để nhận điểm; không có tài khoản vẫn luyện tập đầy đủ.', 'Each correct answer earns 2 points, up to 40 a day. Three daily quests add 30, 25 and 35 points. A free account is needed to collect points; practice itself works fully without one.', '每答对一题得 2 分，每天最多 40 分。三项每日任务另加 30、25 与 35 分。领取积分需要免费账户；没有账户也可完整练习。'],
            ['Kết quả luyện tập lưu ở đâu?', 'Where are my results stored?', '练习结果保存在哪里？', 'Trên trình duyệt đang dùng, không gửi lên máy chủ. Khi đổi máy hoặc trước khi xóa dữ liệu trình duyệt, hãy tải tệp sao lưu ở mục Phân tích rồi nạp lại. Riêng điểm VNE được lưu theo tài khoản.', 'In the browser you are using; they are not sent to the server. Before changing devices or clearing browser data, download the backup file in Analytics and load it again. VNE Points are stored with your account.', '保存在当前浏览器中，不会上传服务器。更换设备或清除浏览器数据之前，请在"分析"中下载备份文件并重新导入。VNE 积分随账户保存。'],
        ];
        $prEvidence = [
            ['Tự nhớ lại tốt hơn đọc lại', 'Recalling beats rereading', '主动回忆优于重读', 'Tổng quan 50 thí nghiệm trong lớp học (5.374 người học): 57% kết quả cho thấy lợi ích từ vừa đến lớn khi học bằng cách tự truy hồi.', 'A review of 50 classroom experiments (5,374 learners) found medium or large benefits from retrieval practice in 57% of the effects.', '一项涵盖 50 个课堂实验（5,374 名学习者）的综述显示，57% 的结果表明提取练习带来中等至较大的收益。', 'Agarwal, Nunes & Blunt (2021), Educational Psychology Review', 'https://doi.org/10.1007/s10648-021-09595-9'],
            ['Làm đúng lại vào nhiều ngày khác nhau', 'Get it right again on other days', '在不同日子里再次答对', 'Với 533 sinh viên, học lại tới khi đúng ở nhiều buổi cách nhau giúp nhớ lâu hơn rõ rệt mà tốn ít lượt luyện thêm. Kho câu sai của trang theo nguyên tắc này.', 'With 533 students, relearning to a correct answer over several spaced sessions clearly improved long-term retention at little extra cost. The mistake list here follows that rule.', '对 533 名学生的研究显示，在多次间隔学习中重新学到答对，能明显延长记忆，且额外练习很少。本页错题本遵循这一原则。', 'Rawson & Dunlosky (2011), Journal of Experimental Psychology: General', 'https://doi.org/10.1037/a0023956'],
            ['Xen kẽ chủ đề, nhưng không phải lúc nào cũng hơn', 'Interleaving helps, though not always', '交错练习有益，但并非总是如此', 'Phân tích gộp 59 nghiên cứu: xen kẽ có lợi ở mức vừa (g = 0,42), với bài toán là g = 0,34, nhưng với học từ vựng thì học theo khối lại tốt hơn (g = −0,39). Vì thế trang xen kẽ câu hỏi và bài tính, còn thẻ thuật ngữ thì cho lọc theo lĩnh vực.', 'A meta-analysis of 59 studies found a moderate benefit (g = 0.42), g = 0.34 for maths, yet blocking worked better for words (g = −0.39). So questions and problems are interleaved here, while term cards can be filtered by field.', '一项涵盖 59 项研究的元分析发现，交错练习总体有中等收益（g = 0.42），数学任务为 g = 0.34，但词汇学习则是集中练习更好（g = −0.39）。因此本页对题目交错安排，而术语卡可按领域筛选。', 'Brunmair & Richter (2019), Psychological Bulletin', 'https://pubmed.ncbi.nlm.nih.gov/31556629/'],
        ];
        $prProblems = [
            ['Doanh thu của sàn từ GMV', 'Marketplace revenue from GMV', '由 GMV 计算平台收入'],
            ['Độ co giãn của cầu theo giá', 'Price elasticity of demand', '需求价格弹性'],
            ['Điểm hòa vốn', 'Break-even point', '盈亏平衡点'],
            ['Lãi suất thực (Fisher)', 'Real interest rate (Fisher)', '实际利率（费雪）'],
            ['Mức tập trung thị trường HHI', 'HHI market concentration', 'HHI 市场集中度'],
            ['Đổi token trên AMM x·y = k', 'Swap on an x·y = k AMM', '在 x·y = k AMM 上兑换'],
            ['Tổn thất tạm thời khi cấp thanh khoản', 'Impermanent loss for liquidity providers', '流动性提供者的无常损失'],
            ['Phí gas theo EIP-1559', 'Gas fee under EIP-1559', 'EIP-1559 下的 gas 费'],
            ['Từ APR sang APY', 'From APR to APY', '从 APR 到 APY'],
            ['Giá thanh lý khoản vay DeFi', 'DeFi loan liquidation price', 'DeFi 贷款清算价格'],
            ['F1 từ ma trận nhầm lẫn', 'F1 from a confusion matrix', '由混淆矩阵计算 F1'],
            ['Báo động đúng hay nhầm (Bayes)', 'True or false alarm (Bayes)', '真警报还是误报（贝叶斯）'],
            ['Chi phí token của trợ lý AI', 'Token cost of an AI assistant', 'AI 助手的 token 成本'],
            ['Độ tương tự cosine của hai vector', 'Cosine similarity of two vectors', '两个向量的余弦相似度'],
            ['Ngưỡng duyệt vay theo chi phí', 'Cost-based approval threshold', '基于成本的审批阈值'],
            ['ROAS hòa vốn', 'Break-even ROAS', '盈亏平衡 ROAS'],
            ['CPA từ CPM, CTR và tỷ lệ chuyển đổi', 'CPA from CPM, CTR and conversion rate', '由 CPM、CTR 与转化率计算 CPA'],
            ['Tỷ số LTV:CAC', 'LTV:CAC ratio', 'LTV:CAC 比率'],
            ['Trị số z của A/B test', 'z-score of an A/B test', 'A/B 测试的 z 值'],
            ['Thời gian hoàn vốn CAC', 'CAC payback period', 'CAC 回收期'],
            ['Cỡ mẫu khảo sát (Cochran)', 'Survey sample size (Cochran)', '调查样本量（Cochran）'],
            ['Độ tin cậy tổng hợp CR', 'Composite reliability (CR)', '组合信度 CR'],
            ['Phương sai trích trung bình AVE', 'Average variance extracted (AVE)', '平均方差提取量 AVE'],
            ['Quy mô tác động Cohen’s d', 'Cohen’s d effect size', 'Cohen’s d 效应量'],
            ['Đa cộng tuyến qua VIF', 'Multicollinearity through VIF', '用 VIF 判断多重共线性'],
        ];
        $prBase = $baseUrl . $localePrefix . '/luyen-tap/';
        $prSlug = $segments[1] ?? '';
        $prName = $L('Luyện tập', 'Practice', '练习');
        $secHtml = '<ul>';
        foreach ($prSections as $slug => $t) {
            $secHtml .= '<li><a href="' . $escH($prBase . $slug . '/') . '">' . $escH($t[$li]) . '</a>: ' . $escH($t[$li + 3]) . '</li>';
        }
        $secHtml .= '</ul>';
        if ($prSlug !== '' && isset($prSections[$prSlug])) {
            $t = $prSections[$prSlug];
            $title = $t[$li] . ' | ' . $prName . ' VNEconomics';
            $desc = $t[$li + 3];
            $listHtml = '';
            if ($prSlug === 'bai-tap-tinh-toan') {
                $listHtml = '<h2>' . $escH($L('Các dạng bài', 'Problem types', '题型')) . '</h2><ul>';
                foreach ($prProblems as $p) {
                    $listHtml .= '<li>' . $escH($p[$li]) . '</li>';
                }
                $listHtml .= '</ul>';
            }
            $bodyHtml = '<section><h1>' . $escH($t[$li]) . '</h1><p>' . $escH($desc) . '</p>' . $listHtml
                . '<h2>' . $escH($L('Các mục khác', 'Other sections', '其他栏目')) . '</h2>' . $secHtml
                . '<p><a href="' . $escH($prBase) . '">← ' . $escH($prName) . '</a></p></section>';
            $prUrl = $prBase . $prSlug . '/';
        } else {
            $title = $L('Luyện tập Kinh tế số, Blockchain, AI, Marketing: trắc nghiệm, bài tính, thi thử | VNEconomics', 'Practise the digital economy, blockchain, AI and marketing: quizzes, problems, mock exams | VNEconomics', '数字经济、区块链、AI 与营销练习：测验、计算题、模拟考试 | VNEconomics');
            $desc = $L('Miễn phí 5 lĩnh vực: kinh tế số, blockchain, AI, digital marketing, nghiên cứu khoa học. Hơn 250 câu trắc nghiệm, 25 dạng bài tính toán, thẻ ghi nhớ FSRS và thi thử có tính giờ.', 'Free practice in 5 fields: digital economy, blockchain, AI, digital marketing and academic research. Over 250 quiz questions, 25 calculation problem types, FSRS flashcards and timed mock exams.', '免费覆盖 5 个领域：数字经济、区块链、AI、数字营销与学术研究。50 道精编测验题、200 多道文章题（英文）、25 类计算题、FSRS 记忆卡与限时模拟考试。');
            $faqHtml = '';
            $faqEntities = [];
            foreach ($prFaq as $f) {
                $faqHtml .= '<h3>' . $escH($f[$li]) . '</h3><p>' . $escH($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $evHtml = '';
            foreach ($prEvidence as $e) {
                $evHtml .= '<h3>' . $escH($e[$li]) . '</h3><p>' . $escH($e[$li + 3]) . ' <a href="' . $escH($e[7]) . '" rel="noopener">' . $escH($e[6]) . '</a></p>';
            }
            $bodyHtml = '<section><h1>' . $escH($L('Luyện tập để nhớ lâu và làm được', 'Practise until you remember it and can use it', '练到记得牢、用得上')) . '</h1><p>' . $escH($desc) . '</p>'
                . '<h2>' . $escH($L('Bảy cách luyện tập', 'Seven ways to practise', '七种练习方式')) . '</h2>' . $secHtml
                . '<h2>' . $escH($L('Vì sao luyện theo cách này', 'Why practise this way', '为什么这样练习')) . '</h2>' . $evHtml
                . '<h2>' . $escH($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $prUrl = $prBase;
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
        $schemas[] = ['@context' => 'https://schema.org', '@type' => ['WebPage', 'LearningResource'], 'name' => $title, 'description' => $desc, 'url' => $prUrl, 'learningResourceType' => 'Practice problem', 'isAccessibleForFree' => true];
    }
    // 4e2. Trung tâm Learn & Earn (/learn-and-earn/ và /learn-and-earn/<mục>/).
    // Nội dung phải khớp src/features/game/hubContent.ts (tests/learn_earn_hub.test.mjs kiểm).
    elseif (count($segments) >= 1 && $segments[0] === 'learn-and-earn') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escH = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $hubSections = [
            'nhiem-vu' => ['Nhiệm vụ hôm nay và chuỗi học', 'Today\'s quests and your streak', '今日任务与学习连胜', 'Năm nhiệm vụ nhỏ mỗi ngày, mục tiêu tuần tự chọn, chuỗi học có thẻ giữ chuỗi và lịch 12 tuần cho thấy bạn học đều đến đâu.', 'Five small quests a day, a weekly goal you choose, a streak with freeze cards and a 12-week calendar of how steadily you study.', '每天五个小任务、自选的每周目标、带保护卡的学习连胜，以及展示学习规律性的 12 周日历。'],
            'lo-trinh' => ['Lộ trình học theo mục tiêu', 'Learning paths by goal', '按目标选择学习路线', 'Bảy lộ trình ghép từ 125 bài thực hành của 16 phòng thí nghiệm: tài chính cá nhân, khởi nghiệp và gọi vốn, đầu tư hiểu rủi ro, blockchain đến DeFi, marketing dựa trên dữ liệu, AI ứng dụng, quản trị DAO. Tiến độ tự cập nhật.', 'Seven paths built from the 125 hands-on lessons of 16 labs: personal finance, startups and fundraising, risk-aware investing, blockchain to DeFi, data-driven marketing, applied AI and DAO governance. Progress updates by itself.', '由 16 个实验室的 125 节实践课组成的七条路线：个人理财、创业与融资、理解风险的投资、从区块链到 DeFi、数据驱动营销、应用 AI、DAO 治理。进度自动更新。'],
            'van-hanh-tai-san' => ['Vận hành tài sản số: hao mòn, bảo trì, hoàn vốn', 'Run digital assets: wear, upkeep, payback', '数字资产运营：损耗、维护与回本', 'Dùng VNE Points triển khai node, cụm GPU, gian hàng tri thức hay trái phiếu xanh. Tài sản sinh điểm theo thời gian và hao mòn dần, nên phải tính khi nào bảo trì và bao lâu hoàn vốn.', 'Spend VNE Points on nodes, GPU clusters, a knowledge store or green bonds. Assets earn over time and wear down, so you work out when to maintain them and how long they take to pay back.', '用 VNE 积分部署节点、GPU 集群、知识商店或绿色债券。资产随时间产生积分并逐渐损耗，需要计算何时维护、多久回本。'],
            'danh-muc-gia-lap' => ['Danh mục đầu tư giả lập 100 triệu đồng', 'A 100-million-dong paper portfolio', '一亿越南盾模拟投资组合', 'Mua bán vàng SJC, quỹ ETF VN30, Bitcoin và Cardano bằng tiền ảo theo giá thị trường thật, có phí và chênh lệch mua bán. So kết quả với gửi tiết kiệm và xem danh mục có dồn quá nhiều vào một chỗ không.', 'Trade SJC gold, the VN30 ETF, Bitcoin and Cardano with virtual cash at real market prices, including fees and the buy–sell spread. Compare with a bank deposit and check how concentrated you are.', '用虚拟资金按真实市场价格买卖 SJC 黄金、VN30 ETF、比特币与 Cardano，计入手续费与买卖价差。与银行存款对比，并检查组合是否过度集中。'],
            'doi-thuong' => ['Đổi VNE Points lấy sách, khóa học, AI Skills', 'Redeem VNE Points for books, courses and AI Skills', '用 VNE 积分兑换图书、课程与 AI Skills', 'Tìm sách và khóa học đang đủ điểm mở khóa, xem những gì đã mở và các quyền lợi khác của điểm VNE. Điểm không quy đổi ra tiền.', 'Find books and courses you can unlock right now, see what you already own and what else points are good for. Points cannot be exchanged for money.', '查找当前积分可解锁的图书与课程，查看已解锁内容以及积分的其他用途。积分不能兑换现金。'],
            'thanh-tich' => ['Huy hiệu và nhật ký điểm', 'Badges and points ledger', '徽章与积分账本', 'Huy hiệu gắn với việc học thật như hoàn thành phòng thí nghiệm, sửa câu sai, giữ danh mục cân bằng; kèm nhật ký từng lần cộng trừ điểm.', 'Badges tied to real learning such as finishing a lab, fixing wrong answers or keeping a balanced portfolio, plus a ledger of every point earned and spent.', '与真实学习挂钩的徽章，例如完成实验室、改正错题、保持组合均衡，并附每笔积分增减的账本。'],
        ];
        $hubPaths = [
            ['Làm chủ tiền của mình', 'Take charge of your money', '掌控自己的钱', 'Biết lương thực nhận, giữ quỹ dự phòng, bóc lãi thật của trả góp, tính trước khoản vay nhà, lương hưu và không mất tiền vì lừa đảo.', 'Know your take-home pay, keep a reserve, uncover the real cost of credit, plan ahead for a home loan and a pension, and keep it all safe from scams.', '了解到手工资、留足应急基金、看清分期的真实利率，提前规划房贷与养老金，并防范诈骗。'],
            ['Nhà sáng lập startup', 'The startup founder', '初创公司创始人', 'Quản được dòng tiền, định giá có cơ sở, hiểu mình còn bao nhiêu sau mỗi vòng gọi vốn và biết lãi lỗ trên từng khách.', 'Manage cash, defend a valuation, know what you keep after each round and see the profit on each customer.', '管好现金流、有依据地估值、清楚每轮融资后还剩多少，并看懂单客盈亏。'],
            ['Nhà đầu tư hiểu rủi ro', 'The risk-aware investor', '理解风险的投资者', 'Biết đo rủi ro, chia vốn và thử sức chịu đựng của danh mục trước khi bỏ tiền thật.', 'Measure risk, split capital and stress-test a portfolio before using real money.', '在投入真实资金前学会衡量风险、分配资金并对组合做压力测试。'],
            ['Từ blockchain đến DeFi', 'From blockchain to DeFi', '从区块链到 DeFi', 'Hiểu khối, chữ ký, đồng thuận rồi mới bước vào AMM, cho vay, thanh lý và cách đọc tokenomics.', 'Understand blocks, signatures and consensus first, then AMMs, lending, liquidation and how to read tokenomics.', '先理解区块、签名与共识，再进入 AMM、借贷、清算以及如何读懂代币经济学。'],
            ['Marketing dựa trên dữ liệu', 'Data-driven marketing', '数据驱动的营销', 'Từ lãi lỗ một đơn hàng tới thử nghiệm A/B, chia ngân sách, giá trị vòng đời khách, SEO và tìm kiếm AI.', 'From the profit on one order to A/B tests, budget allocation, customer lifetime value, SEO and AI search.', '从单笔订单盈亏到 A/B 测试、预算分配、客户终身价值、SEO 与 AI 搜索。'],
            ['AI ứng dụng trong kinh doanh', 'Applied AI for business', '商业应用 AI', 'Làm sạch dữ liệu, dựng mô hình, chấm điểm trung thực và giám sát khi đưa vào dùng.', 'Clean data, build models, score them honestly and monitor them in production.', '清洗数据、建立模型、诚实评估，并在上线后持续监控。'],
            ['Quản trị phi tập trung', 'Decentralised governance', '去中心化治理', 'Hiểu luật biểu quyết, ủy quyền DRep, ngân khố và cách chống tấn công quản trị.', 'Understand voting rules, DRep delegation, treasuries and defences against governance attacks.', '理解投票规则、DRep 委托、国库以及如何防御治理攻击。'],
        ];
        $hubLabs = [
            '/mo-phong/blockchain/' => ['Mô phỏng Blockchain', 'Blockchain Simulator', '区块链模拟器', 12],
            '/mo-phong/defi-lab/' => ['Phòng Thí nghiệm DeFi', 'DeFi Lab', 'DeFi 实验室', 6],
            '/mo-phong/dao-drep/' => ['DAO & DRep', 'DAO & DRep Lab', 'DAO 与 DRep 实验室', 7],
            '/mo-phong/tokenomics/' => ['Tokenomics', 'Tokenomics Lab', '代币经济学实验室', 8],
            '/mo-phong/tai-chinh-ca-nhan/' => ['Tài chính cá nhân', 'Personal Finance Lab', '个人理财实验室', 8],
            '/mo-phong/tinh-huong-dau-tu/' => ['La bàn Tình huống Đầu tư Cá nhân', 'Personal Investment Scenario Compass', '个人投资情景罗盘', 14],
            '/mo-phong/quyet-dinh-nghi-huu/' => ['Quyết định Nghỉ hưu Tối ưu', 'Optimal Retirement Decision Lab', '最优退休决策实验室', 8],
            '/mo-phong/an-toan-so/' => ['An toàn số & Chống lừa đảo', 'Digital Safety & Scam Lab', '数字安全与反诈实验室', 8],
            '/mo-phong/khoi-nghiep-goi-von/' => ['Khởi nghiệp & Gọi vốn', 'Startup & Fundraising Lab', '创业与融资实验室', 8],
            '/mo-phong/san-vi-mo/' => ['Danh mục Vĩ mô', 'Macro Portfolio Lab', '宏观组合实验室', 7],
            '/mo-phong/chinh-sach-tien-te/' => ['Chính sách Tiền tệ', 'Monetary Policy Lab', '货币政策实验室', 7],
            '/mo-phong/ai-data-lab/' => ['AI & Dữ liệu', 'AI & Data Lab', 'AI 与数据实验室', 7],
            '/mo-phong/marketing-sim/' => ['Phòng Thí nghiệm Marketing', 'Marketing Lab', '营销实验室', 8],
            '/mo-phong/seo-tim-kiem-ai/' => ['SEO & Tìm kiếm AI', 'SEO & AI Search Lab', 'SEO 与 AI 搜索实验室', 7],
            '/mo-phong/van-hanh-thuong-mai-dien-tu/' => ['Vận hành TMĐT', 'E-commerce Operations Lab', '电商运营实验室', 8],
            '/mo-phong/kinh-te-hoc-hanh-vi/' => ['Kinh tế học hành vi', 'Behavioral Economics Lab', '行为经济学实验室', 9],
            '/mo-phong/kinh-te-nen-tang/' => ['Kinh tế nền tảng', 'Platform Economics Lab', '平台经济实验室', 7],
        ];
        $hubFaq = [
            ['VNE Points có đổi ra tiền được không?', 'Can VNE Points be exchanged for money?', 'VNE 积分可以兑换现金吗？', 'Không. VNE Points là điểm học tập nội bộ, dùng để mở khóa sách, khóa học, AI Skills và chơi các sàn mô phỏng. Trang không thu tiền, không trả tiền và không bán điểm.', 'No. VNE Points are internal learning points used to unlock books, courses and AI Skills and to play the simulated exchanges. The site takes no money, pays no money and sells no points.', '不可以。VNE 积分是站内学习积分，用于解锁图书、课程、AI Skills 以及参与模拟交易所。本站不收费、不付款，也不出售积分。'],
            ['Tôi có cần tài khoản không?', 'Do I need an account?', '需要注册账户吗？', 'Không bắt buộc. Tiến độ được lưu trên trình duyệt đang dùng. Đăng nhập thì điểm, chuỗi điểm danh và tài nguyên đã mở được lưu trên máy chủ; tiến độ bài học và danh mục giả lập vẫn nằm trên thiết bị.', 'No. Progress is stored in the browser you use. When you sign in, points, check-in streak and unlocked items are saved on the server; lesson progress and the paper portfolio stay on your device.', '不是必需的。进度保存在当前浏览器中。登录后，积分、签到连胜与已解锁内容会保存到服务器；课程进度与模拟组合仍保存在本设备。'],
            ['Lỡ một ngày thì chuỗi học có mất không?', 'Do I lose my streak if I miss a day?', '错过一天会失去连胜吗？', 'Cứ 7 ngày liên tiếp bạn nhận một thẻ giữ chuỗi, giữ tối đa hai thẻ. Khi lỡ một ngày, thẻ tự dùng và chuỗi được giữ. Hết thẻ thì chuỗi bắt đầu lại. Ngày tính theo giờ Việt Nam.', 'Every 7 consecutive days earns a freeze card, up to two. A missed day uses one automatically and keeps the streak. With no cards left the streak restarts. Days follow Vietnam time.', '每连续 7 天获得一张保护卡，最多两张。错过一天时自动使用一张并保留连胜；没有保护卡则重新开始。日期按越南时间计算。'],
            ['Giá trong danh mục giả lập lấy từ đâu?', 'Where do the paper-portfolio prices come from?', '模拟组合的价格来自哪里？', 'Bitcoin và Cardano theo Binance quy đổi sang tiền Việt, vàng theo bảng giá SJC (bán ra theo giá mua vào của SJC), quỹ VN30 theo mã E1VFVN30 trên HOSE. Khi không lấy được giá thật, trang tạm khóa đặt lệnh thay vì dùng giá mẫu.', 'Bitcoin and Cardano follow Binance converted to dong, gold follows the SJC board (you sell at the SJC buying price), and the VN30 fund follows E1VFVN30 on HOSE. When no real price is available, trading pauses instead of using sample prices.', '比特币与 Cardano 采用 Binance 价格并换算为越南盾，黄金采用 SJC 牌价（卖出按 SJC 回购价），VN30 基金采用 HOSE 的 E1VFVN30。无法获取真实价格时会暂停交易，而不会使用示例价格。'],
            ['Đây có phải lời khuyên đầu tư không?', 'Is this investment advice?', '这是投资建议吗？', 'Không. Mọi giao dịch đều giả lập để học cách tính rủi ro, phí và phân bổ vốn. Kết quả trên tiền ảo không cho biết kết quả với tiền thật.', 'No. All trades are simulated so you can learn about risk, fees and allocation. Results with virtual cash say nothing about results with real money.', '不是。所有交易均为模拟，用于学习风险、费用与资金配置。虚拟资金的结果不代表真实资金的结果。'],
        ];
        $hubBase = $baseUrl . $localePrefix . '/learn-and-earn/';
        $hubSlug = $segments[1] ?? '';
        $hubName = $L('Learn & Earn', 'Learn & Earn', '边学边赚 Learn & Earn');
        $secHtml = '<ul>';
        foreach ($hubSections as $slug => $t) {
            $secHtml .= '<li><a href="' . $escH($hubBase . $slug . '/') . '">' . $escH($t[$li]) . '</a>: ' . $escH($t[$li + 3]) . '</li>';
        }
        $secHtml .= '</ul>';
        $pathHtml = '<ol>';
        $pathItems = [];
        foreach ($hubPaths as $i => $t) {
            $pathHtml .= '<li><strong>' . $escH($t[$li]) . '</strong>: ' . $escH($t[$li + 3]) . '</li>';
            $pathItems[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $t[$li], 'description' => $t[$li + 3]];
        }
        $pathHtml .= '</ol>';
        $labHtml = '<ul>';
        foreach ($hubLabs as $path => $t) {
            $labHtml .= '<li><a href="' . $escH($baseUrl . $localePrefix . $path) . '">' . $escH($t[$li]) . '</a> (' . $t[3] . ' ' . $L('bài', 'lessons', '课') . ')</li>';
        }
        $labHtml .= '</ul>';
        if ($hubSlug !== '' && isset($hubSections[$hubSlug])) {
            $t = $hubSections[$hubSlug];
            $title = $t[$li] . ' | ' . $hubName . ' VNEconomics';
            $desc = $t[$li + 3];
            $bodyHtml = '<section><h1>' . $escH($t[$li]) . '</h1><p>' . $escH($desc) . '</p>'
                . ($hubSlug === 'lo-trinh' ? $pathHtml . $labHtml : '')
                . '<h2>' . $escH($L('Các mục khác', 'Other sections', '其他栏目')) . '</h2>' . $secHtml
                . '<p><a href="' . $escH($hubBase) . '">← ' . $escH($hubName) . '</a></p></section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'WebPage', 'name' => $title, 'description' => $desc, 'url' => $hubBase . $hubSlug . '/', 'isAccessibleForFree' => true];
        } else {
            $title = $L('Learn & Earn: học kinh tế số bằng thực hành, tích VNE Points | VNEconomics', 'Learn & Earn: learn the digital economy by doing, collect VNE Points | VNEconomics', '边学边赚：动手学习数字经济，积累 VNE 积分 | VNEconomics');
            $desc = $L(
                'Trung tâm học thực hành miễn phí: 125 bài ở 16 phòng thí nghiệm, 7 lộ trình, nhiệm vụ mỗi ngày, danh mục đầu tư giả lập theo giá thật và VNE Points để mở khóa sách, khóa học, AI Skills.',
                'A free hands-on learning hub: 125 lessons in 16 labs, 7 paths, daily quests, a paper portfolio at real prices and VNE Points that unlock books, courses and AI Skills.',
                '免费的动手学习中心：16 个实验室 125 课、7 条路线、每日任务、按真实价格的模拟组合，以及可解锁图书、课程与 AI Skills 的 VNE 积分。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($hubFaq as $f) {
                $faqHtml .= '<h3>' . $escH($f[$li]) . '</h3><p>' . $escH($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escH($L('Học bằng cách làm, tích điểm để học tiếp', 'Learn by doing, earn points to learn more', '在实践中学习，用积分继续学习')) . '</h1><p>' . $escH($desc) . '</p>' . $secHtml
                . '<h2>' . $escH($L('Lộ trình học', 'Learning paths', '学习路线')) . '</h2>' . $pathHtml
                . '<h2>' . $escH($L('Phòng thí nghiệm', 'Labs', '实验室')) . '</h2>' . $labHtml
                . '<h2>' . $escH($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'WebPage', 'name' => $title, 'description' => $desc, 'url' => $hubBase, 'isAccessibleForFree' => true];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'ItemList', 'name' => $L('Lộ trình học', 'Learning paths', '学习路线'), 'itemListElement' => $pathItems];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4f. Phòng Thí nghiệm AI & Dữ liệu (/mo-phong/ai-data-lab/ và /mo-phong/ai-data-lab/<bài>/).
    // Danh sách bài phải khớp src/features/sim/aidata/aiContent.ts (tests/ai_data_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'ai-data-lab') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escA = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $aiModules = [
            'du-lieu-ban-lam-sach' => ['Dữ liệu bẩn và làm sạch dữ liệu', 'Dirty data and data cleaning', '脏数据与数据清洗', 'Làm bẩn 1.000 hồ sơ vay thật bằng ô trống, lỗi nhập, dòng trùng; tự chọn cách làm sạch và đo xem mô hình chấm điểm tốt lên hay tệ đi. Có công cụ soi CSV của bạn ngay trên trình duyệt.', 'Corrupt 1,000 real loan files with blanks, typos and duplicates, pick a cleaning recipe and measure whether the credit model gets better or worse. Includes a CSV profiler that runs in your browser.', '给 1,000 份真实贷款档案制造空值、录入错误与重复行，自选清洗方法，测量信用评分模型是变好还是变差。附带在浏览器内运行的 CSV 体检工具。'],
            'qua-khop-bias-variance' => ['Quá khớp, độ chệch – phương sai và kiểm định chéo', 'Overfitting, bias–variance and cross-validation', '过拟合、偏差–方差与交叉验证', 'Khớp đường cong bậc 1 đến 15 vào dữ liệu nhiễu: sai số trên tập huấn luyện luôn giảm, sai số trên dữ liệu mới thì không. Dùng ridge và kiểm định chéo 5 lớp để chọn mô hình.', 'Fit polynomials of degree 1 to 15 to noisy data: training error always falls, error on new data does not. Use ridge and 5-fold cross-validation to choose.', '用 1 到 15 次多项式拟合带噪数据：训练误差一直下降，新数据上的误差却不然。用岭回归与 5 折交叉验证选模型。'],
            'cham-diem-tin-dung-roc' => ['Chấm điểm tín dụng: logistic, ROC/AUC và ma trận chi phí', 'Credit scoring: logistic regression, ROC/AUC and the cost matrix', '信用评分：逻辑回归、ROC/AUC 与成本矩阵', 'Huấn luyện hồi quy logistic thật trên dữ liệu tín dụng, đọc tỷ số odds, vẽ ROC, tính AUC, thấy "nghịch lý độ chính xác" và chọn ngưỡng duyệt vay theo chi phí thật của ngân hàng.', 'Train a real logistic regression on credit data, read the odds ratios, draw the ROC curve, compute AUC, meet the accuracy paradox and set the approval cut-off by the bank’s real costs.', '在信用数据上训练真实的逻辑回归，解读优势比，绘制 ROC 曲线、计算 AUC，认识“准确率悖论”，并按银行真实成本设定审批阈值。'],
            'cay-quyet-dinh-rung-ngau-nhien' => ['Cây quyết định, rừng ngẫu nhiên và giải thích mô hình', 'Decision trees, random forests and model explanation', '决策树、随机森林与模型解释', 'Trồng cây CART đọc được bằng mắt, xem cây sâu quá thì học vẹt; ghép trăm cây thành rừng ngẫu nhiên và đo biến nào quan trọng bằng phép hoán vị.', 'Grow a CART tree you can read, see a deep tree memorise; combine a hundred trees into a random forest and measure which variables matter by permutation.', '训练一棵肉眼可读的 CART 决策树，看树太深时如何死记硬背；把上百棵树组成随机森林，并用置换法衡量哪些变量重要。'],
            'chuoi-thoi-gian-ro-ri' => ['Dự báo chuỗi thời gian và bẫy rò rỉ dữ liệu', 'Time-series forecasting and data leakage', '时间序列预测与数据泄漏陷阱', 'Dự báo VN-Index và Bitcoin ngày mai tăng hay giảm trên giá thật. So chia ngẫu nhiên với kiểm định trượt, cài thử một đặc trưng "nhìn trộm tương lai" và chạy chiến lược có phí giao dịch.', 'Forecast whether the VN-Index and Bitcoin rise tomorrow on real prices. Compare a random split with walk-forward testing, plant a feature that peeks into the future and run the strategy with trading costs.', '基于真实价格预测 VN 指数与比特币明天涨跌。比较随机划分与滚动前推检验，植入一个“偷看未来”的特征，并在计入交易费用后运行策略。'],
            'rag-truy-hoi-chi-phi-token' => ['RAG: truy hồi tài liệu, chấm điểm và chi phí token', 'RAG: retrieval, evaluation and token cost', 'RAG：文档检索、评测与 token 成本', 'Dựng bộ máy truy hồi BM25 trên kho AI Skills của VNEconomics, chấm Recall@k và MRR với 12 câu hỏi có đáp án, rồi tính chi phí 1.000 câu hỏi theo bảng giá mô hình ngôn ngữ hôm nay.', 'Build a BM25 retriever over the VNEconomics AI Skills library, score Recall@k and MRR on 12 answered questions, then price 1,000 queries with today’s language-model rates.', '在 VNEconomics AI Skills 库上构建 BM25 检索器，用 12 道带答案的问题评测 Recall@k 与 MRR，再按今日大模型价格计算 1,000 次提问的成本。'],
            'giam-sat-drift-mlops' => ['MLOps: giám sát trôi dạt (PSI) và tái huấn luyện', 'MLOps: drift monitoring (PSI) and retraining', 'MLOps：漂移监控（PSI）与再训练', 'Đo PSI trên dữ liệu thị trường thật theo từng quý, giả lập khách vay thay đổi sau lạm phát để xem AUC rơi, và so mô hình "huấn luyện một lần" với "tái huấn luyện định kỳ".', 'Measure PSI on real market data quarter by quarter, simulate borrowers changing after inflation to watch AUC fall, and compare a train-once model with periodic retraining.', '按季度在真实市场数据上测量 PSI，模拟通胀后借款人画像变化并观察 AUC 下滑，比较“只训练一次”与“定期再训练”。'],
        ];
        $aiFaq = [
            ['Phòng Thí nghiệm AI & Dữ liệu dùng dữ liệu gì?', 'What data does the AI & Data Lab use?', 'AI 与数据实验室使用哪些数据？', 'Bộ hồ sơ tín dụng thật UCI Statlog German Credit (1.000 hồ sơ, 30% nợ xấu, giấy phép CC BY 4.0); giá đóng cửa ngày thật của VN-Index (VPS) và Bitcoin (Yahoo Finance); bảng giá mô hình ngôn ngữ từ OpenRouter; kho AI Skills của VNEconomics làm tài liệu cho RAG. Khi chưa tải được, trang dùng dữ liệu tổng hợp và ghi rõ.', 'The real UCI Statlog German Credit data (1,000 files, 30% defaults, CC BY 4.0); real daily closes of the VN-Index (VPS) and Bitcoin (Yahoo Finance); language-model prices from OpenRouter; and the VNEconomics AI Skills library as the RAG corpus. If loading fails the page uses clearly labelled synthetic data.', '真实的 UCI Statlog 德国信用数据（1,000 份档案，30% 违约，CC BY 4.0 许可）；VN 指数（VPS）与比特币（Yahoo Finance）的真实日收盘价；来自 OpenRouter 的大模型价格；以及作为 RAG 语料的 VNEconomics AI Skills 库。加载失败时使用明确标注的合成数据。'],
            ['Các mô hình có chạy thật không hay chỉ là công thức minh họa?', 'Do the models really run, or are they illustrative formulas?', '模型是真的在运行，还是示意公式？', 'Chạy thật ngay trên trình duyệt của bạn: hồi quy logistic giải bằng Newton–IRLS, cây CART chia theo Gini, rừng ngẫu nhiên bootstrap, BM25, PSI, kiểm định trượt. Mỗi lần đổi tham số là một lần huấn luyện lại; mọi con số trên trang đều tính từ dữ liệu.', 'They really run in your browser: logistic regression solved by Newton–IRLS, CART trees split on Gini, bootstrap random forests, BM25, PSI and walk-forward testing. Every parameter change retrains; every number on the page is computed from data.', '真实地在你的浏览器中运行：用 Newton–IRLS 求解的逻辑回归、按 Gini 分裂的 CART 树、自助法随机森林、BM25、PSI 与滚动前推检验。每次改参数都会重新训练，页面上每个数字都由数据计算得出。'],
            ['Vì sao bỏ biến giới tính và quốc tịch trong dữ liệu tín dụng?', 'Why are sex and foreign-worker status removed from the credit data?', '为什么在信用数据中去掉性别与外籍劳工变量？', 'Bộ dữ liệu gốc có hai biến này, nhưng dùng chúng để xét duyệt vay là phân biệt đối xử và trái nguyên tắc AI có trách nhiệm. Lưu ý: bỏ biến chưa đủ bảo đảm công bằng vì các biến khác có thể "đại diện" cho chúng; cần kiểm tra kết quả theo nhóm.', 'The original data includes them, but using them to approve loans is discriminatory and against responsible-AI principles. Note that dropping a variable is not enough for fairness, since other variables can proxy for it; outcomes should be checked by group.', '原始数据包含这两个变量，但用它们审批贷款属于歧视，违背负责任 AI 原则。注意：删除变量不足以保证公平，其他变量可能成为其代理，应按群体检查结果。'],
            ['Có thể dự báo giá chứng khoán hay Bitcoin để kiếm lời bằng mô hình ở bài 5 không?', 'Can the lesson 5 model forecast stocks or Bitcoin for profit?', '第 5 课的模型能预测股票或比特币来赚钱吗？', 'Không nên kỳ vọng. Bài 5 cho thấy độ chính xác thật thường chỉ quanh 50–55% và lợi thế nhỏ dễ bị phí giao dịch xóa sạch; kết quả rất cao gần như luôn do rò rỉ dữ liệu. Đây là công cụ học tập, không phải khuyến nghị đầu tư.', 'Do not expect to. Lesson 5 shows honest accuracy usually sits around 50–55% and small edges vanish after costs; very high scores almost always come from leakage. It is a learning tool, not investment advice.', '不要抱此期望。第 5 课表明真实准确率通常只有 50–55%，微小优势很容易被交易费用抹平；极高的分数几乎都来自数据泄漏。这是学习工具，不构成投资建议。'],
            ['Tiến độ và CSV của tôi có bị gửi lên máy chủ không?', 'Are my progress and CSV sent to a server?', '我的进度与 CSV 会上传服务器吗？', 'Không. Tiến độ lưu trên trình duyệt; tệp CSV được đọc và phân tích ngay trên máy bạn. Chỉ khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt mới được gửi tới nhà cung cấp AI bằng khóa cá nhân (BYOK) của bạn.', 'No. Progress stays in your browser and CSV files are read and analysed on your device. Only when you ask the AI advisor are summary numbers sent to your AI provider with your own key (BYOK).', '不会。进度保存在浏览器中，CSV 文件在你的设备上读取和分析。只有当你向 AI 顾问提问时，摘要数字才会用你自己的密钥（BYOK）发送给 AI 服务商。'],
        ];
        $aiBase = $baseUrl . $localePrefix . '/mo-phong/ai-data-lab/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Thí nghiệm AI & Dữ liệu', 'AI & Data Lab', 'AI 与数据实验室');
        $listHtml = '<ol>';
        foreach ($aiModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escA($aiBase . $slug . '/') . '">' . $escA($t[$li]) . '</a>: ' . $escA($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($aiModules[$modSlug])) {
            $t = $aiModules[$modSlug];
            $idx = array_search($modSlug, array_keys($aiModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Thí nghiệm AI & Dữ liệu | VNEconomics', 'lesson ' . $idx . ' AI & Data Lab | VNEconomics', '第 ' . $idx . ' 课 AI 与数据实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Mô hình chạy thật trên trình duyệt với dữ liệu thật, miễn phí.', 'Real models running in your browser on real data, free.', '真实模型在浏览器中基于真实数据运行，免费。');
            $bodyHtml = '<section><h1>' . $escA($t[$li]) . '</h1><p>' . $escA($desc) . '</p><h2>' . $escA($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escA($aiBase) . '">' . $escA('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $aiBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $aiBase],
            ];
        } else {
            $title = $L('Phòng Thí nghiệm AI & Dữ liệu: học máy, chấm điểm tín dụng, RAG và MLOps trên dữ liệu thật | VNEconomics', 'AI & Data Lab: machine learning, credit scoring, RAG and MLOps on real data | VNEconomics', 'AI 与数据实验室：基于真实数据的机器学习、信用评分、RAG 与 MLOps | VNEconomics');
            $desc = $L(
                '7 bài thực hành khoa học dữ liệu với mô hình chạy thật trên trình duyệt: làm sạch 1.000 hồ sơ tín dụng UCI, quá khớp và kiểm định chéo, hồi quy logistic với ROC/AUC và ma trận chi phí, cây quyết định và rừng ngẫu nhiên, dự báo VN-Index và Bitcoin với bẫy rò rỉ dữ liệu, RAG với BM25 và chi phí token, giám sát trôi dạt PSI.',
                '7 hands-on data-science lessons with real models running in your browser: clean 1,000 UCI credit files, overfitting and cross-validation, logistic regression with ROC/AUC and a cost matrix, decision trees and random forests, VN-Index and Bitcoin forecasting with the leakage trap, RAG with BM25 and token costs, and PSI drift monitoring.',
                '7 个在浏览器中运行真实模型的数据科学实验：清洗 1,000 份 UCI 信用档案、过拟合与交叉验证、带 ROC/AUC 与成本矩阵的逻辑回归、决策树与随机森林、VN 指数与比特币预测及数据泄漏陷阱、BM25 检索与 token 成本的 RAG、PSI 漂移监控。'
            );
            $faqHtml = '';
            $faqEntities = [];
            foreach ($aiFaq as $f) {
                $faqHtml .= '<h3>' . $escA($f[$li]) . '</h3><p>' . $escA($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escA($courseName) . '</h1><p>' . $escA($desc) . '</p><h2>' . $escA($L('Lộ trình 7 bài', 'The 7-lesson path', '7 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escA($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $aiBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4g. Phòng Thí nghiệm Phản biện Khoa học (/mo-phong/hoi-dong-khoa-hoc/ và /mo-phong/hoi-dong-khoa-hoc/<bài>/).
    // Danh sách bài phải khớp src/features/sim/council/acContent.ts (tests/academic_council.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'hoi-dong-khoa-hoc') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escC = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $acModules = [
            'khoang-trong-nghien-cuu' => ['Khoảng trống nghiên cứu: "chưa ai làm ở Việt Nam" có đúng không?', 'Research gaps: is "nobody has studied this in Vietnam" true?', '研究空白："越南还没人研究过"是真的吗？', 'Gõ từ khóa đề tài, quét bài báo thật trên Crossref để xem ai đã làm, đăng ở đâu, năm nào, và đã có bài nào về Việt Nam. Sau đó chấm khoảng trống theo ba cấp hội đồng và tạo câu truy vấn Scopus, Web of Science.', 'Type your topic keywords and scan real papers on Crossref to see who has done it, where, when, and whether Vietnam is already covered. Then grade your gap at three council levels and generate Scopus and Web of Science queries.', '输入选题关键词，在 Crossref 上扫描真实论文，看谁做过、发表在哪、哪一年、是否已有关于越南的研究。然后按三个评审级别给研究空白打分，并生成 Scopus 与 Web of Science 检索式。'],
            'co-mau-luc-thong-ke' => ['Cỡ mẫu và lực thống kê: vì sao "10 lần số mũi tên" không đủ', 'Sample size and power: why the "10-times rule" is not enough', '样本量与统计功效：为什么"10 倍法则"不够', 'Tính cỡ mẫu bằng phân phối F phi trung tâm như G*Power, so với căn bậc hai nghịch đảo của PLS-SEM và quy tắc 10 lần. Chạy 400 nghiên cứu giả lập để tự kiểm chứng con số và thấy nghiên cứu thiếu lực thổi phồng hiệu ứng ra sao.', 'Compute sample size with the noncentral F distribution, as G*Power does, and compare it with the PLS-SEM inverse square root method and the 10-times rule. Run 400 simulated studies to verify the number and see how underpowered studies inflate effects.', '像 G*Power 一样用非中心 F 分布计算样本量，并与 PLS-SEM 的平方根倒数法和 10 倍法则比较。运行 400 个模拟研究来验证结果，看功效不足的研究如何夸大效应。'],
            'thang-do-cr-ave-htmt' => ['Kiểm định thang đo: Alpha, CR, AVE, HTMT trên dữ liệu của bạn', 'Scale validation: alpha, CR, AVE and HTMT on your own data', '量表检验：用你自己的数据计算 Alpha、CR、AVE、HTMT', 'Tải tệp CSV khảo sát Likert hoặc dùng bộ mẫu để tính hệ số tải, Cronbach alpha, CR, AVE, Fornell–Larcker, HTMT kèm khoảng tin cậy bootstrap và kiểm tra Harman. Thử thêm mục hỏi hỏng, sai lệch phương pháp chung để thấy chỉ số nào bắt được lỗi.', 'Upload a Likert survey CSV or use the sample to compute loadings, Cronbach’s alpha, CR, AVE, Fornell–Larcker, HTMT with bootstrap intervals and Harman’s test. Add broken items or common method bias and see which index catches the problem.', '上传李克特量表 CSV 或使用示例数据，计算因子载荷、Cronbach α、CR、AVE、Fornell–Larcker、带自助法区间的 HTMT 以及 Harman 检验。加入有问题的题项或共同方法偏差，看哪个指标能发现问题。'],
            'noi-sinh-nhan-qua' => ['Nội sinh và nhân quả: OLS, biến công cụ, khác biệt trong khác biệt', 'Endogeneity and causality: OLS, instruments and difference-in-differences', '内生性与因果：OLS、工具变量与双重差分', 'Dữ liệu mô phỏng có sẵn đáp án: bỏ sót một biến là OLS sai có hệ thống, tăng mẫu không cứu được. Thử biến công cụ mạnh, yếu, vi phạm loại trừ; thử DiD khi xu hướng song song đúng và sai.', 'Simulated data with a known answer: omit one variable and OLS is systematically wrong, no matter how large the sample. Try strong, weak and invalid instruments, then DiD with and without parallel trends.', '已知答案的模拟数据：遗漏一个变量，OLS 就会系统性出错，加大样本也无济于事。试用强、弱、无效的工具变量，再看平行趋势成立与不成立时的双重差分。'],
            'p-hacking-tai-lap' => ['P-hacking và khủng hoảng tái lập: nhào nặn đến khi p < 0,05', 'P-hacking and the replication crisis: torturing data until p < 0.05', 'P 值操纵与可重复性危机：把数据折腾到 p < 0.05', 'Bật từng thủ thuật (đo hai biến phụ thuộc, thu thêm mẫu, tách nhóm, bỏ điều kiện, loại ngoại lai) trên dữ liệu không có hiệu ứng nào và xem tỷ lệ "phát hiện" giả tăng từ 5% lên hơn 80%. Tính xác suất một kết quả có ý nghĩa là thật.', 'Switch on each trick (two outcomes, adding participants, subgroups, dropping a condition, removing outliers) on data with no effect at all and watch false discoveries climb from 5% to over 80%. Then compute the chance that a significant result is true.', '在完全没有效应的数据上逐一开启各种手法（两个因变量、追加样本、分组、删除条件、剔除离群值），看假"发现"率如何从 5% 升到 80% 以上。再计算显著结果为真的概率。'],
            'thanh-tra-so-lieu-grim-statcheck' => ['Thanh tra số liệu: GRIM, giới hạn SD và statcheck', 'Data forensics: GRIM, SD bounds and statcheck', '数据核查：GRIM、标准差界限与 statcheck', 'Dán đoạn kết quả thống kê, trang tính lại từng p-value và chỉ ra chỗ khai sai. Kiểm tra trung bình trong bảng có thể tồn tại với cỡ mẫu đó không. Đây là hai phép kiểm người bình duyệt làm được chỉ từ bản PDF.', 'Paste a results paragraph and the page recomputes every p-value and flags misreporting. Check whether a reported mean can exist at that sample size. Both checks need nothing but the PDF.', '粘贴结果段落，页面会重新计算每个 p 值并标出误报。检查所报告的均值在该样本量下是否可能存在。审稿人只凭 PDF 就能做这两项检查。'],
            'trich-dan-apa-bai-bi-rut' => ['Kiểm toán trích dẫn: APA 7, DOI giả và bài đã bị rút', 'Citation audit: APA 7, fake DOIs and retracted papers', '引文审计：APA 7、虚假 DOI 与被撤稿论文', 'Dán bài và danh mục tài liệu: tìm trích dẫn mồ côi, tài liệu thừa, lỗi APA 7, câu chữ sáo rỗng. Đối chiếu từng mục với Crossref để bắt DOI không tồn tại, DOI trỏ sang bài khác, bài đã bị rút và gợi ý DOI còn thiếu.', 'Paste your text and reference list to find orphan citations, unused entries, APA 7 errors and clichés. Each entry is checked against Crossref to catch non-existent DOIs, DOIs pointing to another paper, retracted papers and missing DOIs.', '粘贴正文与参考文献：查找孤立引用、多余条目、APA 7 错误与套话。逐条与 Crossref 核对，发现不存在的 DOI、指向其他论文的 DOI、已撤稿论文，并建议缺失的 DOI。'],
            'khai-bao-ai-liem-chinh' => ['Khai báo AI và liêm chính: làm gì được, gì phải khai, gì bị cấm', 'AI disclosure and integrity: allowed, disclosed or forbidden', 'AI 披露与诚信：可做、须披露、被禁止', '10 tình huống thật của sinh viên và giảng viên theo Thông tư 49/2026/TT-BGDĐT, hướng dẫn liêm chính của Bộ Khoa học và Công nghệ và thông lệ COPE. Tạo sẵn đoạn khai báo dùng AI và bảng đóng góp tác giả CRediT.', 'Ten realistic student and faculty cases under Vietnam’s Circular 49/2026/TT-BGDDT, the Ministry of Science and Technology integrity guidance and COPE practice. Generate an AI-use statement and a CRediT author contribution statement.', '依据越南第 49/2026/TT-BGDDT 号通知、科技部诚信指引与 COPE 惯例，判断 10 个师生真实情境。自动生成 AI 使用声明与 CRediT 作者贡献声明。'],
            'dau-truong-phan-bien' => ['Đấu trường phản biện: bạn ngồi ghế Reviewer #2', 'Peer-review arena: you are Reviewer #2', '评审竞技场：你就是审稿人 #2', 'Nhận một hồ sơ bản thảo có lỗi cài sẵn, qua 4 vòng: sàng lọc, tìm lỗi, ra quyết định, trả lời phản biện. Chấm điểm theo đáp án, đạt từ 75/100 nhận VNE. Hoặc đưa hồ sơ của chính bạn ra 4 vòng hội đồng với 6 kiểu phản biện.', 'Receive a manuscript file with planted flaws and go through four rounds: screening, finding flaws, recommending a decision, answering reviewers. Score 75/100 against the answer key to earn VNE. Or put your own project through a four-round council with six reviewer types.', '接收一份预埋缺陷的稿件档案，经历四轮：初审、找错、给出决定、回复审稿意见。按答案评分，达到 75/100 可获 VNE。也可让自己的课题接受六类审稿人的四轮评审。'],
        ];
        $acFaq = [
            ['Bản thảo và dữ liệu khảo sát của tôi có bị gửi đi đâu không?', 'Are my manuscript and survey data sent anywhere?', '我的稿件和问卷数据会被发送到别处吗？', 'Tệp CSV và phần thân bài được xử lý ngay trên trình duyệt, không tải lên máy chủ VNEconomics. Khi bạn bấm đối chiếu Crossref, từng dòng tài liệu tham khảo hoặc từ khóa đề tài được gửi tới Crossref để tra cứu. Khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt được gửi tới nhà cung cấp AI bằng khóa của bạn.', 'The CSV and body text are processed in your browser and are not uploaded to VNEconomics. When you press the Crossref check, reference lines or topic keywords are sent to Crossref. When you ask the AI advisor, summary numbers are sent to your AI provider with your own key.', 'CSV 与正文都在浏览器中处理，不会上传到 VNEconomics。点击 Crossref 核对时，参考文献条目或选题关键词会发送给 Crossref。向 AI 顾问提问时，摘要数字会用你自己的密钥发送给 AI 服务商。'],
            ['Các chỉ số có giống SmartPLS, SPSS, G*Power không?', 'Do the numbers match SmartPLS, SPSS and G*Power?', '计算结果与 SmartPLS、SPSS、G*Power 一致吗？', 'Cỡ mẫu dùng cùng công thức F phi trung tâm với G*Power (f² = 0,15, 1 biến: N = 55; 5 biến, kiểm định cả mô hình: N = 92). Cronbach alpha (chuẩn hóa) và HTMT tính từ ma trận tương quan như định nghĩa. Hệ số tải dùng thành phần chính của từng khái niệm nên gần PLS nhưng không trùng khít, và cao hơn CFA một chút. Dùng để học và kiểm nhanh; báo cáo chính thức nên chạy lại bằng phần mềm chuyên dụng.', 'Sample size uses the same noncentral F formula as G*Power (f² = 0.15, one predictor: N = 55; five predictors, whole-model test: N = 92). Standardised Cronbach’s alpha and HTMT come from the correlation matrix by definition. Loadings use each construct’s principal component, so they are close to but not identical to PLS, and slightly higher than CFA. Use it for learning and quick checks; rerun in dedicated software for formal reporting.', '样本量使用与 G*Power 相同的非中心 F 公式（f² = 0.15，1 个预测变量：N = 55；5 个预测变量整体检验：N = 92）。Cronbach α（标准化）与 HTMT 按定义由相关矩阵计算。载荷使用各构念的主成分，因此接近但不等同于 PLS，且略高于 CFA。适合学习与快速检查；正式报告请用专业软件重新计算。'],
            ['Crossref báo không tìm thấy DOI thì có chắc là tài liệu giả không?', 'If Crossref cannot find a DOI, is the reference certainly fake?', 'Crossref 找不到 DOI，就一定是假文献吗？', 'Không chắc. Một số DOI do DataCite hoặc cơ quan khác cấp, và nhiều tạp chí Việt Nam chưa đăng ký DOI. Hãy mở https://doi.org/ kèm mã DOI và tìm tiêu đề trên Google Scholar trước khi kết luận.', 'Not necessarily. Some DOIs are registered with DataCite or other agencies, and many Vietnamese journals have no DOI. Open https://doi.org/ with the DOI and search the title on Google Scholar before concluding.', '不一定。部分 DOI 由 DataCite 等机构注册，许多越南期刊没有 DOI。下结论前请打开 https://doi.org/ 加 DOI，并在 Google Scholar 上搜索标题。'],
            ['Điểm hội đồng ở đây có thay được phản biện thật không?', 'Does the council score replace real peer review?', '这里的评审分数能取代真实的同行评审吗？', 'Không. Phần chấm khoảng trống và 4 vòng hội đồng là quy tắc sư phạm do VNEconomics đặt ra để luyện tập, không dự báo khả năng được nhận đăng. Các phép tính thống kê thì là thật.', 'No. The gap score and four-round council follow teaching rules written by VNEconomics for practice; they do not predict acceptance. The statistical calculations are real.', '不能。研究空白评分与四轮评审是 VNEconomics 为练习而设的教学规则，不能预测录用结果。统计计算则是真实的。'],
            ['Công cụ này có phát hiện bài viết bằng AI không?', 'Can this tool detect AI-written text?', '该工具能检测 AI 撰写的文本吗？', 'Không, và trang không khẳng định điều đó. Phần kiểm tra văn phong chỉ đánh dấu cụm từ sáo rỗng hay gặp, người viết cũng dùng. Không nên dùng nó làm bằng chứng buộc tội sinh viên.', 'No, and it does not claim to. The style check only marks common clichés that people also write. Do not use it as evidence against a student.', '不能，本页也不作此声称。文风检查只标记常见套话，人类作者也会使用。不应将其作为指控学生的证据。'],
        ];
        $acBase = $baseUrl . $localePrefix . '/mo-phong/hoi-dong-khoa-hoc/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Thí nghiệm Phản biện Khoa học', 'Peer Review Lab', '同行评审实验室');
        $listHtml = '<ol>';
        foreach ($acModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escC($acBase . $slug . '/') . '">' . $escC($t[$li]) . '</a>: ' . $escC($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($acModules[$modSlug])) {
            $t = $acModules[$modSlug];
            $idx = array_search($modSlug, array_keys($acModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Thí nghiệm Phản biện Khoa học | VNEconomics', 'lesson ' . $idx . ' Peer Review Lab | VNEconomics', '第 ' . $idx . ' 课 同行评审实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Tính thật trên trình duyệt, miễn phí.', 'Computed in your browser, free.', '在浏览器中真实计算，免费。');
            $bodyHtml = '<section><h1>' . $escC($t[$li]) . '</h1><p>' . $escC($desc) . '</p><h2>' . $escC($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escC($acBase) . '">' . $escC('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $acBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $acBase],
            ];
        } else {
            $title = $L('Hội đồng Khoa học mô phỏng: khoảng trống, cỡ mẫu, HTMT, nhân quả, p-hacking, kiểm trích dẫn, phản biện | VNEconomics', 'Academic Council simulator: research gaps, sample size, HTMT, causality, p-hacking, citation checks, peer review | VNEconomics', '学术评审模拟：研究空白、样本量、HTMT、因果、p 值操纵、引文核查与同行评审 | VNEconomics');
            $desc = $L('9 bài thực hành cho sinh viên, học viên cao học và nhà nghiên cứu trẻ: quét khoảng trống trên Crossref, tính cỡ mẫu và lực thống kê, kiểm thang đo bằng CR, AVE, HTMT trên dữ liệu của bạn, nội sinh với biến công cụ và khác biệt trong khác biệt, p-hacking, thanh tra số liệu GRIM và statcheck, kiểm trích dẫn và bài bị rút, khai báo dùng AI, đấu trường phản biện.', '9 hands-on lessons for students and early-career researchers: scan research gaps on Crossref, compute sample size and power, test scales with CR, AVE and HTMT on your own data, handle endogeneity with instrumental variables and difference-in-differences, see p-hacking, audit numbers with GRIM and statcheck, check citations and retractions, declare AI use, and review manuscripts in the arena.', '面向学生与青年研究者的 9 个动手实验：在 Crossref 扫描研究空白，计算样本量与功效，用你的数据检验 CR、AVE、HTMT，用工具变量与双重差分处理内生性，了解 p 值操纵，用 GRIM 与 statcheck 核查数字，核对引文与撤稿，披露 AI 使用，并在竞技场评审稿件。');
            $faqHtml = '';
            $faqEntities = [];
            foreach ($acFaq as $f) {
                $faqHtml .= '<h3>' . $escC($f[$li]) . '</h3><p>' . $escC($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escC($courseName) . '</h1><p>' . $escC($desc) . '</p><h2>' . $escC($L('Lộ trình 9 bài', 'The 9-lesson path', '9 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escC($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $acBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4g1b. Phòng Điều hành Chính sách Tiền tệ (/mo-phong/chinh-sach-tien-te/ và /mo-phong/chinh-sach-tien-te/<bài>/).
    // Danh sách bài phải khớp src/features/sim/monetary/mpContent.ts (tests/monetary_lab.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'chinh-sach-tien-te') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escM = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $mpModules = [
            'truyen-dan-lai-suat' => ['Đổi lãi suất điều hành rồi chờ bao lâu?', 'You change the policy rate. How long until it works?', '调整政策利率后，要等多久才见效？', 'Tăng hoặc giảm lãi suất điều hành, theo dõi nó đi qua lãi vay, tổng cầu, GDP rồi lạm phát. Đo độ trễ và độ mạnh của từng chặng, so hệ số IMF ước cho Việt Nam với nền kinh tế có truyền dẫn mạnh.', 'Raise or cut the policy rate and follow it through lending rates, demand, GDP and inflation. Measure the lag and strength of each link, and compare the IMF’s Vietnam calibration with a strong-transmission economy.', '上调或下调政策利率，观察它如何经过贷款利率、总需求、GDP 再到通胀。测量每一环的时滞与强度，并把 IMF 对越南的校准与传导较强的经济体作对比。'],
            'quy-tac-taylor-viet-nam' => ['Quy tắc Taylor chấm 15 năm lãi suất Việt Nam', 'A Taylor rule grades 15 years of Vietnamese rates', '用泰勒规则评估越南 15 年利率', 'Dùng GDP, CPI và lãi suất tái cấp vốn từ 2011 đến 2025 để dựng quy tắc Taylor. Chỉnh hệ số, tìm năm lãi suất thật lệch xa quy tắc nhất và bàn vì sao.', 'Build a Taylor rule from GDP, CPI and the refinancing rate for 2011 to 2025. Tune the coefficients, find the years when the actual rate strayed furthest and discuss why.', '用 2011 至 2025 年的 GDP、CPI 与再融资利率构建泰勒规则。调整系数，找出实际利率偏离规则最远的年份并讨论原因。'],
            'bo-ba-bat-kha-thi-ty-gia' => ['Bộ ba bất khả thi: tỷ giá, dòng vốn, lãi suất', 'The impossible trinity: exchange rate, capital, interest rate', '不可能三角：汇率、资本与利率', 'Thử giữ cứng tỷ giá trong khi lãi suất thấp hơn Mỹ và xem dự trữ ngoại hối cạn sau mấy tháng. Tính trần, sàn tỷ giá từ tỷ giá trung tâm và biên độ 5% để hiểu lối đi giữa của Việt Nam.', 'Try to hold the exchange rate while rates sit below the US and see how many months the reserves last. Work out the ceiling and floor from the central rate and the 5% band to understand Vietnam’s middle road.', '尝试在利率低于美国时死守汇率，看外汇储备能撑几个月。用中心汇率与 5% 波幅计算上下限，理解越南的中间道路。'],
            'tao-tien-tin-dung' => ['Tiền sinh ra từ đâu: dự trữ bắt buộc, OMO và room tín dụng', 'Where money comes from: reserves, open market operations and credit ceilings', '货币从何而来：准备金、公开市场操作与信贷额度', 'Bơm một khoản tiền qua thị trường mở và xem nó nhân lên qua từng vòng cho vay. Đổi dự trữ bắt buộc, tỷ lệ giữ tiền mặt, rồi nới chỉ tiêu tín dụng để thấy tăng trưởng và lạm phát phản ứng.', 'Inject money through open market operations and watch it multiply through rounds of lending. Change the reserve requirement and cash ratio, then loosen the credit target and see growth and inflation respond.', '通过公开市场操作投放一笔资金，看它如何在一轮轮放贷中倍增。改变准备金率与现金比率，再放宽信贷目标，观察增长与通胀的反应。'],
            'cu-soc-cung-cau' => ['Giá tăng vì cầu nóng hay vì giá dầu? Hai cách xử lý', 'Is inflation from hot demand or from oil? Two different responses', '涨价是因为需求过热还是油价？两种应对', 'Cho nền kinh tế một cú sốc cầu, giá dầu, tỷ giá hoặc xuất khẩu rồi so ba cách phản ứng: đứng yên, theo quy tắc, mạnh tay. Cùng một mức lạm phát nhưng đáp án khác nhau.', 'Hit the economy with a demand, oil, currency or export shock and compare three responses: hold, follow a rule, or act hard. The same inflation can call for different answers.', '给经济一个需求、油价、汇率或出口冲击，比较三种反应：按兵不动、遵循规则、强力出手。相同的通胀可能需要不同的答案。'],
            'ky-vong-lam-phat-do-tin-cay' => ['Lời nói của Thống đốc đáng giá bao nhiêu điểm GDP?', 'How many points of GDP is a governor’s word worth?', '央行行长的一句话值多少个 GDP 百分点？', 'Chỉnh mức độ người dân tin vào mục tiêu lạm phát rồi hạ lạm phát từ mức cao. Đo sản lượng phải hy sinh khi kỳ vọng được neo và khi không ai tin.', 'Set how much people believe the inflation target, then bring inflation down from a high level. Measure the output sacrificed when expectations are anchored and when nobody believes you.', '设定公众对通胀目标的信任程度，再把高通胀降下来。衡量预期被锚定与无人相信时各自牺牲多少产出。'],
            'ghe-thong-doc' => ['Ghế Thống đốc: 12 quý điều hành', 'The Governor’s chair: 12 quarters in charge', '行长之位：执掌 12 个季度', 'Nhận nhiệm kỳ 3 năm với số liệu cuối 2026. Mỗi quý đọc tin, chỉnh lãi suất, tỷ giá trung tâm, mua bán ngoại tệ và chỉ tiêu tín dụng. Năm kịch bản, từ áp lực tăng trưởng đến lạm phát kiểu 2011, có chấm điểm và so với điều hành theo quy tắc.', 'Take a 3-year term starting from end-2026 data. Each quarter read the news and set the policy rate, central exchange rate, dollar sales and credit target. Five scenarios, from the growth push to 2011-style inflation, scored and compared with a rule.', '以 2026 年末数据为起点，开始 3 年任期。每季阅读新闻，设定利率、中心汇率、外汇买卖与信贷目标。五个情景，从增长压力到 2011 年式通胀，均有评分并与规则对比。'],
        ];
        $mpFaq = [
            ['Phòng này khác gì Phòng Danh mục Vĩ mô?', 'How is this different from the Macro Portfolio Lab?', '这里与宏观组合实验室有何不同？', 'Phòng Danh mục Vĩ mô đứng ở phía nhà đầu tư: chia vốn, đo rủi ro. Phòng này đứng ở phía Ngân hàng Nhà nước: chọn lãi suất, tỷ giá, tín dụng và chịu trách nhiệm về lạm phát, tăng trưởng.', 'The Macro Portfolio Lab takes the investor’s side: allocating capital and measuring risk. This lab takes the State Bank’s side: setting rates, the exchange rate and credit, and answering for inflation and growth.', '宏观组合实验室站在投资者一方：分配资金、衡量风险。本实验室站在越南央行一方：决定利率、汇率与信贷，并对通胀和增长负责。'],
            ['Mô hình dựa trên cơ sở nào?', 'What is the model based on?', '模型的依据是什么？', 'Khung chính rút gọn từ mô hình dự báo theo quý cho Việt Nam của IMF (WP/22/125, 2022), gồm đường IS, đường Phillips và quy tắc lãi suất. Phần thị trường ngoại hối, dự trữ, nợ xấu và độ tin cậy do VNEconomics đơn giản hóa để dạy học. Tác động của lãi suất lên cầu được đặt gấp đôi giá trị IMF để thấy rõ trong 12 quý, và bạn đổi lại được ở bài 1.', 'The core is simplified from the IMF’s Quarterly Projection Model for Vietnam (WP/22/125, 2022): an IS curve, a Phillips curve and an interest rate rule. The currency market, reserves, bad debt and credibility blocks are VNEconomics simplifications for teaching. The effect of rates on demand is set at twice the IMF value so it is visible within 12 quarters; you can switch back in lesson 1.', '核心部分简化自 IMF 的越南季度预测模型（WP/22/125，2022），包括 IS 曲线、菲利普斯曲线与利率规则。外汇市场、储备、不良贷款与公信力模块是 VNEconomics 为教学所作的简化。利率对需求的影响设为 IMF 数值的两倍，以便在 12 个季度内看清；第 1 课可以切换回来。'],
            ['Kết quả có dùng để dự báo hay đầu tư được không?', 'Can I use the results for forecasting or investing?', '结果可以用于预测或投资吗？', 'Không. Mô hình cho thấy chiều hướng, độ trễ và sự đánh đổi. Nó bỏ qua nhiều thứ như tài khóa, thị trường bất động sản hay từng ngân hàng, và không phải quan điểm của Ngân hàng Nhà nước.', 'No. The model shows direction, lags and trade-offs. It leaves out much, including fiscal policy, real estate and individual banks, and does not represent the State Bank’s views.', '不可以。模型展示的是方向、时滞与权衡，忽略了财政、房地产和单个银行等诸多因素，也不代表越南央行的观点。'],
            ['Số liệu xuất phát lấy từ đâu?', 'Where do the starting figures come from?', '起始数据来自哪里？', 'Lãi suất tái cấp vốn, tỷ giá trung tâm, CPI, GDP, tín dụng và lãi suất Fed lấy từ nguồn công bố đến 22/12/2026, có đường dẫn trên trang. Dự trữ ngoại hối, tỷ lệ nợ xấu, lãi cho vay bình quân và lãi suất trung lập là giả định, vì không có số chính thức kịp thời.', 'The refinancing rate, central exchange rate, CPI, GDP, credit and the Fed rate come from sources published up to 22 December 2026, linked on the page. Foreign reserves, the bad-debt ratio, the average lending rate and the neutral rate are assumptions, as no timely official figures are available.', '再融资利率、中心汇率、CPI、GDP、信贷与美联储利率来自截至 2026 年 12 月 22 日的公开资料，页面附有链接。外汇储备、不良率、平均贷款利率与中性利率为假设值，因为没有及时的官方数据。'],
            ['Giảng viên dùng trong lớp thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？', 'Cho mỗi nhóm nhận cùng một kịch bản ở bài 7, chơi 12 quý rồi tải nhật ký quyết định dạng CSV để so sánh. Tin tức trong một kịch bản luôn giống nhau nên điểm giữa các nhóm so được với nhau.', 'Give each group the same scenario in lesson 7, play 12 quarters, then download the decision log as CSV and compare. News within a scenario is always the same, so scores are comparable across groups.', '让各组在第 7 课选择同一情景，完成 12 个季度后下载 CSV 决策记录进行比较。同一情景中的新闻始终相同，因此各组得分可以比较。'],
        ];
        $mpBase = $baseUrl . $localePrefix . '/mo-phong/chinh-sach-tien-te/';
        $modSlug = $segments[2] ?? '';
        $courseName = $L('Phòng Điều hành Chính sách Tiền tệ', 'Monetary Policy Lab', '货币政策实验室');
        $listHtml = '<ol>';
        foreach ($mpModules as $slug => $t) {
            $listHtml .= '<li><a href="' . $escM($mpBase . $slug . '/') . '">' . $escM($t[$li]) . '</a>: ' . $escM($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($modSlug !== '' && isset($mpModules[$modSlug])) {
            $t = $mpModules[$modSlug];
            $idx = array_search($modSlug, array_keys($mpModules), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Phòng Điều hành Chính sách Tiền tệ | VNEconomics', 'lesson ' . $idx . ' Monetary Policy Lab | VNEconomics', '第 ' . $idx . ' 课 货币政策实验室 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Tính thật trên trình duyệt, miễn phí.', 'Computed in your browser, free.', '在浏览器中真实计算，免费。');
            $bodyHtml = '<section><h1>' . $escM($t[$li]) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Các bài trong phòng thí nghiệm', 'Lessons in this lab', '实验室课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escM($mpBase) . '">' . $escM('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $mpBase . $modSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Intermediate',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $mpBase],
            ];
        } else {
            $title = $L('Mô phỏng Điều hành chính sách tiền tệ: đóng vai Thống đốc Ngân hàng Nhà nước | VNEconomics', 'Monetary policy simulator: play the Governor of the State Bank of Vietnam | VNEconomics', '货币政策模拟：扮演越南国家银行行长 | VNEconomics');
            $desc = $L('7 bài thực hành cho sinh viên kinh tế: truyền dẫn lãi suất, quy tắc Taylor trên số liệu Việt Nam 2011–2025, bộ ba bất khả thi và biên độ tỷ giá, tạo tiền và room tín dụng, cú sốc cung cầu, kỳ vọng lạm phát, rồi 12 quý ngồi ghế Thống đốc với 5 kịch bản.', '7 hands-on lessons for economics students: interest rate transmission, a Taylor rule on Vietnamese data for 2011–2025, the impossible trinity and the exchange rate band, money creation and credit ceilings, demand and supply shocks, inflation expectations, then 12 quarters in the Governor’s chair across 5 scenarios.', '面向经济类学生的 7 个动手实验：利率传导、基于越南 2011–2025 年数据的泰勒规则、不可能三角与汇率波幅、货币创造与信贷额度、供需冲击、通胀预期，以及在 5 个情景中执掌行长之位 12 个季度。');
            $faqHtml = '';
            $faqEntities = [];
            foreach ($mpFaq as $f) {
                $faqHtml .= '<h3>' . $escM($f[$li]) . '</h3><p>' . $escM($f[$li + 3]) . '</p>';
                $faqEntities[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escM($courseName) . '</h1><p>' . $escM($desc) . '</p><h2>' . $escM($L('Lộ trình 7 bài', 'The 7-lesson path', '7 课学习路线')) . '</h2>' . $listHtml
                . '<h2>' . $escM($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $mpBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqEntities];
        }
    }
    // 4g2. Mô phỏng Blockchain cho sinh viên (/mo-phong/blockchain/ và /mo-phong/blockchain/<bài>/).
    // Danh sách bài phải khớp src/features/sim/blockchain/blockchainContent.ts (tests/blockchain_sim.test.mjs kiểm).
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'blockchain') {
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escB = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $bcLessons = [
            'ham-bam' => ['Hàm băm SHA-256', 'SHA-256 hashing', 'SHA-256 哈希', 'Dấu vân tay 64 ký tự của dữ liệu, hiệu ứng tuyết lở.', 'A 64-character fingerprint of any data, and the avalanche effect.', '任意数据的 64 字符指纹与雪崩效应。'],
            'khoi-va-dao' => ['Khối và đào (Proof of Work)', 'Blocks and mining (Proof of Work)', '区块与挖矿（工作量证明）', 'Tìm nonce để hash bắt đầu bằng các số 0, đo tốc độ đào.', 'Search for a nonce that gives a hash with leading zeros, and measure your hash rate.', '寻找让哈希以 0 开头的 nonce，并测量你的算力。'],
            'chuoi-khoi' => ['Chuỗi khối chống sửa', 'The tamper-evident chain', '防篡改的区块链', 'Sửa một khối, mọi khối sau chuyển đỏ.', 'Edit one block and every block after it turns red.', '修改一个区块，其后所有区块都会变红。'],
            'mang-phan-tan' => ['Mạng phân tán', 'The distributed network', '分布式网络', '3 nút giữ cùng sổ cái, nút gian lận thua đa số.', 'Three peers keep the same ledger; a cheating peer loses to the majority.', '三个节点保存同一账本，作弊节点输给多数。'],
            'giao-dich' => ['Giao dịch (Token)', 'Transactions (tokens)', '交易（代币）', 'Dữ liệu khối là danh sách chuyển tiền.', 'Block data becomes a list of payments.', '区块数据就是转账列表。'],
            'coinbase' => ['Coinbase và số dư', 'Coinbase and balances', 'Coinbase 与余额', 'Tiền mới sinh ra từ đâu, vì sao không tiêu quá số dư.', 'Where new coins come from and why you cannot overspend.', '新币从哪里来，为什么不能超额花费。'],
            'chu-ky-so' => ['Khóa công khai và chữ ký số', 'Public keys and signatures', '公钥与数字签名', 'Ký giao dịch bằng khóa bí mật secp256k1, ai cũng kiểm tra được.', 'Sign with a secp256k1 private key; anyone can verify.', '用 secp256k1 私钥签名，任何人都能验证。'],
            'merkle-tree' => ['Cây Merkle', 'Merkle trees', 'Merkle 树', 'Gói hàng nghìn giao dịch vào một hash gốc, chứng minh bằng vài hash.', 'Fold thousands of transactions into one root and prove one with a few hashes.', '把成千上万笔交易压缩成一个根哈希，用几个哈希即可证明。'],
            'mempool-phi-giao-dich' => ['Mempool và phí giao dịch', 'Mempool and fees', '交易池与手续费', 'Khối có giới hạn, thợ đào ưu tiên phí cao. Giao dịch của bạn có lọt không?', 'Blocks are limited and miners pick the highest fees. Will your payment get in?', '区块容量有限，矿工优先高手续费。你的交易能被打包吗？'],
            'fork-tan-cong-51' => ['Fork, chuỗi dài nhất và tấn công 51%', 'Forks, longest chain and 51% attacks', '分叉、最长链与 51% 攻击', 'Đua đào với kẻ gian và công thức xác suất trong sách trắng Bitcoin.', 'Race an attacker and check the probability formula from the Bitcoin whitepaper.', '与攻击者赛跑，验证比特币白皮书中的概率公式。'],
            'halving-do-kho' => ['Halving và điều chỉnh độ khó', 'Halving and difficulty adjustment', '减半与难度调整', 'Vì sao chỉ có 21 triệu BTC và khối luôn khoảng 10 phút.', 'Why there will only be 21 million BTC and blocks stay near 10 minutes.', '为什么比特币只有 2100 万枚，出块始终约 10 分钟。'],
            'proof-of-stake' => ['Proof of Stake', 'Proof of Stake', '权益证明（PoS）', 'Chọn người tạo khối theo cổ phần, phạt gian lận (slashing).', 'Pick block proposers by stake and punish cheaters by slashing.', '按质押比例选出出块者，并通过罚没惩罚作恶。'],
        ];
        $bcFaq = [
            ['Blockchain là gì, giải thích ngắn gọn?', 'What is a blockchain, in short?', '简单来说，区块链是什么？', 'Blockchain là một sổ cái được chia thành các khối, mỗi khối chứa hash của khối trước nên không thể sửa lén. Sổ cái được nhiều máy cùng giữ và cùng kiểm tra, không cần một tổ chức trung gian.', 'A blockchain is a ledger split into blocks, each holding the hash of the previous block so history cannot be edited quietly. Many computers keep and check the same ledger, with no central intermediary.', '区块链是一本被分成多个区块的账本，每个区块都包含前一个区块的哈希，因此历史无法被悄悄修改。许多计算机共同保存和验证同一账本，无需中心化中介。'],
            ['Đào Bitcoin (Proof of Work) thực chất là làm gì?', 'What does Bitcoin mining (Proof of Work) actually do?', '比特币挖矿（工作量证明）到底在做什么？', 'Thợ đào thử liên tục các giá trị nonce cho tới khi hash của khối nhỏ hơn mục tiêu (bắt đầu bằng đủ số 0). Không có cách tắt, nên tìm được nonce là bằng chứng đã bỏ ra công sức tính toán. Bài 2 cho bạn tự đào và đo tốc độ.', 'Miners keep trying nonce values until the block hash falls below the target (starts with enough zeros). There is no shortcut, so a valid nonce proves that computing work was spent. Lesson 2 lets you mine and measure your own speed.', '矿工不断尝试 nonce，直到区块哈希低于目标值（以足够多的 0 开头）。没有捷径，所以找到有效 nonce 就证明付出了计算工作。第 2 课可以亲手挖矿并测量速度。'],
            ['Vì sao giao dịch Bitcoin cần chờ 6 xác nhận?', 'Why do Bitcoin payments wait for 6 confirmations?', '为什么比特币交易要等待 6 个确认？', 'Mỗi khối mới chồng lên làm kẻ gian khó viết lại lịch sử hơn theo cấp số nhân. Theo công thức trong sách trắng, kẻ nắm 10% sức đào chỉ còn khoảng 0,02% cơ hội đảo ngược giao dịch đã có 6 xác nhận. Bài 10 tính con số này.', 'Each new block on top makes rewriting history exponentially harder. By the whitepaper formula, an attacker with 10% of the hash power has only about a 0.02% chance of reversing a payment with 6 confirmations. Lesson 10 computes it.', '每增加一个区块，攻击者改写历史的难度都呈指数级上升。按白皮书公式，拥有 10% 算力的攻击者推翻已有 6 个确认的交易的概率只有约 0.02%。第 10 课会计算这一数值。'],
            ['Vì sao Bitcoin chỉ có tối đa 21 triệu đồng?', 'Why is Bitcoin capped at 21 million coins?', '为什么比特币上限是 2100 万枚？', 'Phần thưởng khối bắt đầu ở 50 BTC và giảm một nửa sau mỗi 210.000 khối (khoảng 4 năm). Cộng dồn dãy giảm dần này được gần 21 triệu BTC (chính xác 20.999.999,9769). Từ tháng 4/2024 phần thưởng là 3,125 BTC.', 'The block reward started at 50 BTC and halves every 210,000 blocks (about four years). The sum of that shrinking series is just under 21 million BTC (exactly 20,999,999.9769). Since April 2024 the reward has been 3.125 BTC.', '区块奖励从 50 BTC 开始，每 210,000 个区块（约四年）减半一次。这个递减数列的总和略低于 2100 万 BTC（精确为 20,999,999.9769）。自 2024 年 4 月起奖励为 3.125 BTC。'],
            ['Proof of Stake khác Proof of Work thế nào?', 'How does Proof of Stake differ from Proof of Work?', '权益证明与工作量证明有何不同？', 'PoW chọn người tạo khối bằng sức tính toán, tốn điện. PoS chọn theo số coin đặt cọc; gian lận bị cắt cọc (slashing). Ethereum chuyển sang PoS ngày 15/9/2022 (The Merge), giảm điện năng tiêu thụ khoảng 99,95%. Cardano cũng dùng PoS.', 'PoW picks block producers by computing power, which uses a lot of electricity. PoS picks them by staked coins, and cheaters lose part of their stake (slashing). Ethereum moved to PoS on 15 September 2022 (The Merge), cutting its energy use by about 99.95%. Cardano also uses PoS.', 'PoW 按算力选择出块者，耗电量大。PoS 按质押币量选择，作恶者会被罚没部分质押。以太坊于 2022 年 9 月 15 日（The Merge）转向 PoS，能耗降低约 99.95%。Cardano 同样采用 PoS。'],
            ['Mô phỏng này khác Bitcoin thật ở đâu?', 'How is this simulator different from real Bitcoin?', '本模拟器与真实比特币有何不同？', 'Để dễ quan sát, độ khó tính bằng số chữ số 0 hex, hash là SHA-256 một lần trên chuỗi văn bản, giao dịch theo kiểu số dư tài khoản. Bitcoin thật dùng SHA-256 kép trên tiêu đề khối nhị phân, mục tiêu 256-bit và mô hình UTXO. Bảng "Bitcoin đang chạy" lấy dữ liệu thật từ mempool.space để bạn so sánh.', 'For clarity, difficulty is counted in leading hex zeros, the hash is a single SHA-256 over text, and transactions use account balances. Real Bitcoin uses double SHA-256 over a binary block header, a 256-bit target and the UTXO model. The live Bitcoin panel pulls real data from mempool.space for comparison.', '为便于观察，难度以开头十六进制 0 的个数表示，哈希是对文本做一次 SHA-256，交易采用账户余额模型。真实比特币对二进制区块头做双重 SHA-256，使用 256 位目标值和 UTXO 模型。"比特币实时"面板从 mempool.space 获取真实数据供对比。'],
        ];
        $bcBase = $baseUrl . $localePrefix . '/mo-phong/blockchain/';
        $lessonSlug = $segments[2] ?? '';
        $courseName = $L('Mô phỏng Blockchain cho sinh viên', 'Blockchain Simulator for Students', '学生区块链模拟器');
        $listHtml = '<ol>';
        $n = 0;
        foreach ($bcLessons as $slug => $t) {
            $n++;
            $listHtml .= '<li><a href="' . $escB($bcBase . $slug . '/') . '">' . $escB($t[$li]) . '</a>: ' . $escB($t[$li + 3]) . '</li>';
        }
        $listHtml .= '</ol>';
        if ($lessonSlug !== '' && isset($bcLessons[$lessonSlug])) {
            $t = $bcLessons[$lessonSlug];
            $idx = array_search($lessonSlug, array_keys($bcLessons), true) + 1;
            $title = $t[$li] . ': ' . $L('bài ' . $idx . ' Mô phỏng Blockchain | VNEconomics', 'lesson ' . $idx . ' Blockchain Simulator | VNEconomics', '第 ' . $idx . ' 课 区块链模拟器 | VNEconomics');
            $desc = $t[$li + 3] . ' ' . $L('Thực hành tương tác trên trình duyệt, có câu hỏi kiểm tra, miễn phí cho sinh viên.', 'Interactive in your browser, with a quick check, free for students.', '浏览器内互动练习，附测验，学生免费使用。');
            $bodyHtml = '<section><h1>' . $escB($t[$li]) . '</h1><p>' . $escB($desc) . '</p><h2>' . $escB($L('Các bài trong khóa', 'Lessons in this course', '本课程的课程')) . '</h2>' . $listHtml
                . '<p><a href="' . $escB($bcBase) . '">' . $escB('← ' . $courseName) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'LearningResource',
                'name' => $t[$li],
                'description' => $desc,
                'url' => $bcBase . $lessonSlug . '/',
                'learningResourceType' => 'Interactive simulation',
                'educationalLevel' => 'Beginner',
                'isAccessibleForFree' => true,
                'isPartOf' => ['@type' => 'Course', 'name' => $courseName, 'url' => $bcBase],
            ];
        } else {
            $title = $L('Mô phỏng Blockchain cho sinh viên: 12 bài từ Hash, Đào, Merkle đến 51% và PoS | VNEconomics', 'Blockchain Simulator for Students: 12 lessons from hashing and mining to Merkle trees, 51% attacks and PoS | VNEconomics', '学生区块链模拟器：从哈希、挖矿到 Merkle 树、51% 攻击与 PoS 的 12 课 | VNEconomics');
            $desc = $L(
                '12 bài thực hành trên trình duyệt: hàm băm SHA-256, đào Proof of Work, chuỗi chống sửa, mạng phân tán, giao dịch, coinbase, chữ ký số, cây Merkle, mempool và phí, fork và tấn công 51%, halving và độ khó, Proof of Stake. Kèm dữ liệu Bitcoin thật.',
                '12 hands-on browser lessons: SHA-256 hashing, Proof of Work mining, tamper-evident chains, distributed peers, transactions, coinbase, digital signatures, Merkle trees, mempool and fees, forks and 51% attacks, halving and difficulty, Proof of Stake. With live Bitcoin data.',
                '12 个浏览器内动手实验：SHA-256 哈希、工作量证明挖矿、防篡改链、分布式节点、交易、coinbase、数字签名、Merkle 树、交易池与手续费、分叉与 51% 攻击、减半与难度、权益证明，并附真实比特币数据。'
            );
            $btcHtml = '';
            $btcLive = function_exists('vneGetBitcoinLive') ? vneGetBitcoinLive(false) : ['blocks' => []];
            $tipB = $btcLive['blocks'][0] ?? null;
            if (is_array($tipB)) {
                $btcHtml = '<p>' . $escB($L('Khối Bitcoin mới nhất: #', 'Latest Bitcoin block: #', '最新比特币区块：#') . number_format((int)$tipB['height']) . ' (' . (int)$tipB['txCount'] . ' ' . $L('giao dịch', 'transactions', '笔交易') . ')') . ', hash <code>' . $escB($tipB['hash']) . '</code>.</p>';
            }
            $faqHtml = '';
            $faqLd = [];
            foreach ($bcFaq as $f) {
                $faqHtml .= '<h3>' . $escB($f[$li]) . '</h3><p>' . $escB($f[$li + 3]) . '</p>';
                $faqLd[] = ['@type' => 'Question', 'name' => $f[$li], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[$li + 3]]];
            }
            $bodyHtml = '<section><h1>' . $escB($L('Mô phỏng Blockchain: tự tay hiểu blockchain vận hành thế nào', 'Blockchain Simulator: see for yourself how a blockchain works', '区块链模拟器：亲手理解区块链如何运作')) . '</h1><p>' . $escB($desc) . '</p>'
                . '<h2>' . $escB($L('Lộ trình 12 bài', 'The 12-lesson path', '12 课学习路线')) . '</h2>' . $listHtml . $btcHtml
                . '<h2>' . $escB($L('Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')) . '</h2>' . $faqHtml . '</section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Course',
                'name' => $courseName,
                'description' => $desc,
                'url' => $bcBase,
                'isAccessibleForFree' => true,
                'provider' => ['@type' => 'Organization', 'name' => 'VNEconomics', 'url' => $baseUrl . '/'],
                'hasCourseInstance' => ['@type' => 'CourseInstance', 'courseMode' => 'online'],
            ];
            $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faqLd];
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'WebApplication',
                'name' => 'VNEconomics Blockchain Simulator for Students',
                'applicationCategory' => 'EducationalApplication',
                'operatingSystem' => 'Web',
                'url' => $bcBase,
                'description' => $desc,
            ];
        }
    }
    // 4g3. Trang Dự báo (/du-bao/): xác suất Polymarket + đường lãi suất Fed Kalshi cho bot (chỉ đọc cache)
    elseif (count($segments) === 1 && $segments[0] === 'du-bao') {
        $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
        $pl = vneGetPredictionsLive(false);
        [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
        $escP = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
        $pct = static fn($p): string => $p === null ? '—' : ((float)$p > 0 && (float)$p < 0.01 ? '<1%' : number_format((float)$p * 100, 0, $sepD, $sepT) . '%');
        $h1 = $L('Dự báo kinh tế hôm nay ' . $todayVn . ': thị trường đang đặt cược điều gì?', 'Economic forecasts today ' . $todayVn . ': what are markets betting on?', '今日经济预测 ' . $todayVn . '：市场正在押注什么？');
        $title = $L('Dự báo kinh tế: xác suất Fed, GDP, Bitcoin, vàng từ thị trường dự báo | VNEconomics', 'Economic forecasts: Fed, GDP, Bitcoin and gold odds from prediction markets | VNEconomics', '经济预测：来自预测市场的美联储、GDP、比特币与黄金概率 | VNEconomics');
        $fed0 = $pl['fedPath'][0] ?? null;
        $desc = $L(
            'Xác suất thật từ Polymarket và Kalshi cho Fed, lạm phát, Bitcoin, vàng' . ($fed0 ? '; trần lãi suất Fed kỳ vọng sau cuộc họp ' . $fed0['date'] . ' là ' . number_format((float)$fed0['expectedUpper'], 2, $sepD, $sepT) . '%' : '') . '; dự báo GDP Việt Nam của WB (9,2%), ADB (9,0%), IMF; kèo mô phỏng GDP, CPI, VN-Index, vàng SJC, tỷ giá bằng token testnet 0 đồng.',
            'Real odds from Polymarket and Kalshi on the Fed, inflation, Bitcoin and gold' . ($fed0 ? '; expected Fed upper bound after the ' . $fed0['date'] . ' meeting: ' . number_format((float)$fed0['expectedUpper'], 2) . '%' : '') . '; World Bank (9.2%), ADB (9.0%) and IMF forecasts for Vietnam; simulated markets on GDP, CPI, VN-Index, SJC gold and USD/VND with free testnet tokens.',
            '来自 Polymarket 和 Kalshi 的美联储、通胀、比特币、黄金真实概率' . ($fed0 ? '；' . $fed0['date'] . ' 会议后美联储利率上限预期为 ' . number_format((float)$fed0['expectedUpper'], 2) . '%' : '') . '；世界银行 (9.2%)、亚开行 (9.0%)、IMF 对越南 GDP 的预测；用免费测试网代币交易的 GDP、CPI、VN 指数、SJC 金价、汇率模拟市场。'
        );
        $rowsW = '';
        foreach (array_slice(is_array($pl['world'] ?? null) ? $pl['world'] : [], 0, 20) as $ev) {
            $o = $ev['outcomes'][0] ?? null;
            if (!$o) continue;
            $label = $ev['kind'] === 'binary' ? $L('Có', 'Yes', '是') : (string)$o['label'];
            $rowsW .= '<tr><td><a href="' . $escP($ev['url']) . '" rel="nofollow noopener">' . $escP($ev['title']) . '</a></td><td>' . $escP($label) . '</td><td>' . $pct($o['prob']) . '</td><td>$' . number_format((float)$ev['volume'] / 1e6, 1, $sepD, $sepT) . 'M</td><td>' . $escP($ev['endDate']) . '</td></tr>';
        }
        $rowsF = '';
        foreach ((is_array($pl['fedPath'] ?? null) ? $pl['fedPath'] : []) as $m) {
            $dist = [];
            foreach ($m['distribution'] as $d) $dist[] = number_format((float)$d['upper'], 2, $sepD, $sepT) . '%: ' . $pct($d['prob']);
            $rowsF .= '<tr><td>' . $escP($m['date']) . '</td><td>' . number_format((float)$m['expectedUpper'], 2, $sepD, $sepT) . '%</td><td>' . $escP(implode(' · ', $dist)) . '</td></tr>';
        }
        $bodyHtml = '<section><h1>' . $escP($h1) . '</h1><p>' . $escP($desc) . '</p>'
            . ($rowsW !== '' ? '<table><caption>' . $escP($L('Thị trường dự báo thế giới (Polymarket): kinh tế, crypto, hàng hóa, công nghệ', 'World prediction markets (Polymarket): economy, crypto, commodities, tech', '全球预测市场 (Polymarket)：经济、加密、商品、科技')) . '</caption><thead><tr><th>' . $escP($L('Sự kiện', 'Event', '事件')) . '</th><th>' . $escP($L('Kịch bản dẫn đầu', 'Leading outcome', '领先结果')) . '</th><th>' . $escP($L('Xác suất', 'Probability', '概率')) . '</th><th>' . $escP($L('Khối lượng', 'Volume', '交易量')) . '</th><th>' . $escP($L('Chốt', 'Ends', '截止')) . '</th></tr></thead><tbody>' . $rowsW . '</tbody></table>' : '')
            . ($rowsF !== '' ? '<table><caption>' . $escP($L('Trần lãi suất Fed kỳ vọng theo Kalshi', 'Expected Fed upper bound (Kalshi)', '美联储利率上限预期 (Kalshi)')) . '</caption><thead><tr><th>' . $escP($L('Cuộc họp', 'Meeting', '会议')) . '</th><th>' . $escP($L('Kỳ vọng', 'Expected', '预期')) . '</th><th>' . $escP($L('Phân phối', 'Distribution', '分布')) . '</th></tr></thead><tbody>' . $rowsF . '</tbody></table>' : '')
            . '<p>' . $escP($L('Nguồn: Polymarket, Kalshi, Cục Thống kê, World Bank, ADB, IMF. Kèo trên VNEconomics dùng token testnet, không có giá trị tiền thật.', 'Sources: Polymarket, Kalshi, GSO, World Bank, ADB, IMF. Markets on VNEconomics use testnet tokens with no cash value.', '来源：Polymarket、Kalshi、越南统计局、世界银行、亚开行、IMF。VNEconomics 上的市场使用无现金价值的测试网代币。')) . '</p>'
            . '<p><a href="' . $escP($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escP($L('← Tổng quan thị trường', '← Market overview', '← 市场全景')) . '</a></p></section>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'Dataset',
            'name' => $h1,
            'description' => $desc,
            'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
            'url' => $canonical,
            'isAccessibleForFree' => true,
            'temporalCoverage' => $todayVn,
        ];
    }
    // 4h. Trung tâm Dữ liệu Thị trường (/thi-truong/) và các trang con trong api/core/market_pages.json
    elseif (($marketPage = vneMarketPageByPath($baseCleanPath)) !== null) {
        $marketSubpages = vneMarketSubpages($isZh ? 2 : ($isEn ? 1 : 0));

        if ($baseCleanPath === '/thi-truong/') {
            // Trang Tổng quan: bảng điện 8 thị trường cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $escO = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $fmtO = static fn($v, int $d = 0): string => number_format((float)$v, $d, $sepD, $sepT);
            $pctO = static fn($v): string => $v === null ? '' : (((float)$v > 0 ? '+' : ((float)$v < 0 ? '−' : '')) . number_format(abs((float)$v), 2, $sepD, $sepT) . '%');
            $L = static fn(string $vi, string $en, string $zh): string => $isZh ? $zh : ($isEn ? $en : $vi);
            $ovRows = [];
            $ovVni = null;
            $ovSjc = null;
            $ovBtc = null;
            $ovUsd = null;
            $ovBest12 = 0.0;
            try {
                $sb = vneGetStockBoard(false);
                foreach ((is_array($sb['indices'] ?? null) ? $sb['indices'] : []) as $si) {
                    if (($si['symbol'] ?? '') === 'VNINDEX' && (float)($si['value'] ?? 0) > 0) $ovVni = $si;
                }
                if ($ovVni) $ovRows[] = ['VN-Index', $fmtO($ovVni['value'], 2) . ' ' . $L('điểm', 'pts', '点'), $pctO($ovVni['pct'] ?? null), '/gia-chung-khoan/'];
                $domestic = vneGetDomesticGoldBrands(false);
                $ovSjc = vneFindGoldItem(is_array($domestic['brands'] ?? null) ? $domestic['brands'] : [], 'sjc', 'bar');
                if ($ovSjc) $ovRows[] = [$L('Vàng miếng SJC (mua / bán)', 'SJC gold bar (buy / sell)', 'SJC 金条（买入/卖出）'), $fmtO($ovSjc['buyVnd'] / 1e6, 1) . ' / ' . $fmtO($ovSjc['sellVnd'] / 1e6, 1) . ' ' . $L('triệu đồng/lượng', 'million VND/tael', '百万越南盾/两'), '', '/gia-vang/'];
                $cmk = vneGetCryptoMarkets(false);
                foreach ((is_array($cmk['coins'] ?? null) ? $cmk['coins'] : []) as $cc) {
                    if (($cc['id'] ?? '') === 'bitcoin') $ovBtc = $cc;
                }
                if ($ovBtc && (float)($ovBtc['price'] ?? 0) > 0) $ovRows[] = ['Bitcoin', '$' . $fmtO($ovBtc['price'], 0), $pctO($ovBtc['ch24h'] ?? null), '/gia-crypto/'];
                $fxO = vneGetFxBanks(false);
                foreach ((is_array($fxO['banks'] ?? null) ? $fxO['banks'] : []) as $fb) {
                    if (($fb['id'] ?? '') === 'vcb' && !empty($fb['rates']['USD']['sell'])) $ovUsd = $fb['rates']['USD'];
                }
                if ($ovUsd) $ovRows[] = [$L('USD Vietcombank (mua / bán)', 'USD at Vietcombank (buy / sell)', 'Vietcombank 美元（买入/卖出）'), $fmtO($ovUsd['buyTransfer'] ?? 0) . ' / ' . $fmtO($ovUsd['sell']) . ' ' . $L('đồng', 'VND', '越南盾'), '', '/ty-gia-ngoai-te/'];
                $rfO = vneGetBankRatesFeed(false);
                $ovBestBank = '';
                foreach ((is_array($rfO['banks'] ?? null) ? $rfO['banks'] : []) as $rb) {
                    $v = max((float)($rb['m12'] ?? 0), (float)($rb['online']['m12'] ?? 0));
                    if ($v > $ovBest12) { $ovBest12 = $v; $ovBestBank = (string)($rb['bank'] ?? ''); }
                }
                if ($ovBest12 > 0) $ovRows[] = [$L('Lãi tiết kiệm 12 tháng cao nhất', 'Best 12-month deposit rate', '12 个月存款最高利率'), $fmtO($ovBest12, 2) . '%' . ($ovBestBank !== '' ? ' (' . $ovBestBank . ')' : ''), '', '/lai-suat-ngan-hang/'];
                $cmO = vneGetCommodities(false);
                foreach ((is_array($cmO['items'] ?? null) ? $cmO['items'] : []) as $ci) {
                    if (($ci['symbol'] ?? '') === 'GC=F') $ovRows[] = [$L('Vàng thế giới', 'World gold', '国际黄金'), '$' . $fmtO($ci['price'], 1) . $L('/ounce', '/oz', '/盎司'), $pctO($ci['ch1d'] ?? null), '/thi-truong/vi-mo-hang-hoa/'];
                    if (($ci['symbol'] ?? '') === 'BZ=F') $ovRows[] = [$L('Dầu Brent', 'Brent crude', '布伦特原油'), '$' . $fmtO($ci['price'], 2) . $L('/thùng', '/bbl', '/桶'), $pctO($ci['ch1d'] ?? null), '/thi-truong/vi-mo-hang-hoa/'];
                }
                $fuO = vneGetFuelPrices(false);
                foreach ((is_array($fuO['items'] ?? null) ? $fuO['items'] : []) as $fi) {
                    if (($fi['id'] ?? '') === 'ron95-iii' && (float)($fi['zone1'] ?? 0) > 0) {
                        $ovRows[] = [$L('Xăng E10 RON 95-III', 'E10 RON 95-III petrol', 'E10 RON 95-III 汽油'), $fmtO($fi['zone1']) . ' ' . $L('đồng/lít', 'VND/litre', '越南盾/升'), '', '/gia-xang-dau/'];
                        break;
                    }
                }
                $dOv = vneGetDefiOverview(false);
                if ((float)($dOv['totalTvl'] ?? 0) > 0) $ovRows[] = [$L('Tổng giá trị khóa DeFi', 'DeFi total value locked', 'DeFi 总锁仓量'), '$' . $fmtO($dOv['totalTvl'] / 1e9, 1) . 'B', $pctO($dOv['ch1d'] ?? null), '/thi-truong/defi-onchain/'];
            } catch (Throwable $e) {
                // Bot vẫn nhận phần mô tả và danh sách chuyên trang khi cache lỗi
            }
            $h1 = $L('Thị trường hôm nay ', 'Markets Today ', '今日市场 ') . $todayVn;
            $title = $h1 . $L(': VN-Index, giá vàng, Bitcoin, tỷ giá, lãi suất | VNEconomics', ': VN-Index, gold, Bitcoin, FX, deposit rates | VNEconomics', '：VN-Index、金价、比特币、汇率、利率 | VNEconomics');
            $parts = [];
            if ($ovVni) $parts[] = 'VN-Index ' . $fmtO($ovVni['value'], 2) . ' (' . $pctO($ovVni['pct'] ?? 0) . ')';
            if ($ovSjc) $parts[] = $L('vàng SJC ', 'SJC gold ', 'SJC 金价 ') . $fmtO($ovSjc['sellVnd'] / 1e6, 1) . $L(' triệu đồng/lượng', 'M VND/tael', ' 百万越南盾/两');
            if ($ovBtc && (float)($ovBtc['price'] ?? 0) > 0) $parts[] = 'Bitcoin $' . $fmtO($ovBtc['price'], 0);
            if ($ovUsd) $parts[] = 'USD ' . $fmtO($ovUsd['sell']) . $L(' đồng', ' VND', ' 越南盾');
            if ($ovBest12 > 0) $parts[] = $L('lãi 12 tháng cao nhất ', 'best 12-month deposit ', '12 个月存款最高 ') . $fmtO($ovBest12, 2) . '%';
            $tail = $L(
                'Chứng khoán, vàng, crypto, tỷ giá, lãi suất, hàng hóa và DeFi trên một trang, kèm bảng so sánh hiệu suất các kênh đầu tư.',
                'Stocks, gold, crypto, exchange rates, deposit rates, commodities and DeFi on one page, with a cross-asset performance table.',
                '股票、黄金、加密货币、汇率、存款利率、大宗商品与 DeFi 一页看全，并附各类资产收益对比。'
            );
            $desc = $parts
                ? $L('Thị trường hôm nay ' . $todayVn . ': ', 'Markets today ' . $todayVn . ': ', $todayVn . ' 市场概况：') . implode($isZh ? '，' : ', ', $parts) . ($isZh ? '。' : '. ') . $tail
                : $tail;
            $listItems = [];
            $linksHtml = '';
            $pos = 1;
            foreach ($marketSubpages as $subPath => $meta) {
                $subUrl = $baseUrl . $localePrefix . $subPath;
                $listItems[] = [
                    '@type' => 'ListItem',
                    'position' => $pos++,
                    'name' => $meta['name'],
                    'url' => $baseUrl . $subPath,
                ];
                $linksHtml .= '<li><a href="' . $escO($subUrl) . '">' . $escO($meta['name']) . '</a> — ' . $escO($meta['desc']) . '</li>';
            }
            $rowsHtml = '';
            foreach ($ovRows as [$label, $value, $change, $path]) {
                $rowsHtml .= '<tr><td><a href="' . $escO($baseUrl . $localePrefix . $path) . '">' . $escO($label) . '</a></td><td>' . $escO($value) . '</td><td>' . $escO($change) . '</td></tr>';
            }
            $tableHtml = $rowsHtml !== ''
                ? '<table><caption>' . $escO($L('Bảng điện thị trường ', 'Market board ', '市场速览 ') . $todayVn) . '</caption><thead><tr><th>'
                    . $escO($L('Chỉ số', 'Indicator', '指标')) . '</th><th>' . $escO($L('Giá trị', 'Value', '数值')) . '</th><th>' . $escO($L('Thay đổi', 'Change', '涨跌')) . '</th></tr></thead><tbody>' . $rowsHtml . '</tbody></table>'
                : '';
            $bodyHtml = '<section><h1>' . $escO($h1) . '</h1>'
                . '<p>' . $escO($desc) . '</p>'
                . $tableHtml
                . '<h2>' . $escO($L(count($marketSubpages) . ' chuyên trang dữ liệu thị trường', count($marketSubpages) . ' market data pages', count($marketSubpages) . ' 个市场数据专页')) . '</h2><ul>' . $linksHtml . '</ul></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'CollectionPage',
                'name' => $title,
                'description' => $desc,
                'url' => $canonical,
                'mainEntity' => [
                    '@type' => 'ItemList',
                    'numberOfItems' => count($listItems),
                    'itemListElement' => $listItems,
                ],
            ];
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/gia-vang/') {
            // Trang Giá vàng: bảng giá SJC/PNJ thật cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $domestic = vneGetDomesticGoldBrands(false);
            $goldBrands = is_array($domestic['brands'] ?? null) ? $domestic['brands'] : [];
            $sjcBarItem = vneFindGoldItem($goldBrands, 'sjc', 'bar');
            $fmtK = static fn($v) => number_format(((float)$v) / 1000, 0, ',', '.');
            if ($isZh) {
                $h1 = '越南今日金价 ' . $todayVn;
                $title = $h1 . '：SJC、9999 金戒指、PNJ、国际金价 | VNEconomics';
                $desc = $sjcBarItem
                    ? $todayVn . ' 越南金价：SJC 金条买入 ' . $fmtK($sjcBarItem['buyVnd']) . '、卖出 ' . $fmtK($sjcBarItem['sellVnd']) . '（千越南盾/两），9999 金戒指、PNJ 报价，国际金价换算与国内溢价走势图。'
                    : 'SJC 金条、9999 金戒指与 PNJ 官方金价，7 天至 1 年走势对比国际金价换算及国内溢价。';
                $labels = ['product' => '品种', 'buy' => '买入', 'sell' => '卖出', 'unit' => '单位：千越南盾/两', 'updated' => '更新', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'Gold Price Today in Vietnam ' . $todayVn;
                $title = $h1 . ': SJC, 9999 rings, PNJ, world gold | VNEconomics';
                $desc = $sjcBarItem
                    ? 'Vietnam gold price ' . $todayVn . ': SJC bars buy ' . $fmtK($sjcBarItem['buyVnd']) . ', sell ' . $fmtK($sjcBarItem['sellVnd']) . ' (thousand VND/tael), 9999 rings, PNJ board, world gold converted to VND and the domestic premium chart.'
                    : 'Official SJC bar, 9999 ring and PNJ gold prices with 7-day to 1-year charts against world gold converted to VND, plus the domestic premium.';
                $labels = ['product' => 'Product', 'buy' => 'Buy', 'sell' => 'Sell', 'unit' => 'Unit: thousand VND per tael', 'updated' => 'Updated', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'Giá vàng hôm nay ' . $todayVn;
                $title = $h1 . ': SJC, nhẫn 9999, PNJ, thế giới | VNEconomics';
                $desc = $sjcBarItem
                    ? 'Giá vàng hôm nay ' . $todayVn . ': SJC mua ' . $fmtK($sjcBarItem['buyVnd']) . ', bán ' . $fmtK($sjcBarItem['sellVnd']) . ' (nghìn đồng/lượng), nhẫn 9999, bảng giá PNJ, vàng thế giới quy đổi và biểu đồ chênh lệch trong nước.'
                    : 'Giá vàng SJC, nhẫn 9999, PNJ cập nhật từ nguồn chính thức; biểu đồ 7 ngày đến 1 năm so với vàng thế giới quy đổi và chênh lệch trong nước.';
                $labels = ['product' => 'Loại vàng', 'buy' => 'Mua vào', 'sell' => 'Bán ra', 'unit' => 'Đơn vị: nghìn đồng/lượng', 'updated' => 'Cập nhật', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $tablesHtml = '';
            foreach ($goldBrands as $gb) {
                if (empty($gb['items'])) continue;
                $rowsHtml = '';
                foreach ($gb['items'] as $gi) {
                    $rowsHtml .= '<tr><td>' . htmlspecialchars((string)$gi['name'], ENT_QUOTES, 'UTF-8') . '</td><td>'
                        . $fmtK($gi['buyVnd']) . '</td><td>' . $fmtK($gi['sellVnd']) . '</td></tr>';
                }
                $tablesHtml .= '<h2>' . htmlspecialchars((string)$gb['name'], ENT_QUOTES, 'UTF-8') . '</h2>'
                    . '<table><caption>' . htmlspecialchars($labels['unit'], ENT_QUOTES, 'UTF-8')
                    . (!empty($gb['updatedAt']) ? ' · ' . htmlspecialchars($labels['updated'] . ' ' . $gb['updatedAt'], ENT_QUOTES, 'UTF-8') : '')
                    . '</caption><thead><tr><th>' . $labels['product'] . '</th><th>' . $labels['buy'] . '</th><th>' . $labels['sell'] . '</th></tr></thead><tbody>'
                    . $rowsHtml . '</tbody></table>';
            }
            $bodyHtml = '<section><h1>' . htmlspecialchars($h1, ENT_QUOTES, 'UTF-8') . '</h1>'
                . '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
                . $tablesHtml
                . '<p><a href="' . htmlspecialchars($baseUrl . $localePrefix . '/thi-truong/', ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($labels['back'], ENT_QUOTES, 'UTF-8') . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/gia-crypto/') {
            // Trang Giá crypto: bảng top 20 thật cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $cm = vneGetCryptoMarkets(false);
            $cmCoins = array_slice(is_array($cm['coins'] ?? null) ? $cm['coins'] : [], 0, 20);
            $btcRow = null;
            $ethRow = null;
            foreach ($cmCoins as $cc) {
                if (($cc['id'] ?? '') === 'bitcoin') $btcRow = $cc;
                if (($cc['id'] ?? '') === 'ethereum') $ethRow = $cc;
            }
            $fmtUsd = static function ($v): string {
                $v = (float)$v;
                if ($v <= 0) return '—';
                $d = $v >= 100 ? 2 : ($v >= 1 ? 3 : min(10, (int)floor(-log10($v)) + 4));
                return '$' . rtrim(rtrim(number_format($v, $d, '.', ','), '0'), '.');
            };
            $fmtPct = static fn($v) => $v === null ? '—' : (($v > 0 ? '+' : '') . number_format((float)$v, 2, '.', '') . '%');
            $fmtCap = static function ($v): string {
                $v = (float)$v;
                if ($v >= 1e12) return '$' . number_format($v / 1e12, 2) . 'T';
                if ($v >= 1e9) return '$' . number_format($v / 1e9, 2) . 'B';
                if ($v >= 1e6) return '$' . number_format($v / 1e6, 1) . 'M';
                return $v > 0 ? '$' . number_format($v) : '—';
            };
            $btcTxt = $btcRow ? $fmtUsd($btcRow['price']) : '';
            $ethTxt = $ethRow ? $fmtUsd($ethRow['price']) : '';
            if ($isZh) {
                $h1 = '今日比特币与加密货币价格 ' . $todayVn;
                $title = $h1 . '：BTC、ETH、USDT/越南盾、前100 | VNEconomics';
                $desc = $btcRow
                    ? $todayVn . ' 比特币价格 ' . $btcTxt . '（24 小时 ' . $fmtPct($btcRow['ch24h']) . '），以太坊 ' . $ethTxt . '。前 100 大币种实时行情、越南盾换算、USDT P2P 价格、走势图、热力图与恐慌贪婪指数。'
                    : '比特币、以太坊及前 100 大币种实时价格，越南盾换算、USDT P2P 价格、24 小时至 1 年走势、热力图与恐慌贪婪指数。';
                $labels = ['rank' => '#', 'coin' => '币种', 'price' => '价格 (USD)', 'ch' => '24小时', 'cap' => '市值', 'caption' => '市值前 20 加密货币', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'Bitcoin & Crypto Prices Today ' . $todayVn;
                $title = $h1 . ': BTC, ETH, USDT/VND, top 100 | VNEconomics';
                $desc = $btcRow
                    ? 'Bitcoin price ' . $todayVn . ': ' . $btcTxt . ' (' . $fmtPct($btcRow['ch24h']) . ' in 24h), Ethereum ' . $ethTxt . '. Live top-100 coin prices in USD and VND, USDT P2P rate, charts, heatmap and the Fear & Greed Index.'
                    : 'Live Bitcoin, Ethereum and top-100 coin prices with VND conversion, USDT P2P rate, 24-hour to 1-year charts, a market heatmap and the Fear & Greed Index.';
                $labels = ['rank' => '#', 'coin' => 'Coin', 'price' => 'Price (USD)', 'ch' => '24h', 'cap' => 'Market cap', 'caption' => 'Top 20 cryptocurrencies by market cap', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'Giá Bitcoin & tiền mã hóa hôm nay ' . $todayVn;
                $title = $h1 . ': BTC, ETH, USDT/VND, top 100 | VNEconomics';
                $desc = $btcRow
                    ? 'Giá Bitcoin hôm nay ' . $todayVn . ': ' . $btcTxt . ' (' . $fmtPct($btcRow['ch24h']) . ' trong 24 giờ), Ethereum ' . $ethTxt . '. Bảng giá 100 đồng lớn nhất theo USD và tiền đồng, giá USDT P2P, biểu đồ, bản đồ nhiệt, chỉ số Sợ hãi & Tham lam.'
                    : 'Giá Bitcoin, Ethereum và 100 đồng lớn nhất cập nhật từng giây, quy đổi ra tiền đồng, giá USDT P2P, biểu đồ 24 giờ đến 1 năm, bản đồ nhiệt và chỉ số Sợ hãi & Tham lam.';
                $labels = ['rank' => '#', 'coin' => 'Đồng', 'price' => 'Giá (USD)', 'ch' => '24h', 'cap' => 'Vốn hóa', 'caption' => '20 đồng tiền mã hóa vốn hóa lớn nhất', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $rowsHtml = '';
            foreach ($cmCoins as $cc) {
                $rowsHtml .= '<tr><td>' . (int)($cc['rank'] ?? 0) . '</td><td>'
                    . htmlspecialchars((string)$cc['name'] . ' (' . (string)$cc['symbol'] . ')', ENT_QUOTES, 'UTF-8') . '</td><td>'
                    . $fmtUsd($cc['price'] ?? 0) . '</td><td>' . $fmtPct($cc['ch24h'] ?? null) . '</td><td>' . $fmtCap($cc['marketCap'] ?? 0) . '</td></tr>';
            }
            $tableHtml = $rowsHtml !== ''
                ? '<table><caption>' . htmlspecialchars($labels['caption'], ENT_QUOTES, 'UTF-8') . '</caption><thead><tr><th>' . $labels['rank'] . '</th><th>'
                    . htmlspecialchars($labels['coin'], ENT_QUOTES, 'UTF-8') . '</th><th>' . htmlspecialchars($labels['price'], ENT_QUOTES, 'UTF-8') . '</th><th>'
                    . $labels['ch'] . '</th><th>' . htmlspecialchars($labels['cap'], ENT_QUOTES, 'UTF-8') . '</th></tr></thead><tbody>' . $rowsHtml . '</tbody></table>'
                : '';
            $bodyHtml = '<section><h1>' . htmlspecialchars($h1, ENT_QUOTES, 'UTF-8') . '</h1>'
                . '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
                . $tableHtml
                . '<p><a href="' . htmlspecialchars($baseUrl . $localePrefix . '/thi-truong/', ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($labels['back'], ENT_QUOTES, 'UTF-8') . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/ty-gia-ngoai-te/') {
            // Trang Tỷ giá: bảng Vietcombank + so sánh USD các ngân hàng cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $fx = vneGetFxBanks(false);
            $fxBanks = is_array($fx['banks'] ?? null) ? $fx['banks'] : [];
            $fxVcb = null;
            foreach ($fxBanks as $fb) {
                if (($fb['id'] ?? '') === 'vcb') $fxVcb = $fb;
            }
            $fmtFx = static function ($v, string $sep, string $dec): string {
                $v = (float)$v;
                if ($v <= 0) return '—';
                return number_format($v, $v < 1000 ? 2 : 0, $dec, $sep);
            };
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $usdRow = $fxVcb['rates']['USD'] ?? null;
            $usdSellTxt = $usdRow ? $fmtFx($usdRow['sell'], $sepT, $sepD) : '';
            $usdBuyTxt = $usdRow ? $fmtFx($usdRow['buyTransfer'], $sepT, $sepD) : '';
            if ($isZh) {
                $h1 = '今日外汇汇率 ' . $todayVn;
                $title = $h1 . '：美元、欧元、日元、银行比较 | VNEconomics';
                $desc = $usdRow
                    ? $todayVn . ' 美元兑越南盾汇率：Vietcombank 买入 ' . $usdBuyTxt . '、卖出 ' . $usdSellTxt . '。比较 Vietcombank、BIDV、Techcombank、Eximbank 牌价，查看 7 天至 1 年走势并换算 20 多种外币。'
                    : 'Vietcombank、BIDV、Techcombank、Eximbank 的美元、欧元、日元等 20 多种外币牌价，7 天至 1 年走势与货币换算。';
                $labels = ['code' => '货币', 'bank' => '银行', 'cash' => '现钞买入', 'transfer' => '现汇买入', 'sell' => '卖出', 'vcbCaption' => 'Vietcombank 牌价（越南盾/1 单位外币）', 'usdCaption' => '各银行美元汇率比较', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'Exchange Rates Today ' . $todayVn;
                $title = $h1 . ': USD, EUR, JPY, bank comparison | VNEconomics';
                $desc = $usdRow
                    ? 'USD to VND today ' . $todayVn . ': Vietcombank buys at ' . $usdBuyTxt . ' and sells at ' . $usdSellTxt . '. Compare Vietcombank, BIDV, Techcombank and Eximbank, see 7-day to 1-year charts and convert 20+ currencies.'
                    : 'USD, EUR, JPY and 20+ currencies at Vietcombank, BIDV, Techcombank and Eximbank, with 7-day to 1-year charts and a converter.';
                $labels = ['code' => 'Currency', 'bank' => 'Bank', 'cash' => 'Buy cash', 'transfer' => 'Buy transfer', 'sell' => 'Sell', 'vcbCaption' => 'Vietcombank rates (VND per unit)', 'usdCaption' => 'USD rates by bank', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'Tỷ giá ngoại tệ hôm nay ' . $todayVn;
                $title = $h1 . ': USD, Euro, Yên, so sánh ngân hàng | VNEconomics';
                $desc = $usdRow
                    ? 'Tỷ giá USD hôm nay ' . $todayVn . ': Vietcombank mua ' . $usdBuyTxt . ', bán ' . $usdSellTxt . '. So sánh tỷ giá Vietcombank, BIDV, Techcombank, Eximbank, biểu đồ 7 ngày đến 1 năm, quy đổi hơn 20 ngoại tệ.'
                    : 'Tỷ giá USD, Euro, Yên và hơn 20 ngoại tệ tại Vietcombank, BIDV, Techcombank, Eximbank; biểu đồ 7 ngày đến 1 năm và máy tính quy đổi.';
                $labels = ['code' => 'Ngoại tệ', 'bank' => 'Ngân hàng', 'cash' => 'Mua tiền mặt', 'transfer' => 'Mua chuyển khoản', 'sell' => 'Bán ra', 'vcbCaption' => 'Tỷ giá Vietcombank (đồng/1 đơn vị ngoại tệ)', 'usdCaption' => 'So sánh tỷ giá USD giữa các ngân hàng', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $escFx = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $thead = '<thead><tr><th>%s</th><th>' . $escFx($labels['cash']) . '</th><th>' . $escFx($labels['transfer']) . '</th><th>' . $escFx($labels['sell']) . '</th></tr></thead>';
            $usdRowsHtml = '';
            foreach ($fxBanks as $fb) {
                $r = $fb['rates']['USD'] ?? null;
                if (!$r) continue;
                $usdRowsHtml .= '<tr><td>' . $escFx($fb['name'] ?? '') . '</td><td>' . $fmtFx($r['buyCash'], $sepT, $sepD) . '</td><td>'
                    . $fmtFx($r['buyTransfer'], $sepT, $sepD) . '</td><td>' . $fmtFx($r['sell'], $sepT, $sepD) . '</td></tr>';
            }
            $vcbRowsHtml = '';
            foreach (($fxVcb['rates'] ?? []) as $code => $r) {
                $vcbRowsHtml .= '<tr><td>' . $escFx($code) . '</td><td>' . $fmtFx($r['buyCash'], $sepT, $sepD) . '</td><td>'
                    . $fmtFx($r['buyTransfer'], $sepT, $sepD) . '</td><td>' . $fmtFx($r['sell'], $sepT, $sepD) . '</td></tr>';
            }
            $tablesHtml = ($usdRowsHtml !== '' ? '<table><caption>' . $escFx($labels['usdCaption']) . '</caption>' . sprintf($thead, $escFx($labels['bank'])) . '<tbody>' . $usdRowsHtml . '</tbody></table>' : '')
                . ($vcbRowsHtml !== '' ? '<table><caption>' . $escFx($labels['vcbCaption']) . (!empty($fxVcb['updatedAt']) ? ' · ' . $escFx($fxVcb['updatedAt']) : '') . '</caption>' . sprintf($thead, $escFx($labels['code'])) . '<tbody>' . $vcbRowsHtml . '</tbody></table>' : '');
            $bodyHtml = '<section><h1>' . $escFx($h1) . '</h1>'
                . '<p>' . $escFx($desc) . '</p>'
                . $tablesHtml
                . '<p><a href="' . $escFx($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escFx($labels['back']) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/gia-chung-khoan/') {
            // Trang Giá chứng khoán: chỉ số + VN30 + top giá trị cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $sb = vneGetStockBoard(false);
            $sbIdx = [];
            foreach ((is_array($sb['indices'] ?? null) ? $sb['indices'] : []) as $si) {
                if (isset($si['symbol'])) $sbIdx[$si['symbol']] = $si;
            }
            $sbStocks = is_array($sb['stocks'] ?? null) ? $sb['stocks'] : [];
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $fmtP = static fn($v): string => (float)$v > 0 ? number_format((float)$v, 2, $sepD, $sepT) : '—';
            $fmtS = static fn($v): string => ((float)$v > 0 ? '+' : ((float)$v < 0 ? '−' : '')) . number_format(abs((float)$v), 2, $sepD, $sepT);
            $fmtBn = static fn($mn): string => number_format((float)$mn / 1000, (float)$mn >= 100000 ? 0 : 1, $sepD, $sepT);
            $vni = $sbIdx['VNINDEX'] ?? null;
            $idxNames = ['VNINDEX' => 'VN-Index', 'VN30' => 'VN30', 'HNXINDEX' => 'HNX-Index', 'UPCOMINDEX' => 'UPCoM-Index'];
            $vniTxt = $vni ? $fmtP($vni['value']) . ' (' . $fmtS($vni['change']) . ', ' . $fmtS($vni['pct']) . '%)' : '';
            if ($isZh) {
                $h1 = '今日越南股市行情 ' . $todayVn;
                $title = $h1 . '：VN-Index、VN30、股票行情表 | VNEconomics';
                $desc = $vni
                    ? $todayVn . ' VN-Index ' . $vniTxt . '。HOSE、HNX 全部股票实时行情、涨跌榜、外资买卖、行业热力图与 1 日至 5 年走势图。'
                    : '实时 VN-Index、VN30、HNX、UPCoM；HOSE 与 HNX 全部股票行情、涨跌榜、外资买卖、行业热力图与走势图。';
                $labels = ['index' => '指数', 'point' => '点位', 'change' => '涨跌', 'value' => '成交额（十亿越南盾）', 'ticker' => '代码', 'price' => '价格（千越南盾）', 'pct' => '涨跌幅', 'idxCaption' => '越南股市指数', 'stkCaption' => '成交额最高的股票', 'vn30Caption' => 'VN30 成分股', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'Vietnam Stock Market Today ' . $todayVn;
                $title = $h1 . ': VN-Index, VN30, live price board | VNEconomics';
                $desc = $vni
                    ? 'VN-Index today ' . $todayVn . ': ' . $vniTxt . '. Live prices for every HOSE and HNX stock, top movers, foreign flows, sector heatmap and 1-day to 5-year charts.'
                    : 'Live VN-Index, VN30, HNX and UPCoM; prices for every HOSE and HNX stock, top movers, foreign flows, sector heatmap and charts.';
                $labels = ['index' => 'Index', 'point' => 'Points', 'change' => 'Change', 'value' => 'Value (VND bn)', 'ticker' => 'Ticker', 'price' => 'Price (VND k)', 'pct' => 'Change %', 'idxCaption' => 'Vietnam stock indices', 'stkCaption' => 'Most traded stocks', 'vn30Caption' => 'VN30 constituents', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'Giá chứng khoán hôm nay ' . $todayVn;
                $title = $h1 . ': VN-Index, VN30, bảng giá cổ phiếu | VNEconomics';
                $desc = $vni
                    ? 'VN-Index hôm nay ' . $todayVn . ': ' . $fmtP($vni['value']) . ' điểm (' . $fmtS($vni['change']) . ', ' . $fmtS($vni['pct']) . '%). Bảng giá toàn bộ cổ phiếu HOSE, HNX, top tăng giảm, khối ngoại, bản đồ nhiệt ngành, biểu đồ 1 ngày đến 5 năm.'
                    : 'VN-Index, VN30, HNX, UPCoM trực tiếp; bảng giá toàn bộ cổ phiếu HOSE và HNX, top tăng giảm, khối ngoại, bản đồ nhiệt ngành và biểu đồ.';
                $labels = ['index' => 'Chỉ số', 'point' => 'Điểm', 'change' => 'Thay đổi', 'value' => 'Giá trị (tỷ đồng)', 'ticker' => 'Mã', 'price' => 'Giá (nghìn đồng)', 'pct' => '+/− %', 'idxCaption' => 'Chỉ số chứng khoán Việt Nam', 'stkCaption' => 'Cổ phiếu có giá trị khớp lớn nhất', 'vn30Caption' => 'Rổ VN30', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $escSb = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $idxRows = '';
            foreach ($sbIdx as $sym => $si) {
                $idxRows .= '<tr><td>' . $escSb($idxNames[$sym] ?? $sym) . '</td><td>' . $fmtP($si['value']) . '</td><td>' . $fmtS($si['change']) . ' (' . $fmtS($si['pct']) . '%)</td><td>' . $fmtBn($si['valueMn'] ?? 0) . '</td></tr>';
            }
            $stockRow = static function (array $q) use ($escSb, $fmtP, $fmtS, $fmtBn): string {
                $pct = ($q['p'] ?? 0) > 0 && ($q['r'] ?? 0) > 0 ? ($q['p'] - $q['r']) / $q['r'] * 100 : 0;
                return '<tr><td>' . $escSb($q['s']) . '</td><td>' . $fmtP(($q['p'] ?? 0) > 0 ? $q['p'] : $q['r']) . '</td><td>' . $fmtS($pct) . '%</td><td>' . $fmtBn($q['val'] ?? 0) . '</td></tr>';
            };
            $byValue = $sbStocks;
            usort($byValue, static fn($a, $b) => ($b['val'] ?? 0) <=> ($a['val'] ?? 0));
            $topRows = implode('', array_map($stockRow, array_slice($byValue, 0, 20)));
            $vn30Set = array_flip(is_array($sb['vn30'] ?? null) ? $sb['vn30'] : []);
            $vn30Rows = implode('', array_map($stockRow, array_values(array_filter($sbStocks, static fn($q) => isset($vn30Set[$q['s'] ?? ''])))));
            $stkHead = '<thead><tr><th>' . $escSb($labels['ticker']) . '</th><th>' . $escSb($labels['price']) . '</th><th>' . $escSb($labels['pct']) . '</th><th>' . $escSb($labels['value']) . '</th></tr></thead>';
            $tablesHtml = ($idxRows !== '' ? '<table><caption>' . $escSb($labels['idxCaption']) . '</caption><thead><tr><th>' . $escSb($labels['index']) . '</th><th>' . $escSb($labels['point']) . '</th><th>' . $escSb($labels['change']) . '</th><th>' . $escSb($labels['value']) . '</th></tr></thead><tbody>' . $idxRows . '</tbody></table>' : '')
                . ($topRows !== '' ? '<table><caption>' . $escSb($labels['stkCaption']) . '</caption>' . $stkHead . '<tbody>' . $topRows . '</tbody></table>' : '')
                . ($vn30Rows !== '' ? '<table><caption>' . $escSb($labels['vn30Caption']) . '</caption>' . $stkHead . '<tbody>' . $vn30Rows . '</tbody></table>' : '');
            $bodyHtml = '<section><h1>' . $escSb($h1) . '</h1>'
                . '<p>' . $escSb($desc) . '</p>'
                . $tablesHtml
                . '<p><a href="' . $escSb($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escSb($labels['back']) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/quy-mo-etf-trai-phieu/') {
            // Trang Quỹ mở, ETF, trái phiếu (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $fbPage = vneFundsSsr($isZh ? 'zh' : ($isEn ? 'en' : 'vi'), $todayVn, vneGetOpenFunds(false), vneGetEtfBoard(false), vneGetBondCurve(false), vneGetBondMarket(false));
            $h1 = $fbPage['h1'];
            $title = $fbPage['title'];
            $desc = $fbPage['desc'];
            $bodyHtml = '<section><h1>' . htmlspecialchars($h1, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
                . $fbPage['tables']
                . '<p><a href="' . htmlspecialchars($baseUrl . $localePrefix . '/thi-truong/', ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($fbPage['back'], ENT_QUOTES, 'UTF-8') . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/lai-suat-ngan-hang/' || $baseCleanPath === '/lai-suat-vay-ngan-hang/') {
            // Trang Lãi suất: bảng 30+ ngân hàng, lãi suất NHNN cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $rf = vneGetBankRatesFeed(false);
            $sbvR = vneGetSbvRates(false);
            $rBanks = is_array($rf['banks'] ?? null) ? $rf['banks'] : [];
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $fmtR = static fn($v) => ((float)$v > 0) ? number_format((float)$v, 2, $sepD, $sepT) . '%' : '—';
            $best12 = null;
            $sum12 = 0.0; $n12 = 0; $sumB4 = 0.0; $nB4 = 0;
            foreach ($rBanks as $rb) {
                $v = (float)($rb['m12'] ?? 0);
                if ($v <= 0) continue;
                $sum12 += $v; $n12++;
                if (($rb['group'] ?? '') === 'Big4') { $sumB4 += $v; $nB4++; }
                if ($best12 === null || $v > (float)$best12['m12']) $best12 = $rb;
            }
            $avg12 = $n12 ? $sum12 / $n12 : 0;
            $big4 = $nB4 ? $sumB4 / $nB4 : 0;
            $cnt = count($rBanks);
            $bestTxt = $best12 ? $fmtR($best12['m12']) . ' (' . $best12['bank'] . ')' : '';
            if ($isZh) {
                $h1 = '今日越南银行利率 ' . $todayVn;
                $title = $h1 . '：1–36 个月存款，' . $cnt . ' 家银行比较 | VNEconomics';
                $desc = $best12
                    ? $todayVn . ' 越南银行存款利率：12 个月最高 ' . $bestTxt . '，市场平均 ' . $fmtR($avg12) . '，Big4 ' . $fmtR($big4) . '。比较 ' . $cnt . ' 家银行 1–36 个月柜台与线上利率、国家银行利率与房贷模拟。'
                    : '比较 30 多家越南银行 1 至 36 个月存款利率、国家银行政策利率与银行间利率。';
                $labels = ['bank' => '银行', 'caption' => '柜台存款利率（%/年）', 'policy' => '国家银行政策利率', 'ib' => '银行间平均利率', 'term' => '期限', 'back' => '← 返回市场全景'];
                $terms = ['1个月', '3个月', '6个月', '12个月', '18个月', '24个月', '36个月'];
            } elseif ($isEn) {
                $h1 = 'Bank Interest Rates Today ' . $todayVn;
                $title = $h1 . ': 1–36 month deposits, ' . $cnt . ' banks compared | VNEconomics';
                $desc = $best12
                    ? 'Vietnam bank deposit rates ' . $todayVn . ': best 12-month ' . $bestTxt . ', market average ' . $fmtR($avg12) . ', Big4 ' . $fmtR($big4) . '. Compare ' . $cnt . ' banks from 1 to 36 months at the counter and online, SBV rates and a mortgage simulator.'
                    : 'Compare 30+ Vietnam bank deposit rates from 1 to 36 months, SBV policy and interbank rates.';
                $labels = ['bank' => 'Bank', 'caption' => 'Counter deposit rates (%/yr)', 'policy' => 'SBV policy rates', 'ib' => 'Average interbank rates', 'term' => 'Term', 'back' => '← Back to Market Hub'];
                $terms = ['1M', '3M', '6M', '12M', '18M', '24M', '36M'];
            } else {
                $h1 = 'Lãi suất ngân hàng hôm nay ' . $todayVn;
                $title = $h1 . ': tiết kiệm 1–36 tháng, so sánh ' . $cnt . ' ngân hàng | VNEconomics';
                $desc = $best12
                    ? 'Lãi suất ngân hàng hôm nay ' . $todayVn . ': cao nhất 12 tháng ' . $bestTxt . ', bình quân ' . $fmtR($avg12) . ', Big4 ' . $fmtR($big4) . '. So sánh lãi suất tiết kiệm ' . $cnt . ' ngân hàng kỳ hạn 1 đến 36 tháng tại quầy và online, lãi suất NHNN, mô phỏng vay mua nhà.'
                    : 'So sánh lãi suất tiết kiệm hơn 30 ngân hàng kỳ hạn 1 đến 36 tháng, lãi suất điều hành và liên ngân hàng của NHNN.';
                $labels = ['bank' => 'Ngân hàng', 'caption' => 'Lãi suất tiết kiệm tại quầy (%/năm)', 'policy' => 'Lãi suất điều hành NHNN', 'ib' => 'Lãi suất bình quân liên ngân hàng', 'term' => 'Kỳ hạn', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
                $terms = ['1 tháng', '3 tháng', '6 tháng', '12 tháng', '18 tháng', '24 tháng', '36 tháng'];
            }
            $escR = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $rows = '';
            foreach ($rBanks as $rb) {
                $rows .= '<tr><td>' . $escR($rb['bank'] ?? '') . '</td>';
                foreach (VNE_RATES_TERMS as $t) $rows .= '<td>' . $fmtR($rb[$t] ?? 0) . '</td>';
                $rows .= '</tr>';
            }
            $head = '<thead><tr><th>' . $escR($labels['bank']) . '</th>' . implode('', array_map(static fn($t) => '<th>' . htmlspecialchars($t, ENT_QUOTES, 'UTF-8') . '</th>', $terms)) . '</tr></thead>';
            $polRows = '';
            foreach (($sbvR['policy'] ?? []) as $pr) {
                $polRows .= '<tr><td>' . $escR($pr['name'] ?? '') . '</td><td>' . $fmtR($pr['rate'] ?? 0) . '</td></tr>';
            }
            $ibRows = '';
            foreach (($sbvR['interbank'] ?? []) as $ir) {
                $ibRows .= '<tr><td>' . $escR($ir['label'] ?? '') . '</td><td>' . $fmtR($ir['rate'] ?? 0) . '</td></tr>';
            }
            $bodyHtml = '<section><h1>' . $escR($h1) . '</h1><p>' . $escR($desc) . '</p>'
                . ($rows !== '' ? '<table><caption>' . $escR($labels['caption']) . (!empty($rf['sourceDate']) ? ' · ' . $escR($rf['sourceDate']) : '') . '</caption>' . $head . '<tbody>' . $rows . '</tbody></table>' : '')
                . ($polRows !== '' ? '<table><caption>' . $escR($labels['policy']) . '</caption><tbody>' . $polRows . '</tbody></table>' : '')
                . ($ibRows !== '' ? '<table><caption>' . $escR($labels['ib']) . (!empty($sbvR['interbankDate']) ? ' · ' . $escR($sbvR['interbankDate']) : '') . '</caption><thead><tr><th>' . $escR($labels['term']) . '</th><th>%</th></tr></thead><tbody>' . $ibRows . '</tbody></table>' : '')
                . '<p><a href="' . $escR($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escR($labels['back']) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $baseUrl . $localePrefix . '/lai-suat-ngan-hang/',
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/gia-xang-dau/') {
            // Trang Giá xăng dầu: bảng giá và các kỳ điều chỉnh cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $fp = vneGetFuelPrices(false);
            $sepT = $isEn || $isZh ? ',' : '.';
            $escF = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $fmtF = static fn($v) => (int)$v > 0 ? number_format((int)$v, 0, '', $sepT) : '—';
            $LF = static fn(string $vi, string $en, string $zh) => $isZh ? $zh : ($isEn ? $en : $vi);
            $histF = $fp['history'];
            $lastF = $histF[count($histF) - 1]['prices'] ?? [];
            // Khi cache trống, kỳ gần nhất trong lịch sử vẫn cho bot giá vùng 1
            $curF = [];
            foreach (($fp['items'] ?? []) as $fi) $curF[$fi['id']] = (int)$fi['zone1'];
            $curF += $lastF;
            $h1 = $LF('Giá xăng dầu hôm nay ', 'Fuel Prices in Vietnam Today ', '越南今日油价 ') . $todayVn;
            $title = $h1 . $LF(': E10 RON 95, E5 RON 92, dầu diesel', ': E10 RON 95, E5 RON 92, diesel', '：E10 RON 95、E5 RON 92、柴油') . ' | VNEconomics';
            $desc = $LF(
                'Xăng E10 RON 95-III ' . $fmtF($curF['ron95-iii'] ?? 0) . ' đồng/lít, E5 RON 92 ' . $fmtF($curF['ron92'] ?? 0) . ', dầu diesel ' . $fmtF($curF['do-005s'] ?? 0) . '. Mức tăng giảm từng kỳ, biểu đồ gần 2 năm, máy tính tiền xăng và tính thử khi hết ưu đãi thuế.',
                'E10 RON 95-III ' . $fmtF($curF['ron95-iii'] ?? 0) . ' VND/litre, E5 RON 92 ' . $fmtF($curF['ron92'] ?? 0) . ', diesel ' . $fmtF($curF['do-005s'] ?? 0) . '. Every price review, a chart of nearly two years, a monthly cost calculator and a tax-relief what-if.',
                'E10 RON 95-III 每升 ' . $fmtF($curF['ron95-iii'] ?? 0) . ' 越南盾，E5 RON 92 ' . $fmtF($curF['ron92'] ?? 0) . '，柴油 ' . $fmtF($curF['do-005s'] ?? 0) . '。历次调价涨跌、近两年走势图、每月油费计算器与税收优惠到期测算。'
            );
            $fuelNames = [
                'ron95-v' => $LF('Xăng E10 RON 95-V', 'E10 RON 95-V petrol', 'E10 RON 95-V 汽油'),
                'ron95-iii' => $LF('Xăng E10 RON 95-III', 'E10 RON 95-III petrol', 'E10 RON 95-III 汽油'),
                'ron92' => $LF('Xăng E5 RON 92-II', 'E5 RON 92-II petrol', 'E5 RON 92-II 汽油'),
                'do-0001s' => $LF('Dầu diesel DO 0,001S-V', 'Diesel 0.001S-V', '柴油 0.001S-V'),
                'do-005s' => $LF('Dầu diesel DO 0,05S-II', 'Diesel 0.05S-II', '柴油 0.05S-II'),
                'kerosene' => $LF('Dầu hỏa 2-K', 'Kerosene 2-K', '煤油 2-K'),
            ];
            $rowsNow = '';
            foreach (($fp['items'] ?? []) as $fi) {
                $rowsNow .= '<tr><td>' . $escF($fuelNames[$fi['id']] ?? $fi['name']) . '</td><td>' . $fmtF($fi['zone1']) . '</td><td>' . $fmtF($fi['zone2']) . '</td></tr>';
            }
            $rowsHist = '';
            foreach (array_slice(array_reverse($histF), 0, 20) as $hr) {
                $dayF = (new DateTimeImmutable($hr['at']))->setTimezone(new DateTimeZone('Asia/Ho_Chi_Minh'))->format('d/m/Y');
                $rowsHist .= '<tr><td>' . $dayF . '</td><td>' . $fmtF($hr['prices']['ron95-iii'] ?? 0) . '</td><td>' . $fmtF($hr['prices']['ron92'] ?? 0) . '</td><td>' . $fmtF($hr['prices']['do-005s'] ?? 0) . '</td></tr>';
            }
            $bodyHtml = '<section><h1>' . $escF($h1) . '</h1><p>' . $escF($desc) . '</p>'
                . ($rowsNow !== '' ? '<table><caption>' . $LF('Giá bán lẻ Petrolimex (đồng/lít)', 'Petrolimex pump prices (VND/litre)', 'Petrolimex 零售油价（越南盾/升）') . '</caption><thead><tr><th></th><th>' . $LF('Vùng 1', 'Zone 1', '一区') . '</th><th>' . $LF('Vùng 2', 'Zone 2', '二区') . '</th></tr></thead><tbody>' . $rowsNow . '</tbody></table>' : '')
                . '<table><caption>' . $LF('20 kỳ điều chỉnh gần nhất, vùng 1 (đồng/lít)', 'Last 20 price reviews, zone 1 (VND/litre)', '最近 20 期调价，一区（越南盾/升）') . '</caption><thead><tr><th>' . $LF('Ngày', 'Date', '日期') . '</th><th>RON 95-III</th><th>E5 RON 92</th><th>DO 0,05S</th></tr></thead><tbody>' . $rowsHist . '</tbody></table>'
                . '<p><a href="' . $escF($baseUrl . $localePrefix . '/thi-truong/') . '">' . $LF('← Quay về Tổng quan Thị trường VNEconomics', '← Back to Market Hub', '← 返回市场全景') . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif (isset($marketPage['ssr'])) {
            // Trang có hàm SSR riêng khai trong market_pages.json: bảng số liệu cho bot (chỉ đọc cache, không gọi mạng)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            require_once __DIR__ . '/core/' . basename($marketPage['ssr']['file']);
            $ssrPage = $marketPage['ssr']['fn']($isZh ? 2 : ($isEn ? 1 : 0), $todayVn, $baseUrl . $localePrefix . '/thi-truong/');
            $title = $ssrPage['title'];
            $desc = $ssrPage['desc'];
            $bodyHtml = $ssrPage['html'];
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $ssrPage['h1'],
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/thi-truong/vi-mo-hang-hoa/') {
            // Trang Vĩ mô & Hàng hóa: bảng giá hàng hóa, xăng dầu, IMF cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $cm = vneGetCommodities(false);
            $fu = vneGetFuelPrices(false);
            $mv = vneGetMacroVn(false);
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $escM = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $fmtN = static fn($v, $d = 2) => number_format((float)$v, $d, $sepD, $sepT);
            $fmtP = static fn($v) => $v === null ? '—' : (((float)$v > 0 ? '+' : '') . number_format((float)$v, 2, $sepD, $sepT) . '%');
            $names = [
                'BZ=F' => ['Dầu Brent', 'Brent crude', '布伦特原油'], 'CL=F' => ['Dầu WTI', 'WTI crude', 'WTI 原油'],
                'NG=F' => ['Khí thiên nhiên', 'Natural gas', '天然气'], 'RB=F' => ['Xăng RBOB', 'RBOB gasoline', 'RBOB 汽油'],
                'HO=F' => ['Dầu diesel', 'Diesel (ULSD)', '柴油'], 'GC=F' => ['Vàng', 'Gold', '黄金'], 'SI=F' => ['Bạc', 'Silver', '白银'],
                'PL=F' => ['Bạch kim', 'Platinum', '铂金'], 'HG=F' => ['Đồng', 'Copper', '铜'], 'ALI=F' => ['Nhôm', 'Aluminium', '铝'],
                'HRC=F' => ['Thép cán nóng', 'Hot-rolled steel', '热轧钢'], 'KC=F' => ['Cà phê Arabica', 'Arabica coffee', '阿拉比卡咖啡'],
                'ZR=F' => ['Gạo thô', 'Rough rice', '糙米'], 'SB=F' => ['Đường thô', 'Raw sugar', '原糖'], 'CT=F' => ['Bông', 'Cotton', '棉花'],
                'CC=F' => ['Ca cao', 'Cocoa', '可可'], 'ZW=F' => ['Lúa mì', 'Wheat', '小麦'], 'ZC=F' => ['Ngô', 'Corn', '玉米'],
                'ZS=F' => ['Đậu tương', 'Soybeans', '大豆'], 'HE=F' => ['Heo nạc', 'Lean hogs', '瘦肉猪'],
                'DX-Y.NYB' => ['Chỉ số USD (DXY)', 'US Dollar Index', '美元指数'], '^TNX' => ['Lợi suất Mỹ 10 năm', 'US 10Y yield', '美国10年期收益率'],
                'USDVND=X' => ['USD/VND', 'USD/VND', '美元/越南盾'],
            ];
            $li = $isZh ? 2 : ($isEn ? 1 : 0);
            $brent = null; $gold = null;
            foreach (($cm['items'] ?? []) as $ci) {
                if ($ci['symbol'] === 'BZ=F') $brent = $ci;
                if ($ci['symbol'] === 'GC=F') $gold = $ci;
            }
            $ron = 0;
            foreach (($fu['items'] ?? []) as $fi) {
                if (($fi['id'] ?? '') === 'ron95-v') $ron = (int)$fi['zone1'];
            }
            $cyM = (int)($mv['currentYear'] ?? (int)gmdate('Y'));
            if ($isZh) {
                $h1 = '今日大宗商品价格与越南宏观经济 ' . $todayVn;
                $title = $h1 . '：布伦特原油、黄金、咖啡、油价、GDP、CPI | VNEconomics';
                $desc = ($brent ? $todayVn . ' 布伦特原油 ' . $fmtN($brent['price']) . ' 美元/桶 (' . $fmtP($brent['ch1d']) . ')' . ($gold ? '，黄金 ' . $fmtN($gold['price'], 0) . ' 美元/盎司' : '') . ($ron ? '，RON 95 汽油 ' . $fmtN($ron, 0) . ' 越南盾/升' : '') . '。' : '')
                    . '20 种国际大宗商品 (越南盾换算)、Petrolimex 油价、越南统计局最新数据、IMF 预测与东盟对比。';
                $labels = ['item' => '品种', 'price' => '价格', 'd1' => '1日', 'm1' => '1月', 'y1' => '1年', 'cap' => '国际大宗商品期货', 'fuel' => 'Petrolimex 零售油价 (越南盾/升)', 'z1' => '一区', 'z2' => '二区', 'imf' => 'IMF 越南预测', 'gdp' => 'GDP 增长', 'cpi' => 'CPI 通胀', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'Commodity Prices & Vietnam Macro Today ' . $todayVn;
                $title = $h1 . ': Brent, gold, coffee, fuel, GDP, CPI | VNEconomics';
                $desc = ($brent ? 'Commodities ' . $todayVn . ': Brent $' . $fmtN($brent['price']) . '/bbl (' . $fmtP($brent['ch1d']) . ')' . ($gold ? ', gold $' . $fmtN($gold['price'], 0) . '/oz' : '') . ($ron ? ', Vietnam RON 95 petrol ' . $fmtN($ron, 0) . ' VND/litre' : '') . '. ' : '')
                    . '20 world commodities converted to dong, Petrolimex fuel prices, the latest GSO figures, IMF forecasts and an ASEAN comparison.';
                $labels = ['item' => 'Commodity', 'price' => 'Price', 'd1' => '1D', 'm1' => '1M', 'y1' => '1Y', 'cap' => 'World commodity futures', 'fuel' => 'Petrolimex pump prices (VND/litre)', 'z1' => 'Zone 1', 'z2' => 'Zone 2', 'imf' => 'IMF outlook for Vietnam', 'gdp' => 'GDP growth', 'cpi' => 'CPI inflation', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'Giá hàng hóa & vĩ mô Việt Nam hôm nay ' . $todayVn;
                $title = $h1 . ': dầu Brent, vàng, cà phê, xăng, GDP, CPI | VNEconomics';
                $desc = ($brent ? 'Giá hàng hóa hôm nay ' . $todayVn . ': dầu Brent ' . $fmtN($brent['price']) . ' USD/thùng (' . $fmtP($brent['ch1d']) . ')' . ($gold ? ', vàng ' . $fmtN($gold['price'], 0) . ' USD/ounce' : '') . ($ron ? ', xăng RON 95 ' . $fmtN($ron, 0) . ' đ/lít' : '') . '. ' : '')
                    . 'Bảng giá 20 hàng hóa thế giới quy đổi tiền đồng, giá xăng dầu Petrolimex, số liệu Cục Thống kê mới nhất, dự báo IMF và so sánh ASEAN.';
                $labels = ['item' => 'Hàng hóa', 'price' => 'Giá', 'd1' => '1 ngày', 'm1' => '1 tháng', 'y1' => '1 năm', 'cap' => 'Giá hàng hóa thế giới (hợp đồng tương lai)', 'fuel' => 'Giá xăng dầu Petrolimex (đ/lít)', 'z1' => 'Vùng 1', 'z2' => 'Vùng 2', 'imf' => 'Dự báo IMF cho Việt Nam', 'gdp' => 'Tăng trưởng GDP', 'cpi' => 'Lạm phát CPI', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $rowsC = '';
            foreach (($cm['items'] ?? []) as $ci) {
                $nm = $names[$ci['symbol']][$li] ?? $ci['symbol'];
                $px = ($ci['currency'] ?? '') === 'USX' ? $ci['price'] / 100 : $ci['price'];
                $rowsC .= '<tr><td>' . $escM($nm) . '</td><td>' . $fmtN($px, $px >= 1000 ? 0 : 2) . '</td><td>' . $fmtP($ci['ch1d'] ?? null) . '</td><td>' . $fmtP($ci['ch1m'] ?? null) . '</td><td>' . $fmtP($ci['ch1y'] ?? null) . '</td></tr>';
            }
            $rowsF = '';
            foreach (($fu['items'] ?? []) as $fi) {
                $rowsF .= '<tr><td>' . $escM($isEn || $isZh ? $fi['nameEn'] : $fi['name']) . '</td><td>' . $fmtN($fi['zone1'], 0) . '</td><td>' . $fmtN($fi['zone2'], 0) . '</td></tr>';
            }
            $rowsI = '';
            foreach ([$cyM - 1, $cyM, $cyM + 1] as $yy) {
                $g = $mv['imf']['NGDP_RPCH']['countries']['VNM'][(string)$yy] ?? null;
                $c = $mv['imf']['PCPIPCH']['countries']['VNM'][(string)$yy] ?? null;
                if ($g === null && $c === null) continue;
                $rowsI .= '<tr><td>' . $yy . '</td><td>' . ($g === null ? '—' : $fmtN($g, 1) . '%') . '</td><td>' . ($c === null ? '—' : $fmtN($c, 1) . '%') . '</td></tr>';
            }
            $bodyHtml = '<section><h1>' . $escM($h1) . '</h1><p>' . $escM($desc) . '</p>'
                . ($rowsC !== '' ? '<table><caption>' . $escM($labels['cap']) . '</caption><thead><tr><th>' . $escM($labels['item']) . '</th><th>' . $escM($labels['price']) . '</th><th>' . $escM($labels['d1']) . '</th><th>' . $escM($labels['m1']) . '</th><th>' . $escM($labels['y1']) . '</th></tr></thead><tbody>' . $rowsC . '</tbody></table>' : '')
                . ($rowsF !== '' ? '<table><caption>' . $escM($labels['fuel']) . '</caption><thead><tr><th></th><th>' . $escM($labels['z1']) . '</th><th>' . $escM($labels['z2']) . '</th></tr></thead><tbody>' . $rowsF . '</tbody></table>' : '')
                . ($rowsI !== '' ? '<table><caption>' . $escM($labels['imf']) . '</caption><thead><tr><th></th><th>' . $escM($labels['gdp']) . '</th><th>' . $escM($labels['cpi']) . '</th></tr></thead><tbody>' . $rowsI . '</tbody></table>' : '')
                . '<p><a href="' . $escM($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escM($labels['back']) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } elseif ($baseCleanPath === '/thi-truong/defi-onchain/') {
            // Trang DeFi & On-chain: TVL, chuỗi, giao thức, stablecoin thật cho bot (chỉ đọc cache, không gọi mạng khi SSR)
            $todayVn = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('d/m/Y');
            $dO = vneGetDefiOverview(false);
            $dS = vneGetDefiStablecoins(false);
            $dA = vneGetDefiActivity(false);
            [$sepT, $sepD] = $isEn || $isZh ? [',', '.'] : ['.', ','];
            $escD = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
            $fmtP = static fn($v) => $v === null ? '—' : (((float)$v > 0 ? '+' : '') . number_format((float)$v, 2, $sepD, $sepT) . '%');
            $fmtB = static function ($v) use ($isZh, $isEn, $sepD, $sepT): string {
                $v = (float)$v;
                if ($v <= 0) return '—';
                if ($isZh) return $v >= 1e8 ? number_format($v / 1e8, $v >= 1e10 ? 0 : 1, $sepD, $sepT) . '亿美元' : number_format($v / 1e4, 0, $sepD, $sepT) . '万美元';
                if ($isEn) return $v >= 1e9 ? '$' . number_format($v / 1e9, 2, $sepD, $sepT) . 'B' : '$' . number_format($v / 1e6, 1, $sepD, $sepT) . 'M';
                return $v >= 1e9 ? number_format($v / 1e9, 2, $sepD, $sepT) . ' tỷ USD' : number_format($v / 1e6, 1, $sepD, $sepT) . ' triệu USD';
            };
            $tvl = (float)($dO['totalTvl'] ?? 0);
            $stTot = (float)($dS['total'] ?? 0);
            $dexTot = (float)($dA['dexs']['totals']['total24h'] ?? 0);
            if ($isZh) {
                $h1 = '今日 DeFi 与链上数据 ' . $todayVn;
                $title = $h1 . '：TVL、稳定币、DEX、收益率、Gas | VNEconomics';
                $desc = ($tvl > 0 ? $todayVn . ' DeFi 总锁仓量 ' . $fmtB($tvl) . ' (' . $fmtP($dO['ch1d'] ?? null) . ')' . ($stTot > 0 ? '，稳定币供应 ' . $fmtB($stTot) : '') . ($dexTot > 0 ? '，DEX 24 小时成交 ' . $fmtB($dexTot) : '') . '。' : '')
                    . '60 条区块链与 150 个协议排名、TVL 走势、协议费用、DeFi 收益对比越南存款利率、以太坊 gas 与比特币手续费。';
                $labels = ['chain' => '区块链', 'proto' => '协议', 'cat' => '类别', 'share' => '份额', 'd1' => '24小时', 'd7' => '7天', 'capC' => '按 TVL 排名的区块链', 'capP' => 'DeFi 协议 TVL 排名（不含交易所储备）', 'capS' => '主要稳定币', 'supply' => '流通量', 'price' => '价格', 'src' => '数据来源：DefiLlama、mempool.space。', 'back' => '← 返回市场全景'];
            } elseif ($isEn) {
                $h1 = 'DeFi & On-chain Data Today ' . $todayVn;
                $title = $h1 . ': TVL, stablecoins, DEX, yields, gas | VNEconomics';
                $desc = ($tvl > 0 ? 'DeFi TVL today ' . $todayVn . ': ' . $fmtB($tvl) . ' (' . $fmtP($dO['ch1d'] ?? null) . ')' . ($stTot > 0 ? ', stablecoin supply ' . $fmtB($stTot) : '') . ($dexTot > 0 ? ', DEX volume ' . $fmtB($dexTot) . ' in 24h' : '') . '. ' : '')
                    . 'Rankings of 60 chains and 150 protocols, TVL charts, fees, DeFi yields vs Vietnamese deposit rates, Ethereum gas and Bitcoin fees.';
                $labels = ['chain' => 'Chain', 'proto' => 'Protocol', 'cat' => 'Category', 'share' => 'Share', 'd1' => '24h', 'd7' => '7d', 'capC' => 'Blockchains ranked by TVL', 'capP' => 'DeFi protocols by TVL (exchange reserves excluded)', 'capS' => 'Largest stablecoins', 'supply' => 'Supply', 'price' => 'Price', 'src' => 'Sources: DefiLlama, mempool.space.', 'back' => '← Back to Market Hub'];
            } else {
                $h1 = 'DeFi & On-chain hôm nay ' . $todayVn;
                $title = $h1 . ': TVL, stablecoin, DEX, lợi suất, phí gas | VNEconomics';
                $desc = ($tvl > 0 ? 'TVL DeFi hôm nay ' . $todayVn . ': ' . $fmtB($tvl) . ' (' . $fmtP($dO['ch1d'] ?? null) . ')' . ($stTot > 0 ? ', cung stablecoin ' . $fmtB($stTot) : '') . ($dexTot > 0 ? ', khối lượng DEX 24h ' . $fmtB($dexTot) : '') . '. ' : '')
                    . 'Xếp hạng 60 blockchain, 150 giao thức, biểu đồ TVL, phí giao thức, lợi suất DeFi so với lãi tiết kiệm, phí gas Ethereum và phí Bitcoin.';
                $labels = ['chain' => 'Blockchain', 'proto' => 'Giao thức', 'cat' => 'Nhóm', 'share' => 'Thị phần', 'd1' => '24 giờ', 'd7' => '7 ngày', 'capC' => 'Xếp hạng blockchain theo TVL', 'capP' => 'Xếp hạng giao thức DeFi theo TVL (không tính dự trữ sàn tập trung)', 'capS' => 'Stablecoin lớn nhất', 'supply' => 'Lưu hành', 'price' => 'Giá', 'src' => 'Nguồn: DefiLlama, mempool.space.', 'back' => '← Quay về Tổng quan Thị trường VNEconomics'];
            }
            $rowsCh = '';
            foreach (array_slice($dO['chains'] ?? [], 0, 15) as $i => $c) {
                $rowsCh .= '<tr><td>' . ($i + 1) . '</td><td>' . $escD($c['name']) . '</td><td>' . $fmtB($c['tvl']) . '</td><td>' . number_format((float)$c['share'], 2, $sepD, $sepT) . '%</td></tr>';
            }
            $rowsPr = '';
            foreach (array_slice($dO['protocols'] ?? [], 0, 25) as $i => $pr) {
                $rowsPr .= '<tr><td>' . ($i + 1) . '</td><td>' . $escD($pr['name']) . '</td><td>' . $escD($pr['category']) . '</td><td>' . $fmtB($pr['tvl']) . '</td><td>' . $fmtP($pr['ch1d'] ?? null) . '</td><td>' . $fmtP($pr['ch7d'] ?? null) . '</td></tr>';
            }
            $rowsSt = '';
            foreach (array_slice($dS['top'] ?? [], 0, 10) as $st) {
                $rowsSt .= '<tr><td>' . $escD($st['symbol'] . ' · ' . $st['name']) . '</td><td>' . $fmtB($st['supply']) . '</td><td>' . number_format((float)$st['share'], 2, $sepD, $sepT) . '%</td><td>' . ($st['price'] !== null ? '$' . number_format((float)$st['price'], 4, $sepD, $sepT) : '—') . '</td></tr>';
            }
            $bodyHtml = '<section><h1>' . $escD($h1) . '</h1><p>' . $escD($desc) . '</p>'
                . ($rowsCh !== '' ? '<table><caption>' . $escD($labels['capC']) . '</caption><thead><tr><th>#</th><th>' . $escD($labels['chain']) . '</th><th>TVL</th><th>' . $escD($labels['share']) . '</th></tr></thead><tbody>' . $rowsCh . '</tbody></table>' : '')
                . ($rowsPr !== '' ? '<table><caption>' . $escD($labels['capP']) . '</caption><thead><tr><th>#</th><th>' . $escD($labels['proto']) . '</th><th>' . $escD($labels['cat']) . '</th><th>TVL</th><th>' . $escD($labels['d1']) . '</th><th>' . $escD($labels['d7']) . '</th></tr></thead><tbody>' . $rowsPr . '</tbody></table>' : '')
                . ($rowsSt !== '' ? '<table><caption>' . $escD($labels['capS']) . '</caption><thead><tr><th>Stablecoin</th><th>' . $escD($labels['supply']) . '</th><th>' . $escD($labels['share']) . '</th><th>' . $escD($labels['price']) . '</th></tr></thead><tbody>' . $rowsSt . '</tbody></table>' : '')
                . '<p>' . $escD($labels['src']) . '</p>'
                . '<p><a href="' . $escD($baseUrl . $localePrefix . '/thi-truong/') . '">' . $escD($labels['back']) . '</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $h1,
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
                'isAccessibleForFree' => true,
                'temporalCoverage' => $todayVn,
            ];
        } else {
            $lookupPath = $baseCleanPath === '/lai-suat-vay-ngan-hang/' ? '/lai-suat-ngan-hang/' : $baseCleanPath;
            $subMeta = $marketSubpages[$lookupPath] ?? [
                'name' => 'Dữ liệu Thị trường Realtime',
                'desc' => $desc,
            ];
            $title = $subMeta['name'] . ' | Dữ liệu Thị trường VNEconomics';
            $desc = $subMeta['desc'];
            $bodyHtml = '<section><h1>' . htmlspecialchars($subMeta['name'], ENT_QUOTES, 'UTF-8') . '</h1>'
                . '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>'
                . '<p><a href="' . htmlspecialchars($baseUrl . '/thi-truong/', ENT_QUOTES, 'UTF-8') . '">← Quay về Tổng quan Thị trường VNEconomics</a></p></section>';
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'Dataset',
                'name' => $subMeta['name'],
                'description' => $desc,
                'creator' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
                'url' => $canonical,
            ];
        }
    }
    // 4i. Chuyên mục Tin tức Kinh tế Việt Nam (/tin-kinh-te-viet-nam/ và 4 chu kỳ con)
    elseif (count($segments) >= 1 && $segments[0] === 'tin-kinh-te-viet-nam') {
        $subCadence = $segments[1] ?? '';
        $cadenceMap = [
            'theo-ngay' => [
                'vi' => 'Tin Kinh tế Việt Nam theo Ngày',
                'en' => 'Vietnam Economic News — Daily Briefs',
                'zh' => '越南经济新闻 — 每日简报',
            ],
            'theo-tuan' => [
                'vi' => 'Tin Kinh tế Việt Nam theo Tuần',
                'en' => 'Vietnam Economic News — Weekly Digests',
                'zh' => '越南经济新闻 — 每周综述',
            ],
            'theo-thang' => [
                'vi' => 'Tin Kinh tế Việt Nam theo Tháng',
                'en' => 'Vietnam Economic News — Monthly Macro Reports',
                'zh' => '越南经济新闻 — 月度宏观报告',
            ],
            'theo-nam' => [
                'vi' => 'Toàn cảnh Kinh tế Việt Nam theo Năm',
                'en' => 'Vietnam Economic Outlook — Annual Yearbooks',
                'zh' => '越南经济全景 — 年度报告',
            ],
        ];
        $subTitle = $cadenceMap[$subCadence] ?? [
            'vi' => 'Tin tức Kinh tế Việt Nam — Tổng hợp Ngày, Tuần, Tháng, Năm',
            'en' => 'Vietnam Economic News — Daily, Weekly, Monthly & Annual Reports',
            'zh' => '越南经济新闻 — 按日、周、月、年汇总分析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '系统化汇总与深度解析越南宏观经济、货币汇率、通胀、进出口、FDI 与政策动态，提供交互式数据图表。'
            : ($isEn
                ? 'Structured synthesis and macro analysis of Vietnam’s GDP, inflation, monetary policy, FX, trade, and FDI across daily, weekly, monthly, and annual cadences.'
                : 'Tổng hợp và phân tích kinh tế vĩ mô Việt Nam theo Ngày, Tuần, Tháng, Năm: GDP, lạm phát, tỷ giá, lãi suất, xuất nhập khẩu và FDI kèm biểu đồ số liệu chuẩn hóa.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 4j-bis. Chuyên mục Pháp lý Tài sản số Việt Nam (/phap-ly-tai-san-so/ và 5 phân khu con)
    elseif (count($segments) >= 1 && $segments[0] === 'phap-ly-tai-san-so') {
        $subSlug = $segments[1] ?? '';
        $legalSubMap = [
            'ca-nhan' => [
                'vi' => 'Pháp lý Tài sản số Việt Nam dành cho Cá nhân (Quyền, Thuế 0,1%, 15 Dấu hiệu AML & Chế tài)',
                'en' => 'Vietnam Digital Asset Law for Individuals (Rights, 0.1% Tax, AML & Sanctions)',
                'zh' => '越南数字资产法律（个人专栏：权利、0.1%个税、反洗钱与处罚）',
            ],
            'lo-trinh-chuyen-doi-ca-nhan' => [
                'vi' => 'Nhà đầu tư Cá nhân: Được phép & Không được phép Trước và Sau mốc 24/06/2027 (SCEX 24/12/2026)',
                'en' => 'Retail Crypto Investors in Vietnam: Allowed vs Prohibited Before & After June 24, 2027',
                'zh' => '越南个人投资者指南：2027年6月24日6个月过渡期前后允许与禁止行为对比',
            ],
            'to-chuc' => [
                'vi' => 'Pháp lý Tài sản số Việt Nam dành cho Tổ chức, Doanh nghiệp & Sàn VASP 10.000 tỷ',
                'en' => 'Vietnam Digital Asset Law for Organizations, Enterprises & VASPs',
                'zh' => '越南数字资产法律（机构、企业与持牌交易所专栏）',
            ],
            'con-so-mo-phong' => [
                'vi' => '18 Con số Pháp lý Cốt lõi & 3 Phòng Mô phỏng Định lượng Tài sản số VN',
                'en' => '18 Key Statutory Numbers & 3 Quantitative Simulators for VN Digital Assets',
                'zh' => '越南数字资产18个核心法定数字与3大定量模拟器',
            ],
            'he-thong-van-ban' => [
                'vi' => 'Hệ thống Luật, Nghị định & Thông tư Tài sản số Việt Nam',
                'en' => 'Vietnam Digital Asset Laws, Decrees & Circulars',
                'zh' => '越南数字资产法律、法令与通告库',
            ],
            'phan-tich-chuyen-sau' => [
                'vi' => '6 Chuyên đề Phân tích Pháp lý Tài sản số Việt Nam',
                'en' => '6 Deep-Dive Analyses on Vietnam Digital Asset Law',
                'zh' => '越南数字资产六大深度法律解析',
            ],
            'thue-ke-toan' => [
                'vi' => 'Thuế, Kế toán & Công cụ Ước tính Tài sản mã hóa (TT 32 & 15/2026/TT-BTC)',
                'en' => 'Crypto Tax & Accounting Rules in Vietnam (Circulars 32 & 15/2026)',
                'zh' => '越南加密资产税务与会计规则（32号与15号通告）',
            ],
            'che-tai-tuan-thu' => [
                'vi' => 'Chế tài Xử phạt (NĐ 284/2026) & Ma trận Tuân thủ Tài sản số VN',
                'en' => 'Sanctions (Decree 284/2026) & Compliance Matrix for VN Digital Assets',
                'zh' => '越南数字资产处罚法令（284/2026）与合规矩阵',
            ],
            'lo-trinh-phap-ly' => [
                'vi' => 'Lộ trình Lập pháp Tài sản số Việt Nam (2015–2027) & FAQ',
                'en' => 'Vietnam Digital Asset Legislative Timeline (2015–2027) & FAQ',
                'zh' => '越南数字资产立法时间线（2015–2027）与常见问答',
            ],
        ];
        $subTitle = $legalSubMap[$subSlug] ?? [
            'vi' => 'Pháp lý Tài sản số Việt Nam — Luật, Nghị định, Thông tư & Phân tích Chuyên sâu',
            'en' => 'Vietnam Digital Asset Legal Framework — Laws, Decrees & Deep Analysis',
            'zh' => '越南数字资产法律与监管框架 — 法律、法令、通告与深度解析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '全面梳理越南《数字技术产业法》71/2025/QH15、加密资产市场试点决议 05/2025/NQ-CP、财政部税务通告 32/2026 与会计通告 15/2026、处罚法令 284/2026/NĐ-CP 与反洗钱合规框架。'
            : ($isEn
                ? 'In-depth legal hub on Vietnam digital assets: Law on Digital Technology Industry 71/2025/QH15, Pilot Resolution 05/2025/NQ-CP, Tax Circular 32/2026/TT-BTC, Accounting Circular 15/2026/TT-BTC, and Sanctions Decree 284/2026/ND-CP.'
                : 'Chuyên mục tổng hợp đầy đủ Luật Công nghiệp công nghệ số 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư Thuế 32/2026 & Kế toán 15/2026/TT-BTC, Nghị định xử phạt 284/2026/NĐ-CP và phân tích pháp lý chuyên sâu về tài sản số Việt Nam.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 4k. Chuyên mục Bản tin Trí tuệ nhân tạo (/tin-tri-tue-nhan-tao/ và 4 chu kỳ con)
    elseif (count($segments) >= 1 && $segments[0] === 'tin-tri-tue-nhan-tao') {
        $subCadence = $segments[1] ?? '';
        $cadenceMap = [
            'theo-ngay' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Ngày',
                'en' => 'AI News & Intelligence — Daily Briefs',
                'zh' => '人工智能快讯 — 每日简报',
            ],
            'theo-tuan' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Tuần',
                'en' => 'AI News & Intelligence — Weekly Digests',
                'zh' => '人工智能快讯 — 每周综述',
            ],
            'theo-thang' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Tháng',
                'en' => 'AI News & Intelligence — Monthly Reports',
                'zh' => '人工智能快讯 — 月度报告',
            ],
            'theo-nam' => [
                'vi' => 'Toàn cảnh Trí tuệ nhân tạo theo Năm',
                'en' => 'AI Outlook — Annual Yearbooks',
                'zh' => '人工智能全景 — 年度报告',
            ],
        ];
        $subTitle = $cadenceMap[$subCadence] ?? [
            'vi' => 'Bản tin Trí tuệ nhân tạo — Tổng hợp Ngày, Tuần, Tháng, Năm',
            'en' => 'AI News & Intelligence — Daily, Weekly, Monthly & Annual Reports',
            'zh' => '人工智能快讯 — 按日、周、月、年汇总分析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '按日、周、月、年系统汇总与深度解析人工智能前沿动态：基础模型、AI 智能体、算力芯片、投融资、开源生态与治理政策，配备交互式图表。'
            : ($isEn
                ? 'Structured synthesis of artificial intelligence across daily, weekly, monthly, and annual cadences: foundation models, AI agents, compute infrastructure, funding, open-source, and governance.'
                : 'Tổng hợp và phân tích diễn biến Trí tuệ nhân tạo theo Ngày, Tuần, Tháng, Năm: mô hình nền tảng, AI Agent, hạ tầng GPU, đầu tư, mã nguồn mở và chính sách AI kèm biểu đồ chuẩn hóa.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 4j. Chuyên mục Bản tin Tài sản số (/tin-tai-san-so/ và 4 chu kỳ con)
    elseif (count($segments) >= 1 && $segments[0] === 'tin-tai-san-so') {
        $subCadence = $segments[1] ?? '';
        $cadenceMap = [
            'theo-ngay' => [
                'vi' => 'Bản tin Tài sản số theo Ngày',
                'en' => 'Digital Asset News — Daily Briefs',
                'zh' => '数字资产快讯 — 每日简报',
            ],
            'theo-tuan' => [
                'vi' => 'Bản tin Tài sản số theo Tuần',
                'en' => 'Digital Asset News — Weekly Digests',
                'zh' => '数字资产快讯 — 每周综述',
            ],
            'theo-thang' => [
                'vi' => 'Bản tin Tài sản số theo Tháng',
                'en' => 'Digital Asset News — Monthly Reports',
                'zh' => '数字资产快讯 — 月度报告',
            ],
            'theo-nam' => [
                'vi' => 'Toàn cảnh Tài sản số theo Năm',
                'en' => 'Digital Asset Outlook — Annual Yearbooks',
                'zh' => '数字资产全景 — 年度报告',
            ],
        ];
        $subTitle = $cadenceMap[$subCadence] ?? [
            'vi' => 'Bản tin Tài sản số — Tổng hợp Ngày, Tuần, Tháng, Năm',
            'en' => 'Digital Asset News — Daily, Weekly, Monthly & Annual Reports',
            'zh' => '数字资产快讯 — 按日、周、月、年汇总分析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '按日、周、月、年系统汇总与深度解析数字资产市场：BTC、ETH、ETF 资金流、链上数据、DeFi TVL、稳定币、RWA 与监管政策，配备交互式图表。'
            : ($isEn
                ? 'Structured synthesis of digital asset markets across daily, weekly, monthly, and annual cadences: BTC, ETH, ETF flows, on-chain metrics, DeFi TVL, stablecoins, RWA, and regulation.'
                : 'Tổng hợp và phân tích thị trường tài sản số theo Ngày, Tuần, Tháng, Năm: Bitcoin, Ethereum, dòng tiền ETF, DeFi TVL, Stablecoin, RWA và khung pháp lý kèm biểu đồ chuẩn hóa.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 4j-bis. Chuyên mục Pháp lý Tài sản số Việt Nam (/phap-ly-tai-san-so/ và 5 phân khu con)
    elseif (count($segments) >= 1 && $segments[0] === 'phap-ly-tai-san-so') {
        $subSlug = $segments[1] ?? '';
        $legalSubMap = [
            'ca-nhan' => [
                'vi' => 'Pháp lý Tài sản số Việt Nam dành cho Cá nhân (Quyền, Thuế 0,1%, 15 Dấu hiệu AML & Chế tài)',
                'en' => 'Vietnam Digital Asset Law for Individuals (Rights, 0.1% Tax, AML & Sanctions)',
                'zh' => '越南数字资产法律（个人专栏：权利、0.1%个税、反洗钱与处罚）',
            ],
            'lo-trinh-chuyen-doi-ca-nhan' => [
                'vi' => 'Nhà đầu tư Cá nhân: Được phép & Không được phép Trước và Sau mốc 24/06/2027 (SCEX 24/12/2026)',
                'en' => 'Retail Crypto Investors in Vietnam: Allowed vs Prohibited Before & After June 24, 2027',
                'zh' => '越南个人投资者指南：2027年6月24日6个月过渡期前后允许与禁止行为对比',
            ],
            'to-chuc' => [
                'vi' => 'Pháp lý Tài sản số Việt Nam dành cho Tổ chức, Doanh nghiệp & Sàn VASP 10.000 tỷ',
                'en' => 'Vietnam Digital Asset Law for Organizations, Enterprises & VASPs',
                'zh' => '越南数字资产法律（机构、企业与持牌交易所专栏）',
            ],
            'con-so-mo-phong' => [
                'vi' => '18 Con số Pháp lý Cốt lõi & 3 Phòng Mô phỏng Định lượng Tài sản số VN',
                'en' => '18 Key Statutory Numbers & 3 Quantitative Simulators for VN Digital Assets',
                'zh' => '越南数字资产18个核心法定数字与3大定量模拟器',
            ],
            'he-thong-van-ban' => [
                'vi' => 'Hệ thống Luật, Nghị định & Thông tư Tài sản số Việt Nam',
                'en' => 'Vietnam Digital Asset Laws, Decrees & Circulars',
                'zh' => '越南数字资产法律、法令与通告库',
            ],
            'phan-tich-chuyen-sau' => [
                'vi' => '6 Chuyên đề Phân tích Pháp lý Tài sản số Việt Nam',
                'en' => '6 Deep-Dive Analyses on Vietnam Digital Asset Law',
                'zh' => '越南数字资产六大深度法律解析',
            ],
            'thue-ke-toan' => [
                'vi' => 'Thuế, Kế toán & Công cụ Ước tính Tài sản mã hóa (TT 32 & 15/2026/TT-BTC)',
                'en' => 'Crypto Tax & Accounting Rules in Vietnam (Circulars 32 & 15/2026)',
                'zh' => '越南加密资产税务与会计规则（32号与15号通告）',
            ],
            'che-tai-tuan-thu' => [
                'vi' => 'Chế tài Xử phạt (NĐ 284/2026) & Ma trận Tuân thủ Tài sản số VN',
                'en' => 'Sanctions (Decree 284/2026) & Compliance Matrix for VN Digital Assets',
                'zh' => '越南数字资产处罚法令（284/2026）与合规矩阵',
            ],
            'lo-trinh-phap-ly' => [
                'vi' => 'Lộ trình Lập pháp Tài sản số Việt Nam (2015–2027) & FAQ',
                'en' => 'Vietnam Digital Asset Legislative Timeline (2015–2027) & FAQ',
                'zh' => '越南数字资产立法时间线（2015–2027）与常见问答',
            ],
        ];
        $subTitle = $legalSubMap[$subSlug] ?? [
            'vi' => 'Pháp lý Tài sản số Việt Nam — Luật, Nghị định, Thông tư & Phân tích Chuyên sâu',
            'en' => 'Vietnam Digital Asset Legal Framework — Laws, Decrees & Deep Analysis',
            'zh' => '越南数字资产法律与监管框架 — 法律、法令、通告与深度解析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '全面梳理越南《数字技术产业法》71/2025/QH15、加密资产市场试点决议 05/2025/NQ-CP、财政部税务通告 32/2026 与会计通告 15/2026、处罚法令 284/2026/NĐ-CP 与反洗钱合规框架。'
            : ($isEn
                ? 'In-depth legal hub on Vietnam digital assets: Law on Digital Technology Industry 71/2025/QH15, Pilot Resolution 05/2025/NQ-CP, Tax Circular 32/2026/TT-BTC, Accounting Circular 15/2026/TT-BTC, and Sanctions Decree 284/2026/ND-CP.'
                : 'Chuyên mục tổng hợp đầy đủ Luật Công nghiệp công nghệ số 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư Thuế 32/2026 & Kế toán 15/2026/TT-BTC, Nghị định xử phạt 284/2026/NĐ-CP và phân tích pháp lý chuyên sâu về tài sản số Việt Nam.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 4k. Chuyên mục Bản tin Trí tuệ nhân tạo (/tin-tri-tue-nhan-tao/ và 4 chu kỳ con)
    elseif (count($segments) >= 1 && $segments[0] === 'tin-tri-tue-nhan-tao') {
        $subCadence = $segments[1] ?? '';
        $cadenceMap = [
            'theo-ngay' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Ngày',
                'en' => 'AI News & Intelligence — Daily Briefs',
                'zh' => '人工智能快讯 — 每日简报',
            ],
            'theo-tuan' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Tuần',
                'en' => 'AI News & Intelligence — Weekly Digests',
                'zh' => '人工智能快讯 — 每周综述',
            ],
            'theo-thang' => [
                'vi' => 'Bản tin Trí tuệ nhân tạo theo Tháng',
                'en' => 'AI News & Intelligence — Monthly Reports',
                'zh' => '人工智能快讯 — 月度报告',
            ],
            'theo-nam' => [
                'vi' => 'Toàn cảnh Trí tuệ nhân tạo theo Năm',
                'en' => 'AI Outlook — Annual Yearbooks',
                'zh' => '人工智能全景 — 年度报告',
            ],
        ];
        $subTitle = $cadenceMap[$subCadence] ?? [
            'vi' => 'Bản tin Trí tuệ nhân tạo — Tổng hợp Ngày, Tuần, Tháng, Năm',
            'en' => 'AI News & Intelligence — Daily, Weekly, Monthly & Annual Reports',
            'zh' => '人工智能快讯 — 按日、周、月、年汇总分析',
        ];
        $pageTitleBase = $isZh ? $subTitle['zh'] : ($isEn ? $subTitle['en'] : $subTitle['vi']);
        $title = $pageTitleBase . ' | VNEconomics';
        $desc = $isZh
            ? '按日、周、月、年系统汇总与深度解析人工智能前沿动态：基础模型、AI 智能体、算力芯片、投融资、开源生态与治理政策，配备交互式图表。'
            : ($isEn
                ? 'Structured synthesis of artificial intelligence across daily, weekly, monthly, and annual cadences: foundation models, AI agents, compute infrastructure, funding, open-source, and governance.'
                : 'Tổng hợp và phân tích diễn biến Trí tuệ nhân tạo theo Ngày, Tuần, Tháng, Năm: mô hình nền tảng, AI Agent, hạ tầng GPU, đầu tư, mã nguồn mở và chính sách AI kèm biểu đồ chuẩn hóa.');
        $bodyHtml = '<main><h1>' . htmlspecialchars($pageTitleBase, ENT_QUOTES, 'UTF-8') . '</h1><p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p></main>';
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => $pageTitleBase,
            'description' => $desc,
            'url' => $canonical,
            'publisher' => ['@type' => 'Organization', 'name' => 'VNEconomics'],
        ];
    }
    // 5. Bài viết / Trang tĩnh / Hồ sơ Công khai (/<slug>/)
    elseif (count($segments) === 1) {
        $slug = vneSanitizeSlug($segments[0]);
        $post = null;
        if ($pdo) {
            $stmt = $pdo->prepare(
                "SELECT p.*, pl.slug AS pillar_slug, u.display_name AS author_name FROM posts p LEFT JOIN pillars pl ON p.pillar_id = pl.id LEFT JOIN users u ON p.author_id = u.id WHERE p.slug = :s AND p.status = 'published' LIMIT 1"
            );
            $stmt->execute([':s' => $slug]);
            $post = $stmt->fetch() ?: null;
        }
        if (!$post) {
            $fallbackPost = vneSsrFindInSeoIndex('posts', $slug);
            if ($fallbackPost) {
                $postFile = dirname(__DIR__) . '/posts-content/' . $slug . '.json';
                $postContent = '';
                if (file_exists($postFile)) {
                    $pJson = json_decode((string)@file_get_contents($postFile), true);
                    if (is_array($pJson)) {
                        $postContent = (string)($pJson['content_html'] ?? '');
                    }
                }
                $post = [
                    'title' => $fallbackPost['title'] ?? $slug,
                    'seo_title' => $fallbackPost['seo_title'] ?? '',
                    'seo_desc' => $fallbackPost['seo_desc'] ?? '',
                    'tldr_summary' => $fallbackPost['tldr_summary'] ?? ($fallbackPost['excerpt'] ?? ''),
                    'featured_image' => $fallbackPost['featured_image'] ?? '',
                    'author_name' => $fallbackPost['author_name'] ?? 'Ban Biên Tập VNEconomics',
                    'published_at' => $fallbackPost['published_at'] ?? '2026-01-01T00:00:00Z',
                    'updated_at' => $fallbackPost['published_at'] ?? '2026-01-01T00:00:00Z',
                    'content_html' => $postContent,
                ];
            }
        }
        if ($post) {
            $postSuffix = $isZh ? '.zh.json' : ($isEn ? '.en.json' : '.json');
            $localizedPostFile = dirname(__DIR__) . '/posts-content/' . $slug . $postSuffix;
            $localizedFileJson = file_exists($localizedPostFile)
                ? json_decode((string)@file_get_contents($localizedPostFile), true)
                : null;

            if ($isZh) {
                $pTitle = !empty($post['title_zh']) ? (string)$post['title_zh'] : (string)($localizedFileJson['title'] ?? $post['title_en'] ?? $post['title']);
                $pSeoTitle = !empty($post['seo_title_zh']) ? (string)$post['seo_title_zh'] : ($pTitle . ' | VNEconomics');
                $pTldr = !empty($post['tldr_summary_zh']) ? (string)$post['tldr_summary_zh'] : (string)($localizedFileJson['tldr_summary'] ?? $post['tldr_summary_en'] ?? '');
                $pSeoDesc = !empty($post['seo_desc_zh']) ? (string)$post['seo_desc_zh'] : ($pTldr ?: $desc);
                $pBody = !empty($post['content_html_zh']) ? (string)$post['content_html_zh'] : (string)($localizedFileJson['content_html'] ?? '');
                $tldrHeading = '核心摘要';
            } elseif ($isEn) {
                $pTitle = !empty($post['title_en']) ? (string)$post['title_en'] : (string)($localizedFileJson['title'] ?? $post['title']);
                $pSeoTitle = !empty($post['seo_title_en']) ? (string)$post['seo_title_en'] : ($pTitle . ' | VNEconomics');
                $pTldr = !empty($post['tldr_summary_en']) ? (string)$post['tldr_summary_en'] : (string)($localizedFileJson['tldr_summary'] ?? '');
                $pSeoDesc = !empty($post['seo_desc_en']) ? (string)$post['seo_desc_en'] : ($pTldr ?: $desc);
                $pBody = !empty($post['content_html_en']) ? (string)$post['content_html_en'] : (string)($localizedFileJson['content_html'] ?? '');
                $tldrHeading = 'Executive Summary (TL;DR)';
            } else {
                $pTitle = (string)$post['title'];
                $pSeoTitle = !empty($post['seo_title']) ? (string)$post['seo_title'] : ($pTitle . ' | VNEconomics');
                $pTldr = (string)($post['tldr_summary'] ?? '');
                $pSeoDesc = !empty($post['seo_desc']) ? (string)$post['seo_desc'] : ($pTldr ?: $desc);
                $pBody = (string)($post['content_html'] ?? '');
                $tldrHeading = 'Tóm tắt cốt lõi';
            }

            $title = $pSeoTitle;
            $desc = $pSeoDesc;
            $cover = vnePostCover($post['featured_image'] ?? null, $slug, $post['pillar_slug'] ?? null);
            $ogImage = str_starts_with($cover, 'http') ? $cover : $baseUrl . $cover;
            $tldr = $pTldr !== ''
                ? '<section aria-label="' . $tldrHeading . '"><h2>' . $tldrHeading . '</h2><p>' . htmlspecialchars($pTldr, ENT_QUOTES, 'UTF-8') . '</p></section>'
                : '';
            $ssrLang = $isZh ? 'zh' : ($isEn ? 'en' : 'vi');
            $linkedBody = vneSsrAutoLinkHtml(vneSanitizeHtml($pBody), $baseCleanPath, $ssrLang, $baseUrl, $localePrefix);
            $bodyHtml = '<article><h1>' . htmlspecialchars($pTitle, ENT_QUOTES, 'UTF-8') . '</h1>'
                . $tldr . $linkedBody . '</article>';

            $schemas[] = [
                '@context'      => 'https://schema.org',
                '@type'         => 'Article',
                'headline'      => $pTitle,
                'description'   => $desc,
                'datePublished' => $post['published_at'],
                'dateModified'  => $post['updated_at'],
                'author'        => ['@type' => 'Person', 'name' => $post['author_name'] ?: 'Ban Biên Tập VNEconomics'],
                'publisher'     => ['@type' => 'Organization', 'name' => 'VNEconomics'],
            ];

            if (!empty($post['faq_json'])) {
                $faqs = json_decode((string)$post['faq_json'], true);
                if (is_array($faqs) && !empty($faqs)) {
                    $mainEntity = array_map(static fn($f) => [
                        '@type'          => 'Question',
                        'name'           => $f['q'] ?? '',
                        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a'] ?? ''],
                    ], $faqs);
                    $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $mainEntity];
                }
            }
        } else {
            // Kiểm tra Hồ sơ công khai cá nhân ở root (/<custom_handle>)
            $profileRow = null;
            $cleanHandle = strtolower(preg_replace('/[^a-z0-9_-]/i', '', ltrim($segments[0], '@')));
            if ($cleanHandle !== '') {
                try {
                    $pStmt = $pdo->prepare("SELECT * FROM vne_public_profiles WHERE original_handle = :h1 OR custom_handle = :h2 LIMIT 1");
                    $pStmt->execute([':h1' => $cleanHandle, ':h2' => $cleanHandle]);
                    $profileRow = $pStmt->fetch() ?: null;
                } catch (\Throwable $e) {}
            }

            $knownRoutes = [
                'kinh-te-so', 'blockchain-tai-san-so', 'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc', 'phap-ly-tai-san-so', 'tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao',
                'thu-vien-sach', 'nguon-hoc-lieu-mo', 'tu-sach-cong-cong', 'tu-sach-cua-toi', 'hoc-vien', 'danh-gia-nang-luc-so', 'tu-dien', 'thi-truong', 'du-bao', 'mo-phong', 'tin-quoc-te',
                ...vneMarketRootSlugs(),
                'learn-and-earn', 'luyen-tap', 'tai-khoan', 'user', 'web3-hub', 'ai-lab', 'ai-skills',
                've-chung-toi', 'contact', 'hop-tac-dang-bai', 'bao-gia-quang-cao', 'terms-of-use', 'privacy-and-cookie-policy', 'founder',
            ];

            if ($slug === 'founder') {
                if ($isZh) {
                    $title = '陈青松硕士 (MBA) — 创始人兼管理员 | VNEconomics';
                    $desc = '陈青松硕士 (Tran Thanh Tung, MBA) 的学术与行业履历 — 阮必成大学 (NTTU) 数字经济系副主任兼 VNEconomics 创始人 (ORCID: 0009-0003-9206-916X)。';
                } elseif ($isEn) {
                    $title = 'Tran Thanh Tung, MBA — Founder & Admin | VNEconomics';
                    $desc = 'Academic & industry profile of Tran Thanh Tung, MBA — Deputy Head of Digital Economics Department at NTTU and Founder of VNEconomics (ORCID: 0009-0003-9206-916X).';
                } else {
                    $title = 'ThS. Trần Thanh Tùng (MBA) — Nhà sáng lập & Quản trị | VNEconomics';
                    $desc = 'Hồ sơ học thuật & chuyên môn của ThS. Trần Thanh Tùng — Phó Trưởng Bộ môn Kinh tế số (ĐH Nguyễn Tất Thành) và Nhà sáng lập nền tảng VNEconomics (ORCID: 0009-0003-9206-916X).';
                }
                $ogImage = $baseUrl . '/founder-tran-thanh-tung.jpg';
                $schemas[] = [
                    '@context'    => 'https://schema.org',
                    '@type'       => 'Person',
                    'name'        => 'Tran Thanh Tung',
                    'alternateName' => 'Trần Thanh Tùng',
                    'jobTitle'    => 'Deputy Head of Digital Economics Department & Founder of VNEconomics',
                    'url'         => $baseUrl . '/founder/',
                    'image'       => $ogImage,
                    'sameAs'      => [
                        'https://orcid.org/0009-0003-9206-916X',
                        'https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en',
                        'https://www.linkedin.com/in/tranthanhtung37/',
                    ],
                ];
            } elseif ($profileRow) {
                $pHandle = (string)$profileRow['custom_handle'];
                $title = 'Hồ sơ ' . $profileRow['display_name'] . ' (@' . $pHandle . ') | VNEconomics';
                $desc = $profileRow['bio'] ?: $desc;
                $canonical = $baseUrl . '/user/' . $pHandle;
                if (!empty($profileRow['avatar_url'])) {
                    $ogImage = str_starts_with($profileRow['avatar_url'], 'http') ? $profileRow['avatar_url'] : $baseUrl . $profileRow['avatar_url'];
                }
                $schemas[] = [
                    '@context'    => 'https://schema.org',
                    '@type'       => 'Person',
                    'name'        => $profileRow['display_name'],
                    'url'         => $baseUrl . '/user/' . $pHandle,
                    'description' => $desc,
                ];
            } elseif (!in_array($slug, $knownRoutes, true)) {
                try {
                    $pdo->prepare("INSERT INTO not_found_logs (request_path, user_agent) VALUES (:p, :ua) ON DUPLICATE KEY UPDATE hit_count = hit_count + 1")
                        ->execute([':p' => $cleanPath, ':ua' => substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 250)]);
                } catch (\Throwable $e) {}
                http_response_code(404);
            }
        }
    }
}

$ssrLangFinal = $isZh ? 'zh' : ($isEn ? 'en' : 'vi');
if ($bodyHtml !== '' && http_response_code() !== 404) {
    $bodyHtml .= vneSsrRenderInternalLinksSection($baseCleanPath, $ssrLangFinal, $baseUrl, $localePrefix);
}
$safeTitle = htmlspecialchars($title, ENT_QUOTES, 'UTF-8');
$safeDesc = htmlspecialchars(mb_substr(strip_tags($desc), 0, 300, 'UTF-8'), ENT_QUOTES, 'UTF-8');
$safeCanonical = htmlspecialchars($canonical, ENT_QUOTES, 'UTF-8');
$safeOgImg = htmlspecialchars($ogImage, ENT_QUOTES, 'UTF-8');
ob_start();
?>
<!DOCTYPE html>
<html lang="<?php echo $isZh ? 'zh-CN' : ($isEn ? 'en' : 'vi'); ?>">
<head>
  <meta charset="UTF-8">
  <title><?php echo $safeTitle; ?></title>
  <meta name="description" content="<?php echo $safeDesc; ?>">
  <link rel="canonical" href="<?php echo $safeCanonical; ?>">
  <link rel="alternate" hreflang="vi" href="<?php echo htmlspecialchars($hrefVi, ENT_QUOTES, 'UTF-8'); ?>">
  <link rel="alternate" hreflang="en" href="<?php echo htmlspecialchars($hrefEn, ENT_QUOTES, 'UTF-8'); ?>">
  <link rel="alternate" hreflang="zh-Hans" href="<?php echo htmlspecialchars($hrefZh, ENT_QUOTES, 'UTF-8'); ?>">
  <link rel="alternate" hreflang="x-default" href="<?php echo htmlspecialchars($hrefVi, ENT_QUOTES, 'UTF-8'); ?>">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="VNEconomics">
  <meta property="og:url" content="<?php echo $safeCanonical; ?>">
  <meta property="og:title" content="<?php echo $safeTitle; ?>">
  <meta property="og:description" content="<?php echo $safeDesc; ?>">
  <meta property="og:image" content="<?php echo $safeOgImg; ?>">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <?php foreach ($schemas as $sc): ?>
  <script type="application/ld+json"><?php echo json_encode($sc, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); ?></script>
  <?php endforeach; ?>
</head>
<body>
  <main><?php echo $bodyHtml ?: "<h1>{$safeTitle}</h1><p>{$safeDesc}</p>"; ?></main>
</body>
</html>
<?php
$renderedHtml = (string)ob_get_clean();
if (http_response_code() === 200 || http_response_code() === false) {
    vneCacheSet($ssrCacheKey, $renderedHtml, 'ssr', 300);
}
header('X-VNE-SSR-Cache: MISS');
echo $renderedHtml;
