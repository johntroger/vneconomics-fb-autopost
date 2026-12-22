import type { BondCurve, BondMarket, EtfBoard, FundDetail, FundHistory, NavPoint, OpenFundsData } from './fundsModel.ts';

const PREFIX = 'vne_funds_v1_';
const DAY = 24 * 3600_000;
const memo = new Map<string, { at: number; data: unknown }>();

function readStored<T>(key: string, ttl: number, usable: (d: T | null | undefined) => boolean): T | null {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.data as T;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: T };
    if (parsed?.at && Date.now() - parsed.at < ttl && usable(parsed.data)) {
      memo.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

async function load<T>(key: string, query: string, ttl: number, usable: (d: T | null | undefined) => boolean, opts: { force?: boolean; persist?: boolean } = {}): Promise<T | null> {
  if (!opts.force) {
    const hit = readStored<T>(key, ttl, usable);
    if (hit) return hit;
  }
  try {
    const res = await fetch(`/api/market_feed.php?feed=${query}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: T };
    if (!json?.ok || !usable(json.data)) return null;
    const entry = { at: Date.now(), data: json.data };
    memo.set(key, entry);
    if (opts.persist !== false) {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(entry));
      } catch {
        // Ignore quota errors
      }
    }
    return json.data as T;
  } catch {
    return null;
  }
}

const fundsOk = (d: OpenFundsData | null | undefined) => Boolean(d && Array.isArray(d.funds) && d.funds.length > 0);
const etfOk = (d: EtfBoard | null | undefined) => Boolean(d && Array.isArray(d.etfs) && d.etfs.length > 0);
const curveOk = (d: BondCurve | null | undefined) => Boolean(d && d.date && d.curve);
const marketOk = (d: BondMarket | null | undefined) => Boolean(d && (d.auctions?.length || d.releases?.length || d.corpRates?.length));

export const getCachedOpenFunds = () => readStored<OpenFundsData>('open', 7 * DAY, fundsOk);
export const getCachedEtfBoard = () => readStored<EtfBoard>('etf', 7 * DAY, etfOk);
export const getCachedBondCurve = () => readStored<BondCurve>('curve', 7 * DAY, curveOk);
export const getCachedBondMarket = () => readStored<BondMarket>('bond', 7 * DAY, marketOk);

export const fetchOpenFunds = () => load<OpenFundsData>('open', 'funds_open', 15 * 60_000, fundsOk);
export const fetchEtfBoard = (force = false) => load<EtfBoard>('etf', 'etf_board', 60_000, etfOk, { force });
export const fetchBondCurve = () => load<BondCurve>('curve', 'bond_curve', 15 * 60_000, curveOk);
export const fetchBondMarket = () => load<BondMarket>('bond', 'bond_market', 30 * 60_000, marketOk);
/** Daily NAV since launch (up to ~1,300 points): memory only. */
export const fetchFundHistory = (id: number) =>
  load<FundHistory>(`hist_${id}`, `fund_history&id=${id}`, 30 * 60_000, (d) => Boolean(d && Array.isArray(d.points) && d.points.length > 1), { persist: false });
export const fetchFundDetail = (id: number) =>
  load<FundDetail>(`detail_${id}`, `fund_detail&id=${id}`, 6 * 3600_000, (d) => Boolean(d && d.id === id), { persist: false });

/** VN-Index closes as [date, value] so they can be aligned with fund NAV dates. */
export async function fetchIndexSeries(range: '6m' | '1y' | '5y'): Promise<NavPoint[]> {
  const { fetchStockHistory } = await import('../stock/stockService.ts');
  const h = await fetchStockHistory('VNINDEX', range);
  // Bars are stamped in UTC seconds; Vietnam is UTC+7
  return (h?.bars || []).map((b): NavPoint => [new Date((b.t + 7 * 3600) * 1000).toISOString().slice(0, 10), b.c]);
}
