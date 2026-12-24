import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Coins, Info, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPointsState, hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  COMMODITY_FEE_RATE,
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
import { computeAccountSummary, formatQty, formatVne, type TerminalBook } from './crypto/cryptoTerminalModel.ts';
import { CryptoOrderForm, type OrderSubmit } from './crypto/CryptoOrderForm.tsx';
import { CryptoPortfolio } from './crypto/CryptoPortfolio.tsx';
import { TradeReport } from './report/TradeReport.tsx';
import {
  COMMODITY_CONTRACTS,
  contractCode,
  contractOf,
  formatUsd,
  futuresEquivalent,
  illustrativeBook,
  isLegacySymbol,
  isTradable,
  localVnd,
  marketFillVne,
  pairLabelOf,
  pick,
  quotesBySymbol,
  sessionStatus,
  usdToVne,
  type CommodityBook,
  type CommodityGroup,
  type CommodityLang,
  type CommodityRange,
  type SessionStatus,
} from './commodity/commoditySimModel.ts';
import { useCommodityFeed } from './commodity/useCommodityFeed.ts';
import { CommodityBoard } from './commodity/CommodityBoard.tsx';
import { CommodityBookPanel, CommodityContractCard, SessionBadge, vnTimeLabel } from './commodity/CommodityContractCard.tsx';
import { CommodityChartPanel } from './commodity/CommodityChartPanel.tsx';
import { CommodityLearn } from './commodity/CommodityLearn.tsx';
import { FAQ } from './commodity/commoditySimContent.ts';

const FAV_KEY = 'vne_sim_commodity_favs_v1';
const SELECTED_KEY = 'vne_sim_commodity_selected_v1';

function readFavs(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '["GC=F","BZ=F","KC=F"]');
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string' && contractOf(s)) : [];
  } catch {
    return [];
  }
}

function readSelected(): string {
  try {
    const s = localStorage.getItem(SELECTED_KEY);
    if (s && contractOf(s)) return s;
  } catch {
    // ignore
  }
  return 'GC=F';
}

/** Shape the illustrative ladder like the crypto terminal book so the shared order ticket can use it. */
function toTerminalBook(b: CommodityBook, contractSize: number): TerminalBook {
  let cum = 0;
  const bids = b.bids.map((l) => {
    const qty = l.contracts * contractSize;
    cum += qty * l.priceVne;
    return { priceVne: l.priceVne, qty, totalVne: qty * l.priceVne, cumVne: cum };
  });
  cum = 0;
  const asks = b.asks
    .map((l) => {
      const qty = l.contracts * contractSize;
      cum += qty * l.priceVne;
      return { priceVne: l.priceVne, qty, totalVne: qty * l.priceVne, cumVne: cum };
    })
    .reverse();
  const mid = (b.bestAskVne + b.bestBidVne) / 2;
  return { asks, bids, bestAskVne: b.bestAskVne, bestBidVne: b.bestBidVne, midVne: mid, spreadPct: mid > 0 ? ((b.bestAskVne - b.bestBidVne) / mid) * 100 : 0, source: 'synthetic' };
}

export const CommodityExchangePage: React.FC = () => {
  const { lang: rawLang } = useTranslation();
  const lang: CommodityLang = rawLang === 'zh' ? 'zh' : rawLang === 'en' ? 'en' : 'vi';

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'VNEconomics Commodity Exchange Simulator',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: 'https://vneconomics.com/mo-phong/san-hang-hoa/',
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
    title: tx({ vi: 'Sàn Hàng hóa Mô phỏng: giá vàng, dầu, cà phê, ngô thật | VNEconomics', en: 'Commodity Exchange Simulator: real gold, oil, coffee and corn futures | VNEconomics', zh: '大宗商品模拟交易所：黄金、原油、咖啡、玉米真实期货价格 | VNEconomics' }),
    description: tx({
      vi: 'Luyện giao dịch 23 hợp đồng tương lai hàng hóa (vàng, bạc, dầu Brent, WTI, khí, đồng, cà phê, ca cao, ngô, đậu tương, lúa mì…) bằng VNE Points trên giá thật CME, ICE: giờ giao dịch theo giờ Việt Nam, mã hợp đồng MXV, bước giá, ký quỹ, đòn bẩy, chốt lời, cắt lỗ.',
      en: 'Practise trading 23 commodity futures (gold, silver, Brent, WTI, gas, copper, coffee, cocoa, corn, soybeans, wheat…) with VNE Points on real CME and ICE prices: Vietnam-time sessions, MXV contract codes, tick sizes, margin, leverage, take-profit and stop-loss.',
      zh: '使用 VNE 积分在 CME、ICE 真实价格上练习交易 23 种商品期货（黄金、白银、布伦特、WTI、天然气、铜、咖啡、可可、玉米、大豆、小麦……）：越南时间交易时段、MXV 合约代码、最小变动价位、保证金、杠杆、止盈止损。',
    }),
    canonicalPath: '/mo-phong/san-hang-hoa/',
    jsonLd,
  });

  const [selected, setSelected] = useState(readSelected);
  const [favs, setFavs] = useState<string[]>(readFavs);
  const [group, setGroup] = useState<CommodityGroup | 'all' | 'fav'>('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<CommodityRange>('1d');
  const [picked, setPicked] = useState<{ priceVne: number; nonce: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [positions, setPositions] = useState(() => getExchangePositions('commodity'));
  const [limits, setLimits] = useState(() => getExchangeLimitOrders('commodity'));
  const [history, setHistory] = useState(() => getExchangeHistory('commodity'));
  const [todayProfit, setTodayProfit] = useState(() => getTodayExchangeProfitVne());
  const [signedIn, setSignedIn] = useState(() => hasRegisteredAccount());

  const syncAll = useCallback(() => {
    setPoints(getPointsState().totalPoints);
    setPositions(getExchangePositions('commodity'));
    setLimits(getExchangeLimitOrders('commodity'));
    setHistory(getExchangeHistory('commodity'));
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

  const feed = useCommodityFeed();
  const { usdVnd } = feed;
  const quotes = useMemo(() => quotesBySymbol(feed.data), [feed.data]);
  const minuteKey = Math.floor(nowMs / 60000);

  const statusMap = useMemo(() => {
    const now = new Date(minuteKey * 60000);
    const out: Record<string, SessionStatus> = {};
    for (const c of COMMODITY_CONTRACTS) out[c.symbol] = sessionStatus(c.schedule, now);
    return out;
  }, [minuteKey]);
  const openMap = useMemo(() => Object.fromEntries(Object.entries(statusMap).map(([k, v]) => [k, v.open])), [statusMap]);

  const priceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of COMMODITY_CONTRACTS) {
      const q = quotes[c.symbol];
      if (q) map[c.symbol] = usdToVne(q.priceUsd, usdVnd);
    }
    return map;
  }, [quotes, usdVnd]);

  const tradable = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const c of COMMODITY_CONTRACTS) out[c.symbol] = feed.fresh && isTradable(quotes[c.symbol], openMap[c.symbol], minuteKey * 60000);
    return out;
  }, [feed.fresh, quotes, openMap, minuteKey]);

  // Pending limits, TP/SL and liquidation only run on fresh prices of open markets
  useEffect(() => {
    const live: Record<string, number> = {};
    for (const [s, p] of Object.entries(priceMap)) if (tradable[s]) live[s] = p;
    if (Object.keys(live).length === 0) return;
    const msg = processAutomatedTriggers('commodity', live);
    if (msg) {
      setNotice({ ok: true, msg });
      syncAll();
    }
  }, [priceMap, tradable, syncAll]);

  const c = contractOf(selected) || COMMODITY_CONTRACTS[0];
  const q = quotes[c.symbol];
  const status = statusMap[c.symbol];
  const lastVne = priceMap[c.symbol] || 0;
  const bookFor = useCallback(
    (symbol: string): CommodityBook | null => {
      const k = contractOf(symbol);
      const qq = quotes[symbol];
      return k && qq ? illustrativeBook(k, qq.priceUsd, usdVnd, `${symbol}-${minuteKey}`) : null;
    },
    [quotes, usdVnd, minuteKey],
  );
  const book = bookFor(c.symbol);
  const terminalBook = useMemo(() => (book ? toTerminalBook(book, c.contractSize) : null), [book, c.contractSize]);

  const limitLocked = limits.reduce((s, o) => s + o.marginVne, 0);
  const account = computeAccountSummary(points, positions, limitLocked, priceMap);
  const capPct = Math.min(100, Math.max(0, (todayProfit / DAILY_EXCHANGE_PROFIT_CAP_VNE) * 100));
  const legacyCount = positions.filter((p) => isLegacySymbol(p.symbol)).length + limits.filter((o) => isLegacySymbol(o.symbol)).length;

  const closedReason = (symbol: string): string | undefined => {
    if (tradable[symbol]) return undefined;
    const st = statusMap[symbol];
    if (st && !st.open) {
      return tx({
        vi: `Phiên đang đóng, mở lại ${vnTimeLabel(st.nextChange, lang)} (giờ VN). Lệnh giới hạn vẫn đặt được và chờ khớp khi phiên mở.`,
        en: `The session is closed and reopens ${vnTimeLabel(st.nextChange, lang)} (Vietnam time). Limit orders can still be placed and wait for the open.`,
        zh: `当前休市，将于越南时间${vnTimeLabel(st.nextChange, lang)}开市。限价单仍可挂出并等待开市成交。`,
      });
    }
    return tx({
      vi: 'Đang chờ giá mới từ sàn (giá hiện có đã cũ hơn 30 phút hoặc chưa tải xong). Lệnh giới hạn vẫn đặt được.',
      en: 'Waiting for a fresh price (the current one is over 30 minutes old or still loading). Limit orders can still be placed.',
      zh: '正在等待最新价格（当前价格超过 30 分钟或尚未加载）。限价单仍可挂出。',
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

  const submitOrder = (o: OrderSubmit) => {
    if (!book) return;
    if (o.orderType === 'market' && !tradable[c.symbol]) {
      setNotice({ ok: false, msg: closedReason(c.symbol) || '' });
      return;
    }
    const res = placeExchangeOrder({
      marketKind: 'commodity',
      symbol: c.symbol,
      pairLabel: pairLabelOf(c),
      side: o.side,
      orderType: o.orderType,
      leverage: o.leverage,
      marginVne: o.marginVne,
      currentPriceVne: marketFillVne(book, o.side),
      limitPriceVne: o.limitPriceVne,
      takeProfitVne: o.tpVne,
      stopLossVne: o.slVne,
    });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  /** Exit price: sell a long at the bid, buy back a short at the ask; old random-walk lots at entry. */
  const exitPrice = (p: SimExchangePosition): number | null => {
    if (isLegacySymbol(p.symbol)) return p.entryPriceVne;
    if (!tradable[p.symbol]) return null;
    const b = bookFor(p.symbol);
    return b ? (p.side === 'long' ? b.bestBidVne : b.bestAskVne) : null;
  };

  const closePos = (p: SimExchangePosition) => {
    const exit = exitPrice(p);
    if (exit === null) {
      setNotice({ ok: false, msg: closedReason(p.symbol) || '' });
      return;
    }
    const res = closeExchangePosition({ positionId: p.id, exitPriceVne: exit });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const closeAll = () => {
    let done = 0;
    let skipped = 0;
    for (const p of getExchangePositions('commodity')) {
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
        vi: `Đã đóng ${done} vị thế${skipped ? `; ${skipped} vị thế ở phiên đang đóng phải chờ phiên mở` : ''}.`,
        en: `Closed ${done} positions${skipped ? `; ${skipped} in closed sessions must wait for the open` : ''}.`,
        zh: `已平仓 ${done} 个仓位${skipped ? `；${skipped} 个处于休市，须等待开市` : ''}。`,
      }),
    });
    syncAll();
  };

  const loc = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  const live = feed.fresh;
  const updated = q?.time ? new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(q.time * 1000)) : '—';
  const chg = q?.changePct ?? 0;
  const local = q ? localVnd(c, q.priceUsd, usdVnd) : 0;
  const localUnit = c.local === 'litre' ? tx({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' }) : c.local === 'tael' ? tx({ vi: 'đ/lượng', en: 'VND/tael', zh: '越南盾/两' }) : tx({ vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' });
  const unitShort = pick(c.unit, lang).split('/')[1] || '';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-5 space-y-4">
      {/* Header + account */}
      <section className="rounded-2xl bg-gradient-to-r from-[#1C1917] via-[#78350F] to-[#B45309] text-white p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${live ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-200' : 'bg-amber-500/20 border-amber-400/30 text-amber-100'}`}>
              <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {live ? tx({ vi: 'GIÁ THẬT CME · ICE', en: 'LIVE CME · ICE PRICES', zh: 'CME · ICE 真实价格' }) : feed.loading ? tx({ vi: 'ĐANG TẢI GIÁ', en: 'LOADING PRICES', zh: '正在加载价格' }) : tx({ vi: 'ẢNH CHỤP GIÁ', en: 'PRICE SNAPSHOT', zh: '价格快照' })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-amber-100 text-[11px] font-bold">
              1 VNE = {VNE_PEG_VND.toLocaleString(loc)} {tx({ vi: 'VNĐ', en: 'VND', zh: '越南盾' })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-amber-100 text-[11px] font-bold tabular-nums">
              USD/VND {usdVnd.toLocaleString(loc, { maximumFractionDigits: 0 })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">{tx({ vi: 'Sàn Giao dịch Hàng hóa Mô phỏng', en: 'Commodity Exchange Simulator', zh: '大宗商品模拟交易所' })}</h1>
          <p className="text-xs text-amber-100 max-w-2xl">
            {tx({
              vi: '23 hợp đồng tương lai năng lượng, kim loại và nông sản với giá thật từ CME, NYMEX, COMEX, CBOT và ICE US, quy đổi sang VNE. Giờ giao dịch theo giờ Việt Nam và mã hợp đồng như trên MXV.',
              en: '23 energy, metal and farm futures at real CME, NYMEX, COMEX, CBOT and ICE US prices, converted to VNE. Sessions in Vietnam time and contract codes as on MXV.',
              zh: '23 种能源、金属和农产品期货，采用 CME、NYMEX、COMEX、CBOT 和 ICE US 真实价格并换算为 VNE。交易时段为越南时间，合约代码与 MXV 一致。',
            })}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 text-left">
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-amber-100/80">{tx({ vi: 'Số dư khả dụng', en: 'Available', zh: '可用余额' })}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1">
              <Coins className="w-4 h-4" /> {formatVne(points, lang, 0)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-amber-100/80">{tx({ vi: 'Tài sản ròng', en: 'Equity', zh: '账户净值' })}</div>
            <div className="text-lg font-extrabold tabular-nums">{formatVne(account.equityVne, lang, 0)}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-amber-100/80">{tx({ vi: 'Lời/lỗ tạm tính', en: 'Unrealised PnL', zh: '未实现盈亏' })}</div>
            <div className={`text-lg font-extrabold tabular-nums ${account.unrealizedVne >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {account.unrealizedVne >= 0 ? '+' : ''}
              {formatVne(account.unrealizedVne, lang, 2)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-amber-100/80">{tx({ vi: 'Lãi hôm nay / trần', en: 'Today / daily cap', zh: '今日盈利 / 上限' })}</div>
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
          {tx({ vi: 'Bạn có thể xem bảng giá và thử phiếu lệnh ngay. Để đặt lệnh bằng VNE Points, hãy đăng nhập hoặc đăng ký tài khoản miễn phí (nút tài khoản trên thanh menu).', en: 'You can explore the board and the ticket right away. To place orders with VNE Points, sign in or register a free account (account button in the menu bar).', zh: '您可以立即浏览行情和下单面板。如需使用 VNE 积分下单，请登录或免费注册账户（菜单栏中的账户按钮）。' })}
        </div>
      )}

      {legacyCount > 0 && (
        <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-800 dark:text-sky-200 flex gap-1.5">
          <Info className="w-4 h-4 shrink-0" />
          {tx({
            vi: `Bạn còn ${legacyCount} lệnh từ phiên bản cũ của sàn (giá dầu, bạc, cà phê… khi đó là giá mô phỏng). Vị thế cũ được đóng đúng bằng giá vào để hoàn lại ký quỹ; lệnh chờ cũ chỉ hủy được.`,
            en: `You still have ${legacyCount} orders from the old simulator (oil, silver, coffee… used simulated prices then). Old positions close at their entry price to refund the margin; old pending orders can only be cancelled.`,
            zh: `您还有 ${legacyCount} 笔旧版模拟器的订单（当时原油、白银、咖啡等为模拟价格）。旧仓位按开仓价平仓以退还保证金；旧挂单只能取消。`,
          })}
        </div>
      )}

      <CommodityBoard
        lang={lang}
        quotes={quotes}
        usdVnd={usdVnd}
        openMap={openMap}
        selected={c.symbol}
        onSelect={setSelected}
        favs={favs}
        onToggleFav={toggleFav}
        group={group}
        onGroup={setGroup}
        query={query}
        onQuery={setQuery}
      />

      {/* Selected contract stats */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
        <div>
          <div className="text-base font-extrabold flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
            {pick(c.name, lang)}
          </div>
          <div className="text-[11px] text-ink-500">
            {contractCode(c.root, q?.contract ?? null)} · {c.exchange}
            {c.mxv ? ` · MXV ${contractCode(c.mxv, q?.contract ?? null)}` : ''}
          </div>
        </div>
        <div>
          <div className={`text-xl font-extrabold ${chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : ''}`}>
            {lastVne ? formatVne(lastVne, lang) : '—'} <span className="text-xs font-bold">VNE/{unitShort}</span>
          </div>
          <div className="text-[11px] text-ink-500">
            {q ? `${formatUsd(q.priceUsd, c.decimals, lang)} ${pick(c.unit, lang)}` : '—'}
          </div>
        </div>
        {[
          { label: tx({ vi: 'Thay đổi', en: 'Change', zh: '涨跌' }), value: q ? `${chg > 0 ? '+' : ''}${chg.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%` : '—', cls: chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : '' },
          { label: tx({ vi: 'Mở cửa', en: 'Open', zh: '开盘' }), value: q ? formatUsd(q.openUsd, c.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Cao nhất', en: 'High', zh: '最高' }), value: q ? formatUsd(q.highUsd, c.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' }), value: q ? formatUsd(q.lowUsd, c.decimals, lang) : '—', cls: '' },
          { label: tx({ vi: 'Khối lượng (HĐ)', en: 'Volume (lots)', zh: '成交量（手）' }), value: q && q.volume ? formatQty(q.volume, lang) : '—', cls: '' },
          ...(local > 0 ? [{ label: tx({ vi: 'Quy đổi', en: 'Converted', zh: '换算' }), value: `≈ ${Math.round(local).toLocaleString(loc)} ${localUnit}`, cls: 'text-amber-700 dark:text-amber-300' }] : []),
          { label: tx({ vi: 'Giá lúc (giờ VN)', en: 'Price time (VN)', zh: '价格时间（越南）' }), value: updated, cls: '' },
        ].map((s) => (
          <div key={s.label}>
            <div className="text-[10px] text-ink-500">{s.label}</div>
            <div className={`font-bold ${s.cls}`}>{s.value}</div>
          </div>
        ))}
        {status && <SessionBadge status={status} lang={lang} className="ml-auto" />}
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

      {/* Terminal: chart | ticket | ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-2 xl:col-span-6">
          <CommodityChartPanel lang={lang} c={c} usdVnd={usdVnd} range={range} onRange={setRange} />
        </div>
        <div className="xl:col-span-3">
          {terminalBook && q ? (
            <CryptoOrderForm
              lang={lang}
              base={c.root}
              pairLabel={pairLabelOf(c)}
              markVne={lastVne}
              book={terminalBook}
              balanceVne={points}
              picked={picked}
              onSubmit={submitOrder}
              feeRate={COMMODITY_FEE_RATE}
              qtyLabel={unitShort}
              marketBlockedReason={closedReason(c.symbol)}
              extraPreview={({ notionalVne }) => {
                const eq = futuresEquivalent(c, notionalVne, q.priceUsd, usdVnd);
                return (
                  <>
                    <div className="flex justify-between gap-2 pt-1 border-t border-paper-200 dark:border-ink-800">
                      <dt className="text-ink-500">{tx({ vi: 'Bằng hợp đồng chuẩn', en: 'Share of a full contract', zh: '占标准合约比例' })}</dt>
                      <dd className="font-bold">{(eq.contractShare * 100).toLocaleString(loc, { maximumSignificantDigits: 2 })}%</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-500">{tx({ vi: 'Lời/lỗ mỗi bước giá', en: 'PnL per tick', zh: '每跳盈亏' })}</dt>
                      <dd className="font-bold">{formatVne(eq.tickPnlVne, lang, eq.tickPnlVne < 0.01 ? 5 : 3)} VNE</dd>
                    </div>
                  </>
                );
              }}
            />
          ) : (
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 text-xs text-ink-500 text-center">
              {tx({ vi: 'Đang tải giá hợp đồng…', en: 'Loading contract price…', zh: '正在加载合约价格…' })}
            </div>
          )}
        </div>
        <div className="xl:col-span-3">
          {book && q && <CommodityBookPanel lang={lang} c={c} book={book} lastUsd={q.priceUsd} changePct={chg} onPick={(priceVne) => setPicked({ priceVne, nonce: Date.now() })} />}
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
            csvName="vneconomics-san-hang-hoa"
          />
          <TradeReport kind="commodity" history={history} positions={positions} marks={priceMap} />
        </div>
        <div className="xl:col-span-4 order-1 xl:order-2">
          {status && <CommodityContractCard lang={lang} c={c} q={q} usdVnd={usdVnd} status={status} now={new Date(minuteKey * 60000)} />}
        </div>
      </div>

      <CommodityLearn lang={lang} />

      <p className="text-[10px] text-ink-500 text-center">
        {tx({
          vi: 'Dữ liệu: Yahoo Finance (hợp đồng tương lai tháng gần trên CME, NYMEX, COMEX, CBOT, ICE US; trễ khoảng 10 phút), tỷ giá USD/VND từ nguồn thị trường của VNEconomics. Sàn mô phỏng phục vụ học tập, không phải lời khuyên đầu tư.',
          en: 'Data: Yahoo Finance (front-month futures on CME, NYMEX, COMEX, CBOT, ICE US; about 10 minutes delayed), USD/VND from VNEconomics market feeds. For learning only, not investment advice.',
          zh: '数据：Yahoo Finance（CME、NYMEX、COMEX、CBOT、ICE US 近月期货，延迟约 10 分钟），美元兑越南盾汇率来自 VNEconomics 市场数据。仅供学习，不构成投资建议。',
        })}
      </p>
    </div>
  );
};
