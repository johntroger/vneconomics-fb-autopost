/** Bài 8: trò chơi 12 quý vận hành nền kinh tế token. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, RotateCcw, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { TK_QUIZZES } from './tkContent.ts';
import { T, type Tri } from './tkData.ts';
import { BOTS, clamp, GAME_CASH, GAME_QUARTERS, gameScore, gameStart, gameStep, playGame, quarterUnlock, SCENARIOS, type BotId, type Design, type GameEvent, type GameState, type QuarterPlan, type ScenarioId } from './tkModels.ts';
import { Assumption, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, type LessonProps, LineChart, Note, p100, Panel, pc, price, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt, usd, wholeTick } from './tkUi.tsx';

const KEY = 'vne_tk_game_v1';
const DEFAULT: QuarterPlan = { rewards: 1, build: 1.5, buyback: 0, raise: 0, relock: false };
const SCENARIO_IDS = Object.keys(SCENARIOS) as ScenarioId[];
const NAMES: Record<ScenarioId, Tri> = {
  steady: T('Thị trường êm', 'Steady market', '平稳市场'),
  boom: T('Bùng nổ rồi nguội', 'Boom, then bust', '先涨后跌'),
  winter: T('Mùa đông crypto', 'Crypto winter', '加密寒冬'),
};
const EVENTS: Record<GameEvent, { title: Tri; body: Tri }> = {
  calm: { title: T('Quý bình thường', 'A normal quarter', '平常的季度'), body: T('Không có biến động lớn.', 'No major news.', '没有重大变化。') },
  bull: { title: T('Tiền đổ vào crypto', 'Money floods into crypto', '资金涌入加密市场'), body: T('Người dùng dễ kéo hơn, giá dễ lên. Đây là lúc tốt để tích tiền mặt.', 'Users are easier to win and prices rise easily. A good time to build cash.', '更易获得用户，价格更易上涨。适合积累现金。') },
  bear: { title: T('Thị trường quay đầu', 'The market turns', '市场转向'), body: T('Phí giảm, người mua rút lui. Token mới khó có người nhận.', 'Fees fall and buyers retreat. New tokens are hard to place.', '手续费下降，买家退却，新代币难以消化。') },
  rival: { title: T('Đối thủ phát airdrop', 'A rival launches an airdrop', '竞争对手发放空投'), body: T('Khoảng 8% người dùng tự nhiên bỏ sang bên kia.', 'About 8% of organic users leave for it.', '约 8% 的自然用户流向对方。') },
  listing: { title: T('Lên thêm sàn lớn', 'A major exchange listing', '登陆大型交易所'), body: T('Thanh khoản và sự chú ý tăng trong quý này.', 'Liquidity and attention rise this quarter.', '本季度流动性与关注度上升。') },
  exploit: { title: T('Hợp đồng bị tấn công', 'A contract is exploited', '合约遭攻击'), body: T('Mất 20% người dùng tự nhiên và một phần niềm tin.', 'You lose 20% of organic users and some trust.', '流失 20% 自然用户与部分信任。') },
  rule: { title: T('Quy định mới', 'New regulation', '新监管规定'), body: T('Tốn thêm 0,4 triệu USD chi phí tuân thủ.', 'Compliance costs an extra $0.4 million.', '额外合规成本 40 万美元。') },
};
const BOT_NAMES: Record<BotId, Tri> = {
  printer: T('Đội in token thưởng', 'The reward printers', '狂发奖励的团队'),
  miser: T('Đội dồn hết vào mua lại', 'The buyback maximalists', '全力回购的团队'),
  builder: T('Đội lo sản phẩm', 'The product builders', '专注产品的团队'),
};

interface Saved { id: ScenarioId; design: Design | null; plans: QuarterPlan[] }
const num = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : d);
function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (s && SCENARIO_IDS.includes(s.id) && Array.isArray(s.plans) && s.design?.pct && s.design.vesting) {
      const design = s.design;
      const start = gameStart(design);
      if (![start.circ, start.rewardsLeft, start.treasuryLeft].every(Number.isFinite)) throw new Error('bad design');
      return { id: s.id, design, plans: s.plans.slice(0, GAME_QUARTERS).map((p) => ({ rewards: num(p?.rewards, 0, 4, 0), build: num(p?.build, 0, 4, 0), buyback: num(p?.buyback, 0, 100, 0), raise: num(p?.raise, 0, 3, 0), relock: p?.relock === true })) };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { id: 'steady', design: null, plans: [] };
}
const replay = (g: Saved, d: Design): GameState => g.plans.reduce((s, p) => gameStep(s, p, d, g.id), gameStart(d));

export const GameLesson: React.FC<LessonProps> = ({ design, done, onPass, onSummary }) => {
  const [g, setG] = useState<Saved>(load);
  // Ván giữ nguyên bản thiết kế lúc bắt đầu, dù người chơi quay lại sửa bài 1–2
  const d = g.plans.length && g.design ? g.design : design;
  const [p, setP] = useState<QuarterPlan>(() => g.plans[g.plans.length - 1] ?? DEFAULT);
  const st = useMemo(() => replay(g, d), [g, d]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(g));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [g]);
  const set = (x: Partial<QuarterPlan>) => setP((s) => ({ ...s, ...x }));
  const over = st.broke || st.q >= GAME_QUARTERS;
  const res = gameScore(st);
  const last = st.log[st.log.length - 1];
  const event = SCENARIOS[g.id][Math.min(st.q, GAME_QUARTERS - 1)].e;
  const un = over ? { inside: 0, outside: 0 } : quarterUnlock(d, st.q);
  const coming = un.inside + un.outside + st.deferred;
  const next = !over && st.q < GAME_QUARTERS - 1 ? quarterUnlock(d, st.q + 1) : null;
  const restart = (id: ScenarioId) => {
    setG({ id, design: null, plans: [] });
    setP(DEFAULT);
  };
  const run = () => setG((s) => {
    const dd = s.plans.length && s.design ? s.design : design;
    const now = replay(s, dd);
    return now.broke || now.q >= GAME_QUARTERS ? s : { ...s, design: dd, plans: [...s.plans, p] };
  });
  const bots = useMemo(() => (over ? (Object.keys(BOTS) as BotId[]).map((id) => ({ id, s: playGame(id, d, g.id) })) : []), [over, g.id, d]);
  const m = (v: number) => usd(v * 1e6);
  const q = (n: number) => t3(`Quý ${n}`, `Quarter ${n}`, `第 ${n} 季度`);
  useEffect(() => {
    onSummary(`12-quarter token economy game, scenario ${g.id}, quarter ${st.q}/${GAME_QUARTERS}. Price $${st.price.toFixed(3)} (start $0.10), users ${st.users.toFixed(0)}k of which ${(res.real * 100).toFixed(0)}% organic, cash $${st.cash.toFixed(1)}M (start $${GAME_CASH}M), circulating ${st.circ.toFixed(0)}M of 1000M, trust ${(st.trust * 100).toFixed(0)}/100. ${st.broke ? 'OUT OF CASH.' : ''} ${over ? `Score ${res.score.toFixed(0)}/100.` : ''} Log: ${st.log.map((l) => `Q${l.q} ${l.event}: rewards ${l.plan.rewards}%, build $${l.plan.build}M, buyback ${l.plan.buyback}%, treasury sale ${l.plan.raise}%${l.plan.relock ? ', relock' : ''}; sold $${l.sold.toFixed(1)}M, bought $${l.bought.toFixed(1)}M`).join(' | ') || 'none'}.`);
  }, [st, g.id, over, res.real, res.score, onSummary]);
  const line = (f: (l: GameState['log'][number]) => number, start: number): [number, number][] => [[0, start], ...st.log.map((l) => [l.q, f(l)] as [number, number])];

  return (
    <div className="space-y-4">
      <Explain title={t3('Bản thiết kế của bạn ra đời thật', 'Your design meets the market', '你的设计进入市场')}>
        <p>{t3(`Phân bổ và lịch mở khóa lấy từ bài 1 và 2, quy về 1 tỷ token giá 0,10 USD. Bạn có ${m(GAME_CASH)} tiền mặt và 60.000 người dùng. Hết tiền là thua. Điểm gồm người dùng tự nhiên (35), giá so với lúc đầu (35), tiền còn đủ chạy (15) và mức phân tán token (15).`, `Allocation and unlocks come from lessons 1 and 2, scaled to 1 billion tokens at $0.10. You have ${m(GAME_CASH)} in cash and 60,000 users. Run out of cash and you lose. The score combines organic users (35), price versus the start (35), cash runway (15) and how widely tokens are held (15).`, `分配与解锁取自第 1、2 课，统一为 10 亿枚、单价 0.10 美元。你有 ${m(GAME_CASH)} 现金与 6 万用户。现金耗尽即失败。得分由自然用户（35）、价格相对起点（35）、现金续航（15）与代币分散度（15）构成。`)}</p>
      </Explain>
      <SectionCard
        title={t3('Bàn điều hành', 'Control desk', '控制台')}
        icon={<Trophy className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}
        right={
          <button type="button" className={btnGhost} onClick={() => restart(g.id)}>
            <RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}
          </button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Seg<ScenarioId> value={g.id} onChange={restart} options={SCENARIO_IDS.map((id) => ({ id, label: tx(NAMES[id]) }))} />
          <span className="text-[11px] text-ink-500">{t3('Đổi kịch bản sẽ bắt đầu ván mới.', 'Changing the scenario starts a new game.', '切换情景将开始新的一局。')}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
          <Stat label={t3('Quý', 'Quarter', '季度')} value={`${Math.min(st.q + (over ? 0 : 1), GAME_QUARTERS)}/${GAME_QUARTERS}`} />
          <Stat label={t3('Giá token', 'Token price', '代币价格')} value={price(st.price)} tone={st.price < 0.05 ? 'bad' : 'default'} />
          <Stat label={t3('Tiền mặt', 'Cash', '现金')} value={m(st.cash)} tone={st.cash < 3 ? 'bad' : 'default'} />
          <Stat label={t3('Người dùng', 'Users', '用户')} value={fmtNum(Math.round(st.users) * 1000, 0)} hint={t3(`${p100(res.real, 0)} tự nhiên`, `${p100(res.real, 0)} organic`, `${p100(res.real, 0)} 自然用户`)} />
          <Stat label={t3('Token lưu hành', 'Circulating', '流通量')} value={p100(st.circ / 1000, 0)} hint={t3(`đã đốt ${p100(st.burned / 1000)}`, `${p100(st.burned / 1000)} burned`, `已销毁 ${p100(st.burned / 1000)}`)} />
          <Stat label={t3('Niềm tin', 'Trust', '信任')} value={`${fmtNum(st.trust * 100, 0)}/100`} tone={st.trust < 0.3 ? 'bad' : 'default'} />
        </div>
        {!over ? (
          <>
            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-3 flex gap-2.5">
              <Newspaper className="w-5 h-5 shrink-0 text-[#854D0E] dark:text-amber-300" />
              <div className="text-sm">
                <p className="font-bold">
                  {q(st.q + 1)}: {tx(EVENTS[event].title)}
                </p>
                <p className="text-ink-700 dark:text-ink-300">{tx(EVENTS[event].body)}</p>
                <p className="text-ink-700 dark:text-ink-300">
                  {t3(`Mở khóa quý này: ${fmtNum(coming, 0)} triệu token, bằng ${p100(coming / st.circ, 0)} lượng lưu hành.`, `Unlocking this quarter: ${fmtNum(coming, 0)} million tokens, ${p100(coming / st.circ, 0)} of circulating supply.`, `本季度解锁：${fmtNum(coming, 0)} 百万枚，占流通量 ${p100(coming / st.circ, 0)}。`)}{' '}
                  {next && t3(`Quý sau theo lịch: ${fmtNum(next.inside + next.outside, 0)} triệu.`, `Scheduled next quarter: ${fmtNum(next.inside + next.outside, 0)} million.`, `下季度计划：${fmtNum(next.inside + next.outside, 0)} 百万枚。`)}
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
              <Slider label={t3('Thưởng người dùng', 'User rewards', '用户奖励')} value={p.rewards} min={0} max={4} step={0.1} onChange={(v) => set({ rewards: v })} display={pc(p.rewards)} hint={t3(`tổng cung, trị giá ${m(Math.min(st.rewardsLeft, p.rewards * 10) * st.price)}`, `of supply, worth ${m(Math.min(st.rewardsLeft, p.rewards * 10) * st.price)}`, `占总量，价值 ${m(Math.min(st.rewardsLeft, p.rewards * 10) * st.price)}`)} />
              <Slider label={t3('Làm sản phẩm', 'Product spending', '产品投入')} value={p.build} min={0} max={4} step={0.1} onChange={(v) => set({ build: v })} display={m(p.build)} hint={t3('cộng 0,9 triệu USD chi phí cố định', 'plus $0.9M fixed costs', '另加 90 万美元固定成本')} />
              <Slider label={t3('Phí dùng để mua lại, đốt', 'Fees for buyback and burn', '用于回购销毁的手续费')} value={p.buyback} min={0} max={100} step={5} onChange={(v) => set({ buyback: v })} display={pc(p.buyback, 0)} hint={last ? t3(`phí quý trước ${m(last.fees)}`, `last quarter’s fees ${m(last.fees)}`, `上季手续费 ${m(last.fees)}`) : t3('phần còn lại vào tiền mặt', 'the rest goes to cash', '其余计入现金')} />
              <Slider label={t3('Bán token ngân khố', 'Sell treasury tokens', '出售国库代币')} value={p.raise} min={0} max={3} step={0.1} onChange={(v) => set({ raise: v })} display={pc(p.raise)} hint={t3(`thu khoảng ${m(p.raise * 10 * st.price * 0.9)}`, `raises about ${m(p.raise * 10 * st.price * 0.9)}`, `约可获得 ${m(p.raise * 10 * st.price * 0.9)}`)} />
            </div>
            <Seg value={p.relock ? 'y' : 'n'} onChange={(v) => set({ relock: v === 'y' })} options={[{ id: 'n', label: t3('Mở khóa đúng lịch', 'Unlock on schedule', '按计划解锁') }, { id: 'y', label: t3('Xin lùi 70% sang quý sau, trả thêm 5% token', 'Defer 70% to next quarter for 5% extra tokens', '推迟 70% 至下季度，额外付 5% 代币') }]} />
            <button type="button" className={btnPrimary} onClick={run}>
              {t3(`Chạy quý ${st.q + 1}`, `Run quarter ${st.q + 1}`, `运行第 ${st.q + 1} 季度`)}
            </button>
          </>
        ) : (
          <Note tone={st.broke ? 'warn' : res.score >= 60 ? 'good' : 'info'}>
            {st.broke
              ? t3(`Dự án hết tiền ở quý ${st.q}. Phí thu được không nuôi nổi chi phí; thử giữ lại nhiều phí hơn hoặc bán bớt token ngân khố lúc giá còn cao.`, `The project ran out of cash in quarter ${st.q}. Fees could not cover costs; keep more of them or sell some treasury tokens while the price is high.`, `项目在第 ${st.q} 季度现金耗尽。手续费不足以覆盖成本；请保留更多手续费，或在价格较高时出售部分国库代币。`)
              : t3(`Sau 3 năm: ${fmtNum(res.score, 0)}/100 điểm. Người dùng ${fmtNum(res.product, 0)}/35, giá ${fmtNum(res.holders, 0)}/35, tiền ${fmtNum(res.runway, 0)}/15, phân tán ${fmtNum(res.spread, 0)}/15.`, `After three years: ${fmtNum(res.score, 0)}/100. Users ${fmtNum(res.product, 0)}/35, price ${fmtNum(res.holders, 0)}/35, cash ${fmtNum(res.runway, 0)}/15, spread ${fmtNum(res.spread, 0)}/15.`, `三年后：${fmtNum(res.score, 0)}/100 分。用户 ${fmtNum(res.product, 0)}/35，价格 ${fmtNum(res.holders, 0)}/35，现金 ${fmtNum(res.runway, 0)}/15，分散度 ${fmtNum(res.spread, 0)}/15。`)}
          </Note>
        )}
        {last && !over && (
          <Note tone={last.sold > last.bought * 2 && last.sold > 1 ? 'warn' : 'info'}>
            {t3(`Quý ${last.q}: thị trường bán ra ${m(last.sold)}, dự án mua lại ${m(last.bought)}, thu phí ${m(last.fees)}. Token mới lưu hành: ${fmtNum(last.unlocked, 0)} triệu.`, `Quarter ${last.q}: ${m(last.sold)} sold into the market, ${m(last.bought)} bought back, ${m(last.fees)} in fees. New circulating tokens: ${fmtNum(last.unlocked, 0)} million.`, `第 ${last.q} 季度：市场卖出 ${m(last.sold)}，项目回购 ${m(last.bought)}，手续费 ${m(last.fees)}。新增流通：${fmtNum(last.unlocked, 0)} 百万枚。`)}
          </Note>
        )}
        {over && (
          <Panel title={t3('So với ba đội khác, cùng bản thiết kế và thị trường', 'Versus three other teams with the same design and market', '与使用相同设计和市场的三支团队比较')}>
            <CompareTable
              head={[t3('Đội', 'Team', '团队'), t3('Điểm', 'Score', '得分'), t3('Giá', 'Price', '价格'), t3('Người dùng tự nhiên', 'Organic users', '自然用户'), t3('Tiền mặt', 'Cash', '现金'), t3('Kết cục', 'Outcome', '结局')]}
              rows={[{ name: t3('Bạn', 'You', '你'), s: st }, ...bots.map((b) => ({ name: tx(BOT_NAMES[b.id]), s: b.s }))].map(({ name, s }) => [name, fmtNum(gameScore(s).score, 0), price(s.price), fmtNum(Math.round(s.users - s.hired) * 1000, 0), m(s.cash), s.broke ? t3(`hết tiền quý ${s.q}`, `out of cash, Q${s.q}`, `第 ${s.q} 季度资金耗尽`) : t3('trụ được 3 năm', 'survived 3 years', '存活 3 年')])}
              strongCol={1}
            />
          </Panel>
        )}
        {st.log.length > 0 && (
          <>
            <div className="grid lg:grid-cols-2 gap-4">
              <Panel title={t3('Giá token (USD)', 'Token price (USD)', '代币价格（美元）')}>
                <LineChart series={[{ points: line((l) => l.price, 0.1), color: C.blue, label: t3('Giá cuối quý', 'Price at quarter end', '季末价格') }]} hLines={[{ y: 0.1, label: t3('lúc đầu', 'start', '起点'), color: C.slate }]} xFmt={(v) => wholeTick(v, (n) => `Q${n}`)} yFmt={(v) => fmtNum(v, 3)} ariaLabel={t3('Giá theo quý', 'Price by quarter', '各季度价格')} />
              </Panel>
              <Panel title={t3('Bán ra và mua lại (triệu USD)', 'Sold and bought back (USD million)', '卖出与回购（百万美元）')}>
                <LineChart series={[{ points: line((l) => l.sold, 0), color: C.red, label: t3('Bán ra', 'Sold', '卖出') }, { points: line((l) => l.bought, 0), color: C.green, label: t3('Mua lại', 'Bought back', '回购') }]} xFmt={(v) => wholeTick(v, (n) => `Q${n}`)} yFmt={(v) => fmtNum(v, 1)} ariaLabel={t3('Bán ra và mua lại theo quý', 'Selling and buybacks by quarter', '各季度卖出与回购')} />
              </Panel>
            </div>
            <CompareTable
              head={[t3('Quý', 'Quarter', '季度'), t3('Sự kiện', 'Event', '事件'), t3('Thưởng', 'Rewards', '奖励'), t3('Sản phẩm', 'Product', '产品'), t3('Mua lại', 'Buyback', '回购'), t3('Giá', 'Price', '价格'), t3('Người dùng', 'Users', '用户'), t3('Phí', 'Fees', '手续费'), t3('Tiền mặt', 'Cash', '现金')]}
              rows={st.log.map((l) => [String(l.q), tx(EVENTS[l.event].title), pc(l.plan.rewards), m(l.plan.build), pc(l.plan.buyback, 0), price(l.price), fmtNum(Math.round(l.users) * 1000, 0), m(l.fees), m(l.cash)])}
            />
          </>
        )}
        <Assumption>{t3('Mọi hệ số trong trò chơi là giả định: người trong cuộc bán 35% đến 85% phần vừa mở tùy niềm tin, người nhận thưởng bán 65%, 35% người dùng do thưởng kéo tới ở lại mỗi quý. Điểm cao không có nghĩa dự án thật sẽ thành công.', 'All game settings are assumptions: insiders sell 35% to 85% of new unlocks depending on trust, reward recipients sell 65%, and 35% of reward-driven users stay each quarter. A high score does not mean a real project would succeed.', '游戏参数均为假设：内部人视信任程度卖出新解锁的 35% 至 85%，奖励接收者卖出 65%，被奖励吸引的用户每季度留存 35%。高分并不意味着真实项目会成功。')}</Assumption>
        <TryIt>{t3('Chơi một ván với lịch “Mở một lần” ở bài 2, rồi một ván với “Khóa chặt”, cùng kịch bản. Quý nào làm nên khác biệt?', 'Play one game with the “All at once” schedule from lesson 2, then one with “Tight lock”, in the same scenario. Which quarter makes the difference?', '用第 2 课的“一次性解锁”玩一局，再用“严格锁定”玩一局，情景相同。差别出现在哪个季度？')}</TryIt>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.game} onPass={onPass} done={done} />
    </div>
  );
};
