/**
 * Sinh khối SSR của Phòng Thí nghiệm SEO & Tìm kiếm AI trong api/ssr_render.php từ seContent.ts.
 * Chạy lại sau khi sửa bài, FAQ hoặc tiêu đề: node scripts/sync-seo-lab-ssr.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SE_FAQ, SE_MODULES, SE_NAME, SE_SEO_DESC, SE_SEO_TITLE } from '../src/features/sim/seo/seContent.ts';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../api/ssr_render.php');
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (...ts) => `[${ts.flatMap((t) => [t.vi, t.en, t.zh]).map(q).join(', ')}]`;

export function buildBlock() {
  return `    // 4e4-seo. Phòng Thí nghiệm SEO & Tìm kiếm AI. Khối này do scripts/sync-seo-lab-ssr.mjs sinh ra, đừng sửa tay.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'seo-tim-kiem-ai') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escS = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $seModules = [
${SE_MODULES.map((m) => `            '${m.slug}' => ${tri(m.title, m.summary)},`).join('\n')}
        ];
        $seFaq = [
${SE_FAQ.map((f) => `            ${tri(f.q, f.a)},`).join('\n')}
        ];
        $seBase = $baseUrl . $localePrefix . '/mo-phong/seo-tim-kiem-ai/';
        $seName = ${tri(SE_NAME)}[$li];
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
            $title = ${tri(SE_SEO_TITLE)}[$li] . ' | VNEconomics';
            $desc = ${tri(SE_SEO_DESC)}[$li];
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
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = fs.readFileSync(FILE, 'utf8');
  const block = buildBlock();
  const a = src.indexOf('    // 4e4-seo. Phòng Thí nghiệm SEO & Tìm kiếm AI');
  const endMark = '    // hết 4e4-seo\n';
  let out;
  if (a >= 0) {
    out = src.slice(0, a) + block + src.slice(src.indexOf(endMark, a) + endMark.length);
  } else {
    const at = src.indexOf('    // 4e4. Phòng Thí nghiệm Kinh tế nền tảng');
    if (at < 0) throw new Error('Không tìm thấy chỗ chèn khối SSR');
    out = src.slice(0, at) + block + src.slice(at);
  }
  fs.writeFileSync(FILE, out);
  console.log('Đã cập nhật khối SSR SEO & Tìm kiếm AI');
}
