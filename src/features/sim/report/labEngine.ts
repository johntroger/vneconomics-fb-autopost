/**
 * Bộ phân tích bài mô phỏng, chạy trọn trên trình duyệt và không cần khóa AI.
 *
 * Chính bài đang mở là mô hình. reportCapture.ts đổi từng thông số ±10% và ±20% rồi đọc lại kết quả; tệp này
 * tính trên các con số đó:
 *  1. Xếp hạng thông số theo mức ảnh hưởng (phép thử từng yếu tố một; Morris 1991 gọi là hiệu ứng cơ bản).
 *     Mỗi chỉ số được chuẩn hóa theo thông số tác động mạnh nhất lên nó, rồi lấy trung bình qua các chỉ số;
 *     chỉ số gần như đứng yên (biến động dưới 10%) có trọng số nhỏ tương ứng.
 *  2. Tìm mức gần nhất làm một chỉ số đổi đánh giá (tốt/đáng lo) hoặc đổi trạng thái.
 *  3. Phát hiện quan hệ không đi một chiều (tăng hay giảm đều làm kết quả lệch về cùng một phía).
 *  4. So các lần người học tự thử trong phiên.
 * Đánh giá tốt/đáng lo lấy từ chính bài học, không đặt ngưỡng riêng ở đây.
 */
import { curveChart, leverChart } from './reportCharts.ts';
import { fmt, parseValue } from './reportNumbers.ts';
import type { Block, ReportDoc, ReportLang, Snapshot, StatVal, SweepInput, SweepResult, Tone, Trial } from './reportTypes.ts';

export interface Effect {
  stat: number;
  /** Giá trị ở mức −10% và +10% (hoặc mức thử xa nhất khi thiếu). */
  from: StatVal;
  to: StatVal;
  fromInput: string;
  toInput: string;
  /** Biến động lớn nhất trên các mức thử, đơn vị của chỉ số. */
  span: number;
  /** Biến động so với giá trị hiện tại, %. NaN khi giá trị hiện tại bằng 0. */
  relPct: number;
  shape: 'up' | 'down' | 'mixed';
}
export interface Lever {
  input: SweepInput;
  influence: number;
  effects: Effect[];
}
export interface Flip {
  input: string;
  inputText: string;
  baseText: string;
  level: number;
  stat: string;
  from: StatVal;
  to: StatVal;
  worse: boolean | null;
}
export interface LabAnalysis {
  good: StatVal[];
  bad: StatVal[];
  levers: Lever[];
  inert: string[];
  flips: Flip[];
  robust: boolean;
  tested: number;
  /** Bộ số mà phép thử đọc: ô chỉ số, hoặc số trong bảng khi các ô chỉ số không đổi. */
  stats: StatVal[];
  sweep: SweepResult | null;
}

const RANK: Partial<Record<Tone, number>> = { bad: 0, warn: 1, good: 2 };

export function analyseLab(snap: Snapshot, sweep: SweepResult | null, lang: ReportLang): LabAnalysis {
  const main = analyse(snap, sweep, lang);
  if (!sweep || main.levers.length || main.flips.length || !snap.cells.length) return main;
  const asStats: SweepResult = { ...sweep, unstable: sweep.unstableCells, inputs: sweep.inputs.map((i) => ({ ...i, points: i.points.map((p) => ({ ...p, stats: p.cells })) })) };
  const byCell = analyse({ ...snap, stats: snap.cells }, asStats, lang);
  return byCell.levers.length ? { ...byCell, good: main.good, bad: main.bad, flips: [], robust: false } : main;
}

function analyse(snap: Snapshot, sweep: SweepResult | null, lang: ReportLang): LabAnalysis {
  const good = snap.stats.filter((s) => s.tone === 'good');
  const bad = snap.stats.filter((s) => s.tone === 'bad' || s.tone === 'warn');
  const out: LabAnalysis = { good, bad, levers: [], inert: [], flips: [], robust: false, tested: 0, stats: snap.stats, sweep };
  if (!sweep) return out;
  const skip = new Set(sweep.unstable);
  const base = snap.stats.map((s) => parseValue(s.value, lang));
  const usable = sweep.inputs.filter((i) => i.points.length);
  out.tested = usable.length;

  const table = usable.map((input) => {
    const effects: Effect[] = [];
    snap.stats.forEach((s, j) => {
      const b = base[j];
      if (!b || skip.has(j)) return;
      const pts = input.points
        .map((p) => ({ p, v: p.stats[j]?.label === s.label ? parseValue(p.stats[j].value, lang) : null }))
        .filter((x) => x.v && x.v.shape === b.shape)
        .map((x) => ({ level: x.p.level, y: (x.v as { value: number }).value, stat: x.p.stats[j], text: x.p.text }));
      if (!pts.length) return;
      const all = [...pts, { level: 0, y: b.value, stat: s, text: input.base }].sort((a, c) => a.level - c.level);
      const ys = all.map((x) => x.y);
      const span = Math.max(...ys) - Math.min(...ys);
      if (span <= Math.abs(b.value) * 1e-9) return;
      const steps = ys.slice(1).map((y, i) => Math.sign(y - ys[i]));
      const shape = steps.every((d) => d >= 0) ? 'up' : steps.every((d) => d <= 0) ? 'down' : 'mixed';
      let lo = all.find((x) => x.level === -1) ?? all[0];
      let hi = all.find((x) => x.level === 1) ?? all[all.length - 1];
      if (lo.stat.value === hi.stat.value) [lo, hi] = [all[0], all[all.length - 1]];
      if (lo.stat.value === hi.stat.value) {
        // Hai đầu bằng nhau: nêu đoạn từ thiết lập hiện tại tới mức lệch xa nhất
        lo = all.find((x) => x.level === 0) as (typeof all)[number];
        hi = all.reduce((m, x) => (Math.abs(x.y - b.value) > Math.abs(m.y - b.value) ? x : m), lo);
      }
      effects.push({ stat: j, from: lo.stat, to: hi.stat, fromInput: lo.text, toInput: hi.text, span, relPct: Math.abs(b.value) > 1e-12 ? (span / Math.abs(b.value)) * 100 : NaN, shape });
    });
    return { input, effects };
  });

  const maxSpan = new Map<number, number>();
  table.forEach((r) => r.effects.forEach((e) => maxSpan.set(e.stat, Math.max(maxSpan.get(e.stat) ?? 0, e.span))));
  const share = (e: Effect) => e.span / (maxSpan.get(e.stat) as number);
  const weight = new Map([...maxSpan].map(([j, s]) => [j, Math.min(1, s / Math.max(1e-12, Math.abs(base[j]?.value ?? 0)) / 0.1)]));
  const w = (e: Effect) => weight.get(e.stat) as number;
  const total = [...weight.values()].reduce((s, x) => s + x, 0);
  const levers = table.map((r) => ({
    ...r,
    influence: total ? r.effects.reduce((s, e) => s + share(e) * w(e), 0) / total : 0,
  }));
  // Chỉ số nào nhạy nhất với thông số này thì nêu trước; ưu tiên chỉ số mà thông số này chi phối
  levers.forEach((l) =>
    l.effects.sort((a, b) => share(b) * w(b) - share(a) * w(a) || (b.relPct || 0) - (a.relPct || 0) || a.stat - b.stat),
  );
  out.levers = levers.filter((l) => l.effects.length).sort((a, b) => b.influence - a.influence);

  for (const input of usable) {
    const seen = new Set<number>();
    for (const p of [...input.points].sort((a, b) => Math.abs(a.level) - Math.abs(b.level))) {
      p.stats.forEach((to, j) => {
        const from = snap.stats[j];
        if (!from || skip.has(j) || seen.has(j) || from.label !== to.label) return;
        const a = RANK[from.tone];
        const b = RANK[to.tone];
        const toneFlip = from.tone !== to.tone && (a !== undefined || b !== undefined);
        const v = parseValue(to.value, lang);
        const stateFlip = !toneFlip && from.value !== to.value && (base[j]?.shape ?? null) !== (v?.shape ?? null);
        if (!toneFlip && !stateFlip) return;
        seen.add(j);
        // Mốc trung tính nằm giữa "đáng lo" và "tốt"
        const worse = toneFlip ? (b ?? 1.5) < (a ?? 1.5) : null;
        out.flips.push({ input: input.label, inputText: p.text, baseText: input.base, level: p.level, stat: from.label, from, to, worse });
      });
    }
    const moved = out.levers.some((l) => l.input === input) || out.flips.some((f) => f.input === input.label);
    if (!moved) out.inert.push(input.label);
  }
  out.flips.sort((a, b) => Math.abs(a.level) - Math.abs(b.level) || Number(b.worse) - Number(a.worse));
  out.robust = out.tested > 0 && !out.flips.some((f) => f.worse !== null);
  return out;
}

/* ─────────────── Viết thành báo cáo ─────────────── */

export interface LabReportInput {
  lang: ReportLang;
  labName: string;
  lessonTitle: string;
  lessonSummary?: string;
  url: string;
  at: Date;
  snapshot: Snapshot;
  sweep: SweepResult | null;
  trials: Trial[];
  passed?: boolean;
  learner?: { name?: string; group?: string; comment?: string };
  ai?: { text: string; model: string; stale: boolean } | null;
}

export const pickLang = (lang: ReportLang) => (vi: string, en: string, zh: string): string => (lang === 'zh' ? zh : lang === 'en' ? en : vi);
const LEVEL_PCT: Record<number, string> = { [-2]: '−20%', [-1]: '−10%', 1: '+10%', 2: '+20%' };

export function toneWord(tone: Tone, lang: ReportLang): string {
  const t = pickLang(lang);
  if (tone === 'good') return t('Tốt', 'Good', '良好');
  if (tone === 'bad') return t('Đáng lo', 'Concern', '需警惕');
  if (tone === 'warn') return t('Cần chú ý', 'Watch', '需留意');
  return '';
}

/** Các câu kết luận ngắn, dùng cho cả màn hình lẫn đầu báo cáo. */
export function labFindings(a: LabAnalysis, trials: Trial[], lang: ReportLang, notes: Snapshot['notes'] = []): { tone: Tone; text: string }[] {
  const t = pickLang(lang);
  const out: { tone: Tone; text: string }[] = [];
  const list = (xs: StatVal[]) => xs.slice(0, 3).map((s) => `${s.label} (${s.value})`).join(', ') + (xs.length > 3 ? t(` và ${xs.length - 3} chỉ số khác`, ` and ${xs.length - 3} more`, `等 ${xs.length} 项`) : '');
  if (a.bad.length) out.push({ tone: 'warn', text: t(`Bài đánh dấu ${a.bad.length} chỉ số đáng lo ở thiết lập hiện tại: ${list(a.bad)}.`, `The lesson marks ${a.bad.length} figure(s) as a concern at the current settings: ${list(a.bad)}.`, `当前设置下有 ${a.bad.length} 项指标需要警惕：${list(a.bad)}。`) });
  if (a.good.length) out.push({ tone: 'good', text: t(`Bài đánh giá tốt ${a.good.length} chỉ số: ${list(a.good)}.`, `The lesson rates ${a.good.length} figure(s) as good: ${list(a.good)}.`, `有 ${a.good.length} 项指标评价良好：${list(a.good)}。`) });
  // Lời kết luận bài đang hiện, bỏ các ghi chú trung tính
  notes.filter((n) => (n.tone === 'bad' || n.tone === 'warn' || n.tone === 'good') && n.text.length <= 320).slice(0, 2).forEach((n) => out.push({ tone: n.tone === 'bad' ? 'warn' : n.tone, text: `${t('Bài nhận định', 'The lesson concludes', '本课结论')}: ${n.text}` }));
  const top = a.levers[0];
  if (top) {
    const e = top.effects[0];
    const slight = Number.isFinite(e.relPct) && e.relPct < 1;
    out.push({
      tone: 'info',
      text: slight ? t(
        `Đổi từng thông số trong ±20% hầu như không làm kết quả thay đổi (mạnh nhất là "${top.input.label}", dưới 1%).`,
        `Moving each setting within ±20% barely changes the results (the strongest, "${top.input.label}", moves them by less than 1%).`,
        `每个参数在 ±20% 内变动几乎不影响结果（影响最大的“${top.input.label}”也不到 1%）。`,
      ) : t(
        `Thông số chi phối kết quả nhiều nhất là "${top.input.label}": khi đổi từ ${e.fromInput} sang ${e.toInput}, ${e.from.label} đi từ ${e.from.value} đến ${e.to.value}.`,
        `The most influential setting is "${top.input.label}": moving it from ${e.fromInput} to ${e.toInput} takes ${e.from.label} from ${e.from.value} to ${e.to.value}.`,
        `对结果影响最大的参数是“${top.input.label}”：从 ${e.fromInput} 调到 ${e.toInput} 时，${e.from.label}由 ${e.from.value} 变为 ${e.to.value}。`,
      ),
    });
  }
  // Đổi đánh giá mà con số nhích chưa tới 1% thì chỉ ghi trong bảng, không nêu thành kết luận
  const matters = (f: Flip) => {
    const x = parseValue(f.from.value, lang);
    const y = parseValue(f.to.value, lang);
    return !x || !y || x.shape !== y.shape || Math.abs(y.value - x.value) >= Math.abs(x.value) * 0.01;
  };
  const worst = a.flips.find((f) => f.worse === true && matters(f));
  const best = a.flips.find((f) => f.worse === false && matters(f));
  if (worst) out.push({ tone: 'warn', text: t(`Điểm dễ gãy: chỉ cần "${worst.input}" đổi từ ${worst.baseText} thành ${worst.inputText}, ${worst.stat} xấu đi, từ ${worst.from.value} thành ${worst.to.value}.`, `Fragile point: if "${worst.input}" moves from ${worst.baseText} to ${worst.inputText}, ${worst.stat} gets worse, from ${worst.from.value} to ${worst.to.value}.`, `脆弱点：只要“${worst.input}”从 ${worst.baseText} 变为 ${worst.inputText}，${worst.stat}就会变差，由 ${worst.from.value} 变为 ${worst.to.value}。`) });
  if (best) out.push({ tone: 'good', text: t(`Hướng cải thiện gần nhất: đưa "${best.input}" từ ${best.baseText} về ${best.inputText} thì ${best.stat} tốt lên, từ ${best.from.value} thành ${best.to.value}.`, `Closest improvement: move "${best.input}" from ${best.baseText} to ${best.inputText} and ${best.stat} improves from ${best.from.value} to ${best.to.value}.`, `最近的改进方向：把“${best.input}”从 ${best.baseText} 调到 ${best.inputText}，${best.stat}会由 ${best.from.value} 改善为 ${best.to.value}。`) });
  if (a.robust && (a.good.length || a.bad.length)) out.push({ tone: 'info', text: t(`Đổi từng thông số trong khoảng ±20% không làm đánh giá nào đảo chiều, nên kết luận khá vững trước sai số nhỏ của số liệu nhập vào.`, `Moving each setting by up to ±20% flips no rating, so the conclusion holds up against small input errors.`, `每个参数在 ±20% 内变动都不会使任何评价反转，因此结论对输入的小误差较为稳健。`) });
  if (trials.length > 1) out.push({ tone: 'info', text: t(`Bạn đã thử ${trials.length} thiết lập khác nhau trong phiên này; bảng so sánh có trong báo cáo.`, `You tried ${trials.length} different settings in this session; the report compares them.`, `本次你尝试了 ${trials.length} 组不同设置，报告中有对比表。`) });
  if (!out.length && a.stats.length) out.push({ tone: 'info', text: t(`Kết quả đang hiện: ${list(a.stats)}.`, `Current results: ${list(a.stats)}.`, `当前结果：${list(a.stats)}。`) });
  return out;
}

function advice(a: LabAnalysis, snap: Snapshot, lang: ReportLang): string[] {
  const t = pickLang(lang);
  const out: string[] = [];
  for (const s of a.bad.slice(0, 3)) {
    const fix = a.flips.find((f) => f.stat === s.label && f.worse === false);
    if (fix) out.push(t(`Để ${s.label} bớt đáng lo, thử đưa "${fix.input}" từ ${fix.baseText} về ${fix.inputText}: chỉ số này thành ${fix.to.value}. Tự hỏi: ngoài thực tế muốn đổi được như vậy phải làm gì, tốn bao nhiêu?`, `To ease ${s.label}, try moving "${fix.input}" from ${fix.baseText} to ${fix.inputText}: it becomes ${fix.to.value}. Ask what that change would take and cost in reality.`, `要缓解${s.label}，可把“${fix.input}”从 ${fix.baseText} 调到 ${fix.inputText}，该指标变为 ${fix.to.value}。再想想：现实中要做到这一点需要什么、成本多少？`));
    else if (a.levers.length > 1) out.push(t(`Không thông số nào khi đổi riêng lẻ trong ±20% đưa ${s.label} ra khỏi mức đáng lo. Thử đổi cùng lúc "${a.levers[0].input.label}" và "${a.levers[1].input.label}".`, `No single setting moved within ±20% takes ${s.label} out of the concern range. Try changing "${a.levers[0].input.label}" and "${a.levers[1].input.label}" together.`, `单独调整任何参数 ±20% 都无法使${s.label}脱离警戒。请同时调整“${a.levers[0].input.label}”和“${a.levers[1].input.label}”。`));
  }
  const top = a.levers[0];
  if (top && a.levers.length > 1) out.push(t(`Nếu đây là số liệu thật, hãy kiểm chứng "${top.input.label}" trước tiên, vì sai ở đây kéo kết quả lệch nhiều nhất.`, `If these are real figures, verify "${top.input.label}" first: an error there moves the result the most.`, `如果这是真实数据，请先核实“${top.input.label}”，因为它的误差对结果影响最大。`));
  const mixed = a.levers.flatMap((l) => l.effects.filter((e) => e.shape === 'mixed').map((e) => ({ l, e })))[0];
  if (mixed) out.push(t(`"${mixed.l.input.label}" không tác động một chiều lên ${mixed.e.from.label}: có đoạn tăng, có đoạn giảm. Hãy kéo chậm để tìm mức tối ưu hoặc mức nguy hiểm.`, `"${mixed.l.input.label}" does not push ${mixed.e.from.label} in one direction: it rises in places and falls in others. Move it slowly to find the best or most dangerous level.`, `“${mixed.l.input.label}”对${mixed.e.from.label}的影响不是单向的：有升有降。请慢慢拖动，找出最优点或危险点。`));
  snap.tryIt.slice(0, 2).forEach((x) => out.push(`${t('Gợi ý của bài', 'From the lesson', '本课提示')}: ${x}`));
  return out;
}

function trialTable(trials: Trial[], lang: ReportLang): Block | null {
  if (trials.length < 2) return null;
  const t = pickLang(lang);
  const labels = trials[trials.length - 1].inputs.map((i) => i.label);
  const changed = labels.filter((l) => new Set(trials.map((x) => x.inputs.find((i) => i.label === l)?.value ?? '')).size > 1).slice(0, 4);
  const stats = trials[trials.length - 1].stats.map((s) => s.label).filter((l) => new Set(trials.map((x) => x.stats.find((s) => s.label === l)?.value ?? '')).size > 1).slice(0, 4);
  if (!changed.length || !stats.length) return null;
  return {
    t: 'table',
    title: t('Các thiết lập đã thử trong phiên', 'Settings tried in this session', '本次尝试过的设置'),
    head: [t('Lần', 'Try', '次数'), ...changed, ...stats],
    rows: trials.map((x, i) => [i + 1, ...changed.map((l) => x.inputs.find((v) => v.label === l)?.value ?? '—'), ...stats.map((l) => x.stats.find((v) => v.label === l)?.value ?? '—')]),
  };
}

export function buildLabReport(p: LabReportInput): { doc: ReportDoc; analysis: LabAnalysis; findings: { tone: Tone; text: string }[] } {
  const { lang, snapshot: snap } = p;
  const t = pickLang(lang);
  const a = analyseLab(snap, p.sweep, lang);
  const findings = labFindings(a, p.trials, lang, snap.notes);
  const b: Block[] = [];
  const h = (text: string) => b.push({ t: 'h', text });

  h(t('Kết luận chính', 'Key findings', '主要结论'));
  if (findings.length) findings.forEach((f) => b.push({ t: 'callout', ...f }));
  else b.push({ t: 'p', text: t('Bài này chưa có con số nào để đánh giá tự động ở trạng thái hiện tại. Phần dưới ghi lại những gì đang hiện trên màn hình.', 'There is no figure to assess automatically in the current state. The sections below record what is on screen.', '当前状态下没有可自动评估的数字。以下内容记录了屏幕上的信息。') });

  if (snap.inputs.length) {
    h(t('Thiết lập của bạn', 'Your settings', '你的设置'));
    b.push({ t: 'table', title: t('Thiết lập', 'Settings', '设置'), head: [t('Thông số', 'Setting', '参数'), t('Giá trị', 'Value', '数值')], rows: snap.inputs.map((i) => [i.label, i.value]) });
  }
  if (snap.stats.length) {
    h(t('Kết quả', 'Results', '结果'));
    const graded = snap.stats.some((s) => toneWord(s.tone, lang));
    b.push({
      t: 'table',
      title: t('Kết quả', 'Results', '结果'),
      head: [t('Chỉ số', 'Figure', '指标'), t('Giá trị', 'Value', '数值'), ...(graded ? [t('Đánh giá của bài', 'Lesson rating', '本课评价')] : []), t('Ghi chú', 'Note', '备注')],
      rows: snap.stats.map((s) => [s.label, s.value, ...(graded ? [toneWord(s.tone, lang)] : []), s.hint ?? '']),
    });
  }
  snap.notes.forEach((n) => b.push({ t: 'callout', tone: n.tone, text: n.text }));

  if (a.tested) {
    h(t('Phân tích độ nhạy', 'Sensitivity analysis', '敏感性分析'));
    b.push({ t: 'p', text: t(`Bộ phân tích đã lần lượt đổi ${a.tested} thông số trong khoảng ±20% quanh thiết lập của bạn, giữ nguyên các thông số còn lại, rồi đọc kết quả của chính bài mô phỏng.`, `The analyser moved ${a.tested} setting(s) one at a time by up to ±20% around your values, kept the others fixed, and read the simulation’s own results.`, `分析程序在你的设置附近逐一将 ${a.tested} 个参数调整至多 ±20%，其余保持不变，并读取模拟本身的结果。`) });
    if (a.levers.length) {
      const rows = a.levers.slice(0, 10);
      b.push({ t: 'chart', title: t('Mức ảnh hưởng tương đối (100% = chi phối mọi chỉ số)', 'Relative influence (100% = dominates every figure)', '相对影响力（100% = 主导全部指标）'), ...leverChart(rows.map((l) => ({ label: l.input.label, share: l.influence, note: `${fmt(l.influence * 100, lang, 0)}%` }))) });
      b.push({
        t: 'table',
        title: t('Độ nhạy', 'Sensitivity', '敏感性'),
        head: [t('Thông số', 'Setting', '参数'), t('Đổi từ → đến', 'Moved from → to', '调整范围'), t('Chỉ số bị ảnh hưởng nhất', 'Most affected figure', '受影响最大的指标'), t('Kết quả từ → đến', 'Result from → to', '结果变化'), t('Biên độ trong ±20%', 'Range within ±20%', '±20% 内波幅')],
        rows: rows.map((l) => {
          const e = l.effects[0];
          return [l.input.label, `${e.fromInput} → ${e.toInput}`, e.from.label, `${e.from.value} → ${e.to.value}`, Number.isFinite(e.relPct) ? `${fmt(e.relPct, lang)}%` : '—'];
        }),
      });
      const e = rows[0].effects[0];
      const pts = [...rows[0].input.points.map((x) => ({ level: x.level, x: x.text, s: x.stats[e.stat] })), { level: 0, x: rows[0].input.base, s: a.stats[e.stat] }]
        .sort((x, y) => x.level - y.level)
        .map((x) => ({ x: x.x, y: parseValue(x.s?.value ?? '', lang)?.value ?? NaN, yText: x.s?.value ?? '', now: x.level === 0 }))
        .filter((x) => Number.isFinite(x.y));
      if (pts.length > 2) b.push({ t: 'chart', title: t(`${e.from.label} khi đổi "${rows[0].input.label}" (chấm cam là thiết lập của bạn)`, `${e.from.label} as "${rows[0].input.label}" changes (orange dot: your setting)`, `“${rows[0].input.label}”变化时的${e.from.label}（橙点为你的设置）`), ...curveChart(pts) });
    }
    if (a.flips.length) {
      b.push({
        t: 'table',
        title: t('Ngưỡng đổi trạng thái', 'Tipping points', '状态转折点'),
        head: [t('Khi thông số', 'When', '当参数'), t('Đổi thành', 'Becomes', '变为'), t('Mức đổi', 'Change', '变化'), t('Thì chỉ số', 'Then', '则指标'), t('Đi từ → thành', 'Goes from → to', '由 → 变为'), t('Chiều', 'Direction', '方向')],
        rows: a.flips.slice(0, 15).map((f) => [f.input, `${f.baseText} → ${f.inputText}`, LEVEL_PCT[f.level] ?? '', f.stat, `${f.from.value} → ${f.to.value}`, f.worse === null ? t('Đổi trạng thái', 'State change', '状态改变') : f.worse ? t('Xấu đi', 'Worse', '变差') : t('Tốt lên', 'Better', '变好')]),
      });
    }
    if (a.inert.length) b.push({ t: 'p', muted: true, text: `${t('Không làm đổi chỉ số nào đang hiện khi đổi riêng lẻ', 'No visible effect when moved alone', '单独调整时对所显示指标无影响')}: ${a.inert.join(', ')}.` });
  }

  const tt = trialTable(p.trials, lang);
  if (tt) {
    h(t('Nhật ký thử nghiệm', 'Experiment log', '实验记录'));
    b.push(tt);
  }
  if (snap.charts.length || snap.tables.length) {
    h(t('Biểu đồ và bảng số', 'Charts and tables', '图表与数据'));
    snap.charts.forEach((c) => b.push({ t: 'chart', ...c }));
    snap.tables.forEach((x) => b.push({ t: 'table', ...x }));
  }
  const adv = advice(a, snap, lang);
  if (adv.length) {
    h(t('Nên thử gì tiếp', 'What to try next', '下一步尝试'));
    b.push({ t: 'list', items: adv });
  }
  if (p.ai?.text) {
    h(t('Nhận xét của AI', 'AI commentary', 'AI 点评'));
    b.push({ t: 'p', muted: true, text: t(`Do mô hình ${p.ai.model} viết qua khóa AI cá nhân của người dùng. AI có thể sai, cần đối chiếu với số liệu ở trên.${p.ai.stale ? ' Nhận xét này viết cho thiết lập trước đó, không phải thiết lập trong báo cáo.' : ''}`, `Written by ${p.ai.model} using the reader’s own AI key. AI can be wrong; check it against the figures above.${p.ai.stale ? ' It was written for earlier settings, not the ones in this report.' : ''}`, `由 ${p.ai.model} 通过用户个人 AI 密钥生成。AI 可能出错，请与上文数据核对。${p.ai.stale ? '该点评针对之前的设置，而非本报告中的设置。' : ''}`) });
    p.ai.text.split(/\n+/).map((x) => x.replace(/\*\*|^#+\s*/g, '').trim()).filter(Boolean).forEach((x) => b.push({ t: 'p', text: x }));
  }
  if (p.learner?.comment?.trim()) {
    h(t('Nhận định của người học', 'Learner’s own assessment', '学习者的看法'));
    p.learner.comment.trim().split(/\n+/).forEach((x) => b.push({ t: 'p', text: x }));
  }
  if (snap.explain.length) {
    h(t('Kiến thức nền của bài', 'Background from the lesson', '本课背景知识'));
    snap.explain.forEach((x) => b.push({ t: 'p', text: x.title ? `${x.title}. ${x.text}` : x.text }));
  }
  h(t('Cách tính và giới hạn', 'Method and limits', '方法与局限'));
  b.push({
    t: 'list',
    items: [
      t('Các nhận định ngoài phần "Nhận xét của AI" và "Nhận định của người học" do thuật toán tính từ con số trên màn hình, không dùng AI. Đánh giá tốt hay đáng lo lấy theo ngưỡng của bài học.', 'Everything outside "AI commentary" and "Learner’s own assessment" is computed from the figures on screen, without AI. Good or concern ratings follow the lesson’s own thresholds.', '除“AI 点评”和“学习者的看法”外，其余结论均由算法根据屏幕数字计算，未使用 AI。良好或警惕的评价采用本课自身的阈值。'),
      ...(a.tested ? [t('Độ nhạy được đo bằng cách đổi từng thông số một, nên không cho biết tác động khi nhiều thông số cùng đổi.', 'Sensitivity is measured one setting at a time, so it does not show what happens when several change together.', '敏感性按逐一变动参数测得，无法反映多个参数同时变化的影响。')] : []),
      ...(p.sweep?.unstable.length ? [t('Chỉ số có yếu tố ngẫu nhiên hoặc dữ liệu trực tiếp không được đưa vào phân tích độ nhạy.', 'Figures that are random or live are left out of the sensitivity analysis.', '带随机性或实时数据的指标未纳入敏感性分析。')] : []),
      t('Mô phỏng là mô hình đơn giản hóa để học. Báo cáo không phải tư vấn đầu tư, pháp lý hay thuế.', 'The simulation is a simplified model for learning. This report is not investment, legal or tax advice.', '模拟是用于学习的简化模型。本报告不构成投资、法律或税务建议。'),
    ],
  });

  const meta: [string, string][] = [
    [t('Phòng mô phỏng', 'Lab', '实验室'), p.labName],
    [t('Bài', 'Lesson', '课程'), p.lessonTitle],
    ...(p.learner?.name?.trim() ? [[t('Người thực hiện', 'Prepared by', '完成人'), p.learner.name.trim()] as [string, string]] : []),
    ...(p.learner?.group?.trim() ? [[t('Lớp / mã số', 'Class / ID', '班级 / 学号'), p.learner.group.trim()] as [string, string]] : []),
    [t('Thời điểm', 'Created', '生成时间'), p.at.toLocaleString(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' })],
    ...(p.passed ? [[t('Câu hỏi kiểm tra', 'Quick check', '小测验'), t('Đã hoàn thành', 'Completed', '已完成')] as [string, string]] : []),
    [t('Trang', 'Page', '页面'), p.url],
  ];
  return {
    analysis: a,
    findings,
    doc: { lang, title: t('Báo cáo phân tích mô phỏng', 'Simulation analysis report', '模拟分析报告'), subtitle: p.lessonTitle, meta, blocks: b, footer: footerText(lang) },
  };
}

export const footerText = (lang: ReportLang): string =>
  pickLang(lang)('Tạo trên trình duyệt tại vneconomics.com. Báo cáo không được lưu trên máy chủ.', 'Created in the browser at vneconomics.com. The report is not stored on the server.', '在 vneconomics.com 的浏览器中生成，服务器不保存本报告。');

