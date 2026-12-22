/**
 * Sinh api/core/safety_ssr.php (nội dung cho bot) từ src/features/sim/safety/saContent.ts.
 * Chạy: npm run sync:safety-ssr. Test tests/safety_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/safety/saContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderSafetySsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-safety-ssr.mjs từ src/features/sim/safety/saContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.SA_BASE)},
    'name' => ${tri(C.SA_NAME)},
    'title' => ${tri(C.SA_SEO_TITLE)},
    'desc' => ${tri(C.SA_SEO_DESC)},
    'disclaimer' => ${tri(C.SA_DISCLAIMER)},
    'modules' => [
${C.SA_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.SA_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/safety_ssr.php'), renderSafetySsr());
  console.log('api/core/safety_ssr.php');
}
