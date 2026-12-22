/**
 * Sinh api/core/personal_finance_ssr.php (nội dung cho bot) từ src/features/sim/finance/pfContent.ts.
 * Chạy: npm run sync:finance-ssr. Test tests/personal_finance.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/finance/pfContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderFinanceSsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-finance-ssr.mjs từ src/features/sim/finance/pfContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.PF_BASE)},
    'name' => ${tri(C.PF_NAME)},
    'title' => ${tri(C.PF_SEO_TITLE)},
    'desc' => ${tri(C.PF_SEO_DESC)},
    'disclaimer' => ${tri(C.PF_DISCLAIMER)},
    'modules' => [
${C.PF_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.PF_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/personal_finance_ssr.php'), renderFinanceSsr());
  console.log('api/core/personal_finance_ssr.php');
}
