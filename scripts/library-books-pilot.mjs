#!/usr/bin/env node
/**
 * PILOT: Thu thập sách từ Thư viện KHTH TP.HCM -> làm giàu (Gemini) -> xem trước.
 * Dữ liệu trung gian ghi vào exports/library-books/ (đã được .gitignore).
 *
 * Giai đoạn:
 *   node scripts/library-books-pilot.mjs --stage=ingest  --keyword="kinh tế số"
 *   node scripts/library-books-pilot.mjs --stage=images              (tìm ảnh bìa nét trên web; thêm bước Gemini nếu có key)
 *   node scripts/library-books-pilot.mjs --stage=enrich              (cần GEMINI_BOOKS_API_KEY)
 *   node scripts/library-books-pilot.mjs --stage=preview             (xuất HTML xem trước)
 *
 * Key riêng cho việc này: biến môi trường GEMINI_BOOKS_API_KEY hoặc dòng
 * GEMINI_BOOKS_API_KEY=... trong .env.local (đã gitignore). KHÔNG dùng key của dự án.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'exports', 'library-books');
const BASE = 'https://phucvu.thuvientphcm.gov.vn';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const DELAY_MS = 1500;
const POINTS_COST = 10;
const TEXT_MODEL = 'gemini-4-hydrogen';

const arg = (name, def = '') => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : def;
};
const stage = arg('stage', 'ingest');
const batch = arg('batch', 'pilot');
const BOOKS_JSON = path.join(OUT, `${batch}-books.json`);
const PREVIEW_HTML = path.join(OUT, batch === 'pilot' ? 'preview.html' : `preview-${batch}.html`);
const CAT_SLUG = arg('category-slug', batch === 'ai' ? 'artificial-intelligence' : 'sach-kinh-te-so');
const CAT_VI = arg('category-vi', batch === 'ai' ? 'Sách AI - Trí tuệ nhân tạo' : 'Sách Kinh tế số');
const CAT_EN = arg('category-en', batch === 'ai' ? 'AI & Artificial Intelligence Books' : 'Digital Economy Books');
const CONCURRENCY = Math.max(1, Number(arg('concurrency', '4')) || 4);
const LIMIT = Number(arg('limit', '0')) || 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function mapPool(items, limit, fn) {
  let idx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i], i);
    }
  });
  await Promise.all(workers);
}

function loadKey() {
  if (process.env.GEMINI_BOOKS_API_KEY) return process.env.GEMINI_BOOKS_API_KEY.trim();
  const envFile = path.join(ROOT, '.env.local');
  if (fs.existsSync(envFile)) {
    const m = fs.readFileSync(envFile, 'utf8').match(/^GEMINI_BOOKS_API_KEY\s*=\s*(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

function decodeHtml(s) {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}

function slugify(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 110);
}

async function getText(url) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.text();
    } catch (e) {
      lastErr = e;
      await sleep(3000 * attempt);
    }
  }
  throw lastErr;
}

async function getBuf(url) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      lastErr = e;
      await sleep(3000 * attempt);
    }
  }
  throw lastErr;
}

function imgDims(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), ext: 'png' };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xc3) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5), ext: 'jpg' };
      i += 2 + buf.readUInt16BE(i + 2);
    }
    return { w: 0, h: 0, ext: 'jpg' };
  }
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return { w: 0, h: 0, ext: 'webp' };
  return null;
}

// ---------------------------------------------------------------- INGEST
function parseMarc(html) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
    .map((m) => decodeHtml(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim());
  const marc = {};
  for (const row of rows) {
    const m = row.match(/^(\d{3}) (.*)$/);
    if (!m) continue;
    (marc[m[1]] ||= []).push(m[2]);
  }
  const sub = (field, code) => {
    const out = [];
    for (const line of marc[field] || []) {
      for (const part of line.split('$').slice(1)) if (part[0] === code) out.push(part.slice(1).trim());
    }
    return out;
  };
  const clean = (s) => (s || '').replace(/\s*[\/:;,.]+\s*$/, '').trim();
  const title = clean(sub('245', 'a')[0]);
  const subtitle = clean(sub('245', 'b')[0]);
  return {
    isbn: (sub('020', 'a')[0] || '').replace(/[^0-9Xx]/g, ''),
    title, subtitle,
    responsibility: clean(sub('245', 'c')[0]),
    author: clean(sub('100', 'a')[0]),
    publisher: clean(sub('260', 'b')[0] || sub('264', 'b')[0]),
    publishPlace: clean(sub('260', 'a')[0] || sub('264', 'a')[0]),
    year: (sub('260', 'c')[0] || sub('264', 'c')[0] || '').replace(/[^0-9]/g, '').slice(0, 4),
    pages: sub('300', 'a')[0] || '',
    ddc: clean(sub('082', 'a')[0]),
    summary: sub('520', 'a').join(' '),
    contents: sub('505', 'a').join(' '),
    subjects: [...new Set(sub('650', 'a').map(clean))],
    callNumbers: sub('852', 'j'),
  };
}

async function ingest() {
  const keyword = arg('keyword', 'kinh tế số');
  fs.mkdirSync(OUT, { recursive: true });
  const search = (page) => `${BASE}/Item/SearchAdvanced?SearchText=${encodeURIComponent(`FULLTEXT:%${keyword}%:`)}&ItemTypeIds=1&pagenumber=${page}`;
  const ids = [];
  for (let page = 1; page <= 10; page++) {
    const html = await getText(search(page));
    const found = [...new Set([...html.matchAll(/\/Item\/ItemDetail\/(\d+)/g)].map((m) => m[1]))];
    const fresh = found.filter((id) => !ids.includes(id));
    if (!fresh.length) break;
    ids.push(...fresh);
    await sleep(DELAY_MS);
  }
  console.log(`Từ khóa "${keyword}": ${ids.length} biểu ghi`);

  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), 'utf8'));
  const known = new Set(catalog.products.map((p) => p.external_url).filter(Boolean));

  const byKey = new Map();
  for (const id of ids) {
    const url = `${BASE}/Item/ItemDetail/${id}`;
    if (known.has(url)) { console.log(`  bỏ qua ${id}: đã có trong catalog`); continue; }
    const html = await getText(url);
    const marc = parseMarc(html);
    const mainSection = html.split('Thông tin xếp giá')[0];
    const cover = (mainSection.match(/https:\/\/phucvu\.thuvientphcm\.gov\.vn\/Upload\/ImageCover\/[^"'\s]+/) || [''])[0];
    const key = marc.isbn || slugify(`${marc.title}-${marc.author}`);
    const rec = { libraryId: id, libraryUrl: url, libraryCover: cover, ...marc };
    if (byKey.has(key)) {
      byKey.get(key).duplicateIds.push(id);
      console.log(`  trùng ${id} ~ ${byKey.get(key).libraryId} (${key})`);
    } else {
      rec.duplicateIds = [];
      rec.slug = slugify(marc.title + (marc.year ? `-${marc.year}` : ''));
      byKey.set(key, rec);
      console.log(`  + ${id} ${marc.title}`);
    }
    await sleep(DELAY_MS);
  }
  const books = [...byKey.values()];
  // slug phải duy nhất: cùng nhan đề + năm nhưng khác ISBN (khác NXB/lần in) -> thêm đuôi ISBN
  const seenSlugs = new Set();
  for (const b of books) {
    if (seenSlugs.has(b.slug)) b.slug = `${b.slug}-${(b.isbn || b.libraryId).slice(-4)}`;
    seenSlugs.add(b.slug);
  }
  fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
  console.log(`Đã lưu ${books.length} sách duy nhất -> ${BOOKS_JSON}`);
}

// ---------------------------------------------------------------- GEMINI
async function gemini(key, input, { schema, tools } = {}) {
  const body = { model: TEXT_MODEL, input };
  if (schema) body.response_format = { type: 'text', mime_type: 'application/json', schema };
  if (tools) body.tools = tools;
  let r, data;
  for (let attempt = 1; attempt <= 5; attempt++) {
    r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
      body: JSON.stringify(body),
    });
    data = await r.json();
    if (r.ok || (r.status !== 429 && r.status !== 503) || attempt === 5) break;
    const hint = Number((JSON.stringify(data).match(/retry in (\d+)s/) || [])[1]);
    await sleep(((hint || 10 * attempt) + 2) * 1000);
  }
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${JSON.stringify(data).slice(0, 300)}`);
  if (typeof data.output_text === 'string') return data.output_text;
  const texts = [];
  for (const step of data.steps || []) {
    if (step.type !== 'model_output') continue;
    for (const c of step.content || []) if (c.type === 'text' && c.text) texts.push(c.text);
  }
  return texts.join('');
}

// ---------------------------------------------------------------- IMAGES
async function bingImageUrls(q) {
  const html = await getText(`https://www.bing.com/images/search?q=${encodeURIComponent(q)}&form=HDRSC2`);
  return [...html.matchAll(/murl&quot;:&quot;(https?:\/\/[^&]+?)&quot;/g)].map((m) => m[1])
    .map((u) => u.replace(/\/cache\/\d+x\d+\//, '/'));
}

async function images() {
  const books = JSON.parse(fs.readFileSync(BOOKS_JSON, 'utf8'));
  const key = loadKey();
  const dir = path.join(OUT, 'covers');
  fs.mkdirSync(dir, { recursive: true });
  const list = LIMIT > 0 ? books.slice(0, LIMIT) : books;
  await mapPool(list, CONCURRENCY, async (b) => {
    if (!b.libraryCover) { console.log(`${b.slug}: không có ảnh thư viện, dùng logo website`); return; }
    if (b.coverPick && !process.argv.includes('--force')) { console.log(`${b.slug}: đã chọn ảnh, bỏ qua`); return; }
    const bdir = path.join(dir, b.slug);
    fs.mkdirSync(bdir, { recursive: true });
    // ảnh chuẩn đối chiếu từ thư viện
    const refBuf = await getBuf(b.libraryCover);
    const refInfo = imgDims(refBuf);
    fs.writeFileSync(path.join(bdir, `library-ref.${refInfo?.ext || 'jpg'}`), refBuf);

    const urls = [...new Set([
      ...(await bingImageUrls(`${b.title} ${b.author || b.responsibility} bìa sách`)),
      ...(b.isbn ? await bingImageUrls(`${b.isbn} sách`) : []),
    ])].slice(0, 10);
    b.coverCandidates = [];
    let n = 0;
    for (const u of urls) {
      try {
        const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(6000) });
        if (!r.ok) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        const info = imgDims(buf);
        if (!info || buf.length < 20000 || (info.h && info.h < 400)) continue;
        if (info.w && info.h && info.w > info.h * 1.1) continue; // bìa sách phải dọc
        n++;
        const file = `cand-${n}.${info.ext}`;
        fs.writeFileSync(path.join(bdir, file), buf);
        b.coverCandidates.push({ file, url: u, w: info.w, h: info.h, kb: Math.round(buf.length / 1024) });
        if (n >= 5) break;
      } catch { /* bỏ ảnh lỗi */ }
    }
    console.log(`${b.slug}: ${b.coverCandidates.length} ứng viên`);

    if (key && b.coverCandidates.length) {
      const input = [
        { type: 'text', text: `Ảnh đầu tiên là bìa CHUẨN của sách "${b.title}" (${b.author || b.responsibility}), nhưng độ phân giải thấp. Các ảnh tiếp theo đánh số 1..${b.coverCandidates.length}. Chọn ảnh có thiết kế bìa TRÙNG KHỚP ảnh chuẩn, chụp thẳng mặt trước, chỉ một cuốn, không tay người, không watermark lớn, nét nhất. Nếu không có ảnh nào khớp thật sự, trả best_index = 0. Trả JSON.` },
        { type: 'image', data: refBuf.toString('base64'), mime_type: `image/${refInfo?.ext === 'png' ? 'png' : 'jpeg'}` },
        ...b.coverCandidates.flatMap((c) => {
          const buf = fs.readFileSync(path.join(bdir, c.file));
          return [{ type: 'text', text: `Ảnh ${b.coverCandidates.indexOf(c) + 1}:` },
            { type: 'image', data: buf.toString('base64'), mime_type: c.file.endsWith('png') ? 'image/png' : c.file.endsWith('webp') ? 'image/webp' : 'image/jpeg' }];
        }),
      ];
      const schema = { type: 'object', properties: { best_index: { type: 'integer' }, reason: { type: 'string' } }, required: ['best_index', 'reason'] };
      try {
        const verdict = JSON.parse(await gemini(key, input, { schema }));
        b.coverPick = verdict;
        console.log(`   [${b.libraryId}] Gemini chọn: ${verdict.best_index}`);
      } catch (e) { console.log(`   [${b.libraryId}] Gemini lỗi: ${e.message}`); }
    }
    fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
  });
  fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
}

// ---------------------------------------------------------------- ENRICH
const ENRICH_SCHEMA = {
  type: 'object',
  properties: {
    title_en: { type: 'string' },
    short_description_vi: { type: 'string' }, short_description_en: { type: 'string' },
    review_vi: { type: 'string' }, review_en: { type: 'string' },
    audience_vi: { type: 'string' }, audience_en: { type: 'string' },
    discussion_questions_vi: { type: 'array', items: { type: 'string' } },
    discussion_questions_en: { type: 'array', items: { type: 'string' } },
    sources: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
  },
  required: ['title_en', 'short_description_vi', 'short_description_en', 'review_vi', 'review_en', 'audience_vi', 'audience_en',
    'discussion_questions_vi', 'discussion_questions_en', 'sources', 'confidence'],
};

async function enrich() {
  const key = loadKey();
  if (!key) throw new Error('Thiếu GEMINI_BOOKS_API_KEY (biến môi trường hoặc .env.local).');
  const books = JSON.parse(fs.readFileSync(BOOKS_JSON, 'utf8'));
  const list = LIMIT > 0 ? books.slice(0, LIMIT) : books;
  await mapPool(list, CONCURRENCY, async (b) => {
    if (b.enriched && !process.argv.includes('--force')) { console.log(`${b.slug}: đã có nội dung, bỏ qua`); return; }
    const record = { isbn: b.isbn, title: b.title, subtitle: b.subtitle, responsibility: b.responsibility, publisher: b.publisher, year: b.year, pages: b.pages, ddc: b.ddc, summary: b.summary, contents: b.contents, subjects: b.subjects };
    const prompt = `Bạn là biên tập viên thư viện số. Viết nội dung giới thiệu sách song ngữ Việt/Anh cho website VNEconomics.
QUY TẮC BẮT BUỘC:
- Chỉ dùng thông tin trong HỒ SƠ MARC21 bên dưới và thông tin tìm được bằng Google Search về đúng cuốn sách này (khớp ISBN hoặc nhan đề + tác giả).
- Tuyệt đối không bịa nội dung chương, số liệu, giải thưởng, trích dẫn. Nếu thiếu thông tin thì viết thận trọng ở mức chủ đề và đặt confidence = "low".
- title_en: dịch nhan đề sách sang tiếng Anh tự nhiên, KHÔNG chứa ký tự tiếng Việt có dấu.
- short_description: 150-220 ký tự. review: 120-180 từ, giọng biên tập trung lập, nêu giá trị chính. audience: 1-2 câu. discussion_questions: đúng 3 câu hỏi gợi mở.
- Bản _en không được chứa ký tự tiếng Việt có dấu.
- sources: các URL https đã dùng; để mảng rỗng nếu chỉ dùng MARC21.
HỒ SƠ MARC21:
${JSON.stringify(record, null, 2)}`;
    try {
      const raw = await gemini(key, prompt, { schema: ENRICH_SCHEMA, tools: [{ type: 'google_search' }] });
      b.enriched = JSON.parse(raw);
      console.log(`${b.slug}: ${b.enriched.confidence}`);
    } catch (e) {
      console.log(`${b.slug}: lỗi (${e.message.slice(0, 120)}), thử lại không dùng Google Search`);
      try {
        b.enriched = JSON.parse(await gemini(key, prompt, { schema: ENRICH_SCHEMA }));
        b.enriched.confidence = 'low';
      } catch (e2) { console.log(`   thất bại: ${e2.message.slice(0, 160)}`); }
    }
    fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
  });
  fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
}

// ---------------------------------------------------------------- PREVIEW
function preview() {
  const books = JSON.parse(fs.readFileSync(BOOKS_JSON, 'utf8'));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cards = books.map((b) => {
    const pick = b.coverPick?.best_index ? b.coverCandidates?.[b.coverPick.best_index - 1] : null;
    const restored = !pick && b.restoredCover ? b.restoredCover : null;
    const e = b.enriched;
    const candImgs = (b.coverCandidates || []).map((c, i) => `<figure><img src="covers/${b.slug}/${c.file}" height="180"><figcaption>#${i + 1} ${c.w}x${c.h}</figcaption></figure>`).join('');
    const chosenHtml = pick
      ? `<figure class="pick"><img src="covers/${b.slug}/${pick.file}" height="260"><figcaption>Gemini chọn #${b.coverPick.best_index} (${pick.w}x${pick.h}): ${esc(b.coverPick.reason)}</figcaption></figure>`
      : restored
        ? `<figure class="pick"><img src="covers/${b.slug}/${restored.file}" height="260"><figcaption>Phục dựng AI (${restored.w}x${restored.h}, ${restored.kb} KB)</figcaption></figure>`
        : '<em>Chưa có ảnh</em>';
    return `<section><h2>${esc(b.title)}</h2>
<p>${esc(b.responsibility)} · ${esc(b.publisher)} ${esc(b.year)} · ISBN ${esc(b.isbn)} · <a href="${b.libraryUrl}">Thư viện</a> · ${POINTS_COST} VNE Points</p>
<div class="row"><figure><img src="${esc(b.libraryCover)}"><figcaption>Thư viện (chuẩn)</figcaption></figure>
${chosenHtml}</div>
<details><summary>Ứng viên</summary><div class="row">${candImgs}</div></details>
${e ? `<h3>VI (${e.confidence})</h3><p><b>${esc(e.short_description_vi)}</b></p><p>${esc(e.review_vi)}</p><p>${esc(e.audience_vi)}</p><ul>${e.discussion_questions_vi.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
<h3>EN</h3><p><b>${esc(e.short_description_en)}</b></p><p>${esc(e.review_en)}</p><p>${esc(e.audience_en)}</p><ul>${e.discussion_questions_en.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : '<em>Chưa làm giàu nội dung</em>'}
</section>`;
  }).join('\n');
  const html = `<!doctype html><meta charset="utf-8"><title>Pilot sách thư viện</title><style>body{font:15px system-ui;max-width:1000px;margin:20px auto;padding:0 12px}section{border:1px solid #ccc;border-radius:8px;padding:12px;margin:16px 0}.row{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}figure{margin:0;font-size:12px;max-width:200px}.pick img{outline:3px solid #146EBE}</style><h1>Pilot ${books.length} sách</h1>${cards}`;
  fs.writeFileSync(PREVIEW_HTML, html, 'utf8');
  console.log(`Đã tạo ${PREVIEW_HTML}`);
}

// ---------------------------------------------------------------- RESTORE (ảnh bìa thiếu)
async function restore() {
  const key = loadKey();
  if (!key) throw new Error('Thiếu GEMINI_BOOKS_API_KEY.');
  const books = JSON.parse(fs.readFileSync(BOOKS_JSON, 'utf8'));
  const list = LIMIT > 0 ? books.slice(0, LIMIT) : books;
  await mapPool(list, CONCURRENCY, async (b) => {
    if (b.coverPick?.best_index > 0) return;
    const bdir = path.join(OUT, 'covers', b.slug);
    if (!fs.existsSync(bdir)) return;
    const refFile = fs.readdirSync(bdir).find((f) => f.startsWith('library-ref.'));
    if (!refFile) return;
    if (b.restoredCover && !process.argv.includes('--force')) return;
    const ref = fs.readFileSync(path.join(bdir, refFile));
    const mime = refFile.endsWith('png') ? 'image/png' : 'image/jpeg';
    const prompt = `Đây là ảnh bìa sách độ phân giải thấp. Hãy phục dựng thành ảnh bìa sách nét, tỉ lệ dọc 2:3, độ phân giải 1K, GIỮ NGUYÊN thiết kế, bố cục, màu sắc và đặc biệt toàn bộ chữ trên bìa (tên sách, tác giả, nhà xuất bản, đúng dấu tiếng Việt). Không thêm, bớt hay thay đổi bất kỳ chi tiết, logo hay chữ nào. Chỉ trả về ảnh bìa phẳng mặt trước, không nền, không bóng đổ, không mockup.`;
    let attempt = 0;
    while (attempt++ < 3) {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
        body: JSON.stringify({
          model: 'gemini-nano-banana-2.1',
          input: [{ type: 'text', text: prompt }, { type: 'image', data: ref.toString('base64'), mime_type: mime }],
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        console.log(`${b.slug}: lỗi ${r.status} ${JSON.stringify(data).slice(0, 160)}`);
        if (r.status === 429 || r.status === 503) { await sleep(15000); continue; }
        break;
      }
      let img = null;
      for (const step of data.steps || []) {
        for (const c of step.content || []) if (c.type === 'image' && c.data) img = c;
      }
      if (!img) { console.log(`${b.slug}: không có ảnh trả về`); break; }
      const buf = Buffer.from(img.data, 'base64');
      const info = imgDims(buf);
      const file = `restored.${info?.ext || 'png'}`;
      fs.writeFileSync(path.join(bdir, file), buf);
      b.restoredCover = { file, w: info?.w, h: info?.h, kb: Math.round(buf.length / 1024) };
      console.log(`${b.slug}: đã phục dựng ${info?.w}x${info?.h} (${b.restoredCover.kb} KB)`);
      break;
    }
    fs.writeFileSync(BOOKS_JSON, JSON.stringify(books, null, 2), 'utf8');
  });
}

// ---------------------------------------------------------------- APPLY (xuất ra catalog + public)
function buildBookHtml(b, lang) {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const e = b.enriched || {};
  const isEn = lang === 'en';
  const metaItems = [
    [isEn ? 'Author / Responsibility' : 'Tác giả / Biên soạn', b.responsibility || b.author],
    [isEn ? 'Publisher' : 'Nhà xuất bản', b.publisher],
    [isEn ? 'Publication Year' : 'Năm xuất bản', b.year],
    [isEn ? 'Pages' : 'Số trang', b.pages],
    ['ISBN', b.isbn],
    [isEn ? 'DDC Classification' : 'Phân loại DDC', b.ddc],
    [isEn ? 'Library Call Number' : 'Ký hiệu xếp giá', (b.callNumbers || []).join(', ')],
  ].filter(([, v]) => Boolean(v));

  const metaList = metaItems.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('\n');
  const review = isEn ? e.review_en : e.review_vi;
  const audience = isEn ? e.audience_en : e.audience_vi;
  const qs = (isEn ? e.discussion_questions_en : e.discussion_questions_vi) || [];

  return [
    `<h3>${isEn ? 'Publication Profile & Library Record' : 'Hồ sơ xuất bản & Lưu chiểu Thư viện KHTH TP.HCM'}</h3>`,
    `<ul>\n${metaList}\n<li><strong>${isEn ? 'Original Library Link' : 'Liên kết tra cứu thư viện'}:</strong> <a href="${esc(b.libraryUrl)}" target="_blank" rel="noopener noreferrer">${esc(b.libraryUrl)}</a></li>\n</ul>`,
    review ? `<h3>${isEn ? 'Editorial Review & Key Takeaways' : 'Đánh giá & Điểm nhấn nội dung'}</h3>\n<p>${esc(review)}</p>` : '',
    audience ? `<h3>${isEn ? 'Recommended Audience' : 'Độc giả phù hợp'}</h3>\n<p>${esc(audience)}</p>` : '',
    qs.length ? `<h3>${isEn ? 'Reflection & Discussion Prompts' : 'Câu hỏi gợi mở & Thảo luận'}</h3>\n<ul>\n${qs.map((q) => `<li>${esc(q)}</li>`).join('\n')}\n</ul>` : '',
  ].filter(Boolean).join('\n');
}

function apply() {
  const books = JSON.parse(fs.readFileSync(BOOKS_JSON, 'utf8'));
  const coversDir = path.join(ROOT, 'public', 'book-covers');
  const prodContentDir = path.join(ROOT, 'public', 'products-content');
  fs.mkdirSync(coversDir, { recursive: true });
  fs.mkdirSync(prodContentDir, { recursive: true });

  const catalogPath = path.join(ROOT, 'src', 'data', 'catalog.json');
  const catalogEnPath = path.join(ROOT, 'src', 'data', 'catalog.en.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const catalogEn = JSON.parse(fs.readFileSync(catalogEnPath, 'utf8'));

  let nextWpId = Math.max(...catalog.products.map((p) => Number(p.wp_id) || 0), 49023) + 1;

  for (const b of books) {
    const pick = b.coverPick?.best_index ? b.coverCandidates?.[b.coverPick.best_index - 1] : null;
    const srcRel = pick ? pick.file : b.restoredCover?.file;
    let coverUrl = b.libraryCover || null;
    if (srcRel) {
      const srcPath = path.join(OUT, 'covers', b.slug, srcRel);
      if (fs.existsSync(srcPath)) {
        const ext = path.extname(srcRel).toLowerCase() || '.jpg';
        const destName = `${b.slug}${ext}`;
        fs.copyFileSync(srcPath, path.join(coversDir, destName));
        coverUrl = `/book-covers/${destName}`;
      }
    }

    const htmlVi = buildBookHtml(b, 'vi');
    const htmlEn = buildBookHtml(b, 'en');
    fs.writeFileSync(path.join(prodContentDir, `${b.slug}.json`), JSON.stringify({ slug: b.slug, description_html: htmlVi }), 'utf8');
    fs.writeFileSync(path.join(prodContentDir, `${b.slug}.en.json`), JSON.stringify({ slug: b.slug, description_html: htmlEn }), 'utf8');

    const existingVi = catalog.products.find((p) => p.slug === b.slug);
    const wpId = existingVi ? existingVi.wp_id : nextWpId++;

    const viEntry = {
      wp_id: wpId,
      slug: b.slug,
      title: b.title + (b.subtitle ? ` : ${b.subtitle}` : ''),
      category_slug: CAT_SLUG,
      category_name: CAT_VI,
      unlock_type: 'points',
      points_cost: POINTS_COST,
      cover_image: coverUrl,
      external_url: b.libraryUrl,
      short_description: b.enriched?.short_description_vi || b.summary || b.title,
      description_html: '',
    };

    const enEntry = {
      wp_id: wpId,
      slug: b.slug,
      title: b.enriched?.title_en || b.title_en || (b.title + (b.subtitle ? ` : ${b.subtitle}` : '')),
      category_slug: CAT_SLUG,
      category_name: CAT_EN,
      unlock_type: 'points',
      points_cost: POINTS_COST,
      cover_image: coverUrl,
      external_url: b.libraryUrl,
      short_description: b.enriched?.short_description_en || b.title,
      description_html: '',
    };

    const idxVi = catalog.products.findIndex((p) => p.slug === b.slug);
    if (idxVi >= 0) catalog.products[idxVi] = viEntry;
    else catalog.products.unshift(viEntry);

    const idxEn = catalogEn.products.findIndex((p) => p.slug === b.slug);
    if (idxEn >= 0) catalogEn.products[idxEn] = enEntry;
    else catalogEn.products.unshift(enEntry);

    console.log(`+ [${wpId}] ${b.slug} -> ${coverUrl}`);
  }

  catalog.stats.products = catalog.products.length;
  catalogEn.stats.products = catalogEn.products.length;
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf8');
  fs.writeFileSync(catalogEnPath, JSON.stringify(catalogEn, null, 2), 'utf8');
  console.log(`Đã cập nhật catalog.json (${catalog.products.length}) & catalog.en.json (${catalogEn.products.length})`);
}

const stages = { ingest, images, enrich, restore, preview, apply };
if (!stages[stage]) { console.error(`Giai đoạn không hợp lệ: ${stage}`); process.exit(1); }
Promise.resolve(stages[stage]()).catch((e) => { console.error(e); process.exit(1); });
