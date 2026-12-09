import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main, loadPackage, PILLARS } from '../scripts/publish-incoming.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SAMPLE = 'mau-bai-viet-vne-template';

function sandbox(status) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-pub-'));
  fs.cpSync(path.join(ROOT, 'content', 'incoming', SAMPLE), path.join(tmp, 'content', 'incoming', SAMPLE), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
  for (const f of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    fs.writeFileSync(path.join(tmp, 'src', 'data', f), JSON.stringify({ posts: [{ slug: 'old', wp_id: 1 }] }));
  }
  const mp = path.join(tmp, 'content', 'incoming', SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  meta.status = status;
  fs.writeFileSync(mp, JSON.stringify(meta));
  return tmp;
}
const quiet = (fn) => {
  const l = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = l; }
};

test('eight pillar slugs match migrations', () => {
  assert.deepEqual(Object.keys(PILLARS), ['kinh-te-so', 'blockchain-tai-san-so', 'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc', 'tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao']);
});

test('sample package is valid across all 3 languages (vi, en, zh)', () => {
  const r = loadPackage(path.join(ROOT, 'content', 'incoming', SAMPLE), SAMPLE);
  assert.deepEqual(r.errors, []);
  assert.equal(quiet(() => main(['--check', '--include-drafts'])), 0, 'All content/incoming packages must pass trilingual validation');
});

test('draft is never published by --apply', () => {
  const tmp = sandbox('draft');
  assert.equal(quiet(() => main([`--root=${tmp}`, '--apply'])), 0);
  const cat = JSON.parse(fs.readFileSync(path.join(tmp, 'src/data/catalog.json'), 'utf8'));
  assert.equal(cat.posts.length, 1);
  assert.ok(!fs.existsSync(path.join(tmp, 'public/posts-content', `${SAMPLE}.json`)));
});

test('ready is applied once across vi, en, and zh; re-run does not duplicate', () => {
  const tmp = sandbox('ready');
  const emit = path.join(tmp, 'import.json');
  for (let i = 0; i < 2; i++) assert.equal(quiet(() => main([`--root=${tmp}`, '--apply', `--emit-import=${emit}`])), 0);
  for (const f of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    const c = JSON.parse(fs.readFileSync(path.join(tmp, 'src/data', f), 'utf8'));
    assert.equal(c.posts.filter((p) => p.slug === SAMPLE).length, 1);
    assert.equal(c.posts.length, 2);
  }
  assert.ok(fs.existsSync(path.join(tmp, 'public/posts-content', `${SAMPLE}.en.json`)));
  assert.ok(fs.existsSync(path.join(tmp, 'public/posts-content', `${SAMPLE}.zh.json`)));
  assert.ok(fs.existsSync(path.join(tmp, 'public/wp-content/uploads/2026/11', `${SAMPLE}-cover.png`)));
  const en = JSON.parse(fs.readFileSync(path.join(tmp, 'public/posts-content', `${SAMPLE}.en.json`), 'utf8'));
  const zh = JSON.parse(fs.readFileSync(path.join(tmp, 'public/posts-content', `${SAMPLE}.zh.json`), 'utf8'));
  assert.match(en.content_html, /src="\/wp-content\/uploads\/2026\/11\//);
  assert.match(zh.content_html, /src="\/wp-content\/uploads\/2026\/11\//);
  assert.equal(JSON.parse(fs.readFileSync(emit, 'utf8')).posts.length, 1);
});

test('Vietnamese or Chinese in English body, Vietnamese in Chinese body, or missing Chinese fails validation', () => {
  // 1. Vietnamese in English body fails
  const tmp1 = sandbox('ready');
  fs.appendFileSync(path.join(tmp1, 'content/incoming', SAMPLE, 'body.en.html'), '<p>Đây là tiếng Việt.</p>');
  assert.equal(quiet(() => main([`--root=${tmp1}`, '--check'])), 1);

  // 2. Chinese in English body fails
  const tmp2 = sandbox('ready');
  fs.appendFileSync(path.join(tmp2, 'content/incoming', SAMPLE, 'body.en.html'), '<p>这是中文。</p>');
  assert.equal(quiet(() => main([`--root=${tmp2}`, '--check'])), 1);

  // 3. Vietnamese in Chinese body fails
  const tmp3 = sandbox('ready');
  fs.appendFileSync(path.join(tmp3, 'content/incoming', SAMPLE, 'body.zh.html'), '<p>Đây là tiếng Việt.</p>');
  assert.equal(quiet(() => main([`--root=${tmp3}`, '--check'])), 1);

  // 4. Missing Chinese body fails
  const tmp4 = sandbox('ready');
  fs.unlinkSync(path.join(tmp4, 'content/incoming', SAMPLE, 'body.zh.html'));
  assert.equal(quiet(() => main([`--root=${tmp4}`, '--check'])), 1);
});

test('missing quiz in meta.json fails validation', () => {
  const tmp = sandbox('ready');
  const mp = path.join(tmp, 'content/incoming', SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  delete meta.quiz;
  fs.writeFileSync(mp, JSON.stringify(meta));
  assert.equal(quiet(() => main([`--root=${tmp}`, '--check'])), 1);
});

const VN_NEWS_SAMPLE = 'mau-tin-kinh-te-vn-template';

function sandboxVnNews(status) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-vnnews-'));
  fs.cpSync(path.join(ROOT, 'content', 'incoming', VN_NEWS_SAMPLE), path.join(tmp, 'content', 'incoming', VN_NEWS_SAMPLE), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
  for (const f of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    fs.writeFileSync(path.join(tmp, 'src', 'data', f), JSON.stringify({ posts: [] }));
  }
  const mp = path.join(tmp, 'content', 'incoming', VN_NEWS_SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  meta.status = status;
  fs.writeFileSync(mp, JSON.stringify(meta));
  return tmp;
}

test('Vietnam Economic News template validates news_meta, charts and emits chart fallback tables', () => {
  const r = loadPackage(path.join(ROOT, 'content', 'incoming', VN_NEWS_SAMPLE), VN_NEWS_SAMPLE);
  assert.deepEqual(r.errors, []);

  const tmp = sandboxVnNews('ready');
  const emit = path.join(tmp, 'import.json');
  assert.equal(quiet(() => main([`--root=${tmp}`, '--apply', `--emit-import=${emit}`])), 0);
  const viJson = JSON.parse(fs.readFileSync(path.join(tmp, 'public/posts-content', `${VN_NEWS_SAMPLE}.json`), 'utf8'));
  assert.equal(viJson.news_meta.cadence, 'daily');
  assert.equal(viJson.charts.length, 1);
  assert.match(viJson.content_html, /<table class="vne-chart-data">/);
  const catEn = JSON.parse(fs.readFileSync(path.join(tmp, 'src/data/catalog.en.json'), 'utf8'));
  assert.equal(catEn.posts[0].news_meta.chart_count, 1);
});

test('Vietnam Economic News rejects missing chart anchor or mismatched values length', () => {
  const tmp1 = sandboxVnNews('ready');
  const bodyPath = path.join(tmp1, 'content/incoming', VN_NEWS_SAMPLE, 'body.en.html');
  fs.writeFileSync(bodyPath, '<p>Missing chart anchor here.</p>');
  assert.equal(quiet(() => main([`--root=${tmp1}`, '--check'])), 1);

  const tmp2 = sandboxVnNews('ready');
  const mp = path.join(tmp2, 'content/incoming', VN_NEWS_SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  meta.charts[0].series[0].values.pop();
  fs.writeFileSync(mp, JSON.stringify(meta));
  assert.equal(quiet(() => main([`--root=${tmp2}`, '--check'])), 1);
});

const DA_NEWS_SAMPLE = 'mau-tin-tai-san-so-template';

function sandboxDaNews(status) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-danews-'));
  fs.cpSync(path.join(ROOT, 'content', 'incoming', DA_NEWS_SAMPLE), path.join(tmp, 'content', 'incoming', DA_NEWS_SAMPLE), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
  for (const f of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    fs.writeFileSync(path.join(tmp, 'src', 'data', f), JSON.stringify({ posts: [] }));
  }
  const mp = path.join(tmp, 'content', 'incoming', DA_NEWS_SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  meta.status = status;
  fs.writeFileSync(mp, JSON.stringify(meta));
  return tmp;
}

test('Digital Asset News template validates news_meta, charts and emits chart fallback tables', () => {
  const r = loadPackage(path.join(ROOT, 'content', 'incoming', DA_NEWS_SAMPLE), DA_NEWS_SAMPLE);
  assert.deepEqual(r.errors, []);

  const tmp = sandboxDaNews('ready');
  const emit = path.join(tmp, 'import.json');
  assert.equal(quiet(() => main([`--root=${tmp}`, '--apply', `--emit-import=${emit}`])), 0);
  const viJson = JSON.parse(fs.readFileSync(path.join(tmp, 'public/posts-content', `${DA_NEWS_SAMPLE}.json`), 'utf8'));
  assert.equal(viJson.news_meta.cadence, 'daily');
  assert.equal(viJson.charts.length, 1);
  assert.match(viJson.content_html, /<table class="vne-chart-data">/);
  const catZh = JSON.parse(fs.readFileSync(path.join(tmp, 'src/data/catalog.zh.json'), 'utf8'));
  assert.equal(catZh.posts[0].pillar_slug, 'tin-tai-san-so');
  assert.equal(catZh.posts[0].news_meta.chart_count, 1);
});

test('Digital Asset News rejects VN macro focus tags and allows same period_key across different pillars', () => {
  const tmp1 = sandboxDaNews('ready');
  const mp1 = path.join(tmp1, 'content/incoming', DA_NEWS_SAMPLE, 'meta.json');
  const meta1 = JSON.parse(fs.readFileSync(mp1, 'utf8'));
  meta1.news_meta.focus_tags = ['vi-mo-gdp'];
  fs.writeFileSync(mp1, JSON.stringify(meta1));
  assert.equal(quiet(() => main([`--root=${tmp1}`, '--check'])), 1);

  // Same cadence+period_key in both tin-kinh-te-viet-nam and tin-tai-san-so should succeed
  const tmp2 = sandboxDaNews('ready');
  fs.cpSync(path.join(ROOT, 'content', 'incoming', VN_NEWS_SAMPLE), path.join(tmp2, 'content', 'incoming', VN_NEWS_SAMPLE), { recursive: true });
  const mpVn = path.join(tmp2, 'content/incoming', VN_NEWS_SAMPLE, 'meta.json');
  const metaVn = JSON.parse(fs.readFileSync(mpVn, 'utf8'));
  metaVn.status = 'ready';
  metaVn.news_meta.period_key = '2026-12-09';
  fs.writeFileSync(mpVn, JSON.stringify(metaVn));
  assert.equal(quiet(() => main([`--root=${tmp2}`, '--check'])), 0);
});

const AI_NEWS_SAMPLE = 'mau-tin-ai-template';

function sandboxAiNews(status) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-ainews-'));
  fs.cpSync(path.join(ROOT, 'content', 'incoming', AI_NEWS_SAMPLE), path.join(tmp, 'content', 'incoming', AI_NEWS_SAMPLE), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
  for (const f of ['catalog.json', 'catalog.en.json', 'catalog.zh.json']) {
    fs.writeFileSync(path.join(tmp, 'src', 'data', f), JSON.stringify({ posts: [] }));
  }
  const mp = path.join(tmp, 'content', 'incoming', AI_NEWS_SAMPLE, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
  meta.status = status;
  fs.writeFileSync(mp, JSON.stringify(meta));
  return tmp;
}

test('AI News template validates news_meta, charts and emits chart fallback tables', () => {
  const r = loadPackage(path.join(ROOT, 'content', 'incoming', AI_NEWS_SAMPLE), AI_NEWS_SAMPLE);
  assert.deepEqual(r.errors, []);

  const tmp = sandboxAiNews('ready');
  const emit = path.join(tmp, 'import.json');
  assert.equal(quiet(() => main([`--root=${tmp}`, '--apply', `--emit-import=${emit}`])), 0);
  const viJson = JSON.parse(fs.readFileSync(path.join(tmp, 'public/posts-content', `${AI_NEWS_SAMPLE}.json`), 'utf8'));
  assert.equal(viJson.news_meta.cadence, 'daily');
  assert.equal(viJson.charts.length, 1);
  assert.match(viJson.content_html, /<table class="vne-chart-data">/);
  const catZh = JSON.parse(fs.readFileSync(path.join(tmp, 'src/data/catalog.zh.json'), 'utf8'));
  assert.equal(catZh.posts[0].pillar_slug, 'tin-tri-tue-nhan-tao');
  assert.equal(catZh.posts[0].news_meta.chart_count, 1);
});

test('AI News rejects non-AI focus tags and allows same period_key across different pillars', () => {
  const tmp1 = sandboxAiNews('ready');
  const mp1 = path.join(tmp1, 'content/incoming', AI_NEWS_SAMPLE, 'meta.json');
  const meta1 = JSON.parse(fs.readFileSync(mp1, 'utf8'));
  meta1.news_meta.focus_tags = ['vi-mo-gdp'];
  fs.writeFileSync(mp1, JSON.stringify(meta1));
  assert.equal(quiet(() => main([`--root=${tmp1}`, '--check'])), 1);

  const tmp2 = sandboxAiNews('ready');
  fs.cpSync(path.join(ROOT, 'content', 'incoming', DA_NEWS_SAMPLE), path.join(tmp2, 'content', 'incoming', DA_NEWS_SAMPLE), { recursive: true });
  const mpDa = path.join(tmp2, 'content/incoming', DA_NEWS_SAMPLE, 'meta.json');
  const metaDa = JSON.parse(fs.readFileSync(mpDa, 'utf8'));
  metaDa.status = 'ready';
  metaDa.news_meta.period_key = '2026-12-09';
  fs.writeFileSync(mpDa, JSON.stringify(metaDa));
  assert.equal(quiet(() => main([`--root=${tmp2}`, '--check'])), 0);
});
