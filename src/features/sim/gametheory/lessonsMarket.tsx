/** Bài 3–5: chiến tranh giá, đoán 2/3 trung bình, tối hậu thư và mặc cả. */
import React, { useEffect, useMemo, useState } from 'react';
import { HandCoins, RotateCcw, Scale, Store, Target, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { GT_QUIZZES } from './gtContent.ts';
import { GUESS_STUDIES, T, type Tri } from './gtData.ts';
import {
  acceptProbability, backwardInduction, bestOffer, bestPrice, crowdGuesses, DEFAULT_MARKET, demand, guessResult, levelOf, minAcceptable, parseEntries, priceBenchmarks, priceProfit, PRICE_MAX, PRICE_MIN, rivalPrice, RIVAL_IDS, rng, rubinstein, type RivalId,
} from './gtModels.ts';
import { btnGhost, btnPrimary, C, CompareTable, DotStrip, Explain, fmtNum, Formula, type LessonProps, LineChart, ModeSeg, newSeed, Note, p1, p2, PairTurns, Panel, type PlayMode, SectionCard, Seg, Slider, Stat, t3, textareaCls, TriQuiz, TryIt, you } from './gtUi.tsx';

/* ─────────────── Bài 3 ─────────────── */

const WEEKS = 10;
const RIVALS: Record<RivalId, { name: Tri; how: Tri }> = {
  match: { name: T('Bắt chước', 'Copycat', '跟价者'), how: T('Mở đầu giá cao, sau đó đặt đúng giá bạn đặt tuần trước.', 'Opens high, then charges whatever you charged last week.', '开局高价，之后照搬你上周的价格。') },
  undercut: { name: T('Phá giá', 'Undercutter', '压价者'), how: T('Luôn thấp hơn giá tuần trước của bạn 3 nghìn.', 'Always 3 thousand below your last price.', '总比你上周的价格低 3 千。') },
  nash: { name: T('Tính từng tuần', 'Week-by-week optimiser', '逐周优化者'), how: T('Mỗi tuần chọn giá lời nhất trước giá tuần trước của bạn.', 'Each week picks the most profitable reply to your last price.', '每周针对你上周的价格选利润最高的价格。') },
  grim: { name: T('Thù dai', 'Grudger', '记仇者'), how: T('Giữ giá cao, nhưng bạn hạ giá một lần là hạ theo mãi mãi.', 'Holds a high price, but one cut from you and it stays low forever.', '维持高价，但你降价一次它就永远低价。') },
};
/** Nghìn đồng, giá một ly. */
const kd = (v: number, d = 0): string => `${fmtNum(v, d)}${t3(' nghìn', 'k', ' 千')}`;

const PriceForm: React.FC<{ onPick: (v: number) => void; label: string }> = ({ onPick, label }) => {
  const [v, setV] = useState(35);
  return (
    <div className="space-y-2">
      <Slider label={t3('Giá một ly tuần này', 'Price per cup this week', '本周每杯价格')} value={v} min={PRICE_MIN} max={PRICE_MAX} onChange={setV} display={kd(v)} />
      <button type="button" className={btnPrimary} onClick={() => onPick(v)}>{label}</button>
    </div>
  );
};

export const PriceWarLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [mode, setMode] = useState<PlayMode>('bot');
  const [rival, setRival] = useState<RivalId>('match');
  const [d, setD] = useState(DEFAULT_MARKET.d);
  const [a, setA] = useState<number[]>([]);
  const [b, setB] = useState<number[]>([]);
  const m = useMemo(() => ({ ...DEFAULT_MARKET, d }), [d]);
  const bench = useMemo(() => priceBenchmarks(m), [m]);
  const restart = () => {
    setA([]);
    setB([]);
  };
  const play = (x: number, y?: number) => {
    if (a.length >= WEEKS) return;
    setB([...b, y ?? rivalPrice(rival, m, a)]);
    setA([...a, x]);
  };
  const over = a.length >= WEEKS;
  const profitA = a.map((x, i) => priceProfit(m, x, b[i]));
  const profitB = b.map((x, i) => priceProfit(m, x, a[i]));
  const sum = (x: number[]) => x.reduce((s, v) => s + v, 0);
  const nameA = mode === 'pair' ? p1() : t3('Quán bạn', 'Your shop', '你的店');
  const nameB = mode === 'pair' ? p2() : t3('Quán đối diện', 'Rival shop', '对面的店');
  const n = a.length;
  const joint = sum(profitA) + sum(profitB);
  // Nghìn đồng mỗi tuần → hiển thị triệu đồng
  const money = (v: number) => `${fmtNum(v / 1000, 2)}${t3(' triệu', 'M', ' 百万')}`;

  useEffect(() => {
    onSummary(
      `Price war, differentiated Bertrand duopoly: weekly demand = ${m.a} - ${m.b}*own price + ${m.d}*rival price, unit cost ${m.c} (thousand VND). Nash price ${bench.nash.toFixed(1)}, joint-profit price ${bench.joint.toFixed(1)}, critical continuation probability ${(bench.delta * 100).toFixed(0)}%. Opponent: ${mode === 'pair' ? 'classmate' : rival}. Prices so far mine ${JSON.stringify(a)}, rival ${JSON.stringify(b)}; total profit ${Math.round(sum(profitA))} vs ${Math.round(sum(profitB))} thousand VND.`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b, m, bench, mode, rival, onSummary]);

  const grid = Array.from({ length: 36 }, (_, i) => PRICE_MIN + i * 2);
  return (
    <div className="space-y-4">
      <Explain title={t3('Hai quán trà sữa, một con phố', 'Two bubble-tea shops, one street', '两家奶茶店，一条街')}>
        <p>{t3(`Mỗi ly tốn ${DEFAULT_MARKET.c} nghìn đồng. Bạn càng đắt thì khách càng bớt, đối thủ càng đắt thì khách càng sang bạn. Hai quán đặt giá cùng lúc mỗi tuần, trong ${WEEKS} tuần.`, `Each cup costs ${DEFAULT_MARKET.c} thousand dong to make. The dearer you are, the fewer customers; the dearer your rival, the more come to you. Both set prices at the same time each week, for ${WEEKS} weeks.`, `每杯成本 ${DEFAULT_MARKET.c} 千越南盾。你越贵顾客越少，对手越贵顾客越往你这边来。两家每周同时定价，共 ${WEEKS} 周。`)}</p>
      </Explain>
      <SectionCard
        title={t3(`Tuần ${Math.min(n + 1, WEEKS)}/${WEEKS}`, `Week ${Math.min(n + 1, WEEKS)}/${WEEKS}`, `第 ${Math.min(n + 1, WEEKS)}/${WEEKS} 周`)}
        icon={<Store className="w-5 h-5 text-[#BE123C]" />}
        right={<ModeSeg value={mode} onChange={(x) => { setMode(x); restart(); }} />}
      >
        {mode === 'bot' && (
          <div className="space-y-1.5">
            <Seg options={RIVAL_IDS.map((r) => ({ id: r, label: tx(RIVALS[r].name) }))} value={rival} onChange={(r) => { setRival(r); restart(); }} />
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx(RIVALS[rival].how)}</p>
          </div>
        )}
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            {!over && (mode === 'bot' ? <PriceForm onPick={(v) => play(v)} label={t3('Mở bán tuần này', 'Open for the week', '本周开卖')} /> : <PairTurns<number> onBoth={(x, y) => play(x, y)}>{(go) => <PriceForm onPick={go} label={t3('Chốt giá', 'Lock price', '确定价格')} />}</PairTurns>)}
            {n > 0 && (
              <Note tone={profitA[n - 1] >= bench.nashProfit ? 'good' : 'warn'}>
                {t3(
                  `Tuần ${n}: ${nameA} ${kd(a[n - 1])}, bán ${fmtNum(demand(m, a[n - 1], b[n - 1]), 0)} ly, lời ${money(profitA[n - 1])}. ${nameB} ${kd(b[n - 1])}, bán ${fmtNum(demand(m, b[n - 1], a[n - 1]), 0)} ly, lời ${money(profitB[n - 1])}.`,
                  `Week ${n}: ${nameA} at ${kd(a[n - 1])} sold ${fmtNum(demand(m, a[n - 1], b[n - 1]), 0)} cups for ${money(profitA[n - 1])} profit. ${nameB} at ${kd(b[n - 1])} sold ${fmtNum(demand(m, b[n - 1], a[n - 1]), 0)} for ${money(profitB[n - 1])}.`,
                  `第 ${n} 周：${nameA}定价 ${kd(a[n - 1])}，卖出 ${fmtNum(demand(m, a[n - 1], b[n - 1]), 0)} 杯，利润 ${money(profitA[n - 1])}。${nameB}定价 ${kd(b[n - 1])}，卖出 ${fmtNum(demand(m, b[n - 1], a[n - 1]), 0)} 杯，利润 ${money(profitB[n - 1])}。`,
                )}
              </Note>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3(`${nameA}, tổng lời`, `${nameA}, total profit`, `${nameA}总利润`)} value={money(sum(profitA))} />
              <Stat label={t3(`${nameB}, tổng lời`, `${nameB}, total profit`, `${nameB}总利润`)} value={money(sum(profitB))} />
            </div>
            {n > 0 && (
              <button type="button" className={btnGhost} onClick={restart}>
                <RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}
              </button>
            )}
          </div>
          {n > 0 ? (
            <LineChart
              series={[
                { points: a.map((x, i) => [i + 1, x] as [number, number]), color: '#BE123C', label: nameA },
                { points: b.map((x, i) => [i + 1, x] as [number, number]), color: C.blue, label: nameB },
              ]}
              dots={[{ x: n, y: a[n - 1], color: '#BE123C' }, { x: n, y: b[n - 1], color: C.blue }]}
              hLines={over ? [{ y: bench.nash, color: C.slate, label: t3('Giá cân bằng', 'Equilibrium', '均衡价') }, { y: bench.joint, color: C.green, label: t3('Cùng lời nhất', 'Joint best', '共同最优') }] : []}
              yMin={PRICE_MIN}
              yMax={PRICE_MAX}
              xFmt={(v) => (Math.abs(v - Math.round(v)) < 0.01 ? fmtNum(v, 0) : '')}
              yFmt={(v) => fmtNum(v, 0)}
              ariaLabel={t3('Giá hai quán theo tuần', 'Weekly prices of both shops', '两店每周价格')}
            />
          ) : (
            <p className="text-sm text-ink-500 rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-6 text-center">{t3('Đặt giá tuần đầu để biểu đồ hiện ra.', 'Set your first price to see the chart.', '设定首周价格后显示图表。')}</p>
          )}
        </div>
        {over && (
          <Note tone={joint >= 2 * bench.nashProfit * WEEKS ? 'good' : 'warn'}>
            {t3(
              `Cả hai quán lời ${money(joint)}. Nếu tuần nào cũng ở giá cân bằng thì được ${money(2 * bench.nashProfit * WEEKS)}, còn cao nhất có thể là ${money(2 * bench.jointProfit * WEEKS)}.`,
              `The two shops made ${money(joint)}. At the equilibrium price every week they would make ${money(2 * bench.nashProfit * WEEKS)}; the most possible is ${money(2 * bench.jointProfit * WEEKS)}.`,
              `两店共赚 ${money(joint)}。若每周都处于均衡价则为 ${money(2 * bench.nashProfit * WEEKS)}，最高可达 ${money(2 * bench.jointProfit * WEEKS)}。`,
            )}
          </Note>
        )}
      </SectionCard>

      <SectionCard title={t3('Vì sao giá cứ tụt xuống?', 'Why do prices keep sliding?', '为什么价格不断下滑？')} icon={<Scale className="w-5 h-5 text-[#BE123C]" />}>
        <div className="max-w-md">
          <Slider label={t3('Hai quán giống nhau đến đâu', 'How alike the shops are', '两店相似程度')} value={d} min={0} max={3.5} step={0.5} onChange={(v) => { setD(v); restart(); }} resets display={`${fmtNum((d / m.b) * 100, 0)}%`} hint={t3('phần khách mất đi khi tăng giá sẽ chạy sang quán kia; đổi mức này sẽ chơi lại từ tuần 1', 'share of customers lost to a price rise who go next door; changing it restarts the game', '涨价流失的顾客中转向对面的比例；更改将重新开始')} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <LineChart
            series={[
              { points: grid.map((x) => [x, bestPrice(m, x)] as [number, number]), color: '#BE123C', label: t3('Giá lời nhất của bạn khi biết giá đối thủ', 'Your best price given the rival’s', '已知对手价格时你的最优价') },
              { points: grid.map((x) => [x, x] as [number, number]), color: C.slate, dashed: true, label: t3('Bằng giá đối thủ', 'Same as the rival', '与对手同价') },
            ]}
            dots={[{ x: bench.nash, y: bench.nash, color: C.amber, label: t3('Cân bằng', 'Equilibrium', '均衡') }]}
            xFmt={(v) => fmtNum(v, 0)}
            yFmt={(v) => fmtNum(v, 0)}
            ariaLabel={t3('Đường phản ứng giá', 'Price reaction curve', '价格反应曲线')}
          />
          <CompareTable
            head={[t3('Tình huống', 'Situation', '情形'), t3('Giá của bạn', 'Your price', '你的价格'), t3('Lời mỗi tuần', 'Weekly profit', '每周利润')]}
            rows={[
              [t3('Cả hai giữ giá cao', 'Both hold high', '双方维持高价'), kd(bench.joint, 1), money(bench.jointProfit)],
              [t3('Bạn lén hạ giá', 'You undercut', '你偷偷降价'), kd(bench.deviate, 1), money(bench.deviateProfit)],
              [t3('Bạn bị hạ giá sau lưng', 'You are undercut', '你被压价'), kd(bench.joint, 1), money(bench.suckerProfit)],
              [t3('Cân bằng', 'Equilibrium', '均衡'), kd(bench.nash, 1), money(bench.nashProfit)],
            ]}
          />
        </div>
        <p className="text-sm">
          {d > 0
            ? t3(`Đường đỏ nằm dưới đường nét đứt ở vùng giá cao: đối thủ đang đắt thì bạn hạ hơn một chút là lời nhất. Cứ thế kéo nhau xuống ${kd(bench.nash, 0)}. Giá cao chỉ đứng vững nếu khả năng tuần sau còn gặp nhau trên ${fmtNum(bench.delta * 100, 0)}%.`, `The red curve sits below the dashed line at high prices: when the rival is dear, going slightly lower pays most. Step by step both slide to ${kd(bench.nash, 0)}. A high price holds only if the chance of meeting again next week exceeds ${fmtNum(bench.delta * 100, 0)}%.`, `高价区间内红线位于虚线下方：对手定价高时，略低一些最赚钱。双方因此逐步滑向 ${kd(bench.nash, 0)}。只有下周再次相遇的概率超过 ${fmtNum(bench.delta * 100, 0)}%，高价才能维持。`)
            : t3('Hai quán khác hẳn nhau thì mỗi quán như độc quyền với khách của mình, không còn chiến tranh giá.', 'With completely different products each shop is a monopolist to its own customers and there is no price war.', '两店完全不同则各自垄断自己的顾客，不再有价格战。')}
        </p>
        <Note tone="warn">{t3('Hiểu vì sao giữ giá cao có lợi không có nghĩa là được phép hẹn nhau. Thỏa thuận ấn định giá giữa các đối thủ, trực tiếp hay gián tiếp, bị cấm theo khoản 1 Điều 11 và khoản 1 Điều 12 Luật Cạnh tranh 2018.', 'Seeing why high prices pay does not make it lawful to agree on them. Price fixing between competitors, direct or indirect, is banned by Articles 11(1) and 12(1) of Vietnam’s 2018 Competition Law.', '理解高价为何有利，并不意味着可以串通。竞争者之间直接或间接固定价格，被越南 2018 年《竞争法》第 11 条第 1 款和第 12 条第 1 款禁止。')}</Note>
        <TryIt>{t3('Gặp quán Bắt chước: thử giữ giá 47 suốt 10 tuần rồi ghi lại tổng lời. Chơi lại, hạ xuống 35 từ tuần 5. Bạn lời thêm mấy tuần và mất gì sau đó?', 'Against the Copycat: hold 47 for all 10 weeks and note the total. Play again and drop to 35 from week 5. For how many weeks do you gain, and what do you lose afterwards?', '面对“跟价者”：先连续 10 周定价 47 并记录总利润。再玩一次，从第 5 周降到 35。你多赚了几周，之后又失去了什么？')}</TryIt>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.pricewar} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4 ─────────────── */

const P = 2 / 3;
const ROUNDS = 5;
const CROWD = 40;
interface GuessRound { me: number; crowd: number[]; anchor: number }

export const GuessLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [seed, setSeed] = useState(newSeed);
  const [mine, setMine] = useState(33);
  const [log, setLog] = useState<GuessRound[]>([]);
  const [text, setText] = useState('');
  const last = log[log.length - 1];
  const outcome = (r: GuessRound) => guessResult([r.me, ...r.crowd], P);
  const over = log.length >= ROUNDS;
  const submit = () => {
    if (over) return;
    const anchor = last ? outcome(last).mean : 50;
    // Sau mỗi vòng đám đông học thêm: số bước suy luận bình quân nhích lên
    const crowd = crowdGuesses(CROWD, 1.3 + 0.2 * log.length, P, anchor, seed + log.length * 97).map((x) => x.guess);
    setLog([...log, { me: mine, crowd, anchor }]);
  };
  const res = last ? outcome(last) : null;
  const wins = log.filter((r) => outcome(r).winners.includes(0)).length;
  const parsed = useMemo(() => parseEntries(text, 0, 100), [text]);
  const cls = useMemo(() => (parsed.entries.length >= 2 ? guessResult(parsed.entries.map((e) => e.value), P) : null), [parsed]);
  const level = last ? levelOf(last.me, P, last.anchor) : NaN;

  useEffect(() => {
    onSummary(
      `Guess 2/3 of the average with ${CROWD} bots. Rounds: ${log.map((r) => { const o = outcome(r); return `me ${r.me}, mean ${o.mean.toFixed(1)}, target ${o.target.toFixed(1)}${o.winners.includes(0) ? ' (I won)' : ''}`; }).join('; ') || 'none yet'}. ${cls ? `Class data: ${parsed.entries.length} entries, mean ${cls.mean.toFixed(1)}, target ${cls.target.toFixed(1)}.` : ''} Published first-round means: Nagel 1995 students 36.73, Financial Times readers 18.91.`,
    );
  }, [log, cls, parsed.entries.length, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Đoán xem người khác đoán gì', 'Guess what others will guess', '猜别人会猜什么')}>
        <p>{t3('Mọi người cùng chọn một số từ 0 đến 100. Lấy trung bình cộng rồi nhân 2/3, ai gần kết quả nhất thì thắng. Nếu ai cũng chọn bừa, trung bình là 50 nên đáp án là 33. Nhưng nếu ai cũng nghĩ vậy thì sao?', 'Everyone picks a number from 0 to 100. Take the average, multiply by 2/3, and the closest guess wins. If everyone picked at random the average would be 50 and the answer 33. But what if everyone thinks of that?', '每人从 0 到 100 选一个数。取平均数乘以 2/3，最接近者获胜。若大家随便选，平均为 50，答案是 33。但如果每个人都想到这一点呢？')}</p>
      </Explain>
      <SectionCard
        title={t3(`Vòng ${Math.min(log.length + 1, ROUNDS)}/${ROUNDS}, bạn và ${CROWD} người máy`, `Round ${Math.min(log.length + 1, ROUNDS)}/${ROUNDS}, you and ${CROWD} bots`, `第 ${Math.min(log.length + 1, ROUNDS)}/${ROUNDS} 轮，你与 ${CROWD} 个机器人`)}
        icon={<Target className="w-5 h-5 text-[#BE123C]" />}
        right={<button type="button" className={btnGhost} onClick={() => { setLog([]); setSeed(newSeed()); }}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}</button>}
      >
        <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-center max-w-2xl">
          <Slider label={t3('Số của bạn', 'Your number', '你的数字')} value={mine} min={0} max={100} onChange={setMine} display={String(mine)} />
          <button type="button" className={btnPrimary} onClick={submit} disabled={over}>{t3('Chốt số', 'Lock it in', '确定')}</button>
        </div>
        {last && res && (
          <>
            <DotStrip
              values={[...last.crowd.map((v) => ({ v })), { v: last.me, me: true }]}
              marks={[{ v: res.mean, label: `${t3('Trung bình', 'Average', '平均')} ${fmtNum(res.mean, 1)}`, color: C.slate }, { v: res.target, label: `${t3('2/3 trung bình', '2/3 of average', '平均的 2/3')} ${fmtNum(res.target, 1)}`, color: C.green }]}
              ariaLabel={t3('Phân bố các số đã chọn', 'Distribution of the numbers chosen', '所选数字分布')}
            />
            <Note tone={res.winners.includes(0) ? 'good' : 'info'}>
              {res.winners.includes(0)
                ? t3(`Bạn thắng vòng ${log.length}! `, `You win round ${log.length}! `, `你赢得第 ${log.length} 轮！`)
                : t3(`Bạn lệch ${fmtNum(Math.abs(last.me - res.target), 1)}, người thắng chỉ lệch ${fmtNum(res.best, 1)}. `, `You were ${fmtNum(Math.abs(last.me - res.target), 1)} off; the winner was only ${fmtNum(res.best, 1)} off. `, `你偏差 ${fmtNum(Math.abs(last.me - res.target), 1)}，赢家仅偏差 ${fmtNum(res.best, 1)}。`)}
              {Number.isFinite(level)
                ? t3(`Số ${last.me} ứng với khoảng ${fmtNum(level, 1)} bước suy luận từ mốc ${fmtNum(last.anchor, 0)}.`, `A guess of ${last.me} is about ${fmtNum(level, 1)} steps of reasoning from the anchor ${fmtNum(last.anchor, 0)}.`, `数字 ${last.me} 相当于从基准 ${fmtNum(last.anchor, 0)} 出发推理约 ${fmtNum(level, 1)} 步。`)
                : t3('Số 0 là đáp án khi mọi người suy luận vô hạn bước.', 'Zero is the answer when everyone reasons without end.', '0 是所有人无限推理时的答案。')}
            </Note>
            <div className="grid lg:grid-cols-2 gap-4 items-center">
              <CompareTable
                head={[t3('Vòng', 'Round', '轮'), t3('Bạn', 'You', '你'), t3('Trung bình', 'Average', '平均'), t3('Đáp án', 'Target', '答案'), t3('Thắng?', 'Won?', '获胜？')]}
                rows={log.map((r, i) => { const o = outcome(r); return [i + 1, r.me, fmtNum(o.mean, 1), fmtNum(o.target, 1), o.winners.includes(0) ? t3('Có', 'Yes', '是') : '—']; })}
              />
              <p className="text-sm">{t3('Qua mỗi vòng, ai cũng thấy kết quả cũ và hạ số xuống, nên trung bình trôi dần về 0. Đó là cách cân bằng Nash xuất hiện: nhờ học, không phải nhờ ai cũng thông minh ngay từ đầu.', 'Each round everyone sees the last result and goes lower, so the average drifts toward 0. That is how a Nash equilibrium emerges: through learning, not because everyone is brilliant from the start.', '每一轮大家看到上次结果后都会降低数字，平均值逐渐趋向 0。纳什均衡正是这样出现的：靠学习，而不是人人一开始就很聪明。')}</p>
            </div>
          </>
        )}
        {over && <Note tone="good">{t3(`Bạn thắng ${wins}/${ROUNDS} vòng.`, `You won ${wins} of ${ROUNDS} rounds.`, `你赢了 ${wins}/${ROUNDS} 轮。`)}</Note>}
      </SectionCard>

      <SectionCard title={t3('Chơi với cả lớp', 'Play with your class', '全班一起玩')} icon={<Users className="w-5 h-5 text-[#BE123C]" />}>
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-2">
            <p className="text-sm">{t3('Mỗi sinh viên gửi một số qua khung chat hoặc giấy. Dán vào đây, mỗi dòng một người: tên, số. Có thể chỉ dán số.', 'Each student sends one number by chat or on paper. Paste them here, one per line: name, number. Numbers alone also work.', '每位学生通过聊天或纸条提交一个数字。粘贴到此处，每行一人：姓名, 数字。只贴数字也可以。')}</p>
            <textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} aria-label={t3('Danh sách số của lớp', 'Class numbers', '全班数字')} placeholder={'An, 33\nBình, 22\nChi, 17'} />
            <button type="button" className={btnGhost} onClick={() => setText(crowdGuesses(30, 1.2, P, 50, newSeed()).map((x, i) => `SV${String(i + 1).padStart(2, '0')}, ${x.guess}`).join('\n'))}>{t3('Dùng lớp mẫu 30 người', 'Use a sample class of 30', '使用 30 人示例班级')}</button>
            {parsed.bad.length > 0 && <p className="text-xs text-red-700 dark:text-red-400">{t3(`Bỏ qua ${parsed.bad.length} dòng không đọc được hoặc ngoài 0–100: ${parsed.bad.slice(0, 3).join(' | ')}`, `Skipped ${parsed.bad.length} lines that could not be read or fall outside 0–100: ${parsed.bad.slice(0, 3).join(' | ')}`, `已跳过 ${parsed.bad.length} 行无法读取或超出 0–100 的内容：${parsed.bad.slice(0, 3).join(' | ')}`)}</p>}
          </div>
          <div className="space-y-3">
            {cls ? (
              <>
                <DotStrip values={parsed.entries.map((e) => ({ v: e.value }))} marks={[{ v: cls.mean, label: `${t3('Trung bình', 'Average', '平均')} ${fmtNum(cls.mean, 1)}`, color: C.slate }, { v: cls.target, label: `${t3('Đáp án', 'Target', '答案')} ${fmtNum(cls.target, 1)}`, color: C.green }]} ariaLabel={t3('Phân bố số của lớp', 'Distribution of class numbers', '班级数字分布')} />
                <Note tone="good">{t3('Người thắng: ', 'Winner: ', '获胜者：')}<b>{cls.winners.map((i) => `${parsed.entries[i].name} (${fmtNum(parsed.entries[i].value, 1)})`).join(', ')}</b></Note>
              </>
            ) : (
              <p className="text-sm text-ink-500">{t3('Cần ít nhất 2 số.', 'At least 2 numbers are needed.', '至少需要 2 个数字。')}</p>
            )}
            <CompareTable
              head={[t3('Vòng đầu của ai', 'Whose first round', '首轮人群'), t3('Trung bình', 'Average', '平均')]}
              rows={[...(cls ? [[<b key="c">{t3('Lớp của bạn', 'Your class', '你的班级')}</b>, <b key="m">{fmtNum(cls.mean, 2)}</b>]] : []), ...GUESS_STUDIES.map((s) => [tx(s.name), fmtNum(s.mean, 2)])]}
            />
            <p className="text-xs text-ink-500">{t3('Ba thí nghiệm trên báo do Bosch-Domènech và cộng sự công bố năm 2002. Độc giả có nhiều ngày để suy nghĩ nên số thấp hơn sinh viên trong phòng thí nghiệm.', 'The three newspaper experiments were published by Bosch-Domènech et al. in 2002. Readers had days to think, so their numbers are lower than lab students’.', '三项报纸实验由 Bosch-Domènech 等人于 2002 年发表。读者有数天时间思考，因此数字低于实验室学生。')}</p>
          </div>
        </div>
        <TryIt>{t3('Cho lớp chơi hai lần liền, chỉ công bố kết quả lần một rồi thu số lần hai. So hai mức trung bình: lớp học nhanh cỡ nào?', 'Run it twice: announce the first result, then collect a second set. Compare the two averages: how fast does the class learn?', '让全班连续玩两次：公布第一次结果后再收第二次数字。比较两次平均值：班级学得多快？')}</TryIt>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.guess} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

const PIE = 1000; // nghìn đồng
type Role = 'give' | 'take';
interface Deal { offer: number; accepted: boolean; giver: 0 | 1 }
const vnd = (v: number): string => `${fmtNum(v, 0)}${t3(' nghìn', 'k', ' 千')}`;

const OfferForm: React.FC<{ onPick: (v: number) => void; pie: number }> = ({ onPick, pie }) => {
  const [v, setV] = useState(40);
  return (
    <div className="space-y-2">
      <Slider label={t3('Phần đưa cho người kia', 'Share for the other side', '分给对方的份额')} value={v} min={0} max={100} step={5} onChange={setV} display={`${vnd((v / 100) * pie)} (${v}%)`} hint={t3(`Bạn giữ ${vnd((1 - v / 100) * pie)}`, `You keep ${vnd((1 - v / 100) * pie)}`, `你保留 ${vnd((1 - v / 100) * pie)}`)} />
      <button type="button" className={btnPrimary} onClick={() => onPick(v)}>{t3('Đưa lời chia', 'Make the offer', '提出方案')}</button>
    </div>
  );
};
const YesNo: React.FC<{ yes: string; no: string; onPick: (v: boolean) => void }> = ({ yes, no, onPick }) => (
  <div className="flex gap-2">
    <button type="button" onClick={() => onPick(true)} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-3 py-3">{yes}</button>
    <button type="button" onClick={() => onPick(false)} className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-3 py-3">{no}</button>
  </div>
);

const Ultimatum: React.FC<{ onLog: (s: string) => void }> = ({ onLog }) => {
  const [mode, setMode] = useState<PlayMode>('bot');
  const [role, setRole] = useState<Role>('give');
  const [log, setLog] = useState<Deal[]>([]);
  const [pending, setPending] = useState<number | null>(null);
  const [seed, setSeed] = useState(newSeed);
  const best = useMemo(bestOffer, []);
  const names = mode === 'pair' ? [p1(), p2()] : [you(), t3('Máy', 'Computer', '电脑')];
  // Theo cặp thì hai người đổi vai sau mỗi ván
  const giver: 0 | 1 = mode === 'pair' ? ((log.length % 2) as 0 | 1) : role === 'give' ? 0 : 1;
  const botOffer = Math.round((0.4 + (rng(seed + log.length * 13)() - 0.5) * 0.4) * 20) * 5;
  const offer = pending ?? (mode === 'bot' && role === 'take' ? botOffer : null);
  const settle = (o: number, accepted: boolean) => {
    setLog([...log, { offer: o, accepted, giver }]);
    setPending(null);
  };
  const propose = (o: number) => {
    if (mode === 'pair') setPending(o);
    else settle(o, o / 100 >= minAcceptable(Math.min(0.999, Math.max(0.001, rng(seed + log.length * 13)()))));
  };
  const reset = () => {
    setLog([]);
    setPending(null);
    setSeed(newSeed());
  };
  const got = (who: 0 | 1) => log.reduce((s, x) => s + (x.accepted ? (PIE * (x.giver === who ? 100 - x.offer : x.offer)) / 100 : 0), 0);
  const last = log[log.length - 1];
  useEffect(() => {
    onLog(`Ultimatum game over 1,000k VND (${mode}, role ${role}): ${log.map((x) => `${x.giver === 0 ? 'I/player 1' : 'other side'} offered ${x.offer}% -> ${x.accepted ? 'accepted' : 'refused'}`).join('; ') || 'not played'}. Expected-money-maximising offer under the assumed acceptance curve: ${(best.share * 100).toFixed(0)}%.`);
  }, [log, mode, role, best, onLog]);

  return (
    <SectionCard title={t3('Tối hậu thư: nhận hoặc cùng trắng tay', 'Ultimatum: take it or both get nothing', '最后通牒：接受或双双落空')} icon={<HandCoins className="w-5 h-5 text-[#BE123C]" />} right={<ModeSeg value={mode} onChange={(x) => { setMode(x); reset(); }} />}>
      {mode === 'bot' && <Seg options={[{ id: 'give' as Role, label: t3('Bạn chia', 'You split', '你来分') }, { id: 'take' as Role, label: t3('Bạn nhận', 'You respond', '你来接受') }]} value={role} onChange={(r) => { setRole(r); reset(); }} />}
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-3">
          {offer === null ? (
            <>
              <p className="text-sm font-bold">{t3(`${names[giver]} chia ${vnd(PIE)}`, `${names[giver]} splits ${vnd(PIE)}`, `${names[giver]}分配 ${vnd(PIE)}`)}</p>
              <OfferForm key={log.length} onPick={propose} pie={PIE} />
            </>
          ) : (
            <>
              <p className="text-sm">
                {t3(`${names[giver]} giữ ${vnd(PIE * (1 - offer / 100))} và đưa ${names[1 - giver]}: `, `${names[giver]} keeps ${vnd(PIE * (1 - offer / 100))} and offers ${names[1 - giver]}: `, `${names[giver]}保留 ${vnd(PIE * (1 - offer / 100))}，分给${names[1 - giver]}：`)}
                <b className="text-lg">{vnd((PIE * offer) / 100)}</b>
              </p>
              <YesNo yes={t3('Nhận', 'Accept', '接受')} no={t3('Từ chối', 'Refuse', '拒绝')} onPick={(v) => settle(offer, v)} />
            </>
          )}
          {last && <Note tone={last.accepted ? 'good' : 'warn'}>{last.accepted ? t3(`Nhận. ${names[last.giver]} được ${vnd(PIE * (1 - last.offer / 100))}, ${names[1 - last.giver]} được ${vnd((PIE * last.offer) / 100)}.`, `Accepted. ${names[last.giver]} gets ${vnd(PIE * (1 - last.offer / 100))}, ${names[1 - last.giver]} gets ${vnd((PIE * last.offer) / 100)}.`, `已接受。${names[last.giver]}得 ${vnd(PIE * (1 - last.offer / 100))}，${names[1 - last.giver]}得 ${vnd((PIE * last.offer) / 100)}。`) : t3(`Từ chối lời chia ${last.offer}%. Cả hai không được gì.`, `The ${last.offer}% offer was refused. Both get nothing.`, `${last.offer}% 的方案被拒绝，双方都一无所获。`)}</Note>}
          <div className="grid grid-cols-3 gap-2">
            <Stat label={t3('Số ván', 'Games', '局数')} value={log.length} />
            <Stat label={names[0]} value={vnd(got(0))} />
            <Stat label={names[1]} value={vnd(got(1))} />
          </div>
        </div>
        <div className="space-y-2">
          <LineChart
            series={[
              { points: Array.from({ length: 61 }, (_, s) => [s, acceptProbability(s / 100) * 100] as [number, number]), color: C.blue, label: t3('Khả năng được nhận (%)', 'Chance of acceptance (%)', '被接受概率（%）') },
              { points: Array.from({ length: 61 }, (_, s) => [s, (100 - s) * acceptProbability(s / 100)] as [number, number]), color: '#BE123C', label: t3('Phần người chia kỳ vọng giữ được (%)', 'Share the proposer expects to keep (%)', '提议者期望保留的份额（%）') },
            ]}
            vMarkers={[{ x: best.share * 100, label: `${fmtNum(best.share * 100, 0)}%`, color: C.green }]}
            yMin={0}
            yMax={100}
            xFmt={(v) => `${fmtNum(v, 0)}%`}
            yFmt={(v) => `${fmtNum(v, 0)}%`}
            ariaLabel={t3('Khả năng chấp nhận theo lời chia', 'Acceptance by offer', '不同方案的接受概率')}
          />
          <p className="text-xs text-ink-500">{t3(`Đường cong là giả định, chỉnh sao cho lời chia 40% bị từ chối 16%, đúng hai số bình quân của phân tích gộp năm 2004. Theo đó, người chia chỉ nghĩ cho mình vẫn nên đưa khoảng ${fmtNum(best.share * 100, 0)}%.`, `The curve is an assumption, set so a 40% offer is refused 16% of the time, the two averages in the 2004 meta-analysis. On it, even a purely selfish proposer should offer about ${fmtNum(best.share * 100, 0)}%.`, `曲线为假设，设定为 40% 的方案有 16% 被拒绝，即 2004 年元分析的两个平均值。据此，即使完全自私的提议者也应给出约 ${fmtNum(best.share * 100, 0)}%。`)}</p>
        </div>
      </div>
    </SectionCard>
  );
};

const Haggle: React.FC = () => {
  const [mode, setMode] = useState<PlayMode>('bot');
  const [rounds, setRounds] = useState(4);
  const [delta, setDelta] = useState(70);
  const [t, setT] = useState(0);
  const [offer, setOffer] = useState<number | null>(null);
  const [end, setEnd] = useState<{ a: number; b: number; round: number } | null>(null);
  const keep = useMemo(() => backwardInduction(rounds, delta / 100), [rounds, delta]);
  const pieAt = (r: number) => PIE * (delta / 100) ** r;
  const names = mode === 'pair' ? [p1(), p2()] : [you(), t3('Máy', 'Computer', '电脑')];
  const proposer = (t % 2) as 0 | 1;
  const reset = () => {
    setT(0);
    setOffer(null);
    setEnd(null);
  };
  const agree = (o: number) => {
    const pie = pieAt(t);
    const give = (pie * o) / 100;
    setEnd({ a: proposer === 0 ? pie - give : give, b: proposer === 0 ? give : pie - give, round: t + 1 });
    setOffer(null);
  };
  const refuse = () => {
    setOffer(null);
    if (t + 1 >= rounds) setEnd({ a: 0, b: 0, round: rounds });
    else setT(t + 1);
  };
  /** Phần (0–1 của bánh hiện tại) mà người trả lời có được nếu chờ. */
  const wait = t + 1 < rounds ? (delta / 100) * keep[t + 1] : 0;
  const propose = (o: number) => {
    if (mode === 'pair') setOffer(o);
    else if (o / 100 >= wait - 1e-9 && o > 0) agree(o);
    else refuse();
  };
  // Lượt máy: đưa đúng mức quy nạp ngược, làm tròn lên 1% để bạn không thiệt khi nhận
  const shown = offer ?? (mode === 'bot' && proposer === 1 ? Math.max(1, Math.ceil(wait * 100 - 1e-9)) : null);
  return (
    <SectionCard title={t3('Mặc cả khi chiếc bánh nhỏ dần', 'Haggling while the pie shrinks', '蛋糕缩小时的讨价还价')} icon={<Scale className="w-5 h-5 text-[#BE123C]" />} right={<ModeSeg value={mode} onChange={(x) => { setMode(x); reset(); }} />}>
      <p className="text-sm">{t3('Hai bên thay nhau đề nghị. Mỗi lần từ chối, số tiền co lại, như hàng để lâu mất giá hay kiện tụng tốn phí. Hết vòng cuối mà chưa xong thì cả hai không được gì.', 'The sides take turns to propose. Each refusal shrinks the money, like goods losing value or legal fees piling up. No deal after the last round means nothing for either.', '双方轮流出价。每次拒绝都会使金额缩水，就像货物贬值或诉讼费累积。最后一轮仍未达成则双方都一无所获。')}</p>
      <div className="grid sm:grid-cols-2 gap-2 max-w-2xl">
        <Slider label={t3('Số vòng tối đa', 'Maximum rounds', '最多轮数')} value={rounds} min={1} max={8} onChange={(v) => { setRounds(v); reset(); }} resets display={String(rounds)} />
        <Slider label={t3('Còn lại sau mỗi lần từ chối', 'Left after each refusal', '每次拒绝后剩余')} value={delta} min={30} max={95} step={5} onChange={(v) => { setDelta(v); reset(); }} resets display={`${delta}%`} />
      </div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-3">
          {end ? (
            <>
              <Note tone={end.a + end.b > 0 ? 'good' : 'warn'}>
                {end.a + end.b > 0
                  ? t3(`Xong ở vòng ${end.round}: ${names[0]} ${vnd(end.a)}, ${names[1]} ${vnd(end.b)}. Đã mất ${vnd(PIE - end.a - end.b)} vì kéo dài.`, `Deal in round ${end.round}: ${names[0]} ${vnd(end.a)}, ${names[1]} ${vnd(end.b)}. ${vnd(PIE - end.a - end.b)} was lost to delay.`, `第 ${end.round} 轮成交：${names[0]} ${vnd(end.a)}，${names[1]} ${vnd(end.b)}。因拖延损失 ${vnd(PIE - end.a - end.b)}。`)
                  : t3('Không thỏa thuận được. Cả hai trắng tay.', 'No deal. Both get nothing.', '未能达成协议，双方都一无所获。')}
              </Note>
              <button type="button" className={btnPrimary} onClick={reset}>{t3('Mặc cả lại', 'Haggle again', '再谈一次')}</button>
            </>
          ) : (
            <>
              <p className="text-sm font-bold">{t3(`Vòng ${t + 1}/${rounds}, còn ${vnd(pieAt(t))}, ${names[proposer]} đề nghị`, `Round ${t + 1}/${rounds}, ${vnd(pieAt(t))} left, ${names[proposer]} proposes`, `第 ${t + 1}/${rounds} 轮，剩余 ${vnd(pieAt(t))}，由${names[proposer]}出价`)}</p>
              {shown === null ? (
                <OfferForm key={`${t}`} onPick={propose} pie={pieAt(t)} />
              ) : (
                <>
                  <p className="text-sm">{t3(`${names[1 - proposer]} được đề nghị `, `${names[1 - proposer]} is offered `, `${names[1 - proposer]}可得 `)}<b className="text-lg">{vnd((pieAt(t) * shown) / 100)}</b> ({shown}%)</p>
                  <YesNo yes={t3('Đồng ý', 'Agree', '同意')} no={t3('Từ chối', 'Refuse', '拒绝')} onPick={(v) => (v ? agree(shown) : refuse())} />
                </>
              )}
            </>
          )}
        </div>
        <Panel title={t3('Suy luận ngược từ vòng cuối', 'Reasoning back from the last round', '从最后一轮倒推')}>
          <CompareTable
            head={[t3('Vòng', 'Round', '轮'), t3('Bánh còn', 'Pie left', '剩余'), t3('Người đề nghị giữ', 'Proposer keeps', '提议者保留'), t3('Người kia nhận', 'Other side gets', '对方得到')]}
            rows={keep.map((x, i) => [i + 1, vnd(pieAt(i)), `${fmtNum(x * 100, 0)}%`, `${fmtNum((1 - x) * 100, 0)}%`])}
            strongCol={2}
          />
          <p className="text-xs text-ink-500">{t3(`Vòng cuối người đề nghị giữ hết. Ở vòng trước đó, chỉ cần đưa đúng bằng số người kia có được nếu chờ, và cứ thế lùi về vòng 1. Nếu mặc cả vô hạn vòng, người đi trước giữ ${fmtNum(rubinstein(delta / 100) * 100, 0)}%. Đối thủ máy chơi đúng theo bảng này.`, `In the last round the proposer keeps everything. One round earlier it is enough to offer what the other side would get by waiting, and so on back to round 1. With no limit on rounds, the first mover keeps ${fmtNum(rubinstein(delta / 100) * 100, 0)}%. The computer plays exactly by this table.`, `最后一轮提议者全部保留。前一轮只需给出对方等待所能得到的数额，如此倒推到第 1 轮。若轮数无限，先手保留 ${fmtNum(rubinstein(delta / 100) * 100, 0)}%。电脑严格按此表行动。`)}</p>
          <Formula>{'x(T) = 1;  x(t) = 1 − δ · x(t+1);  x(∞) = 1 / (1 + δ)'}</Formula>
        </Panel>
      </div>
      <TryIt>{t3('Chơi theo cặp với 4 vòng và 70%. Có cặp nào chốt đúng 45% giữ, 55% đưa ở vòng 1 như bảng không? Phần lớn chia gần 50/50. Hỏi nhau vì sao.', 'Play in pairs with 4 rounds and 70%. Does any pair settle on 45% kept, 55% given in round 1 as in the table? Most end near 50/50. Ask each other why.', '双人对战，设 4 轮、70%。有没有哪一对像表中那样在第 1 轮以保留 45%、给出 55% 成交？多数接近对半分。互相问问为什么。')}</TryIt>
    </SectionCard>
  );
};

export const BargainLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => (
  <div className="space-y-4">
    <Explain title={t3('Công bằng cũng có giá', 'Fairness has a price', '公平也有价格')}>
      <p>{t3(`Có ${vnd(PIE)} đồng trên bàn. Một người đưa ra cách chia, người kia chỉ được nhận hoặc từ chối. Nếu chỉ tính tiền thì 50 nghìn vẫn hơn không, nhưng bạn có nhận không khi người kia giữ 950 nghìn?`, `There is ${vnd(PIE)} dong on the table. One person proposes a split; the other can only accept or refuse. By money alone 50k beats nothing, but would you accept while the other keeps 950k?`, `桌上有 ${vnd(PIE)}越南盾。一人提出分法，另一人只能接受或拒绝。单从金钱看，5 万总比没有好，但对方独占 95 万时你会接受吗？`)}</p>
    </Explain>
    <Ultimatum onLog={onSummary} />
    <Haggle />
    <TriQuiz items={GT_QUIZZES.bargain} onPass={onPass} done={done} />
  </div>
);
