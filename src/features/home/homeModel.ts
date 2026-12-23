/**
 * Phép tính của trang chủ, không React, không gọi mạng (kiểm ở tests/home_page.test.mjs).
 * "Một năm trước có 100 triệu": mỗi kênh thành bao nhiêu tiền hôm nay.
 */
import type { Tri } from '../market/shared/text.ts';

export type ChannelKey = 'stock' | 'gold' | 'usd' | 'btc' | 'deposit';

export const START_MN = 100;

export const CHANNELS: Array<{ key: ChannelKey; name: Tri; path: string }> = [
  { key: 'stock', name: { vi: 'Cổ phiếu (VN-Index)', en: 'Stocks (VN-Index)', zh: '股票（VN-Index）' }, path: '/gia-chung-khoan/' },
  { key: 'gold', name: { vi: 'Vàng miếng SJC', en: 'SJC gold bars', zh: 'SJC 金条' }, path: '/gia-vang/' },
  { key: 'usd', name: { vi: 'Đô la Mỹ', en: 'US dollars', zh: '美元' }, path: '/ty-gia-ngoai-te/' },
  { key: 'btc', name: { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' }, path: '/gia-crypto/' },
  { key: 'deposit', name: { vi: 'Gửi tiết kiệm', en: 'Bank deposit', zh: '银行定存' }, path: '/lai-suat-ngan-hang/' },
];

export interface OutcomeInput {
  nowSec: number;
  /** VN-Index tăng giảm 1 năm, % */
  stockCh1y?: number | null;
  /** SJC theo ngày: khách mua theo giá bán ra (sell), bán lại theo giá mua vào (buy) */
  gold?: Array<{ t: number; buy: number; sell: number }>;
  /** USD/VND tăng giảm 1 năm, % */
  usdCh1y?: number | null;
  /** Bitcoin đóng cửa theo ngày, USD */
  btc?: Array<{ t: number; c: number }>;
  /** Lãi tiết kiệm 12 tháng, %/năm */
  depositRate?: number | null;
}

export interface Outcome {
  key: ChannelKey;
  /** số tiền hôm nay, triệu đồng */
  value: number;
}

const DAY = 86_400;
const ok = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);
const grow = (pct: number): number => START_MN * (1 + pct / 100);

/** Điểm đầu và cuối của chuỗi, null khi chuỗi không phủ khoảng 1 năm hoặc đã cũ. */
function yearEnds<T extends { t: number }>(points: T[] | undefined, nowSec: number): [T, T] | null {
  if (!points || points.length < 2) return null;
  const s = [...points].sort((a, b) => a.t - b.t);
  const target = nowSec - 365 * DAY;
  const start = s.reduce((best, p) => (Math.abs(p.t - target) < Math.abs(best.t - target) ? p : best), s[0]);
  const last = s[s.length - 1];
  if (Math.abs(start.t - target) > 10 * DAY || nowSec - last.t > 10 * DAY) return null;
  return [start, last];
}

/** Các kênh đủ số liệu, nhiều tiền nhất đứng đầu. */
export function yearOutcomes(i: OutcomeInput): Outcome[] {
  const out: Outcome[] = [];
  if (ok(i.stockCh1y)) out.push({ key: 'stock', value: grow(i.stockCh1y) });
  const gold = yearEnds(i.gold, i.nowSec);
  if (gold && gold[0].sell > 0 && gold[1].buy > 0) out.push({ key: 'gold', value: (START_MN * gold[1].buy) / gold[0].sell });
  if (ok(i.usdCh1y)) out.push({ key: 'usd', value: grow(i.usdCh1y) });
  const btc = yearEnds(i.btc, i.nowSec);
  // Giá Bitcoin tính bằng USD, nên cần cả biến động USD/VND mới ra tiền đồng
  if (btc && btc[0].c > 0 && btc[1].c > 0 && ok(i.usdCh1y)) out.push({ key: 'btc', value: (grow(i.usdCh1y) * btc[1].c) / btc[0].c });
  if (ok(i.depositRate) && i.depositRate > 0) out.push({ key: 'deposit', value: grow(i.depositRate) });
  return out.sort((a, b) => b.value - a.value);
}

/** Bỏ chữ "Phòng Thí nghiệm" lặp lại ở đầu tên khi các phòng đứng cạnh nhau trong một danh sách. */
export function shortLabTitle(title: string): string {
  const s = title.replace(/^Phòng (Thí nghiệm )?/, '').replace(/ \((?:Yêu Trồng Cây|Tree Project|YeuTrongCay 植树|\*\/VNE|Testnet)\)$/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Sự kiện quan trọng gần nhất còn ở phía trước. */
export function nextEvent<T extends { t: number; impact: number }>(items: T[] | undefined, nowSec: number): T | null {
  return (items ?? []).filter((e) => e.impact === 3 && e.t > nowSec).sort((a, b) => a.t - b.t)[0] ?? null;
}
