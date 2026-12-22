/** Giao diện dùng chung của Phòng Thí nghiệm SEO & Tìm kiếm AI. Thành phần cơ bản dùng lại từ các phòng thí nghiệm khác. */
import { tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum } from '../defi/defiLabUi.tsx';
import type { Lang } from './seData.ts';

export { Explain, Formula, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { HBars, btnGhost, btnPrimary } from '../aidata/aiUi.tsx';
export { Pill, Toggle, inputCls, type LessonProps, type Tone } from '../council/acUi.tsx';
export { LineChart } from '../monetary/mpUi.tsx';
export { CompareTable, Verdict } from '../platform/pfUi.tsx';

export const INDIGO = '#4338CA';
export const BLUE = '#146EBE';
export const ORANGE = '#EA580C';
export const GREEN = '#059669';
export const RED = '#DC2626';
export const GREY = '#64748B';

export const lang = (): Lang => tx({ vi: 'vi', en: 'en', zh: 'zh' }) as Lang;
export const p100 = (v: number, d = 0): string => `${fmtNum(v * 100, d)}%`;
export const int = (v: number): string => fmtNum(Math.round(v), 0);
export const signed = (v: number): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${int(Math.abs(v))}`;
/** Triệu đồng. */
export const mil = (v: number, d = 1): string => `${fmtNum(v / 1e6, d)} ${tx({ vi: 'triệu ₫', en: 'M VND', zh: '百万盾' })}`;
