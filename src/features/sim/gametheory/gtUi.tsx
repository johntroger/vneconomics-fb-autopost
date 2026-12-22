/** Giao diện dùng chung của Phòng Lý thuyết trò chơi & Đấu giá, gồm khung chơi hai người chung một máy. */
import React, { useState } from 'react';
import { EyeOff, Hand } from 'lucide-react';
import { btnPrimary, Seg, t3 } from '../finance/pfUi.tsx';

export { btnGhost, btnPrimary, C, Explain, fmtNum, Formula, LineChart, Note, Panel, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from '../finance/pfUi.tsx';
export { CompareTable } from '../platform/pfUi.tsx';

export interface LessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

export const textareaCls = 'w-full h-32 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-sm p-2.5';
export const inputCls = 'rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-1.5 text-sm';

export const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);
export const p1 = (): string => t3('Người 1', 'Player 1', '玩家 1');
export const p2 = (): string => t3('Người 2', 'Player 2', '玩家 2');
export const you = (): string => t3('Bạn', 'You', '你');

export type PlayMode = 'bot' | 'pair';
export const ModeSeg: React.FC<{ value: PlayMode; onChange: (m: PlayMode) => void }> = ({ value, onChange }) => (
  <Seg
    options={[
      { id: 'bot' as PlayMode, label: t3('Chơi với máy', 'Play the computer', '与电脑对战') },
      { id: 'pair' as PlayMode, label: t3('Hai người chung máy', 'Two players, one device', '双人同机') },
    ]}
    value={value}
    onChange={onChange}
  />
);

/**
 * Hai người chọn bí mật lần lượt trên một máy. `children` vẽ phần chọn và gọi `pick` khi chốt; nội dung được dựng lại
 * cho người thứ hai (đổi key) nên người sau không thấy lựa chọn của người trước.
 */
export function PairTurns<M>({ onBoth, children }: { onBoth: (a: M, b: M) => void; children: (pick: (m: M) => void, player: 0 | 1) => React.ReactNode }) {
  const [first, setFirst] = useState<{ m: M } | null>(null);
  const [ready, setReady] = useState(false);
  const reset = () => {
    setFirst(null);
    setReady(false);
  };
  if (first && !ready) {
    return (
      <div className="rounded-xl border-2 border-dashed border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6 text-center space-y-3">
        <EyeOff className="w-8 h-8 mx-auto text-rose-700 dark:text-rose-300" />
        <p className="font-bold">{t3('Người 1 đã chọn xong. Đưa máy cho Người 2.', 'Player 1 has chosen. Pass the device to Player 2.', '玩家 1 已选好。请把设备交给玩家 2。')}</p>
        <button type="button" className={btnPrimary} onClick={() => setReady(true)}>
          <Hand className="w-4 h-4" /> {t3('Tôi là Người 2, bắt đầu', 'I am Player 2, start', '我是玩家 2，开始')}
        </button>
      </div>
    );
  }
  return (
    <div key={first ? 'b' : 'a'} className="space-y-2">
      <p className="text-sm font-bold text-rose-800 dark:text-rose-300">{first ? t3('Lượt Người 2', 'Player 2’s turn', '轮到玩家 2') : t3('Lượt Người 1 (Người 2 quay mặt đi)', 'Player 1’s turn (Player 2, look away)', '轮到玩家 1（玩家 2 请回避）')}</p>
      {children(
        (m) => {
          if (!first) setFirst({ m });
          else {
            reset();
            onBoth(first.m, m);
          }
        },
        first ? 1 : 0,
      )}
    </div>
  );
}

/** Giữ nút mới thấy số bí mật, thả ra là che lại. */
export const Secret: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const [show, setShow] = useState(false);
  const hide = () => setShow(false);
  return (
    <button
      type="button"
      className="w-full select-none touch-none rounded-xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-center"
      onPointerDown={() => setShow(true)}
      onPointerUp={hide}
      onPointerLeave={hide}
      onPointerCancel={hide}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setShow(true)}
      onKeyUp={hide}
      onBlur={hide}
    >
      <span className="block text-xs font-semibold text-ink-600 dark:text-ink-300">{label}</span>
      <span className="block text-2xl font-bold tabular-nums" aria-live="polite">{show ? value : '• • •'}</span>
      <span className="block text-xs text-ink-500">{t3('Nhấn giữ để xem', 'Press and hold to see', '按住查看')}</span>
    </button>
  );
};

/** Chấm cột ngang: vị trí từng con số trên thang 0–100, có đường mốc. */
export const DotStrip: React.FC<{ values: { v: number; me?: boolean }[]; marks: { v: number; label: string; color: string }[]; ariaLabel: string }> = ({ values, marks, ariaLabel }) => {
  const W = 640;
  const x = (v: number) => 14 + (v / 100) * (W - 28);
  const stack = new Map<number, number>();
  const placed = values.map((d) => {
    const k = Math.round(d.v / 1.6);
    const h = stack.get(k) ?? 0;
    stack.set(k, h + 1);
    return { ...d, k, h };
  });
  const top = Math.max(3, ...stack.values());
  const step = Math.min(11, 88 / top);
  const base = 40 + top * step;
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} ${base + 22}`} className="w-full h-auto max-w-2xl" role="img" aria-label={ariaLabel}>
        <line x1={x(0)} x2={x(100)} y1={base} y2={base} className="stroke-ink-300 dark:stroke-ink-700" />
        {[0, 25, 50, 75, 100].map((t) => (
          <text key={t} x={x(t)} y={base + 16} textAnchor="middle" className="fill-ink-500 text-[12px]">{t}</text>
        ))}
        {marks.map((m) => (
          <line key={m.label} x1={x(m.v)} x2={x(m.v)} y1={8} y2={base} stroke={m.color} strokeWidth={2.5} strokeDasharray="6 4" />
        ))}
        {placed.map((d, i) => (
          <circle key={i} cx={x(d.k * 1.6)} cy={base - 6 - d.h * step} r={d.me ? 7 : 4.6} fill={d.me ? '#BE123C' : '#94A3B8'} stroke={d.me ? 'white' : 'none'} strokeWidth={2} />
        ))}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-400">
        {marks.map((m) => (
          <span key={m.label} className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: m.color }} /> {m.label}
          </span>
        ))}
        {values.some((v) => v.me) && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-full bg-[#BE123C]" /> {you()}
          </span>
        )}
      </figcaption>
    </figure>
  );
};
