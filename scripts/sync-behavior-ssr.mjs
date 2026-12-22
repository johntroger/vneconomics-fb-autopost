/**
 * Sinh api/core/behavior_lab_ssr.php (nội dung cho bot) từ src/features/sim/behavior/bhContent.ts.
 * Chạy: npm run sync:behavior-ssr. Test tests/behavior_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/behavior/bhContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderBehaviorSsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-behavior-ssr.mjs từ src/features/sim/behavior/bhContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.BH_BASE)},
    'name' => ${tri(C.BH_NAME)},
    'title' => ${tri(C.BH_SEO_TITLE)},
    'desc' => ${tri(C.BH_SEO_DESC)},
    'disclaimer' => ${tri(C.BH_DISCLAIMER)},
    'modules' => [
${C.BH_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.BH_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/behavior_lab_ssr.php'), renderBehaviorSsr());
  console.log('api/core/behavior_lab_ssr.php');
}
