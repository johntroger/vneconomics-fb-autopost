import React from 'react';
import { Building2, Clock, Info, Layers } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { FxBanksData } from '../../market/fx/fxModel.ts';
import { formatCompact } from '../crypto/cryptoTerminalModel.ts';
import {
  POLICY_RATES_AS_OF,
  STANDARD_LOT,
  carryPct,
  formatRate,
  pairLabelOf,
  pick,
  policyRate,
  rangePosition,
  type FxBook,
  type FxLang,
  type FxPair,
  type FxQuote,
} from './forexSimModel.ts';

const loc = (lang: FxLang) => (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');

interface CardProps {
  lang: FxLang;
  x: FxPair;
  q: FxQuote | undefined;
  vnd: Record<string, number>;
  banks: FxBanksData | null;
  now: Date;
}

/** Pair specification, policy rates and carry, 52-week range and (for dong pairs) real bank quotes. */
export const ForexPairCard: React.FC<CardProps> = ({ lang, x, q, vnd, banks, now }) => {
  const l = loc(lang);
  const pipLot = STANDARD_LOT * x.pip;
  const baseRate = policyRate(x.base, now);
  const quoteRate = policyRate(x.quote, now);
  const carry = carryPct(x, now);
  const lotVnd = STANDARD_LOT * (vnd[x.base] || 0);
  const pos = q ? rangePosition(q.price, q.low52, q.high52) : 50;
  const pct = (v: number) => `${v.toLocaleString(l, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

  const rows: Array<[string, React.ReactNode]> = [
    [tx({ vi: 'Tiền cơ sở / định giá', en: 'Base / quote currency', zh: '基础 / 报价货币' }), `${x.base} / ${x.quote}`],
    [tx({ vi: '1 pip', en: '1 pip', zh: '1 点' }), `${x.pip.toLocaleString(l, { maximumFractionDigits: 4 })} ${x.quote}`],
    [tx({ vi: 'Lot chuẩn', en: 'Standard lot', zh: '标准手' }), `${STANDARD_LOT.toLocaleString(l)} ${x.base}${lotVnd > 0 ? ` ≈ ${formatCompact(lotVnd, lang)} ${tx({ vi: 'đồng', en: 'VND', zh: '越南盾' })}` : ''}`],
    [tx({ vi: 'Giá trị 1 pip của 1 lot', en: 'Pip value of 1 lot', zh: '1 手每点价值' }), `${pipLot.toLocaleString(l, { maximumFractionDigits: 2 })} ${x.quote}`],
    [tx({ vi: 'Spread điển hình', en: 'Typical spread', zh: '典型点差' }), `${x.spreadPips.toLocaleString(l)} pip`],
    [tx({ vi: 'Đòn bẩy tối đa', en: 'Max leverage', zh: '最高杠杆' }), `${x.maxLeverage}x`],
  ];
  if (baseRate || quoteRate) {
    rows.push([
      tx({ vi: 'Lãi suất điều hành', en: 'Policy rates', zh: '政策利率' }),
      `${x.base} ${baseRate ? `${pct(baseRate.rate)} (${baseRate.bank})` : '—'} · ${x.quote} ${quoteRate ? `${pct(quoteRate.rate)} (${quoteRate.bank})` : '—'}`,
    ]);
  }
  if (carry !== null) {
    rows.push([
      tx({ vi: 'Chênh lệch lãi suất (carry)', en: 'Rate differential (carry)', zh: '利差（套息）' }),
      <span key="c" className={carry > 0 ? 'text-emerald-600' : carry < 0 ? 'text-rose-600' : ''}>
        {carry > 0 ? '+' : ''}
        {carry.toLocaleString(l, { maximumFractionDigits: 2 })} {tx({ vi: 'điểm %: lệnh Mua', en: 'pp: a long', zh: '个百分点：做多' })}{' '}
        {carry >= 0 ? tx({ vi: 'được hưởng', en: 'earns', zh: '赚取' }) : tx({ vi: 'phải trả', en: 'pays', zh: '支付' })}
      </span>,
    ]);
  }

  const bankRows = x.group === 'vnd' && banks ? banks.banks.map((b) => ({ name: b.name, r: b.rates[x.base], stale: b.stale })).filter((b) => b.r && b.r.sell > 0) : [];

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3 text-xs">
      <h2 className="font-bold text-sm flex items-center gap-1.5">
        <Info className="w-4 h-4 text-teal-600" />
        {tx({ vi: 'Thông số cặp tiền', en: 'Pair specs', zh: '货币对规格' })} {pairLabelOf(x)}
      </h2>
      <dl className="divide-y divide-paper-200 dark:divide-ink-800">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-1.5">
            <dt className="text-ink-500 shrink-0">{k}</dt>
            <dd className="font-semibold text-right">{v}</dd>
          </div>
        ))}
      </dl>
      {q && q.high52 > q.low52 && (
        <div>
          <div className="flex justify-between text-[10px] text-ink-500 mb-1">
            <span>{tx({ vi: 'Thấp 52 tuần', en: '52-week low', zh: '52 周最低' })} {formatRate(q.low52, x.decimals, lang)}</span>
            <span>{tx({ vi: 'Cao 52 tuần', en: '52-week high', zh: '52 周最高' })} {formatRate(q.high52, x.decimals, lang)}</span>
          </div>
          <div className="relative h-1.5 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400">
            <span className="absolute -top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-ink-800 dark:border-white shadow" style={{ left: `calc(${pos}% - 7px)` }} />
          </div>
        </div>
      )}
      <p className="text-[11px] text-ink-600 dark:text-ink-300 leading-relaxed">{pick(x.note, lang)}</p>

      {bankRows.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-paper-200 dark:border-ink-800">
          <h3 className="font-bold text-xs flex items-center gap-1.5 pt-1.5">
            <Building2 className="w-3.5 h-3.5 text-teal-600" />
            {tx({ vi: `Giá ${x.base} tại ngân hàng (đồng)`, en: `${x.base} at Vietnamese banks (VND)`, zh: `越南银行 ${x.base} 牌价（越南盾）` })}
          </h3>
          <table className="w-full text-[11px] tabular-nums">
            <thead className="text-ink-500 text-[10px]">
              <tr>
                <th className="text-left font-semibold py-1">{tx({ vi: 'Ngân hàng', en: 'Bank', zh: '银行' })}</th>
                <th className="text-right font-semibold py-1">{tx({ vi: 'Mua CK', en: 'Buy (transfer)', zh: '买入（转账）' })}</th>
                <th className="text-right font-semibold py-1">{tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {bankRows.map((b) => (
                <tr key={b.name}>
                  <td className="py-1 font-semibold">
                    {b.name}
                    {b.stale ? <span className="text-ink-400"> *</span> : null}
                  </td>
                  <td className="py-1 text-right">{formatRate(b.r!.buyTransfer || b.r!.buyCash, x.decimals, lang)}</td>
                  <td className="py-1 text-right">{formatRate(b.r!.sell, x.decimals, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[10px] text-ink-500 leading-snug">
            {tx({
              vi: 'Giá niêm yết thật, cập nhật 5 phút một lần. Chênh lệch mua–bán ở ngân hàng rộng hơn nhiều so với spread liên ngân hàng trên sàn này: đó là chi phí đổi tiền của người dân.',
              en: 'Real posted rates, refreshed every 5 minutes. The bank buy–sell gap is far wider than the interbank spread here: that is what changing money costs a household.',
              zh: '真实挂牌汇率，每 5 分钟更新。银行买卖价差远大于本交易所的银行间点差：这正是居民换汇的成本。',
            })}
          </p>
        </div>
      )}

      {(baseRate || quoteRate) && (
        <p className="text-[10px] text-ink-500">
          {tx({ vi: 'Lãi suất điều hành cập nhật', en: 'Policy rates as of', zh: '政策利率更新于' })}{' '}
          {new Intl.DateTimeFormat(l, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${POLICY_RATES_AS_OF}T00:00:00Z`))}.{' '}
          {tx({ vi: 'Sàn mô phỏng không tính swap qua đêm.', en: 'The simulator charges no overnight swap.', zh: '模拟交易所不收取隔夜掉期。' })}
        </p>
      )}
    </section>
  );
};

interface BookProps {
  lang: FxLang;
  x: FxPair;
  book: FxBook;
  mid: number;
  changePct: number;
  thin: boolean;
  onPick: (price: number) => void;
}

export const ForexBookPanel: React.FC<BookProps> = ({ lang, x, book, mid, changePct, thin, onPick }) => {
  const maxSize = Math.max(1, ...book.asks.map((l) => l.sizeM), ...book.bids.map((l) => l.sizeM));
  const row = (lv: FxBook['asks'][number], side: 'ask' | 'bid') => (
    <button
      key={`${side}-${lv.price}`}
      type="button"
      onClick={() => onPick(lv.price)}
      title={tx({ vi: 'Bấm để dùng tỷ giá này cho lệnh giới hạn', en: 'Click to use this rate for a limit order', zh: '点击以将此汇率用于限价单' })}
      className="relative w-full grid grid-cols-2 gap-1 py-[3px] px-1.5 text-[11px] tabular-nums rounded hover:bg-paper-200/70 dark:hover:bg-ink-800/70"
    >
      <span aria-hidden className={`absolute inset-y-0 right-0 rounded ${side === 'ask' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`} style={{ width: `${(lv.sizeM / maxSize) * 100}%` }} />
      <span className={`relative text-left font-semibold ${side === 'ask' ? 'text-rose-600' : 'text-emerald-600'}`}>{formatRate(lv.price, x.decimals, lang)}</span>
      <span className="relative text-right text-ink-600 dark:text-ink-300">{lv.sizeM}M</span>
    </button>
  );
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 space-y-2">
      <h2 className="font-bold text-xs uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
        <Layers className="w-4 h-4 text-teal-600" />
        {tx({ vi: 'Giá chào của nhà tạo lập', en: 'Dealer quotes', zh: '做市商报价' })}
      </h2>
      <div className="grid grid-cols-2 gap-1 px-1.5 text-[10px] text-ink-400">
        <span>{x.quote}</span>
        <span className="text-right">{tx({ vi: `Khối lượng (${x.base})`, en: `Size (${x.base})`, zh: `数量（${x.base}）` })}</span>
      </div>
      <div>{[...book.asks].reverse().map((lv) => row(lv, 'ask'))}</div>
      <div className="py-1.5 text-center rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
        <span className={`text-sm font-extrabold tabular-nums ${changePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatRate(mid, x.decimals, lang)}</span>
        <span className="ml-1.5 text-[10px] text-ink-500">mid · spread {book.spreadPips.toLocaleString(loc(lang), { maximumFractionDigits: 1 })} pip</span>
      </div>
      <div>{book.bids.map((lv) => row(lv, 'bid'))}</div>
      <p className="flex gap-1 text-[10px] text-ink-500 leading-snug">
        <Clock className="w-3 h-3 shrink-0 mt-px" />
        {thin
          ? tx({ vi: 'Thanh khoản mỏng (chỉ còn phiên Sydney): spread đang gấp đôi. ', en: 'Thin liquidity (only Sydney open): spreads are doubled. ', zh: '流动性稀薄（仅悉尼开市）：点差加倍。' })
          : ''}
        {tx({
          vi: 'Tỷ giá giữa (mid) là thật. Ngoại hối giao dịch phi tập trung nên không có sổ lệnh công khai: giá chào mua/bán dựng quanh tỷ giá thật theo spread điển hình, khối lượng là minh họa (M = triệu đơn vị).',
          en: 'The mid rate is real. FX trades over the counter, so there is no public book: bid/ask levels are built around the real rate with the typical spread; sizes are illustrative (M = million units).',
          zh: '中间价为真实汇率。外汇为场外交易，没有公开订单簿：买卖档位按典型点差围绕真实汇率构建，数量为示意（M = 百万单位）。',
        })}
      </p>
    </section>
  );
};
