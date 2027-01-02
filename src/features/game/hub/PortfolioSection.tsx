import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownUp, History, Landmark, PieChart, RefreshCw, RotateCcw } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { LineChart, LiveBadge, Seg, Slider, Stat } from '../../sim/defi/defiLabUi.tsx';
import type { Tri } from '../hubContent.ts';
import { dayDiff, depositValue, PAPER_FEES, PAPER_START_CASH, PAPER_SYMBOLS, quoteBuy, valuePortfolio, vnDayKey, type PaperSymbol } from '../hubModels.ts';
import { getLiveDepositBenchmarkRate, loadPaperPrices, subscribePaperRealtime } from '../paperPrices.ts';
import { allPaperQuotes, paperQuote, placePaperTrade, REFERENCE_MARKET_PRICES, resetPaperPortfolio, sellPaperPosition, snapshotPortfolio } from '../vneGameService.ts';
import { BTN, BTN_GHOST, CARD, fmt, fmtDay, fmtSigned, fmtVnd, Heading, type SectionProps } from './hubUi.tsx';

const META: Record<PaperSymbol, { name: Tri; unit: Tri; color: string }> = {
  SJC: { name: { vi: 'Vàng SJC', en: 'SJC gold', zh: 'SJC 黄金' }, unit: { vi: 'lượng', en: 'taels', zh: '两' }, color: '#B45309' },
  VNINDEX: { name: { vi: 'Quỹ VN30 (E1VFVN30)', en: 'VN30 fund (E1VFVN30)', zh: 'VN30 基金 (E1VFVN30)' }, unit: { vi: 'chứng chỉ', en: 'units', zh: '份' }, color: '#146EBE' },
  BTC: { name: { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' }, unit: { vi: 'BTC', en: 'BTC', zh: 'BTC' }, color: '#7C3AED' },
  ADA: { name: { vi: 'Cardano', en: 'Cardano', zh: 'Cardano' }, unit: { vi: 'ADA', en: 'ADA', zh: 'ADA' }, color: '#0F766E' },
};
const CASH_COLOR = '#9CA3AF';
const QUICK = [0.1, 0.25, 0.5, 1];

export const PortfolioSection: React.FC<SectionProps> = ({ hub, notify }) => {
  const [symbol, setSymbol] = useState<PaperSymbol>('VNINDEX');
  const [amount, setAmount] = useState(10_000_000);
  const [rate, setRate] = useState(() => getLiveDepositBenchmarkRate() ?? 6.0);
  const [rateEdited, setRateEdited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const { refresh } = hub;

  const load = React.useCallback(async (force = false) => {
    setLoading(true);
    await loadPaperPrices(force);
    const liveRate = getLiveDepositBenchmarkRate();
    if (liveRate !== null) {
      setRate((prev) => (rateEdited ? prev : liveRate));
    }
    snapshotPortfolio();
    refresh();
    setLoading(false);
  }, [refresh, rateEdited]);

  useEffect(() => {
    void load(false);
    const unsub = subscribePaperRealtime(() => refresh());
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, 60_000);
    return () => {
      unsub();
      window.clearInterval(poll);
    };
  }, [load, refresh]);

  const quotes = allPaperQuotes();
  const view = valuePortfolio(hub.sim.simCashVnd, hub.sim.positions, quotes);
  const allLive = hub.sim.positions.every((p) => REFERENCE_MARKET_PRICES[p.symbol].live);
  const startDay = vnDayKey(Date.parse(hub.sim.startedAt ?? '') || Date.now());
  const heldDays = Math.max(0, dayDiff(startDay, hub.today));
  const deposit = depositValue(PAPER_START_CASH, rate, heldDays);
  const live = Boolean(REFERENCE_MARKET_PRICES[symbol].live);
  const q = paperQuote(symbol);
  const preview = quoteBuy(symbol, amount || 0, q);
  const roundTrip = amount > 0 ? (1 - (preview.units * q.bid * (1 - PAPER_FEES[symbol].sellPct / 100)) / amount) * 100 : 0;
  const nav = hub.sim.navHistory ?? [];
  const top = view.rows.reduce((m, r) => (r.weight > (m?.weight ?? 0) ? r : m), view.rows[0]);

  const chart = useMemo(() => {
    if (nav.length < 2) return null;
    const d0 = nav[0].d;
    const pts = nav.map((x) => [dayDiff(d0, x.d), x.v / 1e6] as [number, number]);
    return {
      d0,
      series: [
        { label: tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' }), color: '#146EBE', points: pts },
        { label: tx({ vi: 'Gửi tiết kiệm', en: 'Bank deposit', zh: '银行存款' }), color: '#B45309', dashed: true, points: nav.map((x) => [dayDiff(d0, x.d), depositValue(PAPER_START_CASH, rate, Math.max(0, dayDiff(startDay, x.d))) / 1e6] as [number, number]) },
      ],
    };
  }, [nav, rate, startDay]);

  const run = (r: { ok: boolean; message: string }) => {
    if (r.ok) snapshotPortfolio();
    notify(r.ok, r.message);
    refresh();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Tổng tài sản ảo', en: 'Virtual net worth', zh: '虚拟总资产' })} value={allLive ? fmtVnd(view.totalVnd) : '…'} hint={tx({ vi: 'nếu bán hết ngay bây giờ', en: 'if sold right now', zh: '若现在全部卖出' })} />
        <Stat label={tx({ vi: 'Lãi/lỗ từ đầu', en: 'Return since start', zh: '累计收益' })} value={allLive ? `${fmtSigned(view.returnPct, 2)}%` : '…'} tone={!allLive || view.returnPct === 0 ? 'default' : view.returnPct > 0 ? 'good' : 'bad'} hint={tx({ vi: `${heldDays} ngày`, en: `${heldDays} days`, zh: `${heldDays} 天` })} />
        <Stat label={tx({ vi: 'Tiền mặt còn lại', en: 'Cash left', zh: '剩余现金' })} value={fmtVnd(view.cashVnd)} hint={`${fmt(view.cashWeight * 100)}%`} />
        <Stat label={tx({ vi: 'Phí đã trả', en: 'Fees paid', zh: '已付手续费' })} value={fmtVnd(hub.sim.feesPaidVnd ?? 0)} hint={`${(hub.sim.trades ?? []).length} ${tx({ vi: 'lệnh gần đây', en: 'recent trades', zh: '笔近期交易' })}`} />
      </div>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-4 items-start">
        <section aria-labelledby="p-trade" className={`${CARD} space-y-4`}>
          <Heading
            id="p-trade"
            icon={<ArrowDownUp className="w-5 h-5 text-[#146EBE]" />}
            right={
              <button type="button" onClick={() => void load(true)} disabled={loading} aria-label={tx({ vi: 'Tải lại giá', en: 'Refresh prices', zh: '刷新价格' })} className="p-2 rounded-lg hover:bg-paper-100 dark:hover:bg-ink-950">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            }
          >
            {tx({ vi: 'Đặt lệnh mua', en: 'Place a buy order', zh: '下买单' })}
          </Heading>
          <div className="space-y-1.5" role="radiogroup" aria-labelledby="p-trade">
            {PAPER_SYMBOLS.map((s) => {
              const ref = REFERENCE_MARKET_PRICES[s];
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={symbol === s}
                  onClick={() => setSymbol(s)}
                  className={`w-full flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm ${symbol === s ? 'border-[#146EBE] bg-[#146EBE]/5 dark:bg-[#146EBE]/15' : 'border-paper-300 dark:border-ink-800'}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: META[s].color }} />
                  <span className="font-semibold">{tx(META[s].name)}</span>
                  <span className="ml-auto tabular-nums text-right">
                    {ref.live ? fmtVnd(ref.priceVnd) : loading ? '…' : tx({ vi: 'chưa có giá', en: 'no price', zh: '暂无价格' })}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="block space-y-1.5 text-sm">
            <span className="font-semibold">{tx({ vi: 'Số tiền ảo muốn mua', en: 'Virtual amount to invest', zh: '虚拟投资金额' })}</span>
            <input
              type="text"
              inputMode="numeric"
              value={amount ? fmt(amount) : ''}
              onChange={(e) => setAmount(Number(e.target.value.replace(/\D/g, '').slice(0, 12)))}
              className="w-full rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2.5 tabular-nums font-semibold"
            />
          </label>
          <div className="flex gap-2">
            {QUICK.map((f) => (
              <button key={f} type="button" onClick={() => setAmount(Math.floor(hub.sim.simCashVnd * f))} className="flex-1 rounded-lg border border-paper-300 dark:border-ink-700 py-1.5 text-xs font-bold hover:border-[#146EBE]">
                {f * 100}%
              </button>
            ))}
          </div>
          {live && amount > 0 && (
            <p className="text-sm text-ink-700 dark:text-ink-400">
              {tx({
                vi: `Nhận ${fmt(preview.units, 6)} ${META[symbol].unit.vi}. Mua xong bán ngay sẽ mất ${fmt(roundTrip, 2)}% vì phí và chênh lệch giá.`,
                en: `You get ${fmt(preview.units, 6)} ${META[symbol].unit.en}. Buying and selling at once would cost ${fmt(roundTrip, 2)}% in fees and spread.`,
                zh: `可得 ${fmt(preview.units, 6)} ${META[symbol].unit.zh}。买入后立即卖出将因手续费与价差损失 ${fmt(roundTrip, 2)}%。`,
              })}
            </p>
          )}
          <button type="button" disabled={!live || amount < 100_000 || amount > hub.sim.simCashVnd} onClick={() => run(placePaperTrade(symbol, amount))} className={`${BTN} w-full`}>
            {amount > hub.sim.simCashVnd ? tx({ vi: 'Không đủ tiền mặt ảo', en: 'Not enough virtual cash', zh: '虚拟现金不足' }) : `${tx({ vi: 'Mua', en: 'Buy', zh: '买入' })} ${tx(META[symbol].name)}`}
          </button>
        </section>

        <section aria-labelledby="p-hold" className={`${CARD} space-y-4`}>
          <Heading id="p-hold" icon={<PieChart className="w-5 h-5 text-[#146EBE]" />} right={<LiveBadge live={allLive && !loading} />}>
            {tx({ vi: 'Đang nắm giữ', en: 'Holdings', zh: '当前持仓' })}
          </Heading>
          {view.rows.length === 0 ? (
            <p className="text-sm text-ink-700 dark:text-ink-400">
              {tx({
                vi: 'Bạn còn nguyên 100 triệu đồng ảo. Thử chia cho 3 tài sản trở lên rồi quay lại sau vài ngày xem mỗi thứ đi hướng nào.',
                en: 'You still have the full 100 million virtual dong. Try splitting it across three or more assets, then come back in a few days to see how each one moved.',
                zh: '你仍持有全部一亿虚拟越南盾。试着分配到三种以上资产，几天后再回来看看各自的走势。',
              })}
            </p>
          ) : (
            <>
              <div className="flex h-4 rounded-full overflow-hidden gap-0.5" role="img" aria-label={tx({ vi: 'Tỷ trọng danh mục', en: 'Portfolio weights', zh: '组合权重' })}>
                {view.rows.map((r) => (
                  <span key={r.symbol} title={`${tx(META[r.symbol].name)} ${fmt(r.weight * 100)}%`} style={{ width: `${r.weight * 100}%`, background: META[r.symbol].color }} />
                ))}
                <span title={tx({ vi: 'Tiền mặt', en: 'Cash', zh: '现金' })} style={{ width: `${view.cashWeight * 100}%`, background: CASH_COLOR }} />
              </div>
              <ul className="divide-y divide-paper-200 dark:divide-ink-800">
                {view.rows.map((r) => {
                  const ok = REFERENCE_MARKET_PRICES[r.symbol].live;
                  return (
                    <li key={r.symbol} className="py-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
                      <div>
                        <p className="font-bold flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: META[r.symbol].color }} />
                          {tx(META[r.symbol].name)} <span className="text-xs font-normal text-ink-600 dark:text-ink-400">{fmt(r.weight * 100)}%</span>
                        </p>
                        <p className="text-xs text-ink-600 dark:text-ink-400 tabular-nums">
                          {fmt(r.units, 6)} {tx(META[r.symbol].unit)} · {tx({ vi: 'giá vốn', en: 'cost', zh: '成本' })} {fmtVnd(r.entryPriceVnd)}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-bold">{ok ? fmtVnd(r.valueVnd) : '…'}</p>
                        {ok && (
                          <p className={`text-xs font-semibold ${r.pnlVnd >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                            {fmtSigned(r.pnlPct, 2)}%
                          </p>
                        )}
                      </div>
                      <div className="col-span-2 flex gap-2">
                        {[0.25, 0.5, 1].map((f) => (
                          <button key={f} type="button" disabled={!ok} onClick={() => run(sellPaperPosition(r.symbol, f))} className="rounded-lg border border-paper-300 dark:border-ink-700 px-3 py-1.5 text-xs font-bold hover:border-red-600 disabled:opacity-50">
                            {tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })} {f === 1 ? tx({ vi: 'hết', en: 'all', zh: '全部' }) : `${f * 100}%`}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {allLive && top && (
                <p className="text-sm rounded-xl bg-paper-100 dark:bg-ink-950 p-3">
                  {top.weight > 0.5
                    ? tx({
                        vi: `${META[top.symbol].name.vi} chiếm ${fmt(top.weight * 100)}% tài sản. Một tài sản giảm mạnh là cả danh mục giảm theo.`,
                        en: `${META[top.symbol].name.en} is ${fmt(top.weight * 100)}% of your wealth. If it falls hard, everything falls with it.`,
                        zh: `${META[top.symbol].name.zh}占总资产的 ${fmt(top.weight * 100)}%。一旦大跌，整个组合都会受到拖累。`,
                      })
                    : tx({
                        vi: `Không tài sản nào quá 50%. Mức phân tán hiện tương đương chia đều vào ${fmt(1 / view.hhi, 1)} chỗ, tính cả tiền mặt.`,
                        en: `No asset is above 50%. Your spread equals an even split across ${fmt(1 / view.hhi, 1)} holdings, cash included.`,
                        zh: `没有资产超过 50%。当前分散程度相当于平均分配到 ${fmt(1 / view.hhi, 1)} 处（含现金）。`,
                      })}{' '}
                  <Link to="/mo-phong/san-vi-mo/" className="font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
                    {tx({ vi: 'Học cách chia vốn', en: 'Learn to allocate', zh: '学习资金配置' })}
                  </Link>
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="p-dep" className={`${CARD} space-y-4`}>
        <Heading id="p-dep" icon={<Landmark className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'So với gửi tiết kiệm', en: 'Against a bank deposit', zh: '与银行存款比较' })}
        </Heading>
        <div className="grid md:grid-cols-[18rem_1fr] gap-4 items-start">
          <div className="space-y-3">
            <Slider
              label={tx({ vi: 'Lãi suất mỗi năm', en: 'Annual rate', zh: '年利率' })}
              value={rate}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) => {
                setRateEdited(true);
                setRate(v);
              }}
              display={`${fmt(rate, 1)}%`}
              hint={tx({ vi: 'Mặc định theo lãi tiết kiệm 12T bình quân 34 ngân hàng', en: 'Defaults to the 34-bank average 12M deposit rate', zh: '默认取 34 家银行 12 个月定存平均利率' })}
            />
            <p className="text-sm">
              {tx({ vi: `Sau ${heldDays} ngày, gửi 100 triệu sẽ có`, en: `After ${heldDays} days, 100 million on deposit would be`, zh: `${heldDays} 天后，一亿存款将变为` })} <strong className="tabular-nums">{fmtVnd(deposit)}</strong>.
            </p>
            {allLive && heldDays > 0 && (
              <p className="text-sm">
                {tx({ vi: 'Danh mục của bạn đang', en: 'Your portfolio is', zh: '你的组合目前' })}{' '}
                <strong className={view.totalVnd >= deposit ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
                  {view.totalVnd >= deposit ? tx({ vi: 'hơn', en: 'ahead by', zh: '领先' }) : tx({ vi: 'kém', en: 'behind by', zh: '落后' })} {fmtVnd(Math.abs(view.totalVnd - deposit))}
                </strong>
                .
              </p>
            )}
            <Link to="/lai-suat-ngan-hang/" className="text-sm font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
              {tx({ vi: 'Xem lãi suất các ngân hàng', en: 'See current bank rates', zh: '查看各银行利率' })}
            </Link>
          </div>
          {chart ? (
            <LineChart
              ariaLabel={tx({ vi: 'Giá trị danh mục so với gửi tiết kiệm, triệu đồng', en: 'Portfolio value against a deposit, million dong', zh: '组合价值与存款对比（百万越南盾）' })}
              series={chart.series}
              xFmt={(v) => tx({ vi: `ngày ${fmt(v)}`, en: `day ${fmt(v)}`, zh: `第 ${fmt(v)} 天` })}
              yFmt={(v) => fmt(v, 1)}
              height={220}
            />
          ) : (
            <p className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-6 text-sm text-ink-700 dark:text-ink-400">
              {tx({ vi: 'Biểu đồ hiện ra từ ngày thứ hai bạn quay lại. Mỗi ngày ghé thăm, trang lưu một điểm giá trị danh mục.', en: 'The chart appears from your second day. Each day you visit, one portfolio value is saved.', zh: '从你第二天回访起显示图表。每天访问时会保存一个组合价值数据点。' })}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="p-log" className={`${CARD} space-y-3`}>
        <Heading id="p-log" icon={<History className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Lệnh gần đây', en: 'Recent trades', zh: '近期交易' })}
        </Heading>
        {(hub.sim.trades ?? []).length === 0 ? (
          <p className="text-sm text-ink-700 dark:text-ink-400">{tx({ vi: 'Chưa có lệnh nào.', en: 'No trades yet.', zh: '暂无交易。' })}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-ink-600 dark:text-ink-400 text-left">
                <tr>
                  {[tx({ vi: 'Ngày', en: 'Date', zh: '日期' }), tx({ vi: 'Lệnh', en: 'Trade', zh: '交易' }), tx({ vi: 'Giá', en: 'Price', zh: '价格' }), tx({ vi: 'Phí', en: 'Fee', zh: '手续费' }), tx({ vi: 'Lãi/lỗ', en: 'P&L', zh: '盈亏' })].map((h, i) => (
                    <th key={h} className={`py-1.5 pr-3 font-semibold whitespace-nowrap ${i > 1 ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {(hub.sim.trades ?? []).slice(0, 12).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 pr-3">{fmtDay(vnDayKey(Date.parse(t.at)))}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      {t.side === 'buy' ? tx({ vi: 'Mua', en: 'Buy', zh: '买入' }) : tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })} {fmt(t.units, 4)} {t.symbol === 'VNINDEX' ? 'E1VFVN30' : t.symbol}
                    </td>
                    <td className="py-2 pr-3 text-right whitespace-nowrap">{fmtVnd(t.priceVnd)}</td>
                    <td className="py-2 pr-3 text-right whitespace-nowrap">{fmtVnd(t.feeVnd)}</td>
                    <td className={`py-2 pr-3 text-right whitespace-nowrap ${t.pnlVnd === undefined ? '' : t.pnlVnd >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {t.pnlVnd === undefined ? '' : fmtSigned(t.pnlVnd, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {confirmReset ? (
            <>
              <span className="text-sm">{tx({ vi: 'Xóa mọi vị thế, lệnh và biểu đồ?', en: 'Erase all holdings, trades and the chart?', zh: '清除所有持仓、交易与图表？' })}</span>
              <Seg
                value=""
                onChange={(v) => {
                  if (v === 'yes') {
                    resetPaperPortfolio();
                    notify(true, tx({ vi: 'Đã bắt đầu lại với 100 triệu đồng ảo.', en: 'Restarted with 100 million virtual dong.', zh: '已重新开始，初始资金一亿虚拟越南盾。' }));
                    refresh();
                  }
                  setConfirmReset(false);
                }}
                options={[
                  { id: 'yes', label: tx({ vi: 'Xóa và làm lại', en: 'Erase and restart', zh: '清除并重来' }) },
                  { id: 'no', label: tx({ vi: 'Giữ lại', en: 'Keep', zh: '保留' }) },
                ]}
              />
            </>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className={BTN_GHOST}>
              <RotateCcw className="w-4 h-4" /> {tx({ vi: 'Làm lại từ đầu', en: 'Start over', zh: '重新开始' })}
            </button>
          )}
        </div>
      </section>
      <p className="text-xs text-ink-600 dark:text-ink-400">
        {tx({
          vi: 'Tiền ảo, giá thật. Phí mô phỏng: crypto 0,1% mỗi chiều, quỹ VN30 0,15% khi mua và 0,25% khi bán (gồm thuế 0,1%), vàng bán theo giá mua vào của SJC. Không phải lời khuyên đầu tư.',
          en: 'Virtual money, real prices. Simulated fees: crypto 0.1% each way, VN30 fund 0.15% to buy and 0.25% to sell (including 0.1% tax), gold sold at the SJC buying price. Not investment advice.',
          zh: '虚拟资金，真实价格。模拟费用：加密货币单边 0.1%，VN30 基金买入 0.15%、卖出 0.25%（含 0.1% 税），黄金按 SJC 回购价卖出。不构成投资建议。',
        })}
      </p>
    </div>
  );
};
