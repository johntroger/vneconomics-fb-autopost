/** Bài 1–4: neo giá, sợ mất mát, cách diễn đạt, tự tin quá mức. */
import React, { useEffect, useMemo, useState } from 'react';
import { LineChart as LineIcon, Repeat, Ticket } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  anchorIndex, anchorPosition, binomAtMost, bisectNext, censored, certaintyEquivalent, churn, frameCount, framePatterns, isHit, LOSS_RANGE, LOSS_STAKES, median, midOf, newSeed, parseNum, patienceNeeded, peek, rng, shuffle, TK92, weight,
  type AnchorAnswer, type Bisect, type FrameId, type FramePick, type FramePicks,
} from './bhModels.ts';
import { ANCHOR_ITEMS, BH_FACTS, INTERVAL_ITEMS } from './bhData.ts';
import { BH_QUIZZES } from './bhContent.ts';
import { ACCENT, Assumption, Before, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, inputCls, LineChart, money, Note, Option, p100, Research, ResultCard, SectionCard, Slider, Stage, Stat, t3, TriQuiz, TryIt, useAnswers, type LessonProps } from './bhUi.tsx';

const isArr = (v: unknown, n: number): v is unknown[] => Array.isArray(v) && v.length === n;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/* ─────────────── Bài 1 ─────────────── */

interface AnchorRaw {
  id: string;
  isHigh: boolean;
  estimate: number;
}
const anchorItem = (id: string) => ANCHOR_ITEMS.find((x) => x.id === id);

const AnchorRun: React.FC<{ onDone: (a: AnchorRaw[]) => void }> = ({ onDone }) => {
  const plan = useMemo(() => {
    const r = rng(newSeed());
    const sides = shuffle(ANCHOR_ITEMS.map((_, i) => i % 2 === 0), r);
    return shuffle(ANCHOR_ITEMS, r).map((item, i) => ({ item, isHigh: sides[i] }));
  }, []);
  const [out, setOut] = useState<AnchorRaw[]>([]);
  const [side, setSide] = useState<'more' | 'less' | null>(null);
  const [text, setText] = useState('');
  const cur = plan[out.length];
  if (!cur) return null;
  const mark = cur.isHigh ? cur.item.high : cur.item.low;
  const v = parseNum(text);
  const ok = Number.isFinite(v) && v > 0;
  const next = () => {
    if (!ok) return;
    const list = [...out, { id: cur.item.id, isHigh: cur.isHigh, estimate: v }];
    setSide(null);
    setText('');
    if (list.length === plan.length) onDone(list);
    else setOut(list);
  };
  return (
    <Stage step={out.length + 1} total={plan.length} title={tx(cur.item.q)}>
      <p className="text-sm">
        {t3('Trước hết, theo bạn con số đúng lớn hơn hay nhỏ hơn', 'First: is the true figure more or less than', '首先，你认为真实数字大于还是小于')} <strong className="tabular-nums">{fmtNum(mark)} {tx(cur.item.unit)}</strong>?
      </p>
      <div className="grid grid-cols-2 gap-2 max-w-md">
        {(['less', 'more'] as const).map((s) => (
          <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)} className={`rounded-xl border-2 px-3 py-2.5 text-sm font-bold ${side === s ? 'border-[#86198F] bg-fuchsia-50 dark:bg-fuchsia-950/40' : 'border-paper-300 dark:border-ink-700'}`}>
            {s === 'less' ? t3('Nhỏ hơn', 'Less', '更小') : t3('Lớn hơn', 'More', '更大')}
          </button>
        ))}
      </div>
      {side && (
        <form
          key={cur.item.id}
          className="space-y-2 max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <label className="block text-sm font-semibold space-y-1">
            <span>{t3(`Con số bạn đoán (${tx(cur.item.unit)})`, `Your best guess (${tx(cur.item.unit)})`, `你的估计（${tx(cur.item.unit)}）`)}</span>
            <input autoFocus type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} className={inputCls} />
          </label>
          {text && !ok && <p className="text-xs text-red-700 dark:text-red-400">{t3('Hãy nhập một số lớn hơn 0.', 'Enter a number above 0.', '请输入大于 0 的数字。')}</p>}
          <button type="submit" disabled={!ok} className={btnPrimary}>{out.length + 1 === plan.length ? t3('Xem kết quả', 'See my result', '查看结果') : t3('Câu tiếp', 'Next', '下一题')}</button>
        </form>
      )}
    </Stage>
  );
};

export const AnchorLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<AnchorRaw[]>('anchor', (v) => isArr(v, ANCHOR_ITEMS.length) && v.every((x) => anchorItem((x as AnchorRaw).id) && isNum((x as AnchorRaw).estimate)));
  const full = (a: AnchorRaw[]): AnchorAnswer[] => a.map((x) => ({ ...(anchorItem(x.id) as (typeof ANCHOR_ITEMS)[number]), isHigh: x.isHigh, estimate: x.estimate }));
  const res = useMemo(() => (answers ? anchorIndex(full(answers)) : null), [answers]);
  useEffect(() => {
    if (res && answers) onSummary(`Anchoring test, 8 estimates with random high/low anchors. Anchoring index ${res.index.toFixed(2)} (0 = no pull, 1 = follows the anchor fully). Exact permutation chance of an index this large by luck: ${(res.chance * 100).toFixed(0)}%.`);
  }, [res, answers, onSummary]);
  if (!answers || !res) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('Bạn sẽ ước lượng 8 con số. Con số so sánh ở mỗi câu do máy chọn ngẫu nhiên. Đừng tra cứu, cứ đoán theo cảm nhận.', 'You will estimate 8 quantities. The comparison number in each question is picked at random by the computer. Do not look anything up; just guess.', '你将估计 8 个数值。每题的比较数字由电脑随机选取。请勿查资料，凭感觉猜。')}</p>
        </Before>
        <AnchorRun onDone={(a) => finish(a, anchorIndex(full(a)).index)} />
      </div>
    );
  }
  const strong = res.index >= 0.15;
  return (
    <div className="space-y-4">
      <ResultCard
        id="anchor"
        value={res.index}
        onRedo={redo}
        headline={
          strong
            ? t3(`Khi được cho mốc cao, bạn đoán cao hơn hẳn so với khi được cho mốc thấp. Bạn đi khoảng ${p100(res.index, 0)} quãng đường từ mốc thấp tới mốc cao.`, `Given a high number you guessed clearly higher than when given a low one. You moved about ${p100(res.index, 0)} of the way from the low number to the high one.`, `看到高参考数时，你的估计明显高于看到低参考数时。你从低值向高值移动了约 ${p100(res.index, 0)} 的距离。`)
            : t3('Lần này ước lượng của bạn hầu như không chạy theo mốc cho sẵn.', 'This time your guesses hardly followed the given numbers.', '这次你的估计几乎没有跟随给定数字。')
        }
      >
        <div className="grid sm:grid-cols-2 gap-2 max-w-2xl">
          <Stat label={t3('Chỉ số neo', 'Anchoring index', '锚定指数')} value={fmtNum(res.index, 2)} hint={t3('0 là không bị kéo, 1 là đi theo mốc hoàn toàn', '0 is no pull, 1 follows the number fully', '0 表示不受牵引，1 表示完全跟随')} />
          <Stat label={t3('Khả năng chỉ là may rủi', 'Chance it is just luck', '纯属偶然的可能性')} value={p100(res.chance, 0)} hint={t3('chia lại mốc theo cả 70 cách và đếm', 'counted over all 70 ways to deal the numbers', '枚举全部 70 种分配方式得出')} />
        </div>
        <CompareTable
          head={[t3('Câu hỏi', 'Question', '问题'), t3('Mốc cho sẵn', 'Given number', '参考数'), t3('Bạn đoán', 'Your guess', '你的估计'), t3('Đáp án', 'Answer', '答案'), t3('Vị trí giữa hai mốc', 'Position between the two', '两参考数间的位置')]}
          rows={full(answers).map((a, i) => {
            const it = anchorItem(answers[i].id) as (typeof ANCHOR_ITEMS)[number];
            return [<span className="block whitespace-normal min-w-[9rem]">{tx(it.q)}</span>, `${a.isHigh ? '↑' : '↓'} ${fmtNum(a.isHigh ? a.high : a.low)}`, fmtNum(a.estimate), `${fmtNum(it.truth)} ${tx(it.unit)}`, p100(anchorPosition(a), 0)];
          })}
        />
      </ResultCard>
      <Explain title={t3('Vì sao một con số vô nghĩa vẫn kéo được bạn?', 'Why does a meaningless number still pull you?', '为什么毫无意义的数字也能牵动你？')}>
        <p>{t3('Khi không chắc, ta bắt đầu từ con số đang có rồi chỉnh dần, và thường dừng quá sớm. Giá gạch, giá chào nhà, mức lương đề nghị đầu tiên, đỉnh cũ của cổ phiếu đều hoạt động như vậy.', 'When unsure, we start from the number at hand and adjust, usually stopping too soon. Crossed-out prices, asking prices for homes, first salary offers and a stock’s old peak all work this way.', '不确定时，我们从手边的数字出发再调整，而且往往停得太早。划线价、房屋报价、首次薪资报价、股票的历史高点都是如此。')}</p>
        <Formula>{t3('Chỉ số neo = vị trí trung bình khi thấy mốc cao − vị trí trung bình khi thấy mốc thấp', 'Index = mean position with high numbers − mean position with low numbers', '锚定指数 = 高参考数时的平均位置 − 低参考数时的平均位置')}</Formula>
      </Explain>
      <Research>
        <p>{t3('Many Labs lặp lại thí nghiệm neo trên 6.344 người ở 36 nhóm. Cả bốn câu hỏi đều cho tác động lớn, d từ 1,2 đến 2,4, mạnh hơn cả nghiên cứu gốc.', 'Many Labs repeated the anchoring experiment with 6,344 people in 36 samples. All four questions showed a large effect, d from 1.2 to 2.4, stronger than in the original study.', 'Many Labs 在 36 个样本共 6,344 人中重复了锚定实验。四道题都显示出很大的效应，d 为 1.2 至 2.4，比原始研究更强。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.anchor} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const LOSS_TOTAL = LOSS_STAKES.length * LOSS_RANGE.steps;
const roundMoney = (v: number) => {
  const unit = 10 ** Math.max(3, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / unit) * unit;
};

const LossRun: React.FC<{ onDone: (b: Bisect[]) => void }> = ({ onDone }) => {
  const order = useMemo(() => {
    const r = rng(newSeed());
    // Trộn ba mức tiền trong từng vòng để khó đoán quy luật dò
    return Array.from({ length: LOSS_RANGE.steps }, () => shuffle(LOSS_STAKES.map((_, i) => i), r)).flat();
  }, []);
  const [b, setB] = useState<Bisect[]>(() => LOSS_STAKES.map(() => ({ lo: LOSS_RANGE.lo, hi: LOSS_RANGE.hi, step: 0 })));
  const [n, setN] = useState(0);
  const i = order[n];
  const loss = LOSS_STAKES[i];
  const gain = roundMoney(loss * midOf(b[i]));
  const pick = (accept: boolean) => {
    const nb = b.map((x, k) => (k === i ? bisectNext(x, accept) : x));
    if (n + 1 === order.length) onDone(nb);
    else {
      setB(nb);
      setN(n + 1);
    }
  };
  return (
    <Stage step={n + 1} total={LOSS_TOTAL} title={t3('Tung một đồng xu công bằng', 'One fair coin flip', '抛一次公平硬币')}>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3">
          <div className="text-xs font-semibold">{t3('Ngửa (50%): bạn được', 'Heads (50%): you win', '正面（50%）：你赢得')}</div>
          <div className="text-lg sm:text-2xl font-bold tabular-nums text-emerald-800 dark:text-emerald-300">+{money(gain)}</div>
        </div>
        <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3">
          <div className="text-xs font-semibold">{t3('Sấp (50%): bạn mất', 'Tails (50%): you lose', '反面（50%）：你失去')}</div>
          <div className="text-lg sm:text-2xl font-bold tabular-nums text-red-800 dark:text-red-300">−{money(loss)}</div>
        </div>
      </div>
      <p className="text-sm">{t3('Nếu là tiền thật của bạn và chỉ chơi một lần, bạn có nhận không?', 'If this were your own real money and you could play only once, would you accept?', '如果是你自己的真钱，且只玩一次，你接受吗？')}</p>
      <div className="grid grid-cols-2 gap-2">
        <Option onClick={() => pick(true)} title={t3('Nhận', 'Accept', '接受')} />
        <Option onClick={() => pick(false)} title={t3('Từ chối', 'Refuse', '拒绝')} />
      </div>
    </Stage>
  );
};

const HORIZONS: { years: number; label: () => string }[] = [
  { years: 1 / 250, label: () => t3('mỗi ngày', 'every day', '每天') },
  { years: 1 / 52, label: () => t3('mỗi tuần', 'every week', '每周') },
  { years: 1 / 12, label: () => t3('mỗi tháng', 'every month', '每月') },
  { years: 1 / 4, label: () => t3('mỗi quý', 'every quarter', '每季') },
  { years: 1, label: () => t3('mỗi năm', 'every year', '每年') },
  { years: 5, label: () => t3('5 năm một lần', 'every 5 years', '每 5 年') },
];
const span = (y: number): string => {
  if (y < 1 / 52) return t3(`${fmtNum(Math.max(1, y * 365), 0)} ngày`, `${fmtNum(Math.max(1, y * 365), 0)} days`, `${fmtNum(Math.max(1, y * 365), 0)} 天`);
  if (y < 1) return t3(`${fmtNum(y * 12, 1)} tháng`, `${fmtNum(y * 12, 1)} months`, `${fmtNum(y * 12, 1)} 个月`);
  return t3(`${fmtNum(y, 1)} năm`, `${fmtNum(y, 1)} years`, `${fmtNum(y, 1)} 年`);
};

export const LossLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<Bisect[]>('loss', (v) => isArr(v, LOSS_STAKES.length) && v.every((x) => isNum((x as Bisect).lo) && isNum((x as Bisect).hi)));
  const [mu, setMu] = useState(10);
  const [sigma, setSigma] = useState(20);
  const lambdas = answers?.map(midOf) ?? [];
  const lambda = median(lambdas);
  const wait = answers ? patienceNeeded(mu / 100, sigma / 100, lambda) : null;
  useEffect(() => {
    if (answers) onSummary(`Loss-aversion test with 50/50 gambles. Lambda at stakes 200k, 2M and 20M VND: ${lambdas.map((x) => x.toFixed(2)).join(', ')}; median ${lambda.toFixed(2)}. With assumed return ${mu}% and volatility ${sigma}% a year, the portfolio only feels worthwhile if checked every ${wait === null ? 'more than 60' : wait.toFixed(2)} years or less often.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, mu, sigma, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('Bạn sẽ thấy 15 lần tung đồng xu. Mỗi lần, chọn nhận hoặc từ chối như thể đó là tiền của chính bạn. Không có đáp án đúng sai.', 'You will see 15 coin flips. Each time, accept or refuse as if it were your own money. There are no right answers.', '你会看到 15 次抛硬币。每次请像用自己的钱一样选择接受或拒绝。没有对错之分。')}</p>
        </Before>
        <LossRun onDone={(b) => finish(b, median(b.map(midOf)))} />
      </div>
    );
  }
  const anyCensored = answers.some((b) => censored(b, LOSS_RANGE.lo, LOSS_RANGE.hi));
  return (
    <div className="space-y-4">
      <ResultCard
        id="loss"
        value={lambda}
        onRedo={redo}
        headline={
          lambda >= 1.3
            ? t3(`Để chịu rủi ro mất 1 đồng, bạn cần cơ hội được khoảng ${fmtNum(lambda, 1)} đồng. Với bạn, mất nặng hơn được.`, `To risk losing 1 dong you need the chance of winning about ${fmtNum(lambda, 1)}. For you, losses weigh more than gains.`, `为了承担损失 1 块的风险，你需要约 ${fmtNum(lambda, 1)} 块的盈利机会。对你来说，损失比收益更重。`)
            : t3('Bạn cân lời và lỗ gần như ngang nhau trong các lần tung này.', 'You weighed gains and losses almost equally in these flips.', '在这些抛硬币中，你对得与失的权衡几乎相等。')
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {LOSS_STAKES.map((s, i) => {
            const c = censored(answers[i], LOSS_RANGE.lo, LOSS_RANGE.hi);
            return <Stat key={s} label={t3(`Khi có thể mất ${money(s)}`, `When ${money(s)} is at risk`, `可能损失 ${money(s)} 时`)} value={`λ ${c === 'high' ? '>' : c === 'low' ? '<' : '≈'} ${fmtNum(c === 'high' ? answers[i].lo : c === 'low' ? answers[i].hi : lambdas[i], 1)}`} />;
          })}
        </div>
        {anyCensored && <Assumption>{t3('Dấu > hoặc < nghĩa là bạn luôn từ chối hoặc luôn nhận ở mức tiền đó, nên điểm đổi ý nằm ngoài khoảng đo.', 'A > or < sign means you always refused or always accepted at that stake, so your switching point lies outside the range measured.', '> 或 < 表示你在该金额下始终拒绝或始终接受，转折点超出测量范围。')}</Assumption>}
        <Assumption>{t3('λ là mức lời tối thiểu chia cho mức lỗ ở lần tung 50/50, giả định giá trị cảm nhận tăng đều theo số tiền. Kết quả tổng là trung vị của ba mức.', 'λ is the smallest acceptable gain divided by the loss in a 50/50 flip, assuming felt value rises in proportion to the amount. The overall result is the median of the three stakes.', 'λ 为 50/50 抛硬币中可接受的最低收益除以损失，假设感受价值与金额成正比。总结果取三档的中位数。')}</Assumption>
      </ResultCard>
      <SectionCard title={t3('Với mức sợ này, bao lâu nên mở bảng giá một lần?', 'With this level of fear, how often should you check prices?', '以这种恐惧程度，多久看一次行情合适？')} icon={<LineIcon className={`w-5 h-5 ${ACCENT}`} />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Lợi suất bình quân mỗi năm', 'Average yearly return', '年均收益率')} value={mu} min={1} max={20} step={0.5} onChange={setMu} display={`${fmtNum(mu, 1)}%`} />
          <Slider label={t3('Độ dao động mỗi năm', 'Yearly volatility', '年波动率')} value={sigma} min={5} max={60} onChange={setSigma} display={`${sigma}%`} />
        </div>
        <CompareTable
          head={[t3('Bạn xem', 'You look', '查看频率'), t3('Khả năng thấy lỗ', 'Chance of seeing a loss', '看到亏损的概率'), t3('Lời kỳ vọng / lỗ kỳ vọng', 'Expected gain / expected loss', '期望收益 / 期望损失'), t3('Cảm giác của bạn', 'How it feels to you', '你的感受')]}
          rows={HORIZONS.map((h) => {
            const p = peek(mu / 100, sigma / 100, h.years);
            return [h.label(), p100(p.lossProb, 0), p.ratio > 99 ? '> 99' : fmtNum(p.ratio, 2), p.ratio >= lambda ? <span className="text-emerald-700 dark:text-emerald-400 font-bold">{t3('đáng giữ', 'worth holding', '值得持有')}</span> : <span className="text-red-700 dark:text-red-400 font-bold">{t3('muốn bán', 'want to sell', '想卖出')}</span>];
          })}
        />
        <Note tone="info">
          {wait === null
            ? t3('Với các giả định này, khoản đầu tư chưa đủ hấp dẫn cho mức sợ của bạn dù xem thưa đến đâu trong 60 năm.', 'Under these assumptions the investment does not make up for your fear of loss at any interval up to 60 years.', '在这些假设下，无论 60 年内多久查看一次，这笔投资都不足以抵消你的损失厌恶。')
            : wait < 1 / 250
              ? t3('Với mức sợ này, xem mỗi ngày cũng chưa làm bạn muốn bán.', 'At this level, even daily checking would not make you want to sell.', '以这种程度，即使每天查看也不会让你想卖。')
              : t3(`Cùng một khoản đầu tư, bạn chỉ thấy đáng giữ nếu xem cách nhau ít nhất khoảng ${span(wait)}.`, `The same investment only feels worth holding if you look no more often than about every ${span(wait)}.`, `同一笔投资，只有至少间隔约 ${span(wait)} 查看一次，你才会觉得值得持有。`)}
        </Note>
        <Assumption>{t3('10% và 20% là giả định để minh họa, không phải dự báo. Mô hình coi lợi suất có phân phối chuẩn.', 'The 10% and 20% are illustrative assumptions, not forecasts. The model treats returns as normally distributed.', '10% 与 20% 为示例假设，并非预测。模型假设收益服从正态分布。')}</Assumption>
        <TryIt>{t3('Tăng độ dao động lên 40%. Khoảng cách xem giá cần thiết dài ra bao nhiêu?', 'Raise volatility to 40%. How much longer must you wait between looks?', '把波动率调到 40%。所需的查看间隔会延长多少？')}</TryIt>
      </SectionCard>
      <Research>
        <p>{t3(`Tổng hợp ${fmtNum(BH_FACTS.lambda.estimates)} ước lượng từ ${BH_FACTS.lambda.papers} bài báo cho hệ số bình quân từ 1,8 đến 2,1: mất 1 đồng nặng bằng được khoảng 2 đồng. Các ước lượng riêng lẻ khác nhau nhiều.`, `A review of ${fmtNum(BH_FACTS.lambda.estimates)} estimates from ${BH_FACTS.lambda.papers} articles puts the average between 1.8 and 2.1: losing 1 weighs about as much as gaining 2. Individual estimates vary a lot.`, `对 ${BH_FACTS.lambda.papers} 篇论文中 ${fmtNum(BH_FACTS.lambda.estimates)} 个估计值的汇总显示，平均值在 1.8 至 2.1 之间：失去 1 的分量约等于得到 2。各项估计差异较大。`)}</p>
        <p>{t3('Benartzi và Thaler gọi việc vừa sợ mất vừa xem giá quá dày là "sợ mất mát thiển cận", một cách giải thích vì sao nhiều người né cổ phiếu dài hạn.', 'Benartzi and Thaler call the mix of loss aversion and frequent checking “myopic loss aversion”, one explanation of why many people avoid stocks even for the long run.', 'Benartzi 与 Thaler 把损失厌恶加上频繁查看称为“短视损失厌恶”，这是许多人长期回避股票的一种解释。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.loss} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

const FRAME_IDS: FrameId[] = ['sureGain', 'smallGain', 'sureLoss', 'smallLoss', 'lotto', 'insure', 'save', 'lose'];
const frameText = (id: FrameId): { q: string; safe: string; risky: string } => {
  const pick = t3('Bạn chọn phương án nào?', 'Which do you choose?', '你选哪一个？');
  const all: Record<FrameId, [string, string]> = {
    sureGain: [t3('Chắc chắn được 3 triệu', 'Win 3 million for sure', '必定得到 300 万'), t3('80% được 4 triệu, 20% không được gì', '80% to win 4 million, 20% to win nothing', '80% 得 400 万，20% 什么也没有')],
    smallGain: [t3('25% được 3 triệu, 75% không được gì', '25% to win 3 million, 75% to win nothing', '25% 得 300 万，75% 什么也没有'), t3('20% được 4 triệu, 80% không được gì', '20% to win 4 million, 80% to win nothing', '20% 得 400 万，80% 什么也没有')],
    sureLoss: [t3('Chắc chắn mất 3 triệu', 'Lose 3 million for sure', '必定失去 300 万'), t3('80% mất 4 triệu, 20% không mất gì', '80% to lose 4 million, 20% to lose nothing', '80% 失去 400 万，20% 没有损失')],
    smallLoss: [t3('25% mất 3 triệu, 75% không mất gì', '25% to lose 3 million, 75% to lose nothing', '25% 失去 300 万，75% 没有损失'), t3('20% mất 4 triệu, 80% không mất gì', '20% to lose 4 million, 80% to lose nothing', '20% 失去 400 万，80% 没有损失')],
    lotto: [t3('Chắc chắn được 5 nghìn', 'Win 5 thousand for sure', '必定得到 5 千'), t3('1 phần nghìn cơ hội được 5 triệu', 'A 1-in-1,000 chance to win 5 million', '千分之一的机会得 500 万')],
    insure: [t3('Chắc chắn mất 5 nghìn', 'Lose 5 thousand for sure', '必定失去 5 千'), t3('1 phần nghìn khả năng mất 5 triệu', 'A 1-in-1,000 chance to lose 5 million', '千分之一的可能失去 500 万')],
    save: [t3('Phương án A: giữ được 200 triệu', 'Plan A: 200 million is saved', '方案 A：保住 2 亿'), t3('Phương án B: 1/3 khả năng giữ được cả 600 triệu, 2/3 không giữ được đồng nào', 'Plan B: 1/3 chance all 600 million is saved, 2/3 chance nothing is saved', '方案 B：1/3 的可能保住全部 6 亿，2/3 的可能一分也保不住')],
    lose: [t3('Phương án A: mất 400 triệu', 'Plan A: 400 million is lost', '方案 A：损失 4 亿'), t3('Phương án B: 1/3 khả năng không mất đồng nào, 2/3 mất cả 600 triệu', 'Plan B: 1/3 chance nothing is lost, 2/3 chance all 600 million is lost', '方案 B：1/3 的可能毫无损失，2/3 的可能损失全部 6 亿')],
  };
  const q =
    id === 'save'
      ? t3('Quỹ của trường có 600 triệu nằm trong một khoản đầu tư đang gặp sự cố. Bạn chọn cách xử lý nào?', 'A school fund has 600 million in an investment that has run into trouble. Which plan do you choose?', '学校基金有 6 亿越南盾投在一个出问题的项目里。你选哪种处理方案？')
      : id === 'lose'
        ? t3('Công ty có 600 triệu tiền hàng kẹt ở một đối tác sắp phá sản. Bạn chọn cách xử lý nào?', 'A company has 600 million in goods stuck with a partner close to bankruptcy. Which plan do you choose?', '公司有 6 亿越南盾的货款卡在一家濒临破产的合作方。你选哪种处理方案？')
        : pick;
  return { q, safe: all[id][0], risky: all[id][1] };
};
const frameShort = (id: FrameId): string => {
  const f = frameText(id);
  return `${f.safe} / ${f.risky}`;
};

const FrameRun: React.FC<{ onDone: (p: FramePicks) => void }> = ({ onDone }) => {
  const order = useMemo(() => {
    const r = rng(newSeed());
    // Mỗi cặp cần so sánh được tách ra hai nửa
    const pairs: [FrameId, FrameId][] = [['sureGain', 'smallGain'], ['sureLoss', 'smallLoss'], ['lotto', 'insure'], ['save', 'lose']];
    const mixed = shuffle(pairs, r).map((p) => shuffle(p, r));
    return [...mixed.map((p) => p[0]), ...mixed.map((p) => p[1])].map((id) => ({ id, swap: r() < 0.5 }));
  }, []);
  const [picks, setPicks] = useState<Partial<FramePicks>>({});
  const n = Object.keys(picks).length;
  const cur = order[n];
  if (!cur) return null;
  const f = frameText(cur.id);
  const choose = (p: FramePick) => {
    const next = { ...picks, [cur.id]: p };
    if (n + 1 === order.length) onDone(next as FramePicks);
    else setPicks(next);
  };
  const opts: FramePick[] = cur.swap ? ['risky', 'safe'] : ['safe', 'risky'];
  return (
    <Stage step={n + 1} total={order.length} title={f.q}>
      <div className="grid sm:grid-cols-2 gap-2">
        {opts.map((o) => (
          <Option key={`${cur.id}-${o}`} onClick={() => choose(o)} title={f[o]} />
        ))}
      </div>
    </Stage>
  );
};

export const FrameLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<FramePicks>('frame', (v) => FRAME_IDS.every((k) => ['safe', 'risky'].includes((v as FramePicks)[k])));
  const [prize, setPrize] = useState(2000);
  const [odds, setOdds] = useState(6);
  const [price, setPrice] = useState(10);
  useEffect(() => {
    if (answers) onSummary(`Prospect-theory choices (safe/risky): ${FRAME_IDS.map((k) => `${k}=${answers[k]}`).join(', ')}. Patterns shown: ${JSON.stringify(framePatterns(answers))}.`);
  }, [answers, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('8 lựa chọn, mỗi lần hai phương án. Chọn theo ý thích thật, đừng cố tính toán. Số tiền tính bằng đồng Việt Nam.', '8 choices, two options each. Pick what you truly prefer; do not try to calculate. Amounts are in Vietnamese dong.', '8 个选择，每次两个选项。按真实偏好选，不必计算。金额单位为越南盾。')}</p>
        </Before>
        <FrameRun onDone={(p) => finish(p, frameCount(p))} />
      </div>
    );
  }
  const pt = framePatterns(answers);
  const rows: { on: boolean; name: string; body: string }[] = [
    { on: pt.certainty, name: t3('Trả giá cao cho sự chắc chắn', 'Paying extra for certainty', '为确定性多付代价'), body: t3('Câu 25% và 20% chỉ là câu 100% và 80% nhân với một phần tư. Lựa chọn nhất quán thì hai câu phải giống nhau.', 'The 25% and 20% question is the 100% and 80% one with both odds cut to a quarter. Consistent choices would match.', '25% 对 20% 只是 100% 对 80% 乘以四分之一。若前后一致，两题答案应相同。') },
    { on: pt.framing, name: t3('Đổi ý vì cách diễn đạt', 'Changing your mind with the wording', '因表述而改变主意'), body: t3('"Giữ được 200 trong 600" và "mất 400 trong 600" là cùng một kết cục.', '“Keep 200 of 600” and “lose 400 of 600” are the same outcome.', '“600 中保住 200”与“600 中损失 400”是同一结果。') },
    { on: pt.reflection, name: t3('Lời thì giữ chắc, lỗ thì liều', 'Safe with gains, bold with losses', '盈利求稳，亏损冒险'), body: t3('Đây là khuynh hướng thường gặp. Nó giải thích vì sao người đang thua dễ đánh gỡ.', 'This is a common tendency, not an error. It explains why people who are behind take bigger gambles.', '这是常见倾向，并非错误。它解释了为什么输家容易孤注一掷。') },
    { on: pt.lottoInsure, name: t3('Vừa mua vé số vừa mua bảo hiểm', 'Buying both the lottery and insurance', '既买彩票又买保险'), body: t3('Xác suất rất nhỏ được cảm nhận lớn hơn thực tế, cả khi hy vọng lẫn khi lo sợ.', 'Very small chances feel larger than they are, in hope and in fear alike.', '极小的概率在希望与恐惧中都被放大。') },
  ];
  const count = rows.filter((r) => r.on).length;
  const p = 10 ** -odds;
  const ev = prize * 1e6 * p;
  const felt = certaintyEquivalent(prize * 1e6, p);
  return (
    <div className="space-y-4">
      <ResultCard
        id="frame"
        value={count}
        onRedo={redo}
        headline={t3(`Bạn thể hiện ${count} trong 4 khuynh hướng mà lý thuyết triển vọng mô tả.`, `You showed ${count} of the 4 patterns described by prospect theory.`, `你表现出前景理论所描述的 4 种倾向中的 ${count} 种。`)}
      >
        <ul className="grid md:grid-cols-2 gap-2">
          {rows.map((r) => (
            <li key={r.name} className={`rounded-xl border p-3 text-sm space-y-1 ${r.on ? 'border-fuchsia-300 dark:border-fuchsia-800 bg-fuchsia-50 dark:bg-fuchsia-950/30' : 'border-paper-300 dark:border-ink-700'}`}>
              <p className="font-bold">{r.name}: {r.on ? t3('có', 'yes', '有') : t3('không', 'no', '无')}</p>
              <p className="text-ink-700 dark:text-ink-300">{r.body}</p>
            </li>
          ))}
        </ul>
        <CompareTable
          head={[t3('Phương án an toàn / mạo hiểm', 'Safer / riskier option', '稳妥 / 冒险选项'), t3('Bạn chọn', 'You chose', '你的选择'), t3('Người chọn an toàn, nghiên cứu gốc', 'Chose safer, original study', '原始研究中选稳妥的比例')]}
          rows={FRAME_IDS.map((id) => [<span className="whitespace-normal block min-w-[14rem]">{frameShort(id)}</span>, answers[id] === 'safe' ? t3('an toàn', 'safer', '稳妥') : t3('mạo hiểm', 'riskier', '冒险'), `${BH_FACTS.safeShare[id]}%`])}
        />
      </ResultCard>
      <SectionCard title={t3('Vì sao vé số lỗ mà vẫn hấp dẫn?', 'Why is a losing lottery ticket still tempting?', '为什么亏本的彩票仍然诱人？')} icon={<Ticket className={`w-5 h-5 ${ACCENT}`} />}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={t3('Giải thưởng', 'Prize', '奖金')} value={prize} min={10} max={10000} step={10} onChange={setPrize} display={money(prize * 1e6)} />
          <Slider label={t3('Cơ hội trúng', 'Chance of winning', '中奖概率')} value={odds} min={2} max={8} onChange={setOdds} display={`1/${fmtNum(10 ** odds)}`} />
          <Slider label={t3('Giá vé', 'Ticket price', '票价')} value={price} min={1} max={200} onChange={setPrice} display={money(price * 1e3)} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Giá trị kỳ vọng của giải', 'Expected value of the prize', '奖金期望值')} value={money(ev)} tone={ev >= price * 1e3 ? 'good' : 'bad'} hint={t3('bình quân mỗi vé nếu mua rất nhiều', 'average per ticket over many tickets', '大量购买时每张平均值')} />
          <Stat label={t3('Giá trị cảm nhận', 'Felt value', '感受价值')} value={money(felt)} hint={t3('theo tham số Tversky–Kahneman 1992', 'using Tversky–Kahneman 1992 parameters', '采用 Tversky–Kahneman 1992 参数')} />
          <Stat label={t3('Cơ hội được cảm nhận như', 'The chance feels like', '概率感觉像是')} value={p100(weight(p, TK92.gammaGain), 2)} hint={`${t3('thực tế', 'actual', '实际')} ${p100(p, 6)}`} />
        </div>
        <Note tone={felt > price * 1e3 && ev < price * 1e3 ? 'warn' : 'info'}>
          {felt > price * 1e3 && ev < price * 1e3
            ? t3('Vé này lỗ về kỳ vọng nhưng vẫn thấy đáng mua, vì cơ hội rất nhỏ bị phóng đại.', 'This ticket loses money on average yet feels worth buying, because a tiny chance is magnified.', '这张票平均亏钱，却让人觉得值得买，因为极小的概率被放大了。')
            : ev >= price * 1e3
              ? t3('Với các con số này, vé có lời về kỳ vọng. Vé số ngoài đời không như vậy.', 'With these numbers the ticket makes money on average. Real lotteries do not.', '按这些数字，彩票平均是赚钱的。现实彩票并非如此。')
              : t3('Ở mức này cả kỳ vọng lẫn cảm nhận đều thấp hơn giá vé.', 'Here both the expected and the felt value are below the price.', '此时期望值与感受价值都低于票价。')}
        </Note>
        <Assumption>{t3('Chỉ tính một giải duy nhất, bỏ qua các giải nhỏ và thuế.', 'Counts one prize only; smaller prizes and tax are ignored.', '只计一个奖项，忽略小奖与税。')}</Assumption>
      </SectionCard>
      <Research>
        <p>{t3(`Năm 2020, ${fmtNum(BH_FACTS.prospect.people)} người ở ${BH_FACTS.prospect.countries} nước làm lại các câu hỏi gốc năm 1979. Kết quả lặp lại ở ${BH_FACTS.prospect.items}% số câu, tuy tác động có yếu hơn.`, `In 2020, ${fmtNum(BH_FACTS.prospect.people)} people in ${BH_FACTS.prospect.countries} countries answered the original 1979 questions again. The results replicated for ${BH_FACTS.prospect.items}% of items, with somewhat weaker effects.`, `2020 年，${BH_FACTS.prospect.countries} 个国家的 ${fmtNum(BH_FACTS.prospect.people)} 人重新回答了 1979 年的原题。${BH_FACTS.prospect.items}% 的题目得到重复，但效应有所减弱。`)}</p>
        <p>{t3('Tỷ lệ trong bảng lấy từ Kahneman và Tversky (1979, 1981). Số tiền và bối cảnh ở đây đã đổi sang Việt Nam nên chỉ so sánh tương đối.', 'Shares in the table come from Kahneman and Tversky (1979, 1981). Amounts and settings here were adapted to Vietnam, so compare loosely.', '表中比例取自 Kahneman 与 Tversky（1979、1981）。金额与情境已改为越南版本，仅供大致比较。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.frame} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4 ─────────────── */

interface OverRaw {
  id: string;
  lo: number;
  hi: number;
}
const interval = (id: string) => INTERVAL_ITEMS.find((x) => x.id === id);
const scored = (a: OverRaw[]) =>
  a.map((x) => {
    const it = interval(x.id) as (typeof INTERVAL_ITEMS)[number];
    return { it, ...x, hit: isHit({ lo: x.lo, hi: x.hi, truth: it.truth, tol: it.tol }) };
  });

const OverRun: React.FC<{ onDone: (a: OverRaw[]) => void }> = ({ onDone }) => {
  const order = useMemo(() => shuffle(INTERVAL_ITEMS, rng(newSeed())), []);
  const [out, setOut] = useState<OverRaw[]>([]);
  const [lo, setLo] = useState('');
  const [hi, setHi] = useState('');
  const it = order[out.length];
  if (!it) return null;
  const a = parseNum(lo);
  const b = parseNum(hi);
  const ok = Number.isFinite(a) && Number.isFinite(b) && a <= b;
  const next = () => {
    if (!ok) return;
    const list = [...out, { id: it.id, lo: a, hi: b }];
    setLo('');
    setHi('');
    if (list.length === order.length) onDone(list);
    else setOut(list);
  };
  return (
    <Stage step={out.length + 1} total={order.length} title={tx(it.q)}>
      <p className="text-sm">{t3('Đưa ra một khoảng mà bạn chắc 90% là chứa đáp án.', 'Give a range you are 90% sure contains the answer.', '给出一个你有 90% 把握包含答案的区间。')}</p>
      <form
        key={it.id}
        className="space-y-2 max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm font-semibold space-y-1">
            <span>{t3('Thấp nhất', 'Lowest', '最低')} ({tx(it.unit)})</span>
            <input autoFocus type="text" inputMode="decimal" value={lo} onChange={(e) => setLo(e.target.value)} className={inputCls} />
          </label>
          <label className="text-sm font-semibold space-y-1">
            <span>{t3('Cao nhất', 'Highest', '最高')} ({tx(it.unit)})</span>
            <input type="text" inputMode="decimal" value={hi} onChange={(e) => setHi(e.target.value)} className={inputCls} />
          </label>
        </div>
        {lo && hi && !ok && <p className="text-xs text-red-700 dark:text-red-400">{t3('Nhập hai số, số thấp không lớn hơn số cao.', 'Enter two numbers, with the lowest not above the highest.', '请输入两个数字，最低值不得高于最高值。')}</p>}
        <button type="submit" disabled={!ok} className={btnPrimary}>{out.length + 1 === order.length ? t3('Xem kết quả', 'See my result', '查看结果') : t3('Câu tiếp', 'Next', '下一题')}</button>
      </form>
    </Stage>
  );
};

export const OverLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<OverRaw[]>('over', (v) => isArr(v, INTERVAL_ITEMS.length) && v.every((x) => interval((x as OverRaw).id) && isNum((x as OverRaw).lo) && isNum((x as OverRaw).hi)));
  const [gross, setGross] = useState(10);
  const [turns, setTurns] = useState(6);
  const [cost, setCost] = useState(0.5);
  const list = answers ? scored(answers) : [];
  const hits = list.filter((x) => x.hit).length;
  const chance = binomAtMost(hits, INTERVAL_ITEMS.length, 0.9);
  const at = (n: number, y: number) => churn(100e6, gross / 100, n, cost / 100, y);
  useEffect(() => {
    if (answers) onSummary(`Calibration test: ${hits} of 10 ranges stated with 90% confidence contained the truth (9 expected). Trading-cost calculator: gross return ${gross}%/year, ${turns} full round trips a year at ${cost}% each; 100M VND after 10 years becomes ${Math.round(at(turns, 10))} versus ${Math.round(at(0, 10))} with no trading.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, hits, gross, turns, cost, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('10 câu hỏi. Với mỗi câu, ghi mức thấp nhất và cao nhất sao cho bạn chắc 90% đáp án nằm trong khoảng đó. Không biết rõ thì ghi khoảng rộng hơn. Đừng tra cứu.', '10 questions. For each, give a lowest and highest value so that you are 90% sure the answer lies between them. If you know little, make the range wider. Do not look anything up.', '共 10 题。每题写出最低值与最高值，使你有 90% 的把握答案落在其中。不太了解就把区间放宽。请勿查资料。')}</p>
        </Before>
        <OverRun onDone={(a) => finish(a, scored(a).filter((x) => x.hit).length)} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <ResultCard
        id="over"
        value={hits}
        onRedo={redo}
        headline={
          hits >= 8
            ? t3(`Bạn trúng ${hits} trong 10 khoảng, sát mức 9 của người đánh giá đúng sự chắc chắn của mình.`, `You hit ${hits} of 10 ranges, close to the 9 expected from someone who judges their certainty well.`, `10 个区间你命中 ${hits} 个，接近校准良好者应有的 9 个。`)
            : t3(`Bạn nói chắc 90% nhưng chỉ trúng ${hits} trong 10. Các khoảng của bạn hẹp hơn mức hiểu biết thật.`, `You said 90% sure but hit only ${hits} of 10. Your ranges were narrower than your knowledge justified.`, `你说有 90% 把握，但 10 个只命中 ${hits} 个。你的区间比实际知识所支持的更窄。`)
        }
      >
        <div className="grid sm:grid-cols-2 gap-2 max-w-2xl">
          <Stat label={t3('Mức chắc chắn thật', 'Actual certainty', '实际把握')} value={p100(hits / 10, 0)} hint={t3('bạn nói là 90%', 'you said 90%', '你说的是 90%')} />
          <Stat label={t3('Khả năng chỉ do xui', 'Chance it was just bad luck', '仅因运气差的可能性')} value={chance < 0.001 ? `< ${p100(0.001, 1)}` : p100(chance, 1)} hint={t3('nếu mỗi khoảng thật sự đúng 90%', 'if each range really were 90% sure', '若每个区间确有 90% 把握')} />
        </div>
        <CompareTable
          head={[t3('Câu hỏi', 'Question', '问题'), t3('Khoảng của bạn', 'Your range', '你的区间'), t3('Đáp án', 'Answer', '答案'), '']}
          rows={list.map((x) => {
            const f = (v: number) => (x.it.year ? String(v) : fmtNum(v));
            return [tx(x.it.q), `${f(x.lo)} – ${f(x.hi)}`, `${f(x.it.truth)}${x.it.year ? '' : ` ${tx(x.it.unit)}`}`, x.hit ? <span className="text-emerald-700 dark:text-emerald-400 font-bold">✓ {t3('trúng', 'hit', '命中')}</span> : <span className="text-red-700 dark:text-red-400 font-bold">✗ {t3('trượt', 'miss', '未中')}</span>];
          })}
        />
      </ResultCard>
      <SectionCard title={t3('Tự tin quá mức tốn bao nhiêu khi đầu tư?', 'What does overconfidence cost an investor?', '过度自信会让投资者付出多少？')} icon={<Repeat className={`w-5 h-5 ${ACCENT}`} />}>
        <p className="text-sm max-w-3xl">{t3('Người tin mình đoán giỏi thì mua bán nhiều. Mỗi vòng mua rồi bán đều mất phí môi giới, thuế bán và chênh lệch giá, dù đoán đúng hay sai.', 'People who trust their own forecasts trade more. Every round trip costs commission, sales tax and the price spread, whether the forecast is right or wrong.', '自认预测准确的人交易更频繁。每次买进再卖出，无论对错，都要付出佣金、卖出税与买卖价差。')}</p>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={t3('Lợi suất trước phí mỗi năm', 'Yearly return before costs', '费用前年收益率')} value={gross} min={0} max={25} step={0.5} onChange={setGross} display={`${fmtNum(gross, 1)}%`} />
          <Slider label={t3('Số lần thay toàn bộ danh mục mỗi năm', 'Full portfolio changes a year', '每年整体换仓次数')} value={turns} min={0} max={50} onChange={setTurns} display={fmtNum(turns)} />
          <Slider label={t3('Chi phí một vòng mua bán', 'Cost of one round trip', '一次买卖的成本')} value={cost} min={0.1} max={2} step={0.05} onChange={setCost} display={`${fmtNum(cost, 2)}%`} hint={t3('giả định, hãy thay bằng phí của bạn', 'assumed, use your own', '假设值，请换成你的费率')} />
        </div>
        <LineChart
          series={[
            { points: Array.from({ length: 11 }, (_, y) => [y, at(0, y) / 1e6] as [number, number]), color: C.green, label: t3('Mua rồi để yên', 'Buy and leave', '买入不动') },
            { points: Array.from({ length: 11 }, (_, y) => [y, at(turns, y) / 1e6] as [number, number]), color: C.red, label: t3(`Thay danh mục ${turns} lần mỗi năm`, `Replace it ${turns} times a year`, `每年换仓 ${turns} 次`) },
          ]}
          xFmt={(v) => t3(`năm ${fmtNum(v, 1)}`, `year ${fmtNum(v, 1)}`, `第 ${fmtNum(v, 1)} 年`)}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={t3('Giá trị 100 triệu đồng sau 10 năm, đơn vị triệu đồng', 'Value of 100 million dong over 10 years, in millions', '1 亿越南盾 10 年的价值，单位百万')}
        />
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('100 triệu sau 10 năm, để yên', '100 million after 10 years, untouched', '1 亿 10 年后，不动')} value={money(at(0, 10))} />
          <Stat label={t3('Sau khi mua bán liên tục', 'After constant trading', '频繁买卖后')} value={money(at(turns, 10))} tone={turns ? 'bad' : 'default'} />
          <Stat label={t3('Phí giao dịch lấy mất', 'Taken by trading costs', '被交易成本吃掉')} value={money(at(0, 10) - at(turns, 10))} tone={turns ? 'bad' : 'default'} />
        </div>
      </SectionCard>
      <Research>
        <p>{t3('Theo Soll và Klayman, khoảng được nói là chắc 80% chỉ chứa đáp án 48% số lần. Khoảng "chắc 90%" trong nhiều nghiên cứu cũng trúng dưới một nửa.', 'In Soll and Klayman’s study, ranges stated as 80% sure contained the answer only 48% of the time. “90% sure” ranges typically hit less than half the time too.', 'Soll 与 Klayman 发现，自称 80% 把握的区间仅有 48% 包含答案。“90% 把握”的区间在许多研究中命中率也不到一半。')}</p>
        <p>{t3(`Barber và Odean theo dõi hơn ${fmtNum(BH_FACTS.churn.households)} hộ ở Mỹ từ 2/1991 đến 12/1996: nhóm 20% giao dịch nhiều nhất lãi ${fmtNum(BH_FACTS.churn.active, 1)}% mỗi năm sau phí, hộ bình quân lãi ${fmtNum(BH_FACTS.churn.average, 1)}%, còn thị trường ${fmtNum(BH_FACTS.churn.market, 1)}%.`, `Barber and Odean followed over ${fmtNum(BH_FACTS.churn.households)} US households from February 1991 to December 1996: the most active 20% earned ${fmtNum(BH_FACTS.churn.active, 1)}% a year after costs, the average household ${fmtNum(BH_FACTS.churn.average, 1)}% and the market ${fmtNum(BH_FACTS.churn.market, 1)}%.`, `Barber 与 Odean 在 1991 年 2 月至 1996 年 12 月跟踪了 ${fmtNum(BH_FACTS.churn.households)} 多个美国家庭：交易最频繁的 20% 扣费后年收益 ${fmtNum(BH_FACTS.churn.active, 1)}%，普通家庭 ${fmtNum(BH_FACTS.churn.average, 1)}%，市场 ${fmtNum(BH_FACTS.churn.market, 1)}%。`)}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.over} onPass={onPass} done={done} />
    </div>
  );
};

