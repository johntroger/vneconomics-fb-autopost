import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightLeft,
  Calculator,
  Coins,
  Flame,
  Landmark,
  Layers,
  PieChart,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { MarketType } from '../../core/types/index.ts';
import { localizeGoldProductName, type MarketBundle } from './marketFeedService.ts';

interface MarketSidebarWidgetsProps {
  activeType: MarketType;
  bundle: MarketBundle;
  selectedCryptoSymbol: string;
  selectedLoanBank: string;
  rateChannel: 'counter' | 'online';
  principal: number;
  setPrincipal: (val: number) => void;
  annualRate: number;
  years: number;
  setYears: (val: number) => void;
  isEn: boolean;
}

function fmtVnd(val: number, isEn: boolean): string {
  return `${Math.round(val).toLocaleString(isEn ? 'en-US' : 'vi-VN')} ${isEn ? 'VND' : '₫'}`;
}

function fmtUsd(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '$0.00';
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export const MarketSidebarWidgets: React.FC<MarketSidebarWidgetsProps> = ({
  activeType,
  bundle,
  selectedCryptoSymbol,
  selectedLoanBank,
  rateChannel,
  principal,
  setPrincipal,
  annualRate,
  years,
  setYears,
  isEn,
}) => {
  // 1. Overview: Risk profile allocation
  const [riskProfile, setRiskProfile] = useState<'safe' | 'balanced' | 'growth'>('balanced');

  // 2. Gold: Quantity in taels & unit
  const [goldQty, setGoldQty] = useState(2);
  const [goldUnit, setGoldUnit] = useState<'luong' | 'chi'>('luong');
  const [selectedGoldIdx, setSelectedGoldIdx] = useState(0);

  // 3. Crypto: Risk / Reward & Position sizing
  const [cryptoBudgetUsd, setCryptoBudgetUsd] = useState(1000);
  const [stopLossPct, setStopLossPct] = useState(5);
  const [takeProfitPct, setTakeProfitPct] = useState(15);

  // 4. Forex: International payment cost comparison
  const [payUsdAmount, setPayUsdAmount] = useState(1000);
  const [cardFeePct, setCardFeePct] = useState(2.5);

  // 5. Stock: Monthly DCA + dividend reinvestment
  const [monthlyDcaVnd, setMonthlyDcaVnd] = useState(5000000);
  const [stockCagrPct, setStockCagrPct] = useState(12);

  // 6. Interest Rate: Term selector (months)
  const [depositMonths, setDepositMonths] = useState<1 | 3 | 6 | 12 | 24>(12);

  // 7. Macro: Inflation rate override (seeded from World Bank CPI)
  const wbCpi = bundle.macro.indicators.cpiInflation?.latest?.value;
  const [customInflationPct, setCustomInflationPct] = useState<number | null>(null);
  const effectiveInflationPct = customInflationPct ?? (typeof wbCpi === 'number' && wbCpi > 0 ? wbCpi : 3.6);

  // 8. DeFi: Staking APY & Price move for Impermanent Loss
  const [defiCapitalUsd, setDefiCapitalUsd] = useState(2000);
  const [defiApyPct, setDefiApyPct] = useState(14);
  const [priceMovePct, setPriceMovePct] = useState(35);

  // Computed: Gold metrics
  const goldCalc = useMemo(() => {
    const items = bundle.gold.vnGoldItems || [];
    const chosen = items[selectedGoldIdx] || items[0];
    const sellPerTael = chosen?.sellVnd || bundle.gold.sjcReferenceSellVnd || 86500000;
    const buyPerTael = chosen?.buyVnd || Math.round(sellPerTael * 0.977);
    const taels = goldUnit === 'luong' ? goldQty : goldQty / 10;
    const totalCost = sellPerTael * taels;
    const instantBuybackValue = buyPerTael * taels;
    const shopSpreadLoss = Math.max(0, totalCost - instantBuybackValue);
    const breakevenGainPct = buyPerTael > 0 ? ((sellPerTael - buyPerTael) / buyPerTael) * 100 : 0;
    const worldGapTotal = (sellPerTael - (bundle.gold.globalVndPerTael || sellPerTael)) * taels;
    return {
      productName: chosen?.name || 'SJC 9999',
      sellPerTael,
      buyPerTael,
      totalCost,
      shopSpreadLoss,
      breakevenGainPct,
      worldGapTotal,
    };
  }, [bundle.gold, goldQty, goldUnit, selectedGoldIdx]);

  // Computed: Crypto R:R
  const cryptoCalc = useMemo(() => {
    const ticker = bundle.crypto.tickers[selectedCryptoSymbol] || bundle.crypto.tickers.BTCUSDT;
    const price = ticker?.price || 95000;
    const units = price > 0 ? cryptoBudgetUsd / price : 0;
    const slPrice = price * (1 - stopLossPct / 100);
    const tpPrice = price * (1 + takeProfitPct / 100);
    const maxLossUsd = cryptoBudgetUsd * (stopLossPct / 100);
    const estProfitUsd = cryptoBudgetUsd * (takeProfitPct / 100);
    const rrRatio = stopLossPct > 0 ? takeProfitPct / stopLossPct : 0;
    return {
      pair: (ticker?.symbol || selectedCryptoSymbol).replace('USDT', '/USDT'),
      price,
      units,
      slPrice,
      tpPrice,
      maxLossUsd,
      estProfitUsd,
      rrRatio,
    };
  }, [bundle.crypto.tickers, selectedCryptoSymbol, cryptoBudgetUsd, stopLossPct, takeProfitPct]);

  // Computed: Forex payment comparison
  const forexCalc = useMemo(() => {
    const usdRow = bundle.forex.vcbRates.find((r) => r.code === 'USD');
    const vcbTransferSell = usdRow?.sell || bundle.forex.usdVnd || 25450;
    const vcbCashSell = vcbTransferSell + 30;
    const transferVnd = payUsdAmount * vcbTransferSell;
    const cardVnd = payUsdAmount * vcbTransferSell * (1 + cardFeePct / 100);
    const fxShockPlus2 = transferVnd * 1.02;
    return {
      vcbTransferSell,
      vcbCashSell,
      transferVnd,
      cardVnd,
      extraCardCost: cardVnd - transferVnd,
      fxShockPlus2,
    };
  }, [bundle.forex, payUsdAmount, cardFeePct]);

  // Computed: Stock Monthly DCA
  const stockDca = useMemo(() => {
    const rMonthly = stockCagrPct / 100 / 12;
    const months = years * 12;
    const fvPrincipal = principal * Math.pow(1 + rMonthly, months);
    const fvSeries =
      rMonthly > 0
        ? monthlyDcaVnd * ((Math.pow(1 + rMonthly, months) - 1) / rMonthly)
        : monthlyDcaVnd * months;
    const totalValue = Math.round(fvPrincipal + fvSeries);
    const totalContributed = Math.round(principal + monthlyDcaVnd * months);
    const compoundGain = Math.max(0, totalValue - totalContributed);
    return { totalValue, totalContributed, compoundGain };
  }, [principal, monthlyDcaVnd, stockCagrPct, years]);

  // Computed: Interest rate deposit vs inflation
  const depositCalc = useMemo(() => {
    const matchedBank =
      bundle.rates.banks.find((b) => b.bank === selectedLoanBank) || bundle.rates.banks[0];
    const sourceRates = rateChannel === 'online' && matchedBank?.online ? matchedBank.online : matchedBank;
    const rateMap: Record<1 | 3 | 6 | 12 | 24, number> = {
      1: sourceRates?.m1 || annualRate,
      3: sourceRates?.m3 || annualRate,
      6: sourceRates?.m6 || annualRate,
      12: sourceRates?.m12 || annualRate,
      24: sourceRates?.m24 || annualRate,
    };
    const effectiveRate = rateMap[depositMonths] || annualRate;
    const grossInterest = Math.round(principal * (effectiveRate / 100) * (depositMonths / 12));
    const monthlyAvgInterest = Math.round(grossInterest / depositMonths);
    const realRate = effectiveRate - effectiveInflationPct;
    return {
      bankName: matchedBank?.bank || selectedLoanBank,
      effectiveRate,
      grossInterest,
      monthlyAvgInterest,
      realRate,
    };
  }, [bundle.rates.banks, selectedLoanBank, rateChannel, depositMonths, principal, annualRate, effectiveInflationPct]);

  // Computed: Macro inflation erosion
  const macroCalc = useMemo(() => {
    const factor = Math.pow(1 + effectiveInflationPct / 100, years);
    const realPurchasingPower = Math.round(principal / factor);
    const erodedAmount = Math.max(0, principal - realPurchasingPower);
    const lossPct = principal > 0 ? (erodedAmount / principal) * 100 : 0;
    return { realPurchasingPower, erodedAmount, lossPct };
  }, [principal, effectiveInflationPct, years]);

  // Computed: DeFi Staking vs LP Impermanent Loss
  const defiCalc = useMemo(() => {
    const r = Math.max(0.1, 1 + priceMovePct / 100);
    const ilFraction = (2 * Math.sqrt(r)) / (1 + r) - 1; // negative value
    const ilPct = Math.abs(ilFraction) * 100;
    const stakingProfitUsd = defiCapitalUsd * (defiApyPct / 100);
    const lpNetUsd = defiCapitalUsd * (1 + defiApyPct / 100) * (1 + ilFraction) - defiCapitalUsd;
    return { ilPct, stakingProfitUsd, lpNetUsd };
  }, [defiCapitalUsd, defiApyPct, priceMovePct]);

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-xs';

  // CTA Spec tailored per market subpage
  const ctaSpec = useMemo(() => {
    switch (activeType) {
      case 'gold':
        return {
          titleVi: 'Giao dịch Vàng & Kim loại quý 0đ',
          titleEn: 'Trade Gold & Commodities ($0 Sim)',
          descVi:
            'Thực hành đặt lệnh XAU/VNE, XAG/VNE theo giá thế giới realtime với đòn bẩy 1x–5x trên Sàn Hàng hóa VNE.',
          descEn:
            'Practice trading live XAU/VNE and XAG/VNE at global spot prices with 1x–5x Market Maker depth.',
          primaryTo: '/mo-phong/san-hang-hoa/',
          primaryVi: 'Mở Sàn Vàng & Hàng hóa →',
          primaryEn: 'Open Commodities Sim →',
          secondaryTo: '/du-bao/',
          secondaryVi: 'Dự báo Giá Vàng',
          secondaryEn: 'Gold Predictions',
        };
      case 'crypto':
        return {
          titleVi: 'Giao dịch Crypto Realtime (0đ)',
          titleEn: 'Live Crypto Paper Exchange ($0)',
          descVi:
            'Khớp lệnh BTC/VNE, ADA/VNE, ETH/VNE theo luồng giá Binance WebSocket mà không tốn tiền thật.',
          descEn:
            'Execute BTC/VNE, ADA/VNE, ETH/VNE orders synced to live Binance WebSocket ticks with $0 risk.',
          primaryTo: '/mo-phong/san-crypto/',
          primaryVi: 'Mở Sàn Crypto Mô phỏng →',
          primaryEn: 'Open Crypto Simulator →',
          secondaryTo: '/mo-phong/testnet-swap/',
          secondaryVi: 'Đổi Token Testnet',
          secondaryEn: 'Testnet Swap',
        };
      case 'forex':
        return {
          titleVi: 'Thực hành Giao dịch Ngoại hối',
          titleEn: 'Practice FX Trading ($0 Sim)',
          descVi:
            'Giao dịch các cặp USD/VNE, EUR/VNE, JPY/VNE với spread mô phỏng 0.05% và thanh khoản Market Maker.',
          descEn:
            'Trade USD/VNE, EUR/VNE, JPY/VNE pairs with 0.05% FX spread and simulated Market Maker liquidity.',
          primaryTo: '/mo-phong/san-ngoai-hoi/',
          primaryVi: 'Mở Sàn Ngoại hối →',
          primaryEn: 'Open Forex Exchange →',
          secondaryTo: '/tin-quoc-te/',
          secondaryVi: 'Tin Vĩ mô & Fed',
          secondaryEn: 'Global Macro News',
        };
      case 'stock':
        return {
          titleVi: 'Đầu tư Cổ phiếu trên Bảng điện 5 màu',
          titleEn: 'Trade VN30 & NASDAQ ($0 Sim)',
          descVi:
            'Trải nghiệm đặt lệnh cổ phiếu VN30 & NASDAQ với giá trần/sàn, cổ tức và quy đổi 1 VNE = 1.000 VNĐ.',
          descEn:
            'Trade HOSE VN30 & NASDAQ tickers with ceiling/floor bands, dividends, and 1 VNE = 1,000 VND peg.',
          primaryTo: '/mo-phong/san-chung-khoan/',
          primaryVi: 'Mở Sàn Chứng khoán →',
          primaryEn: 'Open Stock Simulator →',
          secondaryTo: '/mo-phong/san-vi-mo/',
          secondaryVi: 'Tối ưu Danh mục MPT',
          secondaryEn: 'MPT Portfolio Lab',
        };
      case 'interest_rate':
        return {
          titleVi: 'Kiểm định Dòng tiền & Sức chịu đựng Lãi suất',
          titleEn: 'Rate-Shock & Cashflow Stress Test',
          descVi:
            'Đánh giá rủi ro danh mục khi lãi suất đảo chiều bằng 6 mô hình định lượng (VaR, Monte Carlo, Kelly).',
          descEn:
            'Stress-test your portfolio against interest-rate shocks using VaR, Monte Carlo & Kelly models.',
          primaryTo: '/mo-phong/san-vi-mo/',
          primaryVi: 'Phòng Định lượng Vĩ mô →',
          primaryEn: 'Open Quant Macro Lab →',
          secondaryTo: '/du-bao/',
          secondaryVi: 'Dự báo Lãi suất',
          secondaryEn: 'Rate Predictions',
        };
      case 'macro':
        return {
          titleVi: 'Giao dịch Hàng hóa & Tín chỉ Carbon',
          titleEn: 'Commodities & Carbon Credit Sim',
          descVi:
            'Thực hành giao dịch Dầu Brent, Cà phê, Lúa mì hoặc khử phát thải CO2 trên sàn Tín chỉ Carbon 0đ.',
          descEn:
            'Trade Brent Crude, Coffee & Wheat or retire tCO2e on the zero-cost Carbon Credit Exchange.',
          primaryTo: '/mo-phong/san-hang-hoa/',
          primaryVi: 'Mở Sàn Hàng hóa →',
          primaryEn: 'Open Commodities →',
          secondaryTo: '/mo-phong/san-tin-chi-carbon/',
          secondaryVi: 'Sàn Tín chỉ Carbon',
          secondaryEn: 'Carbon Exchange',
        };
      case 'defi':
        return {
          titleVi: 'Thực hành Staking & DAO On-chain (0đ)',
          titleEn: 'On-chain DeFi & DAO Lab (Testnet)',
          descVi:
            'Kết nối ví Testnet (Sepolia / Cardano Preprod) để Staking, Harvest và biểu quyết quản trị DAO thật.',
          descEn:
            'Connect your Testnet wallet (Sepolia / Cardano Preprod) to stake, harvest & vote on DAO proposals.',
          primaryTo: '/mo-phong/defi-lab/',
          primaryVi: 'Mở DeFi Lab On-chain →',
          primaryEn: 'Open DeFi Lab →',
          secondaryTo: '/cardano-hub/',
          secondaryVi: 'Cardano & Web3 Hub',
          secondaryEn: 'Cardano & Web3 Hub',
        };
      case 'overview':
      default:
        return {
          titleVi: 'Thực hành Đầu tư Đa tài sản 0đ',
          titleEn: 'Live-Synced Paper Trading ($0)',
          descVi:
            'Dùng 100 triệu ₫ tiền ảo trong VNE Mô phỏng để giao dịch Crypto, Vàng, Chứng khoán & Ngoại hối theo giá thật.',
          descEn:
            'Use 100M virtual funds in VNE Economy Sim across Crypto, Gold, Stocks & FX with live market feeds.',
          primaryTo: '/learn-and-earn/',
          primaryVi: 'Mở Trung tâm Mô phỏng →',
          primaryEn: 'Open Economy Sim →',
          secondaryTo: '/mo-phong/san-vi-mo/',
          secondaryVi: 'Phòng Định lượng Vĩ mô',
          secondaryEn: 'Quant Macro Lab',
        };
    }
  }, [activeType]);

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-20 self-start space-y-5">
      {/* CARD 1: SPECIALIZED TOOL PER MARKET PAGE */}
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-4">
        {/* 1. OVERVIEW */}
        {activeType === 'overview' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#146EBE]" />
              {isEn ? 'Cross-Asset Quick Allocator' : 'Gợi ý Phân bổ Đa tài sản'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">
                  {isEn ? 'Portfolio Capital (VND)' : 'Tổng vốn phân bổ (VND)'}
                </label>
                <input
                  type="number"
                  step={10000000}
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'safe', vi: 'An toàn', en: 'Defensive' },
                    { id: 'balanced', vi: 'Cân bằng', en: 'Balanced' },
                    { id: 'growth', vi: 'Tăng trưởng', en: 'Growth' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setRiskProfile(p.id)}
                    className={`py-1.5 rounded-lg font-semibold border transition-colors ${
                      riskProfile === p.id
                        ? 'bg-[#146EBE] text-white border-[#146EBE]'
                        : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                    }`}
                  >
                    {isEn ? p.en : p.vi}
                  </button>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                {(riskProfile === 'safe'
                  ? [
                      { labelVi: 'Tiết kiệm / Trái phiếu', labelEn: 'Savings / Fixed Income', pct: 55, color: 'text-emerald-600' },
                      { labelVi: 'Vàng (SJC / XAU)', labelEn: 'Gold (SJC / XAU)', pct: 25, color: 'text-amber-600' },
                      { labelVi: 'Cổ phiếu VN30', labelEn: 'VN30 Equities', pct: 15, color: 'text-[#146EBE]' },
                      { labelVi: 'Crypto (BTC / ETH)', labelEn: 'Crypto (BTC / ETH)', pct: 5, color: 'text-purple-600' },
                    ]
                  : riskProfile === 'balanced'
                    ? [
                        { labelVi: 'Cổ phiếu VN30 / ETF', labelEn: 'VN30 / Equity ETFs', pct: 35, color: 'text-[#146EBE]' },
                        { labelVi: 'Tiết kiệm / Tiền mặt', labelEn: 'Cash / Deposits', pct: 30, color: 'text-emerald-600' },
                        { labelVi: 'Vàng (SJC / XAU)', labelEn: 'Gold (SJC / XAU)', pct: 20, color: 'text-amber-600' },
                        { labelVi: 'Crypto (BTC / ADA)', labelEn: 'Crypto (BTC / ADA)', pct: 15, color: 'text-purple-600' },
                      ]
                    : [
                        { labelVi: 'Cổ phiếu tăng trưởng', labelEn: 'Growth Equities', pct: 45, color: 'text-[#146EBE]' },
                        { labelVi: 'Crypto & DeFi', labelEn: 'Crypto & DeFi', pct: 30, color: 'text-purple-600' },
                        { labelVi: 'Vàng phòng vệ', labelEn: 'Gold Hedge', pct: 15, color: 'text-amber-600' },
                        { labelVi: 'Tiền mặt dự phòng', labelEn: 'Cash Reserve', pct: 10, color: 'text-emerald-600' },
                      ]
                ).map((item) => (
                  <div
                    key={item.labelEn}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800"
                  >
                    <span className="font-medium">
                      {isEn ? item.labelEn : item.labelVi} ({item.pct}%)
                    </span>
                    <span className={`font-bold tabular-nums ${item.color}`}>
                      {fmtVnd((principal * item.pct) / 100, isEn)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* 2. GOLD */}
        {activeType === 'gold' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-600" />
              {isEn ? 'Gold Breakeven & Spread Calculator' : 'Tính Mua Vàng, Hòa vốn & Độ vênh'}
            </h2>
            <div className="space-y-3 text-xs">
              {bundle.gold.vnGoldItems.length > 0 && (
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Gold Type' : 'Loại vàng'}</label>
                  <select
                    value={selectedGoldIdx}
                    onChange={(e) => setSelectedGoldIdx(Number(e.target.value) || 0)}
                    className={inputClass}
                  >
                    {bundle.gold.vnGoldItems.map((g, idx) => (
                      <option key={g.name} value={idx}>
                        {localizeGoldProductName(g.name, isEn)} ({fmtVnd(g.sellVnd, isEn)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Quantity' : 'Số lượng'}</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.5}
                    value={goldQty}
                    onChange={(e) => setGoldQty(Math.max(0.1, Number(e.target.value) || 0.1))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Unit' : 'Đơn vị'}</label>
                  <select
                    value={goldUnit}
                    onChange={(e) => setGoldUnit(e.target.value as 'luong' | 'chi')}
                    className={inputClass}
                  >
                    <option value="luong">{isEn ? 'Tael (Lượng)' : 'Lượng (Cây)'}</option>
                    <option value="chi">{isEn ? 'Mace (Chỉ)' : 'Chỉ (1/10 lượng)'}</option>
                  </select>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'Est. Purchase Cost' : 'Tổng tiền mua vào'}</span>
                  <strong className="tabular-nums text-amber-700 dark:text-amber-300">{fmtVnd(goldCalc.totalCost, isEn)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'Buy-Sell Gap (Breakeven)' : 'Chênh lệch Mua–Bán (Hòa vốn)'}</span>
                  <strong className="tabular-nums text-rose-600">
                    -{fmtVnd(goldCalc.shopSpreadLoss, isEn)} (+{goldCalc.breakevenGainPct.toFixed(2)}%)
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'Premium vs World XAU' : 'Đắt hơn Vàng Thế giới'}</span>
                  <strong className="tabular-nums">{fmtVnd(goldCalc.worldGapTotal, isEn)}</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 3. CRYPTO */}
        {activeType === 'crypto' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              {isEn ? `Position & Risk/Reward (${cryptoCalc.pair})` : `Tính Lệnh & Cắt lỗ / Chốt lời (${cryptoCalc.pair})`}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">
                  {isEn ? 'Position Size (USD)' : 'Vốn vào lệnh (USD)'}
                </label>
                <input
                  type="number"
                  step={100}
                  min={10}
                  value={cryptoBudgetUsd}
                  onChange={(e) => setCryptoBudgetUsd(Math.max(10, Number(e.target.value) || 10))}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">Stop-Loss (%)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    max={90}
                    value={stopLossPct}
                    onChange={(e) => setStopLossPct(Math.max(0.5, Number(e.target.value) || 0.5))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Take-Profit (%)</label>
                  <input
                    type="number"
                    step={1}
                    min={1}
                    max={500}
                    value={takeProfitPct}
                    onChange={(e) => setTakeProfitPct(Math.max(1, Number(e.target.value) || 1))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-ink-500">{isEn ? 'Quantity' : 'Số lượng nhận'}</span>
                  <strong>{cryptoCalc.units.toFixed(cryptoCalc.price < 5 ? 2 : 5)} {cryptoCalc.pair.split('/')[0]}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-rose-600">Stop-Loss ({fmtUsd(cryptoCalc.slPrice, cryptoCalc.price < 5 ? 4 : 2)})</span>
                  <strong className="text-rose-600">-{fmtUsd(cryptoCalc.maxLossUsd)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-600">Take-Profit ({fmtUsd(cryptoCalc.tpPrice, cryptoCalc.price < 5 ? 4 : 2)})</span>
                  <strong className="text-emerald-600">+{fmtUsd(cryptoCalc.estProfitUsd)}</strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-paper-200 dark:border-ink-800">
                  <span className="text-ink-500">{isEn ? 'Risk : Reward Ratio' : 'Tỷ lệ Rủi ro : Lợi nhuận'}</span>
                  <strong className="text-[#146EBE]">1 : {cryptoCalc.rrRatio.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 4. FOREX */}
        {activeType === 'forex' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-editorial-teal" />
              {isEn ? 'Cross-Border Payment Cost Estimator' : 'Ước tính Chi phí Thanh toán Quốc tế'}
            </h2>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Payment (USD)' : 'Số tiền cần chi (USD)'}</label>
                  <input
                    type="number"
                    min={10}
                    step={50}
                    value={payUsdAmount}
                    onChange={(e) => setPayUsdAmount(Math.max(10, Number(e.target.value) || 10))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Card FX Fee (%)' : 'Phí thẻ quốc tế (%)'}</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    step={0.1}
                    value={cardFeePct}
                    onChange={(e) => setCardFeePct(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-editorial-teal/10 dark:bg-emerald-950/30 border border-editorial-teal/30 space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'VCB Bank Transfer' : 'Chuyển khoản Vietcombank'}</span>
                  <strong>{fmtVnd(forexCalc.transferVnd, isEn)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? `Intl Card (+${cardFeePct}% fee)` : `Quẹt thẻ quốc tế (+${cardFeePct}%)`}</span>
                  <strong className="text-amber-700 dark:text-amber-300">{fmtVnd(forexCalc.cardVnd, isEn)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'Card Fee Difference' : 'Chênh lệch phí thẻ'}</span>
                  <strong className="text-rose-600">+{fmtVnd(forexCalc.extraCardCost, isEn)}</strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-editorial-teal/20">
                  <span className="text-ink-500">{isEn ? 'If USD/VND +2%' : 'Kịch bản tỷ giá +2%'}</span>
                  <strong>{fmtVnd(forexCalc.fxShockPlus2, isEn)}</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 5. STOCK */}
        {activeType === 'stock' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#146EBE]" />
              {isEn ? 'Monthly Equity DCA & Dividend Planner' : 'Tích sản Cổ phiếu Định kỳ (DCA)'}
            </h2>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Initial (VND)' : 'Vốn ban đầu (VND)'}</label>
                  <input
                    type="number"
                    step={5000000}
                    value={principal}
                    onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Monthly Add (VND)' : 'Góp mỗi tháng (VND)'}</label>
                  <input
                    type="number"
                    step={1000000}
                    value={monthlyDcaVnd}
                    onChange={(e) => setMonthlyDcaVnd(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Target CAGR (%/yr)' : 'Lợi suất kỳ vọng (%/năm)'}</label>
                  <input
                    type="number"
                    step={0.5}
                    value={stockCagrPct}
                    onChange={(e) => setStockCagrPct(Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Horizon (Years)' : 'Số năm tích sản'}</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={years}
                    onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#146EBE]/10 border border-[#146EBE]/30 space-y-1.5 tabular-nums">
                <div className="text-[11px] text-ink-500">{isEn ? 'Projected Portfolio Value' : 'Tổng tài sản dự kiến'}</div>
                <div className="text-xl font-bold text-[#146EBE] dark:text-sky-300">{fmtVnd(stockDca.totalValue, isEn)}</div>
                <div className="flex justify-between text-[11px] pt-1 border-t border-[#146EBE]/20">
                  <span>{isEn ? 'Total Principal' : 'Tổng vốn tự góp'}: <strong>{fmtVnd(stockDca.totalContributed, isEn)}</strong></span>
                  <span className="text-emerald-600">{isEn ? 'Gain' : 'Lãi kép'}: <strong>+{fmtVnd(stockDca.compoundGain, isEn)}</strong></span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 6. INTEREST RATE */}
        {activeType === 'interest_rate' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Landmark className="w-4 h-4 text-emerald-600" />
              {isEn ? 'Deposit Yield & Real Return (vs CPI)' : 'Tính Tiền gửi Tiết kiệm & Lãi thực dương'}
            </h2>
            <div className="space-y-3 text-xs">
              <div className="px-3 py-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {depositCalc.bankName} ({rateChannel === 'online' ? 'Online' : isEn ? 'Counter' : 'Tại quầy'})
                </span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {depositCalc.effectiveRate.toFixed(2)}%/yr
                </span>
              </div>
              <div>
                <label className="font-semibold block mb-1">{isEn ? 'Deposit Amount (VND)' : 'Số tiền gửi (VND)'}</label>
                <input
                  type="number"
                  step={10000000}
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">{isEn ? 'Term (Months)' : 'Kỳ hạn gửi'}</label>
                <div className="grid grid-cols-5 gap-1">
                  {([1, 3, 6, 12, 24] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDepositMonths(m)}
                      className={`py-1.5 rounded-lg font-semibold border transition-colors ${
                        depositMonths === m
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {m}T
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-ink-500">{isEn ? 'Total Interest Earned' : 'Tổng tiền lãi cuối kỳ'}</span>
                  <strong className="text-emerald-600 text-sm">+{fmtVnd(depositCalc.grossInterest, isEn)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">{isEn ? 'Avg. Monthly Interest' : 'Bình quân mỗi tháng'}</span>
                  <strong>{fmtVnd(depositCalc.monthlyAvgInterest, isEn)}</strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-paper-200 dark:border-ink-800">
                  <span className="text-ink-500">{isEn ? `Real Yield (after ${effectiveInflationPct.toFixed(1)}% CPI)` : `Lãi thực dương (trừ CPI ${effectiveInflationPct.toFixed(1)}%)`}</span>
                  <strong className={depositCalc.realRate >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                    {depositCalc.realRate >= 0 ? '+' : ''}{depositCalc.realRate.toFixed(2)}%/yr
                  </strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 7. MACRO */}
        {activeType === 'macro' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Flame className="w-4 h-4 text-purple-600" />
              {isEn ? 'Inflation & Purchasing Power Erosion' : 'Tính Bào mòn Lạm phát & Sức mua Thực'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{isEn ? 'Cash / Savings Today (VND)' : 'Giá trị tiền hiện tại (VND)'}</label>
                <input
                  type="number"
                  step={10000000}
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'CPI Inflation (%/yr)' : 'Lạm phát CPI (%/năm)'}</label>
                  <input
                    type="number"
                    step={0.1}
                    value={effectiveInflationPct}
                    onChange={(e) => setCustomInflationPct(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Years' : 'Số năm'}</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={years}
                    onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-300/60 dark:border-purple-800 space-y-1.5 tabular-nums">
                <div className="text-[11px] text-ink-500">{isEn ? 'Real Purchasing Power Left' : 'Sức mua thực tế còn lại'}</div>
                <div className="text-xl font-bold text-purple-700 dark:text-purple-300">
                  {fmtVnd(macroCalc.realPurchasingPower, isEn)}
                </div>
                <div className="flex justify-between text-[11px] pt-1 border-t border-purple-200 dark:border-purple-900">
                  <span>{isEn ? 'Purchasing Power Lost' : 'Bị lạm phát bào mòn'}</span>
                  <strong className="text-rose-600">-{fmtVnd(macroCalc.erodedAmount, isEn)} (-{macroCalc.lossPct.toFixed(1)}%)</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 8. DEFI */}
        {activeType === 'defi' && (
          <>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600" />
              {isEn ? 'DeFi APY & Impermanent Loss Calculator' : 'Tính Lợi suất DeFi & Tổn thất Tạm thời (IL)'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{isEn ? 'Pool Liquidity (USD)' : 'Vốn nạp Pool (USD)'}</label>
                <input
                  type="number"
                  step={100}
                  min={50}
                  value={defiCapitalUsd}
                  onChange={(e) => setDefiCapitalUsd(Math.max(50, Number(e.target.value) || 50))}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Pool APY (%/yr)' : 'Lợi suất Pool APY (%)'}</label>
                  <input
                    type="number"
                    step={0.5}
                    value={defiApyPct}
                    onChange={(e) => setDefiApyPct(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{isEn ? 'Token Price Move (%)' : 'Biến động giá Token (%)'}</label>
                  <input
                    type="number"
                    step={5}
                    min={-85}
                    max={500}
                    value={priceMovePct}
                    onChange={(e) => setPriceMovePct(Math.max(-85, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-300/60 dark:border-sky-800 space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'Single-Staking Yield (1Y)' : 'Lãi Single-Staking (1 năm)'}</span>
                  <strong className="text-emerald-600">+{fmtUsd(defiCalc.stakingProfitUsd)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600 dark:text-ink-300">{isEn ? 'AMM Impermanent Loss' : 'Tổn thất tạm thời (IL)'}</span>
                  <strong className="text-rose-600">-{defiCalc.ilPct.toFixed(2)}%</strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-sky-200 dark:border-sky-900">
                  <span className="text-ink-500">{isEn ? 'LP Net Profit vs Hold' : 'Lãi ròng LP (sau trừ IL)'}</span>
                  <strong className={defiCalc.lpNetUsd >= 0 ? 'text-sky-700 dark:text-sky-300' : 'text-rose-600'}>
                    {defiCalc.lpNetUsd >= 0 ? '+' : ''}{fmtUsd(defiCalc.lpNetUsd)}
                  </strong>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* CARD 2: CONTEXTUAL PRACTICE SIMULATOR CTA */}
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-3">
        <h3 className="font-serif text-lg font-bold flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#146EBE]" />
          {isEn ? ctaSpec.titleEn : ctaSpec.titleVi}
        </h3>
        <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
          {isEn ? ctaSpec.descEn : ctaSpec.descVi}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            to={ctaSpec.primaryTo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold transition-colors"
          >
            {isEn ? ctaSpec.primaryEn : ctaSpec.primaryVi}
          </Link>
          <Link
            to={ctaSpec.secondaryTo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:border-[#146EBE] transition-colors"
          >
            {isEn ? ctaSpec.secondaryEn : ctaSpec.secondaryVi}
          </Link>
        </div>
      </div>
    </aside>
  );
};
