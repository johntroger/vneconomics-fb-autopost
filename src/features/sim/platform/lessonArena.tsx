/** Bài 7: Đấu trường điều hành sàn, 12 quý. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, RotateCcw, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { T, type Tri } from './pfData.ts';
import { ARENA_CASH, ARENA_QUARTERS, arenaScore, arenaStart, arenaStep, POLICIES, runPolicy, SCENARIOS, type ArenaEventId, type ArenaState, type Decision, type PolicyId, type ScenarioId } from './pfModels.ts';
import { BLUE, btnGhost, btnPrimary, CompareTable, Explain, fmtNum, type LessonProps, LineChart, ORANGE, p100, Panel, RED, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, ty, Verdict } from './pfUi.tsx';

const KEY = 'vne_platform_arena_v1';

const SCENARIO_NAMES: Record<ScenarioId, Tri> = {
  growth: T('Thị trường tăng trưởng', 'Growing market', '增长市场'),
  war: T('Chiến tranh giá', 'Price war', '价格战'),
  winter: T('Mùa đông gọi vốn', 'Funding winter', '融资寒冬'),
};

const EVENTS: Record<ArenaEventId, { title: Tri; body: Tri }> = {
  calm: { title: T('Quý bình thường', 'A calm quarter', '平稳季度'), body: T('Không có biến động lớn. Thời điểm tốt để củng cố nền tảng.', 'No major shocks. A good time to strengthen the platform.', '没有重大冲击，适合夯实平台。') },
  sale: { title: T('Mùa mua sắm cuối năm', 'Year-end sales season', '年末购物季'), body: T('Giá trị giao dịch tăng 35%. Trợ giá quý này cũng tốn hơn tương ứng.', 'Transaction value rises 35%, and any subsidy costs more accordingly.', '交易额增长 35%，补贴成本也相应增加。') },
  rivalSubsidy: { title: T('Đối thủ tung mã giảm giá 16%', 'Rival launches 16% vouchers', '对手推出 16% 优惠券'), body: T('Người mua bị kéo sang sàn kia. Đuổi theo hay giữ tiền?', 'Buyers are drawn to the other platform. Match it or save your cash?', '买家被吸引到对方平台。跟进还是保留现金？') },
  winter: { title: T('Sức mua yếu, nhà đầu tư dè dặt', 'Weak spending, cautious investors', '消费疲软，投资者谨慎'), body: T('Giá trị giao dịch giảm 15%. Đối thủ cũng phải cắt trợ giá xuống 2%.', 'Transaction value falls 15%. The rival also cuts its subsidy to 2%.', '交易额下降 15%，对手也把补贴降到 2%。') },
  fakes: { title: T('Bê bối hàng giả', 'Counterfeit scandal', '假货丑闻'), body: T('Độ tin cậy giảm ngay 12 điểm. Đầu tư vào kiểm duyệt giúp phục hồi.', 'Trust drops 12 points at once. Spending on moderation helps it recover.', '信任度立即下降 12 点。投入审核有助于恢复。') },
  law: { title: T('Quy định mới về nền tảng', 'New platform rules', '平台新规'), body: T('Độ tin cậy cuối quý dưới 40 sẽ tốn thêm 60 tỷ để khắc phục. Đầu tư tin cậy từ 60 tỷ trở lên được cộng điểm tin cậy.', 'Trust below 40 at quarter-end costs an extra 60bn VND to fix. Spending 60bn or more on trust earns bonus trust.', '季末信任度低于 40 需额外花费 600 亿整改。信任投入达 600 亿及以上可获加分。') },
  sellerProtest: { title: T('Người bán phản đối phí', 'Sellers protest fees', '卖家抗议收费'), body: T('Quý này người bán nhạy với chiết khấu gấp 1,6 lần.', 'Sellers are 1.6 times as sensitive to your take rate this quarter.', '本季度卖家对抽成的敏感度为平时的 1.6 倍。') },
  liveBoom: { title: T('Bùng nổ bán hàng livestream', 'Livestream shopping boom', '直播带货热潮'), body: T('Quảng bá hiệu quả hơn 40% trong quý này.', 'Marketing is 40% more effective this quarter.', '本季度营销效果提升 40%。') },
  rivalFee: { title: T('Đối thủ tăng phí lên 20%', 'Rival raises its fee to 20%', '对手把费用提高到 20%'), body: T('Đối thủ cũng cắt trợ giá xuống 2%. Người bán của họ đang tìm chỗ khác.', 'It also cuts its subsidy to 2%. Its sellers are looking around.', '对手同时把补贴降到 2%，其卖家正在寻找其他平台。') },
};

const POLICY_NAMES: Record<PolicyId, Tri> = {
  burn: T('Đốt tiền giành thị phần', 'Burn cash for share', '烧钱抢份额'),
  greedy: T('Thu phí cao ngay từ đầu', 'High fees from day one', '一开始就收高费'),
  balanced: T('Trợ giá trước, thu phí sau', 'Subsidise first, charge later', '先补贴后收费'),
};

interface Saved { scenario: ScenarioId; decisions: Decision[] }

const num = (v: unknown, lo: number, hi: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (s && s.scenario in SCENARIOS && Array.isArray(s.decisions)) {
      return {
        scenario: s.scenario,
        decisions: s.decisions.slice(0, ARENA_QUARTERS).map((d) => ({ subsidy: num(d?.subsidy, 0, 25), take: num(d?.take, 0, 35), marketing: num(d?.marketing, 0, 250), trust: num(d?.trust, 0, 150) })),
      };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { scenario: 'growth', decisions: [] };
}

function replay(s: Saved): ArenaState {
  return s.decisions.reduce((st, d, q) => arenaStep(st, d, SCENARIOS[s.scenario][q]), arenaStart());
}

export const ArenaLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [game, setGame] = useState<Saved>(load);
  const [d, setD] = useState<Decision>(() => game.decisions[game.decisions.length - 1] ?? { subsidy: 8, take: 10, marketing: 100, trust: 60 });
  const st = useMemo(() => replay(game), [game]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [game]);
  const over = st.bankrupt || st.quarter >= ARENA_QUARTERS;
  const event = SCENARIOS[game.scenario][Math.min(st.quarter, ARENA_QUARTERS - 1)];
  const last = st.log[st.log.length - 1];
  const score = arenaScore(st);
  const refs = useMemo(() => (Object.keys(POLICIES) as PolicyId[]).map((id) => ({ id, s: runPolicy(game.scenario, POLICIES[id]) })), [game.scenario]);
  const restart = (scenario: ScenarioId) => {
    setGame({ scenario, decisions: [] });
    setD({ subsidy: 8, take: 10, marketing: 100, trust: 60 });
  };
  const run = () => setGame((g) => (replay(g).bankrupt || g.decisions.length >= ARENA_QUARTERS ? g : { ...g, decisions: [...g.decisions, d] }));

  useEffect(() => {
    onSummary(
      `Platform CEO arena, scenario ${game.scenario}, quarter ${st.quarter}/${ARENA_QUARTERS}, cash ${Math.round(st.cash)}bn VND (started with ${ARENA_CASH}), buyers ${(st.buyers * 100).toFixed(0)}% and sellers ${(st.sellers * 100).toFixed(0)}% of potential, trust ${(st.trust * 100).toFixed(0)}/100, share vs rival ${(score.share * 100).toFixed(0)}%. ${st.bankrupt ? 'BANKRUPT.' : ''} ${over && !st.bankrupt ? `Final score ${score.score.toFixed(0)}/100.` : ''} Decisions so far: ${st.log.map((r) => `Q${r.quarter} [${r.event}] subsidy ${r.decision.subsidy}%, take ${r.decision.take}%, marketing ${r.decision.marketing}, trust ${r.decision.trust} -> profit ${Math.round(r.profit)}`).join('; ') || 'none'}.`,
    );
  }, [st, game.scenario, over, score.share, score.score, onSummary]);

  const cashSeries = [
    { points: [[0, ARENA_CASH] as [number, number], ...st.log.map((r) => [r.quarter, r.cash] as [number, number])], color: BLUE, label: tx({ vi: 'Tiền mặt của bạn', en: 'Your cash', zh: '你的现金' }) },
    ...(over ? [{ points: [[0, ARENA_CASH] as [number, number], ...refs[2].s.log.map((r) => [r.quarter, r.cash] as [number, number])], color: '#94A3B8', dashed: true, label: tx(POLICY_NAMES.balanced) }] : []),
  ];

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: '3 năm trên ghế CEO', en: 'Three years in the CEO chair', zh: '三年 CEO 任期' })}>
        <p>
          {tx({
            vi: 'Sàn của bạn mới có 12% người mua và 15% người bán tiềm năng, đối thủ lớn gấp đôi. Mỗi quý bạn đọc tin thị trường, đặt 4 con số rồi chạy. Hết tiền là thua. Sau 12 quý, điểm gồm giá trị doanh nghiệp (60 điểm), thị phần (25 điểm) và lượng người bán ở lại (15 điểm).',
            en: 'Your platform has 12% of potential buyers and 15% of sellers; the rival is twice as large. Each quarter you read the news, set four numbers and run. Out of cash means you lose. After 12 quarters the score combines company value (60 points), market share (25) and sellers retained (15).',
            zh: '你的平台只有 12% 的潜在买家和 15% 的卖家，对手规模是你的两倍。每季度阅读市场消息、设定四个数字并运行。资金耗尽即失败。12 个季度后，得分由企业价值（60 分）、市场份额（25 分）与留存卖家（15 分）构成。',
          })}
        </p>
      </Explain>
      <SectionCard
        title={tx({ vi: 'Bàn điều hành', en: 'Control desk', zh: '控制台' })}
        icon={<Trophy className="w-5 h-5 text-[#146EBE]" />}
        right={
          <button type="button" className={btnGhost} onClick={() => restart(game.scenario)}>
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Chơi lại', en: 'Restart', zh: '重新开始' })}
          </button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Seg options={(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => ({ id, label: tx(SCENARIO_NAMES[id]) }))} value={game.scenario} onChange={restart} />
          <span className="text-[11px] text-ink-500">{tx({ vi: 'Đổi kịch bản sẽ bắt đầu ván mới.', en: 'Changing the scenario starts a new game.', zh: '切换情景将开始新的一局。' })}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
          <Stat label={tx({ vi: 'Quý', en: 'Quarter', zh: '季度' })} value={`${Math.min(st.quarter + (over ? 0 : 1), ARENA_QUARTERS)}/${ARENA_QUARTERS}`} />
          <Stat label={tx({ vi: 'Tiền mặt', en: 'Cash', zh: '现金' })} value={ty(st.cash)} tone={st.cash < 500 ? 'bad' : 'default'} hint={last ? `${last.profit >= 0 ? '+' : ''}${fmtNum(last.profit, 0)} ${tx({ vi: 'quý trước', en: 'last quarter', zh: '上季度' })}` : undefined} />
          <Stat label={tx({ vi: 'Người mua', en: 'Buyers', zh: '买家' })} value={p100(st.buyers)} hint={`${tx({ vi: 'đối thủ', en: 'rival', zh: '对手' })} ${p100(st.rivalBuyers)}`} />
          <Stat label={tx({ vi: 'Người bán', en: 'Sellers', zh: '卖家' })} value={p100(st.sellers)} hint={`${tx({ vi: 'đối thủ', en: 'rival', zh: '对手' })} ${p100(st.rivalSellers)}`} />
          <Stat label={tx({ vi: 'Thị phần', en: 'Market share', zh: '市场份额' })} value={p100(st.buyers / (st.buyers + st.rivalBuyers))} />
          <Stat label={tx({ vi: 'Độ tin cậy', en: 'Trust', zh: '信任度' })} value={`${fmtNum(st.trust * 100, 0)}/100`} />
        </div>
        {!over ? (
          <>
            <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 p-3 flex gap-2.5">
              <Newspaper className="w-5 h-5 shrink-0 text-[#146EBE] dark:text-sky-300" />
              <div className="text-sm">
                <p className="font-bold">
                  {tx({ vi: `Tin quý ${st.quarter + 1}:`, en: `Quarter ${st.quarter + 1} news:`, zh: `第 ${st.quarter + 1} 季度消息：` })} {tx(EVENTS[event].title)}
                </p>
                <p className="text-ink-700 dark:text-ink-300">{tx(EVENTS[event].body)}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
              <Slider label={tx({ vi: 'Trợ giá người mua', en: 'Buyer subsidy', zh: '买家补贴' })} value={d.subsidy} min={0} max={25} onChange={(v) => setD({ ...d, subsidy: v })} display={`${d.subsidy}% ${tx({ vi: 'giá trị đơn', en: 'of order', zh: '订单金额' })}`} />
              <Slider label={tx({ vi: 'Chiết khấu người bán', en: 'Seller take rate', zh: '卖家抽成' })} value={d.take} min={0} max={35} onChange={(v) => setD({ ...d, take: v })} display={`${d.take}%`} />
              <Slider label={tx({ vi: 'Quảng bá', en: 'Marketing', zh: '营销' })} value={d.marketing} min={0} max={250} step={10} onChange={(v) => setD({ ...d, marketing: v })} display={ty(d.marketing)} />
              <Slider label={tx({ vi: 'Đầu tư tin cậy', en: 'Trust investment', zh: '信任投入' })} value={d.trust} min={0} max={150} step={10} onChange={(v) => setD({ ...d, trust: v })} display={ty(d.trust)} hint={tx({ vi: 'chống hàng giả, hỗ trợ, giao hàng', en: 'anti-counterfeit, support, delivery', zh: '打假、客服、配送' })} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btnPrimary} onClick={run}>
                {tx({ vi: `Chạy quý ${st.quarter + 1}`, en: `Run quarter ${st.quarter + 1}`, zh: `运行第 ${st.quarter + 1} 季度` })}
              </button>
              <span className="text-xs text-ink-600 dark:text-ink-400">
                {tx({ vi: `Biên mỗi đơn trước chi phí khác: ${d.take - d.subsidy}%`, en: `Margin per order before other costs: ${d.take - d.subsidy}%`, zh: `每单毛利（未计其他成本）：${d.take - d.subsidy}%` })}
              </span>
            </div>
          </>
        ) : st.bankrupt ? (
          <Verdict tone="bad">{tx({ vi: `Sàn cạn tiền ở quý ${st.quarter} dù đang có ${p100(score.share)} thị phần. Thử giảm trợ giá hoặc tăng chiết khấu sớm hơn.`, en: `You ran out of cash in quarter ${st.quarter} despite a ${p100(score.share)} share. Try a smaller subsidy or an earlier fee increase.`, zh: `平台在第 ${st.quarter} 季度耗尽现金，尽管份额为 ${p100(score.share)}。试着减少补贴或更早提高抽成。` })}</Verdict>
        ) : (
          <Verdict tone={score.score >= 70 ? 'good' : 'warn'}>{tx({ vi: `Kết thúc 12 quý: ${fmtNum(score.score, 0)}/100 điểm, giá trị doanh nghiệp ${ty(score.value)}, thị phần ${p100(score.share)}.`, en: `12 quarters done: ${fmtNum(score.score, 0)}/100 points, company value ${ty(score.value)}, share ${p100(score.share)}.`, zh: `12 个季度结束：${fmtNum(score.score, 0)}/100 分，企业价值 ${ty(score.value)}，份额 ${p100(score.share)}。` })}</Verdict>
        )}
        {over && (
          <Panel title={tx({ vi: 'So với ba chiến lược mẫu, cùng kịch bản', en: 'Versus three sample strategies, same scenario', zh: '与同情景的三种示例策略比较' })}>
            <CompareTable
              head={[tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' }), tx({ vi: 'Điểm', en: 'Score', zh: '得分' }), tx({ vi: 'Giá trị', en: 'Value', zh: '价值' }), tx({ vi: 'Thị phần', en: 'Share', zh: '份额' }), tx({ vi: 'Kết cục', en: 'Outcome', zh: '结局' })]}
              rows={[{ name: tx({ vi: 'Của bạn', en: 'You', zh: '你' }), s: st }, ...refs.map((x) => ({ name: tx(POLICY_NAMES[x.id]), s: x.s }))].map(({ name, s }) => {
                const c = arenaScore(s);
                return [name, fmtNum(c.score, 0), ty(c.value), p100(c.share), s.bankrupt ? tx({ vi: `Hết tiền quý ${s.quarter}`, en: `Out of cash in Q${s.quarter}`, zh: `第 ${s.quarter} 季度破产` }) : tx({ vi: `Lãi năm cuối ${ty(c.annualProfit)}`, en: `Final-year profit ${ty(c.annualProfit)}`, zh: `末年利润 ${ty(c.annualProfit)}` })];
              })}
            />
          </Panel>
        )}
        {st.log.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-4">
            <Panel title={tx({ vi: 'Tiền mặt', en: 'Cash', zh: '现金' })}>
              <LineChart series={cashSeries} hLines={[{ y: 0, color: RED }]} width={460} xFmt={(v) => `Q${fmtNum(v, 1)}`} yFmt={(v) => fmtNum(v, 0)} ariaLabel={tx({ vi: 'Tiền mặt theo quý', en: 'Cash by quarter', zh: '各季度现金' })} />
            </Panel>
            <Panel title={tx({ vi: 'Người mua và người bán', en: 'Buyers and sellers', zh: '买家与卖家' })}>
              <LineChart
                series={[
                  { points: [[0, 12] as [number, number], ...st.log.map((r) => [r.quarter, r.buyers * 100] as [number, number])], color: BLUE, label: tx({ vi: 'Người mua', en: 'Buyers', zh: '买家' }) },
                  { points: [[0, 15] as [number, number], ...st.log.map((r) => [r.quarter, r.sellers * 100] as [number, number])], color: ORANGE, label: tx({ vi: 'Người bán', en: 'Sellers', zh: '卖家' }) },
                ]}
                yMin={0}
                yMax={100}
                width={460}
                xFmt={(v) => `Q${fmtNum(v, 1)}`}
                yFmt={(v) => `${Math.round(v)}%`}
                ariaLabel={tx({ vi: 'Người mua và người bán theo quý', en: 'Buyers and sellers by quarter', zh: '各季度买家与卖家' })}
              />
            </Panel>
          </div>
        )}
        {st.log.length > 0 && (
          <CompareTable
            head={[tx({ vi: 'Quý', en: 'Quarter', zh: '季度' }), tx({ vi: 'Sự kiện', en: 'Event', zh: '事件' }), tx({ vi: 'Trợ giá', en: 'Subsidy', zh: '补贴' }), tx({ vi: 'Chiết khấu', en: 'Take', zh: '抽成' }), tx({ vi: 'Giá trị giao dịch', en: 'Transactions', zh: '交易额' }), tx({ vi: 'Lãi / lỗ', en: 'Profit / loss', zh: '盈亏' }), tx({ vi: 'Thị phần', en: 'Share', zh: '份额' })]}
            rows={st.log.map((r) => [`Q${r.quarter}`, tx(EVENTS[r.event].title), `${r.decision.subsidy}%`, `${r.decision.take}%`, ty(r.gmv), ty(r.profit), p100(r.share)])}
          />
        )}
        <TryIt>{tx({ vi: 'Chơi thử kiểu đốt tiền: trợ giá 20%, chiết khấu 6%. Bạn sẽ dẫn đầu thị phần rồi phá sản. Sau đó tìm cách vượt 80 điểm: trợ giá mạnh ở đâu, và khi nào thì chuyển sang thu phí?', en: 'Try burning cash: 20% subsidy, 6% take rate. You lead on share and then go bankrupt. Then aim above 80 points: where does a strong subsidy pay off, and when should you switch to charging?', zh: '试试烧钱：补贴 20%，抽成 6%。你会先领先份额，然后破产。再争取超过 80 分：强补贴用在哪里有效，何时转向收费？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.arena} onPass={onPass} done={done} />
    </div>
  );
};
