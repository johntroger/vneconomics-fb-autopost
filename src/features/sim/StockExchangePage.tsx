import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, CheckCircle2, Coins, LineChart, Search, Star, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPointsState, hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  PHASE_LABELS,
  TONE_CLASS,
  formatMoneyMn,
  formatPoints,
  formatSigned,
  formatVolume,
  indexName,
  indexTone,
  priceTone,
  quotePct,
  sectorLabel,
  vnClock,
  type StockHistory,
  type StockRange,
} from '../market/stock/stockModel.ts';
import { sectorOf } from '../market/stock/stockSectors.ts';
import { fetchStockHistory } from '../market/stock/stockService.ts';
import { StockHistoryChart } from '../market/stock/StockHistoryChart.tsx';
import {
  DAILY_EXCHANGE_PROFIT_CAP_VNE,
  cancelLimitOrder,
  claimStockDividends,
  getExchangeHistory,
  getExchangeLimitOrders,
  getExchangePositions,
  getTodayExchangeProfitVne,
  updateExchangePositionTpSl,
  type SimExchangePosition,
} from './simExchangeService.ts';
import {
  accountSummary,
  bandForTradeDate,
  exchangePhase,
  fmtPrice,
  fmtVne,
  isTradingDay,
  orderTradeDate,
  signed,
  vnParts,
  type DepthQuote,
  type SimLang,
} from './stock/stockSimModel.ts';
import { cancelStockOrder, getStockOrders, placeStockOrder, processStockOrders, sellFromLot } from './stock/stockSimService.ts';
import { useStockSimFeed } from './stock/useStockSimFeed.ts';
import { StockSimOrderBook } from './stock/StockSimOrderBook.tsx';
import { StockSimOrderForm, type StockOrderSubmit } from './stock/StockSimOrderForm.tsx';
import { StockSimPortfolio } from './stock/StockSimPortfolio.tsx';
import { TradeReport } from './report/TradeReport.tsx';
import { StockSimLearn } from './stock/StockSimLearn.tsx';
import { COMPANY_NAMES, DEFAULT_WATCHLIST, FAQ, companyName } from './stock/stockSimContent.ts';

const FAV_KEY = 'vne_sim_stock_favs_v1';
const SELECTED_KEY = 'vne_sim_stock_selected_v1';
const RANGES: StockRange[] = ['1d', '1w', '1m', '3m', '1y', '5y'];
const RANGE_LABEL: Record<StockRange, { vi: string; en: string; zh: string }> = {
  '1d': { vi: '1 ngày', en: '1D', zh: '1日' },
  '1w': { vi: '1 tuần', en: '1W', zh: '1周' },
  '1m': { vi: '1 tháng', en: '1M', zh: '1月' },
  '3m': { vi: '3 tháng', en: '3M', zh: '3月' },
  '6m': { vi: '6 tháng', en: '6M', zh: '6月' },
  '1y': { vi: '1 năm', en: '1Y', zh: '1年' },
  '5y': { vi: '5 năm', en: '5Y', zh: '5年' },
};

type ListTab = 'vn30' | 'favs' | 'mine' | 'all';

function readList(key: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string').slice(0, 60) : [];
  } catch {
    return [];
  }
}

function readSelected(): string {
  try {
    const s = localStorage.getItem(SELECTED_KEY);
    if (s && /^[A-Z0-9]{3,8}$/.test(s)) return s;
  } catch {
    // ignore
  }
  return 'FPT';
}

export const StockExchangePage: React.FC = () => {
  const { lang: rawLang } = useTranslation();
  const lang: SimLang = rawLang === 'zh' ? 'zh' : rawLang === 'en' ? 'en' : 'vi';
  const pickL = (m: { vi: string; en: string; zh: string }) => m[lang] || m.vi;

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'VNEconomics Stock Exchange Simulator',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: 'https://vneconomics.com/mo-phong/san-chung-khoan/',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: pickL(f.q), acceptedAnswer: { '@type': 'Answer', text: pickL(f.a) } })),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  );

  useSEO({
    title: tx({ vi: 'Sàn Chứng khoán Mô phỏng: giá HOSE, HNX thật, sổ lệnh, T+2 | VNEconomics', en: 'Stock Exchange Simulator: real HOSE & HNX prices, order book, T+2 | VNEconomics', zh: '股票模拟交易所：HOSE、HNX 真实行情、盘口、T+2 | VNEconomics' }),
    description: tx({ vi: 'Luyện đầu tư chứng khoán Việt Nam bằng VNE Points (1 VNE = 1.000 VNĐ) trên giá và sổ lệnh thật của hơn 700 mã HOSE, HNX: lệnh LO, MP, ATO, ATC, bước giá, lô lẻ, thanh toán T+2, phí 0,15% và thuế 0,1%, lệnh chốt lời, cắt lỗ.', en: 'Practise investing in Vietnamese stocks with VNE Points (1 VNE = 1,000 VND) on real prices and order books of 700+ HOSE and HNX tickers: LO, MP, ATO, ATC orders, tick sizes, odd lots, T+2 settlement, 0.15% fee and 0.1% tax, take-profit and stop-loss.', zh: '使用 VNE 积分（1 VNE = 1,000 越南盾）在 700 多只 HOSE、HNX 股票的真实行情和盘口上练习投资越南股市：LO、MP、ATO、ATC 订单，最小变动单位，零股，T+2 交收，0.15% 手续费与 0.1% 税，止盈止损。' }),
    canonicalPath: '/mo-phong/san-chung-khoan/',
    jsonLd,
  });

  const [selected, setSelected] = useState(readSelected);
  const [favs, setFavs] = useState<string[]>(() => readList(FAV_KEY));
  const [listTab, setListTab] = useState<ListTab>('vn30');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<StockRange>('1d');
  const [history, setHistoryData] = useState<StockHistory | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [picked, setPicked] = useState<{ price: number; nonce: number } | null>(null);
  const [presetSell, setPresetSell] = useState<{ positionId: string; nonce: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [positions, setPositions] = useState(() => getExchangePositions('stock'));
  const [orders, setOrders] = useState(() => getStockOrders());
  const [legacyLimits, setLegacyLimits] = useState(() => getExchangeLimitOrders('stock'));
  const [sales, setSales] = useState(() => getExchangeHistory('stock'));
  const [todayProfit, setTodayProfit] = useState(() => getTodayExchangeProfitVne());
  const [signedIn, setSignedIn] = useState(() => hasRegisteredAccount());

  const syncAll = useCallback(() => {
    setPoints(getPointsState().totalPoints);
    setPositions(getExchangePositions('stock'));
    setOrders(getStockOrders());
    setLegacyLimits(getExchangeLimitOrders('stock'));
    setSales(getExchangeHistory('stock'));
    setTodayProfit(getTodayExchangeProfitVne());
    setSignedIn(hasRegisteredAccount());
  }, []);

  useEffect(() => {
    window.addEventListener(POINTS_UPDATED_EVENT, syncAll);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, syncAll);
  }, [syncAll]);

  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_KEY, selected);
    } catch {
      // ignore
    }
  }, [selected]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 10000);
    return () => clearTimeout(t);
  }, [notice]);

  const focus = useMemo(() => {
    const set = new Set<string>([selected]);
    for (const p of positions) set.add(p.symbol);
    for (const o of orders) set.add(o.symbol);
    return [...set].filter((s) => /^[A-Z0-9]{3,8}$/.test(s)).slice(0, 20);
  }, [selected, positions, orders]);

  const feed = useStockSimFeed(focus);
  const { board, quotes, dataAt, live } = feed;
  const nowDate = new Date();
  const now = vnParts(nowDate);
  const quote: DepthQuote | undefined = quotes[selected];

  // Unknown ticker once the board is in (e.g. old saved choice): fall back to FPT
  useEffect(() => {
    if (board?.stocks?.length && !quotes[selected] && !feed.loading) {
      const t = setTimeout(() => {
        if (!quotes[selected]) setSelected('FPT');
      }, 6000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [board, quotes, selected, feed.loading]);

  useEffect(() => {
    let cancelled = false;
    setHistoryLoading(true);
    void fetchStockHistory(selected, range).then((h) => {
      if (cancelled) return;
      setHistoryData(h);
      setHistoryLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selected, range]);

  const marks = useMemo(() => {
    const m: Record<string, number> = {};
    for (const [s, q] of Object.entries(quotes)) m[s] = q.p > 0 ? q.p : q.r;
    return m;
  }, [quotes]);

  // Pending orders, auction fills, expiries and conditional TP/SL run on every data update
  useEffect(() => {
    if (!Object.keys(quotes).length) return;
    const notes = processStockOrders({ now: vnParts(), quotes, quoteAt: dataAt, live, phaseOf: (ex) => exchangePhase(ex) });
    if (notes.length) {
      setNotice({ ok: true, msg: notes.join(' ') });
      syncAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotes, live, feed.updatedAt]);

  const phase = quote ? exchangePhase(quote.ex, nowDate) : exchangePhase('HOSE', nowDate);
  const tradeDate = orderTradeDate(now);
  const band = quote ? bandForTradeDate(quote, dataAt?.date ?? null, tradeDate) : null;
  const account = accountSummary(points, positions, marks, orders, now);
  const capPct = Math.min(100, Math.max(0, (todayProfit / DAILY_EXCHANGE_PROFIT_CAP_VNE) * 100));

  const vn30 = board?.vn30?.length ? board.vn30 : DEFAULT_WATCHLIST;
  const listSymbols = useMemo(() => {
    const q = query.trim().toUpperCase();
    const all = board?.stocks || [];
    if (q) {
      const starts = all.filter((s) => s.s.startsWith(q));
      const has = all.filter((s) => !s.s.startsWith(q) && (s.s.includes(q) || (COMPANY_NAMES[s.s] || '').toUpperCase().includes(q)));
      return [...starts, ...has].slice(0, 60).map((s) => s.s);
    }
    if (listTab === 'favs') return favs;
    if (listTab === 'mine') return [...new Set(positions.map((p) => p.symbol))];
    if (listTab === 'all') return [...all].sort((a, b) => b.val - a.val).slice(0, 60).map((s) => s.s);
    return vn30;
  }, [query, listTab, favs, positions, board, vn30]);

  const toggleFav = (s: string) => {
    setFavs((prev) => {
      const next = prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const selectSymbol = (s: string) => {
    setSelected(s);
    setPicked(null);
    setPresetSell(null);
  };

  const submit = (o: StockOrderSubmit) => {
    if (!quote) return;
    const res = placeStockOrder({
      symbol: quote.s,
      ex: quote.ex,
      side: o.side,
      type: o.type,
      qty: o.qty,
      price: o.price,
      quote,
      boardDate: dataAt?.date ?? null,
      phase,
      live,
      positionId: o.positionId,
      now: vnParts(),
    });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const lotsForSymbol = positions.filter((p) => p.symbol === selected);
  const phaseLabel = pickL(PHASE_LABELS[phase]);
  const livePhase = phase === 'continuous' || phase === 'ato' || phase === 'atc';
  const sector = quote ? sectorOf(quote.s) : 'other';
  const pct = quote ? quotePct(quote) : 0;
  const tone = quote ? priceTone(quote.p > 0 ? quote.p : quote.r, quote) : 'none';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-5 space-y-4">
      {/* Header + account */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#064E3B] to-[#0D9488] text-white p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${livePhase ? 'bg-emerald-500/20 border-emerald-300/40' : 'bg-white/10 border-white/20'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${livePhase ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'}`} />
              {phaseLabel}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 text-[11px] font-bold">1 VNE = 1.000 VNĐ</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            {tx({ vi: 'Sàn Chứng khoán Mô phỏng', en: 'Stock Exchange Simulator', zh: '股票模拟交易所' })}
          </h1>
          <p className="text-xs text-emerald-100 max-w-2xl">
            {tx({ vi: 'Giá và sổ lệnh thật của hơn 700 mã HOSE, HNX. Đặt lệnh LO, MP, ATO, ATC theo đúng luật sàn Việt Nam: bước giá, lô chẵn lẻ, T+2, phí 0,15% và thuế bán 0,1%.', en: 'Real prices and order books for 700+ HOSE and HNX tickers. Place LO, MP, ATO and ATC orders under real Vietnamese rules: tick sizes, round and odd lots, T+2, 0.15% fee and 0.1% sell tax.', zh: '700 多只 HOSE、HNX 股票的真实行情与盘口。按越南市场真实规则下 LO、MP、ATO、ATC 订单：最小变动单位、整手与零股、T+2、0.15% 手续费及 0.1% 卖出税。' })}
          </p>
          {feed.updatedAt && (
            <p className="text-[10px] text-emerald-100/80">
              {tx({ vi: 'Dữ liệu VPS cập nhật', en: 'VPS data updated', zh: 'VPS 数据更新于' })} {vnClock(feed.updatedAt)}
              {board?.stale ? ` · ${tx({ vi: 'bản lưu gần nhất', en: 'last saved copy', zh: '最近保存的数据' })}` : ''}
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 text-xs tabular-nums">
          {[
            { k: tx({ vi: 'Tiền mặt', en: 'Cash', zh: '现金' }), v: `${fmtVne(account.cash, lang)} VNE`, cls: 'text-amber-300', icon: <Coins className="w-3.5 h-3.5" /> },
            { k: tx({ vi: 'Giá trị cổ phiếu', en: 'Shares value', zh: '股票市值' }), v: `${fmtVne(account.stockValue, lang)} VNE`, cls: '' },
            { k: tx({ vi: 'Tổng tài sản', en: 'Total equity', zh: '总资产' }), v: `${fmtVne(account.equity, lang)} VNE`, cls: '' },
            { k: tx({ vi: 'Lãi/lỗ tạm tính', en: 'Unrealised P/L', zh: '浮动盈亏' }), v: `${signed(account.pnl, lang)} VNE`, cls: account.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300' },
          ].map((s) => (
            <div key={s.k} className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 min-w-[120px]">
              <div className="text-[10px] text-emerald-100/80">{s.k}</div>
              <div className={`text-sm font-extrabold inline-flex items-center gap-1 ${s.cls}`}>{s.icon}{s.v}</div>
            </div>
          ))}
          <div className="col-span-2 px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="flex justify-between text-[10px] text-emerald-100/80">
              <span>{tx({ vi: 'Lãi đã chốt hôm nay', en: 'Profit taken today', zh: '今日已实现盈利' })}</span>
              <span>{Math.round(todayProfit)} / {DAILY_EXCHANGE_PROFIT_CAP_VNE} VNE</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-amber-300" style={{ width: `${capPct}%` }} /></div>
          </div>
          <button
            type="button"
            onClick={() => {
              const res = claimStockDividends();
              setNotice({ ok: res.ok, msg: res.message });
              syncAll();
            }}
            className="col-span-2 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Award className="w-4 h-4" /> {tx({ vi: 'Nhận thưởng nắm giữ hôm nay', en: "Claim today's holding reward", zh: '领取今日持股奖励' })}
          </button>
        </div>
      </section>

      {/* Indices */}
      {board?.indices?.length ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {board.indices.map((ix) => (
            <div key={ix.symbol} className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="font-bold">{indexName(ix.symbol)}</span>
                <span className={`font-bold ${TONE_CLASS[indexTone(ix.change)]}`}>{formatSigned(ix.pct, lang)}%</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className={`text-base font-extrabold ${TONE_CLASS[indexTone(ix.change)]}`}>{formatPoints(ix.value, lang)}</span>
                <span className="text-ink-500 self-end">{formatMoneyMn(ix.valueMn, lang)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!signedIn && (
        <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-800 dark:text-sky-200">
          {tx({ vi: 'Bạn có thể xem bảng giá, sổ lệnh và thử phiếu lệnh ngay. Để đặt lệnh bằng VNE Points, hãy đăng nhập hoặc đăng ký miễn phí (nút tài khoản trên thanh menu).', en: 'You can browse the board, the book and the ticket right away. To place orders with VNE Points, sign in or register for free (account button in the menu bar).', zh: '您可以立即浏览行情、盘口和下单面板。如需使用 VNE 积分下单，请登录或免费注册（菜单栏中的账户按钮）。' })}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span className="inline-flex items-start gap-1.5">
            {notice.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <TriangleAlert className="w-4 h-4 shrink-0" />}
            {notice.msg}
          </span>
          <span className="inline-flex items-center gap-2">
            {!notice.ok && /VNE/.test(notice.msg) && (
              <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE] whitespace-nowrap">
                {tx({ vi: 'Nạp thêm VNE từ Testnet →', en: 'Swap Testnet → VNE', zh: '测试网 → VNE 兑换' })}
              </Link>
            )}
            <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: 'Đóng thông báo', en: 'Dismiss', zh: '关闭' })}>
              <X className="w-4 h-4" />
            </button>
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Watchlist */}
        <section className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-2.5 space-y-2 lg:sticky lg:top-20">
          <label className="relative block">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: 'Tìm mã: HPG, VCB… (hơn 700 mã)', en: 'Search: HPG, VCB… (700+ tickers)', zh: '搜索：HPG、VCB…（700 多只）' })}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
            />
          </label>
          {!query && (
            <div className="grid grid-cols-4 gap-1 text-[11px] font-bold">
              {([
                ['vn30', 'VN30'],
                ['favs', tx({ vi: 'Theo dõi', en: 'Watch', zh: '自选' })],
                ['mine', tx({ vi: 'Đang giữ', en: 'Held', zh: '持有' })],
                ['all', tx({ vi: 'Sôi động', en: 'Active', zh: '活跃' })],
              ] as [ListTab, string][]).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setListTab(id)} className={`py-1 rounded-lg ${listTab === id ? 'bg-[#146EBE] text-white' : 'bg-paper-200 dark:bg-ink-800'}`}>
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="max-h-[260px] lg:max-h-[620px] overflow-y-auto -mx-1">
            <table className="w-full text-xs tabular-nums">
              <thead className="sticky top-0 bg-paper-50 dark:bg-ink-900">
                <tr className="text-[10px] text-ink-500">
                  <th className="text-left py-1 px-1 font-semibold">{tx({ vi: 'Mã', en: 'Ticker', zh: '代码' })}</th>
                  <th className="text-right py-1 px-1 font-semibold">{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
                  <th className="text-right py-1 px-1 font-semibold">%</th>
                  <th className="text-right py-1 px-1 font-semibold hidden sm:table-cell">{tx({ vi: 'KL', en: 'Vol', zh: '量' })}</th>
                  <th className="w-5" />
                </tr>
              </thead>
              <tbody>
                {listSymbols.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-ink-500">
                      {listTab === 'favs' && !query
                        ? tx({ vi: 'Bấm ngôi sao để thêm mã theo dõi.', en: 'Tap the star to add tickers.', zh: '点击星标添加自选股。' })
                        : tx({ vi: 'Không có mã nào.', en: 'No tickers.', zh: '暂无股票。' })}
                    </td>
                  </tr>
                )}
                {listSymbols.map((s) => {
                  const q = quotes[s];
                  const last = q ? (q.p > 0 ? q.p : q.r) : 0;
                  const t = q ? priceTone(last, q) : 'none';
                  const active = s === selected;
                  const fav = favs.includes(s);
                  return (
                    <tr key={s} className={`cursor-pointer ${active ? 'bg-[#146EBE]/10' : 'hover:bg-paper-100 dark:hover:bg-ink-800/50'}`} onClick={() => selectSymbol(s)}>
                      <td className="py-1.5 px-1">
                        <div className={`font-bold ${TONE_CLASS[t]}`}>{s}</div>
                        <div className="text-[10px] text-ink-500 truncate max-w-[110px]">{companyName(s, lang) || q?.ex || ''}</div>
                      </td>
                      <td className={`py-1.5 px-1 text-right font-bold ${TONE_CLASS[t]}`}>{q ? fmtPrice(last, lang) : '—'}</td>
                      <td className={`py-1.5 px-1 text-right font-semibold ${TONE_CLASS[t]}`}>{q ? `${formatSigned(quotePct(q), lang)}%` : ''}</td>
                      <td className="py-1.5 px-1 text-right text-ink-500 hidden sm:table-cell">{q ? formatVolume(q.vol, lang) : ''}</td>
                      <td className="py-1.5 px-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFav(s);
                          }}
                          aria-label={fav ? tx({ vi: 'Bỏ theo dõi', en: 'Unwatch', zh: '取消自选' }) : tx({ vi: 'Theo dõi', en: 'Watch', zh: '加入自选' })}
                        >
                          <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400 text-amber-400' : 'text-ink-300'}`} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-ink-500 px-1">
            {tx({ vi: 'Màu giá: tím trần, xanh lá tăng, vàng tham chiếu, đỏ giảm, xanh lam sàn.', en: 'Colours: purple ceiling, green up, yellow reference, red down, cyan floor.', zh: '颜色：紫色涨停，绿色上涨，黄色参考价，红色下跌，青色跌停。' })}
          </p>
        </section>

        {/* Quote + chart */}
        <div className="lg:col-span-8 xl:col-span-6 space-y-4">
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3">
            {quote ? (
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold">{quote.s}</span>
                    <span className="px-1.5 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-[10px] font-bold">{quote.ex}</span>
                    <button type="button" onClick={() => toggleFav(quote.s)} aria-label="star">
                      <Star className={`w-4 h-4 ${favs.includes(quote.s) ? 'fill-amber-400 text-amber-400' : 'text-ink-300'}`} />
                    </button>
                  </div>
                  <div className="text-xs text-ink-500">
                    {companyName(quote.s, lang) ? `${companyName(quote.s, lang)} · ` : ''}
                    {sectorLabel(sector, lang)}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className={`text-3xl font-extrabold ${TONE_CLASS[tone]}`}>{fmtPrice(quote.p > 0 ? quote.p : quote.r, lang)}</div>
                  <div className={`text-xs font-bold ${TONE_CLASS[tone]}`}>
                    {formatSigned(quote.p > 0 ? quote.p - quote.r : 0, lang)} ({formatSigned(pct, lang)}%) · {fmtVne((quote.p > 0 ? quote.p : quote.r) * 1000, lang)} {tx({ vi: 'đ', en: 'VND', zh: '越南盾' })}
                  </div>
                </div>
                <div className="w-full grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                  <div className="py-1.5 rounded-lg bg-fuchsia-500/10"><div className="text-[10px] text-ink-500">{tx({ vi: 'Trần', en: 'Ceiling', zh: '涨停' })}</div><div className="font-bold text-fuchsia-600 dark:text-fuchsia-400">{fmtPrice(quote.c, lang)}</div></div>
                  <div className="py-1.5 rounded-lg bg-amber-500/10"><div className="text-[10px] text-ink-500">{tx({ vi: 'Tham chiếu', en: 'Reference', zh: '参考价' })}</div><div className="font-bold text-amber-600 dark:text-amber-400">{fmtPrice(quote.r, lang)}</div></div>
                  <div className="py-1.5 rounded-lg bg-cyan-500/10"><div className="text-[10px] text-ink-500">{tx({ vi: 'Sàn', en: 'Floor', zh: '跌停' })}</div><div className="font-bold text-cyan-600 dark:text-cyan-400">{fmtPrice(quote.f, lang)}</div></div>
                </div>
              </div>
            ) : (
              <div className="h-24 rounded-xl bg-paper-200/60 dark:bg-ink-800/60 animate-pulse" aria-label="loading" />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300 inline-flex items-center gap-1.5">
                <LineChart className="w-3.5 h-3.5" /> {tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格走势' })}
              </h2>
              <div className="flex gap-1 text-[11px] font-bold">
                {RANGES.map((r) => (
                  <button key={r} type="button" onClick={() => setRange(r)} className={`px-2 py-1 rounded-lg ${range === r ? 'bg-[#146EBE] text-white' : 'bg-paper-200 dark:bg-ink-800'}`}>
                    {pickL(RANGE_LABEL[r])}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-[260px]">
              {history && history.symbol === selected && history.bars.length >= 2 ? (
                <StockHistoryChart history={history} lang={lang} refLine={quote?.r} />
              ) : (
                <div className={`h-[260px] rounded-xl bg-paper-100 dark:bg-ink-950 flex items-center justify-center text-xs text-ink-500 ${historyLoading ? 'animate-pulse' : ''}`}>
                  {historyLoading ? tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '图表加载中…' }) : tx({ vi: 'Chưa có dữ liệu biểu đồ cho khoảng này.', en: 'No chart data for this range.', zh: '此区间暂无图表数据。' })}
                </div>
              )}
            </div>
          </section>
          {quote && (
            <div className="hidden xl:block">
              <StockSimOrderBook lang={lang} quote={quote} onPickPrice={(price) => setPicked({ price, nonce: Date.now() })} />
            </div>
          )}
        </div>

        {/* Ticket + book */}
        <div className="lg:col-span-12 xl:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4">
          {quote && band ? (
            <StockSimOrderForm
              lang={lang}
              quote={quote}
              band={band}
              phase={phase}
              tradeDate={tradeDate}
              now={now}
              live={live}
              cash={points}
              lots={lotsForSymbol}
              orders={orders}
              signedIn={signedIn}
              picked={picked}
              presetSell={presetSell}
              onSubmit={submit}
            />
          ) : (
            <div className="h-80 rounded-2xl bg-paper-200/60 dark:bg-ink-800/60 animate-pulse" />
          )}
          {quote && (
            <div className="xl:hidden">
              <StockSimOrderBook lang={lang} quote={quote} onPickPrice={(price) => setPicked({ price, nonce: Date.now() })} />
            </div>
          )}
        </div>
      </div>

      <StockSimPortfolio
        lang={lang}
        positions={positions}
        orders={orders}
        legacyLimits={legacyLimits}
        history={sales}
        marks={marks}
        now={now}
        onSelect={selectSymbol}
        onSell={(p: SimExchangePosition) => {
          selectSymbol(p.symbol);
          setPresetSell({ positionId: p.id, nonce: Date.now() });
          if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSellWhole={(p, price) => {
          const res = sellFromLot(p.id, p.units, price);
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
        onCancel={(id) => {
          const res = cancelStockOrder(id);
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
        onCancelLegacy={(id) => {
          const res = cancelLimitOrder(id);
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
        onSetConditions={(p, tp, sl) => {
          const bad = (tp && tp <= p.entryPriceVne * 0.5) || (sl && tp && sl >= tp);
          if (bad) {
            setNotice({ ok: false, msg: tx({ vi: 'Giá chốt lời phải cao hơn giá cắt lỗ.', en: 'Take-profit must be above stop-loss.', zh: '止盈价须高于止损价。' }) });
            return;
          }
          const res = updateExchangePositionTpSl({ positionId: p.id, takeProfitVne: tp, stopLossVne: sl });
          setNotice({ ok: res.ok, msg: res.message });
          syncAll();
        }}
      />
      <TradeReport kind="stock" history={sales} positions={positions} marks={marks} />

      <StockSimLearn lang={lang} nowHm={now.hm} tradingDay={isTradingDay(now.date)} />

      <p className="text-[10px] text-ink-500 text-center">
        {tx({ vi: 'Dữ liệu: VPS (bảng giá, sổ lệnh 3 bước giá, lịch sử giá) qua máy chủ VNEconomics, làm mới mỗi vài giây trong giờ giao dịch. Sàn mô phỏng chỉ phục vụ học tập, không phải lời khuyên đầu tư.', en: 'Data: VPS (price board, 3-level order book, price history) via the VNEconomics server, refreshed every few seconds during trading hours. The simulator is for learning only and is not investment advice.', zh: '数据：VPS（行情表、三档盘口、历史价格），经 VNEconomics 服务器获取，交易时段每几秒刷新。模拟交易所仅供学习，不构成投资建议。' })}
      </p>
    </div>
  );
};
