import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** Mọi tệp mà src/main.tsx kéo theo bằng import tĩnh, tức là gói mà trang nào cũng phải tải. */
function entryGraph() {
  const seen = new Set();
  const external = new Set();
  const queue = [path.join(ROOT, 'src/main.tsx')];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    if (!/\.tsx?$/.test(file)) continue;
    for (const m of fs.readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;']*?from\s+)?'([^']+)'/gm)) {
      if (!m[1].startsWith('.')) external.add(m[1]);
      else queue.push(path.resolve(path.dirname(file), m[1]));
    }
  }
  return { files: [...seen].map((f) => path.relative(ROOT, f)), external };
}

test('gói tải chung không kéo theo danh mục bài viết, kho câu hỏi, Firebase hay viem', () => {
  const { files, external } = entryGraph();
  assert.ok(files.includes('src/core/ui/Header.tsx'));
  assert.deepEqual(files.filter((f) => /catalog.*\.json|questionBank|practiceEngine|bookshelfService/.test(f)), []);
  assert.deepEqual([...external].filter((d) => /^(firebase|viem|dompurify)/.test(d)), []);
});

test('trang Thị trường tải từng trang con riêng', () => {
  const hub = read('src/features/market/MarketHubPage.tsx');
  assert.doesNotMatch(hub, /^import .*(PriceSection|RateSection|RatesSection|FundsSection|StockMarketSection|FuelSection|MacroSection|DefiSection|AgriSection|OverviewSection)\b.*from/m);
  assert.equal((hub.match(/= lazy\(/g) || []).length, 11);
});

test('bộ đăng Facebook vẫn tìm được danh sách bài qua ghi chú trong trang chủ', () => {
  assert.match(read('vite.config.ts'), /posts-feed: \//);
  assert.match(read('api/wp_sync.php'), /vne-catalog-vi-/);
});

const php = (code) => JSON.parse(execFileSync('php', ['-r', `require 'api/img.php'; ${code}`], { cwd: ROOT, encoding: 'utf8' }));

test('img.php chỉ nhận bề rộng và thư mục cho phép', () => {
  const ok = (u) => php(`echo json_encode(vneImgParse('${u}'));`);
  assert.deepEqual(ok('/img/w400/wp-content/uploads/2026/11/a.webp'), [400, '/wp-content/uploads/2026/11/a.webp']);
  assert.deepEqual(ok('/img/w800/book-covers/s%C3%A1ch.jpg'), [800, '/book-covers/sách.jpg']);
  for (const bad of ['/img/w401/book-covers/a.jpg', '/img/w400/api/config.php', '/img/w400/wp-content/uploads/../../api/a.jpg',
    '/img/w400/wp-content/uploads/%2e%2e/a.jpg', '/img/w400/wp-content/uploads/a-300x169.jpg', '/img/w400/uploads/a.jpg']) assert.equal(ok(bad), null, bad);
});

test('img.php thu nhỏ đúng tỷ lệ và không phóng to ảnh nhỏ', () => {
  const r = php(`$f = tempnam(sys_get_temp_dir(), 'vne'); $i = imagecreatetruecolor(1600, 900);
    for ($n = 0; $n < 400; $n++) imagefilledellipse($i, rand(0, 1600), rand(0, 900), 90, 90, rand(0, 0xffffff));
    imagejpeg($i, $f, 90); $o = vneImgResize($f, 400); $s = getimagesizefromstring($o);
    echo json_encode([$s[0], $s[1], $s['mime'], strlen($o) < filesize($f) / 4, vneImgResize($f, 1600)]); unlink($f);`);
  assert.deepEqual(r, [400, 225, 'image/webp', true, null]);
});

test('coverImageProps: chỉ ảnh trong kho của trang có srcset, một ảnh đầu trang được ưu tiên', async () => {
  const js = execFileSync('npx', ['esbuild', 'src/core/data/media.ts', '--format=esm'], { cwd: ROOT, encoding: 'utf8' });
  const { coverImageProps } = await import(`data:text/javascript,${encodeURIComponent(js)}`);
  const a = coverImageProps('/wp-content/uploads/2026/11/a b,c.webp', '100vw', true);
  assert.equal(a.srcSet.split(', ')[0], '/img/w400/wp-content/uploads/2026/11/a%20b%2Cc.webp 400w');
  assert.equal(a.fetchpriority, 'high');
  assert.equal(a.loading, undefined);
  for (const same of ['https://i.ytimg.com/vi/x/hqdefault.jpg', '/logo-vneconomics.png', '/wp-content/uploads/a-300x169.jpg']) {
    const p = coverImageProps(same, '100vw');
    assert.deepEqual(p, { src: same, loading: 'lazy' });
  }
});
