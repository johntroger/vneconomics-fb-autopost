/**
 * Giá thật cho danh mục đầu tư giả lập: BTC, ADA (Binance), vàng SJC (bảng giá SJC/PNJ, mua và bán riêng),
 * chứng chỉ quỹ ETF VN30 mã E1VFVN30 trên HOSE (VPS).
 */
import {
  computeLivePaperPrices,
  FALLBACK_MARKET_BUNDLE,
  fetchMarketBundle,
  getCachedMarketBundle,
  subscribeBinanceRealtime,
  type MarketBundle,
} from '../market/marketFeedService.ts';
import { termStats } from '../market/rates/ratesModel.ts';
import { REFERENCE_MARKET_PRICES, updateLiveMarketPrices, type PaperPosition } from './vneGameService.ts';

/** Khi mọi nguồn đều lỗi, gói thị trường trả về số mẫu viết sẵn: giá trùng số mẫu thì không coi là giá thật. */
function cryptoIsLive(bundle: MarketBundle, ticker: 'BTCUSDT' | 'ADAUSDT'): boolean {
  const price = bundle.crypto.tickers[ticker]?.price;
  return Boolean(price) && price !== FALLBACK_MARKET_BUNDLE.crypto.tickers[ticker]?.price;
}

async function fetchEtfPriceVnd(): Promise<number | null> {
  try {
    const res = await fetch('/api/market_feed.php?feed=stock_quote&symbols=E1VFVN30');
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { quotes?: { s: string; p: number; r: number }[] } };
    const q = json?.data?.quotes?.find((x) => x.s === 'E1VFVN30');
    const thousand = q ? q.p || q.r : 0;
    return thousand > 0 ? Math.round(thousand * 1000) : null;
  } catch {
    return null;
  }
}

function applyBundle(bundle: MarketBundle): void {
  const p = computeLivePaperPrices(bundle);
  // VNINDEX của gói này là số tham chiếu cố định nên không dùng; giá ETF lấy riêng từ bảng HOSE
  updateLiveMarketPrices({ SJC: p.SJC, BTC: p.BTC, ADA: p.ADA });
  const buy = bundle.gold.sjcReferenceBuyVnd;
  REFERENCE_MARKET_PRICES.SJC.bidVnd = buy && buy > 0 ? Math.round(buy) : undefined;
  REFERENCE_MARKET_PRICES.SJC.live = Boolean(bundle.gold.domesticLive || bundle.gold.domesticStale);
  REFERENCE_MARKET_PRICES.BTC.live = cryptoIsLive(bundle, 'BTCUSDT');
  REFERENCE_MARKET_PRICES.ADA.live = cryptoIsLive(bundle, 'ADAUSDT');
}

/** Tải giá mới nhất vào REFERENCE_MARKET_PRICES. Mã nào không có giá thật thì live = false và không đặt lệnh được. */
export async function loadPaperPrices(force = false): Promise<PaperPosition['symbol'][]> {
  const [bundle, etf] = await Promise.all([fetchMarketBundle(force).catch(() => null), fetchEtfPriceVnd()]);
  if (bundle) applyBundle(bundle);
  if (etf) updateLiveMarketPrices({ VNINDEX: etf });
  REFERENCE_MARKET_PRICES.VNINDEX.live = etf !== null;
  return (Object.keys(REFERENCE_MARKET_PRICES) as PaperPosition['symbol'][]).filter((s) => REFERENCE_MARKET_PRICES[s].live);
}

/** Lãi tiết kiệm 12 tháng tại quầy bình quân 34 ngân hàng từ gói thị trường thật (%/năm). */
export function getLiveDepositBenchmarkRate(): number | null {
  const b = getCachedMarketBundle();
  const s = termStats(b.rates?.banks ?? [], 'm12', 'counter');
  return s.count >= 15 && s.avg > 0.5 && s.avg < 20 ? Math.round(s.avg * 10) / 10 : null;
}

/** Luồng giá trực tiếp Binance cho BTC và ADA trên bảng danh mục giả lập. */
export function subscribePaperRealtime(onTick: () => void): () => void {
  return subscribeBinanceRealtime(['BTCUSDT', 'ADAUSDT'], (sym, price) => {
    if (!Number.isFinite(price) || price <= 0) return;
    const fx = getCachedMarketBundle().forex.usdVnd;
    const usdVnd = fx > 10000 ? fx : 25935;
    if (sym === 'BTCUSDT') {
      updateLiveMarketPrices({ BTC: Math.round(price * usdVnd) });
      REFERENCE_MARKET_PRICES.BTC.live = true;
      onTick();
    } else if (sym === 'ADAUSDT') {
      updateLiveMarketPrices({ ADA: Math.round(price * usdVnd) });
      REFERENCE_MARKET_PRICES.ADA.live = true;
      onTick();
    }
  });
}
