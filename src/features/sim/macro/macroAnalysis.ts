/**
 * Ghép dữ liệu (macroData) với mô hình (macroModels) thành một "bản phân tích" dùng chung cho 7 bài:
 * ma trận lợi suất theo kỳ, μ, Σ, tương quan, thống kê từng tài sản và lãi suất phi rủi ro.
 */
import { ASSET_KEYS, returnsMatrix, sliceLevels, type AssetLevels, type MacroAssetKey } from './macroData.ts';
import { assetStats, column, correlationMatrix, covarianceMatrix, meanVector, type AssetStats } from './macroModels.ts';

export interface MacroAnalysis {
  levels: AssetLevels;
  labels: string[];
  /** Lợi suất theo kỳ: hàng = kỳ (labels[1..]), cột = ASSET_KEYS. */
  R: number[][];
  ppy: number;
  mu: number[];
  cov: number[][];
  corr: number[][];
  stats: Record<MacroAssetKey, AssetStats>;
  /** Lãi suất phi rủi ro năm = lợi suất kép của tiết kiệm 12 tháng trong cùng giai đoạn. */
  rfAnn: number;
  years: number;
}

export function analyse(full: AssetLevels, windowYears: number): MacroAnalysis {
  const levels = sliceLevels(full, windowYears);
  const R = returnsMatrix(levels);
  const ppy = levels.ppy;
  const stats = Object.fromEntries(ASSET_KEYS.map((k, j) => [k, assetStats(column(R, j), ppy)])) as Record<MacroAssetKey, AssetStats>;
  const cov = covarianceMatrix(R);
  return {
    levels,
    labels: levels.labels,
    R,
    ppy,
    mu: meanVector(R),
    cov,
    corr: correlationMatrix(cov),
    stats,
    rfAnn: stats.dep.cagr,
    years: R.length / ppy,
  };
}

/** Các khung thời gian hợp lý cho từng loại dữ liệu. */
export function windowOptions(levels: AssetLevels): number[] {
  const maxYears = (levels.labels.length - 1) / levels.ppy;
  if (levels.ppy === 1) return [5, 10, 0].filter((y) => y === 0 || y < maxYears);
  return [3, 5, 10, 0].filter((y) => y === 0 || y < maxYears);
}

/**
 * Lợi suất kỳ vọng "thận trọng" theo kỳ: dùng lợi suất kép (CAGR) thay cho bình quân số học
 * và giới hạn tối đa capAnn mỗi năm, để một tài sản tăng nóng trong quá khứ không chiếm trọn danh mục tối ưu.
 */
export function conservativeMu(a: MacroAnalysis, capAnn = 0.15): number[] {
  return ASSET_KEYS.map((k) => Math.min(capAnn, a.stats[k].cagr) / a.ppy);
}
