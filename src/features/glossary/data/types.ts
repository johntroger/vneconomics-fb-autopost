/** Kiểu dữ liệu nguồn của Từ điển. Mỗi chuỗi ba ngôn ngữ xếp theo thứ tự [vi, en, zh]. */
export type Tri3 = readonly [vi: string, en: string, zh: string];

export type TermDomain = 'vi-mo' | 'kinh-te-hoc' | 'tai-chinh' | 'kinh-te-so' | 'blockchain' | 'cardano' | 'ai' | 'marketing' | 'nghien-cuu';

export interface TermSource {
  /** Đường dẫn cố định /tu-dien/<s>/. Không đổi sau khi đã xuất bản. */
  s: string;
  en: string;
  vi: string;
  zh: string;
  /** Định nghĩa trả lời thẳng "X là gì?". */
  def: Tri3;
  /** Giải thích cách hoạt động. */
  more?: Tri3;
  /** Ví dụ hoặc bối cảnh Việt Nam. */
  ex?: Tri3;
  /** Chỗ dễ hiểu sai, dễ nhầm. */
  mix?: Tri3;
  /** Công thức; một chuỗi nếu chung cho cả ba ngôn ngữ. */
  f?: string | Tri3;
  rel?: string[];
  /** Khóa trong references.ts. */
  src?: string[];
  /** Thuật ngữ nền tảng, nên học trước. */
  star?: boolean;
}
