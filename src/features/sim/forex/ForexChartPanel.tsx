import React, { useMemo } from 'react';
import { LineChart } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { StockHistoryChart } from '../../market/stock/StockHistoryChart.tsx';
import type { StockHistory, StockRange } from '../../market/stock/stockModel.ts';
import { pairLabelOf, pick, toPips, type FxLang, type FxPair, type FxRange } from './forexSimModel.ts';
import { useForexCandles } from './useForexFeed.ts';

const RANGES: Array<{ id: FxRange; chart: StockRange; label: { vi: string; en: string; zh: string } }> = [
  { id: '1d', chart: '1d', label: { vi: '1 ngày', en: '1D', zh: '1 天' } },
  { id: '5d', chart: '1w', label: { vi: '5 ngày', en: '5D', zh: '5 天' } },
  { id: '1mo', chart: '1m', label: { vi: '1 tháng', en: '1M', zh: '1 月' } },
  { id: '6mo', chart: '6m', label: { vi: '6 tháng', en: '6M', zh: '6 月' } },
  { id: '1y', chart: '1y', label: { vi: '1 năm', en: '1Y', zh: '1 年' } },
  { id: '5y', chart: '5y', label: { vi: '5 năm', en: '5Y', zh: '5 年' } },
];

interface Props {
  lang: FxLang;
  x: FxPair;
  range: FxRange;
  onRange: (r: FxRange) => void;
}

/** Exchange-rate chart from Yahoo OHLC candles, in the pair's own quote (same as the order ticket). */
export const ForexChartPanel: React.FC<Props> = ({ lang, x, range, onRange }) => {
  const { candles, loading } = useForexCandles(x.symbol, range);
  const spec = RANGES.find((r) => r.id === range) || RANGES[0];

  const history = useMemo<StockHistory | null>(() => {
    if (!candles || candles.bars.length < 2) return null;
    return {
      symbol: pairLabelOf(x),
      range: spec.chart,
      isIndex: false,
      bars: candles.bars.map(([t, o, h, l, c, v]) => ({ t, o, h, l, c, v })),
      updatedAt: candles.updatedAt,
      source: 'Yahoo Finance',
    };
  }, [candles, x, spec.chart]);

  const refLine = candles?.prevClose ?? undefined;
  const first = history?.bars[0]?.c ?? 0;
  const last = history?.bars[history.bars.length - 1]?.c ?? 0;
  const base = range === '1d' && refLine ? refLine : first;
  const chg = base > 0 ? ((last - base) / base) * 100 : 0;
  const hi = history ? Math.max(...history.bars.map((b) => b.h)) : 0;
  const lo = history ? Math.min(...history.bars.map((b) => b.l)) : 0;
  const loc = lang === 'vi' ? 'vi-VN' : 'en-US';

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-sm flex flex-wrap items-center gap-1.5">
          <LineChart className="w-4 h-4 text-teal-600" />
          {tx({ vi: 'Biểu đồ tỷ giá', en: 'Rate chart', zh: '汇率走势' })} {pairLabelOf(x)}
          {history && (
            <>
              <span className={`text-[11px] font-bold ${chg >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {chg >= 0 ? '+' : ''}
                {chg.toLocaleString(loc, { maximumFractionDigits: 2 })}%
              </span>
              <span className="text-[11px] font-normal text-ink-500">
                {tx({ vi: 'biên độ', en: 'range', zh: '区间' })} {toPips(x, hi - lo).toLocaleString(loc, { maximumFractionDigits: 0 })} pip
              </span>
            </>
          )}
        </h2>
        <div className="flex gap-1 overflow-x-auto">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRange(r.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${range === r.id ? 'bg-teal-700 text-white' : 'bg-paper-200 dark:bg-ink-800 hover:bg-teal-500/20'}`}
            >
              {pick(r.label, lang)}
            </button>
          ))}
        </div>
      </div>
      {history ? (
        <StockHistoryChart history={history} lang={lang} refLine={range === '1d' ? refLine : undefined} decimals={x.decimals} />
      ) : (
        <div className="h-[260px] sm:h-[320px] grid place-items-center text-xs text-ink-500">
          {loading ? tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '正在加载图表…' }) : tx({ vi: 'Chưa có dữ liệu cho khung thời gian này (thị trường có thể đang nghỉ).', en: 'No data for this range yet (the market may be closed).', zh: '该时间范围暂无数据（市场可能休市）。' })}
        </div>
      )}
      <p className="text-[10px] text-ink-500">
        {tx({
          vi: 'Tỷ giá trung bình (mid) liên ngân hàng từ Yahoo Finance. Ngoại hối không có sàn tập trung nên không có khối lượng chung. Đường vàng nét đứt là giá đóng cửa hôm trước.',
          en: 'Interbank mid rates from Yahoo Finance. FX has no central exchange, so there is no consolidated volume. The dashed gold line is yesterday’s close.',
          zh: '来自 Yahoo Finance 的银行间中间汇率。外汇没有集中交易所，因此没有统一成交量。金色虚线为昨日收盘价。',
        })}
      </p>
    </section>
  );
};
