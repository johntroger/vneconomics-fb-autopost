#!/usr/bin/env node
/**
 * Vẽ lại ảnh bìa trong public/post-covers/ từ scenes.mjs. Chỉ chạy khi sửa hình, rồi commit tệp .webp:
 *   node scripts/post-covers/build.mjs        (cần Playwright + Chromium có sẵn trên máy, không nằm trong package.json)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { PALETTES, PILLAR_SCENES, SCENES, svg } from './scenes.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'public', 'post-covers');
const badge = `data:image/png;base64,${fs.readFileSync(path.join(ROOT, 'public', 'logo-vneconomics.png')).toString('base64')}`;

const jobs = [
  ...Object.entries(SCENES).map(([slug, s]) => [slug, svg(s, 0, badge)]),
  ...Object.entries(PILLAR_SCENES).flatMap(([slug, s]) => PALETTES.map((_, i) => [`chuyen-muc-${slug}-${i + 1}`, svg(s, i, badge)])),
];
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, markup] of jobs) {
  const data = await page.evaluate(async (m) => {
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(m)}`;
    await img.decode();
    const cv = Object.assign(document.createElement('canvas'), { width: 1600, height: 900 });
    cv.getContext('2d').drawImage(img, 0, 0);
    return cv.toDataURL('image/webp', 0.86).split(',')[1];
  }, markup);
  fs.writeFileSync(path.join(OUT, `${name}.webp`), Buffer.from(data, 'base64'));
}
await browser.close();
console.log(`Đã vẽ ${jobs.length} ảnh vào public/post-covers/`);
