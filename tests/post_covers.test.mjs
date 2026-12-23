import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { pillarCoverUrl, postCoverUrl } from '../src/core/data/media.ts';

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const PILLARS = ['kinh-te-so', 'blockchain-tai-san-so', 'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc', 'tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao'];

test('mọi bài viết ở ba ngôn ngữ đều có ảnh bìa, ảnh trong /post-covers/ có thật', () => {
  for (const file of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    for (const p of readJson(`src/data/${file}`).posts) {
      assert.ok(p.featured_image, `${file}: ${p.slug} thiếu ảnh bìa`);
      if (p.featured_image.startsWith('/post-covers/')) assert.ok(fs.existsSync(`public${p.featured_image}`), p.featured_image);
    }
  }
  assert.deepEqual(readJson('public/seo-index.json').posts.filter((p) => !p.featured_image), []);
});

test('mỗi chuyên mục có đủ 3 hình dự phòng', () => {
  for (const pillar of PILLARS) for (const i of [1, 2, 3]) assert.ok(fs.existsSync(`public/post-covers/chuyen-muc-${pillar}-${i}.webp`));
});

test('bài không ảnh hoặc chỉ có logo dùng hình chuyên mục, bài có ảnh giữ nguyên', () => {
  const post = { slug: 'bai-moi', pillar_slug: 'ai-cong-nghe' };
  assert.equal(postCoverUrl({ ...post, featured_image: null }), pillarCoverUrl(post));
  assert.equal(postCoverUrl({ ...post, featured_image: '/logo-vneconomics.png' }), pillarCoverUrl(post));
  assert.equal(postCoverUrl({ ...post, featured_image: '/wp-content/uploads/a.webp' }), '/wp-content/uploads/a.webp');
  assert.match(pillarCoverUrl({ slug: 'x', pillar_slug: 'la' }), /chuyen-muc-kinh-te-so-\d/);
});

test('PHP và trang web chọn cùng một hình', () => {
  const cases = [...PILLARS, 'khong-co'].flatMap((pillar) => ['bai-moi', 'gia-vang-hom-nay', 'toa-dam-%e2%81%a0', 'a'].map((slug) => ({ slug, pillar_slug: pillar })));
  const code = "require 'api/core/post_cover.php'; echo json_encode(array_map(fn($c) => vnePostCover(null, $c['slug'], $c['pillar_slug']), json_decode($argv[1], true)), JSON_UNESCAPED_SLASHES);";
  assert.deepEqual(JSON.parse(execFileSync('php', ['-r', code, JSON.stringify(cases)], { encoding: 'utf8' })), cases.map(pillarCoverUrl));
});
