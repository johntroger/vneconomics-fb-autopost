#!/usr/bin/env node
/**
 * SINH CÂU HỎI TRẮC NGHIỆM 4 ĐÁP ÁN SONG NGỮ (VI/EN) CHO TOÀN BỘ BÀI VIẾT
 * Đọc danh sách bài từ src/data/catalog.json + nội dung từ public/posts-content/<slug>.json.
 * Ghi ra:
 *   1. public/data/article-quizzes.json  (dùng cho PostDetailPage & PracticeArenaPage)
 *   2. exports/article_quizzes.sql       (dùng để cập nhật posts.quiz_json trên MySQL)
 *
 * Cách dùng:
 *   node scripts/generate-article-quizzes.mjs [--limit=250] [--concurrency=4] [--force]
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'catalog.json');
const CATALOG_EN_PATH = path.join(ROOT, 'src', 'data', 'catalog.en.json');
const POSTS_DIR = path.join(ROOT, 'public', 'posts-content');
const OUT_JSON_PATH = path.join(ROOT, 'public', 'posts-content', 'article-quizzes.json');
const OUT_SQL_PATH = path.join(ROOT, 'exports', 'article_quizzes.sql');

const argVal = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const hasFlag = (k) => process.argv.includes(`--${k}`);

const limit = Math.max(1, Number(argVal('limit') || 300));
const concurrency = Math.max(1, Math.min(8, Number(argVal('concurrency') || 4)));
const force = hasFlag('force');

const VN_CHAR_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

function resolveGeminiConfig() {
  let apiKey = (process.env.GEMINI_API_KEY || '').trim();
  let model = (process.env.GEMINI_MODEL || '').trim();
  if (!apiKey) {
    const cfgPath = path.join(ROOT, 'api', 'config.php');
    if (fs.existsSync(cfgPath)) {
      const raw = fs.readFileSync(cfgPath, 'utf8');
      const keyMatch = raw.match(/'api_key'\s*=>\s*'([^']+)'/);
      if (keyMatch && !keyMatch[1].startsWith('YOUR_')) {
        apiKey = keyMatch[1].trim();
      }
      const modelMatch = raw.match(/'model'\s*=>\s*'([^']+)'/);
      if (!model && modelMatch) {
        model = modelMatch[1].trim();
      }
    }
  }
  return {
    apiKey,
    models: Array.from(new Set([model || 'gemini-2.5-flash', 'gemini-2.5-flash', 'gemini-2.0-flash'].filter(Boolean))),
  };
}

function sqlEscape(val) {
  return `'${String(val).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/'/g, "\\'")}'`;
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function validateQuizObj(q) {
  if (!q || typeof q !== 'object') return false;
  for (const lang of ['vi', 'en']) {
    const item = q[lang];
    if (!item || typeof item !== 'object') return false;
    if (typeof item.prompt !== 'string' || item.prompt.trim().length < 10) return false;
    if (!Array.isArray(item.options) || item.options.length !== 4) return false;
    if (item.options.some((o) => typeof o !== 'string' || o.trim().length < 2)) return false;
    if (!Number.isInteger(item.correctIndex) || item.correctIndex < 0 || item.correctIndex > 3) return false;
    if (typeof item.explanation !== 'string' || item.explanation.trim().length < 10) return false;
    if (lang === 'en') {
      const combined = `${item.prompt} ${item.options.join(' ')} ${item.explanation}`;
      if (VN_CHAR_RE.test(combined)) return false;
    }
  }
  return true;
}

async function generateQuizForPost(post, titleEn, plainText, geminiCfg) {
  const prompt = `Bạn là biên tập viên kinh tế & công nghệ của VNEconomics.
Dựa trên bài viết sau, hãy tạo 1 câu hỏi trắc nghiệm tóm tắt cốt lõi bài viết (song ngữ Việt và Anh) để xác nhận người đọc đã hiểu ý chính của bài.

Quy tắc:
- Trả về JSON đúng schema:
{
  "vi": {
    "prompt": "Câu hỏi tiếng Việt ngắn gọn, rõ ràng",
    "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
    "correctIndex": 0,
    "explanation": "Giải thích ngắn 1-2 câu vì sao đáp án đúng",
    "diagnosticTag": "nham-lan-khai-niem"
  },
  "en": {
    "prompt": "Clear English question",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "1-2 sentence explanation",
    "diagnosticTag": "nham-lan-khai-niem"
  }
}
- diagnosticTag chỉ được chọn 1 trong 4 giá trị: "nham-lan-khai-niem", "bay-ky-thuat", "ngu-canh-vi-mo", "ao-giac-ai".
- Đáp án đúng phải nằm ở correctIndex (0..3), 3 đáp án còn lại sai nhưng hợp lý, không quá lộ liễu.
- Đổi vị trí đáp án đúng giữa các câu (đừng luôn đặt ở vị trí thứ hai) và viết bốn đáp án dài xấp xỉ nhau; đáp án đúng không được dài hơn hẳn các đáp án sai.
- Phần "en" phải hoàn toàn bằng tiếng Anh tự nhiên, không có bất kỳ ký tự tiếng Việt nào.

Tiêu đề VI: ${post.title}
Title EN: ${titleEn || post.title}
TL;DR: ${post.tldr_summary || post.excerpt || ''}
Nội dung tham khảo:
${plainText.slice(0, 4200)}`;

  let lastErr = '';
  for (const model of geminiCfg.models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiCfg.apiKey)}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        }),
      });
      if (!res.ok) {
        lastErr = `${model}: HTTP ${res.status}`;
        continue;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(rawText);
      if (validateQuizObj(parsed)) {
        return parsed;
      }
      lastErr = `${model}: invalid quiz schema`;
    } catch (e) {
      lastErr = `${model}: ${e.message}`;
    }
  }
  throw new Error(lastErr || 'Gemini generation failed');
}

async function main() {
  const geminiCfg = resolveGeminiConfig();
  if (!geminiCfg.apiKey) {
    throw new Error('Không tìm thấy GEMINI_API_KEY trong biến môi trường hoặc api/config.php');
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const catalogEn = fs.existsSync(CATALOG_EN_PATH) ? JSON.parse(fs.readFileSync(CATALOG_EN_PATH, 'utf8')) : { posts: [] };
  const enTitleMap = new Map((catalogEn.posts || []).map((p) => [p.slug, p.title]));

  const existingBank = fs.existsSync(OUT_JSON_PATH)
    ? JSON.parse(fs.readFileSync(OUT_JSON_PATH, 'utf8'))
    : { version: 1, items: [] };
  const bySlug = new Map((existingBank.items || []).map((it) => [it.slug, it]));

  const posts = (catalog.posts || []).filter((p) => p.post_type === 'post').slice(0, limit);
  const queue = posts.filter((p) => force || !bySlug.has(p.slug) || !validateQuizObj(bySlug.get(p.slug)?.quiz));

  console.log(`Tổng bài viết: ${posts.length} | Cần sinh câu hỏi: ${queue.length} | Concurrency: ${concurrency}`);

  let done = 0;
  let failed = 0;

  async function worker() {
    while (queue.length > 0) {
      const post = queue.shift();
      if (!post) break;
      const contentPath = path.join(POSTS_DIR, `${post.slug}.json`);
      let plainText = post.tldr_summary || post.excerpt || post.title;
      if (fs.existsSync(contentPath)) {
        try {
          const contentJson = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
          const stripped = stripHtml(contentJson.content_html || '');
          if (stripped.length > 80) plainText = stripped;
        } catch {
          // Fallback to summary
        }
      }
      try {
        const quiz = await generateQuizForPost(post, enTitleMap.get(post.slug), plainText, geminiCfg);
        bySlug.set(post.slug, {
          slug: post.slug,
          pillar_slug: post.pillar_slug,
          title: {
            vi: post.title,
            en: enTitleMap.get(post.slug) || post.title,
          },
          quiz,
        });
        done++;
        if (done % 10 === 0 || queue.length === 0) {
          console.log(`  ✓ Tiến độ: ${done} thành công, ${failed} lỗi (còn ${queue.length})`);
          // Save checkpoint incrementally
          fs.mkdirSync(path.dirname(OUT_JSON_PATH), { recursive: true });
          const snapshot = posts.map((p) => bySlug.get(p.slug)).filter(Boolean);
          fs.writeFileSync(
            OUT_JSON_PATH,
            JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items: snapshot }, null, 2),
          );
        }
      } catch (err) {
        failed++;
        console.warn(`  ✗ Lỗi ${post.slug}: ${err.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const finalItems = posts.map((p) => bySlug.get(p.slug)).filter(Boolean);
  fs.mkdirSync(path.dirname(OUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(
    OUT_JSON_PATH,
    JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items: finalItems }, null, 2),
  );

  // Also emit SQL file for MySQL posts.quiz_json update
  fs.mkdirSync(path.dirname(OUT_SQL_PATH), { recursive: true });
  const sqlLines = ['-- ARTICLE QUIZZES BATCH UPDATE', 'START TRANSACTION;'];
  for (const item of finalItems) {
    sqlLines.push(
      `UPDATE posts SET quiz_json = ${sqlEscape(JSON.stringify(item.quiz))} WHERE slug = ${sqlEscape(item.slug)};`,
    );
  }
  sqlLines.push('COMMIT;');
  fs.writeFileSync(OUT_SQL_PATH, sqlLines.join('\n'), 'utf8');

  console.log(`Hoàn tất! Đã lưu ${finalItems.length} câu hỏi vào ${OUT_JSON_PATH} và SQL vào ${OUT_SQL_PATH}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
