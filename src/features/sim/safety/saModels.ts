/**
 * Toán của Phòng An toàn số & Chống lừa đảo (/mo-phong/an-toan-so/). Hàm thuần, không gọi mạng.
 * Tham số được ghi "giả định" là số minh họa do VNEconomics đặt, không phải số thống kê.
 */

/* ─────────────── Bài 1: đọc đường link ─────────────── */

/** Đuôi tên miền hai tầng thường gặp, để tìm đúng phần "chủ sở hữu". Không phải danh sách đầy đủ. */
const TWO_LEVEL = new Set([
  'com.vn', 'net.vn', 'org.vn', 'edu.vn', 'gov.vn', 'ac.vn', 'int.vn', 'name.vn', 'info.vn', 'biz.vn', 'pro.vn', 'health.vn', 'id.vn', 'io.vn', 'ai.vn',
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'com.cn', 'com.sg', 'com.my', 'co.jp', 'co.kr', 'co.th', 'com.tw', 'com.hk', 'com.br', 'co.in', 'com.kh',
]);
/** Dịch vụ cho bất kỳ ai tạo trang con miễn phí. */
const FREE_HOSTS = ['github.io', 'web.app', 'firebaseapp.com', 'pages.dev', 'workers.dev', 'vercel.app', 'netlify.app', 'blogspot.com', 'weebly.com', 'wixsite.com', 'wordpress.com', 'sites.google.com', 'forms.gle'];
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'rebrand.ly', 'shorturl.at', 's.id', 'rb.gy', 'ow.ly', 'goo.su']);
/** Nhãn trông như đuôi tên miền, hay bị nhét vào phần đầu để đánh lừa mắt. */
const FAKE_TAIL = new Set(['com', 'vn', 'gov', 'net', 'org', 'edu', 'example']);

export type UrlFlag =
  | 'userinfo' | 'ip' | 'mixedScript' | 'idn' | 'tailInSub' | 'lookalike' | 'brandElsewhere' | 'freeHost' | 'shortener'
  | 'http' | 'badScheme' | 'app' | 'digitSwap' | 'hyphens' | 'redirect' | 'port';
export const FLAG_LEVEL: Record<UrlFlag, 'bad' | 'warn'> = {
  userinfo: 'bad', ip: 'bad', mixedScript: 'bad', tailInSub: 'bad', lookalike: 'bad', brandElsewhere: 'bad', badScheme: 'bad', app: 'bad',
  idn: 'warn', freeHost: 'warn', shortener: 'warn', http: 'warn', digitSwap: 'warn', hyphens: 'warn', redirect: 'warn', port: 'warn',
};

export interface UrlReport {
  ok: boolean;
  scheme: string;
  /** Phần trước tên miền chính, ai cũng tự đặt được. */
  sub: string;
  /** Tên miền chính: phần cho biết ai là chủ. */
  owner: string;
  rest: string;
  flags: UrlFlag[];
  sameOwner: boolean | null;
}

export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export function splitHost(host: string): { sub: string; owner: string } {
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 2) return { sub: '', owner: parts.join('.') };
  const n = TWO_LEVEL.has(parts.slice(-2).join('.')) ? 3 : 2;
  return { sub: parts.slice(0, -n).join('.'), owner: parts.slice(-n).join('.') };
}

const EMPTY: UrlReport = { ok: false, scheme: '', sub: '', owner: '', rest: '', flags: [], sameOwner: null };

/** Phân tích một địa chỉ bằng cách đọc chữ, không bao giờ mở địa chỉ đó. `official` là tên miền thật người dùng đã biết. */
export function analyzeUrl(raw: string, official = ''): UrlReport {
  const text = raw.trim();
  if (!text || /\s/.test(text)) return EMPTY;
  const schemeMatch = /^([a-z][a-z0-9+.-]*):(?!\d)/i.exec(text);
  const scheme = schemeMatch ? schemeMatch[1].toLowerCase() : 'https';
  if (scheme !== 'http' && scheme !== 'https') return { ...EMPTY, ok: true, scheme, rest: text, flags: ['badScheme'] };
  const body = schemeMatch ? text.slice(schemeMatch[0].length).replace(/^[\\/]+/, '') : text;
  const cut = body.search(/[/?#\\]/);
  const authority = cut < 0 ? body : body.slice(0, cut);
  const rest = cut < 0 ? '' : body.slice(cut);
  const at = authority.lastIndexOf('@');
  const hostPort = at >= 0 ? authority.slice(at + 1) : authority;
  const portMatch = /:(\d+)$/.exec(hostPort);
  const host = (portMatch ? hostPort.slice(0, portMatch.index) : hostPort).toLowerCase().replace(/\.$/, '');
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
  if (!host || (!isIp && !/^[\p{L}\p{M}\p{N}-]+(\.[\p{L}\p{M}\p{N}-]+)+$/u.test(host))) return EMPTY;
  const { sub, owner } = isIp ? { sub: '', owner: host } : splitHost(host);

  const flags: UrlFlag[] = [];
  if (at >= 0) flags.push('userinfo');
  if (isIp) flags.push('ip');
  const latin = /\p{Script=Latin}/u;
  const foreign = /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}]/u;
  if (host.split('.').some((l) => latin.test(l) && foreign.test(l))) flags.push('mixedScript');
  else if (/xn--/.test(host) || /[^\x00-\x7f]/.test(host)) flags.push('idn');
  if (sub.split('.').some((l) => FAKE_TAIL.has(l)) || /(^|-)(com|gov|vn|net)-/.test(host)) flags.push('tailInSub');

  const off = official.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '');
  const offOwner = off.includes('.') ? splitHost(off).owner : '';
  const sameOwner = offOwner ? offOwner === owner : null;
  if (offOwner && !sameOwner) {
    const brand = offOwner.split('.')[0];
    const label = owner.split('.')[0];
    const d = editDistance(label, brand);
    if (brand.length >= 4 && d <= (brand.length >= 8 ? 2 : 1)) flags.push('lookalike');
    else if (brand.length >= 4 && [authority + rest, owner.replace(/-/g, '')].some((x) => x.toLowerCase().includes(brand))) flags.push('brandElsewhere');
  }
  if (FREE_HOSTS.some((f) => host === f || host.endsWith(`.${f}`))) flags.push('freeHost');
  if (SHORTENERS.has(host)) flags.push('shortener');
  if (scheme === 'http') flags.push('http');
  if (portMatch) flags.push('port');
  if (/\.(apk|exe|msi|scr|dmg)(\?|#|$)/i.test(rest)) flags.push('app');
  if (/[a-z][013457][a-z]/.test(owner.split('.')[0])) flags.push('digitSwap');
  if ((owner.split('.')[0].replace(/^xn--/, '').match(/-/g) ?? []).length >= 2) flags.push('hyphens');
  if (/[?&][^=]*=(https?(:|%3a)|%2f%2f)/i.test(rest)) flags.push('redirect');
  return { ok: true, scheme, sub, owner, rest, flags, sameOwner };
}

/* ─────────────── Bài 2: phát hiện tín hiệu ─────────────── */

/** Nghịch đảo phân phối chuẩn (Acklam). */
export function normInv(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const tail = (q: number) => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  if (p < 0.02425) return tail(Math.sqrt(-2 * Math.log(p)));
  if (p > 1 - 0.02425) return -tail(Math.sqrt(-2 * Math.log(1 - p)));
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export interface Detection {
  hitRate: number;
  falseRate: number;
  /** Khả năng phân biệt thật và giả. */
  dPrime: number;
  /** Ngưỡng nghi ngờ: âm là đa nghi, dương là dễ tin. */
  criterion: number;
}
/** d′ và c, hiệu chỉnh log-linear để không bị vô cực khi đúng hết hoặc sai hết. */
export function detection(hits: number, scams: number, falseAlarms: number, genuine: number): Detection {
  const h = normInv((hits + 0.5) / (scams + 1));
  const f = normInv((falseAlarms + 0.5) / (genuine + 1));
  return { hitRate: scams ? hits / scams : 0, falseRate: genuine ? falseAlarms / genuine : 0, dPrime: h - f, criterion: -(h + f) / 2 };
}

/** Trong số tin bị báo động, bao nhiêu phần là lừa đảo thật (định lý Bayes). */
export function alarmPrecision(baseRate: number, hitRate: number, falseRate: number): number {
  const t = baseRate * hitRate;
  const f = (1 - baseRate) * falseRate;
  return t + f > 0 ? t / (t + f) : 0;
}

/* ─────────────── Bài 3: Ponzi ─────────────── */

export interface PonziParams {
  /** Tiền góp mỗi người. */
  ticket: number;
  /** Lãi hứa mỗi tháng (0,1 = 10%). */
  rate: number;
  /** Người góp ở tháng đầu. */
  seed: number;
  /** Mỗi người đang ở trong hệ thống kéo thêm bao nhiêu người mỗi tháng khi thị trường còn trống. */
  recruit: number;
  /** Số người có thể tiếp cận. */
  pool: number;
  /** Phần tiền lãi được rút ra (còn lại để lãi mẹ đẻ lãi con trên giấy). */
  cashOut: number;
  /** Phần tiền góp kẻ tổ chức bỏ túi ngay. */
  skim: number;
}
export interface PonziMonth {
  month: number;
  joined: number;
  members: number;
  deposits: number;
  interestPaid: number;
  cash: number;
  owed: number;
}
export interface PonziResult {
  months: PonziMonth[];
  /** Tháng không trả nổi lãi; null nếu còn sống sau PONZI_CAP tháng. */
  collapse: number | null;
  paidIn: number;
  paidOut: number;
  skimmed: number;
  left: number;
  /** Người đã nhận lại đủ vốn trước khi sập. */
  winners: number;
  members: number;
}
export const PONZI_CAP = 120;

export function ponzi(p: PonziParams): PonziResult {
  const months: PonziMonth[] = [];
  const cohorts: { n: number; claim: number; got: number }[] = [];
  let cash = 0;
  let members = 0;
  let paidIn = 0;
  let paidOut = 0;
  let skimmed = 0;
  let collapse: number | null = null;
  for (let t = 1; t <= PONZI_CAP; t++) {
    const joined = t === 1 ? Math.min(p.seed, p.pool) : Math.min(p.pool - members, p.recruit * members * (1 - members / p.pool));
    const deposits = joined * p.ticket;
    paidIn += deposits;
    skimmed += deposits * p.skim;
    cash += deposits * (1 - p.skim);
    const due = cohorts.reduce((s, c) => s + c.claim * p.rate * p.cashOut, 0);
    const broke = due > cash + 1e-6;
    const ratio = broke ? cash / due : 1;
    let paid = 0;
    for (const c of cohorts) {
      const pay = c.claim * p.rate * p.cashOut * ratio;
      c.got += pay;
      c.claim *= 1 + p.rate * (1 - p.cashOut);
      paid += pay;
    }
    cash = Math.max(0, cash - paid);
    paidOut += paid;
    members += joined;
    if (joined > 0) cohorts.push({ n: joined, claim: deposits, got: 0 });
    months.push({ month: t, joined, members, deposits, interestPaid: paid, cash, owed: cohorts.reduce((s, c) => s + c.claim, 0) });
    if (broke) {
      collapse = t;
      break;
    }
  }
  const winners = cohorts.filter((c) => c.got >= c.n * p.ticket).reduce((s, c) => s + c.n, 0);
  return { months, collapse, paidIn, paidOut, skimmed, left: cash, winners, members };
}

/** Lãi tháng r tương đương bao nhiêu một năm khi nhập gốc. */
export const annualize = (r: number): number => (1 + r) ** 12 - 1;

/** Số tầng để kế hoạch "mỗi người mời k người" vượt quá dân số cho trước. */
export function pyramidLevels(k: number, population: number): { level: number; size: number; total: number }[] {
  const out: { level: number; size: number; total: number }[] = [];
  let size = 1;
  let total = 0;
  for (let level = 0; level <= 60; level++) {
    total += size;
    out.push({ level, size, total });
    if (total >= population) break;
    size *= k;
  }
  return out;
}

/* ─────────────── Bài 4: sàn đầu tư giả ─────────────── */

export type FakeStage = 'invite' | 'bait' | 'vip' | 'boom' | 'tax' | 'unlock' | 'recovery' | 'end';
export interface FakeState {
  stage: FakeStage;
  /** Tiền thật đã chuyển đi. */
  sent: number;
  /** Tiền thật đã nhận về. */
  back: number;
  /** Con số trên màn hình. */
  shown: number;
  log: { stage: FakeStage; action: string }[];
}
export const FAKE_START: FakeState = { stage: 'invite', sent: 0, back: 0, shown: 0, log: [] };
const M1 = 1e6;

/** Kịch bản cố định để cả lớp chơi giống nhau. Hành động không hợp lệ thì giữ nguyên trạng thái. */
export function fakeStep(s: FakeState, action: string): FakeState {
  const go = (stage: FakeStage, x: Partial<FakeState> = {}): FakeState => ({ ...s, ...x, stage, log: [...s.log, { stage: s.stage, action }] });
  switch (s.stage) {
    case 'invite':
      if (action === 'try') return go('bait', { sent: s.sent + 5 * M1, shown: 6.2 * M1 });
      if (action === 'leave') return go('end');
      return s;
    case 'bait':
      // Rút khoản nhỏ luôn thành công: đó là chi phí mua lòng tin
      if (action === 'test') return go('vip', { back: s.back + 1 * M1, shown: s.shown - 1 * M1 });
      if (action === 'all') return go('vip', { back: s.back + s.shown, shown: 0 });
      if (action === 'hold') return go('vip');
      return s;
    case 'vip':
      if (action === 'big') return go('boom', { sent: s.sent + 200 * M1, shown: (s.shown + 200 * M1) * 2.4 });
      if (action === 'small') return go('boom', { sent: s.sent + 50 * M1, shown: (s.shown + 50 * M1) * 2.4 });
      if (action === 'leave') return go('end');
      return s;
    case 'boom':
      if (action === 'withdraw') return go('tax');
      if (action === 'more') return go('tax', { sent: s.sent + 100 * M1, shown: s.shown + 240 * M1 });
      return s;
    case 'tax':
      if (action === 'pay') return go('unlock', { sent: s.sent + Math.round(s.shown * 0.15) });
      if (action === 'refuse') return go('recovery');
      return s;
    case 'unlock':
      if (action === 'pay') return go('recovery', { sent: s.sent + Math.round(s.shown * 0.1) });
      if (action === 'refuse') return go('recovery');
      return s;
    case 'recovery':
      if (action === 'pay') return go('end', { sent: s.sent + 15 * M1 });
      if (action === 'report') return go('end');
      return s;
    default:
      return s;
  }
}
export const fakeLoss = (s: FakeState): number => s.sent - s.back;

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Đường giá thị trường và đường giá sàn vẽ ra: cùng nhiễu, nhưng sàn cộng thêm phần "kéo" để khách luôn thấy lãi. */
export function riggedChart(pull: number, n = 60, seed = 7): { market: number[]; shown: number[] } {
  const r = rng(seed);
  const market = [100];
  const shown = [100];
  for (let i = 1; i < n; i++) {
    const noise = (r() - 0.5) * 0.03;
    market.push(market[i - 1] * (1 + noise));
    shown.push(shown[i - 1] * (1 + noise * 0.6 + pull / n));
  }
  return { market, shown };
}

/* ─────────────── Bài 6: mật khẩu ─────────────── */

/** Số giây trung bình để dò ra mật khẩu NGẪU NHIÊN: nửa không gian khóa chia cho tốc độ. */
export const crackSeconds = (alphabet: number, length: number, perSecond: number): number => 10 ** (length * Math.log10(alphabet) - Math.log10(2 * perSecond));
export const entropyBits = (alphabet: number, length: number): number => length * Math.log2(alphabet);

export interface Account {
  id: string;
  /** Các tài khoản cùng nhóm dùng chung một mật khẩu. */
  pw: string;
  mfa: boolean;
  /** Đặt lại mật khẩu được qua email này. */
  resetVia?: string;
}
/** Một website lộ mật khẩu thì những tài khoản nào đổ theo. Trả về cách từng tài khoản bị mất. */
export function breach(accounts: Account[], leaked: string): Record<string, 'leak' | 'reuse' | 'reset'> {
  const src = accounts.find((a) => a.id === leaked);
  const lost: Record<string, 'leak' | 'reuse' | 'reset'> = {};
  if (!src) return lost;
  lost[src.id] = 'leak';
  for (const a of accounts) if (a.id !== src.id && a.pw === src.pw && !a.mfa) lost[a.id] = 'reuse';
  for (let changed = true; changed; ) {
    changed = false;
    for (const a of accounts) {
      if (!lost[a.id] && a.resetVia && lost[a.resetVia] && !a.mfa) {
        lost[a.id] = 'reset';
        changed = true;
      }
    }
  }
  return lost;
}

/* ─────────────── Bài 7: giờ đầu ─────────────── */

/** Số lớp tài khoản trung gian trước khi tiền ra khỏi hệ thống ngân hàng (giả định). */
export const LAYERS = 3;
/** Xác suất tiền vẫn còn trong hệ thống sau t phút, mỗi chặng kéo dài ngẫu nhiên, bình quân `hop` phút (phân phối Erlang). */
export function stillInside(t: number, hop: number, layers = LAYERS): number {
  if (t <= 0) return 1;
  const x = t / hop;
  let term = 1;
  let sum = 1;
  for (let k = 1; k < layers; k++) {
    term *= x / k;
    sum += term;
  }
  return Math.exp(-x) * sum;
}

export type FirstAction = 'bank' | 'lock' | 'evidence' | 'police' | 'passwords' | 'warn' | 'post' | 'beg' | 'wipe' | 'recover';
export const FIRST_ACTIONS: Record<FirstAction, { minutes: number; good: boolean }> = {
  bank: { minutes: 5, good: true },
  lock: { minutes: 2, good: true },
  evidence: { minutes: 8, good: true },
  police: { minutes: 60, good: true },
  passwords: { minutes: 10, good: true },
  warn: { minutes: 5, good: true },
  post: { minutes: 15, good: false },
  beg: { minutes: 20, good: false },
  wipe: { minutes: 1, good: false },
  recover: { minutes: 25, good: false },
};
export const PLAN_LENGTH = 6;
export interface FirstHour {
  /** Phút ngân hàng nhận được tin; null nếu không báo. */
  bankAt: number | null;
  expectedBack: number;
  extraLoss: number;
  evidence: boolean;
  reported: boolean;
  score: number;
}
/** Chấm một trình tự xử lý. `late` là số phút đã trôi qua trước khi nhận ra mình bị lừa. */
export function firstHour(plan: FirstAction[], amount: number, hop: number, late: number): FirstHour {
  let t = late;
  let bankAt: number | null = null;
  let evidence = false;
  let reported = false;
  let locked = false;
  let wiped = false;
  let extraLoss = 0;
  for (const a of plan) {
    t += FIRST_ACTIONS[a].minutes;
    if (a === 'bank') bankAt = t;
    if (a === 'lock') locked = true;
    if (a === 'wipe') wiped = true;
    if (a === 'evidence' && !wiped) evidence = true;
    if (a === 'police') reported = true;
    if (a === 'recover') extraLoss += amount * 0.1;
  }
  // Không khóa thẻ và ngân hàng điện tử thì kẻ gian còn rút thêm được
  if (!locked && bankAt === null) extraLoss += amount * 0.2;
  const share = bankAt === null ? 0 : stillInside(bankAt, hop);
  const bad = plan.filter((a) => !FIRST_ACTIONS[a].good).length;
  const speed = bankAt === null ? 0 : stillInside(bankAt - late, 20);
  const raw = 45 * speed + (locked ? 10 : 0) + (evidence ? 15 : 0) + (reported ? 15 : 0) + (plan.includes('passwords') ? 8 : 0) + (plan.includes('warn') ? 7 : 0) - 12 * bad;
  return { bankAt, expectedBack: amount * share, extraLoss, evidence, reported, score: Math.round(Math.min(100, Math.max(0, raw * (100 / 97)))) };
}

/* ─────────────── Bài 8: trò chơi 4 tuần ─────────────── */

export type MemberId = 'you' | 'mum' | 'grandpa';
export type MeasureId = 'callback' | 'word' | 'mfa' | 'limit' | 'phone' | 'receipt' | 'invest';
export const MEASURES: MeasureId[] = ['callback', 'word', 'mfa', 'limit', 'phone', 'receipt', 'invest'];
export const WEEK_HOURS = 6;
export const GAME_WEEKS = 4;
export type ScenarioId = 'autumn' | 'tet';
/** Mức giữ lại sau mỗi tuần: thói quen không nhắc thì phai (giả định). */
export const KEEP = 0.85;

export interface Attack {
  id: string;
  week: number;
  who: MemberId;
  amount: number;
  /** Khả năng mắc bẫy khi chưa chuẩn bị gì. */
  base: number;
  /** Mỗi biện pháp chặn được bao nhiêu phần khi đã thành thói quen. */
  stop: Partial<Record<MeasureId, number>>;
}
const A = (id: string, week: number, who: MemberId, amountM: number, base: number, stop: Attack['stop']): Attack => ({ id, week, who, amount: amountM * M1, base, stop });
export const ATTACKS: Record<ScenarioId, Attack[]> = {
  autumn: [
    A('fakeReceipt', 1, 'mum', 6, 0.6, { receipt: 0.95 }),
    A('police', 1, 'grandpa', 120, 0.45, { callback: 0.85, limit: 0.6 }),
    A('jobTask', 2, 'you', 25, 0.4, { invest: 0.8, limit: 0.3 }),
    A('apk', 2, 'grandpa', 90, 0.4, { phone: 0.85, limit: 0.5, callback: 0.3 }),
    A('fakeReceipt', 3, 'mum', 12, 0.5, { receipt: 0.95 }),
    A('deepfake', 3, 'mum', 60, 0.45, { word: 0.95, callback: 0.7, limit: 0.4 }),
    A('takeover', 4, 'you', 20, 0.45, { mfa: 0.9 }),
    A('exchange', 4, 'mum', 150, 0.35, { invest: 0.85, limit: 0.4 }),
  ],
  tet: [
    A('gift', 1, 'grandpa', 30, 0.5, { callback: 0.75, limit: 0.4 }),
    A('takeover', 1, 'mum', 40, 0.45, { mfa: 0.9 }),
    A('deepfake', 2, 'grandpa', 80, 0.55, { word: 0.95, callback: 0.65, limit: 0.5 }),
    A('fakeReceipt', 2, 'mum', 15, 0.6, { receipt: 0.95 }),
    A('shipper', 3, 'you', 3, 0.5, { callback: 0.6, phone: 0.3 }),
    A('apk', 3, 'mum', 100, 0.45, { phone: 0.85, limit: 0.5, callback: 0.3 }),
    A('exchange', 4, 'you', 70, 0.35, { invest: 0.85, limit: 0.3 }),
    A('police', 4, 'grandpa', 150, 0.45, { callback: 0.85, limit: 0.6 }),
  ],
};
/** Lựa chọn đúng ở tình huống giữa tuần; tuần `genuine` là chuyện thật, từ chối cũng mất tiền. */
export type CallChoice = 'pay' | 'verify' | 'refuse';
export const CALLS: { id: string; week: number; genuine: boolean; amount: number }[] = [
  { id: 'hospital', week: 1, genuine: false, amount: 30 * M1 },
  { id: 'supplier', week: 2, genuine: true, amount: 8 * M1 },
  { id: 'refund', week: 3, genuine: false, amount: 20 * M1 },
  { id: 'friend', week: 4, genuine: true, amount: 5 * M1 },
];
export const callCost = (week: number, choice: CallChoice): number => {
  const c = CALLS.find((x) => x.week === week);
  if (!c) return 0;
  if (choice === 'verify') return 0;
  return c.genuine ? (choice === 'refuse' ? c.amount : 0) : choice === 'pay' ? c.amount : 0;
};

export type Hours = Partial<Record<MeasureId, number>>;
export interface GameState {
  scenario: ScenarioId;
  week: number;
  level: Record<MeasureId, number>;
  loss: number;
  log: { week: number; hits: { id: string; who: MemberId; risk: number; loss: number }[]; call: CallChoice; callLoss: number }[];
}
export const newGame = (scenario: ScenarioId): GameState => ({ scenario, week: 1, level: Object.fromEntries(MEASURES.map((m) => [m, 0])) as Record<MeasureId, number>, loss: 0, log: [] });

export const attackRisk = (a: Attack, level: Record<MeasureId, number>): number =>
  (Object.entries(a.stop) as [MeasureId, number][]).reduce((r, [m, e]) => r * (1 - e * level[m]), a.base);

/** Thêm giờ luyện: hiệu quả giảm dần, 2 giờ đầu đáng giá nhất. */
export const train = (level: number, hours: number): number => 1 - (1 - level) * Math.exp(-hours / 1.5);

export function playWeek(s: GameState, hours: Hours, call: CallChoice): GameState {
  if (s.week > GAME_WEEKS) return s;
  const used = MEASURES.reduce((t, m) => t + Math.max(0, hours[m] ?? 0), 0);
  const scale = used > WEEK_HOURS ? WEEK_HOURS / used : 1;
  const level = Object.fromEntries(MEASURES.map((m) => [m, train(s.level[m] * (s.week > 1 ? KEEP : 1), Math.max(0, hours[m] ?? 0) * scale)])) as Record<MeasureId, number>;
  const hits = ATTACKS[s.scenario]
    .filter((a) => a.week === s.week)
    .map((a) => {
      const risk = attackRisk(a, level);
      return { id: a.id, who: a.who, risk, loss: risk * a.amount };
    });
  const callLoss = callCost(s.week, call);
  return { ...s, week: s.week + 1, level, loss: s.loss + hits.reduce((t, h) => t + h.loss, 0) + callLoss, log: [...s.log, { week: s.week, hits, call, callLoss }] };
}

/** Thiệt hại dự kiến nếu không chuẩn bị gì và luôn chuyển tiền khi được gọi. */
export const undefended = (scenario: ScenarioId): number =>
  ATTACKS[scenario].reduce((t, a) => t + a.base * a.amount, 0) + CALLS.reduce((t, c) => t + (c.genuine ? 0 : c.amount), 0);

export const PASS_SCORE = 82;
export const gameScore = (s: GameState): number => Math.round(Math.min(100, Math.max(0, 100 * (1 - s.loss / undefended(s.scenario)))));

export type BotId = 'none' | 'even' | 'planner';
/** Ba cách chơi để so sánh. "planner" tìm phân bổ tốt nhất cho đúng tuần này theo từng nửa giờ. */
export function playBot(bot: BotId, scenario: ScenarioId): GameState {
  let s = newGame(scenario);
  while (s.week <= GAME_WEEKS) {
    if (bot === 'none') s = playWeek(s, {}, 'pay');
    else if (bot === 'even') s = playWeek(s, Object.fromEntries(MEASURES.map((m) => [m, WEEK_HOURS / MEASURES.length])), 'refuse');
    else {
      const h: Record<string, number> = {};
      for (let i = 0; i < WEEK_HOURS * 2; i++) {
        const best = MEASURES.map((m) => ({ m, loss: playWeek(s, { ...h, [m]: (h[m] ?? 0) + 0.5 }, 'verify').loss })).reduce((a, b) => (b.loss < a.loss ? b : a));
        h[best.m] = (h[best.m] ?? 0) + 0.5;
      }
      s = playWeek(s, h, 'verify');
    }
  }
  return s;
}
