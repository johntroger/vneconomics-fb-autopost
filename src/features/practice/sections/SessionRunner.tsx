/** Chạy một loạt câu hỏi, ghi kết quả từng câu, cộng điểm khi xong và tổng kết. */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, RotateCcw, Timer, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { hasRegisteredAccount } from '../../game/vneGameService.ts';
import { Bar, BTN, BTN_GHOST, CARD } from '../../game/hub/hubUi.tsx';
import { ANSWER_POINTS_CAP, sectionPath, type CoreDomain } from '../practiceContent.ts';
import { savePracticeSession, settleAnswer, type MistakeEntry, type PracticeQuestion } from '../practiceEngine.ts';
import { QuestionPlayer, type AnswerResult } from './QuestionPlayer.tsx';
import { answerPointsToday, claimAnswerPoints, Quests, type SectionProps } from './practiceUi.tsx';

const BLITZ_SECONDS = 60;

interface Row {
  q: PracticeQuestion;
  r: AnswerResult;
  moved: MistakeEntry | null;
}

export const SessionRunner: React.FC<
  Pick<SectionProps, 'lang' | 'refresh' | 'notify'> & {
    questions: PracticeQuestion[];
    domain: 'all' | CoreDomain;
    reason: string;
    blitz?: boolean;
    again: { label: string; run: () => void } | null;
    onExit: () => void;
  }
> = ({ questions, domain, reason, blitz, again, onExit, lang, refresh, notify }) => {
  const [index, setIndex] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [left, setLeft] = useState(BLITZ_SECONDS);
  const [earned, setEarned] = useState<number | null>(null);
  const closed = useRef(false);
  const q = questions[index];
  const done = earned !== null;

  const finish = (list: Row[]) => {
    if (closed.current) return;
    closed.current = true;
    const score = list.filter((x) => x.r.ok && !x.r.hinted).length;
    const pts = claimAnswerPoints(score, reason);
    if (list.length) savePracticeSession(domain, score, list.length, pts);
    setEarned(pts);
    refresh();
    window.scrollTo({ top: 0 });
  };

  const answer = (r: AnswerResult) => {
    // Đúng nhờ xem công thức thì không ghi vào thống kê và không gỡ câu sai
    const moved = r.ok && r.hinted ? null : settleAnswer(q, r.ok, { c: r.c, s: r.seconds });
    const next = [...rows, { q, r, moved }];
    setRows(next);
    if (blitz) window.setTimeout(() => (index + 1 < questions.length ? setIndex(index + 1) : finish(next)), r.ok ? 500 : 1300);
  };

  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  useEffect(() => {
    if (!blitz) return;
    const end = Date.now() + BLITZ_SECONDS * 1000;
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        window.clearInterval(id);
        finish(rowsRef.current);
      }
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) {
    const ok = rows.filter((x) => x.r.ok && !x.r.hinted).length;
    const overconfident = rows.filter((x) => !x.r.ok && x.r.c === 'sure').length;
    const cleared = rows.filter((x) => x.moved?.resolved).length;
    return (
      <section className={`${CARD} space-y-5`} aria-live="polite">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold">
            {rows.length ? tx({ vi: `Đúng ${ok}/${rows.length} câu`, en: `${ok} of ${rows.length} correct`, zh: `答对 ${ok}/${rows.length} 题` }) : tx({ vi: 'Hết giờ, chưa có câu trả lời nào', en: 'Time is up with no answers', zh: '时间到，尚未作答' })}
          </h2>
          <p className="text-sm text-ink-700 dark:text-ink-300">
            {[
              earned > 0
                ? tx({ vi: `Được cộng ${earned} VNE.`, en: `${earned} VNE added.`, zh: `获得 ${earned} VNE。` })
                : ok > 0 && !hasRegisteredAccount()
                  ? tx({ vi: 'Đăng nhập để phiên sau được cộng điểm VNE.', en: 'Sign in to earn VNE Points from your next session.', zh: '登录后，下次练习即可获得 VNE 积分。' })
                  : ok > 0 && answerPointsToday() >= ANSWER_POINTS_CAP
                    ? tx({ vi: `Hôm nay đã đủ ${ANSWER_POINTS_CAP} VNE từ câu trả lời.`, en: `You have reached today's ${ANSWER_POINTS_CAP} VNE from answers.`, zh: `今日答题积分已达 ${ANSWER_POINTS_CAP} VNE 上限。` })
                    : '',
              overconfident ? tx({ vi: `${overconfident} câu bạn rất chắc nhưng sai: nên xem lại trước.`, en: `${overconfident} answered very sure but wrong: review these first.`, zh: `有 ${overconfident} 题非常确定却答错：请优先复习。` }) : '',
              cleared ? tx({ vi: `Đã gỡ ${cleared} câu khỏi kho câu sai.`, en: `${cleared} cleared from your mistakes.`, zh: `已从错题中移除 ${cleared} 题。` }) : '',
            ].filter(Boolean).join(' ')}
          </p>
        </div>
        <Quests lang={lang} refresh={refresh} notify={notify} onlyReady />
        <ol className="divide-y divide-paper-200 dark:divide-ink-800">
          {rows.map((x, i) => (
            <li key={i} className="flex items-start gap-3 py-2.5 text-sm">
              {x.r.ok ? <Check className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label={tx({ vi: 'Đúng', en: 'Correct', zh: '正确' })} /> : <X className="w-5 h-5 shrink-0 text-red-700 dark:text-red-400" aria-label={tx({ vi: 'Sai', en: 'Wrong', zh: '错误' })} />}
              <span className="line-clamp-2">{x.q.problem ? x.q.problem.title : x.q.prompt}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          {again && (
            <button type="button" onClick={again.run} className={BTN}>
              <RotateCcw className="w-4 h-4" /> {again.label}
            </button>
          )}
          {rows.some((x) => !x.r.ok) && (
            <Link to={sectionPath('mistakes')} className={BTN_GHOST} onClick={onExit}>
              {tx({ vi: 'Xem câu sai', en: 'See mistakes', zh: '查看错题' })}
            </Link>
          )}
          <button type="button" onClick={onExit} className={BTN_GHOST}>
            {tx({ vi: 'Xong', en: 'Done', zh: '完成' })}
          </button>
        </div>
      </section>
    );
  }

  if (!q) return null;
  const last = index + 1 >= questions.length;
  return (
    <section className={`${CARD} space-y-5 max-w-3xl mx-auto`}>
      <div className="flex items-center gap-3">
        {blitz ? (
          <>
            <Timer className="w-5 h-5 text-[#146EBE] dark:text-sky-300" />
            <Bar className="flex-1" value={left} max={BLITZ_SECONDS} label={tx({ vi: 'Thời gian còn lại', en: 'Time left', zh: '剩余时间' })} />
            <span className="text-sm font-bold tabular-nums w-10 text-right">{left}s</span>
          </>
        ) : (
          <>
            <Bar className="flex-1" value={rows.length} max={questions.length} label={tx({ vi: 'Tiến độ phiên', en: 'Session progress', zh: '练习进度' })} />
            <span className="text-sm font-semibold tabular-nums">{index + 1}/{questions.length}</span>
          </>
        )}
        <button type="button" onClick={onExit} aria-label={tx({ vi: 'Thoát phiên', en: 'Leave session', zh: '退出练习' })} className="p-1.5 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800">
          <X className="w-5 h-5" />
        </button>
      </div>
      <QuestionPlayer
        key={index}
        q={q}
        lang={lang}
        blitz={blitz}
        nextLabel={last ? tx({ vi: 'Xem kết quả', en: 'See results', zh: '查看结果' }) : tx({ vi: 'Câu tiếp', en: 'Next', zh: '下一题' })}
        onAnswer={answer}
        onNext={() => (last ? finish(rows) : setIndex(index + 1))}
      />
    </section>
  );
};
