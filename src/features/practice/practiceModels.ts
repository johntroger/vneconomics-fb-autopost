/** Toán thuần của trang Luyện tập: lịch ôn FSRS-6, hiệu chỉnh tự tin, chọn câu, đọc số người học gõ. */

const DAY = 86_400_000;

/** Bộ sinh số giả ngẫu nhiên mulberry32: cùng hạt giống cho cùng kết quả, để dựng lại đúng đề khi tải lại trang. */
export function rngFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const newSeed = (): number => Math.floor(Math.random() * 0xffffffff);

export function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ─────────────── FSRS-6 (tham số mặc định của ts-fsrs 5.4.2, giấy phép MIT) ─────────────── */

const W = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014,
  1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];
const DECAY = -W[20];
const FACTOR = Math.exp(Math.log(0.9) / DECAY) - 1;
export const MAX_INTERVAL_DAYS = 365;

/** 1 quên, 2 nhớ khó, 3 nhớ tốt, 4 rất dễ. */
export type FsrsGrade = 1 | 2 | 3 | 4;
export interface FsrsState {
  stability: number;
  difficulty: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Xác suất còn nhớ sau `days` ngày. Khi days = stability thì đúng 90%. */
export function retrievability(days: number, stability: number): number {
  return Math.pow(1 + (FACTOR * Math.max(0, days)) / stability, DECAY);
}

export function intervalFor(stability: number, target = 0.9): number {
  const days = (stability / FACTOR) * (Math.pow(target, 1 / DECAY) - 1);
  return clamp(Math.round(days), 1, MAX_INTERVAL_DAYS);
}

const initDifficulty = (g: number) => W[4] - Math.exp((g - 1) * W[5]) + 1;

export function fsrsNext(prev: FsrsState | null, grade: FsrsGrade, elapsedDays: number): FsrsState {
  if (!prev) return { stability: Math.max(W[grade - 1], 0.1), difficulty: clamp(initDifficulty(grade), 1, 10) };
  const { stability: s, difficulty: d } = prev;
  const moved = d + (-W[6] * (grade - 3) * (10 - d)) / 9;
  const difficulty = clamp(W[7] * initDifficulty(4) + (1 - W[7]) * moved, 1, 10);
  let stability: number;
  if (elapsedDays < 1) {
    // Ôn lại trong cùng ngày
    const inc = Math.pow(s, -W[19]) * Math.exp(W[17] * (grade - 3 + W[18]));
    stability = s * (grade >= 2 ? Math.max(inc, 1) : inc);
  } else {
    const r = retrievability(elapsedDays, s);
    if (grade === 1) {
      const forget = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
      stability = Math.min(forget, s);
    } else {
      const bonus = (grade === 2 ? W[15] : 1) * (grade === 4 ? W[16] : 1);
      stability = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * bonus);
    }
  }
  return { stability: clamp(stability, 0.001, 36500), difficulty };
}

/** Bản ghi cũ theo SM-2 chỉ có khoảng ôn và hệ số dễ: coi khoảng ôn là độ bền, hệ số dễ thấp là khó. */
export function fromSm2(intervalDays: number, easeFactor: number): FsrsState {
  return { stability: Math.max(0.5, intervalDays), difficulty: clamp(11 - (easeFactor - 1.3) * 5.5, 1, 10) };
}

export const daysBetween = (fromIso: string, now: number): number => Math.max(0, (now - (Date.parse(fromIso) || now)) / DAY);

/* ─────────────── Hiệu chỉnh tự tin ─────────────── */

/** Mức tự tin người học khai trước khi xem đáp án. */
export type Confidence = 'guess' | 'fair' | 'sure';
export const CONFIDENCE_P: Record<Confidence, number> = { guess: 0.3, fair: 0.65, sure: 0.95 };
export const CONFIDENCES: Confidence[] = ['guess', 'fair', 'sure'];

export interface Attempt {
  /** Mã câu hỏi hoặc `prob:<mẫu>`. */
  q: string;
  d: string;
  k: 'single' | 'multi' | 'numeric';
  ok: boolean;
  c?: Confidence;
  /** Số giây làm câu này. */
  s?: number;
  t: number;
}

export function calibration(attempts: Attempt[]): { rows: { level: Confidence; n: number; claimed: number; actual: number }[]; n: number; brier: number; gap: number } {
  const used = attempts.filter((a) => a.c);
  const rows = CONFIDENCES.map((level) => {
    const list = used.filter((a) => a.c === level);
    return { level, n: list.length, claimed: CONFIDENCE_P[level], actual: list.length ? list.filter((a) => a.ok).length / list.length : 0 };
  });
  const n = used.length;
  const sum = (f: (a: Attempt) => number) => (n ? used.reduce((s, a) => s + f(a), 0) / n : 0);
  const p = (a: Attempt) => CONFIDENCE_P[a.c as Confidence];
  return { rows, n, brier: sum((a) => (p(a) - Number(a.ok)) ** 2), gap: sum((a) => p(a) - Number(a.ok)) };
}

/** Khoảng tin cậy Wilson 95% cho một tỷ lệ: mẫu nhỏ thì khoảng rộng, tránh kết luận vội. */
export function wilson(correct: number, total: number): { lo: number; hi: number } {
  if (total <= 0) return { lo: 0, hi: 1 };
  const z = 1.96;
  const p = correct / total;
  const den = 1 + (z * z) / total;
  const mid = (p + (z * z) / (2 * total)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / den;
  return { lo: Math.max(0, mid - half), hi: Math.min(1, mid + half) };
}

/* ─────────────── Chọn câu ─────────────── */

/** Câu chưa gặp đứng trước, sau đó tới câu làm lâu nhất; chia lần lượt theo lĩnh vực để các chủ đề xen kẽ. */
export function pickInterleaved<T extends { id: string; domain: string }>(pool: readonly T[], lastSeen: Map<string, number>, n: number, rand: () => number): T[] {
  const buckets = new Map<string, T[]>();
  for (const q of shuffled(pool, rand).sort((a, b) => (lastSeen.get(a.id) ?? 0) - (lastSeen.get(b.id) ?? 0))) {
    buckets.set(q.domain, [...(buckets.get(q.domain) ?? []), q]);
  }
  let order = shuffled([...buckets.keys()], rand);
  const out: T[] = [];
  while (out.length < n && order.length) {
    for (const k of order) {
      const q = buckets.get(k)?.shift();
      if (q && out.length < n) out.push(q);
    }
    order = order.filter((k) => (buckets.get(k)?.length ?? 0) > 0);
  }
  return out;
}

/** Lộ đáp án vì dài hơn hẳn: tỷ lệ độ dài đáp án đúng so với phương án sai dài nhất. */
export function lengthCue(options: readonly string[], correct: readonly number[]): number {
  const len = (keep: boolean) => Math.max(0, ...options.filter((_, i) => correct.includes(i) === keep).map((o) => o.length));
  return len(true) / Math.max(1, len(false));
}

/* ─────────────── Đọc số người học gõ ─────────────── */

/**
 * "1.234,5" và "1,234.5" đều hợp lệ. Dấu duy nhất đứng trước đúng 3 chữ số thì mơ hồ (1.234 là một nghìn hay một phẩy?),
 * nên trả về cả hai cách hiểu, cách theo ngôn ngữ đang dùng đứng trước.
 */
export function parseNumberInput(raw: string, decimalComma: boolean): number[] {
  const s = raw.replace(/[\s\u00a0%$₫]/g, '').replace(/[−–]/g, '-');
  if (!/^-?[\d.,]*\d[\d.,]*$/.test(s)) return [];
  const dots = s.split('.').length - 1;
  const commas = s.split(',').length - 1;
  const as = (dec: '.' | ',' | '') => {
    const body = dec === ',' ? s.replace(/\./g, '').replace(',', '.') : dec === '.' ? s.replace(/,/g, '') : s.replace(/[.,]/g, '');
    return Number(body);
  };
  let list: number[];
  if (dots && commas) list = [as(s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',')];
  else if (dots + commas === 0 || dots > 1 || commas > 1) list = [as('')];
  else {
    const mark = dots ? '.' : ',';
    const [head, tail] = s.replace('-', '').split(mark);
    if (tail.length === 3 && head !== '' && !/^0/.test(head)) list = mark === (decimalComma ? ',' : '.') ? [as(mark), as('')] : [as(''), as(mark)];
    else list = [as(mark)];
  }
  return list.filter(Number.isFinite);
}

/** Đúng khi lệch không quá 1%, hoặc không quá nửa đơn vị ở chữ số cuối mà đề yêu cầu. */
export function numericCorrect(values: number[], answer: number, decimals: number): boolean {
  const tol = Math.max(Math.abs(answer) * 0.01, 0.5 * 10 ** -decimals) + 1e-9;
  return values.some((v) => Math.abs(v - answer) <= tol);
}

/* ─────────────── Kho câu sai: phải đúng 2 lần, cách nhau ít nhất 3 ngày ─────────────── */

export const MISTAKE_GAP_DAYS = 3;
export function mistakeNext(stage: number, ok: boolean, now: number): { stage: number; dueAt: number; resolved: boolean } {
  if (!ok) return { stage: 0, dueAt: now, resolved: false };
  if (stage >= 1) return { stage: 2, dueAt: now, resolved: true };
  return { stage: 1, dueAt: now + MISTAKE_GAP_DAYS * DAY, resolved: false };
}

/* ─────────────── Gõ lại thuật ngữ ─────────────── */

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Các dạng được chấp nhận: "RAG (Retrieval-Augmented Generation)" nhận cả hai phần. */
export function termForms(term: string): string[] {
  const inside = [...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
  const outside = term.replace(/\([^)]*\)/g, ' ');
  return [...new Set([term, outside, ...inside, ...outside.split('/')].map(plain).filter(Boolean))];
}

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

/** Cho phép sai một lỗi gõ với thuật ngữ từ 6 ký tự. */
export function termMatches(input: string, term: string): boolean {
  const typed = plain(input);
  if (!typed) return false;
  return termForms(term).some((f) => f === typed || (f.length >= 6 && editDistance(f, typed) <= 1));
}

/** Che thuật ngữ trong phần định nghĩa để thẻ không tự lộ đáp án. */
export function maskTerm(text: string, term: string): string {
  const raw = [term, term.replace(/\([^)]*\)/g, ' ').trim(), ...[...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1])].filter((x) => x.length >= 2);
  return raw
    .sort((a, b) => b.length - a.length)
    .reduce((s, r) => {
      const esc = r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Chữ Hán viết liền nên không xét ranh giới từ.
      const re = /[\u4e00-\u9fff]/.test(r) ? esc : `(?<![\\p{L}\\p{N}])${esc}(?![\\p{L}\\p{N}])`;
      return s.replace(new RegExp(re, 'giu'), '____');
    }, text);
}
