#!/usr/bin/env node
/**
 * Đồng bộ tự động toàn bộ chỉ mục tìm kiếm & SEO từ src/data/catalog(.en).json:
 *  - src/data/search-index.json  (Thanh tìm kiếm toàn trang trên Header)
 *  - public/seo-index.json       (Sitemap XML, SSR Facebook/Zalo/Googlebot & llms.txt)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncInternalLinks } from './sync-internal-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function syncAllIndexes(rootDir = ROOT) {
  const catVi = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'catalog.json'), 'utf8'));
  const catEn = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'catalog.en.json'), 'utf8'));

  const catZh = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'catalog.zh.json'), 'utf8'));

  const zhProducts = new Map((catZh.products || []).map((p) => [p.slug, p]));
  const enPosts = new Map((catEn.posts || []).map((p) => [p.slug, p]));
  const enProducts = new Map((catEn.products || []).map((p) => [p.slug, p]));
  const enCourses = new Map((catEn.courses || []).map((c) => [c.slug, c]));
  const enGlossary = new Map((catEn.glossary || []).map((g) => [g.slug, g]));

  const searchIndex = [];
  for (const p of catVi.posts || []) {
    if (!p.slug || !p.title) continue;
    searchIndex.push({
      k: 'post',
      t: p.title,
      te: enPosts.get(p.slug)?.title || p.title,
      u: `/${p.slug}/`,
    });
  }
  for (const p of catVi.products || []) {
    if (!p.slug || !p.title) continue;
    searchIndex.push({
      k: 'product',
      t: p.title,
      te: enProducts.get(p.slug)?.title || p.title,
      tz: zhProducts.get(p.slug)?.title || p.title,
      u: `/product/${p.slug}/`,
    });
  }
  for (const c of catVi.courses || []) {
    if (!c.slug || !c.title) continue;
    searchIndex.push({
      k: 'course',
      t: c.title,
      te: enCourses.get(c.slug)?.title || c.title,
      u: `/course/${c.slug}/`,
    });
  }
  for (const g of catVi.glossary || []) {
    if (!g.slug || !g.term) continue;
    searchIndex.push({
      k: 'glossary',
      // Tên tiếng Việt kèm tên tiếng Anh để gõ kiểu nào cũng ra.
      t: g.name && g.name !== g.term ? `${g.name} · ${g.term}` : g.term,
      te: enGlossary.get(g.slug)?.term || g.term,
      u: `/tu-dien/${g.slug}/`,
    });
  }

  fs.writeFileSync(path.join(rootDir, 'src', 'data', 'search-index.json'), JSON.stringify(searchIndex));

  const seoIndex = {
    posts: (catVi.posts || []).map((p) => ({
      slug: p.slug,
      title: p.title,
      seo_title: p.seo_title || '',
      seo_desc: p.seo_desc || '',
      tldr_summary: p.tldr_summary || '',
      excerpt: p.excerpt || '',
      featured_image: p.featured_image || '',
      author_name: p.author_name || 'Ban Biên Tập VNEconomics',
      published_at: p.published_at || '2026-01-01T00:00:00Z',
    })),
    products: (catVi.products || []).map((p) => ({
      slug: p.slug,
      title: p.title,
      short_description: p.short_description || '',
      cover_image: p.cover_image || '',
      category_name: p.category_name || '',
      // SSR trang sách bản Anh/Trung lấy chữ từ đây; bài đầy đủ ở products-content/<slug>.<lang>.json
      ...Object.fromEntries(
        [['en', enProducts], ['zh', zhProducts]].flatMap(([l, m]) => {
          const x = m.get(p.slug);
          return x
            ? [[`title_${l}`, x.title], [`short_description_${l}`, x.short_description || ''], [`category_name_${l}`, x.category_name || '']]
            : [];
        }),
      ),
    })),
    courses: (catVi.courses || []).map((c) => ({
      slug: c.slug,
      title: c.title,
    })),
    glossary: (catVi.glossary || []).map((g) => ({
      slug: g.slug,
      term: g.name || g.term,
      short_definition: g.short_definition || '',
      ...(g.domain ? { domain: g.domain } : {}),
    })),
  };

  fs.writeFileSync(path.join(rootDir, 'public', 'seo-index.json'), JSON.stringify(seoIndex));
  let internalLinks = null;
  try {
    internalLinks = syncInternalLinks(rootDir);
  } catch {
    // Non-fatal in minimal test sandboxes missing full catalog
  }
  return { searchCount: searchIndex.length, posts: seoIndex.posts.length, products: seoIndex.products.length, internalLinks };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const res = syncAllIndexes();
  console.log(`[sync-all-indexes] search-index=${res.searchCount} items | seo-index posts=${res.posts}, products=${res.products}`);
}
