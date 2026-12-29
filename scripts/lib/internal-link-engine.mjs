/**
 * VNEconomics Two-Layer Hybrid Internal Linking Engine
 *
 * Pure, deterministic, zero-dependency ESM module:
 *  - Layer 1: Entity Lexicon + Longest-Match-First Trie + Safe HTML AST Scanner
 *  - Layer 2: Unified TF-IDF Sparse Vectors + Multi-Signal Similarity +
 *             Soft In-Degree Balancing (ln(1 + inDegree)) + Zero-Orphan Rescue +
 *             Cross-Silo Bridges
 */

export const SUPPORTED_LANGS = ['vi', 'en', 'zh'];

/**
 * Legacy redirect / alias paths from App.tsx & api/ssr_render.php.
 * The engine normalizes any alias to its canonical path so it NEVER emits a 301 link.
 */
export const LEGACY_ALIAS_MAP = new Map([
  ['/shop/', '/thu-vien-sach/'],
  ['/cua-hang/', '/thu-vien-sach/'],
  ['/tai-lieu/', '/thu-vien-sach/'],
  ['/sach-blockchain-cryptocurrency/', '/thu-vien-sach/'],
  ['/checkout/', '/thu-vien-sach/'],
  ['/purchase-history/', '/thu-vien-sach/'],
  ['/transaction-failed/', '/thu-vien-sach/'],
  ['/purchase-confirmation/', '/thu-vien-sach/'],
  ['/khoa-hoc/', '/hoc-vien/'],
  ['/hoc-vien-blockchain/', '/hoc-vien/'],
  ['/e-learning/', '/hoc-vien/'],
  ['/become_a_teacher/', '/hoc-vien/'],
  ['/instructor/', '/hoc-vien/'],
  ['/instructors/', '/hoc-vien/'],
  ['/blockchain/', '/blockchain-tai-san-so/'],
  ['/blockchain-2/', '/blockchain-tai-san-so/'],
  ['/kien-thuc-blockchain/', '/blockchain-tai-san-so/'],
  ['/tien-ma-hoa/', '/blockchain-tai-san-so/'],
  ['/cardano-ada/', '/blockchain-tai-san-so/'],
  ['/kinh-te-ky-thuat-so/', '/kinh-te-so/'],
  ['/nghien-cuu/', '/nghien-cuu-khoa-hoc/'],
  ['/phuong-phap-nghien-cuu/', '/nghien-cuu-khoa-hoc/'],
  ['/blog/', '/'],
  ['/vne-blogs/', '/'],
  ['/tin-tuc/', '/tin-quoc-te/'],
  ['/my-account/', '/learn-and-earn/'],
  ['/learn-profile/', '/learn-and-earn/'],
  ['/learn-log-out/', '/learn-and-earn/'],
  ['/learn-check-out/', '/learn-and-earn/'],
  ['/cardano-hub/', '/web3-hub/'],
  ['/mo-phong-blockchain/', '/mo-phong/blockchain/'],
  ['/thi-truong/defi-cardano/', '/thi-truong/defi-onchain/'],
  ['/lai-suat-vay-ngan-hang/', '/lai-suat-ngan-hang/'],
]);

const VN_DIACRITIC_RE =
  /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

/**
 * Normalize a relative or absolute internal path to canonical trailing-slash form
 * (without locale prefix) and resolve any legacy alias.
 */
export function normalizeCanonicalPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  let p = rawPath.trim();
  p = p.replace(/^https?:\/\/(?:www\.)?vneconomics\.com/i, '');
  p = p.split('#')[0].split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/');
  // Strip locale prefix when normalizing to base canonical path
  if (p === '/en' || p === '/en/') p = '/';
  else if (p.startsWith('/en/')) p = p.slice(3);
  else if (p === '/zh' || p === '/zh/') p = '/';
  else if (p.startsWith('/zh/')) p = p.slice(3);
  if (p !== '/' && !p.endsWith('/')) p = `${p}/`;
  return LEGACY_ALIAS_MAP.get(p) || p;
}

export function localizePath(canonicalPath, lang) {
  const base = normalizeCanonicalPath(canonicalPath);
  if (lang === 'en') return base === '/' ? '/en/' : `/en${base}`;
  if (lang === 'zh') return base === '/' ? '/zh/' : `/zh${base}`;
  return base;
}

/**
 * Deterministic FNV-1a 32-bit hash mapped to [0, 1).
 */
export function detHash01(a, b = '') {
  const str = `${a}::${b}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) % 1000000) / 1000000;
}

/* ============================================================================
 * LAYER 1: ENTITY LEXICON + LONGEST-MATCH-FIRST TRIE + SAFE HTML AST SCANNER
 * ============================================================================ */

/**
 * Ambiguous generic words blocked from auto-linking (Zero False-Positive Guardrail).
 */
export const AUTO_LINK_STOPLIST = new Set([
  // English generic/ambiguous single words
  'act', 'age', 'agent', 'ai', 'all', 'api', 'app', 'art', 'asset', 'audit', 'auto',
  'bank', 'base', 'beta', 'bias', 'bid', 'bit', 'block', 'bond', 'book', 'bot', 'box', 'brand', 'burn',
  'cap', 'capital', 'card', 'case', 'cash', 'chain', 'chart', 'check', 'chip', 'claim', 'click', 'cloud',
  'code', 'coin', 'continue', 'core', 'cost', 'course', 'credit', 'crypto', 'curve', 'cycle',
  'data', 'deal', 'debt', 'deck', 'deep', 'delta', 'demand', 'depth', 'design', 'dev', 'diff', 'doc', 'docs',
  'edge', 'effect', 'email', 'equity', 'error', 'event', 'excel', 'export',
  'factor', 'fair', 'fee', 'feed', 'file', 'filter', 'firm', 'flow', 'focus', 'force', 'fork', 'form', 'frame', 'free', 'fund', 'future',
  'game', 'gap', 'gas', 'gate', 'git', 'global', 'goal', 'gold', 'graph', 'grid', 'group', 'growth', 'guide',
  'hash', 'hedge', 'help', 'hold', 'home', 'host', 'hub',
  'idea', 'image', 'impact', 'import', 'income', 'index', 'info', 'input', 'issue', 'item',
  'jan', 'job', 'join', 'json', 'key', 'kit', 'lab', 'labs', 'layer', 'lead', 'lean', 'learn', 'level', 'limit', 'line', 'link', 'list', 'live', 'load', 'loan', 'local', 'lock', 'log', 'logic', 'long', 'loop', 'loss',
  'macro', 'mail', 'main', 'make', 'map', 'margin', 'mark', 'market', 'match', 'math', 'matrix', 'mean', 'media', 'merge', 'meta', 'metric', 'micro', 'mind', 'mint', 'mix', 'mock', 'mode', 'model', 'money', 'move',
  'name', 'net', 'news', 'next', 'node', 'norm', 'note', 'null',
  'offer', 'open', 'order', 'outline', 'output', 'owner',
  'pack', 'page', 'pair', 'panel', 'paper', 'part', 'pass', 'path', 'pay', 'peak', 'peer', 'phase', 'pilot', 'pitch', 'plan', 'plane', 'play', 'plot', 'point', 'policy', 'pool', 'port', 'post', 'power', 'price', 'prime', 'print', 'pro', 'probe', 'profit', 'proof', 'proxy', 'pulse', 'push',
  'query', 'queue', 'quick', 'quiz', 'quote',
  'rank', 'rate', 'ratio', 'reach', 'read', 'real', 'relay', 'rent', 'report', 'reset', 'retail', 'return', 'review', 'reward', 'risk', 'role', 'root', 'route', 'rule', 'run',
  'safe', 'sale', 'sales', 'sample', 'save', 'scale', 'scan', 'scene', 'schema', 'scope', 'score', 'script', 'search', 'seed', 'sell', 'sense', 'series', 'serve', 'server', 'set', 'setup', 'share', 'sheet', 'shift', 'shock', 'shop', 'short', 'show', 'side', 'sign', 'signal', 'silver', 'simple', 'site', 'size', 'skill', 'skills', 'slide', 'slot', 'smart', 'snap', 'social', 'soft', 'sort', 'source', 'space', 'span', 'spark', 'spec', 'speed', 'spend', 'split', 'spot', 'spread', 'sprint', 'stack', 'stage', 'stake', 'standard', 'start', 'state', 'stat', 'stats', 'status', 'step', 'stock', 'stop', 'store', 'story', 'stream', 'stress', 'strike', 'strip', 'studio', 'style', 'supply', 'swap', 'sweep', 'swift', 'switch', 'sync', 'system',
  'table', 'tag', 'target', 'task', 'tax', 'team', 'tech', 'term', 'terms', 'test', 'text', 'theme', 'theory', 'thread', 'tick', 'tier', 'time', 'title', 'token', 'tool', 'tools', 'top', 'topic', 'total', 'touch', 'trace', 'track', 'trade', 'train', 'trait', 'tree', 'trend', 'trial', 'trick', 'trigger', 'trim', 'trust', 'truth', 'tune', 'turn', 'type',
  'unit', 'update', 'usage', 'use', 'user', 'users', 'util',
  'valid', 'value', 'vault', 'vector', 'verify', 'video', 'view', 'viral', 'vision', 'visit', 'voice', 'volume', 'vote',
  'wage', 'wallet', 'watch', 'wave', 'wealth', 'web', 'weight', 'whale', 'whisper', 'wide', 'win', 'window', 'wire', 'word', 'words', 'work', 'world', 'write',
  'yield', 'zero', 'zone',
  // Vietnamese generic phrases / single words
  'kinh tế', 'thị trường', 'dữ liệu', 'công nghệ', 'nghiên cứu', 'đầu tư', 'tài chính',
  'doanh nghiệp', 'sản phẩm', 'dịch vụ', 'thông tin', 'hệ thống', 'phân tích', 'mô hình',
  'chiến lược', 'quản trị', 'giá trị', 'tiền tệ', 'ngân hàng', 'chứng khoán', 'tài sản',
  'bài viết', 'khóa học', 'từ điển', 'thư viện', 'mô phỏng', 'công cụ', 'nền tảng',
  'người dùng', 'khách hàng', 'thương mại', 'chính sách', 'tăng trưởng', 'rủi ro',
  'lợi nhuận', 'chi phí', 'doanh thu', 'dòng tiền', 'lãi suất', 'tỷ giá', 'giá cả',
  'cung cầu', 'cạnh tranh', 'hiệu quả', 'xu hướng', 'báo cáo', 'hướng dẫn', 'kiến thức',
  'thực hành', 'ứng dụng', 'phát triển', 'chuyển đổi', 'tự động', 'trực tuyến',
  // Chinese generic 2-3 char terms
  '经济', '市场', '数据', '技术', '研究', '投资', '金融', '企业', '产品', '服务',
  '信息', '系统', '分析', '模型', '战略', '管理', '价值', '货币', '银行', '证券',
  '资产', '文章', '课程', '词典', '图书馆', '模拟', '工具', '平台', '用户', '客户',
  '商业', '政策', '增长', '风险', '利润', '成本', '收入', '现金流', '利率', '汇率',
]);

/**
 * Curated strategic concepts / pillars / hubs (highest priority in Layer 1 Lexicon).
 * Strictly pure per language.
 */
export const STRATEGIC_CONCEPTS = {
  vi: [
    ['kinh tế số', '/kinh-te-so/', 100, false],
    ['chuyển đổi số', '/kinh-te-so/', 96, false],
    ['kinh tế nền tảng', '/mo-phong/kinh-te-nen-tang/', 98, false],
    ['tài sản số', '/blockchain-tai-san-so/', 100, false],
    ['trí tuệ nhân tạo', '/ai-cong-nghe/', 100, false],
    ['mô hình ngôn ngữ lớn', '/ai-cong-nghe/', 96, false],
    ['digital marketing', '/digital-marketing/', 100, false],
    ['nghiên cứu khoa học', '/nghien-cuu-khoa-hoc/', 98, false],
    ['phương pháp nghiên cứu định lượng', '/nghien-cuu-khoa-hoc/', 98, false],
    ['tài chính phi tập trung', '/mo-phong/defi-lab/', 96, false],
    ['chính sách tiền tệ', '/mo-phong/chinh-sach-tien-te/', 96, false],
    ['quy tắc Taylor', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['bộ ba bất khả thi', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['lý thuyết trò chơi', '/mo-phong/ly-thuyet-tro-choi-dau-gia/', 96, false],
    ['kinh tế học hành vi', '/mo-phong/kinh-te-hoc-hanh-vi/', 96, false],
    ['tài chính cá nhân', '/mo-phong/tai-chinh-ca-nhan/', 95, false],
    ['vận hành thương mại điện tử', '/mo-phong/van-hanh-thuong-mai-dien-tu/', 95, false],
    ['khởi nghiệp gọi vốn', '/mo-phong/khoi-nghiep-goi-von/', 95, false],
    ['an toàn số', '/mo-phong/an-toan-so/', 94, false],
    ['tín chỉ carbon', '/gia-tin-chi-carbon/', 96, false],
    ['giá vàng hôm nay', '/gia-vang/', 95, false],
    ['lãi suất ngân hàng', '/lai-suat-ngan-hang/', 94, false],
    ['tỷ giá ngoại tệ', '/ty-gia-ngoai-te/', 94, false],
    ['thị trường dự báo', '/du-bao/', 95, false],
    ['từ điển thuật ngữ', '/tu-dien/', 92, false],
    ['thư viện sách', '/thu-vien-sach/', 92, false],
    ['sàn công nghệ', '/san-cong-nghe/', 95, false],
    ['AI Skills', '/ai-skills/', 96, true],
    ['tokenomics', '/mo-phong/tokenomics/', 96, false],
    ['DeFi', '/mo-phong/defi-lab/', 92, true],
    ['Cardano', '/web3-hub/', 90, true],
    ['Web3', '/web3-hub/', 90, true],
    ['blockchain', '/blockchain-tai-san-so/', 90, false],
    ['dRep', '/mo-phong/dao-drep/', 94, true],
    ['Learn & Earn', '/learn-and-earn/', 94, true],
  ],
  en: [
    ['digital economy', '/kinh-te-so/', 100, false],
    ['digital transformation', '/kinh-te-so/', 96, false],
    ['platform economics', '/mo-phong/kinh-te-nen-tang/', 98, false],
    ['digital assets', '/blockchain-tai-san-so/', 100, false],
    ['artificial intelligence', '/ai-cong-nghe/', 100, false],
    ['large language model', '/ai-cong-nghe/', 96, false],
    ['digital marketing', '/digital-marketing/', 100, false],
    ['quantitative research', '/nghien-cuu-khoa-hoc/', 98, false],
    ['decentralized finance', '/mo-phong/defi-lab/', 96, false],
    ['monetary policy', '/mo-phong/chinh-sach-tien-te/', 96, false],
    ['Taylor rule', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['impossible trinity', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['game theory', '/mo-phong/ly-thuyet-tro-choi-dau-gia/', 96, false],
    ['behavioral economics', '/mo-phong/kinh-te-hoc-hanh-vi/', 96, false],
    ['personal finance', '/mo-phong/tai-chinh-ca-nhan/', 95, false],
    ['e-commerce operations', '/mo-phong/van-hanh-thuong-mai-dien-tu/', 95, false],
    ['startup fundraising', '/mo-phong/khoi-nghiep-goi-von/', 95, false],
    ['digital safety', '/mo-phong/an-toan-so/', 94, false],
    ['carbon credit', '/gia-tin-chi-carbon/', 96, false],
    ['prediction market', '/du-bao/', 95, false],
    ['AI Skills', '/ai-skills/', 96, true],
    ['Tech Mall', '/san-cong-nghe/', 95, true],
    ['tokenomics', '/mo-phong/tokenomics/', 96, false],
    ['DeFi', '/mo-phong/defi-lab/', 92, true],
    ['Cardano', '/web3-hub/', 90, true],
    ['Web3', '/web3-hub/', 90, true],
    ['blockchain', '/blockchain-tai-san-so/', 90, false],
    ['dRep', '/mo-phong/dao-drep/', 94, true],
    ['Learn & Earn', '/learn-and-earn/', 94, true],
  ],
  zh: [
    ['数字经济', '/kinh-te-so/', 100, false],
    ['数字化转型', '/kinh-te-so/', 96, false],
    ['平台经济', '/mo-phong/kinh-te-nen-tang/', 98, false],
    ['数字资产', '/blockchain-tai-san-so/', 100, false],
    ['人工智能', '/ai-cong-nghe/', 100, false],
    ['大语言模型', '/ai-cong-nghe/', 96, false],
    ['数字营销', '/digital-marketing/', 100, false],
    ['定量研究', '/nghien-cuu-khoa-hoc/', 98, false],
    ['去中心化金融', '/mo-phong/defi-lab/', 96, false],
    ['货币政策', '/mo-phong/chinh-sach-tien-te/', 96, false],
    ['泰勒规则', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['不可能三角', '/mo-phong/chinh-sach-tien-te/', 95, false],
    ['博弈论', '/mo-phong/ly-thuyet-tro-choi-dau-gia/', 96, false],
    ['行为经济学', '/mo-phong/kinh-te-hoc-hanh-vi/', 96, false],
    ['个人理财', '/mo-phong/tai-chinh-ca-nhan/', 95, false],
    ['电商运营', '/mo-phong/van-hanh-thuong-mai-dien-tu/', 95, false],
    ['创业融资', '/mo-phong/khoi-nghiep-goi-von/', 95, false],
    ['数字安全', '/mo-phong/an-toan-so/', 94, false],
    ['碳信用', '/gia-tin-chi-carbon/', 96, false],
    ['预测市场', '/du-bao/', 95, false],
    ['代币经济学', '/mo-phong/tokenomics/', 96, false],
    ['区块链', '/blockchain-tai-san-so/', 92, false],
    ['AI Skills', '/ai-skills/', 96, true],
    ['DeFi', '/mo-phong/defi-lab/', 92, true],
    ['Cardano', '/web3-hub/', 90, true],
    ['Web3', '/web3-hub/', 90, true],
  ],
};

/**
 * Validate language purity of a candidate term.
 */
export function isTermLanguagePure(term, lang) {
  if (!term || typeof term !== 'string') return false;
  if (lang === 'vi') return !CJK_RE.test(term);
  if (lang === 'en') return !VN_DIACRITIC_RE.test(term) && !CJK_RE.test(term);
  if (lang === 'zh') return !VN_DIACRITIC_RE.test(term);
  return true;
}

/**
 * Determine whether a term passes all 4 Zero False-Positive Guardrails.
 */
export function validateLexiconTerm(rawTerm, lang, explicitCaseSensitive = null) {
  if (!rawTerm || typeof rawTerm !== 'string') return null;
  const term = rawTerm.trim().replace(/\s+/g, ' ');
  if (!term) return null;
  if (!isTermLanguagePure(term, lang)) return null;

  const isCjk = CJK_RE.test(term);
  if (isCjk) {
    // Require >= 3 CJK chars (or mixed CJK+Latin >= 3 chars)
    const cjkLen = (term.match(/[\u4e00-\u9fff]/g) || []).length;
    if (cjkLen < 3 && term.length < 4) return null;
  } else {
    if (term.length < 3) return null;
    if (term.length > 64) return null;
  }

  const lower = term.toLowerCase();
  if (AUTO_LINK_STOPLIST.has(lower)) return null;

  // Reject pure numbers or punctuation-only strings
  if (/^[\d\s.,:%+-]+$/.test(term)) return null;

  // Guardrail 3: Short single-token brand/acronym (3-5 chars) or mixed-case requires caseSensitive = true
  const isSingleWord = !/\s/.test(term) && !isCjk;
  const hasInternalUpper = /[a-z][A-Z]|[A-Z]{2,}/.test(term);
  let caseSensitive = explicitCaseSensitive;
  if (caseSensitive === null || caseSensitive === undefined) {
    if (isSingleWord && (term.length <= 5 || hasInternalUpper)) {
      caseSensitive = true;
    } else {
      caseSensitive = false;
    }
  }

  // If single lowercase word < 6 chars without uppercase brand cue, skip to avoid common noun false positives
  if (isSingleWord && term.length < 6 && term === lower && explicitCaseSensitive !== false) {
    return null;
  }

  return { term, caseSensitive: Boolean(caseSensitive) };
}

/**
 * Build deduplicated, priority-sorted Entity Lexicon for a given language.
 * Each entry: { term, href, priority, caseSensitive }
 */
export function buildEntityLexicon({ lang, glossary = [], techItems = [], skills = [], hubs = [] }) {
  const byKey = new Map();

  const register = (rawTerm, rawHref, priority, explicitCase = null) => {
    const validated = validateLexiconTerm(rawTerm, lang, explicitCase);
    if (!validated) return;
    const href = normalizeCanonicalPath(rawHref);
    if (!href || href === '/') return;
    const key = validated.caseSensitive ? `CS:${validated.term}` : `CI:${validated.term.toLowerCase()}`;
    const prev = byKey.get(key);
    if (!prev || priority > prev.priority) {
      byKey.set(key, {
        term: validated.term,
        href,
        priority,
        caseSensitive: validated.caseSensitive,
      });
    }
  };

  // 1. Strategic concepts (highest priority)
  for (const [term, href, prio, cs] of STRATEGIC_CONCEPTS[lang] || []) {
    register(term, href, prio, cs);
  }

  // 2. Taxonomy & Sim Hubs (min length >= 6 for Latin, >= 3 for CJK)
  for (const h of hubs) {
    const title = h.titles?.[lang] || '';
    if (!title) continue;
    const shortTitle = title.split(/[:—–|]/)[0].trim();
    const minLen = CJK_RE.test(shortTitle) ? 3 : 6;
    if (shortTitle.length >= minLen) {
      register(shortTitle, h.path, 85, null);
    }
  }

  // 3. Glossary terms (high editorial value)
  for (const g of glossary) {
    if (!g?.slug) continue;
    const href = `/tu-dien/${g.slug}/`;
    const candidates = [];
    if (g.name) candidates.push(g.name);
    if (g.term && g.term !== g.name) candidates.push(g.term);
    for (const raw of candidates) {
      // Extract clean label before parentheses, e.g. "Lạm phát (Inflation)" -> "Lạm phát"
      const primary = String(raw).split('(')[0].trim();
      if (primary) register(primary, href, 75, null);
      // Also check parenthetical acronym if >= 3 chars uppercase like "(CPI)", "(ROAS)", "(EBITDA)"
      const paren = /\(([A-Z][A-Z0-9-]{2,7})\)/.exec(String(raw));
      if (paren && !AUTO_LINK_STOPLIST.has(paren[1].toLowerCase())) {
        register(paren[1], href, 74, true);
      }
    }
  }

  // 4. Tech Mall entities (short product name before ":" or "—")
  for (const item of techItems) {
    if (!item?.slug) continue;
    const rawTitle = lang === 'vi' ? (item.titleVi || item.title) : (item.titleEn || item.titleVi || item.title);
    if (!rawTitle) continue;
    const shortName = String(rawTitle).split(/[:—–|]/)[0].trim();
    if (shortName && shortName.split(/\s+/).length <= 3) {
      register(shortName, `/san-cong-nghe/${item.slug}/`, 65, null);
    }
  }

  // 5. AI Skills flagship entities (only short distinctive titles <= 3 words)
  for (const sk of skills) {
    if (!sk?.slug || !sk?.title) continue;
    const shortName = String(sk.title).split(/[:—–|]/)[0].trim();
    if (shortName && shortName.split(/\s+/).length <= 3 && !/skill/i.test(shortName)) {
      register(shortName, `/ai-skills/${sk.slug}/`, 60, null);
    }
  }

  return Array.from(byKey.values()).sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.term.length !== a.term.length) return b.term.length - a.term.length;
    return a.term.localeCompare(b.term);
  });
}

function isWordChar(ch) {
  if (!ch) return false;
  if (CJK_RE.test(ch)) return false; // CJK doesn't use space boundaries
  return /[\p{L}\p{N}_]/u.test(ch);
}

/**
 * Smart Word Boundary check (Section 2.2):
 * - Before start: not letter/digit (except CJK) and not /, @, -, .
 * - After end: not letter/digit (except CJK), /, -, @.
 *   If '.', allowed ONLY when char after '.' is NOT letter/digit (allows end-of-sentence "Ollama.", blocks "ollama.com").
 */
export function hasValidBoundaries(text, start, end, isCjkTerm) {
  const prev = start > 0 ? text[start - 1] : '';
  const next = end < text.length ? text[end] : '';
  const next2 = end + 1 < text.length ? text[end + 1] : '';

  if (prev === '/' || prev === '@' || prev === '-' || prev === '.') return false;
  if (!isCjkTerm && isWordChar(prev)) return false;

  if (next === '/' || next === '@' || next === '-') return false;
  if (next === '.' && isWordChar(next2)) return false;
  if (!isCjkTerm && isWordChar(next)) return false;

  return true;
}

/**
 * Longest-Match-First Trie for O(L) linear-time entity scanning.
 */
export class EntityTrie {
  constructor(entries = []) {
    this.root = { children: new Map(), matches: [] };
    for (const entry of entries) {
      this.insert(entry);
    }
  }

  insert(entry) {
    const key = entry.term.toLowerCase();
    let node = this.root;
    for (let i = 0; i < key.length; i++) {
      const ch = key[i];
      let child = node.children.get(ch);
      if (!child) {
        child = { children: new Map(), matches: [] };
        node.children.set(ch, child);
      }
      node = child;
    }
    node.matches.push(entry);
  }

  /**
   * Find the longest valid match starting at `start` in `text`.
   */
  findLongestAt(text, lowerText, start, seenTargets) {
    let node = this.root;
    let best = null;
    for (let i = start; i < lowerText.length; i++) {
      const child = node.children.get(lowerText[i]);
      if (!child) break;
      node = child;
      if (node.matches.length > 0) {
        const end = i + 1;
        const slice = text.slice(start, end);
        for (const m of node.matches) {
          if (seenTargets.has(m.href)) continue;
          if (m.caseSensitive && slice !== m.term) continue;
          const isCjk = CJK_RE.test(m.term);
          if (!hasValidBoundaries(text, start, end, isCjk)) continue;
          if (!best || end > best.end || (end === best.end && m.priority > best.entry.priority)) {
            best = { start, end, entry: m };
          }
        }
      }
    }
    return best;
  }
}

const ALLOWED_TEXT_PARENTS = new Set(['p', 'li', 'dd']);
const FORBIDDEN_ANCESTORS = new Set([
  'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'code', 'pre', 'kbd', 'script', 'style', 'button',
  'strong', 'b', 'th', 'dt', 'figcaption', 'figure', 'svg', 'textarea',
]);
const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const HTML_TOKEN_RE = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g;
const HTML_ENTITY_RE = /&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g;

function escapeHtmlAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Scan and link a single text node while protecting HTML entities.
 */
function linkTextNode(text, trie, seenTargets, budget, lang) {
  if (!text || text.length < 3 || budget.docRemaining <= 0 || budget.blockRemaining <= 0) {
    return text;
  }

  // Record HTML entity spans so we never match inside &amp;, &quot;, &#39;, etc.
  const entitySpans = [];
  HTML_ENTITY_RE.lastIndex = 0;
  let em;
  while ((em = HTML_ENTITY_RE.exec(text)) !== null) {
    entitySpans.push([em.index, em.index + em[0].length]);
  }
  const overlapsEntity = (s, e) => entitySpans.some(([es, ee]) => s < ee && e > es);

  const lowerText = text.toLowerCase();
  let out = '';
  let cursor = 0;
  let i = 0;

  while (i < text.length && budget.docRemaining > 0 && budget.blockRemaining > 0) {
    if (!trie.root.children.has(lowerText[i])) {
      i++;
      continue;
    }
    const match = trie.findLongestAt(text, lowerText, i, seenTargets);
    if (match && !overlapsEntity(match.start, match.end)) {
      const matchedSlice = text.slice(match.start, match.end);
      const href = localizePath(match.entry.href, lang);
      out += text.slice(cursor, match.start);
      out += `<a href="${escapeHtmlAttr(href)}" data-internal-link="true" class="vne-ilink">${matchedSlice}</a>`;
      seenTargets.add(match.entry.href);
      budget.docRemaining--;
      budget.blockRemaining--;
      budget.insertedCount++;
      cursor = match.end;
      i = match.end;
    } else {
      i++;
    }
  }

  if (cursor === 0) return text;
  return out + text.slice(cursor);
}

/**
 * Layer 1 Safe HTML AST Auto-Linker.
 */
export function linkHtmlContent(html, {
  trie,
  selfPath,
  lang = 'vi',
  maxLinksPerDoc = 4,
  maxLinksPerBlock = 2,
} = {}) {
  if (!html || typeof html !== 'string' || !trie) {
    return { html: html || '', insertedCount: 0, targets: [] };
  }

  const selfCanonical = normalizeCanonicalPath(selfPath || '/');
  const seenTargets = new Set([selfCanonical]);

  // Pre-scan existing internal <a href="..."> so we never duplicate an already-linked target
  const existingHrefRe = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi;
  let hm;
  while ((hm = existingHrefRe.exec(html)) !== null) {
    const rawHref = hm[1];
    if (rawHref.startsWith('/') || /^https?:\/\/(?:www\.)?vneconomics\.com\//i.test(rawHref)) {
      seenTargets.add(normalizeCanonicalPath(rawHref));
    }
  }

  const beforeSize = seenTargets.size;
  const tagStack = [];
  let forbiddenDepth = 0;
  let allowedDepth = 0;

  const budget = {
    docRemaining: maxLinksPerDoc,
    blockRemaining: maxLinksPerBlock,
    insertedCount: 0,
  };

  HTML_TOKEN_RE.lastIndex = 0;
  const tokens = html.match(HTML_TOKEN_RE);
  if (!tokens) return { html, insertedCount: 0, targets: [] };

  const outTokens = new Array(tokens.length);

  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    if (tok.startsWith('<!--')) {
      outTokens[t] = tok;
      continue;
    }
    if (tok.startsWith('<')) {
      const isClose = tok.startsWith('</');
      const nameMatch = /^<\/?([a-zA-Z0-9]+)/.exec(tok);
      const tagName = nameMatch ? nameMatch[1].toLowerCase() : '';
      const isSelfClosing = tok.endsWith('/>') || VOID_TAGS.has(tagName);

      if (!isClose && !isSelfClosing && tagName) {
        tagStack.push(tagName);
        if (FORBIDDEN_ANCESTORS.has(tagName)) forbiddenDepth++;
        if (ALLOWED_TEXT_PARENTS.has(tagName)) {
          allowedDepth++;
          budget.blockRemaining = maxLinksPerBlock;
        }
      } else if (isClose && tagName) {
        // Pop until matching tag (resilient against malformed HTML)
        for (let s = tagStack.length - 1; s >= 0; s--) {
          const popped = tagStack.pop();
          if (FORBIDDEN_ANCESTORS.has(popped)) forbiddenDepth = Math.max(0, forbiddenDepth - 1);
          if (ALLOWED_TEXT_PARENTS.has(popped)) allowedDepth = Math.max(0, allowedDepth - 1);
          if (popped === tagName) break;
        }
      }
      outTokens[t] = tok;
      continue;
    }

    // Text node
    if (allowedDepth > 0 && forbiddenDepth === 0 && budget.docRemaining > 0 && budget.blockRemaining > 0) {
      outTokens[t] = linkTextNode(tok, trie, seenTargets, budget, lang);
    } else {
      outTokens[t] = tok;
    }
  }

  const insertedTargets = Array.from(seenTargets).slice(beforeSize);
  return {
    html: outTokens.join(''),
    insertedCount: budget.insertedCount,
    targets: insertedTargets,
  };
}

/* ============================================================================
 * LAYER 2: UNIFIED TF-IDF SPARSE VECTORS + BALANCED GRAPH + CROSS-SILO BRIDGES
 * ============================================================================ */

const TFIDF_STOPWORDS = new Set([
  // English
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'have', 'has', 'had',
  'not', 'but', 'what', 'all', 'can', 'her', 'his', 'one', 'our', 'out', 'you', 'your', 'about',
  'into', 'more', 'other', 'than', 'then', 'them', 'these', 'they', 'will', 'would', 'there',
  'their', 'which', 'when', 'where', 'how', 'why', 'who', 'its', 'also', 'been', 'being', 'does',
  'each', 'just', 'like', 'make', 'many', 'most', 'much', 'must', 'only', 'over', 'such', 'take',
  'very', 'well', 'using', 'used', 'based', 'between', 'through', 'under', 'after', 'before',
  // Vietnamese
  'của', 'và', 'các', 'là', 'trong', 'cho', 'với', 'được', 'một', 'những', 'không', 'có', 'về',
  'từ', 'khi', 'như', 'để', 'tại', 'theo', 'trên', 'đến', 'này', 'đó', 'sau', 'trước', 'giữa',
  'nhiều', 'hơn', 'nhất', 'cũng', 'nhưng', 'hoặc', 'nếu', 'thì', 'vào', 'lại', 'qua', 'cách',
  'người', 'việc', 'năm', 'ngày', 'tháng', 'bạn', 'chúng', 'tôi', 'họ', 'đang', 'sẽ', 'đã',
  'bởi', 'nên', 'cần', 'phải', 'thể', 'vẫn', 'còn', 'chỉ', 'rất', 'mà', 'nào', 'gì', 'sao',
  'vneconomics', 'vietnam', 'việt', 'nam',
]);

/**
 * Tokenize multilingual text (Vietnamese + English words + CJK bigrams).
 */
export function tokenizeText(text) {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const tokens = [];

  // Latin / Vietnamese words (>= 2 chars)
  const wordRe = /[\p{L}\p{N}]+/gu;
  let m;
  while ((m = wordRe.exec(lower)) !== null) {
    const tok = m[0];
    if (CJK_RE.test(tok)) {
      // Emit CJK 2-grams for Chinese semantic matching
      const chars = Array.from(tok);
      if (chars.length === 1) continue;
      for (let i = 0; i < chars.length - 1; i++) {
        tokens.push(chars[i] + chars[i + 1]);
      }
    } else if (tok.length >= 2 && !/^\d+$/.test(tok) && !TFIDF_STOPWORDS.has(tok)) {
      tokens.push(tok);
    }
  }
  return tokens;
}

/**
 * Build top-32 L2-normalized TF-IDF sparse vectors + inverted index across all nodes.
 * Each node: { id, path, type, group, facets: string[], quality: number, fields: { title, tags, summary, extra } }
 */
export function buildTfIdfIndex(nodes, { topKFeatures = 32, maxDfRatio = 0.6 } = {}) {
  const N = nodes.length;
  const df = new Map();
  const rawTfs = new Array(N);

  const FIELD_WEIGHTS = [
    ['title', 3.0],
    ['tags', 2.5],
    ['summary', 1.6],
    ['extra', 0.8],
  ];

  for (let idx = 0; idx < N; idx++) {
    const node = nodes[idx];
    const tf = new Map();
    const seenInDoc = new Set();

    for (const [field, weight] of FIELD_WEIGHTS) {
      const val = node.fields?.[field];
      if (!val) continue;
      const text = Array.isArray(val) ? val.join(' ') : String(val);
      const toks = tokenizeText(text);
      for (const tok of toks) {
        tf.set(tok, (tf.get(tok) || 0) + weight);
        seenInDoc.add(tok);
      }
    }

    for (const tok of seenInDoc) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
    rawTfs[idx] = tf;
  }

  const maxDf = Math.max(2, Math.floor(N * maxDfRatio));
  const vectors = new Array(N);
  const invertedIndex = new Map();

  for (let idx = 0; idx < N; idx++) {
    const tf = rawTfs[idx];
    const weighted = [];
    for (const [tok, count] of tf.entries()) {
      const docFreq = df.get(tok) || 1;
      if (N > 10 && docFreq > maxDf) continue;
      const idf = Math.log((N + 1) / (docFreq + 1)) + 1;
      weighted.push([tok, Math.log1p(count) * idf]);
    }
    weighted.sort((a, b) => b[1] - a[1]);
    const top = weighted.slice(0, topKFeatures);
    let normSq = 0;
    for (let i = 0; i < top.length; i++) normSq += top[i][1] * top[i][1];
    const norm = Math.sqrt(normSq) || 1;

    const vec = new Map();
    for (let i = 0; i < top.length; i++) {
      const [tok, val] = top[i];
      const w = val / norm;
      vec.set(tok, w);
      let postings = invertedIndex.get(tok);
      if (!postings) {
        postings = [];
        invertedIndex.set(tok, postings);
      }
      postings.push([idx, w]);
    }
    vectors[idx] = vec;
  }

  return { vectors, invertedIndex };
}

function facetOverlap(aFacets, bFacets) {
  if (!aFacets?.length || !bFacets?.length) return 0;
  const setA = new Set(aFacets);
  let shared = 0;
  for (const f of bFacets) {
    if (setA.has(f)) shared++;
  }
  if (shared === 0) return 0;
  return shared / Math.sqrt(setA.size * bFacets.length);
}

/**
 * Compute top-M candidate similarities for every node within an allowed target predicate
 * using the inverted index (fast O(N * avg_postings)).
 */
export function computeCandidatesForNodes(nodes, tfidf, {
  sourceIndices,
  targetFilter,
  maxCandidates = 48,
  weights = { cosine: 6.0, facet: 2.2, sameGroup: 1.0, quality: 0.35 },
}) {
  const { vectors, invertedIndex } = tfidf;
  const allCandidates = new Map();

  for (const uIdx of sourceIndices) {
    const uNode = nodes[uIdx];
    const uVec = vectors[uIdx];
    const dotAcc = new Map();

    for (const [tok, uw] of uVec.entries()) {
      const postings = invertedIndex.get(tok);
      if (!postings) continue;
      for (let p = 0; p < postings.length; p++) {
        const [vIdx, vw] = postings[p];
        if (vIdx === uIdx) continue;
        dotAcc.set(vIdx, (dotAcc.get(vIdx) || 0) + uw * vw);
      }
    }

    const scored = [];
    for (const [vIdx, cosine] of dotAcc.entries()) {
      const vNode = nodes[vIdx];
      if (!targetFilter(uNode, vNode)) continue;
      const fOv = facetOverlap(uNode.facets, vNode.facets);
      const sameG = uNode.group && vNode.group && uNode.group === vNode.group ? 1 : 0;
      const qual = vNode.quality || 0;
      const score =
        weights.cosine * cosine +
        weights.facet * fOv +
        weights.sameGroup * sameG +
        weights.quality * qual;
      scored.push({ idx: vIdx, score });
    }

    // Fallback: if sparse TF-IDF yields fewer than maxCandidates, fill from same-group/valid targets
    if (scored.length < Math.min(maxCandidates, 12)) {
      const seen = new Set(scored.map((s) => s.idx));
      for (let vIdx = 0; vIdx < nodes.length; vIdx++) {
        if (vIdx === uIdx || seen.has(vIdx)) continue;
        const vNode = nodes[vIdx];
        if (!targetFilter(uNode, vNode)) continue;
        const fOv = facetOverlap(uNode.facets, vNode.facets);
        const sameG = uNode.group && vNode.group && uNode.group === vNode.group ? 1 : 0;
        const qual = vNode.quality || 0;
        const score = weights.facet * fOv + weights.sameGroup * sameG + weights.quality * qual + 0.05 * detHash01(uNode.path, vNode.path);
        scored.push({ idx: vIdx, score });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return nodes[a.idx].path.localeCompare(nodes[b.idx].path);
    });

    allCandidates.set(uIdx, scored.slice(0, maxCandidates));
  }

  return allCandidates;
}

/**
 * Layer 2 Balanced Directed Graph Builder:
 *  - Niche-first source ordering
 *  - Phase 1: Soft In-Degree Penalty: S(u, v) - lambda * ln(1 + inDegree(v)) + 1e-4 * detHash01(u, v)
 *  - Phase 2: Zero-Orphan Rescue guaranteeing inDegree >= minInDegree for every node in the silo
 */
export function buildBalancedSiloGraph(nodes, tfidf, {
  siloType,
  outDegree = 4,
  minInDegree = 3,
  lambda = 2.2,
  maxCandidates = 48,
}) {
  const siloIndices = [];
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].type === siloType) siloIndices.push(i);
  }

  const N = siloIndices.length;
  const edges = new Map(); // uIdx -> Array<{ idx, score }>
  const inDegree = new Map();
  for (const idx of siloIndices) {
    edges.set(idx, []);
    inDegree.set(idx, 0);
  }

  if (N <= 1) {
    return { edges, inDegree };
  }

  const effOut = Math.min(outDegree, N - 1);
  const effMinIn = Math.min(minInDegree, effOut);

  const candidates = computeCandidatesForNodes(nodes, tfidf, {
    sourceIndices: siloIndices,
    targetFilter: (u, v) => v.type === siloType && u.path !== v.path,
    maxCandidates: Math.max(maxCandidates, effOut * 4),
  });

  // Niche-first ordering: ascending sum of top-5 candidate scores
  const orderedSources = [...siloIndices].sort((a, b) => {
    const topSum = (idx) => (candidates.get(idx) || []).slice(0, 5).reduce((s, c) => s + c.score, 0);
    const diff = topSum(a) - topSum(b);
    if (Math.abs(diff) > 1e-9) return diff;
    return nodes[a].path.localeCompare(nodes[b].path);
  });

  // Phase 1: Greedy with soft in-degree penalty
  for (const uIdx of orderedSources) {
    const cands = candidates.get(uIdx) || [];
    const chosen = [];
    const chosenSet = new Set();

    for (let slot = 0; slot < effOut; slot++) {
      let bestCand = null;
      let bestEff = -Infinity;
      for (let c = 0; c < cands.length; c++) {
        const cand = cands[c];
        if (chosenSet.has(cand.idx)) continue;
        const deg = inDegree.get(cand.idx) || 0;
        const eff = cand.score - lambda * Math.log(1 + deg) + 1e-4 * detHash01(nodes[uIdx].path, nodes[cand.idx].path);
        if (eff > bestEff) {
          bestEff = eff;
          bestCand = cand;
        }
      }
      if (!bestCand) break;
      chosen.push(bestCand);
      chosenSet.add(bestCand.idx);
      inDegree.set(bestCand.idx, (inDegree.get(bestCand.idx) || 0) + 1);
    }

    // Keep chosen sorted by raw similarity score descending for best UX
    chosen.sort((a, b) => b.score - a.score);
    edges.set(uIdx, chosen);
  }

  // Phase 2: Zero-Orphan Rescue (guarantee inDegree >= effMinIn)
  const underLinked = siloIndices
    .filter((idx) => (inDegree.get(idx) || 0) < effMinIn)
    .sort((a, b) => (inDegree.get(a) || 0) - (inDegree.get(b) || 0) || nodes[a].path.localeCompare(nodes[b].path));

  for (const wIdx of underLinked) {
    // Build neighbor list for w sorted by similarity S(u, w) descending
    const neighbors = (candidates.get(wIdx) || []).map((c) => c.idx);
    // Append all other silo nodes deterministically as fallback donors
    const neighborSet = new Set(neighbors);
    const fallbackDonors = siloIndices
      .filter((idx) => idx !== wIdx && !neighborSet.has(idx))
      .sort((a, b) => detHash01(nodes[wIdx].path, nodes[b].path) - detHash01(nodes[wIdx].path, nodes[a].path));
    const donorOrder = [...neighbors, ...fallbackDonors];

    for (const uIdx of donorOrder) {
      if ((inDegree.get(wIdx) || 0) >= effMinIn) break;
      const uEdges = edges.get(uIdx);
      if (!uEdges || uEdges.length === 0) continue;
      if (uEdges.some((e) => e.idx === wIdx)) continue;

      // Find the lowest-ranked target in uEdges whose inDegree > effMinIn
      let dropPos = -1;
      for (let pos = uEdges.length - 1; pos >= 0; pos--) {
        const vDrop = uEdges[pos].idx;
        if ((inDegree.get(vDrop) || 0) > effMinIn) {
          dropPos = pos;
          break;
        }
      }
      if (dropPos === -1) continue;

      const dropped = uEdges[dropPos];
      const scoreUW = (candidates.get(uIdx) || []).find((c) => c.idx === wIdx)?.score ?? 0.1;
      uEdges[dropPos] = { idx: wIdx, score: scoreUW };
      inDegree.set(dropped.idx, Math.max(0, (inDegree.get(dropped.idx) || 1) - 1));
      inDegree.set(wIdx, (inDegree.get(wIdx) || 0) + 1);
    }
  }

  return { edges, inDegree };
}

/**
 * Layer 2 Cross-Silo Bridges:
 * Connects every source node to top relevant targets from OTHER silos (e.g. Post -> Glossary, Book, Course, Tech/Skill, Sim Lab).
 */
export function buildCrossSiloBridges(nodes, tfidf, {
  sourceTypes = ['post', 'product', 'course', 'glossary', 'static'],
  maxTotal = 4,
  perTypeCaps = { glossary: 2, post: 2, product: 1, course: 1, hub: 1, tech: 1, skill: 1 },
  lambda = 1.4,
} = {}) {
  const sourceSet = new Set(sourceTypes);
  const sourceIndices = [];
  for (let i = 0; i < nodes.length; i++) {
    if (sourceSet.has(nodes[i].type)) sourceIndices.push(i);
  }

  const candidates = computeCandidatesForNodes(nodes, tfidf, {
    sourceIndices,
    targetFilter: (u, v) => v.type !== u.type && u.path !== v.path,
    maxCandidates: 48,
    weights: { cosine: 6.5, facet: 2.0, sameGroup: 0.8, quality: 0.25 },
  });

  const crossInDegree = new Map();
  const bridges = new Map();

  for (const uIdx of sourceIndices) {
    const cands = candidates.get(uIdx) || [];
    const chosen = [];
    const typeCounts = new Map();
    const chosenSet = new Set();

    for (let slot = 0; slot < maxTotal; slot++) {
      let best = null;
      let bestEff = -Infinity;

      for (let c = 0; c < cands.length; c++) {
        const cand = cands[c];
        if (chosenSet.has(cand.idx)) continue;
        const vNode = nodes[cand.idx];
        const cap = perTypeCaps[vNode.type] ?? 1;
        if ((typeCounts.get(vNode.type) || 0) >= cap) continue;
        // Require a minimal semantic relevance so cross-silo links feel genuinely helpful
        if (cand.score < 0.35 && chosen.length >= 2) continue;

        const deg = crossInDegree.get(cand.idx) || 0;
        const eff = cand.score - lambda * Math.log(1 + deg) + 1e-4 * detHash01(nodes[uIdx].path, vNode.path);
        if (eff > bestEff) {
          bestEff = eff;
          best = cand;
        }
      }

      if (!best) break;
      const vType = nodes[best.idx].type;
      chosen.push(best);
      chosenSet.add(best.idx);
      typeCounts.set(vType, (typeCounts.get(vType) || 0) + 1);
      crossInDegree.set(best.idx, (crossInDegree.get(best.idx) || 0) + 1);
    }

    bridges.set(uIdx, chosen);
  }

  return { bridges, crossInDegree };
}
