import React from 'react';
import { BarChart3, Leaf, Radio } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  CARBON_INSTRUMENTS,
  CBAM_PRICES,
  GROUPS,
  formatDate,
  formatNative,
  formatVnd,
  locOf,
  pick,
  type CarbonInstrument,
  type CarbonLang,
  type CarbonQuote,
} from './carbonSimModel.ts';

const Spark: React.FC<{ values: number[]; up: boolean }> = ({ values, up }) => {
  if (values.length < 2) return null;
  const W = 64;
  const H = 20;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * W).toFixed(1)} ${(H - ((v - min) / span) * H).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-16 h-5" aria-hidden>
      <path d={d} fill="none" stroke={up ? '#059669' : '#E11D48'} strokeWidth={1.5} />
    </svg>
  );
};

export const KindBadge: React.FC<{ c: CarbonInstrument; q?: CarbonQuote; tradable: boolean }> = ({ c, q, tradable }) => {
  if (c.kind === 'reference') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300">
        {c.group === 'project' ? tx({ vi: 'Giá mô phỏng', en: 'Simulated', zh: '模拟价' }) : tx({ vi: 'Giá tham chiếu', en: 'Reference', zh: '参考价' })}
      </span>
    );
  }
  const live = q?.fromFeed;
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
        live && tradable ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${live && tradable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
      {c.kind === 'proxy' ? tx({ vi: 'Ước tính theo quỹ', en: 'ETF-based', zh: '按 ETF 估算' }) : tx({ vi: 'Giá thật', en: 'Live', zh: '实时' })}
      {live && !tradable ? ` · ${tx({ vi: 'sàn nghỉ', en: 'closed', zh: '休市' })}` : ''}
    </span>
  );
};

interface BoardProps {
  lang: CarbonLang;
  quotes: Record<string, CarbonQuote>;
  tradable: Record<string, boolean>;
  selected: string;
  onSelect: (symbol: string) => void;
}

/** All instruments grouped by market, each with its native price, VND price and source date. */
export const CarbonBoard: React.FC<BoardProps> = ({ lang, quotes, tradable, selected, onSelect }) => {
  const loc = locOf(lang);
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3">
      <h2 className="font-bold text-sm flex items-center gap-1.5">
        <Radio className="w-4 h-4 text-emerald-600" />
        {tx({ vi: 'Bảng giá carbon', en: 'Carbon price board', zh: '碳价行情' })}
        <span className="text-[11px] font-normal text-ink-500">{tx({ vi: '· giá mỗi tấn CO2e, quy đổi sang đồng theo tỷ giá thật', en: '· per tonne of CO2e, converted to VND at live FX', zh: '· 每吨二氧化碳当量价格，按实时汇率折算越南盾' })}</span>
      </h2>
      {GROUPS.map((g) => {
        const list = CARBON_INSTRUMENTS.filter((c) => c.group === g.id);
        return (
          <div key={g.id} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2 text-[11px]">
              <span className="font-bold uppercase tracking-wide text-ink-600 dark:text-ink-300">{pick(g.label, lang)}</span>
              <span className="text-ink-500">{pick(g.hint, lang)}</span>
            </div>
            <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
              {list.map((c) => {
                const q = quotes[c.symbol];
                const active = c.symbol === selected;
                const chg = q?.changePct ?? 0;
                return (
                  <button
                    key={c.symbol}
                    type="button"
                    onClick={() => onSelect(c.symbol)}
                    aria-pressed={active}
                    className={`text-left p-2.5 rounded-xl border transition-colors ${
                      active ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-emerald-600' : 'border-paper-300 dark:border-ink-800 hover:border-emerald-500 bg-paper-50 dark:bg-ink-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                          <span className="font-extrabold text-sm">{c.code}</span>
                          {c.group === 'project' && <Leaf className="w-3.5 h-3.5 text-emerald-600" />}
                        </div>
                        <div className="text-[11px] text-ink-500 truncate">{pick(c.name, lang)}</div>
                      </div>
                      <span className="hidden sm:inline-flex shrink-0">
                        <KindBadge c={c} q={q} tradable={Boolean(tradable[c.symbol])} />
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-2 gap-y-0.5 tabular-nums">
                      <div>
                        <div className="text-sm sm:text-base font-extrabold">{q ? formatNative(q.native, c.currency, lang) : '—'}</div>
                        <div className="text-[11px] text-ink-600 dark:text-ink-300">
                          {q && c.currency !== 'VND' ? `≈ ${formatVnd(q.vnd, lang)}` : tx({ vi: 'mỗi tấn CO2e', en: 'per tCO2e', zh: '每吨' })}
                        </div>
                      </div>
                      <div className="text-right">
                        {q?.fromFeed ? (
                          <>
                            <Spark values={q.spark} up={chg >= 0} />
                            <div className={`text-[11px] font-bold ${chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : 'text-ink-500'}`}>
                              {chg > 0 ? '+' : ''}
                              {chg.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                            </div>
                          </>
                        ) : (
                          <div className="text-[10px] text-ink-500">{c.group === 'project' ? tx({ vi: 'VNEconomics đặt', en: 'set by VNEconomics', zh: 'VNEconomics 设定' }) : formatDate(c.refAsOf, lang)}</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
};

interface MapProps {
  lang: CarbonLang;
  quotes: Record<string, CarbonQuote>;
  eurVnd: number;
}

/** Horizontal bars: what one tonne of CO2e costs in each market, in VND. */
export const CarbonPriceMap: React.FC<MapProps> = ({ lang, quotes, eurVnd }) => {
  const latestCbam = CBAM_PRICES[CBAM_PRICES.length - 1];
  const rows = [
    ...CARBON_INSTRUMENTS.filter((c) => c.group !== 'project').map((c) => ({ key: c.symbol, label: c.code, name: pick(c.name, lang), color: c.color, vnd: quotes[c.symbol]?.vnd ?? 0, note: '' })),
    {
      key: 'CBAM',
      label: 'CBAM',
      name: tx({ vi: `Chứng chỉ CBAM của EU, ${latestCbam.quarter}`, en: `EU CBAM certificate, ${latestCbam.quarter}`, zh: `欧盟 CBAM 证书，${latestCbam.quarter}` }),
      color: '#1D4ED8',
      vnd: Math.round(latestCbam.eur * eurVnd),
      note: '',
    },
  ]
    .filter((r) => r.vnd > 0)
    .sort((a, b) => b.vnd - a.vnd);
  const max = Math.max(...rows.map((r) => r.vnd), 1);
  const vn = quotes['CO2:VN25']?.vnd ?? 0;
  const euRatio = vn > 0 ? Math.round((quotes['CO2:EUA']?.vnd ?? 0) / vn) : 0;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2">
      <h2 className="font-bold text-sm flex items-center gap-1.5">
        <BarChart3 className="w-4 h-4 text-emerald-600" />
        {tx({ vi: 'Một tấn CO2e giá bao nhiêu ở mỗi thị trường?', en: 'What does a tonne of CO2e cost in each market?', zh: '各市场每吨二氧化碳当量价格是多少？' })}
      </h2>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[64px_1fr_auto] sm:grid-cols-[72px_1fr_auto] items-center gap-2 text-[11px] tabular-nums">
            <span className="font-bold truncate" title={r.name}>
              {r.label}
            </span>
            <div className="h-4 rounded bg-paper-200 dark:bg-ink-800 overflow-hidden" title={r.name}>
              <div className="h-full rounded" style={{ width: `${Math.max(1.5, (r.vnd / max) * 100)}%`, background: r.color }} />
            </div>
            <span className="font-semibold text-right">
              {formatVnd(r.vnd, lang)}
              {vn > 0 && r.key !== 'CO2:VN25' ? <span className="text-ink-500 font-normal"> · {(r.vnd / vn).toLocaleString(locOf(lang), { maximumFractionDigits: 1 })}×</span> : null}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-ink-500">
        {tx({
          vi: `Số "×" là bội số so với giá hạn ngạch Việt Nam VN2025. Giá carbon châu Âu đang cao gấp khoảng ${euRatio} lần Việt Nam: khoảng cách này chính là phần doanh nghiệp xuất khẩu thép, xi măng có thể phải trả qua CBAM khi EU thu hẹp hạn ngạch miễn phí.`,
          en: `The "×" figure is the multiple of Vietnam’s VN2025 price. EU carbon currently costs about ${euRatio} times Vietnam’s: that gap is roughly what steel and cement exporters may pay through CBAM as the EU phases out free allocation.`,
          zh: `“×”表示相对越南 VN2025 价格的倍数。欧盟碳价目前约为越南的 ${euRatio} 倍：随着欧盟逐步取消免费配额，这一差距大致就是钢铁、水泥出口企业可能通过 CBAM 支付的成本。`,
        })}
      </p>
    </section>
  );
};
