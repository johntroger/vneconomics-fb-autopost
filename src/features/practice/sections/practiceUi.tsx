/** Kiểu, điểm thưởng và khối giao diện dùng chung của các mục trong trang Luyện tập. */
import React from 'react';
import { CheckCircle2, Gift } from 'lucide-react';
import { tx, type SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import { vnDayKey } from '../../game/hubModels.ts';
import { claimPracticePoints, hasRegisteredAccount } from '../../game/vneGameService.ts';
import { Bar } from '../../game/hub/hubUi.tsx';
import { ANSWER_POINTS_CAP, CORE_DOMAINS, POINTS_PER_CORRECT, type CoreDomain } from '../practiceContent.ts';
import type { Confidence } from '../practiceModels.ts';
import { newSeed } from '../practiceModels.ts';
import { getDailyQuests, markQuestClaimed, type PracticeQuestion } from '../practiceEngine.ts';

export interface SectionProps {
  lang: SupportedLanguage;
  /** Câu biên soạn, đủ ba ngôn ngữ. */
  bank: PracticeQuestion[];
  /** Câu rút từ bài viết; tải sau, chưa có bản tiếng Trung. */
  articles: PracticeQuestion[];
  /** Tăng mỗi khi tiến độ trên trình duyệt thay đổi. */
  version: number;
  refresh: () => void;
  notify: (ok: boolean, msg: string) => void;
}

export const decimalComma = (lang: SupportedLanguage): boolean => lang === 'vi';
export const domainName = (id: CoreDomain): string => tx(CORE_DOMAINS.find((c) => c.id === id)?.label ?? CORE_DOMAINS[0].label);
export const confidenceName = (c: Confidence): string =>
  ({
    guess: tx({ vi: 'Đoán', en: 'Guessing', zh: '猜的' }),
    fair: tx({ vi: 'Hơi chắc', en: 'Fairly sure', zh: '比较确定' }),
    sure: tx({ vi: 'Rất chắc', en: 'Very sure', zh: '非常确定' }),
  })[c];
export const levelName = (lv?: number): string =>
  [
    '',
    tx({ vi: 'Cơ bản', en: 'Basic', zh: '基础' }),
    tx({ vi: 'Vận dụng', en: 'Applied', zh: '应用' }),
    tx({ vi: 'Nâng cao', en: 'Advanced', zh: '进阶' }),
  ][lv ?? 0] ?? '';

/* ─────────────── Điểm ─────────────── */

const KEY_DAILY = 'vne_practice_daily_v1';
const readDaily = (): { date: string; earned: number } => {
  const date = vnDayKey();
  try {
    const d = JSON.parse(localStorage.getItem(KEY_DAILY) || 'null') as { date: string; earned: number } | null;
    if (d?.date === date && Number.isFinite(d.earned)) return d;
  } catch {
    // Dữ liệu hỏng: tính lại từ đầu ngày
  }
  return { date, earned: 0 };
};
export const answerPointsToday = (): number => readDaily().earned;

/** Cộng điểm cho các câu đúng của một phiên, trong trần mỗi ngày. Trả về số điểm thật sự được cộng. */
export function claimAnswerPoints(correct: number, reason: string): number {
  if (!hasRegisteredAccount()) return 0;
  const daily = readDaily();
  const points = Math.min(correct * POINTS_PER_CORRECT, ANSWER_POINTS_CAP - daily.earned);
  if (points <= 0) return 0;
  if (!claimPracticePoints(points, reason, { kind: 'answers', key: `${newSeed().toString(36)}${Date.now().toString(36)}` }).ok) return 0;
  try {
    localStorage.setItem(KEY_DAILY, JSON.stringify({ date: daily.date, earned: daily.earned + points }));
  } catch {
    // Máy chủ vẫn giữ trần riêng
  }
  return points;
}

export const Quests: React.FC<Pick<SectionProps, 'lang' | 'refresh' | 'notify'> & { onlyReady?: boolean }> = ({ lang, refresh, notify, onlyReady }) => {
  const quests = getDailyQuests(lang).quests.filter((q) => !onlyReady || (q.completed && !q.claimed));
  if (!quests.length) return null;
  return (
    <ul className="space-y-3">
      {quests.map((q) => (
        <li key={q.id} className="flex items-center gap-3">
          <div className="flex-1 min-w-0 space-y-1.5">
            <p className="text-sm font-semibold">{q.title}</p>
            {!onlyReady && <p className="text-xs text-ink-600 dark:text-ink-400">{q.desc}</p>}
            {!onlyReady && <Bar value={q.current} max={q.target} label={q.title} />}
          </div>
          {q.claimed ? (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> {tx({ vi: 'Đã nhận', en: 'Claimed', zh: '已领取' })}
            </span>
          ) : (
            <button
              type="button"
              disabled={!q.completed}
              onClick={() => {
                const r = claimPracticePoints(q.rewardVne, `Daily quest: ${q.id}`, { kind: q.id, key: q.id });
                if (r.ok) markQuestClaimed(q.id);
                notify(r.ok, r.message);
                refresh();
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold tabular-nums ${q.completed ? 'bg-amber-400 text-[#0B1F3F] hover:bg-amber-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300'}`}
            >
              {q.completed && <Gift className="w-3.5 h-3.5" />}
              {q.completed ? tx({ vi: `Nhận ${q.rewardVne} VNE`, en: `Claim ${q.rewardVne} VNE`, zh: `领取 ${q.rewardVne} VNE` }) : `${q.current}/${q.target}`}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

/** Nhóm nút chọn một trong nhiều giá trị. */
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xs font-semibold text-ink-600 dark:text-ink-400 mb-1.5">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            aria-pressed={o.v === value}
            onClick={() => onChange(o.v)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${o.v === value ? 'border-[#146EBE] bg-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export const domainOptions = (): { v: 'all' | CoreDomain; label: string }[] => [
  { v: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) },
  ...CORE_DOMAINS.map((c) => ({ v: c.id, label: tx(c.label) })),
];

export const Stat: React.FC<{ label: string; value: React.ReactNode; note?: string }> = ({ label, value, note }) => (
  <div>
    <p className="text-xs text-ink-600 dark:text-ink-400">{label}</p>
    <p className="text-2xl font-bold tabular-nums">{value}</p>
    {note && <p className="text-xs text-ink-600 dark:text-ink-400">{note}</p>}
  </div>
);
