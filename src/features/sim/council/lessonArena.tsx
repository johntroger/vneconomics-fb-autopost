/** Bài 9: Đấu trường phản biện. Chế độ A: bạn là Phản biện số 2 với 6 hồ sơ. Chế độ B: hồ sơ của chính bạn trước hội đồng. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ClipboardList, Coins, Gavel, RotateCcw, Trophy, UserCheck } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { claimPracticePoints, spendVnePoints } from '../../game/vneGameService.ts';
import {
  auditAcademicManuscript,
  COUNCIL_TIERS,
  evaluatePsychometrics,
  evaluateResearchGap,
  REVIEWER_PERSONAS,
  runFourRoundPeerReview,
  type CausalIdStrategy,
  type CouncilTierId,
  type DataDesignStrategy,
  type ResearchGapType,
  type ReviewerPersonaId,
  type RevisionStrategyId,
} from '../academicCouncilService.ts';
import { ARENA_CASES, ARENA_PASS, scoreArena, type ArenaCase, type ArenaScore, type Recommendation, type Screening } from './acCases.ts';
import type { Tri } from './acContent.ts';
import { PERSONA_ZH, TIER_ZH } from './acZh.ts';
import { btnGhost, btnPrimary, Explain, HBars, inputCls, Note, num, Pill, SectionCard, Seg, Slider, Stat, Toggle, type LessonProps } from './acUi.tsx';

export const ARENA_COST = 15;
export const ARENA_REWARD = 25;
export const ARENA_DAILY_WINS = 3;
const HISTORY_KEY = 'vne_council_arena_v2';

interface Entry {
  caseId: string;
  day: string;
  total: number;
  passed: boolean;
  reward: number;
}
const today = () => new Date().toLocaleDateString('en-CA');
const readHistory = (): Entry[] => {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

const REC_LABEL: Record<Recommendation, Tri> = {
  accept: { vi: 'Chấp nhận', en: 'Accept', zh: '接受' },
  minor: { vi: 'Sửa nhỏ', en: 'Minor revision', zh: '小修' },
  major: { vi: 'Sửa lớn', en: 'Major revision', zh: '大修' },
  reject: { vi: 'Từ chối', en: 'Reject', zh: '拒稿' },
};
const SCREEN_LABEL: Record<Screening, Tri> = {
  send: { vi: 'Gửi phản biện', en: 'Send to review', zh: '送审' },
  desk: { vi: 'Từ chối ngay tại bàn', en: 'Desk reject', zh: '直接退稿' },
};

const choiceCls = (on: boolean, locked: boolean, right?: boolean) =>
  `rounded-lg border px-3 py-2.5 text-sm text-left ${
    locked && right ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : locked && on ? 'border-red-400 bg-red-50 dark:bg-red-950/40' : on ? 'border-[#0F766E] bg-teal-50 dark:bg-teal-950/40 font-semibold' : 'border-paper-300 dark:border-ink-700 hover:border-[#0F766E]'
  }`;

const Step: React.FC<{ n: number; title: string; pts?: string; children: React.ReactNode }> = ({ n, title, pts, children }) => (
  <div className="space-y-2">
    <h3 className="text-sm font-bold flex items-center gap-2">
      <span className="w-6 h-6 rounded-full bg-[#0F766E] text-white text-xs flex items-center justify-center shrink-0">{n}</span>
      {title}
      {pts && <span className="ml-auto text-xs tabular-nums text-ink-500">{pts}</span>}
    </h3>
    {children}
  </div>
);

const ReviewerMode: React.FC<LessonProps> = ({ onPass, onSummary }) => {
  const [caseId, setCaseId] = useState(ARENA_CASES[0].id);
  const c = ARENA_CASES.find((x) => x.id === caseId) as ArenaCase;
  const [history, setHistory] = useState<Entry[]>(readHistory);
  const [staked, setStaked] = useState(false);
  const [screening, setScreening] = useState<Screening | null>(null);
  const [marked, setMarked] = useState<number[]>([]);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [reply, setReply] = useState<number | null>(null);
  const [score, setScore] = useState<ArenaScore | null>(null);
  const [msg, setMsg] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  const clear = () => {
    setStaked(false);
    setScreening(null);
    setMarked([]);
    setRec(null);
    setReply(null);
    setScore(null);
    setMsg('');
  };
  const pick = (id: string) => {
    setCaseId(id);
    clear();
  };
  const day = today();
  const seenToday = history.some((h) => h.caseId === c.id && h.day === day);
  const wins = history.filter((h) => h.day === day && h.reward > 0).length;
  const canStake = !staked && !score && !seenToday && wins < ARENA_DAILY_WINS;
  const ready = Boolean(screening && rec && reply !== null && marked.length);

  const stake = () => {
    const r = spendVnePoints(ARENA_COST, tx({ vi: 'Đấu trường phản biện khoa học', en: 'Peer review arena', zh: '同行评审竞技场' }));
    if (r.ok) {
      setStaked(true);
      setMsg('');
    } else setMsg(r.message);
  };

  const submit = () => {
    if (!screening || !rec || reply === null) return;
    const s = scoreArena(c, { screening, marked, rec, reply });
    setScore(s);
    let reward = 0;
    if (s.passed) {
      onPass();
      if (staked) {
        const r = claimPracticePoints(ARENA_REWARD, tx({ vi: `Phản biện đạt ${s.total}/100`, en: `Review scored ${s.total}/100`, zh: `评审得分 ${s.total}/100` }));
        if (r.ok) reward = ARENA_REWARD;
        else setMsg(r.message);
      }
    }
    const next = [{ caseId: c.id, day, total: s.total, passed: s.passed, reward }, ...history].slice(0, 60);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };

  useEffect(() => {
    onSummary(
      score
        ? `Reviewer arena, case "${c.title.en}". Total ${score.total}/100 (screening ${score.screening}/20, flaw detection ${score.flaws}/40, recommendation ${score.rec}/20, reply ${score.reply}/20). Planted flaws: ${c.lines.filter((l) => l.flaw).map((l) => l.flaw?.en).join(' | ')}. Student marked: ${marked.map((i) => c.lines[i].t.en).join(' | ')}.`
        : `Reviewer arena, case "${c.title.en}" in progress. Do not reveal the planted flaws; coach the student on how to read a manuscript critically.`,
    );
  }, [score, c, marked, onSummary]);

  const best = (id: string) => Math.max(0, ...history.filter((h) => h.caseId === id).map((h) => h.total));
  const locked = Boolean(score);
  return (
    <div className="space-y-4">
      <SectionCard title={tx({ vi: 'Chọn hồ sơ để phản biện', en: 'Choose a manuscript to review', zh: '选择要评审的稿件' })} icon={<ClipboardList className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {ARENA_CASES.map((x) => {
            const b = best(x.id);
            return (
              <button key={x.id} type="button" aria-pressed={x.id === c.id} onClick={() => pick(x.id)} className={`${choiceCls(x.id === c.id, false)} space-y-1`}>
                <span className="block font-semibold">{tx(x.title)}</span>
                <span className="block text-xs text-ink-500 font-normal">
                  {tx(x.venue)}
                  {b > 0 && <strong className={b >= ARENA_PASS ? ' text-emerald-700 dark:text-emerald-400' : ''}> · {tx({ vi: 'cao nhất', en: 'best', zh: '最高' })} {b}</strong>}
                </span>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title={tx(c.title)} icon={<Gavel className="w-5 h-5 text-[#0F766E]" />}>
        <p className="text-xs text-ink-500">{tx(c.venue)} · {tx({ vi: 'hồ sơ hư cấu', en: 'fictional manuscript', zh: '虚构稿件' })}</p>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2.5 text-xs">
          <Coins className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="flex-1 min-w-[12rem]">
            {staked
              ? tx({ vi: `Đang tính điểm: đạt ${ARENA_PASS}/100 nhận ${ARENA_REWARD} VNE.`, en: `Scored run: reach ${ARENA_PASS}/100 to earn ${ARENA_REWARD} VNE.`, zh: `计分中：达到 ${ARENA_PASS}/100 可得 ${ARENA_REWARD} VNE。` })
              : seenToday
                ? tx({ vi: 'Hôm nay bạn đã xem đáp án hồ sơ này, nên chỉ luyện tập, không tính thưởng.', en: 'You have seen this case’s answers today, so this run is practice only.', zh: '你今天已看过此稿件答案，因此仅供练习。' })
                : wins >= ARENA_DAILY_WINS
                  ? tx({ vi: `Đã đủ ${ARENA_DAILY_WINS} lượt thưởng hôm nay. Bạn vẫn luyện tập miễn phí.`, en: `You have reached today’s ${ARENA_DAILY_WINS} rewards. Practice stays free.`, zh: `今日 ${ARENA_DAILY_WINS} 次奖励已满，仍可免费练习。` })
                  : tx({ vi: `Luyện tập miễn phí. Muốn thi lấy thưởng: vào ${ARENA_COST} VNE, đạt ${ARENA_PASS}/100 nhận ${ARENA_REWARD} VNE (cần tài khoản để nhận).`, en: `Practice is free. To compete: pay ${ARENA_COST} VNE, reach ${ARENA_PASS}/100 and earn ${ARENA_REWARD} VNE (account needed to receive it).`, zh: `练习免费。参赛需 ${ARENA_COST} VNE，达到 ${ARENA_PASS}/100 可得 ${ARENA_REWARD} VNE（领取需账号）。` })}
          </span>
          {canStake && <button type="button" onClick={stake} className={btnGhost}>{tx({ vi: `Thi lấy thưởng (${ARENA_COST} VNE)`, en: `Compete (${ARENA_COST} VNE)`, zh: `参赛（${ARENA_COST} VNE）` })}</button>}
        </div>
        {msg && <Note tone="warn">{msg}</Note>}

        <Step n={1} title={tx({ vi: 'Đọc bản thảo và bấm vào những câu có vấn đề', en: 'Read the manuscript and tap every sentence with a problem', zh: '阅读稿件，点击所有有问题的句子' })} pts={score ? `${score.flaws}/40` : '40'}>
          <ol className="space-y-1.5">
            {c.lines.map((l, i) => {
              const on = marked.includes(i);
              const wrong = locked && on && !l.flaw;
              const missed = locked && !on && l.flaw;
              return (
                <li key={i}>
                  <button
                    type="button"
                    disabled={locked}
                    aria-pressed={on}
                    onClick={() => setMarked((s) => (on ? s.filter((k) => k !== i) : [...s, i]))}
                    className={`w-full text-left rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${locked && l.flaw ? (on ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-amber-500 bg-amber-50 dark:bg-amber-950/30') : wrong ? 'border-red-400 bg-red-50 dark:bg-red-950/30' : on ? 'border-red-500 bg-red-50 dark:bg-red-950/30' : 'border-paper-200 dark:border-ink-800 hover:border-[#0F766E]'}`}
                  >
                    {tx(l.t)}
                    {locked && l.flaw && (
                      <span className="block mt-1.5 text-xs">
                        <strong>{missed ? tx({ vi: 'Bỏ sót. ', en: 'Missed. ', zh: '遗漏。' }) : tx({ vi: 'Đúng. ', en: 'Correct. ', zh: '正确。' })}</strong>
                        {tx(l.flaw)}
                      </span>
                    )}
                    {wrong && <span className="block mt-1.5 text-xs font-semibold">{tx({ vi: 'Câu này không có lỗi.', en: 'This sentence is fine.', zh: '这句话没有问题。' })}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </Step>

        <Step n={2} title={tx({ vi: 'Nếu là biên tập viên, bạn sàng lọc thế nào?', en: 'As the editor, how would you screen it?', zh: '作为编辑，你如何初筛？' })} pts={score ? `${score.screening}/20` : '20'}>
          <div className="flex flex-wrap gap-2">
            {(['send', 'desk'] as Screening[]).map((s) => (
              <button key={s} type="button" disabled={locked} aria-pressed={screening === s} onClick={() => setScreening(s)} className={choiceCls(screening === s, locked, s === c.screening)}>{tx(SCREEN_LABEL[s])}</button>
            ))}
          </div>
          {locked && <p className="text-sm text-ink-700 dark:text-ink-300">{tx(c.screeningWhy)}</p>}
        </Step>

        <Step n={3} title={tx({ vi: 'Kiến nghị của bạn', en: 'Your recommendation', zh: '你的建议' })} pts={score ? `${score.rec}/20` : '20'}>
          <div className="flex flex-wrap gap-2">
            {(['accept', 'minor', 'major', 'reject'] as Recommendation[]).map((r) => (
              <button key={r} type="button" disabled={locked} aria-pressed={rec === r} onClick={() => setRec(r)} className={choiceCls(rec === r, locked, r === c.rec)}>{tx(REC_LABEL[r])}</button>
            ))}
          </div>
          {locked && <p className="text-sm text-ink-700 dark:text-ink-300">{tx(c.recWhy)}</p>}
        </Step>

        <Step n={4} title={tx({ vi: 'Đổi vai thành tác giả: chọn cách trả lời tốt nhất', en: 'Switch to the author: choose the best reply', zh: '换成作者：选择最佳回复' })} pts={score ? `${score.reply}/20` : '20'}>
          <p className="text-sm italic">{tx(c.reply.comment)}</p>
          <div className="grid gap-2">
            {c.reply.options.map((o, i) => (
              <button key={i} type="button" disabled={locked} aria-pressed={reply === i} onClick={() => setReply(i)} className={choiceCls(reply === i, locked, o.pts === 20)}>{tx(o.t)}</button>
            ))}
          </div>
          {locked && <p className="text-sm text-ink-700 dark:text-ink-300">{tx(c.reply.why)}</p>}
        </Step>

        {!score && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={submit} disabled={!ready} className={btnPrimary}><Gavel className="w-4 h-4" /> {tx({ vi: 'Nộp bản phản biện', en: 'Submit review', zh: '提交评审' })}</button>
            {!ready && <span className="text-xs text-ink-500">{tx({ vi: 'Cần trả lời cả 4 bước.', en: 'Answer all four steps.', zh: '请完成全部四步。' })}</span>}
          </div>
        )}
        {score && (
          <div ref={resultRef} className="space-y-3">
            <Note tone={score.passed ? 'good' : 'warn'}>
              <span className="flex flex-wrap items-center gap-2 text-base font-bold">
                {score.passed ? <Trophy className="w-5 h-5" /> : <Gavel className="w-5 h-5" />} {score.total}/100
                <span className="text-sm font-semibold">
                  {score.passed
                    ? tx({ vi: 'Đạt. Bạn phản biện như một chuyên gia cẩn trọng.', en: 'Passed. You reviewed like a careful expert.', zh: '通过。你的评审像一位严谨的专家。' })
                    : tx({ vi: `Chưa đạt ${ARENA_PASS}. Đọc giải thích ở từng câu rồi thử hồ sơ khác.`, en: `Below ${ARENA_PASS}. Read the notes on each sentence, then try another case.`, zh: `未达 ${ARENA_PASS}。阅读各句说明后尝试其他稿件。` })}
                  {staked && score.passed && !msg && ` +${ARENA_REWARD} VNE`}
                </span>
              </span>
            </Note>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => pick(ARENA_CASES[(ARENA_CASES.indexOf(c) + 1) % ARENA_CASES.length].id)} className={btnPrimary}>{tx({ vi: 'Hồ sơ tiếp theo', en: 'Next case', zh: '下一份稿件' })}</button>
              <button type="button" onClick={clear} className={btnGhost}><RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Làm lại hồ sơ này', en: 'Retry this case', zh: '重做此稿件' })}</button>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
};

/* ─────────────── Hồ sơ của tôi ─────────────── */

const GAPS: { id: ResearchGapType; l: Tri }[] = [
  { id: 'theoretical', l: { vi: 'Lý thuyết', en: 'Theoretical', zh: '理论' } },
  { id: 'empirical_conflicting', l: { vi: 'Kết quả trước mâu thuẫn', en: 'Conflicting findings', zh: '以往结论矛盾' } },
  { id: 'contextual_rigorous', l: { vi: 'Bối cảnh có lập luận', en: 'Context with a rationale', zh: '有论证的情境' } },
  { id: 'methodological', l: { vi: 'Phương pháp', en: 'Methodological', zh: '方法' } },
  { id: 'context_only_amateur', l: { vi: 'Chỉ vì chưa ai làm ở đây', en: 'Only “not done here”', zh: '仅因"此地未做"' } },
];
const DESIGNS: { id: DataDesignStrategy; l: Tri }[] = [
  { id: 'cross_sectional_single', l: { vi: 'Khảo sát một đợt, một nguồn', en: 'One-wave, one-source survey', zh: '单次单源调查' } },
  { id: 'multi_wave_lagged', l: { vi: 'Khảo sát nhiều đợt', en: 'Multi-wave survey', zh: '多次调查' } },
  { id: 'dyadic_multisource', l: { vi: 'Nhiều nguồn trả lời', en: 'Multiple respondents or sources', zh: '多来源数据' } },
  { id: 'panel_longitudinal', l: { vi: 'Dữ liệu bảng', en: 'Panel data', zh: '面板数据' } },
  { id: 'randomized_experiment', l: { vi: 'Thực nghiệm ngẫu nhiên', en: 'Randomised experiment', zh: '随机实验' } },
];
const CAUSAL: { id: CausalIdStrategy; l: Tri }[] = [
  { id: 'ols_pls_basic', l: { vi: 'Chỉ OLS/SEM', en: 'OLS/SEM only', zh: '仅 OLS/SEM' } },
  { id: 'controls_fe', l: { vi: 'Biến kiểm soát, hiệu ứng cố định', en: 'Controls and fixed effects', zh: '控制变量与固定效应' } },
  { id: 'did_psm', l: { vi: 'Khác biệt trong khác biệt', en: 'Difference-in-differences', zh: '双重差分' } },
  { id: 'iv_2sls_gmm', l: { vi: 'Biến công cụ', en: 'Instrumental variables', zh: '工具变量' } },
];
const STRATS: { id: RevisionStrategyId; l: Tri }[] = [
  { id: 'robustness_point_by_point', l: { vi: 'Trả lời từng điểm, thêm kiểm định', en: 'Point by point with new tests', zh: '逐点回应并补充检验' } },
  { id: 'narrow_claims_limitations', l: { vi: 'Thu hẹp kết luận', en: 'Narrow the claims', zh: '收窄结论' } },
  { id: 'defensive_pushback', l: { vi: 'Tranh luận, giữ nguyên bài', en: 'Push back, change nothing', zh: '反驳且不修改' } },
];
const VERDICT: Record<'accepted' | 'minor_revision' | 'major_revision' | 'rejected', Tri> = {
  accepted: { vi: 'Thông qua', en: 'Accepted', zh: '通过' },
  minor_revision: { vi: 'Sửa nhỏ', en: 'Minor revision', zh: '小修' },
  major_revision: { vi: 'Sửa lớn', en: 'Major revision', zh: '大修' },
  rejected: { vi: 'Chưa đạt', en: 'Rejected', zh: '未通过' },
};
const ROUNDS: Tri[] = [
  { vi: '1. Sàng lọc', en: '1. Screening', zh: '1. 初筛' },
  { vi: '2. Phương pháp', en: '2. Methods', zh: '2. 方法' },
  { vi: '3. Giải trình', en: '3. Response', zh: '3. 回应' },
  { vi: '4. Phán quyết', en: '4. Verdict', zh: '4. 裁决' },
];

const Select = <X extends string>({ label, value, options, onChange }: { label: string; value: X; options: { id: X; l: string }[]; onChange: (v: X) => void }) => (
  <label className="block text-xs font-semibold space-y-1">
    <span>{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value as X)} className={inputCls}>
      {options.map((o) => <option key={o.id} value={o.id}>{o.l}</option>)}
    </select>
  </label>
);

const MyFileMode: React.FC<LessonProps> = ({ onSummary }) => {
  const [tierId, setTierId] = useState<CouncilTierId>('institutional_grant');
  const [personaId, setPersonaId] = useState<ReviewerPersonaId>('constructive_baseline');
  const [gapType, setGapType] = useState<ResearchGapType>('contextual_rigorous');
  const [soWhat, setSoWhat] = useState(6);
  const [mech, setMech] = useState(true);
  const [chain, setChain] = useState(true);
  const [overlap, setOverlap] = useState(20);
  const [sources, setSources] = useState(6);
  const [n, setN] = useState(200);
  const [k, setK] = useState(5);
  const [f2, setF2] = useState(0.08);
  const [load, setLoad] = useState(0.78);
  const [items, setItems] = useState(4);
  const [corr, setCorr] = useState(0.5);
  const [vif, setVif] = useState(2.4);
  const [design, setDesign] = useState<DataDesignStrategy>('cross_sectional_single');
  const [causal, setCausal] = useState<CausalIdStrategy>('ols_pls_basic');
  const [claims, setClaims] = useState(false);
  const [body, setBody] = useState('');
  const [refs, setRefs] = useState('');
  const [strategy, setStrategy] = useState<RevisionStrategyId>('robustness_point_by_point');

  const tier = COUNCIL_TIERS.find((t) => t.id === tierId) ?? COUNCIL_TIERS[0];
  const persona = REVIEWER_PERSONAS.find((p) => p.id === personaId) ?? REVIEWER_PERSONAS[0];
  const hasText = Boolean(body.trim() && refs.trim());
  const { psy, res } = useMemo(() => {
    const gap = evaluateResearchGap({ tier, gapType, soWhatScore: soWhat, jargonOverlapPct: overlap, hasMediatorOrModerator: mech, hasAlignmentChain: chain, verifiedPrimarySourcesCount: sources });
    const psyR = evaluatePsychometrics({ tier, sampleN: n, arrowsK: k, effectSizeF2: f2, avgFactorLoading: load, itemsPerConstruct: items, interConstructCorr: corr, maxVif: vif, dataDesign: design, causalStrategy: causal, claimsCausality: claims });
    // Chưa dán bài thì giữ điểm trích dẫn trung tính 80 thay vì phạt như bài không có trích dẫn nào.
    const auditR = auditAcademicManuscript({ bodyText: body, referenceList: refs, vnAuthorStyle: 'full_name_vn' });
    const audit = hasText ? auditR : { ...auditR, integrityScore: 80, academicToneScore: 80, orphanInText: [] };
    return { psy: psyR, res: runFourRoundPeerReview({ tier, gapEval: gap, psychEval: psyR, auditEval: audit, persona, revisionStrategy: strategy }) };
  }, [tier, gapType, soWhat, overlap, mech, chain, sources, n, k, f2, load, items, corr, vif, design, causal, claims, body, refs, hasText, persona, strategy]);

  const issues: Tri[] = [];
  if (gapType === 'context_only_amateur') issues.push({ vi: 'Khoảng trống chỉ dựa vào địa điểm. Nêu cơ chế khiến kết quả ở đây khác đi (Bài 1).', en: 'The gap rests on place alone. State a mechanism that would change results here (Lesson 1).', zh: '研究空白仅基于地点。请说明会改变结果的机制（第 1 课）。' });
  if (!chain) issues.push({ vi: 'Vấn đề, câu hỏi, lý thuyết và phương pháp chưa nối với nhau.', en: 'Problem, questions, theory and method are not linked.', zh: '问题、研究问题、理论与方法未衔接。' });
  if (psy.statisticalPowerPct < 80) issues.push({ vi: `Lực thống kê ${psy.statisticalPowerPct}%. Cần khoảng ${psy.recommendedMinN} người (Bài 2).`, en: `Power is ${psy.statisticalPowerPct}%. About ${psy.recommendedMinN} people are needed (Lesson 2).`, zh: `统计功效 ${psy.statisticalPowerPct}%，约需 ${psy.recommendedMinN} 人（第 2 课）。` });
  if (psy.ave < 0.5) issues.push({ vi: `AVE ${num(psy.ave, 2)} dưới 0,50 (Bài 3).`, en: `AVE of ${num(psy.ave, 2)} is below 0.50 (Lesson 3).`, zh: `AVE 为 ${num(psy.ave, 2)}，低于 0.50（第 3 课）。` });
  if (psy.htmtRatio > 0.85) issues.push({ vi: `HTMT ước tính ${num(psy.htmtRatio, 2)} vượt 0,85 (Bài 3).`, en: `Estimated HTMT of ${num(psy.htmtRatio, 2)} exceeds 0.85 (Lesson 3).`, zh: `估计 HTMT 为 ${num(psy.htmtRatio, 2)}，超过 0.85（第 3 课）。` });
  if (vif > 5) issues.push({ vi: `VIF ${num(vif, 1)} vượt 5.`, en: `VIF of ${num(vif, 1)} exceeds 5.`, zh: `VIF 为 ${num(vif, 1)}，超过 5。` });
  if (design === 'cross_sectional_single') issues.push({ vi: 'Một nguồn, một thời điểm: chuẩn bị câu trả lời về sai lệch phương pháp chung (Bài 3).', en: 'One source, one time: prepare an answer on common method bias (Lesson 3).', zh: '单一来源、单一时点：准备好关于共同方法偏差的回答（第 3 课）。' });
  if (claims && (causal === 'ols_pls_basic' || causal === 'controls_fe') && design !== 'randomized_experiment') issues.push({ vi: 'Kết luận nhân quả nhưng chưa có thiết kế định danh (Bài 4).', en: 'A causal claim without an identification design (Lesson 4).', zh: '提出因果结论但缺少识别设计（第 4 课）。' });

  useEffect(() => {
    onSummary(`Own manuscript before council "${tier.titleEn}", reviewer "${persona.titleEn}": overall ${res.overallScore}/100, verdict ${res.verdict}. Rounds: ${res.rounds.map((r) => `${r.nameEn} ${r.score}`).join('; ')}. Weakest: ${res.weakestPillarEn}. Issues: ${issues.map((i) => i.en).join(' | ') || 'none'}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res, tier, persona, onSummary]);

  return (
    <div className="space-y-4">
      <SectionCard title={tx({ vi: 'Khai hồ sơ nghiên cứu', en: 'Describe your study', zh: '填写研究信息' })} icon={<UserCheck className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Select label={tx({ vi: 'Cấp hội đồng', en: 'Council level', zh: '评审级别' })} value={tierId} onChange={setTierId} options={COUNCIL_TIERS.map((t) => ({ id: t.id, l: tx({ vi: t.titleVi, en: t.titleEn, zh: TIER_ZH[t.id] }) }))} />
          <Select label={tx({ vi: 'Người phản biện chính', en: 'Lead reviewer', zh: '主审' })} value={personaId} onChange={setPersonaId} options={REVIEWER_PERSONAS.map((p) => ({ id: p.id, l: tx({ vi: p.titleVi, en: p.titleEn, zh: PERSONA_ZH[p.id].title }) }))} />
          <Select label={tx({ vi: 'Loại khoảng trống', en: 'Type of gap', zh: '研究空白类型' })} value={gapType} onChange={setGapType} options={GAPS.map((g) => ({ id: g.id, l: tx(g.l) }))} />
          <Select label={tx({ vi: 'Thiết kế dữ liệu', en: 'Data design', zh: '数据设计' })} value={design} onChange={setDesign} options={DESIGNS.map((g) => ({ id: g.id, l: tx(g.l) }))} />
          <Select label={tx({ vi: 'Định danh nhân quả', en: 'Causal identification', zh: '因果识别' })} value={causal} onChange={setCausal} options={CAUSAL.map((g) => ({ id: g.id, l: tx(g.l) }))} />
          <Select label={tx({ vi: 'Cách trả lời phản biện', en: 'How you reply to reviewers', zh: '回应审稿人的方式' })} value={strategy} onChange={setStrategy} options={STRATS.map((g) => ({ id: g.id, l: tx(g.l) }))} />
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: persona.descVi, en: persona.descEn, zh: PERSONA_ZH[persona.id].desc })}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-3">
          <Slider label={tx({ vi: 'Ý nghĩa đóng góp (tự chấm)', en: 'Contribution (self-rated)', zh: '贡献意义（自评）' })} value={soWhat} min={1} max={10} step={1} onChange={setSoWhat} display={String(soWhat)} />
          <Slider label={tx({ vi: 'Trùng với thang đo, mô hình đã có', en: 'Overlap with existing models', zh: '与已有模型重叠' })} value={overlap} min={0} max={80} step={5} onChange={setOverlap} display={`${overlap}%`} />
          <Slider label={tx({ vi: 'Nguồn gốc đã kiểm chứng', en: 'Verified primary sources', zh: '已核实的一手文献' })} value={sources} min={0} max={15} step={1} onChange={setSources} display={String(sources)} />
          <Slider label={tx({ vi: 'Cỡ mẫu', en: 'Sample size', zh: '样本量' })} value={n} min={30} max={1000} step={10} onChange={setN} display={String(n)} />
          <Slider label={tx({ vi: 'Số biến dự báo', en: 'Predictors', zh: '预测变量数' })} value={k} min={1} max={12} step={1} onChange={setK} display={String(k)} />
          <Slider label={tx({ vi: 'Hiệu ứng f² nhỏ nhất đáng quan tâm', en: 'Smallest f² of interest', zh: '关注的最小 f²' })} value={f2} min={0.01} max={0.35} step={0.01} onChange={setF2} display={num(f2, 2)} />
          <Slider label={tx({ vi: 'Hệ số tải trung bình', en: 'Average loading', zh: '平均因子载荷' })} value={load} min={0.45} max={0.92} step={0.01} onChange={setLoad} display={num(load, 2)} />
          <Slider label={tx({ vi: 'Số mục hỏi mỗi khái niệm', en: 'Items per construct', zh: '每构念题项数' })} value={items} min={2} max={7} step={1} onChange={setItems} display={String(items)} />
          <Slider label={tx({ vi: 'Tương quan lớn nhất giữa hai khái niệm', en: 'Largest construct correlation', zh: '构念间最大相关' })} value={corr} min={0.2} max={0.88} step={0.01} onChange={setCorr} display={num(corr, 2)} />
          <Slider label={tx({ vi: 'VIF lớn nhất', en: 'Highest VIF', zh: '最大 VIF' })} value={vif} min={1.2} max={7.5} step={0.1} onChange={setVif} display={num(vif, 1)} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Toggle checked={mech} onChange={setMech} label={tx({ vi: 'Có biến trung gian hoặc điều tiết', en: 'Has a mediator or moderator', zh: '含中介或调节变量' })} />
          <Toggle checked={chain} onChange={setChain} label={tx({ vi: 'Vấn đề, câu hỏi, lý thuyết, phương pháp khớp nhau', en: 'Problem, questions, theory and method align', zh: '问题、理论与方法一致' })} />
          <Toggle checked={claims} onChange={setClaims} label={tx({ vi: 'Bài kết luận về nhân quả', en: 'Makes a causal claim', zh: '提出因果结论' })} />
        </div>
        <details className="rounded-lg border border-paper-300 dark:border-ink-700 px-3 py-2">
          <summary className="text-sm font-semibold cursor-pointer">{tx({ vi: 'Dán thêm bài và danh mục tài liệu (không bắt buộc, không rời máy)', en: 'Add your text and references (optional, stays on your device)', zh: '粘贴正文与参考文献（可选，不离开设备）' })}</summary>
          <div className="grid lg:grid-cols-2 gap-3 py-2">
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} aria-label={tx({ vi: 'Phần thân bài', en: 'Body text', zh: '正文' })} placeholder={tx({ vi: 'Phần thân bài', en: 'Body text', zh: '正文' })} className={inputCls} />
            <textarea value={refs} onChange={(e) => setRefs(e.target.value)} rows={6} aria-label={tx({ vi: 'Danh mục tài liệu', en: 'References', zh: '参考文献' })} placeholder={tx({ vi: 'Danh mục tài liệu, mỗi mục một dòng', en: 'References, one per line', zh: '参考文献，每行一条' })} className={inputCls} />
          </div>
        </details>
      </SectionCard>

      <SectionCard
        title={tx({ vi: 'Kết quả 4 vòng', en: 'Four-round result', zh: '四轮结果' })}
        icon={<Gavel className="w-5 h-5 text-[#0F766E]" />}
        right={<Pill tone={res.verdict === 'accepted' ? 'good' : res.verdict === 'rejected' ? 'bad' : 'warn'}>{tx(VERDICT[res.verdict])}</Pill>}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Điểm chung', en: 'Overall', zh: '总分' })} value={`${res.overallScore}/100`} tone={res.passedBenchmark ? 'good' : 'default'} hint={`${tx({ vi: 'mức đạt', en: 'pass mark', zh: '及格线' })} ${tier.passingScore}`} />
          <Stat label={tx({ vi: 'Lực thống kê', en: 'Power', zh: '统计功效' })} value={`${num(psy.statisticalPowerPct, 1)}%`} tone={psy.statisticalPowerPct >= 80 ? 'good' : 'bad'} />
          <Stat label="CR / AVE" value={`${num(psy.compositeReliability, 2)} / ${num(psy.ave, 2)}`} tone={psy.ave >= 0.5 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'HTMT ước tính', en: 'Estimated HTMT', zh: '估计 HTMT' })} value={num(psy.htmtRatio, 2)} tone={psy.htmtRatio <= 0.85 ? 'good' : 'bad'} />
        </div>
        <HBars ariaLabel={tx({ vi: 'Điểm từng vòng', en: 'Score by round', zh: '各轮得分' })} fmt={(v) => String(Math.round(v))} rows={res.rounds.map((r, i) => ({ label: tx(ROUNDS[i]), value: r.score, color: r.status === 'pass' ? '#059669' : r.status === 'reject' ? '#dc2626' : '#d97706' }))} />
        {issues.length ? (
          <Note tone="warn">
            <strong>{tx({ vi: 'Chuẩn bị trả lời trước khi ra hội đồng:', en: 'Prepare answers before the council:', zh: '答辩前请准备：' })}</strong>
            <ul className="list-disc pl-5 mt-1 space-y-0.5">{issues.map((x) => <li key={x.en}>{tx(x)}</li>)}</ul>
          </Note>
        ) : (
          <Note tone="good"><CheckCircle2 className="inline w-4 h-4 mr-1" />{tx({ vi: 'Không thấy điểm yếu lớn trong những gì bạn khai.', en: 'No major weakness in what you described.', zh: '在你所填信息中未见重大弱点。' })}</Note>
        )}
        <p className="text-xs text-ink-500">{tx({ vi: 'Lực thống kê, CR, AVE được tính bằng công thức. Điểm từng vòng là thang chấm luyện tập của VNEconomics, không phải dự báo kết quả thật.', en: 'Power, CR and AVE come from formulas. Round scores are VNEconomics practice rubrics, not a forecast of a real decision.', zh: '统计功效、CR、AVE 由公式计算。各轮得分为 VNEconomics 练习评分，并非真实结果预测。' })}</p>
      </SectionCard>
    </div>
  );
};

export const ArenaLesson: React.FC<LessonProps> = (props) => {
  const [mode, setMode] = useState<'reviewer' | 'mine'>('reviewer');
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Muốn bài mình đứng vững, hãy tập ngồi ghế phản biện', en: 'To defend your paper, first sit in the reviewer’s chair', zh: '想让论文站得住，先坐上审稿人的椅子' })}>
        <p>{tx({ vi: 'Phản biện tốt tìm đúng lỗi và không bắt lỗi oan. Vì vậy điểm vòng tìm lỗi trừ cả câu bỏ sót lẫn câu đánh dấu nhầm.', en: 'A good reviewer finds the real problems without false alarms, so the flaw score drops for both misses and wrong marks.', zh: '好的审稿人能找出真正的问题又不误判，因此遗漏和误标都会扣分。' })}</p>
      </Explain>
      <Seg options={[{ id: 'reviewer' as const, label: tx({ vi: 'Tôi là phản biện', en: 'I am the reviewer', zh: '我是审稿人' }) }, { id: 'mine' as const, label: tx({ vi: 'Hồ sơ của tôi', en: 'My own study', zh: '我的研究' }) }]} value={mode} onChange={setMode} />
      {mode === 'reviewer' ? <ReviewerMode {...props} /> : <MyFileMode {...props} />}
      {props.done && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {tx({ vi: 'Bạn đã hoàn thành bài này.', en: 'You have completed this lesson.', zh: '你已完成本课。' })}</p>}
    </div>
  );
};
