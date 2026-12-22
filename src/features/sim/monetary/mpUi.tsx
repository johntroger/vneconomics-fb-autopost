/** Giao diện dùng chung của Phòng Điều hành Chính sách Tiền tệ. Thành phần cơ bản dùng lại từ các phòng thí nghiệm khác. */
import React, { useEffect, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { num } from '../aidata/aiUi.tsx';
import { LineChart as BaseLineChart } from '../defi/defiLabUi.tsx';

export { Explain, Formula, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { HBars, btnGhost, btnPrimary, num } from '../aidata/aiUi.tsx';
export { Note, Pill, Toggle, type LessonProps, type Tone } from '../council/acUi.tsx';

export const BLUE = '#1D4ED8';
export const RED = '#DC2626';
export const GREEN = '#059669';
export const AMBER = '#D97706';
export const GRAY = '#64748B';

/** 4,5 → "4,5%". */
export const pc = (v: number, d = 2, signed = false): string => {
  const r = Math.abs(v) < 0.5 / 10 ** d ? 0 : v;
  return `${signed && r > 0 ? '+' : ''}${num(r, d)}%`;
};
/** Điểm phần trăm có dấu. */
export const pp = (v: number, d = 2): string => {
  const r = Math.abs(v) < 0.5 / 10 ** d ? 0 : v;
  return `${r > 0 ? '+' : ''}${num(r, d)} ${tx({ vi: 'điểm %', en: 'pp', zh: '个百分点' })}`;
};
export const vnd = (v: number): string => num(Math.round(v), 0);
export const quarter = (t: number): string => tx({ vi: `Quý ${Math.round(t)}`, en: `Q${Math.round(t)}`, zh: `第 ${Math.round(t)} 季` });
/** Nhãn trục hoành chỉ hiện ở số nguyên, để vạch lệch nửa quý hay nửa năm không mang nhãn sai. */
export const wholeTick = (t: number, f: (v: number) => string): string => (Math.abs(t - Math.round(t)) < 0.01 ? f(Math.round(t)) : '');
export const qAxis = (t: number): string => wholeTick(t, (v) => `Q${v}`);

/** Khoảng trục tung chia bốn phần bằng số tròn (0,1 · 0,2 · 0,25 · 0,5 × 10^k). */
export function niceRange(lo: number, hi: number): [number, number] {
  const span = Math.max(hi - lo, 1e-6);
  let k = 10 ** Math.floor(Math.log10(span / 4));
  for (;;) {
    for (const m of [1, 2, 2.5, 5]) {
      const s = m * k;
      const a = Math.floor(lo / s + 1e-9) * s;
      if (a + 4 * s >= hi - 1e-9) return [a, a + 4 * s];
    }
    k *= 10;
  }
}

/** Biểu đồ đường vẽ theo bề rộng thật của khung, nên chữ có cùng cỡ trên điện thoại và máy tính. */
export const LineChart: React.FC<React.ComponentProps<typeof BaseLineChart>> = (props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width / 1.15)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ys = [...props.series.flatMap((s) => s.points.map((p) => p[1])), ...(props.hLines ?? []).map((h) => h.y)];
  const [yMin, yMax] = ys.length ? niceRange(Math.min(...ys), Math.max(...ys)) : [0, 1];
  return (
    <div ref={ref}>
      <BaseLineChart yMin={yMin} yMax={yMax} {...props} width={Math.max(260, w || props.width || 640)} />
    </div>
  );
};

export const ModelNote: React.FC = () => (
  <p className="text-xs text-ink-500 leading-relaxed">
    {tx({
      vi: 'Trục đứng là chênh lệch so với trạng thái cân bằng. Mô hình rút gọn từ IMF WP/22/125 nên cho biết chiều và thời điểm tác động, không phải dự báo.',
      en: 'The vertical axis shows the difference from equilibrium. The model is a simplified version of IMF WP/22/125: read it for direction and timing, not as a forecast.',
      zh: '纵轴表示相对均衡状态的偏离。模型由 IMF WP/22/125 简化而来，用于理解方向与时点，并非预测。',
    })}
  </p>
);
