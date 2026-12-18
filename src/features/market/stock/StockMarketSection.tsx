import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Calculator,
  Clock,
  Globe2,
  LayoutGrid,
  LineChart,
  RefreshCw,
  Search,
  Table2,
  Users,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { StockHistoryChart } from './StockHistoryChart.tsx';
import type { StockFaqItem } from './stockContent.ts';
import { fetchStockHistory } from './stockService.ts';
import { sectorSymbols } from './stockSectors.ts';
import {
  type Exchange,
  type MoverKind,
  type SortKey,
  type StockBoard,
  type StockHistory,
  type StockLang,
  type StockQuote,
  type StockRange,
  INDEX_SYMBOLS,
  PHASE_LABELS,
  STOCK_RANGES,
  TONE_CLASS,
  breadth,
  findQuote,
  foreignFlow,
  formatMoneyMn,
  formatPct,
  formatPoints,
  formatPrice,
  formatSigned,
  formatVnd,
  formatVolume,
  heatColor,
  heatmapGroups,
  historyStats,
  indexName,
  indexTone,
  isIndexSymbol,
  isLivePhase,
  lastOrRef,
  priceTone,
  quoteChange,
  quotePct,
  searchQuotes,
  sectorLabel,
  sessionPhase,
  sortQuotes,
  topMovers,
  tradeCalc,
  vnClock,
} from './stockModel.ts';

interface Props {
  board: StockBoard | null;
  lang: StockLang;
  faq: StockFaqItem[];
  refreshing: boolean;
  onRefresh: () => void;
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#2563EB] text-white border-[#2563EB]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#2563EB]'
  }`;
const h2 = 'font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50';
const BOARD_PREVIEW = 30;

const RANGE_LABELS: Record<StockRange, { vi: string; en: string; zh: string }> = {
  '1d': { vi: '1 ngày', en: '1D', zh: '1日' },
  '1w': { vi: '1 tuần', en: '1W', zh: '1周' },
  '1m': { vi: '1 tháng', en: '1M', zh: '1月' },
  '3m': { vi: '3 tháng', en: '3M', zh: '3月' },
  '6m': { vi: '6 tháng', en: '6M', zh: '6月' },
  '1y': { vi: '1 năm', en: '1Y', zh: '1年' },
  '5y': { vi: '5 năm', en: '5Y', zh: '5年' },
};

const MOVER_TABS: { id: MoverKind; label: { vi: string; en: string; zh: string } }[] = [
  { id: 'gainers', label: { vi: 'Tăng mạnh', en: 'Top gainers', zh: '涨幅榜' } },
  { id: 'losers', label: { vi: 'Giảm mạnh', en: 'Top losers', zh: '跌幅榜' } },
  { id: 'value', label: { vi: 'Giá trị lớn', en: 'Top value', zh: '成交额榜' } },
  { id: 'volume', label: { vi: 'Khối lượng lớn', en: 'Top volume', zh: '成交量榜' } },
];

function SignedPrice({ q, lang }: { q: StockQuote; lang: StockLang }) {
  const tone = priceTone(q.p, q);
  return (
    <span className={`${TONE_CLASS[tone]} font-semibold`}>
      {q.p > 0 ? `${formatSigned(quoteChange(q), lang)} (${formatPct(quotePct(q), lang)})` : '—'}
    </span>
  );
}

export const StockMarketSection: React.FC<Props> = ({ board, lang, faq, refreshing, onRefresh }) => {
  const [phase, setPhase] = useState(() => sessionPhase());
  useEffect(() => {
    const id = window.setInterval(() => setPhase(sessionPhase()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const stocks = useMemo(() => board?.stocks || [], [board]);
  const indices = board?.indices || [];

  // ---- Chart state ----
  const [symbol, setSymbol] = useState('VNINDEX');
  const [range, setRange] = useState<StockRange>('3m');
  const [history, setHistory] = useState<StockHistory | null>(null);
  const [histLoading, setHistLoading] = useState(false);
  const [histError, setHistError] = useState(false);
  const [lookup, setLookup] = useState('');

  useEffect(() => {
    let alive = true;
    setHistLoading(true);
    setHistError(false);
    void fetchStockHistory(symbol, range).then((h) => {
      if (!alive) return;
      setHistLoading(false);
      if (h) setHistory(h);
      else setHistError(true);
    });
    return () => {
      alive = false;
    };
  }, [symbol, range]);

  const shownHistory = history && history.symbol === symbol && history.range === range ? history : null;
  const stats = shownHistory ? historyStats(shownHistory.bars) : null;
  const selectedQuote = !isIndexSymbol(symbol) ? findQuote(stocks, symbol) : undefined;
  const selectedIndex = isIndexSymbol(symbol) ? indices.find((i) => i.symbol === symbol) : undefined;
  const refLine = selectedIndex?.ref || selectedQuote?.r;
  const fmtValue = isIndexSymbol(symbol) ? formatPoints : formatPrice;

  const pickSymbol = (s: string) => {
    setSymbol(s.toUpperCase());
    if (typeof document !== 'undefined') {
      document.getElementById('stock-chart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  const lookupMatches = useMemo(() => (lookup.trim() ? searchQuotes(stocks, lookup, 6) : []), [stocks, lookup]);

  // ---- Breadth, movers, foreign, heatmap ----
  const hose = useMemo(() => breadth(stocks, 'HOSE'), [stocks]);
  const hnx = useMemo(() => breadth(stocks, 'HNX'), [stocks]);
  const [moverKind, setMoverKind] = useState<MoverKind>('gainers');
  const [moverEx, setMoverEx] = useState<Exchange | 'ALL'>('HOSE');
  const movers = useMemo(() => topMovers(stocks, moverKind, 10, moverEx === 'ALL' ? undefined : moverEx), [stocks, moverKind, moverEx]);
  const foreign = useMemo(() => foreignFlow(stocks, 8), [stocks]);
  const heatUniverse = useMemo(() => Array.from(new Set([...(board?.vn30 || []), ...sectorSymbols()])), [board?.vn30]);
  const heat = useMemo(() => heatmapGroups(stocks, heatUniverse, 8).slice(0, 12), [stocks, heatUniverse]);
  const [heatAll, setHeatAll] = useState(false);

  // ---- Price board ----
  const [boardTab, setBoardTab] = useState<'VN30' | 'HOSE' | 'HNX'>('VN30');
  const [boardQuery, setBoardQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('val');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showAll, setShowAll] = useState(false);
  const boardRows = useMemo(() => {
    let list: StockQuote[];
    if (boardQuery.trim()) list = searchQuotes(stocks, boardQuery, 200);
    else if (boardTab === 'VN30') {
      const set = new Set(board?.vn30 || []);
      list = stocks.filter((q) => set.has(q.s));
    } else list = stocks.filter((q) => q.ex === boardTab && (q.vol > 0 || q.p > 0));
    return sortQuotes(list, sortKey, sortDir);
  }, [stocks, board?.vn30, boardTab, boardQuery, sortKey, sortDir]);
  const visibleRows = showAll ? boardRows : boardRows.slice(0, BOARD_PREVIEW);
  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
    else {
      setSortKey(k);
      setSortDir(k === 's' ? 'asc' : 'desc');
    }
  };

  // ---- Trade calculator (prices in VND) ----
  const [calcBuy, setCalcBuy] = useState(25000);
  const [calcSell, setCalcSell] = useState(27500);
  const [calcShares, setCalcShares] = useState(1000);
  const [calcFee, setCalcFee] = useState(0.15);
  const trade = tradeCalc({ buyPrice: calcBuy, sellPrice: calcSell, shares: calcShares, feePct: calcFee, taxPct: 0.1 });
  useEffect(() => {
    // Prefill the calculator with the stock shown on the chart
    if (selectedQuote && lastOrRef(selectedQuote) > 0) {
      const p = Math.round(lastOrRef(selectedQuote) * 1000);
      setCalcBuy(p);
      setCalcSell(Math.round(p * 1.1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedQuote?.s]);

  const live = isLivePhase(phase);
  const updated = board?.updatedAt ? vnClock(board.updatedAt) : '';
  const sortIcon = (k: SortKey) => (
    <ArrowUpDown className={`inline w-3 h-3 ml-0.5 ${sortKey === k ? 'text-[#2563EB]' : 'text-ink-300'}`} />
  );

  return (
    <div className="space-y-6">
      {/* 1. SESSION STATUS */}
      <div className={`${card} px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs`}>
        <div className="flex items-center gap-2 font-semibold text-ink-800 dark:text-paper-100">
          <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-500 animate-pulse' : 'bg-ink-300'}`} />
          <Clock className="w-3.5 h-3.5 text-ink-500" />
          <span>{tx(PHASE_LABELS[phase])}</span>
          {live && <span className="hidden sm:inline text-ink-500 font-normal">{tx({ vi: '· tự cập nhật mỗi 30 giây', en: '· auto-refresh every 30s', zh: '· 每 30 秒自动刷新' })}</span>}
        </div>
        <div className="flex items-center gap-3 text-ink-500">
          {updated && (
            <span>
              {tx({ vi: 'Cập nhật', en: 'Updated', zh: '更新于' })} {updated}
              {board?.stale ? ` · ${tx({ vi: 'bản lưu gần nhất', en: 'last saved copy', zh: '最近缓存' })}` : ''}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#2563EB] font-semibold text-ink-700 dark:text-paper-200"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
            {tx({ vi: 'Làm mới', en: 'Refresh', zh: '刷新' })}
          </button>
        </div>
      </div>

      {/* 2. INDEX CARDS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {(indices.length ? indices : INDEX_SYMBOLS.map((s) => ({ symbol: s }) as { symbol: string })).map((raw) => {
          const idx = indices.find((i) => i.symbol === raw.symbol);
          const tone = idx ? indexTone(idx.change) : 'none';
          const active = symbol === raw.symbol;
          const totalBreadth = idx && idx.up !== null && idx.down !== null && idx.flat !== null ? idx.up + idx.down + idx.flat : 0;
          return (
            <button
              key={raw.symbol}
              type="button"
              onClick={() => pickSymbol(raw.symbol)}
              className={`${card} text-left p-4 space-y-1.5 transition-colors ${active ? 'ring-2 ring-[#2563EB]/60' : 'hover:border-[#2563EB]'}`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
                <span>{indexName(raw.symbol)}</span>
                {tone === 'up' ? <ArrowUpRight className="w-4 h-4 text-emerald-600" /> : tone === 'down' ? <ArrowDownRight className="w-4 h-4 text-rose-600" /> : null}
              </div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{idx ? formatPoints(idx.value, lang) : '—'}</div>
              <div className={`text-xs tabular-nums font-semibold ${TONE_CLASS[tone]}`}>
                {idx ? `${formatSigned(idx.change, lang)} (${formatPct(idx.pct, lang)})` : tx({ vi: 'Đang tải…', en: 'Loading…', zh: '加载中…' })}
              </div>
              {idx && (
                <div className="text-[11px] text-ink-500 tabular-nums">
                  {formatMoneyMn(idx.valueMn, lang)} · {formatVolume(idx.volume, lang)} {tx({ vi: 'CP', en: 'sh', zh: '股' })}
                </div>
              )}
              {totalBreadth > 0 && idx && (
                <div className="space-y-1">
                  <div className="flex h-1.5 rounded-full overflow-hidden bg-paper-200 dark:bg-ink-800">
                    <span className="bg-emerald-500" style={{ width: `${((idx.up || 0) / totalBreadth) * 100}%` }} />
                    <span className="bg-amber-400" style={{ width: `${((idx.flat || 0) / totalBreadth) * 100}%` }} />
                    <span className="bg-rose-500" style={{ width: `${((idx.down || 0) / totalBreadth) * 100}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] tabular-nums">
                    <span className="text-emerald-600">▲ {idx.up}</span>
                    <span className="text-amber-600">■ {idx.flat}</span>
                    <span className="text-rose-600">▼ {idx.down}</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {!board && (
        <div className={`${card} p-4 text-xs text-ink-500`}>
          {tx({ vi: 'Đang tải bảng giá từ máy chủ…', en: 'Loading the price board…', zh: '正在加载行情…' })}
        </div>
      )}

      {/* 3. CHART */}
      <section id="stock-chart" className={`${card} p-4 sm:p-5 space-y-4 scroll-mt-20`} aria-labelledby="stock-chart-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="stock-chart-title" className={h2}>
            <LineChart className="w-4 h-4 text-[#2563EB]" />
            {tx({ vi: 'Biểu đồ', en: 'Chart', zh: '走势图' })} {isIndexSymbol(symbol) ? indexName(symbol) : symbol}
          </h2>
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && lookupMatches[0]) {
                  pickSymbol(lookupMatches[0].s);
                  setLookup('');
                }
              }}
              placeholder={tx({ vi: 'Tìm mã cổ phiếu (VD: FPT)', en: 'Find a ticker (e.g. FPT)', zh: '查找股票代码（如 FPT）' })}
              aria-label={tx({ vi: 'Tìm mã cổ phiếu', en: 'Find a ticker', zh: '查找股票代码' })}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs uppercase placeholder:normal-case"
            />
            {lookupMatches.length > 0 && (
              <div className="absolute z-20 mt-1 w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 shadow-lg overflow-hidden">
                {lookupMatches.map((q) => (
                  <button
                    key={q.s}
                    type="button"
                    onClick={() => {
                      pickSymbol(q.s);
                      setLookup('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-xs hover:bg-paper-100 dark:hover:bg-ink-800"
                  >
                    <span className="font-bold">{q.s}</span>
                    <span className="text-ink-400">{q.ex}</span>
                    <span className={`tabular-nums ${TONE_CLASS[priceTone(q.p, q)]}`}>{formatPrice(lastOrRef(q), lang)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {INDEX_SYMBOLS.map((s) => (
            <button key={s} type="button" className={chip(symbol === s)} onClick={() => setSymbol(s)}>
              {indexName(s)}
            </button>
          ))}
          {!isIndexSymbol(symbol) && (
            <span className={chip(true)}>{symbol}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {STOCK_RANGES.map((r) => (
            <button key={r} type="button" className={chip(range === r)} onClick={() => setRange(r)}>
              {tx(RANGE_LABELS[r])}
            </button>
          ))}
        </div>

        {selectedQuote && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] tabular-nums">
            {(
              [
                [tx({ vi: 'Giá', en: 'Price', zh: '现价' }), formatPrice(lastOrRef(selectedQuote), lang), TONE_CLASS[priceTone(selectedQuote.p, selectedQuote)]],
                [tx({ vi: 'Tham chiếu', en: 'Reference', zh: '参考价' }), formatPrice(selectedQuote.r, lang), TONE_CLASS.ref],
                [tx({ vi: 'Trần', en: 'Ceiling', zh: '涨停' }), formatPrice(selectedQuote.c, lang), TONE_CLASS.ceil],
                [tx({ vi: 'Sàn', en: 'Floor', zh: '跌停' }), formatPrice(selectedQuote.f, lang), TONE_CLASS.floor],
                [tx({ vi: 'KL khớp', en: 'Volume', zh: '成交量' }), formatVolume(selectedQuote.vol, lang), ''],
                [tx({ vi: 'NN mua − bán', en: 'Foreign net', zh: '外资净额' }), formatMoneyMn(selectedQuote.fb - selectedQuote.fs, lang), selectedQuote.fb >= selectedQuote.fs ? TONE_CLASS.up : TONE_CLASS.down],
              ] as [string, string, string][]
            ).map(([label, value, cls]) => (
              <div key={label} className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
                <div className="text-ink-500">{label}</div>
                <div className={`font-bold text-sm ${cls}`}>{value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="min-h-[260px] relative">
          {shownHistory ? (
            <StockHistoryChart history={shownHistory} lang={lang} refLine={refLine} />
          ) : (
            <div className="h-[260px] flex items-center justify-center text-xs text-ink-500">
              {histLoading
                ? tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '正在加载走势图…' })
                : histError
                  ? tx({ vi: 'Chưa lấy được dữ liệu lịch sử, thử lại sau ít phút.', en: 'History is unavailable right now, please try again shortly.', zh: '暂时无法获取历史数据，请稍后再试。' })
                  : ''}
            </div>
          )}
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
              <div className="text-ink-500">{tx({ vi: `Thay đổi ${RANGE_LABELS[range].vi}`, en: `${RANGE_LABELS[range].en} change`, zh: `${RANGE_LABELS[range].zh}涨跌` })}</div>
              <div className={`font-bold text-sm ${TONE_CLASS[indexTone(stats.change)]}`}>
                {formatSigned(stats.change, lang)} ({formatPct(stats.pct, lang)})
              </div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
              <div className="text-ink-500">{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}</div>
              <div className="font-bold text-sm">{fmtValue(stats.high, lang)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
              <div className="text-ink-500">{tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' })}</div>
              <div className="font-bold text-sm">{fmtValue(stats.low, lang)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
              <div className="text-ink-500">{tx({ vi: 'KL trung bình/nến', en: 'Avg volume/bar', zh: '平均成交量' })}</div>
              <div className="font-bold text-sm">{formatVolume(stats.avgVolume, lang)}</div>
            </div>
          </div>
        )}
        {!isIndexSymbol(symbol) && (
          <p className="text-[11px] text-ink-400">
            {tx({ vi: 'Giá cổ phiếu tính theo nghìn đồng, chưa điều chỉnh cổ tức và tách cổ phiếu.', en: 'Stock prices in thousand VND, not adjusted for dividends or splits.', zh: '股价单位为千越南盾，未按分红和拆股调整。' })}
          </p>
        )}
      </section>

      {/* 4. BREADTH & LIQUIDITY */}
      {stocks.length > 0 && (
        <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="stock-breadth-title">
          <h2 id="stock-breadth-title" className={h2}>
            <Activity className="w-4 h-4 text-[#2563EB]" />
            {tx({ vi: 'Độ rộng thị trường và thanh khoản', en: 'Market breadth and liquidity', zh: '市场宽度与流动性' })}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {(
              [
                ['HOSE', hose],
                ['HNX', hnx],
              ] as const
            ).map(([name, b]) => {
              const total = Math.max(1, b.up + b.down + b.flat);
              return (
                <div key={name} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{name}</span>
                    <span className="text-ink-500 tabular-nums">
                      {tx({ vi: 'Giá trị khớp', en: 'Matched value', zh: '成交额' })}: <strong className="text-ink-800 dark:text-paper-100">{formatMoneyMn(b.valueMn, lang)}</strong>
                    </span>
                  </div>
                  <div className="flex h-3 rounded-full overflow-hidden bg-paper-200 dark:bg-ink-800">
                    <span className="bg-fuchsia-500" style={{ width: `${(b.ceil / total) * 100}%` }} />
                    <span className="bg-emerald-500" style={{ width: `${((b.up - b.ceil) / total) * 100}%` }} />
                    <span className="bg-amber-400" style={{ width: `${(b.flat / total) * 100}%` }} />
                    <span className="bg-rose-500" style={{ width: `${((b.down - b.floor) / total) * 100}%` }} />
                    <span className="bg-cyan-500" style={{ width: `${(b.floor / total) * 100}%` }} />
                  </div>
                  <div className="grid grid-cols-5 text-center text-[11px] tabular-nums">
                    <span className="text-fuchsia-600">{tx({ vi: 'Trần', en: 'Ceil', zh: '涨停' })} {b.ceil}</span>
                    <span className="text-emerald-600">{tx({ vi: 'Tăng', en: 'Up', zh: '涨' })} {b.up}</span>
                    <span className="text-amber-600">{tx({ vi: 'Đứng', en: 'Flat', zh: '平' })} {b.flat}</span>
                    <span className="text-rose-600">{tx({ vi: 'Giảm', en: 'Down', zh: '跌' })} {b.down}</span>
                    <span className="text-cyan-600">{tx({ vi: 'Sàn', en: 'Floor', zh: '跌停' })} {b.floor}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. SECTOR HEATMAP */}
      {heat.length > 0 && (
        <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="stock-heat-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="stock-heat-title" className={h2}>
              <LayoutGrid className="w-4 h-4 text-[#2563EB]" />
              {tx({ vi: 'Bản đồ nhiệt theo ngành', en: 'Sector heatmap', zh: '行业热力图' })}
            </h2>
            <span className="text-[11px] text-ink-500">
              {tx({ vi: 'Ô càng to giá trị khớp càng lớn · bấm để xem biểu đồ', en: 'Bigger tile = more traded value · tap for chart', zh: '方块越大成交额越高 · 点击查看走势' })}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {(heatAll ? heat : heat.slice(0, 6)).map((g) => (
              <div key={g.sector} className="rounded-xl border border-paper-200 dark:border-ink-800 p-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] px-0.5">
                  <span className="font-bold text-ink-800 dark:text-paper-100">{sectorLabel(g.sector, lang)}</span>
                  <span className={`tabular-nums font-semibold ${TONE_CLASS[indexTone(g.pct)]}`}>{formatPct(g.pct, lang)}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {g.tiles.map((t) => {
                    const share = g.valueMn > 0 ? t.val / g.valueMn : 0;
                    return (
                      <button
                        key={t.s}
                        type="button"
                        onClick={() => pickSymbol(t.s)}
                        title={`${t.s} ${formatPrice(t.price, lang)} (${formatPct(t.pct, lang)})`}
                        className="rounded-md text-white text-center px-1 py-1.5 leading-tight hover:ring-2 hover:ring-white/70"
                        style={{ background: heatColor(t.pct), flexGrow: Math.max(1, Math.round(share * 20)), flexBasis: `${Math.max(18, Math.round(share * 100) - 2)}%` }}
                      >
                        <div className="text-[11px] font-bold">{t.s}</div>
                        <div className="text-[10px] tabular-nums opacity-95">{formatPct(t.pct, lang, 1)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {heat.length > 6 && (
            <button type="button" onClick={() => setHeatAll(!heatAll)} className="w-full py-2 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:border-[#2563EB]">
              {heatAll
                ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                : tx({ vi: `Xem tất cả ${heat.length} ngành`, en: `Show all ${heat.length} sectors`, zh: `显示全部 ${heat.length} 个行业` })}
            </button>
          )}
        </section>
      )}

      {/* 6. TOP MOVERS + 7. FOREIGN FLOW */}
      {stocks.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="stock-movers-title">
            <h2 id="stock-movers-title" className={h2}>
              <ArrowUpRight className="w-4 h-4 text-[#2563EB]" />
              {tx({ vi: 'Cổ phiếu nổi bật', en: 'Top movers', zh: '热门个股' })}
            </h2>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {MOVER_TABS.map((t) => (
                <button key={t.id} type="button" className={chip(moverKind === t.id)} onClick={() => setMoverKind(t.id)}>
                  {tx(t.label)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              {(['HOSE', 'HNX', 'ALL'] as const).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setMoverEx(ex)}
                  className={`px-2 py-0.5 rounded-md border font-semibold ${moverEx === ex ? 'border-[#2563EB] text-[#2563EB]' : 'border-paper-300 dark:border-ink-700 text-ink-500'}`}
                >
                  {ex === 'ALL' ? tx({ vi: 'Cả hai sàn', en: 'Both', zh: '全部' }) : ex}
                </button>
              ))}
            </div>
            <table className="w-full text-xs tabular-nums">
              <thead>
                <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-1.5 text-left">{tx({ vi: 'Mã', en: 'Ticker', zh: '代码' })}</th>
                  <th className="py-1.5 text-right">{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
                  <th className="py-1.5 text-right">+/−</th>
                  <th className="py-1.5 text-right">{moverKind === 'volume' ? tx({ vi: 'KL', en: 'Vol', zh: '量' }) : tx({ vi: 'GT', en: 'Value', zh: '额' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {movers.map((q) => (
                  <tr key={q.s} className="cursor-pointer hover:bg-paper-100 dark:hover:bg-ink-800/50" onClick={() => pickSymbol(q.s)}>
                    <td className="py-1.5 font-bold">
                      {q.s} <span className="text-[10px] font-normal text-ink-400">{q.ex}</span>
                    </td>
                    <td className={`py-1.5 text-right font-semibold ${TONE_CLASS[priceTone(q.p, q)]}`}>{formatPrice(q.p, lang)}</td>
                    <td className={`py-1.5 text-right ${TONE_CLASS[priceTone(q.p, q)]}`}>{formatPct(quotePct(q), lang)}</td>
                    <td className="py-1.5 text-right text-ink-600 dark:text-ink-300">{moverKind === 'volume' ? formatVolume(q.vol, lang) : formatMoneyMn(q.val, lang, false)}</td>
                  </tr>
                ))}
                {movers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-ink-400">
                      {tx({ vi: 'Chưa có mã phù hợp.', en: 'No matching stocks yet.', zh: '暂无符合条件的股票。' })}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {(moverKind === 'gainers' || moverKind === 'losers') && (
              <p className="text-[11px] text-ink-400">{tx({ vi: 'Chỉ tính mã khớp từ 1 tỷ đồng trở lên.', en: 'Only stocks with at least VND 1B traded.', zh: '仅统计成交额不低于 10 亿越南盾的股票。' })}</p>
            )}
          </section>

          <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="stock-foreign-title">
            <h2 id="stock-foreign-title" className={h2}>
              <Users className="w-4 h-4 text-[#2563EB]" />
              {tx({ vi: 'Giao dịch khối ngoại', en: 'Foreign investors', zh: '外资交易' })}
            </h2>
            <div className="grid grid-cols-3 gap-2 text-[11px] tabular-nums">
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
                <div className="text-ink-500">{tx({ vi: 'Mua', en: 'Bought', zh: '买入' })}</div>
                <div className="font-bold text-sm">{formatMoneyMn(foreign.buyMn, lang)}</div>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
                <div className="text-ink-500">{tx({ vi: 'Bán', en: 'Sold', zh: '卖出' })}</div>
                <div className="font-bold text-sm">{formatMoneyMn(foreign.sellMn, lang)}</div>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
                <div className="text-ink-500">{foreign.netMn >= 0 ? tx({ vi: 'Mua ròng', en: 'Net buy', zh: '净买入' }) : tx({ vi: 'Bán ròng', en: 'Net sell', zh: '净卖出' })}</div>
                <div className={`font-bold text-sm ${foreign.netMn >= 0 ? TONE_CLASS.up : TONE_CLASS.down}`}>{formatMoneyMn(Math.abs(foreign.netMn), lang)}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  [tx({ vi: 'Mua ròng nhiều nhất', en: 'Most net bought', zh: '净买入最多' }), foreign.topBuy, true],
                  [tx({ vi: 'Bán ròng nhiều nhất', en: 'Most net sold', zh: '净卖出最多' }), foreign.topSell, false],
                ] as const
              ).map(([title, list, isBuy]) => {
                const maxAbs = Math.max(1, ...list.map((x) => Math.abs(x.netMn)));
                return (
                  <div key={title} className="space-y-1">
                    <div className={`text-[11px] font-semibold ${isBuy ? 'text-emerald-600' : 'text-rose-600'}`}>{title}</div>
                    {list.map((x) => (
                      <button key={x.s} type="button" onClick={() => pickSymbol(x.s)} className="w-full text-left text-[11px] tabular-nums group">
                        <div className="flex justify-between">
                          <span className="font-bold group-hover:text-[#2563EB]">{x.s}</span>
                          <span>{formatMoneyMn(Math.abs(x.netMn), lang, false)}</span>
                        </div>
                        <div className="h-1 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                          <div className={isBuy ? 'bg-emerald-500 h-full' : 'bg-rose-500 h-full'} style={{ width: `${(Math.abs(x.netMn) / maxAbs) * 100}%` }} />
                        </div>
                      </button>
                    ))}
                    {list.length === 0 && <div className="text-[11px] text-ink-400">—</div>}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-ink-400">
              {tx({ vi: 'Đơn vị: tỷ đồng, khớp lệnh trên HOSE và HNX, chưa gồm thỏa thuận.', en: 'Unit: VND billion, order matching on HOSE and HNX, excluding put-through deals.', zh: '单位：亿越南盾，HOSE 与 HNX 撮合成交，不含大宗协议。' })}
            </p>
          </section>
        </div>
      )}

      {/* 8. PRICE BOARD */}
      {stocks.length > 0 && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="stock-board-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="stock-board-title" className={h2}>
              <Table2 className="w-4 h-4 text-[#2563EB]" />
              {tx({ vi: 'Bảng giá cổ phiếu', en: 'Stock price board', zh: '股票行情表' })}
            </h2>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={boardQuery}
                onChange={(e) => setBoardQuery(e.target.value)}
                placeholder={tx({ vi: 'Lọc theo mã', en: 'Filter by ticker', zh: '按代码筛选' })}
                aria-label={tx({ vi: 'Lọc bảng giá theo mã', en: 'Filter the board by ticker', zh: '按代码筛选行情表' })}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs uppercase placeholder:normal-case"
              />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {(['VN30', 'HOSE', 'HNX'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={chip(boardTab === t && !boardQuery)}
                onClick={() => {
                  setBoardTab(t);
                  setBoardQuery('');
                  setShowAll(false);
                }}
              >
                {t}
              </button>
            ))}
            <span className="text-[11px] text-ink-500 ml-1">{boardRows.length} {tx({ vi: 'mã', en: 'stocks', zh: '只' })}</span>
          </div>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[720px] text-xs tabular-nums">
              <thead>
                <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-2 px-2 text-left cursor-pointer" onClick={() => toggleSort('s')}>{tx({ vi: 'Mã', en: 'Ticker', zh: '代码' })}{sortIcon('s')}</th>
                  <th className="py-2 px-1 text-right text-amber-600">{tx({ vi: 'TC', en: 'Ref', zh: '参考' })}</th>
                  <th className="py-2 px-1 text-right text-fuchsia-600">{tx({ vi: 'Trần', en: 'Ceil', zh: '涨停' })}</th>
                  <th className="py-2 px-1 text-right text-cyan-600">{tx({ vi: 'Sàn', en: 'Floor', zh: '跌停' })}</th>
                  <th className="py-2 px-1 text-right cursor-pointer" onClick={() => toggleSort('p')}>{tx({ vi: 'Khớp', en: 'Last', zh: '成交' })}{sortIcon('p')}</th>
                  <th className="py-2 px-1 text-right cursor-pointer" onClick={() => toggleSort('pct')}>+/− (%){sortIcon('pct')}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: 'Cao', en: 'High', zh: '高' })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: 'Thấp', en: 'Low', zh: '低' })}</th>
                  <th className="py-2 px-1 text-right cursor-pointer" onClick={() => toggleSort('vol')}>{tx({ vi: 'Tổng KL', en: 'Volume', zh: '成交量' })}{sortIcon('vol')}</th>
                  <th className="py-2 px-1 text-right cursor-pointer" onClick={() => toggleSort('val')}>{tx({ vi: 'GT (tỷ)', en: 'Value (B)', zh: '成交额(亿)' })}{sortIcon('val')}</th>
                  <th className="py-2 px-2 text-right cursor-pointer" onClick={() => toggleSort('fnet')}>{tx({ vi: 'NN ròng', en: 'Foreign net', zh: '外资净额' })}{sortIcon('fnet')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {visibleRows.map((q) => {
                  const tone = priceTone(q.p, q);
                  const net = q.fb - q.fs;
                  return (
                    <tr key={q.s} className="cursor-pointer hover:bg-paper-100 dark:hover:bg-ink-800/50" onClick={() => pickSymbol(q.s)}>
                      <td className={`py-1.5 px-2 font-bold ${TONE_CLASS[tone]}`}>
                        {q.s}
                        {boardQuery && <span className="ml-1 text-[10px] font-normal text-ink-400">{q.ex}</span>}
                      </td>
                      <td className="py-1.5 px-1 text-right text-amber-600">{formatPrice(q.r, lang)}</td>
                      <td className="py-1.5 px-1 text-right text-fuchsia-600">{formatPrice(q.c, lang)}</td>
                      <td className="py-1.5 px-1 text-right text-cyan-600">{formatPrice(q.f, lang)}</td>
                      <td className={`py-1.5 px-1 text-right font-bold ${TONE_CLASS[tone]}`}>{formatPrice(q.p, lang)}</td>
                      <td className="py-1.5 px-1 text-right">
                        <SignedPrice q={q} lang={lang} />
                      </td>
                      <td className={`py-1.5 px-1 text-right ${TONE_CLASS[priceTone(q.h, q)]}`}>{formatPrice(q.h, lang)}</td>
                      <td className={`py-1.5 px-1 text-right ${TONE_CLASS[priceTone(q.l, q)]}`}>{formatPrice(q.l, lang)}</td>
                      <td className="py-1.5 px-1 text-right">{formatVolume(q.vol, lang)}</td>
                      <td className="py-1.5 px-1 text-right">{q.val > 0 ? formatMoneyMn(q.val, lang, false) : '—'}</td>
                      <td className={`py-1.5 px-2 text-right ${Math.abs(net) < 0.05 ? 'text-ink-400' : net > 0 ? TONE_CLASS.up : TONE_CLASS.down}`}>
                        {Math.abs(net) < 0.05 ? '—' : `${net > 0 ? '+' : '−'}${formatMoneyMn(Math.abs(net), lang, false)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {boardRows.length > BOARD_PREVIEW && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="w-full py-2 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:border-[#2563EB]">
              {showAll
                ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                : tx({ vi: `Xem tất cả ${boardRows.length} mã`, en: `Show all ${boardRows.length} stocks`, zh: `显示全部 ${boardRows.length} 只` })}
            </button>
          )}
          <p className="text-[11px] text-ink-400">
            {tx({
              vi: 'Giá theo nghìn đồng. Màu: tím trần, xanh lam sàn, xanh lá tăng, đỏ giảm, vàng tham chiếu. Bấm vào một mã để xem biểu đồ.',
              en: 'Prices in thousand VND. Colours: purple ceiling, cyan floor, green up, red down, yellow reference. Tap a row for its chart.',
              zh: '价格单位为千越南盾。颜色：紫色涨停、青色跌停、绿色上涨、红色下跌、黄色参考价。点击一行查看走势。',
            })}
          </p>
        </section>
      )}

      {/* 9. TRADE CALCULATOR */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="stock-calc-title">
        <h2 id="stock-calc-title" className={h2}>
          <Calculator className="w-4 h-4 text-[#2563EB]" />
          {tx({ vi: 'Máy tính lãi lỗ sau phí và thuế', en: 'Profit calculator after fees and tax', zh: '扣除费用与税后的盈亏计算器' })}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {(
            [
              [tx({ vi: 'Giá mua (đồng)', en: 'Buy price (VND)', zh: '买入价（越南盾）' }), calcBuy, setCalcBuy, 50],
              [tx({ vi: 'Giá bán (đồng)', en: 'Sell price (VND)', zh: '卖出价（越南盾）' }), calcSell, setCalcSell, 50],
              [tx({ vi: 'Số cổ phiếu', en: 'Shares', zh: '股数' }), calcShares, setCalcShares, 100],
              [tx({ vi: 'Phí môi giới (%)', en: 'Broker fee (%)', zh: '佣金（%）' }), calcFee, setCalcFee, 0.01],
            ] as [string, number, (v: number) => void, number][]
          ).map(([label, value, set, step]) => (
            <label key={label} className="space-y-1">
              <span className="text-ink-500 font-semibold">{label}</span>
              <input
                type="number"
                min={0}
                step={step}
                value={value}
                onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 tabular-nums"
              />
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
            <div className="text-ink-500">{tx({ vi: 'Vốn bỏ ra (gồm phí)', en: 'Total cost (with fee)', zh: '总成本（含佣金）' })}</div>
            <div className="font-bold text-sm">{formatVnd(trade.totalCost, lang)}</div>
          </div>
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
            <div className="text-ink-500">{tx({ vi: 'Phí + thuế bán', en: 'Sell fee + tax', zh: '卖出佣金与税' })}</div>
            <div className="font-bold text-sm">{formatVnd(trade.sellFee + trade.tax, lang)}</div>
          </div>
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
            <div className="text-ink-500">{tx({ vi: 'Lãi/lỗ ròng', en: 'Net profit', zh: '净盈亏' })}</div>
            <div className={`font-bold text-sm ${trade.profit >= 0 ? TONE_CLASS.up : TONE_CLASS.down}`}>
              {formatSigned(trade.profit, lang, 0)} ({formatPct(trade.profitPct, lang)})
            </div>
          </div>
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 px-2.5 py-2">
            <div className="text-ink-500">{tx({ vi: 'Giá hòa vốn', en: 'Break-even price', zh: '保本价' })}</div>
            <div className="font-bold text-sm">{formatVnd(trade.breakEven, lang)}</div>
          </div>
        </div>
        <p className="text-[11px] text-ink-400">
          {tx({
            vi: 'Thuế thu nhập cá nhân 0,1% tính trên giá trị bán. Phí môi giới mặc định 0,15% mỗi chiều, chỉnh theo công ty chứng khoán của bạn.',
            en: 'Personal income tax of 0.1% applies to the sale value. The default broker fee is 0.15% per side; set your own broker’s rate.',
            zh: '个人所得税按卖出金额的 0.1% 计算。默认佣金为单边 0.15%，可按所用券商调整。',
          })}
        </p>
      </section>

      {/* 10. WORLD MARKETS */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="stock-world-title">
        <h2 id="stock-world-title" className={h2}>
          <Globe2 className="w-4 h-4 text-[#2563EB]" />
          {tx({ vi: 'Tham chiếu quốc tế: S&P 500', en: 'Global reference: S&P 500', zh: '国际参考：标普 500' })}
        </h2>
        <iframe
          title="TradingView S&P 500"
          src={`https://s.tradingview.com/widgetembed/?symbol=FOREXCOM%3ASPXUSD&interval=D&theme=light&style=3&locale=${tx({ vi: 'vi_VN', en: 'en', zh: 'zh_CN' })}`}
          className="w-full h-[340px] rounded-xl border border-paper-200 dark:border-ink-800"
          loading="lazy"
        />
      </section>

      {/* 11. FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="stock-faq-title">
        <h2 id="stock-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về chứng khoán', en: 'Stock market FAQ', zh: '股市常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-[#2563EB] text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3">
          {tx({
            vi: 'Nguồn: bảng giá và lịch sử từ VPS, dự phòng DNSE; S&P 500 từ TradingView. Dữ liệu có thể trễ vài giây đến vài phút so với sàn. Nội dung phục vụ học tập và nghiên cứu, không phải khuyến nghị mua bán chứng khoán.',
            en: 'Sources: price board and history from VPS with DNSE as fallback; S&P 500 from TradingView. Data may lag the exchange by seconds to minutes. Content is for learning and research, not a recommendation to buy or sell securities.',
            zh: '来源：行情与历史数据来自 VPS，DNSE 备用；标普 500 来自 TradingView。数据可能较交易所延迟数秒至数分钟。内容用于学习与研究，不构成买卖证券的建议。',
          })}
        </p>
      </section>
    </div>
  );
};

