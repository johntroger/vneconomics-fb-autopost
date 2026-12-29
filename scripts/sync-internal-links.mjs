#!/usr/bin/env node
/**
 * Build-time generator for VNEconomics Two-Layer Hybrid Internal Linking Engine.
 *
 * Outputs:
 *   - public/internal-links/graph.json    (Layer 2 Balanced Graph + Cross-Silo Bridges)
 *   - public/internal-links/lexicon.json  (Layer 1 Entity Lexicon for vi / en / zh)
 *
 * Runs deterministically in < 1s with zero AI API calls.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildBalancedSiloGraph,
  buildCrossSiloBridges,
  buildEntityLexicon,
  buildTfIdfIndex,
  normalizeCanonicalPath,
} from './lib/internal-link-engine.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const VNE_HUB_NODES = [
  // 5 Topic Pillars
  { path: '/kinh-te-so/', group: 'kinh-te-so', facets: ['kinh-te-so', 'digital-economy'], titles: { vi: 'Kinh tế số', en: 'Digital Economy', zh: '数字经济' } },
  { path: '/blockchain-tai-san-so/', group: 'blockchain-tai-san-so', facets: ['blockchain', 'crypto', 'web3'], titles: { vi: 'Blockchain & Tài sản số', en: 'Blockchain & Digital Assets', zh: '区块链与数字资产' } },
  { path: '/ai-cong-nghe/', group: 'ai-cong-nghe', facets: ['ai', 'llm', 'tech'], titles: { vi: 'AI & Công nghệ ứng dụng', en: 'Applied AI & Technology', zh: '人工智能与应用技术' } },
  { path: '/digital-marketing/', group: 'digital-marketing', facets: ['marketing', 'seo', 'growth'], titles: { vi: 'Digital Marketing & Tăng trưởng', en: 'Digital Marketing & Growth', zh: '数字营销与增长' } },
  { path: '/nghien-cuu-khoa-hoc/', group: 'nghien-cuu-khoa-hoc', facets: ['research', 'statistics', 'econometrics'], titles: { vi: 'Nghiên cứu khoa học & Định lượng', en: 'Quantitative Research & Methods', zh: '定量研究与科研方法' } },
  // Core Platform Hubs
  { path: '/thu-vien-sach/', group: 'library', facets: ['books', 'library'], titles: { vi: 'Thư viện sách VNEconomics', en: 'VNEconomics Book Library', zh: 'VNEconomics 图书馆' } },
  { path: '/hoc-vien/', group: 'academy', facets: ['courses', 'learning'], titles: { vi: 'Học viện VNEconomics', en: 'VNEconomics Academy', zh: 'VNEconomics 学院' } },
  { path: '/tu-dien/', group: 'glossary', facets: ['glossary', 'terms'], titles: { vi: 'Từ điển thuật ngữ Kinh tế & AI', en: 'Economics & AI Glossary', zh: '经济与人工智能术语词典' } },
  { path: '/san-cong-nghe/', group: 'ai-cong-nghe', facets: ['tech', 'tools', 'ai'], titles: { vi: 'Sàn Công nghệ VNEconomics', en: 'VNEconomics Tech Mall', zh: 'VNEconomics 科技商城' } },
  { path: '/ai-skills/', group: 'ai-cong-nghe', facets: ['ai', 'agents', 'skills'], titles: { vi: 'Sàn AI Skills cho AI Agents', en: 'AI Skills Marketplace', zh: 'AI Skills 技能市场' } },
  { path: '/learn-and-earn/', group: 'academy', facets: ['learning', 'practice'], titles: { vi: 'Learn & Earn VNEconomics', en: 'Learn & Earn VNEconomics', zh: '边学边赚 VNEconomics' } },
  { path: '/web3-hub/', group: 'blockchain-tai-san-so', facets: ['web3', 'cardano', 'nft'], titles: { vi: 'Web3 Hub & Đa chuỗi', en: 'Web3 & Multi-chain Hub', zh: 'Web3 与多链中心' } },
  // Market Data Hubs
  { path: '/thi-truong/', group: 'kinh-te-so', facets: ['market', 'macro'], titles: { vi: 'Trung tâm Dữ liệu Thị trường', en: 'Market Data Hub', zh: '市场数据中心' } },
  { path: '/gia-vang/', group: 'kinh-te-so', facets: ['gold', 'market', 'macro'], titles: { vi: 'Giá vàng hôm nay', en: 'Gold Prices Today', zh: '今日黄金价格' } },
  { path: '/gia-crypto/', group: 'blockchain-tai-san-so', facets: ['crypto', 'bitcoin', 'market'], titles: { vi: 'Giá Crypto & Thị trường số', en: 'Crypto Market Prices', zh: '加密货币市场行情' } },
  { path: '/ty-gia-ngoai-te/', group: 'kinh-te-so', facets: ['forex', 'macro', 'monetary'], titles: { vi: 'Tỷ giá ngoại tệ', en: 'Foreign Exchange Rates', zh: '外汇汇率' } },
  { path: '/lai-suat-ngan-hang/', group: 'kinh-te-so', facets: ['interest-rate', 'banking', 'monetary'], titles: { vi: 'Lãi suất ngân hàng', en: 'Bank Interest Rates', zh: '银行利率' } },
  { path: '/gia-chung-khoan/', group: 'kinh-te-so', facets: ['stocks', 'equity', 'market'], titles: { vi: 'Thị trường chứng khoán', en: 'Stock Market Data', zh: '股票市场行情' } },
  { path: '/gia-tin-chi-carbon/', group: 'kinh-te-so', facets: ['carbon', 'esg', 'climate'], titles: { vi: 'Giá tín chỉ Carbon', en: 'Carbon Credit Prices', zh: '碳信用价格' } },
  { path: '/du-bao/', group: 'kinh-te-so', facets: ['prediction', 'forecast', 'market'], titles: { vi: 'Thị trường Dự báo Kinh tế', en: 'Economic Prediction Markets', zh: '经济预测市场' } },
  // Key Sim Labs
  { path: '/mo-phong/chinh-sach-tien-te/', group: 'kinh-te-so', facets: ['monetary', 'inflation', 'macro'], titles: { vi: 'Mô phỏng Chính sách tiền tệ', en: 'Monetary Policy Simulation Lab', zh: '货币政策模拟实验室' } },
  { path: '/mo-phong/san-vi-mo/', group: 'kinh-te-so', facets: ['macro', 'portfolio', 'risk'], titles: { vi: 'Phòng thí nghiệm Vĩ mô & Danh mục', en: 'Macro & Portfolio Simulation Lab', zh: '宏观与投资组合模拟实验室' } },
  { path: '/mo-phong/defi-lab/', group: 'blockchain-tai-san-so', facets: ['defi', 'amm', 'blockchain'], titles: { vi: 'DeFi Lab — Mô phỏng Tài chính phi tập trung', en: 'DeFi Simulation Lab', zh: 'DeFi 去中心化金融模拟实验室' } },
  { path: '/mo-phong/tokenomics/', group: 'blockchain-tai-san-so', facets: ['tokenomics', 'crypto', 'blockchain'], titles: { vi: 'Phòng thí nghiệm Tokenomics', en: 'Tokenomics Simulation Lab', zh: '代币经济学模拟实验室' } },
  { path: '/mo-phong/dao-drep/', group: 'blockchain-tai-san-so', facets: ['dao', 'governance', 'cardano'], titles: { vi: 'Mô phỏng Quản trị DAO & dRep', en: 'DAO & dRep Governance Lab', zh: 'DAO 与 dRep 治理模拟实验室' } },
  { path: '/mo-phong/kinh-te-nen-tang/', group: 'kinh-te-so', facets: ['platform', 'network-effects', 'kinh-te-so'], titles: { vi: 'Mô phỏng Kinh tế nền tảng', en: 'Platform Economics Lab', zh: '平台经济学模拟实验室' } },
  { path: '/mo-phong/marketing-sim/', group: 'digital-marketing', facets: ['marketing', 'roas', 'funnel'], titles: { vi: 'Mô phỏng Digital Marketing', en: 'Digital Marketing Simulation Lab', zh: '数字营销模拟实验室' } },
  { path: '/mo-phong/seo-tim-kiem-ai/', group: 'digital-marketing', facets: ['seo', 'aeo', 'geo', 'ai'], titles: { vi: 'Phòng thí nghiệm SEO & Tìm kiếm AI', en: 'SEO & AI Search Lab', zh: 'SEO 与 AI 搜索实验室' } },
  { path: '/mo-phong/khoi-nghiep-goi-von/', group: 'kinh-te-so', facets: ['startup', 'vc', 'valuation'], titles: { vi: 'Mô phỏng Khởi nghiệp & Gọi vốn', en: 'Startup & Fundraising Lab', zh: '创业与融资模拟实验室' } },
  { path: '/mo-phong/tai-chinh-ca-nhan/', group: 'kinh-te-so', facets: ['personal-finance', 'budget', 'retirement'], titles: { vi: 'Mô phỏng Tài chính cá nhân', en: 'Personal Finance Lab', zh: '个人理财模拟实验室' } },
  { path: '/mo-phong/van-hanh-thuong-mai-dien-tu/', group: 'kinh-te-so', facets: ['ecommerce', 'supply-chain', 'inventory'], titles: { vi: 'Mô phỏng Vận hành Thương mại điện tử', en: 'E-Commerce Operations Lab', zh: '电商运营模拟实验室' } },
  { path: '/mo-phong/ly-thuyet-tro-choi-dau-gia/', group: 'nghien-cuu-khoa-hoc', facets: ['game-theory', 'auction', 'strategy'], titles: { vi: 'Mô phỏng Lý thuyết trò chơi & Đấu giá', en: 'Game Theory & Auction Lab', zh: '博弈论与拍卖模拟实验室' } },
  { path: '/mo-phong/kinh-te-hoc-hanh-vi/', group: 'nghien-cuu-khoa-hoc', facets: ['behavioral-economics', 'bias', 'decision'], titles: { vi: 'Mô phỏng Kinh tế học hành vi', en: 'Behavioral Economics Lab', zh: '行为经济学模拟实验室' } },
  { path: '/mo-phong/an-toan-so/', group: 'ai-cong-nghe', facets: ['security', 'phishing', 'safety'], titles: { vi: 'Mô phỏng An toàn số', en: 'Digital Safety Simulation Lab', zh: '数字安全模拟实验室' } },
  { path: '/mo-phong/ai-data-lab/', group: 'ai-cong-nghe', facets: ['ai', 'data-science', 'ml'], titles: { vi: 'AI & Data Science Lab', en: 'AI & Data Science Lab', zh: 'AI 与数据科学实验室' } },
];

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function recencyQuality(dateStr) {
  if (!dateStr) return 0.2;
  const ts = Date.parse(dateStr);
  if (!Number.isFinite(ts)) return 0.2;
  const year = new Date(ts).getUTCFullYear();
  if (year >= 2026) return 1.0;
  if (year === 2025) return 0.7;
  if (year === 2024) return 0.45;
  return 0.25;
}

/**
 * Load all VNEconomics content sources and build unified nodes + localized metadata.
 */
export function loadVneDataset(rootDir = ROOT) {
  const catVi = readJsonSafe(path.join(rootDir, 'src', 'data', 'catalog.json'), { posts: [], products: [], courses: [], glossary: [] });
  const catEn = readJsonSafe(path.join(rootDir, 'src', 'data', 'catalog.en.json'), { posts: [], products: [], courses: [], glossary: [] });
  const catZh = readJsonSafe(path.join(rootDir, 'src', 'data', 'catalog.zh.json'), { posts: [], products: [], courses: [], glossary: [] });
  const staticPages = readJsonSafe(path.join(rootDir, 'src', 'data', 'staticPages.json'), []);
  const techIndex = readJsonSafe(path.join(rootDir, 'public', 'tech-seo-index.json'), { items: [] });
  const skillsIndex = readJsonSafe(path.join(rootDir, 'public', 'skills-seo-index.json'), { skills: [] });

  const enPosts = new Map((catEn.posts || []).map((p) => [p.slug, p]));
  const zhPosts = new Map((catZh.posts || []).map((p) => [p.slug, p]));
  const enProducts = new Map((catEn.products || []).map((p) => [p.slug, p]));
  const zhProducts = new Map((catZh.products || []).map((p) => [p.slug, p]));
  const enCourses = new Map((catEn.courses || []).map((c) => [c.slug, c]));
  const zhCourses = new Map((catZh.courses || []).map((c) => [c.slug, c]));
  const enGlossary = new Map((catEn.glossary || []).map((g) => [g.slug, g]));
  const zhGlossary = new Map((catZh.glossary || []).map((g) => [g.slug, g]));

  const nodes = [];
  const seenPaths = new Set();

  const pushNode = (node) => {
    const p = normalizeCanonicalPath(node.path);
    if (!p || seenPaths.has(p)) return;
    seenPaths.add(p);
    nodes.push({ ...node, path: p });
  };

  // 1. Posts
  for (const p of catVi.posts || []) {
    if (!p?.slug || !p?.title) continue;
    const ep = enPosts.get(p.slug);
    const zp = zhPosts.get(p.slug);
    const facets = [p.pillar_slug, ...(p.legacy_categories || [])].filter(Boolean);
    pushNode({
      path: `/${p.slug}/`,
      slug: p.slug,
      type: 'post',
      group: p.pillar_slug || 'general',
      facets,
      quality: recencyQuality(p.published_at),
      titles: {
        vi: p.title,
        en: ep?.title || p.title,
        zh: zp?.title || ep?.title || p.title,
      },
      fields: {
        title: [p.title, ep?.title || ''].join(' '),
        tags: facets,
        summary: [p.tldr_summary || '', p.excerpt || '', ep?.tldr_summary || ''].join(' '),
        extra: p.seo_desc || '',
      },
    });
  }

  // 2. Products (Books)
  for (const p of catVi.products || []) {
    if (!p?.slug || !p?.title) continue;
    const ep = enProducts.get(p.slug);
    const zp = zhProducts.get(p.slug);
    const facets = [p.category_slug, p.category_name].filter(Boolean);
    pushNode({
      path: `/product/${p.slug}/`,
      slug: p.slug,
      type: 'product',
      group: p.category_slug || 'library',
      facets,
      quality: 0.65,
      titles: {
        vi: p.title,
        en: ep?.title || p.title,
        zh: zp?.title || ep?.title || p.title,
      },
      fields: {
        title: [p.title, ep?.title || ''].join(' '),
        tags: facets,
        summary: [p.short_description || '', ep?.short_description || ''].join(' '),
        extra: p.category_name || '',
      },
    });
  }

  // 3. Courses
  for (const c of catVi.courses || []) {
    if (!c?.slug || !c?.title) continue;
    const ec = enCourses.get(c.slug);
    const zc = zhCourses.get(c.slug);
    const facets = [c.level_label, 'course', 'academy'].filter(Boolean);
    pushNode({
      path: `/course/${c.slug}/`,
      slug: c.slug,
      type: 'course',
      group: 'academy',
      facets,
      quality: 0.85,
      titles: {
        vi: c.title,
        en: ec?.title || c.title,
        zh: zc?.title || ec?.title || c.title,
      },
      fields: {
        title: [c.title, ec?.title || ''].join(' '),
        tags: facets,
        summary: [c.instructor_name || '', ec?.title || ''].join(' '),
        extra: (c.sections || []).map((s) => s.title || '').join(' '),
      },
    });
  }

  // 4. Glossary Terms
  for (const g of catVi.glossary || []) {
    if (!g?.slug || !(g.name || g.term)) continue;
    const eg = enGlossary.get(g.slug);
    const zg = zhGlossary.get(g.slug);
    const facets = [g.domain, g.related_pillar_slug].filter(Boolean);
    pushNode({
      path: `/tu-dien/${g.slug}/`,
      slug: g.slug,
      type: 'glossary',
      group: g.domain || 'glossary',
      facets,
      quality: g.star ? 0.9 : 0.5,
      titles: {
        vi: g.name || g.term,
        en: eg?.name || eg?.term || g.term || g.name,
        zh: zg?.name || zg?.term || eg?.term || g.term,
      },
      fields: {
        title: [g.name || '', g.term || '', eg?.term || ''].join(' '),
        tags: facets,
        summary: [g.short_definition || '', eg?.short_definition || ''].join(' '),
        extra: g.full_explanation || '',
      },
    });
  }

  // 5. Static Pages
  for (const sp of Array.isArray(staticPages) ? staticPages : []) {
    if (!sp?.slug) continue;
    pushNode({
      path: `/${sp.slug}/`,
      slug: sp.slug,
      type: 'static',
      group: sp.category || 'about',
      facets: [sp.category, sp.categoryLabelEn].filter(Boolean),
      quality: 0.6,
      titles: {
        vi: sp.titleVi || sp.slug,
        en: sp.titleEn || sp.titleVi || sp.slug,
        zh: sp.titleZh || sp.titleEn || sp.titleVi || sp.slug,
      },
      fields: {
        title: [sp.titleVi || '', sp.titleEn || ''].join(' '),
        tags: [sp.category || '', sp.categoryLabelVi || '', sp.categoryLabelEn || ''],
        summary: [sp.subtitleVi || '', sp.summaryEn || ''].join(' '),
        extra: (sp.keyHighlightsEn || []).join(' '),
      },
    });
  }

  // 6. Platform Hubs & Sim Labs
  for (const h of VNE_HUB_NODES) {
    pushNode({
      path: h.path,
      slug: h.path.replace(/^\/|\/$/g, ''),
      type: 'hub',
      group: h.group,
      facets: h.facets,
      quality: 0.95,
      titles: h.titles,
      fields: {
        title: [h.titles.vi, h.titles.en].join(' '),
        tags: h.facets,
        summary: h.titles.zh,
        extra: h.group,
      },
    });
  }

  // 7. Tech Mall items (read-only from public/tech-seo-index.json)
  const techItems = Array.isArray(techIndex?.items) ? techIndex.items : [];
  for (const it of techItems) {
    if (!it?.slug) continue;
    const tVi = it.titleVi || it.slug;
    const tEn = it.titleEn || tVi;
    pushNode({
      path: `/san-cong-nghe/${it.slug}/`,
      slug: it.slug,
      type: 'tech',
      group: it.categorySlug || it.division || 'tech',
      facets: [it.division, it.categorySlug, it.vendor].filter(Boolean),
      quality: 0.6,
      titles: { vi: tVi, en: tEn, zh: tEn },
      fields: {
        title: [tVi, tEn].join(' '),
        tags: [it.division || '', it.categorySlug || '', it.vendor || ''],
        summary: [it.shortDescVi || '', it.tldrVi || ''].join(' '),
        extra: it.economicImpactVi || '',
      },
    });
  }

  // 8. AI Skills items (read-only from public/skills-seo-index.json)
  const skills = Array.isArray(skillsIndex?.skills) ? skillsIndex.skills : [];
  for (const sk of skills) {
    if (!sk?.slug || !sk?.title) continue;
    pushNode({
      path: `/ai-skills/${sk.slug}/`,
      slug: sk.slug,
      type: 'skill',
      group: sk.categoryName || 'ai-skills',
      facets: [sk.categoryName, sk.authorOrg, ...(sk.compatibleAgents || [])].filter(Boolean),
      quality: sk.isMakeInVNE ? 0.85 : 0.6,
      titles: { vi: sk.title, en: sk.title, zh: sk.title },
      fields: {
        title: sk.title,
        tags: [sk.categoryName || '', sk.authorOrg || ''],
        summary: [sk.shortDesc || '', sk.tldrAnswer || ''].join(' '),
        extra: (sk.useCases || []).join(' '),
      },
    });
  }

  return {
    nodes,
    glossaryByLang: {
      vi: catVi.glossary || [],
      en: catEn.glossary || [],
      zh: catZh.glossary || [],
    },
    techItems,
    skills,
  };
}

/**
 * Compute full Layer 1 + Layer 2 artifacts from an in-memory dataset (testable & reusable).
 */
export function buildInternalLinksArtifacts(dataset) {
  const { nodes, glossaryByLang, techItems, skills } = dataset;
  const tfidf = buildTfIdfIndex(nodes, { topKFeatures: 32, maxDfRatio: 0.6 });

  const siloConfigs = [
    { siloType: 'post', outDegree: 4, minInDegree: 3, lambda: 2.2 },
    { siloType: 'product', outDegree: 5, minInDegree: 3, lambda: 2.2 },
    { siloType: 'course', outDegree: 3, minInDegree: 2, lambda: 1.8 },
    { siloType: 'glossary', outDegree: 4, minInDegree: 3, lambda: 2.4 },
    { siloType: 'static', outDegree: 3, minInDegree: 2, lambda: 1.8 },
  ];

  const relatedByIdx = new Map();
  const siloStats = {};

  for (const cfg of siloConfigs) {
    const { edges, inDegree } = buildBalancedSiloGraph(nodes, tfidf, cfg);
    for (const [uIdx, list] of edges.entries()) {
      relatedByIdx.set(uIdx, list.map((e) => nodes[e.idx].path));
    }
    const degs = Array.from(inDegree.values()).sort((a, b) => a - b);
    const n = degs.length;
    siloStats[cfg.siloType] = {
      count: n,
      minIn: n ? degs[0] : 0,
      medianIn: n ? degs[Math.floor(n / 2)] : 0,
      p90In: n ? degs[Math.min(n - 1, Math.floor(n * 0.9))] : 0,
      maxIn: n ? degs[n - 1] : 0,
      orphans: degs.filter((d) => d === 0).length,
      underMin: degs.filter((d) => d < Math.min(cfg.minInDegree, Math.max(0, n - 1))).length,
    };
  }

  const { bridges } = buildCrossSiloBridges(nodes, tfidf, {
    sourceTypes: ['post', 'product', 'course', 'glossary', 'static', 'tech', 'skill'],
    maxTotal: 4,
    perTypeCaps: { glossary: 2, post: 2, product: 1, course: 1, hub: 1, tech: 1, skill: 1 },
    lambda: 1.4,
  });

  // Compact metadata map (only for paths referenced in graph)
  const meta = {};
  const graphNodes = {};
  const referencedPaths = new Set();

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const rel = relatedByIdx.get(i) || [];
    const cross = (bridges.get(i) || []).map((e) => nodes[e.idx].path);
    if (rel.length === 0 && cross.length === 0) continue;
    graphNodes[node.path] = { r: rel, x: cross };
    referencedPaths.add(node.path);
    for (const p of rel) referencedPaths.add(p);
    for (const p of cross) referencedPaths.add(p);
  }

  for (const node of nodes) {
    if (!referencedPaths.has(node.path)) continue;
    meta[node.path] = {
      t: node.type,
      vi: node.titles.vi,
      en: node.titles.en,
      zh: node.titles.zh,
    };
  }

  // Layer 1 Lexicon per language
  const lexicon = { version: 1 };
  for (const lang of ['vi', 'en', 'zh']) {
    const entries = buildEntityLexicon({
      lang,
      glossary: glossaryByLang[lang] || [],
      techItems,
      skills,
      hubs: VNE_HUB_NODES,
    });
    // Compact tuple format: [term, href, priority, caseSensitive(1|0)]
    lexicon[lang] = entries.map((e) => [e.term, e.href, e.priority, e.caseSensitive ? 1 : 0]);
  }

  let totalEdges = 0;
  for (const v of Object.values(graphNodes)) {
    totalEdges += v.r.length + v.x.length;
  }

  const graph = {
    version: 1,
    stats: {
      totalNodes: Object.keys(graphNodes).length,
      totalEdges,
      silos: siloStats,
    },
    meta,
    nodes: graphNodes,
  };

  return { graph, lexicon };
}

export function syncInternalLinks(rootDir = ROOT) {
  const t0 = Date.now();
  const dataset = loadVneDataset(rootDir);
  const { graph, lexicon } = buildInternalLinksArtifacts(dataset);

  const outDir = path.join(rootDir, 'public', 'internal-links');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'graph.json'), JSON.stringify(graph));
  fs.writeFileSync(path.join(outDir, 'lexicon.json'), JSON.stringify(lexicon));

  const elapsedMs = Date.now() - t0;
  return {
    elapsedMs,
    totalNodes: graph.stats.totalNodes,
    totalEdges: graph.stats.totalEdges,
    silos: graph.stats.silos,
    lexiconCounts: { vi: lexicon.vi.length, en: lexicon.en.length, zh: lexicon.zh.length },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const res = syncInternalLinks();
  console.log(
    `[sync-internal-links] ${res.totalNodes} nodes | ${res.totalEdges} edges | lexicon vi=${res.lexiconCounts.vi} en=${res.lexiconCounts.en} zh=${res.lexiconCounts.zh} | ${res.elapsedMs}ms`,
  );
  for (const [silo, st] of Object.entries(res.silos)) {
    console.log(
      `  - ${silo.padEnd(9)} count=${String(st.count).padStart(3)} minIn=${st.minIn} median=${st.medianIn} p90=${st.p90In} max=${st.maxIn} orphans=${st.orphans}`,
    );
  }
}
