/**
 * Dùng chung cho bước sau deploy (import-incoming.mjs, smoke-test.mjs).
 *
 * Tường lửa của hosting thỉnh thoảng trả trang chờ "One moment, please..." kèm HTTP 200 cho IP của
 * máy GitHub Actions. Đó không phải lỗi của website, nên được tách thành BlockedError: script thoát
 * mã EXIT_BLOCKED và workflow chạy lại phần kiểm tra trên một máy khác.
 */
export const EXIT_BLOCKED = 75;
export const USER_AGENT = 'VNEconomics-Deploy-Check/1.0 (+https://vneconomics.com)';

export class BlockedError extends Error {}
export class FatalError extends Error {}

export const isChallengePage = (body) =>
  /<title>\s*(One moment, please|Just a moment|Checking your browser)/i.test(String(body).slice(0, 5000));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const delayScale = Number(process.env.POST_DEPLOY_DELAY_SCALE ?? 1);

export async function request(url, { headers, timeout = 30_000, ...init } = {}) {
  const r = await fetch(url, {
    ...init,
    headers: { 'User-Agent': USER_AGENT, ...headers },
    signal: AbortSignal.timeout(timeout),
  });
  const body = await r.text();
  if (isChallengePage(body)) throw new BlockedError(`tường lửa hosting trả trang chờ (HTTP ${r.status}) cho ${url}`);
  return { ok: r.ok, status: r.status, body };
}

export const snippet = (body) => String(body).replace(/\s+/g, ' ').slice(0, 200);

/** fn trả { ok, value, msg }. Lỗi tạm thời thì thử lại; bị tường lửa chặn 3 lần liên tiếp thì dừng sớm. */
export async function retry(label, fn, { tries = 6, delay = 10_000 } = {}) {
  let last = '';
  let blocked = 0;
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fn();
      if (r.ok) return r.value;
      last = r.msg;
      blocked = 0;
    } catch (e) {
      if (e instanceof FatalError) throw e;
      last = e.message;
      blocked = e instanceof BlockedError ? blocked + 1 : 0;
      if (blocked >= 3) throw e;
    }
    console.log(`  [${label}] chưa đạt (${last}), lần ${i}/${tries}`);
    if (i < tries) await sleep(delay * delayScale);
  }
  if (blocked) throw new BlockedError(last);
  throw new Error(`${label} thất bại: ${last}`);
}

export function run(main) {
  main().catch((e) => {
    const blocked = e instanceof BlockedError;
    console.log(`::${blocked ? 'warning' : 'error'}::${e.message}`);
    process.exitCode = blocked ? EXIT_BLOCKED : 1;
  });
}
