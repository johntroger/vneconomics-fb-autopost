import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  EntityTrie,
  buildEntityLexicon,
  isTermLanguagePure,
  linkHtmlContent,
  normalizeCanonicalPath,
  validateLexiconTerm,
} from '../scripts/lib/internal-link-engine.mjs';
import { buildInternalLinksArtifacts, loadVneDataset } from '../scripts/sync-internal-links.mjs';
import { auditInternalLinks } from '../scripts/audit-internal-links.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

/* ----------------------------------------------------------------------------
 * Group 1: HTML AST Safety, Smart Word Boundaries, Stoplist & Link Budget
 * ---------------------------------------------------------------------------- */
test('Layer 1: safe HTML AST skips headings, code, strong, existing links, URLs, domains, and stoplist', () => {
  const lexicon = buildEntityLexicon({
    lang: 'vi',
    glossary: [
      { slug: 'lam-phat', name: 'Lạm phát (CPI)', term: 'Inflation' },
      { slug: 'continue', name: 'Continue', term: 'Continue' }, // stoplist
      { slug: 'word', name: 'Word', term: 'Word' }, // stoplist
    ],
    techItems: [{ slug: 'ollama', titleVi: 'Ollama: Chạy LLM cục bộ', titleEn: 'Ollama' }],
    skills: [],
    hubs: [],
  });

  // Stoplist terms must never enter lexicon
  assert.equal(validateLexiconTerm('Continue', 'vi'), null);
  assert.equal(validateLexiconTerm('Word', 'en'), null);
  assert.equal(validateLexiconTerm('data', 'en'), null);

  const trie = new EntityTrie(lexicon);
  const sampleHtml = [
    '<h2>Kinh tế số và DeFi trong năm 2026</h2>',
    '<p><strong>Kinh tế số:</strong> Hãy xem https://github.com/ollama/ollama hoặc ollama.com và info@defi.org hoặc --ollama.</p>',
    '<p>Ứng dụng kinh tế số giúp tối ưu tài sản số và DeFi. Ngoài ra trí tuệ nhân tạo kết hợp với tài chính phi tập trung rất mạnh.</p>',
    '<p>Lặp lại kinh tế số một lần nữa và lạm phát cùng Ollama.</p>',
    '<ul><li><code>DeFi</code> không được gắn link trong thẻ code.</li><li>Chỉ số CPI và lạm phát tăng nhẹ.</li></ul>',
    '<p><a href="/blockchain-tai-san-so/">tài sản số</a> đã có link sẵn nên không lặp.</p>',
  ].join('');

  const res = linkHtmlContent(sampleHtml, {
    trie,
    selfPath: '/bai-viet-thu-nghiem/',
    lang: 'vi',
    maxLinksPerDoc: 4,
    maxLinksPerBlock: 2,
  });

  // Must not inject inside h2, strong, code, URLs, domains, emails, flags
  assert.match(res.html, /<h2>Kinh tế số và DeFi trong năm 2026<\/h2>/);
  assert.match(res.html, /<strong>Kinh tế số:<\/strong>/);
  assert.match(res.html, /https:\/\/github\.com\/ollama\/ollama/);
  assert.match(res.html, /ollama\.com/);
  assert.match(res.html, /info@defi\.org/);
  assert.match(res.html, /--ollama/);
  assert.match(res.html, /<code>DeFi<\/code>/);

  // Must respect doc budget (<= 4) and never duplicate existing target /blockchain-tai-san-so/
  assert.ok(res.insertedCount >= 3 && res.insertedCount <= 4, `Expected 3..4 inserted links, got ${res.insertedCount}`);
  assert.ok(!res.targets.includes('/blockchain-tai-san-so/'), 'Must not duplicate pre-existing target URL');
  assert.ok(!res.targets.includes('/bai-viet-thu-nghiem/'), 'Must never self-link');

  // Verify no target appears twice
  assert.equal(new Set(res.targets).size, res.targets.length);
});

test('Layer 1: protects HTML entities and respects case-sensitive short brands & no self-link', () => {
  const trie = new EntityTrie([
    { term: 'DeFi', href: '/mo-phong/defi-lab/', priority: 92, caseSensitive: true },
    { term: 'kinh tế số', href: '/kinh-te-so/', priority: 100, caseSensitive: false },
  ]);

  const html = '<p>Thử defi viết thường &amp; DeFi viết hoa. Tự trỏ kinh tế số bị chặn khi selfPath là /kinh-te-so/.</p>';
  const res = linkHtmlContent(html, {
    trie,
    selfPath: '/kinh-te-so/',
    lang: 'vi',
    maxLinksPerDoc: 4,
    maxLinksPerBlock: 2,
  });

  assert.equal(res.insertedCount, 1);
  assert.deepEqual(res.targets, ['/mo-phong/defi-lab/']);
  assert.ok(res.html.includes('&amp;'));
  assert.ok(res.html.includes('Thử defi viết thường'));
  assert.ok(res.html.includes('<a href="/mo-phong/defi-lab/" data-internal-link="true" class="vne-ilink">DeFi</a>'));
});

test('Canonical normalizer resolves legacy 301 aliases cleanly', () => {
  assert.equal(normalizeCanonicalPath('/cardano-hub/'), '/web3-hub/');
  assert.equal(normalizeCanonicalPath('/en/shop'), '/thu-vien-sach/');
  assert.equal(normalizeCanonicalPath('https://vneconomics.com/zh/mo-phong-blockchain/'), '/mo-phong/blockchain/');
});

/* ----------------------------------------------------------------------------
 * Group 2: Trilingual Purity & Production Audit Gate
 * ---------------------------------------------------------------------------- */
test('Layer 3 Audit: production graph.json and lexicon.json pass 0 broken, 0 alias, 0 self, 0 orphan, 0 purity errors', () => {
  const res = auditInternalLinks(ROOT);
  assert.equal(res.ok, true, `Audit failed:\n${res.errors.join('\n')}`);
  assert.equal(res.summary.brokenCount, 0);
  assert.equal(res.summary.aliasCount, 0);
  assert.equal(res.summary.selfLinkCount, 0);
  assert.equal(res.summary.orphanCount, 0);
  assert.equal(res.summary.purityErrors, 0);
  assert.ok(res.summary.totalNodes > 1000);
  assert.ok(res.summary.totalEdges > 5000);

  const lexicon = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'internal-links', 'lexicon.json'), 'utf8'));
  for (const lang of ['vi', 'en', 'zh']) {
    assert.ok(Array.isArray(lexicon[lang]) && lexicon[lang].length > 100, `Lexicon ${lang} should be populated`);
    for (const [term] of lexicon[lang]) {
      assert.equal(isTermLanguagePure(term, lang), true, `Impure term in ${lang}: ${term}`);
    }
  }
});

/* ----------------------------------------------------------------------------
 * Group 3: Balanced Graph Distribution & 100% Determinism
 * ---------------------------------------------------------------------------- */
test('Layer 2: balanced graph is 100% deterministic and achieves zero orphans across all silos', () => {
  const dataset = loadVneDataset(ROOT);
  const run1 = buildInternalLinksArtifacts(dataset);
  const run2 = buildInternalLinksArtifacts(dataset);

  assert.equal(JSON.stringify(run1.graph), JSON.stringify(run2.graph), 'Graph generation must be deterministic');
  assert.equal(JSON.stringify(run1.lexicon), JSON.stringify(run2.lexicon), 'Lexicon generation must be deterministic');

  for (const [silo, st] of Object.entries(run1.graph.stats.silos)) {
    assert.equal(st.orphans, 0, `Silo ${silo} must have 0 orphans`);
    assert.equal(st.underMin, 0, `Silo ${silo} must have 0 nodes below minInDegree`);
    assert.ok(st.minIn >= 2, `Silo ${silo} minIn should be >= 2, got ${st.minIn}`);
  }
});

/* ----------------------------------------------------------------------------
 * Group 4: Future Content Scalability Test
 * ---------------------------------------------------------------------------- */
test('Future Content Test: newly added niche article automatically gets K outgoing links AND >= 3 incoming links', () => {
  const dataset = loadVneDataset(ROOT);
  const futureSlug = 'future-quantum-stablecoin-cbdc-vietnam-2027';
  const futurePath = `/${futureSlug}/`;

  const extendedDataset = {
    ...dataset,
    nodes: [
      ...dataset.nodes,
      {
        path: futurePath,
        slug: futureSlug,
        type: 'post',
        group: 'blockchain-tai-san-so',
        facets: ['blockchain-tai-san-so', 'stablecoin-thanh-khoan', 'cbdc'],
        quality: 1.0,
        titles: {
          vi: 'Stablecoin lượng tử và tiền kỹ thuật số ngân hàng trung ương CBDC 2027',
          en: 'Quantum-Safe Stablecoins and Central Bank Digital Currencies (CBDC) 2027',
          zh: '2027年抗量子稳定币与央行数字货币 CBDC 分析',
        },
        fields: {
          title: 'Stablecoin lượng tử CBDC blockchain tiền kỹ thuật số ngân hàng trung ương',
          tags: ['blockchain-tai-san-so', 'stablecoin', 'cbdc', 'defi'],
          summary: 'Phân tích thanh khoản stablecoin, chính sách tiền tệ số và bảo mật hậu lượng tử trên blockchain.',
          extra: 'DeFi tokenomics thanh toán xuyên biên giới',
        },
      },
    ],
  };

  const { graph } = buildInternalLinksArtifacts(extendedDataset);
  const entry = graph.nodes[futurePath];
  assert.ok(entry, 'Future article must appear in generated graph');
  assert.equal(entry.r.length, 4, 'Future article must automatically receive K=4 outgoing related post links');
  assert.ok(entry.x.length >= 2, 'Future article must automatically receive cross-silo bridges');
  assert.ok(!entry.r.includes(futurePath), 'Future article must not self-link');

  // Count incoming links from existing older posts
  let incomingFromOlderPosts = 0;
  for (const [srcPath, nodeEntry] of Object.entries(graph.nodes)) {
    if (srcPath === futurePath) continue;
    if ((nodeEntry.r || []).includes(futurePath)) {
      incomingFromOlderPosts++;
    }
  }
  assert.ok(
    incomingFromOlderPosts >= 3,
    `Future niche article must automatically receive >= 3 incoming links from older posts, got ${incomingFromOlderPosts}`,
  );
});
