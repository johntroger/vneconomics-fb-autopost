/** Tải nội dung thuật ngữ, tìm kiếm không dấu, sổ tay cá nhân và liên kết tự động. */
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { canonicalTermSlug, type ComparisonDetail, type TermDetail } from './glossaryMeta.ts';
import type { LexiconEntry } from './glossaryEnrichment.ts';

/* ─────────────── Tải nội dung ─────────────── */

const pending = new Map<string, Promise<unknown>>();

function getJson<T>(name: string): Promise<T> {
  const hit = pending.get(name);
  if (hit) return hit as Promise<T>;
  // no-cache: trình duyệt vẫn giữ tệp nhưng hỏi lại máy chủ, để bản sửa nội dung có hiệu lực ngay.
  const job = fetch(`/glossary-content/${name}.json`, { cache: 'no-cache' }).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  pending.set(name, job);
  job.catch(() => pending.delete(name));
  return job as Promise<T>;
}

export const fetchDomainTerms = (domain: string, lang: SupportedLanguage): Promise<Record<string, TermDetail>> => getJson(`${domain}.${lang}`);
export const fetchComparisons = (lang: SupportedLanguage): Promise<ComparisonDetail[]> => getJson(`so-sanh.${lang}`);

/* ─────────────── Tìm kiếm ─────────────── */

export const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[’']/g, '')
    .toLowerCase()
    .trim();

/** Bỏ phần trong ngoặc: "Chỉ số giá tiêu dùng (CPI)" → "Chỉ số giá tiêu dùng". */
export const shortName = (s: string): string => s.replace(/\s*[(（][^)）]*[)）]/g, '').trim() || s;
const inParens = (s: string): string[] => [...s.matchAll(/[(（]([^)）]+)[)）]/g)].map((m) => m[1]);

export function searchEntries(entries: readonly LexiconEntry[], query: string, limit = 60): LexiconEntry[] {
  const q = fold(query);
  if (!q) return [];
  const words = q.split(/\s+/);
  const scored: { e: LexiconEntry; s: number }[] = [];
  for (const e of entries) {
    const names = [e.name, e.term, ...inParens(e.name), ...inParens(e.term), shortName(e.name), shortName(e.term)].map(fold);
    let s = 0;
    if (names.includes(q)) s = 100;
    else if (names.some((n) => n.startsWith(q))) s = 80;
    else if (names.some((n) => ` ${n}`.includes(` ${q}`))) s = 65;
    else if (names.some((n) => n.includes(q))) s = 50;
    else if (words.length > 1 && names.some((n) => words.every((w) => n.includes(w)))) s = 40;
    else if (q.length >= 3 && fold(e.coreDefinition).includes(q)) s = 15;
    if (s) scored.push({ e, s: s + (e.isFlagship ? 3 : 0) - Math.min(2, e.name.length / 40) });
  }
  return scored
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.e);
}

/** Chữ cái đầu để xếp A–Z; tiếng Trung xếp theo tên tiếng Anh. */
export function letterOf(e: LexiconEntry, lang: SupportedLanguage): string {
  const c = fold(lang === 'zh' ? e.term : e.name).charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

/* ─────────────── Thuật ngữ của ngày ─────────────── */

export function termOfTheDay(entries: readonly LexiconEntry[], dayKey: string): LexiconEntry | undefined {
  const pool = entries.filter((e) => e.isFlagship);
  if (!pool.length) return undefined;
  const day = Math.floor(Date.parse(`${dayKey}T00:00:00Z`) / 86_400_000);
  // Bước nhảy nguyên tố để hai ngày liền nhau rơi vào hai lĩnh vực khác nhau.
  return pool[(((day * 37) % pool.length) + pool.length) % pool.length];
}

/* ─────────────── Sổ tay trên trình duyệt ─────────────── */

const KEY_SAVED = 'vne_lexicon_bookmarks';
const KEY_RECENT = 'vne_lexicon_recent';

function readList(key: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string').map(canonicalTermSlug))] : [];
  } catch {
    return [];
  }
}
function writeList(key: string, v: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* trình duyệt chặn lưu trữ: bỏ qua, trang vẫn dùng được */
  }
}

export const getSaved = (): string[] => readList(KEY_SAVED);
export const getRecent = (): string[] => readList(KEY_RECENT);
export function toggleSaved(slug: string): string[] {
  const cur = getSaved();
  const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur];
  writeList(KEY_SAVED, next);
  return next;
}
export function pushRecent(slug: string): void {
  writeList(KEY_RECENT, [slug, ...getRecent().filter((s) => s !== slug)].slice(0, 12));
}

const csvCell = (s: string): string => `"${(/^[=+\-@\t]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
export function toCsv(entries: readonly LexiconEntry[], head: [string, string, string, string]): string {
  return `\ufeff${[head, ...entries.map((e) => [e.name, e.term, e.domainLabel, e.coreDefinition])].map((r) => r.map(csvCell).join(',')).join('\r\n')}`;
}

/* ─────────────── Phát âm ─────────────── */

export function speak(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(shortName(text));
  u.lang = 'en-US';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

/* ─────────────── Liên kết tự động trong đoạn văn ─────────────── */

export type TextPart = string | { slug: string; text: string };

/** Gắn liên kết cho lần xuất hiện đầu tiên của mỗi thuật ngữ liên quan. `used` dùng chung giữa các đoạn của một trang. */
export function linkify(text: string, links: readonly (readonly [slug: string, name: string])[], used: Set<string>): TextPart[] {
  let parts: TextPart[] = [text];
  const terms = links.flatMap(([slug, name]) => [shortName(name), ...inParens(name)].map((n) => [slug, n] as const)).sort((a, b) => b[1].length - a[1].length);
  for (const [slug, name] of terms) {
    if (used.has(slug)) continue;
    const cjk = /[\u4e00-\u9fff]/.test(name);
    if (name.length < (cjk ? 2 : 3)) continue;
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = cjk ? new RegExp(esc) : new RegExp(`(?<![\\p{L}\\p{N}])${esc}(?![\\p{L}\\p{N}])`, 'iu');
    for (let k = 0; k < parts.length; k++) {
      const p = parts[k];
      if (typeof p !== 'string') continue;
      const m = re.exec(p);
      if (!m) continue;
      parts = [...parts.slice(0, k), p.slice(0, m.index), { slug, text: m[0] }, p.slice(m.index + m[0].length), ...parts.slice(k + 1)].filter((x) => x !== '');
      used.add(slug);
      break;
    }
  }
  return parts;
}

/* ─────────────── Trích dẫn ─────────────── */

export function apaCitation(name: string, url: string, lang: SupportedLanguage, today = new Date()): string {
  const d = lang === 'zh' ? today.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) : lang === 'en' ? today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
  if (lang === 'vi') return `VNEconomics. (không ngày). ${name}. Trong Từ điển VNEconomics. Truy cập ngày ${d}, từ ${url}`;
  if (lang === 'zh') return `VNEconomics.（无日期）. ${name}. VNEconomics 词典. 访问于 ${d}, ${url}`;
  return `VNEconomics. (n.d.). ${name}. In VNEconomics Glossary. Retrieved ${d}, from ${url}`;
}

/** Chỉ số IMF gắn với thuật ngữ, vẽ "Việt Nam qua các năm". */
export const VN_SERIES: Readonly<Record<string, string>> = {
  gdp: 'NGDPD',
  'gdp-per-capita': 'NGDPDPC',
  'economic-growth': 'NGDP_RPCH',
  inflation: 'PCPIPCH',
  cpi: 'PCPIPCH',
  'unemployment-rate': 'LUR',
  'current-account': 'BCA_NGDPD',
  'public-debt': 'GGXWDG_NGDP',
  'budget-deficit': 'GGXCNL_NGDP',
};
