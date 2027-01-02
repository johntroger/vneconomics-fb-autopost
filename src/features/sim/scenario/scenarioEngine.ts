/**
 * Động cơ tính toán cho La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
 * Thuần hàm TypeScript (không phụ thuộc DOM/React) để kiểm thử chặt chẽ bằng node:test.
 *
 * Quy trình 4 bước:
 *  1) Xác định danh mục gốc chiến lược w_SAA theo hồ sơ cá nhân (rủi ro, kỳ hạn, quy mô vốn, quỹ khẩn cấp).
 *  2) Tính xung lực chiến thuật từ ma trận độ nhạy M (12 kênh × 6 tín hiệu) + 4 quy tắc phi tuyến ψ.
 *  3) Chiếu vào miền ràng buộc an toàn cá nhân và chuẩn hóa tổng tỷ trọng chính xác = 100%.
 *  4) Tính hành động bảng cân đối (trả nợ thả nổi, vốn con người), nhận diện pha Đồng hồ Đầu tư,
 *     chuỗi truyền dẫn nhân quả và cảnh báo bẫy hành vi.
 */

import {
  CHANNEL_GROUPS,
  SCENARIO_CHANNELS,
  T,
  type ChannelGroupId,
  type ChannelId,
  type RatePhase,
  type SignalKey,
  type SignalState,
  type Tri,
} from './scenarioData.ts';

export type RiskProfile = 'conservative' | 'balanced' | 'growth';
export type CapitalTier = 'small' | 'mid' | 'large';
export type EmergencyLevel = 'low' | 'mid' | 'high';
export type DebtLevel = 'none' | 'moderate' | 'high';
export type HorizonLevel = 'short' | 'medium' | 'long';

export interface UserProfile {
  risk: RiskProfile;
  capitalTier: CapitalTier;
  emergency: EmergencyLevel;
  debtLevel: DebtLevel;
  /** Lãi suất vay thả nổi hiện tại (%/năm), áp dụng khi debtLevel !== 'none'. */
  debtRate: number;
  horizon: HorizonLevel;
}

export const DEFAULT_PROFILE: UserProfile = {
  risk: 'balanced',
  capitalTier: 'mid',
  emergency: 'mid',
  debtLevel: 'none',
  debtRate: 10.5,
  horizon: 'medium',
};

export type ActionVerdict = 'strong_increase' | 'increase' | 'hold' | 'decrease' | 'strong_decrease';

export interface ChannelResult {
  id: ChannelId;
  group: ChannelGroupId;
  baseWeight: number; // % (0..100)
  targetWeight: number; // % (0..100)
  delta: number; // targetWeight - baseWeight
  verdict: ActionVerdict;
  reason: Tri;
  lockedByProfile?: Tri;
}

export interface GroupSummary {
  id: ChannelGroupId;
  baseWeight: number;
  targetWeight: number;
  delta: number;
}

export interface DebtAction {
  active: boolean;
  priority: 'critical' | 'high' | 'normal';
  /** Tỷ lệ dòng tiền mới / vốn nhàn rỗi nên ưu tiên trả trước gốc nợ (%). */
  recommendedShare: number;
  effectiveDebtRate: number;
  headline: Tri;
  explanation: Tri;
}

export interface HumanCapitalNote {
  active: boolean;
  headline: Tri;
  explanation: Tri;
}

export type ClockRegimeId = 'neutral' | 'reflation' | 'recovery' | 'overheat' | 'stagflation' | 'fx_defense' | 'gold_fomo';

export interface RegimeDiagnosis {
  id: ClockRegimeId;
  label: Tri;
  summary: Tri;
  realRateDelta: number; // signals.rate - signals.cpi
  consistencyWarning?: Tri;
}

export interface CausalStep {
  from: Tri;
  mechanism: Tri;
  impact: Tri;
}

export interface BehavioralComparison {
  trapTitle: Tri;
  crowdAction: Tri;
  theoryAction: Tri;
  citation: string;
}

export interface ScenarioResult {
  channels: ChannelResult[];
  groups: GroupSummary[];
  topIncreases: ChannelResult[];
  topDecreases: ChannelResult[];
  debtAction: DebtAction;
  humanCapitalNote: HumanCapitalNote;
  regime: RegimeDiagnosis;
  causalChain: CausalStep[];
  behavioralChecks: BehavioralComparison[];
  activeSignalsCount: number;
}

/* ─────────────── 1. Danh mục gốc chiến lược (SAA) ─────────────── */

const BASE_SAA_BY_RISK: Record<RiskProfile, Record<ChannelId, number>> = {
  conservative: {
    dep_short: 28,
    dep_long: 18,
    bond: 16,
    etf: 10,
    eq_def: 9,
    eq_gro: 3,
    gold: 8,
    fx: 3,
    re_cf: 4,
    re_land: 0,
    comm: 1,
    crypto: 0,
  },
  balanced: {
    dep_short: 15,
    dep_long: 10,
    bond: 12,
    etf: 18,
    eq_def: 11,
    eq_gro: 10,
    gold: 10,
    fx: 3,
    re_cf: 6,
    re_land: 2,
    comm: 1.5,
    crypto: 1.5,
  },
  growth: {
    dep_short: 8,
    dep_long: 5,
    bond: 7,
    etf: 22,
    eq_def: 10,
    eq_gro: 18,
    gold: 8,
    fx: 2,
    re_cf: 8,
    re_land: 5,
    comm: 2.5,
    crypto: 4.5,
  },
};

function normalizeWeights(raw: Record<ChannelId, number>): Record<ChannelId, number> {
  const keys = SCENARIO_CHANNELS.map((c) => c.id);
  const clamped: Record<ChannelId, number> = {} as Record<ChannelId, number>;
  let sum = 0;
  for (const k of keys) {
    const v = Math.max(0, Number.isFinite(raw[k]) ? raw[k] : 0);
    clamped[k] = v;
    sum += v;
  }
  if (sum <= 0) {
    clamped.dep_short = 100;
    return clamped;
  }
  for (const k of keys) {
    clamped[k] = (clamped[k] / sum) * 100;
  }
  return clamped;
}

/**
 * Tính danh mục gốc chiến lược w_SAA (tổng = 100%) có xét kỳ hạn, quy mô vốn và quỹ khẩn cấp.
 */
export function computeStrategicWeights(profile: UserProfile): Record<ChannelId, number> {
  const w: Record<ChannelId, number> = { ...BASE_SAA_BY_RISK[profile.risk] };

  // Quy mô vốn: dưới 1 tỷ VNĐ không đủ mua BĐS trực tiếp không đòn bẩy -> chuyển phần BĐS sang ETF, trái phiếu, tiền gửi.
  if (profile.capitalTier !== 'large') {
    const rePool = w.re_cf + w.re_land;
    w.re_cf = 0;
    w.re_land = 0;
    w.etf += rePool * 0.45;
    w.bond += rePool * 0.3;
    w.dep_short += rePool * 0.25;
  }

  // Kỳ hạn vốn ngắn (< 1 năm): áp dụng Duration Matching, hạn chế tối đa tài sản biến động mạnh.
  if (profile.horizon === 'short') {
    w.dep_short += 28;
    w.dep_long = Math.min(w.dep_long, 8);
    w.bond = Math.min(w.bond, 12);
    w.etf *= 0.25;
    w.eq_def *= 0.35;
    w.eq_gro *= 0.15;
    w.re_cf = 0;
    w.re_land = 0;
    w.comm *= 0.2;
    w.crypto = 0;
  } else if (profile.horizon === 'long') {
    w.dep_short = Math.max(5, w.dep_short - 4);
    w.etf += 4;
    w.eq_gro += 3;
  }

  // Quỹ khẩn cấp thấp (< 3 tháng): bắt buộc đệm thanh khoản lớn và khóa trần kênh rủi ro cao.
  if (profile.emergency === 'low') {
    w.dep_short = Math.max(w.dep_short, 42);
    w.re_land = 0;
    w.crypto = Math.min(w.crypto, 1);
    w.comm = Math.min(w.comm, 1);
  }

  return normalizeWeights(w);
}

/* ─────────────── 2. Ma trận Độ nhạy 12 × 6 (M_{i,k}) ─────────────── */

/**
 * Độ nhạy tuyến tính cơ sở khi tín hiệu k = +1 (tăng 1 nấc).
 * Đơn vị: điểm phần trăm thô trước khi nhân hệ số khẩu vị rủi ro λ và chuẩn hóa.
 */
export const SENSITIVITY_MATRIX: Record<ChannelId, Record<SignalKey, number>> = {
  dep_short: { rate: 4.8, cpi: 1.8, fx: 1.6, gold: 0.0, equity: 2.2, credit: -1.4 },
  dep_long: { rate: -1.8, cpi: -3.2, fx: 0.0, gold: -0.6, equity: 1.8, credit: -1.0 },
  bond: { rate: -4.2, cpi: -3.8, fx: -1.2, gold: -0.8, equity: 1.6, credit: -0.2 },
  etf: { rate: -2.4, cpi: -1.2, fx: -1.4, gold: -0.4, equity: -3.6, credit: 2.2 },
  eq_def: { rate: 2.2, cpi: 0.4, fx: 0.2, gold: 0.0, equity: 1.2, credit: 0.2 },
  eq_gro: { rate: -4.2, cpi: -1.6, fx: -1.6, gold: -1.0, equity: -4.8, credit: 3.4 },
  gold: { rate: -1.6, cpi: 3.8, fx: 3.2, gold: 1.4, equity: 1.4, credit: 0.0 },
  fx: { rate: 0.8, cpi: 0.8, fx: 3.2, gold: 0.8, equity: 0.4, credit: 0.0 },
  re_cf: { rate: -2.2, cpi: 1.6, fx: -0.4, gold: 0.0, equity: 0.4, credit: 3.2 },
  re_land: { rate: -3.8, cpi: 0.2, fx: -1.0, gold: 0.0, equity: -1.0, credit: 4.2 },
  comm: { rate: -1.2, cpi: 2.8, fx: 1.2, gold: 1.4, equity: 0.4, credit: 0.8 },
  crypto: { rate: -3.4, cpi: -0.4, fx: -0.8, gold: 0.2, equity: -2.6, credit: 1.6 },
};

const TILT_LAMBDA: Record<RiskProfile, number> = {
  conservative: 0.8,
  balanced: 1.0,
  growth: 1.2,
};

function verdictOf(delta: number): ActionVerdict {
  if (delta >= 4.0) return 'strong_increase';
  if (delta >= 1.2) return 'increase';
  if (delta <= -4.0) return 'strong_decrease';
  if (delta <= -1.2) return 'decrease';
  return 'hold';
}

function diagnoseRegime(signals: SignalState, ratePhase: RatePhase): RegimeDiagnosis {
  const realRateDelta = signals.rate - signals.cpi;
  const activeCount = Object.values(signals).filter((v) => v !== 0).length;

  let consistencyWarning: Tri | undefined;
  if (signals.cpi <= -2 && signals.rate >= 2) {
    consistencyWarning = T(
      'Tổ hợp hiếm gặp: Lạm phát đang hạ nhiệt sâu nhưng lãi suất vẫn tăng mạnh (trái quy tắc Taylor thông thường, thường chỉ xảy ra khi NHTW phải bảo vệ tỷ giá khẩn cấp).',
      'Rare combination: inflation is cooling sharply while rates hike aggressively (contrary to the standard Taylor rule; usually seen only during emergency FX defense).',
      '罕见组合：通胀大幅回落却激进加息（偏离常规泰勒规则，通常仅见于紧急稳汇率时期）。',
    );
  } else if (signals.credit >= 2 && signals.rate >= 2) {
    consistencyWarning = T(
      'Tổ hợp có độ căng cao: Lãi suất tăng mạnh thường sẽ làm chậm lại tăng trưởng tín dụng BĐS trong 1–2 quý kế tiếp.',
      'Tension detected: aggressive rate hikes typically slow real-estate credit within 1–2 quarters.',
      '存在内在张力：大幅加息通常会在 1–2 个季度内压制房地产信贷扩张。',
    );
  }

  if (activeCount === 0) {
    return {
      id: 'neutral',
      label: T('Trạng thái Cân bằng (Trung lập)', 'Neutral Baseline', '中性基准状态'),
      summary: T(
        'Chưa có cú sốc vĩ mô nổi bật. Tỷ trọng bám sát Danh mục Chiến lược Gốc (SAA) theo hồ sơ tài chính cá nhân của bạn.',
        'No active macro shock. Allocation stays anchored to your Strategic Asset Allocation (SAA).',
        '当前无显著宏观冲击，配置紧贴您的个人战略基准权重（SAA）。',
      ),
      realRateDelta,
    };
  }

  // Bẫy Vàng FOMO: Vàng tăng nóng trong khi lãi suất thực dương tăng và tỷ giá không căng
  if (signals.gold >= 2 && realRateDelta >= 2 && signals.fx <= 0) {
    return {
      id: 'gold_fomo',
      label: T('Cảnh báo: Sốt Vàng lệch nền tảng (FOMO)', 'Warning: Gold FOMO vs Rising Real Rates', '警示：金价脱离基本面过热'),
      summary: T(
        'Giá vàng đang tăng dựng đứng trong khi lãi suất thực (lãi suất − lạm phát) lại tăng dương và tỷ giá ổn định. Lý thuyết Fisher & kỷ luật Markowitz khuyến nghị chốt lời tái cân bằng phần vàng vượt trần thay vì mua đuổi.',
        'Gold is surging even as real rates climb and FX stays calm. Fisher theory and rebalancing discipline advise trimming excess gold rather than chasing.',
        '实际利率走高且汇率平稳之际金价急涨；费雪方程与再平衡纪律建议逢高减仓而非追涨。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  // Áp lực tỷ giá & siết tiền tệ kiểu VN
  if (signals.fx >= 2 && signals.rate >= 1) {
    return {
      id: 'fx_defense',
      label: T('Phòng thủ Tỷ giá & Thắt chặt Tiền tệ', 'FX Defense & Monetary Tightening', '稳汇率与货币收紧期'),
      summary: T(
        'Áp lực USD/VND buộc chính sách tiền tệ thận trọng hơn (Bộ ba Bất khả thi Mundell-Fleming). Ưu tiên thanh khoản VND ngắn hạn, hạ đòn bẩy vay thả nổi, giữ đệm vàng/USD hợp lý và chọn lọc doanh nghiệp xuất khẩu thu USD.',
        'USD/VND pressure constrains domestic easing (Mundell-Fleming trilemma). Favor short VND liquidity, cut floating debt, keep measured gold/USD hedges and favor USD-earning exporters.',
        '汇率压力制约国内宽松（蒙代尔-弗莱明不可能三角）：优先短期流动性、降低浮动负债、保留适量黄金/美元对冲。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  // Đình lạm (Stagflation)
  if (signals.cpi >= 1 && (signals.rate >= 1 || signals.credit <= -1 || signals.equity <= -1)) {
    return {
      id: 'stagflation',
      label: T('Pha Đình lạm (Stagflation — Đồng hồ Đầu tư)', 'Stagflation Regime (Investment Clock)', '滞胀阶段（投资时钟）'),
      summary: T(
        'Lạm phát cao kết hợp điều kiện tài chính thắt chặt là môi trường khắc nghiệt nhất cho tài sản thời lượng dài. Ưu tiên Tiền gửi ngắn hạn bậc thang, Vàng, Bạc/Hàng hóa và trả trước nợ vay thả nổi.',
        'High inflation paired with tight financial conditions hurts long-duration assets most. Prioritize short laddered deposits, gold, commodities and debt paydown.',
        '高通胀叠加紧缩环境对长久期资产最不利：优先短期滚动存款、黄金、大宗商品与提前还债。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  // Tăng trưởng nóng (Overheat)
  if (signals.equity >= 2 || (signals.credit >= 2 && signals.cpi >= 1)) {
    return {
      id: 'overheat',
      label: T('Pha Tăng trưởng Nóng (Overheat)', 'Overheat Regime', '经济过热阶段'),
      summary: T(
        'Định giá tài sản rủi ro ở vùng cao và rủi ro lạm phát/tăng lãi suất đang tích tụ. Chủ động chốt lời từng phần cổ phiếu tăng trưởng nóng, chuyển dần về tiền gửi ngắn, cổ phiếu phòng thủ và tài sản thực.',
        'Risk-asset valuations are stretched while rate/inflation risks build. Trim overheated growth stocks toward short deposits, defensive equities and real hedges.',
        '风险资产估值高企且加息通胀风险积聚：逐步止盈高估值成长股，转向短期存款、防御股与实物对冲。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  // Khóa đỉnh / Đầu chu kỳ hạ lãi suất (Reflation)
  if (ratePhase === 'peaking' || (signals.rate <= -1 && signals.cpi <= 0 && signals.credit <= 0)) {
    return {
      id: 'reflation',
      label: T('Pha Hồi phục Đầu kỳ / Đảo chiều Lãi suất (Reflation)', 'Reflation / Rate-Pivot Regime', '通缩缓和 / 利率拐点阶段'),
      summary: T(
        'Lạm phát hạ nhiệt tạo dư địa đảo chiều hạ lãi suất. Đây là cửa sổ tối ưu để khóa Tiền gửi dài hạn (12–36T) và Quỹ Trái phiếu, đồng thời bắt đầu giải ngân dần (DCA) vào ETF và cổ phiếu chất lượng.',
        'Cooling inflation opens room for rate cuts — prime window to lock 12–36m deposits and bond funds while steadily DCA-ing into quality ETFs and equities.',
        '通胀回落打开降息空间：锁定长期存款与债券基金收益，同时分批定投优质股票 ETF。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  // Phục hồi mở rộng (Recovery / Goldilocks)
  if (signals.rate <= -1 || signals.credit >= 1 || signals.equity <= -1) {
    return {
      id: 'recovery',
      label: T('Pha Phục hồi & Mở rộng (Recovery / Goldilocks)', 'Recovery / Goldilocks Regime', '复苏扩张阶段（金发姑娘）'),
      summary: T(
        'Chi phí vốn giảm và thanh khoản cải thiện giúp mở rộng định giá P/E và phục hồi lợi nhuận doanh nghiệp. Ưu tiên Quỹ ETF, Cổ phiếu tăng trưởng/chu kỳ và BĐS dòng tiền ở thực (nếu đủ quy mô vốn).',
        'Lower borrowing costs and improving liquidity expand P/E multiples and earnings. Favor ETFs, growth/cyclical equities and cash-flowing real estate (when capital permits).',
        '融资成本下降与流动性改善推动估值与盈利修复：优先股票 ETF、成长周期股与现金流房产。',
      ),
      realRateDelta,
      consistencyWarning,
    };
  }

  return {
    id: 'reflation',
    label: T('Điều chỉnh Chiến thuật Chọn lọc', 'Selective Tactical Shift', '选择性战术调整'),
    summary: T(
      'Tín hiệu thị trường đang phân hóa. Danh mục nghiêng có kiểm soát quanh tỷ trọng gốc SAA, giữ nguyên tắc đa dạng hóa.',
      'Market signals are mixed. Weights tilt moderately around your SAA while preserving diversification.',
      '市场信号分化，组合围绕战略基准适度偏离并保持分散。',
    ),
    realRateDelta,
    consistencyWarning,
  };
}

function buildChannelReason(
  id: ChannelId,
  signals: SignalState,
  ratePhase: RatePhase,
  realRateDelta: number,
  verdict: ActionVerdict,
): Tri {
  const isGoldFomo = signals.gold >= 2 && realRateDelta >= 2 && signals.fx <= 0;

  switch (id) {
    case 'dep_short':
      if (signals.rate > 0) {
        return T(
          'Gửi bậc thang 1–6 tháng để tái tục đón mặt bằng lãi suất mới cao hơn, đồng thời giữ thanh khoản săn tài sản rẻ.',
          'Ladder 1–6m deposits to reprice upward as rates rise while keeping dry powder.',
          '采用 1–6 个月滚动定存承接更高利率，同时保留抄底流动性。',
        );
      }
      if (signals.rate < 0) {
        return T(
          'Lãi suất đang hạ: giữ quá nhiều tiền gửi ngắn sẽ chịu rủi ro tái đầu tư (đáo hạn bị giảm lãi).',
          'Rates are falling: excess short deposits face reinvestment risk at lower yields.',
          '降息周期中过多短期存款面临到期再投资利率下行风险。',
        );
      }
      return T('Giữ làm đệm thanh khoản và quỹ dự phòng linh hoạt.', 'Core liquidity buffer and flexible reserve.', '作为核心流动性缓冲与灵活备用金。');

    case 'dep_long':
      if (ratePhase === 'peaking' || (signals.rate < 0 && signals.cpi <= 0)) {
        return T(
          'Cơ hội khóa mức lãi suất cao kỳ hạn 12–36 tháng trước khi biểu lãi suất ngân hàng giảm sâu hơn.',
          'Window to lock 12–36m yields before bank deposit tables move lower.',
          '在银行存款利率进一步下调前锁定 12–36 个月较高收益。',
        );
      }
      if (signals.rate > 0 || signals.cpi > 0) {
        return T(
          'Tránh tự khóa vốn quá dài ở mức lãi cũ khi lãi suất và lạm phát vẫn còn dư địa đi lên.',
          'Avoid locking long tenors at old yields while rates and inflation are still climbing.',
          '利率与通胀仍有上行空间时，不宜过早锁定低息长期定存。',
        );
      }
      return T('Đóng góp dòng lãi ổn định trung hạn cho danh mục.', 'Provides steady medium-term interest income.', '提供稳定的中期利息现金流。');

    case 'bond':
      if (signals.rate < 0 && signals.cpi <= 0) {
        return T(
          'Hưởng lợi kép theo công thức Thời lượng (ΔP ≈ −D*·Δy): vừa ăn trái tức vừa có lãi vốn khi lợi suất hạ.',
          'Double tailwind via duration (ΔP ≈ −D*·Δy): coupons plus price appreciation as yields fall.',
          '受益于久期效应（ΔP ≈ −D*·Δy）：利率下行兼得票息与价格上涨。',
        );
      }
      if (signals.rate > 0 || signals.cpi > 0) {
        return T(
          'Trái phiếu kỳ hạn dài chịu lỗ định giá khi lợi suất tăng và bị lạm phát bào mòn sức mua thực.',
          'Long bonds suffer mark-to-market losses when yields rise and lose real value to inflation.',
          '收益率上升带来久期跌价风险，且高通胀侵蚀固定票息购买力。',
        );
      }
      return T('Giảm biến động tổng thể nhờ tương quan thấp với cổ phiếu.', 'Dampens portfolio volatility via low equity correlation.', '与股票低相关性，有助平滑组合波动。');

    case 'etf':
      if (verdict === 'decrease' || verdict === 'strong_decrease') {
        return T(
          'Lãi suất tăng, tỷ giá căng hoặc định giá nóng làm co bội số P/E — tạm giảm nhịp giải ngân và giữ đệm thanh khoản.',
          'Rising rates, FX stress or stretched multiples compress P/E — slow down buying and preserve liquidity.',
          '加息、汇率承压或估值偏高压缩市盈率——放缓买入节奏并保留流动性。',
        );
      }
      if (verdict === 'increase' || verdict === 'strong_increase') {
        return T(
          'Định giá chiết khấu cùng chi phí vốn thuận lợi là thời điểm tốt để tích sản định kỳ (DCA) quỹ chỉ số.',
          'Discounted multiples and supportive capital costs favor systematic DCA into broad equity ETFs.',
          '低估值叠加友好资金成本，利于分批定投宽基股票 ETF。',
        );
      }
      return T('Xương sống tăng trưởng dài hạn với chi phí quản lý thấp.', 'Low-cost long-term growth core.', '低成本长期增长核心配置。');

    case 'eq_def':
      if (signals.rate > 0 || signals.equity > 0) {
        return T(
          'Doanh nghiệp ít nợ, nhiều tiền mặt ròng (bảo hiểm, điện, nước) hưởng lợi từ lãi gửi cao và cổ tức tiền mặt ổn định.',
          'Net-cash, low-debt firms (insurance, utilities) earn higher interest income and pay resilient dividends.',
          '低负债高现金企业（保险、公用事业）在高利率下利息收入增厚且分红稳健。',
        );
      }
      return T('Lớp đệm cổ phần ổn định, giảm sụt giảm sâu khi thị trường biến động.', 'Defensive equity cushion that limits deep drawdowns.', '稳健权益缓冲层，有助控制回撤。');

    case 'eq_gro':
      if (verdict === 'decrease' || verdict === 'strong_decrease') {
        return T(
          'Thời lượng dòng tiền dài khiến cổ phiếu tăng trưởng/chu kỳ nhạy cảm âm mạnh khi lãi suất tăng, tín dụng siết hoặc P/E quá nóng.',
          'Long equity duration makes growth/cyclical stocks vulnerable to rising rates, tight credit or stretched P/E.',
          '现金流久期长，加息、信贷收紧或高估值下回撤压力最大。',
        );
      }
      if (verdict === 'increase' || verdict === 'strong_increase') {
        return T(
          'Lãi suất hạ và tín dụng mở rộng thúc đẩy biên lợi nhuận & mở rộng định giá nhóm chu kỳ/tăng trưởng.',
          'Lower rates and looser credit boost earnings momentum and multiples for growth/cyclicals.',
          '降息与信贷扩张推动成长及周期板块盈利与估值双击。',
        );
      }
      return T('Động lực tạo suất sinh lời vượt trội trong pha mở rộng.', 'Primary alpha driver during economic expansions.', '经济扩张期的核心超额收益来源。');

    case 'gold':
      if (isGoldFomo) {
        return T(
          'Chốt lời tái cân bằng phần vượt trần: vàng đang tăng nóng ngược chiều lãi suất thực dương cao (bẫy FOMO).',
          'Trim excess weight: gold is spiking against rising real rates (classic FOMO trap).',
          '逢高减仓再平衡：实际利率走高背景下金价急涨，防范追高回调。',
        );
      }
      if (signals.cpi > 0 || signals.fx > 0 || realRateDelta < 0) {
        return T(
          'Phòng hộ sức mua hữu hiệu khi lãi suất thực giảm/âm (Fisher) và tỷ giá USD/VND chịu áp lực.',
          'Effective purchasing-power hedge under falling/negative real rates (Fisher) and VND pressure.',
          '在负实际利率与汇率承压环境下有效对冲购买力风险。',
        );
      }
      if (signals.gold < 0 && verdict === 'increase') {
        return T(
          'Tái cân bằng ngược chu kỳ: gom lại từ tốn phần bảo hiểm danh mục khi vàng chiết khấu sâu.',
          'Contrarian rebalancing: gradually rebuild your 8–10% portfolio insurance on deep pullbacks.',
          '逆周期再平衡：金价深跌时分批补回基础避险仓位。',
        );
      }
      return T('Giữ tỷ trọng bảo hiểm đuôi 8–12%, tránh mua đuổi lúc chênh lệch nội–ngoại cao.', 'Maintain an 8–12% tail-risk hedge; avoid buying at extreme local premiums.', '维持 8–12% 尾部风险对冲，避开内外高溢价时追买。');

    case 'fx':
      if (signals.fx > 0) {
        return T(
          'Tăng lớp phòng vệ tỷ giá khi USD mạnh lên; chỉ giữ ở tỷ trọng vừa phải vì lãi suất gửi USD tại VN là 0%.',
          'Raise FX hedge while USD strengthens, kept moderate since USD deposits in Vietnam yield 0%.',
          '美元走强时适度增配对冲，但因越南美元存款利率为 0%，比例不宜过高。',
        );
      }
      return T(
        'Khi tỷ giá ổn định, giữ ngoại tệ chịu chi phí cơ hội lớn so với tiền gửi VND (Ngang giá lãi suất).',
        'When FX is flat, holding 0%-yield USD carries high opportunity cost versus VND deposits.',
        '汇率平稳时持有零息美元相对越南盾存款存在明显机会成本。',
      );

    case 're_cf':
      if (signals.credit > 0 || signals.rate < 0) {
        return T(
          'Lãi vay dễ thở và dòng tiền cho thuê giúp BĐS ở thực hồi phục thanh khoản tốt hơn đất nền.',
          'Affordable mortgages and rental cash flow help residential properties recover ahead of raw land.',
          '房贷利率友好叠加租金现金流，自住/收租房产流动性率先回暖。',
        );
      }
      if (signals.rate > 0 || signals.credit < 0) {
        return T(
          'Chi phí vay tăng và thanh khoản chậm lại; tuyệt đối không dùng đòn bẩy quá sức cho BĐS.',
          'Higher loan costs slow transactions; strictly avoid over-leveraged property purchases.',
          '借贷成本上升且成交放缓，严禁高杠杆购置房产。',
        );
      }
      return T('Tài sản thực tạo dòng tiền thuê dài hạn cho nhà đầu tư vốn lớn.', 'Long-term inflation-linked rental asset for larger capital tiers.', '适合大资金投资者的长期抗通胀收租资产。');

    case 're_land':
      if (signals.credit > 0 && signals.rate <= 0) {
        return T(
          'Hưởng lợi từ sóng tín dụng và đầu tư công, nhưng chỉ nên tham gia bằng vốn tự có dài hạn.',
          'Benefits from credit easing and infrastructure spending, strictly with patient unlevered equity.',
          '受益于信贷宽松与基建推进，但仅限长期自有资金参与。',
        );
      }
      return T(
        'Không có dòng tiền thuê và thanh khoản rất dễ đóng băng khi lãi suất tăng hoặc siết tín dụng.',
        'Zero rental income and severe illiquidity risk whenever rates rise or credit tightens.',
        '无租金现金流，加息或收紧信贷时极易陷入流动性冻结。',
      );

    case 'comm':
      if (signals.cpi > 0 || signals.gold > 0) {
        return T(
          'Bạc và hàng hóa phản ứng mạnh với lạm phát chi phí đẩy; giữ tỷ trọng nhỏ vì biên độ dao động lớn hơn vàng.',
          'Silver and commodities respond strongly to cost-push inflation; keep position small due to higher volatility.',
          '白银与大宗商品对成本推动通胀弹性大，但波动高于黄金，须控仓。',
        );
      }
      return T('Kênh đa dạng hóa bổ trợ, cần kiểm soát chặt rủi ro biến động.', 'Satellite diversifier; keep volatility tightly bounded.', '辅助分散渠道，严格控制波动风险。');

    case 'crypto':
      if (signals.rate < 0 && signals.equity <= 0) {
        return T(
          'Thanh khoản toàn cầu nới lỏng là động lực chính của Bitcoin/ETH; vẫn phải giữ trong trần vốn rủi ro.',
          'Global liquidity easing drives Bitcoin/ETH rallies; still strictly respect your risk-capital ceiling.',
          '全球流动性宽松是加密资产核心驱动，仍须严守风险资金上限。',
        );
      }
      return T(
        'Độ nhạy âm rất cao khi lãi suất tăng hoặc thị trường rút thanh khoản; giảm tỷ trọng để bảo toàn vốn.',
        'High negative beta during rate hikes and liquidity drains; trim exposure to protect capital.',
        '加息与流动性收紧期回撤极大，应减仓保护本金。',
      );
  }
}

/* ─────────────── 3. Động cơ chính computeScenarioResult ─────────────── */

export function computeScenarioResult(
  profile: UserProfile,
  signals: SignalState,
  ratePhase: RatePhase = 'rising',
): ScenarioResult {
  const base = computeStrategicWeights(profile);
  const lambda = TILT_LAMBDA[profile.risk];
  const realRateDelta = signals.rate - signals.cpi;
  const activeSignalsCount = Object.values(signals).filter((v) => v !== 0).length;

  const isGoldFomo = signals.gold >= 2 && realRateDelta >= 2 && signals.fx <= 0;

  // Tính xung lực chiến thuật cho từng kênh (tuyến tính + phi tuyến ψ)
  const rawTarget: Record<ChannelId, number> = {} as Record<ChannelId, number>;
  const lockedNotes: Partial<Record<ChannelId, Tri>> = {};

  for (const ch of SCENARIO_CHANNELS) {
    const id = ch.id;
    const sens = SENSITIVITY_MATRIX[id];
    let impulse =
      signals.rate * sens.rate +
      signals.cpi * sens.cpi +
      signals.fx * sens.fx +
      signals.gold * sens.gold +
      signals.equity * sens.equity +
      signals.credit * sens.credit;

    // Quy tắc phi tuyến 1: Vàng × Lãi suất thực (chặn bẫy mua đuổi FOMO)
    if (id === 'gold') {
      if (isGoldFomo) {
        impulse = -5.5; // Ép giảm / tái cân bằng chốt lời
      } else if (signals.gold <= -2 && realRateDelta <= 0) {
        // Vàng giảm sâu trong khi lãi suất thực không tăng mạnh -> tái cân bằng gom nhẹ lại lớp bảo hiểm
        impulse += 2.2;
      }
    }

    // Quy tắc phi tuyến 2: Hai pha của Tiền gửi dài hạn & Trái phiếu khi Lãi suất đạt đỉnh sắp giảm
    if (ratePhase === 'peaking') {
      if (id === 'dep_long') impulse += 6.5;
      if (id === 'bond') impulse += 4.5;
      if (id === 'dep_short') impulse -= 3.5;
    }

    // Quy tắc phi tuyến 3: Nếu lãi suất đang giảm mạnh -> tiền gửi dài hạn vẫn hấp dẫn ở nhịp đầu
    if (ratePhase === 'falling' && signals.rate <= -1 && id === 'dep_long') {
      impulse += 2.5;
    }

    let candidate = base[id] + lambda * impulse;

    // Giới hạn biên an toàn (Bounded Black-Litterman tilt)
    const maxTilt = profile.risk === 'conservative' ? 12 : profile.risk === 'balanced' ? 16 : 20;
    candidate = Math.max(base[id] - maxTilt, Math.min(base[id] + maxTilt, candidate));

    // Áp dụng bộ lọc an toàn cá nhân (Personal Gatekeeper)
    if (ch.needsLargeCapital && profile.capitalTier !== 'large') {
      candidate = 0;
      lockedNotes[id] = T(
        'Khóa 0% do vốn dưới 1 tỷ VNĐ (tránh vay đòn bẩy quá sức mua BĐS trực tiếp).',
        'Capped at 0% for capital under 1B VND (avoids over-leveraged property purchases).',
        '因本金低于 10 亿越南盾锁定为 0%（避免高杠杆买房）。',
      );
    }

    if (profile.horizon === 'short') {
      if (id === 're_cf' || id === 're_land' || id === 'crypto') {
        candidate = 0;
        lockedNotes[id] = T(
          'Khóa 0% do kỳ hạn vốn ngắn (<1 năm — nguyên tắc khớp thời lượng).',
          'Capped at 0% for a <1-year horizon (duration matching).',
          '因投资期限短于 1 年锁定为 0%（久期匹配原则）。',
        );
      } else if (id === 'eq_gro' || id === 'comm') {
        candidate = Math.min(candidate, 3);
      }
    }

    if (profile.emergency === 'low') {
      if (id === 'dep_short') {
        candidate = Math.max(candidate, 40);
        lockedNotes[id] = T(
          'Giữ sàn ≥ 40% thanh khoản vì quỹ khẩn cấp hiện dưới 3 tháng chi tiêu.',
          'Floor ≥ 40% in short liquidity because emergency fund is under 3 months.',
          '因应急基金不足 3 个月支出，短期流动性下限锁定 ≥ 40%。',
        );
      }
      if (id === 'crypto' || id === 'comm' || id === 're_land') {
        candidate = Math.min(candidate, 1.5);
      }
    }

    // Chặn trần an toàn tuyệt đối cho kênh biến động cực cao
    if (id === 'crypto') {
      const cap = profile.risk === 'conservative' ? 2 : profile.risk === 'balanced' ? 6 : 12;
      candidate = Math.min(candidate, cap);
    }
    if (id === 'comm') {
      const cap = profile.risk === 'conservative' ? 3 : profile.risk === 'balanced' ? 6 : 10;
      candidate = Math.min(candidate, cap);
    }
    if (id === 'gold') {
      candidate = Math.min(candidate, 25); // Không bao giờ all-in vàng quá 25%
    }

    rawTarget[id] = Math.max(0, candidate);
  }

  const target = normalizeWeights(rawTarget);

  // Xây dựng kết quả từng kênh (làm tròn 1 chữ số thập phân và chỉnh phần dư nhỏ về dep_short để tổng = 100.0)
  const channels: ChannelResult[] = SCENARIO_CHANNELS.map((ch) => {
    const b = Math.round(base[ch.id] * 10) / 10;
    const t = Math.round(target[ch.id] * 10) / 10;
    const delta = Math.round((t - b) * 10) / 10;
    const verdict = verdictOf(delta);
    return {
      id: ch.id,
      group: ch.group,
      baseWeight: b,
      targetWeight: t,
      delta,
      verdict,
      reason: buildChannelReason(ch.id, signals, ratePhase, realRateDelta, verdict),
      lockedByProfile: lockedNotes[ch.id],
    };
  });

  // Hiệu chỉnh sai số làm tròn (< 0.5%) vào kênh có tỷ trọng lớn nhất để tổng targetWeight chính xác 100.0%
  const targetSum = channels.reduce((s, c) => s + c.targetWeight, 0);
  const diff = Math.round((100 - targetSum) * 10) / 10;
  if (Math.abs(diff) > 0) {
    const largest = channels.reduce((m, c) => (c.targetWeight > m.targetWeight ? c : m), channels[0]);
    largest.targetWeight = Math.round((largest.targetWeight + diff) * 10) / 10;
    largest.delta = Math.round((largest.targetWeight - largest.baseWeight) * 10) / 10;
    largest.verdict = verdictOf(largest.delta);
  }

  const groups: GroupSummary[] = CHANNEL_GROUPS.map((g) => {
    const items = channels.filter((c) => c.group === g.id);
    const b = Math.round(items.reduce((s, c) => s + c.baseWeight, 0) * 10) / 10;
    const t = Math.round(items.reduce((s, c) => s + c.targetWeight, 0) * 10) / 10;
    return { id: g.id, baseWeight: b, targetWeight: t, delta: Math.round((t - b) * 10) / 10 };
  });

  const topIncreases = [...channels]
    .filter((c) => c.delta >= 1.0)
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 4);

  const topDecreases = [...channels]
    .filter((c) => c.delta <= -1.0)
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 4);

  // Hành động #0: Trả trước gốc nợ vay thả nổi
  const effectiveDebtRate = Math.max(5, Math.round((profile.debtRate + signals.rate * 1.25) * 10) / 10);
  let debtAction: DebtAction;
  if (profile.debtLevel === 'none') {
    debtAction = {
      active: false,
      priority: 'normal',
      recommendedShare: 0,
      effectiveDebtRate,
      headline: T('Không có áp lực nợ vay thả nổi', 'No floating-rate debt pressure', '无浮动利率债务压力'),
      explanation: T(
        'Bạn không chịu rủi ro tăng lãi vay thả nổi, nên 100% dòng tiền nhàn rỗi có thể phân bổ trực tiếp vào 12 kênh đầu tư.',
        'With no floating debt, 100% of your investable cash can flow into the 12 investment channels.',
        '无浮动贷款压力，100% 可投资资金可直接配置于 12 类渠道。',
      ),
    };
  } else {
    const isCritical = (profile.debtLevel === 'high' && signals.rate >= 1) || effectiveDebtRate >= 11.5;
    const isHigh = signals.rate > 0 || effectiveDebtRate >= 9.5 || profile.debtLevel === 'high';
    const recommendedShare = isCritical ? 45 : isHigh ? 25 : 10;
    debtAction = {
      active: true,
      priority: isCritical ? 'critical' : isHigh ? 'high' : 'normal',
      recommendedShare,
      effectiveDebtRate,
      headline: isCritical
        ? T(
            `Ưu tiên #1: Dành ~${recommendedShare}% dòng tiền nhàn rỗi trả trước gốc nợ vay (~${effectiveDebtRate}%/năm)`,
            `Priority #1: Direct ~${recommendedShare}% of spare cash to prepay floating debt (~${effectiveDebtRate}%/yr)`,
            `首要任务：将约 ${recommendedShare}% 闲置资金用于提前偿还浮动债务（约 ${effectiveDebtRate}%/年）`,
          )
        : T(
            `Cân nhắc trích ~${recommendedShare}% dòng tiền hạ dần gốc nợ vay (~${effectiveDebtRate}%/năm)`,
            `Consider directing ~${recommendedShare}% of cash flow to trim debt (~${effectiveDebtRate}%/yr)`,
            `建议将约 ${recommendedShare}% 现金流用于逐步压降本金（约 ${effectiveDebtRate}%/年）`,
          ),
      explanation: T(
        `Theo nguyên lý tương đương chắc chắn, trả trước gốc khoản vay lãi ${effectiveDebtRate}%/năm tương đương một khoản đầu tư chắc chắn lời ${effectiveDebtRate}% sau thuế với rủi ro bằng 0 (trừ phí phạt trả trước hạn nếu có).`,
        `By certainty-equivalent arbitrage, prepaying a ${effectiveDebtRate}% loan equals a guaranteed ${effectiveDebtRate}% after-tax, zero-risk return (net of any prepayment fee).`,
        `按确定性等价原理，提前偿还 ${effectiveDebtRate}% 的贷款等同于零风险、税后 ${effectiveDebtRate}% 的确定收益（扣除可能的提前还款违约金）。`,
      ),
    };
  }

  // Hành động bổ trợ: Vốn con người & Kinh doanh cá nhân nhỏ
  const humanCapitalNote: HumanCapitalNote = {
    active: profile.capitalTier === 'small',
    headline: T(
      'Đòn bẩy lớn nhất với vốn dưới 100 triệu: Đầu tư Vốn con người & Nguồn thu chính',
      'Biggest lever under 100M VND: Human Capital & Primary Income',
      '本金低于 1 亿越南盾时的最大杠杆：人力资本与主业收入',
    ),
    explanation: T(
      'Theo mô hình Bodie–Merton–Samuelson (1992), khi tài sản tài chính còn nhỏ so với thu nhập năm, chênh lệch 3–5% lợi suất danh mục chỉ tương đương vài triệu/năm, trong khi nâng cấp kỹ năng nghề nghiệp hoặc kinh doanh cá nhân ít đòn bẩy có thể tăng dòng tiền tiết kiệm lên gấp đôi.',
      'Under Bodie–Merton–Samuelson (1992), when financial capital is small relative to annual income, optimizing portfolio return by 3–5% adds little compared to upgrading skills or a low-leverage side business.',
      '根据 Bodie–Merton–Samuelson（1992）模型，当金融资产相对年收入较小时，提升技能或开展低杠杆副业带来的储蓄增量远超组合微调。',
    ),
  };

  const regime = diagnoseRegime(signals, ratePhase);
  const causalChain = buildCausalChain(signals, ratePhase, realRateDelta, isGoldFomo);
  const behavioralChecks = buildBehavioralChecks(signals, isGoldFomo, profile);

  return {
    channels,
    groups,
    topIncreases,
    topDecreases,
    debtAction,
    humanCapitalNote,
    regime,
    causalChain,
    behavioralChecks,
    activeSignalsCount,
  };
}

function buildCausalChain(
  signals: SignalState,
  ratePhase: RatePhase,
  realRateDelta: number,
  isGoldFomo: boolean,
): CausalStep[] {
  const steps: CausalStep[] = [];

  if (signals.rate > 0) {
    steps.push({
      from: T('Lãi suất điều hành & huy động TĂNG', 'Policy & deposit rates RISE', '政策与存款利率上升'),
      mechanism: T(
        'Lãi suất chiết khấu (k = r_f + ERP) và lãi vay thả nổi cùng tăng → Thời lượng (Duration) ép giá trái phiếu dài & cổ phiếu P/E cao giảm.',
        'Discount rate (k = r_f + ERP) and floating loan rates climb → Duration compresses long bonds and high-P/E equities.',
        '贴现率与浮动贷款利率同步上行 → 久期效应压低长债与高估值股票价格。',
      ),
      impact: T(
        'Ưu tiên Trả nợ thả nổi + Tiền gửi ngắn bậc thang (1–6T) + CP phòng thủ nhiều tiền mặt; giảm Trái phiếu dài, Đất nền & Crypto.',
        'Favor debt paydown + short laddered deposits + net-cash defensive stocks; trim long bonds, land and crypto.',
        '优先还债 + 短期滚动存款 + 净现金防御股；减配长债、土地与加密资产。',
      ),
    });
  } else if (signals.rate < 0 || ratePhase === 'peaking') {
    steps.push({
      from:
        ratePhase === 'peaking'
          ? T('Lãi suất ĐẠT ĐỈNH và chuẩn bị hạ', 'Interest rates PEAK and pivot lower', '利率见顶并准备转向降息')
          : T('Lãi suất điều hành & huy động GIẢM', 'Policy & deposit rates FALL', '政策与存款利率下行'),
      mechanism: T(
        'Chi phí vốn giảm làm mở rộng bội số P/E và tạo lãi vốn cho trái phiếu (ΔP ≈ −D*·Δy > 0), đồng thời tăng rủi ro tái đầu tư cho tiền gửi ngắn.',
        'Cheaper capital expands P/E multiples and lifts bond prices (ΔP ≈ −D*·Δy > 0) while raising reinvestment risk on short deposits.',
        '资金成本下降推动估值扩张与债券资本利得，同时加大短期存款的再投资风险。',
      ),
      impact: T(
        'Khóa Tiền gửi dài hạn (12–36T) & Quỹ Trái phiếu sớm; tăng dần ETF, CP tăng trưởng/chu kỳ và BĐS dòng tiền.',
        'Lock 12–36m deposits and bond funds early; scale into ETFs, growth/cyclicals and rental real estate.',
        '提前锁定长期存款与债券基金；逐步增配股票 ETF、成长周期股与收租房产。',
      ),
    });
  }

  if (signals.cpi > 0) {
    steps.push({
      from: T('Lạm phát (CPI) TĂNG CAO', 'Inflation (CPI) SURGES', '通胀（CPI）走高'),
      mechanism: T(
        'Lãi suất thực (r_real ≈ i − π) bị kéo giảm, xói mòn sức mua của tiền mặt nhàn rỗi và trái phiếu lãi suất cố định.',
        'Real rates (r_real ≈ i − π) compress, eroding idle cash and fixed-coupon bonds.',
        '实际利率（r_real ≈ i − π）被压缩，侵蚀闲置现金与固定票息债券购买力。',
      ),
      impact: T(
        'Tăng tài sản thực phòng hộ (Vàng, Bạc/Hàng hóa, BĐS có dòng tiền thuê) và gửi ngắn cuốn chiếu chờ lãi suất nhích theo CPI.',
        'Boost real hedges (gold, silver/commodities, rental property) and roll short deposits to reprice with CPI.',
        '增配实物对冲资产（黄金、白银商品、收租房产）并滚动短存应对加息。',
      ),
    });
  } else if (signals.cpi < 0) {
    steps.push({
      from: T('Lạm phát HẠ NHIỆT ổn định', 'Inflation COOLS steadily', '通胀平稳回落'),
      mechanism: T(
        'Sức mua hộ gia đình cải thiện và NHTW có dư địa duy trì lãi suất thuận lợi cho tăng trưởng.',
        'Household purchasing power recovers and central banks gain room to support growth.',
        '居民购买力改善，央行具备支持增长的政策空间。',
      ),
      impact: T(
        'Giảm nhu cầu tích trữ quá mức tài sản phòng lạm phát; ưu tiên Quỹ Trái phiếu và Cổ phiếu/ETF.',
        'Less need for heavy inflation hedges; favor bond funds and broad equities/ETFs.',
        '降低过度抗通胀资产配置，优先债券基金与股票 ETF。',
      ),
    });
  }

  if (signals.fx > 0) {
    steps.push({
      from: T('Tỷ giá USD/VND CĂNG THẲNG', 'USD/VND under PRESSURE', '美元/越南盾汇率承压'),
      mechanism: T(
        'Theo Bộ ba Bất khả thi (Mundell-Fleming), áp lực tỷ giá hạn chế dư địa nới lỏng tiền tệ nội địa và kích hoạt khối ngoại bán ròng.',
        'Under the Mundell-Fleming trilemma, FX stress limits domestic easing and spurs foreign equity outflows.',
        '在蒙代尔-弗莱明不可能三角下，汇率压力制约国内宽松并引发外资流出。',
      ),
      impact: T(
        'Tăng lớp phòng vệ Vàng & Ngoại tệ vừa phải; trong cổ phiếu tránh doanh nghiệp vay nợ USD lớn và ưu tiên nhóm xuất khẩu thu USD.',
        'Add measured gold & USD hedges; within equities avoid heavy USD borrowers and favor USD-earning exporters.',
        '适量增配黄金与外币对冲；股票中回避美元高负债企业，侧重美元收入出口股。',
      ),
    });
  }

  if (signals.gold !== 0) {
    if (isGoldFomo) {
      steps.push({
        from: T('Vàng TĂNG NÓNG ngược chiều lãi suất thực', 'Gold SPIKES against rising real rates', '金价逆实际利率走高而急涨'),
        mechanism: T(
          `Lãi suất thực đang tăng (Δr_real = +${realRateDelta}) làm tăng chi phí cơ hội giữ tài sản không sinh dòng tiền (Fisher / Erb & Harvey).`,
          `Rising real rates (Δr_real = +${realRateDelta}) lift the opportunity cost of zero-yield gold (Fisher / Erb & Harvey).`,
          `实际利率上升（Δr_real = +${realRateDelta}）抬高无息黄金的持有机会成本。`,
        ),
        impact: T(
          'Không mua đuổi FOMO; tái cân bằng chốt lời từng phần vàng vượt trần sang Tiền gửi / Trái phiếu.',
          'Resist FOMO; rebalance excess gold gains into high-yielding deposits or bonds.',
          '拒绝追涨，将超配黄金逢高再平衡至高息存款或债券。',
        ),
      });
    } else if (signals.gold > 0) {
      steps.push({
        from: T('Vàng TĂNG kèm nền tảng vĩ mô hỗ trợ', 'Gold RISES with macro tailwinds', '宏观基本面支撑黄金上涨'),
        mechanism: T(
          'Lãi suất thực thấp/âm hoặc bất ổn địa chính trị khiến dòng tiền tìm tài sản không rủi ro đối tác.',
          'Low/negative real rates or geopolitical stress drive demand for zero-counterparty-risk assets.',
          '低/负实际利率或地缘风险推动资金配置无交易对手风险资产。',
        ),
        impact: T(
          'Duy trì tỷ trọng Vàng phòng hộ 10–18% (mua chia nhỏ, tránh mua khi chênh lệch nội–ngoại quá rộng).',
          'Hold a 10–18% gold hedge (scale in gradually; avoid buying at extreme domestic premiums).',
          '维持 10–18% 黄金对冲仓位，分批买入并回避过高内外溢价。',
        ),
      });
    } else {
      steps.push({
        from: T('Vàng GIẢM SÂU khi khẩu vị rủi ro hồi phục', 'Gold FALLS as risk appetite returns', '风险偏好回升致金价下跌'),
        mechanism: T(
          'Dòng tiền rời tài sản trú ẩn để tìm suất sinh lời sản xuất kinh doanh cao hơn.',
          'Capital rotates out of safe havens toward productive growth assets.',
          '资金离开避险港湾流向生产性增长资产。',
        ),
        impact: T(
          'Ưu tiên Cổ phiếu/ETF; nếu tỷ trọng vàng tụt dưới ngưỡng bảo hiểm dài hạn, tích lũy lại từ tốn thay vì bán tháo ở đáy.',
          'Favor equities/ETFs; if gold falls below your long-term insurance floor, rebuild gradually rather than panic-selling.',
          '优先股票/ETF；若黄金跌破长期底仓，宜逐步补回而非底部割肉。',
        ),
      });
    }
  }

  if (signals.equity !== 0 || signals.credit !== 0) {
    steps.push({
      from:
        signals.equity > 0
          ? T('Định giá Chứng khoán HƯNG PHẤN (P/E cao)', 'Equity valuations STRETCHED', '股市估值狂热偏高')
          : signals.equity < 0
            ? T('Chứng khoán HOẢNG LOẠN (Định giá rẻ)', 'Equities in PANIC (Deep Value)', '股市恐慌低估')
            : signals.credit > 0
              ? T('Tín dụng BĐS & Đầu tư công NỚI LỎNG', 'Credit & infrastructure EASING', '信贷与基建宽松')
              : T('Tín dụng BĐS THẮT CHẶT', 'Real estate credit TIGHTENING', '地产信贷收紧'),
      mechanism: T(
        'Biên an toàn định giá và thanh khoản tín dụng quyết định tỷ lệ lời/lỗ bất đối xứng trong 12–24 tháng tới.',
        'Valuation margin of safety and credit liquidity govern asymmetric 12–24 month risk/reward.',
        '估值安全边际与信贷流动性决定未来 12–24 个月的风险收益比。',
      ),
      impact:
        signals.equity > 0 || signals.credit < 0
          ? T(
              'Nâng tỷ trọng phòng thủ (Tiền gửi ngắn, CP cổ tức), hạ đòn bẩy margin và tránh đất nền thanh khoản kém.',
              'Build defensive cash/dividend buffers, cut margin and avoid illiquid speculative land.',
              '提高现金与高息股防御仓位，降杠杆并回避低流动性土地。',
            )
          : T(
              'Giải ngân định kỳ (DCA) vào ETF, CP tăng trưởng và BĐS ở thực có dòng tiền thay vì chờ tin tốt mới mua.',
              'Scale in via DCA into ETFs, growth stocks and cash-flowing real estate instead of waiting for euphoria.',
              '通过定投布局 ETF、成长股与收租房产，避免等到情绪狂热才入场。',
            ),
    });
  }

  if (steps.length === 0) {
    steps.push({
      from: T('Môi trường Vĩ mô Ổn định', 'Stable Macro Environment', '宏观环境平稳'),
      mechanism: T(
        'Không có cú sốc đơn hướng nào đủ mạnh để phá vỡ cân bằng dài hạn của danh mục.',
        'No directional shock is strong enough to override your long-term strategic mix.',
        '无足以打破长期均衡的单一方向宏观冲击。',
      ),
      impact: T(
        'Duy trì kỷ luật tích sản định kỳ (DCA) và tái cân bằng 6–12 tháng/lần theo đúng danh mục gốc SAA.',
        'Stick to regular DCA and rebalance every 6–12 months back to your SAA.',
        '坚持定期定投，每 6–12 个月按战略基准再平衡。',
      ),
    });
  }

  return steps;
}

function buildBehavioralChecks(
  signals: SignalState,
  isGoldFomo: boolean,
  profile: UserProfile,
): BehavioralComparison[] {
  const checks: BehavioralComparison[] = [];

  if (isGoldFomo || signals.gold >= 2) {
    checks.push({
      trapTitle: T('Bẫy FOMO Đuổi đỉnh Vàng (Recency Bias)', 'Gold Peak-Chasing Trap (Recency Bias)', '黄金追高陷阱（近因偏差）'),
      crowdAction: T(
        'Thấy vàng tăng 30–50% và báo chí đưa tin lập đỉnh mới vội rút hết tiền gửi lao vào mua ở lúc chênh lệch nội–ngoại cao nhất.',
        'Sees headlines of record gold prices, breaks deposits and buys all-in at peak local premiums.',
        '看到金价创新高新闻便急于取出存款在高溢价时全仓追买。',
      ),
      theoryAction: T(
        'Kiểm tra lãi suất thực (Fisher) và trần tỷ trọng tối đa 15–25%. Nếu vàng đã tăng vượt trần, chốt lời từng phần để tái cân bằng thay vì mua đuổi.',
        'Check real rates (Fisher) and keep gold capped at 15–25%. If a rally pushes gold above target, rebalance gains rather than chasing.',
        '核查实际利率并严守 15–25% 上限；超配部分应逢高再平衡而非追涨。',
      ),
      citation: 'Kahneman & Tversky (1979) · Erb & Harvey (2013)',
    });
  }

  if (signals.rate > 0) {
    checks.push({
      trapTitle: T('Bẫy Neo giá & Cố gồng Nợ Thả nổi (Anchoring)', 'Floating-Debt Anchoring Trap', '浮动债务锚定陷阱'),
      crowdAction: T(
        'Giữ tiền mặt đi tìm kênh đầu tư "lời 15%/năm" để bù lãi vay thả nổi đang tăng, hoặc tự khóa sổ tiết kiệm 24 tháng ngay khi lãi mới nhích lên.',
        'Chases risky "15% return" bets to outrun rising mortgage rates, or locks 24m deposits too early in a hike cycle.',
        '盲目追逐高风险“15% 收益”覆盖房贷涨幅，或在加息初期过早锁定 24 个月低息定存。',
      ),
      theoryAction: T(
        'Ưu tiên trả trước gốc nợ vay thả nổi (lợi suất chắc chắn = lãi vay, σ = 0) và gửi tiền kỳ hạn ngắn bậc thang (1–6T) để đón lãi mới.',
        'Prepay floating debt first (risk-free certainty return = loan rate) and ladder 1–6m deposits to capture higher repricing.',
        '优先提前还本（零风险确定收益=贷款利率），并以 1–6 个月滚动定存承接加息。',
      ),
      citation: 'Macaulay (1938) · Household Debt Arbitrage',
    });
  }

  if (signals.equity <= -1 || signals.rate < 0) {
    checks.push({
      trapTitle: T('Bẫy Sợ Mất mát ở Đáy Chu kỳ (Loss Aversion)', 'Cycle-Bottom Loss Aversion', '周期底部损失厌恶陷阱'),
      crowdAction: T(
        'Bán tháo sạch cổ phiếu / chứng chỉ quỹ khi thị trường chiết khấu sâu và chỉ dám quay lại mua khi lãi suất đã giảm xong và giá tăng lại 40%.',
        'Panic-sells equities at deep discounts and only returns after rates finish falling and prices are up 40%.',
        '在深度低估时恐慌割肉，直到降息尾声、大涨 40% 后才重新入场。',
      ),
      theoryAction: T(
        'Chia nhỏ vốn giải ngân định kỳ (DCA) vào ETF và cổ phiếu chất lượng khi định giá rẻ & lãi suất bắt đầu đảo chiều.',
        'Deploy capital via disciplined DCA into ETFs and quality equities while valuations are discounted and rates pivot.',
        '在低估值与利率拐点期坚持分批定投宽基 ETF 与优质股票。',
      ),
      citation: 'Kahneman & Tversky (1979) · Markowitz (1952)',
    });
  }

  if (profile.emergency === 'low') {
    checks.push({
      trapTitle: T('Bẫy Thanh khoản khi Thiếu Quỹ Khẩn cấp', 'Illiquidity Trap without Emergency Fund', '缺少应急基金的流动性陷阱'),
      crowdAction: T(
        'Dồn hết tiền vào cổ phiếu, crypto hoặc đất nền; đến khi mất thu nhập đúng lúc thị trường xuống buộc phải bán cắt lỗ đúng đáy.',
        'Puts all cash into stocks, crypto or land — then gets forced to sell at the bottom during an income shock.',
        '把全部资金投入股票、加密或土地，遇到收入中断被迫在市场最低点割肉。',
      ),
      theoryAction: T(
        'Xây xong đệm 3–6 tháng chi tiêu trong tiền gửi linh hoạt / MMF trước khi nâng tỷ trọng tài sản biến động mạnh.',
        'Build a 3–6 month liquid buffer in deposits/MMF before scaling into volatile assets.',
        '先在活期/短存或货基中建足 3–6 个月应急垫，再提升高波动资产仓位。',
      ),
      citation: 'Bodie, Merton & Samuelson (1992)',
    });
  }

  if (checks.length === 0) {
    checks.push({
      trapTitle: T('Bẫy "Tất tay" theo Tin tức (Overconfidence)', 'Headline All-In Trap (Overconfidence)', '随新闻全仓押注（过度自信）'),
      crowdAction: T(
        'Nghe một dự báo vĩ mô rồi chuyển toàn bộ 100% tài sản sang một kênh duy nhất.',
        'Hears one macro forecast and moves 100% of wealth into a single asset class.',
        '听信单一宏观预测便将 100% 资产押注单一渠道。',
      ),
      theoryAction: T(
        'Áp dụng kỷ luật Black-Litterman: luôn giữ lõi đa dạng hóa (SAA) và chỉ nghiêng tỷ trọng chiến thuật (TAA) trong biên an toàn.',
        'Apply Black-Litterman discipline: keep a diversified SAA core and apply bounded tactical tilts.',
        '遵循 Black-Litterman 纪律：保持分散战略核心，仅在安全边界内做战术偏离。',
      ),
      citation: 'Black & Litterman (1992) · Odean (1998)',
    });
  }

  return checks.slice(0, 3);
}
