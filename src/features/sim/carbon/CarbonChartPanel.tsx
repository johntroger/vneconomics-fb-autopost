import React, { useMemo } from 'react';
import { ExternalLink, LineChart } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { StockHistoryChart } from '../../market/stock/StockHistoryChart.tsx';
import type { StockHistory, StockRange } from '../../market/stock/stockModel.ts';
import { formatDate, formatNative, formatVnd, locOf, pick, type CarbonInstrument, type CarbonLang, type CarbonQuote, type CarbonRange } from './carbonSimModel.ts';
import { useCarbonCandles } from './useCarbonFeed.ts';

const RANGES: Array<{ id: CarbonRange; chart: StockRange; label: { vi: string; en: string; zh: string } }> = [
  { id: '1d', chart: '1d', label: { vi: '1 ngày', en: '1D', zh: '1 天' } },
  { id: '5d', chart: '1w', label: { vi: '5 ngày', en: '5D', zh: '5 天' } },
  { id: '1mo', chart: '1m', label: { vi: '1 tháng', en: '1M', zh: '1 月' } },
  { id: '6mo', chart: '6m', label: { vi: '6 tháng', en: '6M', zh: '6 月' } },
  { id: '1y', chart: '1y', label: { vi: '1 năm', en: '1Y', zh: '1 年' } },
  { id: '5y', chart: '5y', label: { vi: '5 năm', en: '5Y', zh: '5 年' } },
];

interface Props {
  lang: CarbonLang;
  c: CarbonInstrument;
  q?: CarbonQuote;
  range: CarbonRange;
  onRange: (r: CarbonRange) => void;
}

/**
 * Live and proxy instruments: Yahoo candles (EUA in EUR per tonne; CCA = KCCA candles scaled by the
 * auction anchor). Reference prices have no intraday history, so the panel explains the price instead.
 */
export const CarbonChartPanel: React.FC<Props> = ({ lang, c, q, range, onRange }) => {
  const feedId = c.kind === 'reference' ? null : c.feedId || null;
  const { candles, loading } = useCarbonCandles(feedId, range);
  const spec = RANGES.find((r) => r.id === range) || RANGES[0];
  const k = c.kind === 'proxy' && c.proxyAnchor ? c.refPrice / c.proxyAnchor : 1;

  const history = useMemo<StockHistory | null>(() => {
    if (!candles || candles.bars.length < 2) return null;
    return {
      symbol: c.code,
      range: spec.chart,
      isIndex: false,
      bars: candles.bars.map(([t, o, h, l, cl, v]) => ({ t, o: o * k, h: h * k, l: l * k, c: cl * k, v })),
      updatedAt: candles.updatedAt,
      source: 'Yahoo Finance',
    };
  }, [candles, c.code, spec.chart, k]);

  const loc = locOf(lang);
  const refLine = candles?.prevClose ? candles.prevClose * k : undefined;
  const first = history?.bars[0]?.c ?? 0;
  const last = history?.bars[history.bars.length - 1]?.c ?? 0;
  const base = range === '1d' && refLine ? refLine : first;
  const chg = base > 0 ? ((last - base) / base) * 100 : 0;

  if (!feedId) {
    return (
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-3 h-full">
        <h2 className="font-bold text-sm flex items-center gap-1.5">
          <LineChart className="w-4 h-4 text-emerald-600" />
          {c.code} · {pick(c.name, lang)}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs tabular-nums">
          <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <div className="text-[10px] text-ink-500">{tx({ vi: 'Giá mỗi tấn', en: 'Price per tonne', zh: '每吨价格' })}</div>
            <div className="text-lg font-extrabold">{q ? formatNative(q.native, c.currency, lang) : '—'}</div>
            {c.currency !== 'VND' && q && <div className="text-[11px] text-ink-500">≈ {formatVnd(q.vnd, lang)}</div>}
          </div>
          <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <div className="text-[10px] text-ink-500">{c.group === 'project' ? tx({ vi: 'Loại giá', en: 'Price type', zh: '价格类型' }) : tx({ vi: 'Ngày của giá', en: 'Price date', zh: '价格日期' })}</div>
            <div className="text-sm font-bold">{c.group === 'project' ? tx({ vi: 'Do VNEconomics đặt', en: 'Set by VNEconomics', zh: 'VNEconomics 设定' }) : formatDate(c.refAsOf, lang)}</div>
          </div>
          <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-ink-500">{tx({ vi: 'Thị trường', en: 'Market', zh: '市场' })}</div>
            <div className="text-[12px] font-bold">{pick(c.market, lang)}</div>
          </div>
        </div>
        {c.symbol === 'CO2:VN25' && <Vn25Trades lang={lang} />}
        <p className="text-xs text-ink-700 dark:text-ink-200 leading-relaxed">{pick(c.note, lang)}</p>
        <div className="text-[11px] text-ink-500 flex flex-wrap items-center gap-1">
          <span className="font-semibold">{tx({ vi: 'Nguồn:', en: 'Source:', zh: '来源：' })}</span>
          <span>{pick(c.source, lang)}</span>
          {c.group !== 'project' && (
            <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-[#146EBE] hover:underline">
              <ExternalLink className="w-3 h-3" />
              {tx({ vi: 'xem', en: 'open', zh: '查看' })}
            </a>
          )}
        </div>
        <p className="text-[10px] text-ink-500">
          {tx({
            vi: 'Giá tham chiếu không có diễn biến trong ngày nên không vẽ biểu đồ. Trên sàn mô phỏng, lệnh khớp với nhà tạo lập VNEconomics quanh giá này; giá tính bằng đồng chỉ đổi khi tỷ giá đổi.',
            en: 'A reference price has no intraday path, so there is no chart. On the simulator, orders fill against the VNEconomics dealer around this price; the VND price moves only with the exchange rate.',
            zh: '参考价没有日内走势，因此不绘制图表。在模拟平台上，订单围绕该价格与 VNEconomics 做市商成交；越南盾价格仅随汇率变动。',
          })}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-sm flex flex-wrap items-center gap-1.5">
          <LineChart className="w-4 h-4 text-emerald-600" />
          {tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格走势' })} {c.code} ({c.currency}/t)
          {history && (
            <span className={`text-[11px] font-bold ${chg >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {chg >= 0 ? '+' : ''}
              {chg.toLocaleString(loc, { maximumFractionDigits: 2 })}%
            </span>
          )}
        </h2>
        <div className="flex gap-1 overflow-x-auto">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRange(r.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${range === r.id ? 'bg-emerald-700 text-white' : 'bg-paper-200 dark:bg-ink-800 hover:bg-emerald-500/20'}`}
            >
              {pick(r.label, lang)}
            </button>
          ))}
        </div>
      </div>
      {history ? (
        <StockHistoryChart history={history} lang={lang} refLine={range === '1d' ? refLine : undefined} decimals={2} />
      ) : (
        <div className="h-[260px] sm:h-[320px] grid place-items-center text-xs text-ink-500">
          {loading ? tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '正在加载图表…' }) : tx({ vi: 'Chưa có dữ liệu cho khung thời gian này (sàn có thể đang nghỉ). Thử khung 1 tháng hoặc 1 năm.', en: 'No data for this range yet (the exchange may be closed). Try 1M or 1Y.', zh: '该时间范围暂无数据（交易所可能休市）。请尝试 1 月或 1 年。' })}
        </div>
      )}
      <p className="text-[10px] text-ink-500">
        {c.kind === 'proxy'
          ? tx({
              vi: 'Giá CCA ước tính = nến quỹ KraneShares KCCA × (32,88 USD ÷ 17,344 USD, giá đấu giá và giá quỹ ngày 18/11/2026). Quỹ nắm hợp đồng tương lai CCA nên đi sát giá hạn ngạch nhưng không trùng khớp.',
              en: 'Estimated CCA = KraneShares KCCA candles × (USD 32.88 ÷ USD 17.344, the auction price and the fund price on 18 Nov 2026). The fund holds CCA futures, so it tracks allowances closely but not exactly.',
              zh: 'CCA 估算价 = KraneShares KCCA K 线 ×（32.88 美元 ÷ 17.344 美元，即 2026 年 11 月 18 日拍卖价与基金价）。该基金持有 CCA 期货，走势接近但不完全等同于配额价格。',
            })
          : tx({
              vi: 'Giá quỹ SparkChange Physical Carbon EUA ETC (mỗi chứng chỉ ứng với 1 tấn EUA lưu ký thật) từ Yahoo Finance. Đường vàng nét đứt là giá đóng cửa hôm trước.',
              en: 'SparkChange Physical Carbon EUA ETC (each share backed by one tonne of EUA held in custody), from Yahoo Finance. The dashed gold line is the previous close.',
              zh: 'SparkChange 实物碳 EUA ETC（每份由托管的 1 吨 EUA 支持），数据来自 Yahoo Finance。金色虚线为前一日收盘价。',
            })}
      </p>
    </section>
  );
};

/** The two public VN2025 trades so far. */
const Vn25Trades: React.FC<{ lang: CarbonLang }> = ({ lang }) => {
  const rows = [
    { date: '2026-06-29', tons: '≈ 1.200', price: tx({ vi: 'cao nhất 136.000 · đóng cửa 130.000', en: 'high 136,000 · close 130,000', zh: '最高 136,000 · 收盘 130,000' }), value: tx({ vi: '161,7 triệu đồng', en: 'VND 161.7 m', zh: '1.617 亿越南盾' }) },
    { date: '2026-09-15', tons: '100', price: tx({ vi: 'chưa công bố', en: 'not published', zh: '未公布' }), value: '—' },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[11px] tabular-nums">
        <thead>
          <tr className="text-ink-500 text-left">
            <th className="py-1 pr-2 font-semibold">{tx({ vi: 'Phiên', en: 'Session', zh: '交易日' })}</th>
            <th className="py-1 pr-2 font-semibold">{tx({ vi: 'Khối lượng (tấn)', en: 'Volume (t)', zh: '成交量（吨）' })}</th>
            <th className="py-1 pr-2 font-semibold">{tx({ vi: 'Giá (đ/tấn)', en: 'Price (VND/t)', zh: '价格（越南盾/吨）' })}</th>
            <th className="py-1 font-semibold">{tx({ vi: 'Giá trị', en: 'Value', zh: '成交额' })}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.date} className="border-t border-paper-200 dark:border-ink-800">
              <td className="py-1 pr-2 font-semibold">{formatDate(r.date, lang)}</td>
              <td className="py-1 pr-2">{r.tons}</td>
              <td className="py-1 pr-2">{r.price}</td>
              <td className="py-1">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
