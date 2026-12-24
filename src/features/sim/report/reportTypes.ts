/** Kiểu dữ liệu chung của báo cáo mô phỏng. Báo cáo chỉ sống trong bộ nhớ trình duyệt rồi tải về máy người dùng. */

export type ReportLang = 'vi' | 'en' | 'zh';
export type Tone = 'good' | 'warn' | 'bad' | 'info' | 'default';

export interface InputVal {
  label: string;
  value: string;
  /** Giá trị thô của thanh kéo, nếu có. */
  raw?: number;
}
export interface StatVal {
  label: string;
  value: string;
  hint?: string;
  tone: Tone;
  group?: string;
}
export interface TableVal {
  title: string;
  head: string[];
  rows: string[][];
}
export interface ChartVal {
  title: string;
  svg: string;
  width: number;
  height: number;
  legend: { label: string; color: string }[];
}
/** Mọi thứ đọc được từ bài học đang mở. */
export interface Snapshot {
  inputs: InputVal[];
  stats: StatVal[];
  /** Con số trong bảng và thanh so sánh, dùng khi bài không có ô chỉ số nào thay đổi theo thông số. */
  cells: StatVal[];
  notes: { text: string; tone: Tone }[];
  tables: TableVal[];
  charts: ChartVal[];
  explain: { title: string; text: string }[];
  tryIt: string[];
}

/** Một mức thử của một thông số: -2, -1, 1, 2 ứng với khoảng −20%, −10%, +10%, +20%. */
export interface SweepPoint {
  level: number;
  raw: number;
  text: string;
  stats: StatVal[];
  cells: StatVal[];
}
export interface SweepInput {
  label: string;
  base: string;
  baseRaw: number;
  points: SweepPoint[];
}
export interface SweepResult {
  inputs: SweepInput[];
  /** Vị trí các chỉ số tự đổi dù thông số giữ nguyên (có yếu tố ngẫu nhiên hoặc dữ liệu trực tiếp). */
  unstable: number[];
  unstableCells: number[];
}

export interface Trial {
  at: number;
  inputs: InputVal[];
  stats: StatVal[];
}

export type Cell = string | number;
export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string; muted?: boolean }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'callout'; tone: Tone; text: string }
  | { t: 'table'; title: string; head: string[]; rows: Cell[][]; /** chỉ có trong tệp Excel, ví dụ dữ liệu gốc dài hàng trăm dòng */ only?: 'xlsx' }
  | { t: 'chart'; title: string; svg: string; width: number; height: number; legend?: { label: string; color: string }[] };

export interface ReportDoc {
  lang: ReportLang;
  title: string;
  subtitle: string;
  meta: [string, string][];
  blocks: Block[];
  footer: string;
}
