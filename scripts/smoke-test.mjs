#!/usr/bin/env node
/**
 * Kiểm tra trang thật sau deploy. In rõ mục nào hỏng và máy chủ trả gì; lỗi thoáng qua được thử lại.
 *   node scripts/smoke-test.mjs [--base=https://vneconomics.com]
 * Mã thoát: 0 đạt, 1 lỗi thật, 75 bị tường lửa hosting chặn (xem post-deploy-lib.mjs).
 */
import { request, retry, run, snippet } from './post-deploy-lib.mjs';

const base = (process.argv.find((a) => a.startsWith('--base='))?.slice(7) || 'https://vneconomics.com').replace(/\/$/, '');
// .htaccess chỉ trả bản SSR cho User-Agent của bot tìm kiếm
const BOT = { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' };
const checks = [
  ['API health', '/api/health.php', '"ok":true'],
  ['Dữ liệu thị trường', '/api/market_feed.php?feed=all', '"ok":true'],
  ['Tỷ giá Sàn Ngoại hối', '/api/market_feed.php?feed=forex_quotes', '"ok":true'],
  ['Giá Sàn Tín chỉ Carbon', '/api/market_feed.php?feed=carbon_quotes', '"ok":true'],
  ['Bitcoin trực tiếp', '/api/market_feed.php?feed=btc_live', '"ok":true'],
  ['Trang chủ cho bot tìm kiếm', '/', 'application/ld+json', BOT],
];

run(async () => {
  const errors = [];
  for (const [name, path, needle, headers] of checks) {
    try {
      await retry(name, async () => {
        const r = await request(base + path, { headers });
        return { ok: r.ok && r.body.includes(needle), msg: `HTTP ${r.status}, không thấy ${needle}: ${snippet(r.body)}` };
      }, { tries: 4 });
      console.log(`OK  ${name}`);
    } catch (e) {
      errors.push(e);
    }
  }
  // Lỗi thật được ưu tiên báo trước lỗi bị chặn
  const real = errors.filter((e) => e.constructor === Error);
  if (real.length) throw new Error(real.map((e) => e.message).join(' | '));
  if (errors.length) throw errors[0];
  console.log('Production smoke tests passed.');
});
