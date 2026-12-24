/** Biểu đồ SVG vẽ bằng chuỗi cho báo cáo, nền trắng để in được. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Thanh ngang 0–1: mức ảnh hưởng tương đối của từng thông số. */
export function leverChart(rows: { label: string; share: number; note: string }[]): { svg: string; width: number; height: number } {
  const W = 680;
  const rowH = 30;
  const H = rows.length * rowH + 12;
  const body = rows
    .map((r, i) => {
      const y = 6 + i * rowH;
      const w = Math.max(2, r.share * 300);
      return `<text x="230" y="${y + 18}" text-anchor="end" font-size="12" fill="#334155" ${FONT}>${esc(cut(r.label, 36))}</text><rect x="240" y="${y + 5}" width="300" height="18" rx="4" fill="#EEF2F7"/><rect x="240" y="${y + 5}" width="${w.toFixed(1)}" height="18" rx="4" fill="${i === 0 ? '#146EBE' : '#7FB2DE'}"/><text x="${548}" y="${y + 18}" font-size="12" fill="#0F172A" ${FONT}>${esc(cut(r.note, 20))}</text>`;
    })
    .join('');
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${body}</svg>`, width: W, height: H };
}

/** Đường nối các điểm, có thể tô điểm mốc hiện tại. */
export function curveChart(points: { x: string; y: number; yText: string; now?: boolean }[], opts: { zero?: boolean; dots?: boolean } = {}): { svg: string; width: number; height: number } {
  const W = 680;
  const H = 230;
  const [L, R, T, B] = [24, 24, 34, 34];
  const ys = points.map((p) => p.y).concat(opts.zero ? [0] : []);
  let lo = Math.min(...ys);
  let hi = Math.max(...ys);
  if (hi - lo < 1e-9) {
    lo -= 1;
    hi += 1;
  }
  const sx = (i: number) => L + 30 + (i / Math.max(1, points.length - 1)) * (W - L - R - 60);
  const sy = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const zero = opts.zero ? `<line x1="${L}" x2="${W - R}" y1="${sy(0).toFixed(1)}" y2="${sy(0).toFixed(1)}" stroke="#94A3B8" stroke-dasharray="4 4"/>` : '';
  const dots =
    opts.dots === false
      ? `<text x="${sx(0)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#475569" ${FONT}>${esc(points[0].x)}</text><text x="${sx(points.length - 1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#475569" ${FONT}>${esc(points[points.length - 1].x)}</text><text x="${sx(points.length - 1)}" y="${(sy(points[points.length - 1].y) - 8).toFixed(1)}" text-anchor="end" font-size="12" font-weight="bold" fill="#0F172A" ${FONT}>${esc(points[points.length - 1].yText)}</text>`
      : points
          .map((p, i) => `<circle cx="${sx(i).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="${p.now ? 6 : 4}" fill="${p.now ? '#D97706' : '#146EBE'}"/><text x="${sx(i).toFixed(1)}" y="${(sy(p.y) - 11).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="${p.now ? 'bold' : 'normal'}" fill="#0F172A" ${FONT}>${esc(cut(p.yText, 18))}</text><text x="${sx(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${p.now ? '#B45309' : '#475569'}" ${FONT}>${esc(cut(p.x, 18))}</text>`)
          .join('');
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#CBD5E1"/>${zero}<path d="${path}" fill="none" stroke="#146EBE" stroke-width="2.4" stroke-linejoin="round"/>${dots}</svg>`, width: W, height: H };
}
