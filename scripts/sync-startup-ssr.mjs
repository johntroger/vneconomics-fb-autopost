/**
 * Sinh api/core/startup_lab_ssr.php (nội dung cho bot) từ src/features/sim/startup/suContent.ts.
 * Chạy: npm run sync:startup-ssr. Test tests/startup_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/startup/suContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderStartupSsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-startup-ssr.mjs từ src/features/sim/startup/suContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.SU_BASE)},
    'name' => ${tri(C.SU_NAME)},
    'title' => ${tri(C.SU_SEO_TITLE)},
    'desc' => ${tri(C.SU_SEO_DESC)},
    'disclaimer' => ${tri(C.SU_DISCLAIMER)},
    'modules' => [
${C.SU_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.SU_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/startup_lab_ssr.php'), renderStartupSsr());
  console.log('api/core/startup_lab_ssr.php');
}
