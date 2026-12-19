import React, { useState } from 'react';
import { Activity, BarChart3, BookOpen, Download, History, Pencil, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  calculateUnrealizedPnlVne,
  type SimExchangePosition,
  type SimLimitOrder,
  type SimTradeSettlement,
} from '../simExchangeService.ts';
import {
  computePerformance,
  cumulativePnlSeries,
  formatVne,
  historyToCsv,
  validateTpSl,
  type TerminalLang,
} from './cryptoTerminalModel.ts';
import { tpSlIssueText } from './CryptoOrderForm.tsx';

type Tab = 'positions' | 'limits' | 'history' | 'performance';

interface Props {
  lang: TerminalLang;
  positions: SimExchangePosition[];
  limits: SimLimitOrder[];
  history: SimTradeSettlement[];
  markVne: Record<string, number>;
  onClose: (pos: SimExchangePosition, markVne: number) => void;
  onCloseAll: () => void;
  onCancelLimit: (id: string) => void;
  onUpdateTpSl: (pos: SimExchangePosition, tp?: number, sl?: number) => void;
  /** CSV file name prefix (default: vneconomics-san-crypto) */
  csvName?: string;
  /** Price formatter (default: VNE prices); forex passes exchange-rate formatting */
  formatPrice?: (v: number) => string;
  /** Unit after a limit price (default: VNE; empty for exchange rates) */
  priceUnit?: string;
}

function reasonLabel(reason: SimTradeSettlement['reason']): string {
  if (reason === 'take_profit') return tx({ vi: "Chốt lời", en: "Take profit", zh: "止盈" });
  if (reason === 'stop_loss') return tx({ vi: "Cắt lỗ", en: "Stop loss", zh: "止损" });
  if (reason === 'liquidated') return tx({ vi: "Thanh lý", en: "Liquidated", zh: "强平" });
  return tx({ vi: "Tự đóng", en: "Manual", zh: "手动" });
}

const Sparkline: React.FC<{ values: number[] }> = ({ values }) => {
  if (values.length < 2) return null;
  const W = 320;
  const H = 80;
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = Math.max(max - min, 1e-9);
  const x = (i: number) => (i / (values.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / span) * H;
  const d = values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const last = values[values.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-20" preserveAspectRatio="none" aria-hidden>
      <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="3 3" />
      <path d={d} fill="none" stroke={last >= 0 ? 'rgb(5 150 105)' : 'rgb(225 29 72)'} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

export const CryptoPortfolio: React.FC<Props> = ({ lang, positions, limits, history, markVne, onClose, onCloseAll, onCancelLimit, onUpdateTpSl, csvName = 'vneconomics-san-crypto', formatPrice, priceUnit = 'VNE' }) => {
  const px = (v: number) => (formatPrice ? formatPrice(v) : formatVne(v, lang));
  const [tab, setTab] = useState<Tab>('positions');
  const [editing, setEditing] = useState<string | null>(null);
  const [tpText, setTpText] = useState('');
  const [slText, setSlText] = useState('');
  const perf = computePerformance(history);
  const series = cumulativePnlSeries(history);
  const dateFmt = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const tabBtn = (id: Tab, icon: React.ReactNode, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${tab === id ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'}`}
    >
      {icon}
      {label}
    </button>
  );

  const exportCsv = () => {
    const blob = new Blob([`\uFEFF${historyToCsv(history)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${csvName}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const startEdit = (p: SimExchangePosition) => {
    setEditing(p.id);
    setTpText(p.takeProfitVne ? String(p.takeProfitVne) : '');
    setSlText(p.stopLossVne ? String(p.stopLossVne) : '');
  };

  const empty = (text: string) => <p className="text-xs text-ink-500 py-6 text-center">{text}</p>;
  const signedVne = (v: number) => `${v >= 0 ? '+' : ''}${formatVne(v, lang, 2)}`;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-5 space-y-4">
      <div className="flex items-center gap-1.5 border-b border-paper-200 dark:border-ink-800 pb-3 text-xs overflow-x-auto">
        {tabBtn('positions', <Activity className="w-3.5 h-3.5" />, `${tx({ vi: "Vị thế", en: "Positions", zh: "持仓" })} (${positions.length})`)}
        {tabBtn('limits', <BookOpen className="w-3.5 h-3.5" />, `${tx({ vi: "Lệnh chờ", en: "Open orders", zh: "挂单" })} (${limits.length})`)}
        {tabBtn('history', <History className="w-3.5 h-3.5" />, `${tx({ vi: "Lịch sử", en: "History", zh: "历史" })} (${history.length})`)}
        {tabBtn('performance', <BarChart3 className="w-3.5 h-3.5" />, tx({ vi: "Hiệu suất", en: "Performance", zh: "绩效" }))}
        {tab === 'positions' && positions.length > 1 && (
          <button type="button" onClick={onCloseAll} className="ml-auto px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 font-bold whitespace-nowrap">
            {tx({ vi: "Đóng tất cả", en: "Close all", zh: "全部平仓" })}
          </button>
        )}
        {tab === 'history' && history.length > 0 && (
          <button type="button" onClick={exportCsv} className="ml-auto px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-bold inline-flex items-center gap-1 whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        )}
      </div>

      {tab === 'positions' &&
        (positions.length === 0 ? (
          empty(tx({ vi: "Chưa có vị thế nào. Đặt lệnh ở phiếu lệnh để bắt đầu.", en: "No positions yet. Use the order ticket to start.", zh: "暂无持仓。请使用下单面板开始交易。" }))
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[760px] text-xs text-left tabular-nums">
              <thead>
                <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500 text-[11px]">
                  <th className="py-2 px-1">{tx({ vi: "Cặp", en: "Pair", zh: "交易对" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Ký quỹ", en: "Margin", zh: "保证金" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Giá vào", en: "Entry", zh: "开仓价" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Giá hiện tại", en: "Mark", zh: "标记价" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Thanh lý", en: "Liq.", zh: "强平" })}</th>
                  <th className="py-2 px-1 text-right">TP / SL</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Lời/lỗ tạm tính", en: "Unrealised PnL", zh: "未实现盈亏" })}</th>
                  <th className="py-2 px-1 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {positions.map((p) => {
                  const mark = markVne[p.symbol] || p.entryPriceVne;
                  const { pnlVne, roePct } = calculateUnrealizedPnlVne(p, mark);
                  const tp = Number(tpText) > 0 ? Number(tpText) : undefined;
                  const sl = Number(slText) > 0 ? Number(slText) : undefined;
                  const editIssues = editing === p.id ? validateTpSl({ side: p.side, entryVne: mark, tpVne: tp, slVne: sl, liqVne: p.liquidationPriceVne }) : [];
                  return (
                    <React.Fragment key={p.id}>
                      <tr>
                        <td className="py-2.5 px-1">
                          <div className="font-bold">{p.pairLabel}</div>
                          <div className={`text-[10px] font-bold ${p.side === 'long' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {p.side === 'long' ? 'LONG' : 'SHORT'} {p.leverage}x
                          </div>
                        </td>
                        <td className="py-2.5 px-1 text-right">{formatVne(p.marginVne, lang, 2)}</td>
                        <td className="py-2.5 px-1 text-right">{px(p.entryPriceVne)}</td>
                        <td className="py-2.5 px-1 text-right font-semibold">{px(mark)}</td>
                        <td className="py-2.5 px-1 text-right text-amber-600">{p.liquidationPriceVne ? px(p.liquidationPriceVne) : '—'}</td>
                        <td className="py-2.5 px-1 text-right text-[11px]">
                          <span className="text-emerald-600">{p.takeProfitVne ? px(p.takeProfitVne) : '—'}</span>
                          {' / '}
                          <span className="text-rose-600">{p.stopLossVne ? px(p.stopLossVne) : '—'}</span>
                        </td>
                        <td className={`py-2.5 px-1 text-right font-bold ${pnlVne >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {signedVne(pnlVne)} VNE
                          <div className="text-[10px]">({roePct >= 0 ? '+' : ''}{roePct}%)</div>
                        </td>
                        <td className="py-2.5 px-1 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => (editing === p.id ? setEditing(null) : startEdit(p))}
                            className="p-1.5 mr-1 rounded-lg border border-paper-300 dark:border-ink-700"
                            aria-label={tx({ vi: "Sửa TP/SL", en: "Edit TP/SL", zh: "编辑止盈止损" })}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => onClose(p, mark)} className="px-3 py-1 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white font-bold">
                            {tx({ vi: "Đóng", en: "Close", zh: "平仓" })}
                          </button>
                        </td>
                      </tr>
                      {editing === p.id && (
                        <tr>
                          <td colSpan={8} className="pb-3 px-1">
                            <div className="flex flex-wrap items-end gap-2 p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                              <label className="text-[11px] font-semibold">
                                TP
                                <input type="number" step="any" value={tpText} onChange={(e) => setTpText(e.target.value)} className="block w-32 mt-0.5 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900" />
                              </label>
                              <label className="text-[11px] font-semibold">
                                SL
                                <input type="number" step="any" value={slText} onChange={(e) => setSlText(e.target.value)} className="block w-32 mt-0.5 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900" />
                              </label>
                              <button
                                type="button"
                                disabled={editIssues.length > 0}
                                onClick={() => {
                                  onUpdateTpSl(p, tp, sl);
                                  setEditing(null);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold disabled:opacity-50"
                              >
                                {tx({ vi: "Lưu", en: "Save", zh: "保存" })}
                              </button>
                              <span className="text-[10px] text-ink-500">{tx({ vi: "Để trống ô nào là bỏ mức đó.", en: "Leave a box empty to remove that level.", zh: "留空即取消该价位。" })}</span>
                              {editIssues.map((i) => (
                                <p key={i} className="basis-full text-[10px] text-rose-600">{tpSlIssueText(i)}</p>
                              ))}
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

      {tab === 'limits' &&
        (limits.length === 0 ? (
          empty(tx({ vi: "Không có lệnh chờ nào.", en: "No open orders.", zh: "暂无挂单。" }))
        ) : (
          <div className="space-y-2 text-xs tabular-nums">
            {limits.map((o) => (
              <div key={o.id} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{o.pairLabel}</strong>{' '}
                  <span className={`font-bold ${o.side === 'long' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {o.side === 'long' ? 'LONG' : 'SHORT'} {o.leverage}x
                  </span>{' '}
                  @ <strong>{px(o.limitPriceVne)}{priceUnit ? ` ${priceUnit}` : ''}</strong> • {tx({ vi: "ký quỹ", en: "margin", zh: "保证金" })} {formatVne(o.marginVne, lang, 0)} VNE
                  <span className="text-ink-500"> • {dateFmt.format(new Date(o.createdAt))}</span>
                </div>
                <button type="button" onClick={() => onCancelLimit(o.id)} className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-600 font-bold inline-flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> {tx({ vi: "Hủy", en: "Cancel", zh: "取消" })}
                </button>
              </div>
            ))}
          </div>
        ))}

      {tab === 'history' &&
        (history.length === 0 ? (
          empty(tx({ vi: "Chưa có lệnh nào được đóng.", en: "No closed trades yet.", zh: "暂无已平仓交易。" }))
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[640px] text-xs text-left tabular-nums">
              <thead>
                <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500 text-[11px]">
                  <th className="py-2 px-1">{tx({ vi: "Thời gian", en: "Time", zh: "时间" })}</th>
                  <th className="py-2 px-1">{tx({ vi: "Cặp", en: "Pair", zh: "交易对" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Vào → Ra", en: "Entry → Exit", zh: "开仓 → 平仓" })}</th>
                  <th className="py-2 px-1">{tx({ vi: "Lý do", en: "Reason", zh: "原因" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Phí", en: "Fee", zh: "手续费" })}</th>
                  <th className="py-2 px-1 text-right">{tx({ vi: "Lời/lỗ", en: "PnL", zh: "盈亏" })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {history.slice(0, 30).map((h) => (
                  <tr key={h.id}>
                    <td className="py-2 px-1 text-ink-500">{dateFmt.format(new Date(h.settledAt))}</td>
                    <td className="py-2 px-1">
                      <strong>{h.pairLabel}</strong>{' '}
                      <span className={`text-[10px] font-bold ${h.side === 'long' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {h.side === 'long' ? 'L' : 'S'}
                        {h.leverage}x
                      </span>
                    </td>
                    <td className="py-2 px-1 text-right">
                      {px(h.entryPriceVne)} → {px(h.exitPriceVne)}
                    </td>
                    <td className="py-2 px-1">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          h.reason === 'liquidated'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : h.reason === 'take_profit'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : h.reason === 'stop_loss'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-paper-200 dark:bg-ink-800'
                        }`}
                      >
                        {reasonLabel(h.reason)}
                      </span>
                    </td>
                    <td className="py-2 px-1 text-right text-ink-500">{formatVne(h.feeVne || 0, lang, 2)}</td>
                    <td className={`py-2 px-1 text-right font-bold ${h.pnlVne >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{signedVne(h.pnlVne)} VNE</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {tab === 'performance' &&
        (perf.trades === 0 ? (
          empty(tx({ vi: "Đóng ít nhất một lệnh để xem hiệu suất.", en: "Close at least one trade to see performance.", zh: "至少平仓一笔交易后即可查看绩效。" }))
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {[
                { label: tx({ vi: "Tổng lời/lỗ", en: "Net PnL", zh: "净盈亏" }), value: `${signedVne(perf.totalPnlVne)} VNE`, tone: perf.totalPnlVne >= 0 ? 'text-emerald-600' : 'text-rose-600' },
                { label: tx({ vi: "Tỷ lệ thắng", en: "Win rate", zh: "胜率" }), value: `${perf.winRatePct}% (${perf.wins}/${perf.trades})`, tone: '' },
                {
                  label: tx({ vi: "Hệ số lợi nhuận", en: "Profit factor", zh: "盈利因子" }),
                  value: Number.isFinite(perf.profitFactor) ? perf.profitFactor.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') : '∞',
                  tone: perf.profitFactor >= 1 ? 'text-emerald-600' : 'text-rose-600',
                },
                { label: tx({ vi: "Tổng phí đã trả", en: "Fees paid", zh: "已付手续费" }), value: `${formatVne(perf.totalFeesVne, lang, 2)} VNE`, tone: '' },
                { label: tx({ vi: "Lời trung bình", en: "Average win", zh: "平均盈利" }), value: `${signedVne(perf.avgWinVne)} VNE`, tone: 'text-emerald-600' },
                { label: tx({ vi: "Lỗ trung bình", en: "Average loss", zh: "平均亏损" }), value: `${signedVne(perf.avgLossVne)} VNE`, tone: 'text-rose-600' },
                { label: tx({ vi: "Lệnh tốt / tệ nhất", en: "Best / worst", zh: "最佳 / 最差" }), value: `${signedVne(perf.bestVne)} / ${signedVne(perf.worstVne)}`, tone: '' },
                { label: tx({ vi: "TP / SL / Thanh lý", en: "TP / SL / Liq.", zh: "止盈 / 止损 / 强平" }), value: `${perf.tpHits} / ${perf.slHits} / ${perf.liquidations}`, tone: perf.liquidations > 0 ? 'text-amber-600' : '' },
              ].map((c) => (
                <div key={c.label} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                  <div className="text-[10px] text-ink-500">{c.label}</div>
                  <div className={`mt-0.5 font-extrabold tabular-nums ${c.tone}`}>{c.value}</div>
                </div>
              ))}
            </div>
            {series.length >= 2 && (
              <div className="p-3 rounded-xl border border-paper-200 dark:border-ink-800">
                <div className="text-[11px] font-bold text-ink-500 mb-1">{tx({ vi: "Lời/lỗ cộng dồn qua từng lệnh", en: "Cumulative PnL by trade", zh: "逐笔累计盈亏" })}</div>
                <Sparkline values={series} />
              </div>
            )}
            <p className="text-[11px] text-ink-500">
              {perf.liquidations > 0
                ? tx({ vi: "Bạn đã bị thanh lý ít nhất một lần: thử giảm đòn bẩy và luôn đặt cắt lỗ trước khi vào lệnh.", en: "You have been liquidated at least once: try lower leverage and always set a stop before entering.", zh: "您至少被强平过一次：请尝试降低杠杆，并在下单前设置止损。" })
                : perf.profitFactor < 1
                  ? tx({ vi: "Hệ số lợi nhuận dưới 1: lệnh lỗ đang lớn hơn lệnh lời. Hãy đặt TP xa hơn SL (R:R từ 1,5 trở lên).", en: "Profit factor below 1: losers outweigh winners. Place TP further than SL (R:R of 1.5 or more).", zh: "盈利因子低于 1：亏损大于盈利。请让止盈距离大于止损（盈亏比 1.5 以上）。" })
                  : tx({ vi: "Kỷ luật tốt. Hãy giữ nhật ký và xem lại vì sao các lệnh thắng hiệu quả.", en: "Good discipline. Keep the journal and review why your winners worked.", zh: "纪律良好。请坚持记录日志，复盘盈利交易为何有效。" })}
            </p>
          </div>
        ))}
    </section>
  );
};
