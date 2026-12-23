import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calculator,
  Coins,
  DollarSign,
  Droplets,
  Gauge,
  Gem,
  HelpCircle,
  Landmark,
  Layers,
  LineChart,
  Newspaper,
  Percent,
  Trophy,
} from 'lucide-react';
import type { MarketBundle } from '../marketFeedService.ts';
import type { StockBoard, StockHistory } from '../stock/stockModel.ts';
import { breadth as stockBreadth, foreignFlow, topMovers as stockMovers } from '../stock/stockModel.ts';
import { fetchStockHistory } from '../stock/stockService.ts';
import type { CryptoMarkets } from '../crypto/cryptoModel.ts';
import { fearGreedZone, sparkPath } from '../crypto/cryptoModel.ts';
import type { FxBanksData } from '../fx/fxModel.ts';
import { compareBanks } from '../fx/fxModel.ts';
import type { SbvRates } from '../rates/ratesModel.ts';
import { isBig4, rateOf } from '../rates/ratesModel.ts';
import type { CommoditiesData, FuelData, MacroVnData } from '../macro/macroModel.ts';
import { specOf } from '../macro/macroModel.ts';
import type { DefiActivity, DefiOverview, DefiStablecoins, OnchainNetwork } from '../defi/defiModel.ts';
import type { GoldHistory } from '../gold/goldModel.ts';
import { fetchGoldHistory } from '../gold/goldHistoryService.ts';
import { OVERVIEW_DISCLAIMER, type OverviewFaqItem } from './overviewContent.ts';
import {
  type OverviewSnapshot,
  type OvLang,
  type PerfPeriod,
  type Tone,
  type Tri,
  PERF_PERIODS,
  TONE_TEXT,
  buildBrief,
  buildPerfRows,
  formatBnVndFromMn,
  formatMillionVnd,
  formatNum,
  formatPct,
  formatRate,
  formatUsd,
  formatUsdCompact,
  perfScale,
  pick,
  rankPerf,
  realRate,
  toneOf,
} from './overviewModel.ts';

interface Props {
  lang: OvLang;
  todayLabel: string;
  snapshot: OverviewSnapshot;
  faq: OverviewFaqItem[];
  bundle: MarketBundle;
  wsLive: boolean;
  stockBoard: StockBoard | null;
  cryptoMarkets: CryptoMarkets | null;
  fxBanks: FxBanksData | null;
  sbvRates: SbvRates | null;
  commodities: CommoditiesData | null;
  fuel: FuelData | null;
  macroVn: MacroVnData | null;
  defiOverview: DefiOverview | null;
  defiStable: DefiStablecoins | null;
  defiActivity: DefiActivity | null;
  onchainNet: OnchainNetwork | null;
}

const CARD = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';

function Spark({ values, color, w = 96, h = 30 }: { values: number[]; color: string; w?: number; h?: number }) {
  const d = sparkPath(values, w, h, 2);
  if (!d) return <span style={{ width: w, height: h }} className="inline-block" aria-hidden="true" />;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0">
      <path d={d} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function Chip({ value, lang, digits = 2, label }: { value: number | null | undefined; lang: OvLang; digits?: number; label?: string }) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const tone = toneOf(value);
  const bg: Record<Tone, string> = {
    up: 'bg-emerald-50 dark:bg-emerald-950/40',
    down: 'bg-rose-50 dark:bg-rose-950/40',
    flat: 'bg-amber-50 dark:bg-amber-950/40',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${bg[tone]} ${TONE_TEXT[tone]}`}>
      {label && <span className="font-semibold opacity-80">{label}</span>}
      {formatPct(value, lang, digits)}
    </span>
  );
}

function SectionTitle({ icon, title, sub, right }: { icon: React.ReactNode; title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
          <span className="text-[#146EBE]">{icon}</span>
          {title}
        </h2>
        {sub && <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

function MoreLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-xs font-bold text-[#146EBE] hover:underline">
      {label}
      <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  );
}

export const MarketOverviewSection: React.FC<Props> = (p) => {
  const { lang, snapshot: s } = p;
  const t = (x: Tri) => pick(x, lang);
  const n = (v: number | null | undefined, d = 0) => formatNum(v, lang, d);

  // Daily history for the performance table and the headline sparklines
  const [vniHist, setVniHist] = useState<StockHistory | null>(null);
  const [goldHist, setGoldHist] = useState<GoldHistory | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchStockHistory('VNINDEX', '1y').then((h) => alive && h && setVniHist(h));
    void fetchGoldHistory(365).then((h) => alive && h && setGoldHist(h));
    return () => {
      alive = false;
    };
  }, []);

  const commodity = (sym: string) => p.commodities?.items.find((i) => i.symbol === sym) || null;
  const coin = (id: string) => p.cryptoMarkets?.coins.find((c) => c.id === id) || null;
  const vniSeries = useMemo(() => (vniHist?.bars || []).map((b) => ({ t: b.t, v: b.c })), [vniHist]);
  const sjcSeries = useMemo(() => (goldHist?.sjcBar || []).map((g) => ({ t: g.t, v: g.sell })), [goldHist]);
  const last = <T,>(arr: T[], k: number) => arr.slice(Math.max(0, arr.length - k));

  /* ---------- 1. Headline board ---------- */
  const gold = commodity('GC=F');
  const brent = commodity('BZ=F');
  const usdQ = commodity('USDVND=X');
  const btcCoin = coin('bitcoin');
  const real12 = s.best12 > 0 && s.cpi !== null ? realRate(s.best12, s.cpi) : null;
  const usdMarketCh = s.usdMarket > 0 && s.usdMarketPrev > 0 ? ((s.usdMarket - s.usdMarketPrev) / s.usdMarketPrev) * 100 : usdQ?.ch1d ?? null;

  const tiles: {
    key: string;
    to: string;
    color: string;
    icon: React.ReactNode;
    label: string;
    value: string;
    unit: string;
    sub: string;
    chip: React.ReactNode;
    spark: number[];
  }[] = [
    {
      key: 'vni', to: '/gia-chung-khoan/', color: '#2563EB', icon: <BarChart3 className="w-4 h-4" />,
      label: 'VN-Index', value: s.vnIndex ? n(s.vnIndex, 2) : '—', unit: t({ vi: 'điểm', en: 'pts', zh: '点' }),
      sub: s.vn30 ? `VN30 ${n(s.vn30, 2)} · HNX ${n(s.hnx, 2)}` : '',
      chip: s.vnIndex ? <Chip value={s.vnIndexPct} lang={lang} /> : null,
      spark: last(vniSeries, 30).map((x) => x.v),
    },
    {
      key: 'sjc', to: '/gia-vang/', color: '#D97706', icon: <Gem className="w-4 h-4" />,
      label: t({ vi: 'Vàng miếng SJC (bán)', en: 'SJC gold bar (sell)', zh: 'SJC 金条（卖出）' }),
      value: s.sjcSell ? formatMillionVnd(s.sjcSell, lang, 1) : '—', unit: t({ vi: 'đ/lượng', en: 'VND/tael', zh: '越南盾/两' }),
      sub: s.ringSell ? `${t({ vi: 'Nhẫn 9999', en: '9999 ring', zh: '9999 金戒指' })} ${formatMillionVnd(s.ringSell, lang, 1)}` : '',
      chip: s.goldPremiumPct ? <Chip value={s.goldPremiumPct} lang={lang} digits={1} label={t({ vi: 'so TG', en: 'vs world', zh: '较国际' })} /> : null,
      spark: last(sjcSeries, 30).map((x) => x.v),
    },
    {
      key: 'btc', to: '/gia-crypto/', color: '#F59E0B', icon: <Coins className="w-4 h-4" />,
      label: 'Bitcoin', value: s.btcUsd ? formatUsd(s.btcUsd, lang) : '—', unit: 'USD',
      sub: s.btcUsd && s.usdSell ? `≈ ${formatMillionVnd(s.btcUsd * s.usdSell, lang, 0)} ${t({ vi: 'đồng', en: 'VND', zh: '越南盾' })}` : '',
      chip: s.btcUsd ? <Chip value={s.btcCh24h} lang={lang} label="24h" /> : null,
      spark: btcCoin?.spark?.length ? btcCoin.spark.filter((_, i) => i % 4 === 0) : [],
    },
    {
      key: 'usd', to: '/ty-gia-ngoai-te/', color: '#0D9488', icon: <DollarSign className="w-4 h-4" />,
      label: t({ vi: 'USD Vietcombank (bán)', en: 'USD at Vietcombank (sell)', zh: 'Vietcombank 美元（卖出）' }),
      value: s.usdSell ? n(s.usdSell) : '—', unit: t({ vi: 'đồng', en: 'VND', zh: '越南盾' }),
      sub: s.usdBuy ? `${t({ vi: 'Mua CK', en: 'Buy', zh: '买入' })} ${n(s.usdBuy)}${s.usdMarket ? ` · ${t({ vi: 'Thế giới', en: 'World', zh: '国际' })} ${n(s.usdMarket)}` : ''}` : '',
      chip: <Chip value={usdMarketCh} lang={lang} />,
      spark: usdQ?.spark || [],
    },
    {
      key: 'rate', to: '/lai-suat-ngan-hang/', color: '#059669', icon: <Percent className="w-4 h-4" />,
      label: t({ vi: 'Lãi tiết kiệm 12 tháng cao nhất', en: 'Best 12-month deposit', zh: '12 个月存款最高利率' }),
      value: s.best12 ? formatRate(s.best12, lang) : '—', unit: t({ vi: '/năm', en: 'a year', zh: '年' }),
      sub: s.avg12 ? `${t({ vi: 'Bình quân', en: 'Average', zh: '平均' })} ${formatRate(s.avg12, lang)} · Big4 ${formatRate(s.big4Avg12, lang)}` : '',
      chip: real12 !== null ? <Chip value={real12} lang={lang} label={t({ vi: 'lãi thực', en: 'real', zh: '实际' })} /> : null,
      spark: [],
    },
    {
      key: 'gold', to: '/thi-truong/vi-mo-hang-hoa/', color: '#CA8A04', icon: <Gem className="w-4 h-4" />,
      label: t({ vi: 'Vàng thế giới', en: 'World gold', zh: '国际黄金' }),
      value: s.goldWorldUsd ? `$${n(s.goldWorldUsd, 0)}` : '—', unit: t({ vi: '/ounce', en: 'per oz', zh: '/盎司' }),
      sub: s.goldWorldVnd ? `${t({ vi: 'Quy đổi', en: 'In VND', zh: '折合' })} ${formatMillionVnd(s.goldWorldVnd, lang, 1)} ${t({ vi: 'đ/lượng', en: 'per tael', zh: '越南盾/两' })}` : '',
      chip: <Chip value={gold?.ch1d ?? null} lang={lang} />,
      spark: gold?.spark || [],
    },
    {
      key: 'brent', to: '/thi-truong/vi-mo-hang-hoa/', color: '#7C3AED', icon: <Droplets className="w-4 h-4" />,
      label: t({ vi: 'Dầu Brent', en: 'Brent crude', zh: '布伦特原油' }),
      value: s.brentUsd ? `$${n(s.brentUsd, 2)}` : '—', unit: t({ vi: '/thùng', en: 'per bbl', zh: '/桶' }),
      sub: s.ron95 ? `${t({ vi: 'Xăng RON 95', en: 'RON 95 petrol', zh: 'RON 95 汽油' })} ${n(s.ron95)} ${t({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' })}` : '',
      chip: <Chip value={s.brentCh1d} lang={lang} />,
      spark: brent?.spark || [],
    },
    {
      key: 'defi', to: '/thi-truong/defi-onchain/', color: '#0284C7', icon: <Layers className="w-4 h-4" />,
      label: t({ vi: 'Tổng giá trị khóa DeFi', en: 'DeFi total value locked', zh: 'DeFi 总锁仓量' }),
      value: s.defiTvl ? formatUsdCompact(s.defiTvl, lang) : '—', unit: '',
      sub: s.stableTotal ? `Stablecoin ${formatUsdCompact(s.stableTotal, lang)}` : '',
      chip: <Chip value={s.defiCh1d} lang={lang} label="24h" />,
      spark: last(p.defiOverview?.history || [], 30).map((x) => x[1]),
    },
  ];

  /* ---------- 2. Brief + mood ---------- */
  const brief = useMemo(() => buildBrief(s, lang), [s, lang]);
  const fg = s.fearGreed > 0 ? fearGreedZone(s.fearGreed, lang) : null;
  const totalBreadth = s.up + s.down + s.flat;

  /* ---------- 3. Performance ---------- */
  const [period, setPeriod] = useState<PerfPeriod>('1m');
  const perfRows = useMemo(
    () =>
      buildPerfRows({
        nowSec: Math.floor(Date.now() / 1000),
        vnIndex: vniSeries,
        vnIndexPct1d: s.vnIndex ? s.vnIndexPct : null,
        sjcBar: sjcSeries,
        commodities: p.commodities?.items,
        coins: p.cryptoMarkets?.coins,
        defiHistory: p.defiOverview?.history,
        defiCh: p.defiOverview ? { ch1d: p.defiOverview.ch1d, ch7d: p.defiOverview.ch7d, ch30d: p.defiOverview.ch30d, ch1y: p.defiOverview.ch1y } : undefined,
        deposit12: s.best12,
      }),
    [vniSeries, sjcSeries, s.vnIndex, s.vnIndexPct, s.best12, p.commodities, p.cryptoMarkets, p.defiOverview],
  );
  const ranked = rankPerf(perfRows, period);
  const showCpi = period === '1y' && s.cpi !== null && s.cpi > 0;
  const scale = perfScale([...ranked.map((r) => r.value), ...(showCpi ? [s.cpi as number] : [])]);
  const winner = ranked[0];
  const deposit = ranked.find((r) => r.key === 'deposit');
  const beatDeposit = deposit ? ranked.filter((r) => r.key !== 'deposit' && r.value > deposit.value).length : 0;

  /* ---------- 4. Market cards data ---------- */
  const stocks = p.stockBoard?.stocks || [];
  const hose = stockBreadth(stocks, 'HOSE');
  const flow = foreignFlow(stocks, 3);
  const gainers = stockMovers(stocks, 'gainers', 3, 'HOSE', 5000);
  const losers = stockMovers(stocks, 'losers', 3, 'HOSE', 5000);
  const indices = (p.stockBoard?.indices || []).filter((i) => ['VNINDEX', 'VN30', 'HNXINDEX', 'UPCOMINDEX'].includes(i.symbol));
  const idxName: Record<string, string> = { VNINDEX: 'VN-Index', VN30: 'VN30', HNXINDEX: 'HNX-Index', UPCOMINDEX: 'UPCoM' };

  const goldBrands = p.bundle.gold.brands || [];
  const goldRows = goldBrands
    .flatMap((b) => b.items.filter((i) => i.group === 'bar' || i.group === 'ring').slice(0, 2).map((i) => ({ brand: b.name || b.id.toUpperCase(), item: i })))
    .slice(0, 4);

  const coins = (p.cryptoMarkets?.coins || []).filter((c) => !['tether', 'usd-coin', 'usds', 'dai', 'ethena-usde', 'first-digital-usd'].includes(c.id)).slice(0, 6);
  const fallbackCoins = coins.length
    ? []
    : ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT', 'ADAUSDT']
        .map((k) => p.bundle.crypto.tickers[k])
        .filter(Boolean)
        .map((tk) => ({ id: tk.symbol, symbol: tk.symbol.replace('USDT', ''), price: tk.price, ch24h: tk.changePercent24h }));

  const fxBankList = p.fxBanks?.banks || [];
  const usdCompare = compareBanks(fxBankList, 'USD');
  const vcb = fxBankList.find((b) => b.id === 'vcb');
  const otherCodes = ['EUR', 'JPY', 'CNY', 'KRW'];

  const banks = p.bundle.rates.banks || [];
  const topBanks = [...banks]
    .map((b) => ({ b, c: rateOf(b, 'm12', 'counter'), o: rateOf(b, 'm12', 'online') }))
    .filter((r) => r.c > 0 || r.o > 0)
    .sort((a, b) => Math.max(b.o, b.c) - Math.max(a.o, a.c))
    .slice(0, 5);
  const big4Row = banks.filter((b) => isBig4(b));
  const interbank = p.sbvRates?.interbank || [];

  const commList = ['BZ=F', 'GC=F', 'HG=F', 'KC=F', 'ZR=F', 'DX-Y.NYB'].map((sym) => commodity(sym)).filter((q): q is NonNullable<typeof q> => Boolean(q));
  const fuelItems = (p.fuel?.items || []).slice().sort((a, b) => a.order - b.order).slice(0, 4);

  const chains = (p.defiOverview?.chains || []).slice(0, 4);
  const eth = p.onchainNet?.eth;
  const btcNet = p.onchainNet?.btc;

  const updated = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hour12: false }).format(d);
  };

  const th = 'py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400';
  const td = 'py-1.5 tabular-nums';

  return (
    <div className="space-y-6">
      {/* 1. HEADLINE BOARD: one tile per market, each linking to its page */}
      <section aria-labelledby="ov-board" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ov-board" className="text-xs font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${p.wsLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            {t({ vi: 'Bảng điện 8 thị trường', en: 'Eight markets at a glance', zh: '八大市场速览' })} · {p.todayLabel}
          </h2>
          <span className="text-[11px] text-ink-500 dark:text-ink-400">
            {t({ vi: 'Bấm vào ô để xem chi tiết', en: 'Tap a tile for details', zh: '点击卡片查看详情' })}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {tiles.map((tile) => (
            <Link
              key={tile.key}
              to={tile.to}
              className={`${CARD} group relative overflow-hidden p-3 sm:p-4 flex flex-col gap-1.5 hover:border-[#146EBE] hover:shadow-sm transition-all`}
            >
              <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: tile.color }} aria-hidden="true" />
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-ink-600 dark:text-ink-300">
                <span className="inline-flex items-start gap-1.5 min-w-0">
                  <span className="shrink-0" style={{ color: tile.color }}>{tile.icon}</span>
                  <span className="line-clamp-2 leading-tight">{tile.label}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 text-[#146EBE] transition-opacity" />
              </div>
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-lg sm:text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{tile.value}</span>
                {tile.unit && <span className="text-[11px] text-ink-500 dark:text-ink-400">{tile.unit}</span>}
              </div>
              <div className="flex items-end justify-between gap-2 min-h-[30px]">
                <div className="space-y-1 min-w-0">
                  {tile.chip}
                  {tile.sub && <div className="text-[11px] text-ink-500 dark:text-ink-400 truncate">{tile.sub}</div>}
                </div>
                <span className="hidden sm:inline-flex">
                  <Spark values={tile.spark} color={tile.color} w={84} h={30} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. AUTO-WRITTEN BRIEF + MARKET MOOD */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className={`${CARD} lg:col-span-8 p-5 sm:p-6`}>
          <SectionTitle
            icon={<Newspaper className="w-5 h-5" />}
            title={t({ vi: 'Điểm tin thị trường hôm nay', en: "Today's market brief", zh: '今日市场简报' })}
            sub={t({ vi: 'Tự viết từ số liệu sống, cập nhật mỗi khi số liệu đổi', en: 'Written automatically from live figures', zh: '根据实时数据自动生成' })}
          />
          {brief.length === 0 ? (
            <p className="text-sm text-ink-500">{t({ vi: 'Đang tải số liệu…', en: 'Loading figures…', zh: '正在加载数据…' })}</p>
          ) : (
            <ul className="space-y-3">
              {brief.map((b) => {
                const dot = b.tone === 'up' ? 'bg-emerald-500' : b.tone === 'down' ? 'bg-rose-500' : b.tone === 'flat' ? 'bg-amber-500' : 'bg-[#146EBE]';
                return (
                  <li key={b.key} className="flex gap-3 items-start">
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${dot}`} aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-ink-800 dark:text-paper-200 flex-1">
                      {b.text}{' '}
                      <Link to={b.path} className="text-[#146EBE] font-semibold whitespace-nowrap hover:underline">
                        {t({ vi: 'Xem', en: 'More', zh: '查看' })} →
                      </Link>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={`${CARD} lg:col-span-4 p-5 sm:p-6 space-y-5`}>
          <SectionTitle icon={<Gauge className="w-5 h-5" />} title={t({ vi: 'Nhiệt kế thị trường', en: 'Market mood', zh: '市场温度计' })} />
          {fg && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span>{t({ vi: 'Crypto: Sợ hãi & Tham lam', en: 'Crypto Fear & Greed', zh: '加密货币恐慌与贪婪' })}</span>
                <span style={{ color: fg.color }}>{s.fearGreed}/100 · {fg.label}</span>
              </div>
              <div className="relative h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg,#DC2626,#F97316 30%,#EAB308 50%,#22C55E 70%,#15803D)' }}>
                <span className="absolute -top-1 w-1.5 rounded bg-ink-950 dark:bg-paper-50 border border-white" style={{ left: `calc(${s.fearGreed}% - 3px)`, height: 18 }} />
              </div>
            </div>
          )}
          {totalBreadth > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span>{t({ vi: 'Độ rộng sàn HOSE', en: 'HOSE breadth', zh: 'HOSE 涨跌家数' })}</span>
                <span className="tabular-nums">
                  <span className="text-emerald-600">{s.up}↑</span> · <span className="text-amber-600">{s.flat}</span> · <span className="text-rose-600">{s.down}↓</span>
                </span>
              </div>
              <div className="flex h-2.5 rounded-full overflow-hidden">
                <span className="bg-emerald-500" style={{ width: `${(s.up / totalBreadth) * 100}%` }} />
                <span className="bg-amber-400" style={{ width: `${(s.flat / totalBreadth) * 100}%` }} />
                <span className="bg-rose-500" style={{ width: `${(s.down / totalBreadth) * 100}%` }} />
              </div>
            </div>
          )}
          {s.foreignNetMn !== 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{t({ vi: 'Khối ngoại', en: 'Foreign investors', zh: '外资' })}</span>
              <span className={`font-bold tabular-nums ${TONE_TEXT[toneOf(s.foreignNetMn)]}`}>
                {s.foreignNetMn > 0 ? t({ vi: 'Mua ròng', en: 'Net buy', zh: '净买入' }) : t({ vi: 'Bán ròng', en: 'Net sell', zh: '净卖出' })} {formatBnVndFromMn(Math.abs(s.foreignNetMn), lang)}
              </span>
            </div>
          )}
          {s.goldPremium > 0 && s.goldWorldVnd > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{t({ vi: 'Chênh vàng SJC so thế giới', en: 'SJC premium over world gold', zh: 'SJC 较国际金价溢价' })}</span>
              <span className="font-bold tabular-nums text-amber-600">+{formatMillionVnd(s.goldPremium, lang, 1)}</span>
            </div>
          )}
          {real12 !== null && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{t({ vi: 'Lãi suất thực 12 tháng', en: 'Real 12-month deposit rate', zh: '12 个月实际利率' })}</span>
              <span className={`font-bold tabular-nums ${TONE_TEXT[toneOf(real12)]}`}>{formatRate(real12, lang)}</span>
            </div>
          )}
          {s.interbankOn > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{t({ vi: 'Liên ngân hàng qua đêm', en: 'Interbank overnight', zh: '银行间隔夜利率' })}</span>
              <span className="font-bold tabular-nums">{formatRate(s.interbankOn, lang)}</span>
            </div>
          )}
        </div>
      </section>

      {/* 3. CROSS-ASSET PERFORMANCE */}
      <section className={`${CARD} p-5 sm:p-6`} aria-labelledby="ov-perf">
        <SectionTitle
          icon={<Trophy className="w-5 h-5" />}
          title={t({ vi: 'Kênh đầu tư nào đang thắng?', en: 'Which asset is winning?', zh: '哪类资产领先？' })}
          sub={t({
            vi: 'Mức tăng giảm của từng kênh trong cùng khoảng thời gian. Gửi tiết kiệm tính theo lãi 12 tháng cao nhất.',
            en: 'Price change of each asset over the same period. The deposit line uses the best 12-month rate.',
            zh: '同期各类资产涨跌幅。存款一行按最高 12 个月利率计算。',
          })}
          right={
            <div role="tablist" className="inline-flex rounded-xl border border-paper-300 dark:border-ink-800 p-0.5 bg-paper-100 dark:bg-ink-950 overflow-x-auto no-scrollbar max-w-full">
              {PERF_PERIODS.map((pp) => (
                <button
                  key={pp.id}
                  type="button"
                  role="tab"
                  aria-selected={period === pp.id}
                  onClick={() => setPeriod(pp.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${period === pp.id ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300 hover:text-[#146EBE]'}`}
                >
                  {t(pp.label)}
                </button>
              ))}
            </div>
          }
        />
        <span id="ov-perf" className="sr-only">{t({ vi: 'So sánh hiệu suất', en: 'Performance comparison', zh: '收益对比' })}</span>
        {ranked.length === 0 ? (
          <p className="text-sm text-ink-500">{t({ vi: 'Đang tải lịch sử giá…', en: 'Loading price history…', zh: '正在加载历史价格…' })}</p>
        ) : (
          <>
            {winner && (
              <p className="text-sm mb-4 text-ink-700 dark:text-paper-200">
                {lang === 'en'
                  ? <>Over {t(PERF_PERIODS.find((x) => x.id === period)!.label).toLowerCase()}, <strong>{t(winner.label)}</strong> leads with <strong className={TONE_TEXT[toneOf(winner.value)]}>{formatPct(winner.value, lang, 1)}</strong>{deposit ? `; ${beatDeposit} of ${ranked.length - 1} assets beat a bank deposit` : ''}.</>
                  : lang === 'zh'
                    ? <>{t(PERF_PERIODS.find((x) => x.id === period)!.label)}内，<strong>{t(winner.label)}</strong>领先，涨幅 <strong className={TONE_TEXT[toneOf(winner.value)]}>{formatPct(winner.value, lang, 1)}</strong>{deposit ? `；${ranked.length - 1} 类资产中有 ${beatDeposit} 类跑赢存款` : ''}。</>
                    : <>Trong {t(PERF_PERIODS.find((x) => x.id === period)!.label).toLowerCase()}, <strong>{t(winner.label)}</strong> dẫn đầu với <strong className={TONE_TEXT[toneOf(winner.value)]}>{formatPct(winner.value, lang, 1)}</strong>{deposit ? `; ${beatDeposit}/${ranked.length - 1} kênh có lời hơn gửi tiết kiệm` : ''}.</>}
              </p>
            )}
            <ol className="space-y-1.5">
              {ranked.map((r, idx) => {
                const w = Math.min(50, (Math.abs(r.value) / scale) * 50);
                const pos = r.value >= 0;
                return (
                  <li key={r.key}>
                    <Link to={r.path} className="grid grid-cols-[1.25rem_1fr_4.5rem] sm:grid-cols-[1.5rem_13rem_1fr_5rem] items-center gap-x-2 gap-y-1 text-xs sm:text-sm py-1 rounded-lg hover:bg-paper-100 dark:hover:bg-ink-800/60">
                      <span className="text-ink-400 tabular-nums text-right">{idx + 1}</span>
                      <span className={`truncate font-semibold ${r.key === 'deposit' ? 'text-emerald-700 dark:text-emerald-400' : 'text-ink-800 dark:text-paper-100'}`}>
                        {t(r.label)}
                      </span>
                      <span className="relative h-4 sm:h-5 bg-paper-100 dark:bg-ink-950 rounded col-span-3 order-last sm:col-span-1 sm:order-none">
                        <span className="absolute inset-y-0 left-1/2 w-px bg-ink-300 dark:bg-ink-700" aria-hidden="true" />
                        {showCpi && (
                          <span
                            className="absolute -inset-y-0.5 border-l-2 border-dashed border-rose-400"
                            style={{ left: `${50 + Math.min(50, ((s.cpi as number) / scale) * 50)}%` }}
                            title={t({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' })}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className="absolute inset-y-0.5 rounded-sm"
                          style={{ backgroundColor: r.color, opacity: 0.85, width: `${w}%`, left: pos ? '50%' : `${50 - w}%` }}
                        />
                      </span>
                      <span className={`text-right font-bold tabular-nums ${TONE_TEXT[toneOf(r.value)]}`}>{formatPct(r.value, lang, period === '1d' ? 2 : 1)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-[11px] text-ink-500 dark:text-ink-400">
              {showCpi && (
                <span className="inline-flex items-center gap-1 mr-3">
                  <span className="inline-block w-3 border-t-2 border-dashed border-rose-400" />
                  {t({ vi: `Lạm phát ${s.thisYear} (IMF): ${formatRate(s.cpi, lang, 1)}`, en: `Inflation ${s.thisYear} (IMF): ${formatRate(s.cpi, lang, 1)}`, zh: `${s.thisYear} 年通胀（IMF）：${formatRate(s.cpi, lang, 1)}` })}
                </span>
              )}
              {t({
                vi: 'Giá vàng SJC theo giá bán; USD theo tỷ giá thị trường; tài sản thiếu lịch sử cho khoảng đã chọn sẽ được ẩn. Lợi nhuận quá khứ không bảo đảm tương lai.',
                en: 'SJC uses the sell price; USD uses the market rate; assets without history for the period are hidden. Past returns do not predict future returns.',
                zh: 'SJC 按卖出价；美元按市场汇率；所选区间缺少历史的资产不显示。过往收益不代表未来。',
              })}
            </p>
          </>
        )}
      </section>

      {/* 4. ONE CARD PER MARKET */}
      <section aria-labelledby="ov-markets">
        <SectionTitle
          icon={<LineChart className="w-5 h-5" />}
          title={t({ vi: 'Chi tiết từng thị trường', en: 'Market by market', zh: '分市场详情' })}
          sub={t({ vi: 'Số liệu chính của 7 chuyên trang, bấm để xem đầy đủ', en: 'Key figures from the seven market pages', zh: '七个市场专页的核心数据' })}
        />
        <span id="ov-markets" className="sr-only">{t({ vi: 'Chi tiết từng thị trường', en: 'Market by market', zh: '分市场详情' })}</span>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Stocks */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-[#2563EB]" />{t({ vi: 'Chứng khoán Việt Nam', en: 'Vietnam stocks', zh: '越南股市' })}</h3>
              <span className="text-[11px] text-ink-500">{updated(p.stockBoard?.updatedAt)}</span>
            </header>
            {indices.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {indices.map((i) => (
                  <div key={i.symbol} className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2.5">
                    <div className="text-[10px] font-bold text-ink-500 uppercase">{idxName[i.symbol]}</div>
                    <div className="font-bold tabular-nums">{n(i.value, 2)}</div>
                    <div className={`text-[11px] font-bold tabular-nums ${TONE_TEXT[toneOf(i.pct)]}`}>{formatPct(i.pct, lang)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-500">{t({ vi: 'Đang tải bảng giá…', en: 'Loading the board…', zh: '正在加载行情…' })}</p>
            )}
            {(gainers.length > 0 || losers.length > 0) && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { title: t({ vi: 'Tăng mạnh (HOSE)', en: 'Top gainers (HOSE)', zh: '涨幅居前（HOSE）' }), rows: gainers },
                  { title: t({ vi: 'Giảm mạnh (HOSE)', en: 'Top losers (HOSE)', zh: '跌幅居前（HOSE）' }), rows: losers },
                ].map((g) => (
                  <div key={g.title}>
                    <div className={th}>{g.title}</div>
                    {g.rows.map((q) => {
                      const pc = q.r > 0 ? ((q.p - q.r) / q.r) * 100 : 0;
                      return (
                        <div key={q.s} className="flex justify-between py-1 border-b border-paper-200 dark:border-ink-800 last:border-0">
                          <span className="font-bold">{q.s}</span>
                          <span className="tabular-nums">{n(q.p, 2)} <span className={`font-bold ${TONE_TEXT[toneOf(pc)]}`}>{formatPct(pc, lang, 1)}</span></span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
            {stocks.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-300">
                <span>{t({ vi: 'Thanh khoản HOSE', en: 'HOSE turnover', zh: 'HOSE 成交额' })}: <strong className="tabular-nums">{formatBnVndFromMn(s.hoseValueMn || hose.valueMn, lang)}</strong></span>
                {flow.topBuy[0] && <span>{t({ vi: 'Ngoại mua nhiều nhất', en: 'Top foreign buy', zh: '外资最多买入' })}: <strong>{flow.topBuy[0].s}</strong></span>}
                {flow.topSell[0] && <span>{t({ vi: 'Ngoại bán nhiều nhất', en: 'Top foreign sell', zh: '外资最多卖出' })}: <strong>{flow.topSell[0].s}</strong></span>}
              </div>
            )}
            <MoreLink to="/gia-chung-khoan/" label={t({ vi: 'Bảng giá toàn bộ cổ phiếu', en: 'Full price board', zh: '完整股票行情' })} />
            <MoreLink to="/chung-khoan-the-gioi/" label={t({ vi: 'Chứng khoán Mỹ, châu Á, châu Âu', en: 'US, Asian and European indices', zh: '美国、亚洲与欧洲股指' })} />
            <MoreLink to="/lich-kinh-te/" label={t({ vi: 'Lịch kinh tế: Fed, CPI, đáo hạn phái sinh', en: 'Economic calendar: Fed, CPI, futures expiry', zh: '财经日历：美联储、CPI、期货到期' })} />
          </article>

          {/* Gold */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><Gem className="w-4 h-4 text-[#D97706]" />{t({ vi: 'Giá vàng', en: 'Gold prices', zh: '金价' })}</h3>
              <span className="text-[11px] text-ink-500">{t({ vi: 'triệu đồng/lượng', en: 'million VND per tael', zh: '百万越南盾/两' })}</span>
            </header>
            {goldRows.length ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left">
                    <th className={th}>{t({ vi: 'Loại vàng', en: 'Product', zh: '品种' })}</th>
                    <th className={`${th} text-right`}>{t({ vi: 'Mua vào', en: 'Buy', zh: '买入' })}</th>
                    <th className={`${th} text-right`}>{t({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {goldRows.map(({ brand, item }) => (
                    <tr key={`${brand}-${item.name}`} className="border-t border-paper-200 dark:border-ink-800">
                      <td className="py-1.5 pr-2">
                        <span className="font-bold">{brand}</span>{' '}
                        <span className="text-ink-500">{item.group === 'bar' ? t({ vi: 'miếng', en: 'bar', zh: '金条' }) : t({ vi: 'nhẫn 9999', en: '9999 ring', zh: '9999 金戒指' })}</span>
                      </td>
                      <td className={`${td} text-right`}>{formatNum(item.buyVnd / 1e6, lang, 2)}</td>
                      <td className={`${td} text-right font-bold`}>{formatNum(item.sellVnd / 1e6, lang, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-ink-500">{t({ vi: 'Đang tải bảng giá vàng…', en: 'Loading gold prices…', zh: '正在加载金价…' })}</p>
            )}
            {s.goldWorldVnd > 0 && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2">
                  <div className="text-[10px] text-ink-500 font-bold uppercase">{t({ vi: 'Thế giới', en: 'World', zh: '国际' })}</div>
                  <div className="font-bold tabular-nums text-sm">${n(s.goldWorldUsd, 0)}</div>
                </div>
                <div className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2">
                  <div className="text-[10px] text-ink-500 font-bold uppercase">{t({ vi: 'Quy đổi', en: 'In VND', zh: '折合' })}</div>
                  <div className="font-bold tabular-nums text-sm">{formatNum(s.goldWorldVnd / 1e6, lang, 1)}</div>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-2">
                  <div className="text-[10px] text-amber-700 font-bold uppercase">{t({ vi: 'Chênh SJC', en: 'SJC premium', zh: 'SJC 溢价' })}</div>
                  <div className="font-bold tabular-nums text-sm text-amber-700">{formatPct(s.goldPremiumPct, lang, 1)}</div>
                </div>
              </div>
            )}
            <MoreLink to="/gia-vang/" label={t({ vi: 'Biểu đồ và máy tính hòa vốn', en: 'Charts and break-even calculator', zh: '走势与保本计算器' })} />
            <MoreLink to="/gia-bac/" label={t({ vi: 'Giá bạc trong nước và thế giới', en: 'Silver prices in Vietnam and abroad', zh: '越南与国际银价' })} />
          </article>

          {/* Crypto */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><Coins className="w-4 h-4 text-[#F59E0B]" />{t({ vi: 'Tiền mã hóa', en: 'Crypto', zh: '加密货币' })}</h3>
              {s.cryptoCap > 0 && <span className="text-[11px] text-ink-500">{t({ vi: 'Vốn hóa', en: 'Market cap', zh: '总市值' })} {formatUsdCompact(s.cryptoCap, lang)}</span>}
            </header>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(coins.length ? coins.map((c) => ({ id: c.id, symbol: c.symbol.toUpperCase(), price: c.price, ch24h: c.ch24h ?? 0, image: c.image })) : fallbackCoins.map((c) => ({ ...c, image: '' }))).map((c) => (
                <div key={c.id} className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2.5 flex items-center gap-2">
                  {c.image ? <img src={c.image} alt="" width={22} height={22} loading="lazy" className="rounded-full" /> : <span className="w-[22px] h-[22px] rounded-full bg-amber-200" />}
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold">{c.symbol}</div>
                    <div className="text-xs font-bold tabular-nums">{formatUsd(c.price, lang)}</div>
                    <div className={`text-[10px] font-bold tabular-nums ${TONE_TEXT[toneOf(c.ch24h)]}`}>{formatPct(c.ch24h, lang, 1)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-300">
              {s.usdtSell > 0 && <span>USDT P2P: <strong className="tabular-nums">{n(s.usdtSell)} {t({ vi: 'đ', en: 'VND', zh: '越南盾' })}</strong></span>}
              {fg && <span>{t({ vi: 'Tâm lý', en: 'Sentiment', zh: '情绪' })}: <strong style={{ color: fg.color }}>{fg.label}</strong></span>}
            </div>
            <MoreLink to="/gia-crypto/" label={t({ vi: 'Top 100 đồng và bản đồ nhiệt', en: 'Top 100 coins and heatmap', zh: '前 100 币种与热力图' })} />
          </article>

          {/* FX */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><DollarSign className="w-4 h-4 text-[#0D9488]" />{t({ vi: 'Tỷ giá USD các ngân hàng', en: 'USD rates by bank', zh: '各银行美元汇率' })}</h3>
              <span className="text-[11px] text-ink-500">{t({ vi: 'đồng/USD', en: 'VND per USD', zh: '越南盾/美元' })}</span>
            </header>
            {usdCompare.quotes.length ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left">
                    <th className={th}>{t({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}</th>
                    <th className={`${th} text-right`}>{t({ vi: 'Mua CK', en: 'Buy', zh: '买入' })}</th>
                    <th className={`${th} text-right`}>{t({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {usdCompare.quotes.map((q) => (
                    <tr key={q.bankId} className="border-t border-paper-200 dark:border-ink-800">
                      <td className="py-1.5 font-bold">{q.bankName}</td>
                      <td className={`${td} text-right ${usdCompare.bestBuyTransfer?.bankId === q.bankId ? 'text-emerald-600 font-bold' : ''}`}>{n(q.rate.buyTransfer)}</td>
                      <td className={`${td} text-right ${usdCompare.bestSell?.bankId === q.bankId ? 'text-emerald-600 font-bold' : ''}`}>{n(q.rate.sell)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-ink-500">{t({ vi: 'Đang tải tỷ giá…', en: 'Loading rates…', zh: '正在加载汇率…' })}</p>
            )}
            {vcb && (
              <div className="grid grid-cols-4 gap-2 text-center">
                {otherCodes.filter((c) => vcb.rates[c]).map((c) => (
                  <div key={c} className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2">
                    <div className="text-[10px] font-bold text-ink-500">{c}</div>
                    <div className="text-xs font-bold tabular-nums">{formatNum(vcb.rates[c].sell, lang, vcb.rates[c].sell < 1000 ? 2 : 0)}</div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-ink-500">{t({ vi: 'Chữ xanh: nơi bán USD rẻ nhất và mua USD giá cao nhất. Ô dưới: giá bán Vietcombank.', en: 'Green: cheapest bank to buy USD from and best bank to sell to. Below: Vietcombank sell rates.', zh: '绿色：买美元最便宜、卖美元最高价的银行。下方：Vietcombank 卖出价。' })}</p>
            <MoreLink to="/ty-gia-ngoai-te/" label={t({ vi: 'Hơn 20 ngoại tệ và máy quy đổi', en: '20+ currencies and converter', zh: '20 多种外币与换算器' })} />
          </article>

          {/* Rates */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><Landmark className="w-4 h-4 text-[#059669]" />{t({ vi: 'Lãi suất tiết kiệm 12 tháng', en: '12-month deposit rates', zh: '12 个月存款利率' })}</h3>
              <span className="text-[11px] text-ink-500">{s.bankCount ? `${s.bankCount} ${t({ vi: 'ngân hàng', en: 'banks', zh: '家银行' })}` : ''}</span>
            </header>
            {topBanks.length ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left">
                    <th className={th}>{t({ vi: 'Cao nhất', en: 'Highest', zh: '最高' })}</th>
                    <th className={`${th} text-right`}>{t({ vi: 'Tại quầy', en: 'Counter', zh: '柜台' })}</th>
                    <th className={`${th} text-right`}>Online</th>
                  </tr>
                </thead>
                <tbody>
                  {topBanks.map(({ b, c, o }) => (
                    <tr key={b.bank} className="border-t border-paper-200 dark:border-ink-800">
                      <td className="py-1.5 font-bold">{b.bank}</td>
                      <td className={`${td} text-right`}>{formatRate(c, lang)}</td>
                      <td className={`${td} text-right font-bold text-emerald-700 dark:text-emerald-400`}>{formatRate(o, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-ink-500">{t({ vi: 'Đang tải lãi suất…', en: 'Loading rates…', zh: '正在加载利率…' })}</p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-300">
              {big4Row.length > 0 && <span>Big4: <strong className="tabular-nums">{formatRate(s.big4Avg12, lang)}</strong></span>}
              {s.refinancing > 0 && <span>{t({ vi: 'Tái cấp vốn NHNN', en: 'SBV refinancing', zh: '央行再融资利率' })}: <strong className="tabular-nums">{formatRate(s.refinancing, lang, 1)}</strong></span>}
              {interbank.length > 0 && s.interbankOn > 0 && <span>{t({ vi: 'Liên NH qua đêm', en: 'Interbank O/N', zh: '银行间隔夜' })}: <strong className="tabular-nums">{formatRate(s.interbankOn, lang)}</strong></span>}
            </div>
            <MoreLink to="/lai-suat-ngan-hang/" label={t({ vi: 'So sánh mọi kỳ hạn và máy tính tiền lãi', en: 'All terms and savings calculator', zh: '全部期限与利息计算器' })} />
            <MoreLink to="/quy-mo-etf-trai-phieu/" label={t({ vi: 'Quỹ mở, ETF và trái phiếu: năm qua lãi hay lỗ', en: 'Funds, ETFs and bonds: who gained this year', zh: '基金、ETF 与债券：过去一年盈亏' })} />
            <MoreLink to="/gia-bat-dong-san/" label={t({ vi: 'Giá chung cư theo quý và máy tính mua nhà', en: 'Quarterly apartment prices and home calculator', zh: '公寓季度价格与购房计算器' })} />
          </article>

          {/* Macro & commodities */}
          <article className={`${CARD} p-5 space-y-4`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><Activity className="w-4 h-4 text-[#7C3AED]" />{t({ vi: 'Hàng hóa & vĩ mô', en: 'Commodities & macro', zh: '大宗商品与宏观' })}</h3>
              <span className="text-[11px] text-ink-500">{updated(p.commodities?.updatedAt)}</span>
            </header>
            {commList.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {commList.map((q) => {
                  const spec = specOf(q.symbol);
                  return (
                    <div key={q.symbol} className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2.5">
                      <div className="text-[10px] font-bold text-ink-500 uppercase truncate">{spec ? t(spec.name) : q.name}</div>
                      <div className="text-sm font-bold tabular-nums">{formatNum(q.price, lang, spec?.decimals ?? 2)}</div>
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[10px] font-bold tabular-nums ${TONE_TEXT[toneOf(q.ch1d)]}`}>{formatPct(q.ch1d, lang, 1)}</span>
                        <Spark values={q.spark} color={spec?.color || '#7C3AED'} w={48} h={16} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-ink-500">{t({ vi: 'Đang tải giá hàng hóa…', en: 'Loading commodities…', zh: '正在加载大宗商品…' })}</p>
            )}
            {fuelItems.length > 0 && (
              <div className="text-xs">
                <div className={th}>{t({ vi: 'Xăng dầu Petrolimex (vùng 1, đ/lít)', en: 'Petrolimex fuel (zone 1, VND/litre)', zh: 'Petrolimex 油价（一区，越南盾/升）' })}</div>
                <div className="grid grid-cols-2 gap-x-4">
                  {fuelItems.map((f) => (
                    <div key={f.id} className="flex justify-between py-1 border-b border-paper-200 dark:border-ink-800">
                      <span className="truncate pr-2">{lang === 'vi' ? f.name : f.nameEn || f.name}</span>
                      <strong className="tabular-nums">{n(f.zone1)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <MoreLink to="/gia-xang-dau/" label={t({ vi: 'Giá xăng dầu từng kỳ và máy tính chi phí', en: 'Fuel price reviews and cost calculator', zh: '历次油价与油费计算器' })} />
            {(s.gdpThisYear !== null || s.cpi !== null) && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-300">
                {s.gdpThisYear !== null && <span>{t({ vi: `GDP ${s.thisYear} (IMF)`, en: `GDP ${s.thisYear} (IMF)`, zh: `${s.thisYear} 年 GDP（IMF）` })}: <strong>{formatPct(s.gdpThisYear, lang, 1)}</strong></span>}
                {s.cpi !== null && <span>{t({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' })}: <strong>{formatRate(s.cpi, lang, 1)}</strong></span>}
              </div>
            )}
            <MoreLink to="/thi-truong/vi-mo-hang-hoa/" label={t({ vi: '20 hàng hóa và số liệu vĩ mô', en: '20 commodities and macro data', zh: '20 种商品与宏观数据' })} />
            <MoreLink to="/gia-nong-san/" label={t({ vi: 'Giá cà phê, hồ tiêu, lúa gạo, sầu riêng trong nước', en: 'Vietnamese coffee, pepper, rice and durian prices', zh: '越南国内咖啡、胡椒、大米与榴莲价格' })} />
            <MoreLink to="/gia-tin-chi-carbon/" label={t({ vi: 'Giá tín chỉ carbon và máy tính CBAM', en: 'Carbon prices and CBAM calculator', zh: '碳价与 CBAM 计算器' })} />
          </article>

          {/* DeFi */}
          <article className={`${CARD} p-5 space-y-4 lg:col-span-2`}>
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2"><Layers className="w-4 h-4 text-[#0284C7]" />{t({ vi: 'DeFi & On-chain', en: 'DeFi & on-chain', zh: 'DeFi 与链上' })}</h3>
              <span className="text-[11px] text-ink-500">DefiLlama · mempool.space</span>
            </header>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {[
                { k: 'tvl', label: t({ vi: 'TVL', en: 'TVL', zh: 'TVL' }), v: formatUsdCompact(s.defiTvl, lang), ch: s.defiCh1d },
                { k: 'st', label: 'Stablecoin', v: formatUsdCompact(s.stableTotal, lang), ch: p.defiStable?.ch30d ?? null, chLabel: '30d' },
                { k: 'dex', label: t({ vi: 'DEX 24 giờ', en: 'DEX 24h', zh: 'DEX 24 小时' }), v: formatUsdCompact(s.dexVol24h, lang), ch: null },
                { k: 'apy', label: t({ vi: 'Lãi stablecoin (trung vị)', en: 'Stablecoin yield (median)', zh: '稳定币收益（中位）' }), v: formatRate(s.stableApy ?? 0, lang), ch: null },
                { k: 'gas', label: t({ vi: 'Phí gas Ethereum', en: 'Ethereum gas', zh: '以太坊 Gas' }), v: eth ? `${formatNum(eth.standardGwei, lang, eth.standardGwei < 1 ? 2 : 1)} gwei` : '—', ch: null },
                { k: 'btc', label: t({ vi: 'Phí Bitcoin', en: 'Bitcoin fee', zh: '比特币手续费' }), v: btcNet?.halfHour ? `${n(btcNet.halfHour)} sat/vB` : '—', ch: null },
              ].map((x) => (
                <div key={x.k} className="rounded-xl bg-paper-100 dark:bg-ink-950 p-2.5">
                  <div className="text-[10px] font-bold text-ink-500 uppercase truncate">{x.label}</div>
                  <div className="text-sm font-bold tabular-nums">{x.v}</div>
                  {x.ch !== null && x.ch !== undefined && <Chip value={x.ch} lang={lang} digits={1} label={x.chLabel || '24h'} />}
                </div>
              ))}
            </div>
            {chains.length > 0 && (
              <div>
                <div className={th}>{t({ vi: 'Thị phần TVL theo blockchain', en: 'TVL share by chain', zh: '各公链 TVL 占比' })}</div>
                <div className="flex h-3 rounded-full overflow-hidden mt-1">
                  {chains.map((c, i) => (
                    <span key={c.name} style={{ width: `${c.share}%`, backgroundColor: ['#146EBE', '#0D9488', '#D97706', '#7C3AED'][i] }} title={`${c.name} ${formatNum(c.share, lang, 1)}%`} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                  {chains.map((c, i) => (
                    <span key={c.name} className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#146EBE', '#0D9488', '#D97706', '#7C3AED'][i] }} />
                      {c.name} <strong className="tabular-nums">{formatNum(c.share, lang, 1)}%</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <MoreLink to="/thi-truong/defi-onchain/" label={t({ vi: '60 blockchain, 150 giao thức, lợi suất', en: '60 chains, 150 protocols, yields', zh: '60 条公链、150 个协议与收益' })} />
          </article>
        </div>
      </section>

      {/* 5. TOOLS & LEARNING */}
      <section className={`${CARD} p-5 sm:p-6`}>
        <SectionTitle icon={<Calculator className="w-5 h-5" />} title={t({ vi: 'Công cụ và phòng thực hành', en: 'Tools and practice labs', zh: '工具与模拟实验室' })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { to: '/lai-suat-vay-ngan-hang/', icon: <Calculator className="w-4 h-4" />, title: t({ vi: 'Mô phỏng khoản vay', en: 'Loan simulator', zh: '贷款模拟器' }), desc: t({ vi: 'Tính trả góp, so dư nợ giảm dần và trả đều', en: 'Monthly payments, declining vs equal instalments', zh: '月供计算，等额本金与等额本息' }) },
            { to: '/mo-phong/san-chung-khoan/', icon: <BarChart3 className="w-4 h-4" />, title: t({ vi: 'Sàn chứng khoán mô phỏng', en: 'Stock trading simulator', zh: '模拟股票交易所' }), desc: t({ vi: 'Tập đặt lệnh với tiền ảo', en: 'Practise orders with virtual money', zh: '用虚拟资金练习下单' }) },
            { to: '/mo-phong/san-crypto/', icon: <Coins className="w-4 h-4" />, title: t({ vi: 'Sàn crypto mô phỏng', en: 'Crypto trading simulator', zh: '模拟加密货币交易所' }), desc: t({ vi: 'Giao dịch theo giá thật, không rủi ro', en: 'Trade at real prices with no risk', zh: '按真实价格交易，零风险' }) },
            { to: '/du-bao/', icon: <BookOpen className="w-4 h-4" />, title: t({ vi: 'Đấu trường dự báo', en: 'Forecast arena', zh: '预测竞技场' }), desc: t({ vi: 'Dự đoán VN-Index, vàng, Bitcoin và nhận điểm', en: 'Forecast VN-Index, gold and Bitcoin for points', zh: '预测 VN-Index、黄金与比特币赢积分' }) },
          ].map((x) => (
            <Link key={x.to} to={x.to} className="rounded-xl border border-paper-300 dark:border-ink-800 p-3.5 hover:border-[#146EBE] transition-colors flex gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#146EBE]/10 text-[#146EBE] flex items-center justify-center shrink-0">{x.icon}</span>
              <span>
                <span className="block text-sm font-bold text-ink-900 dark:text-paper-50">{x.title}</span>
                <span className="block text-xs text-ink-500 dark:text-ink-400">{x.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. FAQ + disclaimer */}
      <section className={`${CARD} p-5 sm:p-6`}>
        <SectionTitle icon={<HelpCircle className="w-5 h-5" />} title={t({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })} />
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {p.faq.map((f, i) => (
            <details key={f.q} className="group py-3" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-50">
                <span>{f.q}</span>
                <span className="text-[#146EBE] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-ink-300">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-ink-500 dark:text-ink-400 flex gap-1.5">
          <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
          {t(OVERVIEW_DISCLAIMER)}
        </p>
      </section>
    </div>
  );
};
