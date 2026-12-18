import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRightLeft, ArrowUpDown, ArrowUpRight, Building2, Globe2, LineChart, Search, Table2, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { MarketBundle } from '../marketFeedService.ts';
import { FX_CHART_COLORS, FxHistoryChart } from './FxHistoryChart.tsx';
import type { FxFaqItem } from './fxContent.ts';
import { fetchFxHistory } from './fxService.ts';
import {
  type FxBank,
  type FxBanksData,
  type FxDays,
  type FxHistory,
  type FxLang,
  FX_DAYS,
  allCodes,
  compareBanks,
  convertCross,
  convertVia,
  crossRate,
  currencyMeta,
  currencyName,
  dayChange,
  formatAmount,
  formatFxDate,
  formatPct,
  formatRate,
  formatSigned,
  historyStats,
  matchesCurrency,
  premiumPct,
  spreadPct,
} from './fxModel.ts';

interface Props {
  bundle: MarketBundle;
  banksData: FxBanksData | null;
  lang: FxLang;
  faq: FxFaqItem[];
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#0D9488] text-white border-[#0D9488]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#0D9488]'
  }`;
const QUICK_CODES = ['USD', 'EUR', 'JPY', 'CNY', 'KRW', 'GBP', 'AUD', 'SGD', 'THB'];
const MINI_CODES = ['EUR', 'JPY', 'CNY', 'KRW'];
const ROW_PREVIEW = 10;
const MATRIX_CODES = ['USD', 'EUR', 'JPY', 'GBP', 'CNY', 'KRW', 'SGD', 'AUD'];

/** Vietcombank table from the main market bundle, used until the bank feed answers. */
export function vcbBankFromBundle(bundle: MarketBundle): FxBank | null {
  const rows = bundle.forex?.vcbRates || [];
  if (!rows.length) return null;
  return {
    id: 'vcb',
    name: 'Vietcombank',
    updatedAt: bundle.forex.vcbDate || '',
    rates: Object.fromEntries(rows.map((r) => [r.code, { buyCash: r.buyCash, buyTransfer: r.buyTransfer, sell: r.sell }])),
  };
}

/** Four significant digits, whole numbers from 1,000 up: 0,9334 · 6,713 · 161,6 · 1.343. */
function formatCrossValue(v: number, lang: FxLang): string {
  const loc = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  return v >= 1000 ? Math.round(v).toLocaleString(loc) : v.toLocaleString(loc, { maximumSignificantDigits: 4 });
}

/** World VND price of one unit of `code` from open.er-api cross rates. */
function worldVnd(code: string, crossUsd: Record<string, number>): number {
  return convertCross(1, code, 'VND', crossUsd) || 0;
}

function Change({ value, lang, code, suffix }: { value: number | null; lang: FxLang; code: string; suffix?: string }) {
  if (value === null || !Number.isFinite(value)) return <span className="text-ink-400">—</span>;
  const dec = currencyMeta(code).vndDecimals;
  if (Math.abs(value) < (dec ? 0.005 : 0.5)) {
    return <span className="text-ink-500">{tx({ vi: 'Không đổi', en: 'Unchanged', zh: '持平' })}</span>;
  }
  const up = value > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  // A rising VND price of foreign currency means the đồng weakens: shown in red like an import cost
  return (
    <span className={`inline-flex items-center gap-0.5 font-semibold ${up ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
      <Icon className="w-3.5 h-3.5" />
      {formatSigned(value, lang, dec)}
      {suffix ? <span className="font-normal text-ink-500 ml-1">{suffix}</span> : null}
    </span>
  );
}

export const FxRateSection: React.FC<Props> = ({ bundle, banksData, lang, faq }) => {
  const crossUsd = bundle.forex?.crossUsd || {};
  const banks: FxBank[] = useMemo(() => {
    const list = banksData?.banks?.length ? banksData.banks : [];
    if (list.some((b) => b.id === 'vcb')) return list;
    const vcb = vcbBankFromBundle(bundle);
    return vcb ? [vcb, ...list] : list;
  }, [banksData, bundle]);
  const vcb = banks.find((b) => b.id === 'vcb') || banks[0] || null;
  const codes = useMemo(() => allCodes(banks), [banks]);
  const worldUsd = banksData?.market?.usdVnd || worldVnd('USD', crossUsd);

  // Headline: day-over-day change from the 7-day Vietcombank history
  const [weekly, setWeekly] = useState<Record<string, FxHistory | null>>({});
  useEffect(() => {
    let alive = true;
    for (const c of ['USD', ...MINI_CODES]) {
      void fetchFxHistory(c, 7).then((h) => {
        if (alive) setWeekly((prev) => ({ ...prev, [c]: h }));
      });
    }
    return () => {
      alive = false;
    };
  }, []);

  // Bank comparison
  const [compareCode, setCompareCode] = useState('USD');
  const best = useMemo(() => compareBanks(banks, compareCode), [banks, compareCode]);

  // History chart
  const [chartCode, setChartCode] = useState('USD');
  const [days, setDays] = useState<FxDays>(30);
  const [showBuy, setShowBuy] = useState(true);
  const [showMarket, setShowMarket] = useState(true);
  const [history, setHistory] = useState<FxHistory | null>(null);
  const [historyState, setHistoryState] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    let alive = true;
    setHistoryState('loading');
    void fetchFxHistory(chartCode, days).then((h) => {
      if (!alive) return;
      setHistory(h);
      setHistoryState(h ? 'ready' : 'failed');
    });
    return () => {
      alive = false;
    };
  }, [chartCode, days]);
  const stats = history ? historyStats(history.points, 'sell') : null;

  // Converter
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('VND');
  const [kind, setKind] = useState<'bank' | 'mid' | 'world'>('bank');
  const [cash, setCash] = useState(false);
  const [convBankId, setConvBankId] = useState('vcb');
  const convBank = banks.find((b) => b.id === convBankId) || vcb;
  const converted = useMemo(() => {
    if (kind === 'world') return convertCross(amount, from, to, crossUsd);
    if (!convBank) return null;
    return convertVia(amount, from, to, convBank.rates, kind, cash) ?? convertCross(amount, from, to, crossUsd);
  }, [amount, from, to, kind, cash, convBank, crossUsd]);
  const convCodes = useMemo(() => ['VND', ...codes], [codes]);

  // Full table
  const [tableBankId, setTableBankId] = useState('vcb');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const tableBank = banks.find((b) => b.id === tableBankId) || vcb;
  const tableCodes = useMemo(
    () => (tableBank ? allCodes([tableBank]).filter((c) => matchesCurrency(c, query)) : []),
    [tableBank, query],
  );

  const selectCurrency = (code: string) => {
    setCompareCode(code);
    setChartCode(code);
  };

  if (!vcb) {
    return (
      <div className={`${card} p-6 text-sm text-ink-500`}>
        {tx({ vi: 'Đang tải bảng tỷ giá…', en: 'Loading exchange rates…', zh: '正在加载汇率…' })}
      </div>
    );
  }

  const usd = vcb.rates.USD;
  const usdDay = dayChange(weekly.USD?.points, usd?.sell || 0);
  const usdPrem = premiumPct(usd?.sell || 0, worldUsd);
  const bankLabel = (b: FxBank) => b.name;

  return (
    <div className="space-y-6">
      {/* 1. Headline: USD + four most-watched currencies */}
      <section className="grid grid-cols-1 xl:grid-cols-5 gap-3" aria-label={tx({ vi: 'Tỷ giá chính', en: 'Key rates', zh: '主要汇率' })}>
        <div className={`${card} p-4 sm:p-5 xl:col-span-2 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none">🇺🇸</span>
              <div>
                <div className="text-xs font-bold text-ink-900 dark:text-paper-100">USD/VND · Vietcombank</div>
                <div className="text-[11px] text-ink-500">{vcb.updatedAt}</div>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#0D9488] bg-[#0D9488]/10 px-2 py-0.5 rounded-full">
              {tx({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 flex-wrap">
            <div className="text-3xl sm:text-4xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRate(usd?.sell, lang)}</div>
            <div className="text-xs">
              <Change value={usdDay} lang={lang} code="USD" suffix={tx({ vi: 'so hôm qua', en: 'vs yesterday', zh: '较昨日' })} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Mua TM', en: 'Buy cash', zh: '现钞买入' })}</div>
              <div className="font-bold tabular-nums text-sm">{formatRate(usd?.buyCash, lang)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Mua CK', en: 'Buy transfer', zh: '现汇买入' })}</div>
              <div className="font-bold tabular-nums text-sm">{formatRate(usd?.buyTransfer, lang)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500 flex items-center gap-1">
                <Globe2 className="w-3 h-3" />
                {tx({ vi: 'Quốc tế', en: 'World', zh: '国际' })}
              </div>
              <div className="font-bold tabular-nums text-sm">{formatRate(worldUsd, lang)}</div>
            </div>
          </div>
          {usdPrem !== null && (
            <p className="text-[11px] text-ink-500 leading-relaxed">
              {tx({
                vi: `Giá bán Vietcombank cao hơn tỷ giá quốc tế ${formatPct(usdPrem, lang, 2, false)}. Chênh lệch mua bán: ${formatPct(spreadPct(usd), lang, 2, false)}.`,
                en: `Vietcombank sells ${formatPct(usdPrem, lang, 2, false)} above the world rate. Buy/sell spread: ${formatPct(spreadPct(usd), lang, 2, false)}.`,
                zh: `Vietcombank 卖出价比国际汇率高 ${formatPct(usdPrem, lang, 2, false)}，买卖价差 ${formatPct(spreadPct(usd), lang, 2, false)}。`,
              })}
            </p>
          )}
        </div>
        <div className="xl:col-span-3 grid grid-cols-2 gap-3">
          {MINI_CODES.map((c) => {
            const r = vcb.rates[c];
            const meta = currencyMeta(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => selectCurrency(c)}
                className={`${card} p-3 sm:p-4 text-left hover:border-[#0D9488] transition-colors space-y-1`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900 dark:text-paper-100">
                  <span className="text-lg leading-none">{meta.flag}</span>
                  {c}/VND
                  <span className="font-normal text-ink-500 truncate hidden sm:inline">· {currencyName(c, lang)}</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatRate(r?.sell, lang, c)}</div>
                <div className="text-[11px] flex items-center justify-between gap-1 flex-wrap">
                  <span className="text-ink-500 tabular-nums">
                    {tx({ vi: 'Mua CK', en: 'Buy', zh: '买入' })} {formatRate(r?.buyTransfer, lang, c)}
                  </span>
                  <Change value={dayChange(weekly[c]?.points, r?.sell || 0)} lang={lang} code={c} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Bank comparison */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fx-compare-title">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 id="fx-compare-title" className="font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50">
            <Building2 className="w-4 h-4 text-[#0D9488]" />
            {tx({ vi: `So sánh tỷ giá ${compareCode} giữa các ngân hàng`, en: `Compare ${compareCode} rates across banks`, zh: `各银行 ${compareCode} 汇率比较` })}
          </h2>
          <select
            value={compareCode}
            onChange={(e) => setCompareCode(e.target.value)}
            aria-label={tx({ vi: 'Chọn ngoại tệ', en: 'Choose currency', zh: '选择货币' })}
            className="sm:hidden px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-semibold"
          >
            {codes.map((c) => (
              <option key={c} value={c}>
                {currencyMeta(c).flag} {c} · {currencyName(c, lang)}
              </option>
            ))}
          </select>
        </div>
        <div className="hidden sm:flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_CODES.filter((c) => codes.includes(c)).map((c) => (
            <button key={c} type="button" onClick={() => setCompareCode(c)} className={chip(compareCode === c)}>
              {currencyMeta(c).flag} {c}
            </button>
          ))}
          <select
            value={QUICK_CODES.includes(compareCode) ? '' : compareCode}
            onChange={(e) => e.target.value && setCompareCode(e.target.value)}
            aria-label={tx({ vi: 'Ngoại tệ khác', en: 'Other currency', zh: '其他货币' })}
            className="shrink-0 px-2 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-semibold"
          >
            <option value="">{tx({ vi: 'Ngoại tệ khác…', en: 'Other…', zh: '其他…' })}</option>
            {codes.filter((c) => !QUICK_CODES.includes(c)).map((c) => (
              <option key={c} value={c}>
                {c} · {currencyName(c, lang)}
              </option>
            ))}
          </select>
        </div>

        {(best.bestBuyTransfer || best.bestSell) && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {best.bestBuyCash && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 sm:p-3 flex sm:block items-center justify-between gap-2">
                <div className="text-emerald-700 dark:text-emerald-300 font-semibold">{tx({ vi: 'Bán tiền mặt giá tốt nhất', en: 'Best cash buy price', zh: '现钞买入价最高' })}</div>
                <div className="sm:mt-1 font-bold text-sm text-ink-950 dark:text-paper-50 text-right sm:text-left">
                  {best.bestBuyCash.bankName} · <span className="tabular-nums">{formatRate(best.bestBuyCash.rate.buyCash, lang, compareCode)}</span>
                </div>
              </div>
            )}
            {best.bestBuyTransfer && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 sm:p-3 flex sm:block items-center justify-between gap-2">
                <div className="text-emerald-700 dark:text-emerald-300 font-semibold">{tx({ vi: 'Bán chuyển khoản giá tốt nhất', en: 'Best transfer buy price', zh: '现汇买入价最高' })}</div>
                <div className="sm:mt-1 font-bold text-sm text-ink-950 dark:text-paper-50 text-right sm:text-left">
                  {best.bestBuyTransfer.bankName} · <span className="tabular-nums">{formatRate(best.bestBuyTransfer.rate.buyTransfer, lang, compareCode)}</span>
                </div>
              </div>
            )}
            {best.bestSell && (
              <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 px-3 py-2 sm:p-3 flex sm:block items-center justify-between gap-2">
                <div className="text-sky-700 dark:text-sky-300 font-semibold">{tx({ vi: `Mua ${compareCode} rẻ nhất`, en: `Cheapest place to buy ${compareCode}`, zh: `买入 ${compareCode} 最便宜` })}</div>
                <div className="sm:mt-1 font-bold text-sm text-ink-950 dark:text-paper-50 text-right sm:text-left">
                  {best.bestSell.bankName} · <span className="tabular-nums">{formatRate(best.bestSell.rate.sell, lang, compareCode)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500 text-left">
                <th className="py-2 px-1">{tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Mua TM', en: 'Buy cash', zh: '现钞买入' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Mua CK', en: 'Buy transfer', zh: '现汇买入' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                <th className="py-2 px-1 text-right hidden sm:table-cell">{tx({ vi: 'Chênh lệch', en: 'Spread', zh: '价差' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {best.quotes.map((q) => {
                const isBest = (key: 'buyCash' | 'buyTransfer' | 'sell') =>
                  (key === 'buyCash' && best.bestBuyCash?.bankId === q.bankId) ||
                  (key === 'buyTransfer' && best.bestBuyTransfer?.bankId === q.bankId) ||
                  (key === 'sell' && best.bestSell?.bankId === q.bankId);
                const cell = (key: 'buyCash' | 'buyTransfer' | 'sell') => (
                  <td className={`py-2.5 px-1 text-right ${isBest(key) ? 'font-bold text-emerald-700 dark:text-emerald-300' : ''}`}>
                    {isBest(key) && <Trophy className="hidden sm:inline w-3 h-3 mr-1 -mt-0.5" />}
                    {formatRate(q.rate[key], lang, compareCode)}
                  </td>
                );
                const bank = banks.find((b) => b.id === q.bankId);
                return (
                  <tr key={q.bankId}>
                    <td className="py-2.5 px-1">
                      <div className="font-bold text-ink-900 dark:text-paper-100">{q.bankName}</div>
                      <div className="text-[10px] text-ink-400">
                        {bank?.updatedAt}
                        {bank?.stale ? ` · ${tx({ vi: 'bản lưu', en: 'cached', zh: '缓存' })}` : ''}
                      </div>
                    </td>
                    {cell('buyCash')}
                    {cell('buyTransfer')}
                    {cell('sell')}
                    <td className="py-2.5 px-1 text-right text-ink-500 hidden sm:table-cell">{formatPct(spreadPct(q.rate), lang, 2, false)}</td>
                  </tr>
                );
              })}
              {best.quotes.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-ink-500">
                    {tx({ vi: 'Chưa có ngân hàng nào niêm yết ngoại tệ này.', en: 'No bank quotes this currency yet.', zh: '暂无银行报价。' })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-ink-400 leading-relaxed">
          {tx({
            vi: 'Giá mua: ngân hàng mua của bạn. Giá bán: bạn mua của ngân hàng. Đơn vị: đồng cho 1 đơn vị ngoại tệ. USD tiền mặt áp dụng cho tờ 50 và 100.',
            en: 'Buy: the bank buys from you. Sell: you buy from the bank. VND per 1 unit of foreign currency. USD cash prices are for 50 and 100 notes.',
            zh: '买入：银行向您购买；卖出：您向银行购买。单位：每 1 单位外币兑越南盾。美元现钞价适用于 50 和 100 面额。',
          })}
        </p>
      </section>

      {/* 3. History chart */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fx-history-title">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 id="fx-history-title" className="font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50">
            <LineChart className="w-4 h-4 text-[#0D9488]" />
            {tx({ vi: `Biểu đồ tỷ giá ${chartCode}/VND`, en: `${chartCode}/VND rate history`, zh: `${chartCode}/越南盾汇率走势` })}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={chartCode}
              onChange={(e) => setChartCode(e.target.value)}
              aria-label={tx({ vi: 'Ngoại tệ trên biểu đồ', en: 'Chart currency', zh: '图表货币' })}
              className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-semibold"
            >
              {allCodes([vcb]).map((c) => (
                <option key={c} value={c}>
                  {currencyMeta(c).flag} {c}
                </option>
              ))}
            </select>
            <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 overflow-hidden">
              {FX_DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`px-2.5 py-1.5 text-xs font-semibold ${days === d ? 'bg-[#0D9488] text-white' : 'bg-paper-100 dark:bg-ink-950 text-ink-600 dark:text-ink-300'}`}
                >
                  {d === 365 ? tx({ vi: '1 năm', en: '1Y', zh: '1年' }) : tx({ vi: `${d} ngày`, en: `${d}D`, zh: `${d}天` })}
                </button>
              ))}
            </div>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Thay đổi', en: 'Change', zh: '变化' })}</div>
              <div className={`font-bold text-sm tabular-nums ${stats.change > 0 ? 'text-rose-600' : stats.change < 0 ? 'text-emerald-600' : ''}`}>
                {formatSigned(stats.change, lang, currencyMeta(chartCode).vndDecimals)} ({formatPct(stats.changePct, lang)})
              </div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}</div>
              <div className="font-bold text-sm tabular-nums">{formatRate(stats.high, lang, chartCode)}</div>
              <div className="text-ink-400">{formatFxDate(stats.highT, days, true)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' })}</div>
              <div className="font-bold text-sm tabular-nums">{formatRate(stats.low, lang, chartCode)}</div>
              <div className="text-ink-400">{formatFxDate(stats.lowT, days, true)}</div>
            </div>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-950 p-2">
              <div className="text-ink-500">{tx({ vi: 'Đầu kỳ', en: 'Start', zh: '期初' })}</div>
              <div className="font-bold text-sm tabular-nums">{formatRate(stats.first, lang, chartCode)}</div>
            </div>
          </div>
        )}

        <div className="min-h-[240px]">
          {historyState === 'ready' && history ? (
            <FxHistoryChart history={history} lang={lang} showBuy={showBuy} showMarket={showMarket} />
          ) : (
            <div className="h-[240px] flex items-center justify-center text-xs text-ink-500">
              {historyState === 'loading'
                ? tx({ vi: 'Đang tải lịch sử tỷ giá Vietcombank…', en: 'Loading Vietcombank history…', zh: '正在加载 Vietcombank 历史汇率…' })
                : tx({ vi: 'Chưa lấy được lịch sử tỷ giá, vui lòng thử lại sau.', en: 'History is unavailable right now, please try again later.', zh: '暂时无法获取历史汇率，请稍后再试。' })}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 flex-wrap text-[11px] text-ink-600 dark:text-ink-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded" style={{ background: FX_CHART_COLORS.sell }} />
            {tx({ vi: 'Vietcombank bán ra', en: 'Vietcombank sell', zh: 'Vietcombank 卖出' })}
          </span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showBuy} onChange={(e) => setShowBuy(e.target.checked)} className="accent-[#146EBE]" />
            <span className="w-3 h-0.5 rounded" style={{ background: FX_CHART_COLORS.buy }} />
            {tx({ vi: 'Mua chuyển khoản', en: 'Buy (transfer)', zh: '现汇买入' })}
          </label>
          {history && history.market.length > 1 && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={showMarket} onChange={(e) => setShowMarket(e.target.checked)} className="accent-amber-500" />
              <span className="w-3 h-0.5 rounded" style={{ background: FX_CHART_COLORS.market }} />
              {tx({ vi: 'Tỷ giá quốc tế', en: 'World rate', zh: '国际汇率' })}
            </label>
          )}
        </div>
      </section>

      {/* 4. Converter */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fx-convert-title">
        <h2 id="fx-convert-title" className="font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50">
          <ArrowRightLeft className="w-4 h-4 text-[#0D9488]" />
          {tx({ vi: 'Quy đổi ngoại tệ', en: 'Currency converter', zh: '货币换算' })}
        </h2>
        <div className="grid grid-cols-[1fr_auto_1fr] sm:grid-cols-[1fr_1fr_auto_1fr] gap-2 items-end text-xs">
          <label className="block col-span-3 sm:col-span-1">
            <span className="font-semibold block mb-1">{tx({ vi: 'Số tiền', en: 'Amount', zh: '金额' })}</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold text-sm"
            />
          </label>
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Từ', en: 'From', zh: '从' })}</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold text-sm">
              {convCodes.map((c) => (
                <option key={c} value={c}>
                  {c === 'VND' ? '🇻🇳' : currencyMeta(c).flag} {c}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label={tx({ vi: 'Đảo chiều', en: 'Swap', zh: '互换' })}
            className="h-[42px] px-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 hover:border-[#0D9488] inline-flex items-center justify-center"
          >
            <ArrowUpDown className="w-4 h-4 rotate-90" />
          </button>
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Sang', en: 'To', zh: '到' })}</span>
            <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold text-sm">
              {convCodes.map((c) => (
                <option key={c} value={c}>
                  {c === 'VND' ? '🇻🇳' : currencyMeta(c).flag} {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {[100, 500, 1000, 5000, 10000].map((v) => (
            <button key={v} type="button" onClick={() => setAmount(v)} className={chip(amount === v)}>
              {v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-ink-500">{tx({ vi: 'Tính theo', en: 'Price', zh: '按' })}:</span>
          {(['bank', 'mid', 'world'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={chip(kind === k)}>
              {k === 'bank'
                ? tx({ vi: 'Giá ngân hàng', en: 'Bank price', zh: '银行实价' })
                : k === 'mid'
                  ? tx({ vi: 'Giá giữa', en: 'Mid price', zh: '中间价' })
                  : tx({ vi: 'Quốc tế', en: 'World', zh: '国际' })}
            </button>
          ))}
          {kind !== 'world' && (
            <select
              value={convBankId}
              onChange={(e) => setConvBankId(e.target.value)}
              aria-label={tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}
              className="px-2 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
            >
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {bankLabel(b)}
                </option>
              ))}
            </select>
          )}
          {kind === 'bank' && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={cash} onChange={(e) => setCash(e.target.checked)} className="accent-[#0D9488]" />
              {tx({ vi: 'Tiền mặt', en: 'Cash', zh: '现钞' })}
            </label>
          )}
        </div>
        <div className="p-4 rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/30 space-y-1">
          <div className="text-xs text-ink-600 dark:text-ink-300 tabular-nums">
            {formatAmount(amount, lang, from)} {from} =
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0D9488] dark:text-emerald-300 tabular-nums break-all">
            {converted === null ? '—' : `${formatAmount(converted, lang, to)} ${to}`}
          </div>
          {converted !== null && amount > 0 && from !== to && (
            <div className="text-[11px] text-ink-500 tabular-nums">
              1 {from} = {formatAmount(converted / amount, lang, to)} {to} · 1 {to} = {formatAmount(amount / converted, lang, from)} {from}
            </div>
          )}
        </div>
        <p className="text-[11px] text-ink-400 leading-relaxed">
          {tx({
            vi: 'Giá ngân hàng: đổi ngoại tệ sang đồng dùng giá mua, đổi đồng sang ngoại tệ dùng giá bán, hai ngoại tệ với nhau đi qua tiền đồng. Ngoại tệ ngân hàng không niêm yết sẽ dùng tỷ giá quốc tế.',
            en: 'Bank price: foreign to VND uses the buy rate, VND to foreign uses the sell rate, and two foreign currencies go through VND. Currencies the bank does not quote fall back to world rates.',
            zh: '银行实价：外币换越南盾用买入价，越南盾换外币用卖出价，两种外币之间经越南盾换算。银行未报价的货币使用国际汇率。',
          })}
        </p>
      </section>

      {/* 5. Full rate table */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fx-table-title">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 id="fx-table-title" className="font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50">
            <Table2 className="w-4 h-4 text-[#0D9488]" />
            {tx({ vi: `Bảng tỷ giá ${tableBank?.name || ''}`, en: `${tableBank?.name || ''} rate table`, zh: `${tableBank?.name || ''} 汇率表` })}
          </h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: 'Tìm: yen, euro, won…', en: 'Search: yen, euro…', zh: '搜索：日元、欧元…' })}
              className="pl-8 pr-3 py-2 w-full sm:w-56 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {banks.map((b) => (
            <button key={b.id} type="button" onClick={() => setTableBankId(b.id)} className={chip((tableBank?.id || '') === b.id)}>
              {b.name}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500 text-left">
                <th className="py-2 px-1">{tx({ vi: 'Ngoại tệ', en: 'Currency', zh: '货币' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Mua TM', en: 'Buy cash', zh: '现钞买入' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Mua CK', en: 'Buy transfer', zh: '现汇买入' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                <th className="py-2 px-1 text-right hidden md:table-cell">{tx({ vi: 'Chênh lệch', en: 'Spread', zh: '价差' })}</th>
                <th className="py-2 px-1 text-right">{tx({ vi: 'Quốc tế', en: 'World', zh: '国际' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {(showAll || query ? tableCodes : tableCodes.slice(0, ROW_PREVIEW)).map((c) => {
                const r = tableBank!.rates[c];
                const meta = currencyMeta(c);
                const active = chartCode === c;
                return (
                  <tr
                    key={c}
                    onClick={() => selectCurrency(c)}
                    className={`cursor-pointer hover:bg-paper-100 dark:hover:bg-ink-950 ${active ? 'bg-[#0D9488]/5' : ''}`}
                  >
                    <td className="py-2 px-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg leading-none">{meta.flag}</span>
                        <div>
                          <div className="font-bold text-[#146EBE]">{c}</div>
                          <div className="text-[10px] text-ink-500">{currencyName(c, lang)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-1 text-right">{formatRate(r.buyCash, lang, c)}</td>
                    <td className="py-2 px-1 text-right">{formatRate(r.buyTransfer, lang, c)}</td>
                    <td className="py-2 px-1 text-right font-semibold">{formatRate(r.sell, lang, c)}</td>
                    <td className="py-2 px-1 text-right text-ink-500 hidden md:table-cell">{formatPct(spreadPct(r), lang, 2, false)}</td>
                    <td className="py-2 px-1 text-right text-ink-500">{formatRate(worldVnd(c, crossUsd), lang, c)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!query && tableCodes.length > ROW_PREVIEW && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="w-full py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-semibold text-[#0D9488] hover:bg-paper-100 dark:hover:bg-ink-950"
          >
            {showAll
              ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
              : tx({ vi: `Xem tất cả ${tableCodes.length} ngoại tệ`, en: `Show all ${tableCodes.length} currencies`, zh: `查看全部 ${tableCodes.length} 种货币` })}
          </button>
        )}
        <p className="text-[11px] text-ink-400">
          {tx({
            vi: 'Bấm vào một dòng để xem biểu đồ và so sánh ngân hàng cho ngoại tệ đó. Cột Quốc tế: tỷ giá liên ngân hàng tham khảo (Open ExchangeRate).',
            en: 'Tap a row to chart that currency and compare banks. World column: reference interbank rate (Open ExchangeRate).',
            zh: '点击某行可查看该货币走势并比较银行。国际列：参考银行间汇率（Open ExchangeRate）。',
          })}
        </p>
      </section>

      {/* 6. Cross rates */}
      {Object.keys(crossUsd).length > 10 && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fx-cross-title">
          <h2 id="fx-cross-title" className="font-bold text-base flex items-center gap-2 text-ink-950 dark:text-paper-50">
            <Globe2 className="w-4 h-4 text-[#0D9488]" />
            {tx({ vi: 'Tỷ giá chéo quốc tế', en: 'World cross rates', zh: '国际交叉汇率' })}
          </h2>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[600px] text-[11px] tabular-nums">
              <thead>
                <tr className="text-ink-500">
                  <th className="py-1.5 px-1 text-left">1 ↓ =</th>
                  {MATRIX_CODES.map((c) => (
                    <th key={c} className="py-1.5 px-1 text-right">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {MATRIX_CODES.map((row) => (
                  <tr key={row}>
                    <th className="py-1.5 px-1 text-left font-bold text-ink-800 dark:text-paper-200">
                      {currencyMeta(row).flag} {row}
                    </th>
                    {MATRIX_CODES.map((col) => {
                      const v = row === col ? null : crossRate(row, col, crossUsd);
                      return (
                        <td key={col} className={`py-1.5 px-1 text-right ${row === col ? 'text-ink-300' : ''}`}>
                          {row === col ? '1' : v === null ? '—' : formatCrossValue(v, lang)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-ink-400">
            {tx({ vi: 'Đọc theo hàng: 1 đơn vị ở cột trái đổi được bao nhiêu đơn vị ở mỗi cột.', en: 'Read by row: one unit of the left currency in each column currency.', zh: '按行阅读：左列 1 单位货币可兑换各列货币的数量。' })}
          </p>
        </section>
      )}

      {/* 7. FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="fx-faq-title">
        <h2 id="fx-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về tỷ giá ngoại tệ', en: 'Exchange rate FAQ', zh: '汇率常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-[#0D9488] text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3">
          {tx({
            vi: `Nguồn: ${banks.map((b) => b.name).join(', ')} (niêm yết chính thức), Yahoo Finance và Open ExchangeRate (tỷ giá quốc tế). Tỷ giá mang tính tham khảo, có thể khác giá giao dịch tại quầy. Nội dung phục vụ học tập và nghiên cứu, không phải lời khuyên đầu tư.`,
            en: `Sources: ${banks.map((b) => b.name).join(', ')} (official boards), Yahoo Finance and Open ExchangeRate (world rates). Rates are for reference and may differ at the counter. Content is for learning and research, not investment advice.`,
            zh: `来源：${banks.map((b) => b.name).join('、')}（官方牌价），Yahoo Finance 与 Open ExchangeRate（国际汇率）。汇率仅供参考，可能与柜台成交价不同。内容用于学习与研究，不构成投资建议。`,
          })}
        </p>
      </section>
    </div>
  );
};
