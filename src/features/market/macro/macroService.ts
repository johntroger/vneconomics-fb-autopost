import type { CommoditiesData, CommodityHistory, FuelData, HistoryRange, MacroVnData } from './macroModel.ts';

const memo = new Map<string, { at: number; data: unknown }>();

function readStored<T>(key: string, ttl: number, usable: (d: T) => boolean): T | null {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl && usable(hit.data as T)) return hit.data as T;
  try {
    const raw = localStorage.getItem(key);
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

function store(key: string, data: unknown): void {
  const entry = { at: Date.now(), data };
  memo.set(key, entry);
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

async function getFeed<T>(query: string, key: string, ttl: number, usable: (d: T) => boolean, force = false): Promise<T | null> {
  if (!force) {
    const hit = readStored<T>(key, ttl, usable);
    if (hit) return hit;
  }
  try {
    const res = await fetch(`/api/market_feed.php?${query}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: T };
    if (!json?.ok || !json.data || !usable(json.data)) return null;
    store(key, json.data);
    return json.data;
  } catch {
    return null;
  }
}

const WEEK = 7 * 24 * 3600_000;
const commoditiesUsable = (d: CommoditiesData) => Array.isArray(d?.items) && d.items.length > 0;
const fuelUsable = (d: FuelData) => Array.isArray(d?.items) && d.items.length > 0;
const macroUsable = (d: MacroVnData) => Boolean(d?.imf && Object.keys(d.imf).length > 0);
const historyUsable = (d: CommodityHistory) => Array.isArray(d?.points) && d.points.length >= 2;

const K_COMM = 'vne_commodities_v1';
const K_FUEL = 'vne_fuel_vn_v2';
const K_MACRO = 'vne_macro_vn_v1';

/** Last stored copies (any age up to a week), so a repeat visit paints at once. */
export const getCachedCommodities = () => readStored<CommoditiesData>(K_COMM, WEEK, commoditiesUsable);
export const getCachedFuel = () => readStored<FuelData>(K_FUEL, 4 * WEEK, fuelUsable);
export const getCachedMacroVn = () => readStored<MacroVnData>(K_MACRO, 4 * WEEK, macroUsable);

export const fetchCommodities = (force = false) => getFeed<CommoditiesData>('feed=commodities', K_COMM, 5 * 60_000, commoditiesUsable, force);
export const fetchFuel = (force = false) => getFeed<FuelData>('feed=fuel_vn', K_FUEL, 30 * 60_000, fuelUsable, force);
export const fetchMacroVn = () => getFeed<MacroVnData>('feed=macro_vn', K_MACRO, 12 * 3600_000, macroUsable);

export function fetchCommodityHistory(symbol: string, range: HistoryRange): Promise<CommodityHistory | null> {
  return getFeed<CommodityHistory>(
    `feed=commodity_history&symbol=${encodeURIComponent(symbol)}&range=${range}`,
    `vne_commodity_hist_v1_${symbol}_${range}`,
    range === '1mo' || range === '3mo' ? 30 * 60_000 : 3 * 3600_000,
    historyUsable,
  );
}
