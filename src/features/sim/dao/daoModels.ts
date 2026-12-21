/**
 * Mô hình thuần (không React) cho Phòng Thí nghiệm DAO & DRep (/mo-phong/dao-drep/).
 *
 * - Luật biểu quyết DAO: theo token, một người một phiếu, bậc hai (quadratic), túc số, Gini, Nakamoto.
 * - Quản trị on-chain Cardano theo CIP-1694 (kỷ nguyên Conway):
 *   ngưỡng phê chuẩn theo từng loại hành động cho DRep / SPO / Ủy ban Hiến pháp (CC),
 *   cách tính tỷ lệ "Có" (phiếu trắng và Always Abstain bị loại khỏi mẫu số, DRep không bỏ phiếu tính là "Không",
 *   Always No Confidence tính là "Có" với hành động bất tín nhiệm và "Không" với mọi hành động khác),
 *   vòng đời 6 epoch, thứ tự ưu tiên phê chuẩn, hành động "trì hoãn" và chuỗi hành động trước (prev action).
 * - Ngân khố: dòng tiền vào từ mở rộng tiền tệ (ρ = 0,3%/epoch, τ = 20%), giới hạn thay đổi ròng (NCL).
 * - Tấn công quản trị: chi phí chiếm đa số, vay chớp nhoáng (flash loan) khi không có ảnh chụp số dư.
 *
 * Nguồn: CIP-1694 (cips.cardano.org/cip/CIP-1694), tài liệu developers.cardano.org/docs/governance,
 * tệp Conway genesis của mainnet, Hiến pháp Cardano (cardano.org/constitution).
 */

/* ───────────────────────────── 1. Luật biểu quyết DAO ───────────────────────────── */

/** Phân phối token theo luật lũy thừa: số dư người thứ i ∝ 1 / i^s (s = 0 là chia đều). */
export function powerLawBalances(holders: number, skew: number, supply = 1_000_000): number[] {
  const n = Math.max(1, Math.floor(holders));
  const raw = Array.from({ length: n }, (_, i) => 1 / Math.pow(i + 1, Math.max(0, skew)));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => (r / sum) * supply);
}

/** Hệ số Gini (0 = chia đều, gần 1 = một ví nắm gần hết). */
export function gini(values: number[]): number {
  const xs = values.filter((v) => v >= 0).slice().sort((a, b) => a - b);
  const n = xs.length;
  const total = xs.reduce((a, b) => a + b, 0);
  if (n === 0 || total === 0) return 0;
  let cum = 0;
  for (let i = 0; i < n; i++) cum += (i + 1) * xs[i];
  return (2 * cum) / (n * total) - (n + 1) / n;
}

/** Hệ số Nakamoto: số ví lớn nhất ít nhất cần gộp lại để vượt ngưỡng (mặc định 50%). */
export function nakamotoCoefficient(values: number[], threshold = 0.5): number {
  const xs = values.filter((v) => v > 0).slice().sort((a, b) => b - a);
  const total = xs.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  let acc = 0;
  for (let i = 0; i < xs.length; i++) {
    acc += xs[i];
    if (acc / total > threshold) return i + 1;
  }
  return xs.length;
}

export type VoteRule = 'token' | 'person' | 'quadratic';

export interface DaoElectionInput {
  balances: number[];
  /** Số ví lớn nhất ("cá voi") cùng bỏ một phía. */
  whaleCount: number;
  whaleVote: 'yes' | 'no';
  /** Tỷ lệ ví nhỏ ủng hộ (0..1). */
  smallSupport: number;
  /** Tỷ lệ ví nhỏ đi bầu (0..1); cá voi luôn đi bầu. */
  smallTurnout: number;
  /** Túc số: phần trăm tổng cung phải tham gia (0..1). */
  quorum: number;
}

export interface DaoRuleResult {
  rule: VoteRule;
  yes: number;
  no: number;
  yesShare: number;
  turnoutShare: number;
  quorumMet: boolean;
  passed: boolean;
}

/** Số giả ngẫu nhiên xác định trong [0,1) cho ví thứ i (để kết quả ổn định giữa các lần vẽ). */
export function holderFraction(i: number): number {
  const x = Math.sin((i + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Chạy cùng một cuộc bỏ phiếu dưới 3 luật: theo token, một người một phiếu, bậc hai. */
export function runDaoElection(input: DaoElectionInput): DaoRuleResult[] {
  const sorted = input.balances.slice().sort((a, b) => b - a);
  const supply = sorted.reduce((a, b) => a + b, 0);
  const weight = (rule: VoteRule, b: number) => (rule === 'token' ? b : rule === 'person' ? 1 : Math.sqrt(b));
  return (['token', 'person', 'quadratic'] as VoteRule[]).map((rule) => {
    let yes = 0;
    let no = 0;
    let possible = 0;
    let castTokens = 0;
    sorted.forEach((b, i) => {
      const w = weight(rule, b);
      possible += w;
      const isWhale = i < input.whaleCount;
      if (!isWhale && holderFraction(i * 7 + 3) >= input.smallTurnout) return;
      castTokens += b;
      const votesYes = isWhale ? input.whaleVote === 'yes' : holderFraction(i) < input.smallSupport;
      if (votesYes) yes += w;
      else no += w;
    });
    const turnoutShare = rule === 'token' ? castTokens / (supply || 1) : (yes + no) / (possible || 1);
    const quorumMet = castTokens / (supply || 1) >= input.quorum;
    const yesShare = yes + no > 0 ? yes / (yes + no) : 0;
    return { rule, yes, no, yesShare, turnoutShare, quorumMet, passed: quorumMet && yesShare > 0.5 };
  });
}

/** Bỏ phiếu bậc hai: n phiếu tốn n² tín dụng. */
export const quadraticCost = (votes: number): number => votes * votes;
export const quadraticVotes = (credits: number): number => Math.sqrt(Math.max(0, credits));

/** Chia một khoản thành k ví giả (Sybil) dưới luật bậc hai: số phiếu nhân √k lần. */
export function quadraticSybilGain(balance: number, wallets: number): number {
  const k = Math.max(1, Math.floor(wallets));
  if (balance <= 0) return 1;
  return (k * Math.sqrt(balance / k)) / Math.sqrt(balance);
}

/* ───────────────────────────── 2. CIP-1694: ngưỡng phê chuẩn ───────────────────────────── */

export type GovActionKind =
  | 'NoConfidence'
  | 'UpdateCommittee'
  | 'NewConstitution'
  | 'HardFork'
  | 'ParameterChange'
  | 'TreasuryWithdrawal'
  | 'Info';

/** Thứ tự ưu tiên phê chuẩn trong CIP-1694 (cũng là thứ tự hiển thị). */
export const GOV_ACTION_PRIORITY: GovActionKind[] = ['NoConfidence', 'UpdateCommittee', 'NewConstitution', 'HardFork', 'ParameterChange', 'TreasuryWithdrawal', 'Info'];

/** Nhóm tham số giao thức (một đề xuất có thể chạm nhiều nhóm; lấy ngưỡng cao nhất). */
export type ParamGroup = 'network' | 'economic' | 'technical' | 'governance';

/** Hành động làm "trì hoãn" mọi phê chuẩn khác tới epoch sau khi được phê chuẩn. */
export const DELAYING_ACTIONS: GovActionKind[] = ['NoConfidence', 'UpdateCommittee', 'NewConstitution', 'HardFork'];

/** Tham số mainnet (Conway genesis, giữ nguyên tới 12/2026). */
export const CONWAY_PARAMS = {
  govActionLifetime: 6,
  govActionDepositAda: 100_000,
  drepDepositAda: 500,
  drepActivityEpochs: 20,
  committeeMinSize: 7,
  committeeMaxTermEpochs: 146,
  ccThreshold: 2 / 3,
  epochDays: 5,
  epochsPerYear: 73,
} as const;

/** Ngưỡng DRep cho thay đổi tham số theo nhóm (dvtPP*Group). */
export const DREP_PP_THRESHOLD: Record<ParamGroup, number> = { network: 0.67, economic: 0.67, technical: 0.67, governance: 0.75 };

export interface Thresholds {
  /** null = cơ quan này không bỏ phiếu cho loại hành động đó. */
  cc: number | null;
  drep: number | null;
  spo: number | null;
}

/**
 * Ngưỡng theo loại hành động.
 * - `noConfidenceState`: đang ở trạng thái bất tín nhiệm (CC bị giải tán) → cập nhật ủy ban dùng ngưỡng 0,60.
 * - `groups`, `security`: cho ParameterChange; tham số nhóm "bảo mật" (kích thước khối, phí...) cần thêm SPO 51%.
 */
export function thresholdsFor(kind: GovActionKind, opts: { noConfidenceState?: boolean; groups?: ParamGroup[]; security?: boolean } = {}): Thresholds {
  const cc = CONWAY_PARAMS.ccThreshold;
  switch (kind) {
    case 'NoConfidence':
      return { cc: null, drep: 0.67, spo: 0.51 };
    case 'UpdateCommittee':
      return opts.noConfidenceState ? { cc: null, drep: 0.6, spo: 0.51 } : { cc: null, drep: 0.67, spo: 0.51 };
    case 'NewConstitution':
      return { cc, drep: 0.75, spo: null };
    case 'HardFork':
      return { cc, drep: 0.6, spo: 0.51 };
    case 'ParameterChange': {
      const groups = opts.groups && opts.groups.length ? opts.groups : (['economic'] as ParamGroup[]);
      const drep = Math.max(...groups.map((g) => DREP_PP_THRESHOLD[g]));
      return { cc, drep, spo: opts.security ? 0.51 : null };
    }
    case 'TreasuryWithdrawal':
      return { cc, drep: 0.67, spo: null };
    case 'Info':
      // 100%: hành động thông tin không bao giờ được "phê chuẩn", chỉ dùng để đo ý kiến rồi hết hạn.
      return { cc, drep: 1, spo: 1 };
  }
}

/* ─────────── Kiểm phiếu từng cơ quan (đơn vị: ADA quyền biểu quyết, hoặc số thành viên CC) ─────────── */

export interface DrepTallyInput {
  yes: number;
  no: number;
  abstain: number;
  /** DRep đang hoạt động nhưng chưa bỏ phiếu: tính như "Không". */
  notVoted: number;
  /** DRep không hoạt động (quá 20 epoch không bỏ phiếu/cập nhật): bị loại khỏi kiểm phiếu. */
  inactive?: number;
  alwaysAbstain: number;
  alwaysNoConfidence: number;
}

/** Tỷ lệ "Có" của DRep theo CIP-1694. */
export function drepYesRatio(t: DrepTallyInput, kind: GovActionKind): number {
  const noConfAsYes = kind === 'NoConfidence';
  const yes = t.yes + (noConfAsYes ? t.alwaysNoConfidence : 0);
  const no = t.no + t.notVoted + (noConfAsYes ? 0 : t.alwaysNoConfidence);
  const denom = yes + no;
  return denom > 0 ? yes / denom : 0;
}

export interface SpoTallyInput {
  yes: number;
  no: number;
  abstain: number;
  /** Pool chưa bỏ phiếu, ví thưởng không ủy quyền cho DRep mặc định: tính như "Không". */
  notVoted: number;
  /** Pool chưa bỏ phiếu, ví thưởng ủy quyền Always Abstain: tính như phiếu trắng (trừ hard fork). */
  notVotedAlwaysAbstain?: number;
  /** Pool chưa bỏ phiếu, ví thưởng ủy quyền Always No Confidence: "Có" với bất tín nhiệm, "Không" với loại khác (trừ hard fork). */
  notVotedAlwaysNoConfidence?: number;
}

/** Tỷ lệ "Có" của SPO (quy tắc sau giai đoạn khởi động, áp dụng từ hard fork Plomin). */
export function spoYesRatio(t: SpoTallyInput, kind: GovActionKind): number {
  const aa = t.notVotedAlwaysAbstain ?? 0;
  const anc = t.notVotedAlwaysNoConfidence ?? 0;
  let yes = t.yes;
  let no = t.no + t.notVoted;
  if (kind === 'HardFork') {
    // Hard fork: pool không bỏ phiếu luôn tính là "Không", bất kể ủy quyền.
    no += aa + anc;
  } else if (kind === 'NoConfidence') {
    yes += anc;
  } else {
    no += anc;
  }
  const denom = yes + no;
  return denom > 0 ? yes / denom : 0;
}

export interface CcTallyInput {
  yes: number;
  no: number;
  abstain: number;
  /** Thành viên đang có hiệu lực nhưng chưa bỏ phiếu: tính như "Không". */
  notVoted: number;
  /** Ủy ban đang bị bất tín nhiệm (không thể phê duyệt gì). */
  noConfidence?: boolean;
}

export function ccYesRatio(t: CcTallyInput): number {
  const denom = t.yes + t.no + t.notVoted;
  return denom > 0 ? t.yes / denom : 0;
}

export interface BodyResult {
  applicable: boolean;
  ratio: number;
  threshold: number | null;
  pass: boolean;
  note?: 'cc_below_min' | 'cc_no_confidence' | 'info_never';
}

export interface RatifyInput {
  kind: GovActionKind;
  drep: DrepTallyInput;
  spo: SpoTallyInput;
  cc: CcTallyInput;
  groups?: ParamGroup[];
  security?: boolean;
  noConfidenceState?: boolean;
  /** Với rút ngân khố: số tiền xin và số dư ngân khố (ADA). */
  withdrawalAda?: number;
  treasuryAda?: number;
}

export interface RatifyResult {
  thresholds: Thresholds;
  drep: BodyResult;
  spo: BodyResult;
  cc: BodyResult;
  treasuryOk: boolean;
  ratified: boolean;
}

/** Kiểm tra một hành động có được phê chuẩn ở ranh giới epoch không. */
export function ratifyAction(input: RatifyInput): RatifyResult {
  const th = thresholdsFor(input.kind, { noConfidenceState: input.noConfidenceState, groups: input.groups, security: input.security });
  const body = (threshold: number | null, ratio: number, note?: BodyResult['note']): BodyResult => {
    if (threshold === null) return { applicable: false, ratio, threshold, pass: true };
    if (note) return { applicable: true, ratio, threshold, pass: false, note };
    return { applicable: true, ratio, threshold, pass: ratio >= threshold - 1e-12 };
  };
  const drepRatio = drepYesRatio(input.drep, input.kind);
  const spoRatio = spoYesRatio(input.spo, input.kind);
  const ccRatio = ccYesRatio(input.cc);
  const ccActive = input.cc.yes + input.cc.no + input.cc.abstain + input.cc.notVoted;
  let ccNote: BodyResult['note'] | undefined;
  if (th.cc !== null) {
    if (input.cc.noConfidence || input.noConfidenceState) ccNote = 'cc_no_confidence';
    else if (ccActive < CONWAY_PARAMS.committeeMinSize) ccNote = 'cc_below_min';
  }
  const infoNote: BodyResult['note'] | undefined = input.kind === 'Info' ? 'info_never' : undefined;
  const drep = body(th.drep, drepRatio, infoNote);
  const spo = body(th.spo, spoRatio, infoNote);
  const cc = body(th.cc, ccRatio, ccNote);
  const treasuryOk =
    input.kind !== 'TreasuryWithdrawal' || input.treasuryAda === undefined || (input.withdrawalAda ?? 0) <= input.treasuryAda;
  return { thresholds: th, drep, spo, cc, treasuryOk, ratified: drep.pass && spo.pass && cc.pass && treasuryOk && input.kind !== 'Info' };
}

/** Thêm bao nhiêu quyền biểu quyết "Có" (chuyển từ nhóm chưa bỏ phiếu) để DRep vượt ngưỡng. */
export function drepYesNeeded(t: DrepTallyInput, kind: GovActionKind, threshold: number): number {
  if (threshold >= 1) return Infinity;
  const ratio = drepYesRatio(t, kind);
  if (ratio >= threshold) return 0;
  const noConfAsYes = kind === 'NoConfidence';
  const yes = t.yes + (noConfAsYes ? t.alwaysNoConfidence : 0);
  const no = t.no + t.notVoted + (noConfAsYes ? 0 : t.alwaysNoConfidence);
  // Chuyển x từ "Không" (chưa bỏ phiếu) sang "Có": (yes + x) / (yes + no) ≥ θ.
  const need = threshold * (yes + no) - yes;
  return Math.max(0, Math.min(need, t.notVoted + t.no));
}

/* ───────────────────────────── 3. Ủy quyền DRep ───────────────────────────── */

export interface DrepSeat {
  id: string;
  /** Quyền biểu quyết (ADA) đang được ủy quyền. */
  power: number;
  vote: 'yes' | 'no' | 'abstain' | 'none';
  active: boolean;
}

/** Gộp danh sách DRep thành bảng kiểm phiếu CIP-1694. */
export function tallyFromSeats(seats: DrepSeat[], alwaysAbstain: number, alwaysNoConfidence: number): DrepTallyInput {
  const t: DrepTallyInput = { yes: 0, no: 0, abstain: 0, notVoted: 0, inactive: 0, alwaysAbstain, alwaysNoConfidence };
  for (const s of seats) {
    if (!s.active) {
      t.inactive = (t.inactive ?? 0) + s.power;
      continue;
    }
    if (s.vote === 'yes') t.yes += s.power;
    else if (s.vote === 'no') t.no += s.power;
    else if (s.vote === 'abstain') t.abstain += s.power;
    else t.notVoted += s.power;
  }
  return t;
}

/** Tỷ trọng quyền biểu quyết của DRep lớn nhất và số DRep ít nhất cần để vượt 67%. */
export function drepConcentration(powers: number[]): { topShare: number; toReach67: number; gini: number } {
  const xs = powers.filter((p) => p > 0).sort((a, b) => b - a);
  const total = xs.reduce((a, b) => a + b, 0);
  return { topShare: total ? xs[0] / total : 0, toReach67: nakamotoCoefficient(xs, 0.67 - 1e-9), gini: gini(xs) };
}

/** Epoch cuối DRep còn "hoạt động" nếu không bỏ phiếu hay cập nhật gì (tham số drepActivity = 20). */
export const drepExpiryEpoch = (lastActiveEpoch: number, activity: number = CONWAY_PARAMS.drepActivityEpochs): number => lastActiveEpoch + activity;

/* ───────────────────────────── 4. Vòng đời & thứ tự phê chuẩn ───────────────────────────── */

export interface SimAction {
  id: string;
  kind: GovActionKind;
  submitEpoch: number;
  /** Mục đích dùng chung "hành động trước" (prev action). Rút ngân khố và thông tin không có. */
  purpose?: 'committee' | 'constitution' | 'hardfork' | 'pparams';
  /** Id hành động trước mà đề xuất này tham chiếu (null = tham chiếu trạng thái gốc hiện hành). */
  prevId?: string | null;
  /** Epoch (tương đối từ lúc nộp, 0 = epoch nộp) mà tất cả cơ quan bắt đầu đạt ngưỡng. null = không bao giờ. */
  passesAfter: number | null;
}

export type TimelineEventType = 'submitted' | 'ratified' | 'enacted' | 'expired' | 'dropped' | 'delayed';

export interface TimelineEvent {
  epoch: number;
  actionId: string;
  type: TimelineEventType;
}

export interface TimelineResult {
  events: TimelineEvent[];
  status: Record<string, { state: 'active' | 'ratified' | 'enacted' | 'expired' | 'dropped'; epoch: number | null }>;
}

const PURPOSE_OF: Partial<Record<GovActionKind, SimAction['purpose']>> = {
  NoConfidence: 'committee',
  UpdateCommittee: 'committee',
  NewConstitution: 'constitution',
  HardFork: 'hardfork',
  ParameterChange: 'pparams',
};

export const purposeOf = (kind: GovActionKind): SimAction['purpose'] | undefined => PURPOSE_OF[kind];

/**
 * Chạy dòng thời gian theo epoch.
 * Ở cuối mỗi epoch e: xét các hành động còn hiệu lực theo thứ tự ưu tiên (rồi thứ tự nộp).
 * - Hành động đạt ngưỡng và có prevId khớp hành động gần nhất đã ban hành cùng mục đích → phê chuẩn.
 * - Nếu một hành động "trì hoãn" được phê chuẩn, mọi phê chuẩn khác dời sang epoch sau.
 * - Hành động phê chuẩn ở cuối epoch e được ban hành ở ranh giới e+1.
 * - Cùng mục đích mà tham chiếu prevId cũ (đã bị vượt) → bị loại (dropped), trả cọc.
 * - Hết hạn khi qua epoch submit + govActionLifetime mà chưa phê chuẩn.
 */
export function runGovTimeline(actions: SimAction[], fromEpoch: number, toEpoch: number, lifetime: number = CONWAY_PARAMS.govActionLifetime): TimelineResult {
  const status: TimelineResult['status'] = {};
  const events: TimelineEvent[] = [];
  const lastEnacted: Record<string, string | null> = { committee: null, constitution: null, hardfork: null, pparams: null };
  const ordered = actions
    .slice()
    .sort((a, b) => GOV_ACTION_PRIORITY.indexOf(a.kind) - GOV_ACTION_PRIORITY.indexOf(b.kind) || a.submitEpoch - b.submitEpoch);
  let pendingEnact: SimAction[] = [];

  for (let e = fromEpoch; e <= toEpoch; e++) {
    // Ranh giới đầu epoch e: ban hành những gì đã phê chuẩn ở cuối epoch e-1.
    for (const a of pendingEnact) {
      status[a.id] = { state: 'enacted', epoch: e };
      events.push({ epoch: e, actionId: a.id, type: 'enacted' });
      const p = a.purpose ?? purposeOf(a.kind);
      if (p) lastEnacted[p] = a.id;
    }
    // Loại các đề xuất cùng mục đích đã lỗi thời sau khi ban hành.
    if (pendingEnact.length) {
      for (const a of ordered) {
        const st = status[a.id];
        if (!st || st.state !== 'active') continue;
        const p = a.purpose ?? purposeOf(a.kind);
        if (p && (a.prevId ?? null) !== lastEnacted[p]) {
          status[a.id] = { state: 'dropped', epoch: e };
          events.push({ epoch: e, actionId: a.id, type: 'dropped' });
        }
      }
    }
    pendingEnact = [];

    for (const a of ordered) {
      if (a.submitEpoch === e) {
        status[a.id] = { state: 'active', epoch: null };
        events.push({ epoch: e, actionId: a.id, type: 'submitted' });
      }
    }

    // Cuối epoch e: kiểm phiếu.
    let delayed = false;
    for (const a of ordered) {
      const st = status[a.id];
      if (!st || st.state !== 'active') continue;
      const age = e - a.submitEpoch;
      const passes = a.kind !== 'Info' && a.passesAfter !== null && age >= a.passesAfter;
      const p = a.purpose ?? purposeOf(a.kind);
      const prevOk = !p || (a.prevId ?? null) === lastEnacted[p];
      if (passes && prevOk) {
        if (delayed) {
          events.push({ epoch: e, actionId: a.id, type: 'delayed' });
        } else {
          status[a.id] = { state: 'ratified', epoch: e };
          events.push({ epoch: e, actionId: a.id, type: 'ratified' });
          pendingEnact.push(a);
          if (DELAYING_ACTIONS.includes(a.kind)) delayed = true;
          continue;
        }
      }
      if (age >= lifetime) {
        status[a.id] = { state: 'expired', epoch: e + 1 };
        events.push({ epoch: e + 1, actionId: a.id, type: 'expired' });
      }
    }
  }
  return { events, status };
}

/* ───────────────────────────── 5. Ngân khố ───────────────────────────── */

export interface TreasuryInflowInput {
  reservesAda: number;
  feesPerEpochAda: number;
  /** ρ: tỷ lệ mở rộng tiền tệ mỗi epoch (mainnet 0,003). */
  rho?: number;
  /** τ: phần vào ngân khố (mainnet 0,2). */
  tau?: number;
  /** η: hiệu suất tạo khối (0..1). */
  eta?: number;
}

/** Dòng tiền vào ngân khố trong một epoch. */
export function treasuryInflowPerEpoch(i: TreasuryInflowInput): { monetaryExpansion: number; rewardPot: number; toTreasury: number } {
  const rho = i.rho ?? 0.003;
  const tau = i.tau ?? 0.2;
  const eta = Math.min(1, Math.max(0, i.eta ?? 1));
  const monetaryExpansion = i.reservesAda * rho * eta;
  const rewardPot = monetaryExpansion + i.feesPerEpochAda;
  return { monetaryExpansion, rewardPot, toTreasury: rewardPot * tau };
}

export interface TreasuryProjectionInput {
  treasuryAda: number;
  reservesAda: number;
  feesPerEpochAda: number;
  withdrawalsPerYearAda: number;
  years: number;
  rho?: number;
  tau?: number;
}

/** Dự phóng ngân khố theo năm (73 epoch/năm). Dự trữ giảm dần nên dòng vào cũng giảm dần. */
export function projectTreasury(p: TreasuryProjectionInput): { year: number; treasury: number; reserves: number; inflow: number }[] {
  const out = [{ year: 0, treasury: p.treasuryAda, reserves: p.reservesAda, inflow: 0 }];
  let treasury = p.treasuryAda;
  let reserves = p.reservesAda;
  const perEpochWithdraw = p.withdrawalsPerYearAda / CONWAY_PARAMS.epochsPerYear;
  for (let y = 1; y <= p.years; y++) {
    let inflowYear = 0;
    for (let e = 0; e < CONWAY_PARAMS.epochsPerYear; e++) {
      const f = treasuryInflowPerEpoch({ reservesAda: reserves, feesPerEpochAda: p.feesPerEpochAda, rho: p.rho, tau: p.tau });
      reserves -= f.monetaryExpansion;
      inflowYear += f.toTreasury;
      treasury = Math.max(0, treasury + f.toTreasury - perEpochWithdraw);
    }
    out.push({ year: y, treasury, reserves, inflow: inflowYear });
  }
  return out;
}

export interface BudgetProposal {
  id: string;
  askAda: number;
  /** Tỷ lệ DRep "Có" (0..1). */
  drepYes: number;
  /** CC đã đạt 2/3 chưa. */
  ccOk: boolean;
}

/**
 * Phê chuẩn các khoản rút ngân khố theo thứ tự nộp, trong giới hạn thay đổi ròng (Net Change Limit).
 * Hiến pháp: không phê chuẩn khoản rút làm tổng rút trong kỳ vượt NCL.
 */
export function allocateBudget(proposals: BudgetProposal[], nclAda: number, drepThreshold = 0.67): { passed: string[]; blockedByNcl: string[]; failedVote: string[]; totalAda: number } {
  const passed: string[] = [];
  const blockedByNcl: string[] = [];
  const failedVote: string[] = [];
  let total = 0;
  for (const p of proposals) {
    if (p.drepYes < drepThreshold || !p.ccOk) {
      failedVote.push(p.id);
      continue;
    }
    if (total + p.askAda > nclAda) {
      blockedByNcl.push(p.id);
      continue;
    }
    total += p.askAda;
    passed.push(p.id);
  }
  return { passed, blockedByNcl, failedVote, totalAda: total };
}

/* ───────────────────────────── 6. Tấn công quản trị ───────────────────────────── */

export interface AttackInput {
  supply: number;
  priceUsd: number;
  /** Tỷ lệ cung đi bầu bình thường (0..1). */
  turnout: number;
  /** Trong số đó, tỷ lệ phản đối đề xuất của kẻ tấn công (0..1). */
  opposeShare: number;
  /** Túc số (0..1 tổng cung). */
  quorum: number;
  /** Độ sâu thị trường: số token có thể mua trước khi giá tăng gấp đôi (tác động giá tuyến tính). */
  marketDepthTokens: number;
  /** Có chụp số dư (snapshot) trước khi mở bỏ phiếu không. Không có → vay chớp nhoáng được. */
  snapshot: boolean;
  /** Có khóa thời gian (timelock) trước khi thực thi không. */
  timelock: boolean;
  /** Phí vay chớp nhoáng (0..1), Aave v3 0,05%. */
  flashFee?: number;
}

export interface AttackResult {
  tokensNeeded: number;
  shareOfSupply: number;
  buyCostUsd: number;
  avgPriceUsd: number;
  flashLoanPossible: boolean;
  flashLoanCostUsd: number | null;
  cheapestUsd: number;
  feasible: boolean;
}

/** Số token kẻ tấn công cần để thắng (vượt phe phản đối và đạt túc số) và chi phí. */
export function governanceAttackCost(a: AttackInput): AttackResult {
  const voters = a.supply * a.turnout;
  const oppose = voters * a.opposeShare;
  const support = voters - oppose;
  const toBeatOpposition = Math.max(0, oppose - support) + 1;
  const toMeetQuorum = Math.max(0, a.quorum * a.supply - voters);
  const tokensNeeded = Math.min(a.supply, Math.max(toBeatOpposition, toMeetQuorum));
  const depth = Math.max(1, a.marketDepthTokens);
  // Giá tăng tuyến tính: giá biên = p · (1 + q/depth) → giá trung bình = p · (1 + q/(2·depth)).
  const avgPriceUsd = a.priceUsd * (1 + tokensNeeded / (2 * depth));
  const buyCostUsd = tokensNeeded * avgPriceUsd;
  const flashLoanPossible = !a.snapshot && !a.timelock;
  const flashLoanCostUsd = flashLoanPossible ? tokensNeeded * a.priceUsd * (a.flashFee ?? 0.0005) : null;
  const cheapestUsd = flashLoanCostUsd !== null ? Math.min(buyCostUsd, flashLoanCostUsd) : buyCostUsd;
  return {
    tokensNeeded,
    shareOfSupply: tokensNeeded / a.supply,
    buyCostUsd,
    avgPriceUsd,
    flashLoanPossible,
    flashLoanCostUsd,
    cheapestUsd,
    feasible: tokensNeeded < a.supply,
  };
}

/* ───────────────────────────── Tiện ích chung ───────────────────────────── */

/** Đổi lovelace (chuỗi hoặc số) sang ADA. */
export function lovelaceToAda(v: string | number | null | undefined): number {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n / 1_000_000 : 0;
}

/** Ước tính ngày từ số epoch mainnet (epoch 208 bắt đầu 29/7/2020 21:44 UTC, mỗi epoch 5 ngày). */
export function epochStartDate(epoch: number): Date {
  const shelley = Date.UTC(2020, 6, 29, 21, 44, 51);
  return new Date(shelley + (epoch - 208) * 5 * 86_400_000);
}

export function epochAt(date: Date | number): number {
  const t = typeof date === 'number' ? date : date.getTime();
  const shelley = Date.UTC(2020, 6, 29, 21, 44, 51);
  return 208 + Math.floor((t - shelley) / (5 * 86_400_000));
}
