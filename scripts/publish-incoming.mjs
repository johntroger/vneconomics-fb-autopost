#!/usr/bin/env node
/**
 * Pipeline nhập bài từ content/incoming/<slug>/ (Ba ngôn ngữ bắt buộc: Việt – Anh – Trung Giản thể).
 *
 *   node scripts/publish-incoming.mjs --check                 Kiểm tra gói "ready" (mặc định)
 *   node scripts/publish-incoming.mjs --check --include-drafts  Kiểm tra cả bản nháp (để thử mẫu)
 *   node scripts/publish-incoming.mjs --apply [--emit-import=file.json]
 *        Ghi: public/posts-content/<slug>(.en|.zh).json, public/wp-content/uploads/YYYY/MM/*,
 *        cập nhật src/data/catalog(.en|.zh).json (upsert theo slug) và xuất payload nhập MySQL.
 *   Tuỳ chọn: --root=<thư mục gốc>  --slug=<chỉ một bài>
 *
 * Nguyên tắc tinh khiết ngôn ngữ:
 *   - vi: Tiếng Việt + được phép có thuật ngữ Tiếng Anh (cấm chữ Hán CJK)
 *   - en: Chỉ Tiếng Anh 100% (cấm tiếng Việt có dấu / đ, cấm chữ Hán CJK)
 *   - zh: Tiếng Trung Giản thể + được phép có thuật ngữ Tiếng Anh (cấm tiếng Việt có dấu / đ)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncAllIndexes } from './sync-all-indexes.mjs';

export const PILLARS = {
  'kinh-te-so': 1,
  'blockchain-tai-san-so': 2,
  'ai-cong-nghe': 3,
  'digital-marketing': 4,
  'nghien-cuu-khoa-hoc': 5,
  'tin-kinh-te-viet-nam': 6,
  'tin-tai-san-so': 7,
  'tin-tri-tue-nhan-tao': 8,
};
export const NEWS_CADENCES = ['daily', 'weekly', 'monthly', 'yearly'];
export const NEWS_FOCUS_TAGS = [
  'vi-mo-gdp',
  'tien-te-ngan-hang',
  'lam-phat-gia-ca',
  'thuong-mai-fdi',
  'tai-khoa-dau-tu-cong',
  'chung-khoan-bds',
  'doanh-nghiep-chinh-sach',
];
export const DIGITAL_ASSET_FOCUS_TAGS = [
  'thi-truong-btc-eth',
  'onchain-defi-layer1',
  'etf-dong-tien-to-chuc',
  'stablecoin-thanh-khoan',
  'phap-ly-tai-san-so',
  'rwa-tokenization',
  'cardano-he-sinh-thai',
];
export const AI_NEWS_FOCUS_TAGS = [
  'mo-hinh-nen-tang',
  'ai-agent-tu-dong-hoa',
  'ha-tang-chip-compute',
  'dau-tu-thi-truong-ai',
  'ai-doanh-nghiep-ung-dung',
  'ai-ma-nguon-mo-nghien-cuu',
  'phap-ly-an-toan-ai',
];
export const CHART_TYPES = [
  'line',
  'area',
  'bar',
  'grouped_bar',
  'stacked_bar',
  'combo',
  'horizontal_bar',
  'donut',
];
const PERIOD_KEY_RE = {
  daily: /^\d{4}-\d{2}-\d{2}$/,
  weekly: /^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/,
  monthly: /^\d{4}-(?:0[1-9]|1[0-2])$/,
  yearly: /^\d{4}$/,
};
const MIN_CHARTS_BY_CADENCE = { daily: 1, weekly: 2, monthly: 3, yearly: 4 };
export const REQUIRED_LANGS = ['vi', 'en', 'zh'];
const STATUSES = ['draft', 'ready', 'archived'];
const IMG_EXT = /\.(webp|jpe?g|png)$/i;
const MAX_IMG_BYTES = 600 * 1024;
const VN_RE = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const str = (v) => typeof v === 'string' && v.trim() !== '';

function trilingual(errors, obj, label, { max = 0, min = 1 } = {}) {
  if (!isObj(obj)) return void errors.push(`${label} phải là object {vi, en, zh}`);
  for (const l of REQUIRED_LANGS) {
    const v = obj[l];
    const effMin = l === 'zh' ? Math.max(3, Math.floor(min * 0.35)) : min;
    if (!str(v)) errors.push(`${label}.${l} bắt buộc (chuỗi không rỗng)`);
    else {
      if (v.length < effMin) errors.push(`${label}.${l} quá ngắn (< ${effMin} ký tự)`);
      if (max && v.length > max) errors.push(`${label}.${l} quá dài (${v.length} > ${max} ký tự)`);
    }
  }
  if (str(obj.vi) && CJK_RE.test(obj.vi)) errors.push(`${label}.vi chứa ký tự tiếng Trung (CJK)`);
  if (str(obj.en)) {
    if (VN_RE.test(obj.en)) errors.push(`${label}.en chứa ký tự tiếng Việt`);
    if (CJK_RE.test(obj.en)) errors.push(`${label}.en chứa ký tự tiếng Trung (CJK)`);
  }
  if (str(obj.zh)) {
    if (VN_RE.test(obj.zh)) errors.push(`${label}.zh chứa ký tự tiếng Việt`);
    if (!CJK_RE.test(obj.zh)) errors.push(`${label}.zh phải có chữ Hán Giản thể`);
  }
}

function validateHtml(html, label, errors) {
  if (/<\s*(script|iframe|style|object|embed)\b/i.test(html)) errors.push(`${label}: cấm thẻ script/iframe/style/object/embed`);
  if (/\son[a-z]+\s*=/i.test(html)) errors.push(`${label}: cấm thuộc tính sự kiện on*=`);
  if (/\sstyle\s*=/i.test(html)) errors.push(`${label}: cấm style inline`);
  if (/javascript:/i.test(html)) errors.push(`${label}: cấm javascript: URL`);
  if (/<\s*h1\b/i.test(html)) errors.push(`${label}: không dùng <h1> trong thân bài (tiêu đề đã là H1)`);
  if (!/<p[\s>]/i.test(html)) errors.push(`${label}: thiếu đoạn <p>`);
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\salt\s*=\s*"[^"]+"/i.test(m[0])) errors.push(`${label}: <img> thiếu alt`);
    const src = /\ssrc\s*=\s*"([^"]*)"/i.exec(m[0])?.[1] ?? '';
    if (!/^images\/[^/]+$/.test(src)) errors.push(`${label}: <img src="${src}"> phải dạng images/<tên-file>`);
  }
  for (const m of html.matchAll(/<a\b[^>]*\shref\s*=\s*"([^"]*)"/gi)) {
    if (!/^(https:\/\/|\/|#|mailto:)/i.test(m[1])) errors.push(`${label}: liên kết không hợp lệ "${m[1]}" (dùng https://)`);
  }
}

function imageRefs(html) {
  return [...html.matchAll(/<img\b[^>]*\ssrc\s*=\s*"images\/([^"/]+)"/gi)].map((m) => m[1]);
}

function chartRefs(html) {
  return [...html.matchAll(/<figure\b[^>]*\bdata-vne-chart\s*=\s*"([^"]+)"[^>]*>/gi)].map((m) => m[1]);
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function localizeChart(chart, lang) {
  return {
    id: chart.id,
    type: chart.type,
    title: chart.title[lang],
    subtitle: chart.subtitle ? chart.subtitle[lang] : undefined,
    unit: chart.unit[lang],
    x_labels: chart.x_labels[lang],
    series: chart.series.map((s) => ({
      name: s.name[lang],
      style: s.style,
      axis: s.axis,
      values: s.values,
    })),
    reference_line: chart.reference_line
      ? { value: chart.reference_line.value, label: chart.reference_line.label[lang] }
      : undefined,
    source: chart.source[lang],
    as_of: chart.as_of,
  };
}

function localizeNewsMeta(nm, lang) {
  if (!nm) return undefined;
  return {
    cadence: nm.cadence,
    period_key: nm.period_key,
    period_range: nm.period_range,
    focus_tags: nm.focus_tags,
    kpi_strip: (nm.kpi_strip || []).map((k) => ({
      label: k.label[lang],
      value: k.value,
      change: typeof k.change === 'object' && k.change ? k.change[lang] : k.change,
      trend: k.trend || 'neutral',
    })),
  };
}

function buildChartFallbackInnerHtml(chart) {
  const headers = ['<th>' + escapeHtml(chart.unit || '') + '</th>', ...chart.x_labels.map((l) => `<th>${escapeHtml(l)}</th>`)].join('');
  const rows = chart.series
    .map((s) => {
      const cells = s.values.map((v) => `<td>${v === null || v === undefined ? '—' : escapeHtml(v)}</td>`).join('');
      return `<tr><th scope="row">${escapeHtml(s.name)}</th>${cells}</tr>`;
    })
    .join('');
  const srcLabel = escapeHtml(chart.source || '');
  return `<figcaption><strong>${escapeHtml(chart.title)}</strong>${srcLabel ? ` (${srcLabel})` : ''}</figcaption><table class="vne-chart-data"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
}

function injectChartFallbacks(html, charts, lang) {
  if (!Array.isArray(charts) || charts.length === 0) return html;
  const byId = new Map(charts.map((c) => [c.id, localizeChart(c, lang)]));
  return html.replace(
    /<figure\b([^>]*\bdata-vne-chart\s*=\s*"([^"]+)"[^>]*)>([\s\S]*?)<\/figure>/gi,
    (full, attrs, id) => {
      const c = byId.get(id);
      if (!c) return full;
      return `<figure${attrs}>${buildChartFallbackInnerHtml(c)}</figure>`;
    },
  );
}

function checkPurity(errors, text, lang, label) {
  if (lang === 'vi' && CJK_RE.test(text)) errors.push(`${label} chứa ký tự tiếng Trung (CJK)`);
  if (lang === 'en') {
    if (VN_RE.test(text)) errors.push(`${label} chứa ký tự tiếng Việt`);
    if (CJK_RE.test(text)) errors.push(`${label} chứa ký tự tiếng Trung (CJK)`);
  }
  if (lang === 'zh') {
    if (VN_RE.test(text)) errors.push(`${label} chứa ký tự tiếng Việt`);
    if (!CJK_RE.test(text)) errors.push(`${label} phải có chữ Hán Giản thể`);
  }
}

function ym(publishedAt) {
  return publishedAt.slice(0, 7).replace('-', '/');
}

function dbDate(publishedAt) {
  return publishedAt.slice(0, 19).replace('T', ' ');
}

/** Đọc & kiểm tra một gói. Trả {errors, warnings, pkg}. */
export function loadPackage(dir, folderName) {
  const errors = [];
  const warnings = [];
  const read = (f) => {
    const p = path.join(dir, f);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  };
  const rawMeta = read('meta.json');
  if (rawMeta === null) return { errors: ['thiếu meta.json'], warnings, pkg: null };
  let meta;
  try {
    meta = JSON.parse(rawMeta);
  } catch (e) {
    return { errors: [`meta.json không phải JSON hợp lệ: ${e.message}`], warnings, pkg: null };
  }

  if (meta.schema_version !== 1) errors.push('schema_version phải là 1');
  if (!STATUSES.includes(meta.status)) errors.push(`status phải thuộc ${STATUSES.join('|')}`);
  if (!str(meta.slug) || !SLUG_RE.test(meta.slug)) errors.push('slug phải là chữ thường, số, gạch ngang');
  else if (meta.slug !== folderName) errors.push(`slug "${meta.slug}" phải trùng tên thư mục "${folderName}"`);
  if (!(meta.pillar_slug in PILLARS)) errors.push(`pillar_slug phải thuộc: ${Object.keys(PILLARS).join(', ')}`);
  if (!str(meta.published_at) || !DATE_RE.test(meta.published_at)) errors.push('published_at phải dạng ISO 8601 có múi giờ, vd 2026-11-28T08:00:00+07:00');
  if (!Number.isInteger(meta.reading_minutes) || meta.reading_minutes < 1 || meta.reading_minutes > 60) errors.push('reading_minutes phải là số nguyên 1–60');
  if (meta.allow_overwrite_legacy !== undefined && typeof meta.allow_overwrite_legacy !== 'boolean') errors.push('allow_overwrite_legacy phải là boolean');

  trilingual(errors, meta.title, 'title', { max: 110, min: 10 });
  trilingual(errors, meta.excerpt, 'excerpt', { max: 320, min: 40 });
  trilingual(errors, meta.tldr, 'tldr', { max: 500, min: 40 });
  if (!isObj(meta.seo)) errors.push('seo phải là object {title:{vi,en,zh}, description:{vi,en,zh}}');
  else {
    trilingual(errors, meta.seo.title, 'seo.title', { max: 70, min: 10 });
    trilingual(errors, meta.seo.description, 'seo.description', { max: 170, min: 50 });
  }

  // Ảnh
  const slug = str(meta.slug) ? meta.slug : folderName;
  const nameRe = new RegExp(`^${slug.replace(/[-]/g, '\\-')}-[a-z0-9][a-z0-9-]*\\.(webp|jpe?g|png)$`);
  const imgs = [];
  if (!isObj(meta.featured_image)) errors.push('featured_image phải là object {file, alt:{vi,en,zh}, caption:{vi,en,zh}}');
  else imgs.push({ ...meta.featured_image, _label: 'featured_image', featured: true });
  if (meta.images !== undefined && !Array.isArray(meta.images)) errors.push('images phải là mảng');
  (meta.images || []).forEach((im, i) => imgs.push({ ...im, _label: `images[${i}]` }));
  const seen = new Set();
  for (const im of imgs) {
    const l = im._label;
    if (!str(im.file)) {
      errors.push(`${l}.file bắt buộc`);
      continue;
    }
    if (seen.has(im.file)) errors.push(`${l}.file trùng "${im.file}"`);
    seen.add(im.file);
    if (!nameRe.test(im.file)) errors.push(`${l}.file "${im.file}" phải bắt đầu bằng "${slug}-" và đuôi webp/jpg/png, chữ thường`);
    const fp = path.join(dir, 'images', im.file);
    if (!fs.existsSync(fp)) errors.push(`${l}: không thấy images/${im.file}`);
    else if (fs.statSync(fp).size > MAX_IMG_BYTES) errors.push(`${l}: images/${im.file} > ${MAX_IMG_BYTES / 1024} KB`);
    trilingual(errors, im.alt, `${l}.alt`, { max: 200, min: 8 });
    trilingual(errors, im.caption, `${l}.caption`, { max: 240, min: 5 });
  }
  const imagesDir = path.join(dir, 'images');
  if (fs.existsSync(imagesDir)) {
    for (const f of fs.readdirSync(imagesDir)) {
      if (IMG_EXT.test(f) && !seen.has(f)) warnings.push(`images/${f} không khai báo trong meta (sẽ bị bỏ qua)`);
    }
  }

  // FAQ & citations
  const fq = meta.faq;
  if (fq !== undefined) {
    if (!isObj(fq)) errors.push('faq phải là {vi:[{q,a}], en:[{q,a}], zh:[{q,a}]}');
    else {
      for (const l of REQUIRED_LANGS) {
        if (!Array.isArray(fq[l])) errors.push(`faq.${l} phải là mảng`);
        else fq[l].forEach((it, i) => {
          const text = `${it?.q ?? ''} ${it?.a ?? ''}`;
          if (!str(it?.q) || !str(it?.a)) errors.push(`faq.${l}[${i}] cần q và a`);
          else if (l === 'vi' && CJK_RE.test(text)) errors.push(`faq.vi[${i}] chứa ký tự tiếng Trung (CJK)`);
          else if (l === 'en' && (VN_RE.test(text) || CJK_RE.test(text))) errors.push(`faq.en[${i}] vi phạm nguyên tắc chỉ Tiếng Anh`);
          else if (l === 'zh' && VN_RE.test(text)) errors.push(`faq.zh[${i}] chứa ký tự tiếng Việt`);
        });
      }
      if (Array.isArray(fq.vi) && Array.isArray(fq.en) && fq.vi.length !== fq.en.length) errors.push('faq.vi và faq.en phải cùng số câu');
      if (Array.isArray(fq.vi) && Array.isArray(fq.zh) && fq.vi.length !== fq.zh.length) errors.push('faq.vi và faq.zh phải cùng số câu');
    }
  }
  const ci = meta.citations;
  if (!isObj(ci)) errors.push('citations phải là {vi:[...], en:[...], zh:[...]} (ít nhất 1 nguồn mỗi ngôn ngữ)');
  else {
    for (const l of REQUIRED_LANGS) {
      if (!Array.isArray(ci[l]) || ci[l].length < 1) errors.push(`citations.${l} cần ≥ 1 nguồn`);
      else ci[l].forEach((c, i) => {
        const lb = `citations.${l}[${i}]`;
        const text = `${c?.title ?? ''}${c?.publisher ?? ''}`;
        if (!str(c?.title)) errors.push(`${lb}.title bắt buộc`);
        if (!str(c?.publisher)) errors.push(`${lb}.publisher bắt buộc`);
        if (!str(c?.url) || !/^https:\/\/\S+$/.test(c.url)) errors.push(`${lb}.url phải là https://...`);
        if (!str(c?.accessed_at) || !/^\d{4}-\d{2}-\d{2}$/.test(c.accessed_at)) errors.push(`${lb}.accessed_at phải YYYY-MM-DD`);
        if (c?.published_at !== undefined && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(c.published_at)) errors.push(`${lb}.published_at phải YYYY[-MM[-DD]]`);
        if (l === 'en' && (VN_RE.test(text) || CJK_RE.test(text))) warnings.push(`${lb} chứa ký tự ngoài Tiếng Anh`);
        if (l === 'zh' && VN_RE.test(text)) errors.push(`${lb} chứa ký tự tiếng Việt`);
      });
    }
    if (Array.isArray(ci.vi) && Array.isArray(ci.en) && ci.vi.length !== ci.en.length) errors.push('citations.vi và citations.en phải cùng số nguồn');
    if (Array.isArray(ci.vi) && Array.isArray(ci.zh) && ci.vi.length !== ci.zh.length) errors.push('citations.vi và citations.zh phải cùng số nguồn');
  }

  // Quiz (bắt buộc trong meta.json cho cả 3 ngôn ngữ để dùng cho Read-to-Earn & Arena)
  const qz = meta.quiz;
  const VALID_QUIZ_TAGS = ['nham-lan-khai-niem', 'bay-ky-thuat', 'ngu-canh-vi-mo', 'ao-giac-ai'];
  if (!isObj(qz)) errors.push('quiz bắt buộc và phải là object {vi:{...}, en:{...}, zh:{...}}');
  else {
    for (const l of REQUIRED_LANGS) {
      const ql = qz[l];
      const lb = `quiz.${l}`;
      if (!isObj(ql)) {
        errors.push(`${lb} phải là object`);
        continue;
      }
      if (!str(ql.prompt)) errors.push(`${lb}.prompt bắt buộc`);
      if (!Array.isArray(ql.options) || ql.options.length !== 4 || ql.options.some((o) => !str(o))) {
        errors.push(`${lb}.options phải là mảng đúng 4 đáp án không rỗng`);
      }
      if (!Number.isInteger(ql.correctIndex) || ql.correctIndex < 0 || ql.correctIndex > 3) {
        errors.push(`${lb}.correctIndex phải là số nguyên 0–3`);
      }
      if (!str(ql.explanation)) errors.push(`${lb}.explanation bắt buộc`);
      if (ql.diagnosticTag !== undefined && !VALID_QUIZ_TAGS.includes(ql.diagnosticTag)) {
        errors.push(`${lb}.diagnosticTag phải thuộc: ${VALID_QUIZ_TAGS.join(', ')}`);
      }
      const allQuizText = `${ql.prompt ?? ''} ${(ql.options || []).join(' ')} ${ql.explanation ?? ''}`;
      if (l === 'vi' && CJK_RE.test(allQuizText)) errors.push('quiz.vi chứa ký tự tiếng Trung (CJK)');
      if (l === 'en') {
        if (VN_RE.test(allQuizText)) errors.push('quiz.en chứa ký tự tiếng Việt');
        if (CJK_RE.test(allQuizText)) errors.push('quiz.en chứa ký tự tiếng Trung (CJK)');
      }
      if (l === 'zh') {
        if (VN_RE.test(allQuizText)) errors.push('quiz.zh chứa ký tự tiếng Việt');
        if (!CJK_RE.test(allQuizText)) errors.push('quiz.zh phải có chữ Hán Giản thể');
      }
    }
  }

  // Thân bài (bắt buộc đủ 3 bản: body.vi.html, body.en.html, body.zh.html)
  const bodyVi = read('body.vi.html');
  const bodyEn = read('body.en.html');
  const bodyZh = read('body.zh.html');
  if (bodyVi === null) errors.push('thiếu body.vi.html');
  if (bodyEn === null) errors.push('thiếu body.en.html');
  if (bodyZh === null) errors.push('thiếu body.zh.html');
  for (const [l, b] of [['vi', bodyVi], ['en', bodyEn], ['zh', bodyZh]]) {
    if (b === null) continue;
    validateHtml(b, `body.${l}.html`, errors);
    const plain = b.replace(/<[^>]+>/g, ' ').trim();
    if (l === 'zh') {
      if (plain.length < 180) warnings.push('body.zh.html dưới 180 ký tự');
    } else if (plain.split(/\s+/).length < 150) {
      warnings.push(`body.${l}.html dưới 150 từ`);
    }
    for (const f of imageRefs(b)) if (!seen.has(f)) errors.push(`body.${l}.html tham chiếu images/${f} chưa khai báo trong meta`);
  }
  if (bodyVi !== null && CJK_RE.test(bodyVi)) errors.push('body.vi.html chứa ký tự tiếng Trung (CJK)');
  if (bodyEn !== null) {
    if (VN_RE.test(bodyEn)) errors.push('body.en.html chứa ký tự tiếng Việt');
    if (CJK_RE.test(bodyEn)) errors.push('body.en.html chứa ký tự tiếng Trung (CJK)');
  }
  if (bodyZh !== null) {
    if (VN_RE.test(bodyZh)) errors.push('body.zh.html chứa ký tự tiếng Việt');
    if (!CJK_RE.test(bodyZh)) errors.push('body.zh.html phải có chữ Hán Giản thể');
  }
  if (bodyVi && bodyEn && imageRefs(bodyVi).sort().join() !== imageRefs(bodyEn).sort().join()) warnings.push('body.vi và body.en dùng bộ ảnh khác nhau');
  if (bodyVi && bodyZh && imageRefs(bodyVi).sort().join() !== imageRefs(bodyZh).sort().join()) warnings.push('body.vi và body.zh dùng bộ ảnh khác nhau');

  // Kiểm tra chuyên mục bản tin định kỳ (Tin tức Kinh tế Việt Nam, Bản tin Tài sản số & Bản tin Trí tuệ nhân tạo)
  const isVnNews = meta.pillar_slug === 'tin-kinh-te-viet-nam';
  const isDigitalAssetNews = meta.pillar_slug === 'tin-tai-san-so';
  const isAiNews = meta.pillar_slug === 'tin-tri-tue-nhan-tao';
  if (isVnNews || isDigitalAssetNews || isAiNews) {
    const allowedFocusTags = isDigitalAssetNews
      ? DIGITAL_ASSET_FOCUS_TAGS
      : isAiNews
        ? AI_NEWS_FOCUS_TAGS
        : NEWS_FOCUS_TAGS;
    const nm = meta.news_meta;
    if (!isObj(nm)) {
      errors.push(`${meta.pillar_slug} bắt buộc có object news_meta`);
    } else {
      if (!NEWS_CADENCES.includes(nm.cadence)) {
        errors.push(`news_meta.cadence phải thuộc: ${NEWS_CADENCES.join(', ')}`);
      } else if (!str(nm.period_key) || !PERIOD_KEY_RE[nm.cadence].test(nm.period_key)) {
        errors.push(`news_meta.period_key "${nm.period_key ?? ''}" không khớp định dạng của chu kỳ ${nm.cadence}`);
      }
      if (!isObj(nm.period_range) || !/^\d{4}-\d{2}-\d{2}$/.test(nm.period_range.from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(nm.period_range.to || '')) {
        errors.push('news_meta.period_range phải có from và to dạng YYYY-MM-DD');
      } else if (nm.period_range.from > nm.period_range.to) {
        errors.push('news_meta.period_range.from không được lớn hơn to');
      }
      if (!Array.isArray(nm.focus_tags) || nm.focus_tags.length < 1 || nm.focus_tags.length > 4) {
        errors.push(`news_meta.focus_tags phải là mảng 1–4 nhãn thuộc chuyên mục ${meta.pillar_slug}`);
      } else {
        for (const t of nm.focus_tags) {
          if (!allowedFocusTags.includes(t)) errors.push(`news_meta.focus_tags chứa nhãn không hợp lệ cho ${meta.pillar_slug}: "${t}"`);
        }
      }
      if (!Array.isArray(nm.kpi_strip) || nm.kpi_strip.length < 2 || nm.kpi_strip.length > 6) {
        errors.push('news_meta.kpi_strip phải có 2–6 chỉ số KPI');
      } else {
        nm.kpi_strip.forEach((k, idx) => {
          const lb = `news_meta.kpi_strip[${idx}]`;
          if (!isObj(k)) return void errors.push(`${lb} phải là object`);
          trilingual(errors, k.label, `${lb}.label`, { max: 50, min: 2 });
          if (!str(k.value)) errors.push(`${lb}.value bắt buộc`);
          if (k.change !== undefined) {
            if (isObj(k.change)) trilingual(errors, k.change, `${lb}.change`, { max: 40, min: 1 });
            else if (!str(k.change)) errors.push(`${lb}.change phải là chuỗi hoặc {vi,en,zh}`);
          }
          if (k.trend !== undefined && !['up', 'down', 'neutral'].includes(k.trend)) {
            errors.push(`${lb}.trend phải là up|down|neutral`);
          }
        });
      }
    }

    const charts = meta.charts;
    const minCharts = MIN_CHARTS_BY_CADENCE[nm?.cadence] ?? 1;
    if (!Array.isArray(charts) || charts.length < minCharts) {
      errors.push(`charts phải là mảng tối thiểu ${minCharts} biểu đồ cho chu kỳ ${nm?.cadence ?? meta.pillar_slug}`);
    } else {
      const chartIds = new Set();
      charts.forEach((ch, ciIdx) => {
        const lb = `charts[${ciIdx}]`;
        if (!isObj(ch)) return void errors.push(`${lb} phải là object`);
        if (!str(ch.id) || !SLUG_RE.test(ch.id)) errors.push(`${lb}.id phải là chữ thường, số, gạch ngang`);
        else if (chartIds.has(ch.id)) errors.push(`${lb}.id bị trùng "${ch.id}"`);
        else chartIds.add(ch.id);

        if (!CHART_TYPES.includes(ch.type)) errors.push(`${lb}.type phải thuộc: ${CHART_TYPES.join(', ')}`);
        trilingual(errors, ch.title, `${lb}.title`, { max: 140, min: 6 });
        if (ch.subtitle !== undefined) trilingual(errors, ch.subtitle, `${lb}.subtitle`, { max: 220, min: 4 });
        trilingual(errors, ch.unit, `${lb}.unit`, { max: 30, min: 1 });
        trilingual(errors, ch.source, `${lb}.source`, { max: 160, min: 3 });
        if (!str(ch.as_of) || !/^\d{4}-\d{2}-\d{2}$/.test(ch.as_of)) errors.push(`${lb}.as_of phải dạng YYYY-MM-DD`);

        let xLen = 0;
        if (!isObj(ch.x_labels)) {
          errors.push(`${lb}.x_labels phải là {vi:[], en:[], zh:[]}`);
        } else {
          for (const l of REQUIRED_LANGS) {
            if (!Array.isArray(ch.x_labels[l]) || ch.x_labels[l].length < 2) {
              errors.push(`${lb}.x_labels.${l} phải có ít nhất 2 nhãn`);
            } else {
              ch.x_labels[l].forEach((lbl, li) => {
                if (!str(lbl)) errors.push(`${lb}.x_labels.${l}[${li}] không được rỗng`);
                else checkPurity(errors, lbl, l, `${lb}.x_labels.${l}[${li}]`);
              });
            }
          }
          if (Array.isArray(ch.x_labels.vi)) {
            xLen = ch.x_labels.vi.length;
            if (Array.isArray(ch.x_labels.en) && ch.x_labels.en.length !== xLen) errors.push(`${lb}.x_labels.en phải cùng số lượng nhãn với vi`);
            if (Array.isArray(ch.x_labels.zh) && ch.x_labels.zh.length !== xLen) errors.push(`${lb}.x_labels.zh phải cùng số lượng nhãn với vi`);
          }
        }

        if (!Array.isArray(ch.series) || ch.series.length < 1) {
          errors.push(`${lb}.series phải có ít nhất 1 chuỗi dữ liệu`);
        } else {
          ch.series.forEach((sr, si) => {
            const slb = `${lb}.series[${si}]`;
            if (!isObj(sr)) return void errors.push(`${slb} phải là object`);
            trilingual(errors, sr.name, `${slb}.name`, { max: 60, min: 1 });
            if (sr.style !== undefined && !['bar', 'line'].includes(sr.style)) errors.push(`${slb}.style phải là bar|line`);
            if (sr.axis !== undefined && !['left', 'right'].includes(sr.axis)) errors.push(`${slb}.axis phải là left|right`);
            if (!Array.isArray(sr.values) || (xLen > 0 && sr.values.length !== xLen)) {
              errors.push(`${slb}.values phải có độ dài khớp x_labels (${xLen})`);
            } else {
              sr.values.forEach((v, vi) => {
                if (v !== null && (typeof v !== 'number' || !Number.isFinite(v))) {
                  errors.push(`${slb}.values[${vi}] phải là number hợp lệ hoặc null`);
                }
              });
            }
          });
        }

        if (ch.reference_line !== undefined) {
          if (!isObj(ch.reference_line) || typeof ch.reference_line.value !== 'number' || !Number.isFinite(ch.reference_line.value)) {
            errors.push(`${lb}.reference_line.value phải là number hợp lệ`);
          }
          trilingual(errors, ch.reference_line?.label, `${lb}.reference_line.label`, { max: 60, min: 2 });
        }
      });

      for (const [l, b] of [['vi', bodyVi], ['en', bodyEn], ['zh', bodyZh]]) {
        if (!b) continue;
        const refs = chartRefs(b);
        for (const r of refs) {
          if (!chartIds.has(r)) errors.push(`body.${l}.html tham chiếu data-vne-chart="${r}" chưa khai báo trong meta.charts`);
        }
        for (const id of chartIds) {
          if (!refs.includes(id)) errors.push(`body.${l}.html thiếu thẻ <figure data-vne-chart="${id}"></figure>`);
        }
      }
    }
  }

  return { errors, warnings, pkg: errors.length ? null : { meta, bodyVi, bodyEn, bodyZh, dir } };
}

function rewriteImages(html, prefix) {
  return html.replace(/(<img\b[^>]*\ssrc\s*=\s*")images\/([^"/]+)(")/gi, `$1${prefix}/$2$3`);
}

export function main(argv) {
  const arg = (k) => argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');
  const flag = (k) => argv.includes(`--${k}`);
  const ROOT = path.resolve(arg('root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const apply = flag('apply');
  const includeDrafts = flag('include-drafts');
  const only = arg('slug');
  const incoming = path.join(ROOT, 'content', 'incoming');
  const log = (...a) => console.log(...a);
  let failed = 0;

  if (!fs.existsSync(incoming)) {
    log('Không có content/incoming — bỏ qua.');
    return 0;
  }
  const folders = fs.readdirSync(incoming, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && (!only || d.name === only))
    .map((d) => d.name);

  const catPath = path.join(ROOT, 'src', 'data', 'catalog.json');
  const catEnPath = path.join(ROOT, 'src', 'data', 'catalog.en.json');
  const catZhPath = path.join(ROOT, 'src', 'data', 'catalog.zh.json');
  const cat = fs.existsSync(catPath) ? JSON.parse(fs.readFileSync(catPath, 'utf8')) : { posts: [] };
  const catEn = fs.existsSync(catEnPath) ? JSON.parse(fs.readFileSync(catEnPath, 'utf8')) : { posts: [] };
  const catZh = fs.existsSync(catZhPath) ? JSON.parse(fs.readFileSync(catZhPath, 'utf8')) : { posts: [] };

  const ready = [];
  const slugs = new Set();
  const seenPeriods = new Map();
  for (const f of folders) {
    const dir = path.join(incoming, f);
    const { errors, warnings, pkg } = loadPackage(dir, f);
    const status = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')).status; } catch { return '?'; } })();
    const relevant = status === 'ready' || (includeDrafts && status === 'draft');
    if (!relevant) {
      log(`- ${f}: bỏ qua (status=${status})`);
      continue;
    }
    if (slugs.has(f)) errors.push('slug trùng');
    slugs.add(f);
    if ((pkg?.meta?.pillar_slug === 'tin-kinh-te-viet-nam' || pkg?.meta?.pillar_slug === 'tin-tai-san-so' || pkg?.meta?.pillar_slug === 'tin-tri-tue-nhan-tao') && pkg.meta.news_meta && status === 'ready') {
      const pKey = `${pkg.meta.pillar_slug}:${pkg.meta.news_meta.cadence}:${pkg.meta.news_meta.period_key}`;
      if (seenPeriods.has(pKey)) {
        errors.push(`kỳ ${pKey} bị trùng với gói ${seenPeriods.get(pKey)} (quy tắc 1 kỳ – 1 bài chuẩn)`);
      } else {
        seenPeriods.set(pKey, f);
      }
    }
    const existing = cat.posts.find((p) => p.slug === f);
    if (pkg && existing && existing.source !== 'incoming' && !pkg.meta.allow_overwrite_legacy) {
      errors.push('slug trùng bài cũ trong catalog; đặt allow_overwrite_legacy:true nếu thực sự muốn ghi đè');
    }
    warnings.forEach((w) => log(`  ⚠ ${f}: ${w}`));
    if (errors.length) {
      failed++;
      log(`✗ ${f}`);
      errors.forEach((e) => log(`    - ${e}`));
    } else {
      log(`✓ ${f} (${status})`);
      if (status === 'ready') ready.push(pkg);
    }
  }

  if (failed) {
    log(`\n${failed} gói lỗi — dừng.`);
    return 1;
  }
  if (!apply) {
    log(`\nKiểm tra xong: ${ready.length} bài ready hợp lệ. (Dùng --apply để xuất bản vào bản build.)`);
    return 0;
  }

  const importPosts = [];
  const pc = path.join(ROOT, 'public', 'posts-content');
  fs.mkdirSync(pc, { recursive: true });
  for (const { meta, bodyVi, bodyEn, bodyZh, dir } of ready) {
    const prefix = `/wp-content/uploads/${ym(meta.published_at)}`;
    const upDir = path.join(ROOT, 'public', prefix);
    fs.mkdirSync(upDir, { recursive: true });
    const all = [meta.featured_image, ...(meta.images || [])];
    for (const im of all) fs.copyFileSync(path.join(dir, 'images', im.file), path.join(upDir, im.file));

    const htmlVi = injectChartFallbacks(rewriteImages(bodyVi, prefix), meta.charts, 'vi');
    const htmlEn = injectChartFallbacks(rewriteImages(bodyEn, prefix), meta.charts, 'en');
    const htmlZh = injectChartFallbacks(rewriteImages(bodyZh, prefix), meta.charts, 'zh');
    const feat = `${prefix}/${meta.featured_image.file}`;
    const chartsVi = Array.isArray(meta.charts) ? meta.charts.map((c) => localizeChart(c, 'vi')) : null;
    const chartsEn = Array.isArray(meta.charts) ? meta.charts.map((c) => localizeChart(c, 'en')) : null;
    const chartsZh = Array.isArray(meta.charts) ? meta.charts.map((c) => localizeChart(c, 'zh')) : null;
    const newsMetaVi = localizeNewsMeta(meta.news_meta, 'vi');
    const newsMetaEn = localizeNewsMeta(meta.news_meta, 'en');
    const newsMetaZh = localizeNewsMeta(meta.news_meta, 'zh');
    fs.writeFileSync(path.join(pc, `${meta.slug}.json`), JSON.stringify({ slug: meta.slug, title: meta.title.vi, tldr_summary: meta.tldr.vi, content_html: htmlVi, faq_json: meta.faq?.vi ?? null, citations_json: meta.citations.vi, quiz_json: meta.quiz ?? null, news_meta: newsMetaVi ?? null, charts: chartsVi }));
    fs.writeFileSync(path.join(pc, `${meta.slug}.en.json`), JSON.stringify({ slug: meta.slug, title: meta.title.en, tldr_summary: meta.tldr.en, content_html: htmlEn, faq_json: meta.faq?.en ?? null, citations_json: meta.citations.en, quiz_json: meta.quiz ?? null, news_meta: newsMetaEn ?? null, charts: chartsEn }));
    fs.writeFileSync(path.join(pc, `${meta.slug}.zh.json`), JSON.stringify({ slug: meta.slug, title: meta.title.zh, tldr_summary: meta.tldr.zh, content_html: htmlZh, faq_json: meta.faq?.zh ?? null, citations_json: meta.citations.zh, quiz_json: meta.quiz ?? null, news_meta: newsMetaZh ?? null, charts: chartsZh }));

    // Đồng bộ câu hỏi vào public/posts-content/article-quizzes.json nếu bài có quiz
    if (meta.quiz) {
      const quizBankPath = path.join(ROOT, 'public', 'posts-content', 'article-quizzes.json');
      fs.mkdirSync(path.dirname(quizBankPath), { recursive: true });
      const bank = fs.existsSync(quizBankPath) ? JSON.parse(fs.readFileSync(quizBankPath, 'utf8')) : { version: 1, items: [] };
      const items = Array.isArray(bank.items) ? bank.items : [];
      const idx = items.findIndex((it) => it.slug === meta.slug);
      const quizItem = {
        slug: meta.slug,
        pillar_slug: meta.pillar_slug,
        title: meta.title,
        quiz: meta.quiz,
      };
      if (idx >= 0) items[idx] = quizItem;
      else items.unshift(quizItem);
      fs.writeFileSync(quizBankPath, JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items }, null, 2));
    }

    // wp_id giả ổn định (>= 9_000_000) cho khoá React/catalog
    let h = 0;
    for (const c of meta.slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const base = {
      wp_id: 9_000_000 + (h % 900_000),
      post_type: 'post',
      slug: meta.slug,
      pillar_slug: meta.pillar_slug,
      pillar_id: PILLARS[meta.pillar_slug],
      featured_image: feat,
      reading_minutes: meta.reading_minutes,
      published_at: dbDate(meta.published_at),
      tag_ids: [],
      legacy_categories: [],
      source: 'incoming',
    };
    const chartCount = Array.isArray(meta.charts) ? meta.charts.length : 0;
    const entryVi = { ...base, title: meta.title.vi, tldr_summary: meta.tldr.vi, excerpt: meta.excerpt.vi, author_name: 'Ban Biên Tập VNEconomics', seo_title: meta.seo.title.vi, seo_desc: meta.seo.description.vi, ...(newsMetaVi ? { news_meta: { ...newsMetaVi, chart_count: chartCount } } : {}) };
    const entryEn = { ...base, title: meta.title.en, tldr_summary: meta.tldr.en, excerpt: meta.excerpt.en, author_name: 'VNEconomics Editorial', seo_title: meta.seo.title.en, seo_desc: meta.seo.description.en, ...(newsMetaEn ? { news_meta: { ...newsMetaEn, chart_count: chartCount } } : {}) };
    const entryZh = { ...base, title: meta.title.zh, tldr_summary: meta.tldr.zh, excerpt: meta.excerpt.zh, author_name: 'VNEconomics 编辑部', seo_title: meta.seo.title.zh, seo_desc: meta.seo.description.zh, ...(newsMetaZh ? { news_meta: { ...newsMetaZh, chart_count: chartCount } } : {}) };
    for (const [c, e] of [[cat, entryVi], [catEn, entryEn], [catZh, entryZh]]) {
      const i = c.posts.findIndex((p) => p.slug === meta.slug);
      if (i >= 0) c.posts[i] = { ...c.posts[i], ...e, wp_id: c.posts[i].wp_id ?? e.wp_id };
      else c.posts.unshift(e);
    }
    importPosts.push({
      slug: meta.slug,
      title: meta.title.vi,
      title_en: meta.title.en,
      title_zh: meta.title.zh,
      tldr_summary: meta.tldr.vi,
      tldr_summary_en: meta.tldr.en,
      tldr_summary_zh: meta.tldr.zh,
      excerpt: meta.excerpt.vi,
      excerpt_en: meta.excerpt.en,
      excerpt_zh: meta.excerpt.zh,
      content_html: htmlVi,
      content_html_en: htmlEn,
      content_html_zh: htmlZh,
      pillar_slug: meta.pillar_slug,
      featured_image: feat,
      seo_title: meta.seo.title.vi,
      seo_title_en: meta.seo.title.en,
      seo_title_zh: meta.seo.title.zh,
      seo_desc: meta.seo.description.vi,
      seo_desc_en: meta.seo.description.en,
      seo_desc_zh: meta.seo.description.zh,
      reading_minutes: meta.reading_minutes,
      published_at: dbDate(meta.published_at),
      faq_json: meta.faq?.vi ?? null,
      citations_json: meta.citations.vi,
      quiz_json: meta.quiz ?? null,
      news_meta_json: newsMetaVi ?? null,
      charts_json: chartsVi ?? null,
    });
    log(`→ đã áp dụng ${meta.slug}`);
  }

  const dump = (p, o) => {
    const raw = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '{}';
    fs.writeFileSync(p, JSON.stringify(o, null, /^\{\s*\n/.test(raw) ? 2 : 0));
  };
  if (ready.length) {
    dump(catPath, cat);
    dump(catEnPath, catEn);
    if (fs.existsSync(catZhPath)) dump(catZhPath, catZh);
    syncAllIndexes(ROOT);
  }
  const emit = arg('emit-import');
  if (emit) {
    fs.mkdirSync(path.dirname(path.resolve(emit)), { recursive: true });
    fs.writeFileSync(emit, JSON.stringify({ posts: importPosts }));
  }
  log(`\nXuất bản ${ready.length} bài vào bản build.`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
