import React from 'react';
import { Clock, Info, Layers } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  contractCode,
  formatUsd,
  localVnd,
  pick,
  rangePosition,
  sessionHoursVn,
  tickValueUsd,
  type CommodityBook,
  type CommodityContract,
  type CommodityLang,
  type CommodityQuote,
  type SessionStatus,
} from './commoditySimModel.ts';
import { formatCompact, formatVne } from '../crypto/cryptoTerminalModel.ts';

const loc = (lang: CommodityLang) => (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');

/** "08:00 thứ Hai" style label in Vietnam time. */
export function vnTimeLabel(ms: number, lang: CommodityLang): string {
  if (!ms) return '—';
  return new Intl.DateTimeFormat(loc(lang), { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
}

export const SessionBadge: React.FC<{ status: SessionStatus; lang: CommodityLang; className?: string }> = ({ status, lang, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
      status.open ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300'
    } ${className}`}
  >
    <span className={`w-2 h-2 rounded-full ${status.open ? 'bg-emerald-500 animate-pulse' : 'bg-ink-400'}`} />
    {status.open
      ? tx({ vi: `Đang giao dịch · đóng ${vnTimeLabel(status.nextChange, lang)}`, en: `Open · closes ${vnTimeLabel(status.nextChange, lang)}`, zh: `交易中 · ${vnTimeLabel(status.nextChange, lang)}收盘` })
      : tx({ vi: `Phiên đóng · mở lại ${vnTimeLabel(status.nextChange, lang)}`, en: `Closed · reopens ${vnTimeLabel(status.nextChange, lang)}`, zh: `休市 · ${vnTimeLabel(status.nextChange, lang)}开市` })}
  </span>
);

interface CardProps {
  lang: CommodityLang;
  c: CommodityContract;
  q: CommodityQuote | undefined;
  usdVnd: number;
  status: SessionStatus;
  now: Date;
}

export const CommodityContractCard: React.FC<CardProps> = ({ lang, c, q, usdVnd, status, now }) => {
  const hours = sessionHoursVn(c.schedule, now);
  const code = contractCode(c.root, q?.contract ?? null);
  const mxvCode = c.mxv ? contractCode(c.mxv, q?.contract ?? null) : null;
  const local = q ? localVnd(c, q.priceUsd, usdVnd) : 0;
  const localUnit =
    c.local === 'litre' ? tx({ vi: 'đ/lít', en: 'VND/litre', zh: '越南盾/升' }) : c.local === 'tael' ? tx({ vi: 'đ/lượng', en: 'VND/tael', zh: '越南盾/两' }) : tx({ vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' });
  const pos = q ? rangePosition(q.priceUsd, q.low52Usd, q.high52Usd) : 50;
  const monthLabel = q?.contract
    ? new Intl.DateTimeFormat(loc(lang), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(q.contract.year, q.contract.month - 1, 1)))
    : tx({ vi: 'tháng gần nhất', en: 'front month', zh: '近月' });

  const rows: Array<[string, React.ReactNode]> = [
    [tx({ vi: 'Hợp đồng đang theo', en: 'Contract tracked', zh: '跟踪合约' }), <span key="c">{code} <span className="text-ink-500">({monthLabel})</span></span>],
    [tx({ vi: 'Sàn gốc', en: 'Home exchange', zh: '原交易所' }), c.exchange],
    [tx({ vi: 'Mã trên MXV', en: 'MXV code', zh: 'MXV 代码' }), mxvCode ?? tx({ vi: 'MXV chưa niêm yết hợp đồng này', en: 'Not listed on MXV', zh: 'MXV 未上市' })],
    [tx({ vi: 'Quy mô hợp đồng', en: 'Contract size', zh: '合约规模' }), pick(c.sizeUnit, lang)],
    [
      tx({ vi: 'Bước giá', en: 'Tick size', zh: '最小变动价位' }),
      `${c.tickUsd.toLocaleString(loc(lang), { maximumFractionDigits: 5 })} ${pick(c.unit, lang)} = ${tickValueUsd(c).toLocaleString(loc(lang), { maximumFractionDigits: 2 })} USD/${tx({ vi: 'HĐ', en: 'lot', zh: '手' })}`,
    ],
    [
      tx({ vi: 'Giá trị 1 hợp đồng', en: 'Value of 1 contract', zh: '1 手合约价值' }),
      q ? `${formatCompact(q.priceUsd * c.contractSize, lang)} USD ≈ ${formatCompact(q.priceUsd * c.contractSize * usdVnd, lang)} ${tx({ vi: 'đồng', en: 'VND', zh: '越南盾' })}` : '—',
    ],
    [
      tx({ vi: 'Giờ giao dịch (giờ VN, T2–T6)', en: 'Hours (Vietnam, Mon–Fri)', zh: '交易时间（越南时间，周一至周五）' }),
      hours.map((h) => `${h.start}–${h.end}${h.nextDay ? tx({ vi: ' (hôm sau)', en: ' (+1)', zh: '（次日）' }) : ''}`).join(', '),
    ],
  ];

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-sm flex items-center gap-1.5">
          <Info className="w-4 h-4 text-amber-600" />
          {tx({ vi: 'Thông số hợp đồng', en: 'Contract specs', zh: '合约规格' })}
        </h2>
        <SessionBadge status={status} lang={lang} />
      </div>
      <dl className="divide-y divide-paper-200 dark:divide-ink-800">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-1.5">
            <dt className="text-ink-500 shrink-0">{k}</dt>
            <dd className="font-semibold text-right">{v}</dd>
          </div>
        ))}
        {local > 0 && (
          <div className="flex justify-between gap-3 py-1.5">
            <dt className="text-ink-500 shrink-0">{tx({ vi: 'Quy đổi giá thế giới', en: 'World price converted', zh: '国际价格换算' })}</dt>
            <dd className="font-bold text-right text-amber-700 dark:text-amber-300">
              ≈ {Math.round(local).toLocaleString(loc(lang))} {localUnit}
            </dd>
          </div>
        )}
      </dl>
      {q && q.high52Usd > q.low52Usd && (
        <div>
          <div className="flex justify-between text-[10px] text-ink-500 mb-1">
            <span>{tx({ vi: 'Thấp 52 tuần', en: '52-week low', zh: '52 周最低' })} {formatUsd(q.low52Usd, c.decimals, lang)}</span>
            <span>{tx({ vi: 'Cao 52 tuần', en: '52-week high', zh: '52 周最高' })} {formatUsd(q.high52Usd, c.decimals, lang)}</span>
          </div>
          <div className="relative h-1.5 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400">
            <span className="absolute -top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-ink-800 dark:border-white shadow" style={{ left: `calc(${pos}% - 7px)` }} />
          </div>
        </div>
      )}
      <p className="text-[11px] text-ink-600 dark:text-ink-300 leading-relaxed">{pick(c.note, lang)}</p>
    </section>
  );
};

interface BookProps {
  lang: CommodityLang;
  c: CommodityContract;
  book: CommodityBook;
  lastUsd: number;
  changePct: number;
  onPick: (priceVne: number) => void;
}

export const CommodityBookPanel: React.FC<BookProps> = ({ lang, c, book, lastUsd, changePct, onPick }) => {
  const maxLots = Math.max(1, ...book.asks.map((l) => l.contracts), ...book.bids.map((l) => l.contracts));
  const row = (l: CommodityBook['asks'][number], side: 'ask' | 'bid') => (
    <button
      key={`${side}-${l.priceUsd}`}
      type="button"
      onClick={() => onPick(l.priceVne)}
      title={tx({ vi: 'Bấm để dùng giá này cho lệnh giới hạn', en: 'Click to use this price for a limit order', zh: '点击以将此价格用于限价单' })}
      className="relative w-full grid grid-cols-3 gap-1 py-[3px] px-1.5 text-[11px] tabular-nums rounded hover:bg-paper-200/70 dark:hover:bg-ink-800/70"
    >
      <span aria-hidden className={`absolute inset-y-0 right-0 rounded ${side === 'ask' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`} style={{ width: `${(l.contracts / maxLots) * 100}%` }} />
      <span className={`relative text-left font-semibold ${side === 'ask' ? 'text-rose-600' : 'text-emerald-600'}`}>{formatUsd(l.priceUsd, c.decimals, lang)}</span>
      <span className="relative text-right text-ink-700 dark:text-ink-200">{formatVne(l.priceVne, lang)}</span>
      <span className="relative text-right text-ink-500">{l.contracts}</span>
    </button>
  );
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 space-y-2">
      <h2 className="font-bold text-xs uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
        <Layers className="w-4 h-4 text-amber-600" />
        {tx({ vi: 'Giá chào mua / bán', en: 'Bid / ask ladder', zh: '买卖报价' })}
      </h2>
      <div className="grid grid-cols-3 gap-1 px-1.5 text-[10px] text-ink-400">
        <span>USD</span>
        <span className="text-right">VNE</span>
        <span className="text-right">{tx({ vi: 'HĐ', en: 'Lots', zh: '手' })}</span>
      </div>
      <div>{[...book.asks].reverse().map((l) => row(l, 'ask'))}</div>
      <div className="py-1.5 text-center rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
        <span className={`text-sm font-extrabold tabular-nums ${changePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatUsd(lastUsd, c.decimals, lang)}</span>
        <span className="ml-1.5 text-[10px] text-ink-500">
          {tx({ vi: 'giá khớp gần nhất', en: 'last trade', zh: '最新成交' })}
        </span>
      </div>
      <div>{book.bids.map((l) => row(l, 'bid'))}</div>
      <p className="flex gap-1 text-[10px] text-ink-500 leading-snug">
        <Clock className="w-3 h-3 shrink-0 mt-px" />
        {tx({
          vi: 'Giá khớp là giá thật. Sàn không công bố miễn phí sổ lệnh, nên các bước giá mua/bán và số hợp đồng ở đây là minh họa quanh giá thật, cách nhau một bước giá.',
          en: 'The last trade is real. Exchanges do not publish free depth, so these bid/ask levels and lot counts are illustrative, one tick apart around the real price.',
          zh: '最新成交价为真实价格。交易所不免费公布深度，此处买卖档位和手数为围绕真实价格、相隔一个最小变动价位的示意。',
        })}
      </p>
    </section>
  );
};
