/** Thi thử có tính giờ: bài đang làm được lưu trên máy nên tải lại trang vẫn tiếp tục được. */
import React, { useEffect, useRef, useState } from 'react';
import { Check, Flag, Play, Send, Timer, X } from 'lucide-react';
import { tx, type SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import { Bar, BTN, BTN_GHOST, CARD, fmt } from '../../game/hub/hubUi.tsx';
import { CORE_DOMAINS, type CoreDomain } from '../practiceContent.ts';
import { buildExam, coreDomainOf, correctSet, getExamLogs, saveExamLog, savePracticeSession, settleAnswer, type PracticeQuestion } from '../practiceEngine.ts';
import { newSeed } from '../practiceModels.ts';
import { fmtNum, isRight, NumberField, Options, QuestionHead, Solution } from './QuestionPlayer.tsx';
import { Choice, claimAnswerPoints, domainOptions, Quests, type SectionProps } from './practiceUi.tsx';

const KEY_RUN = 'vne_practice_exam_run_v1';
/** Phút cho mỗi loại câu. */
const MIN_CHOICE = 1;
const MIN_NUMERIC = 2.5;

interface Answer {
  picked: number[];
  text: string;
}
interface ExamRun {
  questions: PracticeQuestion[];
  domain: 'all' | CoreDomain;
  lang: SupportedLanguage;
  startedAt: number;
  endsAt: number;
  answers: Record<number, Answer>;
  flags: number[];
  at: number;
}
interface Report {
  run: ExamRun;
  marks: boolean[];
  points: number;
}

const EMPTY: Answer = { picked: [], text: '' };
const answered = (a?: Answer) => !!a && (a.picked.length > 0 || a.text.trim() !== '');
const loadRun = (): ExamRun | null => {
  try {
    const r = JSON.parse(localStorage.getItem(KEY_RUN) || 'null') as ExamRun | null;
    return r && Array.isArray(r.questions) && r.questions.length ? r : null;
  } catch {
    return null;
  }
};
const storeRun = (r: ExamRun | null) => {
  try {
    if (r) localStorage.setItem(KEY_RUN, JSON.stringify(r));
    else localStorage.removeItem(KEY_RUN);
  } catch {
    // Không lưu được: bài thi vẫn làm tiếp trong thẻ này
  }
};
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const outOf10 = (score: number, total: number) => fmt((score / Math.max(1, total)) * 10, 1);

export const ExamSection: React.FC<SectionProps> = (p) => {
  const [run, setRunState] = useState<ExamRun | null>(loadRun);
  const [report, setReport] = useState<Report | null>(null);
  const [count, setCount] = useState<10 | 20 | 30>(20);
  const [domain, setDomain] = useState<'all' | CoreDomain>('all');
  const [now, setNow] = useState(Date.now);
  const [confirming, setConfirming] = useState(false);
  const submitted = useRef(false);

  const setRun = (r: ExamRun | null) => {
    storeRun(r);
    setRunState(r);
  };
  const start = () => {
    const questions = buildExam([...p.bank, ...(p.lang === 'zh' ? [] : p.articles)], domain, count, newSeed(), p.lang);
    const minutes = Math.ceil(questions.reduce((s, q) => s + (q.problem ? MIN_NUMERIC : MIN_CHOICE), 0));
    const t = Date.now();
    submitted.current = false;
    setReport(null);
    setConfirming(false);
    setNow(t);
    setRun({ questions, domain, lang: p.lang, startedAt: t, endsAt: t + minutes * 60_000, answers: {}, flags: [], at: 0 });
  };
  const submit = (r: ExamRun) => {
    if (submitted.current) return;
    submitted.current = true;
    const marks = r.questions.map((q, i) => isRight(q, (r.answers[i] ?? EMPTY).picked, (r.answers[i] ?? EMPTY).text, r.lang));
    const score = marks.filter(Boolean).length;
    r.questions.forEach((q, i) => settleAnswer(q, marks[i]));
    const points = claimAnswerPoints(score, 'Practice: mock exam');
    // Bỏ trống quá nửa đề thì không tính là một phiên luyện tập
    if (r.questions.filter((_, i) => answered(r.answers[i])).length * 2 >= r.questions.length) savePracticeSession(r.domain, score, r.questions.length, points);
    saveExamLog({ at: Date.now(), domain: r.domain, score, total: r.questions.length, seconds: Math.round((Math.min(Date.now(), r.endsAt) - r.startedAt) / 1000) });
    setRun(null);
    setReport({ run: r, marks, points });
    p.refresh();
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [run]);
  useEffect(() => {
    if (run && now >= run.endsAt) submit(run);
  });

  if (run) {
    const i = run.at;
    const q = run.questions[i];
    const a = run.answers[i] ?? EMPTY;
    const put = (next: Answer) => setRun({ ...run, answers: { ...run.answers, [i]: next } });
    const go = (at: number) => {
      setConfirming(false);
      setRun({ ...run, at });
    };
    const blank = run.questions.filter((_, k) => !answered(run.answers[k])).length;
    const flagged = run.flags.includes(i);
    const low = run.endsAt - now < 60_000;
    return (
      <div className="grid lg:grid-cols-[1fr_17rem] gap-5 items-start">
        <section className={`${CARD} space-y-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold tabular-nums">{tx({ vi: `Câu ${i + 1}/${run.questions.length}`, en: `Question ${i + 1} of ${run.questions.length}`, zh: `第 ${i + 1}/${run.questions.length} 题` })}</p>
            <button
              type="button"
              aria-pressed={flagged}
              onClick={() => setRun({ ...run, flags: flagged ? run.flags.filter((x) => x !== i) : [...run.flags, i] })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${flagged ? 'bg-amber-400 text-[#0B1F3F]' : 'hover:bg-paper-200 dark:hover:bg-ink-800'}`}
            >
              <Flag className="w-4 h-4" /> {flagged ? tx({ vi: 'Đã đánh dấu', en: 'Flagged', zh: '已标记' }) : tx({ vi: 'Xem lại sau', en: 'Flag for review', zh: '标记待查' })}
            </button>
          </div>
          <div className="space-y-4" key={i}>
            <QuestionHead q={q} />
            {q.problem ? (
              <NumberField q={q} text={a.text} lang={run.lang} onText={(text) => put({ ...a, text })} onEnter={() => i + 1 < run.questions.length && go(i + 1)} />
            ) : (
              <Options
                q={q}
                picked={a.picked}
                onPick={(k) => put({ ...a, picked: correctSet(q).length > 1 ? (a.picked.includes(k) ? a.picked.filter((x) => x !== k) : [...a.picked, k]) : [k] })}
              />
            )}
          </div>
          <div className="flex justify-between gap-2">
            <button type="button" disabled={i === 0} onClick={() => go(i - 1)} className={BTN_GHOST}>
              {tx({ vi: 'Câu trước', en: 'Previous', zh: '上一题' })}
            </button>
            {i + 1 < run.questions.length && (
              <button type="button" onClick={() => go(i + 1)} className={BTN}>
                {tx({ vi: 'Câu sau', en: 'Next', zh: '下一题' })}
              </button>
            )}
          </div>
        </section>
        <aside className={`${CARD} space-y-4 lg:sticky lg:top-24 order-first lg:order-none`}>
          <p className={`text-2xl font-bold tabular-nums inline-flex items-center gap-2 ${low ? 'text-red-700 dark:text-red-400' : ''}`} role="timer">
            <Timer className="w-6 h-6" /> {clock(run.endsAt - now)}
          </p>
          <div className="grid grid-cols-10 lg:grid-cols-6 gap-1.5">
            {run.questions.map((_, k) => {
              const has = answered(run.answers[k]);
              const flag = run.flags.includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => go(k)}
                  aria-current={k === i ? 'step' : undefined}
                  aria-label={`${tx({ vi: 'Câu', en: 'Question', zh: '题' })} ${k + 1}${has ? `, ${tx({ vi: 'đã trả lời', en: 'answered', zh: '已作答' })}` : ''}${flag ? `, ${tx({ vi: 'đánh dấu', en: 'flagged', zh: '已标记' })}` : ''}`}
                  className={`relative h-8 rounded text-xs font-bold tabular-nums ${has ? 'bg-[#146EBE] text-white' : 'bg-paper-200 dark:bg-ink-800'} ${k === i ? 'ring-2 ring-offset-2 ring-[#146EBE] dark:ring-offset-ink-900' : ''}`}
                >
                  {k + 1}
                  {flag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white dark:border-ink-900" />}
                </button>
              );
            })}
          </div>
          {confirming ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold">{blank ? tx({ vi: `Còn ${blank} câu chưa làm. Nộp luôn?`, en: `${blank} unanswered. Submit anyway?`, zh: `还有 ${blank} 题未作答，确定交卷？` }) : tx({ vi: 'Nộp bài và xem điểm?', en: 'Submit and see your mark?', zh: '交卷并查看成绩？' })}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => submit(run)} className={BTN}>{tx({ vi: 'Nộp', en: 'Submit', zh: '交卷' })}</button>
                <button type="button" onClick={() => setConfirming(false)} className={BTN_GHOST}>{tx({ vi: 'Làm tiếp', en: 'Keep going', zh: '继续作答' })}</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={`${BTN} w-full`}>
              <Send className="w-4 h-4" /> {tx({ vi: 'Nộp bài', en: 'Submit', zh: '交卷' })}
            </button>
          )}
        </aside>
      </div>
    );
  }

  if (report) {
    const { run: r, marks, points } = report;
    const score = marks.filter(Boolean).length;
    const rows = CORE_DOMAINS.map((c) => {
      const idx = r.questions.map((q, k) => (coreDomainOf(q.domain) === c.id ? k : -1)).filter((k) => k >= 0);
      return { c, n: idx.length, ok: idx.filter((k) => marks[k]).length };
    }).filter((x) => x.n);
    return (
      <div className="space-y-5">
        <section className={`${CARD} grid md:grid-cols-[auto_1fr] gap-x-10 gap-y-5 items-center`}>
          <div>
            <p className="font-serif text-5xl font-bold tabular-nums">{outOf10(score, marks.length)}<span className="text-xl text-ink-600 dark:text-ink-400">/10</span></p>
            <p className="text-sm mt-1">
              {tx({ vi: `Đúng ${score}/${marks.length} câu`, en: `${score} of ${marks.length} correct`, zh: `答对 ${score}/${marks.length} 题` })}
              {points > 0 && `, +${points} VNE`}
            </p>
          </div>
          <ul className="space-y-2.5">
            {rows.map((x) => (
              <li key={x.c.id} className="grid grid-cols-[9rem_1fr_3rem] sm:grid-cols-[13rem_1fr_3rem] items-center gap-3 text-sm">
                <span className="truncate">{tx(x.c.label)}</span>
                <Bar value={x.ok} max={x.n} label={tx(x.c.label)} />
                <span className="text-right tabular-nums font-semibold">{x.ok}/{x.n}</span>
              </li>
            ))}
          </ul>
        </section>
        <Quests {...p} onlyReady />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={start} className={BTN}>
            <Play className="w-4 h-4" /> {tx({ vi: 'Thi đề mới', en: 'New paper', zh: '新试卷' })}
          </button>
          <button type="button" onClick={() => setReport(null)} className={BTN_GHOST}>{tx({ vi: 'Đổi cấu hình', en: 'Change setup', zh: '更改设置' })}</button>
        </div>
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Xem lại từng câu', en: 'Review each question', zh: '逐题回顾' })}</h2>
          {r.questions.map((q, k) => {
            const a = r.answers[k] ?? EMPTY;
            return (
              <details key={k} open={!marks[k]} className={CARD}>
                <summary className="cursor-pointer flex items-start gap-3 text-sm font-semibold">
                  {marks[k] ? <Check className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label={tx({ vi: 'Đúng', en: 'Correct', zh: '正确' })} /> : <X className="w-5 h-5 shrink-0 text-red-700 dark:text-red-400" aria-label={tx({ vi: 'Sai', en: 'Wrong', zh: '错误' })} />}
                  <span>{k + 1}. {q.prompt}</span>
                </summary>
                <div className="mt-4 space-y-4">
                  {q.problem ? <p className="text-sm">{tx({ vi: 'Bạn trả lời:', en: 'Your answer:', zh: '你的答案：' })} <strong>{a.text || '—'}</strong>{a.text ? ` ${q.problem.unit}` : ''}</p> : <Options q={q} picked={a.picked} onPick={() => {}} reveal />}
                  <Solution q={q} lang={r.lang} />
                </div>
              </details>
            );
          })}
        </section>
      </div>
    );
  }

  const logs = getExamLogs();
  const best = logs.length ? Math.max(...logs.map((l) => l.score / l.total)) : 0;
  return (
    <section className={`${CARD} space-y-5`}>
      <Choice<10 | 20 | 30> label={tx({ vi: 'Số câu', en: 'Questions', zh: '题数' })} value={count} options={([10, 20, 30] as const).map((v) => ({ v, label: String(v) }))} onChange={setCount} />
      <Choice label={tx({ vi: 'Phạm vi', en: 'Scope', zh: '范围' })} value={domain} options={domainOptions()} onChange={setDomain} />
      <p className="text-sm max-w-2xl">
        {tx({
          vi: 'Khoảng 30% là bài tính toán. Mỗi câu trắc nghiệm có 1 phút, mỗi bài tính 2,5 phút, dùng chung một đồng hồ. Bài được lưu trên máy: lỡ tải lại trang vẫn làm tiếp được, nhưng đồng hồ không dừng.',
          en: 'About 30% are calculation problems. The clock allows 1 minute per quiz question and 2.5 per problem, pooled. Your paper is saved on this device, so a reload does not lose it, but the clock keeps running.',
          zh: '约 30% 为计算题。每道选择题 1 分钟、每道计算题 2.5 分钟，合并计时。试卷保存在本机，刷新页面可继续作答，但计时不会暂停。',
        })}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={start} className={BTN}>
          <Play className="w-4 h-4" /> {tx({ vi: 'Bắt đầu thi', en: 'Start the exam', zh: '开始考试' })}
        </button>
        {logs.length > 0 && <p className="text-sm">{tx({ vi: `Đã thi ${logs.length} lần, điểm cao nhất ${fmtNum(best * 10, p.lang, 1)}/10.`, en: `${logs.length} taken, best mark ${fmtNum(best * 10, p.lang, 1)}/10.`, zh: `已考 ${logs.length} 次，最高 ${fmtNum(best * 10, p.lang, 1)}/10。` })}</p>}
      </div>
    </section>
  );
};
