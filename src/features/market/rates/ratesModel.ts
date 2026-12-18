/**
 * Pure helpers for /lai-suat-ngan-hang/: rankings by term, market averages, the yield curve,
 * deposit maths (simple interest at maturity, rollover compounding, real yield) and formatting.
 * No React here so the Node test suite can import it directly.
 */
import type { BankRateItem } from '../marketFeedService.ts';

export type RatesLang = 'vi' | 'en' | 'zh';
export type RateChannel = 'counter' | 'online';
export type TermKey = 'm1' | 'm3' | 'm6' | 'm12' | 'm18' | 'm24' | 'm36';
export type BankGroupFilter = 'all' | 'big4' | 'private';

export const TERMS: TermKey[] = ['m1', 'm3', 'm6', 'm12', 'm18', 'm24', 'm36'];
export const TERM_MONTHS: Record<TermKey, number> = { m1: 1, m3: 3, m6: 6, m12: 12, m18: 18, m24: 24, m36: 36 };

/** SBV ceilings that bind short deposits (decisions in force on 18/12/2026). */
export const CAP_SHORT_TERM = 4.75; // 1 to under 6 months
export const CAP_DEMAND = 0.5; // demand deposits and terms under 1 month
/** Deposit insurance payout per person per bank, in force from 13/07/2026. */
export const DEPOSIT_INSURANCE_VND = 350_000_000;
/** Typical margin banks add to the 12-month deposit rate to set floating mortgage rates. */
export const DEFAULT_LOAN_MARGIN = 3.5;

export interface RatesHistoryStats {
  avg: Partial<Record<TermKey, number | null>>;
  big4: Partial<Record<TermKey, number | null>>;
  max: Partial<Record<TermKey, number | null>>;
}
export interface RatesHistoryPoint {
  date: string; // YYYY-MM-DD (Vietnam time)
  c?: RatesHistoryStats;
  o?: RatesHistoryStats;
  ibOn?: number;
  /** [counter 6M, counter 12M, online 6M, online 12M] for the requested bank. */
  bank?: [number, number, number, number];
}
export interface RatesHistory {
  days: number;
  bank: string;
  firstDate: string | null;
  points: RatesHistoryPoint[];
}
export interface SbvPolicyRate {
  id: string;
  name: string;
  rate: number;
  decision: string;
  effective: string;
}
export interface SbvInterbankRate {
  term: string; // on | w1 | w2 | m1 | m3 | m6 | m9 | m12
  label: string;
  rate: number;
  volumeBn: number | null;
}
export interface SbvRates {
  updatedAt: string;
  live: boolean;
  source: string;
  sourceUrl?: string;
  policy: SbvPolicyRate[];
  interbank: SbvInterbankRate[];
  interbankDate: string;
}

/** Used until the server answers (same values as vneSbvPolicyDefaults in api/core/interest_rates.php). */
export const SBV_POLICY_DEFAULTS: SbvPolicyRate[] = [
  { id: 'refinancing', name: 'Lãi suất tái cấp vốn', rate: 4.5, decision: '1123/QĐ-NHNN', effective: '19/06/2023' },
  { id: 'rediscount', name: 'Lãi suất tái chiết khấu', rate: 3.0, decision: '1123/QĐ-NHNN', effective: '19/06/2023' },
  { id: 'overnight', name: 'Cho vay qua đêm liên ngân hàng', rate: 5.0, decision: '1123/QĐ-NHNN', effective: '19/06/2023' },
  { id: 'cap_short', name: 'Trần tiền gửi 1 đến dưới 6 tháng', rate: CAP_SHORT_TERM, decision: '', effective: '' },
  { id: 'cap_demand', name: 'Trần tiền gửi không kỳ hạn, dưới 1 tháng', rate: CAP_DEMAND, decision: '', effective: '' },
];

const LOCALE: Record<RatesLang, string> = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' };

export function bankKey(b: Pick<BankRateItem, 'bank' | 'key'>): string {
  if (b.key) return b.key;
  const lower = b.bank.toLowerCase();
  if (lower.includes('cbbank') || lower.includes('vcb neo')) return 'cbbank';
  if (lower.includes('bvbank') || lower.includes('viet capital')) return 'bvbank';
  const alnum = lower.replace(/[^a-z0-9]/g, '');
  return alnum === 'mb' ? 'mbbank' : alnum;
}

export function isBig4(b: Pick<BankRateItem, 'group'>): boolean {
  return b.group === 'Big4';
}

/** Rate for one term and channel; 0 when the bank does not offer it. Online falls back to the counter rate. */
export function rateOf(b: BankRateItem, term: TermKey, channel: RateChannel): number {
  const src = channel === 'online' && b.online ? b.online : b;
  const v = Number((src as unknown as Record<string, unknown>)[term]);
  if (Number.isFinite(v) && v > 0) return v;
  if (channel === 'online') {
    const c = Number((b as unknown as Record<string, unknown>)[term]);
    return Number.isFinite(c) && c > 0 ? c : 0;
  }
  return 0;
}

/** True when the bank publishes a separate online table (not just a copy of the counter rate). */
export function hasOnline(b: BankRateItem): boolean {
  return Boolean(b.online && TERMS.some((t) => Number(b.online?.[t as keyof typeof b.online]) > 0));
}

/** Extra points paid online over the counter rate for one term. */
export function onlineBonus(b: BankRateItem, term: TermKey): number {
  if (!hasOnline(b)) return 0;
  const o = rateOf(b, term, 'online');
  const c = rateOf(b, term, 'counter');
  return o > 0 && c > 0 ? Math.round((o - c) * 100) / 100 : 0;
}

export function filterBanks(banks: BankRateItem[], group: BankGroupFilter, query = ''): BankRateItem[] {
  const q = query.trim().toLowerCase().replace(/\s+/g, '');
  return banks.filter((b) => {
    if (group === 'big4' && !isBig4(b)) return false;
    if (group === 'private' && isBig4(b)) return false;
    if (!q) return true;
    return b.bank.toLowerCase().replace(/\s+/g, '').includes(q) || bankKey(b).includes(q);
  });
}

export interface RankedBank {
  bank: BankRateItem;
  rate: number;
  rank: number;
}

/** Banks ordered by rate for one term (highest first). Ties share a rank. */
export function rankBanks(banks: BankRateItem[], term: TermKey, channel: RateChannel): RankedBank[] {
  const rows = banks
    .map((bank) => ({ bank, rate: rateOf(bank, term, channel) }))
    .filter((r) => r.rate > 0)
    .sort((a, b) => b.rate - a.rate || a.bank.bank.localeCompare(b.bank.bank));
  let rank = 0;
  let prev = Number.NaN;
  return rows.map((r, i) => {
    if (r.rate !== prev) rank = i + 1;
    prev = r.rate;
    return { ...r, rank };
  });
}

export interface TermStats {
  count: number;
  avg: number;
  median: number;
  max: number;
  min: number;
  big4Avg: number;
  privateAvg: number;
  best: BankRateItem[];
}

function mean(vals: number[]): number {
  return vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
}

export function termStats(banks: BankRateItem[], term: TermKey, channel: RateChannel): TermStats {
  const rows = banks.map((b) => ({ b, v: rateOf(b, term, channel) })).filter((r) => r.v > 0);
  const vals = rows.map((r) => r.v).sort((a, b) => a - b);
  const mid = Math.floor(vals.length / 2);
  const max = vals.length ? vals[vals.length - 1] : 0;
  return {
    count: vals.length,
    avg: mean(vals),
    median: vals.length ? (vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2) : 0,
    max,
    min: vals.length ? vals[0] : 0,
    big4Avg: mean(rows.filter((r) => isBig4(r.b)).map((r) => r.v)),
    privateAvg: mean(rows.filter((r) => !isBig4(r.b)).map((r) => r.v)),
    best: rows.filter((r) => r.v === max).map((r) => r.b),
  };
}

/** Average rate per term (market, Big4, private) — the deposit yield curve. */
export function yieldCurve(banks: BankRateItem[], channel: RateChannel): { term: TermKey; avg: number; big4: number; private: number; max: number }[] {
  return TERMS.map((term) => {
    const s = termStats(banks, term, channel);
    return { term, avg: s.avg, big4: s.big4Avg, private: s.privateAvg, max: s.max };
  });
}

/** How many banks sit exactly at the SBV ceiling for a short term (1 to under 6 months). */
export function countAtCap(banks: BankRateItem[], term: TermKey, channel: RateChannel): number {
  if (TERM_MONTHS[term] >= 6) return 0;
  return banks.filter((b) => Math.abs(rateOf(b, term, channel) - CAP_SHORT_TERM) < 0.001).length;
}

/** Interest at maturity for a fixed-term deposit (Vietnamese banks pay simple interest on the term, ACT/365 ≈ months/12). */
export function depositInterest(amount: number, ratePct: number, months: number): number {
  if (!(amount > 0) || !(ratePct > 0) || !(months > 0)) return 0;
  return Math.round(amount * (ratePct / 100) * (months / 12));
}

/** Balance after `years` when each term rolls over with the interest added (same rate assumed). */
export function rolloverBalance(amount: number, ratePct: number, termMonths: number, years: number): number {
  if (!(amount > 0) || !(ratePct > 0) || !(termMonths > 0) || !(years > 0)) return Math.max(0, amount || 0);
  const periods = Math.floor((years * 12) / termMonths);
  const remMonths = years * 12 - periods * termMonths;
  let bal = amount * Math.pow(1 + (ratePct / 100) * (termMonths / 12), periods);
  // A leftover stub shorter than one term earns the same rate pro rata (approximation)
  if (remMonths > 0) bal *= 1 + (ratePct / 100) * (remMonths / 12);
  return Math.round(bal);
}

/** Effective annual yield when a term deposit is rolled over all year. */
export function effectiveAnnualYield(ratePct: number, termMonths: number): number {
  if (!(ratePct > 0) || !(termMonths > 0)) return 0;
  return (Math.pow(1 + (ratePct / 100) * (termMonths / 12), 12 / termMonths) - 1) * 100;
}

/** Fisher real rate: (1+n)/(1+π) − 1, in percent. */
export function realRate(nominalPct: number, inflationPct: number): number {
  return ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
}

/** Floating loan estimate: 12-month deposit rate + margin. */
export function floatingLoanRate(deposit12: number, margin = DEFAULT_LOAN_MARGIN): number {
  return deposit12 > 0 ? Math.round((deposit12 + margin) * 100) / 100 : 0;
}

export interface CalcRow {
  bank: BankRateItem;
  rate: number;
  interest: number;
  extraVsBig4: number;
}

/** Interest each bank would pay on `amount` for one term, best first. */
export function compareDeposit(banks: BankRateItem[], amount: number, term: TermKey, channel: RateChannel): CalcRow[] {
  const months = TERM_MONTHS[term];
  const big4 = termStats(banks, term, channel).big4Avg;
  const base = depositInterest(amount, big4, months);
  return rankBanks(banks, term, channel).map(({ bank, rate }) => {
    const interest = depositInterest(amount, rate, months);
    return { bank, rate, interest, extraVsBig4: big4 > 0 ? interest - base : 0 };
  });
}

/* --------------------------------------------------------------- history */

export function historySeries(
  points: RatesHistoryPoint[],
  channel: RateChannel,
  term: TermKey,
  kind: 'avg' | 'big4' | 'max',
): { date: string; v: number }[] {
  const ch = channel === 'online' ? 'o' : 'c';
  return points
    .map((p) => ({ date: p.date, v: Number(p[ch]?.[kind]?.[term] ?? 0) }))
    .filter((p) => p.v > 0);
}

/** Change between the first and last value of a series (percentage points). */
export function seriesChange(series: { v: number }[]): number | null {
  if (series.length < 2) return null;
  return Math.round((series[series.length - 1].v - series[0].v) * 100) / 100;
}

/* ------------------------------------------------------------- formatting */

export function formatRatePct(v: number, lang: RatesLang, digits = 2): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  return `${v.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
}

/** Signed percentage points: +0,35 đ.p. / +0.35 pp. */
export function formatPoints(v: number, lang: RatesLang): string {
  if (!Number.isFinite(v)) return '—';
  const sign = v > 0 ? '+' : v < 0 ? '−' : '';
  const num = Math.abs(v).toLocaleString(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const unit = lang === 'vi' ? ' điểm %' : lang === 'zh' ? ' 个百分点' : ' pp';
  return `${sign}${num}${unit}`;
}

export function formatVnd(v: number, lang: RatesLang): string {
  if (!Number.isFinite(v)) return '—';
  const num = Math.round(v).toLocaleString(LOCALE[lang]);
  return lang === 'vi' ? `${num} đ` : lang === 'zh' ? `${num} 越南盾` : `${num} VND`;
}

/** 1,5 tỷ · 350 triệu · 1.5B · 3.5亿 */
export function formatVndShort(v: number, lang: RatesLang): string {
  if (!Number.isFinite(v) || v === 0) return lang === 'vi' ? '0 đ' : '0';
  const abs = Math.abs(v);
  const sign = v < 0 ? '−' : '';
  const fmt = (n: number, max = 2) => n.toLocaleString(LOCALE[lang], { maximumFractionDigits: max });
  if (lang === 'zh') {
    if (abs >= 1e8) return `${sign}${fmt(abs / 1e8)}亿越南盾`;
    if (abs >= 1e4) return `${sign}${fmt(abs / 1e4, 1)}万越南盾`;
    return `${sign}${fmt(abs, 0)}越南盾`;
  }
  if (lang === 'en') {
    if (abs >= 1e9) return `${sign}${fmt(abs / 1e9)}B VND`;
    if (abs >= 1e6) return `${sign}${fmt(abs / 1e6, 1)}M VND`;
    return `${sign}${fmt(abs, 0)} VND`;
  }
  if (abs >= 1e9) return `${sign}${fmt(abs / 1e9)} tỷ`;
  if (abs >= 1e6) return `${sign}${fmt(abs / 1e6, 1)} triệu`;
  return `${sign}${fmt(abs, 0)} đ`;
}

export function termLabel(term: TermKey, lang: RatesLang, short = false): string {
  const m = TERM_MONTHS[term];
  if (lang === 'en') return short ? `${m}M` : `${m} month${m > 1 ? 's' : ''}`;
  if (lang === 'zh') return short ? `${m}个月` : `${m} 个月`;
  return short ? `${m}T` : `${m} tháng`;
}

/** "2026-12-18" → "18/12" (vi/zh) or "Dec 18" (en). */
export function formatHistoryDate(iso: string, lang: RatesLang, withYear = false): string {
  const [y, mo, d] = iso.split('-').map(Number);
  if (!y || !mo || !d) return iso;
  if (lang === 'en') {
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC' });
  }
  const dd = String(d).padStart(2, '0');
  const mm = String(mo).padStart(2, '0');
  return withYear ? `${dd}/${mm}/${y}` : `${dd}/${mm}`;
}

/** Background tint for a rate cell relative to the column range (0 = lowest, 1 = highest). */
export function heatLevel(v: number, min: number, max: number): number {
  if (!(v > 0) || !(max > min)) return 0;
  return Math.max(0, Math.min(1, (v - min) / (max - min)));
}

export function sortBanks(banks: BankRateItem[], key: TermKey | 'bank', dir: 'asc' | 'desc', channel: RateChannel): BankRateItem[] {
  const sign = dir === 'asc' ? 1 : -1;
  return [...banks].sort((a, b) => {
    if (key === 'bank') return sign * a.bank.localeCompare(b.bank);
    const va = rateOf(a, key, channel);
    const vb = rateOf(b, key, channel);
    // Banks without this term always sink to the bottom
    if (!va && vb) return 1;
    if (va && !vb) return -1;
    return sign * (va - vb) || a.bank.localeCompare(b.bank);
  });
}
