/** Xuất báo cáo thành HTML (in ra PDF), Word và Excel. Mọi tệp tạo trên trình duyệt và tải thẳng về máy. */
import type { Block, Cell, ReportDoc, Tone } from './reportTypes.ts';
import { zipFiles } from './zip.ts';

/** Bỏ ký tự điều khiển mà XML không cho phép rồi thoát ký tự đặc biệt. */
export const esc = (s: string): string =>
  // eslint-disable-next-line no-control-regex
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TONES: Record<Tone, { bg: string; line: string }> = {
  good: { bg: 'ECFDF5', line: '059669' },
  warn: { bg: 'FFFBEB', line: 'D97706' },
  bad: { bg: 'FEF2F2', line: 'DC2626' },
  info: { bg: 'EFF6FF', line: '146EBE' },
  default: { bg: 'F8FAFC', line: '94A3B8' },
};
const words = (d: ReportDoc) => ({
  print: d.lang === 'vi' ? 'In hoặc lưu thành PDF' : d.lang === 'zh' ? '打印或保存为 PDF' : 'Print or save as PDF',
  summary: d.lang === 'vi' ? 'Tóm tắt' : d.lang === 'zh' ? '摘要' : 'Summary',
});
const show = (c: Cell, d: ReportDoc) => (typeof c === 'number' ? c.toLocaleString(d.lang === 'vi' ? 'vi-VN' : d.lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 6 }) : c);
const hasHead = (h: string[]) => h.some((x) => x.trim());

/* ─────────────── HTML ─────────────── */

/** SVG đưa vào bằng thẻ img nên không thể chạy mã, kể cả khi tệp bị sửa. */
const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}`;

function htmlBlock(b: Block, d: ReportDoc): string {
  if (b.t === 'h') return `<h2>${esc(b.text)}</h2>`;
  if (b.t === 'p') return `<p${b.muted ? ' class="m"' : ''}>${esc(b.text)}</p>`;
  if (b.t === 'list') return `<ul>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (b.t === 'callout') return `<p class="c" style="background:#${TONES[b.tone].bg};border-color:#${TONES[b.tone].line}">${esc(b.text)}</p>`;
  if (b.t === 'table' && b.only) return '';
  if (b.t === 'chart')
    return `<figure><figcaption>${esc(b.title)}</figcaption><img src="${esc(svgUri(b.svg))}" width="${Math.round(b.width)}" alt="${esc(b.title)}">${b.legend?.length ? `<div class="l">${b.legend.map((x) => `<span><i style="background:${esc(x.color)}"></i>${esc(x.label)}</span>`).join('')}</div>` : ''}</figure>`;
  return `<div class="t"><table>${b.title ? `<caption>${esc(b.title)}</caption>` : ''}${hasHead(b.head) ? `<thead><tr>${b.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td${typeof c === 'number' ? ' class="n"' : ''}>${esc(show(c, d))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

const CSS = `@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{font:14px/1.55 "Segoe UI",Roboto,Arial,"PingFang SC","Microsoft YaHei",sans-serif;color:#0f172a;background:#fff;max-width:820px;margin:0 auto;padding:24px 18px;-webkit-print-color-adjust:exact;print-color-adjust:exact}header{border-bottom:3px solid #146EBE;padding-bottom:12px;margin-bottom:14px}header small{color:#146EBE;font-weight:700}h1{font-size:23px;line-height:1.25;margin:4px 0 10px}h2{font-size:16.5px;color:#0f4c81;margin:24px 0 8px;break-after:avoid}dl{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;margin:0;font-size:13px}dt{color:#64748b}dd{margin:0;overflow-wrap:anywhere}p{margin:7px 0}.m{color:#64748b;font-size:12.5px}.c{border-left:4px solid;border-radius:4px;padding:8px 12px;break-inside:avoid}.t{overflow-x:auto;margin:10px 0}table{border-collapse:collapse;width:100%;font-size:12.5px}caption{text-align:left;font-weight:700;padding:4px 0}th,td{border:1px solid #dbe3ec;padding:5px 8px;text-align:left;vertical-align:top;overflow-wrap:break-word}th{background:#eff6ff}tr{break-inside:avoid}thead{display:table-header-group}.n{text-align:right;font-variant-numeric:tabular-nums}figure{margin:14px 0;break-inside:avoid}figcaption{font-weight:700;font-size:12.5px;margin-bottom:4px}img{max-width:100%;height:auto;display:block}.l{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px}.l i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px}ul{padding-left:20px;margin:6px 0}li{margin:4px 0}footer{border-top:1px solid #dbe3ec;margin-top:26px;padding-top:8px;color:#64748b;font-size:11.5px}button{font:inherit;font-weight:700;background:#146EBE;color:#fff;border:0;border-radius:8px;padding:9px 16px;cursor:pointer}@media print{button{display:none}body{padding:0;max-width:none}.t{overflow:visible}}`;

export function toHtml(d: ReportDoc, fileTitle: string): string {
  return `<!DOCTYPE html><html lang="${d.lang === 'zh' ? 'zh-CN' : d.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(fileTitle)}</title><style>${CSS}</style></head><body><header><small>VNEconomics · ${esc(d.title)}</small><h1>${esc(d.subtitle)}</h1><dl>${d.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></header><button type="button" onclick="window.print()">${esc(words(d).print)}</button><main>${d.blocks.map((b) => htmlBlock(b, d)).join('\n')}</main><footer>${esc(d.footer)}</footer></body></html>`;
}

/* ─────────────── Word ─────────────── */

export type Png = { data: Uint8Array; width: number; height: number };

const run = (text: string, pr = '') => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const para = (inner: string, pr = '') => `<w:p>${pr ? `<w:pPr>${pr}</w:pPr>` : ''}${inner}</w:p>`;

function docxTable(head: string[], rows: Cell[][], d: ReportDoc): string {
  const cols = Math.max(head.length, ...rows.map((r) => r.length));
  const size = cols > 7 ? '16' : cols > 5 ? '18' : '20';
  // Cột nhiều chữ được rộng hơn, để cột số không bị kéo giãn
  const lens = Array.from({ length: cols }, (_, j) => Math.min(40, Math.max(9, (head[j] ?? '').length * 0.7, ...rows.map((r) => String(r[j] ?? '').length))));
  const sum = lens.reduce((s, x) => s + x, 0);
  const width = lens.map((x) => Math.round((x / sum) * 9600));
  const cell = (c: Cell, j: number, isHead: boolean) =>
    `<w:tc><w:tcPr><w:tcW w:w="${width[j]}" w:type="dxa"/>${isHead ? '<w:shd w:val="clear" w:color="auto" w:fill="EFF6FF"/>' : ''}</w:tcPr>${para(run(show(c, d), `${isHead ? '<w:b/>' : ''}<w:sz w:val="${size}"/>`), `<w:spacing w:before="30" w:after="30"/>${typeof c === 'number' ? '<w:jc w:val="right"/>' : ''}`)}</w:tc>`;
  const row = (cells: Cell[], isHead: boolean) => `<w:tr><w:trPr><w:cantSplit/>${isHead ? '<w:tblHeader/>' : ''}</w:trPr>${Array.from({ length: cols }, (_, j) => cell(cells[j] ?? '', j, isHead)).join('')}</w:tr>`;
  const line = (k: string) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="DBE3EC"/>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(line).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${width.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${hasHead(head) ? row(head, true) : ''}${rows.map((r) => row(r, false)).join('')}</w:tbl>${para('')}`;
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

/** images: ảnh PNG của từng khối biểu đồ, theo thứ tự xuất hiện; null thì chỉ ghi tên biểu đồ. */
export function toDocx(d: ReportDoc, images: (Png | null)[]): Uint8Array<ArrayBuffer> {
  const media: { name: string; data: Uint8Array }[] = [];
  let chartNo = 0;
  const body = d.blocks.map((b) => {
    if (b.t === 'h') return para(run(b.text), '<w:pStyle w:val="Heading1"/>');
    if (b.t === 'p') return para(run(b.text, b.muted ? '<w:color w:val="64748B"/><w:sz w:val="20"/>' : ''));
    if (b.t === 'list') return b.items.map((x) => para(run(`•\u00a0 ${x}`), '<w:ind w:left="360" w:hanging="240"/>')).join('');
    if (b.t === 'callout') return para(run(b.text), `<w:pBdr><w:left w:val="single" w:sz="24" w:space="6" w:color="${TONES[b.tone].line}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${TONES[b.tone].bg}"/><w:ind w:left="160"/>`);
    if (b.t === 'table' && b.only) return '';
    if (b.t === 'table') return (b.title ? para(run(b.title, '<w:b/>'), '<w:keepNext/>') : '') + docxTable(b.head, b.rows, d);
    const png = images[chartNo++];
    const title = para(run(b.title, '<w:b/>'), '<w:keepNext/>');
    const legend = b.legend?.length ? para(b.legend.map((x) => run('■ ', `<w:color w:val="${hex(x.color)}"/><w:sz w:val="18"/>`) + run(`${x.label}   `, '<w:color w:val="334155"/><w:sz w:val="18"/>')).join('')) : '';
    if (!png) return title + legend;
    const id = media.length + 1;
    media.push({ name: `chart${id}.png`, data: png.data });
    const k = Math.min(1, 620 / png.width, 560 / png.height);
    const cx = Math.round(png.width * k * 9525);
    const cy = Math.round(png.height * k * 9525);
    return `${title}${para(`<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Chart ${id}" descr="${esc(b.title)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="chart${id}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`)}${legend}`;
  }).join('');
  const head = para(run(`VNEconomics · ${d.title}`, '<w:b/><w:color w:val="146EBE"/><w:sz w:val="20"/>')) + para(run(d.subtitle), '<w:pStyle w:val="Title"/>') + docxTable(['', ''], d.meta, d);
  const document = `${XML}<w:document ${NS}><w:body>${head}${body}<w:sectPr><w:footerReference w:type="default" r:id="footer1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const style = (id: string, name: string, ppr: string, rpr: string) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const styles = `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/><w:lang w:val="${d.lang === 'vi' ? 'vi-VN' : 'en-US'}" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="60" w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${style('Title', 'Title', '<w:spacing w:before="60" w:after="160"/>', '<w:b/><w:sz w:val="36"/>')}${style('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="320" w:after="100"/><w:outlineLvl w:val="0"/>', '<w:b/><w:color w:val="0F4C81"/><w:sz w:val="26"/>')}</w:styles>`;
  const footer = `${XML}<w:ftr ${NS}>${para(`${run(`${d.footer}  `, '<w:color w:val="64748B"/><w:sz w:val="16"/>')}<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`)}</w:ftr>`;
  const rel = (id: string, type: string, target: string) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`;
  const rels = (inner: string) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${inner}</Relationships>`;
  const W = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  return zipFiles([
    { name: '[Content_Types].xml', data: `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${W}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${W}.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${W}.footer+xml"/></Types>` },
    { name: '_rels/.rels', data: rels(rel('doc', 'officeDocument', 'word/document.xml')) },
    { name: 'word/document.xml', data: document },
    { name: 'word/styles.xml', data: styles },
    { name: 'word/footer1.xml', data: footer },
    { name: 'word/_rels/document.xml.rels', data: rels(rel('styles', 'styles', 'styles.xml') + rel('footer1', 'footer', 'footer1.xml') + media.map((m, i) => rel(`img${i + 1}`, 'image', `media/${m.name}`)).join('')) },
    ...media.map((m) => ({ name: `word/media/${m.name}`, data: m.data })),
  ]);
}

function hex(c: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m) return m[1].toUpperCase();
  const n = c.match(/\d+/g);
  return n && n.length >= 3 ? n.slice(0, 3).map((x) => Math.min(255, Number(x)).toString(16).padStart(2, '0')).join('').toUpperCase() : '334155';
}

/* ─────────────── Excel ─────────────── */

const colName = (i: number): string => (i >= 26 ? colName(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

export function sheetNames(titles: string[]): string[] {
  const used = new Set<string>();
  return titles.map((x, i) => {
    const base = x.replace(/[\\/?*[\]:'"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 27) || `Sheet ${i + 1}`;
    let name = base;
    for (let k = 2; used.has(name.toLowerCase()); k++) name = `${base} ${k}`;
    used.add(name.toLowerCase());
    return name;
  });
}

export function toXlsx(d: ReportDoc): Uint8Array<ArrayBuffer> {
  const tables = d.blocks.filter((b): b is Extract<Block, { t: 'table' }> => b.t === 'table');
  const summary: { v: Cell[]; bold?: boolean }[] = [{ v: [d.title], bold: true }, { v: [d.subtitle], bold: true }, ...d.meta.map((m) => ({ v: m as Cell[] })), { v: [] }];
  for (const b of d.blocks) {
    if (b.t === 'h') summary.push({ v: [] }, { v: [b.text], bold: true });
    else if (b.t === 'p' || b.t === 'callout') summary.push({ v: [b.text] });
    else if (b.t === 'list') b.items.forEach((x) => summary.push({ v: [`• ${x}`] }));
  }
  summary.push({ v: [] }, { v: [d.footer] });
  const names = sheetNames([words(d).summary, ...tables.map((x) => x.title)]);
  const sheets = [{ rows: summary, widths: [60, 60], wrap: false }, ...tables.map((x) => {
    const rows = [...(hasHead(x.head) ? [{ v: x.head as Cell[], bold: true }] : []), ...x.rows.map((v) => ({ v, bold: false }))];
    const cols = Math.max(1, ...rows.map((r) => r.v.length));
    return { rows, widths: Array.from({ length: cols }, (_, j) => Math.min(50, Math.max(10, ...rows.map((r) => String(r.v[j] ?? '').length + 2)))), wrap: true };
  })];
  // Chữ luôn ghi dạng inlineStr nên một ô bắt đầu bằng "=" không bao giờ thành công thức
  const sheetXml = (s: (typeof sheets)[number]) =>
    `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${s.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows
      .map((r, i) => `<row r="${i + 1}">${r.v.map((c, j) => {
        const at = `${colName(j)}${i + 1}`;
        const st = r.bold ? 1 : s.wrap ? 2 : 0;
        if (typeof c === 'number' && Number.isFinite(c)) return `<c r="${at}" s="${st}"><v>${c}</v></c>`;
        return String(c) ? `<c r="${at}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${esc(String(c))}</t></is></c>` : '';
      }).join('')}</row>`)
      .join('')}</sheetData></worksheet>`;
  const S = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  const rels = (inner: string) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${inner}</Relationships>`;
  return zipFiles([
    { name: '[Content_Types].xml', data: `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${S}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${S}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${S}.worksheet+xml"/>`).join('')}</Types>` },
    { name: '_rels/.rels', data: rels(`<Relationship Id="wb" Type="${REL}/officeDocument" Target="xl/workbook.xml"/>`) },
    { name: 'xl/workbook.xml', data: `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="s${i + 1}"/>`).join('')}</sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: rels(sheets.map((_, i) => `<Relationship Id="s${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="st" Type="${REL}/styles" Target="styles.xml"/>`) },
    { name: 'xl/styles.xml', data: `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>` },
    ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) })),
  ]);
}

/* ─────────────── Lưu về máy ─────────────── */

export function saveFile(data: BlobPart, type: string, name: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function rasterize(svg: string, width: number, height: number): Promise<Png | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(3, 1600 / width);
      const cv = document.createElement('canvas');
      cv.width = Math.round(width * k);
      cv.height = Math.round(height * k);
      const g = cv.getContext('2d');
      if (!g) return resolve(null);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob((b) => (b ? b.arrayBuffer().then((x) => resolve({ data: new Uint8Array(x), width, height })) : resolve(null)), 'image/png');
    };
    img.onerror = () => resolve(null);
    img.src = svgUri(svg);
  });
}

export async function saveDocx(d: ReportDoc, name: string): Promise<void> {
  const charts = d.blocks.filter((b): b is Extract<Block, { t: 'chart' }> => b.t === 'chart');
  const images = await Promise.all(charts.map((c) => rasterize(c.svg, c.width, c.height)));
  saveFile(toDocx(d, images), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', `${name}.docx`);
}
export const saveXlsx = (d: ReportDoc, name: string): void => saveFile(toXlsx(d), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', `${name}.xlsx`);
export const saveHtml = (d: ReportDoc, name: string): void => saveFile(toHtml(d, name), 'text/html;charset=utf-8', `${name}.html`);

/**
 * Mở hộp in của trình duyệt để lưu PDF. Trên điện thoại, in từ khung ẩn sẽ in nhầm cả trang, nên mở báo cáo ở thẻ mới có nút in.
 */
export function printPdf(d: ReportDoc, name: string): void {
  const html = toHtml(d, name);
  if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent))) {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    if (!window.open(url, '_blank')) saveHtml(d, name);
    setTimeout(() => URL.revokeObjectURL(url), 300_000);
    return;
  }
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:820px;height:0;border:0;visibility:hidden';
  f.onload = () => {
    const w = f.contentWindow;
    if (!w) return;
    // Tên tệp PDF lấy theo tiêu đề trang mẹ ở một số trình duyệt
    const title = document.title;
    document.title = name;
    const done = () => {
      document.title = title;
      setTimeout(() => f.remove(), 500);
    };
    w.addEventListener('afterprint', done, { once: true });
    void Promise.all([...w.document.images].map((i) => i.decode().catch(() => undefined))).then(() => {
      w.focus();
      w.print();
    });
  };
  f.srcdoc = html;
  document.body.appendChild(f);
}
