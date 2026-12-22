#!/usr/bin/env node
/**
 * Sau khi Plesk triển khai: chờ bản mới xuất hiện, nhập MySQL qua /api/content_import.php, kiểm tra sitemap.
 *   VNE_ADMIN_TOKEN=... node scripts/import-incoming.mjs --file=import.json [--base=https://vneconomics.com] [--sha=abc1234]
 * Token chỉ lấy từ biến môi trường (GitHub Secret), không ghi vào repo.
 * Mã thoát: 0 đạt, 1 lỗi thật, 75 bị tường lửa hosting chặn (xem post-deploy-lib.mjs).
 */
import fs from 'node:fs';
import { FatalError, request, retry, run, snippet } from './post-deploy-lib.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');
const file = arg('file');
const sha = arg('sha');
const base = (arg('base') || 'https://vneconomics.com').replace(/\/$/, '');
const token = process.env.VNE_ADMIN_TOKEN || '';

run(async () => {
  if (!file || !fs.existsSync(file)) {
    console.log('Không có file import — không có bài ready, bỏ qua.');
    return;
  }
  const { posts } = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!posts?.length) {
    console.log('Danh sách bài rỗng — bỏ qua.');
    return;
  }
  if (!token) throw new FatalError('Thiếu VNE_ADMIN_TOKEN (GitHub Secret) — không nhập MySQL.');

  // 1. Chờ bản deploy mới. Chỉ hỏi một tệp thay vì từng bài, để không dội hàng trăm request vào hosting.
  if (sha) {
    await retry('bản deploy mới', async () => {
      const r = await request(`${base}/build-info.txt?cb=${Date.now()}`);
      return { ok: r.ok && r.body.includes(sha), msg: `HTTP ${r.status}: ${snippet(r.body)}` };
    }, { tries: 30 });
  }

  // 2. Nhập MySQL (upsert theo slug, chạy lại không tạo trùng).
  // API nhận tối đa 50 bài mỗi lần (INVALID_PAYLOAD nếu nhiều hơn), nên chia lô.
  const BATCH = 50;
  const changed = new Set();
  for (let i = 0; i < posts.length; i += BATCH) {
    const batch = posts.slice(i, i + BATCH);
    const label = `import ${i + 1}-${i + batch.length}/${posts.length}`;
    const results = await retry(label, async () => {
      const r = await request(`${base}/api/content_import.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
        body: JSON.stringify({ posts: batch }),
        timeout: 90_000,
      });
      const msg = `HTTP ${r.status}: ${snippet(r.body)}`;
      if (r.status === 400 || r.status === 401 || r.status === 403) throw new FatalError(`${label} bị từ chối, ${msg}`);
      // HTTP 200 chưa đủ: phải là JSON xác nhận đúng số bài đã nhập.
      let data;
      try { data = JSON.parse(r.body); } catch { return { ok: false, msg: `không phải JSON, ${msg}` }; }
      return { ok: r.ok && data.ok === true && data.data?.imported === batch.length, value: data.data?.results ?? [], msg };
    }, { tries: 12 });
    for (const x of results) if (x.action !== 'unchanged') changed.add(x.slug);
    console.log(`${label}: OK`);
  }
  console.log(`Bài mới/cập nhật: ${changed.size ? [...changed].join(', ') : 'không có'}`);

  // 3. Bài vừa thay đổi phải có tệp tĩnh và ảnh
  for (const p of posts.filter((x) => changed.has(x.slug))) {
    await retry(`tệp tĩnh ${p.slug}`, async () => {
      const a = await request(`${base}/posts-content/${p.slug}.json?cb=${Date.now()}`);
      const b = await request(`${base}${p.featured_image}`, { method: 'HEAD' });
      return { ok: a.ok && b.ok, msg: `json=${a.status} img=${b.status}` };
    });
  }

  // 4. Sitemap phải chứa mọi slug (tải một lần cho tất cả)
  await retry('sitemap', async () => {
    const r = await request(`${base}/post-sitemap.xml?cb=${Date.now()}`);
    const missing = posts.filter((p) => !r.body.includes(`/${p.slug}/`)).map((p) => p.slug);
    return { ok: r.ok && !missing.length, msg: `HTTP ${r.status}, thiếu ${missing.length} bài: ${missing.slice(0, 5).join(', ')}` };
  });
  console.log(`Hoàn tất: ${posts.length} bài đã nhập và có trong sitemap.`);
});
