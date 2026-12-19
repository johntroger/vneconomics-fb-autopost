import React from 'react';
import { Clock3, Gauge } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  centreSessions,
  currencyStrength,
  fmtHm,
  fxMarketStatus,
  inWindow,
  londonNyOverlap,
  pick,
  vnMinute,
  type FxLang,
  type FxQuote,
} from './forexSimModel.ts';
import { vnTimeLabel } from '../commodity/CommodityContractCard.tsx';

interface Props {
  lang: FxLang;
  quotes: Record<string, FxQuote>;
  now: Date;
}

/** Which currencies each centre moves most. */
const SESSION_FOCUS: Record<string, { vi: string; en: string; zh: string }> = {
  sydney: { vi: 'AUD, NZD sôi động; thanh khoản mỏng nhất ngày', en: 'AUD and NZD active; the thinnest hours', zh: '澳元、纽元活跃；全天流动性最薄' },
  tokyo: { vi: 'JPY, CNH, KRW và các đồng tiền châu Á', en: 'JPY, CNH, KRW and Asian currencies', zh: '日元、人民币、韩元等亚洲货币' },
  london: { vi: 'Hơn 1/3 giao dịch toàn cầu; EUR, GBP, CHF', en: 'Over a third of global turnover; EUR, GBP, CHF', zh: '占全球成交三分之一以上；欧元、英镑、瑞郎' },
  newyork: { vi: 'USD, CAD; số liệu Mỹ (NFP, CPI) ra lúc 20:30 giờ VN (19:30 mùa hè), Fed công bố lúc 02:00 (01:00)', en: 'USD and CAD; US data (NFP, CPI) at 20:30 Vietnam time (19:30 in summer), Fed decisions at 02:00 (01:00)', zh: '美元、加元；美国数据（非农、CPI）越南时间 20:30 公布（夏季 19:30），美联储决议 02:00（01:00）' },
};

/** Bars of one 24 h Vietnam-time track: a window that wraps past midnight becomes two segments. */
function segments(start: number, end: number): Array<[number, number]> {
  return start <= end ? [[start, end]] : [
    [start, 1440],
    [0, end],
  ];
}

/** Trading-centre clock in Vietnam time and today's currency strength. */
export const ForexPulse: React.FC<Props> = ({ lang, quotes, now }) => {
  const market = fxMarketStatus(now);
  const sessions = centreSessions(now);
  const overlap = londonNyOverlap(now);
  const nowMin = vnMinute(now);
  const inOverlap = market.open && inWindow(nowMin, overlap.start, overlap.end);
  const strength = currencyStrength(quotes);
  const maxAbs = Math.max(0.05, ...strength.map((s) => Math.abs(s.pct)));
  const dxy = quotes.DXY;
  const loc = lang === 'vi' ? 'vi-VN' : 'en-US';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <section className="lg:col-span-3 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-sm flex items-center gap-1.5">
            <Clock3 className="w-4 h-4 text-teal-600" />
            {tx({ vi: 'Phiên giao dịch theo giờ Việt Nam', en: 'Trading sessions in Vietnam time', zh: '越南时间交易时段' })}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
              market.open ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${market.open ? 'bg-emerald-500 animate-pulse' : 'bg-ink-400'}`} />
            {market.open
              ? tx({ vi: `Thị trường mở · đóng ${vnTimeLabel(market.nextChange, lang)}`, en: `Market open · closes ${vnTimeLabel(market.nextChange, lang)}`, zh: `市场开放 · ${vnTimeLabel(market.nextChange, lang)}收盘` })
              : tx({ vi: `Nghỉ cuối tuần · mở lại ${vnTimeLabel(market.nextChange, lang)}`, en: `Weekend · reopens ${vnTimeLabel(market.nextChange, lang)}`, zh: `周末休市 · ${vnTimeLabel(market.nextChange, lang)}开市` })}
          </span>
        </div>

        <div className="relative">
          <div className="grid grid-cols-[72px_1fr] gap-x-2 gap-y-1.5 items-center text-[11px]">
            {sessions.map((s) => (
              <React.Fragment key={s.centre.id}>
                <div className="font-semibold flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${s.open ? 'animate-pulse' : 'opacity-40'}`} style={{ background: s.centre.color }} />
                  {pick(s.centre.name, lang)}
                </div>
                <div className="relative h-5 rounded-md bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  {segments(s.startVn, s.endVn).map(([a, b]) => (
                    <div
                      key={a}
                      className="absolute inset-y-0 rounded-md"
                      style={{ left: `${(a / 1440) * 100}%`, width: `${((b - a) / 1440) * 100}%`, background: s.centre.color, opacity: s.open ? 0.9 : 0.35 }}
                    />
                  ))}
                  <span className="absolute inset-0 grid place-items-center text-[10px] font-bold text-ink-900 dark:text-white mix-blend-normal tabular-nums">
                    {fmtHm(s.startVn)}–{fmtHm(s.endVn)}
                  </span>
                </div>
              </React.Fragment>
            ))}
            <div />
            <div className="relative h-4 text-[9px] text-ink-500 tabular-nums">
              {[0, 6, 12, 18, 24].map((h) => (
                <span key={h} className="absolute -translate-x-1/2" style={{ left: `${(h / 24) * 100}%` }}>
                  {String(h % 24).padStart(2, '0')}h
                </span>
              ))}
            </div>
          </div>
          <div className="absolute top-0 bottom-4 w-0.5 bg-amber-500 pointer-events-none" style={{ left: `calc(80px + (100% - 80px) * ${nowMin / 1440})` }} aria-hidden>
            <span className="absolute -top-1 -left-[3px] w-2 h-2 rounded-full bg-amber-500" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {sessions.map((s) => (
            <div key={s.centre.id} className={`p-2 rounded-xl border text-[10px] leading-snug ${s.open ? 'border-transparent' : 'border-paper-200 dark:border-ink-800'}`} style={s.open ? { background: `${s.centre.color}1F` } : undefined}>
              <div className="font-bold text-[11px] flex items-center justify-between gap-1">
                {pick(s.centre.name, lang)}
                <span className={s.open ? 'text-emerald-600' : 'text-ink-400'}>{s.open ? tx({ vi: 'mở', en: 'open', zh: '开市' }) : tx({ vi: 'đóng', en: 'closed', zh: '休市' })}</span>
              </div>
              <div className="text-ink-600 dark:text-ink-300">{pick(SESSION_FOCUS[s.centre.id], lang)}</div>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-ink-600 dark:text-ink-300 leading-relaxed">
          {inOverlap
            ? tx({ vi: 'Đang trong giờ London và New York cùng mở: thanh khoản cao nhất ngày, spread hẹp nhất.', en: 'London and New York are both open now: the most liquid hours, tightest spreads.', zh: '伦敦与纽约同时开市：一天中流动性最高、点差最窄的时段。' })
            : tx({
                vi: `Giờ vàng là lúc London và New York cùng mở, ${fmtHm(overlap.start)}–${fmtHm(overlap.end)} giờ VN. Khi chỉ còn phiên Sydney (sau khi New York đóng, trước khi Tokyo mở), spread trên sàn này rộng gấp đôi.`,
                en: `The best hours are the London–New York overlap, ${fmtHm(overlap.start)}–${fmtHm(overlap.end)} Vietnam time. When only Sydney is open (after New York closes, before Tokyo opens), spreads here double.`,
                zh: `最佳时段为伦敦与纽约重叠时段，越南时间 ${fmtHm(overlap.start)}–${fmtHm(overlap.end)}。仅剩悉尼时段时（纽约收盘后、东京开盘前），本交易所点差加倍。`,
              })}
        </p>
      </section>

      <section className="lg:col-span-2 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-sm flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-teal-600" />
            {tx({ vi: 'Sức mạnh tiền tệ hôm nay', en: 'Currency strength today', zh: '今日货币强弱' })}
          </h2>
          {dxy && (
            <span className="text-[11px] font-bold tabular-nums" title={tx({ vi: 'Chỉ số đô la Mỹ so với rổ 6 đồng tiền', en: 'US dollar index against six currencies', zh: '美元兑六种货币指数' })}>
              DXY {dxy.price.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
              <span className={dxy.changePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {dxy.changePct >= 0 ? '+' : ''}
                {dxy.changePct.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
              </span>
            </span>
          )}
        </div>
        {strength.length === 0 ? (
          <p className="text-xs text-ink-500 py-6 text-center">{tx({ vi: 'Đang tải tỷ giá…', en: 'Loading rates…', zh: '正在加载汇率…' })}</p>
        ) : (
          <div className="space-y-1">
            {strength.map((s) => (
              <div key={s.ccy} className="grid grid-cols-[38px_1fr_52px] items-center gap-2 text-[11px] tabular-nums">
                <span className="font-bold">{s.ccy === 'CNH' ? 'CNY' : s.ccy}</span>
                <div className="relative h-3 rounded bg-paper-200 dark:bg-ink-800">
                  <span className="absolute inset-y-0 left-1/2 w-px bg-ink-400/60" />
                  <span
                    className={`absolute inset-y-0 rounded ${s.pct >= 0 ? 'bg-emerald-500 left-1/2' : 'bg-rose-500 right-1/2'}`}
                    style={{ width: `${(Math.abs(s.pct) / maxAbs) * 50}%` }}
                  />
                </div>
                <span className={`text-right font-semibold ${s.pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {s.pct >= 0 ? '+' : ''}
                  {s.pct.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="text-[10px] text-ink-500 leading-snug">
          {tx({
            vi: 'Thay đổi của mỗi đồng tiền so với USD từ giá đóng cửa hôm trước, trừ đi mức trung bình. Ghép đồng mạnh nhất với đồng yếu nhất cho cặp có xu hướng rõ nhất.',
            en: 'Each currency’s change against the dollar since yesterday’s close, minus the average. Pair the strongest with the weakest for the clearest trend.',
            zh: '各货币自昨日收盘以来兑美元的变动减去平均值。将最强与最弱货币配对，趋势最明显。',
          })}
        </p>
      </section>
    </div>
  );
};
