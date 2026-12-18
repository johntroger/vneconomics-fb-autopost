import React, { useMemo } from 'react';
import { LineChart } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { StockHistoryChart } from '../../market/stock/StockHistoryChart.tsx';
import type { StockHistory, StockRange } from '../../market/stock/stockModel.ts';
import { pick, toUsd, usdToVne, type CommodityContract, type CommodityLang, type CommodityRange } from './commoditySimModel.ts';
import { useCommodityCandles } from './useCommodityFeed.ts';

const RANGES: Array<{ id: CommodityRange; chart: StockRange; label: { vi: string; en: string; zh: string } }> = [
  { id: '1d', chart: '1d', label: { vi: '1 ngày', en: '1D', zh: '1 天' } },
  { id: '5d', chart: '1w', label: { vi: '5 ngày', en: '5D', zh: '5 天' } },
  { id: '1mo', chart: '1m', label: { vi: '1 tháng', en: '1M', zh: '1 月' } },
  { id: '6mo', chart: '6m', label: { vi: '6 tháng', en: '6M', zh: '6 月' } },
  { id: '1y', chart: '1y', label: { vi: '1 năm', en: '1Y', zh: '1 年' } },
  { id: '5y', chart: '5y', label: { vi: '5 năm', en: '5Y', zh: '5 年' } },
];

interface Props {
  lang: CommodityLang;
  c: CommodityContract;
  usdVnd: number;
  range: CommodityRange;
  onRange: (r: CommodityRange) => void;
}

/** Price chart in VNE per native unit (same unit as the order ticket), from Yahoo OHLCV candles. */
export const CommodityChartPanel: React.FC<Props> = ({ lang, c, usdVnd, range, onRange }) => {
  const { candles, loading } = useCommodityCandles(c.symbol, range);
  const spec = RANGES.find((r) => r.id === range) || RANGES[0];

  const history = useMemo<StockHistory | null>(() => {
    if (!candles || candles.bars.length < 2) return null;
    const v = (x: number) => usdToVne(toUsd(x, candles.currency), usdVnd);
    return {
      symbol: c.root,
      range: spec.chart,
      isIndex: false,
      bars: candles.bars.map(([t, o, h, l, cl, vol]) => ({ t, o: v(o), h: v(h), l: v(l), c: v(cl), v: vol })),
      updatedAt: candles.updatedAt,
      source: 'Yahoo Finance',
    };
  }, [candles, usdVnd, c.root, spec.chart]);

  const refLine = candles?.prevClose ? usdToVne(toUsd(candles.prevClose, candles.currency), usdVnd) : undefined;
  const first = history?.bars[0]?.c ?? 0;
  const last = history?.bars[history.bars.length - 1]?.c ?? 0;
  const base = range === '1d' && refLine ? refLine : first;
  const chg = base > 0 ? ((last - base) / base) * 100 : 0;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-sm flex items-center gap-1.5">
          <LineChart className="w-4 h-4 text-amber-600" />
          {tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格走势' })}
          <span className="text-[11px] font-normal text-ink-500">VNE/{pick(c.unit, lang).split('/')[1]}</span>
          {history && (
            <span className={`text-[11px] font-bold ${chg >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {chg >= 0 ? '+' : ''}
              {chg.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 })}%
            </span>
          )}
        </h2>
        <div className="flex gap-1 overflow-x-auto">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRange(r.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${range === r.id ? 'bg-amber-600 text-white' : 'bg-paper-200 dark:bg-ink-800 hover:bg-amber-500/20'}`}
            >
              {pick(r.label, lang)}
            </button>
          ))}
        </div>
      </div>
      {history ? (
        <StockHistoryChart history={history} lang={lang} refLine={range === '1d' ? refLine : undefined} />
      ) : (
        <div className="h-[260px] sm:h-[320px] grid place-items-center text-xs text-ink-500">
          {loading ? tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '正在加载图表…' }) : tx({ vi: 'Chưa có dữ liệu cho khung thời gian này (phiên có thể chưa mở).', en: 'No data for this range yet (the session may not have opened).', zh: '该时间范围暂无数据（可能尚未开市）。' })}
        </div>
      )}
      <p className="text-[10px] text-ink-500">
        {tx({ vi: 'Giá USD của hợp đồng tháng gần nhất quy đổi theo tỷ giá hiện tại. Đường vàng nét đứt là giá đóng cửa phiên trước.', en: 'Front-month USD prices converted at today’s rate. The dashed gold line is the previous settlement.', zh: '近月合约美元价格按当前汇率换算。金色虚线为前一交易日收盘价。' })}
      </p>
    </section>
  );
};
