#!/usr/bin/env node
/**
 * Đăng video lên kênh YouTube VNEconomics qua YouTube Data API v3. Không cần cài thêm gói npm.
 *
 *   node scripts/youtube.mjs import-key <đường-dẫn-client_secret.json>   cất khóa OAuth vào thư mục riêng
 *   node scripts/youtube.mjs login                                        đăng nhập Google một lần
 *   node scripts/youtube.mjs check                                        xem đang nối với kênh nào
 *   node scripts/youtube.mjs upload <meta.json> [--video=<mp4>] [--privacy=private|unlisted] [--dry-run] [--force]
 *   node scripts/youtube.mjs update <meta.json> [--dry-run]               sửa nội dung, ảnh thu nhỏ của video đã tải lên
 *   node scripts/youtube.mjs publish <videoId> [--yes]                    chuyển sang công khai
 *
 * Khóa và token nằm ở ~/.vneconomics/youtube, NGOÀI repo. Không lệnh nào in chúng ra màn hình.
 * "upload" không bao giờ đăng công khai. Chỉ "publish" làm được: gõ xác nhận ở terminal,
 * hoặc thêm --yes khi chủ kênh đã đồng ý công khai đúng video đó.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { spawn, execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const HOME = process.env.VNE_YOUTUBE_HOME || path.join(os.homedir(), '.vneconomics', 'youtube');
const KEY_FILE = path.join(HOME, 'client_secret.json');
const TOKEN_FILE = path.join(HOME, 'token.json');
const LOG_FILE = path.join(HOME, 'uploads.json');
const EXPECTED_HANDLE = '@vn-economics';
// Một quyền đủ cho cả tải lên, xem kênh và đổi trạng thái (youtube.upload không đổi được trạng thái)
const SCOPE = 'https://www.googleapis.com/auth/youtube.force-ssl';
const API = 'https://www.googleapis.com/youtube/v3';
const UPLOAD_URL = 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CHUNK = 8 * 1024 * 1024; // bội số của 256 KB theo yêu cầu của YouTube
const RETRYABLE = new Set([500, 502, 503, 504]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

/** Chỉ nhận OAuth client loại Desktop; báo lỗi không kèm nội dung khóa. */
export function parseClient(json) {
  if (json?.type === 'service_account') throw new Error('Đây là khóa service account. YouTube không cho service account đăng video; cần OAuth client loại "Desktop app".');
  if (json?.web) throw new Error('Đây là OAuth client loại "Web application". Hãy tạo client mới loại "Desktop app".');
  const c = json?.installed;
  if (!c?.client_id || !c?.client_secret) throw new Error('File này không phải OAuth client loại "Desktop app" tải từ Google Cloud.');
  return { client_id: c.client_id, client_secret: c.client_secret };
}

/** Kiểm tra giới hạn của YouTube trước khi tải, trả về phần thân yêu cầu. */
export function buildResource(meta, privacy = 'private') {
  if (!['private', 'unlisted'].includes(privacy)) throw new Error('Chỉ tải lên được ở chế độ private hoặc unlisted. Muốn công khai, dùng lệnh publish sau khi đã xem lại.');
  const title = (meta.title || '').trim();
  const description = (meta.description || '').trim();
  const tags = meta.tags || [];
  if (!title || [...title].length > 100) throw new Error(`Tiêu đề phải có 1-100 ký tự (hiện ${[...title].length}).`);
  if (/[<>]/.test(title + description)) throw new Error('Tiêu đề và mô tả không được chứa < hoặc >.');
  // Tài liệu ghi 5.000 ký tự; đo theo byte để chắc chắn lọt với chữ tiếng Việt có dấu
  if (Buffer.byteLength(description) > 5000) throw new Error(`Mô tả dài ${Buffer.byteLength(description)} byte, tối đa 5000.`);
  const tagLength = tags.reduce((n, t) => n + [...t].length + (t.includes(' ') ? 2 : 0), Math.max(0, tags.length - 1));
  if (tagLength > 500) throw new Error(`Tổng độ dài thẻ là ${tagLength}, tối đa 500.`);
  if (typeof meta.madeForKids !== 'boolean') throw new Error('Thiếu madeForKids (true/false): YouTube yêu cầu khai video có dành cho trẻ em không.');
  const status = { privacyStatus: privacy, selfDeclaredMadeForKids: meta.madeForKids, embeddable: true };
  if (typeof meta.containsSyntheticMedia === 'boolean') status.containsSyntheticMedia = meta.containsSyntheticMedia;
  const lang = meta.language || 'vi';
  return {
    snippet: { title, description, tags, categoryId: String(meta.categoryId || '27'), defaultLanguage: lang, defaultAudioLanguage: lang },
    status,
  };
}

async function failure(res, what) {
  const body = await res.text();
  let reason = body.slice(0, 200);
  try {
    const e = JSON.parse(body);
    reason = e.error?.message ? `${e.error.message} (${e.error.errors?.[0]?.reason || e.error.status || ''})` : `${e.error}: ${e.error_description || ''}`;
  } catch { /* giữ nguyên đoạn đầu phản hồi */ }
  return new Error(`${what}: HTTP ${res.status} ${reason}`);
}

/** Tải file theo từng khối; mất mạng hoặc 5xx thì hỏi YouTube đã nhận tới đâu rồi tiếp tục. */
export async function resumableUpload({ file, resource, token, fetchFn = fetch, chunkSize = CHUNK, wait = sleep, onProgress = () => {} }) {
  const total = fs.statSync(file).size;
  if (!total) throw new Error('File video rỗng.');
  const auth = { Authorization: `Bearer ${token}` };
  const start = await fetchFn(UPLOAD_URL, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(total), 'X-Upload-Content-Type': 'video/mp4' },
    body: JSON.stringify(resource),
  });
  if (!start.ok) throw await failure(start, 'Không mở được phiên tải lên');
  const session = start.headers.get('location');
  if (!session) throw new Error('YouTube không trả về địa chỉ phiên tải lên.');

  const fd = fs.openSync(file, 'r');
  try {
    let offset = 0;
    let failures = 0;
    let probing = false; // true: hỏi trạng thái thay vì gửi dữ liệu
    for (;;) {
      let res = null;
      let problem = '';
      try {
        if (probing) {
          res = await fetchFn(session, { method: 'PUT', headers: { ...auth, 'Content-Range': `bytes */${total}` }, body: '' });
        } else {
          const buf = Buffer.alloc(Math.min(chunkSize, total - offset));
          const n = fs.readSync(fd, buf, 0, buf.length, offset);
          if (n !== buf.length) throw Object.assign(new Error('File video thay đổi trong lúc tải.'), { fatal: true });
          res = await fetchFn(session, {
            method: 'PUT',
            headers: { ...auth, 'Content-Type': 'video/mp4', 'Content-Range': `bytes ${offset}-${offset + n - 1}/${total}` },
            body: buf,
          });
        }
      } catch (e) {
        if (e.fatal) throw e;
        problem = e.message;
      }
      if (res?.ok) {
        onProgress(total, total);
        return await res.json();
      }
      if (res?.status === 308) {
        const range = res.headers.get('range');
        const next = range ? Number(range.split('-')[1]) + 1 : 0;
        if (next > offset) failures = 0;
        else if (!probing && ++failures > 6) throw new Error('YouTube không nhận thêm dữ liệu, đã dừng.');
        offset = next;
        probing = false;
        onProgress(offset, total);
        continue;
      }
      if (res && !RETRYABLE.has(res.status)) throw await failure(res, 'Tải lên thất bại');
      if (++failures > 6) throw new Error(`Tải lên bị gián đoạn quá nhiều lần (${problem || `HTTP ${res.status}`}). Kiểm tra YouTube Studio trước khi chạy lại.`);
      await wait(Math.min(1000 * 2 ** failures, 30000));
      probing = true;
    }
  } finally {
    fs.closeSync(fd);
  }
}

/** Thân yêu cầu đổi sang công khai; gửi lại các trường mà videos.update sẽ xóa nếu bỏ trống. */
export function publicStatus(video) {
  const s = video.status;
  const status = { privacyStatus: 'public', embeddable: s.embeddable, license: s.license, publicStatsViewable: s.publicStatsViewable };
  if (typeof s.selfDeclaredMadeForKids === 'boolean') status.selfDeclaredMadeForKids = s.selfDeclaredMadeForKids;
  return { id: video.id, status };
}

/** Thân yêu cầu sửa video đã đăng: thay nội dung theo meta, giữ nguyên chế độ hiển thị và các trường status khác. */
export function updateBody(video, meta) {
  const { snippet, status: wanted } = buildResource(meta);
  const status = { ...publicStatus(video).status, privacyStatus: video.status.privacyStatus, selfDeclaredMadeForKids: wanted.selfDeclaredMadeForKids };
  if (video.status.publishAt) status.publishAt = video.status.publishAt;
  if ('containsSyntheticMedia' in wanted) status.containsSyntheticMedia = wanted.containsSyntheticMedia;
  return { id: video.id, snippet, status };
}

/** Đọc ảnh thu nhỏ và nhận dạng theo nội dung file, không theo đuôi tên. */
export function readThumbnail(file) {
  if (!fs.existsSync(file)) throw new Error(`Không thấy ảnh thu nhỏ: ${file}`);
  const data = fs.readFileSync(file);
  const type = data.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg' : data.subarray(0, 4).toString('hex') === '89504e47' ? 'image/png' : '';
  if (!type) throw new Error('Ảnh thu nhỏ phải là JPG hoặc PNG.');
  if (data.length > 2 * 1024 * 1024) throw new Error('Ảnh thu nhỏ phải dưới 2 MB.');
  return { data, type };
}

async function setThumbnail(token, id, { data, type }) {
  const res = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${id}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': type }, body: data,
  });
  if (!res.ok) throw await failure(res, `Video ${id} vẫn còn trên kênh nhưng chưa đặt được ảnh thu nhỏ`);
  console.log('Đã đặt ảnh thu nhỏ.');
}

function secureHome() {
  fs.mkdirSync(HOME, { recursive: true, mode: 0o700 });
  // Windows: bỏ quyền kế thừa, chỉ tài khoản hiện tại đọc được
  if (process.platform === 'win32') {
    const user = `${process.env.USERDOMAIN}\\${process.env.USERNAME}`;
    execFileSync('icacls', [HOME, '/inheritance:r', '/grant:r', `${user}:(OI)(CI)F`], { stdio: 'ignore' });
  }
}

function writePrivate(file, data) {
  secureHome();
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

function loadClient() {
  if (!fs.existsSync(KEY_FILE)) throw new Error('Chưa có khóa. Chạy: node scripts/youtube.mjs import-key <đường-dẫn-file-json>');
  return parseClient(readJson(KEY_FILE));
}

function importKey(source) {
  if (!source) throw new Error('Thiếu đường dẫn file JSON.');
  const json = readJson(path.resolve(source));
  parseClient(json);
  writePrivate(KEY_FILE, json);
  console.log(`Đã cất khóa vào ${KEY_FILE}`);
  console.log(`Khi đăng nhập xong, bạn nên xóa bản gốc: ${path.resolve(source)}`);
}

async function tokenRequest(params) {
  const res = await fetch(TOKEN_URL, { method: 'POST', body: new URLSearchParams(params) });
  if (!res.ok) {
    const err = await failure(res, 'Google từ chối cấp quyền');
    if (err.message.includes('invalid_grant')) err.message += '\nPhiên đăng nhập hết hạn hoặc bị thu hồi. Chạy lại: node scripts/youtube.mjs login';
    throw err;
  }
  return res.json();
}

async function accessToken() {
  const client = loadClient();
  if (!fs.existsSync(TOKEN_FILE)) throw new Error('Chưa đăng nhập. Chạy: node scripts/youtube.mjs login');
  const { refresh_token } = readJson(TOKEN_FILE);
  return (await tokenRequest({ ...client, refresh_token, grant_type: 'refresh_token' })).access_token;
}

async function login() {
  const client = loadClient();
  const verifier = crypto.randomBytes(48).toString('base64url');
  const state = crypto.randomBytes(24).toString('base64url');
  const server = http.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: client.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPE, state,
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
    access_type: 'offline', prompt: 'consent select_account',
  })}`;
  console.log('Đang mở trình duyệt để bạn đăng nhập Google. Nếu không tự mở, dán địa chỉ này vào trình duyệt:\n');
  console.log(`${url}\n`);
  if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', url], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();

  let timer;
  try {
    const code = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Quá 5 phút chưa đăng nhập xong. Hãy chạy lại.')), 300000);
      server.on('request', (req, res) => {
        const q = new URL(req.url, redirect).searchParams;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        // Bỏ qua favicon và mọi yêu cầu không mang đúng mã state
        if (q.get('state') !== state) { res.statusCode = 404; res.end('Không hợp lệ'); return; }
        res.end('Xong. Bạn có thể đóng trang này và quay lại terminal.');
        if (q.get('code')) resolve(q.get('code'));
        else reject(new Error(`Google không cấp quyền: ${q.get('error') || 'không rõ lý do'}`));
      });
    });
    const t = await tokenRequest({ ...client, code, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: redirect });
    if (!t.refresh_token) throw new Error('Google không trả refresh token. Hãy chạy lại login.');
    const channel = await myChannel(t.access_token);
    assertChannel(channel);
    writePrivate(TOKEN_FILE, { refresh_token: t.refresh_token });
    console.log(`Đã kết nối kênh: ${channel.snippet.title} (${channel.snippet.customUrl})`);
  } finally {
    clearTimeout(timer);
    server.close();
    server.closeAllConnections();
  }
}

async function api(token, pathAndQuery, options = {}) {
  const res = await fetch(`${API}/${pathAndQuery}`, { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  if (!res.ok) throw await failure(res, 'YouTube báo lỗi');
  return res.json();
}

async function myChannel(token) {
  const channel = (await api(token, 'channels?part=snippet&mine=true')).items?.[0];
  if (!channel) throw new Error('Tài khoản Google này chưa có kênh YouTube.');
  return channel;
}

/** Chặn đăng nhầm kênh khi tài khoản Google quản lý nhiều kênh. */
export function assertChannel(channel) {
  const handle = channel.snippet.customUrl || '(chưa có handle)';
  if (handle.toLowerCase() !== EXPECTED_HANDLE) throw new Error(`Đang nối với kênh "${channel.snippet.title}" ${handle}, không phải ${EXPECTED_HANDLE}. Chạy lại login và chọn đúng kênh.`);
}

async function sha256(file) {
  const hash = crypto.createHash('sha256');
  for await (const part of fs.createReadStream(file)) hash.update(part);
  return hash.digest('hex');
}

const localPath = (p) => path.resolve(p.replace(/^~(?=[\\/])/, () => os.homedir()));

async function prepare(metaFile, flags) {
  if (!metaFile) throw new Error('Thiếu file meta.json.');
  const meta = readJson(path.resolve(metaFile));
  const source = flags.video || meta.video;
  if (!source) throw new Error('Thiếu đường dẫn video.');
  const video = localPath(source);
  if (!fs.existsSync(video)) throw new Error(`Không thấy video: ${video}`);
  const thumbnail = meta.thumbnail ? readThumbnail(localPath(meta.thumbnail)) : null;
  return { meta, video, thumbnail };
}

async function upload(metaFile, flags) {
  const { meta, video, thumbnail } = await prepare(metaFile, flags);
  const resource = buildResource(meta, flags.privacy || 'private');
  console.log(`Video:    ${video} (${(fs.statSync(video).size / 1e6).toFixed(1)} MB)`);
  console.log(`Tiêu đề:  ${resource.snippet.title}`);
  console.log(`Chế độ:   ${resource.status.privacyStatus}`);
  if (flags['dry-run']) { console.log('Chạy thử: mọi thứ hợp lệ, chưa tải gì lên.'); return; }

  const hash = await sha256(video);
  const log = fs.existsSync(LOG_FILE) ? readJson(LOG_FILE) : [];
  const before = log.find((u) => u.sha256 === hash);
  if (before && !flags.force) throw new Error(`Video này đã tải lên rồi: https://youtu.be/${before.id}. Muốn tải thêm bản nữa, thêm --force.`);
  const token = await accessToken();
  const channel = await myChannel(token);
  assertChannel(channel);
  console.log(`Kênh:     ${channel.snippet.title} (${channel.snippet.customUrl})`);

  const result = await resumableUpload({ file: video, resource, token, onProgress: (n, total) => console.log(`  ${Math.round((n / total) * 100)}%`) });
  writePrivate(LOG_FILE, [...log, { id: result.id, sha256: hash, title: resource.snippet.title, uploadedAt: new Date().toISOString() }]);
  console.log(`Đã tải lên ở chế độ ${result.status?.privacyStatus}: https://youtu.be/${result.id}`);
  console.log(`Xem lại:  https://studio.youtube.com/video/${result.id}/edit`);
  if (thumbnail) await setThumbnail(token, result.id, thumbnail);
}

async function update(metaFile, flags) {
  const { meta, video, thumbnail } = await prepare(metaFile, flags);
  buildResource(meta);
  const hash = await sha256(video);
  const log = fs.existsSync(LOG_FILE) ? readJson(LOG_FILE) : [];
  const entry = log.findLast((u) => u.sha256 === hash);
  if (!entry) throw new Error('Video này chưa được tải lên bằng script. Dùng lệnh upload.');
  const token = await accessToken();
  const channel = await myChannel(token);
  assertChannel(channel);
  const current = (await api(token, `videos?part=snippet,status&id=${entry.id}`)).items?.[0];
  if (!current || current.snippet.channelId !== channel.id) throw new Error(`Không thấy video ${entry.id} trên kênh ${EXPECTED_HANDLE}.`);
  const body = updateBody(current, meta);
  console.log(`Video:    https://youtu.be/${entry.id} (${current.status.privacyStatus}, giữ nguyên chế độ)`);
  console.log(`Tiêu đề:  ${current.snippet.title}\n       -> ${body.snippet.title}`);
  if (flags['dry-run']) { console.log('Chạy thử: mọi thứ hợp lệ, chưa sửa gì.'); return; }
  await api(token, 'videos?part=snippet,status', { method: 'PUT', body: JSON.stringify(body) });
  entry.title = body.snippet.title;
  writePrivate(LOG_FILE, log);
  console.log('Đã cập nhật nội dung.');
  if (thumbnail) await setThumbnail(token, entry.id, thumbnail);
}

async function publish(id, flags) {
  if (!/^[\w-]{11}$/.test(id || '')) throw new Error('Mã video không hợp lệ.');
  const agreed = flags.yes === true;
  if (!agreed && (!process.stdin.isTTY || !process.stdout.isTTY)) throw new Error('Đăng công khai cần gõ xác nhận trong terminal, hoặc --yes khi chủ kênh đã đồng ý.');
  const token = await accessToken();
  const channel = await myChannel(token);
  assertChannel(channel);
  const video = (await api(token, `videos?part=snippet,status&id=${id}`)).items?.[0];
  if (!video || video.snippet.channelId !== channel.id) throw new Error(`Không thấy video ${id} trên kênh ${EXPECTED_HANDLE}.`);
  if (video.status.privacyStatus === 'public') { console.log('Video này đã công khai rồi.'); return; }
  console.log(`\nKênh:     ${channel.snippet.title} (${channel.snippet.customUrl})`);
  console.log(`Tiêu đề:  ${video.snippet.title}`);
  console.log(`Hiện tại: ${video.status.privacyStatus}. Sau bước này AI CŨNG XEM ĐƯỢC và người đăng ký có thể nhận thông báo.\n`);
  if (!agreed) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question('Gõ CONG KHAI để đăng, hoặc Enter để hủy: ');
    rl.close();
    if (answer.trim() !== 'CONG KHAI') { console.log('Đã hủy, video giữ nguyên trạng thái.'); return; }
  }
  const done = await api(token, 'videos?part=status', { method: 'PUT', body: JSON.stringify(publicStatus(video)) });
  console.log(`Trạng thái: ${done.status.privacyStatus}. https://youtu.be/${id}`);
}

async function main(argv) {
  const flags = {};
  const args = [];
  for (const a of argv) {
    const m = /^--([\w-]+)(?:=(.*))?$/.exec(a);
    if (!m) args.push(a);
    else if (['video', 'privacy', 'dry-run', 'force', 'yes'].includes(m[1])) flags[m[1]] = m[2] ?? true;
    else throw new Error(`Không có tùy chọn --${m[1]}.`);
  }
  const [command, target] = args;
  if (command === 'import-key') return importKey(target);
  if (command === 'login') return login();
  if (command === 'check') {
    const channel = await myChannel(await accessToken());
    assertChannel(channel);
    return console.log(`Đang nối với kênh: ${channel.snippet.title} (${channel.snippet.customUrl})`);
  }
  if (command === 'upload') return upload(target, flags);
  if (command === 'update') return update(target, flags);
  if (command === 'publish') return publish(target, flags);
  throw new Error('Lệnh: import-key | login | check | upload | update | publish (xem đầu file scripts/youtube.mjs).');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(`LỖI: ${e.message}`);
    process.exitCode = 1;
  });
}
