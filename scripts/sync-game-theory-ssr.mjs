/**
 * Sinh api/core/game_theory_ssr.php (nội dung cho bot) từ src/features/sim/gametheory/gtContent.ts.
 * Chạy: npm run sync:game-theory-ssr. Test tests/game_theory_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/gametheory/gtContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderGameTheorySsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-game-theory-ssr.mjs từ src/features/sim/gametheory/gtContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.GT_BASE)},
    'name' => ${tri(C.GT_NAME)},
    'title' => ${tri(C.GT_SEO_TITLE)},
    'desc' => ${tri(C.GT_SEO_DESC)},
    'disclaimer' => ${tri(C.GT_DISCLAIMER)},
    'modules' => [
${C.GT_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.GT_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/game_theory_ssr.php'), renderGameTheorySsr());
  console.log('api/core/game_theory_ssr.php');
}
