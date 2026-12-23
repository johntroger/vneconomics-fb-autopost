import React, { useEffect, useMemo, useState } from 'react';
import { Clock, GitCompareArrows, Globe2, LineChart } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { vnTodayLabel } from '../gold/goldModel.ts';
import { Sparkline } from '../macro/MacroCharts.tsx';
import { HISTORY_RANGES, formatNum, rangePosition, vnDateTime, type CommodityHistory, type HistoryRange } from '../macro/macroModel.ts';
import { marketPage } from '../marketPages.ts';
import { MarketPageFrame } from '../shared/MarketPageFrame.tsx';
import { Chips, FeedPlaceholder, HistoryBlock, Pct, RefreshButton, Section, Stat, cardClass, inputClass, labelClass } from '../shared/marketUi.tsx';
import { pickTri } from '../shared/text.ts';
import { useFeed } from '../shared/useFeed.ts';
import { WORLD_SOURCES, worldFaq, worldSeoDesc } from './worldContent.ts';
import { WORLD_GROUPS, WORLD_RANGES, WORLD_SPECS, advancers, corrRanking, marketState, rebase, sessionBarVn, specOf, type MarketState, type SessionId, type WorldBoard, type WorldGroup, type WorldQuote } from './worldModel.ts';

const ACCENT = marketPage('world_stock').accentColor;
const HEADLINE = ['^DJI', '^GSPC', '^IXIC', '^N225', '^HSI', 'VNINDEX'];

/** Mỗi phiên một hàng trên bảng giờ: chọn chỉ số đại diện để ghi tên và biết sàn có nghỉ không. */
const CLOCK: Array<{ id: SessionId; symbol: string }> = [
  { id: 'vn', symbol: 'VNINDEX' }, { id: 'au', symbol: '^AXJO' }, { id: 'jp', symbol: '^N225' }, { id: 'kr', symbol: '^KS11' }, { id: 'cn', symbol: '000001.SS' },
  { id: 'hk', symbol: '^HSI' }, { id: 'in', symbol: '^BSESN' }, { id: 'eu', symbol: '^GDAXI' }, { id: 'uk', symbol: '^FTSE' }, { id: 'ny', symbol: '^GSPC' },
];

const useNow = (): Date => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

const StateDot: React.FC<{ state: MarketState }> = ({ state }) => (
  <span className="inline-flex items-center gap-1 text-[11px] text-ink-500 dark:text-ink-400 whitespace-nowrap">
    <span className={`w-1.5 h-1.5 rounded-full ${state === 'open' ? 'bg-emerald-500' : state === 'break' ? 'bg-amber-500' : 'bg-ink-400'}`} />
    {state === 'open' ? tx({ vi: 'Đang mở', en: 'Open', zh: '交易中' }) : state === 'break' ? tx({ vi: 'Nghỉ trưa', en: 'Lunch break', zh: '午休' }) : tx({ vi: 'Đóng cửa', en: 'Closed', zh: '休市' })}
  </span>
);

const MarketClock: React.FC<{ now: Date; by: Map<string, WorldQuote> }> = ({ now, by }) => {
  const lang = getLanguage();
  const vn = new Date(now.getTime() + 7 * 3600_000);
  const nowMin = vn.getUTCHours() * 60 + vn.getUTCMinutes();
  const pos = (m: number) => `${(m / 1440) * 100}%`;
  return (
    <div className="space-y-2">
      {CLOCK.map(({ id, symbol }) => {
        const spec = specOf(symbol);
        const bar = sessionBarVn(id, now);
        const { state } = marketState(spec, by.get(symbol), now);
        const place = id === 'ny' ? tx({ vi: 'Mỹ', en: 'United States', zh: '美国' }) : pickTri(spec.place, lang);
        return (
          <div key={id} className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[9rem_1fr_7rem] items-center gap-x-3 gap-y-0.5 text-xs">
            <div className="min-w-0">
              <div className="font-semibold truncate">{place}</div>
              <div className="sm:hidden text-[11px] text-ink-500 tabular-nums">{bar.label}</div>
            </div>
            <div className="relative h-6 rounded-md bg-paper-200 dark:bg-ink-800 overflow-hidden" role="img" aria-label={`${place}: ${bar.label}`}>
              {bar.bars.map(([a, b]) => (
                <span key={a} className="absolute inset-y-0" style={{ left: pos(a), width: pos(b - a), backgroundColor: ACCENT, opacity: state === 'open' ? 1 : 0.4 }} />
              ))}
              <span className="absolute inset-y-0 w-0.5 bg-rose-600" style={{ left: pos(nowMin) }} />
            </div>
            <div className="hidden sm:block tabular-nums">
              <div>{bar.label}</div>
              <StateDot state={state} />
            </div>
          </div>
        );
      })}
      <div className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[9rem_1fr_7rem] gap-x-3 text-[11px] text-ink-500 tabular-nums">
        <span />
        <div className="flex justify-between"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      </div>
    </div>
  );
};

const CorrelationCard: React.FC<{ items: WorldQuote[] }> = ({ items }) => {
  const lang = getLanguage();
  const rows = corrRanking(items).slice(0, 8);
  if (!rows.length) return null;
  return (
    <div className={`${cardClass} p-5 space-y-4`}>
      <div className="space-y-1">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2"><GitCompareArrows className="w-4 h-4" style={{ color: ACCENT }} />{tx({ vi: 'Ai đi cùng nhịp với VN-Index?', en: 'Who moves with the VN-Index?', zh: '谁与 VN-Index 同步？' })}</h2>
        <p className="text-xs text-ink-500 dark:text-ink-400">{tx({ vi: 'Tương quan mức tăng giảm hằng tuần trong 52 tuần. 1 là luôn cùng chiều, 0 là không liên quan.', en: 'Correlation of weekly moves over 52 weeks. 1 means always together, 0 means no link.', zh: '过去 52 周周涨跌幅的相关系数。1 为始终同向，0 为无关联。' })}</p>
      </div>
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li key={r.symbol} className="text-xs">
            <div className="flex justify-between gap-2"><span className="font-semibold">{specOf(r.symbol).name}</span><span className="tabular-nums">{formatNum(r.corrVn, lang, 2)}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-paper-200 dark:bg-ink-800"><div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.abs(r.corrVn as number) * 100)}%`, backgroundColor: (r.corrVn as number) >= 0 ? ACCENT : '#E11D48' }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const WorldPage: React.FC = () => {
  const lang = getLanguage();
  const now = useNow();
  const board = useFeed<WorldBoard>('feed=world_indices', { ttlMs: 60_000, pollMs: 3 * 60_000 });
  const items = useMemo(() => board.data?.items ?? [], [board.data]);
  const by = useMemo(() => new Map(items.map((i) => [i.symbol, i])), [items]);
  const [group, setGroup] = useState<WorldGroup | 'all'>('all');
  const [symbol, setSymbol] = useState('^GSPC');
  const [against, setAgainst] = useState('VNINDEX');
  const [range, setRange] = useState<HistoryRange>('1y');
  const history = (s: string) => (s ? `feed=world_history&symbol=${encodeURIComponent(s)}&range=${range}` : null);
  const main = useFeed<CommodityHistory>(history(symbol), { ttlMs: 30 * 60_000 });
  const other = useFeed<CommodityHistory>(history(against === symbol ? '' : against), { ttlMs: 30 * 60_000 });
  const spec = specOf(symbol);
  const comparing = Boolean(against && against !== symbol);
  const [linePts, comparePts] = useMemo(
    () => (comparing ? rebase(main.data?.points ?? [], other.data?.points ?? []) : [main.data?.points ?? [], []]),
    [comparing, main.data, other.data],
  );
  const hour = Math.floor(now.getTime() / 3600_000);
  // Hỏi đáp chỉ đổi theo giờ, không cần dựng lại mỗi phút
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const faq = useMemo(() => worldFaq(items, now, lang), [items, hour, lang]);
  const adv = advancers(items);
  const groups = WORLD_GROUPS.filter((g) => (group === 'all' || g.id === group) && WORLD_SPECS.some((s) => s.group === g.id && by.has(s.symbol)));
  const choose = (s: string) => {
    setSymbol(s);
    document.getElementById('world-chart')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <MarketPageFrame
      type="world_stock"
      titleTail="Dow Jones, S&P 500, Nikkei, Hang Seng"
      seoDesc={worldSeoDesc(items, vnTodayLabel(), lang)}
      faq={faq}
      sources={WORLD_SOURCES}
      note={tx({
        vi: 'Giá có thể trễ 15 đến 20 phút tùy sàn. Bảng giờ mở cửa không tính ngày lễ riêng của từng nước. Trang chỉ để tham khảo, không phải lời khuyên đầu tư.',
        en: 'Prices may lag by 15 to 20 minutes depending on the exchange. The opening-hours chart does not include each country’s holidays. For reference only, not investment advice.',
        zh: '部分交易所行情可能延迟 15 至 20 分钟。交易时段图未计入各国节假日。仅供参考，不构成投资建议。',
      })}
      related={[
        { to: '/gia-chung-khoan/', title: tx({ vi: 'Chứng khoán Việt Nam', en: 'Vietnamese stocks', zh: '越南股市' }), desc: tx({ vi: 'VN-Index, VN30, bảng giá HOSE và HNX', en: 'VN-Index, VN30, HOSE and HNX boards', zh: 'VN-Index、VN30、HOSE 与 HNX 行情' }) },
        { to: '/lich-kinh-te/', title: tx({ vi: 'Lịch kinh tế', en: 'Economic calendar', zh: '财经日历' }), desc: tx({ vi: 'Ngày Fed họp, CPI Mỹ, GDP Việt Nam', en: 'Fed meetings, US CPI, Vietnam GDP', zh: '美联储会议、美国 CPI、越南 GDP' }) },
        { to: '/mo-phong/san-chung-khoan/', title: tx({ vi: 'Tập giao dịch cổ phiếu', en: 'Practise trading stocks', zh: '模拟股票交易' }), desc: tx({ vi: 'Sàn mô phỏng dùng giá thật', en: 'Simulator with real prices', zh: '使用真实价格的模拟交易所' }) },
      ]}
      aiContext={() => HEADLINE.flatMap((s) => (by.has(s) ? [`${specOf(s).name}=${by.get(s)!.price} (${by.get(s)!.ch1d}%)`] : [])).join(', ')}
      sidebar={<CorrelationCard items={items} />}
    >
      <Section
        id="world-now"
        icon={Globe2}
        accent={ACCENT}
        title={adv.total ? tx({ vi: `${adv.up} trên ${adv.total} chỉ số đang tăng`, en: `${adv.up} of ${adv.total} indices are up`, zh: `${adv.total} 个指数中 ${adv.up} 个上涨` }) : tx({ vi: 'Bảng chỉ số', en: 'Index board', zh: '指数行情' })}
        sub={board.data ? tx({ vi: `Cập nhật ${vnDateTime(board.data.updatedAt)}. Bấm vào một chỉ số để xem biểu đồ.`, en: `Updated ${vnDateTime(board.data.updatedAt)} Vietnam time. Select an index to see its chart.`, zh: `更新于 ${vnDateTime(board.data.updatedAt)}（越南时间）。点击指数查看走势。` }) : undefined}
        right={<RefreshButton loading={board.loading} onClick={board.refresh} />}
      >
        {items.length ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {HEADLINE.filter((s) => by.has(s)).map((s) => (
                <Stat key={s} label={specOf(s).name} value={formatNum(by.get(s)!.price, lang, 2)} sub={<Pct v={by.get(s)!.ch1d} />} />
              ))}
            </div>
            <Chips<WorldGroup | 'all'>
              accent={ACCENT}
              label={tx({ vi: 'Khu vực', en: 'Region', zh: '地区' })}
              value={group}
              onChange={setGroup}
              options={[{ id: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) }, ...WORLD_GROUPS.map((g) => ({ id: g.id, label: pickTri(g, lang) }))]}
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead>
                  <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                    <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Chỉ số', en: 'Index', zh: '指数' })}</th>
                    <th className="py-2 px-2 text-right font-semibold">{tx({ vi: 'Điểm', en: 'Level', zh: '点位' })}</th>
                    <th className="py-2 px-2 text-right font-semibold">{tx({ vi: '1 ngày', en: '1 day', zh: '1 日' })}</th>
                    <th className="hidden sm:table-cell py-2 px-2 text-right font-semibold">{tx({ vi: '1 tháng', en: '1 month', zh: '1 个月' })}</th>
                    <th className="hidden md:table-cell py-2 px-2 text-right font-semibold">{tx({ vi: 'Từ đầu năm', en: 'YTD', zh: '年初至今' })}</th>
                    <th className="py-2 px-2 text-right font-semibold">{tx({ vi: '1 năm', en: '1 year', zh: '1 年' })}</th>
                    <th className="hidden xl:table-cell py-2 px-2 font-semibold">{tx({ vi: 'Vùng 52 tuần', en: '52-week range', zh: '52 周区间' })}</th>
                    <th className="hidden sm:table-cell py-2 pl-2 text-right font-semibold">{tx({ vi: '30 phiên', en: '30 sessions', zh: '30 个交易日' })}</th>
                  </tr>
                </thead>
                {groups.map((g) => (
                  <tbody key={g.id} className="divide-y divide-paper-200 dark:divide-ink-800">
                    <tr><th colSpan={8} scope="rowgroup" className="pt-4 pb-1.5 text-left text-[11px] font-bold text-ink-500 dark:text-ink-400">{pickTri(g, lang)}</th></tr>
                    {WORLD_SPECS.filter((s) => s.group === g.id && by.has(s.symbol)).map((s) => {
                      const q = by.get(s.symbol)!;
                      const { state } = marketState(s, q, now);
                      return (
                        <tr key={s.symbol} className={symbol === s.symbol ? 'bg-blue-50 dark:bg-blue-950/30' : ''}>
                          <td className="py-2 pr-2">
                            <button type="button" onClick={() => choose(s.symbol)} className="text-left group">
                              <span className="font-semibold text-sm group-hover:underline">{s.name}</span>
                              <span className="flex flex-wrap items-center gap-x-2 text-[11px] text-ink-500 dark:text-ink-400">{pickTri(s.place, lang)}{s.session && state !== 'closed' && <StateDot state={state} />}</span>
                            </button>
                          </td>
                          <td className="py-2 px-2 text-right font-bold whitespace-nowrap">{formatNum(q.price, lang, 2)}</td>
                          <td className="py-2 px-2 text-right whitespace-nowrap"><Pct v={q.ch1d} /></td>
                          <td className="hidden sm:table-cell py-2 px-2 text-right whitespace-nowrap"><Pct v={q.ch1m} decimals={1} /></td>
                          <td className="hidden md:table-cell py-2 px-2 text-right whitespace-nowrap"><Pct v={q.chYtd} decimals={1} /></td>
                          <td className="py-2 px-2 text-right whitespace-nowrap"><Pct v={q.ch1y} decimals={1} /></td>
                          <td className="hidden xl:table-cell py-2 px-2">
                            <div className="relative h-1.5 w-20 rounded-full bg-paper-300 dark:bg-ink-700"><span className="absolute top-1/2 w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2" style={{ left: `${rangePosition(q)}%`, backgroundColor: ACCENT }} /></div>
                          </td>
                          <td className="hidden sm:table-cell py-2 pl-2 text-right"><Sparkline values={q.spark} width={72} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                ))}
              </table>
            </div>
          </>
        ) : (
          <FeedPlaceholder loading={board.loading} onRetry={board.refresh} />
        )}
      </Section>

      <Section
        id="world-chart"
        icon={LineChart}
        accent={ACCENT}
        title={comparing ? tx({ vi: `${spec.name} so với ${specOf(against).name}`, en: `${spec.name} against ${specOf(against).name}`, zh: `${spec.name} 对比 ${specOf(against).name}` }) : spec.name}
        sub={comparing ? tx({ vi: 'Cả hai được đưa về mốc 100 ở ngày đầu tiên để so mức tăng giảm.', en: 'Both start at 100 so the moves can be compared.', zh: '两者均以首日为 100，便于比较涨跌。' }) : undefined}
        right={<Chips accent={ACCENT} label={tx({ vi: 'Khoảng thời gian', en: 'Time range', zh: '时间范围' })} value={range} onChange={setRange} options={HISTORY_RANGES.filter((r) => WORLD_RANGES.includes(r.id)).map((r) => ({ id: r.id, label: pickTri(r.label, lang) }))} />}
      >
        <div className="grid grid-cols-2 gap-3 max-w-xl">
          <label className="space-y-1">
            <span className={labelClass}>{tx({ vi: 'Chỉ số', en: 'Index', zh: '指数' })}</span>
            <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className={inputClass}>{WORLD_SPECS.map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}</select>
          </label>
          <label className="space-y-1">
            <span className={labelClass}>{tx({ vi: 'So với', en: 'Compare with', zh: '对比' })}</span>
            <select value={against} onChange={(e) => setAgainst(e.target.value)} className={inputClass}>
              <option value="">{tx({ vi: 'Không so', en: 'None', zh: '不对比' })}</option>
              {WORLD_SPECS.filter((s) => s.symbol !== symbol).map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}
            </select>
          </label>
        </div>
        <HistoryBlock
          points={linePts}
          range={range}
          color={spec.color}
          decimals={comparing ? 1 : 2}
          unit={comparing ? spec.name : tx({ vi: 'điểm', en: 'points', zh: '点' })}
          loading={main.loading}
          onRetry={main.refresh}
          compare={comparePts.length > 1 ? { points: comparePts, color: specOf(against).color, label: specOf(against).name } : null}
        />
      </Section>

      <Section
        id="world-hours"
        icon={Clock}
        accent={ACCENT}
        title={tx({ vi: 'Giờ mở cửa theo giờ Việt Nam', en: 'Opening hours in Vietnam time', zh: '各市场开盘时间（越南时间）' })}
        sub={tx({ vi: 'Vạch đỏ là bây giờ. Thanh đậm là sàn đang mở.', en: 'The red line is now. A solid bar means the exchange is open.', zh: '红线为当前时间，深色条表示正在交易。' })}
      >
        <MarketClock now={now} by={by} />
      </Section>
    </MarketPageFrame>
  );
};
