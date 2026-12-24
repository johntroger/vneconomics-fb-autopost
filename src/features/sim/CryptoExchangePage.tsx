import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Coins, Search, Star, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { useTheme } from '../../core/context/ThemeContext.tsx';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPointsState, hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  CRYPTO_EXCHANGE_PAIRS,
  DAILY_EXCHANGE_PROFIT_CAP_VNE,
  VNE_PEG_VND,
  cancelLimitOrder,
  closeExchangePosition,
  computeMarketMakerQuote,
  getExchangeHistory,
  getExchangeLimitOrders,
  getExchangePositions,
  getTodayExchangeProfitVne,
  placeExchangeOrder,
  processAutomatedTriggers,
  updateExchangePositionTpSl,
  type SimExchangePosition,
} from './simExchangeService.ts';
import {
  bookFromQuote,
  computeAccountSummary,
  filterPairs,
  formatCompact,
  formatQty,
  formatVne,
  usdToVne,
  type TerminalLang,
} from './crypto/cryptoTerminalModel.ts';
import { useCryptoTerminalFeed } from './crypto/useCryptoTerminalFeed.ts';
import { CryptoOrderBook } from './crypto/CryptoOrderBook.tsx';
import { CryptoChartPanel } from './crypto/CryptoChartPanel.tsx';
import { CryptoOrderForm, type OrderSubmit } from './crypto/CryptoOrderForm.tsx';
import { CryptoPortfolio } from './crypto/CryptoPortfolio.tsx';
import { TradeReport } from './report/TradeReport.tsx';
import { CryptoLearnSection } from './crypto/CryptoLearnSection.tsx';
import { FAQ, pick } from './crypto/cryptoExchangeContent.ts';

const FAV_KEY = 'vne_sim_crypto_favs_v1';
const SELECTED_KEY = 'vne_sim_crypto_selected_v1';

function readFavs(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function readSelected(): string {
  try {
    const s = localStorage.getItem(SELECTED_KEY);
    if (s && CRYPTO_EXCHANGE_PAIRS.some((p) => p.symbol === s)) return s;
  } catch {
    // ignore
  }
  return 'ADAUSDT';
}

export const CryptoExchangePage: React.FC = () => {
  const { lang: rawLang } = useTranslation();
  const lang: TerminalLang = rawLang === 'zh' ? 'zh' : rawLang === 'en' ? 'en' : 'vi';
  const { theme } = useTheme();

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'VNEconomics Crypto Exchange Simulator',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: 'https://vneconomics.com/mo-phong/san-crypto/',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({
          '@type': 'Question',
          name: pick(f.q, lang),
          acceptedAnswer: { '@type': 'Answer', text: pick(f.a, lang) },
        })),
      },
    ],
    [lang],
  );

  useSEO({
    title: tx({ vi: "Sàn Crypto Mô phỏng: sổ lệnh Binance thật, Long/Short, TP/SL | VNEconomics", en: "Crypto Exchange Simulator: real Binance order book, Long/Short, TP/SL | VNEconomics", zh: "加密货币模拟交易所：Binance 真实订单簿、做多做空、止盈止损 | VNEconomics" }),
    description: tx({ vi: "Luyện giao dịch 14 cặp crypto bằng VNE Points (1 VNE = 1.000 VNĐ) với giá, sổ lệnh và lệnh khớp thời gian thực từ Binance: lệnh thị trường/giới hạn, đòn bẩy, TP/SL, thanh lý, thống kê hiệu suất và nhật ký CSV.", en: "Practise trading 14 crypto pairs with VNE Points (1 VNE = 1,000 VND) on live Binance prices, order book and trades: market/limit orders, leverage, TP/SL, liquidation, performance stats and a CSV journal.", zh: "使用 VNE 积分（1 VNE = 1,000 越南盾）在 Binance 实时价格、订单簿和成交数据上练习交易 14 个加密货币交易对：市价/限价单、杠杆、止盈止损、强平、绩效统计和 CSV 日志。" }),
    canonicalPath: '/mo-phong/san-crypto/',
    jsonLd,
  });

  const [selectedSymbol, setSelectedSymbol] = useState(readSelected);
  const [favs, setFavs] = useState<string[]>(readFavs);
  const [query, setQuery] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [picked, setPicked] = useState<{ priceVne: number; nonce: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [positions, setPositions] = useState(() => getExchangePositions('crypto'));
  const [limits, setLimits] = useState(() => getExchangeLimitOrders('crypto'));
  const [history, setHistory] = useState(() => getExchangeHistory('crypto'));
  const [todayProfit, setTodayProfit] = useState(() => getTodayExchangeProfitVne());
  const [signedIn, setSignedIn] = useState(() => hasRegisteredAccount());

  const syncAll = useCallback(() => {
    setPoints(getPointsState().totalPoints);
    setPositions(getExchangePositions('crypto'));
    setLimits(getExchangeLimitOrders('crypto'));
    setHistory(getExchangeHistory('crypto'));
    setTodayProfit(getTodayExchangeProfitVne());
    setSignedIn(hasRegisteredAccount());
  }, []);

  useEffect(() => {
    window.addEventListener(POINTS_UPDATED_EVENT, syncAll);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, syncAll);
  }, [syncAll]);

  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_KEY, selectedSymbol);
    } catch {
      // ignore
    }
  }, [selectedSymbol]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  const feed = useCryptoTerminalFeed(selectedSymbol);
  const { tickers, usdVnd } = feed;
  const pair = CRYPTO_EXCHANGE_PAIRS.find((p) => p.symbol === selectedSymbol) || CRYPTO_EXCHANGE_PAIRS[0];
  const ticker = tickers[pair.symbol];

  const priceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of CRYPTO_EXCHANGE_PAIRS) map[p.symbol] = usdToVne(tickers[p.symbol]?.priceUsd ?? p.defaultUsd, usdVnd, VNE_PEG_VND);
    return map;
  }, [tickers, usdVnd]);

  const lastVne = priceMap[pair.symbol];
  const prevRef = useRef<{ symbol: string; price: number; dir: 'up' | 'down' | 'flat' }>({ symbol: pair.symbol, price: lastVne, dir: 'flat' });
  if (prevRef.current.symbol !== pair.symbol) prevRef.current = { symbol: pair.symbol, price: lastVne, dir: 'flat' };
  else if (lastVne !== prevRef.current.price) {
    prevRef.current = { symbol: pair.symbol, price: lastVne, dir: lastVne > prevRef.current.price ? 'up' : 'down' };
  }
  const lastDir = prevRef.current.dir;

  // Limit fills, TP/SL and liquidation run on every new price batch while the page is open
  useEffect(() => {
    if (!feed.fresh) return;
    const msg = processAutomatedTriggers('crypto', priceMap);
    if (msg) {
      setNotice({ ok: true, msg });
      syncAll();
    }
  }, [priceMap, syncAll, feed.fresh]);

  const book = useMemo(() => {
    if (feed.book) return feed.book;
    return bookFromQuote(
      computeMarketMakerQuote({ symbol: pair.symbol, midPriceVne: lastVne, volatilityPct: ticker?.changePct24h ?? 1, marketKind: 'crypto' }),
    );
  }, [feed.book, pair.symbol, lastVne, ticker?.changePct24h]);

  const limitLocked = limits.reduce((s, o) => s + o.marginVne, 0);
  const account = computeAccountSummary(points, positions, limitLocked, priceMap);
  const capPct = Math.min(100, Math.max(0, (todayProfit / DAILY_EXCHANGE_PROFIT_CAP_VNE) * 100));

  const visiblePairs = filterPairs(CRYPTO_EXCHANGE_PAIRS, query, favs, onlyFavs);

  const toggleFav = (symbol: string) => {
    setFavs((prev) => {
      const next = prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const submitOrder = (o: OrderSubmit) => {
    const res = placeExchangeOrder({
      marketKind: 'crypto',
      symbol: pair.symbol,
      pairLabel: pair.pairLabel,
      side: o.side,
      orderType: o.orderType,
      leverage: o.leverage,
      marginVne: o.marginVne,
      currentPriceVne: o.execPriceVne,
      limitPriceVne: o.limitPriceVne,
      takeProfitVne: o.tpVne,
      stopLossVne: o.slVne,
    });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const closePos = (p: SimExchangePosition, mark: number) => {
    const res = closeExchangePosition({ positionId: p.id, exitPriceVne: mark });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const closeAll = () => {
    let total = 0;
    for (const p of getExchangePositions('crypto')) {
      const res = closeExchangePosition({ positionId: p.id, exitPriceVne: priceMap[p.symbol] || p.entryPriceVne });
      if (res.ok) total++;
    }
    setNotice({ ok: true, msg: tx({ vi: `Đã đóng ${total} vị thế.`, en: `Closed ${total} positions.`, zh: `已平仓 ${total} 个仓位。` }) });
    syncAll();
  };

  const statusBadge =
    feed.status === 'live'
      ? { cls: 'bg-emerald-500/20 border-emerald-400/30 text-emerald-200', dot: 'bg-emerald-400 animate-pulse', label: tx({ vi: "BINANCE TRỰC TIẾP", en: "BINANCE LIVE", zh: "BINANCE 实时" }) }
      : feed.status === 'connecting'
        ? { cls: 'bg-sky-500/20 border-sky-400/30 text-sky-100', dot: 'bg-sky-300 animate-pulse', label: tx({ vi: "ĐANG KẾT NỐI", en: "CONNECTING", zh: "连接中" }) }
        : { cls: 'bg-amber-500/20 border-amber-400/30 text-amber-100', dot: 'bg-amber-400', label: tx({ vi: "ẢNH CHỤP GIÁ", en: "PRICE SNAPSHOT", zh: "价格快照" }) };

  const chg = ticker?.changePct24h ?? 0;
  const chgCls = chg >= 0 ? 'text-emerald-600' : 'text-rose-600';
  const pairName = lang === 'vi' ? pair.nameVi : pair.nameEn;

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-5 space-y-4">
      {/* Header + account */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0B1120] via-[#172554] to-[#146EBE] text-white p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${statusBadge.cls}`}>
              <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
              {statusBadge.label}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 text-[11px] font-bold">
              1 VNE = {VNE_PEG_VND.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} {tx({ vi: "VNĐ", en: "VND", zh: "越南盾" })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-sky-100 text-[11px] font-bold tabular-nums">
              USD/VND {usdVnd.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            {tx({ vi: "Sàn Giao dịch Crypto Mô phỏng", en: "Crypto Exchange Simulator", zh: "加密货币模拟交易所" })}
          </h1>
          <p className="text-xs text-sky-100 max-w-2xl">
            {tx({ vi: "Giá, sổ lệnh và lệnh khớp lấy trực tiếp từ Binance, quy đổi sang VNE. Luyện lệnh thị trường, lệnh giới hạn, đòn bẩy, chốt lời và cắt lỗ mà không mất tiền thật.", en: "Prices, order book and trades stream from Binance and are converted to VNE. Practise market and limit orders, leverage, take profit and stop loss without risking real money.", zh: "价格、订单簿和成交直接来自 Binance 并换算为 VNE。无需真钱即可练习市价单、限价单、杠杆、止盈和止损。" })}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 text-left">
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-sky-100/80">{tx({ vi: "Số dư khả dụng", en: "Available", zh: "可用余额" })}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1">
              <Coins className="w-4 h-4" /> {formatVne(points, lang, 0)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-sky-100/80">{tx({ vi: "Tài sản ròng", en: "Equity", zh: "账户净值" })}</div>
            <div className="text-lg font-extrabold tabular-nums">{formatVne(account.equityVne, lang, 0)}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-sky-100/80">{tx({ vi: "Lời/lỗ tạm tính", en: "Unrealised PnL", zh: "未实现盈亏" })}</div>
            <div className={`text-lg font-extrabold tabular-nums ${account.unrealizedVne >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {account.unrealizedVne >= 0 ? '+' : ''}
              {formatVne(account.unrealizedVne, lang, 2)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-sky-100/80">{tx({ vi: "Lãi hôm nay / trần", en: "Today / daily cap", zh: "今日盈利 / 上限" })}</div>
            <div className="text-lg font-extrabold tabular-nums text-emerald-300">
              {Math.round(todayProfit)}/{DAILY_EXCHANGE_PROFIT_CAP_VNE}
            </div>
            <div className="mt-1 h-1 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full bg-emerald-400" style={{ width: `${capPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      {!signedIn && (
        <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-800 dark:text-sky-200">
          {tx({ vi: "Bạn có thể xem sổ lệnh và thử phiếu lệnh ngay. Để đặt lệnh bằng VNE Points, hãy đăng nhập hoặc đăng ký tài khoản miễn phí (nút tài khoản trên thanh menu).", en: "You can explore the book and the ticket right away. To place orders with VNE Points, sign in or register a free account (account button in the menu bar).", zh: "您可以立即浏览订单簿和下单面板。如需使用 VNE 积分下单，请登录或免费注册账户（菜单栏中的账户按钮）。" })}
        </div>
      )}

      {/* Market list */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-2.5 sm:p-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 min-w-[160px] max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: "Tìm coin: BTC, Solana…", en: "Search: BTC, Solana…", zh: "搜索：BTC、Solana…" })}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
            />
          </label>
          <button
            type="button"
            onClick={() => setOnlyFavs((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 ${onlyFavs ? 'bg-amber-400 text-ink-950 border-amber-400' : 'border-paper-300 dark:border-ink-700'}`}
          >
            <Star className="w-3.5 h-3.5" /> {tx({ vi: "Yêu thích", en: "Favourites", zh: "自选" })} ({favs.length})
          </button>
          <span className="text-[10px] text-ink-500 ml-auto">
            {tx({ vi: "Bấm ngôi sao để ghim coin hay theo dõi", en: "Tap the star to pin coins you follow", zh: "点击星标收藏常看的币种" })}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 snap-x">
          {visiblePairs.length === 0 && (
            <p className="text-xs text-ink-500 py-2 px-1">{tx({ vi: "Không có cặp nào khớp.", en: "No matching pairs.", zh: "没有匹配的交易对。" })}</p>
          )}
          {visiblePairs.map((p) => {
            const t = tickers[p.symbol];
            const pct = t?.changePct24h ?? 0;
            const active = p.symbol === selectedSymbol;
            const fav = favs.includes(p.symbol);
            return (
              <div
                key={p.symbol}
                className={`snap-start shrink-0 flex items-start gap-1 pl-2.5 pr-1.5 py-1.5 rounded-xl border text-xs tabular-nums transition-colors ${
                  active ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-800 hover:border-[#146EBE]'
                }`}
              >
                <button type="button" onClick={() => setSelectedSymbol(p.symbol)} className="text-left">
                  <div className="font-bold flex items-center gap-1.5">
                    {p.base}
                    <span className={active ? 'text-sky-100' : pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {pct >= 0 ? '+' : ''}
                      {pct.toFixed(2)}%
                    </span>
                  </div>
                  <div className={`text-[11px] ${active ? 'text-sky-100' : 'text-ink-500'}`}>{formatVne(priceMap[p.symbol], lang)}</div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFav(p.symbol)}
                  aria-label={fav ? tx({ vi: "Bỏ yêu thích", en: "Remove favourite", zh: "取消自选" }) : tx({ vi: "Thêm yêu thích", en: "Add favourite", zh: "加入自选" })}
                  className="p-0.5"
                >
                  <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400 text-amber-400' : active ? 'text-sky-100' : 'text-ink-400'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 24h stats bar */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
        <div>
          <div className="text-base font-extrabold">{pair.pairLabel}</div>
          <div className="text-[11px] text-ink-500">{pairName}</div>
        </div>
        <div>
          <div className={`text-xl font-extrabold ${lastDir === 'up' ? 'text-emerald-600' : lastDir === 'down' ? 'text-rose-600' : ''}`}>
            {formatVne(lastVne, lang)} <span className="text-xs font-bold">VNE</span>
          </div>
          <div className="text-[11px] text-ink-500">≈ ${ticker?.priceUsd.toLocaleString('en-US', { maximumFractionDigits: ticker.priceUsd < 1 ? 5 : 2 })}</div>
        </div>
        {[
          { label: tx({ vi: "Biến động 24h", en: "24h change", zh: "24 小时涨跌" }), value: `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`, cls: chgCls },
          { label: tx({ vi: "Cao nhất 24h", en: "24h high", zh: "24 小时最高" }), value: formatVne(usdToVne(ticker?.highUsd ?? 0, usdVnd), lang), cls: '' },
          { label: tx({ vi: "Thấp nhất 24h", en: "24h low", zh: "24 小时最低" }), value: formatVne(usdToVne(ticker?.lowUsd ?? 0, usdVnd), lang), cls: '' },
          { label: tx({ vi: "Khối lượng 24h", en: "24h volume", zh: "24 小时成交量" }) + ` (${pair.base})`, value: formatQty(ticker?.volumeBase ?? 0, lang), cls: '' },
          { label: tx({ vi: "Giá trị 24h (VNĐ)", en: "24h turnover (VND)", zh: "24 小时成交额 (越南盾)" }), value: formatCompact((ticker?.volumeQuoteUsd ?? 0) * usdVnd, lang), cls: '' },
        ].map((s) => (
          <div key={s.label}>
            <div className="text-[10px] text-ink-500">{s.label}</div>
            <div className={`font-bold ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </section>

      {notice && (
        <div
          role="status"
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {notice.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <TriangleAlert className="w-4 h-4 shrink-0" />}
            {notice.msg}
          </span>
          <span className="inline-flex items-center gap-2">
            {!notice.ok && (
              <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE] whitespace-nowrap">
                {tx({ vi: "Nạp thêm VNE từ Testnet →", en: "Swap Testnet → VNE", zh: "测试网 → VNE 兑换" })}
              </Link>
            )}
            <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: "Đóng thông báo", en: "Dismiss", zh: "关闭" })}>
              <X className="w-4 h-4" />
            </button>
          </span>
        </div>
      )}

      {/* Terminal: book | chart | ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-2 xl:col-span-6 xl:order-2">
          <CryptoChartPanel lang={lang} pairLabel={pair.pairLabel} tvSymbol={pair.tvSymbol} isDark={theme === 'dark'} book={book} />
        </div>
        <div className="xl:col-span-3 xl:order-3">
          <CryptoOrderForm
            lang={lang}
            base={pair.base}
            pairLabel={pair.pairLabel}
            markVne={lastVne}
            book={book}
            balanceVne={points}
            picked={picked}
            onSubmit={submitOrder}
          />
        </div>
        <div className="xl:col-span-3 xl:order-1">
          <CryptoOrderBook
            lang={lang}
            base={pair.base}
            book={book}
            trades={feed.trades}
            lastPriceVne={lastVne}
            lastDirection={lastDir}
            onPickPrice={(priceVne) => setPicked({ priceVne, nonce: Date.now() })}
          />
        </div>
      </div>

      <CryptoPortfolio
        lang={lang}
        positions={positions}
        limits={limits}
        history={history}
        markVne={priceMap}
        onClose={closePos}
        onCloseAll={closeAll}
        onCancelLimit={(id) => {
          const res = cancelLimitOrder(id);
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
        onUpdateTpSl={(p, tp, sl) => {
          const res = updateExchangePositionTpSl({ positionId: p.id, takeProfitVne: tp, stopLossVne: sl });
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
      />
      <TradeReport kind="crypto" history={history} positions={positions} marks={priceMap} />

      <CryptoLearnSection lang={lang} />

      <p className="text-[10px] text-ink-500 text-center">
        {tx({ vi: "Dữ liệu: Binance (giá, sổ lệnh, lệnh khớp), TradingView (biểu đồ nến), tỷ giá USD/VND từ nguồn thị trường của VNEconomics. Trang /zh/ dùng ảnh chụp giá từ máy chủ.", en: "Data: Binance (prices, order book, trades), TradingView (candles), USD/VND from VNEconomics market feeds. /zh/ pages use server price snapshots.", zh: "数据：Binance（价格、订单簿、成交）、TradingView（K 线）、美元兑越南盾汇率来自 VNEconomics 市场数据。/zh/ 页面使用服务器价格快照。" })}
      </p>
    </div>
  );
};
