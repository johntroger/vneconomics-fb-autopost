/**
 * Sinh khối SSR của Phòng Thí nghiệm Kinh tế nền tảng trong api/ssr_render.php từ pfContent.ts.
 * Chạy lại sau khi sửa bài, FAQ hoặc tiêu đề: node scripts/sync-platform-lab-ssr.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PF_FAQ, PF_MODULES, PF_NAME, PF_SEO_DESC, PF_SEO_TITLE } from '../src/features/sim/platform/pfContent.ts';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../api/ssr_render.php');
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (...ts) => `[${ts.flatMap((t) => [t.vi, t.en, t.zh]).map(q).join(', ')}]`;

export function buildBlock() {
  return `    // 4e4. Phòng Thí nghiệm Kinh tế nền tảng. Khối này do scripts/sync-platform-lab-ssr.mjs sinh ra, đừng sửa tay.
    elseif (count($segments) >= 2 && $segments[0] === 'mo-phong' && $segments[1] === 'kinh-te-nen-tang') {
        $li = $isZh ? 2 : ($isEn ? 1 : 0);
        $escP = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $pfModules = [
${PF_MODULES.map((m) => `            '${m.slug}' => ${tri(m.title, m.summary)},`).join('\n')}
        ];
        $pfFaq = [
${PF_FAQ.map((f) => `            ${tri(f.q, f.a)},`).join('\n')}
        ];
        $pfBase = $baseUrl . $localePrefix . '/mo-phong/kinh-te-nen-tang/';
        $pfName = ${tri(PF_NAME)}[$li];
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
            $title = ${tri(PF_SEO_TITLE)}[$li] . ' | VNEconomics';
            $desc = ${tri(PF_SEO_DESC)}[$li];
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
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = fs.readFileSync(FILE, 'utf8');
  const block = buildBlock();
  const a = src.indexOf('    // 4e4. Phòng Thí nghiệm Kinh tế nền tảng');
  const endMark = '    // hết 4e4\n';
  let out;
  if (a >= 0) {
    out = src.slice(0, a) + block + src.slice(src.indexOf(endMark, a) + endMark.length);
  } else {
    const at = src.indexOf('    // 4e3. Trang Luyện tập');
    if (at < 0) throw new Error('Không tìm thấy chỗ chèn khối SSR');
    out = src.slice(0, at) + block + src.slice(at);
  }
  fs.writeFileSync(FILE, out);
  console.log('Đã cập nhật khối SSR Kinh tế nền tảng');
}
