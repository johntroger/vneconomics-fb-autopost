export type RepaymentMethod = 'declining' | 'emi';

export interface LoanSimulationInput {
  principal: number;
  termMonths: number;
  promoMonths: number;
  promoRateAnnual: number;
  floatingRateAnnual: number;
  method: RepaymentMethod;
  extraMonthlyPrincipal?: number;
}

export interface YearlyScheduleRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  endingBalance: number;
}

export interface LoanSimulationResult {
  firstPromoPayment: number;
  firstFloatingPayment: number;
  peakMonthlyPayment: number;
  averageMonthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  actualMonths: number;
  monthsSaved: number;
  yearlySchedule: YearlyScheduleRow[];
}

function calcEmiPayment(balance: number, monthlyRate: number, remainingMonths: number): number {
  if (remainingMonths <= 0 || balance <= 0) return 0;
  if (monthlyRate <= 0) return balance / remainingMonths;
  const factor = Math.pow(1 + monthlyRate, remainingMonths);
  return (balance * monthlyRate * factor) / (factor - 1);
}

export function simulateLoanSchedule(input: LoanSimulationInput): LoanSimulationResult {
  const principal = Math.max(0, input.principal);
  const termMonths = Math.max(1, Math.round(input.termMonths));
  const promoMonths = Math.max(0, Math.min(termMonths, Math.round(input.promoMonths)));
  const promoRateMonthly = Math.max(0, input.promoRateAnnual) / 100 / 12;
  const floatingRateMonthly = Math.max(0, input.floatingRateAnnual) / 100 / 12;
  const extraPrincipal = Math.max(0, input.extraMonthlyPrincipal || 0);

  if (principal === 0) {
    return {
      firstPromoPayment: 0,
      firstFloatingPayment: 0,
      peakMonthlyPayment: 0,
      averageMonthlyPayment: 0,
      totalInterest: 0,
      totalPayment: 0,
      actualMonths: 0,
      monthsSaved: termMonths,
      yearlySchedule: [],
    };
  }

  let balance = principal;
  let totalInterest = 0;
  let totalPayment = 0;
  let firstPromoPayment = 0;
  let firstFloatingPayment = 0;
  let peakMonthlyPayment = 0;
  let actualMonths = 0;

  const fixedMonthlyPrincipal = principal / termMonths;
  let currentEmi = calcEmiPayment(
    principal,
    promoMonths > 0 ? promoRateMonthly : floatingRateMonthly,
    termMonths,
  );

  const yearlyMap = new Map<number, YearlyScheduleRow>();

  for (let m = 1; m <= termMonths && balance > 0.5; m++) {
    const isPromo = m <= promoMonths;
    const monthlyRate = isPromo ? promoRateMonthly : floatingRateMonthly;

    if (input.method === 'emi' && m === promoMonths + 1 && promoMonths > 0) {
      const remainingMonths = termMonths - promoMonths;
      currentEmi = calcEmiPayment(balance, floatingRateMonthly, remainingMonths);
    }

    const interest = balance * monthlyRate;
    const scheduledPrincipal =
      input.method === 'declining'
        ? fixedMonthlyPrincipal
        : Math.max(0, currentEmi - interest);

    let principalPayment = Math.min(balance, scheduledPrincipal + extraPrincipal);
    if (m === termMonths && principalPayment < balance) {
      principalPayment = balance;
    }

    const payment = principalPayment + interest;
    balance = Math.max(0, balance - principalPayment);

    if (m === 1) {
      firstPromoPayment = payment;
    }
    if (m === promoMonths + 1 || (promoMonths === 0 && m === 1)) {
      firstFloatingPayment = payment;
    }
    if (payment > peakMonthlyPayment) {
      peakMonthlyPayment = payment;
    }

    totalInterest += interest;
    totalPayment += payment;
    actualMonths = m;

    const yearIdx = Math.ceil(m / 12);
    const prev = yearlyMap.get(yearIdx) || {
      year: yearIdx,
      principalPaid: 0,
      interestPaid: 0,
      totalPaid: 0,
      endingBalance: balance,
    };
    prev.principalPaid += principalPayment;
    prev.interestPaid += interest;
    prev.totalPaid += payment;
    prev.endingBalance = balance;
    yearlyMap.set(yearIdx, prev);
  }

  const averageMonthlyPayment = actualMonths > 0 ? totalPayment / actualMonths : 0;

  return {
    firstPromoPayment,
    firstFloatingPayment,
    peakMonthlyPayment,
    averageMonthlyPayment,
    totalInterest,
    totalPayment,
    actualMonths,
    monthsSaved: Math.max(0, termMonths - actualMonths),
    yearlySchedule: Array.from(yearlyMap.values()),
  };
}

export function estimateMaxSafeLoan(
  maxSafeMonthlyPayment: number,
  termMonths: number,
  annualRate: number,
  method: RepaymentMethod,
): number {
  if (maxSafeMonthlyPayment <= 0 || termMonths <= 0) return 0;
  const r = Math.max(0, annualRate) / 100 / 12;
  if (method === 'declining') {
    const denom = 1 / termMonths + r;
    return denom > 0 ? Math.floor(maxSafeMonthlyPayment / denom) : 0;
  }
  if (r <= 0) return Math.floor(maxSafeMonthlyPayment * termMonths);
  const factor = Math.pow(1 + r, termMonths);
  return Math.floor((maxSafeMonthlyPayment * (factor - 1)) / (r * factor));
}
