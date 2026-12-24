/** Đọc số từ chữ đang hiện trên màn hình (vi: 1.234,5 · en/zh: 1,234.5) kèm bậc tỷ, triệu, nghìn, 万, 亿… */
import type { ReportLang } from './reportTypes.ts';

export interface Parsed {
  value: number;
  /** Phần chữ quanh con số, sau khi bỏ số và bậc: chỉ so sánh hai giá trị có cùng khuôn. */
  shape: string;
}

const SCALES: Record<ReportLang, [RegExp, number][]> = {
  vi: [[/^nghìn tỷ/i, 1e12], [/^tỷ/i, 1e9], [/^triệu/i, 1e6], [/^tr(?![\p{L}])/iu, 1e6], [/^nghìn/i, 1e3], [/^k(?![\p{L}])/iu, 1e3], [/^N(?![\p{L}])/u, 1e3], [/^T(?![\p{L}])/u, 1e9]],
  en: [[/^(trillion|tn|T(?![\p{L}]))/u, 1e12], [/^(billion|bn|B(?![\p{L}]))/u, 1e9], [/^(million|M(?![\p{L}]))/u, 1e6], [/^(thousand|k(?![\p{L}]))/iu, 1e3]],
  zh: [[/^万亿/, 1e12], [/^十亿/, 1e9], [/^亿/, 1e8], [/^千万/, 1e7], [/^百万/, 1e6], [/^万/, 1e4], [/^千(?!米|克|瓦)/, 1e3]],
};

function digits(raw: string, lang: ReportLang): number {
  let s = raw.replace(/[\s\u00a0\u202f]/g, '').replace(/[.,]+$/, '');
  if (lang === 'vi') {
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) && !/^0\./.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  } else s = s.replace(/,/g, '');
  return Number(s);
}

const DURATION = /^(?:(\d+)\s*(?:năm|yrs?|years?|年))?\s*(?:(\d+)\s*(?:tháng|mo|months?|个月))?$/i;

export function parseValue(text: string, lang: ReportLang): Parsed | null {
  const s = text.replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-').trim();
  if (!s || s.length > 60) return null;
  const d = DURATION.exec(s);
  if (d && (d[1] || d[2])) return { value: Number(d[1] ?? 0) * 12 + Number(d[2] ?? 0), shape: '~duration' };
  const m = /([-+]?)\s*([$€¥£]?)\s*(\d(?:[\d.,]*\d)?)/.exec(s);
  if (!m) return null;
  // Chuỗi băm, mã giao dịch không phải là số
  if (/[0-9a-f]{12,}/i.test(s) && /[a-f]/i.test(s)) return null;
  let value = digits(m[3], lang);
  if (!Number.isFinite(value)) return null;
  let rest = s.slice(m.index + m[0].length).trimStart();
  for (const [re, k] of SCALES[lang]) {
    const hit = re.exec(rest);
    if (hit) {
      value *= k;
      rest = rest.slice(hit[0].length);
      break;
    }
  }
  if (m[1] === '-') value = -value;
  const shape = `${s.slice(0, m.index)}${m[2]}#${rest}`.replace(/\d(?:[\d.,]*\d)?/g, '#').replace(/\s+/g, ' ').trim();
  return { value, shape };
}

export const localeOf = (lang: ReportLang): string => (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');
export const fmt = (v: number, lang: ReportLang, digitsMax = 1): string =>
  Number.isFinite(v) ? v.toLocaleString(localeOf(lang), { maximumFractionDigits: digitsMax }) : v > 0 ? '∞' : '—';
export const signed = (v: number, lang: ReportLang, d = 1): string => `${v > 0 ? '+' : ''}${fmt(v, lang, d)}`;
