import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  Gavel,
  Hash,
  Radar,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  compareTaxStrategies,
  diagnoseLegalRiskAndAml,
  evaluateVaspLicenseReadiness,
  KEY_NUMBER_CATEGORY_META,
  LEGAL_KEY_NUMBERS,
  VIOLATION_SCENARIOS,
  type KeyNumberCategory,
  type ViolationScenarioId,
} from './digitalAssetLegalQuantitative.ts';

function fmtVnd(v: number): string {
  return `${Math.round(v).toLocaleString('vi-VN')} đ`;
}

// ============================================================================
// 1. BẢNG TRA CỨU ĐỊNH LƯỢNG "CÁC CON SỐ PHÁP LÝ CỐT LÕI"
// ============================================================================

interface LegalKeyNumbersAtlasProps {
  onJumpSimulator?: (sim: 'vasp' | 'tax' | 'sanctions') => void;
}

export const LegalKeyNumbersAtlas: React.FC<LegalKeyNumbersAtlasProps> = ({
  onJumpSimulator,
}) => {
  const [cat, setCat] = useState<KeyNumberCategory | 'all'>('all');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return LEGAL_KEY_NUMBERS.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!kw) return true;
      return [item.figure, item.title, item.citation, item.explanation, item.practicalImpact]
        .join(' ')
        .toLowerCase()
        .includes(kw);
    });
  }, [cat, q]);

  const simLabels: Record<'vasp' | 'tax' | 'sanctions', string> = {
    vasp: 'Mô phỏng Cấp phép Sàn 10.000 tỷ',
    tax: 'Mô phỏng Thuế 0,1% vs 20%',
    sanctions: 'Chẩn đoán Chế tài & AML',
  };

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Hash className="w-5 h-5 text-[#146EBE]" />
            Từ điển Định lượng: {LEGAL_KEY_NUMBERS.length} Con số Pháp lý Bắt buộc Nhớ
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
            Toàn bộ ngưỡng vốn, tỷ lệ sở hữu, thuế suất, bậc phạt tiền, khung năm tù và hạn mức báo cáo PCRT gắn điều khoản gốc.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm con số (10.000, 49%, 400tr, 0,1%...)"
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCat('all')}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
            cat === 'all'
              ? 'bg-ink-900 text-white dark:bg-paper-100 dark:text-ink-950'
              : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300'
          }`}
        >
          Tất cả ({LEGAL_KEY_NUMBERS.length})
        </button>
        {(Object.keys(KEY_NUMBER_CATEGORY_META) as KeyNumberCategory[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setCat(k)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
              cat === k
                ? 'bg-[#146EBE] text-white'
                : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300'
            }`}
          >
            {KEY_NUMBER_CATEGORY_META[k].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const meta = KEY_NUMBER_CATEGORY_META[item.category];
          return (
            <article
              key={item.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                    style={{ backgroundColor: `${meta.color}18`, color: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[10px] font-mono text-ink-500 dark:text-ink-400 text-right">
                    {item.citation}
                  </span>
                </div>

                <div className="font-serif font-bold text-2xl text-ink-950 dark:text-paper-50 tabular-nums tracking-tight">
                  {item.figure}
                </div>

                <h3 className="font-bold text-xs sm:text-[13px] text-ink-900 dark:text-paper-100 leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                  {item.explanation}
                </p>

                <div className="rounded-lg bg-paper-100 dark:bg-ink-900 p-2.5 text-[11px] text-ink-700 dark:text-ink-300 leading-relaxed">
                  <strong className="text-ink-900 dark:text-paper-100">Tác động thực tế:</strong>{' '}
                  {item.practicalImpact}
                </div>
              </div>

              {onJumpSimulator && (
                <button
                  type="button"
                  onClick={() => onJumpSimulator(item.relatedSimulator)}
                  className="text-left text-[11px] font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                >
                  → Thử trên {simLabels[item.relatedSimulator]}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

// ============================================================================
// 2. SIMULATOR THẨM ĐỊNH CẤP PHÉP SÀN VASP 10.000 TỶ (NQ 05/2025/NQ-CP)
// ============================================================================

export const VaspLicenseSimulator: React.FC = () => {
  const [capitalB, setCapitalB] = useState(10500);
  const [corpPct, setCorpPct] = useState(75);
  const [instPct, setInstPct] = useState(45);
  const [instCount, setInstCount] = useState(3);
  const [folPct, setFolPct] = useState(30);
  const [secLevel, setSecLevel] = useState(4);
  const [itStaff, setItStaff] = useState(14);
  const [secStaff, setSecStaff] = useState(12);
  const [ceoYears, setCeoYears] = useState(5);

  const applyPreset = (preset: 'scex_pass' | 'foreign_over' | 'startup_under') => {
    if (preset === 'scex_pass') {
      setCapitalB(10500);
      setCorpPct(80);
      setInstPct(50);
      setInstCount(3);
      setFolPct(30);
      setSecLevel(4);
      setItStaff(15);
      setSecStaff(14);
      setCeoYears(6);
    } else if (preset === 'foreign_over') {
      setCapitalB(12000);
      setCorpPct(70);
      setInstPct(40);
      setInstCount(2);
      setFolPct(55);
      setSecLevel(4);
      setItStaff(12);
      setSecStaff(10);
      setCeoYears(4);
    } else {
      setCapitalB(3500);
      setCorpPct(50);
      setInstPct(20);
      setInstCount(1);
      setFolPct(20);
      setSecLevel(3);
      setItStaff(6);
      setSecStaff(5);
      setCeoYears(1);
    }
  };

  const result = useMemo(
    () =>
      evaluateVaspLicenseReadiness({
        charterCapitalBillionVnd: capitalB,
        corporateSharePct: corpPct,
        institutionalSharePct: Math.min(corpPct, instPct),
        institutionalCount: instCount,
        foreignSharePct: folPct,
        infoSecLevel: secLevel,
        itSecurityCertStaff: itStaff,
        securitiesLicenseStaff: secStaff,
        ceoExperienceYears: ceoYears,
      }),
    [capitalB, corpPct, instPct, instCount, folPct, secLevel, itStaff, secStaff, ceoYears],
  );

  const effectiveInstPct = Math.min(corpPct, instPct);
  const otherCorpPct = Math.max(0, corpPct - effectiveInstPct);
  const individualPct = Math.max(0, 100 - corpPct);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Mô phỏng Định lượng 01 • Nghị quyết 05/2025/NQ-CP (Điều 8)
          </span>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
            <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            Bộ Thẩm định 8 Điều kiện Cấp phép Sàn Tài sản mã hóa (VASP)
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('scex_pass')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600/12 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25 hover:bg-emerald-600/20"
          >
            Mẫu 1: Liên danh Đạt chuẩn (10.500 tỷ)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('foreign_over')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-600/12 text-amber-800 dark:text-amber-300 border border-amber-600/25 hover:bg-amber-600/20"
          >
            Mẫu 2: Vượt trần Khối ngoại (55% FOL)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('startup_under')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600/12 text-red-800 dark:text-red-300 border border-red-600/25 hover:bg-red-600/20"
          >
            Mẫu 3: Startup thiếu vốn & ATTT
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders */}
        <div className="lg:col-span-6 space-y-3.5 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>1. Vốn điều lệ thực góp bằng VNĐ (Chuẩn ≥ 10.000 tỷ)</span>
              <strong className="font-mono text-sm text-ink-950 dark:text-paper-50">
                {capitalB.toLocaleString('vi-VN')} tỷ đ
              </strong>
            </div>
            <input
              type="range"
              min={1000}
              max={20000}
              step={500}
              value={capitalB}
              onChange={(e) => setCapitalB(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>2. Cổ đông Tổ chức (≥ 65%)</span>
                <strong className="font-mono">{corpPct}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={corpPct}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCorpPct(next);
                  if (instPct > next) setInstPct(next);
                }}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>3. Vốn Định chế TC/CN (≥ 35%)</span>
                <strong className="font-mono">{effectiveInstPct}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={effectiveInstPct}
                onChange={(e) => setInstPct(Math.min(corpPct, Number(e.target.value)))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>4. Số định chế góp vốn (≥ 2)</span>
                <strong className="font-mono">{instCount} tổ chức</strong>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={1}
                value={instCount}
                onChange={(e) => setInstCount(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>5. Sở hữu Nước ngoài (≤ 49%)</span>
                <strong className="font-mono">{folPct}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={folPct}
                onChange={(e) => setFolPct(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>6. Cấp độ ATTT hệ thống (≥ Cấp 4)</span>
                <strong className="font-mono">Cấp {secLevel}/5</strong>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={secLevel}
                onChange={(e) => setSecLevel(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>7. Kinh nghiệm CEO (≥ 2 năm)</span>
                <strong className="font-mono">{ceoYears} năm</strong>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                step={1}
                value={ceoYears}
                onChange={(e) => setCeoYears(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>8a. Nhân sự chứng chỉ ATTT (≥ 10)</span>
                <strong className="font-mono">{itStaff} người</strong>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={itStaff}
                onChange={(e) => setItStaff(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>8b. Nhân sự hành nghề CK (≥ 10)</span>
                <strong className="font-mono">{secStaff} người</strong>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={secStaff}
                onChange={(e) => setSecStaff(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>
          </div>

          {/* Biểu đồ thanh cơ cấu cổ đông trực quan */}
          <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-3.5 space-y-2.5">
            <div className="text-[11px] font-bold text-ink-700 dark:text-paper-300">
              Cấu trúc Vốn quy đổi theo số tiền thực góp ({capitalB.toLocaleString('vi-VN')} tỷ VNĐ)
            </div>
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-paper-200 dark:bg-ink-800">
              <div
                style={{ width: `${effectiveInstPct}%` }}
                className="bg-teal-600 transition-all"
                title={`Định chế TC/CN: ${effectiveInstPct}%`}
              />
              <div
                style={{ width: `${otherCorpPct}%` }}
                className="bg-sky-500 transition-all"
                title={`Pháp nhân khác: ${otherCorpPct}%`}
              />
              <div
                style={{ width: `${individualPct}%` }}
                className="bg-amber-400 transition-all"
                title={`Cá nhân: ${individualPct}%`}
              />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-ink-600 dark:text-ink-400">
              <span>
                <strong className="text-teal-700 dark:text-teal-400">● Định chế TC/CN:</strong>{' '}
                {result.institutionalCapitalBillionVnd.toLocaleString('vi-VN')} tỷ ({effectiveInstPct}%)
              </span>
              <span>
                <strong className="text-sky-600 dark:text-sky-400">● Tổng Pháp nhân:</strong>{' '}
                {result.corporateCapitalBillionVnd.toLocaleString('vi-VN')} tỷ ({corpPct}%)
              </span>
              <span>
                <strong className={folPct <= 49 ? 'text-ink-800 dark:text-paper-200' : 'text-red-600'}>
                  Room Ngoại:
                </strong>{' '}
                {result.foreignCapitalBillionVnd.toLocaleString('vi-VN')} tỷ ({folPct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Kết quả thẩm định 8 tiêu chí */}
        <div className="lg:col-span-6 space-y-3">
          <div
            className={`rounded-xl p-4 border flex items-center justify-between gap-3 ${
              result.eligible
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800'
            }`}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Kết luận Hồ sơ Thẩm định Sơ bộ (Bộ Tài chính / UBCKNN)
              </div>
              <div
                className={`font-serif font-bold text-lg mt-0.5 ${
                  result.eligible
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-red-800 dark:text-red-300'
                }`}
              >
                {result.eligible
                  ? 'ĐỦ ĐIỀU KIỆN ĐỊNH LƯỢNG NỘP HỒ SƠ THÍ ĐIỂM'
                  : `CHƯA ĐẠT (${result.passedCount}/${result.totalCriteria} tiêu chí đạt chuẩn)`}
              </div>
            </div>
            <div className="font-mono font-bold text-2xl tabular-nums text-ink-950 dark:text-paper-50">
              {result.passedCount}/{result.totalCriteria}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {result.checks.map((chk) => (
              <div
                key={chk.id}
                className={`rounded-xl border p-3 text-xs space-y-1 ${
                  chk.passed
                    ? 'border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60'
                    : 'border-red-300 dark:border-red-900/70 bg-red-50/60 dark:bg-red-950/20'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <strong className="text-ink-900 dark:text-paper-100 leading-snug">{chk.label}</strong>
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                </div>
                <div className="flex justify-between text-[11px] font-mono text-ink-600 dark:text-ink-400">
                  <span>Chuẩn: {chk.targetText}</span>
                  <span className="font-bold text-ink-900 dark:text-paper-100">{chk.actualText}</span>
                </div>
                <p
                  className={`text-[11px] leading-snug ${
                    chk.passed ? 'text-ink-600 dark:text-ink-400' : 'text-red-700 dark:text-red-300 font-medium'
                  }`}
                >
                  {chk.gapNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 3. SIMULATOR SO SÁNH CHIẾN LƯỢC THUẾ & ĐIỂM HÒA VỐN (TT 32/2026/TT-BTC)
// ============================================================================

export const TaxStrategyCrossoverSimulator: React.FC = () => {
  const [capitalM, setCapitalM] = useState(500); // 500 triệu vốn quay vòng
  const [turnovers, setTurnovers] = useState(20); // 20 vòng mua-bán / năm
  const [grossReturnPct, setGrossReturnPct] = useState(1.2); // +1.2% / vòng
  const [feeSidePct, setFeeSidePct] = useState(0.1); // 0.1% phí sàn mỗi chiều

  const applyPreset = (mode: 'hodl' | 'scalper' | 'bear_loss') => {
    if (mode === 'hodl') {
      setCapitalM(1000);
      setTurnovers(3);
      setGrossReturnPct(20);
      setFeeSidePct(0.1);
    } else if (mode === 'scalper') {
      setCapitalM(500);
      setTurnovers(120);
      setGrossReturnPct(0.45);
      setFeeSidePct(0.08);
    } else {
      setCapitalM(500);
      setTurnovers(25);
      setGrossReturnPct(-2.0);
      setFeeSidePct(0.1);
    }
  };

  const cmp = useMemo(
    () =>
      compareTaxStrategies({
        capitalMillionVnd: capitalM,
        annualTurnovers: turnovers,
        grossReturnPerTurnPct: grossReturnPct,
        exchangeFeePerSidePct: feeSidePct,
      }),
    [capitalM, turnovers, grossReturnPct, feeSidePct],
  );

  const maxTaxBar = Math.max(1, cmp.retailTaxVnd, cmp.enterpriseTaxVnd);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
            Mô phỏng Định lượng 02 • Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC
          </span>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
            <TrendingUp className="w-5 h-5 text-violet-700 dark:text-violet-400" />
            So sánh Gánh nặng Thuế theo Vòng quay Vốn: Cá nhân (0,1% Doanh thu) vs Doanh nghiệp VN (20% Lợi nhuận)
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('hodl')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-violet-600/12 text-violet-800 dark:text-violet-300 border border-violet-600/25"
          >
            Kịch bản HODL (3 vòng/năm, +20%/vòng)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('scalper')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-600/12 text-sky-800 dark:text-sky-300 border border-sky-600/25"
          >
            Day Trader Lướt sóng (120 vòng/năm, +0,45%)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('bear_loss')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600/12 text-red-800 dark:text-red-300 border border-red-600/25"
          >
            Cắt lỗ Thị trường Giảm (-2%/vòng)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Vốn gốc quay vòng mỗi lệnh</span>
              <strong className="font-mono text-sm">{capitalM.toLocaleString('vi-VN')} triệu đ</strong>
            </div>
            <input
              type="range"
              min={50}
              max={5000}
              step={50}
              value={capitalM}
              onChange={(e) => setCapitalM(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Số vòng mua – bán trong năm (Turnover)</span>
              <strong className="font-mono text-sm">{turnovers} vòng / năm</strong>
            </div>
            <input
              type="range"
              min={1}
              max={250}
              step={1}
              value={turnovers}
              onChange={(e) => setTurnovers(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Tỷ suất lãi / lỗ gộp trung bình mỗi vòng</span>
              <strong
                className={`font-mono text-sm ${
                  grossReturnPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600'
                }`}
              >
                {grossReturnPct > 0 ? `+${grossReturnPct.toFixed(2)}%` : `${grossReturnPct.toFixed(2)}%`}
              </strong>
            </div>
            <input
              type="range"
              min={-10}
              max={30}
              step={0.05}
              value={grossReturnPct}
              onChange={(e) => setGrossReturnPct(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Phí giao dịch sàn mỗi chiều (chưa gồm 10% GTGT phí)</span>
              <strong className="font-mono text-sm">{feeSidePct.toFixed(2)}%</strong>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.5}
              step={0.02}
              value={feeSidePct}
              onChange={(e) => setFeeSidePct(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div className="rounded-xl bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-800 p-3.5 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-ink-500">Tổng doanh thu bán lũy kế cả năm:</span>
              <strong className="font-mono">{fmtVnd(cmp.totalSellRevenueVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Tổng phí sàn (đã gồm 10% GTGT dịch vụ):</span>
              <strong className="font-mono">{fmtVnd(cmp.totalExchangeFeeIncVatVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Biên lãi gộp tối thiểu để Cá nhân hòa vốn/lệnh:</span>
              <strong className="font-mono text-violet-700 dark:text-violet-300">
                +{cmp.breakEvenGrossReturnPerTurnRetailPct.toFixed(3)}% / vòng
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Ngưỡng giao cắt toán học (0,1% DT = 20% LN):</span>
              <strong className="font-mono">0,50% lãi ròng / doanh thu</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Cột Cá nhân */}
            <div className="rounded-xl border border-violet-300 dark:border-violet-800 bg-white dark:bg-ink-950/70 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                Cá nhân & Tổ chức NN (0,1% / lần bán)
              </div>
              <div>
                <span className="text-[11px] text-ink-500 block">Tổng thuế khấu trừ tại nguồn</span>
                <strong className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 tabular-nums">
                  {fmtVnd(cmp.retailTaxVnd)}
                </strong>
              </div>
              <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                <div
                  className="h-full bg-violet-600 transition-all"
                  style={{ width: `${Math.min(100, (cmp.retailTaxVnd / maxTaxBar) * 100)}%` }}
                />
              </div>
              <div className="pt-1 border-t border-paper-200 dark:border-ink-800 flex justify-between text-xs">
                <span className="text-ink-600 dark:text-ink-400">Lãi / Lỗ ròng bỏ túi:</span>
                <strong
                  className={`font-mono ${
                    cmp.retailNetAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(cmp.retailNetAfterTaxVnd)}
                </strong>
              </div>
            </div>

            {/* Cột Doanh nghiệp VN */}
            <div className="rounded-xl border border-teal-300 dark:border-teal-800 bg-white dark:bg-ink-950/70 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Doanh nghiệp Nội địa (20% Lợi nhuận ròng)
              </div>
              <div>
                <span className="text-[11px] text-ink-500 block">Thuế TNDN quyết toán năm</span>
                <strong className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 tabular-nums">
                  {fmtVnd(cmp.enterpriseTaxVnd)}
                </strong>
              </div>
              <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all"
                  style={{ width: `${Math.min(100, (cmp.enterpriseTaxVnd / maxTaxBar) * 100)}%` }}
                />
              </div>
              <div className="pt-1 border-t border-paper-200 dark:border-ink-800 flex justify-between text-xs">
                <span className="text-ink-600 dark:text-ink-400">Lãi / Lỗ ròng sau thuế:</span>
                <strong
                  className={`font-mono ${
                    cmp.enterpriseNetAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(cmp.enterpriseNetAfterTaxVnd)}
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#146EBE]/25 bg-[#146EBE]/8 dark:bg-sky-950/30 p-4 text-xs sm:text-sm text-ink-900 dark:text-paper-100 leading-relaxed space-y-1.5">
            <div className="font-bold text-[#146EBE] dark:text-sky-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              Phân tích Định lượng Tự động
            </div>
            <p>{cmp.insightText}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 4. MÁY CHẨN ĐOÁN CHẾ TÀI HÀNH CHÍNH – HÌNH SỰ & RADAR AML/PCRT
// ============================================================================

export const LegalRiskAndAmlSimulator: React.FC = () => {
  const [actorType, setActorType] = useState<'individual' | 'organization'>('individual');
  const [scenario, setScenario] = useState<ViolationScenarioId>('offshore_unlicensed_trade');
  const [amountM, setAmountM] = useState<number>(450);
  const [channel, setChannel] = useState<'domestic_bank' | 'cross_border_wire' | 'onchain_only'>(
    'domestic_bank',
  );

  const diag = useMemo(
    () =>
      diagnoseLegalRiskAndAml({
        actorType,
        scenario,
        amountMillionVnd: amountM,
        transferChannel: channel,
      }),
    [actorType, scenario, amountM, channel],
  );

  const badgeStyle =
    diag.severity === 'safe'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300'
      : diag.severity === 'criminal_danger'
        ? 'bg-red-100 text-red-900 dark:bg-red-950/70 dark:text-red-200 border-red-400'
        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border-amber-300';

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="border-b border-paper-200 dark:border-ink-800 pb-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
          Mô phỏng Định lượng 03 • Nghị định 284/2026/NĐ-CP • BLHS (Đ.206, 290, 324) • QĐ 11/2023 & TT 09/2023
        </span>
        <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
          <Gavel className="w-5 h-5 text-red-700 dark:text-red-400" />
          Máy Chẩn đoán Khung Phạt Hành chính, Ranh giới Hình sự & Ngưỡng Báo cáo AML/PCRT
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input controls */}
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div className="space-y-1.5">
            <span className="font-bold text-ink-700 dark:text-paper-300 block">
              1. Chủ thể thực hiện (Khoản 1 Điều 4 NĐ 284: Cá nhân = 1/2 Tổ chức)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActorType('individual')}
                className={`py-2 px-3 rounded-xl font-bold border transition-colors ${
                  actorType === 'individual'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
                }`}
              >
                Cá nhân (Trần 100tr)
              </button>
              <button
                type="button"
                onClick={() => setActorType('organization')}
                className={`py-2 px-3 rounded-xl font-bold border transition-colors ${
                  actorType === 'organization'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
                }`}
              >
                Tổ chức (Trần 200tr)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-ink-700 dark:text-paper-300 block">
              2. Chọn kịch bản giao dịch / hành vi cần kiểm tra
            </label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as ViolationScenarioId)}
              className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-semibold text-ink-900 dark:text-paper-100"
            >
              {VIOLATION_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  [{sc.group}] {sc.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>3. Quy mô giao dịch / Thiệt hại / Chiếm đoạt</span>
              <strong className="font-mono text-sm text-ink-950 dark:text-paper-50">
                {amountM.toLocaleString('vi-VN')} triệu đ
              </strong>
            </div>
            <input
              type="range"
              min={10}
              max={3500}
              step={10}
              value={amountM}
              onChange={(e) => setAmountM(Number(e.target.value))}
              className="w-full accent-red-700"
            />
            <div className="flex flex-wrap gap-1 pt-1">
              {[20, 60, 120, 250, 420, 550, 1200, 3200].map((presetVal) => (
                <button
                  key={presetVal}
                  type="button"
                  onClick={() => setAmountM(presetVal)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                    amountM === presetVal
                      ? 'bg-ink-900 text-white dark:bg-paper-100 dark:text-ink-950 border-transparent'
                      : 'bg-white dark:bg-ink-950 text-ink-600 dark:text-ink-300 border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {presetVal >= 1000 ? `${(presetVal / 1000).toFixed(1)} tỷ` : `${presetVal}tr`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="font-bold text-ink-700 dark:text-paper-300 block">
              4. Kênh thanh toán / Luân chuyển dòng tiền
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'domestic_bank' as const, label: 'NH Nội địa' },
                { id: 'cross_border_wire' as const, label: 'Quốc tế (USD)' },
                { id: 'onchain_only' as const, label: 'On-chain ví' },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                    channel === ch.id
                      ? 'bg-[#146EBE] text-white border-[#146EBE]'
                      : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnosis results */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className={`rounded-xl border p-4 space-y-1.5 ${badgeStyle}`}>
            <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              {diag.severity === 'safe' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
              Khung Xử phạt Vi phạm Hành chính Dự kiến
            </div>
            <div className="font-serif font-bold text-xl">{diag.adminFineRangeText}</div>
          </div>

          {diag.criminalExposureText && (
            <div className="rounded-xl border border-red-400 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 space-y-1 text-xs sm:text-sm text-red-950 dark:text-red-200">
              <div className="font-bold uppercase text-[11px] tracking-wider flex items-center gap-1.5 text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4" />
                Cảnh báo Ranh giới Truy cứu Trách nhiệm Hình sự (BLHS)
              </div>
              <p className="font-semibold leading-relaxed">{diag.criminalExposureText}</p>
            </div>
          )}

          <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-4 space-y-2 text-xs">
            <div className="font-bold text-ink-900 dark:text-paper-100">
              Hình phạt bổ sung & Biện pháp khắc phục hậu quả / Lưu ý thực thi
            </div>
            <ul className="list-disc pl-4 space-y-1 text-ink-700 dark:text-ink-300 leading-relaxed">
              {diag.remedialMeasures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>

          {/* Radar 3 ngưỡng AML/PCRT */}
          <div className="rounded-xl border border-amber-300/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-2.5 text-xs">
            <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Radar className="w-4 h-4" />
              Radar Kiểm tra 3 Ngưỡng Báo cáo Phòng, chống Rửa tiền (AML/PCRT)
            </div>
            <div className="space-y-2">
              {diag.amlFlags.map((fl) => (
                <div
                  key={fl.code}
                  className={`rounded-lg p-2.5 border flex items-start justify-between gap-2 ${
                    fl.triggered
                      ? 'bg-amber-100/80 dark:bg-amber-900/40 border-amber-400 text-amber-950 dark:text-amber-100'
                      : 'bg-white/80 dark:bg-ink-950/60 border-paper-200 dark:border-ink-800 text-ink-600 dark:text-ink-400'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-[11px]">{fl.thresholdText}</div>
                    <p className="text-[11px] leading-snug">{fl.detail}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                      fl.triggered
                        ? 'bg-amber-700 text-white'
                        : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                    }`}
                  >
                    {fl.triggered ? 'KÍCH HOẠT' : 'DƯỚI NGƯỠNG'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <Scale className="w-3.5 h-3.5 text-[#146EBE]" />
            <span className="text-ink-500 font-semibold">Căn cứ áp dụng:</span>
            {diag.citations.map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 font-semibold text-ink-800 dark:text-paper-200"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
