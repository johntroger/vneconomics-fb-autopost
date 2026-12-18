import type { ChainHistory, DefiActivity, DefiOverview, DefiStablecoins, DefiYields, OnchainNetwork } from './defiModel.ts';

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
const overviewUsable = (d: DefiOverview) => d?.totalTvl > 0 && Array.isArray(d.chains) && d.chains.length > 0;
const activityUsable = (d: DefiActivity) => Boolean(d?.dexs || d?.fees);
const stableUsable = (d: DefiStablecoins) => d?.total > 0 && Array.isArray(d.top) && d.top.length > 0;
const yieldsUsable = (d: DefiYields) => Array.isArray(d?.stable) && d.stable.length > 0;
const networkUsable = (d: OnchainNetwork) => Boolean(d?.eth || d?.btc);
const chainUsable = (d: ChainHistory) => Array.isArray(d?.history) && d.history.length >= 2;

const K_OVERVIEW = 'vne_defi_overview_v1';
const K_ACTIVITY = 'vne_defi_activity_v1';
const K_STABLE = 'vne_defi_stable_v1';
const K_YIELDS = 'vne_defi_yields_v1';
const K_NETWORK = 'vne_onchain_network_v1';

/** Last stored copies, so a repeat visit paints at once. */
export const getCachedDefiOverview = () => readStored<DefiOverview>(K_OVERVIEW, WEEK, overviewUsable);
export const getCachedDefiActivity = () => readStored<DefiActivity>(K_ACTIVITY, WEEK, activityUsable);
export const getCachedDefiStablecoins = () => readStored<DefiStablecoins>(K_STABLE, WEEK, stableUsable);
export const getCachedDefiYields = () => readStored<DefiYields>(K_YIELDS, WEEK, yieldsUsable);
export const getCachedOnchainNetwork = () => readStored<OnchainNetwork>(K_NETWORK, 3600_000, networkUsable);

export const fetchDefiOverview = (force = false) => getFeed<DefiOverview>('feed=defi_overview', K_OVERVIEW, 10 * 60_000, overviewUsable, force);
export const fetchDefiActivity = (force = false) => getFeed<DefiActivity>('feed=defi_activity', K_ACTIVITY, 20 * 60_000, activityUsable, force);
export const fetchDefiStablecoins = (force = false) => getFeed<DefiStablecoins>('feed=defi_stablecoins', K_STABLE, 20 * 60_000, stableUsable, force);
export const fetchDefiYields = (force = false) => getFeed<DefiYields>('feed=defi_yields', K_YIELDS, 45 * 60_000, yieldsUsable, force);
export const fetchOnchainNetwork = (force = false) => getFeed<OnchainNetwork>('feed=onchain_network', K_NETWORK, 60_000, networkUsable, force);

export function fetchChainHistory(chain: string): Promise<ChainHistory | null> {
  return getFeed<ChainHistory>(`feed=defi_chain_history&chain=${encodeURIComponent(chain)}`, `vne_defi_chain_hist_v1_${chain}`, 3 * 3600_000, chainUsable);
}
