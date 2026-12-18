import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Calculator,
  ExternalLink,
  Flame,
  Gauge,
  Info,
  LayoutGrid,
  Scale,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { subscribeBinanceRealtime, type MarketBundle } from '../marketFeedService.ts';
import { CryptoPriceChart } from './CryptoPriceChart.tsx';
import type { CryptoFaqItem } from './cryptoContent.ts';
import {
  CRYPTO_RANGES,
  HEAT_COLORS,
  binancePair,
  categoryLabel,
  coinCategories,
  convertCoin,
  fearGreedZone,
  filterCoins,
  formatCompactUsd,
  formatCompactVnd,
  formatPct,
  formatSupply,
  formatUsdPrice,
  formatVndPrice,
  heatLevel,
  heatTileSpan,
  historyStats,
  isStable,
  isWrapped,
  marketBreadth,
  sortCoins,
  sparkPath,
  topMovers,
  usdtPremiumPct,
  vnTimeLabel,
  type CoinRow,
  type CoinSortKey,
  type CoinTab,
  type CryptoCurrency,
  type CryptoHistory,
  type CryptoLang,
  type CryptoMarkets,
  type CryptoRange,
} from './cryptoModel.ts';
import { fetchCryptoHistory, fetchCryptoMarkets, getCachedCryptoMarkets, loadWatchlist, saveWatchlist } from './cryptoMarketsService.ts';

interface Props {
  bundle: MarketBundle;
  lang: CryptoLang;
  faq: CryptoFaqItem[];
  /** Lets the page sync the sidebar position calculator with the coin on the chart. */
  onSelectCoin?: (pair: string, price: number, ch24h: number) => void;
  /** Hands fresh markets data back to the page (SEO description, FAQ numbers). */
  onMarkets?: (m: CryptoMarkets) => void;
}

interface LiveTick {
  price: number;
  pct: number;
  dir: 1 | -1 | 0;
  at: number;
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const PAGE_SIZES = [25, 50, 100];
const FALLBACK_NAMES: Record<string, [string, string]> = {
  BTCUSDT: ['bitcoin', 'Bitcoin'],
  ETHUSDT: ['ethereum', 'Ethereum'],
  BNBUSDT: ['binancecoin', 'BNB'],
  SOLUSDT: ['solana', 'Solana'],
  XRPUSDT: ['ripple', 'XRP'],
  ADAUSDT: ['cardano', 'Cardano'],
  DOGEUSDT: ['dogecoin', 'Dogecoin'],
};

/** Minimal rows from the bundle tickers, so the page is never empty while the top 100 loads. */
function rowsFromBundle(bundle: MarketBundle): CoinRow[] {
  return Object.entries(FALLBACK_NAMES)
    .map(([pair, [id, name]], i): CoinRow | null => {
      const t = bundle.crypto.tickers[pair];
      if (!t) return null;
      return {
        id, symbol: pair.replace('USDT', ''), name, image: '', rank: i + 1, price: t.price, marketCap: 0, fdv: 0,
        volume24h: t.quoteVolume, high24h: t.high24h, low24h: t.low24h, ch1h: null, ch24h: t.changePercent24h,
        ch7d: null, ch30d: null, ch1y: null, circulating: 0, totalSupply: 0, maxSupply: null, ath: 0,
        athChangePct: null, athDate: '', spark: [],
      };
    })
    .filter((r): r is CoinRow => r !== null);
}

function pctClass(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v) || Math.abs(v) < 0.005) return 'text-ink-500';
  return v > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
}

function CoinIcon({ coin, size = 20 }: { coin: Pick<CoinRow, 'image' | 'symbol'>; size?: number }) {
  const [broken, setBroken] = useState(false);
  if (!coin.image || broken) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-paper-200 dark:bg-ink-800 text-[9px] font-bold text-ink-600 dark:text-paper-200"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {coin.symbol.slice(0, 3)}
      </span>
    );
  }
  return (
    <img
      src={coin.image}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="shrink-0 rounded-full bg-white"
      style={{ width: size, height: size }}
    />
  );
}

function Spark({ values, up, w = 96, h = 28, fluid = false }: { values: number[]; up: boolean; w?: number; h?: number; fluid?: boolean }) {
  const d = sparkPath(values, w, h);
  if (!d) return <span className="text-ink-300">—</span>;
  return (
    <svg
      width={fluid ? '100%' : w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={fluid ? 'block w-full' : 'inline-block'}
    >
      <path d={d} fill="none" stroke={up ? '#059669' : '#E11D48'} strokeWidth={1.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function FearGreedGauge({ value, lang }: { value: number; lang: CryptoLang }) {
  const zone = fearGreedZone(value, lang);
  const angle = Math.PI * (1 - Math.max(0, Math.min(100, value)) / 100);
  const cx = 60;
  const cy = 58;
  const r = 46;
  const nx = cx + Math.cos(angle) * (r - 8);
  const ny = cy - Math.sin(angle) * (r - 8);
  const seg = (from: number, to: number, color: string) => {
    const a0 = Math.PI * (1 - from / 100);
    const a1 = Math.PI * (1 - to / 100);
    const p0 = [cx + Math.cos(a0) * r, cy - Math.sin(a0) * r];
    const p1 = [cx + Math.cos(a1) * r, cy - Math.sin(a1) * r];
    return <path key={from} d={`M${p0[0].toFixed(1)},${p0[1].toFixed(1)}A${r},${r} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`} stroke={color} strokeWidth={9} fill="none" />;
  };
  return (
    <svg width={120} height={66} viewBox="0 0 120 66" role="img" aria-label={`${Math.round(value)}/100 ${zone.label}`}>
      {seg(0, 24.5, '#DC2626')}
      {seg(25.5, 45.5, '#F97316')}
      {seg(46.5, 54.5, '#EAB308')}
      {seg(55.5, 75.5, '#22C55E')}
      {seg(76.5, 100, '#15803D')}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="text-ink-900 dark:text-paper-50" />
      <circle cx={cx} cy={cy} r={4} className="fill-ink-900 dark:fill-paper-50" />
    </svg>
  );
}

export const CryptoPriceSection: React.FC<Props> = ({ bundle, lang, faq, onSelectCoin, onMarkets }) => {
  const [markets, setMarkets] = useState<CryptoMarkets | null>(() => getCachedCryptoMarkets());
  const [live, setLive] = useState<Record<string, LiveTick>>({});
  const [selectedId, setSelectedId] = useState('bitcoin');
  const [range, setRange] = useState<CryptoRange>('7d');
  const [history, setHistory] = useState<CryptoHistory | null>(null);
  const [historyState, setHistoryState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [showTv, setShowTv] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<CoinTab>('all');
  const [sortKey, setSortKey] = useState<CoinSortKey>('rank');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currency, setCurrency] = useState<CryptoCurrency>(lang === 'vi' ? 'vnd' : 'usd');
  const [hideWrapped, setHideWrapped] = useState(true);
  const [pageSize, setPageSize] = useState(25);
  const [watchlist, setWatchlist] = useState<string[]>(() => loadWatchlist());
  const chartRef = useRef<HTMLElement | null>(null);

  const usdVnd = bundle.forex.usdVnd > 10000 ? bundle.forex.usdVnd : 25450;

  // Top-100 table: load now, then every 2 minutes while the tab is visible
  useEffect(() => {
    let alive = true;
    const load = (force: boolean) => {
      void fetchCryptoMarkets(force).then((m) => {
        if (alive && m) {
          setMarkets(m);
          onMarkets?.(m);
        }
      });
    };
    load(false);
    const id = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) load(true);
    }, 120_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const baseCoins = useMemo(() => (markets?.coins?.length ? markets.coins : rowsFromBundle(bundle)), [markets, bundle]);

  // Real-time ticks for the 40 largest coins that trade against USDT on Binance
  const livePairs = useMemo(
    () => baseCoins.slice(0, 60).map((c) => binancePair(c)).filter(Boolean).slice(0, 40),
    [baseCoins],
  );
  const pairsKey = livePairs.join(',');
  useEffect(() => {
    if (!pairsKey) return;
    const unsub = subscribeBinanceRealtime(pairsKey.split(','), (sym, price, pct) => {
      setLive((prev) => {
        const old = prev[sym];
        const dir: 1 | -1 | 0 = old ? (price > old.price ? 1 : price < old.price ? -1 : old.dir) : 0;
        return { ...prev, [sym]: { price, pct, dir, at: Date.now() } };
      });
    });
    return () => unsub();
  }, [pairsKey]);

  const coins = useMemo(
    () =>
      baseCoins.map((c) => {
        const t = live[binancePair(c)];
        return t ? { ...c, price: t.price, ch24h: t.pct } : c;
      }),
    [baseCoins, live],
  );
  const byId = useMemo(() => new Map(coins.map((c) => [c.id, c])), [coins]);
  const selected = byId.get(selectedId) || coins[0];
  const btc = byId.get('bitcoin') || coins[0];
  const eth = byId.get('ethereum') || coins[1];

  // History of the coin on the chart
  useEffect(() => {
    if (!selected) return;
    let alive = true;
    setHistoryState('loading');
    void fetchCryptoHistory(selected.symbol, selected.id, range).then((h) => {
      if (!alive) return;
      setHistory(h);
      setHistoryState(h ? 'ready' : 'failed');
    });
    return () => {
      alive = false;
    };
  }, [selected?.id, selected?.symbol, range]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectCoin = useCallback(
    (c: CoinRow, scroll: boolean) => {
      setSelectedId(c.id);
      setShowTv(false);
      onSelectCoin?.(binancePair(c) || `${c.symbol}USDT`, c.price, c.ch24h ?? 0);
      if (scroll && chartRef.current) chartRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [onSelectCoin],
  );

  const toggleWatch = (id: string) => {
    setWatchlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveWatchlist(next);
      return next;
    });
  };

  const rows = useMemo(() => {
    const filtered = filterCoins(coins, { query, tab, hideWrapped, watchlist });
    return tab === 'gainers' || tab === 'losers' ? filtered : sortCoins(filtered, sortKey, sortDir);
  }, [coins, query, tab, hideWrapped, watchlist, sortKey, sortDir]);

  const setSort = (key: CoinSortKey) => {
    if (tab === 'gainers' || tab === 'losers') setTab('all');
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'rank' || key === 'name' ? 'asc' : 'desc');
    }
  };

  const global = bundle.crypto.global;
  const fng = bundle.crypto.fearAndGreed || [];
  const fngNow = fng[0]?.value ?? 50;
  const fngYesterday = fng[1]?.value;
  const fngWeek = fng[7]?.value;
  const fngMonth = fng[30]?.value;
  const breadth = useMemo(() => marketBreadth(coins), [coins]);
  const movers = useMemo(() => topMovers(coins, 5), [coins]);
  const heat = useMemo(() => coins.filter((c) => !isStable(c) && !isWrapped(c) && c.marketCap > 0).slice(0, 30), [coins]);
  const usdt = markets?.usdtVnd || null;
  const usdtPrem = usdt ? usdtPremiumPct(usdt.buy, usdVnd) : 0;
  const stats = useMemo(() => (history ? historyStats(history.points) : null), [history]);
  const updatedLabel = markets?.updatedAt ? vnTimeLabel(markets.updatedAt) : '';

  const money = (usd: number, compact = false) =>
    currency === 'vnd'
      ? compact
        ? formatCompactVnd(usd * usdVnd, lang)
        : formatVndPrice(usd * usdVnd, lang)
      : compact
        ? formatCompactUsd(usd, lang)
        : formatUsdPrice(usd);

  // Converter
  const [convAmount, setConvAmount] = useState<number | ''>(1);
  const [convCoinId, setConvCoinId] = useState('bitcoin');
  const [convDir, setConvDir] = useState<'toFiat' | 'toCoin'>('toFiat');
  const [convRate, setConvRate] = useState<'bank' | 'p2p'>('bank');
  const convCoin = byId.get(convCoinId) || btc;
  const convFx = convRate === 'p2p' && usdt ? usdt.buy : usdVnd;
  const convAmt = convAmount === '' ? 0 : convAmount;

  const rangeLabel = (r: CryptoRange) =>
    ({
      '1d': tx({ vi: '24 giờ', en: '24H', zh: '24小时' }),
      '7d': tx({ vi: '7 ngày', en: '7D', zh: '7天' }),
      '30d': tx({ vi: '1 tháng', en: '1M', zh: '1个月' }),
      '90d': tx({ vi: '3 tháng', en: '3M', zh: '3个月' }),
      '365d': tx({ vi: '1 năm', en: '1Y', zh: '1年' }),
    })[r];

  const tabs: Array<{ key: CoinTab; label: string }> = [
    { key: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) },
    { key: 'watch', label: tx({ vi: 'Theo dõi', en: 'Watchlist', zh: '自选' }) },
    { key: 'gainers', label: tx({ vi: 'Tăng mạnh', en: 'Top gainers', zh: '涨幅榜' }) },
    { key: 'losers', label: tx({ vi: 'Giảm mạnh', en: 'Top losers', zh: '跌幅榜' }) },
    { key: 'layer1', label: categoryLabel('layer1', lang) },
    { key: 'defi', label: categoryLabel('defi', lang) },
    { key: 'ai', label: categoryLabel('ai', lang) },
    { key: 'meme', label: categoryLabel('meme', lang) },
    { key: 'stable', label: categoryLabel('stable', lang) },
  ];

  const SortHead = ({ k, label, className = '' }: { k: CoinSortKey; label: string; className?: string }) => {
    const active = sortKey === k && tab !== 'gainers' && tab !== 'losers';
    const Icon = !active ? ArrowUpDown : sortDir === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th scope="col" className={`py-2 px-1.5 font-semibold ${className}`} aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" onClick={() => setSort(k)} className={`inline-flex items-center gap-0.5 hover:text-[#146EBE] ${active ? 'text-ink-900 dark:text-paper-50' : ''}`}>
          {label}
          <Icon className="w-3 h-3 opacity-60" />
        </button>
      </th>
    );
  };

  const BigCoinCard = ({ coin, accent }: { coin: CoinRow | undefined; accent: string }) => {
    if (!coin) return null;
    const up = (coin.ch24h ?? 0) >= 0;
    const t = live[binancePair(coin)];
    const flash = t && Date.now() - t.at < 900 ? (t.dir > 0 ? 'text-emerald-600' : t.dir < 0 ? 'text-rose-600' : '') : '';
    return (
      <button
        type="button"
        onClick={() => selectCoin(coin, true)}
        className={`text-left p-3.5 sm:p-5 rounded-2xl border ${accent} space-y-1 transition-shadow hover:shadow-sm min-w-0`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-paper-200 min-w-0">
            <CoinIcon coin={coin} size={18} />
            <span className="truncate">{coin.name}</span>
            <span className="hidden sm:inline text-ink-400 font-normal">{coin.symbol}</span>
          </span>
          <span className={`text-[11px] font-bold tabular-nums ${pctClass(coin.ch24h)}`}>{formatPct(coin.ch24h)}</span>
        </div>
        <div className={`text-xl sm:text-[1.7rem] font-bold tabular-nums leading-tight text-ink-950 dark:text-paper-50 transition-colors ${flash}`}>
          {formatUsdPrice(coin.price)}
        </div>
        <div className="text-[11px] sm:text-xs text-ink-500 tabular-nums truncate">≈ {formatVndPrice(coin.price * usdVnd, lang)}</div>
        <div className="hidden sm:block pt-1">
          <Spark values={coin.spark} up={(coin.ch7d ?? (up ? 1 : -1)) >= 0} w={300} h={36} fluid />
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Headline cards */}
      <div className="space-y-3 sm:space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <BigCoinCard coin={btc} accent="border-amber-300/70 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-paper-50 dark:from-amber-950/30 dark:to-ink-900" />
          <BigCoinCard coin={eth} accent="border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50/70 to-paper-50 dark:from-indigo-950/30 dark:to-ink-900" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className={`${card} p-3.5 sm:p-4 space-y-1.5 min-w-0`}>
            <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Tổng vốn hóa', en: 'Total market cap', zh: '总市值' })}</div>
            <div className="text-lg sm:text-xl font-bold tabular-nums truncate">{formatCompactUsd(global?.totalMarketCapUsd || 0, lang)}</div>
            <div className="text-[11px] text-ink-500 tabular-nums">
              <span className={`font-semibold ${pctClass(global?.marketCapChange24h)}`}>{formatPct(global?.marketCapChange24h)}</span> · 24h
            </div>
            <div className="text-[11px] text-ink-500 tabular-nums">
              BTC <strong>{(global?.btcDominance || 0).toFixed(1)}%</strong> · ETH <strong>{(global?.ethDominance || 0).toFixed(1)}%</strong>
            </div>
            <div className="flex h-1.5 rounded-full overflow-hidden bg-paper-200 dark:bg-ink-800" aria-hidden="true">
              <div className="bg-amber-500" style={{ width: `${global?.btcDominance || 0}%` }} />
              <div className="bg-indigo-500" style={{ width: `${global?.ethDominance || 0}%` }} />
            </div>
          </div>

          <div className={`${card} p-3.5 sm:p-4 space-y-1 min-w-0`}>
            <div className="text-xs font-semibold text-ink-600 dark:text-ink-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5" />
              {tx({ vi: 'Sợ hãi & Tham lam', en: 'Fear & Greed', zh: '恐慌与贪婪' })}
            </div>
            <div className="flex items-end gap-2">
              <FearGreedGauge value={fngNow} lang={lang} />
            </div>
            <div className="text-sm font-bold tabular-nums" style={{ color: fearGreedZone(fngNow, lang).color }}>
              {fngNow} · {fearGreedZone(fngNow, lang).label}
            </div>
            <div className="text-[10.5px] text-ink-500 tabular-nums">
              {[
                fngYesterday !== undefined ? `${tx({ vi: 'Hôm qua', en: 'Yesterday', zh: '昨日' })} ${fngYesterday}` : '',
                fngWeek !== undefined ? `${tx({ vi: 'Tuần trước', en: 'Last week', zh: '上周' })} ${fngWeek}` : '',
                fngMonth !== undefined ? `${tx({ vi: 'Tháng trước', en: 'Last month', zh: '上月' })} ${fngMonth}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          </div>

          <div className={`${card} col-span-2 sm:col-span-1 p-3.5 sm:p-4 space-y-1.5 min-w-0`}>
            <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Giá USDT/VND (P2P)', en: 'USDT/VND (P2P)', zh: 'USDT/越南盾 (P2P)' })}</div>
            {usdt ? (
              <>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span>
                    <span className="block text-[10.5px] text-ink-500">{tx({ vi: 'Mua', en: 'Buy', zh: '买入' })}</span>
                    <strong className="text-lg sm:text-xl">{Math.round(usdt.buy).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}</strong>
                  </span>
                  <span>
                    <span className="block text-[10.5px] text-ink-500">{tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })}</span>
                    <strong className="text-lg sm:text-xl">{Math.round(usdt.sell).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}</strong>
                  </span>
                </div>
                <div className="text-[11px] text-ink-500 tabular-nums">
                  {tx({ vi: 'So với USD Vietcombank', en: 'Vs Vietcombank USD', zh: '较 Vietcombank 美元' })}{' '}
                  <strong className={usdtPrem >= 0 ? 'text-amber-600' : 'text-emerald-600'}>{formatPct(usdtPrem, 1)}</strong>
                  {usdt.stale ? ` · ${tx({ vi: 'số gần nhất', en: 'last known', zh: '最近数据' })}` : ''}
                </div>
              </>
            ) : (
              <>
                <div className="text-lg sm:text-xl font-bold tabular-nums">{Math.round(usdVnd).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}</div>
                <div className="text-[11px] text-ink-500">{tx({ vi: 'Tỷ giá USD Vietcombank (bán ra)', en: 'Vietcombank USD selling rate', zh: 'Vietcombank 美元卖出价' })}</div>
              </>
            )}
            <div className="text-[10.5px] text-ink-500">
              {tx({ vi: 'Độ rộng top 100', en: 'Top-100 breadth', zh: '前100涨跌比' })}:{' '}
              <span className="text-emerald-600 font-semibold">{breadth.up}↑</span> / <span className="text-rose-600 font-semibold">{breadth.down}↓</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Chart of the selected coin */}
      {selected && (
        <section ref={chartRef} className={`${card} p-4 sm:p-5 space-y-3 scroll-mt-24`} aria-labelledby="crypto-chart-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CoinIcon coin={selected} size={32} />
              <div className="min-w-0">
                <h2 id="crypto-chart-title" className="font-bold text-base text-ink-950 dark:text-paper-50 truncate">
                  {tx({ vi: `Giá ${selected.name} (${selected.symbol})`, en: `${selected.name} (${selected.symbol}) price`, zh: `${selected.name} (${selected.symbol}) 价格` })}
                </h2>
                <div className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                  <span className="text-xl font-bold">{formatUsdPrice(selected.price)}</span>
                  <span className={`text-xs font-bold ${pctClass(selected.ch24h)}`}>{formatPct(selected.ch24h)} 24h</span>
                  <span className="text-xs text-ink-500">≈ {formatVndPrice(selected.price * usdVnd, lang)}</span>
                </div>
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 p-0.5 text-xs font-semibold">
              {CRYPTO_RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  aria-pressed={range === r}
                  className={`px-2 sm:px-2.5 py-1 rounded-md transition-colors ${range === r ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300 hover:text-[#146EBE]'}`}
                >
                  {rangeLabel(r)}
                </button>
              ))}
            </div>
          </div>

          {showTv ? (
            <iframe
              title={`TradingView BINANCE:${binancePair(selected) || `${selected.symbol}USDT`}`}
              src={`https://s.tradingview.com/widgetembed/?symbol=BINANCE%3A${binancePair(selected) || `${selected.symbol}USDT`}&interval=D&theme=light&style=1&locale=${tx({ vi: 'vi_VN', en: 'en', zh: 'zh_CN' })}`}
              className="w-full h-[420px] sm:h-[480px] rounded-xl border border-paper-200 dark:border-ink-800"
              loading="lazy"
            />
          ) : historyState === 'ready' && history ? (
            <CryptoPriceChart points={history.points} range={range} lang={lang} usdVnd={usdVnd} symbol={selected.symbol} />
          ) : historyState === 'loading' ? (
            <div className="h-[260px] sm:h-[320px] rounded-xl bg-paper-100 dark:bg-ink-950 animate-pulse" />
          ) : (
            <div className="h-[200px] rounded-xl bg-paper-100 dark:bg-ink-950 flex flex-col items-center justify-center gap-2 text-xs text-ink-500 text-center px-4">
              <Info className="w-4 h-4" />
              {tx({ vi: 'Chưa tải được lịch sử giá của đồng này.', en: 'Price history for this coin is not available right now.', zh: '暂时无法加载该币种的历史价格。' })}
            </div>
          )}

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                k: tx({ vi: `Thay đổi ${rangeLabel(range)}`, en: `${rangeLabel(range)} change`, zh: `${rangeLabel(range)}涨跌` }),
                v: stats ? formatPct(stats.changePct) : formatPct(range === '1d' ? selected.ch24h : range === '7d' ? selected.ch7d : range === '30d' ? selected.ch30d : range === '365d' ? selected.ch1y : null),
                cls: pctClass(stats ? stats.changePct : selected.ch24h),
              },
              {
                k: tx({ vi: 'Cao / thấp trong kỳ', en: 'Range high / low', zh: '区间最高 / 最低' }),
                v: stats ? `${formatUsdPrice(stats.high)} / ${formatUsdPrice(stats.low)}` : `${formatUsdPrice(selected.high24h)} / ${formatUsdPrice(selected.low24h)}`,
                cls: '',
              },
              { k: tx({ vi: 'Vốn hóa', en: 'Market cap', zh: '市值' }), v: `${formatCompactUsd(selected.marketCap, lang)}${selected.rank ? ` · #${selected.rank}` : ''}`, cls: '' },
              { k: tx({ vi: 'Khối lượng 24h', en: '24h volume', zh: '24小时成交额' }), v: formatCompactUsd(selected.volume24h, lang), cls: '' },
              {
                k: tx({ vi: 'Đỉnh lịch sử (ATH)', en: 'All-time high', zh: '历史最高' }),
                v: selected.ath ? `${formatUsdPrice(selected.ath)}${selected.athDate ? ` · ${selected.athDate.slice(0, 10).split('-').reverse().join('/')}` : ''}` : '—',
                cls: '',
              },
              { k: tx({ vi: 'Cách đỉnh', en: 'From ATH', zh: '距最高' }), v: formatPct(selected.athChangePct, 1), cls: pctClass(selected.athChangePct) },
              {
                k: tx({ vi: 'Cung lưu hành', en: 'Circulating supply', zh: '流通量' }),
                v: `${formatSupply(selected.circulating, lang)} ${selected.symbol}`,
                cls: '',
              },
              {
                k: tx({ vi: 'Cung tối đa', en: 'Max supply', zh: '最大供应' }),
                v: selected.maxSupply ? `${formatSupply(selected.maxSupply, lang)} (${Math.round((selected.circulating / selected.maxSupply) * 100)}%)` : tx({ vi: 'Không giới hạn', en: 'Unlimited', zh: '无上限' }),
                cls: '',
              },
            ].map((s) => (
              <div key={s.k} className="rounded-xl bg-paper-100/80 dark:bg-ink-950 px-3 py-2 min-w-0">
                <dt className="text-[10.5px] text-ink-500 truncate">{s.k}</dt>
                <dd className={`text-[12px] sm:text-[13px] font-bold tabular-nums break-words sm:truncate leading-snug ${s.cls}`}>{s.v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-ink-400">
            <span>
              {coinCategories(selected).filter((c) => c !== 'other').map((c) => categoryLabel(c, lang)).join(' · ')}
              {history?.source ? `${coinCategories(selected).some((c) => c !== 'other') ? ' · ' : ''}${tx({ vi: 'Biểu đồ', en: 'Chart', zh: '图表' })}: ${history.source}` : ''}
            </span>
            {binancePair(selected) && (
              <button type="button" onClick={() => setShowTv((v) => !v)} className="inline-flex items-center gap-1 font-semibold text-[#146EBE] hover:underline">
                <BarChart3 className="w-3.5 h-3.5" />
                {showTv
                  ? tx({ vi: 'Về biểu đồ gọn', en: 'Back to simple chart', zh: '返回简洁图表' })
                  : tx({ vi: 'Biểu đồ nến nâng cao (TradingView)', en: 'Advanced candles (TradingView)', zh: '高级K线 (TradingView)' })}
              </button>
            )}
          </div>
        </section>
      )}

      {/* 3. Top-100 table */}
      <section className={`${card} p-3 sm:p-5 space-y-3`} aria-labelledby="crypto-table-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="crypto-table-title" className="font-bold text-base text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Bảng giá 100 đồng tiền mã hóa lớn nhất', en: 'Top 100 cryptocurrencies by market cap', zh: '市值前 100 加密货币' })}
          </h2>
          <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 p-0.5 text-xs font-semibold">
            {(['usd', 'vnd'] as CryptoCurrency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                aria-pressed={currency === cur}
                className={`px-3 py-1 rounded-md transition-colors ${currency === cur ? 'bg-ink-950 text-white dark:bg-paper-100 dark:text-ink-950' : 'text-ink-600 dark:text-ink-300'}`}
              >
                {cur.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label className="relative flex-1 min-w-0">
            <span className="sr-only">{tx({ vi: 'Tìm đồng tiền', en: 'Search coins', zh: '搜索币种' })}</span>
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: 'Tìm tên hoặc mã: bitcoin, SOL, pepe…', en: 'Search name or symbol: bitcoin, SOL, pepe…', zh: '搜索名称或代码：bitcoin、SOL、pepe…' })}
              className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 pl-8 pr-3 py-2 text-sm"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-300 cursor-pointer shrink-0">
            <input type="checkbox" checked={hideWrapped} onChange={(e) => setHideWrapped(e.target.checked)} className="accent-[#146EBE]" />
            {tx({ vi: 'Ẩn stablecoin & token bọc', en: 'Hide stablecoins & wrapped tokens', zh: '隐藏稳定币与包装代币' })}
          </label>
        </div>

        <div role="tablist" aria-label={tx({ vi: 'Nhóm đồng tiền', en: 'Coin groups', zh: '币种分组' })} className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => {
                setTab(t.key);
                setPageSize(25);
              }}
              className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                tab === t.key ? 'bg-[#146EBE] border-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#146EBE]'
              }`}
            >
              {t.key === 'watch' && <Star className="w-3 h-3" />}
              {t.label}
              {t.key === 'watch' && watchlist.length > 0 ? <span className="opacity-70">({watchlist.length})</span> : null}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto -mx-3 sm:mx-0">
          <table className="w-full text-[13px] sm:text-sm text-left">
            <caption className="sr-only">
              {tx({ vi: 'Bảng giá tiền mã hóa', en: 'Cryptocurrency prices', zh: '加密货币价格' })} ({currency.toUpperCase()})
            </caption>
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-[11px] uppercase tracking-wide text-ink-500">
                <th scope="col" className="py-2 pl-2 sm:pl-1 pr-0 w-6"><span className="sr-only">{tx({ vi: 'Theo dõi', en: 'Watch', zh: '自选' })}</span></th>
                <SortHead k="rank" label="#" className="hidden sm:table-cell w-9" />
                <SortHead k="name" label={tx({ vi: 'Đồng', en: 'Coin', zh: '币种' })} />
                <SortHead k="price" label={tx({ vi: 'Giá', en: 'Price', zh: '价格' })} className="text-right" />
                <SortHead k="ch1h" label="1h" className="text-right hidden md:table-cell" />
                <SortHead k="ch24h" label="24h" className="text-right" />
                <SortHead k="ch7d" label="7d" className="text-right hidden md:table-cell" />
                <SortHead k="marketCap" label={tx({ vi: 'Vốn hóa', en: 'Market cap', zh: '市值' })} className="text-right hidden lg:table-cell" />
                <SortHead k="volume24h" label={tx({ vi: 'KL 24h', en: 'Volume 24h', zh: '24h成交额' })} className="text-right hidden xl:table-cell" />
                <th scope="col" className="py-2 px-1.5 font-semibold text-right hidden 2xl:table-cell">{tx({ vi: '7 ngày', en: 'Last 7 days', zh: '近7天' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {rows.slice(0, pageSize).map((c) => {
                const watched = watchlist.includes(c.id);
                const t = live[binancePair(c)];
                const flash = t && Date.now() - t.at < 900 ? (t.dir > 0 ? 'bg-emerald-500/10' : t.dir < 0 ? 'bg-rose-500/10' : '') : '';
                const active = c.id === selected?.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => selectCoin(c, true)}
                    className={`cursor-pointer transition-colors ${active ? 'bg-[#146EBE]/[0.07]' : 'hover:bg-paper-100 dark:hover:bg-ink-800/50'}`}
                  >
                    <td className="py-2.5 pl-2 sm:pl-1 pr-0 align-middle">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatch(c.id);
                        }}
                        aria-pressed={watched}
                        aria-label={watched ? tx({ vi: `Bỏ theo dõi ${c.name}`, en: `Remove ${c.name} from watchlist`, zh: `取消自选 ${c.name}` }) : tx({ vi: `Theo dõi ${c.name}`, en: `Add ${c.name} to watchlist`, zh: `加入自选 ${c.name}` })}
                        className="p-0.5"
                      >
                        <Star className={`w-3.5 h-3.5 ${watched ? 'fill-amber-400 text-amber-400' : 'text-ink-300 hover:text-amber-400'}`} />
                      </button>
                    </td>
                    <td className="py-2.5 px-1.5 text-xs text-ink-500 hidden sm:table-cell">{c.rank || '—'}</td>
                    <th scope="row" className="py-2.5 px-1 sm:px-1.5 font-medium align-middle">
                      <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <CoinIcon coin={c} />
                        <span className="min-w-0">
                          <span className="block truncate max-w-[84px] sm:max-w-[180px] text-ink-900 dark:text-paper-100 font-semibold leading-tight">{c.name}</span>
                          <span className="block text-[10.5px] text-ink-400 leading-tight">
                            <span className="sm:hidden">{c.rank ? `#${c.rank} · ` : ''}</span>
                            {c.symbol}
                          </span>
                        </span>
                      </span>
                    </th>
                    <td className={`py-2.5 px-1 sm:px-1.5 text-right font-semibold whitespace-nowrap transition-colors ${flash}`}>
                      {money(c.price)}
                      {currency === 'vnd' && <div className="text-[10.5px] font-normal text-ink-400">{formatUsdPrice(c.price)}</div>}
                    </td>
                    <td className={`py-2.5 px-1.5 text-right text-xs hidden md:table-cell ${pctClass(c.ch1h)}`}>{formatPct(c.ch1h, 1)}</td>
                    <td className={`py-2.5 pl-1 pr-2 sm:px-1.5 text-right text-xs font-semibold whitespace-nowrap ${pctClass(c.ch24h)}`}>{formatPct(c.ch24h)}</td>
                    <td className={`py-2.5 px-1.5 text-right text-xs hidden md:table-cell ${pctClass(c.ch7d)}`}>{formatPct(c.ch7d, 1)}</td>
                    <td className="py-2.5 px-1.5 text-right text-xs hidden lg:table-cell whitespace-nowrap">{money(c.marketCap, true)}</td>
                    <td className="py-2.5 px-1.5 text-right text-xs text-ink-500 hidden xl:table-cell whitespace-nowrap">{money(c.volume24h, true)}</td>
                    <td className="py-1.5 px-1.5 text-right hidden 2xl:table-cell">
                      <Spark values={c.spark} up={(c.ch7d ?? 0) >= 0} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="py-8 text-center text-xs text-ink-500">
              {tab === 'watch'
                ? tx({ vi: 'Bấm ngôi sao ở đầu dòng để thêm đồng vào danh sách theo dõi.', en: 'Tap the star at the start of a row to add a coin to your watchlist.', zh: '点击行首的星标即可加入自选。' })
                : tx({ vi: 'Không tìm thấy đồng nào phù hợp.', en: 'No coins match.', zh: '没有匹配的币种。' })}
            </p>
          )}
        </div>

        {rows.length > pageSize && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PAGE_SIZES.filter((n) => n > pageSize && n <= Math.max(rows.length, 25) + 24).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPageSize(n)}
                className="px-4 py-2 rounded-lg border border-dashed border-paper-300 dark:border-ink-700 text-xs font-semibold text-[#146EBE] hover:bg-paper-100 dark:hover:bg-ink-800"
              >
                {tx({ vi: `Xem ${Math.min(n, rows.length)} đồng`, en: `Show ${Math.min(n, rows.length)}`, zh: `显示 ${Math.min(n, rows.length)} 个` })}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-ink-400">
          <span>
            {tx({ vi: 'Bấm vào một dòng để xem biểu đồ.', en: 'Tap a row to open its chart.', zh: '点击任一行查看图表。' })}{' '}
            {currency === 'vnd' ? `${tx({ vi: 'Quy đổi theo USD/VND Vietcombank', en: 'Converted at Vietcombank USD/VND', zh: '按 Vietcombank 美元汇率换算' })} ${Math.round(usdVnd).toLocaleString('en-US')}.` : ''}
            {updatedLabel ? ` ${tx({ vi: 'Bảng cập nhật', en: 'Table updated', zh: '列表更新于' })} ${updatedLabel}` : ''}
            {markets?.stale ? ` · ${tx({ vi: 'đang dùng bản gần nhất', en: 'showing last known data', zh: '显示最近数据' })}` : ''}
          </span>
          <span>
            {tx({ vi: 'Dữ liệu', en: 'Data', zh: '数据' })}:{' '}
            <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#146EBE] hover:underline">
              CoinGecko
            </a>{' '}
            · Binance
          </span>
        </div>
      </section>

      {/* 4. Heatmap + movers */}
      {heat.length >= 8 && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="crypto-heat-title">
          <h2 id="crypto-heat-title" className="font-bold text-base text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#146EBE]" />
            {tx({ vi: 'Bản đồ nhiệt 24 giờ: 30 đồng lớn nhất', en: '24-hour heatmap: top 30 coins', zh: '24小时热力图：前 30 大币种' })}
          </h2>
          <div className="grid grid-cols-6 auto-rows-[52px] sm:auto-rows-[60px] gap-1 grid-flow-dense">
            {heat.map((c, i) => {
              const span = heatTileSpan(i);
              const big = span.row > 1;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCoin(c, true)}
                  title={`${c.name} ${formatPct(c.ch24h)}`}
                  className="rounded-md text-white flex flex-col items-center justify-center leading-tight overflow-hidden hover:ring-2 hover:ring-white/70 transition"
                  style={{ gridColumn: `span ${span.col}`, gridRow: `span ${span.row}`, backgroundColor: HEAT_COLORS[String(heatLevel(c.ch24h))] }}
                >
                  <span className={`font-bold ${big ? 'text-lg sm:text-2xl' : span.col > 1 ? 'text-sm' : 'text-[11px] sm:text-xs'}`}>{c.symbol}</span>
                  <span className={`tabular-nums ${big ? 'text-xs sm:text-sm' : 'text-[10px] sm:text-[11px]'} opacity-95`}>{formatPct(c.ch24h, 1)}</span>
                  {big && <span className="hidden sm:block text-[11px] opacity-90 tabular-nums">{formatUsdPrice(c.price)}</span>}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-ink-500">
            <span>-7%</span>
            {['-3', '-2', '-1', '0', '1', '2', '3'].map((k) => (
              <span key={k} className="w-5 h-2 rounded-sm" style={{ backgroundColor: HEAT_COLORS[k] }} />
            ))}
            <span>+7%</span>
            <span className="ml-2">{tx({ vi: 'Ô to hơn là đồng có vốn hóa lớn hơn.', en: 'Bigger tiles are bigger coins.', zh: '方块越大市值越高。' })}</span>
          </div>
        </section>
      )}

      {(movers.gainers.length > 0 || movers.losers.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: tx({ vi: 'Tăng mạnh nhất 24h', en: 'Top gainers, 24h', zh: '24小时涨幅最大' }), list: movers.gainers, Icon: TrendingUp, color: 'text-emerald-600' },
            { title: tx({ vi: 'Giảm mạnh nhất 24h', en: 'Top losers, 24h', zh: '24小时跌幅最大' }), list: movers.losers, Icon: TrendingDown, color: 'text-rose-600' },
          ].map(({ title, list, Icon, color }) => (
            <section key={title} className={`${card} p-4 space-y-2`}>
              <h2 className="font-bold text-sm flex items-center gap-2 text-ink-950 dark:text-paper-50">
                <Icon className={`w-4 h-4 ${color}`} />
                {title}
              </h2>
              <ul className="divide-y divide-paper-200 dark:divide-ink-800">
                {list.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => selectCoin(c, true)} className="w-full flex items-center justify-between gap-2 py-2 text-sm hover:text-[#146EBE]">
                      <span className="flex items-center gap-2 min-w-0">
                        <CoinIcon coin={c} size={18} />
                        <span className="font-semibold truncate">{c.symbol}</span>
                        <span className="text-xs text-ink-400 truncate hidden sm:inline">{c.name}</span>
                      </span>
                      <span className="flex items-center gap-3 tabular-nums">
                        <span className="text-xs text-ink-600 dark:text-ink-300">{formatUsdPrice(c.price)}</span>
                        <span className={`text-xs font-bold w-16 text-right ${pctClass(c.ch24h)}`}>{formatPct(c.ch24h)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* 5. Converter */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="crypto-conv-title">
        <h2 id="crypto-conv-title" className="flex items-center gap-2 font-bold text-sm text-ink-950 dark:text-paper-50">
          <Calculator className="w-4 h-4 text-[#146EBE]" />
          {tx({ vi: 'Quy đổi tiền mã hóa sang tiền đồng', en: 'Crypto to VND converter', zh: '加密货币换算越南盾' })}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-ink-600 dark:text-ink-300">
              {convDir === 'toFiat' ? tx({ vi: 'Số lượng coin', en: 'Coin amount', zh: '币数量' }) : tx({ vi: 'Số tiền (đồng)', en: 'Amount (VND)', zh: '金额（越南盾）' })}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={convAmount}
              onChange={(e) => setConvAmount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
              className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 text-sm tabular-nums"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Đồng tiền', en: 'Coin', zh: '币种' })}</span>
            <select
              value={convCoin?.id}
              onChange={(e) => setConvCoinId(e.target.value)}
              className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 text-sm"
            >
              {coins.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.symbol} · {c.name}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-1">
            <span className="font-semibold text-ink-600 dark:text-ink-300 block">{tx({ vi: 'Tỷ giá dùng để quy đổi', en: 'Exchange rate used', zh: '换算汇率' })}</span>
            <div className="inline-flex w-full rounded-lg border border-paper-300 dark:border-ink-700 p-0.5 font-semibold">
              <button type="button" onClick={() => setConvRate('bank')} aria-pressed={convRate === 'bank'} className={`flex-1 px-2 py-1.5 rounded-md ${convRate === 'bank' ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300'}`}>
                Vietcombank
              </button>
              <button
                type="button"
                disabled={!usdt}
                onClick={() => setConvRate('p2p')}
                aria-pressed={convRate === 'p2p'}
                className={`flex-1 px-2 py-1.5 rounded-md disabled:opacity-40 ${convRate === 'p2p' ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300'}`}
              >
                USDT P2P
              </button>
            </div>
          </div>
        </div>
        {convCoin && (
          <div className="rounded-xl bg-[#146EBE]/[0.06] border border-[#146EBE]/20 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="tabular-nums">
              {convDir === 'toFiat' ? (
                <>
                  <div className="text-xs text-ink-500">
                    {convAmt.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 8 })} {convCoin.symbol} =
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#146EBE] dark:text-sky-300">{formatVndPrice(convertCoin(convAmt, convCoin.price, convFx, 'vnd', 'coin'), lang)}</div>
                  <div className="text-xs text-ink-500">≈ {formatUsdPrice(convertCoin(convAmt, convCoin.price, convFx, 'usd', 'coin'))}</div>
                </>
              ) : (
                <>
                  <div className="text-xs text-ink-500">{formatVndPrice(convAmt, lang)} =</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#146EBE] dark:text-sky-300">
                    {convertCoin(convAmt, convCoin.price, convFx, 'coin', 'vnd').toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumSignificantDigits: 8 })} {convCoin.symbol}
                  </div>
                  <div className="text-xs text-ink-500">≈ {formatUsdPrice(convertCoin(convAmt, convCoin.price, convFx, 'usd', 'vnd'))}</div>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const next = convDir === 'toFiat' ? 'toCoin' : 'toFiat';
                const value = convertCoin(convAmt, convCoin.price, convFx, next === 'toCoin' ? 'vnd' : 'coin', next === 'toCoin' ? 'coin' : 'vnd');
                setConvDir(next);
                setConvAmount(next === 'toCoin' ? Math.round(value) : Number(value.toPrecision(8)));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:border-[#146EBE]"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {tx({ vi: 'Đổi chiều', en: 'Swap', zh: '反向换算' })}
            </button>
          </div>
        )}
        <p className="text-[10.5px] text-ink-400">
          {tx({ vi: 'Tỷ giá đang dùng', en: 'Rate in use', zh: '当前汇率' })}: {Math.round(convFx).toLocaleString('en-US')} VND/USD
          {convRate === 'p2p' ? ' (Binance P2P)' : ' (Vietcombank)'} · {tx({ vi: 'chưa gồm phí giao dịch và chênh lệch giá.', en: 'before trading fees and spreads.', zh: '未含交易手续费与价差。' })}
        </p>
      </section>

      {/* 6. Legal context in Vietnam */}
      <section className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/20 p-4 sm:p-5 space-y-2">
        <h2 className="font-bold text-sm flex items-center gap-2 text-ink-950 dark:text-paper-50">
          <Scale className="w-4 h-4 text-sky-600" />
          {tx({ vi: 'Khung pháp lý tại Việt Nam', en: 'Legal framework in Vietnam', zh: '越南法律框架' })}
        </h2>
        <ul className="text-xs leading-relaxed text-ink-700 dark:text-paper-200 space-y-1.5 list-disc pl-4">
          <li>
            {tx({
              vi: 'Nghị quyết 05/2025/NQ-CP: thí điểm thị trường tài sản mã hóa 5 năm từ 9/9/2025; chỉ giao dịch qua tổ chức được Bộ Tài chính cấp phép.',
              en: 'Resolution 05/2025/NQ-CP: a five-year pilot crypto-asset market from 9 September 2025; trading only through providers licensed by the Ministry of Finance.',
              zh: '第 05/2025/NQ-CP 号决议：自 2025 年 9 月 9 日起试点加密资产市场五年，仅可通过财政部许可的机构交易。',
            })}
          </li>
          <li>
            {tx({
              vi: 'Luật Công nghiệp công nghệ số (hiệu lực 1/1/2026) công nhận tài sản số, gồm tài sản ảo và tài sản mã hóa.',
              en: 'The Law on Digital Technology Industry (in force 1 January 2026) recognises digital assets, including virtual assets and crypto assets.',
              zh: '《数字技术产业法》（2026 年 1 月 1 日起施行）确认数字资产，包括虚拟资产与加密资产。',
            })}
          </li>
          <li>
            {tx({
              vi: 'Tài sản mã hóa không phải phương tiện thanh toán hợp pháp: không dùng để trả tiền hàng hóa, dịch vụ.',
              en: 'Crypto assets are not legal tender and cannot be used to pay for goods or services.',
              zh: '加密资产不是法定支付手段，不得用于支付商品或服务。',
            })}
          </li>
        </ul>
      </section>

      {/* 7. FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="crypto-faq-title">
        <h2 id="crypto-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về giá tiền mã hóa', en: 'Crypto price FAQ', zh: '加密货币价格常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-[#146EBE] text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3 flex flex-wrap gap-x-1">
          <span>
            {tx({
              vi: 'Giá mang tính tham khảo, có thể khác giá khớp lệnh trên từng sàn. Tiền mã hóa biến động rất mạnh; nội dung phục vụ học tập và nghiên cứu, không phải lời khuyên đầu tư.',
              en: 'Prices are for reference and may differ from fills on any exchange. Crypto is highly volatile; this content is for learning and research, not investment advice.',
              zh: '价格仅供参考，可能与各交易所成交价不同。加密货币波动极大；内容用于学习与研究，不构成投资建议。',
            })}
          </span>
          <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-[#146EBE] hover:underline">
            {tx({ vi: 'Dữ liệu từ CoinGecko', en: 'Data from CoinGecko', zh: '数据来自 CoinGecko' })}
            <ExternalLink className="w-3 h-3" />
          </a>
        </p>
      </section>
    </div>
  );
};
