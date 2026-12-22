/** Một câu hỏi: chọn một ý, chọn nhiều ý hoặc gõ số. Nút mức tự tin đồng thời là nút trả lời. */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, FlaskConical, Lightbulb, X } from 'lucide-react';
import { tx, type SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import { BTN, BTN_GHOST } from '../../game/hub/hubUi.tsx';
import { correctSet, getDiagnosticTagLabel, questionKind, type PracticeQuestion } from '../practiceEngine.ts';
import { CONFIDENCES, numericCorrect, parseNumberInput, type Confidence } from '../practiceModels.ts';
import { coreDomainOf } from '../practiceEngine.ts';
import { confidenceName, decimalComma, domainName, levelName } from './practiceUi.tsx';

export const fmtNum = (v: number, lang: SupportedLanguage, digits = 6): string => v.toLocaleString({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }[lang], { maximumFractionDigits: digits });
export const sameSet = (a: number[], b: number[]): boolean => a.length === b.length && a.every((x) => b.includes(x));
export const isRight = (q: PracticeQuestion, picked: number[], text: string, lang: SupportedLanguage): boolean =>
  q.problem ? numericCorrect(parseNumberInput(text, decimalComma(lang)), q.problem.answer, q.problem.decimals) : sameSet(picked, correctSet(q));

const isTyping = (e: KeyboardEvent) => e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

/* ─────────────── Các khối dùng chung với thi thử ─────────────── */

export const QuestionHead: React.FC<{ q: PracticeQuestion }> = ({ q }) => (
  <>
    <p className="text-xs font-semibold text-ink-600 dark:text-ink-400">
      {[domainName(coreDomainOf(q.domain)), levelName(q.level), q.problem?.title, q.sourceType === 'article' ? tx({ vi: 'Rút từ bài viết', en: 'From an article', zh: '来自文章' }) : ''].filter(Boolean).join(' · ')}
    </p>
    <p className="font-serif text-lg sm:text-xl font-semibold leading-snug whitespace-pre-line" id="practice-prompt">{q.prompt}</p>
    {questionKind(q) === 'multi' && (
      <p className="text-sm text-ink-700 dark:text-ink-300">{tx({ vi: 'Chọn mọi ý đúng. Phải đủ và không thừa mới được tính.', en: 'Select every correct option. It only counts if the set is exact.', zh: '选出所有正确选项，须不多不少才算对。' })}</p>
    )}
  </>
);

export const Options: React.FC<{ q: PracticeQuestion; picked: number[]; onPick: (i: number) => void; reveal?: boolean; disabled?: boolean }> = ({ q, picked, onPick, reveal, disabled }) => {
  const right = correctSet(q);
  const multi = right.length > 1;
  return (
    <div role={multi ? 'group' : 'radiogroup'} aria-labelledby="practice-prompt" className="space-y-2">
      {q.options.map((o, i) => {
        const on = picked.includes(i);
        const good = reveal && right.includes(i);
        const bad = reveal && on && !good;
        return (
          <button
            key={i}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={on}
            disabled={disabled || reveal}
            onClick={() => onPick(i)}
            className={`w-full text-left flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm sm:text-[15px] leading-snug transition-colors ${
              good
                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40'
                : bad
                  ? 'border-red-600 bg-red-50 dark:bg-red-950/40'
                  : on
                    ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/40'
                    : 'border-paper-300 dark:border-ink-700 enabled:hover:border-[#146EBE]'
            }`}
          >
            <span className={`shrink-0 w-6 h-6 grid place-items-center text-xs font-bold ${multi ? 'rounded' : 'rounded-full'} ${good ? 'bg-emerald-700 text-white' : bad ? 'bg-red-700 text-white' : on ? 'bg-[#146EBE] text-white' : 'bg-paper-200 dark:bg-ink-800'}`}>
              {good ? <Check className="w-4 h-4" /> : bad ? <X className="w-4 h-4" /> : i + 1}
            </span>
            <span className="pt-0.5">
              {o}
              {good && <span className="sr-only"> ({tx({ vi: 'đáp án đúng', en: 'correct answer', zh: '正确答案' })})</span>}
              {bad && <span className="sr-only"> ({tx({ vi: 'bạn chọn, sai', en: 'your choice, wrong', zh: '你的选择，错误' })})</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export const NumberField: React.FC<{ q: PracticeQuestion; text: string; onText: (s: string) => void; lang: SupportedLanguage; onEnter?: () => void; disabled?: boolean }> = ({ q, text, onText, lang, onEnter, disabled }) => {
  const values = parseNumberInput(text, decimalComma(lang));
  const d = q.problem?.decimals ?? 0;
  return (
    <div className="space-y-1.5">
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        {tx({ vi: 'Đáp án', en: 'Answer', zh: '答案' })}
        <input
          inputMode="decimal"
          autoComplete="off"
          value={text}
          disabled={disabled}
          onChange={(e) => onText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onEnter) {
              e.preventDefault();
              e.stopPropagation();
              onEnter();
            }
          }}
          className="w-44 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2.5 text-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#146EBE]"
        />
        {q.problem?.unit}
      </label>
      <p className="text-xs text-ink-600 dark:text-ink-400" aria-live="polite">
        {text && !values.length
          ? tx({ vi: 'Chưa đọc được số này.', en: 'This is not a readable number.', zh: '无法识别该数字。' })
          : values.length
            ? `${tx({ vi: 'Hiểu là', en: 'Read as', zh: '识别为' })} ${values.map((v) => fmtNum(v, lang)).join(` ${tx({ vi: 'hoặc', en: 'or', zh: '或' })} `)}`
            : d
              ? tx({ vi: `Làm tròn ${d} chữ số thập phân; chấp nhận lệch 1%.`, en: `Round to ${d} decimal place${d > 1 ? 's' : ''}; a 1% difference is accepted.`, zh: `保留 ${d} 位小数；允许 1% 误差。` })
              : tx({ vi: 'Làm tròn tới số nguyên; chấp nhận lệch 1%.', en: 'Round to a whole number; a 1% difference is accepted.', zh: '四舍五入到整数；允许 1% 误差。' })}
      </p>
    </div>
  );
};

/** Lời giải sau khi trả lời. */
export const Solution: React.FC<{ q: PracticeQuestion; lang: SupportedLanguage }> = ({ q, lang }) => (
  <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed">
    {q.problem ? (
      <>
        <p className="font-bold">
          {tx({ vi: 'Đáp án', en: 'Answer', zh: '答案' })}: {fmtNum(q.problem.answer, lang)} {q.problem.unit}
        </p>
        <ol className="list-decimal pl-5 space-y-1 tabular-nums">
          <li>{q.problem.hint}</li>
          {q.problem.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <p>
          <strong>{tx({ vi: 'Lỗi hay mắc:', en: 'Common trap:', zh: '常见错误：' })}</strong> {q.problem.trap}
        </p>
      </>
    ) : (
      <p>
        {q.explanation} <span className="text-ink-600 dark:text-ink-400">({getDiagnosticTagLabel(q.diagnosticTag, lang)})</span>
      </p>
    )}
    {(q.relatedSlug || q.labPath || q.articleSlug) && (
      <p className="flex flex-wrap gap-x-5 gap-y-1.5 font-semibold text-[#146EBE] dark:text-sky-300">
        {q.articleSlug && (
          <Link to={`/${q.articleSlug}/`} className="inline-flex items-center gap-1.5 hover:underline">
            <BookOpen className="w-4 h-4 shrink-0" /> {tx({ vi: 'Đọc bài gốc', en: 'Read the article', zh: '阅读原文' })}
          </Link>
        )}
        {q.relatedSlug && (
          <Link to={`/tu-dien/${q.relatedSlug}/`} className="inline-flex items-center gap-1.5 hover:underline">
            <BookOpen className="w-4 h-4 shrink-0" /> {tx({ vi: 'Xem trong từ điển', en: 'Look it up in the glossary', zh: '查看词典' })}
          </Link>
        )}
        {q.labPath && (
          <Link to={q.labPath} className="inline-flex items-center gap-1.5 hover:underline">
            <FlaskConical className="w-4 h-4 shrink-0" /> {tx({ vi: 'Thực hành trên mô phỏng', en: 'Try it in a simulation', zh: '在模拟中实践' })}
          </Link>
        )}
      </p>
    )}
  </div>
);

/* ─────────────── Trình chơi một câu ─────────────── */

export interface AnswerResult {
  ok: boolean;
  /** Đã mở gợi ý: đúng cũng không tính là tự làm được. */
  hinted: boolean;
  c?: Confidence;
  seconds: number;
}

export const QuestionPlayer: React.FC<{
  q: PracticeQuestion;
  lang: SupportedLanguage;
  blitz?: boolean;
  nextLabel: string;
  onAnswer: (r: AnswerResult) => void;
  onNext: () => void;
}> = ({ q, lang, blitz, nextLabel, onAnswer, onNext }) => {
  const [picked, setPicked] = useState<number[]>([]);
  const [text, setText] = useState('');
  const [hinted, setHinted] = useState(false);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const started = useRef(Date.now());
  const nextRef = useRef<HTMLButtonElement>(null);
  const fairRef = useRef<HTMLButtonElement>(null);

  const ready = q.problem ? parseNumberInput(text, decimalComma(lang)).length > 0 : picked.length > 0;
  const submit = (choice: number[], c?: Confidence) => {
    if (result) return;
    const r: AnswerResult = { ok: isRight(q, choice, text, lang), hinted, c, seconds: (Date.now() - started.current) / 1000 };
    setResult(r);
    onAnswer(r);
  };
  const pick = (i: number) => {
    if (result) return;
    const multi = correctSet(q).length > 1;
    const next = multi ? (picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i]) : [i];
    setPicked(next);
    if (blitz) submit(next);
  };

  useEffect(() => {
    if (result && !blitz) nextRef.current?.focus();
  }, [result, blitz]);

  // 1–5 chọn phương án, Q/W/E trả lời theo mức tự tin
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey || result) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) pick(n - 1);
      const c = CONFIDENCES[['q', 'w', 'e'].indexOf(e.key.toLowerCase())];
      if (c && ready && !blitz) submit(picked, c);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="space-y-4">
      <QuestionHead q={q} />
      {q.problem ? (
        <NumberField q={q} text={text} onText={setText} lang={lang} disabled={!!result} onEnter={() => ready && fairRef.current?.focus()} />
      ) : (
        <Options q={q} picked={picked} onPick={pick} reveal={!!result} />
      )}

      {!result && q.problem && (
        hinted ? (
          <p className="text-sm rounded-xl bg-paper-100 dark:bg-ink-800 px-3.5 py-2.5">{q.problem.hint}</p>
        ) : (
          <button type="button" onClick={() => setHinted(true)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
            <Lightbulb className="w-4 h-4" /> {tx({ vi: 'Xem công thức (làm đúng sẽ không tính điểm)', en: 'Show the formula (a correct answer then earns no points)', zh: '查看公式（之后答对不计分）' })}
          </button>
        )
      )}

      {!result && !blitz && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">{tx({ vi: 'Bạn chắc tới đâu? Bấm để trả lời.', en: 'How sure are you? Tap to answer.', zh: '你有多确定？点击即作答。' })}</p>
          <div className="grid grid-cols-3 gap-2">
            {CONFIDENCES.map((c, i) => (
              <button key={c} ref={c === 'fair' ? fairRef : undefined} type="button" disabled={!ready} onClick={() => submit(picked, c)} className={`${BTN_GHOST} !px-2`}>
                {confidenceName(c)} <kbd className="hidden lg:inline text-[11px] font-mono text-ink-500 dark:text-ink-400">{'QWE'[i]}</kbd>
              </button>
            ))}
          </div>
        </div>
      )}

      {result && !blitz && (
        <div className={`rounded-xl border-l-4 pl-4 py-1 space-y-3 ${result.ok ? 'border-emerald-600' : 'border-red-600'}`}>
          <p role="status" className={`font-bold inline-flex items-center gap-1.5 ${result.ok ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
            {result.ok ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
            {result.ok
              ? result.hinted
                ? tx({ vi: 'Đúng, có dùng công thức gợi ý', en: 'Correct, with the formula shown', zh: '正确（已查看公式）' })
                : tx({ vi: 'Đúng', en: 'Correct', zh: '正确' })
              : result.c === 'sure'
                ? tx({ vi: 'Sai, dù bạn rất chắc. Đọc kỹ phần giải thích.', en: 'Wrong, though you were very sure. Read the explanation closely.', zh: '错误，尽管你非常确定。请仔细阅读解析。' })
                : tx({ vi: 'Sai. Câu này đã vào mục Câu sai.', en: 'Wrong. This one is now in Mistakes.', zh: '错误。已收入错题。' })}
          </p>
          <Solution q={q} lang={lang} />
          <button ref={nextRef} type="button" onClick={onNext} className={BTN}>
            {nextLabel} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
