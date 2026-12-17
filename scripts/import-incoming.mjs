#!/usr/bin/env node
/**
 * Sau khi Plesk triển khai: chờ bài tĩnh xuất hiện, nhập MySQL qua /api/content_import.php, kiểm tra sitemap.
 *   VNE_ADMIN_TOKEN=... node scripts/import-incoming.mjs --file=import.json [--base=https://vneconomics.com]
 * Token chỉ lấy từ biến môi trường (GitHub Secret), không ghi vào repo.
 */
import fs from 'node:fs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');
const file = arg('file');
const base = (arg('base') || 'https://vneconomics.com').replace(/\/$/, '');
const token = process.env.VNE_ADMIN_TOKEN || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!file || !fs.existsSync(file)) {
  console.log('Không có file import — không có bài ready, bỏ qua.');
  process.exit(0);
}
const { posts } = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!posts?.length) {
  console.log('Danh sách bài rỗng — bỏ qua.');
  process.exit(0);
}
if (!token) {
  console.error('Thiếu VNE_ADMIN_TOKEN (GitHub Secret) — không nhập MySQL.');
  process.exit(1);
}

async function retry(label, fn, tries = 30, delay = 10_000) {
  let last = '';
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fn();
      if (r.ok) return r.value;
      last = r.msg;
    } catch (e) {
      last = e.message;
    }
    console.log(`  [${label}] chưa sẵn sàng (${last}) — thử lại ${i}/${tries}`);
    await sleep(delay);
  }
  throw new Error(`${label} thất bại: ${last}`);
}

// 1. Chờ bản deploy mới (bài tĩnh + ảnh có mặt)
for (const p of posts) {
  await retry(`deploy ${p.slug}`, async () => {
    const a = await fetch(`${base}/posts-content/${p.slug}.json?cb=${Date.now()}`);
    const b = await fetch(`${base}${p.featured_image}`, { method: 'HEAD' });
    return { ok: a.ok && b.ok, msg: `json=${a.status} img=${b.status}` };
  });
}

// 2. Nhập MySQL (upsert theo slug, chạy lại không tạo trùng).
// API nhận tối đa 50 bài mỗi lần (INVALID_PAYLOAD nếu nhiều hơn), nên chia lô.
const BATCH = 50;
for (let i = 0; i < posts.length; i += BATCH) {
  const batch = posts.slice(i, i + BATCH);
  const label = `import ${i + 1}-${i + batch.length}/${posts.length}`;
  const result = await retry(label, async () => {
    const r = await fetch(`${base}/api/content_import.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
      body: JSON.stringify({ posts: batch }),
    });
    const t = await r.text();
    if (r.status === 401 || r.status === 403) throw new Error(`xác thực bị từ chối (${r.status}) — dừng`);
    const snippet = t ? `: ${t.replace(/\s+/g, ' ').slice(0, 180)}` : '';
    return { ok: r.ok, value: t, msg: `HTTP ${r.status}${snippet}` };
  }, 12);
  console.log(`Import (${label}):`, result);
}

// 3. Sitemap phải chứa slug
for (const p of posts) {
  await retry(`sitemap ${p.slug}`, async () => {
    const r = await fetch(`${base}/post-sitemap.xml?cb=${Date.now()}`);
    const t = await r.text();
    return { ok: r.ok && t.includes(`/${p.slug}/`), msg: `HTTP ${r.status}` };
  }, 6);
}
console.log(`Hoàn tất: ${posts.length} bài đã nhập và có trong sitemap.`);
