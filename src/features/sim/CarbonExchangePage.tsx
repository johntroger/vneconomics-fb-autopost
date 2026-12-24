import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Coins, ExternalLink, Info, Leaf, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPointsState, hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  DAILY_EXCHANGE_PROFIT_CAP_VNE,
  VNE_PEG_VND,
  cancelLimitOrder,
  closeExchangePosition,
  getCarbonRetirementStats,
  getCarbonRetirements,
  getExchangeHistory,
  getExchangeLimitOrders,
  getExchangePositions,
  getTodayExchangeProfitVne,
  placeExchangeOrder,
  processAutomatedTriggers,
  retireCarbonPosition,
  updateExchangePositionTpSl,
  type SimExchangePosition,
} from './simExchangeService.ts';
import { computeAccountSummary, formatVne } from './crypto/cryptoTerminalModel.ts';
import { CryptoPortfolio } from './crypto/CryptoPortfolio.tsx';
import { TradeReport } from './report/TradeReport.tsx';
import {
  CARBON_INSTRUMENTS,
  allQuotes,
  dealerBook,
  feedById,
  formatDate,
  formatNative,
  formatVnd,
  fxVnd,
  instrumentOf,
  isLegacySymbol,
  isTradable,
  locOf,
  pick,
  sessionOf,
  type CarbonBook,
  type CarbonLang,
  type CarbonRange,
} from './carbon/carbonSimModel.ts';
import { FAQ } from './carbon/carbonSimContent.ts';
import { useCarbonFeed } from './carbon/useCarbonFeed.ts';
import { CarbonBoard, CarbonPriceMap, KindBadge } from './carbon/CarbonBoard.tsx';
import { CarbonChartPanel } from './carbon/CarbonChartPanel.tsx';
import { CarbonBookPanel, CarbonOrderTicket, type CarbonOrderSubmit } from './carbon/CarbonOrderTicket.tsx';
import { CarbonRetirePanel } from './carbon/CarbonRetirePanel.tsx';
import { CarbonCompliance } from './carbon/CarbonCompliance.tsx';
import { CarbonCbam } from './carbon/CarbonCbam.tsx';
import { CarbonLearn } from './carbon/CarbonLearn.tsx';
import { vnTimeLabel } from './commodity/CommodityContractCard.tsx';

const SELECTED_KEY = 'vne_sim_carbon_selected_v2';

function readSelected(): string {
  try {
    const s = localStorage.getItem(SELECTED_KEY);
    if (s && instrumentOf(s)) return s;
  } catch {
    // ignore
  }
  return 'CO2:VN25';
}

const SECTIONS = [
  { id: 'giao-dich', label: { vi: 'Giao dịch', en: 'Trade', zh: '交易' } },
  { id: 'khu-tin-chi', label: { vi: 'Khử tín chỉ', en: 'Retire', zh: '注销' } },
  { id: 'nha-may', label: { vi: 'Nhà máy tuân thủ', en: 'Plant compliance', zh: '工厂履约' } },
  { id: 'cbam', label: { vi: 'Máy tính CBAM', en: 'CBAM calculator', zh: 'CBAM 计算器' } },
  { id: 'kien-thuc', label: { vi: 'Kiến thức', en: 'Learn', zh: '知识' } },
];

export const CarbonExchangePage: React.FC = () => {
  const { lang: rawLang } = useTranslation();
  const lang: CarbonLang = rawLang === 'zh' ? 'zh' : rawLang === 'en' ? 'en' : 'vi';

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'VNEconomics Carbon Credit Exchange Simulator',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: 'https://vneconomics.com/mo-phong/san-tin-chi-carbon/',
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
    title: tx({
      vi: 'Sàn Tín chỉ Carbon Mô phỏng: hạn ngạch VN2025, giá EU ETS thật, máy tính CBAM | VNEconomics',
      en: 'Carbon Credit Exchange Simulator: Vietnam VN2025, live EU ETS price, CBAM calculator | VNEconomics',
      zh: '碳信用模拟交易所：越南 VN2025、欧盟 EUA 实时碳价、CBAM 计算器 | VNEconomics',
    }),
    description: tx({
      vi: 'Luyện giao dịch carbon bằng VNE Points: hạn ngạch VN2025 trên sàn HNX, giá hạn ngạch châu Âu (EUA) thật, giá carbon Anh, California, Trung Quốc và tín chỉ tự nguyện (ARR, REDD+, CORSIA, biochar); mô phỏng nhà máy nhiệt điện, thép, xi măng tuân thủ hạn ngạch, tính chi phí CBAM khi xuất khẩu sang EU và thực hành khử tín chỉ.',
      en: 'Practise carbon trading with VNE Points: Vietnam’s VN2025 allowance on HNX, the live EU allowance price, UK, California and China carbon prices and voluntary credits (ARR, REDD+, CORSIA, biochar); simulate quota compliance for a Vietnamese power, steel or cement plant, estimate CBAM costs on EU exports and practise retiring credits.',
      zh: '用 VNE 积分练习碳交易：越南河内证券交易所 VN2025 配额、欧盟 EUA 实时价、英国、加州、中国碳价及自愿市场信用（ARR、REDD+、CORSIA、生物炭）；模拟越南火电、钢铁、水泥企业配额履约，计算出口欧盟的 CBAM 成本，并练习注销碳信用。',
    }),
    canonicalPath: '/mo-phong/san-tin-chi-carbon/',
    jsonLd,
  });

  const [selected, setSelected] = useState(readSelected);
  const [range, setRange] = useState<CarbonRange>('1y');
  const [picked, setPicked] = useState<{ price: number; nonce: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [positions, setPositions] = useState(() => getExchangePositions('carbon'));
  const [limits, setLimits] = useState(() => getExchangeLimitOrders('carbon'));
  const [history, setHistory] = useState(() => getExchangeHistory('carbon'));
  const [todayProfit, setTodayProfit] = useState(() => getTodayExchangeProfitVne());
  const [retiredStats, setRetiredStats] = useState(() => getCarbonRetirementStats());
  const [records, setRecords] = useState(() => getCarbonRetirements());
  const [signedIn, setSignedIn] = useState(() => hasRegisteredAccount());

  const syncAll = useCallback(() => {
    setPoints(getPointsState().totalPoints);
    setPositions(getExchangePositions('carbon'));
    setLimits(getExchangeLimitOrders('carbon'));
    setHistory(getExchangeHistory('carbon'));
    setTodayProfit(getTodayExchangeProfitVne());
    setRetiredStats(getCarbonRetirementStats());
    setRecords(getCarbonRetirements());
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
    const t = setTimeout(() => setNotice(null), 9000);
    return () => clearTimeout(t);
  }, [notice]);

  const feed = useCarbonFeed();
  const feedQuotes = useMemo(() => feedById(feed.data), [feed.data]);
  const fx = useMemo(() => fxVnd(feedQuotes), [feedQuotes]);
  const quotes = useMemo(() => allQuotes(feedQuotes, fx), [feedQuotes, fx]);
  const minuteKey = Math.floor(nowMs / 60000);
  const now = useMemo(() => new Date(minuteKey * 60000), [minuteKey]);

  const tradable = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const c of CARBON_INSTRUMENTS) out[c.symbol] = isTradable(c, quotes[c.symbol], now, feed.fresh);
    return out;
  }, [quotes, now, feed.fresh]);

  const priceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of CARBON_INSTRUMENTS) if (quotes[c.symbol]?.vne > 0) map[c.symbol] = quotes[c.symbol].vne;
    return map;
  }, [quotes]);

  const bookFor = useCallback(
    (symbol: string): CarbonBook | null => {
      const c = instrumentOf(symbol);
      const q = quotes[symbol];
      return c && q && q.vne > 0 ? dealerBook(c, q.vne, `${symbol}-${minuteKey}`) : null;
    },
    [quotes, minuteKey],
  );

  // Limits, TP/SL and liquidation only run on live prices while their exchange is open.
  useEffect(() => {
    const live: Record<string, number> = {};
    for (const c of CARBON_INSTRUMENTS) if (c.kind !== 'reference' && tradable[c.symbol]) live[c.symbol] = priceMap[c.symbol];
    if (Object.keys(live).length === 0) return;
    const msg = processAutomatedTriggers('carbon', live);
    if (msg) {
      setNotice({ ok: true, msg });
      syncAll();
    }
  }, [priceMap, tradable, syncAll]);

  const c = instrumentOf(selected) || CARBON_INSTRUMENTS[0];
  const q = quotes[c.symbol];
  const book = bookFor(c.symbol);
  const session = sessionOf(c, now);

  const limitLocked = limits.reduce((s, o) => s + o.marginVne, 0);
  const account = computeAccountSummary(points, positions, limitLocked, priceMap);
  const capPct = Math.min(100, Math.max(0, (todayProfit / DAILY_EXCHANGE_PROFIT_CAP_VNE) * 100));
  const legacyCount = positions.filter((p) => isLegacySymbol(p.symbol)).length + limits.filter((o) => isLegacySymbol(o.symbol)).length;

  const blockedReason = (symbol: string): string | undefined => {
    if (tradable[symbol]) return undefined;
    const inst = instrumentOf(symbol);
    const s = inst ? sessionOf(inst, now) : null;
    if (s && !s.open) {
      return tx({
        vi: `Sàn ${inst?.code === 'EUA' ? 'London' : 'New York'} đang nghỉ, mở lại ${vnTimeLabel(s.nextChange, lang)} (giờ VN). Lệnh giới hạn vẫn đặt được.`,
        en: `The ${inst?.code === 'EUA' ? 'London' : 'New York'} market is closed and reopens ${vnTimeLabel(s.nextChange, lang)} (Vietnam time). Limit orders can still be placed.`,
        zh: `${inst?.code === 'EUA' ? '伦敦' : '纽约'}市场休市，将于越南时间${vnTimeLabel(s.nextChange, lang)}开市。仍可挂限价单。`,
      });
    }
    return tx({ vi: 'Đang chờ giá mới (giá hiện có đã cũ hoặc chưa tải xong). Lệnh giới hạn vẫn đặt được.', en: 'Waiting for a fresh price (the current one is old or still loading). Limit orders can still be placed.', zh: '正在等待最新价格（当前价格已过时或尚未加载）。仍可挂限价单。' });
  };

  const submitOrder = (o: CarbonOrderSubmit) => {
    if (o.orderType === 'market' && !tradable[c.symbol]) {
      setNotice({ ok: false, msg: blockedReason(c.symbol) || '' });
      return;
    }
    const res = placeExchangeOrder({
      marketKind: 'carbon',
      symbol: c.symbol,
      pairLabel: `${c.code}/VNE`,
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

  /** Sell a long at the bid, buy back a short at the ask; old board positions at entry. */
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
    for (const p of getExchangePositions('carbon')) {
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
        vi: `Đã đóng ${done} vị thế${skipped ? `; ${skipped} vị thế phải chờ sàn mở cửa` : ''}.`,
        en: `Closed ${done} positions${skipped ? `; ${skipped} must wait for the market to open` : ''}.`,
        zh: `已平仓 ${done} 个仓位${skipped ? `；${skipped} 个须等待开市` : ''}。`,
      }),
    });
    syncAll();
  };

  const retire = (p: SimExchangePosition, beneficiary: string, purpose: string) => {
    const res = retireCarbonPosition(p.id, { beneficiary, purpose });
    setNotice({ ok: res.ok, msg: res.message });
    syncAll();
  };

  const loc = locOf(lang);
  const live = feed.fresh;
  const eua = quotes['CO2:EUA'];
  const krbn = feedQuotes.KRBN;
  const chg = q?.changePct ?? 0;
  const vn25Vnd = quotes['CO2:VN25']?.vnd ?? 130000;
  const reddVnd = quotes['CO2:REDD']?.vnd ?? 92000;
  const updated = q?.time ? new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(q.time * 1000)) : '—';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-5 space-y-4">
      {/* Header + account */}
      <section className="rounded-2xl bg-gradient-to-r from-[#052E16] via-[#15803D] to-[#10B981] text-white p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${live ? 'bg-emerald-500/20 border-emerald-300/30 text-emerald-50' : 'bg-amber-500/20 border-amber-300/30 text-amber-100'}`}>
              <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'}`} />
              {live ? tx({ vi: 'GIÁ EU ETS THẬT · MỖI PHÚT', en: 'LIVE EU ETS · EVERY MINUTE', zh: '欧盟碳价实时 · 每分钟' }) : feed.loading ? tx({ vi: 'ĐANG TẢI GIÁ', en: 'LOADING PRICES', zh: '正在加载价格' }) : tx({ vi: 'ẢNH CHỤP GIÁ', en: 'PRICE SNAPSHOT', zh: '价格快照' })}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-50 text-[11px] font-bold">1 VNE = {VNE_PEG_VND.toLocaleString(loc)} {tx({ vi: 'đồng', en: 'VND', zh: '越南盾' })}</span>
            {eua && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-50 text-[11px] font-bold tabular-nums">
                EUA €{eua.native.toLocaleString(loc, { maximumFractionDigits: 2 })} ({eua.changePct >= 0 ? '+' : ''}
                {eua.changePct.toLocaleString(loc, { maximumFractionDigits: 2 })}%)
              </span>
            )}
            {krbn && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-50 text-[11px] font-bold tabular-nums" title={tx({ vi: 'Quỹ KraneShares Global Carbon (KRBN)', en: 'KraneShares Global Carbon ETF (KRBN)', zh: 'KraneShares 全球碳 ETF（KRBN）' })}>
                KRBN ${krbn.price.toLocaleString(loc, { maximumFractionDigits: 2 })} ({krbn.prev > 0 ? `${krbn.price >= krbn.prev ? '+' : ''}${(((krbn.price - krbn.prev) / krbn.prev) * 100).toLocaleString(loc, { maximumFractionDigits: 2 })}%` : '—'})
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">{tx({ vi: 'Sàn Giao dịch Tín chỉ Carbon Mô phỏng', en: 'Carbon Credit Exchange Simulator', zh: '碳信用模拟交易所' })}</h1>
          <p className="text-xs text-emerald-50/90 max-w-3xl">
            {tx({
              vi: 'Hạn ngạch Việt Nam VN2025 (sàn HNX khai trương 29/06/2026), giá EU ETS thật, giá carbon Anh, California, Trung Quốc và tín chỉ tự nguyện, quy đổi sang đồng theo tỷ giá thật. Thực hành tuân thủ hạn ngạch cho nhà máy, tính chi phí CBAM và khử tín chỉ cho dự án Yêu Trồng Cây.',
              en: 'Vietnam’s VN2025 allowance (HNX exchange opened 29 Jun 2026), the live EU ETS price, UK, California and China carbon prices and voluntary credits, converted to VND at live FX. Practise plant compliance, estimate CBAM costs and retire credits for the Yeu Trong Cay project.',
              zh: '越南 VN2025 配额（HNX 平台于 2026 年 6 月 29 日启动）、欧盟碳价实时行情、英国、加州、中国碳价及自愿信用，按实时汇率折算越南盾。练习工厂配额履约、估算 CBAM 成本，并为 Yeu Trong Cay 项目注销信用。',
            })}
          </p>
          <nav className="flex flex-wrap gap-1.5 pt-1" aria-label={tx({ vi: 'Mục trên trang', en: 'On this page', zh: '页面目录' })}>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">
                {pick(s.label, lang)}
              </a>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4 gap-2 shrink-0 text-left">
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-emerald-50/80">{tx({ vi: 'Số dư khả dụng', en: 'Available', zh: '可用余额' })}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1">
              <Coins className="w-4 h-4" /> {formatVne(points, lang, 0)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-emerald-50/80">{tx({ vi: 'Tài sản ròng', en: 'Equity', zh: '账户净值' })}</div>
            <div className="text-lg font-extrabold tabular-nums">{formatVne(account.equityVne, lang, 0)}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-emerald-50/80">{tx({ vi: 'Lời/lỗ tạm tính', en: 'Unrealised PnL', zh: '未实现盈亏' })}</div>
            <div className={`text-lg font-extrabold tabular-nums ${account.unrealizedVne >= 0 ? 'text-emerald-200' : 'text-rose-200'}`}>
              {account.unrealizedVne >= 0 ? '+' : ''}
              {formatVne(account.unrealizedVne, lang, 2)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[10px] text-emerald-50/80">{tx({ vi: 'Đã khử', en: 'Retired', zh: '已注销' })}</div>
            <div className="text-lg font-extrabold tabular-nums inline-flex items-center gap-1">
              <Leaf className="w-4 h-4 text-emerald-200" />
              {retiredStats.totalTonsRetired.toLocaleString(loc, { maximumFractionDigits: 2 })} t
            </div>
            <div className="mt-1 h-1 rounded-full bg-white/15 overflow-hidden" title={tx({ vi: 'Lãi hôm nay so với trần ngày', en: 'Today’s profit vs daily cap', zh: '今日盈利占每日上限' })}>
              <div className="h-full bg-emerald-300" style={{ width: `${capPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      {!signedIn && (
        <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200">
          {tx({ vi: 'Bạn có thể xem bảng giá, dùng mô phỏng nhà máy và máy tính CBAM ngay. Để đặt lệnh và khử tín chỉ bằng VNE Points, hãy đăng nhập hoặc đăng ký tài khoản miễn phí (nút tài khoản trên thanh menu).', en: 'You can browse prices and use the plant simulator and CBAM calculator right away. To trade and retire credits with VNE Points, sign in or register a free account (account button in the menu bar).', zh: '您可以立即浏览价格、使用工厂模拟和 CBAM 计算器。如需用 VNE 积分交易和注销信用，请登录或免费注册（菜单栏中的账户按钮）。' })}
        </div>
      )}

      {legacyCount > 0 && (
        <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-800 dark:text-sky-200 flex gap-1.5">
          <Info className="w-4 h-4 shrink-0" />
          {tx({
            vi: `Bạn còn ${legacyCount} lệnh từ phiên bản cũ của sàn (VNE-TREE/VNE, EU-ETS/VNE… khi đó giá là số ngẫu nhiên). Vị thế cũ đóng đúng bằng giá vào để hoàn ký quỹ, hoặc khử được nếu là lệnh Mua 1x; lệnh chờ cũ chỉ hủy được.`,
            en: `You still have ${legacyCount} orders from the old board (VNE-TREE/VNE, EU-ETS/VNE… used random prices then). Old positions close at their entry price to refund the margin, or can be retired if they are 1x Buys; old pending orders can only be cancelled.`,
            zh: `您还有 ${legacyCount} 笔旧版订单（当时 VNE-TREE/VNE、EU-ETS/VNE 等为随机价格）。旧仓位按开仓价平仓退还保证金，若为 1 倍买入也可注销；旧挂单只能取消。`,
          })}
        </div>
      )}

      <div id="giao-dich" className="scroll-mt-20 space-y-4">
        <CarbonBoard lang={lang} quotes={quotes} tradable={tradable} selected={c.symbol} onSelect={setSelected} />

        {/* Selected instrument */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full grid place-items-center text-[9px] font-extrabold text-white shrink-0" style={{ background: c.color }}>
              CO2
            </span>
            <div className="min-w-0">
              <div className="text-base font-extrabold">{c.code}</div>
              <div className="text-[11px] text-ink-500 truncate">{pick(c.market, lang)}</div>
            </div>
          </div>
          <div>
            <div className={`text-xl font-extrabold ${chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : ''}`}>{q ? formatNative(q.native, c.currency, lang) : '—'}</div>
            <div className="text-[11px] text-ink-500">{q ? `${c.currency !== 'VND' ? `${formatVnd(q.vnd, lang)} · ` : ''}${q.vne.toLocaleString(loc, { maximumFractionDigits: 2 })} VNE / tCO2e` : ''}</div>
          </div>
          {q?.fromFeed && (
            <>
              {[
                [tx({ vi: 'Thay đổi', en: 'Change', zh: '涨跌' }), `${chg > 0 ? '+' : ''}${chg.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`],
                [tx({ vi: 'Cao / thấp', en: 'High / low', zh: '最高 / 最低' }), `${formatNative(q.highNative, c.currency, lang)} / ${formatNative(q.lowNative, c.currency, lang)}`],
                [tx({ vi: 'Giá lúc (giờ VN)', en: 'Price time (VN)', zh: '价格时间（越南）' }), updated],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-[10px] text-ink-500">{k}</div>
                  <div className="font-bold">{v}</div>
                </div>
              ))}
            </>
          )}
          {!q?.fromFeed && c.group !== 'project' && (
            <div>
              <div className="text-[10px] text-ink-500">{tx({ vi: 'Ngày của giá', en: 'Price date', zh: '价格日期' })}</div>
              <div className="font-bold">{formatDate(c.refAsOf, lang)}</div>
            </div>
          )}
          {session && (
            <div>
              <div className="text-[10px] text-ink-500">{session.open ? tx({ vi: 'Sàn đóng cửa lúc', en: 'Closes', zh: '收盘时间' }) : tx({ vi: 'Sàn mở lại', en: 'Reopens', zh: '开市时间' })}</div>
              <div className="font-bold">{vnTimeLabel(session.nextChange, lang)}</div>
            </div>
          )}
          <span className="ml-auto inline-flex items-center gap-2">
            <KindBadge c={c} q={q} tradable={Boolean(tradable[c.symbol])} />
            {c.group !== 'project' && (
              <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-[11px] text-[#146EBE] hover:underline">
                <ExternalLink className="w-3 h-3" /> {tx({ vi: 'Nguồn', en: 'Source', zh: '来源' })}
              </a>
            )}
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

        {/* Terminal: chart | ticket | book */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-2 xl:col-span-6">
            <CarbonChartPanel lang={lang} c={c} q={q} range={range} onRange={setRange} />
          </div>
          <div className="xl:col-span-3">
            {book ? (
              <CarbonOrderTicket lang={lang} c={c} book={book} balanceVne={points} picked={picked} marketBlockedReason={blockedReason(c.symbol)} onSubmit={submitOrder} />
            ) : (
              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 text-xs text-ink-500 text-center">{tx({ vi: 'Đang tải giá…', en: 'Loading price…', zh: '正在加载价格…' })}</div>
            )}
          </div>
          <div className="xl:col-span-3">{book && <CarbonBookPanel lang={lang} c={c} book={book} onPick={(price) => setPicked({ price, nonce: Date.now() })} />}</div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <div className="xl:col-span-7 space-y-4">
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
              csvName="vneconomics-san-tin-chi-carbon"
            />
            <TradeReport kind="carbon" history={history} positions={positions} marks={priceMap} />
          </div>
          <div className="xl:col-span-5">
            <CarbonPriceMap lang={lang} quotes={quotes} eurVnd={fx.EUR} />
          </div>
        </div>
      </div>

      <div id="khu-tin-chi" className="scroll-mt-20">
        <CarbonRetirePanel lang={lang} positions={positions} records={records} stats={retiredStats} onRetire={retire} />
      </div>

      <div id="nha-may" className="scroll-mt-20">
        <CarbonCompliance lang={lang} vn25Vnd={vn25Vnd} euaVnd={eua?.vnd ?? 0} offsetDefaultVnd={reddVnd} />
      </div>

      <div id="cbam" className="scroll-mt-20">
        <CarbonCbam lang={lang} euaEur={eua?.native ?? 0} eurVnd={fx.EUR} vn25Vnd={vn25Vnd} />
      </div>

      <div id="kien-thuc" className="scroll-mt-20">
        <CarbonLearn lang={lang} />
      </div>

      <p className="text-[10px] text-ink-500 text-center">
        {tx({
          vi: 'Dữ liệu: Yahoo Finance (SparkChange EUA ETC, KraneShares KCCA/KRBN, tỷ giá; cập nhật mỗi phút), HNX, UK ETS Authority, Ủy ban châu Âu, Sylvera, Fastmarkets, Nasdaq/Puro.earth. Sàn mô phỏng phục vụ học tập, không phải lời khuyên đầu tư; giai đoạn thí điểm cá nhân chưa được giao dịch trên sàn carbon HNX.',
          en: 'Data: Yahoo Finance (SparkChange EUA ETC, KraneShares KCCA/KRBN, FX; refreshed every minute), HNX, UK ETS Authority, European Commission, Sylvera, Fastmarkets, Nasdaq/Puro.earth. For learning only, not investment advice; individuals cannot trade on the HNX carbon exchange during the pilot.',
          zh: '数据：Yahoo Finance（SparkChange EUA ETC、KraneShares KCCA/KRBN、汇率；每分钟更新）、HNX、英国碳市场管理局、欧盟委员会、Sylvera、Fastmarkets、纳斯达克/Puro.earth。仅供学习，不构成投资建议；试点期间个人不能在 HNX 碳交易平台交易。',
        })}
      </p>
    </div>
  );
};
