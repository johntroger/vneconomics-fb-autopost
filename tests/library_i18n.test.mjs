import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const products = (l) => JSON.parse(read(`src/data/catalog${l}.json`)).products;
const html = (slug, l = '') => JSON.parse(read(`public/products-content/${slug}${l}.json`)).description_html;
const VI = products('');
const TR = { en: products('.en'), zh: products('.zh') };
const count = (h, re) => (h.match(re) || []).length;
const plain = (h) => h.replace(/<[^>]+>/g, ' ');
const PLACEHOLDER = /Curated in the VNEconomics|is available in the VNEconomics Open Digital Library|收录于/;
// Chính sách ba ngôn ngữ: bản Anh/Trung không có chữ tiếng Việt có dấu, tên riêng Việt viết không dấu.
const VN = /[ăâđêôơưĂÂĐÊÔƠƯ\u1ea0-\u1ef9]/;

test('Mọi sách đều có bài giới thiệu bản Anh và bản Trung, cùng khung với bản Việt', () => {
  for (const p of VI) {
    const v = html(p.slug);
    for (const l of ['.en', '.zh']) {
      const h = html(p.slug, l);
      for (const re of [/<(?:p|li|h\d|td)\b/g, /<a\s/g, /<img\b/g]) {
        assert.equal(count(h, re), count(v, re), `${p.slug}${l}: lệch số khối ${re}`);
      }
      assert.doesNotMatch(plain(h), PLACEHOLDER, `${p.slug}${l}`);
      const m = plain(h).match(VN);
      assert.ok(!m, m && `${p.slug}${l}: còn tiếng Việt "${plain(h).slice(Math.max(0, m.index - 40), m.index + 40)}"`);
    }
    assert.match(html(p.slug, '.zh'), /[\u4e00-\u9fff]/, p.slug);
  }
});

test('Danh mục sách bản Anh và Trung: tên, mô tả, chuyên mục đã dịch và thống nhất', () => {
  for (const [l, list] of Object.entries(TR)) {
    assert.deepEqual(list.map((p) => p.slug), VI.map((p) => p.slug));
    const cats = new Map();
    for (const p of list) {
      for (const s of [p.title, p.short_description, p.category_name]) {
        assert.ok(s && s.trim(), `${l} ${p.slug}: thiếu chữ`);
        assert.doesNotMatch(s, PLACEHOLDER, `${l} ${p.slug}`);
        assert.doesNotMatch(s, VN, `${l} ${p.slug}`);
        if (l === 'en') assert.doesNotMatch(s, /[\u4e00-\u9fff]/, p.slug);
        assert.doesNotMatch(s, /cuoc cach mang|the gioi ao|tien dien tu/i, `${l} ${p.slug}: tiếng Việt bỏ dấu`);
        if (l === 'zh' && s !== p.title) assert.match(s, /[\u4e00-\u9fff]/, p.slug);
      }
      cats.set(p.category_slug, (cats.get(p.category_slug) || new Set()).add(p.category_name));
    }
    for (const [slug, names] of cats) assert.equal(names.size, 1, `${l} ${slug}: ${[...names]}`);
  }
});

test('Trang thư viện không để chữ tiếng Việt từ CSDL đè bản dịch và không gộp tiếng Trung vào tiếng Anh', () => {
  const page = read('src/features/library/LibraryPage.tsx');
  assert.match(page, /lang === 'vi'\s*\?\s*\{\s*title: ov\.title/);
  assert.match(page, /load\('\.zh'\)/);
  assert.doesNotMatch(page, /\bisEn\b/);
  assert.doesNotMatch(read('src/features/library/bookNftRegistryService.ts'), /\ben\s*\?/);
});

let hasPhp = true;
try {
  execFileSync('php', ['-v'], { stdio: 'ignore' });
} catch {
  hasPhp = false;
}

test('SSR cho Google trả đúng ngôn ngữ ở trang sách và trang danh sách', { skip: !hasPhp }, () => {
  // helpers.php đọc tệp ở thư mục gốc web; trong repo chúng nằm ở public/ nên dựng thư mục tạm.
  const tmp = fs.mkdtempSync(path.join(ROOT, 'node_modules', '.lib-ssr-'));
  try {
    fs.mkdirSync(path.join(tmp, 'api/ssr'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'api/ssr/helpers.php'), path.join(tmp, 'api/ssr/helpers.php'));
    fs.copyFileSync(path.join(ROOT, 'public/seo-index.json'), path.join(tmp, 'seo-index.json'));
    fs.symlinkSync(path.join(ROOT, 'public/products-content'), path.join(tmp, 'products-content'));
    const run = (code, ...a) =>
      JSON.parse(execFileSync('php', ['-r', `define('VNE_APP',true);function vneSanitizeHtml($h){return $h;}require $argv[1];${code}`, path.join(tmp, 'api/ssr/helpers.php'), ...a], { encoding: 'utf8', maxBuffer: 1 << 24 }));
    const i = VI.findIndex((p) => p.slug.startsWith('metaverse-cuoc-cach-mang'));
    for (const l of ['en', 'zh']) {
      const r = run(`echo json_encode(vneSsrResolveProduct(null,$argv[2],'https://x','https://x/','',$argv[3]));`, VI[i].slug, l);
      assert.ok(r.title.startsWith(TR[l][i].title));
      assert.equal(r.desc, TR[l][i].short_description);
      assert.ok(r.bodyHtml.includes(html(VI[i].slug, `.${l}`)));
      const lib = run(`echo json_encode(vneSsrLibrary($argv[2],'https://x/'.$argv[2],'https://x/'));`, l);
      assert.equal(count(lib.bodyHtml, /<li>/g), VI.length);
      assert.doesNotMatch(plain(lib.bodyHtml), VN);
      assert.ok(lib.bodyHtml.includes(`https://x/${l}/product/${VI[i].slug}/`));
    }
    assert.ok(run(`echo json_encode(vneSsrResolveProduct(null,$argv[2],'https://x','https://x/',''));`, VI[i].slug).title.startsWith(VI[i].title));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
