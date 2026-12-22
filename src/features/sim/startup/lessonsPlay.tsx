/** Bài 7–8: danh mục của quỹ đầu tư · trò chơi 12 quý làm CEO. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Dices, Handshake, Newspaper, RotateCcw, Rocket, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { T, type Tri, VN_VC } from './suData.ts';
import { SU_QUIZZES } from './suContent.ts';
import {
  BASE_COST, BOTS, clamp, exitNeeded, GAME_CASH, GAME_DECKS, GAME_QUARTERS, gameScore, gameStart, gameStep, lastBurn, offer, PERSON_COST, playBot, simulateFund,
  type BotId, type GameDecision, type GameEvent, type GameScenario, type GameState, type Price,
} from './suModels.ts';
import { AmountInput, bn, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, type LessonProps, LineChart, money, Note, Panel, pc, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt, ty, wholeTick } from './suUi.tsx';

/* ─────────────── Bài 7 ─────────────── */

const BINS: [number, number, string][] = [[0, 0.5, '0–0,5'], [0.5, 1, '0,5–1'], [1, 1.5, '1–1,5'], [1.5, 2, '1,5–2'], [2, 3, '2–3'], [3, 5, '3–5'], [5, Infinity, '> 5']];

export const FundLesson: React.FC<LessonProps> = ({ project, done, onPass, onSummary }) => {
  const [companies, setCompanies] = useState(25);
  const [fee, setFee] = useState(2);
  const [carry, setCarry] = useState(20);
  const [seed, setSeed] = useState(1);
  const [invest, setInvest] = useState(6e9);
  const [share, setShare] = useState(20);
  const [dil, setDil] = useState(45);
  const [target, setTarget] = useState(10);
  const [mult, setMult] = useState(3);
  const f = useMemo(() => simulateFund({ companies, feePct: fee, feeYears: 10, carryPct: carry, seed }), [companies, fee, carry, seed]);
  const need = exitNeeded(invest, share, dil, target);
  const annual = project.revenue * 12;
  const times = annual > 0 ? need / mult / annual : Infinity;
  const yearly = times > 0 && Number.isFinite(times) ? (times ** (1 / 7) - 1) * 100 : NaN;
  const counts = BINS.map(([lo, hi]) => (f.nets.filter((v) => v >= lo && v < hi).length / f.nets.length) * 100);
  const top = Math.max(...counts);
  useEffect(() => {
    onSummary(`Simulated venture funds: ${companies} companies each, ${fee}% yearly fee, ${carry}% carry. Median net multiple ${f.median.toFixed(2)}x, 10th percentile ${f.p10.toFixed(2)}x, 90th ${f.p90.toFixed(2)}x, ${f.lossPct.toFixed(0)}% of funds lose money, ${f.triplePct.toFixed(0)}% return 3x or more; the best company brings ${f.topShare.toFixed(0)}% of proceeds. For ${invest} VND at ${share}% with ${dil}% later dilution, a ${target}x return needs a sale at ${Math.round(need)} VND, about ${times.toFixed(0)} times today's annual revenue at ${mult}x revenue.`);
  }, [companies, fee, carry, f, invest, share, dil, target, need, times, mult, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Quỹ không tìm công ty tốt, quỹ tìm công ty rất lớn', 'Funds are not after good companies but enormous ones', '基金找的不是好公司，而是极大的公司')}>
        <p>
          {t3(
            `Trong hơn 21.000 khoản đầu tư mạo hiểm giai đoạn 2004–2013, 65% trả lại ít hơn vốn, 10% đạt từ 5 lần và chỉ 4% đạt từ 10 lần trở lên (Correlation Ventures). Năm ${VN_VC.year}, startup Việt Nam nhận ${VN_VC.totalUsdM} triệu USD vốn mạo hiểm qua ${VN_VC.deals} thương vụ, giá trị tăng ${VN_VC.growthPct}% nhưng số thương vụ giảm từ ${VN_VC.dealsPrev}: tiền dồn vào ít công ty hơn.`,
            `Across more than 21,000 venture financings from 2004 to 2013, 65% returned less than cost, 10% reached 5 times and only 4% reached 10 times or more (Correlation Ventures). In ${VN_VC.year} Vietnamese startups took ${VN_VC.totalUsdM} million USD of venture capital in ${VN_VC.deals} deals. Value rose ${VN_VC.growthPct}% while deals fell from ${VN_VC.dealsPrev}: money went to fewer companies.`,
            `在 2004 至 2013 年的 21,000 多笔风险投资中，65% 回报低于本金，10% 达到 5 倍及以上，仅 4% 达到 10 倍及以上（Correlation Ventures）。${VN_VC.year} 年越南初创公司通过 ${VN_VC.deals} 笔交易获得 ${(VN_VC.totalUsdM / 100).toFixed(2)} 亿美元风投，金额增长 ${VN_VC.growthPct}%，但交易数从 ${VN_VC.dealsPrev} 笔下降：资金流向更少的公司。`,
          )}
        </p>
      </Explain>
      <SectionCard title={t3('3.000 quỹ đầu tư giả lập', '3,000 simulated funds', '3,000 只模拟基金')} icon={<Dices className="w-5 h-5 text-[#146EBE]" />} right={<button type="button" className={btnGhost} onClick={() => setSeed((s) => s + 1)}><RotateCcw className="w-3.5 h-3.5" /> {t3('Rút lại ngẫu nhiên', 'Draw again', '重新抽取')}</button>}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={t3('Số công ty mỗi quỹ', 'Companies per fund', '每只基金公司数')} value={companies} min={3} max={100} onChange={setCompanies} display={String(companies)} />
          <Slider label={t3('Phí quản lý mỗi năm', 'Yearly management fee', '年管理费')} value={fee} min={0} max={3} step={0.5} onChange={setFee} display={pc(fee)} hint={t3('tính trong 10 năm', 'charged for 10 years', '按 10 年计')} />
          <Slider label={t3('Phần lãi quỹ giữ', 'Share of profit the fund keeps', '基金分成')} value={carry} min={0} max={30} step={5} onChange={setCarry} display={pc(carry, 0)} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold">{t3('Quỹ trả lại nhà đầu tư mấy lần vốn, sau phí', 'How many times the fund returns, after fees', '扣费后基金返还投资者的倍数')}</p>
            {BINS.map(([lo, , label], i) => (
              <div key={label} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-xs tabular-nums">
                <span>{t3(label, label.replace(/,/g, '.'), label.replace(/,/g, '.'))}×</span>
                <span className="h-5 rounded bg-paper-100 dark:bg-ink-900 overflow-hidden"><span className="block h-full rounded" style={{ width: `${(counts[i] / top) * 100}%`, background: lo < 1 ? C.red : C.teal }} /></span>
                <span className="text-right font-semibold">{pc(counts[i], 0)}</span>
              </div>
            ))}
            <Note>{t3('Đỏ là quỹ lỗ. Quỹ nhỏ có thể thắng rất lớn hoặc mất gần hết.', 'Red means a losing fund. Small portfolios can win big or lose almost everything.', '红色为亏损基金。小组合可能大赚，也可能几乎全亏。')}</Note>
          </div>
          <div className="grid grid-cols-2 gap-2 content-start">
            <Stat label={t3('Quỹ ở giữa trả lại', 'The median fund returns', '中位基金返还')} value={`${fmtNum(f.median, 2)}×`} hint={t3(`trung bình ${fmtNum(f.mean, 2)}×`, `average ${fmtNum(f.mean, 2)}×`, `平均 ${fmtNum(f.mean, 2)}×`)} />
            <Stat label={t3('Quỹ bị lỗ', 'Funds losing money', '亏损基金')} value={pc(f.lossPct, 0)} tone={f.lossPct > 30 ? 'bad' : 'default'} />
            <Stat label={t3('Quỹ đạt từ 3 lần', 'Funds at 3× or more', '达到 3 倍及以上')} value={pc(f.triplePct, 0)} />
            <Stat label={t3('Công ty tốt nhất đem lại', 'The best company brings', '最佳公司贡献')} value={pc(f.topShare, 0)} hint={t3('tổng tiền thu về', 'of all proceeds', '占总回收')} />
          </div>
        </div>
        <p className="text-[11px] text-ink-500">{t3('Tỷ lệ 65 / 25 / 6 / 4 theo dữ liệu thật; cách rải kết quả bên trong từng nhóm là giả định của mô hình, nên hãy đọc hình dạng chứ đừng đọc từng con số.', 'The 65 / 25 / 6 / 4 split follows real data; how results spread inside each group is our assumption, so read the shape rather than each figure.', '65 / 25 / 6 / 4 的比例来自真实数据；各组内部的分布为模型假设，因此应看形状而非具体数字。')}</p>
      </SectionCard>
      <SectionCard title={t3('Công ty bạn có đủ lớn cho quỹ không?', 'Can your company get big enough for a fund?', '你的公司能做到基金要求的规模吗？')} icon={<Handshake className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="grid sm:grid-cols-2 gap-2 content-start">
            <AmountInput label={t3('Vốn quỹ rót vào', 'Fund invests', '基金投入')} value={invest} max={60e9} step={5e8} onChange={(v) => setInvest(Math.max(1e8, v))} />
            <Slider label={t3('Đổi lấy cổ phần', 'For a share of', '换取股份')} value={share} min={5} max={40} onChange={setShare} display={pc(share, 0)} />
            <Slider label={t3('Pha loãng ở vòng sau', 'Later dilution', '后续稀释')} value={dil} min={0} max={75} step={5} onChange={setDil} display={pc(dil, 0)} />
            <Slider label={t3('Số lần quỹ muốn', 'Return wanted', '期望回报倍数')} value={target} min={2} max={50} onChange={setTarget} display={`${target}×`} />
            <Slider label={t3('Bội số giá bán trên doanh thu', 'Exit price to revenue', '售价与收入之比')} value={mult} min={0.5} max={12} step={0.5} onChange={setMult} display={`${fmtNum(mult)}×`} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Công ty phải bán được', 'The company must sell for', '公司须售出')} value={money(need)} />
              <Stat label={t3('Doanh thu năm khi đó', 'Annual revenue by then', '届时年收入')} value={money(need / mult)} hint={Number.isFinite(times) ? t3(`gấp ${fmtNum(times, 0)} lần dự án của bạn`, `${fmtNum(times, 0)} times your project`, `为你项目的 ${fmtNum(times, 0)} 倍`) : undefined} />
            </div>
            <Formula>{`${bn(invest)} × ${target} ÷ (${share}% × ${100 - dil}%) = ${bn(need)} ${t3('tỷ', 'B', '十亿')}`}</Formula>
            {Number.isFinite(yearly) && (
              <Note tone={yearly > 120 ? 'warn' : 'good'}>
                {t3(`Muốn tới đó trong 7 năm, doanh thu dự án (nhập ở bài 1) phải tăng khoảng ${fmtNum(yearly, 0)}% mỗi năm. Nếu thị trường của bạn không đủ rộng, vay vốn hoặc nhà đầu tư chia lợi nhuận hợp hơn quỹ mạo hiểm.`, `To get there in 7 years your project revenue (from lesson 1) must grow about ${fmtNum(yearly, 0)}% a year. If your market is not that large, loans or profit-sharing investors fit better than a venture fund.`, `要在 7 年内达到，你的项目收入（第 1 课输入）须每年增长约 ${fmtNum(yearly, 0)}%。若市场没那么大，贷款或分红型投资者比风投更合适。`)}
              </Note>
            )}
          </div>
        </div>
        <TryIt>{t3('Giảm số công ty mỗi quỹ xuống 5, rồi tăng lên 60. Khả năng lỗ và khả năng đạt 3 lần đổi thế nào? Đó là lý do nhà đầu tư cá nhân góp vốn vào một hai startup chịu rủi ro lớn hơn quỹ rất nhiều.', 'Cut the portfolio to 5 companies, then raise it to 60. How do the odds of losing and of reaching 3 times change? This is why an individual backing one or two startups takes far more risk than a fund.', '把公司数降到 5 家，再升到 60 家。亏损概率与达到 3 倍的概率如何变化？这就是个人只投一两家初创公司时风险远大于基金的原因。')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.fund} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8 ─────────────── */

const KEY = 'vne_su_ceo_v1';
const START: GameDecision = { hire: 1, marketing: 0.3, price: 1.5, sell: 0 };

const SCENARIOS: Record<GameScenario, Tri> = {
  steady: T('Thị trường thuận lợi', 'Friendly market', '顺风市场'),
  winter: T('Mùa đông gọi vốn', 'Funding winter', '融资寒冬'),
  race: T('Đối thủ bám sát', 'Close rivals', '强敌环伺'),
};

const EVENTS: Record<GameEvent, { title: Tri; body: Tri }> = {
  calm: { title: T('Quý bình thường', 'A calm quarter', '平稳季度'), body: T('Không có biến động lớn. Thời điểm tốt để làm sản phẩm.', 'No big shocks. A good time to build the product.', '没有重大波动，适合打磨产品。') },
  viral: { title: T('Một video về sản phẩm lan truyền', 'A video about you goes viral', '产品视频走红'), body: T('Có khách rẻ hơn 60% trong quý này và khách giới thiệu nhau nhiều hơn.', 'Customers are 60% easier to win this quarter and refer more friends.', '本季度获客效率提升 60%，客户推荐也更多。') },
  rival: { title: T('Đối thủ tung bản miễn phí', 'A rival launches a free version', '对手推出免费版'), body: T('Chi phí có khách tăng 25%, khách rời đi nhiều hơn, sản phẩm của bạn trông cũ đi.', 'Winning customers costs 25% more, more of them leave and your product looks dated.', '获客成本上升 25%，流失增加，你的产品显得落后。') },
  quit: { title: T('Người giỏi bị công ty lớn mời đi', 'A big company poaches your people', '大公司挖走骨干'), body: T('Mất 20% đội ngũ. Tuyển bù thì quý đầu họ chỉ làm được một nửa.', 'You lose 20% of the team. Replacements work at half speed in their first quarter.', '失去 20% 团队成员。新人首季度效率仅一半。') },
  winter: { title: T('Nhà đầu tư siết hầu bao', 'Investors tighten up', '投资者收紧资金'), body: T('Giá chào giảm 45%. Chỉ công ty tăng trưởng từ 15% mỗi quý mới gọi được vốn.', 'Offers fall 45%. Only companies growing 15% a quarter or more can raise.', '报价下降 45%。只有季度增长不低于 15% 的公司才能融资。') },
  boom: { title: T('Vốn đổ vào ngành của bạn', 'Money floods into your sector', '资金涌入你的行业'), body: T('Giá chào tăng 40% trong quý này.', 'Offers are 40% higher this quarter.', '本季度报价上升 40%。') },
  bigClient: { title: T('Một doanh nghiệp lớn muốn dùng thử', 'A large company wants a trial', '一家大企业想试用'), body: T('Sản phẩm từ 60 điểm thì họ mua cho 90 người dùng, thấp hơn thì chỉ 25.', 'With product quality at 60 or more they buy 90 seats; otherwise only 25.', '产品达到 60 分则购买 90 个席位，否则仅 25 个。') },
  outage: { title: T('Hệ thống sập hai ngày', 'A two-day outage', '系统宕机两天'), body: T('Chất lượng giảm 7 điểm và nhiều khách rời đi hơn.', 'Quality drops 7 points and more customers leave.', '质量下降 7 分，更多客户流失。') },
  aiCost: { title: T('Chi phí máy chủ và AI tăng vọt', 'Server and AI costs jump', '服务器与 AI 成本激增'), body: T('Biên lãi gộp giảm từ 75% xuống 62% trong quý này.', 'Gross margin falls from 75% to 62% this quarter.', '本季度毛利率从 75% 降至 62%。') },
};

const BOT_NAMES: Record<BotId, Tri> = {
  burner: T('Đổ tiền quảng bá sớm', 'Early heavy marketing', '早期大举营销'),
  frugal: T('Không gọi vốn', 'Never raises', '从不融资'),
  builder: T('Làm sản phẩm trước, gọi vốn sớm', 'Product first, raise early', '产品优先，提早融资'),
};

interface Saved { scenario: GameScenario; decisions: GameDecision[] }

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (s && s.scenario in GAME_DECKS && Array.isArray(s.decisions)) {
      const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : 0);
      return { scenario: s.scenario, decisions: s.decisions.slice(0, GAME_QUARTERS).map((d) => ({ hire: num(d?.hire, -40, 12), marketing: num(d?.marketing, 0, 8), price: ([1, 1.5, 2.5] as Price[]).includes(d?.price) ? d.price : 1.5, sell: num(d?.sell, 0, 30) })) };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { scenario: 'steady', decisions: [] };
}

const replay = (s: Saved): GameState => s.decisions.reduce((st, d, q) => gameStep(st, d, GAME_DECKS[s.scenario][q]), gameStart());

export const CeoLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [game, setGame] = useState<Saved>(load);
  const [d, setD] = useState<GameDecision>(() => ({ ...(game.decisions[game.decisions.length - 1] ?? START), sell: 0 }));
  const st = useMemo(() => replay(game), [game]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [game]);
  const over = st.dead || st.quarter >= GAME_QUARTERS;
  const event = GAME_DECKS[game.scenario][Math.min(st.quarter, GAME_QUARTERS - 1)];
  const deal = offer(st, event);
  const score = gameScore(st);
  const refs = useMemo(() => (Object.keys(BOTS) as BotId[]).map((id) => ({ id, s: playBot(game.scenario, BOTS[id]) })), [game.scenario]);
  const last = st.log[st.log.length - 1];
  const raise = d.sell > 0 && deal.ok ? (deal.pre * d.sell) / (100 - d.sell) : 0;
  const team = Math.max(0, st.team + d.hire);
  const plan = team * PERSON_COST + BASE_COST + d.marketing;
  const burn = lastBurn(st);
  const left = burn > 0 ? st.cash / burn : Infinity;
  const restart = (scenario: GameScenario) => {
    setGame({ scenario, decisions: [] });
    setD(START);
  };
  const run = () => {
    setGame((g) => (replay(g).dead || g.decisions.length >= GAME_QUARTERS ? g : { ...g, decisions: [...g.decisions, d] }));
    setD((x) => ({ ...x, hire: 0, sell: 0 }));
  };
  useEffect(() => {
    onSummary(
      `Startup CEO game (billion VND), scenario ${game.scenario}, quarter ${st.quarter}/${GAME_QUARTERS}. Cash ${st.cash.toFixed(1)} (started with ${GAME_CASH}), customers ${Math.round(st.customers)}, product quality ${Math.round(st.product)}/100, team ${st.team}, quarterly revenue ${st.lastRevenue.toFixed(2)}, founders hold ${st.founder.toFixed(0)}%, raised so far ${st.prefs.toFixed(1)}.${st.dead ? ' OUT OF CASH.' : ''}${over && !st.dead ? ` Final score ${score.score.toFixed(0)}/100, founder stake worth ${score.stake.toFixed(0)}.` : ''} Decisions: ${st.log.map((r) => `Q${r.quarter} [${r.event}] hire ${r.decision.hire}, marketing ${r.decision.marketing}, price ${r.decision.price}M, raised ${r.raised.toFixed(1)} -> cash ${r.cash.toFixed(1)}`).join('; ') || 'none'}.`,
    );
  }, [st, game.scenario, over, score.score, score.stake, onSummary]);

  const why =
    st.product < 35
      ? t3('sản phẩm chưa tới 35 điểm', 'product quality is below 35', '产品未达 35 分')
      : deal.runway < 1.5
        ? t3('tiền còn chưa tới 1,5 quý, không ai kịp ký', 'less than 1.5 quarters of cash left, too late for anyone to sign', '现金不足 1.5 个季度，来不及签约')
        : t3('tăng trưởng quá chậm so với kỳ vọng của họ lúc này', 'growth is too slow for them right now', '增长速度低于其当前预期');

  return (
    <div className="space-y-4">
      <Explain title={t3('Ba năm, 12 quyết định', 'Three years, twelve decisions', '三年，十二次决策')}>
        <p>
          {t3(
            'Bạn bán phần mềm thuê theo tháng, đang có 160 khách, 5 nhân viên, 4 tỷ đồng và 90% cổ phần. Người làm sản phẩm nâng chất lượng, chất lượng giữ khách và làm quảng bá rẻ hơn. Điểm cuối ván: giá trị phần của nhà sáng lập (60), doanh thu năm (25) và số quý còn tiền (15).',
            'You sell subscription software with 160 customers, 5 staff, 4 billion dong and 90% of the shares. Builders raise quality; quality keeps customers and makes marketing cheaper. Final score: value of the founders’ stake (60), annual revenue (25) and quarters of cash left (15).',
            '你销售按月订阅的软件，现有 160 名客户、5 名员工、40 亿越南盾和 90% 股份。研发人员提升质量，质量留住客户并降低获客成本。最终得分：创始人股份价值（60）、年收入（25）与剩余现金可支撑季度数（15）。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Bàn điều hành', 'Control desk', '控制台')} icon={<Rocket className="w-5 h-5 text-[#146EBE]" />} right={<button type="button" className={btnGhost} onClick={() => restart(game.scenario)}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}</button>}>
        <div className="flex flex-wrap items-center gap-2">
          <Seg options={(Object.keys(GAME_DECKS) as GameScenario[]).map((id) => ({ id, label: tx(SCENARIOS[id]) }))} value={game.scenario} onChange={restart} />
          <span className="text-[11px] text-ink-500">{t3('Đổi kịch bản sẽ bắt đầu ván mới.', 'Changing the scenario starts a new game.', '切换情景将开始新的一局。')}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
          <Stat label={t3('Quý', 'Quarter', '季度')} value={`${Math.min(st.quarter + (over ? 0 : 1), GAME_QUARTERS)}/${GAME_QUARTERS}`} />
          <Stat label={t3('Tiền mặt', 'Cash', '现金')} value={ty(st.cash)} tone={left < 3 ? 'bad' : 'default'} hint={Number.isFinite(left) ? t3(`còn ${fmtNum(Math.max(0, left), 1)} quý`, `${fmtNum(Math.max(0, left), 1)} quarters left`, `可撑 ${fmtNum(Math.max(0, left), 1)} 季度`) : t3('đang tự nuôi được', 'self-sustaining', '可自给自足')} />
          <Stat label={t3('Khách hàng', 'Customers', '客户')} value={fmtNum(st.customers, 0)} hint={last ? t3(`${pc(last.churn * 100, 0)} rời đi mỗi quý`, `${pc(last.churn * 100, 0)} leave per quarter`, `每季流失 ${pc(last.churn * 100, 0)}`) : undefined} />
          <Stat label={t3('Doanh thu quý', 'Quarterly revenue', '季度收入')} value={ty(st.lastRevenue, 2)} hint={last ? `${st.growth >= 0 ? '+' : ''}${pc(st.growth * 100, 0)}` : undefined} tone={st.growth < 0 ? 'bad' : 'default'} />
          <Stat label={t3('Chất lượng', 'Quality', '产品质量')} value={`${fmtNum(st.product, 0)}/100`} />
          <Stat label={t3('Nhân viên', 'Staff', '员工')} value={String(st.team)} />
          <Stat label={t3('Bạn giữ', 'You hold', '你持股')} value={pc(st.founder, 0)} />
          <Stat label={t3('Vốn đã gọi', 'Raised so far', '已融资')} value={ty(st.prefs)} />
        </div>
        {!over ? (
          <>
            <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 p-3 flex gap-2.5">
              <Newspaper className="w-5 h-5 shrink-0 text-[#146EBE] dark:text-sky-300" />
              <div className="text-sm">
                <p className="font-bold">{t3(`Tin quý ${st.quarter + 1}:`, `Quarter ${st.quarter + 1} news:`, `第 ${st.quarter + 1} 季度消息：`)} {tx(EVENTS[event].title)}</p>
                <p className="text-ink-700 dark:text-ink-300">{tx(EVENTS[event].body)}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <Slider label={t3('Tuyển thêm hoặc cắt giảm', 'Hire or lay off', '招聘或裁员')} value={d.hire} min={-Math.min(st.team, 6)} max={8} onChange={(v) => setD({ ...d, hire: v })} display={`${d.hire > 0 ? '+' : ''}${d.hire} → ${team} ${t3('người', 'people', '人')}`} hint={t3('mỗi người 75 triệu một quý', '75 million each per quarter', '每人每季 7500 万')} />
              <Slider label={t3('Quảng bá quý này', 'Marketing this quarter', '本季度营销')} value={d.marketing} min={0} max={5} step={0.1} onChange={(v) => setD({ ...d, marketing: v })} display={ty(d.marketing)} hint={t3('tăng quá nhanh so với quy mô thì mỗi khách đắt hơn', 'spending too fast for your size makes each customer dearer', '相对规模投放过快会抬高单客成本')} />
              <div className="rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1.5">
                <span className="block text-xs font-semibold text-ink-600 dark:text-ink-300">{t3('Giá mỗi khách mỗi tháng', 'Price per customer per month', '每位客户每月价格')}</span>
                <Seg<Price> options={([1, 1.5, 2.5] as Price[]).map((p) => ({ id: p, label: t3(`${fmtNum(p)} triệu`, `${fmtNum(p)}M`, `${fmtNum(p * 100)} 万`) }))} value={d.price} onChange={(price) => setD({ ...d, price })} />
              </div>
              <div className={`rounded-lg border px-3 py-2 space-y-1.5 ${deal.ok ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30' : 'border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-900'}`}>
                <p className="text-xs font-semibold inline-flex items-center gap-1.5"><Handshake className="w-4 h-4" /> {t3('Gọi vốn', 'Raise money', '融资')}</p>
                {deal.ok ? (
                  <>
                    <p className="text-xs">{t3(`Nhà đầu tư định giá ${ty(deal.pre)} trước vốn.`, `Investors value you at ${ty(deal.pre)} pre-money.`, `投资者给出投前估值 ${ty(deal.pre)}。`)}{deal.runway < 3 ? ` ${t3('Họ biết bạn sắp hết tiền nên đã ép giá.', 'They know you are short of cash and have cut the price.', '他们知道你现金紧张，因此压了价。')}` : ''}</p>
                    <input type="range" min={0} max={30} value={d.sell} onChange={(e) => setD({ ...d, sell: Number(e.target.value) })} className="w-full accent-emerald-600" aria-label={t3('Phần trăm công ty bán ra', 'Percentage of the company to sell', '出售公司百分比')} />
                    <p className="text-xs font-bold tabular-nums">{d.sell === 0 ? t3('Không gọi vốn quý này', 'No raise this quarter', '本季度不融资') : t3(`Bán ${d.sell}% công ty, nhận ${ty(raise)}`, `Sell ${d.sell}% of the company for ${ty(raise)}`, `出售 ${d.sell}% 股权，获得 ${ty(raise)}`)}</p>
                  </>
                ) : (
                  <p className="text-xs">{t3('Chưa nhà đầu tư nào nhận lời:', 'No investor says yes yet:', '暂无投资者同意：')} {why}.</p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btnPrimary} onClick={run}>{t3(`Chạy quý ${st.quarter + 1}`, `Run quarter ${st.quarter + 1}`, `运行第 ${st.quarter + 1} 季度`)}</button>
              <span className="text-xs text-ink-600 dark:text-ink-400">{t3(`Dự kiến chi ${ty(plan)} quý này, quý trước thu ${ty(st.lastRevenue, 2)}.`, `Planned spending ${ty(plan)} this quarter; last quarter you took in ${ty(st.lastRevenue, 2)}.`, `本季度计划支出 ${ty(plan)}，上季度收入 ${ty(st.lastRevenue, 2)}。`)}</span>
            </div>
          </>
        ) : st.dead ? (
          <Note tone="warn">{t3(`Công ty hết tiền ở quý ${st.quarter}. Xem lại bảng bên dưới: quý nào chi nhiều hơn hẳn thu, và lúc nào còn gọi được vốn mà bạn đã bỏ qua?`, `The company ran out of cash in quarter ${st.quarter}. Look at the table below: which quarter did spending run away, and when could you still have raised?`, `公司在第 ${st.quarter} 季度资金耗尽。查看下表：哪个季度支出远超收入？你在何时本可融资却错过？`)}</Note>
        ) : (
          <Note tone={score.score >= 65 ? 'good' : 'info'}>
            <Trophy className="inline w-4 h-4 mr-1" />
            {t3(`Kết thúc 12 quý: ${fmtNum(score.score, 0)}/100 điểm. Công ty trị giá khoảng ${ty(score.value, 0)}, phần của bạn ${ty(score.stake, 0)} với ${pc(st.founder, 0)} cổ phần.`, `12 quarters done: ${fmtNum(score.score, 0)}/100. The company is worth about ${ty(score.value, 0)}; your ${pc(st.founder, 0)} is worth ${ty(score.stake, 0)}.`, `12 个季度结束：${fmtNum(score.score, 0)}/100 分。公司价值约 ${ty(score.value, 0)}，你持有的 ${pc(st.founder, 0)} 价值 ${ty(score.stake, 0)}。`)}{' '}
            {t3(`Gồm ${fmtNum(score.stakePts, 0)} điểm tài sản, ${fmtNum(score.growthPts, 0)} điểm doanh thu, ${fmtNum(score.safePts, 0)} điểm an toàn.`, `That is ${fmtNum(score.stakePts, 0)} for wealth, ${fmtNum(score.growthPts, 0)} for revenue and ${fmtNum(score.safePts, 0)} for safety.`, `其中财富 ${fmtNum(score.stakePts, 0)} 分、收入 ${fmtNum(score.growthPts, 0)} 分、安全 ${fmtNum(score.safePts, 0)} 分。`)}
          </Note>
        )}
        {over && (
          <Panel title={t3('So với ba kiểu điều hành, cùng kịch bản', 'Versus three other styles, same scenario', '与同情景下三种经营风格比较')}>
            <CompareTable
              head={[t3('Cách làm', 'Style', '风格'), t3('Điểm', 'Score', '得分'), t3('Phần sáng lập', 'Founder stake', '创始人股份'), t3('Trị giá', 'Worth', '价值'), t3('Vốn đã gọi', 'Raised', '已融资'), t3('Kết cục', 'Outcome', '结局')]}
              rows={[{ name: t3('Của bạn', 'You', '你'), s: st }, ...refs.map((x) => ({ name: tx(BOT_NAMES[x.id]), s: x.s }))].map(({ name, s }) => {
                const g = gameScore(s);
                return [name, fmtNum(g.score, 0), pc(s.founder, 0), ty(g.stake, 0), ty(s.prefs, 0), s.dead ? t3(`Hết tiền quý ${s.quarter}`, `Out of cash in Q${s.quarter}`, `第 ${s.quarter} 季度耗尽资金`) : t3(`Doanh thu năm ${ty(s.lastRevenue * 4)}`, `Annual revenue ${ty(s.lastRevenue * 4)}`, `年收入 ${ty(s.lastRevenue * 4)}`)];
              })}
            />
          </Panel>
        )}
        {st.log.length > 0 && (
          <>
            <div className="grid lg:grid-cols-2 gap-4">
              <Panel title={t3('Tiền mặt (tỷ đồng)', 'Cash (billion dong)', '现金（十亿越南盾）')}>
                <LineChart
                  series={[
                    { points: [[0, GAME_CASH] as [number, number], ...st.log.map((r) => [r.quarter, r.cash] as [number, number])], color: C.blue, label: t3('Của bạn', 'You', '你') },
                    ...(over ? [{ points: [[0, GAME_CASH] as [number, number], ...refs[2].s.log.map((r) => [r.quarter, r.cash] as [number, number])], color: '#94A3B8', dashed: true, label: tx(BOT_NAMES.builder) }] : []),
                  ]}
                  hLines={[{ y: 0, color: C.red }]}
                  xFmt={(v) => wholeTick(v, (q) => `Q${q}`)}
                  yFmt={(v) => fmtNum(v, 1)}
                  ariaLabel={t3('Tiền mặt theo quý', 'Cash by quarter', '各季度现金')}
                />
              </Panel>
              <Panel title={t3('Khách hàng', 'Customers', '客户')}>
                <LineChart series={[{ points: [[0, 160] as [number, number], ...st.log.map((r) => [r.quarter, r.customers] as [number, number])], color: C.teal, label: t3('Khách đang trả tiền', 'Paying customers', '付费客户') }]} yMin={0} xFmt={(v) => wholeTick(v, (q) => `Q${q}`)} yFmt={(v) => fmtNum(v, 0)} ariaLabel={t3('Khách hàng theo quý', 'Customers by quarter', '各季度客户')} />
              </Panel>
            </div>
            <CompareTable
              head={[t3('Quý', 'Quarter', '季度'), t3('Biến cố', 'Event', '事件'), t3('Tuyển', 'Hired', '招聘'), t3('Quảng bá', 'Marketing', '营销'), t3('Giá', 'Price', '价格'), t3('Doanh thu', 'Revenue', '收入'), t3('Gọi vốn', 'Raised', '融资'), t3('Tiền cuối quý', 'Closing cash', '季末现金')]}
              rows={st.log.map((r) => [`Q${r.quarter}`, tx(EVENTS[r.event].title), `${r.decision.hire > 0 ? '+' : ''}${r.decision.hire}`, ty(r.decision.marketing), t3(`${fmtNum(r.decision.price)} triệu`, `${fmtNum(r.decision.price)}M`, `${fmtNum(r.decision.price * 100)} 万`), ty(r.revenue, 2), r.raised > 0 ? ty(r.raised) : '—', ty(r.cash)])}
            />
          </>
        )}
        <p className="text-[11px] text-ink-500">{t3('Mô hình đơn giản hóa để học đánh đổi, không dự báo công ty thật. Các hệ số do VNEconomics đặt, không ước lượng từ dữ liệu.', 'A simplified model for learning trade-offs, not a forecast for a real company. VNEconomics set the coefficients; they are not estimated from data.', '模型经简化，用于学习取舍，并非对真实公司的预测。系数由 VNEconomics 设定，并非由数据估计。')}</p>
        <TryIt>{t3('Ván đầu chơi theo bản năng. Ván sau thử làm sản phẩm lên 40 điểm trước rồi gọi vốn khi còn ít nhất 3 quý tiền. Cuối cùng chơi kịch bản mùa đông: bạn sẽ gọi vốn trước khi thị trường đóng, hay thu nhỏ để tự nuôi mình?', 'Play the first game on instinct. Next, build quality to 40 first and raise with at least 3 quarters of cash left. Then try the funding winter: raise before the market closes, or shrink until you can support yourself?', '第一局凭直觉玩。第二局先把质量提到 40 分，并在至少还有 3 个季度现金时融资。最后试试融资寒冬：是在市场关闭前融资，还是收缩到能自给自足？')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.ceo} onPass={onPass} done={done} />
    </div>
  );
};
