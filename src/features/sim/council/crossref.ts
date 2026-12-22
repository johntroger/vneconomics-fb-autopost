/**
 * Gọi thẳng Crossref REST API từ trình duyệt (miễn phí, không cần khóa, CSP đã cho phép https://api.crossref.org).
 * - Tra DOI: đối chiếu tiêu đề, năm và dấu hiệu rút bài (trường updated-by, gồm cả dữ liệu Retraction Watch).
 * - Tìm DOI cho mục tài liệu tham khảo chưa có DOI.
 * - Khảo sát chủ đề: bài khớp từ khóa theo năm, tạp chí, lượt trích dẫn.
 */
const API = 'https://api.crossref.org/works';

interface CrMessage {
  DOI?: string;
  title?: string[];
  'container-title'?: string[];
  issued?: { 'date-parts'?: (number | null)[][] };
  author?: { family?: string; given?: string; name?: string }[];
  'is-referenced-by-count'?: number;
  'updated-by'?: { DOI?: string; type?: string; label?: string; source?: string }[];
}

export interface CrWork {
  doi: string;
  title: string;
  journal: string;
  year?: number;
  authors: string;
  cited: number;
  /** retraction | expression_of_concern | correction… lấy từ updated-by. */
  updates: string[];
  retracted: boolean;
}

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function toWork(m: CrMessage): CrWork {
  const title = strip(m.title?.[0] ?? '');
  const updates = [...new Set((m['updated-by'] ?? []).map((u) => String(u.type ?? '').toLowerCase()).filter(Boolean))];
  const y = m.issued?.['date-parts']?.[0]?.[0];
  return {
    doi: m.DOI ?? '',
    title,
    journal: strip(m['container-title']?.[0] ?? ''),
    year: typeof y === 'number' ? y : undefined,
    authors: (m.author ?? []).slice(0, 3).map((a) => a.family || a.name || '').filter(Boolean).join(', ') + ((m.author?.length ?? 0) > 3 ? '…' : ''),
    cited: m['is-referenced-by-count'] ?? 0,
    updates,
    retracted: updates.some((u) => /retraction|withdrawal|removal/.test(u)) || /^(retracted|withdrawn)\b/i.test(title),
  };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Tỷ lệ từ trong tiêu đề Crossref có mặt trong dòng tài liệu tham khảo (0–1). */
export function titleOverlap(title: string, refLine: string): number {
  const words = norm(title.replace(/^(retracted|withdrawn)( article)?:?\s*/i, '')).split(' ').filter((w) => w.length > 2);
  if (!words.length) return 0;
  const hay = new Set(norm(refLine).split(' '));
  return words.filter((w) => hay.has(w)).length / words.length;
}

export type RefStatus = 'ok' | 'mismatch' | 'retracted' | 'notfound' | 'suggest' | 'nomatch' | 'error';

export interface RefCheck {
  line: string;
  doi?: string;
  status: RefStatus;
  work?: CrWork;
  yearDiff?: boolean;
}

export const doiOf = (line: string): string | undefined => line.match(/10\.\d{4,9}\/[^\s"<>]+/)?.[0].replace(/[.,;)\]]+$/, '');
const yearOf = (line: string): number | undefined => {
  const m = line.match(/\(((?:19|20)\d{2})/);
  return m ? Number(m[1]) : undefined;
};

/** So bản ghi Crossref với dòng tài liệu. Lệch năm một năm thường do bản trực tuyến trước nên chỉ cảnh báo từ 2 năm. */
export function judgeRef(line: string, work: CrWork, viaDoi: boolean): RefCheck {
  const overlap = titleOverlap(work.title, line);
  const y = yearOf(line);
  const yearDiff = y !== undefined && work.year !== undefined && Math.abs(y - work.year) > 1;
  if (!viaDoi) return overlap >= 0.75 && !yearDiff ? { line, doi: work.doi, status: work.retracted ? 'retracted' : 'suggest', work } : { line, status: 'nomatch', work };
  if (overlap < 0.5) return { line, doi: work.doi, status: 'mismatch', work, yearDiff };
  if (work.retracted) return { line, doi: work.doi, status: 'retracted', work, yearDiff };
  return { line, doi: work.doi, status: yearDiff ? 'mismatch' : 'ok', work, yearDiff };
}

export async function checkReference(line: string): Promise<RefCheck> {
  const doi = doiOf(line);
  try {
    if (doi) {
      const res = await fetch(`${API}/${encodeURIComponent(doi)}`);
      if (res.status === 404) return { line, doi, status: 'notfound' };
      if (!res.ok) return { line, doi, status: 'error' };
      return judgeRef(line, toWork(((await res.json()) as { message: CrMessage }).message), true);
    }
    const res = await fetch(`${API}?rows=1&query.bibliographic=${encodeURIComponent(line.slice(0, 300))}`);
    if (!res.ok) return { line, status: 'error' };
    const item = ((await res.json()) as { message?: { items?: CrMessage[] } }).message?.items?.[0];
    return item ? judgeRef(line, toWork(item), false) : { line, status: 'nomatch' };
  } catch {
    return { line, doi, status: 'error' };
  }
}

/** Kiểm lần lượt từng nhóm 3 mục để không vượt giới hạn tốc độ của Crossref. */
export async function checkReferences(lines: string[], onProgress?: (done: RefCheck[]) => void): Promise<RefCheck[]> {
  const out: RefCheck[] = [];
  for (let i = 0; i < lines.length; i += 3) {
    out.push(...(await Promise.all(lines.slice(i, i + 3).map(checkReference))));
    onProgress?.([...out]);
  }
  return out;
}

export interface Landscape {
  works: CrWork[];
  byYear: { year: number; n: number }[];
  journals: { name: string; n: number }[];
  scanned: number;
}

/** Một bài được tính là khớp khi tiêu đề chứa ít nhất một từ nội dung của MỖI cụm từ khóa. */
export function matchesAll(title: string, terms: string[]): boolean {
  const words = new Set(norm(title).split(' '));
  const stop = new Set(['the', 'and', 'for', 'of', 'in', 'on']);
  return terms.every((t) => {
    const w = norm(t).split(' ').filter((x) => x && !stop.has(x));
    return w.length > 0 && w.every((x) => words.has(x) || words.has(`${x}s`) || (x.endsWith('s') && words.has(x.slice(0, -1))));
  });
}

export function buildLandscape(items: CrWork[], terms: string[]): Landscape {
  const seen = new Set<string>();
  const works = items.filter((w) => {
    const key = norm(w.title);
    if (!key || seen.has(key) || !matchesAll(w.title, terms)) return false;
    seen.add(key);
    return true;
  });
  const years = new Map<number, number>();
  const js = new Map<string, number>();
  for (const w of works) {
    if (w.year) years.set(w.year, (years.get(w.year) ?? 0) + 1);
    if (w.journal) js.set(w.journal, (js.get(w.journal) ?? 0) + 1);
  }
  return {
    works: works.sort((a, b) => b.cited - a.cited),
    byYear: [...years].map(([year, n]) => ({ year, n })).sort((a, b) => a.year - b.year),
    journals: [...js].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 8),
    scanned: items.length,
  };
}

export async function fetchLandscape(terms: string[], fromYear: number, extra?: string): Promise<Landscape> {
  const all = extra ? [...terms, extra] : terms;
  const url = `${API}?rows=300&query.title=${encodeURIComponent(all.join(' '))}&filter=type:journal-article,from-pub-date:${fromYear}&select=DOI,title,container-title,issued,author,is-referenced-by-count`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Crossref ${res.status}`);
  const items = ((await res.json()) as { message?: { items?: CrMessage[] } }).message?.items ?? [];
  return buildLandscape(items.map(toWork), all);
}
