/**
 * Sinh api/core/ecom_ops_ssr.php (nội dung cho bot) từ src/features/sim/ecomops/opContent.ts.
 * Chạy: npm run sync:ecom-ops-ssr. Test tests/ecom_ops_lab.test.mjs bắt lệch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../src/features/sim/ecomops/opContent.ts';

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const tri = (t) => `[${q(t.vi)}, ${q(t.en)}, ${q(t.zh)}]`;

export function renderEcomOpsSsr() {
  return `<?php
// SINH TỰ ĐỘNG bởi scripts/sync-ecom-ops-ssr.mjs từ src/features/sim/ecomops/opContent.ts. Đừng sửa tay.
// Mỗi chuỗi: [vi, en, zh].
return [
    'base' => ${q(C.OP_BASE)},
    'name' => ${tri(C.OP_NAME)},
    'title' => ${tri(C.OP_SEO_TITLE)},
    'desc' => ${tri(C.OP_SEO_DESC)},
    'disclaimer' => ${tri(C.OP_DISCLAIMER)},
    'modules' => [
${C.OP_MODULES.map((m) => `        ${q(m.slug)} => ['title' => ${tri(m.title)}, 'summary' => ${tri(m.summary)}, 'minutes' => ${m.minutes}],`).join('\n')}
    ],
    'faq' => [
${C.OP_FAQ.map((f) => `        ['q' => ${tri(f.q)}, 'a' => ${tri(f.a)}],`).join('\n')}
    ],
];
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.resolve(import.meta.dirname, '../api/core/ecom_ops_ssr.php'), renderEcomOpsSsr());
  console.log('api/core/ecom_ops_ssr.php');
}
