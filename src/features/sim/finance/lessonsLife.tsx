/** Bài 7–8: hưu trí và lương hưu · trò chơi 30 năm. */
import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Dices, Landmark, RotateCcw, TrendingUp, Trophy } from 'lucide-react';
import { BASE_SALARY, REAL_RETURNS, type Tri } from './pfData.ts';
import { LIFE_BOTS, LIFE_ROUNDS, lifeDeck, lifeStart, lifeStep, netWorth, OFFER_SHARE, pensionRate, playLife, requiredSaving, retirementAge, simulateRetirement, yearsCovered, type LifeChoice, type LifeEventId, type LifeMix } from './pfModels.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { btnGhost, btnPrimary, C, Explain, fmtNum, type LessonProps, LineChart, money, MoneyInput, Note, pc, Panel, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from './pfUi.tsx';

/* ─────────────── Bài 7 ─────────────── */

const ageText = (a: number): string => {
  const y = Math.floor(a + 1e-9);
  const m = Math.round((a - y) * 12);
  return m ? t3(`${y} tuổi ${m} tháng`, `${y} years ${m} months`, `${y} 岁 ${m} 个月`) : t3(`${y} tuổi`, `age ${y}`, `${y} 岁`);
};

/** Tuổi nghỉ hưu theo luật của một người `age` tuổi hôm nay. */
function legalAge(age: number, sex: 'f' | 'm'): number {
  const now = new Date().getFullYear();
  for (let y = now; y < now + 60; y++) if (age + (y - now) >= Math.floor(retirementAge(y, sex))) return retirementAge(y, sex);
  return sex === 'm' ? 62 : 60;
}

export const RetireLesson: React.FC<LessonProps> = ({ profile, patch, done, onPass, onSummary }) => {
  const { age, sex, savings, gross } = profile;
  const legal = legalAge(age, sex);
  const [stop, setStop] = useState<number | null>(null);
  const [insured, setInsured] = useState<number | null>(null);
  const [paid, setPaid] = useState(3);
  const [save, setSave] = useState(3e6);
  const [spend, setSpend] = useState(15e6);
  const [stock, setStock] = useState(50);
  const retireAge = Math.max(age + 1, stop ?? Math.ceil(legal));
  const wage = Math.min(insured ?? Math.max(3e6, Math.round(gross / 1e6) * 5e5), 20 * BASE_SALARY);
  const years = Math.min(45, paid + Math.max(0, Math.min(retireAge, legal) - age));
  const rate = pensionRate(years, sex);
  const pension = rate * wage;

  const input = useMemo(
    () => ({ age, retireAge, endAge: 90, savings, monthlySave: save, saveGrowth: 1, spend, pension, pensionAge: Math.max(retireAge, Math.ceil(legal)), stockBefore: stock / 100, stockAfter: Math.min(stock, 30) / 100 }),
    [age, retireAge, savings, save, spend, pension, legal, stock],
  );
  const slow = useDeferredValue(input);
  const r = useMemo(() => simulateRetirement(slow), [slow]);
  const need = useMemo(() => requiredSaving(slow), [slow]);
  const gap = Math.max(0, spend - pension);

  useEffect(() => {
    onSummary(
      `Age ${age}, sex ${sex}, stops work at ${retireAge}, statutory age ${legal.toFixed(2)}. Insured salary ${wage}, contribution years ${years.toFixed(1)}, pension rate ${(rate * 100).toFixed(0)}% = ${Math.round(pension)} VND/month (today's prices). Spending target ${spend}. Savings ${savings}, saves ${save}/month, stocks ${stock}%. Probability money lasts to 90: ${(r.success * 100).toFixed(0)}%. Median pot at retirement ${Math.round(r.medianAtRetire)}. Saving needed for 85%: ${need ?? 'over 500M'} VND/month.`,
    );
  }, [age, sex, retireAge, legal, wage, years, rate, pension, spend, savings, save, stock, r, need, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Lương hưu là nền, tiền để dành là phần còn lại', 'The pension is the base; savings do the rest', '养老金是基础，其余靠储蓄')}>
        <p>
          {t3(
            'Lương hưu tính bằng tỷ lệ hưởng nhân mức lương bình quân đóng bảo hiểm, tối đa 75%. Nếu công ty đóng trên mức lương thấp, lương hưu cũng thấp theo. Phần chi tiêu còn thiếu phải đến từ tiền bạn tự tích lũy.',
            'The pension is a rate times your average insured salary, capped at 75%. If your employer insures you on a low salary, the pension is low too. The gap must come from what you save.',
            '养老金等于替代率乘以平均缴费工资，上限 75%。若公司按较低工资缴费，养老金也会偏低。不足部分要靠自己的积累。',
          )}
        </p>
      </Explain>

      <SectionCard title={t3('Lương hưu của bạn', 'Your pension', '你的养老金')} icon={<Landmark className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Seg size="xs" value={sex} onChange={(v) => patch({ sex: v })} options={[{ id: 'f', label: t3('Nữ', 'Woman', '女') }, { id: 'm', label: t3('Nam', 'Man', '男') }]} />
            <Slider label={t3('Tuổi hiện nay', 'Your age', '当前年龄')} value={age} min={18} max={59} onChange={(v) => patch({ age: v })} display={String(age)} />
            <MoneyInput label={t3('Mức lương đang đóng BHXH', 'Insured salary', '社保缴费工资')} value={wage} min={3e6} max={20 * BASE_SALARY} step={5e5} onChange={setInsured} hint={t3('Ví dụ này lấy một nửa lương hợp đồng. Tra số thật của bạn trên VssID.', 'This example uses half your contract salary. Look up your real figure in VssID.', '此示例取合同工资的一半。请在 VssID 查询你的实际数字。')} />
            <Slider label={t3('Số năm đã đóng', 'Years already paid', '已缴年限')} value={paid} min={0} max={Math.max(1, age - 15)} onChange={setPaid} display={String(paid)} />
          </div>
          <div className="grid grid-cols-2 gap-2 content-start">
            <Stat label={t3('Tuổi nghỉ hưu theo luật', 'Statutory retirement age', '法定退休年龄')} value={ageText(legal)} />
            <Stat label={t3('Số năm đóng khi nghỉ', 'Years paid by then', '届时缴费年限')} value={fmtNum(Math.floor(years), 0)} />
            <Stat label={t3('Tỷ lệ hưởng', 'Pension rate', '替代率')} value={pc(rate * 100, 0)} tone={rate > 0 ? 'default' : 'bad'} hint={rate ? undefined : t3('chưa đủ 15 năm', 'under 15 years', '未满 15 年')} />
            <Stat label={t3('Lương hưu theo giá hôm nay', 'Pension in today’s prices', '养老金（今日价格）')} value={money(pension)} tone="good" />
            <p className="col-span-2 text-[11px] text-ink-500">
              {t3('Giả định bạn đóng liên tục và lương đóng tăng ngang giá cả. Nữ hưởng tối đa sau 30 năm, nam sau 35 năm.', 'Assumes unbroken contributions and an insured salary that keeps pace with prices. Women reach the cap after 30 years, men after 35.', '假设持续缴费且缴费工资随物价同步增长。女性缴满 30 年、男性缴满 35 年达到上限。')}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={t3('Tiền có theo bạn đến tuổi 90?', 'Will the money last to 90?', '钱能撑到 90 岁吗？')} icon={<TrendingUp className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={t3('Tuổi muốn nghỉ làm', 'Age you want to stop work', '希望停止工作的年龄')} value={retireAge} min={Math.max(age + 1, 35)} max={70} onChange={setStop} display={String(retireAge)} />
            <MoneyInput label={t3('Chi tiêu mỗi tháng khi nghỉ', 'Monthly spending in retirement', '退休后每月支出')} value={spend} min={3e6} max={100e6} step={5e5} onChange={setSpend} hint={t3('Theo giá hôm nay', 'In today’s prices', '按今日价格')} />
            <MoneyInput label={t3('Tiền để dành hiện có', 'Current savings', '现有储蓄')} value={savings} min={0} max={5e9} step={10e6} onChange={(v) => patch({ savings: v })} />
            <MoneyInput label={t3('Để dành thêm mỗi tháng', 'Extra saving per month', '每月新增储蓄')} value={save} min={0} max={60e6} step={2.5e5} onChange={setSave} />
            <Slider label={t3('Tỷ trọng cổ phiếu khi còn đi làm', 'Share in stocks while working', '工作期间股票占比')} value={stock} min={0} max={100} step={10} onChange={setStock} display={`${stock}%`} hint={t3('Phần còn lại là tiền gửi. Khi nghỉ hưu giữ tối đa 30% cổ phiếu.', 'The rest is deposits. At most 30% stocks in retirement.', '其余为存款。退休后股票最多占 30%。')} />
          </div>
          <div className="space-y-3">
            <LineChart
              series={[
                { points: r.bands.map((b) => [b.age, b.p75 / 1e9]), color: '#93C5FD', label: t3('Thị trường thuận lợi (P75)', 'Good markets (P75)', '市场较好（P75）') },
                { points: r.bands.map((b) => [b.age, b.p50 / 1e9]), color: C.blue, label: t3('Trung vị', 'Median', '中位数'), width: 2.8 },
                { points: r.bands.map((b) => [b.age, b.p25 / 1e9]), color: C.amber, label: t3('Thị trường kém (P25)', 'Poor markets (P25)', '市场较差（P25）') },
                { points: r.bands.map((b) => [b.age, b.p5 / 1e9]), color: C.red, dashed: true, label: t3('Rất xấu (P5)', 'Very bad (P5)', '极差（P5）') },
              ]}
              vMarkers={[{ x: Math.min(90, slow.retireAge), label: t3('nghỉ làm', 'stop work', '停止工作') }]}
              yMin={0}
              xFmt={(v) => t3(`${fmtNum(v, 0)} tuổi`, `age ${fmtNum(v, 0)}`, `${fmtNum(v, 0)} 岁`)}
              yFmt={(v) => `${fmtNum(v, 1)} ${t3('tỷ', 'B', '十亿')}`}
              height={260}
              ariaLabel={t3('Tài sản theo tuổi trong 1.500 kịch bản', 'Wealth by age across 1,500 scenarios', '1,500 个情景中各年龄的资产')}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={t3('Khả năng đủ tiền tới 90 tuổi', 'Chance of lasting to 90', '撑到 90 岁的概率')} value={pc(r.success * 100, 0)} tone={r.success >= 0.85 ? 'good' : 'bad'} hint={r.medianRuinAge && r.success < 0.99 ? t3(`nếu hụt, thường ở tuổi ${r.medianRuinAge}`, `if not, usually gone by ${r.medianRuinAge}`, `若不足，多在 ${r.medianRuinAge} 岁花光`) : undefined} />
              <Stat label={t3('Tài sản lúc nghỉ (trung vị)', 'Pot at retirement (median)', '退休时资产（中位数）')} value={money(r.medianAtRetire)} />
              <Stat label={t3('Tiền tự lo mỗi tháng', 'Monthly gap to fund', '每月自筹部分')} value={money(gap)} hint={t3('sau khi có lương hưu', 'after the pension', '扣除养老金后')} />
              <Stat label={t3('Cần để dành để đạt 85%', 'Saving needed for 85%', '达到 85% 需每月储蓄')} value={need === null ? t3('hơn 500 triệu', 'over 500M', '超过 5 亿') : money(need)} tone={need !== null && save >= need ? 'good' : 'default'} />
            </div>
          </div>
        </div>
        <p className="text-[11px] text-ink-500">
          {t3(
            `Mọi số tiền theo giá hôm nay. Giả định lợi suất sau lạm phát: cổ phiếu ${pc(REAL_RETURNS.stock.mean * 100, 0)} mỗi năm (biến động ${pc(REAL_RETURNS.stock.vol * 100, 0)}), tiền gửi ${pc(REAL_RETURNS.deposit.mean * 100)}. Khoản để dành tăng 1% mỗi năm.`,
            `All amounts in today's prices. Assumed after-inflation returns: stocks ${pc(REAL_RETURNS.stock.mean * 100, 0)} a year (volatility ${pc(REAL_RETURNS.stock.vol * 100, 0)}), deposits ${pc(REAL_RETURNS.deposit.mean * 100)}. Saving grows 1% a year.`,
            `金额均按今日价格。假设扣除通胀后的收益：股票每年 ${pc(REAL_RETURNS.stock.mean * 100, 0)}（波动率 ${pc(REAL_RETURNS.stock.vol * 100, 0)}），存款 ${pc(REAL_RETURNS.deposit.mean * 100)}。储蓄额每年增长 1%。`,
          )}
        </p>
      </SectionCard>
      <TryIt>{t3('Nâng mức lương đóng BHXH lên bằng lương hợp đồng và xem khả năng đủ tiền thay đổi thế nào. Rồi thử nghỉ làm ở tuổi 45.', 'Raise the insured salary to your full contract salary and watch the odds change. Then try stopping work at 45.', '把缴费工资提高到合同工资，看概率如何变化。再试试 45 岁停止工作。')}</TryIt>
      <TriQuiz items={PF_QUIZZES.retire} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8 ─────────────── */

const EVENTS: Record<LifeEventId, { name: Tri; text: Tri; bad: boolean }> = {
  calm: { bad: false, name: { vi: 'Ba năm yên ả', en: 'Three quiet years', zh: '平静的三年' }, text: { vi: 'Không có gì đặc biệt. Đây là lúc tốt để tích lũy.', en: 'Nothing special happens. A good time to build up.', zh: '没有特别的事发生，正是积累的好时机。' } },
  layoff: { bad: true, name: { vi: 'Mất việc', en: 'Laid off', zh: '失业' }, text: { vi: 'Công ty cắt giảm, bạn sống nhiều tháng bằng tiền dự trữ.', en: 'The company cuts jobs and you live off reserves for months.', zh: '公司裁员，你需要靠储备生活数月。' } },
  illness: { bad: true, name: { vi: 'Bệnh nặng', en: 'Serious illness', zh: '重病' }, text: { vi: 'Viện phí lớn. Có bảo hiểm thì chỉ phải tự trả khoảng một phần năm.', en: 'A large hospital bill. With insurance you pay about a fifth of it.', zh: '高额医疗费。有保险只需自付约五分之一。' } },
  crash: { bad: true, name: { vi: 'Chứng khoán lao dốc', en: 'Stock market crash', zh: '股市暴跌' }, text: { vi: 'Cổ phiếu mất 40%. Người giữ tiền gửi không bị ảnh hưởng.', en: 'Stocks lose 40%. Depositors are untouched.', zh: '股票下跌 40%，存款者不受影响。' } },
  boom: { bad: false, name: { vi: 'Chứng khoán bùng nổ', en: 'Stock market boom', zh: '股市繁荣' }, text: { vi: 'Cổ phiếu tăng ít nhất 60% trong ba năm.', en: 'Stocks gain at least 60% over three years.', zh: '三年内股票至少上涨 60%。' } },
  inflation: { bad: true, name: { vi: 'Lạm phát cao', en: 'High inflation', zh: '高通胀' }, text: { vi: 'Giá cả tăng nhanh hơn lãi tiết kiệm, tiền gửi mất 9% sức mua.', en: 'Prices outrun deposit rates and deposits lose 9% of their buying power.', zh: '物价涨幅超过存款利率，存款损失 9% 购买力。' } },
  raise: { bad: false, name: { vi: 'Thăng chức', en: 'Promotion', zh: '升职' }, text: { vi: 'Thu nhập tăng thêm 12%. Bạn có nâng mức sống theo không?', en: 'Income rises another 12%. Will your lifestyle rise too?', zh: '收入再增 12%。你会随之提高生活水平吗？' } },
  family: { bad: true, name: { vi: 'Lập gia đình, có con', en: 'Marriage and a child', zh: '成家生子' }, text: { vi: 'Mức chi tối thiểu tăng 20% từ nay về sau.', en: 'Minimum spending rises 20% from now on.', zh: '此后最低支出增加 20%。' } },
  scam: { bad: true, name: { vi: 'Lời mời đầu tư', en: 'An investment offer', zh: '投资邀约' }, text: { vi: 'Một người quen rủ góp vốn "cam kết lãi 5% mỗi tháng". Sau đó nhóm này biến mất.', en: 'A friend invites you into a "guaranteed 5% a month" scheme. The group later vanishes.', zh: '熟人邀你加入“保证每月 5%”的项目，之后该团伙消失了。' } },
};

const BOT_NAMES: Record<'spender' | 'saver' | 'steady', Tri> = {
  spender: { vi: 'Người tiêu hết', en: 'The spender', zh: '月光族' },
  saver: { vi: 'Người gửi tiết kiệm 20%', en: 'The 20% depositor', zh: '存款 20% 者' },
  steady: { vi: 'Người chia đều 20%', en: 'The balanced 20% investor', zh: '均衡投资 20% 者' },
};

const CHOICE0: LifeChoice = { saveRate: 0.2, mix: 'balanced', insurance: true, upskill: false, takeOffer: false };
const newSeed = () => 1 + Math.floor(Math.random() * 99999);

export const LifeLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [seed, setSeed] = useState(newSeed);
  const [state, setState] = useState(() => lifeStart());
  const [choice, setChoice] = useState<LifeChoice>(CHOICE0);
  const over = state.round >= LIFE_ROUNDS;
  const lastRow = state.log[state.log.length - 1];
  const bots = useMemo(() => LIFE_BOTS.map((b) => ({ id: b.id, end: playLife(b.policy, seed) })), [seed]);
  const offerNow = !over && lifeDeck(seed).events[state.round] === 'scam';
  const set = (p: Partial<LifeChoice>) => setChoice((c) => ({ ...c, ...p }));
  const restart = (s: number) => {
    setSeed(s);
    setState(lifeStart());
    setChoice(CHOICE0);
  };

  useEffect(() => {
    onSummary(
      `30-year life game, turn ${state.round}/${LIFE_ROUNDS}, age ${state.age}. Net worth ${Math.round(netWorth(state))} VND (today's prices), covers ${yearsCovered(state).toFixed(1)} years of basic spending. History: ${state.log.map((l) => `${l.event} (saved ${Math.round(l.choice.saveRate * 100)}%, ${l.choice.mix}, insurance ${l.choice.insurance}, borrowed ${Math.round(l.borrowed)})`).join('; ') || 'none yet'}.${over ? ` Bots on the same events: ${bots.map((b) => `${b.id} ${Math.round(netWorth(b.end))}`).join(', ')}.` : ''}`,
    );
  }, [state, over, bots, onSummary]);

  const ranking = [{ id: 'you' as const, end: state }, ...bots].sort((a, b) => netWorth(b.end) - netWorth(a.end));
  const line = (log: typeof state.log) => [[25, 0] as [number, number], ...log.map((l) => [l.age + 3, l.netWorth / 1e6] as [number, number])];

  return (
    <div className="space-y-4">
      <Explain title={t3('Bạn 25 tuổi, thực nhận 12 triệu mỗi tháng, chưa có đồng nào để dành', 'You are 25, take home 12 million a month and have no savings', '你 25 岁，每月到手 1200 万越南盾，没有任何积蓄')}>
        <p>
          {t3(
            'Mỗi lượt là 3 năm. Bạn chọn trước, biến cố đến sau. Ai cũng gặp đủ mười biến cố giống nhau, chỉ khác thứ tự. Mục tiêu: đến tuổi 55 có tài sản nuôi được nhiều năm chi tiêu nhất mà không sa vào nợ.',
            'Each turn is three years. You choose first and the event comes after. Everyone meets the same ten events, only in a different order. The goal: reach 55 with assets that cover as many years of spending as possible, without falling into debt.',
            '每回合 3 年。你先选择，事件随后到来。每个人都会遇到同样的十个事件，只是顺序不同。目标：到 55 岁时资产能支撑尽可能多年的支出，且不陷入债务。',
          )}
        </p>
      </Explain>

      <SectionCard
        title={over ? t3('Kết thúc ở tuổi 55', 'The end, at 55', '55 岁，游戏结束') : t3(`Lượt ${state.round + 1}/${LIFE_ROUNDS}: tuổi ${state.age}–${state.age + 3}`, `Turn ${state.round + 1}/${LIFE_ROUNDS}: age ${state.age}–${state.age + 3}`, `第 ${state.round + 1}/${LIFE_ROUNDS} 回合：${state.age}–${state.age + 3} 岁`)}
        icon={<Dices className="w-5 h-5 text-[#146EBE]" />}
        right={
          <button type="button" className={btnGhost} onClick={() => restart(newSeed())}>
            <RotateCcw className="w-3.5 h-3.5" /> {t3('Ván mới', 'New game', '新的一局')}
          </button>
        }
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Thu nhập mỗi tháng', 'Monthly income', '月收入')} value={money(state.income)} hint={`${t3('chi tối thiểu', 'basic spending', '最低支出')} ${money(state.need)}`} />
          <Stat label={t3('Quỹ khẩn cấp', 'Emergency fund', '应急基金')} value={money(state.fund)} hint={t3('tự giữ tới 6 tháng chi', 'kept at up to 6 months', '自动保持至多 6 个月')} />
          <Stat label={t3('Đầu tư', 'Investments', '投资')} value={money(state.invest)} />
          <Stat label={t3('Nợ', 'Debt', '债务')} value={money(state.debt)} tone={state.debt > 0 ? 'bad' : 'default'} hint={state.debt > 0 ? t3('lãi thực 20% mỗi năm', '20% real interest a year', '实际年利率 20%') : undefined} />
        </div>

        {lastRow && (
          <Note tone={EVENTS[lastRow.event].bad ? 'warn' : 'good'}>
            <strong>{t3(EVENTS[lastRow.event].name.vi, EVENTS[lastRow.event].name.en, EVENTS[lastRow.event].name.zh)}.</strong> {t3(EVENTS[lastRow.event].text.vi, EVENTS[lastRow.event].text.en, EVENTS[lastRow.event].text.zh)}{' '}
            {lastRow.event === 'scam'
              ? lastRow.eventCost > 0
                ? t3(`Bạn mất ${money(lastRow.eventCost)}.`, `You lose ${money(lastRow.eventCost)}.`, `你损失了 ${money(lastRow.eventCost)}。`)
                : t3('Bạn đã từ chối nên không mất gì.', 'You said no and lost nothing.', '你拒绝了，没有损失。')
              : lastRow.eventCost > 0
                ? t3(`Tốn ${money(lastRow.eventCost)}.`, `Cost: ${money(lastRow.eventCost)}.`, `花费 ${money(lastRow.eventCost)}。`)
                : ''}{' '}
            {lastRow.borrowed > 0 ? t3(`Tiền dự trữ không đủ, bạn phải vay ${money(lastRow.borrowed)}.`, `Reserves ran out and you borrowed ${money(lastRow.borrowed)}.`, `储备不足，你借了 ${money(lastRow.borrowed)}。`) : ''}
          </Note>
        )}

        {!over && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <p className="text-xs font-bold">{t3('Để dành bao nhiêu thu nhập?', 'How much income will you save?', '存下多少收入？')}</p>
                <Seg value={choice.saveRate} onChange={(v) => set({ saveRate: v })} options={[0, 0.1, 0.2, 0.3, 0.4].map((v) => ({ id: v, label: `${v * 100}%` }))} />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold">{t3('Bỏ tiền vào đâu?', 'Where does it go?', '放在哪里？')}</p>
                <Seg<LifeMix>
                  value={choice.mix}
                  onChange={(v) => set({ mix: v })}
                  options={[
                    { id: 'cash', label: t3('Tiền gửi', 'Deposits', '存款') },
                    { id: 'balanced', label: t3('Nửa cổ phiếu', 'Half stocks', '一半股票') },
                    { id: 'stocks', label: t3('Toàn cổ phiếu', 'All stocks', '全部股票') },
                  ]}
                />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={choice.insurance} onChange={(e) => set({ insurance: e.target.checked })} className="mt-1 accent-[#146EBE]" />
                <span>{t3('Mua bảo hiểm sức khỏe, tốn 3% thu nhập', 'Buy health insurance for 3% of income', '购买健康保险，占收入 3%')}</span>
              </label>
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={choice.upskill} onChange={(e) => set({ upskill: e.target.checked })} className="mt-1 accent-[#146EBE]" />
                <span>{t3('Học thêm kỹ năng, tốn 5% thu nhập, thu nhập tăng nhanh hơn 2% mỗi năm', 'Upskill for 5% of income; income grows 2% a year faster', '进修，占收入 5%，收入每年多增 2%')}</span>
              </label>
              {offerNow && (
                <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-2">
                  <input type="checkbox" checked={choice.takeOffer} onChange={(e) => set({ takeOffer: e.target.checked })} className="mt-1 accent-[#146EBE]" />
                  <span>{t3(`Một người quen rủ góp ${pc(OFFER_SHARE * 100, 0)} tiền đầu tư vào quỹ "cam kết lãi 5% mỗi tháng". Bạn tham gia?`, `A friend asks you to put ${pc(OFFER_SHARE * 100, 0)} of your investments into a fund "guaranteeing 5% a month". Join?`, `熟人邀你把 ${pc(OFFER_SHARE * 100, 0)} 的投资放入“保证每月 5%”的基金。参加吗？`)}</span>
                </label>
              )}
              <button
                type="button"
                className={`${btnPrimary} w-full !py-2.5 !text-sm`}
                onClick={() => {
                  setState((s) => lifeStep(s, choice, seed));
                  set({ takeOffer: false });
                }}
              >
                {t3('Sống tiếp 3 năm', 'Live the next 3 years', '度过接下来 3 年')}
              </button>
            </div>
          </div>
        )}

        {over && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-500" />
              <p className="font-bold">
                {netWorth(state) > 0
                  ? t3(`Tài sản của bạn nuôi được ${fmtNum(yearsCovered(state), 1)} năm chi tiêu cơ bản.`, `Your assets cover ${fmtNum(yearsCovered(state), 1)} years of basic spending.`, `你的资产可支撑 ${fmtNum(yearsCovered(state), 1)} 年基本支出。`)
                  : t3('Bạn đến tuổi 55 mà chưa có tài sản ròng.', 'You reach 55 with no net worth.', '你到 55 岁时没有净资产。')}
              </p>
            </div>
            <ol className="space-y-1.5">
              {ranking.map((x, i) => (
                <li key={x.id} className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm ${x.id === 'you' ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/40 font-bold' : 'border-paper-200 dark:border-ink-800'}`}>
                  <span className="w-5 text-ink-500 tabular-nums">{i + 1}</span>
                  <span>{x.id === 'you' ? t3('Bạn', 'You', '你') : t3(BOT_NAMES[x.id].vi, BOT_NAMES[x.id].en, BOT_NAMES[x.id].zh)}</span>
                  <span className="ml-auto tabular-nums">{money(netWorth(x.end))}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-ink-600 dark:text-ink-400">
              {t3('Cả bốn người gặp đúng những biến cố này theo đúng thứ tự này, nên chênh lệch đến từ quyết định. Số tiền theo giá hôm nay.', 'All four met exactly these events in this order, so the gap comes from decisions. Amounts are in today’s prices.', '四个人以相同顺序遇到相同事件，因此差距来自决策。金额按今日价格计算。')}
            </p>
            <button type="button" className={btnPrimary} onClick={() => restart(seed)}>
              {t3('Chơi lại đúng cuộc đời này', 'Replay this same life', '重玩同一段人生')}
            </button>
          </div>
        )}
      </SectionCard>

      {state.log.length > 0 && (
        <Panel title={t3('Tài sản ròng theo tuổi (triệu đồng)', 'Net worth by age (million VND)', '各年龄净资产（百万越南盾）')}>
          <LineChart
            series={[
              { points: line(state.log), color: C.blue, label: t3('Bạn', 'You', '你'), width: 3 },
              ...(over
                ? [
                    { points: line(bots[1].end.log), color: C.amber, label: BOT_NAMES.saver, dashed: true },
                    { points: line(bots[2].end.log), color: C.green, label: BOT_NAMES.steady, dashed: true },
                  ].map((s) => ({ ...s, label: t3(s.label.vi, s.label.en, s.label.zh) }))
                : []),
            ]}
            hLines={[{ y: 0, color: '#94A3B8' }]}
            xFmt={(v) => fmtNum(v, 0)}
            yFmt={(v) => fmtNum(v, 0)}
            height={220}
            ariaLabel={t3('Tài sản ròng theo tuổi', 'Net worth by age', '各年龄净资产')}
          />
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {state.log.map((l) => (
              <span key={l.round} className={`rounded-full px-2 py-0.5 ${EVENTS[l.event].bad ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'}`}>
                {l.age}: {t3(EVENTS[l.event].name.vi, EVENTS[l.event].name.en, EVENTS[l.event].name.zh)}
              </span>
            ))}
          </div>
        </Panel>
      )}
      <TryIt>{t3('Chơi xong, bấm chơi lại đúng cuộc đời này và chỉ đổi một thứ, ví dụ toàn cổ phiếu thay vì nửa cổ phiếu. Khi đó bạn thấy rõ tác động của riêng quyết định ấy.', 'When you finish, replay the same life and change just one thing, such as all stocks instead of half. That shows what the single decision did.', '结束后重玩同一段人生，只改变一件事，例如全部股票而非一半。这样就能看清单个决定的影响。')}</TryIt>
      <TriQuiz items={PF_QUIZZES.life} onPass={onPass} done={done} />
    </div>
  );
};
