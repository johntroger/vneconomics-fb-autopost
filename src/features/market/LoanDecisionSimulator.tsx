import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import type { BankRateItem } from './marketFeedService.ts';
import {
  estimateMaxSafeLoan,
  simulateLoanSchedule,
  type RepaymentMethod,
} from './loanDecisionEngine.ts';
import { tx } from '../../core/i18n/i18nService.ts';

function formatVndValue(val: number, _isEn: boolean): string {
  if (!Number.isFinite(val)) return tx({ vi: "0 ₫", en: "0 VND", zh: "0 越南盾" });
  return `${Math.round(val).toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }))} ${tx({ vi: "₫", en: "VND", zh: "CNY" })}`;
}

function formatCompactVnd(val: number, isEn: boolean): string {
  if (!Number.isFinite(val) || val <= 0) return tx({ vi: "0 ₫", en: "0 VND", zh: "0 越南盾" });
  if (val >= 1_000_000_000) {
    return `${(val / 1_000_000_000).toFixed(2)} ${tx({ vi: "tỷ ₫", en: "B VND", zh: "十亿越南盾" })}`;
  }
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(1)} ${tx({ vi: "tr ₫", en: "M VND", zh: "百万越南盾" })}`;
  }
  return formatVndValue(val, isEn);
}

interface LoanDecisionSimulatorProps {
  banks: BankRateItem[];
  rateChannel: 'counter' | 'online';
  selectedBankName: string;
  onSelectBankName: (bankName: string) => void;
  isEn: boolean;
}

export const LoanDecisionSimulator: React.FC<LoanDecisionSimulatorProps> = ({
  banks,
  rateChannel,
  selectedBankName,
  onSelectBankName,
  isEn,
}) => {
  const [loanAmount, setLoanAmount] = useState<number>(1_500_000_000);
  const [loanYears, setLoanYears] = useState<number>(20);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(35_000_000);
  const [promoMonths, setPromoMonths] = useState<number>(12);
  const [promoRate, setPromoRate] = useState<number>(6.8);
  const [floatingMargin, setFloatingMargin] = useState<number>(3.5);
  const [method, setMethod] = useState<RepaymentMethod>('declining');
  const [extraMonthlyPrincipal, setExtraMonthlyPrincipal] = useState<number>(0);
  const [showAllYears, setShowAllYears] = useState<boolean>(false);

  const selectedBank = useMemo(() => {
    return banks.find((b) => b.bank === selectedBankName) || banks[0];
  }, [banks, selectedBankName]);

  const baseDeposit12m = useMemo(() => {
    if (!selectedBank) return 5.2;
    if (rateChannel === 'online' && selectedBank.online?.m12 && selectedBank.online.m12 > 0) {
      return selectedBank.online.m12;
    }
    return selectedBank.m12 || 5.2;
  }, [selectedBank, rateChannel]);

  const floatingRate = useMemo(
    () => Number((baseDeposit12m + floatingMargin).toFixed(2)),
    [baseDeposit12m, floatingMargin],
  );

  const termMonths = Math.max(12, Math.round(loanYears * 12));

  // Baseline simulation (without extra principal) vs active simulation (with extra principal)
  const baselineSim = useMemo(
    () =>
      simulateLoanSchedule({
        principal: loanAmount,
        termMonths,
        promoMonths,
        promoRateAnnual: promoRate,
        floatingRateAnnual: floatingRate,
        method,
        extraMonthlyPrincipal: 0,
      }),
    [loanAmount, termMonths, promoMonths, promoRate, floatingRate, method],
  );

  const activeSim = useMemo(
    () =>
      simulateLoanSchedule({
        principal: loanAmount,
        termMonths,
        promoMonths,
        promoRateAnnual: promoRate,
        floatingRateAnnual: floatingRate,
        method,
        extraMonthlyPrincipal,
      }),
    [loanAmount, termMonths, promoMonths, promoRate, floatingRate, method, extraMonthlyPrincipal],
  );

  // Alternative repayment method comparison
  const altMethodSim = useMemo(
    () =>
      simulateLoanSchedule({
        principal: loanAmount,
        termMonths,
        promoMonths,
        promoRateAnnual: promoRate,
        floatingRateAnnual: floatingRate,
        method: method === 'declining' ? 'emi' : 'declining',
        extraMonthlyPrincipal,
      }),
    [loanAmount, termMonths, promoMonths, promoRate, floatingRate, method, extraMonthlyPrincipal],
  );

  const interestSavedByPrepay = Math.max(0, baselineSim.totalInterest - activeSim.totalInterest);

  const dtiPeakPct = monthlyIncome > 0 ? (activeSim.peakMonthlyPayment / monthlyIncome) * 100 : 0;
  const dtiPromoPct = monthlyIncome > 0 ? (activeSim.firstPromoPayment / monthlyIncome) * 100 : 0;

  // Recommended safe loan ceiling at 40% DTI under worst-case rate (max of promo & floating)
  const safeCeilingRate = Math.max(promoRate, floatingRate);
  const maxSafeLoan = useMemo(
    () => estimateMaxSafeLoan(monthlyIncome * 0.4, termMonths, safeCeilingRate, method),
    [monthlyIncome, termMonths, safeCeilingRate, method],
  );

  // Stress test scenarios on floating rate
  const stressScenarios = useMemo(() => {
    const deltas = [
      { delta: -0.5, labelVi: 'Lãi hạ nhiệt (-0.5%)', labelEn: 'Rate Ease (-0.5%)' },
      { delta: 0, labelVi: 'Kịch bản cơ sở (Hiện tại)', labelEn: 'Base Case (Current)' },
      { delta: 1.5, labelVi: 'Biến động tăng (+1.5%)', labelEn: 'Moderate Hike (+1.5%)' },
      { delta: 3.0, labelVi: 'Cú sốc lãi suất (+3.0%)', labelEn: 'Rate Shock (+3.0%)' },
    ];
    return deltas.map((item) => {
      const stressedFloating = Math.max(0, Number((floatingRate + item.delta).toFixed(2)));
      const sim = simulateLoanSchedule({
        principal: loanAmount,
        termMonths,
        promoMonths,
        promoRateAnnual: promoRate,
        floatingRateAnnual: stressedFloating,
        method,
        extraMonthlyPrincipal,
      });
      const stressedDti = monthlyIncome > 0 ? (sim.peakMonthlyPayment / monthlyIncome) * 100 : 0;
      return {
        ...item,
        stressedFloating,
        firstFloatingPayment: sim.firstFloatingPayment,
        peakPayment: sim.peakMonthlyPayment,
        totalInterest: sim.totalInterest,
        dti: stressedDti,
      };
    });
  }, [floatingRate, loanAmount, termMonths, promoMonths, promoRate, method, extraMonthlyPrincipal, monthlyIncome]);

  const applyPreset = (preset: 'home' | 'car' | 'business') => {
    if (preset === 'home') {
      setLoanAmount(1_500_000_000);
      setLoanYears(20);
      setPromoMonths(12);
      setPromoRate(selectedBank?.loanAvg ? Number((selectedBank.loanAvg - 0.5).toFixed(1)) : 6.8);
      setFloatingMargin(3.5);
      setMethod('declining');
      setExtraMonthlyPrincipal(0);
    } else if (preset === 'car') {
      setLoanAmount(600_000_000);
      setLoanYears(7);
      setPromoMonths(12);
      setPromoRate(selectedBank?.loanAvg || 7.5);
      setFloatingMargin(3.8);
      setMethod('declining');
      setExtraMonthlyPrincipal(0);
    } else {
      setLoanAmount(1_000_000_000);
      setLoanYears(5);
      setPromoMonths(6);
      setPromoRate(selectedBank?.loanAvg ? Number((selectedBank.loanAvg - 0.3).toFixed(1)) : 7.0);
      setFloatingMargin(3.2);
      setMethod('declining');
      setExtraMonthlyPrincipal(2_000_000);
    }
  };

  const verdict = useMemo(() => {
    if (dtiPeakPct <= 35) {
      return {
        tone: 'emerald',
        icon: ShieldCheck,
        badgeVi: 'AN TOÀN • KHUYẾN NGHỊ CÓ THỂ VAY',
        badgeEn: 'SAFE • HEALTHY BORROWING CAPACITY',
        descVi: `Nghĩa vụ trả nợ cao nhất chỉ chiếm ${dtiPeakPct.toFixed(1)}% thu nhập (dưới ngưỡng chuẩn 35%). Dòng tiền đủ dư địa chịu biến động lãi suất thả nổi.`,
        descEn: `Peak monthly debt service uses ${dtiPeakPct.toFixed(1)}% of net income (within the 35% prudent threshold). Strong buffer against floating-rate hikes.`,
      };
    }
    if (dtiPeakPct <= 50) {
      return {
        tone: 'amber',
        icon: AlertTriangle,
        badgeVi: 'CẨN TRỌNG • ÁP LỰC DÒNG TIỀN TRUNG BÌNH - CAO',
        badgeEn: 'MODERATE STRETCH • BUFFER REQUIRED',
        descVi: `Nghĩa vụ trả nợ đỉnh điểm chiếm ${dtiPeakPct.toFixed(1)}% thu nhập. Nên chuẩn bị quỹ dự phòng tối thiểu 6 tháng trả nợ (${formatCompactVnd(activeSim.peakMonthlyPayment * 6, false)}) trước khi ký hợp đồng vay.`,
        descEn: `Peak debt service reaches ${dtiPeakPct.toFixed(1)}% of income. Maintain at least a 6-month emergency reserve (${formatCompactVnd(activeSim.peakMonthlyPayment * 6, true)}) before signing.`,
      };
    }
    return {
      tone: 'rose',
      icon: ShieldAlert,
      badgeVi: 'RỦI RO QUÁ TẢI • CẦN GIẢM SỐ VAY HOẶC KÉO DÀI KỲ HẠN',
      badgeEn: 'HIGH RISK • EXCEEDS SAFE DEBT-TO-INCOME LIMIT',
      descVi: `Nghĩa vụ trả nợ đỉnh điểm lên tới ${dtiPeakPct.toFixed(1)}% thu nhập (vượt trần an toàn 50%). Với thu nhập hiện tại, bạn chỉ nên vay tối đa khoảng ${formatCompactVnd(maxSafeLoan, false)}.`,
      descEn: `Peak payment consumes ${dtiPeakPct.toFixed(1)}% of income (above the 50% credit risk cap). Consider lowering principal toward ${formatCompactVnd(maxSafeLoan, true)} or extending tenure.`,
    };
  }, [dtiPeakPct, activeSim.peakMonthlyPayment, maxSafeLoan]);

  const VerdictIcon = verdict.icon;
  const principalSharePct =
    activeSim.totalPayment > 0 ? (loanAmount / activeSim.totalPayment) * 100 : 100;
  const interestSharePct = Math.max(0, 100 - principalSharePct);

  const visibleSchedule = showAllYears
    ? activeSim.yearlySchedule
    : activeSim.yearlySchedule.slice(0, 5);

  return (
    <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-6">
      {/* Header & Scenario Presets */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Sliders className="w-3.5 h-3.5" />
            {tx({ vi: "Bộ Mô phỏng & Ra Quyết định Vay Vốn", en: "Interactive Credit Decision Advisor", zh: "交互式信贷决策顾问" })}
          </div>
          <h2 className="font-serif text-lg sm:text-xl font-bold">
            {tx({ vi: "Mô phỏng Khoản vay Thực tế (Ưu đãi + Thả nổi theo Lãi tiết kiệm 12T)", en: "Simulate Real Vietnamese Bank Loan Structure (Promo + Floating Margin)", zh: "模拟真实越南银行贷款结构（促销 + 浮动加点）" })}
          </h2>
          <p className="text-xs text-ink-500">
            {tx({ vi: "Tự động liên kết lãi suất tiết kiệm 12T thực tế của từng ngân hàng ở bảng trên để tính lãi vay thả nổi sau ưu đãi, tỷ lệ an toàn thu nhập (DTI) và sức chịu đựng biến động lãi suất.", en: "Automatically links live 12M deposit rates from the table above to estimate post-promotional floating interest, DTI safety, and rate-shock resilience.", zh: "自动链接上方表格中的实时 12 个月存款利率，以估算促销后的浮动利率、DTI 安全性及利率冲击韧性。" })}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => applyPreset('home')}
            className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 hover:border-emerald-600 font-semibold transition-colors"
          >
            {tx({ vi: "Mua nhà (1,5 tỷ • 20 năm)", en: "Home Loan (1.5B • 20Y)", zh: "住房贷款（15亿 • 20年）" })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('car')}
            className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 hover:border-emerald-600 font-semibold transition-colors"
          >
            {tx({ vi: "Mua xe (600 tr • 7 năm)", en: "Auto Loan (600M • 7Y)", zh: "汽车贷款（6亿 • 7年）" })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('business')}
            className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 hover:border-emerald-600 font-semibold transition-colors"
          >
            {tx({ vi: "Kinh doanh (1 tỷ • 5 năm)", en: "Business (1B • 5Y)", zh: "商业贷款（10亿 • 5年）" })}
          </button>
        </div>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1">
          <label className="font-semibold text-ink-700 dark:text-ink-300 flex items-center justify-between">
            <span>{tx({ vi: "Ngân hàng tham chiếu (Cơ sở 12T)", en: "Reference Bank (12M Base)", zh: "参考银行（12个月基准）" })}</span>
            <span className="text-emerald-600 font-bold tabular-nums">12M: {baseDeposit12m.toFixed(2)}%</span>
          </label>
          <select
            value={selectedBank?.bank || ''}
            onChange={(e) => {
              const nextName = e.target.value;
              onSelectBankName(nextName);
              const found = banks.find((b) => b.bank === nextName);
              if (found && typeof found.loanAvg === 'number') {
                setPromoRate(found.loanAvg);
              }
            }}
            className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
          >
            {banks.map((b) => {
              const r12 =
                rateChannel === 'online' && b.online?.m12 ? b.online.m12 : b.m12;
              return (
                <option key={b.bank} value={b.bank}>
                  {b.bank} ({b.group} • 12M {r12.toFixed(2)}%)
                </option>
              );
            })}
          </select>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-ink-700 dark:text-ink-300 flex items-center justify-between">
            <span>{tx({ vi: "Số tiền cần vay (VND)", en: "Loan Principal (VND)", zh: "贷款本金（越南盾）" })}</span>
            <span className="text-ink-500 tabular-nums">{formatCompactVnd(loanAmount, isEn)}</span>
          </label>
          <input
            type="number"
            min={10_000_000}
            step={50_000_000}
            value={loanAmount}
            onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
          />
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-ink-700 dark:text-ink-300 flex items-center justify-between">
            <span>{tx({ vi: "Thu nhập ròng/tháng (VND)", en: "Monthly Net Income (VND)", zh: "每月净收入（越南盾）" })}</span>
            <span className="text-ink-500 tabular-nums">{formatCompactVnd(monthlyIncome, isEn)}</span>
          </label>
          <input
            type="number"
            min={1_000_000}
            step={2_000_000}
            value={monthlyIncome}
            onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="font-semibold text-ink-700 dark:text-ink-300 block">
              {tx({ vi: "Thời hạn vay (Năm)", en: "Loan Tenure (Years)", zh: "贷款期限（年）" })}
            </label>
            <input
              type="number"
              min={1}
              max={35}
              value={loanYears}
              onChange={(e) => setLoanYears(Math.min(35, Math.max(1, Number(e.target.value) || 1)))}
              className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-ink-700 dark:text-ink-300 block">
              {tx({ vi: "Thời gian ưu đãi", en: "Promo Period", zh: "促销期" })}
            </label>
            <select
              value={promoMonths}
              onChange={(e) => setPromoMonths(Number(e.target.value))}
              className="w-full px-2.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
            >
              {[0, 6, 12, 18, 24, 36].map((m) => (
                <option key={m} value={m}>
                  {m === 0
                    ? tx({ vi: "Không (0T)", en: "None (0M)", zh: "无（0个月）" })
                    : isEn
                      ? `${m} months`
                      : `${m} tháng`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="font-semibold text-ink-700 dark:text-ink-300 block">
              {tx({ vi: "Lãi ưu đãi (%/năm)", en: "Promo Rate (%/yr)", zh: "促销利率（%/年）" })}
            </label>
            <input
              type="number"
              min={0}
              max={25}
              step={0.1}
              value={promoRate}
              onChange={(e) => setPromoRate(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-ink-700 dark:text-ink-300 flex items-center justify-between">
              <span>{tx({ vi: "Biên độ (+%)", en: "Margin (+%)", zh: "加点（+%）" })}</span>
              <span className="text-amber-600 font-bold tabular-nums">={floatingRate.toFixed(2)}%</span>
            </label>
            <input
              type="number"
              min={0}
              max={15}
              step={0.1}
              value={floatingMargin}
              onChange={(e) => setFloatingMargin(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-ink-700 dark:text-ink-300 flex items-center justify-between">
            <span>{tx({ vi: "Trả thêm gốc/tháng (Trả trước)", en: "Extra Principal / Month", zh: "每月额外还本金" })}</span>
            <span className="text-emerald-600 tabular-nums">
              {extraMonthlyPrincipal > 0 ? `+${formatCompactVnd(extraMonthlyPrincipal, isEn)}` : tx({ vi: "Tùy chọn", en: "Optional", zh: "可选" })}
            </span>
          </label>
          <input
            type="number"
            min={0}
            step={1_000_000}
            value={extraMonthlyPrincipal}
            onChange={(e) => setExtraMonthlyPrincipal(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
          />
        </div>
      </div>

      {/* Repayment Method Toggle & Floating Formula Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMethod('declining')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              method === 'declining'
                ? 'bg-[#146EBE] text-white shadow-sm'
                : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'
            }`}
          >
            {tx({ vi: "Dư nợ giảm dần (Phổ biến)", en: "Declining Balance (Standard VN)", zh: "递减余额（越南标准）" })}
          </button>
          <button
            type="button"
            onClick={() => setMethod('emi')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              method === 'emi'
                ? 'bg-[#146EBE] text-white shadow-sm'
                : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'
            }`}
          >
            {tx({ vi: "Gốc + Lãi chia đều (Niên kim)", en: "Equal Installment (Annuity / EMI)", zh: "等额本息（年金/EMI）" })}
          </button>
        </div>

        <div className="text-[11px] px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-medium tabular-nums">
          {isEn
            ? `Estimated Floating Rate after ${promoMonths}M = ${selectedBank?.bank || 'Bank'} 12M (${baseDeposit12m.toFixed(2)}%) + Margin (${floatingMargin.toFixed(2)}%) = ${floatingRate.toFixed(2)}%/yr`
            : `Lãi thả nổi dự kiến sau ${promoMonths}T = Lãi tiết kiệm 12T ${selectedBank?.bank || ''} (${baseDeposit12m.toFixed(2)}%) + Biên độ (${floatingMargin.toFixed(2)}%) = ${floatingRate.toFixed(2)}%/năm`}
        </div>
      </div>

      {/* Decision Verdict Banner & DTI Bar */}
      <div
        className={`p-4 rounded-2xl border space-y-2.5 ${
          verdict.tone === 'emerald'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
            : verdict.tone === 'amber'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-xs tracking-wide">
            <VerdictIcon className="w-4 h-4 shrink-0" />
            <span>{isEn ? verdict.badgeEn : verdict.badgeVi}</span>
          </div>
          <span className="text-xs font-bold tabular-nums">
            DTI {tx({ vi: "Đỉnh", en: "Peak", zh: "峰值" })}: {dtiPeakPct.toFixed(1)}% ({tx({ vi: "Ưu đãi", en: "Promo", zh: "优惠" })}: {dtiPromoPct.toFixed(1)}%)
          </span>
        </div>
        <p className="text-xs leading-relaxed opacity-90">{isEn ? verdict.descEn : verdict.descVi}</p>
        <div className="w-full h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              verdict.tone === 'emerald'
                ? 'bg-emerald-600'
                : verdict.tone === 'amber'
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
            }`}
            style={{ width: `${Math.min(100, Math.max(2, dtiPeakPct))}%` }}
          />
        </div>
      </div>

      {/* 4 Key Output KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 space-y-1">
          <div className="text-[11px] font-semibold text-ink-500">
            {isEn ? `Month 1 Payment (${promoRate.toFixed(1)}%)` : `Trả tháng đầu ưu đãi (${promoRate.toFixed(1)}%)`}
          </div>
          <div className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatVndValue(activeSim.firstPromoPayment, isEn)}
          </div>
          <div className="text-[11px] text-ink-500 tabular-nums">
            {isEn ? `${dtiPromoPct.toFixed(1)}% of monthly income` : `Chiếm ${dtiPromoPct.toFixed(1)}% thu nhập`}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 space-y-1">
          <div className="text-[11px] font-semibold text-ink-500">
            {isEn
              ? `Post-Promo Payment (${floatingRate.toFixed(2)}%)`
              : `Trả tháng đầu thả nổi (${floatingRate.toFixed(2)}%)`}
          </div>
          <div className="text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {activeSim.firstFloatingPayment > 0
              ? formatVndValue(activeSim.firstFloatingPayment, isEn)
              : tx({ vi: "Đã tất toán trong ưu đãi", en: "Paid off in promo", zh: "优惠期内结清" })}
          </div>
          <div className="text-[11px] text-ink-500 tabular-nums">
            {activeSim.firstFloatingPayment > activeSim.firstPromoPayment
              ? isEn
                ? `+${formatCompactVnd(activeSim.firstFloatingPayment - activeSim.firstPromoPayment, true)} vs Month 1`
                : `Tăng +${formatCompactVnd(activeSim.firstFloatingPayment - activeSim.firstPromoPayment, false)} so với tháng đầu`
              : isEn
                ? `Peak payment: ${formatCompactVnd(activeSim.peakMonthlyPayment, true)}`
                : `Cao nhất kỳ: ${formatCompactVnd(activeSim.peakMonthlyPayment, false)}`}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 space-y-1">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: "Tổng tiền lãi toàn kỳ", en: "Total Lifetime Interest", zh: "全周期总利息" })}
          </div>
          <div className="text-lg font-bold tabular-nums text-[#146EBE] dark:text-sky-400">
            {formatCompactVnd(activeSim.totalInterest, isEn)}
          </div>
          <div className="text-[11px] text-ink-500 tabular-nums">
            {interestSavedByPrepay > 0
              ? isEn
                ? `Saved ${formatCompactVnd(interestSavedByPrepay, true)} • -${activeSim.monthsSaved}M`
                : `Tiết kiệm ${formatCompactVnd(interestSavedByPrepay, false)} • Rút ngắn ${activeSim.monthsSaved} tháng`
              : isEn
                ? `Total paid: ${formatCompactVnd(activeSim.totalPayment, true)}`
                : `Tổng gốc + lãi: ${formatCompactVnd(activeSim.totalPayment, false)}`}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 space-y-1">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: "Hạn mức vay an toàn (40% thu nhập)", en: "Safe Borrowing Ceiling (40% DTI)", zh: "安全借贷上限（40% DTI）" })}
          </div>
          <div className="text-lg font-bold tabular-nums">
            {formatCompactVnd(maxSafeLoan, isEn)}
          </div>
          <div className="text-[11px] text-ink-500 tabular-nums">
            {loanAmount <= maxSafeLoan
              ? isEn
                ? `Within limit by ${formatCompactVnd(maxSafeLoan - loanAmount, true)}`
                : `Thấp hơn trần an toàn ${formatCompactVnd(maxSafeLoan - loanAmount, false)}`
              : isEn
                ? `Exceeds safe cap by ${formatCompactVnd(loanAmount - maxSafeLoan, true)}`
                : `Vượt trần khuyến nghị ${formatCompactVnd(loanAmount - maxSafeLoan, false)}`}
          </div>
        </div>
      </div>

      {/* Principal vs Interest Ratio Bar + Method Comparison Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950/60 text-xs">
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center justify-between font-semibold">
            <span>
              {tx({ vi: "Gốc vay", en: "Principal", zh: "本金" })}: {principalSharePct.toFixed(1)}% ({formatCompactVnd(loanAmount, isEn)})
            </span>
            <span className="text-amber-600 dark:text-amber-400">
              {tx({ vi: "Tiền lãi", en: "Interest", zh: "利息" })}: {interestSharePct.toFixed(1)}% ({formatCompactVnd(activeSim.totalInterest, isEn)})
            </span>
          </div>
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-amber-500/80">
            <div
              className="h-full bg-[#146EBE]"
              style={{ width: `${Math.min(100, Math.max(0, principalSharePct))}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-6 text-ink-600 dark:text-ink-300 leading-relaxed border-t lg:border-t-0 lg:border-l border-paper-200 dark:border-ink-800 pt-3 lg:pt-0 lg:pl-4">
          <div className="font-bold text-ink-900 dark:text-white mb-0.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            {tx({ vi: "Đối chiếu Phương thức Trả nợ", en: "Repayment Method Comparison", zh: "还款方式对比" })}
          </div>
          {method === 'declining' ? (
            isEn ? (
              <span>
                <strong>Declining balance</strong> saves{' '}
                <strong className="text-emerald-600">
                  {formatCompactVnd(Math.max(0, altMethodSim.totalInterest - activeSim.totalInterest), true)}
                </strong>{' '}
                in total interest compared to Equal Installment (EMI), though initial monthly payments are higher.
              </span>
            ) : (
              <span>
                Phương thức <strong>Dư nợ giảm dần</strong> giúp bạn tiết kiệm{' '}
                <strong className="text-emerald-600">
                  {formatCompactVnd(Math.max(0, altMethodSim.totalInterest - activeSim.totalInterest), false)}
                </strong>{' '}
                tổng tiền lãi so với Gốc + Lãi chia đều (Niên kim), đổi lại áp lực trả những tháng đầu cao hơn.
              </span>
            )
          ) : isEn ? (
            <span>
              <strong>Equal Installment (EMI)</strong> lowers Month 1 cash outflow to{' '}
              <strong>{formatCompactVnd(activeSim.firstPromoPayment, true)}</strong>, but costs{' '}
              <strong className="text-amber-600">
                +{formatCompactVnd(Math.max(0, activeSim.totalInterest - altMethodSim.totalInterest), true)}
              </strong>{' '}
              more in total interest than Declining Balance.
            </span>
          ) : (
            <span>
              Phương thức <strong>Gốc + Lãi chia đều</strong> giúp giảm áp lực tháng đầu xuống{' '}
              <strong>{formatCompactVnd(activeSim.firstPromoPayment, false)}</strong>, nhưng tổng lãi toàn kỳ cao hơn{' '}
              <strong className="text-amber-600">
                +{formatCompactVnd(Math.max(0, activeSim.totalInterest - altMethodSim.totalInterest), false)}
              </strong>{' '}
              so với Dư nợ giảm dần.
            </span>
          )}
        </div>
      </div>

      {/* Interest Rate Shock Stress-Test Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-xs sm:text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            {tx({ vi: "Kiểm tra Sức chịu đựng Biến động Lãi suất (Stress Test Chu kỳ Thả nổi)", en: "Floating Rate Stress Test (Deposit Rate Cycle Scenarios)", zh: "浮动利率压力测试（存款利率周期情景）" })}
          </h3>
          <span className="text-[11px] text-ink-500">
            {tx({ vi: "Đánh giá tác động dòng tiền nếu mặt bằng lãi suất huy động 12T biến động", en: "Evaluates cash-flow impact if 12M deposit benchmark shifts", zh: "评估 12 个月存款基准变化对现金流的影响" })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                <th className="py-2 pr-3">{tx({ vi: "Kịch bản biến động", en: "Scenario", zh: "情景" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Lãi thả nổi", en: "Floating Rate", zh: "浮动利率" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Trả cao nhất/tháng", en: "Peak Monthly", zh: "月供峰值" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Tổng lãi toàn kỳ", en: "Total Interest", zh: "总利息" })}</th>
                <th className="py-2 text-right">DTI (%)</th>
                <th className="py-2 pl-3 text-right">{tx({ vi: "Đánh giá", en: "Resilience", zh: "韧性" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {stressScenarios.map((sc) => {
                const statusLabel =
                  sc.dti <= 35
                    ? { text: tx({ vi: "An toàn", en: "Safe", zh: "安全" }), cls: 'text-emerald-600 font-bold' }
                    : sc.dti <= 50
                      ? { text: tx({ vi: "Chịu được", en: "Watch", zh: "关注" }), cls: 'text-amber-600 font-bold' }
                      : { text: tx({ vi: "Quá tải", en: "Overload", zh: "过载" }), cls: 'text-rose-600 font-bold' };
                return (
                  <tr key={sc.delta} className={sc.delta === 0 ? 'bg-paper-100/80 dark:bg-ink-800/40 font-semibold' : ''}>
                    <td className="py-2.5 pr-3">{isEn ? sc.labelEn : sc.labelVi}</td>
                    <td className="py-2.5 text-right">{sc.stressedFloating.toFixed(2)}%/yr</td>
                    <td className="py-2.5 text-right">{formatVndValue(sc.peakPayment, isEn)}</td>
                    <td className="py-2.5 text-right">{formatCompactVnd(sc.totalInterest, isEn)}</td>
                    <td className="py-2.5 text-right">{sc.dti.toFixed(1)}%</td>
                    <td className={`py-2.5 pl-3 text-right ${statusLabel.cls}`}>{statusLabel.text}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Yearly Amortization Schedule */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-xs sm:text-sm flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#146EBE]" />
            {isEn
              ? `Yearly Repayment Schedule (${activeSim.actualMonths} months actual)`
              : `Kế hoạch Trả nợ Tổng hợp theo Năm (Thực trả ${activeSim.actualMonths} tháng)`}
          </h3>
          {activeSim.yearlySchedule.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllYears((v) => !v)}
              className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              {showAllYears
                ? tx({ vi: "Thu gọn 5 năm đầu", en: "Collapse to first 5 years", zh: "收起前 5 年" })
                : isEn
                  ? `Show all ${activeSim.yearlySchedule.length} years`
                  : `Xem toàn bộ ${activeSim.yearlySchedule.length} năm`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                <th className="py-2 pr-3">{tx({ vi: "Năm thứ", en: "Year", zh: "年份" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Gốc trả trong năm", en: "Principal Paid", zh: "当年已还本金" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Lãi trả trong năm", en: "Interest Paid", zh: "当年已付利息" })}</th>
                <th className="py-2 text-right">{tx({ vi: "Tổng trả trong năm", en: "Total Annual Outflow", zh: "年度总支出" })}</th>
                <th className="py-2 pl-3 text-right">{tx({ vi: "Dư nợ cuối năm", en: "Ending Balance", zh: "年末余额" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {visibleSchedule.map((yr) => (
                <tr key={yr.year}>
                  <td className="py-2 pr-3 font-bold">
                    {isEn ? `Year ${yr.year}` : `Năm ${yr.year}`}
                  </td>
                  <td className="py-2 text-right">{formatVndValue(yr.principalPaid, isEn)}</td>
                  <td className="py-2 text-right text-amber-600 dark:text-amber-400">
                    {formatVndValue(yr.interestPaid, isEn)}
                  </td>
                  <td className="py-2 text-right font-semibold">{formatVndValue(yr.totalPaid, isEn)}</td>
                  <td className="py-2 pl-3 text-right text-ink-500">
                    {formatVndValue(yr.endingBalance, isEn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
