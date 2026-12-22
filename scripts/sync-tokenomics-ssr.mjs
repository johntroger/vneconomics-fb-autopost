/**
 * Sinh api/core/tokenomics_ssr.php (nội dung cho bot) từ src/features/sim/tokenomics/tkContent.ts.
 * Chạy: npm run sync:tokenomics-ssr. Test tests/tokenomics_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/tokenomics/tkContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderTokenomicsSsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-tokenomics-ssr.mjs từ src/features/sim/tokenomics/tkContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.TK_BASE)},
    'name' => ${tri(C.TK_NAME)},
    'title' => ${tri(C.TK_SEO_TITLE)},
    'desc' => ${tri(C.TK_SEO_DESC)},
    'disclaimer' => ${tri(C.TK_DISCLAIMER)},
    'modules' => [
${C.TK_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.TK_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/tokenomics_ssr.php'), renderTokenomicsSsr());
  console.log('api/core/tokenomics_ssr.php');
}
