/**
 * Luồng dữ liệu tiền tệ thật cho Phòng Điều hành Chính sách Tiền tệ (/mo-phong/chinh-sach-tien-te/):
 * - feed=rates_sbv: lãi suất tái cấp vốn, tái chiết khấu, liên ngân hàng qua đêm & 1 tuần từ NHNN (sbv.gov.vn).
 * - feed=all (marketFeedService): tỷ giá bán USD tại Vietcombank, tỷ giá USD/VND tham chiếu và lãi tiết kiệm 12T bình quân 34 ngân hàng.
 */
import { useEffect, useState } from 'react';
import { fetchMarketBundle, getCachedMarketBundle } from '../../market/marketFeedService.ts';
import { termStats } from '../../market/rates/ratesModel.ts';
import { START_2026 } from './mpData.ts';

export interface SbvFeedPayload {
  updatedAt?: string;
  live?: boolean;
  interbankDate?: string;
  policy?: { id: string; rate: number }[];
  interbank?: { term: string; rate: number; volumeBn?: number | null }[];
}

export interface MonetaryLiveState {
  live: boolean;
  refinancingRate: number;
  rediscountRate: number;
  interbankOn: number | null;
  interbankW1: number | null;
  interbankM1: number | null;
  interbankDate: string | null;
  usdVndSell: number;
  deposit12mAvg: number | null;
}

const CACHE_KEY = 'vne_monetary_live_v1';
const REFRESH_MS = 5 * 60_000;

function initialState(): MonetaryLiveState {
  const b = getCachedMarketBundle();
  const vcbUsd = b.forex.vcbRates?.find((r) => r.code === 'USD')?.sell;
  const dep = termStats(b.rates.banks, 'm12', 'counter');
  return {
    live: false,
    refinancingRate: START_2026.rate,
    rediscountRate: 3.0,
    interbankOn: null,
    interbankW1: null,
    interbankM1: null,
    interbankDate: null,
    usdVndSell: vcbUsd && vcbUsd > 15000 ? vcbUsd : b.forex.usdVnd > 15000 ? Math.round(b.forex.usdVnd) : START_2026.fx,
    deposit12mAvg: dep.count >= 15 && dep.avg > 0.5 ? Math.round(dep.avg * 100) / 100 : null,
  };
}

export function useMonetaryLive(): MonetaryLiveState {
  const [state, setState] = useState<MonetaryLiveState>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') as { at: number; data: MonetaryLiveState } | null;
      if (raw?.data && Date.now() - raw.at < 6 * 3600_000) return raw.data;
    } catch {
      // ignore storage errors
    }
    return initialState();
  });

  useEffect(() => {
    let alive = true;
    const load = async (force: boolean) => {
      const [sbvRes, bundle] = await Promise.all([
        fetch('/api/market_feed.php?feed=rates_sbv')
          .then((r) => (r.ok ? (r.json() as Promise<{ ok?: boolean; data?: SbvFeedPayload }>) : null))
          .catch(() => null),
        fetchMarketBundle(force).catch(() => null),
      ]);
      if (!alive) return;

      const sbv = sbvRes?.ok ? sbvRes.data : null;
      const findPol = (id: string) => sbv?.policy?.find((p) => p.id === id)?.rate;
      const findIb = (term: string) => {
        const v = sbv?.interbank?.find((x) => x.term === term)?.rate;
        return typeof v === 'number' && Number.isFinite(v) ? v : null;
      };
      const vcbUsd = bundle?.forex.vcbRates?.find((r) => r.code === 'USD')?.sell;
      const fx =
        vcbUsd && vcbUsd > 15000
          ? Math.round(vcbUsd)
          : bundle && bundle.forex.usdVnd > 15000
            ? Math.round(bundle.forex.usdVnd)
            : START_2026.fx;
      const dep = bundle ? termStats(bundle.rates.banks, 'm12', 'counter') : null;
      const refi = findPol('refinancing');
      const redis = findPol('rediscount');

      const next: MonetaryLiveState = {
        live: Boolean(sbv?.live || (vcbUsd && vcbUsd > 15000)),
        refinancingRate: typeof refi === 'number' && refi > 0 ? refi : START_2026.rate,
        rediscountRate: typeof redis === 'number' && redis >= 0 ? redis : 3.0,
        interbankOn: findIb('on'),
        interbankW1: findIb('w1'),
        interbankM1: findIb('m1'),
        interbankDate: sbv?.interbankDate || null,
        usdVndSell: fx,
        deposit12mAvg: dep && dep.count >= 15 && dep.avg > 0.5 ? Math.round(dep.avg * 100) / 100 : null,
      };
      setState(next);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: next }));
      } catch {
        // ignore storage errors
      }
    };

    void load(false);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  return state;
}
