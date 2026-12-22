/** Bài 7–8: thiên lệch hiện tại và chi phí chìm. */
import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, PiggyBank, Scale } from 'lucide-react';
import {
  betaDelta, bisectNext, censored, DELAY_RANGE, midOf, newSeed, rng, savePath, SUNK_PAIRS, sunkEffect, sunkOrder,
  type Bisect, type SavePlan, type SunkPair, type SunkRatings,
} from './bhModels.ts';
import { BH_FACTS } from './bhData.ts';
import { BH_QUIZZES } from './bhContent.ts';
import { ACCENT, Assumption, Before, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, LineChart, money, Note, Option, p100, Research, ResultCard, SectionCard, Slider, Stage, Stat, t3, TriQuiz, TryIt, useAnswers, type LessonProps } from './bhUi.tsx';

/* ─────────────── Bài 7 ─────────────── */

const BASE_SUM = 10e6;
const DELAY_TOTAL = DELAY_RANGE.steps * 2;
/** [hôm nay so với 3 tháng, 12 tháng so với 15 tháng]. */
type DelayRaw = [Bisect, Bisect];
const fine = (v: number) => Math.round(v / 10e3) * 10e3;
const full = (v: number) => `${fmtNum(v, 0)} ${t3('đồng', 'dong', '越南盾')}`;

const DelayRun: React.FC<{ onDone: (b: DelayRaw) => void }> = ({ onDone }) => {
  const order = useMemo(() => {
    const r = rng(newSeed());
    return Array.from({ length: DELAY_RANGE.steps }, () => (r() < 0.5 ? [0, 1] : [1, 0])).flat();
  }, []);
  const [b, setB] = useState<DelayRaw>(() => [{ ...DELAY_RANGE, step: 0 }, { ...DELAY_RANGE, step: 0 }].map(({ lo, hi, step }) => ({ lo, hi, step })) as DelayRaw);
  const [n, setN] = useState(0);
  const k = order[n];
  const later = fine(BASE_SUM * midOf(b[k]));
  const pick = (wait: boolean) => {
    const nb = b.map((x, i) => (i === k ? bisectNext(x, wait) : x)) as DelayRaw;
    if (n + 1 === order.length) onDone(nb);
    else {
      setB(nb);
      setN(n + 1);
    }
  };
  return (
    <Stage step={n + 1} total={DELAY_TOTAL} title={t3('Bạn muốn nhận khoản nào?', 'Which would you rather receive?', '你更愿意拿哪一笔？')}>
      <div key={n} className="grid sm:grid-cols-2 gap-2">
        <Option onClick={() => pick(false)} title={full(BASE_SUM)}>
          {k === 0 ? t3('ngay hôm nay', 'today', '今天') : t3('sau đúng 12 tháng', 'in exactly 12 months', '12 个月后')}
        </Option>
        <Option onClick={() => pick(true)} title={full(later)}>
          {k === 0 ? t3('sau 3 tháng', 'in 3 months', '3 个月后') : t3('sau đúng 15 tháng', 'in exactly 15 months', '15 个月后')}
        </Option>
      </div>
      <p className="text-xs text-ink-500">{t3('Coi như cả hai khoản đều chắc chắn được trả.', 'Assume both payments are guaranteed.', '假设两笔钱都必定支付。')}</p>
    </Stage>
  );
};

export const PresentLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const okB = (x: unknown) => Number.isFinite((x as Bisect)?.lo) && Number.isFinite((x as Bisect)?.hi);
  const { answers, finish, redo } = useAnswers<DelayRaw>('present', (v) => Array.isArray(v) && v.length === 2 && v.every(okB));
  const [p, setP] = useState({ salary: 15, raise: 7, rate: 5, stepUp: 2, delay: 5, ret: 5, years: 20 });
  const set = (x: Partial<typeof p>) => setP((s) => ({ ...s, ...x }));
  const plan = (over: Partial<SavePlan>): SavePlan => ({ salary: p.salary * 1e6, raise: p.raise / 100, rate: p.rate / 100, stepUp: 0, cap: 0.3, delay: 0, annualReturn: p.ret / 100, years: p.years, ...over });
  const now = savePath(plan({}));
  const late = savePath(plan({ delay: p.delay }));
  const auto = savePath(plan({ stepUp: p.stepUp / 100 }));
  const x1 = answers ? midOf(answers[0]) : NaN;
  const x2 = answers ? midOf(answers[1]) : NaN;
  const r = betaDelta(x1, x2);
  const end = (a: number[]) => a[a.length - 1];
  useEffect(() => {
    if (answers) onSummary(`Present-bias test. 10M VND today is worth ${(x1 * 10).toFixed(2)}M in 3 months; 10M at month 12 is worth ${(x2 * 10).toFixed(2)}M at month 15. beta ${r.beta.toFixed(3)}, 3-month delta ${r.delta.toFixed(3)}, implied long-run discount rate ${(r.yearly * 100).toFixed(0)}%/year. Savings plans after ${p.years} years: start now ${Math.round(end(now))}, delay ${p.delay} years ${Math.round(end(late))}, step up ${p.stepUp} points a year ${Math.round(end(auto))} VND.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, p, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('12 lần chọn giữa một khoản tiền sớm hơn và một khoản lớn hơn nhưng muộn hơn. Đọc kỹ thời điểm, vì chúng thay đổi giữa các câu.', '12 choices between a sooner sum and a larger, later one. Read the dates carefully; they change between questions.', '12 次选择：较早的一笔钱，或更晚但更多的一笔钱。请留意时间，各题会变化。')}</p>
        </Before>
        <DelayRun onDone={(b) => finish(b, betaDelta(midOf(b[0]), midOf(b[1])).beta)} />
      </div>
    );
  }
  const cens = answers.map((b) => censored(b, DELAY_RANGE.lo, DELAY_RANGE.hi));
  const biased = r.beta <= 0.97;
  const reverse = r.beta >= 1.03;
  return (
    <div className="space-y-4">
      <ResultCard
        id="present"
        value={r.beta}
        onRedo={redo}
        headline={
          biased
            ? t3('Khi "sớm" là hôm nay, bạn đòi thêm nhiều hơn so với khi cả hai khoản đều ở xa. Hiện tại có sức hút riêng với bạn.', 'When “sooner” means today, you ask for more than when both dates are far away. The present has a special pull on you.', '当“较早”就是今天时，你要求的补偿多于两者都在远期时。当下对你有特别的吸引力。')
            : reverse
              ? t3('Bạn kiên nhẫn ở hiện tại hơn là ở tương lai xa. Kết quả này ít gặp hơn nhưng không sai.', 'You are more patient about today than about the distant future. Less common, but not wrong.', '你对眼前比对远期更有耐心。这种情况较少见，但并无不对。')
              : t3('Bạn đòi mức bù gần như nhau dù khoản sớm là hôm nay hay một năm nữa. Lựa chọn của bạn nhất quán theo thời gian.', 'You ask for nearly the same extra whether the sooner date is today or a year away. Your choices are consistent over time.', '无论较早日期是今天还是一年后，你要求的补偿几乎相同。你的选择在时间上是一致的。')
        }
      >
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('10 triệu hôm nay đáng bằng', '10 million today is worth', '今天的 1000 万相当于')} value={full(fine(BASE_SUM * x1))} hint={t3('nhận sau 3 tháng', 'received in 3 months', '3 个月后收到')} />
          <Stat label={t3('10 triệu ở tháng 12 đáng bằng', '10 million at month 12 is worth', '第 12 个月的 1000 万相当于')} value={full(fine(BASE_SUM * x2))} hint={t3('nhận ở tháng 15', 'received at month 15', '第 15 个月收到')} />
          <Stat label={t3('Mức bạn đòi mỗi năm', 'Your implied yearly rate', '你隐含的年利率')} value={p100(r.yearly, 0)} hint={t3('tính từ cặp ở xa', 'from the distant pair', '由远期一组推算')} />
        </div>
        {cens.some(Boolean) && <Assumption>{t3('Ở ít nhất một nhóm câu, bạn luôn chọn cùng một phía nên kết quả chỉ là mức chặn, không phải con số chính xác.', 'In at least one set you always chose the same side, so the result is a bound rather than an exact figure.', '至少有一组题你始终选同一侧，因此结果只是界限，而非精确值。')}</Assumption>}
        {biased && (
          <Note tone="warn">{t3(`Một phần thưởng nằm giữa ${full(fine(BASE_SUM * x2))} và ${full(fine(BASE_SUM * x1))}: nhìn từ xa bạn định chờ, tới ngày thì bạn lại lấy ngay 10 triệu. Đó chính là "tháng sau mình sẽ tiết kiệm".`, `Take a reward between ${full(fine(BASE_SUM * x2))} and ${full(fine(BASE_SUM * x1))}: from a distance you plan to wait, but on the day you take the 10 million. That is “I’ll start saving next month”.`, `若回报介于 ${full(fine(BASE_SUM * x2))} 与 ${full(fine(BASE_SUM * x1))} 之间：远看时你打算等待，到了当天却立刻拿走 1000 万。这就是“下个月开始存钱”。`)}</Note>
        )}
      </ResultCard>
      <Explain title={t3('β và δ đo hai thứ khác nhau', 'β and δ measure two different things', 'β 与 δ 衡量两件不同的事')}>
        <p>{t3('δ là mức thiếu kiên nhẫn đều đặn: chờ thêm 3 tháng thì giá trị giảm bao nhiêu. β là phần trừ thêm chỉ áp dụng khi lựa chọn đụng tới hôm nay. β bằng 1 thì kế hoạch đặt ra sẽ được giữ.', 'δ is steady impatience: how much value falls for each extra 3 months. β is an extra discount that applies only when today is involved. With β equal to 1, plans you make are plans you keep.', 'δ 是稳定的不耐心：每多等 3 个月价值下降多少。β 是仅在涉及“今天”时才有的额外折扣。β 等于 1 时，计划就能兑现。')}</p>
        <Formula>{t3(`β = ${fmtNum(x2, 3)} / ${fmtNum(x1, 3)} = ${fmtNum(r.beta, 2)}     δ (3 tháng) = 1 / ${fmtNum(x2, 3)} = ${fmtNum(r.delta, 2)}`, `β = ${fmtNum(x2, 3)} / ${fmtNum(x1, 3)} = ${fmtNum(r.beta, 2)}     δ (3 months) = 1 / ${fmtNum(x2, 3)} = ${fmtNum(r.delta, 2)}`, `β = ${fmtNum(x2, 3)} / ${fmtNum(x1, 3)} = ${fmtNum(r.beta, 2)}     δ（3 个月）= 1 / ${fmtNum(x2, 3)} = ${fmtNum(r.delta, 2)}`)}</Formula>
      </Explain>
      <SectionCard title={t3('Ba kế hoạch tiết kiệm', 'Three savings plans', '三种储蓄计划')} icon={<PiggyBank className={`w-5 h-5 ${ACCENT}`} />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Lương tháng', 'Monthly pay', '月薪')} value={p.salary} min={5} max={100} onChange={(v) => set({ salary: v })} display={money(p.salary * 1e6)} />
          <Slider label={t3('Tăng lương mỗi năm', 'Yearly pay rise', '每年加薪')} value={p.raise} min={0} max={15} onChange={(v) => set({ raise: v })} display={`${p.raise}%`} />
          <Slider label={t3('Tiết kiệm lúc đầu', 'Starting savings rate', '起始储蓄率')} value={p.rate} min={1} max={30} onChange={(v) => set({ rate: v })} display={`${p.rate}%`} />
          <Slider label={t3('Trì hoãn', 'Delay', '拖延')} value={p.delay} min={0} max={15} onChange={(v) => set({ delay: v })} display={t3(`${p.delay} năm`, `${p.delay} years`, `${p.delay} 年`)} />
          <Slider label={t3('Tự tăng mỗi năm', 'Automatic yearly step-up', '每年自动递增')} value={p.stepUp} min={0} max={5} step={0.5} onChange={(v) => set({ stepUp: v })} display={`+${fmtNum(p.stepUp, 1)} ${t3('điểm %', 'pp', '个百分点')}`} hint={t3('dừng ở 30% lương', 'stops at 30% of pay', '到工资的 30% 为止')} />
          <Slider label={t3('Lãi tiết kiệm mỗi năm', 'Yearly interest', '年利率')} value={p.ret} min={0} max={12} step={0.5} onChange={(v) => set({ ret: v })} display={`${fmtNum(p.ret, 1)}%`} hint={t3('giả định', 'assumed', '假设')} />
        </div>
        <LineChart
          series={[
            { points: auto.map((v, i) => [i, v / 1e6]), color: C.green, label: t3('Bắt đầu ngay, tự tăng theo lương', 'Start now, step up with pay', '立即开始，随加薪递增') },
            { points: now.map((v, i) => [i, v / 1e6]), color: C.blue, label: t3('Bắt đầu ngay, giữ nguyên tỷ lệ', 'Start now, constant rate', '立即开始，比例不变') },
            { points: late.map((v, i) => [i, v / 1e6]), color: C.red, label: t3(`Để ${p.delay} năm nữa mới bắt đầu`, `Wait ${p.delay} years`, `${p.delay} 年后再开始`), dashed: true },
          ]}
          xFmt={(v) => t3(`năm ${fmtNum(v, 0)}`, `year ${fmtNum(v, 0)}`, `第 ${fmtNum(v, 0)} 年`)}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={t3('Số dư tiết kiệm theo năm, triệu đồng', 'Savings balance by year, million dong', '各年储蓄余额，百万盾')}
        />
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3(`Tự tăng, sau ${p.years} năm`, `Step-up, after ${p.years} years`, `递增，${p.years} 年后`)} value={money(end(auto))} tone="good" />
          <Stat label={t3('Giữ nguyên tỷ lệ', 'Constant rate', '比例不变')} value={money(end(now))} />
          <Stat label={t3('Cái giá của trì hoãn', 'The price of waiting', '拖延的代价')} value={money(end(now) - end(late))} tone={p.delay ? 'bad' : 'default'} />
        </div>
        <Note tone={p.stepUp / 100 <= p.raise / 100 * 0.6 ? 'good' : 'info'}>
          {(1 + p.raise / 100) * (1 - Math.min(0.3, (p.rate + p.stepUp) / 100)) >= 1 - p.rate / 100
            ? t3('Tiền mang về năm sau vẫn không thấp hơn năm nay, dù tiết kiệm nhiều hơn. Vì vậy cách này dễ giữ.', 'Next year’s take-home pay is still no lower than this year’s, even though you save more. That is why it is easy to keep up.', '即使储蓄增加，明年的到手工资也不会低于今年，因此容易坚持。')
            : t3('Mức tự tăng này làm tiền mang về năm sau thấp hơn năm nay. Hãy giảm bớt để kế hoạch dễ giữ.', 'This step-up lowers next year’s take-home pay. Reduce it to make the plan easier to keep.', '这样的递增会使明年到手工资低于今年。请调低以便坚持。')}
        </Note>
        <TryIt>{t3('Kéo trì hoãn từ 0 lên 5 năm. Bạn mất bao nhiêu phần trăm số dư cuối?', 'Move the delay from 0 to 5 years. What share of the final balance do you lose?', '把拖延从 0 调到 5 年。你失去了最终余额的百分之几？')}</TryIt>
      </SectionCard>
      <Research>
        <p>{t3('Imai, Rutter và Camerer tổng hợp 220 ước lượng từ 28 bài báo: mức thiên lệch khác nhau chủ yếu tùy phần thưởng là tiền hay thứ khác, và các nghiên cứu có phần báo cáo cao hơn thực tế.', 'Imai, Rutter and Camerer reviewed 220 estimates from 28 articles: the size of present bias depends mostly on whether the reward is money or something else, and studies tend to over-report it somewhat.', 'Imai、Rutter 与 Camerer 汇总了 28 篇论文的 220 个估计值：偏差大小主要取决于回报是金钱还是其他事物，且研究有一定程度的高报。')}</p>
        <p>{t3('Kế hoạch tự tăng theo lương là ý tưởng "Save More Tomorrow" của Thaler và Benartzi (2004). Ở doanh nghiệp đầu tiên áp dụng, người tham gia nâng tỷ lệ tiết kiệm từ 3,5% lên 13,6% lương sau 40 tháng.', 'The step-up plan is Thaler and Benartzi’s “Save More Tomorrow” (2004). At the first company to use it, participants raised their savings rate from 3.5% to 13.6% of pay in 40 months.', '随加薪递增的计划源自 Thaler 与 Benartzi 的 “Save More Tomorrow”（2004）。在首家采用的公司，参与者的储蓄率在 40 个月内从 3.5% 升至 13.6%。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.present} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8 ─────────────── */

/** Hai bản của một cặp có cùng phần phía trước; chỉ khác tiền đã bỏ ra. */
const sunkText = (pair: SunkPair, sunk: boolean): string => {
  switch (pair) {
    case 'ticket':
      return sunk
        ? t3('Bạn đã tự mua vé đêm nhạc 1,5 triệu, không trả lại được. Tối nay mưa to, bạn đang mệt và hơi sốt.', 'You bought a non-refundable concert ticket for 1.5 million. Tonight it is pouring, you are tired and slightly feverish.', '你自己花 150 万买了一张不可退的演唱会门票。今晚大雨，你很累还有点发烧。')
        : t3('Bạn được tặng một vé xem kịch. Tối nay mưa to, bạn đang mệt và hơi sốt.', 'You were given a free theatre ticket. Tonight it is pouring, you are tired and slightly feverish.', '有人送你一张话剧票。今晚大雨，你很累还有点发烧。');
    case 'course':
      return sunk
        ? t3('Bạn đã đóng 6 triệu cho một khóa học trực tuyến, không hoàn tiền. Học được 3 trên 12 buổi, bạn thấy nội dung không giúp gì cho mình.', 'You paid 6 million for an online course, no refunds. After 3 of 12 sessions, you find it is of no use to you.', '你花 600 万报了一个不退费的在线课程。上了 12 节中的 3 节后，你觉得对自己没有帮助。')
        : t3('Bạn đăng ký một chuỗi hội thảo trực tuyến miễn phí. Xem được 3 trên 12 buổi, bạn thấy nội dung không giúp gì cho mình.', 'You signed up for a free webinar series. After 3 of 12 sessions, you find it is of no use to you.', '你报名了一个免费的线上讲座系列。看了 12 场中的 3 场后，你觉得对自己没有帮助。');
    case 'stock':
      return sunk
        ? t3('Bạn mua một mã cổ phiếu giá 50 nghìn. Nay giá 30 nghìn. Lợi nhuận công ty đang giảm và bạn không thấy lý do nó phục hồi.', 'You bought a stock at 50 thousand. It is now 30 thousand. Profits are falling and you see no reason for a recovery.', '你以 5 万买入一只股票，现价 3 万。公司利润下滑，你看不到复苏的理由。')
        : t3('Bạn mua một mã cổ phiếu giá 30 nghìn. Nay giá vẫn 30 nghìn. Lợi nhuận công ty đang giảm và bạn không thấy lý do nó khởi sắc.', 'You bought a stock at 30 thousand. It is still 30 thousand. Profits are falling and you see no reason for it to improve.', '你以 3 万买入一只股票，现价仍为 3 万。公司利润下滑，你看不到好转的理由。');
    case 'project':
      return sunk
        ? t3('Nhóm bạn đã chi 900 triệu làm một ứng dụng. Cần thêm 100 triệu để xong. Đối thủ vừa ra ứng dụng tốt hơn, nên khi xong dự kiến chỉ thu về khoảng 80 triệu.', 'Your team has spent 900 million on an app. It needs another 100 million. A rival has just launched a better one, so the finished app should bring in only about 80 million.', '你的团队已在一款应用上花了 9 亿，还需 1 亿才能完成。对手刚推出更好的产品，完成后预计只能收回约 8000 万。')
        : t3('Nhóm bạn mới chi 10 triệu cho một trang web. Cần thêm 100 triệu để xong. Đối thủ vừa ra trang tốt hơn, nên khi xong dự kiến chỉ thu về khoảng 80 triệu.', 'Your team has spent just 10 million on a website. It needs another 100 million. A rival has just launched a better one, so the finished site should bring in only about 80 million.', '你的团队在一个网站上只花了 1000 万，还需 1 亿才能完成。对手刚推出更好的网站，完成后预计只能收回约 8000 万。');
  }
};
const sunkAsk = (pair: SunkPair): string =>
  ({
    ticket: t3('Khả năng bạn vẫn đi là bao nhiêu?', 'How likely are you to go anyway?', '你仍然前往的可能性有多大？'),
    course: t3('Khả năng bạn học tiếp đến hết là bao nhiêu?', 'How likely are you to carry on to the end?', '你坚持学完的可能性有多大？'),
    stock: t3('Khả năng bạn tiếp tục giữ mã này là bao nhiêu?', 'How likely are you to keep holding it?', '你继续持有的可能性有多大？'),
    project: t3('Khả năng bạn chi thêm để làm cho xong là bao nhiêu?', 'How likely are you to spend the money and finish it?', '你继续投入直至完成的可能性有多大？'),
  })[pair];
const sunkName = (pair: SunkPair): string =>
  ({ ticket: t3('Vé xem biểu diễn', 'Show ticket', '演出门票'), course: t3('Khóa học', 'Course', '课程'), stock: t3('Cổ phiếu', 'Stock', '股票'), project: t3('Dự án', 'Project', '项目') })[pair];

const SunkRun: React.FC<{ onDone: (r: SunkRatings) => void }> = ({ onDone }) => {
  const order = useMemo(() => sunkOrder(newSeed()), []);
  const [n, setN] = useState(0);
  const [r, setR] = useState<SunkRatings>({});
  const [v, setV] = useState<number | null>(null);
  const cur = order[n];
  const next = () => {
    if (v === null) return;
    const nr: SunkRatings = { ...r, [cur.pair]: { ...r[cur.pair], [cur.sunk ? 'sunk' : 'free']: v } };
    if (n + 1 === order.length) onDone(nr);
    else {
      setR(nr);
      setV(null);
      setN(n + 1);
    }
  };
  return (
    <Stage step={n + 1} total={order.length} title={sunkAsk(cur.pair)}>
      <p className="text-base leading-relaxed">{sunkText(cur.pair, cur.sunk)}</p>
      <div className="space-y-1.5">
        <div className="grid grid-cols-6 sm:grid-cols-11 gap-1" role="group" aria-label={sunkAsk(cur.pair)}>
          {Array.from({ length: 11 }, (_, i) => i * 10).map((x) => (
            <button key={x} type="button" aria-pressed={v === x} onClick={() => setV(x)} className={`rounded-lg border-2 py-2 text-xs font-bold tabular-nums ${v === x ? 'bg-[#86198F] border-[#86198F] text-white' : 'border-paper-300 dark:border-ink-700 hover:border-[#86198F]'}`}>
              {x}%
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-ink-500">
          <span>{t3('0%: chắc chắn dừng', '0%: certainly stop', '0%：一定停止')}</span>
          <span>{t3('100%: chắc chắn tiếp tục', '100%: certainly go on', '100%：一定继续')}</span>
        </div>
      </div>
      <button type="button" disabled={v === null} onClick={next} className={btnPrimary}>{n + 1 === order.length ? t3('Xem kết quả', 'See my result', '查看结果') : t3('Câu tiếp', 'Next', '下一题')}</button>
    </Stage>
  );
};

export const SunkLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<SunkRatings>('sunk', (v) => SUNK_PAIRS.every((k) => Number.isFinite((v as SunkRatings)[k]?.sunk) && Number.isFinite((v as SunkRatings)[k]?.free)));
  const [d, setD] = useState({ spent: 300, cost: 80, value: 200, chance: 60, alt: 20 });
  const set = (x: Partial<typeof d>) => setD((s) => ({ ...s, ...x }));
  const effect = answers ? sunkEffect(answers) : NaN;
  const go = (d.value * d.chance) / 100 - d.cost;
  const better = go > d.alt;
  useEffect(() => {
    if (answers) onSummary(`Sunk-cost test: willingness to continue was ${effect.toFixed(0)} points higher (0-100 scale) when more money had already been spent, across 4 matched pairs. Decision calculator (million VND): already spent ${d.spent}, still to spend ${d.cost}, value if it works ${d.value}, chance ${d.chance}%, best alternative ${d.alt}; continuing is worth ${go.toFixed(0)}.`);
  }, [answers, effect, d, go, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('8 tình huống ngắn. Chấm khả năng bạn sẽ đi tiếp, từ 0% đến 100%. Trả lời theo việc bạn thật sự sẽ làm.', '8 short situations. Rate how likely you are to carry on, from 0% to 100%. Answer with what you would really do.', '8 个简短情境。为你继续下去的可能性打分，从 0% 到 100%。按你真实的做法回答。')}</p>
        </Before>
        <SunkRun onDone={(r) => finish(r, sunkEffect(r))} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <ResultCard
        id="sunk"
        value={effect}
        onRedo={redo}
        headline={
          effect >= 5
            ? t3(`Khi đã bỏ ra nhiều tiền hơn, bạn muốn đi tiếp hơn bình quân ${fmtNum(effect, 0)} điểm, dù triển vọng phía trước y hệt.`, `Having spent more, you were on average ${fmtNum(effect, 0)} points keener to continue, although the outlook was identical.`, `已花的钱更多时，你继续的意愿平均高出 ${fmtNum(effect, 0)} 分，尽管前景完全相同。`)
            : t3('Số tiền đã bỏ ra hầu như không làm bạn muốn đi tiếp hơn.', 'Money already spent hardly made you keener to continue.', '已花的钱几乎没有让你更想继续。')
        }
      >
        <CompareTable
          head={[t3('Tình huống', 'Situation', '情境'), t3('Đã tốn nhiều', 'Much already spent', '已花很多'), t3('Tốn ít hoặc miễn phí', 'Little or nothing spent', '花费很少或免费'), t3('Chênh lệch', 'Difference', '差异')]}
          rows={SUNK_PAIRS.map((k) => {
            const a = answers[k]?.sunk ?? 0;
            const b = answers[k]?.free ?? 0;
            return [sunkName(k), `${a}%`, `${b}%`, `${a > b ? '+' : ''}${a - b}`];
          })}
        />
        <Assumption>{t3('Ở tình huống cổ phiếu, nỗi sợ hiện thực hóa khoản lỗ cũng góp phần, nên không chỉ có chi phí chìm.', 'In the stock case, reluctance to realise a loss also plays a part, so it is not purely a sunk-cost effect.', '在股票情境中，不愿兑现亏损也有影响，因此不完全是沉没成本效应。')}</Assumption>
      </ResultCard>
      <SectionCard title={t3('Máy tính quyết định: nên đi tiếp không?', 'Decision calculator: should you go on?', '决策计算器：该继续吗？')} icon={<Scale className={`w-5 h-5 ${ACCENT}`} />}>
        <p className="text-sm">{t3('Điền một việc bạn đang phân vân. Đơn vị triệu đồng.', 'Enter something you are unsure about. Amounts in million dong.', '填入你正在犹豫的事。单位：百万越南盾。')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Đã bỏ ra, không lấy lại được', 'Already spent, unrecoverable', '已花且无法收回')} value={d.spent} min={0} max={2000} step={10} onChange={(v) => set({ spent: v })} display={money(d.spent * 1e6)} />
          <Slider label={t3('Còn phải chi thêm', 'Still to spend', '还需投入')} value={d.cost} min={0} max={1000} step={5} onChange={(v) => set({ cost: v })} display={money(d.cost * 1e6)} />
          <Slider label={t3('Thu về nếu thành công', 'Payoff if it works', '成功时的收益')} value={d.value} min={0} max={2000} step={10} onChange={(v) => set({ value: v })} display={money(d.value * 1e6)} />
          <Slider label={t3('Khả năng thành công', 'Chance it works', '成功概率')} value={d.chance} min={0} max={100} step={5} onChange={(v) => set({ chance: v })} display={`${d.chance}%`} />
          <Slider label={t3('Lời nếu dừng và làm việc khác', 'Gain if you stop and do something else', '停止并改做他事的收益')} value={d.alt} min={0} max={1000} step={5} onChange={(v) => set({ alt: v })} display={money(d.alt * 1e6)} />
        </div>
        <div className="grid grid-cols-2 gap-2 max-w-xl">
          <Stat label={t3('Đi tiếp đáng giá', 'Going on is worth', '继续的价值')} value={money(go * 1e6)} tone={go > 0 ? 'good' : 'bad'} />
          <Stat label={t3('Dừng lại đáng giá', 'Stopping is worth', '停止的价值')} value={money(d.alt * 1e6)} />
        </div>
        <Note tone={better ? 'good' : 'warn'}>{better ? t3('Nên đi tiếp: phần phía trước lớn hơn lựa chọn thay thế.', 'Go on: what lies ahead beats the alternative.', '应继续：未来收益高于替代选择。') : t3('Nên dừng: phần phía trước không hơn lựa chọn thay thế.', 'Stop: what lies ahead does not beat the alternative.', '应停止：未来收益不高于替代选择。')}</Note>
        <TryIt>{t3('Kéo khoản "đã bỏ ra" từ 0 tới 2 tỷ. Kết luận có đổi không, và vì sao?', 'Drag “already spent” from 0 to 2 billion. Does the verdict change, and why?', '把“已花”从 0 拖到 20 亿。结论会变吗？为什么？')}</TryIt>
      </SectionCard>
      <Explain title={t3('Vì sao khó dừng?', 'Why is it hard to stop?', '为什么难以停下？')}>
        <p>{t3('Dừng lại nghĩa là chốt khoản lỗ và thừa nhận quyết định cũ đã sai. Đi tiếp giữ được hy vọng, nên ta trả thêm tiền để khỏi thấy mình phí.', 'Stopping locks in the loss and admits the old decision was wrong. Going on keeps hope alive, so we pay more to avoid feeling wasteful.', '停下意味着锁定损失并承认当初的决定有误。继续则保留希望，于是我们再花钱以免觉得浪费。')}</p>
        <p className="inline-flex items-start gap-1.5"><CalendarClock className="w-4 h-4 mt-0.5 shrink-0" /> {t3('Uy tín, hợp đồng và phần bán lại được là chuyện của tương lai, nên vẫn phải tính vào.', 'Reputation, contracts and resale value belong to the future, so they still count.', '声誉、合同与转售价值属于未来，仍须计入。')}</p>
      </Explain>
      <Research>
        <p>{t3(`Many Labs cho ${fmtNum(BH_FACTS.manyLabs.people)} người trả lời tình huống vé bóng đá: người đã tự bỏ tiền mua vé muốn đi hơn người được tặng, nhưng chỉ chút ít (d = ${fmtNum(BH_FACTS.manyLabs.sunk)}). Đây là tác động có thật và nhỏ.`, `Many Labs gave ${fmtNum(BH_FACTS.manyLabs.people)} people a football-ticket scenario: those who had paid were keener to go than those given the ticket, but only slightly (d = ${fmtNum(BH_FACTS.manyLabs.sunk)}). The effect is real and small.`, `Many Labs 让 ${fmtNum(BH_FACTS.manyLabs.people)} 人回答球赛门票情境：自费购票者比获赠者更想去，但只多一点（d = ${fmtNum(BH_FACTS.manyLabs.sunk)}）。该效应真实存在，但较小。`)}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.sunk} onPass={onPass} done={done} />
    </div>
  );
};
