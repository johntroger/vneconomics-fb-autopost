/** Đóng gói ZIP không nén (đủ cho .docx và .xlsx), không cần thư viện ngoài. */
const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function zipFiles(files: { name: string; data: string | Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder();
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let at = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    // Phần chung của tiêu đề cục bộ và tiêu đề trung tâm; ngày cố định 1/1/2026
    const head = (sig: number, extra: number) => {
      const b = new Uint8Array(extra + name.length);
      const v = new DataView(b.buffer);
      const o = sig === 0x02014b50 ? 6 : 4;
      v.setUint32(0, sig, true);
      if (o === 6) v.setUint16(4, 20, true);
      v.setUint16(o, 20, true);
      v.setUint16(o + 2, 0x0800, true);
      v.setUint16(o + 8, 0x5c21, true);
      v.setUint32(o + 10, crc, true);
      v.setUint32(o + 14, data.length, true);
      v.setUint32(o + 18, data.length, true);
      v.setUint16(o + 22, name.length, true);
      if (o === 6) v.setUint32(42, at, true);
      b.set(name, extra);
      return b;
    };
    const l = head(0x04034b50, 30);
    central.push(head(0x02014b50, 46));
    local.push(l, data);
    at += l.length + data.length;
  }
  const size = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const v = new DataView(end.buffer);
  v.setUint32(0, 0x06054b50, true);
  v.setUint16(8, files.length, true);
  v.setUint16(10, files.length, true);
  v.setUint32(12, size, true);
  v.setUint32(16, at, true);
  const out = new Uint8Array(at + size + 22);
  let p = 0;
  [...local, ...central, end].forEach((x) => {
    out.set(x, p);
    p += x.length;
  });
  return out;
}
