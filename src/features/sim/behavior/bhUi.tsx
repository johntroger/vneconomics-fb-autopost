/** Giao diện dùng chung của Phòng Kinh tế học hành vi: khung làm thí nghiệm, thẻ kết quả, bộ nhớ trên trình duyệt. */
import React, { useCallback, useState } from 'react';
import { ArrowLeft, Eye, FlaskConical, Gauge, Microscope, RotateCcw } from 'lucide-react';
import { btnGhost, fmtNum, SectionCard, t3 } from '../ecomops/opUi.tsx';
import { levelOf, TESTS, type Results, type TestId } from './bhModels.ts';

export { Assumption, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, LineChart, money, Note, p100, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt, type LessonProps } from '../ecomops/opUi.tsx';

export const ACCENT = 'text-fuchsia-800 dark:text-fuchsia-300';

/* ─────────────── Bộ nhớ ─────────────── */

const RAW_KEY = 'vne_behavior_answers_v1';
const RESULT_KEY = 'vne_behavior_results_v1';

function readObj(key: string): Record<string, unknown> {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '{}') as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
function writeObj(key: string, v: object) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
}

export function loadResults(): Results {
  const raw = readObj(RESULT_KEY);
  const out: Results = {};
  for (const t of TESTS) if (typeof raw[t] === 'number' && Number.isFinite(raw[t])) out[t] = raw[t] as number;
  return out;
}
/** null: lần làm này không đo được, nên bỏ kết quả cũ để hồ sơ không lệch với màn hình. */
export function saveResult(id: TestId, value: number | null) {
  const r = loadResults();
  if (value === null || !Number.isFinite(value)) delete r[id];
  else r[id] = value;
  writeObj(RESULT_KEY, r);
}
export function clearResults() {
  writeObj(RESULT_KEY, {});
  writeObj(RAW_KEY, {});
}

/** Câu trả lời của lần làm xong gần nhất, để quay lại vẫn thấy kết quả. `valid` chặn dữ liệu cũ sai dạng. */
export function useAnswers<A>(id: TestId, valid: (v: unknown) => boolean) {
  const [answers, setAnswers] = useState<A | null>(() => {
    const v = readObj(RAW_KEY)[id];
    try {
      return v !== undefined && valid(v) ? (v as A) : null;
    } catch {
      return null;
    }
  });
  const finish = useCallback(
    (a: A, value: number | null) => {
      writeObj(RAW_KEY, { ...readObj(RAW_KEY), [id]: a });
      saveResult(id, value);
      setAnswers(a);
    },
    [id],
  );
  const redo = useCallback(() => setAnswers(null), []);
  return { answers, finish, redo };
}

/* ─────────────── Khung thí nghiệm ─────────────── */

export const Before: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="rounded-xl border border-fuchsia-200 dark:border-fuchsia-900 bg-fuchsia-50 dark:bg-fuchsia-950/30 p-4 space-y-1.5 text-sm leading-relaxed">
    <h2 className={`font-bold text-base inline-flex items-center gap-2 ${ACCENT}`}>
      <FlaskConical className="w-5 h-5" /> {t3('Làm trước, giải thích sau', 'Experiment first, explanation after', '先做实验，再看解释')}
    </h2>
    {children}
  </div>
);

export const Stage: React.FC<{ step: number; total: number; title: React.ReactNode; onBack?: () => void; children: React.ReactNode }> = ({ step, total, title, onBack, children }) => (
  <SectionCard
    title={title}
    right={
      <span className="inline-flex items-center gap-2 text-xs font-bold tabular-nums text-ink-600 dark:text-ink-300">
        {onBack && (
          <button type="button" onClick={onBack} className={btnGhost}>
            <ArrowLeft className="w-3.5 h-3.5" /> {t3('Câu trước', 'Back', '上一题')}
          </button>
        )}
        {step}/{total}
      </span>
    }
  >
    <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step - 1} aria-label={t3('Tiến độ thí nghiệm', 'Experiment progress', '实验进度')}>
      <div className="h-full bg-[#86198F] transition-all" style={{ width: `${((step - 1) / total) * 100}%` }} />
    </div>
    <div className="max-w-3xl space-y-4" aria-live="polite">
      {children}
    </div>
  </SectionCard>
);

export const Option: React.FC<{ onClick: () => void; title: React.ReactNode; children?: React.ReactNode }> = ({ onClick, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-left rounded-xl border-2 border-paper-300 dark:border-ink-700 hover:border-[#86198F] focus-visible:border-[#86198F] bg-white dark:bg-ink-950 px-4 py-3 space-y-1"
  >
    <span className="block font-bold text-sm sm:text-base">{title}</span>
    {children && <span className="block text-xs sm:text-sm text-ink-600 dark:text-ink-400">{children}</span>}
  </button>
);

/* ─────────────── Kết quả ─────────────── */

export const LEVEL_COLORS = ['#059669', '#D97706', '#DC2626'];
export const levelName = (l: 0 | 1 | 2): string => [t3('Ít', 'Low', '较低'), t3('Vừa', 'Moderate', '中等'), t3('Nhiều', 'High', '较高')][l];

export const LevelBadge: React.FC<{ id: TestId; value: number }> = ({ id, value }) => {
  const l = levelOf(id, value);
  const cls = ['bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200', 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'][l];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${cls}`}>
      <Gauge className="w-3.5 h-3.5" /> {levelName(l)}
    </span>
  );
};

export const formatResult = (id: TestId, v: number): string => {
  switch (id) {
    case 'anchor': return fmtNum(v, 2);
    case 'loss': return `λ = ${fmtNum(v, 1)}`;
    case 'frame': return `${fmtNum(v, 0)}/4`;
    case 'over': return `${fmtNum(v, 0)}/10`;
    case 'disposition': return `${v > 0 ? '+' : ''}${fmtNum(v * 100, 0)} ${t3('điểm %', 'pp', '个百分点')}`;
    case 'shopping': return `${fmtNum(v, 0)}/6`;
    case 'present': return `β = ${fmtNum(v, 2)}`;
    case 'sunk': return `${v > 0 ? '+' : ''}${fmtNum(v, 0)} ${t3('điểm', 'points', '分')}`;
  }
};

export const ResultCard: React.FC<{ id: TestId; value: number | null; onRedo: () => void; headline: React.ReactNode; children?: React.ReactNode }> = ({ id, value, onRedo, headline, children }) => (
  <SectionCard
    title={t3('Kết quả của bạn', 'Your result', '你的结果')}
    icon={<Eye className={`w-5 h-5 ${ACCENT}`} />}
    right={
      <button type="button" onClick={onRedo} className={btnGhost}>
        <RotateCcw className="w-3.5 h-3.5" /> {t3('Làm lại', 'Retake', '重做')}
      </button>
    }
  >
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={`text-2xl sm:text-3xl font-bold tabular-nums ${ACCENT}`}>{value === null ? t3('Chưa đo được', 'Not measurable', '无法测量') : formatResult(id, value)}</span>
      {value !== null && <LevelBadge id={id} value={value} />}
    </div>
    <p className="text-sm leading-relaxed max-w-3xl">{headline}</p>
    {children}
  </SectionCard>
);

export const Research: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SectionCard title={t3('Nghiên cứu nói gì', 'What research says', '研究怎么说')} icon={<Microscope className={`w-5 h-5 ${ACCENT}`} />}>
    <div className="text-sm leading-relaxed space-y-2 max-w-3xl">{children}</div>
  </SectionCard>
);

export const inputCls = 'w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-base tabular-nums';
