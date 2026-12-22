/**
 * Toán của Phòng Thí nghiệm SEO & Tìm kiếm AI. Không phụ thuộc React, chạy được bằng node:test.
 * BM25 có bảng đóng góp từng từ, chọn từ khóa theo ngân sách giờ, PageRank nội bộ, bộ đọc robots.txt theo RFC 9309,
 * phân rã thay đổi click (LMDI), máy trả lời AI rút gọn (tách câu hỏi con → truy hồi đoạn → trích dẫn), đấu trường 12 tháng.
 */
import { AIO_DROP, CTR_TOP3, SEER_CTR } from './seData.ts';

/* ─────────────── 1. BM25 ─────────────── */

const CJK = /[\u3400-\u9fff]/;

/** Tách âm tiết (Việt), từ (Anh), chữ (Trung). phrases = thêm cụm hai đơn vị liền nhau. */
export function tokenize(text: string, phrases = false): string[] {
  const runs = text.toLowerCase().normalize('NFC').split(/[.,;:!?()"“”。，；：！？、\n]+/);
  const out: string[] = [];
  for (const run of runs) {
    const units: string[] = [];
    for (const raw of run.match(/[\p{L}\p{N}]+/gu) ?? []) {
      let buf = '';
      for (const ch of raw) {
        if (CJK.test(ch)) {
          if (buf) units.push(buf);
          buf = '';
          units.push(ch);
        } else buf += ch;
      }
      if (buf) units.push(buf);
    }
    out.push(...units);
    if (phrases) for (let i = 0; i + 1 < units.length; i++) out.push(`${units[i]} ${units[i + 1]}`);
  }
  return out;
}

export interface SeoDoc {
  id: string;
  title: string;
  body: string;
}
export interface Bm25Options {
  k1: number;
  b: number;
  /** Một lần xuất hiện ở tiêu đề tính bằng bao nhiêu lần ở thân bài. */
  titleWeight: number;
  phrases: boolean;
}
export interface TermScore {
  term: string;
  tf: number;
  idf: number;
  score: number;
}
export interface RankedDoc {
  id: string;
  score: number;
  length: number;
  terms: TermScore[];
}

export const BM25_DEFAULT: Bm25Options = { k1: 1.2, b: 0.75, titleWeight: 3, phrases: true };

export function bm25Rank(docs: SeoDoc[], query: string, o: Bm25Options = BM25_DEFAULT): RankedDoc[] {
  const terms = [...new Set(tokenize(query, o.phrases))];
  const parsed = docs.map((d) => {
    const tf = new Map<string, number>();
    const title = tokenize(d.title, o.phrases);
    const body = tokenize(d.body, o.phrases);
    for (const w of title) tf.set(w, (tf.get(w) ?? 0) + o.titleWeight);
    for (const w of body) tf.set(w, (tf.get(w) ?? 0) + 1);
    return { id: d.id, tf, length: tokenize(d.body).length + tokenize(d.title).length };
  });
  const avg = parsed.reduce((s, d) => s + d.length, 0) / Math.max(1, parsed.length) || 1;
  const n = parsed.length;
  return parsed
    .map((d) => {
      const rows = terms.map((term) => {
        const df = parsed.filter((x) => x.tf.has(term)).length;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        const tf = d.tf.get(term) ?? 0;
        return { term, tf, idf, score: idf * tfSaturation(tf, d.length / avg, o.k1, o.b) };
      });
      return { id: d.id, length: d.length, terms: rows, score: rows.reduce((s, r) => s + r.score, 0) };
    })
    .sort((a, c) => c.score - a.score);
}

/** Phần bão hòa của BM25: tối đa k1 + 1 dù lặp từ bao nhiêu lần. */
export const tfSaturation = (tf: number, lengthRatio: number, k1: number, b: number): number =>
  tf <= 0 ? 0 : (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * lengthRatio));

/* ─────────────── 2. CTR và chọn từ khóa ─────────────── */

export type CtrCurve = '2025' | '2026';

/** Vị trí 1–3 là số đo của SE Ranking; giữa hai mốc nội suy log-log, sau vị trí 3 ngoại suy giảm theo lũy thừa. */
export function ctrAt(position: number, curve: CtrCurve = '2025'): number {
  const [p1, p2, p3] = CTR_TOP3[curve];
  const p = Math.max(1, position);
  const lerp = (x0: number, y0: number, x1: number, y1: number) => Math.exp(Math.log(y0) + ((Math.log(p) - Math.log(x0)) / (Math.log(x1) - Math.log(x0))) * (Math.log(y1) - Math.log(y0)));
  if (p <= 2) return lerp(1, p1, 2, p2);
  if (p <= 3) return lerp(2, p2, 3, p3);
  const slope = Math.log(p1 / p3) / Math.log(3);
  return p3 * (p / 3) ** -slope;
}

/** Mức giảm CTR khi có AI Overview theo vị trí (Ahrefs 2/2026); ngoài top 10 giữ bằng vị trí 10. */
export function aioDrop(position: number): number {
  const p = Math.min(10, Math.max(1, position));
  const i = Math.floor(p);
  const a = AIO_DROP[i - 1];
  const c = AIO_DROP[Math.min(9, i)];
  return a + (c - a) * (p - i);
}

export interface Keyword {
  id: string;
  volume: number;
  /** Độ khó 0–100, cùng thang với sức mạnh website. */
  difficulty: number;
  /** Tỷ lệ lượt tìm có AI Overview. */
  aio: number;
  /** Tỷ lệ mua sau khi click. */
  cr: number;
  hours: number;
}
export interface KeywordResult extends Keyword {
  position: number;
  clicks: number;
  orders: number;
  profit: number;
}

/** Vị trí kỳ vọng: khó hơn sức website thì tụt nhanh ra các trang sau. Hàm minh họa. */
export const expectedPosition = (difficulty: number, strength: number): number => 1 + 79 / (1 + Math.exp(-(difficulty - strength - 22) / 8));

export function evaluateKeyword(k: Keyword, strength: number, marginPerOrder: number): KeywordResult {
  const position = expectedPosition(k.difficulty, strength);
  const clicks = k.volume * ctrAt(position) * (1 - k.aio * aioDrop(position));
  const orders = clicks * k.cr;
  return { ...k, position, clicks, orders, profit: orders * marginPerOrder };
}

/** Duyệt mọi tổ hợp (tối đa 12 từ khóa) để tìm kế hoạch lãi nhất trong số giờ cho phép. */
export function bestPlan(rows: KeywordResult[], hours: number): string[] {
  let best = 0;
  let mask = 0;
  for (let m = 0; m < 1 << rows.length; m++) {
    let h = 0;
    let p = 0;
    for (let i = 0; i < rows.length; i++)
      if (m & (1 << i)) {
        h += rows[i].hours;
        p += rows[i].profit;
      }
    if (h <= hours && p > best) {
      best = p;
      mask = m;
    }
  }
  return rows.filter((_, i) => mask & (1 << i)).map((r) => r.id);
}

/** Cách chọn hay gặp: lấy từ khóa có lượt tìm cao nhất cho tới khi hết giờ. */
export function volumePlan(rows: KeywordResult[], hours: number): string[] {
  const out: string[] = [];
  let left = hours;
  for (const r of [...rows].sort((a, b) => b.volume - a.volume))
    if (r.hours <= left) {
      out.push(r.id);
      left -= r.hours;
    }
  return out;
}

export function planTotals(rows: KeywordResult[], ids: string[]) {
  const pick = rows.filter((r) => ids.includes(r.id));
  const sum = (f: (r: KeywordResult) => number) => pick.reduce((s, r) => s + f(r), 0);
  return { hours: sum((r) => r.hours), volume: sum((r) => r.volume), clicks: sum((r) => r.clicks), orders: sum((r) => r.orders), profit: sum((r) => r.profit) };
}

/* ─────────────── 3. PageRank nội bộ ─────────────── */

export interface SitePage {
  id: string;
  /** Tỷ trọng liên kết từ website khác trỏ tới trang này. */
  external: number;
}
export type LinkPair = readonly [string, string];

export interface PageRankRow {
  id: string;
  rank: number;
  depth: number | null;
  inlinks: number;
  outlinks: number;
}

export function pageRank(pages: SitePage[], links: LinkPair[], home: string, damping = 0.85): PageRankRow[] {
  const idx = new Map(pages.map((p, i) => [p.id, i]));
  const n = pages.length;
  const extSum = pages.reduce((s, p) => s + p.external, 0) || 1;
  const jump = pages.map((p) => p.external / extSum);
  const uniq = [...new Set(links.filter(([a, b]) => a !== b && idx.has(a) && idx.has(b)).map(([a, b]) => `${a}>${b}`))].map((s) => s.split('>'));
  const out: number[][] = pages.map(() => []);
  const inl = pages.map(() => 0);
  for (const [a, b] of uniq) {
    out[idx.get(a) as number].push(idx.get(b) as number);
    inl[idx.get(b) as number]++;
  }
  let r = jump.slice();
  for (let it = 0; it < 200; it++) {
    const next = new Array<number>(n).fill(0);
    let dangling = 0;
    for (let i = 0; i < n; i++) {
      if (!out[i].length) dangling += r[i];
      for (const j of out[i]) next[j] += (damping * r[i]) / out[i].length;
    }
    for (let i = 0; i < n; i++) next[i] += (1 - damping + damping * dangling) * jump[i];
    const diff = next.reduce((s, v, i) => s + Math.abs(v - r[i]), 0);
    r = next;
    if (diff < 1e-12) break;
  }
  const depth: (number | null)[] = pages.map(() => null);
  const h = idx.get(home) as number;
  depth[h] = 0;
  const queue = [h];
  while (queue.length) {
    const i = queue.shift() as number;
    for (const j of out[i])
      if (depth[j] === null) {
        depth[j] = (depth[i] as number) + 1;
        queue.push(j);
      }
  }
  return pages.map((p, i) => ({ id: p.id, rank: r[i], depth: depth[i], inlinks: inl[i], outlinks: out[i].length }));
}

/* ─────────────── 4. robots.txt và thẻ robots ─────────────── */

interface RobotsRule {
  allow: boolean;
  path: string;
}
export interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
}

export function parseRobots(txt: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let cur: RobotsGroup | null = null;
  let collecting = false;
  for (const line of txt.split(/\r?\n/)) {
    const m = line.replace(/#.*$/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      if (!cur || !collecting) {
        cur = { agents: [], rules: [] };
        groups.push(cur);
        collecting = true;
      }
      cur.agents.push(m[2].toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && cur) {
      collecting = false;
      if (m[2]) cur.rules.push({ allow: key === 'allow', path: m[2] });
    }
  }
  return groups;
}

function ruleMatches(rule: string, path: string): boolean {
  const end = rule.endsWith('$');
  const body = (end ? rule.slice(0, -1) : rule).split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${body}${end ? '$' : ''}`).test(path);
}

/** RFC 9309: nhóm trùng tên bot được ưu tiên, không có thì dùng nhóm *; quy tắc dài nhất thắng, bằng nhau thì Allow thắng. */
export function robotsAllowed(txt: string, agent: string, path: string): boolean {
  const groups = parseRobots(txt);
  const own = groups.filter((g) => g.agents.includes(agent.toLowerCase()));
  const use = own.length ? own : groups.filter((g) => g.agents.includes('*'));
  let best: RobotsRule | null = null;
  for (const r of use.flatMap((g) => g.rules)) {
    if (!ruleMatches(r.path, path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return best ? best.allow : true;
}

export type RobotsMeta = 'none' | 'noindex' | 'nosnippet' | 'max50';
export interface PageControls {
  robots: string;
  path: string;
  meta: RobotsMeta;
  /** Nút bật/tắt tính năng AI tạo sinh của Tìm kiếm trong Search Console. */
  searchGenAi: boolean;
}
/** yes: có · limited: có nhưng bị giới hạn · no: không · unknown: không kiểm soát được bằng robots.txt */
export type Access = 'yes' | 'limited' | 'no' | 'unknown';
export type SurfaceId = 'google' | 'aio' | 'gemini' | 'gptSearch' | 'gptTrain' | 'gptUser' | 'claudeSearch' | 'claudeTrain' | 'claudeUser' | 'pplxSearch' | 'pplxUser';

export function surfaceAccess(c: PageControls): Record<SurfaceId, Access> {
  const ok = (bot: string) => robotsAllowed(c.robots, bot, c.path);
  const crawl = ok('Googlebot');
  // Bị chặn thu thập thì Google không đọc được thẻ meta, nên noindex mất tác dụng và URL trơ vẫn có thể hiện.
  const google: Access = !crawl ? 'limited' : c.meta === 'noindex' ? 'no' : c.meta === 'none' ? 'yes' : 'limited';
  const aio: Access = !crawl || !c.searchGenAi || c.meta === 'noindex' || c.meta === 'nosnippet' ? 'no' : c.meta === 'max50' ? 'limited' : 'yes';
  const yn = (bot: string): Access => (ok(bot) ? 'yes' : 'no');
  return {
    google,
    aio,
    gemini: yn('Google-Extended'),
    gptSearch: yn('OAI-SearchBot'),
    gptTrain: yn('GPTBot'),
    gptUser: ok('ChatGPT-User') ? 'yes' : 'unknown',
    claudeSearch: yn('Claude-SearchBot'),
    claudeTrain: yn('ClaudeBot'),
    claudeUser: yn('Claude-User'),
    pplxSearch: yn('PerplexityBot'),
    pplxUser: ok('Perplexity-User') ? 'yes' : 'unknown',
  };
}

/* ─────────────── 5. AI Overview và phân rã click ─────────────── */

export interface AioInput {
  impressions: number;
  position: number;
  /** Tỷ lệ lượt hiển thị có AI Overview. */
  share: number;
  /** Trong số đó, tỷ lệ trang được trích dẫn. */
  cited: number;
}

/** Hai cách ước lượng: Ahrefs theo vị trí, Seer theo việc có được trích dẫn hay không. */
export function aioClicks(i: AioInput) {
  const base = i.impressions * ctrAt(i.position);
  const ahrefs = base * (1 - i.share * aioDrop(i.position));
  const f = (i.cited * SEER_CTR.cited + (1 - i.cited) * SEER_CTR.notCited) / SEER_CTR.noAio;
  const seer = base * (1 - i.share + i.share * f);
  return { base, ahrefs, seer };
}

export interface GscPeriod {
  impressions: number;
  clicks: number;
  position: number;
}

/** Phân rã LMDI: click = hiển thị × CTR kỳ vọng ở vị trí đó × phần còn lại. Ba phần cộng lại đúng bằng thay đổi thật. */
export function decomposeClicks(a: GscPeriod, b: GscPeriod) {
  const L = Math.abs(a.clicks - b.clicks) < 1e-9 ? a.clicks : (b.clicks - a.clicks) / Math.log(b.clicks / a.clicks);
  const rest = (p: GscPeriod) => p.clicks / p.impressions / ctrAt(p.position);
  return {
    total: b.clicks - a.clicks,
    demand: L * Math.log(b.impressions / a.impressions),
    position: L * Math.log(ctrAt(b.position) / ctrAt(a.position)),
    ctr: L * Math.log(rest(b) / rest(a)),
  };
}

/* ─────────────── 6. Máy trả lời AI rút gọn ─────────────── */

export interface Passage {
  id: string;
  source: string;
  text: string;
  /** Các câu hỏi con mà đoạn này thực sự trả lời (gắn nhãn tay, đóng vai bước xếp hạng lại). */
  answers: number[];
}
export interface AnswerSentence {
  sub: number;
  passage: Passage | null;
  words: number;
  score: number;
}

/** Mỗi câu hỏi con: BM25 × uy tín nguồn để truy hồi, bỏ đoạn không trả lời được, lấy đoạn đầu bảng làm một câu có trích dẫn. */
export function generateAnswer(passages: Passage[], subQueries: string[], authority: Record<string, number>): AnswerSentence[] {
  const docs = passages.map((p) => ({ id: p.id, title: '', body: p.text }));
  return subQueries.map((q, sub) => {
    const ranked = bm25Rank(docs, q, { ...BM25_DEFAULT, titleWeight: 0 })
      .map((r) => {
        const passage = passages.find((p) => p.id === r.id) as Passage;
        return { passage, score: r.score * (0.6 + 0.8 * (authority[passage.source] ?? 0.5)) };
      })
      .filter((x) => x.score > 0 && x.passage.answers.includes(sub))
      .sort((x, y) => y.score - x.score);
    const top = ranked[0];
    if (!top) return { sub, passage: null, words: 0, score: 0 };
    return { sub, passage: top.passage, words: tokenize(top.passage.text).length, score: top.score };
  });
}

/** Chỉ số hiển thị trong bài báo GEO (công thức 3): số từ của câu có trích dẫn, giảm dần theo vị trí câu. */
export function positionAdjustedShare(answer: AnswerSentence[], source: string): number {
  const s = answer.filter((x) => x.passage);
  const total = s.reduce((a, x) => a + x.words, 0);
  if (!total) return 0;
  return s.reduce((a, x, i) => a + (x.passage?.source === source ? x.words * Math.exp(-i / s.length) : 0), 0) / total;
}

/* ─────────────── 7. Đấu trường 12 tháng ─────────────── */

export const ARENA_MONTHS = 12;
export const ARENA_HOURS = 160;
const DEMAND = 400_000;

export type ArenaEvent = 'calm' | 'core' | 'aio' | 'migration' | 'rival' | 'season' | 'spam';
export type ArenaScenario = 'shop' | 'aiwave';
export const ARENA_SCENARIOS: Record<ArenaScenario, ArenaEvent[]> = {
  shop: ['calm', 'calm', 'core', 'calm', 'aio', 'rival', 'migration', 'calm', 'spam', 'core', 'season', 'season'],
  aiwave: ['calm', 'aio', 'calm', 'aio', 'core', 'calm', 'aio', 'rival', 'migration', 'spam', 'core', 'season'],
};

export interface ArenaDecision {
  tech: number;
  content: number;
  quality: number;
  pr: number;
  /** Đăng hàng loạt bài AI không biên tập. */
  mass: boolean;
}
export interface ArenaRow {
  month: number;
  event: ArenaEvent;
  d: ArenaDecision;
  clicks: number;
  position: number;
  aioShare: number;
}
export interface ArenaState {
  month: number;
  tech: number;
  coverage: number;
  quality: number;
  authority: number;
  /** Sức xếp hạng hiện tại, đi sau nền tảng vài tháng. */
  rank: number;
  aioShare: number;
  penalty: number;
  log: ArenaRow[];
}

export const arenaStart = (): ArenaState => ({ month: 0, tech: 0.5, coverage: 0.18, quality: 0.42, authority: 0.25, rank: 0.4, aioShare: 0.25, penalty: 0, log: [] });

const c01 = (v: number) => Math.min(1, Math.max(0, v));
/** Nhân ba nền tảng: yếu một mặt thì hai mặt kia không bù nổi. */
export const arenaStrength = (s: Pick<ArenaState, 'tech' | 'quality' | 'authority'>): number => s.tech ** 0.25 * s.quality ** 0.4 * s.authority ** 0.35;
export const arenaPosition = (rank: number): number => 1 + 29 * (1 - rank) ** 1.8;

export function arenaStep(s: ArenaState, d: ArenaDecision, event: ArenaEvent): ArenaState {
  const tech = c01(s.tech - 0.01 + 0.008 * d.tech * (1 - s.tech) - (event === 'migration' && d.tech < 40 ? 0.25 : 0));
  const coverage = c01(s.coverage + 0.0011 * d.content * (d.mass ? 2.5 : 1) * (1 - s.coverage));
  const quality = Math.max(0.12, s.quality - 0.012 + 0.0032 * d.quality * (1 - s.quality) - 0.0009 * d.content * Math.max(0, 0.65 - s.quality) - (d.mass ? 0.00045 * d.content : 0));
  const authority = c01(s.authority - 0.004 + 0.0021 * d.pr * (1 - s.authority) * (0.3 + quality));
  let penalty = s.penalty * 0.8;
  const massMonths = s.log.filter((r) => r.d.mass && r.d.content > 0).length + (d.mass && d.content > 0 ? 1 : 0);
  if (event === 'spam' && massMonths >= 2) penalty = Math.min(0.6, penalty + 0.12 * massMonths);
  let rank = s.rank + 0.35 * (arenaStrength({ tech, quality, authority }) - s.rank);
  if (event === 'core') rank += quality >= 0.6 ? 0.04 : quality < 0.45 ? -0.08 : 0;
  if (event === 'rival') rank -= 0.04;
  rank = c01(rank);
  const aioShare = Math.min(0.75, s.aioShare + (event === 'aio' ? 0.15 : 0));
  const position = arenaPosition(rank);
  const cited = c01(quality * 1.1 - 0.2);
  const factor = 1 - aioShare + aioShare * ((cited * SEER_CTR.cited + (1 - cited) * SEER_CTR.notCited) / SEER_CTR.noAio);
  const clicks = DEMAND * coverage * (event === 'season' ? 1.35 : 1) * ctrAt(position) * factor * (1 - penalty);
  return { month: s.month + 1, tech, coverage, quality, authority, rank, aioShare, penalty, log: [...s.log, { month: s.month + 1, event, d, clicks, position, aioShare }] };
}

/** 60 điểm click ba tháng cuối, 25 điểm tổng click cả năm, 15 điểm chất lượng nội dung còn lại. */
/** Mốc điểm tối đa: click/tháng ba tháng cuối và tổng click cả năm, thấp hơn khi AI Overview phủ rộng. */
export const ARENA_TARGET: Record<ArenaScenario, { late: number; total: number }> = { shop: { late: 13_500, total: 64_000 }, aiwave: { late: 11_000, total: 50_000 } };

export function arenaScore(s: ArenaState, scenario: ArenaScenario) {
  const goal = ARENA_TARGET[scenario];
  const last = s.log.slice(-3);
  const late = last.reduce((a, r) => a + r.clicks, 0) / Math.max(1, last.length);
  const total = s.log.reduce((a, r) => a + r.clicks, 0);
  const score = 60 * Math.min(1, late / goal.late) + 25 * Math.min(1, total / goal.total) + 15 * Math.min(1, s.quality / 0.8);
  return { late, total, score };
}

export type PolicyId = 'mass' | 'links' | 'balanced';
export const POLICIES: Record<PolicyId, (month: number) => ArenaDecision> = {
  mass: () => ({ tech: 10, content: 130, quality: 0, pr: 20, mass: true }),
  links: () => ({ tech: 0, content: 40, quality: 0, pr: 120, mass: false }),
  balanced: (m) => (m < 4 ? { tech: 10, content: 0, quality: 70, pr: 80, mass: false } : m < 9 ? { tech: 15, content: 80, quality: 15, pr: 50, mass: false } : { tech: 10, content: 130, quality: 20, pr: 0, mass: false }),
};
export const fixMigration = (d: ArenaDecision, e: ArenaEvent): ArenaDecision => (e === 'migration' && d.tech < 40 && d.tech > 10 ? { ...d, tech: 40, content: Math.max(0, d.content - (40 - d.tech)) } : d);
export const runPolicy = (sc: ArenaScenario, p: (m: number) => ArenaDecision): ArenaState => ARENA_SCENARIOS[sc].reduce((s, e, m) => arenaStep(s, fixMigration(p(m), e), e), arenaStart());
