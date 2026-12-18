import React, { useState } from 'react';
import { BarChart3, BookOpen, Briefcase, Download, History, Shield, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { SimExchangePosition, SimLimitOrder, SimTradeSettlement } from '../simExchangeService.ts';
import {
  fmtPrice,
  fmtQty,
  fmtVne,
  historyToCsv,
  lotView,
  performance,
  reasonLabel,
  sellableQty,
  shortDate,
  signed,
  type SimLang,
  type StockSimOrder,
  type VnParts,
} from './stockSimModel.ts';

interface Props {
  lang: SimLang;
  positions: SimExchangePosition[];
  orders: StockSimOrder[];
  legacyLimits: SimLimitOrder[];
  history: SimTradeSettlement[];
  marks: Record<string, number>;
  now: VnParts;
  onSelect: (symbol: string) => void;
  onSell: (pos: SimExchangePosition) => void;
  /** old fractional lots or tickers without a price: sell the whole lot at once */
  onSellWhole: (pos: SimExchangePosition, price: number) => void;
  onCancel: (id: string) => void;
  onCancelLegacy: (id: string) => void;
  onSetConditions: (pos: SimExchangePosition, tp?: number, sl?: number) => void;
}

type Tab = 'holdings' | 'orders' | 'history' | 'stats';

export const StockSimPortfolio: React.FC<Props> = (p) => {
  const { lang, positions, orders, legacyLimits, history, marks, now } = p;
  const [tab, setTab] = useState<Tab>('holdings');
  const [editing, setEditing] = useState<string | null>(null);
  const [tp, setTp] = useState('');
  const [sl, setSl] = useState('');
  const perf = performance(history);

  const tabBtn = (id: Tab, icon: React.ReactNode, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${tab === id ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'}`}
    >
      {icon}
      {label}
    </button>
  );

  const downloadCsv = () => {
    const blob = new Blob([`\uFEFF${historyToCsv(history, lang)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vneconomics-so-lenh-chung-khoan.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const empty = (text: string) => <p className="text-xs text-ink-500 py-6 text-center">{text}</p>;
  const th = 'py-2 px-1.5 font-semibold';

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-3">
      <div className="flex gap-1.5 overflow-x-auto border-b border-paper-200 dark:border-ink-800 pb-2.5 text-xs">
        {tabBtn('holdings', <Briefcase className="w-3.5 h-3.5" />, `${tx({ vi: 'Danh mục', en: 'Holdings', zh: '持仓' })} (${positions.length})`)}
        {tabBtn('orders', <BookOpen className="w-3.5 h-3.5" />, `${tx({ vi: 'Sổ lệnh chờ', en: 'Open orders', zh: '委托' })} (${orders.length + legacyLimits.length})`)}
        {tabBtn('history', <History className="w-3.5 h-3.5" />, `${tx({ vi: 'Lịch sử bán', en: 'Sales', zh: '卖出记录' })} (${history.length})`)}
        {tabBtn('stats', <BarChart3 className="w-3.5 h-3.5" />, tx({ vi: 'Hiệu suất', en: 'Performance', zh: '绩效' }))}
      </div>

      {tab === 'holdings' &&
        (positions.length === 0 ? (
          empty(tx({ vi: 'Chưa có cổ phiếu nào. Chọn một mã trên bảng giá và đặt lệnh mua.', en: 'No shares yet. Pick a ticker on the board and place a buy order.', zh: '暂无持股。请在行情表中选择股票并下买单。' }))
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left tabular-nums">
              <thead>
                <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                  <th className={th}>{tx({ vi: 'Mã', en: 'Ticker', zh: '代码' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'KL', en: 'Shares', zh: '数量' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Khả dụng', en: 'Sellable', zh: '可卖' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Giá vốn', en: 'Avg cost', zh: '成本价' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Thị giá', en: 'Market', zh: '市价' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Giá trị', en: 'Value', zh: '市值' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Lãi/lỗ sau phí, thuế', en: 'P/L after costs', zh: '扣费后盈亏' })}</th>
                  <th className={`${th} text-right`}>{tx({ vi: 'Thao tác', en: 'Action', zh: '操作' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {positions.map((pos) => {
                  const hasMark = marks[pos.symbol] > 0;
                  const mark = hasMark ? marks[pos.symbol] : pos.entryPriceVne;
                  const v = lotView(pos, mark, now);
                  const legacy = !Number.isInteger(pos.units) || !hasMark;
                  const free = sellableQty(pos, orders, now);
                  const isEditing = editing === pos.id;
                  return (
                    <React.Fragment key={pos.id}>
                      <tr>
                        <td className="py-2 px-1.5">
                          <button type="button" onClick={() => p.onSelect(pos.symbol)} className="font-bold hover:underline">{pos.symbol}</button>
                          {(pos.takeProfitVne || pos.stopLossVne) && (
                            <div className="text-[10px] text-ink-500">
                              {pos.takeProfitVne ? `TP ${fmtPrice(pos.takeProfitVne, lang)} ` : ''}
                              {pos.stopLossVne ? `SL ${fmtPrice(pos.stopLossVne, lang)}` : ''}
                            </div>
                          )}
                          {!hasMark && <div className="text-[10px] text-amber-600">{tx({ vi: 'Mã không còn trên sàn mô phỏng', en: 'Ticker no longer on the simulator', zh: '该代码已不在模拟交易所' })}</div>}
                        </td>
                        <td className="py-2 px-1.5 text-right">{fmtQty(v.qty, lang)}</td>
                        <td className="py-2 px-1.5 text-right">
                          {v.settled ? (
                            fmtQty(legacy ? v.qty : free, lang)
                          ) : (
                            <span className="text-amber-600" title={tx({ vi: 'Cổ phiếu chưa về (T+2)', en: 'Shares not yet settled (T+2)', zh: '股票未到账（T+2）' })}>
                              {tx({ vi: 'Về', en: 'On', zh: '到账' })} {shortDate(pos.settleDate as string)}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-1.5 text-right">{fmtPrice(v.avgPrice, lang)}</td>
                        <td className="py-2 px-1.5 text-right font-semibold">{fmtPrice(mark, lang)}</td>
                        <td className="py-2 px-1.5 text-right">{fmtVne(v.marketValue, lang, 1)}</td>
                        <td className={`py-2 px-1.5 text-right font-bold ${v.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {signed(v.pnl, lang, 1)} ({signed(v.pnlPct, lang, 2)}%)
                        </td>
                        <td className="py-2 px-1.5 text-right whitespace-nowrap">
                          {legacy ? (
                            <button type="button" onClick={() => p.onSellWhole(pos, mark)} className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold">
                              {tx({ vi: 'Bán hết', en: 'Sell all', zh: '全部卖出' })}
                            </button>
                          ) : (
                            <span className="inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(isEditing ? null : pos.id);
                                  setTp(pos.takeProfitVne ? String(pos.takeProfitVne) : '');
                                  setSl(pos.stopLossVne ? String(pos.stopLossVne) : '');
                                }}
                                title={tx({ vi: 'Lệnh điều kiện chốt lời, cắt lỗ', en: 'Conditional take-profit / stop-loss', zh: '条件止盈止损单' })}
                                className="px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 font-bold inline-flex items-center gap-1"
                              >
                                <Shield className="w-3.5 h-3.5" /> TP/SL
                              </button>
                              <button type="button" onClick={() => p.onSell(pos)} className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold">
                                {tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })}
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                      {isEditing && (
                        <tr>
                          <td colSpan={8} className="pb-3 px-1.5">
                            <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 flex flex-wrap items-end gap-2">
                              <label className="text-[11px]">
                                <span className="block text-ink-500 mb-0.5">{tx({ vi: 'Chốt lời khi giá ≥', en: 'Take profit at ≥', zh: '价格 ≥ 时止盈' })}</span>
                                <input type="number" step="any" value={tp} onChange={(e) => setTp(e.target.value)} className="w-28 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900" />
                              </label>
                              <label className="text-[11px]">
                                <span className="block text-ink-500 mb-0.5">{tx({ vi: 'Cắt lỗ khi giá ≤', en: 'Stop loss at ≤', zh: '价格 ≤ 时止损' })}</span>
                                <input type="number" step="any" value={sl} onChange={(e) => setSl(e.target.value)} className="w-28 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900" />
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  p.onSetConditions(pos, Number(tp) || undefined, Number(sl) || undefined);
                                  setEditing(null);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#146EBE] text-white text-xs font-bold"
                              >
                                {tx({ vi: 'Lưu', en: 'Save', zh: '保存' })}
                              </button>
                              <p className="w-full text-[10px] text-ink-500">
                                {tx({ vi: 'Lệnh điều kiện chỉ kích hoạt trong phiên liên tục, khi cổ phiếu đã về tài khoản, và bán toàn bộ lô theo sổ lệnh lúc đó.', en: 'Conditional orders only trigger in continuous trading once the shares have settled, and sell the whole lot against the book at that moment.', zh: '条件单仅在连续竞价时段且股票已到账时触发，并按当时盘口卖出整批持股。' })}
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}

      {tab === 'orders' &&
        (orders.length + legacyLimits.length === 0 ? (
          empty(tx({ vi: 'Không có lệnh chờ khớp.', en: 'No open orders.', zh: '暂无委托。' }))
        ) : (
          <div className="space-y-2 text-xs tabular-nums">
            {orders.map((o) => (
              <div key={o.id} className="p-2.5 rounded-xl border border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-extrabold text-white ${o.side === 'buy' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                    {o.side === 'buy' ? tx({ vi: 'MUA', en: 'BUY', zh: '买' }) : tx({ vi: 'BÁN', en: 'SELL', zh: '卖' })}
                  </span>
                  <button type="button" onClick={() => p.onSelect(o.symbol)} className="font-bold hover:underline">{o.symbol}</button>
                  <span>
                    {o.type} · {fmtQty(o.qty, lang)} {tx({ vi: 'cp', en: 'sh', zh: '股' })}{o.priceVne ? ` @ ${fmtPrice(o.priceVne, lang)}` : ''}
                  </span>
                  <span className="text-ink-500">
                    {tx({ vi: 'Phiên', en: 'Session', zh: '交易日' })} {shortDate(o.tradeDate)}
                    {o.side === 'buy' ? ` · ${tx({ vi: 'khóa', en: 'blocked', zh: '冻结' })} ${o.lockedVne} VNE` : ''}
                  </span>
                </div>
                <button type="button" onClick={() => p.onCancel(o.id)} className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-600 font-bold inline-flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> {tx({ vi: 'Hủy', en: 'Cancel', zh: '撤单' })}
                </button>
              </div>
            ))}
            {legacyLimits.map((o) => (
              <div key={o.id} className="p-2.5 rounded-xl border border-dashed border-paper-300 dark:border-ink-700 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>{o.pairLabel}</strong> · LO @ {o.limitPriceVne} ({o.marginVne} VNE) ·{' '}
                  <span className="text-ink-500">{tx({ vi: 'lệnh của phiên bản cũ, hủy để nhận lại VNE', en: 'order from the old version, cancel to get VNE back', zh: '旧版订单，撤单可退还 VNE' })}</span>
                </span>
                <button type="button" onClick={() => p.onCancelLegacy(o.id)} className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-600 font-bold inline-flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> {tx({ vi: 'Hủy', en: 'Cancel', zh: '撤单' })}
                </button>
              </div>
            ))}
          </div>
        ))}

      {tab === 'history' &&
        (history.length === 0 ? (
          empty(tx({ vi: 'Chưa có giao dịch bán nào.', en: 'No sales yet.', zh: '暂无卖出记录。' }))
        ) : (
          <div className="space-y-2">
            <div className="flex justify-end">
              <button type="button" onClick={downloadCsv} className="px-2.5 py-1 rounded-lg border border-paper-300 dark:border-ink-700 text-[11px] font-bold inline-flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className={th}>{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
                    <th className={th}>{tx({ vi: 'Mã', en: 'Ticker', zh: '代码' })}</th>
                    <th className={`${th} text-right`}>{tx({ vi: 'KL', en: 'Shares', zh: '数量' })}</th>
                    <th className={`${th} text-right`}>{tx({ vi: 'Mua → Bán', en: 'Buy → Sell', zh: '买 → 卖' })}</th>
                    <th className={`${th} text-right`}>{tx({ vi: 'Phí + thuế', en: 'Fee + tax', zh: '费 + 税' })}</th>
                    <th className={`${th} text-right`}>{tx({ vi: 'Lãi/lỗ', en: 'P/L', zh: '盈亏' })}</th>
                    <th className={th}>{tx({ vi: 'Lý do', en: 'Reason', zh: '原因' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {history.slice(0, 40).map((h) => (
                    <tr key={h.id}>
                      <td className="py-1.5 px-1.5 text-ink-500">{shortDate(h.settledAt.slice(0, 10))}</td>
                      <td className="py-1.5 px-1.5 font-bold">{h.symbol}</td>
                      <td className="py-1.5 px-1.5 text-right">{h.qty !== undefined ? fmtQty(h.qty, lang) : '—'}</td>
                      <td className="py-1.5 px-1.5 text-right">{fmtPrice(h.entryPriceVne, lang)} → {fmtPrice(h.exitPriceVne, lang)}</td>
                      <td className="py-1.5 px-1.5 text-right">{fmtVne((h.feeVne || 0) + (h.taxVne || 0), lang, 2)}</td>
                      <td className={`py-1.5 px-1.5 text-right font-bold ${h.pnlVne >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{signed(h.pnlVne, lang)} VNE</td>
                      <td className="py-1.5 px-1.5 text-ink-500">{reasonLabel(h.reason, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {tab === 'stats' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          {[
            { k: tx({ vi: 'Số lệnh bán', en: 'Sales', zh: '卖出笔数' }), v: fmtVne(perf.trades, lang) },
            { k: tx({ vi: 'Tỷ lệ thắng', en: 'Win rate', zh: '胜率' }), v: `${fmtVne(perf.winRate, lang, 1)}%` },
            { k: tx({ vi: 'Tổng lãi/lỗ', en: 'Total P/L', zh: '总盈亏' }), v: `${signed(perf.totalPnl, lang)} VNE`, cls: perf.totalPnl >= 0 ? 'text-emerald-600' : 'text-rose-600' },
            { k: tx({ vi: 'Phí + thuế đã trả', en: 'Fees + tax paid', zh: '已付费用和税' }), v: `${fmtVne(perf.costs, lang, 1)} VNE` },
            { k: tx({ vi: 'Lệnh lãi nhất', en: 'Best sale', zh: '最佳一笔' }), v: `${signed(perf.best, lang)} VNE`, cls: 'text-emerald-600' },
            { k: tx({ vi: 'Lệnh lỗ nhất', en: 'Worst sale', zh: '最差一笔' }), v: `${signed(perf.worst, lang)} VNE`, cls: 'text-rose-600' },
          ].map((s) => (
            <div key={s.k} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <div className="text-[10px] text-ink-500">{s.k}</div>
              <div className={`text-base font-extrabold tabular-nums ${s.cls || ''}`}>{s.v}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
