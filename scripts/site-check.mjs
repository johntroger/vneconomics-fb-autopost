#!/usr/bin/env node
/**
 * BẢN THỬ TRƯỚC KHI GỘP MÃ: dựng cả trang trên máy này (PHP + MySQL + bản build), mở các trang bằng
 * trình duyệt thật, rồi sao lưu, phá dữ liệu và khôi phục. Không chạm trang thật, không gọi ra ngoài.
 *   DB_HOST=127.0.0.1 DB_PORT=3306 DB_USER=root DB_PASS=root node scripts/site-check.mjs [--dist=dist]
 * Cần: php, bản build trong dist/, gói playwright và Chromium (hoặc BROWSER_CHANNEL=chrome).
 */
import { execFile, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
const dist = path.resolve(process.argv.find((a) => a.startsWith('--dist='))?.slice(7) || path.join(root, 'dist'));
const db = {
  host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USER || 'root', password: process.env.DB_PASS || '', database: 'vne_site_check',
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-site-'));
const site = path.join(tmp, 'httpdocs');
const PORT = 4199;
const base = `http://localhost:${PORT}`;
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'OK ' : 'LỖI'} ${name}${ok ? '' : `: ${detail}`}`);
  if (!ok) failures.push(name);
};
const php = async (...args) => {
  try {
    const r = await run('php', args, { cwd: site, maxBuffer: 1e7 });
    return { code: 0, out: r.stdout, err: r.stderr };
  } catch (e) {
    return { code: e.code ?? 1, out: e.stdout ?? '', err: e.stderr ?? String(e) };
  }
};
const sql = async (query, database = db.database) => {
  const code = `$p=new PDO('mysql:host=${db.host};port=${db.port};charset=utf8mb4${database ? `;dbname=${database}` : ''}',getenv('U'),getenv('P'));`
    + '$p->setAttribute(3,2);$s=$p->query(getenv("Q"));echo json_encode($s->columnCount()?$s->fetchAll(2):[]);';
  const r = await run('php', ['-r', code], { env: { ...process.env, U: db.username, P: db.password, Q: query } });
  return JSON.parse(r.stdout);
};

const PAGES = [
  '/', '/thi-truong/', '/gia-vang/', '/gia-crypto/', '/ty-gia-ngoai-te/', '/lai-suat-ngan-hang/', '/gia-chung-khoan/',
  '/gia-xang-dau/', '/gia-nong-san/', '/quy-mo-etf-trai-phieu/', '/chung-khoan-the-gioi/', '/lich-kinh-te/',
  '/gia-bac/', '/gia-bat-dong-san/', '/gia-tin-chi-carbon/', '/tu-dien/', '/luyen-tap/', '/learn-and-earn/',
  '/san-cong-nghe/', '/ai-skills/', '/web3-hub/', '/du-bao/', '/mo-phong/san-crypto/', '/mo-phong/san-ngoai-hoi/',
  '/mo-phong/blockchain/', '/mo-phong/marketing-sim/', '/mo-phong/tokenomics/', '/kinh-te-so/', '/en/', '/zh/', '/en/gia-vang/',
];

async function browse() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  const queue = [...PAGES];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
      try {
        await page.goto(base + url, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('h1', { timeout: 20_000 });
        await page.waitForTimeout(1200);
        const text = await page.evaluate(() => document.querySelector('main')?.innerText.length ?? 0);
        if (text < 200) errors.push(`trang gần như trống (${text} ký tự)`);
        if (await page.getByText(/Phục hồi hiển thị|Display Recovery|页面显示恢复/).count()) errors.push('hiện màn hình lỗi');
      } catch (e) {
        errors.push(e.message.split('\n')[0]);
      }
      check(`Trang ${url}`, !errors.length, errors.join(' | '));
      await page.close();
    }
  }));
  await browser.close();
}

let server;
try {
  fs.cpSync(dist, site, { recursive: true });
  fs.cpSync(path.join(root, 'api'), path.join(site, 'api'), { recursive: true, filter: (s) => !/[\\/]api[\\/](cache|config\.php)/.test(s) });
  fs.cpSync(path.join(root, 'migrations'), path.join(site, 'migrations'), { recursive: true });
  const cfg = { db: { ...db, charset: 'utf8mb4' }, security: { admin_token: 'site-check', cron_secret: 'site-check' }, firebase: { project_id: 'demo-local' } };
  fs.writeFileSync(path.join(site, 'api/config.php'), `<?php return json_decode(${JSON.stringify(JSON.stringify(cfg)).replaceAll('$', '\\$')}, true);`);

  await sql(`DROP DATABASE IF EXISTS ${db.database}`, '');
  await sql(`CREATE DATABASE ${db.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`, '');

  const first = await php('api/migrate.php', '--apply');
  check('Chạy mọi thay đổi CSDL từ đầu', first.code === 0, first.err || first.out);
  const again = await php('api/migrate.php');
  check('Chạy xong không còn tệp thiếu', again.code === 0 && !/CÒN THIẾU|chưa ghi nhận/.test(again.out), again.out + again.err);

  await sql(`INSERT INTO users (id, firebase_uid, email, display_name) VALUES (0, 'uid-0', 'a@example.test', 'Người đọc \\'một\\'; -- "hai"\\n);\\nDòng ba 😀 \\\\')`)
    .catch((e) => check('Tạo dữ liệu mẫu', false, e.stderr || e.message));
  await sql("INSERT INTO posts (slug, title, content_html, status, published_at) VALUES ('bai-thu', 'Bài thử', '<p>x</p>', 'published', '2026-01-02 03:04:05')");

  server = spawn('php', ['-S', `localhost:${PORT}`, '-t', site, path.join(root, 'scripts/site-check-router.php')], {
    stdio: 'ignore', env: { ...process.env, PHP_CLI_SERVER_WORKERS: '6', https_proxy: 'http://127.0.0.1:9', http_proxy: 'http://127.0.0.1:9', HTTPS_PROXY: 'http://127.0.0.1:9', NO_PROXY: '', no_proxy: '' },
  });
  await new Promise((r) => setTimeout(r, 1500));
  const get = async (p, init) => {
    const r = await fetch(base + p, init);
    return { status: r.status, body: await r.text() };
  };

  const health = await get('/api/health.php');
  check('health.php báo có CSDL', health.status === 200 && /"db_status":"connected"/.test(health.body), health.body);
  const posts = await get('/api/posts.php');
  check('API bài viết trả bài từ CSDL', posts.status === 200 && posts.body.includes('bai-thu'), posts.body.slice(0, 200));
  const bot = await get('/', { headers: { 'User-Agent': 'Googlebot' } });
  check('Trang chủ cho bot có dữ liệu cấu trúc', bot.body.includes('application/ld+json'), bot.body.slice(0, 200));

  // Hồ sơ riêng tư đang nằm trong JSON phải giữ riêng tư khi thêm cột vào MySQL
  await sql(`ALTER TABLE vne_public_profiles ${['firebase_uid', 'role_label', 'target_goal', 'organization', 'cover_theme', 'social_links_json', 'stats_json', 'is_public', 'created_at'].map((c) => `DROP COLUMN ${c}`).join(', ')}`);
  await sql("INSERT INTO vne_public_profiles (original_handle, custom_handle, display_name, bio) VALUES ('kin', 'kin', 'Hồ sơ kín', 'bí mật'), ('mo', 'mo', 'Hồ sơ mở', 'ai cũng xem')");
  fs.mkdirSync(path.join(site, 'data'), { recursive: true });
  const saved = (handle, isPublic) => ({ original_handle: handle, custom_handle: handle, firebase_uid: `uid-${handle}`, display_name: handle, role_label: 'Giảng viên', social_links: { website: 'https://example.test' }, stats: {}, is_public: isPublic, created_at: '2026-03-04' });
  fs.writeFileSync(path.join(site, 'data/public_profiles.json'), JSON.stringify({ kin: saved('kin', false), mo: saved('mo', true) }));
  const moved = await php('api/migrate.php', '--apply');
  const rows = await sql('SELECT original_handle, firebase_uid, role_label, is_public, DATE(created_at) AS d FROM vne_public_profiles ORDER BY original_handle');
  check('Chép hồ sơ từ JSON sang cột mới', moved.code === 0 && /chép 2 hồ sơ/.test(moved.out) && JSON.stringify(rows).includes('uid-kin') && JSON.stringify(rows).includes('Giảng viên') && JSON.stringify(rows).includes('2026-03-0'), moved.err + moved.out + JSON.stringify(rows));
  const hidden = await get('/api/profiles.php?handle=kin');
  const shown = await get('/api/profiles.php?handle=mo');
  check('Hồ sơ riêng tư vẫn riêng tư', !hidden.body.includes('bí mật') && shown.body.includes('ai cũng xem'), hidden.body.slice(0, 200) + shown.body.slice(0, 200));

  await browse();

  // Lỗi trình duyệt được ghi lại, không kèm email và mã dài
  const report = (headers, message = 'TypeError: lỗi thử của ai-do@example.test') =>
    get('/api/client_error.php', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ message, where: '/assets/a-12345678.js:1:2', path: '/gia-vang/?x=1' }) });
  check('Nhận lỗi trình duyệt', (await report({ Origin: base })).status === 204);
  check('Từ chối lỗi gửi từ trang khác', (await report({ Origin: 'https://example.test' })).status === 400);
  const day = new Date().toISOString().slice(0, 10);
  const log = fs.readFileSync(path.join(site, `api/cache/ops/errors-${day}.json`), 'utf8');
  check('Nhật ký lỗi không giữ email và query', log.includes('lỗi thử của [email]') && !log.includes('?x=1'), log);
  const serverErrors = Object.values(JSON.parse(log)).filter((e) => e.kind === 'server');
  check('Không có lỗi PHP nào trong lúc mở trang', !serverErrors.length, JSON.stringify(serverErrors));

  fs.mkdirSync(path.join(site, 'api/cache/history'), { recursive: true });
  fs.writeFileSync(path.join(site, 'api/cache/history/thu.json'), '{"a":1}');
  const backup = await php('api/backup.php');
  check('Sao lưu và nạp thử', backup.code === 0 && /"restoreTested":true/.test(backup.out), backup.err || backup.out);
  const before = await sql('SELECT * FROM users ORDER BY id');
  const postBefore = await sql('SELECT * FROM posts');
  await sql('DELETE FROM users');
  await sql('DROP TABLE vne_prediction_outcomes');
  const restore = await php('api/restore.php', '--apply', fs.readdirSync(path.join(tmp, 'vne-backups')).find((f) => /^db-.*\d\.sql\.gz$/.test(f)));
  check('Khôi phục sau khi mất dữ liệu', restore.code === 0, restore.err);
  check('Dữ liệu khôi phục giống hệt', JSON.stringify(await sql('SELECT * FROM users ORDER BY id')) === JSON.stringify(before) && before.length === 1
    && JSON.stringify(await sql('SELECT * FROM posts')) === JSON.stringify(postBefore) && postBefore.length === 1);
  const status = await php('api/migrate.php');
  check('Bảng bị xóa đã trở lại', !/CÒN THIẾU/.test(status.out), status.out);

  await sql(`DROP DATABASE ${db.database}`, '');
  const down = await get('/api/health.php');
  check('health.php trả 503 khi mất CSDL', down.status === 503, `${down.status} ${down.body}`);
} catch (e) {
  check('Bản thử chạy hết', false, e.stderr || e.stack);
} finally {
  server?.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(failures.length ? `\n${failures.length} mục lỗi: ${failures.join('; ')}` : '\nBản thử đạt.');
process.exitCode = failures.length ? 1 : 0;
