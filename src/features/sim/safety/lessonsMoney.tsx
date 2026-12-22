/** Bài 3–4: mô hình Ponzi · sàn đầu tư giả. */
import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Landmark, RotateCcw, ScrollText, TrendingUp, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SA_QUIZZES } from './saContent.ts';
import { EVIDENCE, type EvidenceKind, T, type Tri } from './saData.ts';
import { annualize, FAKE_START, fakeLoss, type FakeStage, fakeStep, ponzi, PONZI_CAP, type PonziParams, pyramidLevels, riggedChart } from './saModels.ts';
import { Assumption, btnGhost, C, Choice, CompareTable, Explain, fmtNum, Formula, ICON, type LessonProps, LineChart, money, Note, p100, Pill, SectionCard, Seg, Slider, SplitBar, Stat, t3, TriQuiz, TryIt } from './saUi.tsx';

const bn = (v: number): string => `${fmtNum(v / 1e9, v < 1e10 ? 1 : 0)}${t3(' tỷ', 'bn', '十亿')}`;
const VN_POP = 100e6;

export const PonziLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [p, setP] = useState<PonziParams>({ ticket: 20e6, rate: 0.1, seed: 50, recruit: 0.3, pool: 50_000, cashOut: 0.5, skim: 0.2 });
  const [invite, setInvite] = useState(6);
  const set = (x: Partial<PonziParams>) => setP((s) => ({ ...s, ...x }));
  const r = useMemo(() => ponzi(p), [p]);
  const levels = useMemo(() => pyramidLevels(invite, VN_POP), [invite]);
  const lastL = levels[levels.length - 1];
  const losers = r.members - r.winners;
  const end = r.months[r.months.length - 1];

  useEffect(() => {
    onSummary(`Ponzi model: ticket ${p.ticket / 1e6}M VND, promised ${(p.rate * 100).toFixed(0)}% a month (${(annualize(p.rate) * 100).toFixed(0)}% a year), ${p.seed} founders, each member recruits ${p.recruit} a month, reachable pool ${p.pool}, ${(p.cashOut * 100).toFixed(0)}% of interest withdrawn, organiser skims ${(p.skim * 100).toFixed(0)}%. ${r.collapse ? `Collapses in month ${r.collapse}` : `Alive after ${PONZI_CAP} months`} with ${Math.round(r.members)} members; ${Math.round(r.winners)} recovered their stake. Paid in ${(r.paidIn / 1e9).toFixed(1)}bn, paid out ${(r.paidOut / 1e9).toFixed(1)}bn, owed on paper ${(end.owed / 1e9).toFixed(1)}bn.`);
  }, [p, r, end, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Tiền của người sau trả cho người trước', 'Later money pays earlier money', '用后来者的钱付给先来者')}>
        <p>{t3('Kẻ tổ chức không kinh doanh gì. Lãi trả đều lấy từ tiền góp mới. Khi số người mới không còn tăng kịp số lãi phải trả, quỹ cạn trong vài tuần.', 'The organiser runs no business. Steady payouts come from new deposits. Once newcomers no longer keep up with the interest due, the fund empties within weeks.', '组织者没有任何真实业务，按时支付的利息来自新存款。一旦新人跟不上应付利息，资金几周内就会耗尽。')}</p>
        <Formula>{t3('Tiền trong quỹ = tiền góp mới − lãi khách rút − phần kẻ tổ chức bỏ túi', 'Cash = new deposits − interest withdrawn − organiser’s cut', '资金池 = 新存款 − 客户提取的利息 − 组织者抽成')}</Formula>
      </Explain>
      <SectionCard title={t3('Quỹ Cây Tiền: sống được bao lâu?', 'The Money Tree Fund: how long can it last?', '摇钱树基金：能撑多久？')} icon={<TrendingUp className={ICON} />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Lãi hứa mỗi tháng', 'Promised monthly return', '承诺月收益')} value={p.rate * 100} min={1} max={30} onChange={(v) => set({ rate: v / 100 })} display={p100(p.rate)} hint={t3(`gộp lại ${p100(annualize(p.rate))} một năm`, `${p100(annualize(p.rate))} a year compounded`, `年复利 ${p100(annualize(p.rate))}`)} />
          <Slider label={t3('Mỗi người kéo thêm mỗi tháng', 'New recruits per member a month', '每人每月拉新')} value={p.recruit} min={0.05} max={1} step={0.05} onChange={(v) => set({ recruit: v })} display={fmtNum(p.recruit, 2)} />
          <Slider label={t3('Số người có thể tiếp cận', 'People within reach', '可触达人数')} value={p.pool} min={1000} max={500_000} step={1000} onChange={(v) => set({ pool: v })} display={fmtNum(p.pool, 0)} />
          <Slider label={t3('Phần lãi khách rút ra', 'Share of interest withdrawn', '利息提取比例')} value={p.cashOut * 100} min={10} max={100} step={5} onChange={(v) => set({ cashOut: v / 100 })} display={p100(p.cashOut)} hint={t3('phần còn lại “tái đầu tư” trên giấy', 'the rest is “reinvested” on paper', '其余在账面上“再投资”')} />
          <Slider label={t3('Kẻ tổ chức bỏ túi', 'Organiser’s cut', '组织者抽成')} value={p.skim * 100} min={0} max={60} step={5} onChange={(v) => set({ skim: v / 100 })} display={p100(p.skim)} />
          <Slider label={t3('Tiền góp mỗi người', 'Stake per person', '每人投入')} value={p.ticket / 1e6} min={5} max={200} step={5} onChange={(v) => set({ ticket: v * 1e6 })} display={money(p.ticket)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Sập ở tháng thứ', 'Collapses in month', '崩盘月份')} value={r.collapse ?? `> ${PONZI_CAP}`} tone="bad" />
          <Stat label={t3('Số người tham gia', 'People involved', '参与人数')} value={fmtNum(r.members, 0)} />
          <Stat label={t3('Đã lấy lại đủ vốn', 'Recovered their stake', '收回本金')} value={p100(r.members ? r.winners / r.members : 0)} hint={t3(`${fmtNum(losers, 0)} người chưa lấy đủ`, `${fmtNum(losers, 0)} did not`, `${fmtNum(losers, 0)} 人未收回`)} tone="bad" />
          <Stat label={t3('Nợ trên giấy khi dừng', 'Owed on paper at the end', '终止时账面欠款')} value={bn(end.owed)} hint={t3(`trong quỹ còn ${bn(end.cash)}`, `${bn(end.cash)} in the fund`, `资金池剩 ${bn(end.cash)}`)} />
        </div>
        <LineChart
          series={[
            { points: r.months.map((m) => [m.month, m.cash]), color: C.green, label: t3('Tiền thật trong quỹ', 'Real cash in the fund', '资金池中的真钱') },
            { points: r.months.map((m) => [m.month, m.deposits]), color: C.blue, label: t3('Tiền góp mới mỗi tháng', 'New deposits a month', '每月新存款') },
            { points: r.months.map((m) => [m.month, m.interestPaid]), color: C.red, label: t3('Lãi khách rút mỗi tháng', 'Interest withdrawn a month', '每月提取的利息') },
          ]}
          xFmt={(v) => fmtNum(v, 0)}
          yFmt={bn}
          yMin={0}
          ariaLabel={t3('Dòng tiền của quỹ theo tháng', 'The fund’s cash flow by month', '基金每月资金流')}
        />
        <SplitBar
          ariaLabel={t3('Tiền góp đi đâu', 'Where the deposits went', '存款去向')}
          parts={[
            { label: t3('Trả lãi cho người tham gia', 'Paid to members', '付给参与者'), value: r.paidOut, color: C.blue, note: bn(r.paidOut) },
            { label: t3('Kẻ tổ chức bỏ túi', 'Taken by the organiser', '组织者拿走'), value: r.skimmed, color: C.red, note: bn(r.skimmed) },
            { label: t3('Còn trong quỹ', 'Left in the fund', '剩余'), value: r.left, color: C.slate, note: bn(r.left) },
          ]}
        />
        <Note>{t3('Dù chỉnh thế nào, tổng tiền trả ra không vượt tổng tiền góp vào. Một người lãi thì người khác phải lỗ, cộng thêm phần kẻ tổ chức lấy đi.', 'Whatever you set, payouts never exceed deposits. For one person to gain, others must lose, on top of what the organiser takes.', '无论怎样调整，支付总额都不会超过存入总额。有人赚就必有人亏，还要加上组织者拿走的部分。')}</Note>
        <TryIt>{t3('Hạ lãi hứa từ 10% xuống 4%. Hệ thống sập muộn hơn, nhưng số người mất tiền tăng hay giảm?', 'Lower the promise from 10% to 4%. It collapses later, but do more or fewer people lose?', '把承诺收益从 10% 降到 4%。崩盘更晚，但亏钱的人变多还是变少？')}</TryIt>
        <Assumption>{t3('Mô hình giả định người mới tăng theo đường logistic và không ai rút vốn gốc trước khi sập. Ngoài đời, một tin đồn đủ làm mọi người rút cùng lúc và quỹ sập sớm hơn.', 'The model assumes logistic recruitment and nobody withdrawing their stake before the collapse. In reality one rumour can trigger a run and end it sooner.', '模型假设新人按逻辑斯蒂曲线增长，且崩盘前无人取回本金。现实中一个传闻就足以引发挤兑，使其更早崩盘。')}</Assumption>
      </SectionCard>
      <SectionCard title={t3('Nếu mỗi người phải mời thêm vài người', 'If everyone must invite a few more', '如果每人都要再拉几个人')} icon={<Users className={ICON} />}>
        <Slider label={t3('Mỗi người mời', 'Invites per person', '每人邀请')} value={invite} min={2} max={10} onChange={setInvite} display={fmtNum(invite, 0)} />
        <Note tone="warn">{t3(`Chỉ cần ${lastL.level} tầng là vượt khoảng 100 triệu dân Việt Nam. Tầng cuối chiếm ${p100(lastL.size / lastL.total)} tổng số người, và họ không còn ai để mời.`, `It takes only ${lastL.level} levels to exceed Vietnam’s roughly 100 million people. The last level holds ${p100(lastL.size / lastL.total)} of everyone, with nobody left to invite.`, `只需 ${lastL.level} 层就超过越南约 1 亿人口。最后一层占总人数的 ${p100(lastL.size / lastL.total)}，而他们已无人可拉。`)}</Note>
        <CompareTable head={[t3('Tầng', 'Level', '层'), t3('Người ở tầng này', 'People at this level', '本层人数'), t3('Cộng dồn', 'Running total', '累计')]} rows={levels.slice(-6).map((l) => [fmtNum(l.level, 0), fmtNum(l.size, 0), fmtNum(l.total, 0)])} />
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.ponzi} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4 ─────────────── */

const SCENE: Record<FakeStage, { text: Tri; back: Tri; options: { id: string; label: Tri }[] }> = {
  invite: {
    text: T('Một người quen trên mạng rủ bạn vào Rồng Giấy Capital. “Chuyên gia” trong nhóm báo lệnh, ai cũng khoe lãi. Nạp tối thiểu 5 triệu.', 'An online acquaintance invites you to Paper Dragon Capital. An “expert” calls the trades and everyone posts gains. Minimum deposit 5 million.', '网友邀你加入纸龙资本。群里的“专家”喊单，人人晒收益。最低入金 500 万。'),
    back: T('Nhóm 200 người thì 190 tài khoản do cùng một đội điều khiển.', 'Of 200 people in the group, 190 accounts are run by the same crew.', '200 人的群里，190 个账号由同一团伙操控。'),
    options: [{ id: 'try', label: T('Nạp thử 5 triệu', 'Try with 5 million', '试投 500 万') }, { id: 'leave', label: T('Tra giấy phép, không thấy, rời nhóm', 'Look up the licence, find none, leave', '查牌照，查不到，退群') }],
  },
  bait: {
    text: T('Hai ngày sau màn hình báo 6,2 triệu. Bạn muốn biết tiền có thật không.', 'Two days later the screen says 6.2 million. You wonder if the money is real.', '两天后屏幕显示 620 万。你想知道钱是不是真的。'),
    back: T('5 triệu của bạn đã chuyển qua ba tài khoản. Màn hình chỉ là một con số gõ tay.', 'Your 5 million has already moved through three accounts. The screen shows a number someone typed.', '你的 500 万早已转过三个账户，屏幕上只是人工输入的数字。'),
    options: [{ id: 'test', label: T('Rút thử 1 triệu', 'Withdraw 1 million as a test', '试提 100 万') }, { id: 'all', label: T('Rút hết 6,2 triệu', 'Withdraw all 6.2 million', '全部提出 620 万') }, { id: 'hold', label: T('Để đó cho sinh lời', 'Leave it to grow', '放着继续赚') }],
  },
  vip: {
    text: T('Rút tiền nhanh, đúng số. “Chuyên gia” mở gói VIP, lệnh thắng 95%, chỉ nhận trong hôm nay.', 'Withdrawals are quick and exact. The “expert” opens a VIP plan with a 95% win rate, today only.', '提现又快又准。“专家”开放 VIP 计划，胜率 95%，仅限今天。'),
    back: T('Khoản vừa trả lấy từ tiền của nạn nhân khác. Đó là vốn mồi để chờ khoản lớn.', 'What you just received came from another victim. It is bait for the big deposit.', '刚付给你的钱来自另一位受害者，是钓大额的诱饵。'),
    options: [{ id: 'big', label: T('Nạp 200 triệu', 'Deposit 200 million', '存入 2 亿') }, { id: 'small', label: T('Nạp 50 triệu cho chắc', 'Deposit a cautious 50 million', '稳妥点，存 5000 万') }, { id: 'leave', label: T('Dừng ở đây', 'Stop here', '到此为止') }],
  },
  boom: {
    text: T('Số dư tăng 2,4 lần trong một tuần. Mọi lệnh đều thắng.', 'Your balance is up 2.4 times in a week. Every trade wins.', '一周内余额涨了 2.4 倍，每单都赢。'),
    back: T('Đường giá do sàn vẽ. Bật biểu đồ bên dưới để so với thị trường.', 'The platform draws the price line. See the chart below against the real market.', '价格线由平台绘制，请看下方与真实市场的对比图。'),
    options: [{ id: 'withdraw', label: T('Rút tiền về', 'Withdraw the money', '提现') }, { id: 'more', label: T('Vay thêm 100 triệu để nạp', 'Borrow 100 million and add it', '再借 1 亿追加') }],
  },
  tax: {
    text: T('Lệnh rút bị treo. “Bộ phận tài chính” yêu cầu nộp 15% thuế thu nhập trước, bằng tiền mới.', 'The withdrawal is on hold. “Finance” wants 15% income tax first, paid with new money.', '提现被挂起。“财务部”要求先用新资金缴纳 15% 所得税。'),
    back: T('Không có thuế nào cả. Họ đang vắt nốt vì biết bạn tiếc số dư.', 'There is no tax. They are squeezing you because they know you hate to lose the balance.', '根本没有税。他们知道你舍不得余额，正在榨取最后一笔。'),
    options: [{ id: 'pay', label: T('Nộp thuế để lấy tiền ra', 'Pay the tax to get it out', '交税取钱') }, { id: 'refuse', label: T('Không nộp thêm đồng nào', 'Refuse to pay any more', '一分钱也不再交') }],
  },
  unlock: {
    text: T('Nộp thuế xong, tài khoản lại bị khóa vì “nghi rửa tiền”. Muốn mở phải ký quỹ 10%.', 'The tax is paid, then the account is locked for “suspected laundering”. Unlocking needs a 10% bond.', '交完税，账户又因“涉嫌洗钱”被锁，解锁需缴 10% 保证金。'),
    back: T('Sẽ luôn có thêm một khoản phí, cho tới khi bạn hết tiền hoặc dừng lại.', 'There will always be one more fee, until you run out of money or stop.', '永远会有下一笔费用，直到你没钱或停下来。'),
    options: [{ id: 'pay', label: T('Ký quỹ lần cuối', 'Pay the bond, last time', '最后一次缴保证金') }, { id: 'refuse', label: T('Dừng lại', 'Stop', '停止') }],
  },
  recovery: {
    text: T('Website biến mất. Một “luật sư quốc tế” nhắn: lấy lại được tiền, phí hồ sơ 15 triệu.', 'The website is gone. An “international lawyer” writes: the money can be recovered for a 15-million filing fee.', '网站消失了。一位“国际律师”发来消息：可以追回资金，手续费 1500 万。'),
    back: T('Vẫn là họ, hoặc một nhóm đã mua danh sách nạn nhân.', 'It is the same crew, or one that bought the list of victims.', '还是同一伙人，或是买了受害者名单的另一伙。'),
    options: [{ id: 'pay', label: T('Trả 15 triệu', 'Pay 15 million', '付 1500 万') }, { id: 'report', label: T('Gọi ngân hàng, trình báo công an', 'Call the bank and go to the police', '联系银行并报警') }],
  },
  end: { text: T('Kết thúc.', 'The end.', '结束。'), back: T('', '', ''), options: [] },
};
const KIND: Record<EvidenceKind, Tri> = {
  proof: T('Bằng chứng tốt', 'Good evidence', '有力证据'),
  nothing: T('Không nói lên gì', 'Proves nothing', '说明不了什么'),
  alarm: T('Dấu hiệu lừa đảo', 'A warning sign', '诈骗信号'),
};

export const BrokerLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [s, setS] = useState(FAKE_START);
  const [backstage, setBackstage] = useState(false);
  const [pull, setPull] = useState(80);
  const [ev, setEv] = useState<Record<number, EvidenceKind>>({});
  const chart = useMemo(() => riggedChart(pull / 100), [pull]);
  const scene = SCENE[s.stage];
  const loss = fakeLoss(s);
  const over = s.stage === 'end';
  const right = EVIDENCE.filter((e, i) => ev[i] === e.kind).length;

  useEffect(() => {
    onSummary(`Fake investment platform role-play (fictional). Path: ${s.log.map((l) => `${l.stage}:${l.action}`).join(' > ') || 'not started'}. Real money sent ${s.sent / 1e6}M VND, received back ${s.back / 1e6}M, net loss ${loss / 1e6}M, balance shown on screen ${(s.shown / 1e6).toFixed(0)}M. Evidence sorting: ${Object.keys(ev).length}/8 done, ${right} correct.`);
  }, [s, loss, ev, right, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Số dư trên màn hình không phải là tiền', 'A balance on a screen is not money', '屏幕上的余额不是钱')}>
        <p>{t3('Hãy vào vai một nạn nhân, bằng tiền giả định. Đi hết câu chuyện một lần theo cảm tính, rồi chơi lại với chế độ hậu trường.', 'Play the victim, with pretend money. Go through once on instinct, then replay with the backstage view on.', '用虚拟资金扮演一位受害者。先凭直觉走一遍，再打开幕后视角重玩。')}</p>
      </Explain>
      <SectionCard
        title="Rồng Giấy Capital"
        icon={<Landmark className={ICON} />}
        right={
          <div className="flex gap-2">
            <button type="button" aria-pressed={backstage} className={`${btnGhost} ${backstage ? 'border-[#9F1239] text-[#9F1239] dark:text-rose-300' : ''}`} onClick={() => setBackstage((b) => !b)}><Eye className="w-3.5 h-3.5" /> {t3('Hậu trường', 'Backstage', '幕后')}</button>
            <button type="button" className={btnGhost} onClick={() => setS(FAKE_START)}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重玩')}</button>
          </div>
        }
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Màn hình hiện', 'Shown on screen', '屏幕显示')} value={money(s.shown)} tone="good" />
          <Stat label={t3('Tiền thật đã gửi', 'Real money sent', '实际转出')} value={money(s.sent)} />
          <Stat label={t3('Tiền thật nhận về', 'Real money back', '实际收回')} value={money(s.back)} />
          <Stat label={t3('Đang mất thật', 'Real loss so far', '目前实际损失')} value={money(Math.max(0, loss))} tone={loss > 0 ? 'bad' : 'default'} />
        </div>
        {!over ? (
          <div className="space-y-3">
            <p className="text-sm sm:text-base leading-relaxed">{tx(scene.text)}</p>
            {backstage && <Note tone="warn"><b>{t3('Hậu trường:', 'Backstage:', '幕后：')}</b> {tx(scene.back)}</Note>}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {scene.options.map((o) => <Choice key={o.id} onClick={() => setS((x) => fakeStep(x, o.id))}>{tx(o.label)}</Choice>)}
            </div>
          </div>
        ) : (
          <Note tone={loss > 0 ? 'warn' : 'good'}>
            {loss > 5e6
              ? t3(`Bạn mất ${money(loss)}. Số dư ${money(s.shown)} chưa bao giờ tồn tại. Chỗ dừng rẻ nhất là trước khoản nạp lớn.`, `You lost ${money(loss)}. The ${money(s.shown)} balance never existed. The cheapest place to stop was before the big deposit.`, `你损失了 ${money(loss)}。${money(s.shown)} 的余额从未存在。代价最小的止步点是大额入金之前。`)
              : loss > 0
                ? t3(`Bạn mất ${money(loss)} và dừng kịp. Phần lớn người chơi tới đây đã tin hẳn vì từng rút được tiền.`, `You lost ${money(loss)} and stopped in time. By this point a successful withdrawal has convinced most people.`, `你损失了 ${money(loss)}，及时止步。到这一步，成功提现已让多数人深信不疑。`)
                : s.sent > 0
                  ? t3('Bạn rời đi mà không lỗ. Đừng rút ra bài học “sàn đó trả tiền thật”: họ trả vì chờ khoản lớn.', 'You left without a loss. Do not conclude that “it really pays”: they pay because they are waiting for the big one.', '你没有亏损就离开了。但不要得出“平台真的付钱”的结论：他们付钱是在等大额。')
                  : t3('Bạn không mất đồng nào. Mười phút tra giấy phép là khoản đầu tư tốt nhất trong bài này.', 'You lost nothing. Ten minutes checking a licence is the best investment in this lesson.', '你分文未失。花十分钟查牌照是本课最好的投资。')}
          </Note>
        )}
      </SectionCard>
      <SectionCard title={t3('Vì sao lệnh nào cũng thắng?', 'Why does every trade win?', '为什么每单都赢？')} icon={<TrendingUp className={ICON} />}>
        <Slider label={t3('Mức sàn kéo giá lên', 'How hard the platform pulls the price up', '平台拉升幅度')} value={pull} min={0} max={150} step={5} onChange={setPull} display={`${pull}%`} />
        <LineChart
          series={[
            { points: chart.shown.map((v, i) => [i, v]), color: C.red, label: t3('Giá sàn vẽ cho bạn xem', 'Price the platform draws for you', '平台画给你看的价格') },
            { points: chart.market.map((v, i) => [i, v]), color: C.slate, dashed: true, label: t3('Giá thị trường', 'Market price', '市场价格') },
          ]}
          xFmt={(v) => fmtNum(v, 0)}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={t3('So giá sàn giả với giá thị trường', 'Fake platform price against the market', '假平台价格与市场价格对比')}
        />
        <Note>{t3('Cách kiểm tra: mở cùng một mã trên nguồn giá độc lập, cùng phút đó. Giá lệch rõ và kéo dài là dấu hiệu sàn tự vẽ.', 'A check: open the same symbol on an independent price source at the same minute. A clear, lasting gap suggests invented prices.', '核查方法：同一分钟在独立行情源查看同一代码。明显且持续的偏差说明价格是编造的。')}</Note>
      </SectionCard>
      <SectionCard title={t3('Bằng chứng này nói lên điều gì?', 'What does this evidence tell you?', '这些证据说明什么？')} icon={<ScrollText className={ICON} />} right={<span className="text-xs font-bold tabular-nums">{t3('đúng', 'correct', '答对')} {right}/{EVIDENCE.length}</span>}>
        <ul className="space-y-3">
          {EVIDENCE.map((e, i) => (
            <li key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
              <p className="text-sm font-semibold">{tx(e.text)}</p>
              {ev[i] === undefined ? (
                <Seg<EvidenceKind | ''> size="xs" value="" onChange={(k) => k && setEv((x) => ({ ...x, [i]: k }))} options={(['proof', 'nothing', 'alarm'] as const).map((id) => ({ id, label: tx(KIND[id]) }))} />
              ) : (
                <p className="text-sm flex flex-wrap items-start gap-2">
                  <Pill tone={ev[i] === e.kind ? 'good' : 'bad'}>{ev[i] === e.kind ? t3('Đúng', 'Correct', '正确') : t3('Chưa đúng', 'Not quite', '不对')}: {tx(KIND[e.kind])}</Pill>
                  <span className="basis-full">{tx(e.why)}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.broker} onPass={onPass} done={done} />
    </div>
  );
};
