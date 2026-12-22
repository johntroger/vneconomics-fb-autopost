/** Bài 1–2: ma trận 2×2 và thế lưỡng nan lặp lại. */
import React, { useEffect, useMemo, useState } from 'react';
import { Dices, RotateCcw, Swords, Trophy, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { GT_QUIZZES } from './gtContent.ts';
import { PRESETS, T, type PresetId, type Tri } from './gtData.ts';
import { analyseMatrix, criticalDelta, evolve, nextMove, PD, pdPay, randomLength, rng, STRATEGY_IDS, tournament, type CustomStrategy, type Matrix, type Move, type Strategy, type StrategyId } from './gtModels.ts';
import { btnGhost, btnPrimary, CompareTable, Explain, fmtNum, Formula, type LessonProps, LineChart, ModeSeg, newSeed, Note, p1, p2, PairTurns, Panel, type PlayMode, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt, you } from './gtUi.tsx';

/* ─────────────── Bài 1 ─────────────── */

const copy = (m: Matrix): Matrix => m.map((r) => r.map((c) => [...c])) as Matrix;

export const MatrixLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [id, setId] = useState<PresetId>('pd');
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
  const [m, setM] = useState<Matrix>(() => copy(PRESETS[0].m));
  const [mode, setMode] = useState<PlayMode>('bot');
  const [log, setLog] = useState<[number, number][]>([]);
  const [reveal, setReveal] = useState(false);
  const [edit, setEdit] = useState(false);
  const a = useMemo(() => analyseMatrix(m), [m]);
  const last = log[log.length - 1];
  const show = reveal || log.length > 0;
  const total = (who: 0 | 1) => log.reduce((s, [r, c]) => s + m[r][c][who], 0);

  const pick = (x: PresetId) => {
    setId(x);
    setM(copy((PRESETS.find((p) => p.id === x) ?? PRESETS[0]).m));
    setLog([]);
    setReveal(false);
    setEdit(false);
  };
  const changeMode = (x: PlayMode) => {
    setMode(x);
    setLog([]);
  };
  // Máy chọn chiến lược trội nếu có, không thì trộn theo cân bằng hỗn hợp
  const botMove = (): number => a.dominant[1] ?? (Math.random() < (a.mixed?.[1] ?? 0.5) ? 0 : 1);
  const setCell = (r: number, c: number, who: 0 | 1, v: number) => {
    const next = copy(m);
    next[r][c][who] = v;
    setM(next);
    setLog([]);
  };

  useEffect(() => {
    onSummary(`2x2 game "${preset.name.en}", payoffs (row, column): ${JSON.stringify(m)}. Pure Nash cells [row, column]: ${JSON.stringify(a.pure)}; mixed equilibrium: ${a.mixed ? a.mixed.map((x) => x.toFixed(2)).join('/') : 'none'}; dominant choices: ${JSON.stringify(a.dominant)}. Rounds played (${mode}): ${JSON.stringify(log)}.`);
  }, [m, a, log, mode, preset, onSummary]);

  const isPure = (r: number, c: number) => a.pure.some(([x, y]) => x === r && y === c);
  const better = (r: number, c: number) => a.pure.length === 1 && m[r][c][0] > m[a.pure[0][0]][a.pure[0][1]][0] && m[r][c][1] > m[a.pure[0][0]][a.pure[0][1]][1];
  const rowBest = (r: number, c: number) => m[r][c][0] >= m[1 - r][c][0];
  const colBest = (r: number, c: number) => m[r][c][1] >= m[r][1 - c][1];
  const other = mode === 'pair' ? p2() : t3('Máy', 'Computer', '电脑');
  const me = mode === 'pair' ? p1() : you();

  const choices = (labels: [Tri, Tri], onPick: (i: number) => void) => (
    <div className="grid grid-cols-2 gap-2">
      {labels.map((l, i) => (
        <button key={i} type="button" onClick={() => onPick(i)} className="rounded-xl border-2 border-paper-300 dark:border-ink-700 hover:border-[#BE123C] bg-white dark:bg-ink-950 px-3 py-4 text-sm font-bold">
          {tx(l)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <Explain title={t3('Kết quả của bạn phụ thuộc cả vào người khác', 'Your result depends on someone else too', '你的结果也取决于别人')}>
        <p>
          {t3(
            'Mỗi ô trong bảng là một kết cục: số trước là điểm của người chọn hàng, số sau là điểm của người chọn cột. Hai người chọn cùng lúc, không được bàn trước. Hãy chơi vài lượt rồi xem bảng phân tích.',
            'Each cell is one outcome: the first number is the row player’s payoff, the second the column player’s. Both choose at once, with no discussion. Play a few rounds, then read the analysis.',
            '每个格子是一种结局：前一个数是行玩家的收益，后一个是列玩家的。双方同时选择，不得商量。先玩几轮，再看分析。',
          )}
        </p>
      </Explain>

      <SectionCard title={t3('Chọn tình huống và chơi', 'Pick a situation and play', '选择情景并开始')} icon={<Users className="w-5 h-5 text-[#BE123C]" />} right={<ModeSeg value={mode} onChange={changeMode} />}>
        <Seg options={PRESETS.map((p) => ({ id: p.id, label: tx(p.name) }))} value={id} onChange={pick} />
        <p className="text-sm">{tx(preset.story)}</p>
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            {mode === 'bot' ? (
              choices(preset.rows, (r) => setLog((l) => [...l, [r, botMove()]]))
            ) : (
              <PairTurns<number> key={id} onBoth={(r, c) => setLog((l) => [...l, [r, c]])}>
                {(go, player) => choices(player === 0 ? preset.rows : preset.cols, go)}
              </PairTurns>
            )}
            {last && (
              <Note tone={isPure(last[0], last[1]) ? 'info' : 'good'}>
                {me}: <b>{tx(preset.rows[last[0]])}</b> (+{fmtNum(m[last[0]][last[1]][0])}). {other}: <b>{tx(preset.cols[last[1]])}</b> (+{fmtNum(m[last[0]][last[1]][1])}).
              </Note>
            )}
            <div className="grid grid-cols-3 gap-2">
              <Stat label={t3('Số lượt', 'Rounds', '轮数')} value={log.length} />
              <Stat label={me} value={fmtNum(total(0))} />
              <Stat label={other} value={fmtNum(total(1))} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-separate border-spacing-1.5">
                <thead>
                  <tr>
                    <th />
                    {preset.cols.map((c, i) => (
                      <th key={i} className="text-xs font-semibold text-sky-700 dark:text-sky-300 pb-1">{tx(c)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[0, 1].map((r) => (
                    <tr key={r}>
                      <th className="text-xs font-semibold text-rose-700 dark:text-rose-300 text-right pr-1 w-24">{tx(preset.rows[r])}</th>
                      {[0, 1].map((c) => (
                        <td
                          key={c}
                          className={`rounded-xl border-2 text-center p-2 align-middle h-20 ${show && isPure(r, c) ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30' : show && better(r, c) ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-paper-300 dark:border-ink-700'} ${last && last[0] === r && last[1] === c ? 'ring-2 ring-offset-1 ring-[#BE123C]' : ''}`}
                        >
                          {edit ? (
                            <span className="inline-flex gap-1">
                              {([0, 1] as const).map((w) => (
                                <input
                                  key={w}
                                  type="number"
                                  min={-20}
                                  max={20}
                                  value={m[r][c][w]}
                                  aria-label={`${tx(preset.rows[r])} / ${tx(preset.cols[c])}: ${w === 0 ? me : other}`}
                                  onChange={(e) => setCell(r, c, w, Math.max(-20, Math.min(20, Number(e.target.value) || 0)))}
                                  className="w-14 rounded border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-center py-1"
                                />
                              ))}
                            </span>
                          ) : (
                            <span className="text-xl font-bold tabular-nums">
                              <span className={`text-rose-700 dark:text-rose-300 ${show && rowBest(r, c) ? 'underline decoration-2 underline-offset-4' : ''}`}>{fmtNum(m[r][c][0])}</span>
                              <span className="text-ink-400"> ; </span>
                              <span className={`text-sky-700 dark:text-sky-300 ${show && colBest(r, c) ? 'underline decoration-2 underline-offset-4' : ''}`}>{fmtNum(m[r][c][1])}</span>
                            </span>
                          )}
                          {show && isPure(r, c) && <span className="block text-xs font-bold text-amber-800 dark:text-amber-300">{t3('Cân bằng Nash', 'Nash equilibrium', '纳什均衡')}</span>}
                          {show && !isPure(r, c) && better(r, c) && <span className="block text-xs font-bold text-emerald-800 dark:text-emerald-300">{t3('Cả hai khá hơn', 'Better for both', '双方更优')}</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => setReveal((v) => !v)}>{reveal ? t3('Ẩn phân tích', 'Hide analysis', '隐藏分析') : t3('Hiện phân tích', 'Show analysis', '显示分析')}</button>
              <button type="button" className={btnGhost} onClick={() => setEdit((v) => !v)}>{edit ? t3('Xong', 'Done', '完成') : t3('Sửa điểm', 'Edit payoffs', '修改收益')}</button>
              <button type="button" className={btnGhost} onClick={() => pick(id)}>
                <RotateCcw className="w-3.5 h-3.5" /> {t3('Làm lại', 'Reset', '重置')}
              </button>
            </div>
          </div>
        </div>
        {show && (
          <Panel title={t3('Phân tích', 'Analysis', '分析')}>
            <ul className="text-sm space-y-1.5 list-disc pl-5">
              <li>{t3('Số gạch chân là câu trả lời tốt nhất trước mỗi lựa chọn của đối phương. Ô có cả hai số gạch chân là cân bằng Nash.', 'Underlined numbers are the best reply to each choice of the other side. A cell with both underlined is a Nash equilibrium.', '下划线数字是对对方每种选择的最佳应对。两个数字都有下划线的格子就是纳什均衡。')}</li>
              <li>
                {a.dominant[0] !== null || a.dominant[1] !== null
                  ? [a.dominant[0] !== null ? `${me}: ${tx(preset.rows[a.dominant[0]])}` : '', a.dominant[1] !== null ? `${other}: ${tx(preset.cols[a.dominant[1]])}` : ''].filter(Boolean).join('; ') + '. ' + t3('Đây là chiến lược trội: đối phương làm gì thì chọn vậy vẫn hơn.', 'This is a dominant strategy: it is better whatever the other does.', '这是占优策略：无论对方怎么做都更好。')
                  : t3('Không ai có chiến lược trội: nên làm gì còn tùy bạn đoán người kia làm gì.', 'Nobody has a dominant strategy: the right move depends on what you expect from the other.', '双方都没有占优策略：该怎么做取决于你对对方的预期。')}
              </li>
              {a.pure.length > 1 && <li>{t3(`Có ${a.pure.length} cân bằng. Lý thuyết không nói rơi vào ô nào; thói quen, lời hứa hay người đi trước mới quyết định.`, `There are ${a.pure.length} equilibria. Theory does not say which; habit, promises or moving first decide.`, `共有 ${a.pure.length} 个均衡。理论不能说明落在哪一个；习惯、承诺或先行者决定结果。`)}</li>}
              {a.mixed && <li>{t3(`Cân bằng hỗn hợp: ${me} chọn "${tx(preset.rows[0])}" ${fmtNum(a.mixed[0] * 100, 0)}% số lần, ${other} chọn "${tx(preset.cols[0])}" ${fmtNum(a.mixed[1] * 100, 0)}%.`, `Mixed equilibrium: ${me} plays “${tx(preset.rows[0])}” ${fmtNum(a.mixed[0] * 100, 0)}% of the time and ${other} “${tx(preset.cols[0])}” ${fmtNum(a.mixed[1] * 100, 0)}%.`, `混合均衡：${me}以 ${fmtNum(a.mixed[0] * 100, 0)}% 的概率选“${tx(preset.rows[0])}”，${other}以 ${fmtNum(a.mixed[1] * 100, 0)}% 的概率选“${tx(preset.cols[0])}”。`)}</li>}
              {a.pure.length === 1 && [0, 1].some((r) => [0, 1].some((c) => better(r, c))) && <li>{t3('Có ô cả hai cùng khá hơn cân bằng mà không ai dám chọn một mình. Đó chính là thế lưỡng nan.', 'There is a cell better for both that neither dares to choose alone. That is the dilemma.', '存在对双方都更好的格子，却没人敢单独选择。这就是困境所在。')}</li>}
            </ul>
          </Panel>
        )}
        <TryIt>{t3('Mở "Sửa điểm" ở thế lưỡng nan, giảm số 5 xuống 2 như thể phạt 3 điểm ai khai một mình. Cân bằng chuyển sang ô nào? Hợp đồng và luật pháp hoạt động đúng như vậy.', 'Open “Edit payoffs” in the prisoner’s dilemma and cut each 5 to 2, as if confessing alone were fined 3 points. Where do the equilibria move? Contracts and laws work exactly this way.', '在囚徒困境中打开“修改收益”，把两个 5 改成 2，相当于对单独坦白者罚 3 分。均衡移到哪里？合同与法律正是这样起作用的。')}</TryIt>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.matrix} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

export const STRATEGY_NAMES: Record<StrategyId, Tri> = {
  tft: T('Ăn miếng trả miếng', 'Tit for tat', '以牙还牙'),
  grim: T('Thù dai', 'Grudger', '永久报复'),
  pavlov: T('Thắng giữ, thua đổi', 'Win-stay, lose-shift', '赢则守输则变'),
  generous: T('Rộng lượng', 'Generous', '宽容'),
  tf2t: T('Nhịn một lần', 'Tit for two tats', '忍一次'),
  allC: T('Luôn hợp tác', 'Always cooperate', '始终合作'),
  allD: T('Luôn phản bội', 'Always defect', '始终背叛'),
  random: T('Tung đồng xu', 'Coin flip', '抛硬币'),
};
const STRATEGY_HOW: Record<StrategyId, Tri> = {
  tft: T('Mở đầu hợp tác, sau đó lặp lại nước vừa rồi của đối thủ.', 'Starts by cooperating, then copies your last move.', '先合作，之后重复对手上一步。'),
  grim: T('Hợp tác cho đến khi bị phản bội một lần, rồi phản bội mãi.', 'Cooperates until betrayed once, then defects forever.', '合作直到被背叛一次，之后永远背叛。'),
  pavlov: T('Hai bên vừa đi giống nhau thì hợp tác, khác nhau thì phản bội.', 'Cooperates if both just made the same move, otherwise defects.', '上一轮双方相同则合作，不同则背叛。'),
  generous: T('Như Ăn miếng trả miếng nhưng tha thứ 1/3 số lần.', 'Like tit for tat, but forgives one time in three.', '类似以牙还牙，但有 1/3 概率宽恕。'),
  tf2t: T('Chỉ trả đũa khi bị phản bội hai lần liền.', 'Retaliates only after two defections in a row.', '连续两次被背叛才报复。'),
  allC: T('Lúc nào cũng hợp tác.', 'Cooperates every time.', '每次都合作。'),
  allD: T('Lúc nào cũng phản bội.', 'Defects every time.', '每次都背叛。'),
  random: T('Mỗi lượt chọn bừa.', 'Picks at random each time.', '每次随机选择。'),
};
const LINE_COLORS = ['#146EBE', '#64748B', '#7C3AED', '#059669', '#0E7490', '#D97706', '#DC2626', '#A3A3A3', '#BE123C'];

const moveName = (m: Move): string => (m === 'C' ? t3('Hợp tác', 'Cooperate', '合作') : t3('Phản bội', 'Defect', '背叛'));

const MoveButtons: React.FC<{ onPick: (m: Move) => void }> = ({ onPick }) => (
  <div className="grid grid-cols-2 gap-2">
    <button type="button" onClick={() => onPick('C')} className="rounded-xl border-2 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 px-3 py-4 text-sm font-bold text-emerald-900 dark:text-emerald-200">{moveName('C')}</button>
    <button type="button" onClick={() => onPick('D')} className="rounded-xl border-2 border-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 px-3 py-4 text-sm font-bold text-red-900 dark:text-red-200">{moveName('D')}</button>
  </div>
);

const Track: React.FC<{ name: string; moves: Move[] }> = ({ name, moves }) => (
  <div className="flex items-center gap-2 text-xs">
    <span className="w-24 shrink-0 font-semibold truncate">{name}</span>
    <span className="flex flex-wrap gap-0.5">
      {moves.map((m, i) => (
        <span key={i} title={`${i + 1}: ${moveName(m)}`} className={`w-5 h-5 rounded flex items-center justify-center font-bold text-white ${m === 'C' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {m === 'C' ? '+' : '−'}
        </span>
      ))}
    </span>
  </div>
);

type Ending = 'random' | 'known';
interface Game { seed: number; mode: PlayMode; ending: Ending; bot: StrategyId; length: number; a: Move[]; b: Move[] }
const HIDDEN: StrategyId[] = ['tft', 'grim', 'pavlov', 'generous', 'tf2t', 'allD'];
const DELTA = 0.9;
const KNOWN_ROUNDS = 10;

function newGame(mode: PlayMode, ending: Ending): Game {
  const seed = newSeed();
  return { seed, mode, ending, bot: HIDDEN[Math.floor(rng(seed ^ 0x5bd1e995)() * HIDDEN.length)], length: ending === 'known' ? KNOWN_ROUNDS : randomLength(DELTA, seed), a: [], b: [] };
}

export const RepeatedLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [g, setG] = useState<Game>(() => newGame('bot', 'random'));
  const [noise, setNoise] = useState(0);
  const [custom, setCustom] = useState<CustomStrategy>({ first: 'C', CC: 'C', CD: 'D', DC: 'D', DD: 'C' });
  const over = g.a.length >= g.length;
  const score = (x: Move[], y: Move[]) => x.reduce((s, m, i) => s + pdPay(m, y[i]), 0);
  const play = (x: Move, y?: Move) =>
    setG((s) => (s.a.length >= s.length ? s : { ...s, a: [...s.a, x], b: [...s.b, y ?? nextMove(s.bot, s.b, s.a, rng(s.seed + 31 * s.a.length))] }));

  const entries: Strategy[] = useMemo(() => [...STRATEGY_IDS, custom], [custom]);
  const result = useMemo(() => tournament(entries, 100, noise / 100, noise === 0 ? 4 : 12, 20261222), [entries, noise]);
  const shares = useMemo(() => evolve(result.table, 60), [result]);
  const nameOf = (i: number): string => (i < STRATEGY_IDS.length ? tx(STRATEGY_NAMES[STRATEGY_IDS[i]]) : t3('Chiến lược của bạn', 'Your strategy', '你的策略'));
  const rank = result.rows.findIndex((r) => r.index === STRATEGY_IDS.length) + 1;
  const topShare = shares[60].map((x, i) => ({ x, i })).sort((p, q) => q.x - p.x)[0];

  useEffect(() => {
    onSummary(
      `Repeated prisoner's dilemma (T5 R3 P1 S0). Current game vs ${g.mode === 'pair' ? 'a classmate' : over ? g.bot : 'a hidden strategy'}, ending ${g.ending}: my moves ${g.a.join('') || 'none'}, opponent ${g.b.join('') || 'none'}, scores ${score(g.a, g.b)}-${score(g.b, g.a)}. My designed strategy ${JSON.stringify(custom)} ranks ${rank} of ${entries.length} in a round robin with ${noise}% misunderstandings; ranking: ${result.rows.map((r) => `${r.index < STRATEGY_IDS.length ? STRATEGY_IDS[r.index] : 'mine'} ${r.score.toFixed(2)}`).join(', ')}.`,
    );
  }, [g, over, custom, rank, entries.length, noise, result, onSummary]);

  const nameA = g.mode === 'pair' ? p1() : you();
  const nameB = g.mode === 'pair' ? p2() : over ? tx(STRATEGY_NAMES[g.bot]) : t3('Đối thủ giấu mặt', 'Hidden opponent', '神秘对手');
  const sa = score(g.a, g.b);
  const sb = score(g.b, g.a);

  const RULES: { key: keyof CustomStrategy; label: string }[] = [
    { key: 'first', label: t3('Nước đầu tiên', 'First move', '第一步') },
    { key: 'CC', label: t3('Khi cả hai vừa hợp tác', 'After both cooperated', '双方刚合作后') },
    { key: 'CD', label: t3('Khi mình vừa bị phản bội', 'After I was betrayed', '自己刚被背叛后') },
    { key: 'DC', label: t3('Khi mình vừa phản bội người ta', 'After I betrayed them', '自己刚背叛对方后') },
    { key: 'DD', label: t3('Khi cả hai vừa phản bội', 'After both defected', '双方刚背叛后') },
  ];

  return (
    <div className="space-y-4">
      <Explain title={t3('Gặp lại nhau thì phải giữ tiếng', 'Reputation matters when you meet again', '再次相遇就要顾及名声')}>
        <p>
          {t3(
            `Mỗi vòng: cùng hợp tác được ${PD.R} điểm mỗi người, cùng phản bội được ${PD.P}, một mình phản bội được ${PD.T} còn người kia ${PD.S}. Chơi một lần thì phản bội là khôn. Chơi nhiều lần thì phản bội hôm nay bị trả giá ngày mai.`,
            `Each round: both cooperate for ${PD.R} points each, both defect for ${PD.P}, and a lone defector gets ${PD.T} while the other gets ${PD.S}. In a single round defecting is smart. Over many rounds, betrayal today costs you tomorrow.`,
            `每轮：双方合作各得 ${PD.R} 分，双方背叛各得 ${PD.P} 分，单独背叛者得 ${PD.T} 分而对方得 ${PD.S} 分。只玩一次时背叛更聪明；多次相遇时，今天的背叛明天要付出代价。`,
          )}
        </p>
      </Explain>

      <SectionCard title={t3('Chơi nhiều vòng', 'Play many rounds', '多轮对战')} icon={<Swords className="w-5 h-5 text-[#BE123C]" />} right={<ModeSeg value={g.mode} onChange={(m) => setG(newGame(m, g.ending))} />}>
        <div className="flex flex-wrap items-center gap-2">
          <Seg
            options={[
              { id: 'random' as Ending, label: t3('Không biết khi nào hết', 'Unknown end', '不知何时结束') },
              { id: 'known' as Ending, label: t3('Biết trước đúng 10 vòng', 'Exactly 10 rounds', '已知共 10 轮') },
            ]}
            value={g.ending}
            onChange={(e) => setG(newGame(g.mode, e))}
          />
          <span className="text-xs text-ink-500">{g.ending === 'random' ? t3('Sau mỗi vòng có 90% khả năng còn vòng nữa.', 'After each round there is a 90% chance of another.', '每轮之后有 90% 的概率继续。') : t3(`Vòng ${Math.min(g.a.length + 1, KNOWN_ROUNDS)}/${KNOWN_ROUNDS}`, `Round ${Math.min(g.a.length + 1, KNOWN_ROUNDS)}/${KNOWN_ROUNDS}`, `第 ${Math.min(g.a.length + 1, KNOWN_ROUNDS)}/${KNOWN_ROUNDS} 轮`)}</span>
        </div>
        {!over && (g.mode === 'bot' ? <MoveButtons onPick={(m) => play(m)} /> : <PairTurns<Move> key={g.seed} onBoth={(x, y) => play(x, y)}>{(go) => <MoveButtons onPick={go} />}</PairTurns>)}
        {g.a.length > 0 && (
          <div className="space-y-1.5">
            <Track name={nameA} moves={g.a} />
            <Track name={nameB} moves={g.b} />
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat label={t3('Đã chơi', 'Rounds played', '已玩轮数')} value={g.a.length} />
          <Stat label={nameA} value={sa} />
          <Stat label={nameB} value={sb} />
          <Stat label={t3('Bình quân cả hai mỗi vòng', 'Joint average per round', '双方每轮平均')} value={g.a.length ? fmtNum((sa + sb) / (2 * g.a.length), 2) : '—'} hint={t3('cùng hợp tác suốt là 3', 'full cooperation gives 3', '全程合作为 3')} />
        </div>
        {over && (
          <>
            <Note tone={sa + sb >= 2 * 2.5 * g.length ? 'good' : 'warn'}>
              {t3(`Hết sau ${g.length} vòng: ${sa} so với ${sb}. `, `Over after ${g.length} rounds: ${sa} to ${sb}. `, `共 ${g.length} 轮结束：${sa} 比 ${sb}。`)}
              {g.mode === 'bot' && `${nameB}: ${tx(STRATEGY_HOW[g.bot])} `}
              {t3(`Nếu hợp tác suốt, mỗi bên có ${PD.R * g.length}.`, `Cooperating throughout would give each side ${PD.R * g.length}.`, `若全程合作，双方各得 ${PD.R * g.length}。`)}
            </Note>
            <button type="button" className={btnPrimary} onClick={() => setG(newGame(g.mode, g.ending))}>
              <Dices className="w-4 h-4" /> {t3('Ván mới', 'New game', '新的一局')}
            </button>
          </>
        )}
      </SectionCard>

      <SectionCard title={t3('Giải đấu chiến lược', 'Strategy tournament', '策略锦标赛')} icon={<Trophy className="w-5 h-5 text-[#BE123C]" />}>
        <p className="text-sm">{t3('Đặt 5 quy tắc cho chiến lược của bạn. Nó đấu với 8 chiến lược kinh điển và với chính nó, mỗi trận 100 vòng, theo cách nhà khoa học chính trị Robert Axelrod từng tổ chức.', 'Set 5 rules for your strategy. It plays 8 classic strategies and itself, 100 rounds each, the way political scientist Robert Axelrod ran his tournaments.', '为你的策略设定 5 条规则。它将与 8 种经典策略及自身各对战 100 轮，方式仿照政治学家罗伯特·阿克塞尔罗德的锦标赛。')}</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2">
          {RULES.map((r) => (
            <div key={r.key} className="rounded-lg border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-2.5 space-y-1.5">
              <p className="text-xs font-semibold">{r.label}</p>
              <Seg size="xs" options={(['C', 'D'] as Move[]).map((x) => ({ id: x, label: moveName(x) }))} value={custom[r.key]} onChange={(v) => setCustom({ ...custom, [r.key]: v })} />
            </div>
          ))}
        </div>
        <div className="max-w-md">
          <Slider label={t3('Hiểu lầm: nước đi bị lật ngược', 'Misunderstandings: moves flipped', '误会：行动被翻转')} value={noise} min={0} max={15} onChange={setNoise} display={`${noise}%`} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={t3(`Xếp hạng: bạn đứng thứ ${rank}/${entries.length}`, `Ranking: you are ${rank} of ${entries.length}`, `排名：你位列第 ${rank}/${entries.length}`)}>
            <CompareTable
              head={['', t3('Chiến lược', 'Strategy', '策略'), t3('Điểm/vòng', 'Points/round', '每轮得分'), t3('Hợp tác', 'Cooperates', '合作率')]}
              rows={result.rows.map((r, i) => {
                const mine = r.index === STRATEGY_IDS.length;
                return [i + 1, <span key="n" className={mine ? 'font-bold text-[#BE123C] dark:text-rose-300' : ''}>{nameOf(r.index)}</span>, fmtNum(r.score, 2), `${fmtNum(r.coop * 100, 0)}%`];
              })}
            />
          </Panel>
          <Panel title={t3('Ai sống sót qua các thế hệ?', 'Who survives over generations?', '历代之后谁能生存？')}>
            <LineChart
              series={shares[0].map((_, i) => ({ points: shares.map((s, t) => [t, s[i] * 100] as [number, number]), color: LINE_COLORS[i], label: nameOf(i), width: i === STRATEGY_IDS.length ? 3.5 : 1.8 }))}
              yMin={0}
              height={240}
              xFmt={(v) => fmtNum(v, 0)}
              yFmt={(v) => `${fmtNum(v, 0)}%`}
              ariaLabel={t3('Tỷ lệ mỗi chiến lược qua 60 thế hệ', 'Share of each strategy over 60 generations', '60 代中各策略占比')}
            />
            <p className="text-xs text-ink-500">{t3(`Chiến lược được nhiều điểm thì đông dần lên. Sau 60 thế hệ, đông nhất là ${nameOf(topShare.i)} (${fmtNum(topShare.x * 100, 0)}%).`, `Strategies that score well multiply. After 60 generations the largest is ${nameOf(topShare.i)} (${fmtNum(topShare.x * 100, 0)}%).`, `得分高的策略数量增加。60 代后占比最大的是${nameOf(topShare.i)}（${fmtNum(topShare.x * 100, 0)}%）。`)}</p>
          </Panel>
        </div>
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">{t3('Cách chơi của 8 chiến lược', 'How the 8 strategies play', '8 种策略的玩法')}</summary>
          <ul className="mt-2 space-y-1 list-disc pl-5">
            {STRATEGY_IDS.map((s) => (
              <li key={s}><b>{tx(STRATEGY_NAMES[s])}:</b> {tx(STRATEGY_HOW[s])}</li>
            ))}
          </ul>
        </details>
        <TryIt>{t3('Để hiểu lầm ở 0% rồi kéo lên 5%. Thù dai đang dẫn đầu sẽ ra sao sau 60 thế hệ, và ai thay chỗ? Sau đó thử chỉnh quy tắc để chiến lược của bạn vào top 3.', 'Start with 0% misunderstandings, then drag to 5%. What happens to Grudger after 60 generations, and who takes over? Then tune your rules to reach the top 3.', '先设误会为 0%，再拖到 5%。领先的“永久报复”在 60 代后会怎样，谁取而代之？然后调整规则，争取进入前三。')}</TryIt>
        <Formula>{`δ* = (T − R) / (T − P) = (${PD.T} − ${PD.R}) / (${PD.T} − ${PD.P}) = ${fmtNum(criticalDelta(PD.R, PD.T, PD.P) * 100, 0)}%`}</Formula>
        <p className="text-xs text-ink-500">{t3('Nếu khả năng còn gặp lại lớn hơn δ*, lời đe dọa "phản bội một lần là mất nhau mãi" đủ sức giữ hợp tác.', 'If the chance of meeting again exceeds δ*, the threat “betray me once and it is over” is enough to sustain cooperation.', '若再次相遇的概率大于 δ*，“背叛一次就永远决裂”的威胁足以维持合作。')}</p>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.repeated} onPass={onPass} done={done} />
    </div>
  );
};
