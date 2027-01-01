import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseClient, buildResource, resumableUpload, publicStatus, updateBody, readThumbnail, assertChannel } from '../scripts/youtube.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const META = { title: 'Thử', description: 'Mô tả', tags: ['kinh tế số'], madeForKids: false };

test('YouTube: chỉ nhận OAuth client loại Desktop và không lộ khóa trong lỗi', () => {
  assert.deepEqual(parseClient({ installed: { client_id: 'a', client_secret: 'b', extra: 1 } }), { client_id: 'a', client_secret: 'b' });
  for (const bad of [{ web: { client_id: 'a', client_secret: 'BIMAT' } }, { type: 'service_account', private_key: 'BIMAT' }, {}, null]) {
    assert.throws(() => parseClient(bad), (e) => !e.message.includes('BIMAT'));
  }
});

test('YouTube: tải lên mặc định riêng tư, từ chối công khai và siêu dữ liệu quá giới hạn', () => {
  assert.equal(buildResource(META).status.privacyStatus, 'private');
  assert.equal(buildResource(META, 'unlisted').status.privacyStatus, 'unlisted');
  assert.throws(() => buildResource(META, 'public'), /private hoặc unlisted/);
  assert.throws(() => buildResource(META, true), /private hoặc unlisted/);
  assert.throws(() => buildResource({ ...META, title: 'x'.repeat(101) }), /Tiêu đề/);
  assert.throws(() => buildResource({ ...META, description: 'a < b' }), /không được chứa/);
  assert.throws(() => buildResource({ ...META, tags: Array(60).fill('mười ký tự') }), /thẻ/);
  assert.throws(() => buildResource({ ...META, madeForKids: undefined }), /madeForKids/);
});

test('YouTube: chặn sai kênh và giữ các trường status khi chuyển công khai', () => {
  assert.doesNotThrow(() => assertChannel({ snippet: { title: 'VNE', customUrl: '@VN-Economics' } }));
  assert.throws(() => assertChannel({ snippet: { title: 'Khác', customUrl: '@khac' } }), /không phải/);
  const body = publicStatus({ id: 'x', status: { privacyStatus: 'private', embeddable: true, license: 'youtube', publicStatsViewable: true, selfDeclaredMadeForKids: false } });
  assert.deepEqual(body, { id: 'x', status: { privacyStatus: 'public', embeddable: true, license: 'youtube', publicStatsViewable: true, selfDeclaredMadeForKids: false } });
});

test('YouTube: sửa video giữ nguyên chế độ hiển thị; ảnh thu nhỏ nhận dạng theo nội dung', () => {
  for (const privacyStatus of ['public', 'unlisted', 'private']) {
    const body = updateBody({ id: 'x', status: { privacyStatus, embeddable: false, license: 'creativeCommon', publicStatsViewable: true } }, { ...META, containsSyntheticMedia: false });
    assert.deepEqual(body.status, { privacyStatus, embeddable: false, license: 'creativeCommon', publicStatsViewable: true, selfDeclaredMadeForKids: false, containsSyntheticMedia: false });
    assert.equal(body.snippet.title, META.title);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-yt-'));
  try {
    const file = path.join(dir, 'a.jpg');
    fs.writeFileSync(file, Buffer.from('ffd8ffe000', 'hex'));
    assert.equal(readThumbnail(file).type, 'image/jpeg');
    fs.writeFileSync(file, 'không phải ảnh');
    assert.throws(() => readThumbnail(file), /JPG hoặc PNG/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

/** Máy chủ giả giữ các byte đã nhận; `faults` là sự cố theo thứ tự lần gửi dữ liệu. */
function fakeYouTube(total, faults = []) {
  let got = Buffer.alloc(0);
  const reply = () => (got.length === total
    ? new Response(JSON.stringify({ id: 'abcdefghijk', status: { privacyStatus: 'private' } }), { status: 201 })
    : { ok: false, status: 308, headers: new Headers(got.length ? { range: `bytes=0-${got.length - 1}` } : {}) });
  const fetchFn = async (url, { method, headers, body }) => {
    if (method === 'POST') return new Response('', { status: 200, headers: { location: 'https://upload.test/s' } });
    const range = headers['Content-Range'];
    if (range.startsWith('bytes */')) return reply();
    const first = Number(/^bytes (\d+)-/.exec(range)[1]);
    assert.equal(first, got.length, 'phải gửi tiếp đúng vị trí');
    const fault = faults.shift();
    if (fault === 'drop-before') throw new Error('mất mạng');
    if (fault === 'reject') return new Response('{"error":{"message":"hết hạn mức"}}', { status: 403 });
    got = Buffer.concat([got, fault === 'partial' ? body.subarray(0, 3) : body]);
    if (fault === 'drop-after') throw new Error('mất mạng');
    if (fault === 'partial') return new Response('', { status: 503 });
    return reply();
  };
  return { fetchFn, received: () => got };
}

test('YouTube: tải theo khối, nối lại sau sự cố mà không mất hay lặp byte', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-yt-'));
  const file = path.join(dir, 'v.mp4');
  const data = Buffer.from(Array.from({ length: 35 }, (_, i) => i));
  fs.writeFileSync(file, data);
  const run = (yt) => resumableUpload({ file, resource: {}, token: 't', fetchFn: yt.fetchFn, chunkSize: 10, wait: async () => {} });
  try {
    // Sự cố cuối rơi vào khối chót: YouTube đã nhận đủ nhưng phản hồi bị mất
    for (const faults of [[], ['drop-before', null, 'partial', 'drop-after'], [null, null, null, 'drop-after']]) {
      const yt = fakeYouTube(data.length, faults);
      assert.equal((await run(yt)).id, 'abcdefghijk');
      assert.deepEqual(yt.received(), data);
    }
    await assert.rejects(run(fakeYouTube(data.length, ['reject'])), /403 hết hạn mức/);
    await assert.rejects(run(fakeYouTube(data.length, Array(20).fill('drop-before'))), /gián đoạn/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('YouTube: lệnh publish từ chối chạy khi không có xác nhận hay --yes; mọi file mô tả đều hợp lệ', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/youtube.mjs'), 'publish', 'abcdefghijk'], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /gõ xác nhận/);
  const dir = path.join(ROOT, 'content/youtube');
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    assert.doesNotThrow(() => buildResource(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))), f);
  }
});
