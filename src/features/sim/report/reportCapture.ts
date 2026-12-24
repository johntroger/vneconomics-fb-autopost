/** Đọc bài học đang mở (thông số, kết quả, bảng, biểu đồ) và thử từng thanh kéo để đo độ nhạy. Không gửi gì ra ngoài. */
import type { ChartVal, InputVal, Snapshot, StatVal, SweepInput, SweepResult, TableVal, Tone } from './reportTypes.ts';

const clean = (s: string | null | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim();
/** Chữ trong phần tử, chèn khoảng trắng giữa các khối để hai mẩu chữ cạnh nhau không dính liền. */
function textOf(el: Element | null | undefined): string {
  if (!el) return '';
  const out: string[] = [];
  const walk = (n: Node) => {
    if (n.nodeType === 3) out.push(n.textContent ?? '');
    else if (n instanceof Element) {
      if (n.tagName === 'SVG' || n.tagName === 'svg' || n.tagName === 'BUTTON') return;
      if (n instanceof HTMLInputElement) {
        if (n.type !== 'range' && n.type !== 'checkbox' && n.type !== 'radio') out.push(` ${n.value} `);
        return;
      }
      if (n instanceof HTMLSelectElement) {
        out.push(` ${n.selectedOptions[0]?.textContent ?? ''} `);
        return;
      }
      const block = /^(DIV|P|LI|TR|TD|TH|H\d|SECTION|UL|OL|BR)$/.test(n.tagName) || n.classList.contains('block');
      if (block) out.push(' ');
      n.childNodes.forEach(walk);
      if (block) out.push(' ');
    }
  };
  walk(el);
  return clean(out.join('')).replace(/ ([.,;:!?])(?=\s|$)/g, '$1');
}

const IGNORE = '[data-rp-ignore]';
const inScope = (el: Element) => !el.closest(IGNORE);
const all = <T extends Element>(root: Element, sel: string): T[] => [...root.querySelectorAll<T>(sel)].filter(inScope);

/** Tiêu đề gần nhất phía trên phần tử. */
function headingFor(el: Element, root: Element): string {
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    let s = n.previousElementSibling;
    while (s) {
      const hd = /^H[1-6]$/.test(s.tagName) ? s : s.querySelector('h2,h3,h4');
      if (hd) return textOf(hd);
      s = s.previousElementSibling;
    }
  }
  return '';
}

const ranges = (root: Element) => all<HTMLInputElement>(root, 'input[type="range"]');

/** Nhãn viết kiểu "Tên: <span>giá trị</span> <input>": tách phần chữ trần khỏi giá trị. */
function bareLabel(r: HTMLInputElement): string {
  const box = r.closest('label');
  return clean([...(box?.childNodes ?? [])].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).replace(/\s*[:：]\s*$/, '');
}

function rangeLabel(r: HTMLInputElement): string {
  const bare = bareLabel(r);
  if (bare && !r.getAttribute('aria-label')) return bare;
  return clean(r.getAttribute('aria-label')) || textOf(r.closest('label')?.querySelector('span')) || textOf(r.parentElement).slice(0, 60);
}
function rangeText(r: HTMLInputElement): string {
  const box = r.closest('label') ?? r.parentElement;
  const shown = box?.querySelector('[data-rp-val]');
  if (shown) return textOf(shown);
  if (bareLabel(r) && box?.querySelector('span')) return textOf(box.querySelector('span'));
  const typed = box?.querySelector<HTMLInputElement>('input[type="text"],input[type="number"]');
  if (typed) return clean(`${typed.value} ${typed.nextElementSibling?.textContent ?? ''}`);
  return r.value;
}

function readInputs(root: Element, t: (k: 'on' | 'off' | 'choice') => string): InputVal[] {
  const out: InputVal[] = [];
  const used = new Set<Element>();
  for (const el of all<HTMLElement>(root, 'input,select,textarea,[aria-pressed]')) {
    if (used.has(el) || el.closest('[data-rp="quiz"]') || el.closest('table')) continue;
    if (el instanceof HTMLInputElement && el.type === 'range') {
      const box = el.closest('label') ?? el.parentElement;
      box?.querySelectorAll('input').forEach((x) => used.add(x));
      out.push({ label: rangeLabel(el), value: rangeText(el), raw: Number(el.value) });
    } else if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
      if (el.type === 'radio' && !el.checked) continue;
      out.push({ label: textOf(el.closest('label')) || clean(el.getAttribute('aria-label')), value: el.checked ? t('on') : t('off') });
    } else if (el instanceof HTMLSelectElement) {
      out.push({ label: clean(el.getAttribute('aria-label')) || textOf(el.closest('label')?.querySelector('span')) || headingFor(el, root) || t('choice'), value: clean(el.selectedOptions[0]?.textContent) });
    } else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      // Ô số tiền của thanh kéo đứng ngay sau nó: thanh kéo sẽ ghi
      if (!el.value.trim() || el.parentElement?.closest('div.rounded-lg')?.querySelector('input[type="range"]')) continue;
      const label = clean(el.getAttribute('aria-label')) || textOf(el.closest('label')?.querySelector('span')) || clean(el.getAttribute('placeholder')) || headingFor(el, root);
      out.push({ label, value: clean(el.value).slice(0, 300) });
    } else if (el.getAttribute('aria-pressed') !== null) {
      const group = el.parentElement;
      if (!group || used.has(group)) continue;
      used.add(group);
      const on = [...group.querySelectorAll('[aria-pressed="true"]')].map((x) => {
        const c = x.cloneNode(true) as Element;
        return clean(c.textContent);
      });
      if (!on.length) continue;
      const prev = group.previousElementSibling ?? group.parentElement?.previousElementSibling ?? null;
      const near = prev && !/^H[1-6]$/.test(prev.tagName) && !prev.querySelector('button,input,svg[role]') ? textOf(prev) : '';
      out.push({ label: clean(group.getAttribute('aria-label')) || (near && near.length <= 70 ? near.replace(/[:：]$/, '') : '') || headingFor(group, root) || t('choice'), value: on.join(', ').slice(0, 160) });
    }
  }
  const seen = new Set<string>();
  return out.filter((x) => x.label && !seen.has(`${x.label}|${x.value}`) && seen.add(`${x.label}|${x.value}`)).slice(0, 40);
}

export function readStats(root: Element): StatVal[] {
  return all<HTMLElement>(root, '[data-rp="stat"]').map((el) => ({
    label: textOf(el.children[0]),
    value: textOf(el.children[1]),
    hint: textOf(el.children[2]) || undefined,
    tone: (el.dataset.tone as Tone) || 'default',
  })).filter((s) => s.label && s.value);
}

function readTables(root: Element): TableVal[] {
  const out: TableVal[] = [];
  for (const el of all<HTMLTableElement>(root, 'table')) {
    const rows = [...el.rows].map((r) => [...r.cells].flatMap((c) => [textOf(c), ...Array<string>(Math.max(0, c.colSpan - 1)).fill('')]));
    if (rows.length < 2) continue;
    const headed = Boolean(el.tHead?.rows.length);
    out.push({ title: clean(el.getAttribute('aria-label')) || textOf(el.caption) || headingFor(el, root), head: headed ? rows[0] : rows[0].map(() => ''), rows: (headed ? rows.slice(1) : rows).slice(0, 60) });
  }
  for (const el of all<HTMLElement>(root, '[data-rp="bars"]')) {
    const rows = [...el.children].map((r) => [textOf(r.firstElementChild), textOf(r.lastElementChild)]).filter((r) => r[0]);
    if (rows.length) out.push({ title: clean(el.getAttribute('aria-label')) || headingFor(el, root), head: ['', ''], rows });
  }
  return out.slice(0, 12);
}

const MAX_CELLS = 120;
/** Ô số trong bảng và thanh so sánh, đặt tên theo hàng và cột. */
export function readCells(root: Element): StatVal[] {
  const out: StatVal[] = [];
  for (const { head, rows } of readTables(root)) {
    for (const r of rows) {
      for (let c = 1; c < r.length && out.length < MAX_CELLS; c++) {
        if (/\d/.test(r[c]) && r[0]) out.push({ label: [r[0], head[c]].filter(Boolean).join(' · ').slice(0, 90), value: r[c], tone: 'default' });
      }
    }
  }
  return out;
}

const SVG_PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-opacity', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline'];

function readCharts(root: Element): ChartVal[] {
  const out: ChartVal[] = [];
  for (const svg of all<SVGSVGElement>(root, 'svg[role="img"]').slice(0, 8)) {
    const box = svg.viewBox.baseVal;
    if (!box || box.width < 60 || box.height < 30) continue;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const from = [svg, ...svg.querySelectorAll('*')];
    const to = [copy, ...copy.querySelectorAll('*')];
    from.forEach((n, i) => {
      const cs = getComputedStyle(n);
      SVG_PROPS.forEach((k) => {
        const v = cs.getPropertyValue(k);
        if (v) to[i].setAttribute(k, v);
      });
      to[i].removeAttribute('class');
      to[i].removeAttribute('style');
    });
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', String(box.width));
    copy.setAttribute('height', String(box.height));
    copy.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
    copy.setAttribute('fill', 'black');
    const legend = [...(svg.closest('figure')?.querySelectorAll('figcaption > span') ?? [])].map((s) => {
      const dot = s.querySelector<HTMLElement>('span');
      return { label: textOf(s), color: (dot && getComputedStyle(dot).backgroundColor) || '#334155' };
    });
    out.push({ title: clean(svg.getAttribute('aria-label')) || headingFor(svg, root), svg: new XMLSerializer().serializeToString(copy), width: box.width, height: box.height, legend });
  }
  return out;
}

export function readSnapshot(root: Element, words: { on: string; off: string; choice: string }): Snapshot {
  // Biểu đồ luôn chụp ở nền sáng để in được; đổi và trả lại trong cùng một nhịp nên màn hình không nháy
  const html = document.documentElement;
  const dark = html.classList.contains('dark');
  if (dark) html.classList.remove('dark');
  try {
    return {
      inputs: readInputs(root, (k) => words[k]),
      stats: readStats(root),
      cells: readCells(root),
      notes: all<HTMLElement>(root, '[data-rp="note"]').map((el) => ({ text: textOf(el), tone: (el.dataset.tone as Tone) || 'info' })).filter((n) => n.text).slice(0, 12),
      tables: readTables(root),
      charts: readCharts(root),
      explain: all<HTMLElement>(root, '[data-rp="explain"]').map((el) => ({ title: textOf(el.firstElementChild), text: clean([...el.children].slice(1).map(textOf).join(' ')).slice(0, 1500) })),
      tryIt: all<HTMLElement>(root, '[data-rp="tryit"]').map(textOf).filter(Boolean),
    };
  } finally {
    if (dark) html.classList.add('dark');
  }
}

/** Dấu vân tay của thiết lập, để biết người dùng đã đổi gì sau lần phân tích. */
export const inputKey = (inputs: InputVal[]): string => inputs.map((i) => `${i.label}=${i.value}`).join('|');

/* ─────────────── Thử từng thanh kéo ─────────────── */

const setNative = (el: HTMLInputElement, v: number | string) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setter?.call(el, String(v));
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
};
/** Giá trị thật mà bài đang giữ: thanh kéo làm tròn theo bước nên r.value có thể lệch với số người dùng gõ. */
const trueValue = (r: HTMLInputElement): string => r.getAttribute('value') ?? r.value;
/** Trả về đúng giá trị cũ, kể cả khi nó không nằm trên một bước của thanh kéo. */
const putBack = (r: HTMLInputElement, v: string) => {
  const step = r.getAttribute('step');
  r.setAttribute('step', 'any');
  setNative(r, v);
  if (step === null) r.removeAttribute('step');
  else r.setAttribute('step', step);
};
const pause = (ms = 45) => new Promise<void>((r) => setTimeout(r, ms));

/** Các mức thử của một thanh kéo, theo đúng bước và giới hạn của nó. */
export function levelsFor(value: number, min: number, max: number, step: number): { level: number; raw: number }[] {
  const st = step > 0 ? step : 1;
  const decimals = (String(st).split('.')[1] ?? '').length;
  const unit = Math.abs(value) > 1e-12 ? Math.abs(value) * 0.1 : (max - min) * 0.1;
  const out: { level: number; raw: number }[] = [];
  const used = new Set<number>([value]);
  for (const level of [-1, 1, -2, 2]) {
    const jump = Math.max(st * Math.abs(level), Math.round((unit * Math.abs(level)) / st) * st);
    const raw = Number(Math.min(max, Math.max(min, value + Math.sign(level) * jump)).toFixed(decimals));
    if (used.has(raw)) continue;
    used.add(raw);
    out.push({ level, raw });
  }
  return out;
}

const MAX_INPUTS = 14;
const TIME_LIMIT_MS = 25_000;

/**
 * Đổi từng thanh kéo quanh giá trị hiện tại, đọc kết quả rồi trả về chỗ cũ.
 * Thanh nằm trong [data-rp-nosweep] được bỏ qua: đổi nó sẽ xóa ván chơi hoặc kết quả người dùng đang có.
 */
export async function runSweep(root: Element, onStep: (done: number, total: number) => void): Promise<SweepResult | null> {
  const start = ranges(root);
  const base = readStats(root);
  const baseCells = readCells(root);
  const ids = start.map((r, i) => ({ r, i })).filter(({ r }) => !r.disabled && !r.closest('[data-rp-nosweep]')).map((x) => x.i).slice(0, MAX_INPUTS);
  if (!ids.length || (!base.length && !baseCells.length)) return null;
  const home = start.map(trueValue);
  const t0 = performance.now();
  const unstable = new Set<number>();
  const unstableCells = new Set<number>();
  const result: SweepInput[] = [];

  const restore = async () => {
    for (let pass = 0; pass < 4; pass++) {
      const now = ranges(root);
      const off = now.findIndex((r, i) => i < home.length && trueValue(r) !== home[i]);
      if (off < 0) return true;
      now.forEach((r, i) => i < home.length && trueValue(r) !== home[i] && putBack(r, home[i]));
      await pause();
    }
    return ranges(root).every((r, i) => trueValue(r) === home[i]);
  };

  // Con số tự đổi khi không ai chạm vào: ngẫu nhiên hoặc dữ liệu trực tiếp
  const mark = (was: StatVal[], now: StatVal[], into: Set<number>) => was.forEach((s, j) => (now[j]?.label !== s.label || now[j]?.value !== s.value) && into.add(j));

  for (const [n, i] of ids.entries()) {
    onStep(n, ids.length);
    if (performance.now() - t0 > TIME_LIMIT_MS || !root.isConnected) break;
    const el = ranges(root)[i];
    if (!el) continue;
    const item: SweepInput = { label: rangeLabel(el), base: rangeText(el), baseRaw: Number(el.value), points: [] };
    for (const { level, raw } of levelsFor(Number(el.value), Number(el.min || 0), Number(el.max || 100), Number(el.step || 1))) {
      const cur = ranges(root)[i];
      if (!cur) break;
      setNative(cur, raw);
      await pause();
      const after = ranges(root)[i];
      if (!after || trueValue(after) === home[i]) continue;
      item.points.push({ level, raw: Number(after.value), text: rangeText(after), stats: readStats(root), cells: readCells(root) });
    }
    const back = await restore();
    mark(base, readStats(root), unstable);
    mark(baseCells, readCells(root), unstableCells);
    if (item.points.length) result.push(item);
    if (!back) break;
  }
  onStep(ids.length, ids.length);
  return { inputs: result, unstable: [...unstable], unstableCells: [...unstableCells] };
}
