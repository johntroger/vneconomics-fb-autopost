/** Bài 8: trò chơi 12 tuần mùa sale cuối năm. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, RotateCcw, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { T, type Tri } from './opData.ts';
import { OP_QUIZZES } from './opContent.ts';
import { BOTS, playSeason, SEASON_CASH, SEASON_COST, SEASON_PRICE, SEASON_WEEKS, seasonForecast, seasonResult, SEASONS, seasonStart, seasonStep, STAFF_ORDERS, WEEK_BASE, type BotId, type CodPolicy, type SeasonEvent, type SeasonId, type SeasonState, type WeekPlan } from './opModels.ts';
import { Assumption, axisM, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, type LessonProps, LineChart, money, Note, p100, Panel, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from './opUi.tsx';

const KEY = 'vne_ecom_ops_season_v1';
const DEFAULT: WeekPlan = { buy: 500, express: false, staff: 2, discount: 0, cod: 'open' };
const SEASON_IDS = Object.keys(SEASONS) as SeasonId[];
const CODS: CodPolicy[] = ['open', 'confirm', 'prepay'];

const NAMES: Record<SeasonId, Tri> = {
  plan: T('Mùa sale đúng lịch', 'A season on schedule', '按部就班的大促季'),
  supply: T('Nguồn hàng trục trặc', 'Supply trouble', '供应不顺'),
  boom: T('Bất ngờ nổi tiếng', 'Suddenly viral', '突然爆红'),
};
const EVENTS: Record<SeasonEvent, { title: Tri; body: Tri }> = {
  calm: { title: T('Tuần bình thường', 'A normal week', '平常的一周'), body: T('Không có biến động. Hàng đặt tuần này về sau 2 tuần.', 'Nothing unusual. Goods ordered now arrive in 2 weeks.', '没有异常。本周订的货 2 周后到。') },
  d1111: { title: T('Tuần 11.11', 'The 11.11 week', '11.11 当周'), body: T('Nhu cầu gấp đôi ngày thường.', 'Demand doubles.', '需求翻倍。') },
  after: { title: T('Sau đợt sale', 'After the sale', '大促之后'), body: T('Khách còn mua thêm vài ngày, hàng hoàn bắt đầu quay về.', 'Buyers linger for a few days and returned parcels start coming back.', '余热持续几天，退货开始回仓。') },
  friday: { title: T('Black Friday', 'Black Friday', '黑色星期五'), body: T('Đợt mua sắm thứ hai của mùa.', 'The second peak of the season.', '本季第二个高峰。') },
  d1212: { title: T('Tuần 12.12', 'The 12.12 week', '12.12 当周'), body: T('Đợt ngày đôi cuối cùng trong năm.', 'The last double-day sale of the year.', '全年最后一个双日大促。') },
  tet: { title: T('Mua sắm Tết 2027', 'Tet 2027 shopping', '2027 春节采购'), body: T('Sức mua tăng, nhưng hàng về sau tuần 12 chỉ còn thanh lý.', 'Demand is up, but goods arriving after week 12 can only be cleared.', '需求上升，但第 12 周后到的货只能清仓。') },
  supplier: { title: T('Nhà cung cấp trễ một tuần', 'Supplier a week late', '供应商延迟一周'), body: T('Đơn thường đặt tuần này về sau 3 tuần. Hàng gấp vẫn về sau 1 tuần, đắt hơn 15%.', 'Standard orders placed now take 3 weeks. Express still takes 1 week at 15% more.', '本周的普通订单需 3 周到货。加急仍为 1 周，贵 15%。') },
  rain: { title: T('Mưa bão miền Trung', 'Storms in the central region', '中部暴雨'), body: T('Nhu cầu giảm 15%, đơn hoàn tăng thêm 4 điểm phần trăm.', 'Demand falls 15% and refusals rise by 4 percentage points.', '需求下降 15%，拒收率上升 4 个百分点。') },
  viral: { title: T('Video của bạn lên xu hướng', 'Your video goes viral', '你的视频上了热门'), body: T('Nhu cầu tăng 50% so với dự kiến.', 'Demand runs 50% above plan.', '需求比预期高 50%。') },
  carrier: { title: T('Hãng vận chuyển quá tải', 'Carrier overloaded', '承运商爆仓'), body: T('Kho chỉ bàn giao được 70% công suất.', 'You can hand over only 70% of your capacity.', '只能交接 70% 的产能。') },
};
const COD_NAMES: Record<CodPolicy, Tri> = {
  open: T('Nhận mọi COD', 'Accept all COD', '全部接受'),
  confirm: T('Gọi xác nhận', 'Confirm by phone', '电话确认'),
  prepay: T('Bắt trả trước', 'Prepay only', '仅限预付'),
};
const BOT_NAMES: Record<BotId, Tri> = {
  timid: T('Chủ shop nhập đều tay', 'The steady buyer', '每周固定进货的店主'),
  hoarder: T('Chủ shop ôm hàng, giảm sâu', 'The hoarder with deep discounts', '囤货并深度打折的店主'),
  planner: T('Chủ shop lập kế hoạch', 'The planner', '有计划的店主'),
};

interface Saved { id: SeasonId; plans: WeekPlan[] }
const num = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (s && SEASON_IDS.includes(s.id) && Array.isArray(s.plans)) {
      return {
        id: s.id,
        plans: s.plans.slice(0, SEASON_WEEKS).map((p) => ({ buy: num(p?.buy, 0, 3000, 0), express: p?.express === true, staff: num(p?.staff, 1, 12, 2), discount: num(p?.discount, 0, 30, 0), cod: CODS.includes(p?.cod) ? p.cod : 'open' })),
      };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { id: 'plan', plans: [] };
}
const replay = (g: Saved): SeasonState => g.plans.reduce((s, p) => seasonStep(s, p, g.id), seasonStart());

export const SeasonLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [g, setG] = useState<Saved>(load);
  const [p, setP] = useState<WeekPlan>(() => g.plans[g.plans.length - 1] ?? DEFAULT);
  const st = useMemo(() => replay(g), [g]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(g));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [g]);
  const set = (x: Partial<WeekPlan>) => setP((s) => ({ ...s, ...x }));
  const over = st.broke || st.week >= SEASON_WEEKS;
  const event = SEASONS[g.id][Math.min(st.week, SEASON_WEEKS - 1)];
  const res = seasonResult(st);
  const last = st.log[st.log.length - 1];
  const restart = (id: SeasonId) => {
    setG({ id, plans: [] });
    setP(DEFAULT);
  };
  const run = () => setG((s) => (s.plans.length >= SEASON_WEEKS || replay(s).broke ? s : { ...s, plans: [...s.plans, p] }));
  const bots = useMemo(() => (over ? (Object.keys(BOTS) as BotId[]).map((id) => ({ id, s: playSeason(id, g.id) })) : []), [over, g.id]);
  const need = over ? 0 : seasonForecast(st.week, p.discount, st.rating, p.cod);
  const arriving = st.pipeline.filter((x) => x.at <= st.week).reduce((s, x) => s + x.q, 0);
  const later = st.pipeline.filter((x) => x.at > st.week).reduce((s, x) => s + x.q, 0);
  const capacity = p.staff * STAFF_ORDERS;
  const spend = p.buy * SEASON_COST * (p.express ? 1.15 : 1);
  const week = (n: number) => t3(`Tuần ${n}`, `Week ${n}`, `第 ${n} 周`);

  useEffect(() => {
    onSummary(`12-week sales season game, scenario ${g.id}, week ${st.week}/${SEASON_WEEKS}, cash ${Math.round(st.cash / 1e6)}M VND (started ${SEASON_CASH / 1e6}M), stock ${st.stock}, backlog ${st.backlog}, rating ${st.rating.toFixed(2)}. ${st.broke ? 'OUT OF CASH.' : ''} ${over ? `Season profit ${Math.round(res.profit / 1e6)}M, demand served ${(res.service * 100).toFixed(0)}%, score ${res.score.toFixed(0)}/100.` : ''} Log: ${st.log.map((l) => `W${l.week} ${l.event}: buy ${l.plan.buy}${l.plan.express ? ' express' : ''}, staff ${l.plan.staff}, discount ${l.plan.discount}%, ${l.plan.cod}; demand ${l.demand}, shipped ${l.shipped}, lost ${l.lost}, late ${l.late}, returned ${l.returned}`).join(' | ') || 'none'}.`);
  }, [st, g.id, over, res.profit, res.service, res.score, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Từ 26/10/2026 đến 17/1/2027', 'From 26 October 2026 to 17 January 2027', '2026-10-26 至 2027-01-17')}>
        <p>
          {t3(
            `Bạn bán một mặt hàng giá ${money(SEASON_PRICE)}, vốn ${money(SEASON_COST)}, bắt đầu với 900 món trong kho và ${money(SEASON_CASH)}. Hàng đặt thường về sau 2 tuần, nên phải tính trước đợt sale. Hết tiền là thua. Điểm gồm lãi (60), tỷ lệ nhu cầu được phục vụ (20) và đánh giá shop (20).`,
            `You sell one product at ${money(SEASON_PRICE)}, costing ${money(SEASON_COST)}, starting with 900 units and ${money(SEASON_CASH)}. Standard orders take 2 weeks, so plan ahead of each sale. Run out of cash and you lose. The score combines profit (60), demand served (20) and shop rating (20).`,
            `你销售一种售价 ${money(SEASON_PRICE)}、成本 ${money(SEASON_COST)} 的商品，起始库存 900 件，资金 ${money(SEASON_CASH)}。普通订货 2 周到货，因此须提前为大促做准备。资金耗尽即失败。得分由利润（60）、满足需求比例（20）与店铺评分（20）构成。`,
          )}
        </p>
      </Explain>
      <SectionCard
        title={t3('Bàn điều hành', 'Control desk', '控制台')}
        icon={<Trophy className="w-5 h-5 text-[#C2410C]" />}
        right={
          <button type="button" className={btnGhost} onClick={() => restart(g.id)}>
            <RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}
          </button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Seg<SeasonId> value={g.id} onChange={restart} options={SEASON_IDS.map((id) => ({ id, label: tx(NAMES[id]) }))} />
          <span className="text-[11px] text-ink-500">{t3('Đổi kịch bản sẽ bắt đầu ván mới.', 'Changing the scenario starts a new game.', '切换情景将开始新的一局。')}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
          <Stat label={t3('Tuần', 'Week', '周')} value={`${Math.min(st.week + (over ? 0 : 1), SEASON_WEEKS)}/${SEASON_WEEKS}`} />
          <Stat label={t3('Tiền mặt', 'Cash', '现金')} value={money(st.cash)} tone={st.cash < 60e6 ? 'bad' : 'default'} />
          <Stat label={t3('Trong kho', 'In stock', '库存')} value={fmtNum(st.stock, 0)} hint={arriving > 0 ? t3(`+${fmtNum(arriving, 0)} về tuần này`, `+${fmtNum(arriving, 0)} arriving now`, `本周到 ${fmtNum(arriving, 0)}`) : undefined} />
          <Stat label={t3('Đang trên đường', 'On the way', '在途')} value={fmtNum(later, 0)} />
          <Stat label={t3('Đơn trễ', 'Late orders', '延迟订单')} value={fmtNum(st.backlog, 0)} tone={st.backlog > 0 ? 'bad' : 'default'} />
          <Stat label={t3('Đánh giá shop', 'Shop rating', '店铺评分')} value={`${fmtNum(st.rating, 2)} ★`} tone={st.rating < 4.3 ? 'bad' : 'default'} />
        </div>
        {!over ? (
          <>
            <div className="rounded-xl border border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/40 p-3 flex gap-2.5">
              <Newspaper className="w-5 h-5 shrink-0 text-[#C2410C] dark:text-orange-300" />
              <div className="text-sm">
                <p className="font-bold">
                  {week(st.week + 1)}: {tx(EVENTS[event].title)}
                </p>
                <p className="text-ink-700 dark:text-ink-300">{tx(EVENTS[event].body)}</p>
              </div>
            </div>
            <Panel title={t3('Mức nhu cầu nền các tuần', 'Baseline demand by week', '各周基础需求')}>
              <div className="flex items-end gap-1 h-20" role="img" aria-label={t3('Nhu cầu nền 12 tuần', 'Baseline demand over 12 weeks', '12 周基础需求')}>
                {WEEK_BASE.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 h-full">
                    <div className="w-full rounded-t" style={{ height: `${(v / 2.2) * 70}%`, background: i === st.week ? C.amber : i < st.week ? '#CBD5E1' : C.blue }} />
                    <span className="text-[10px] text-ink-500 tabular-nums">{i + 1}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
              <Slider label={t3('Nhập hàng', 'Buy stock', '进货')} value={p.buy} min={0} max={3000} step={50} onChange={(v) => set({ buy: v })} display={fmtNum(p.buy, 0)} hint={t3(`trả ngay ${money(spend)}`, `pay ${money(spend)} now`, `立即支付 ${money(spend)}`)} />
              <Slider label={t3('Người đóng gói', 'Packers', '打包人数')} value={p.staff} min={1} max={12} onChange={(v) => set({ staff: v })} display={fmtNum(p.staff, 0)} hint={t3(`xử lý ${fmtNum(capacity, 0)} đơn/tuần`, `handles ${fmtNum(capacity, 0)} orders/week`, `每周处理 ${fmtNum(capacity, 0)} 单`)} />
              <Slider label={t3('Giảm giá', 'Discount', '折扣')} value={p.discount} min={0} max={30} onChange={(v) => set({ discount: v })} display={`${p.discount}%`} hint={t3('mỗi 1% kéo thêm 4% nhu cầu', 'each 1% lifts demand 4%', '每 1% 增加 4% 需求')} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Seg value={p.express ? 'fast' : 'std'} onChange={(v) => set({ express: v === 'fast' })} options={[{ id: 'std', label: t3('Hàng thường, 2 tuần', 'Standard, 2 weeks', '普通，2 周') }, { id: 'fast', label: t3('Hàng gấp, 1 tuần, +15%', 'Express, 1 week, +15%', '加急，1 周，+15%') }]} />
              <Seg<CodPolicy> value={p.cod} onChange={(cod) => set({ cod })} options={CODS.map((id) => ({ id, label: tx(COD_NAMES[id]) }))} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btnPrimary} onClick={run}>
                {t3(`Chạy tuần ${st.week + 1}`, `Run week ${st.week + 1}`, `运行第 ${st.week + 1} 周`)}
              </button>
              <span className="text-xs text-ink-600 dark:text-ink-400">
                {t3(`Dự kiến khoảng ${fmtNum(need, 0)} đơn tuần này, chưa tính biến cố. Có thể giao tối đa ${fmtNum(Math.min(capacity, st.stock + arriving), 0)}.`, `About ${fmtNum(need, 0)} orders expected this week before events. You can ship at most ${fmtNum(Math.min(capacity, st.stock + arriving), 0)}.`, `本周预计约 ${fmtNum(need, 0)} 单（未计突发事件）。最多可发 ${fmtNum(Math.min(capacity, st.stock + arriving), 0)} 单。`)}
              </span>
            </div>
          </>
        ) : (
          <Note tone={st.broke ? 'warn' : res.score >= 65 ? 'good' : 'info'}>
            {st.broke
              ? t3(`Shop cạn tiền ở tuần ${st.week}, trong khi còn ${fmtNum(res.units, 0)} món hàng trong kho hoặc trên đường. Thử nhập làm nhiều đợt nhỏ hơn.`, `The shop ran out of cash in week ${st.week} with ${fmtNum(res.units, 0)} units in stock or in transit. Try smaller, more frequent orders.`, `店铺在第 ${st.week} 周资金耗尽，而仍有 ${fmtNum(res.units, 0)} 件在库或在途。试着分小批多次进货。`)
              : t3(`Kết thúc mùa: ${fmtNum(res.score, 0)}/100 điểm, lãi ${money(res.profit)}, phục vụ ${p100(res.service, 0)} nhu cầu, còn dư ${fmtNum(res.units, 0)} món.`, `Season over: ${fmtNum(res.score, 0)}/100 points, profit ${money(res.profit)}, ${p100(res.service, 0)} of demand served, ${fmtNum(res.units, 0)} units left.`, `本季结束：${fmtNum(res.score, 0)}/100 分，利润 ${money(res.profit)}，满足 ${p100(res.service, 0)} 的需求，剩余 ${fmtNum(res.units, 0)} 件。`)}
          </Note>
        )}
        {last && !over && (
          <Note tone={last.lost > 0 || last.late > 0 ? 'warn' : 'info'}>
            {t3(`Tuần ${last.week}: khách muốn mua ${fmtNum(last.demand, 0)}, đã giao ${fmtNum(last.shipped, 0)}, mất ${fmtNum(last.lost, 0)} vì hết hàng, trễ ${fmtNum(last.late, 0)}, bị hoàn ${fmtNum(last.returned, 0)}. Lãi tuần: ${money(last.profit)}.`, `Week ${last.week}: ${fmtNum(last.demand, 0)} wanted, ${fmtNum(last.shipped, 0)} shipped, ${fmtNum(last.lost, 0)} lost to stockouts, ${fmtNum(last.late, 0)} late, ${fmtNum(last.returned, 0)} refused. Weekly profit: ${money(last.profit)}.`, `第 ${last.week} 周：需求 ${fmtNum(last.demand, 0)}，已发 ${fmtNum(last.shipped, 0)}，缺货流失 ${fmtNum(last.lost, 0)}，延迟 ${fmtNum(last.late, 0)}，拒收 ${fmtNum(last.returned, 0)}。本周利润：${money(last.profit)}。`)}
          </Note>
        )}
        {over && (
          <Panel title={t3('So với ba chủ shop khác, cùng nhu cầu và biến cố', 'Versus three other owners facing the same season', '与面对相同情景的三位店主比较')}>
            <CompareTable
              head={[t3('Người chơi', 'Player', '玩家'), t3('Điểm', 'Score', '得分'), t3('Lãi', 'Profit', '利润'), t3('Phục vụ', 'Served', '满足率'), t3('Đánh giá', 'Rating', '评分'), t3('Kết cục', 'Outcome', '结局')]}
              rows={[{ name: t3('Bạn', 'You', '你'), s: st }, ...bots.map((b) => ({ name: tx(BOT_NAMES[b.id]), s: b.s }))].map(({ name, s }) => {
                const r = seasonResult(s);
                return [name, fmtNum(r.score, 0), money(r.profit), p100(r.service, 0), fmtNum(s.rating, 2), s.broke ? t3(`hết tiền tuần ${s.week}`, `out of cash, week ${s.week}`, `第 ${s.week} 周资金耗尽`) : t3(`dư ${fmtNum(r.units, 0)} món`, `${fmtNum(r.units, 0)} units left`, `剩 ${fmtNum(r.units, 0)} 件`)];
              })}
              strongCol={1}
            />
          </Panel>
        )}
        {st.log.length > 0 && (
          <>
            <div className="grid lg:grid-cols-2 gap-4">
              <Panel title={t3('Tiền mặt', 'Cash', '现金')}>
                <LineChart series={[{ points: [[0, SEASON_CASH], ...st.log.map((l) => [l.week, l.cash] as [number, number])], color: C.blue, label: t3('Tiền mặt cuối tuần', 'Cash at week end', '周末现金') }]} hLines={[{ y: 0, color: C.red }]} xFmt={(v) => fmtNum(v, 1)} yFmt={axisM} ariaLabel={t3('Tiền mặt theo tuần', 'Cash by week', '各周现金')} />
              </Panel>
              <Panel title={t3('Khách muốn mua và hàng đã giao', 'Demand and orders shipped', '需求与发货')}>
                <LineChart
                  series={[
                    { points: [[0, 0], ...st.log.map((l) => [l.week, l.demand] as [number, number])], color: C.amber, label: t3('Khách muốn mua', 'Demand', '需求') },
                    { points: [[0, 0], ...st.log.map((l) => [l.week, l.shipped] as [number, number])], color: C.green, label: t3('Đã giao', 'Shipped', '已发货') },
                    { points: [[0, 900], ...st.log.map((l) => [l.week, l.stock] as [number, number])], color: C.slate, dashed: true, label: t3('Tồn cuối tuần', 'Stock at week end', '周末库存') },
                  ]}
                  xFmt={(v) => fmtNum(v, 1)}
                  yFmt={(v) => fmtNum(v, 0)}
                  ariaLabel={t3('Nhu cầu, hàng giao và tồn theo tuần', 'Demand, shipments and stock by week', '各周需求、发货与库存')}
                />
              </Panel>
            </div>
            <CompareTable
              head={[t3('Tuần', 'Week', '周'), t3('Sự kiện', 'Event', '事件'), t3('Nhập', 'Bought', '进货'), t3('Nhu cầu', 'Demand', '需求'), t3('Giao', 'Shipped', '发货'), t3('Mất', 'Lost', '流失'), t3('Trễ', 'Late', '延迟'), t3('Hoàn', 'Refused', '拒收'), t3('Lãi', 'Profit', '利润')]}
              rows={st.log.map((l) => [fmtNum(l.week, 0), tx(EVENTS[l.event].title), fmtNum(l.plan.buy, 0), fmtNum(l.demand, 0), fmtNum(l.shipped, 0), fmtNum(l.lost, 0), fmtNum(l.late, 0), fmtNum(l.returned, 0), money(l.profit)])}
            />
          </>
        )}
        <Assumption>{t3('Mọi thông số trong trò chơi là giả định: phí sàn và quảng cáo 20% giá bán, cước 32.000 đồng một đơn, lương 2 triệu mỗi người một tuần, hàng dư cuối mùa thanh lý 60% giá vốn.', 'All game settings are assumptions: marketplace and ad fees of 20% of price, freight of 32,000 dong per order, 2 million dong per worker per week, leftovers cleared at 60% of cost.', '游戏参数均为假设：平台与广告费为售价的 20%，每单运费 32,000 盾，每人每周工资 200 万盾，季末剩货按成本的 60% 清仓。')}</Assumption>
        <TryIt>{t3('Chơi một ván không giảm giá, rồi một ván giảm 20% mọi tuần. Đơn nhiều hơn có làm bạn giàu hơn không?', 'Play once with no discount, then with 20% off every week. Do more orders make you richer?', '先不打折玩一局，再每周打 20% 折扣玩一局。订单更多会让你更赚钱吗？')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.season} onPass={onPass} done={done} />
    </div>
  );
};
