import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Coins, Info, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPointsState, hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  DAILY_EXCHANGE_PROFIT_CAP_VNE,
  VNE_PEG_VND,
  cancelLimitOrder,
  closeExchangePosition,
  getExchangeHistory,
  getExchangeLimitOrders,
  getExchangePositions,
  getTodayExchangeProfitVne,
  placeExchangeOrder,
  processAutomatedTriggers,
  updateExchangePositionTpSl,
  type SimExchangePosition,
} from './simExchangeService.ts';
import { computeAccountSummary, formatVne } from './crypto/cryptoTerminalModel.ts';
import { CryptoPortfolio } from './crypto/CryptoPortfolio.tsx';
import { TradeReport } from './report/TradeReport.tsx';
import {
  FX_PAIRS,
  currencyVnd,
  dealerBook,
  formatRate,
  fxMarketStatus,
  isLegacySymbol,
  isThinLiquidity,
  isTradable,
  pairLabelOf,
  pairOf,
  pick,
  quotesById,
  toPips,
  type FxBook,
  type FxGroup,
  type FxLang,
  type FxRange,
} from './forex/forexSimModel.ts';
import { useForexFeed } from './forex/useForexFeed.ts';
import { ForexBoard, PairMark } from './forex/ForexBoard.tsx';
import { ForexPulse } from './forex/ForexPulse.tsx';
import { ForexChartPanel } from './forex/ForexChartPanel.tsx';
import { ForexOrderTicket, type FxOrderSubmit } from './forex/ForexOrderTicket.tsx';
import { ForexBookPanel, ForexPairCard } from './forex/ForexPairCard.tsx';
import { ForexLearn } from './forex/ForexLearn.tsx';
import { FAQ } from './forex/forexSimContent.ts';
import { vnTimeLabel } from './commodity/CommodityContractCard.tsx';

const FAV_KEY = 'vne_sim_forex_favs_v1';
const SELECTED_KEY = 'vne_sim_forex_selected_v1';

function readFavs(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '["FX:EURUSD","FX:USDJPY","FX:USDVND"]');
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string' && pairOf(s)) : [];
  } catch {
    return [];
  }
}

function readSelected(): string {
  try {
    const s = localStorage.getItem(SELECTED_KEY);
    if (s && pairOf(s)) return s;
  } catch {
    // ignore
  }
  return 'FX:EURUSD';
}

export const ForexExchangePage: React.FC = () => {
  const { lang: rawLang } = useTranslation();
  const lang: FxLang = rawLang === 'zh' ? 'zh' : rawLang === 'en' ? 'en' : 'vi';

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'VNEconomics Forex Exchange Simulator',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: 'https://vneconomics.com/mo-phong/san-ngoai-hoi/',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: pick(f.q, lang), acceptedAnswer: { '@type': 'Answer', text: pick(f.a, lang) } })),
      },
    ],
    [lang],
  );

  useSEO({
    title: tx({ vi: 'Sàn Ngoại hối Mô phỏng: tỷ giá thật EUR/USD, USD/JPY, USD/VND | VNEconomics', en: 'Forex Exchange Simulator: real EUR/USD, USD/JPY, USD/VND rates | VNEconomics', zh: '外汇模拟交易所：欧元/美元、美元/日元、美元/越南盾真实汇率 | VNEconomics' }),
    description: tx({
      vi: 'Luyện giao dịch 21 cặp tiền (EUR/USD, GBP/USD, USD/JPY, cặp chéo, nhân dân tệ, won, USD/VND, EUR/VND…) bằng VNE Points trên tỷ giá thật: bid/ask, spread, pip, lot, đòn bẩy đến 30x, phiên Sydney–Tokyo–London–New York theo giờ Việt Nam, sức mạnh tiền tệ, giá ngân hàng Việt Nam.',
      en: 'Practise trading 21 currency pairs (EUR/USD, GBP/USD, USD/JPY, crosses, yuan, won, USD/VND, EUR/VND…) with VNE Points on real rates: bid/ask, spreads, pips, lots, leverage up to 30x, Sydney–Tokyo–London–New York sessions in Vietnam time, currency strength and Vietnamese bank quotes.',
      zh: '使用 VNE 积分在真实汇率上练习交易 21 个货币对（欧元/美元、英镑/美元、美元/日元、交叉盘、人民币、韩元、美元/越南盾、欧元/越南盾……）：买卖价、点差、点、手数、最高 30 倍杠杆、越南时间的悉尼–东京–伦敦–纽约时段、货币强弱及越南银行牌价。',
    }),
    canonicalPath: '/mo-phong/san-ngoai-hoi/',
    jsonLd,
  });

  const [selected, setSelected] = useState(readSelected);
  const [favs, setFavs] = useState<string[]>(readFavs);
  const [group, setGroup] = useState<FxGroup | 'all' | 'fav'>('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<FxRange>('1d');
  const [picked, setPicked] = useState<{ price: number; nonce: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [positions, setPositions] = useState(() => getExchangePositions('forex'));
  const [limits, setLimits] = useState(() => getExchangeLimitOrders('forex'));
  const [history, setHistory] = useState(() => getExchangeHistory('forex'));
  const [todayProfit, setTodayProfit] = useState(() => getTodayExchangeProfitVne());
  const [signedIn, setSignedIn] = useState(() => hasRegisteredAccount());

  const syncAll = useCallback(() => {
    setPoints(getPointsState().totalPoints);
    setPositions(getExchangePositions('forex'));
    setLimits(getExchangeLimitOrders('forex'));
    setHistory(getExchangeHistory('forex'));
    setTodayProfit(getTodayExchangeProfitVne());
    setSignedIn(hasRegisteredAccount());
  }, []);

  useEffect(() => {
    window.addEventListener(POINTS_UPDATED_EVENT, syncAll);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, syncAll);
  }, [syncAll]);

  useEffect(() => {
    const t = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setNowMs(Date.now());
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_KEY, selected);
    } catch {
      // ignore
    }
  }, [selected]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  const feed = useForexFeed();
  const quotes = useMemo(() => quotesById(feed.data), [feed.data]);
  const vnd = useMemo(() => currencyVnd(quotes, feed.usdVnd), [quotes, feed.usdVnd]);
  const minuteKey = Math.floor(nowMs / 60000);
  const now = useMemo(() => new Date(minuteKey * 60000), [minuteKey]);
  const market = useMemo(() => fxMarketStatus(now), [now]);
  const thin = useMemo(() => isThinLiquidity(now), [now]);

  const priceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const x of FX_PAIRS) if (quotes[x.symbol]) map[x.symbol] = quotes[x.symbol].price;
    return map;
  }, [quotes]);

  const tradable = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const x of FX_PAIRS) out[x.symbol] = feed.fresh && isTradable(x, quotes[x.symbol], market.open, minuteKey * 60000);
    return out;
  }, [feed.fresh, quotes, market.open, minuteKey]);

  const bookFor = useCallback(
    (symbol: string): FxBook | null => {
      const x = pairOf(symbol);
      const q = quotes[symbol];
      return x && q ? dealerBook(x, q.price, `${symbol}-${minuteKey}`, { thin }) : null;
    },
    [quotes, minuteKey, thin],
  );

  // Pending limits, TP/SL and liquidation run on fresh rates only. Longs are judged on the bid
  // and shorts on the ask would need per-side prices in the shared ledger, so the mid is used.
  useEffect(() => {
    const live: Record<string, number> = {};
    for (const [s, px] of Object.entries(priceMap)) if (tradable[s]) live[s] = px;
    if (Object.keys(live).length === 0) return;
    const msg = processAutomatedTriggers('forex', live);
    if (msg) {
      setNotice({ ok: true, msg });
      syncAll();
    }
  }, [priceMap, tradable, syncAll]);

  const x = pairOf(selected) || FX_PAIRS[0];
  const q = quotes[x.symbol];
  const book = bookFor(x.symbol);

  const limitLocked = limits.reduce((s, o) => s + o.marginVne, 0);
  const account = computeAccountSummary(points, positions, limitLocked, priceMap);
  const capPct = Math.min(100, Math.max(0, (todayProfit / DAILY_EXCHANGE_PROFIT_CAP_VNE) * 100));
  const legacyCount = positions.filter((p) => isLegacySymbol(p.symbol)).length + limits.filter((o) => isLegacySymbol(o.symbol)).length;

  const blockedReason = (symbol: string): string | undefined => {
    if (tradable[symbol]) return undefined;
    if (!market.open) {
      return tx({
        vi: `Thị trường ngoại hối nghỉ cuối tuần, mở lại ${vnTimeLabel(market.nextChange, lang)} (giờ VN). Lệnh giới hạn vẫn đặt được và chờ khớp khi thị trường mở.`,
        en: `The FX market is closed for the weekend and reopens ${vnTimeLabel(market.nextChange, lang)} (Vietnam time). Limit orders can still be placed and wait for the open.`,
        zh: `外汇市场周末休市，将于越南时间${vnTimeLabel(market.nextChange, lang)}开市。限价单仍可挂出并等待开市成交。`,
      });
    }
    return tx({
      vi: 'Đang chờ tỷ giá mới (tỷ giá hiện có đã cũ hoặc chưa tải xong). Lệnh giới hạn vẫn đặt được.',
      en: 'Waiting for a fresh rate (the current one is old or still loading). Limit orders can still be placed.',
      zh: '正在等待最新汇率（当前汇率已过时或尚未加载）。限价单仍可挂出。',
    });
  };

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

  const submitOrder = (o: FxOrderSubmit) => {
    if (o.orderType === 'market' && !tradable[x.symbol]) {
      setNotice({ ok: false, msg: blockedReason(x.symbol) || '' });
      return;
    }
    const res = placeExchangeOrder({
      marketKind: 'forex',
      symbol: x.symbol,
      pairLabel: pairLabelOf(x),
      side: o.side,
      orderType: o.orderType,
      leverage: o.leverage,
      marginVne: o.marginVne,
      currentPriceVne: o.fillPrice,
      limitPriceVne: o.limitPrice,
      takeProfitVne: o.tp,
      stopLossVne: o.sl,
    });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  /** Exit price: sell a long at the bid, buy back a short at the ask; old per-VNE lots at entry. */
  const exitPrice = (p: SimExchangePosition): number | null => {
    if (isLegacySymbol(p.symbol)) return p.entryPriceVne;
    if (!tradable[p.symbol]) return null;
    const b = bookFor(p.symbol);
    return b ? (p.side === 'long' ? b.bid : b.ask) : null;
  };

  const closePos = (p: SimExchangePosition) => {
    const exit = exitPrice(p);
    if (exit === null) {
      setNotice({ ok: false, msg: blockedReason(p.symbol) || '' });
      return;
    }
    const res = closeExchangePosition({ positionId: p.id, exitPriceVne: exit });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const closeAll = () => {
    let done = 0;
    let skipped = 0;
    for (const p of getExchangePositions('forex')) {
      const exit = exitPrice(p);
      if (exit === null) {
        skipped++;
        continue;
      }
      if (closeExchangePosition({ positionId: p.id, exitPriceVne: exit }).ok) done++;
    }
    setNotice({
      ok: true,
      msg: tx({
        vi: `Đã đóng ${done} vị thế${skipped ? `; ${skipped} vị thế phải chờ thị trường mở hoặc tỷ giá mới` : ''}.`,
        en: `Closed ${done} positions${skipped ? `; ${skipped} must wait for the market or a fresh rate` : ''}.`,
        zh: `已平仓 ${done} 个仓位${skipped ? `；${skipped} 个须等待开市或最新汇率` : ''}。`,
      }),
    });
    syncAll();
  };

  /** Rates in the portfolio: each symbol with its own decimals; legacy VNE prices as before. */
  const formatPortfolioPrice = (v: number) => {
    if (!(v > 0)) return '—';
    const d = v >= 10000 ? 0 : v >= 1000 ? 2 : v >= 10 ? 3 : 5;
    return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  };

  const loc = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  const live = feed.fresh;
  const updated = q?.time ? new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(q.time * 1000)) : '—';
  const chg = q?.changePct ?? 0;
  const mid = book ? (book.bid + book.ask) / 2 : q?.price ?? 0;
  const usdVnd = vnd.USD;

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-5 space-y-4">
      {/* Header + account */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#0F766E] to-[#14B8A6] text-white p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${live ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-100' : 'bg-amber-500/20 border-amber-400/30 text-amber-100'}`}>
              <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {live ? tx({ vi: 'TỶ GIÁ THẬT · MỖI PHÚT', en: 'LIVE RATES · EVERY MINUTE', zh: '真实汇率 · 每分钟' }) : feed.loading ? tx({ vi: 'ĐANG TẢI TỶ GIÁ', en: 'LOADING RATES', zh: '正在加载汇率' }) : tx({ vi: 'ẢNH CHỤP TỶ GIÁ', en: 'RATE SNAPSHOT', zh: '汇率快照' })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-teal-100 text-[11px] font-bold">
              1 VNE = {VNE_PEG_VND.toLocaleString(loc)} {tx({ vi: 'VNĐ', en: 'VND', zh: '越南盾' })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-teal-100 text-[11px] font-bold tabular-nums">USD/VND {usdVnd.toLocaleString(loc, { maximumFractionDigits: 0 })}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">{tx({ vi: 'Sàn Giao dịch Ngoại hối Mô phỏng', en: 'Forex Exchange Simulator', zh: '外汇模拟交易所' })}</h1>
          <p className="text-xs text-teal-100 max-w-2xl">
            {tx({
              vi: '21 cặp tiền với tỷ giá liên ngân hàng thật: cặp chính, cặp chéo, đồng tiền châu Á và tiền đồng. Mua ở giá ask, bán ở giá bid, tính bằng pip và lot như trên sàn thật, ký quỹ bằng VNE Points.',
              en: '21 currency pairs at real interbank rates: majors, crosses, Asian currencies and the dong. Buy at the ask, sell at the bid, think in pips and lots as on a real platform, with margin in VNE Points.',
              zh: '21 个货币对，采用真实银行间汇率：主要货币对、交叉盘、亚洲货币和越南盾。按卖价买入、按买价卖出，像真实平台一样以点和手计算，用 VNE 积分作保证金。',
            })}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 text-left">
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-teal-100/80">{tx({ vi: 'Số dư khả dụng', en: 'Available', zh: '可用余额' })}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1">
              <Coins className="w-4 h-4" /> {formatVne(points, lang, 0)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-teal-100/80">{tx({ vi: 'Tài sản ròng', en: 'Equity', zh: '账户净值' })}</div>
            <div className="text-lg font-extrabold tabular-nums">{formatVne(account.equityVne, lang, 0)}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-teal-100/80">{tx({ vi: 'Lời/lỗ tạm tính', en: 'Unrealised PnL', zh: '未实现盈亏' })}</div>
            <div className={`text-lg font-extrabold tabular-nums ${account.unrealizedVne >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {account.unrealizedVne >= 0 ? '+' : ''}
              {formatVne(account.unrealizedVne, lang, 2)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-teal-100/80">{tx({ vi: 'Lãi hôm nay / trần', en: 'Today / daily cap', zh: '今日盈利 / 上限' })}</div>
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
        <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200">
          {tx({ vi: 'Bạn có thể xem bảng tỷ giá và thử phiếu lệnh ngay. Để đặt lệnh bằng VNE Points, hãy đăng nhập hoặc đăng ký tài khoản miễn phí (nút tài khoản trên thanh menu).', en: 'You can explore the rates and the ticket right away. To place orders with VNE Points, sign in or register a free account (account button in the menu bar).', zh: '您可以立即浏览汇率和下单面板。如需使用 VNE 积分下单，请登录或免费注册账户（菜单栏中的账户按钮）。' })}
        </div>
      )}

      {legacyCount > 0 && (
        <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-800 dark:text-sky-200 flex gap-1.5">
          <Info className="w-4 h-4 shrink-0" />
          {tx({
            vi: `Bạn còn ${legacyCount} lệnh từ phiên bản cũ của sàn (USD/VNE, EUR/VNE… khi đó là giá mô phỏng). Vị thế cũ được đóng đúng bằng giá vào để hoàn lại ký quỹ; lệnh chờ cũ chỉ hủy được.`,
            en: `You still have ${legacyCount} orders from the old simulator (USD/VNE, EUR/VNE… used simulated prices then). Old positions close at their entry price to refund the margin; old pending orders can only be cancelled.`,
            zh: `您还有 ${legacyCount} 笔旧版模拟器的订单（当时 USD/VNE、EUR/VNE 等为模拟价格）。旧仓位按开仓价平仓以退还保证金；旧挂单只能取消。`,
          })}
        </div>
      )}

      <ForexPulse lang={lang} quotes={quotes} now={now} />

      <ForexBoard
        lang={lang}
        quotes={quotes}
        tradable={tradable}
        thin={thin}
        minuteKey={minuteKey}
        selected={x.symbol}
        onSelect={setSelected}
        favs={favs}
        onToggleFav={toggleFav}
        group={group}
        onGroup={setGroup}
        query={query}
        onQuery={setQuery}
      />

      {/* Selected pair stats */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
        <div className="flex items-center gap-2">
          <PairMark base={x.base} quote={x.quote} color={x.color} />
          <div>
            <div className="text-base font-extrabold">{pairLabelOf(x)}</div>
            <div className="text-[11px] text-ink-500">{pick(x.name, lang)}</div>
          </div>
        </div>
        <div>
          <div className={`text-xl font-extrabold ${chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : ''}`}>{q ? formatRate(q.price, x.decimals, lang) : '—'}</div>
          <div className="text-[11px] text-ink-500">
            {q && x.group !== 'vnd' && vnd[x.base] ? `1 ${x.base} ≈ ${Math.round(vnd[x.base]).toLocaleString(loc)} ${tx({ vi: 'đồng', en: 'VND', zh: '越南盾' })}` : tx({ vi: 'tỷ giá giữa (mid)', en: 'mid rate', zh: '中间价' })}
          </div>
        </div>
        {[
          {
            label: tx({ vi: 'Thay đổi', en: 'Change', zh: '涨跌' }),
            value: q ? `${chg > 0 ? '+' : ''}${chg.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% (${toPips(x, q.price - q.prev) > 0 ? '+' : ''}${toPips(x, q.price - q.prev).toLocaleString(loc)} pip)` : '—',
            cls: chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : '',
          },
          { label: tx({ vi: 'Mở cửa', en: 'Open', zh: '开盘' }), value: q ? formatRate(q.open, x.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Cao nhất', en: 'High', zh: '最高' }), value: q ? formatRate(q.high, x.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' }), value: q ? formatRate(q.low, x.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Biên độ ngày', en: 'Day range', zh: '日内波幅' }), value: q ? `${toPips(x, q.high - q.low).toLocaleString(loc, { maximumFractionDigits: 0 })} pip` : '—', cls: '' },
          { label: tx({ vi: 'Giá lúc (giờ VN)', en: 'Rate time (VN)', zh: '汇率时间（越南）' }), value: updated, cls: '' },
        ].map((s) => (
          <div key={s.label}>
            <div className="text-[10px] text-ink-500">{s.label}</div>
            <div className={`font-bold ${s.cls}`}>{s.value}</div>
          </div>
        ))}
        <span
          className={`ml-auto inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
            tradable[x.symbol] ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${tradable[x.symbol] ? 'bg-emerald-500 animate-pulse' : 'bg-ink-400'}`} />
          {tradable[x.symbol] ? tx({ vi: 'Đang giao dịch', en: 'Trading', zh: '交易中' }) : market.open ? tx({ vi: 'Chờ tỷ giá mới', en: 'Waiting for rate', zh: '等待汇率' }) : tx({ vi: 'Nghỉ cuối tuần', en: 'Weekend', zh: '周末休市' })}
          {q?.synthetic ? ` · ${tx({ vi: 'tỷ giá chéo', en: 'cross rate', zh: '交叉汇率' })}` : ''}
        </span>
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
          <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: 'Đóng thông báo', en: 'Dismiss', zh: '关闭' })}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Terminal: chart | ticket | dealer book */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-2 xl:col-span-6">
          <ForexChartPanel lang={lang} x={x} range={range} onRange={setRange} />
        </div>
        <div className="xl:col-span-3">
          {book ? (
            <ForexOrderTicket lang={lang} x={x} book={book} balanceVne={points} vnd={vnd} picked={picked} marketBlockedReason={blockedReason(x.symbol)} onSubmit={submitOrder} />
          ) : (
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 text-xs text-ink-500 text-center">
              {tx({ vi: 'Đang tải tỷ giá…', en: 'Loading rate…', zh: '正在加载汇率…' })}
            </div>
          )}
        </div>
        <div className="xl:col-span-3">
          {book && <ForexBookPanel lang={lang} x={x} book={book} mid={mid} changePct={chg} thin={thin} onPick={(price) => setPicked({ price, nonce: Date.now() })} />}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 order-2 xl:order-1 space-y-4">
          <CryptoPortfolio
            lang={lang}
            positions={positions}
            limits={limits}
            history={history}
            markVne={priceMap}
            onClose={(p) => closePos(p)}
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
            csvName="vneconomics-san-ngoai-hoi"
            formatPrice={formatPortfolioPrice}
            priceUnit=""
          />
          <TradeReport kind="forex" history={history} positions={positions} marks={priceMap} />
        </div>
        <div className="xl:col-span-4 order-1 xl:order-2">
          <ForexPairCard lang={lang} x={x} q={q} vnd={vnd} banks={feed.banks} now={now} />
        </div>
      </div>

      <ForexLearn lang={lang} x={x} vnd={vnd} />

      <p className="text-[10px] text-ink-500 text-center">
        {tx({
          vi: 'Dữ liệu: Yahoo Finance (tỷ giá liên ngân hàng, cập nhật mỗi phút), giá niêm yết Vietcombank, BIDV, Techcombank, Eximbank. Sàn mô phỏng phục vụ học tập, không phải lời khuyên đầu tư; tại Việt Nam cá nhân không được giao dịch ký quỹ ngoại hối qua sàn trực tuyến.',
          en: 'Data: Yahoo Finance (interbank rates, refreshed every minute), posted rates from Vietcombank, BIDV, Techcombank and Eximbank. For learning only, not investment advice; in Vietnam individuals may not trade margin forex through online brokers.',
          zh: '数据：Yahoo Finance（银行间汇率，每分钟更新），越南外贸银行、BIDV、Techcombank、Eximbank 挂牌汇率。仅供学习，不构成投资建议；在越南，个人不得通过在线平台进行外汇保证金交易。',
        })}
      </p>
    </div>
  );
};
