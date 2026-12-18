import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calculator,
  Info,
  Landmark,
  LineChart,
  Scale,
  Search,
  ShieldCheck,
  Table2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { BankRateItem, MarketBundle } from '../marketFeedService.ts';
import { LoanDecisionSimulator } from '../LoanDecisionSimulator.tsx';
import { RatesLineChart, RatesRankBars } from './RatesCharts.tsx';
import type { RatesFaqItem } from './ratesContent.ts';
import { fetchRatesHistory } from './ratesService.ts';
import {
  type BankGroupFilter,
  type RateChannel,
  type RatesHistory,
  type RatesLang,
  type SbvRates,
  type TermKey,
  CAP_SHORT_TERM,
  DEPOSIT_INSURANCE_VND,
  SBV_POLICY_DEFAULTS,
  TERMS,
  TERM_MONTHS,
  bankKey,
  compareDeposit,
  countAtCap,
  depositInterest,
  effectiveAnnualYield,
  filterBanks,
  formatHistoryDate,
  formatPoints,
  formatRatePct,
  formatVnd,
  formatVndShort,
  hasOnline,
  heatLevel,
  historySeries,
  onlineBonus,
  rankBanks,
  rateOf,
  realRate,
  rolloverBalance,
  seriesChange,
  sortBanks,
  termLabel,
  termStats,
  yieldCurve,
} from './ratesModel.ts';

interface Props {
  bundle: MarketBundle;
  lang: RatesLang;
  faq: RatesFaqItem[];
  sbv: SbvRates | null;
  channel: RateChannel;
  onChannel: (c: RateChannel) => void;
  selectedBank: string;
  onSelectBank: (bank: string) => void;
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#059669] text-white border-[#059669]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#059669]'
  }`;
const COLORS = { avg: '#059669', big4: '#146EBE', max: '#F59E0B', bank: '#DB2777', ib: '#7C3AED' };
const AMOUNT_PRESETS = [50_000_000, 100_000_000, 500_000_000, 1_000_000_000];
const HISTORY_RANGES = [30, 90, 180, 365] as const;
const RANK_PREVIEW = 10;
const MOBILE_TERMS: TermKey[] = ['m6', 'm12', 'm24'];

function groupLabel(g: BankGroupFilter): string {
  if (g === 'big4') return tx({ vi: 'Big4 quốc doanh', en: 'Big4 state-owned', zh: 'Big4 国有' });
  if (g === 'private') return tx({ vi: 'Cổ phần', en: 'Joint-stock', zh: '股份制' });
  return tx({ vi: 'Tất cả', en: 'All', zh: '全部' });
}

function SectionTitle({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
        <Icon className="w-5 h-5 text-[#059669]" />
        {children}
      </h2>
      {sub ? <p className="text-xs text-ink-500">{sub}</p> : null}
    </div>
  );
}

export const RatesSection: React.FC<Props> = ({ bundle, lang, faq, sbv, channel, onChannel, selectedBank, onSelectBank }) => {
  const banks: BankRateItem[] = bundle.rates.banks || [];
  const live = bundle.rates.live !== false;
  const anyOnline = banks.some(hasOnline);
  const cpiSeries = bundle.macro?.indicators?.cpiInflation?.latest;
  const wbCpi = typeof cpiSeries?.value === 'number' && cpiSeries.value > 0 ? cpiSeries.value : 3.3;

  const s12 = useMemo(() => termStats(banks, 'm12', channel), [banks, channel]);
  const s6 = useMemo(() => termStats(banks, 'm6', channel), [banks, channel]);
  const ibOn = sbv?.interbank.find((r) => r.term === 'on');
  const refinancing = sbv?.policy.find((p) => p.id === 'refinancing')?.rate || 4.5;

  // Ranking
  const [rankTerm, setRankTerm] = useState<TermKey>('m12');
  const [rankGroup, setRankGroup] = useState<BankGroupFilter>('all');
  const [rankAll, setRankAll] = useState(false);
  const ranked = useMemo(() => rankBanks(filterBanks(banks, rankGroup), rankTerm, channel), [banks, rankGroup, rankTerm, channel]);
  const rankStats = useMemo(() => termStats(banks, rankTerm, channel), [banks, rankTerm, channel]);
  const capCount = countAtCap(banks, rankTerm, channel);

  // Calculator
  const [amount, setAmount] = useState(100_000_000);
  const [calcTerm, setCalcTerm] = useState<TermKey>('m12');
  const [cpi, setCpi] = useState<number | null>(null);
  const [rollYears, setRollYears] = useState(3);
  const inflation = cpi ?? wbCpi;
  const calcRows = useMemo(() => compareDeposit(banks, amount, calcTerm, channel), [banks, amount, calcTerm, channel]);
  const calcBank = banks.find((b) => b.bank === selectedBank) || calcRows[0]?.bank || banks[0];
  const calcRate = calcBank ? rateOf(calcBank, calcTerm, channel) : 0;
  const calcMonths = TERM_MONTHS[calcTerm];
  const calcInterest = depositInterest(amount, calcRate, calcMonths);
  const calcBig4 = termStats(banks, calcTerm, channel).big4Avg;
  const calcReal = realRate(effectiveAnnualYield(calcRate, calcMonths), inflation);
  const rollBal = rolloverBalance(amount, calcRate, calcMonths, rollYears);

  // Full table
  const [tableGroup, setTableGroup] = useState<BankGroupFilter>('all');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<TermKey | 'bank'>('m12');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  // Phones show the three most-used terms unless the reader asks for all seven
  const [allTermsMobile, setAllTermsMobile] = useState(false);
  const termCell = (t: TermKey) => (allTermsMobile || MOBILE_TERMS.includes(t) ? '' : 'hidden sm:table-cell');
  const tableRows = useMemo(
    () => sortBanks(filterBanks(banks, tableGroup, query), sortKey, sortDir, channel),
    [banks, tableGroup, query, sortKey, sortDir, channel],
  );
  const colRange = useMemo(() => {
    const out = {} as Record<TermKey, { min: number; max: number; star: boolean }>;
    for (const t of TERMS) {
      const s = termStats(banks, t, channel);
      // A star is only useful when one to three banks lead (not when ten sit at the 4.75% ceiling)
      out[t] = { min: s.min, max: s.max, star: s.best.length <= 3 };
    }
    return out;
  }, [banks, channel]);
  const toggleSort = (k: TermKey | 'bank') => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir(k === 'bank' ? 'asc' : 'desc');
    }
  };

  // Yield curve
  const curve = useMemo(() => yieldCurve(banks, channel), [banks, channel]);
  const curveBank = banks.find((b) => b.bank === selectedBank);

  // History
  const [histDays, setHistDays] = useState<(typeof HISTORY_RANGES)[number]>(90);
  const [histTerm, setHistTerm] = useState<'m6' | 'm12'>('m12');
  const [history, setHistory] = useState<RatesHistory | null>(null);
  const selKey = curveBank ? bankKey(curveBank) : '';
  useEffect(() => {
    let alive = true;
    void fetchRatesHistory(histDays, selKey).then((h) => {
      if (alive) setHistory(h);
    });
    return () => {
      alive = false;
    };
  }, [histDays, selKey]);
  const histPoints = history?.points || [];
  const histAvg = historySeries(histPoints, channel, histTerm, 'avg');
  const histChange = seriesChange(histAvg);
  const bankIdx = (histTerm === 'm6' ? 0 : 1) + (channel === 'online' ? 2 : 0);

  if (!banks.length) {
    return <div className={`${card} p-6 text-sm text-ink-500`}>{tx({ vi: 'Đang tải bảng lãi suất…', en: 'Loading bank rates…', zh: '正在加载利率…' })}</div>;
  }

  const channelLabel = channel === 'online' ? tx({ vi: 'Gửi online', en: 'Online', zh: '线上' }) : tx({ vi: 'Tại quầy', en: 'At counter', zh: '柜台' });
  const updated = bundle.rates.sourceDate || '';
  const selectBank = (b: BankRateItem) => onSelectBank(b.bank);

  return (
    <div className="space-y-6">
      {/* 0. Controls + freshness */}
      <div className={`${card} p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
        <div className="text-[11px] text-ink-500 leading-relaxed">
          <span className="font-semibold text-ink-700 dark:text-paper-200">
            {tx({ vi: `${banks.length} ngân hàng`, en: `${banks.length} banks`, zh: `${banks.length} 家银行` })}
          </span>
          {updated ? ` · ${tx({ vi: 'cập nhật', en: 'updated', zh: '更新于' })} ${updated}` : ''}
          {' · '}
          {bundle.rates.sourceUrl ? (
            <a href={bundle.rates.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline decoration-dotted hover:text-[#059669]">
              {tx({ vi: 'nguồn: bảng so sánh của Techcombank', en: 'source: Techcombank comparison table', zh: '来源：Techcombank 比较表' })}
            </a>
          ) : (
            bundle.rates.source
          )}
        </div>
        {anyOnline && (
          <div className="inline-flex self-start sm:self-auto rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold" role="group" aria-label={tx({ vi: 'Kênh gửi', en: 'Channel', zh: '渠道' })}>
            {(['counter', 'online'] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={channel === c}
                onClick={() => onChannel(c)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${channel === c ? 'bg-[#059669] text-white shadow-sm' : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'}`}
              >
                {c === 'online' ? tx({ vi: 'Gửi online', en: 'Online', zh: '线上' }) : tx({ vi: 'Tại quầy', en: 'At counter', zh: '柜台' })}
              </button>
            ))}
          </div>
        )}
      </div>
      {!live && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          {tx({
            vi: 'Nguồn lãi suất tạm thời không phản hồi, bảng dưới đây là bản gần nhất đã lưu. Hãy đối chiếu với website ngân hàng trước khi gửi tiền.',
            en: 'The rate source is not responding; showing the last saved table. Check the bank website before depositing.',
            zh: '利率来源暂时无响应，下表为最近保存的版本。存款前请核对银行官网。',
          })}
        </div>
      )}

      {/* 1. Headline figures */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3" aria-label={tx({ vi: 'Số liệu chính', en: 'Key figures', zh: '主要数据' })}>
        <div className={`${card} p-4 space-y-1 border-emerald-300/70 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20`}>
          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{tx({ vi: 'Cao nhất kỳ hạn 12 tháng', en: 'Best 12-month rate', zh: '12 个月最高' })}</div>
          <div className="text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRatePct(s12.max, lang)}</div>
          <div className="text-[11px] text-ink-600 dark:text-ink-300 truncate">{s12.best.map((b) => b.bank).join(', ')} · {channelLabel}</div>
        </div>
        <div className={`${card} p-4 space-y-1`}>
          <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Bình quân 12 tháng', en: '12-month average', zh: '12 个月平均' })}</div>
          <div className="text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRatePct(s12.avg, lang)}</div>
          <div className="text-[11px] text-ink-600 dark:text-ink-300">
            Big4 <strong className="text-[#146EBE]">{formatRatePct(s12.big4Avg, lang)}</strong> · {tx({ vi: 'cổ phần', en: 'private', zh: '股份制' })} <strong>{formatRatePct(s12.privateAvg, lang)}</strong>
          </div>
        </div>
        <div className={`${card} p-4 space-y-1`}>
          <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Cao nhất kỳ hạn 6 tháng', en: 'Best 6-month rate', zh: '6 个月最高' })}</div>
          <div className="text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRatePct(s6.max, lang)}</div>
          <div className="text-[11px] text-ink-600 dark:text-ink-300 truncate">{s6.best.map((b) => b.bank).join(', ')}</div>
        </div>
        <div className={`${card} p-4 space-y-1`}>
          <div className="text-[11px] font-semibold text-ink-500">
            {ibOn ? tx({ vi: 'Liên ngân hàng qua đêm', en: 'Interbank overnight', zh: '银行间隔夜' }) : tx({ vi: 'Lãi suất tái cấp vốn', en: 'Refinancing rate', zh: '再贷款利率' })}
          </div>
          <div className="text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRatePct(ibOn?.rate || refinancing, lang)}</div>
          <div className="text-[11px] text-ink-600 dark:text-ink-300">
            {ibOn ? `NHNN · ${sbv?.interbankDate || ''}` : 'NHNN · 1123/QĐ-NHNN'}
          </div>
        </div>
      </section>

      {/* 2. Ranking by term */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="rates-rank-title">
        <SectionTitle
          icon={Trophy}
          id="rates-rank-title"
          sub={tx({
            vi: `Xếp hạng ${ranked.length} ngân hàng theo lãi suất ${termLabel(rankTerm, lang)} (${channelLabel.toLowerCase()}). Vạch xanh dương là bình quân Big4. Bấm vào ngân hàng để đưa vào máy tính và bộ mô phỏng vay.`,
            en: `${ranked.length} banks ranked by ${termLabel(rankTerm, lang)} rate (${channelLabel.toLowerCase()}). The blue line is the Big4 average. Click a bank to use it in the calculator and loan simulator.`,
            zh: `按 ${termLabel(rankTerm, lang)} 利率（${channelLabel}）排名 ${ranked.length} 家银行。蓝线为 Big4 平均。点击银行可同步到计算器和贷款模拟器。`,
          })}
        >
          {tx({ vi: 'Ngân hàng lãi suất cao nhất theo kỳ hạn', en: 'Highest rates by term', zh: '各期限最高利率银行' })}
        </SectionTitle>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {TERMS.map((t) => (
              <button key={t} type="button" className={chip(rankTerm === t)} onClick={() => setRankTerm(t)}>
                {termLabel(t, lang, true)}
              </button>
            ))}
          </div>
          <select
            value={rankGroup}
            onChange={(e) => setRankGroup(e.target.value as BankGroupFilter)}
            className="ml-auto text-xs rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 px-2 py-1.5"
            aria-label={tx({ vi: 'Nhóm ngân hàng', en: 'Bank group', zh: '银行类别' })}
          >
            {(['all', 'big4', 'private'] as const).map((g) => (
              <option key={g} value={g}>{groupLabel(g)}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 py-2">
            <div className="text-ink-500">{tx({ vi: 'Cao nhất', en: 'Highest', zh: '最高' })}</div>
            <div className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">{formatRatePct(rankStats.max, lang)}</div>
          </div>
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 py-2">
            <div className="text-ink-500">{tx({ vi: 'Bình quân', en: 'Average', zh: '平均' })}</div>
            <div className="font-bold tabular-nums">{formatRatePct(rankStats.avg, lang)}</div>
          </div>
          <div className="rounded-lg bg-paper-100 dark:bg-ink-950 py-2">
            <div className="text-ink-500">{tx({ vi: 'Thấp nhất', en: 'Lowest', zh: '最低' })}</div>
            <div className="font-bold tabular-nums text-ink-600 dark:text-ink-300">{formatRatePct(rankStats.min, lang)}</div>
          </div>
        </div>
        <RatesRankBars
          lang={lang}
          rows={(rankAll ? ranked : ranked.slice(0, RANK_PREVIEW)).map((r) => {
            const bonus = channel === 'online' ? onlineBonus(r.bank, rankTerm) : 0;
            return {
              id: r.bank.bank,
              label: r.bank.bank,
              sub: r.bank.group === 'Big4' ? 'Big4' : undefined,
              value: r.rate,
              highlight: r.rank === 1,
              badge: bonus > 0 ? `+${bonus.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} online` : undefined,
            };
          })}
          marker={rankStats.big4Avg > 0 ? { value: rankStats.big4Avg, label: `Big4 ${formatRatePct(rankStats.big4Avg, lang)}` } : undefined}
          selectedId={selectedBank}
          onSelect={(id) => onSelectBank(id)}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          {ranked.length > RANK_PREVIEW && (
            <button type="button" onClick={() => setRankAll((v) => !v)} className="text-xs font-semibold text-[#059669] hover:underline">
              {rankAll
                ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                : tx({ vi: `Xem đủ ${ranked.length} ngân hàng`, en: `Show all ${ranked.length} banks`, zh: `查看全部 ${ranked.length} 家` })}
            </button>
          )}
          {capCount > 0 && (
            <p className="text-[11px] text-ink-500 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              {tx({
                vi: `${capCount} ngân hàng đang trả đúng trần ${formatRatePct(CAP_SHORT_TERM, lang)} của NHNN cho kỳ hạn dưới 6 tháng.`,
                en: `${capCount} banks pay exactly the SBV ceiling of ${formatRatePct(CAP_SHORT_TERM, lang)} for terms under 6 months.`,
                zh: `${capCount} 家银行按国家银行 6 个月以下上限 ${formatRatePct(CAP_SHORT_TERM, lang)} 付息。`,
              })}
            </p>
          )}
        </div>
      </section>

      {/* 3. Savings calculator */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="rates-calc-title">
        <SectionTitle
          icon={Calculator}
          id="rates-calc-title"
          sub={tx({
            vi: 'Lãi đơn trả cuối kỳ như cách ngân hàng tính, so sánh ngay với mọi ngân hàng cho cùng số tiền.',
            en: 'Simple interest paid at maturity, as banks calculate it, compared across every bank for the same amount.',
            zh: '按银行到期单利计息，并与所有银行同额比较。',
          })}
        >
          {tx({ vi: 'Máy tính lãi tiết kiệm', en: 'Savings interest calculator', zh: '存款利息计算器' })}
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3 text-xs">
            <label className="block">
              <span className="font-semibold block mb-1">{tx({ vi: 'Số tiền gửi (đồng)', en: 'Deposit amount (VND)', zh: '存款金额（越南盾）' })}</span>
              <input
                type="text"
                inputMode="numeric"
                value={amount ? amount.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') : ''}
                onChange={(e) => setAmount(Math.min(1e13, Number(e.target.value.replace(/[^\d]/g, '')) || 0))}
                className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm font-bold tabular-nums"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AMOUNT_PRESETS.map((v) => (
                <button key={v} type="button" className={chip(amount === v)} onClick={() => setAmount(v)}>
                  {formatVndShort(v, lang)}
                </button>
              ))}
            </div>
            <div>
              <span className="font-semibold block mb-1">{tx({ vi: 'Kỳ hạn', en: 'Term', zh: '期限' })}</span>
              <div className="flex flex-wrap gap-1.5">
                {TERMS.map((t) => (
                  <button key={t} type="button" className={chip(calcTerm === t)} onClick={() => setCalcTerm(t)}>
                    {termLabel(t, lang, true)}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="font-semibold block mb-1">{tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}</span>
              <select
                value={calcBank?.bank || ''}
                onChange={(e) => onSelectBank(e.target.value)}
                className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm"
              >
                {calcRows.map((r) => (
                  <option key={r.bank.bank} value={r.bank.bank}>
                    {r.bank.bank} · {formatRatePct(r.rate, lang)}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold block mb-1">{tx({ vi: 'Lạm phát (%/năm)', en: 'Inflation (%/yr)', zh: '通胀率（%/年）' })}</span>
                <input
                  type="number"
                  step={0.1}
                  min={0}
                  max={30}
                  value={Number(inflation.toFixed(2))}
                  onChange={(e) => setCpi(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                  className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm tabular-nums"
                />
                <span className="text-[10px] text-ink-400">{cpi === null && cpiSeries?.year ? `CPI ${cpiSeries.year} · World Bank` : ''}</span>
              </label>
              <label className="block">
                <span className="font-semibold block mb-1">{tx({ vi: 'Tái tục trong', en: 'Roll over for', zh: '续存' })}</span>
                <select value={rollYears} onChange={(e) => setRollYears(Number(e.target.value))} className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm">
                  {[1, 2, 3, 5, 10].map((y) => (
                    <option key={y} value={y}>{tx({ vi: `${y} năm`, en: `${y} yr`, zh: `${y} 年` })}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 space-y-1">
              <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                {calcBank?.bank} · {termLabel(calcTerm, lang)} · {formatRatePct(calcRate, lang)}/{tx({ vi: 'năm', en: 'yr', zh: '年' })}
              </div>
              <div className="text-[11px] text-ink-500">{tx({ vi: 'Tiền lãi cuối kỳ', en: 'Interest at maturity', zh: '到期利息' })}</div>
              <div className="text-3xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">+{formatVnd(calcInterest, lang)}</div>
              <div className="text-xs text-ink-600 dark:text-ink-300 tabular-nums">
                {tx({ vi: 'Nhận về', en: 'You receive', zh: '到期本息' })} <strong>{formatVnd(amount + calcInterest, lang)}</strong> ·{' '}
                {tx({ vi: 'bình quân', en: 'about', zh: '月均' })} <strong>{formatVnd(calcInterest / calcMonths, lang)}</strong>/{tx({ vi: 'tháng', en: 'month', zh: '月' })}
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-3">
                <dt className="text-ink-500">{tx({ vi: 'Hơn gửi Big4', en: 'vs Big4 average', zh: '比 Big4 多' })}</dt>
                <dd className={`font-bold tabular-nums ${calcInterest - depositInterest(amount, calcBig4, calcMonths) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {calcBig4 > 0 ? `${calcInterest - depositInterest(amount, calcBig4, calcMonths) >= 0 ? '+' : ''}${formatVnd(calcInterest - depositInterest(amount, calcBig4, calcMonths), lang)}` : '—'}
                </dd>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-3">
                <dt className="text-ink-500">{tx({ vi: 'Lãi suất thực (trừ lạm phát)', en: 'Real yield (after inflation)', zh: '实际收益率' })}</dt>
                <dd className={`font-bold tabular-nums ${calcReal >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{calcReal >= 0 ? '+' : ''}{calcReal.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</dd>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-3 col-span-2">
                <dt className="text-ink-500">
                  {tx({
                    vi: `Tái tục ${rollYears} năm (gốc + lãi gửi tiếp, giữ lãi suất này)`,
                    en: `Rolled over for ${rollYears} yr (interest reinvested at this rate)`,
                    zh: `续存 ${rollYears} 年（本息续存，利率不变）`,
                  })}
                </dt>
                <dd className="font-bold tabular-nums">
                  {formatVnd(rollBal, lang)} <span className="font-normal text-emerald-600">(+{formatVnd(rollBal - amount, lang)})</span>
                </dd>
              </div>
            </dl>
            {amount > DEPOSIT_INSURANCE_VND && (
              <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {tx({
                  vi: `Bảo hiểm tiền gửi chi trả tối đa ${formatVndShort(DEPOSIT_INSURANCE_VND, lang)} mỗi người tại mỗi ngân hàng. Với số tiền lớn, có thể chia ra nhiều ngân hàng.`,
                  en: `Deposit insurance pays up to ${formatVndShort(DEPOSIT_INSURANCE_VND, lang)} per person per bank. For large sums consider splitting across banks.`,
                  zh: `存款保险每人每家银行最高赔付 ${formatVndShort(DEPOSIT_INSURANCE_VND, lang)}。大额资金可分散存入多家银行。`,
                })}
              </p>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <caption className="text-left text-[11px] text-ink-500 pb-2">
              {tx({
                vi: `5 ngân hàng trả nhiều lãi nhất cho ${formatVndShort(amount, lang)} gửi ${termLabel(calcTerm, lang)}`,
                en: `Top 5 banks for ${formatVndShort(amount, lang)} over ${termLabel(calcTerm, lang)}`,
                zh: `${formatVndShort(amount, lang)} 存 ${termLabel(calcTerm, lang)} 利息最高的 5 家银行`,
              })}
            </caption>
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                <th className="py-1.5 text-left">{tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Lãi suất', en: 'Rate', zh: '利率' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Tiền lãi', en: 'Interest', zh: '利息' })}</th>
                <th className="py-1.5 text-right hidden sm:table-cell">{tx({ vi: 'Hơn Big4', en: 'vs Big4', zh: '比 Big4' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {calcRows.slice(0, 5).map((r) => (
                <tr key={r.bank.bank} className="cursor-pointer hover:bg-paper-100 dark:hover:bg-ink-800/50" onClick={() => selectBank(r.bank)}>
                  <td className="py-1.5 font-semibold">{r.bank.bank}</td>
                  <td className="py-1.5 text-right">{formatRatePct(r.rate, lang)}</td>
                  <td className="py-1.5 text-right font-bold text-emerald-700 dark:text-emerald-400">{formatVnd(r.interest, lang)}</td>
                  <td className="py-1.5 text-right hidden sm:table-cell text-ink-500">{r.extraVsBig4 > 0 ? `+${formatVnd(r.extraVsBig4, lang)}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Full comparison table */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="rates-table-title">
        <SectionTitle
          icon={Table2}
          id="rates-table-title"
          sub={tx({
            vi: 'Bấm tiêu đề cột để sắp xếp. Ô càng đậm lãi càng cao trong cột; ★ là cao nhất. Đơn vị: %/năm, lãi cuối kỳ.',
            en: 'Click a column header to sort. Darker cells pay more within the column; ★ marks the highest. Unit: %/yr, paid at maturity.',
            zh: '点击列标题排序。颜色越深利率越高，★ 为该列最高。单位：%/年，到期付息。',
          })}
        >
          {tx({ vi: `Bảng lãi suất tiết kiệm ${banks.length} ngân hàng`, en: `Deposit rates at ${banks.length} banks`, zh: `${banks.length} 家银行存款利率表` })}
          <span className="text-xs font-sans font-semibold text-ink-500">({channelLabel})</span>
        </SectionTitle>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 min-w-[10rem] max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: 'Tìm ngân hàng…', en: 'Find a bank…', zh: '搜索银行…' })}
              className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 pl-8 pr-3 py-1.5 text-xs"
            />
          </label>
          <div className="flex gap-1.5">
            {(['all', 'big4', 'private'] as const).map((g) => (
              <button key={g} type="button" className={chip(tableGroup === g)} onClick={() => setTableGroup(g)}>
                {groupLabel(g)}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setAllTermsMobile((v) => !v)} className="sm:hidden text-xs font-semibold text-[#059669] underline decoration-dotted">
            {allTermsMobile
              ? tx({ vi: 'Chỉ 6T, 12T, 24T', en: 'Only 6M, 12M, 24M', zh: '仅 6、12、24 个月' })
              : tx({ vi: 'Xem đủ 7 kỳ hạn', en: 'Show all 7 terms', zh: '显示全部 7 个期限' })}
          </button>
        </div>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className={`w-full text-xs tabular-nums ${allTermsMobile ? 'min-w-[640px]' : 'sm:min-w-[640px]'}`}>
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                <th className="sticky left-0 z-10 bg-paper-50 dark:bg-ink-900 py-2 pl-4 sm:pl-0 pr-2 text-left">
                  <button type="button" onClick={() => toggleSort('bank')} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900 dark:hover:text-white">
                    {tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}
                    {sortKey === 'bank' ? (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </button>
                </th>
                {TERMS.map((t) => (
                  <th key={t} className={`py-2 px-1 text-right ${termCell(t)}`}>
                    <button
                      type="button"
                      onClick={() => toggleSort(t)}
                      aria-sort={sortKey === t ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                      className={`inline-flex items-center gap-0.5 font-semibold hover:text-ink-900 dark:hover:text-white ${sortKey === t ? 'text-[#059669]' : ''}`}
                    >
                      {termLabel(t, lang, true)}
                      {sortKey === t ? (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : null}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {tableRows.map((b) => {
                const isSel = b.bank === selectedBank;
                return (
                  <tr key={b.bank} onClick={() => selectBank(b)} className={`cursor-pointer ${isSel ? 'bg-emerald-50/80 dark:bg-emerald-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-800/50'}`}>
                    <th scope="row" className={`sticky left-0 z-10 py-2 pl-4 sm:pl-0 pr-2 text-left font-bold whitespace-nowrap max-w-[9.5rem] sm:max-w-none truncate ${isSel ? 'bg-emerald-50 dark:bg-emerald-950' : 'bg-paper-50 dark:bg-ink-900'}`}>
                      {b.bank}
                      {b.group === 'Big4' && <span className="ml-1 text-[9px] px-1 py-0.5 rounded bg-[#146EBE]/10 text-[#146EBE] font-bold align-middle">Big4</span>}
                    </th>
                    {TERMS.map((t) => {
                      const v = rateOf(b, t, channel);
                      const rng = colRange[t];
                      const lvl = heatLevel(v, rng.min, rng.max);
                      const top = v > 0 && v === rng.max && rng.star;
                      const atCap = TERM_MONTHS[t] < 6 && Math.abs(v - CAP_SHORT_TERM) < 0.001;
                      return (
                        <td
                          key={t}
                          className={`py-2 px-1 text-right ${termCell(t)} ${top ? 'font-bold text-emerald-800 dark:text-emerald-300' : ''} ${sortKey === t ? 'font-semibold' : ''}`}
                          style={v > 0 ? { backgroundColor: `rgba(5,150,105,${(0.04 + lvl * 0.26).toFixed(3)})` } : undefined}
                          title={atCap ? tx({ vi: 'Bằng trần lãi suất NHNN', en: 'At the SBV ceiling', zh: '等于国家银行上限' }) : undefined}
                        >
                          {v > 0 ? `${top ? '★ ' : ''}${v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300">
                <th className="sticky left-0 bg-paper-50 dark:bg-ink-900 py-2 pl-4 sm:pl-0 pr-2 text-left font-semibold">{tx({ vi: 'Bình quân', en: 'Average', zh: '平均' })}</th>
                {curve.map((c) => (
                  <td key={c.term} className={`py-2 px-1 text-right font-semibold ${termCell(c.term)}`}>{c.avg > 0 ? c.avg.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}</td>
                ))}
              </tr>
              <tr className="text-[#146EBE]">
                <th className="sticky left-0 bg-paper-50 dark:bg-ink-900 py-1 pl-4 sm:pl-0 pr-2 text-left font-semibold">Big4</th>
                {curve.map((c) => (
                  <td key={c.term} className={`py-1 px-1 text-right font-semibold ${termCell(c.term)}`}>{c.big4 > 0 ? c.big4.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}</td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
        {tableRows.length === 0 && <p className="text-xs text-ink-500">{tx({ vi: 'Không tìm thấy ngân hàng phù hợp.', en: 'No matching bank.', zh: '没有匹配的银行。' })}</p>}
      </section>

      {/* 5. Yield curve */}
      <section className={`${card} p-4 sm:p-6 space-y-3`} aria-labelledby="rates-curve-title">
        <SectionTitle
          icon={TrendingUp}
          id="rates-curve-title"
          sub={tx({
            vi: 'Lãi suất bình quân theo kỳ hạn. Đường dốc lên nghĩa là gửi càng lâu lãi càng cao; đoạn dưới 6 tháng bị trần 4,75% giữ phẳng.',
            en: 'Average rate by term. An upward slope means longer deposits pay more; terms under 6 months are held flat by the 4.75% ceiling.',
            zh: '按期限的平均利率。曲线向上表示期限越长利率越高；6 个月以下受 4.75% 上限压平。',
          })}
        >
          {tx({ vi: 'Đường cong lãi suất tiền gửi', en: 'Deposit yield curve', zh: '存款收益率曲线' })}
        </SectionTitle>
        <RatesLineChart
          lang={lang}
          ariaLabel={tx({ vi: 'Đường cong lãi suất tiền gửi theo kỳ hạn', en: 'Deposit yield curve by term', zh: '按期限的存款收益率曲线' })}
          labels={curve.map((c) => termLabel(c.term, lang, true))}
          refs={[{ value: CAP_SHORT_TERM, label: tx({ vi: 'Trần <6T', en: 'Cap <6M', zh: '<6个月上限' }), color: '#E11D48' }]}
          series={[
            { name: tx({ vi: 'Cao nhất', en: 'Highest', zh: '最高' }), color: COLORS.max, values: curve.map((c) => c.max), dashed: true, dots: true },
            { name: tx({ vi: 'Bình quân', en: 'Average', zh: '平均' }), color: COLORS.avg, values: curve.map((c) => c.avg), dots: true },
            { name: 'Big4', color: COLORS.big4, values: curve.map((c) => c.big4), dots: true },
            ...(curveBank && !curve.every((c) => rateOf(curveBank, c.term, channel) === 0)
              ? [{ name: curveBank.bank, color: COLORS.bank, values: curve.map((c) => rateOf(curveBank, c.term, channel) || null), dots: true }]
              : []),
          ]}
        />
        <Legend
          items={[
            { color: COLORS.max, label: tx({ vi: 'Cao nhất', en: 'Highest', zh: '最高' }), dashed: true },
            { color: COLORS.avg, label: tx({ vi: 'Bình quân', en: 'Average', zh: '平均' }) },
            { color: COLORS.big4, label: 'Big4' },
            ...(curveBank ? [{ color: COLORS.bank, label: curveBank.bank }] : []),
          ]}
        />
      </section>

      {/* 6. History */}
      <section className={`${card} p-4 sm:p-6 space-y-3`} aria-labelledby="rates-history-title">
        <SectionTitle
          icon={LineChart}
          id="rates-history-title"
          sub={
            histChange !== null
              ? tx({
                  vi: `Bình quân ${termLabel(histTerm, lang)} thay đổi ${formatPoints(histChange, lang)} trong ${histAvg.length} ngày có dữ liệu.`,
                  en: `The ${termLabel(histTerm, lang)} average moved ${formatPoints(histChange, lang)} over ${histAvg.length} days of data.`,
                  zh: `${termLabel(histTerm, lang)} 平均利率在 ${histAvg.length} 天内变动 ${formatPoints(histChange, lang)}。`,
                })
              : tx({
                  vi: 'VNEconomics lưu ảnh chụp bảng lãi suất mỗi ngày để vẽ diễn biến.',
                  en: 'VNEconomics saves a snapshot of the rate table every day to chart the trend.',
                  zh: 'VNEconomics 每天保存利率表快照以绘制走势。',
                })
          }
        >
          {tx({ vi: 'Diễn biến lãi suất huy động', en: 'Deposit rate trend', zh: '存款利率走势' })}
        </SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {(['m6', 'm12'] as const).map((t) => (
            <button key={t} type="button" className={chip(histTerm === t)} onClick={() => setHistTerm(t)}>
              {termLabel(t, lang)}
            </button>
          ))}
          <span className="w-px bg-paper-300 dark:bg-ink-700 mx-1" />
          {HISTORY_RANGES.map((d) => (
            <button key={d} type="button" className={chip(histDays === d)} onClick={() => setHistDays(d)}>
              {d < 365 ? tx({ vi: `${d} ngày`, en: `${d}D`, zh: `${d} 天` }) : tx({ vi: '1 năm', en: '1Y', zh: '1 年' })}
            </button>
          ))}
        </div>
        {histAvg.length >= 2 ? (
          <>
            <RatesLineChart
              lang={lang}
              ariaLabel={tx({ vi: 'Diễn biến lãi suất huy động theo ngày', en: 'Daily deposit rate trend', zh: '每日存款利率走势' })}
              labels={histPoints.map((p) => formatHistoryDate(p.date, lang))}
              series={[
                { name: tx({ vi: 'Cao nhất', en: 'Highest', zh: '最高' }), color: COLORS.max, values: histPoints.map((p) => p[channel === 'online' ? 'o' : 'c']?.max?.[histTerm] ?? null), dashed: true },
                { name: tx({ vi: 'Bình quân', en: 'Average', zh: '平均' }), color: COLORS.avg, values: histPoints.map((p) => p[channel === 'online' ? 'o' : 'c']?.avg?.[histTerm] ?? null) },
                { name: 'Big4', color: COLORS.big4, values: histPoints.map((p) => p[channel === 'online' ? 'o' : 'c']?.big4?.[histTerm] ?? null) },
                ...(curveBank && histPoints.some((p) => p.bank) ? [{ name: curveBank.bank, color: COLORS.bank, values: histPoints.map((p) => p.bank?.[bankIdx] || null) }] : []),
                ...(histPoints.some((p) => p.ibOn) ? [{ name: tx({ vi: 'Liên NH qua đêm', en: 'Interbank O/N', zh: '银行间隔夜' }), color: COLORS.ib, values: histPoints.map((p) => p.ibOn ?? null), dashed: true }] : []),
              ]}
            />
            <Legend
              items={[
                { color: COLORS.max, label: tx({ vi: 'Cao nhất', en: 'Highest', zh: '最高' }), dashed: true },
                { color: COLORS.avg, label: tx({ vi: 'Bình quân', en: 'Average', zh: '平均' }) },
                { color: COLORS.big4, label: 'Big4' },
                ...(curveBank ? [{ color: COLORS.bank, label: curveBank.bank }] : []),
                ...(histPoints.some((p) => p.ibOn) ? [{ color: COLORS.ib, label: tx({ vi: 'Liên NH qua đêm', en: 'Interbank O/N', zh: '银行间隔夜' }), dashed: true }] : []),
              ]}
            />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-4 text-xs text-ink-500 space-y-1">
            <p>
              {tx({
                vi: `Biểu đồ đang tích lũy dữ liệu${history?.firstDate ? ` từ ngày ${formatHistoryDate(history.firstDate, lang, true)}` : ''}. Đường diễn biến sẽ hiện khi có từ 2 ngày trở lên.`,
                en: `The chart is collecting data${history?.firstDate ? ` since ${formatHistoryDate(history.firstDate, lang, true)}` : ''}. The trend line appears once there are at least 2 days.`,
                zh: `图表正在积累数据${history?.firstDate ? `（自 ${formatHistoryDate(history.firstDate, lang, true)} 起）` : ''}，满 2 天后显示走势。`,
              })}
            </p>
            <p>
              {tx({ vi: 'Hôm nay', en: 'Today', zh: '今天' })}: {tx({ vi: 'bình quân', en: 'average', zh: '平均' })} {termLabel(histTerm, lang)}{' '}
              <strong>{formatRatePct(termStats(banks, histTerm, channel).avg, lang)}</strong>, Big4 <strong>{formatRatePct(termStats(banks, histTerm, channel).big4Avg, lang)}</strong>.
            </p>
          </div>
        )}
      </section>

      {/* 7. SBV policy + interbank */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="rates-sbv-title">
        <SectionTitle
          icon={Landmark}
          id="rates-sbv-title"
          sub={tx({
            vi: 'Lãi suất do Ngân hàng Nhà nước quy định và lãi suất các ngân hàng cho nhau vay, yếu tố dẫn dắt lãi suất tiết kiệm.',
            en: 'Rates set by the State Bank of Vietnam and the rates banks charge each other, which lead deposit rates.',
            zh: '国家银行规定的利率及银行间拆借利率，是存款利率的先行指标。',
          })}
        >
          {tx({ vi: 'Lãi suất điều hành & liên ngân hàng', en: 'Policy & interbank rates', zh: '政策利率与银行间利率' })}
        </SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <caption className="text-left text-[11px] font-semibold text-ink-600 dark:text-ink-300 pb-2">{tx({ vi: 'Lãi suất NHNN quy định', en: 'SBV-set rates', zh: '国家银行规定利率' })}</caption>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {(sbv?.policy?.length ? sbv.policy : SBV_POLICY_DEFAULTS).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-2">
                      <div className="font-semibold text-ink-800 dark:text-paper-200">{policyName(p.id, p.name)}</div>
                      {p.decision ? <div className="text-[10px] text-ink-400">{p.decision}</div> : null}
                    </td>
                    <td className="py-2 text-right font-bold tabular-nums">{formatRatePct(p.rate, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto">
            {sbv?.interbank?.length ? (
              <table className="w-full text-xs tabular-nums">
                <caption className="text-left text-[11px] font-semibold text-ink-600 dark:text-ink-300 pb-2">
                  {tx({ vi: 'Lãi suất bình quân liên ngân hàng', en: 'Average interbank rates', zh: '银行间平均利率' })}
                  {sbv.interbankDate ? ` · ${sbv.interbankDate}` : ''}
                </caption>
                <thead>
                  <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                    <th className="py-1.5 text-left">{tx({ vi: 'Kỳ hạn', en: 'Term', zh: '期限' })}</th>
                    <th className="py-1.5 text-right">%/{tx({ vi: 'năm', en: 'yr', zh: '年' })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: 'Doanh số (tỷ đ)', en: 'Volume (bn VND)', zh: '成交额（十亿越南盾）' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {sbv.interbank.map((r) => (
                    <tr key={r.term}>
                      <td className="py-1.5">{interbankLabel(r.term, r.label)}</td>
                      <td className="py-1.5 text-right font-bold">{formatRatePct(r.rate, lang)}</td>
                      <td className="py-1.5 text-right text-ink-500">{r.volumeBn !== null ? r.volumeBn.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 }) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-ink-500">
                {tx({
                  vi: 'NHNN công bố lãi suất bình quân liên ngân hàng (qua đêm đến 12 tháng) mỗi ngày làm việc trên sbv.gov.vn. Khi lãi suất này neo cao nhiều tuần, lãi suất tiết kiệm thường tăng theo.',
                  en: 'The SBV publishes average interbank rates (overnight to 12 months) every business day on sbv.gov.vn. When they stay high for weeks, deposit rates usually follow.',
                  zh: '国家银行每个工作日在 sbv.gov.vn 公布银行间平均利率（隔夜至 12 个月）。若该利率持续数周走高，存款利率通常随之上调。',
                })}
              </p>
            )}
          </div>
        </div>
        {sbv?.sourceUrl && (
          <p className="text-[11px] text-ink-400">
            {tx({ vi: 'Nguồn', en: 'Source', zh: '来源' })}:{' '}
            <a href={sbv.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline decoration-dotted hover:text-[#059669]">
              sbv.gov.vn
            </a>
          </p>
        )}
      </section>

      {/* 8. Loan simulator (existing) */}
      <LoanDecisionSimulator banks={banks} rateChannel={channel} selectedBankName={selectedBank} onSelectBankName={onSelectBank} isEn={lang === 'en'} />

      {/* 9. How to choose */}
      <section className={`${card} p-4 sm:p-6 space-y-3`} aria-labelledby="rates-guide-title">
        <SectionTitle icon={Scale} id="rates-guide-title">
          {tx({ vi: 'Chọn nơi gửi tiết kiệm: 5 điều cần xem', en: 'Choosing where to save: 5 checks', zh: '选择存款银行：5 个要点' })}
        </SectionTitle>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
          {guideItems().map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ol>
      </section>

      {/* 10. FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="rates-faq-title">
        <h2 id="rates-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về lãi suất ngân hàng', en: 'Bank interest rate FAQ', zh: '银行利率常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-[#059669] text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3">
          {tx({
            vi: `Nguồn: bảng so sánh lãi suất tiết kiệm các ngân hàng do Techcombank tổng hợp${updated ? ` (${updated})` : ''}, Ngân hàng Nhà nước Việt Nam (lãi suất điều hành, liên ngân hàng), World Bank (lạm phát). Lãi suất mang tính tham khảo, có thể khác theo số tiền, hạng khách hàng và chương trình khuyến mãi. Nội dung phục vụ học tập và nghiên cứu, không phải lời khuyên đầu tư.`,
            en: `Sources: bank deposit rate comparison compiled by Techcombank${updated ? ` (${updated})` : ''}, State Bank of Vietnam (policy and interbank rates), World Bank (inflation). Rates are for reference and may vary by amount, customer tier and promotions. Content is for learning and research, not investment advice.`,
            zh: `来源：Techcombank 汇总的各银行存款利率比较${updated ? `（${updated}）` : ''}、越南国家银行（政策利率、银行间利率）、世界银行（通胀）。利率仅供参考，可能因金额、客户等级和促销而不同。内容用于学习与研究，不构成投资建议。`,
          })}
        </p>
      </section>
    </div>
  );
};

function Legend({ items }: { items: { color: string; label: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600 dark:text-ink-300">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <svg width="16" height="6" aria-hidden="true">
            <line x1="0" x2="16" y1="3" y2="3" stroke={i.color} strokeWidth="2.5" strokeDasharray={i.dashed ? '4 3' : undefined} />
          </svg>
          {i.label}
        </span>
      ))}
    </div>
  );
}

function policyName(id: string, fallback: string): string {
  switch (id) {
    case 'refinancing':
      return tx({ vi: 'Lãi suất tái cấp vốn', en: 'Refinancing rate', zh: '再贷款利率' });
    case 'rediscount':
      return tx({ vi: 'Lãi suất tái chiết khấu', en: 'Rediscount rate', zh: '再贴现利率' });
    case 'overnight':
      return tx({ vi: 'Cho vay qua đêm liên ngân hàng điện tử', en: 'Overnight lending (e-interbank payments)', zh: '电子银行间隔夜贷款' });
    case 'cap_short':
      return tx({ vi: 'Trần tiền gửi kỳ hạn 1 đến dưới 6 tháng', en: 'Deposit cap, 1 to under 6 months', zh: '1 至 6 个月以下存款上限' });
    case 'cap_demand':
      return tx({ vi: 'Trần tiền gửi không kỳ hạn, dưới 1 tháng', en: 'Deposit cap, demand and under 1 month', zh: '活期及 1 个月以下存款上限' });
    default:
      return fallback;
  }
}

function interbankLabel(term: string, fallback: string): string {
  if (term === 'on') return tx({ vi: 'Qua đêm', en: 'Overnight', zh: '隔夜' });
  const m = /^([wm])(\d+)$/.exec(term);
  if (!m) return fallback;
  const n = Number(m[2]);
  if (m[1] === 'w') return tx({ vi: `${n} tuần`, en: `${n} week${n > 1 ? 's' : ''}`, zh: `${n} 周` });
  return tx({ vi: `${n} tháng`, en: `${n} month${n > 1 ? 's' : ''}`, zh: `${n} 个月` });
}

function guideItems(): string[] {
  return tx({
    vi: [
      'So sánh đúng kỳ hạn bạn thật sự để yên được tiền: rút trước hạn thường chỉ còn lãi không kỳ hạn.',
      'Xem cả bảng online: nhiều ngân hàng cộng thêm lãi khi mở sổ trên ứng dụng.',
      'Kỳ hạn dưới 6 tháng bị trần 4,75%, nên chênh lệch thật nằm ở kỳ hạn 6 tháng trở lên.',
      'Bảo hiểm tiền gửi chi trả tối đa 350 triệu đồng mỗi người mỗi ngân hàng: số tiền lớn nên chia ra vài nơi.',
      'Hỏi kỹ điều kiện ưu đãi (số tiền tối thiểu, khách hàng mới, mua kèm bảo hiểm) trước khi chọn mức lãi cao nhất.',
    ],
    en: [
      'Compare the term you can actually leave the money for: early withdrawal usually earns only the demand rate.',
      'Check the online table: many banks pay extra for deposits opened in their app.',
      'Terms under 6 months are capped at 4.75%, so real differences show from 6 months up.',
      'Deposit insurance pays up to 350 million VND per person per bank: split large sums across banks.',
      'Read promotion conditions (minimum amount, new customers, bundled insurance) before chasing the top rate.',
    ],
    zh: [
      '按资金实际可存放的期限比较：提前支取通常只按活期利率计息。',
      '查看线上利率表：许多银行对手机银行开立的存款加息。',
      '6 个月以下期限上限为 4.75%，真正的差距出现在 6 个月及以上。',
      '存款保险每人每家银行最高赔付 3.5 亿越南盾：大额资金宜分散存放。',
      '选择最高利率前，先确认优惠条件（最低金额、新客户、捆绑保险等）。',
    ],
  });
}
