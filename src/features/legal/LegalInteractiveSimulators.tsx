import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  Gavel,
  Hash,
  Radar,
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
  type KeyNumberCategory,
  type ViolationScenarioId,
} from './digitalAssetLegalQuantitative.ts';
import {
  getKeyNumberCategoryMeta,
  getLegalKeyNumbers,
  getViolationScenarios,
} from './i18n/legalQuantI18n.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { CitationBadge, CitationDownloadList } from './LegalCitationLinks.tsx';

function fmtVnd(v: number, lang: SupportedLanguage): string {
  if (lang === 'vi') {
    return `${Math.round(v).toLocaleString('vi-VN')} đ`;
  }
  return `${Math.round(v).toLocaleString('en-US')} VND`;
}

function fmtNum(v: number, lang: SupportedLanguage): string {
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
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
  const { lang } = useTranslation();
  const [cat, setCat] = useState<KeyNumberCategory | 'all'>('all');
  const [q, setQ] = useState('');

  const keyNumbers = useMemo(() => getLegalKeyNumbers(lang), [lang]);
  const categoryMeta = useMemo(() => getKeyNumberCategoryMeta(lang), [lang]);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return keyNumbers.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!kw) return true;
      return [item.figure, item.title, item.citation, item.explanation, item.practicalImpact]
        .join(' ')
        .toLowerCase()
        .includes(kw);
    });
  }, [keyNumbers, cat, q]);

  const simLabels: Record<'vasp' | 'tax' | 'sanctions', string> = {
    vasp: tx({
      vi: 'Mô phỏng Cấp phép Sàn 10.000 tỷ',
      en: '10,000B VND VASP Licensing Simulator',
      zh: '10万亿越南盾VASP牌照模拟器',
    }),
    tax: tx({
      vi: 'Mô phỏng Thuế 0,1% vs 20%',
      en: '0.1% vs 20% Tax Simulator',
      zh: '0.1%与20%税负模拟器',
    }),
    sanctions: tx({
      vi: 'Chẩn đoán Chế tài & AML',
      en: 'Sanctions & AML Diagnostics',
      zh: '处罚与反洗钱诊断工具',
    }),
  };

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Hash className="w-5 h-5 text-[#146EBE]" />
            {tx({
              vi: `Từ điển Định lượng: ${keyNumbers.length} Con số Pháp lý Bắt buộc Nhớ`,
              en: `Quantitative Atlas: ${keyNumbers.length} Essential Legal Figures`,
              zh: `量化法条词典：${keyNumbers.length}个核心必记法律数字`,
            })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
            {tx({
              vi: 'Toàn bộ ngưỡng vốn, tỷ lệ sở hữu, thuế suất, bậc phạt tiền, khung năm tù và hạn mức báo cáo PCRT gắn điều khoản gốc.',
              en: 'All capital thresholds, ownership caps, tax rates, fine brackets, prison sentences, and AML reporting limits linked to source articles.',
              zh: '汇总所有注册资本门槛、持股上限、税率、罚款档位、刑期标准及反洗钱申报限额，均附原始法条出处。',
            })}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tx({
              vi: 'Tìm con số (10.000, 49%, 400tr, 0,1%...)',
              en: 'Search figures (10,000, 49%, 400M, 0.1%...)',
              zh: '搜索数字（10,000、49%、4亿、0.1%...）',
            })}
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
          {tx({
            vi: `Tất cả (${keyNumbers.length})`,
            en: `All (${keyNumbers.length})`,
            zh: `全部（${keyNumbers.length}）`,
          })}
        </button>
        {(Object.keys(categoryMeta) as KeyNumberCategory[]).map((k) => (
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
            {categoryMeta[k].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const meta = categoryMeta[item.category];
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
                  <CitationBadge text={item.citation} className="text-[10px]" />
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
                  <strong className="text-ink-900 dark:text-paper-100">
                    {tx({
                      vi: 'Tác động thực tế:',
                      en: 'Practical Impact:',
                      zh: '实际影响：',
                    })}
                  </strong>{' '}
                  {item.practicalImpact}
                </div>
              </div>

              {onJumpSimulator && (
                <button
                  type="button"
                  onClick={() => onJumpSimulator(item.relatedSimulator)}
                  className="text-left text-[11px] font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                >
                  {tx({
                    vi: `→ Thử trên ${simLabels[item.relatedSimulator]}`,
                    en: `→ Try in ${simLabels[item.relatedSimulator]}`,
                    zh: `→ 前往体验：${simLabels[item.relatedSimulator]}`,
                  })}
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
  const { lang } = useTranslation();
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
    [lang, capitalB, corpPct, instPct, instCount, folPct, secLevel, itStaff, secStaff, ceoYears],
  );

  const effectiveInstPct = Math.min(corpPct, instPct);
  const otherCorpPct = Math.max(0, corpPct - effectiveInstPct);
  const individualPct = Math.max(0, 100 - corpPct);

  const unitBillion = tx({ vi: 'tỷ', en: 'B VND', zh: '十亿' });

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            {tx({
              vi: 'Mô phỏng Định lượng 01 • Nghị quyết 05/2025/NQ-CP (Điều 8)',
              en: 'Quantitative Simulator 01 • Resolution 05/2025/NQ-CP (Article 8)',
              zh: '量化模拟器 01 • 第05/2025/NQ-CP号决议（第8条）',
            })}
          </span>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
            <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            {tx({
              vi: 'Bộ Thẩm định 8 Điều kiện Cấp phép Sàn Tài sản mã hóa (VASP)',
              en: '8-Criteria Crypto Exchange (VASP) Licensing Readiness Evaluator',
              zh: '加密资产交易所（VASP）8项牌照审批条件评估器',
            })}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('scex_pass')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600/12 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25 hover:bg-emerald-600/20"
          >
            {tx({
              vi: 'Mẫu 1: Liên danh Đạt chuẩn (10.500 tỷ)',
              en: 'Preset 1: Compliant Consortium (10,500B)',
              zh: '示例1：达标联合体（10,500十亿）',
            })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('foreign_over')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-600/12 text-amber-800 dark:text-amber-300 border border-amber-600/25 hover:bg-amber-600/20"
          >
            {tx({
              vi: 'Mẫu 2: Vượt trần Khối ngoại (55% FOL)',
              en: 'Preset 2: Exceeds Foreign Cap (55% FOL)',
              zh: '示例2：超出外资上限（55% FOL）',
            })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('startup_under')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600/12 text-red-800 dark:text-red-300 border border-red-600/25 hover:bg-red-600/20"
          >
            {tx({
              vi: 'Mẫu 3: Startup thiếu vốn & ATTT',
              en: 'Preset 3: Underfunded Startup & Low InfoSec',
              zh: '示例3：资本与信安不足的初创企业',
            })}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders */}
        <div className="lg:col-span-6 space-y-3.5 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>
                {tx({
                  vi: '1. Vốn điều lệ thực góp bằng VNĐ (Chuẩn ≥ 10.000 tỷ)',
                  en: '1. Paid-in Charter Capital in VND (Req. ≥ 10,000B)',
                  zh: '1. 实缴越南盾注册资本（标准 ≥ 10,000十亿）',
                })}
              </span>
              <strong className="font-mono text-sm text-ink-950 dark:text-paper-50">
                {tx({
                  vi: `${fmtNum(capitalB, lang)} tỷ đ`,
                  en: `${fmtNum(capitalB, lang)}B VND`,
                  zh: `${fmtNum(capitalB, lang)}十亿越南盾`,
                })}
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
                <span>
                  {tx({
                    vi: '2. Cổ đông Tổ chức (≥ 65%)',
                    en: '2. Corporate Shareholders (≥ 65%)',
                    zh: '2. 机构（法人）股东（≥ 65%）',
                  })}
                </span>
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
                <span>
                  {tx({
                    vi: '3. Vốn Định chế TC/CN (> 35%)',
                    en: '3. Fin./Tech Institutions (> 35%)',
                    zh: '3. 金融/科技机构持股（> 35%）',
                  })}
                </span>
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
                <span>
                  {tx({
                    vi: '4. Số định chế góp vốn (≥ 2)',
                    en: '4. Qualifying Institutions (≥ 2)',
                    zh: '4. 出资机构数量（≥ 2）',
                  })}
                </span>
                <strong className="font-mono">
                  {tx({
                    vi: `${instCount} tổ chức`,
                    en: `${instCount} org(s)`,
                    zh: `${instCount}家机构`,
                  })}
                </strong>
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
                <span>
                  {tx({
                    vi: '5. Sở hữu Nước ngoài (≤ 49%)',
                    en: '5. Foreign Ownership (≤ 49%)',
                    zh: '5. 外资持股比例（≤ 49%）',
                  })}
                </span>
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
                <span>
                  {tx({
                    vi: '6. Cấp độ ATTT hệ thống (≥ Cấp 4)',
                    en: '6. System InfoSec Level (≥ Lvl 4)',
                    zh: '6. 系统信息安全等级（≥ 第4级）',
                  })}
                </span>
                <strong className="font-mono">
                  {tx({
                    vi: `Cấp ${secLevel}/5`,
                    en: `Level ${secLevel}/5`,
                    zh: `第${secLevel}级/5`,
                  })}
                </strong>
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
                <span>
                  {tx({
                    vi: '7. Kinh nghiệm CEO (≥ 2 năm)',
                    en: '7. CEO Experience (≥ 2 yrs)',
                    zh: '7. CEO管理经验（≥ 2年）',
                  })}
                </span>
                <strong className="font-mono">
                  {tx({
                    vi: `${ceoYears} năm`,
                    en: `${ceoYears} yr(s)`,
                    zh: `${ceoYears}年`,
                  })}
                </strong>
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
                <span>
                  {tx({
                    vi: '8a. Nhân sự chứng chỉ ATTT (≥ 10)',
                    en: '8a. Certified InfoSec Staff (≥ 10)',
                    zh: '8a. 信息安全持证人员（≥ 10）',
                  })}
                </span>
                <strong className="font-mono">
                  {tx({
                    vi: `${itStaff} người`,
                    en: `${itStaff} staff`,
                    zh: `${itStaff}人`,
                  })}
                </strong>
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
                <span>
                  {tx({
                    vi: '8b. Nhân sự hành nghề CK (≥ 10)',
                    en: '8b. Licensed Securities Staff (≥ 10)',
                    zh: '8b. 证券从业持证人员（≥ 10）',
                  })}
                </span>
                <strong className="font-mono">
                  {tx({
                    vi: `${secStaff} người`,
                    en: `${secStaff} staff`,
                    zh: `${secStaff}人`,
                  })}
                </strong>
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
              {tx({
                vi: `Cấu trúc Vốn quy đổi theo số tiền thực góp (${fmtNum(capitalB, lang)} tỷ VNĐ)`,
                en: `Paid-in Capital Ownership Breakdown (${fmtNum(capitalB, lang)}B VND)`,
                zh: `按实缴金额折算的股权结构（${fmtNum(capitalB, lang)}十亿越南盾）`,
              })}
            </div>
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-paper-200 dark:bg-ink-800">
              <div
                style={{ width: `${effectiveInstPct}%` }}
                className="bg-teal-600 transition-all"
                title={tx({
                  vi: `Định chế TC/CN: ${effectiveInstPct}%`,
                  en: `Fin./Tech Institutions: ${effectiveInstPct}%`,
                  zh: `金融/科技机构：${effectiveInstPct}%`,
                })}
              />
              <div
                style={{ width: `${otherCorpPct}%` }}
                className="bg-sky-500 transition-all"
                title={tx({
                  vi: `Pháp nhân khác: ${otherCorpPct}%`,
                  en: `Other Corporates: ${otherCorpPct}%`,
                  zh: `其他法人：${otherCorpPct}%`,
                })}
              />
              <div
                style={{ width: `${individualPct}%` }}
                className="bg-amber-400 transition-all"
                title={tx({
                  vi: `Cá nhân: ${individualPct}%`,
                  en: `Individuals: ${individualPct}%`,
                  zh: `自然人：${individualPct}%`,
                })}
              />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-ink-600 dark:text-ink-400">
              <span>
                <strong className="text-teal-700 dark:text-teal-400">
                  {tx({
                    vi: '● Định chế TC/CN:',
                    en: '● Fin./Tech Inst.:',
                    zh: '● 金融/科技机构：',
                  })}
                </strong>{' '}
                {fmtNum(result.institutionalCapitalBillionVnd, lang)} {unitBillion} ({effectiveInstPct}%)
              </span>
              <span>
                <strong className="text-sky-600 dark:text-sky-400">
                  {tx({
                    vi: '● Tổng Pháp nhân:',
                    en: '● Total Corporates:',
                    zh: '● 法人合计：',
                  })}
                </strong>{' '}
                {fmtNum(result.corporateCapitalBillionVnd, lang)} {unitBillion} ({corpPct}%)
              </span>
              <span>
                <strong className={folPct <= 49 ? 'text-ink-800 dark:text-paper-200' : 'text-red-600'}>
                  {tx({
                    vi: 'Room Ngoại:',
                    en: 'Foreign Stake:',
                    zh: '外资持股：',
                  })}
                </strong>{' '}
                {fmtNum(result.foreignCapitalBillionVnd, lang)} {unitBillion} ({folPct}%)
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
                {tx({
                  vi: 'Kết luận Hồ sơ Thẩm định Sơ bộ (Bộ Tài chính / UBCKNN)',
                  en: 'Preliminary Licensing Assessment (MOF / SSC)',
                  zh: '初步审批评估结论（财政部 / 国家证监会）',
                })}
              </div>
              <div
                className={`font-serif font-bold text-lg mt-0.5 ${
                  result.eligible
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-red-800 dark:text-red-300'
                }`}
              >
                {result.eligible
                  ? tx({
                      vi: 'ĐỦ ĐIỀU KIỆN ĐỊNH LƯỢNG NỘP HỒ SƠ THÍ ĐIỂM',
                      en: 'QUANTITATIVELY ELIGIBLE TO APPLY FOR PILOT LICENSE',
                      zh: '满足试点牌照申请的全部量化条件',
                    })
                  : tx({
                      vi: `CHƯA ĐẠT (${result.passedCount}/${result.totalCriteria} tiêu chí đạt chuẩn)`,
                      en: `NOT ELIGIBLE (${result.passedCount}/${result.totalCriteria} criteria met)`,
                      zh: `尚未达标（${result.passedCount}/${result.totalCriteria}项条件符合标准）`,
                    })}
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
                  <span>
                    {tx({
                      vi: `Chuẩn: ${chk.targetText}`,
                      en: `Req: ${chk.targetText}`,
                      zh: `标准：${chk.targetText}`,
                    })}
                  </span>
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
  const { lang } = useTranslation();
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
    [lang, capitalM, turnovers, grossReturnPct, feeSidePct],
  );

  const maxTaxBar = Math.max(1, cmp.retailTaxVnd, cmp.enterpriseTaxVnd);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
            {tx({
              vi: 'Mô phỏng Định lượng 02 • Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC',
              en: 'Quantitative Simulator 02 • Circular 32/2026/TT-BTC & Circular 41/2026/TT-BTC',
              zh: '量化模拟器 02 • 第32/2026/TT-BTC号通知及第41/2026/TT-BTC号通知',
            })}
          </span>
          <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
            <TrendingUp className="w-5 h-5 text-violet-700 dark:text-violet-400" />
            {tx({
              vi: 'So sánh Gánh nặng Thuế theo Vòng quay Vốn: Cá nhân (0,1% Doanh thu) vs Doanh nghiệp VN (20% Lợi nhuận)',
              en: 'Tax Burden by Capital Turnover: Individual (0.1% Turnover) vs Domestic Enterprise (20% Net Profit)',
              zh: '按资金周转率对比税负：个人（成交额0.1%）vs 越南本土企业（净利润20%）',
            })}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('hodl')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-violet-600/12 text-violet-800 dark:text-violet-300 border border-violet-600/25"
          >
            {tx({
              vi: 'Kịch bản HODL (3 vòng/năm, +20%/vòng)',
              en: 'HODL Scenario (3 cycles/yr, +20%/cycle)',
              zh: '长持HODL方案（3轮/年，+20%/轮）',
            })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('scalper')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-600/12 text-sky-800 dark:text-sky-300 border border-sky-600/25"
          >
            {tx({
              vi: 'Day Trader Lướt sóng (120 vòng/năm, +0,45%)',
              en: 'High-Frequency Scalper (120 cycles/yr, +0.45%)',
              zh: '高频短线交易（120轮/年，+0.45%）',
            })}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('bear_loss')}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600/12 text-red-800 dark:text-red-300 border border-red-600/25"
          >
            {tx({
              vi: 'Cắt lỗ Thị trường Giảm (-2%/vòng)',
              en: 'Bear Market Stop-Loss (-2%/cycle)',
              zh: '熊市止损情景（-2%/轮）',
            })}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>
                {tx({
                  vi: 'Vốn gốc quay vòng mỗi lệnh',
                  en: 'Revolving principal per trade',
                  zh: '单笔循环本金',
                })}
              </span>
              <strong className="font-mono text-sm">
                {tx({
                  vi: `${fmtNum(capitalM, lang)} triệu đ`,
                  en: `${fmtNum(capitalM, lang)}M VND`,
                  zh: `${fmtNum(capitalM, lang)}百万越南盾`,
                })}
              </strong>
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
              <span>
                {tx({
                  vi: 'Số vòng mua – bán trong năm (Turnover)',
                  en: 'Annual buy–sell cycles (Turnover)',
                  zh: '年度买卖循环次数（周转率）',
                })}
              </span>
              <strong className="font-mono text-sm">
                {tx({
                  vi: `${turnovers} vòng / năm`,
                  en: `${turnovers} cycles / yr`,
                  zh: `${turnovers} 轮 / 年`,
                })}
              </strong>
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
              <span>
                {tx({
                  vi: 'Tỷ suất lãi / lỗ gộp trung bình mỗi vòng',
                  en: 'Average gross profit / loss per cycle',
                  zh: '单轮平均毛收益率/亏损率',
                })}
              </span>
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
              <span>
                {tx({
                  vi: 'Phí giao dịch sàn mỗi chiều (chưa gồm 10% GTGT phí)',
                  en: 'Exchange fee per side (excl. 10% VAT on fee)',
                  zh: '单边交易手续费（不含10%服务增值税）',
                })}
              </span>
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
              <span className="text-ink-500">
                {tx({
                  vi: 'Tổng doanh thu bán lũy kế cả năm:',
                  en: 'Cumulative annual sell turnover:',
                  zh: '全年累计卖出成交额：',
                })}
              </span>
              <strong className="font-mono">{fmtVnd(cmp.totalSellRevenueVnd, lang)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">
                {tx({
                  vi: 'Tổng phí sàn (đã gồm 10% GTGT dịch vụ):',
                  en: 'Total exchange fees (incl. 10% service VAT):',
                  zh: '交易所手续费合计（含10%服务增值税）：',
                })}
              </span>
              <strong className="font-mono">{fmtVnd(cmp.totalExchangeFeeIncVatVnd, lang)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">
                {tx({
                  vi: 'Biên lãi gộp tối thiểu để Cá nhân hòa vốn/lệnh:',
                  en: 'Min. gross margin per cycle for Individual breakeven:',
                  zh: '个人单轮盈亏平衡所需最低毛利率：',
                })}
              </span>
              <strong className="font-mono text-violet-700 dark:text-violet-300">
                {tx({
                  vi: `+${cmp.breakEvenGrossReturnPerTurnRetailPct.toFixed(3)}% / vòng`,
                  en: `+${cmp.breakEvenGrossReturnPerTurnRetailPct.toFixed(3)}% / cycle`,
                  zh: `+${cmp.breakEvenGrossReturnPerTurnRetailPct.toFixed(3)}% / 轮`,
                })}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">
                {tx({
                  vi: 'Ngưỡng giao cắt toán học (0,1% DT = 20% LN):',
                  en: 'Mathematical crossover (0.1% Rev = 20% Profit):',
                  zh: '数学平衡点（0.1%成交额 = 20%利润）：',
                })}
              </span>
              <strong className="font-mono">
                {tx({
                  vi: '0,50% lãi ròng / doanh thu',
                  en: '0.50% net margin / revenue',
                  zh: '0.50% 净利润 / 成交额',
                })}
              </strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Cột Cá nhân */}
            <div className="rounded-xl border border-violet-300 dark:border-violet-800 bg-white dark:bg-ink-950/70 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                {tx({
                  vi: 'Cá nhân & Tổ chức NN (0,1% / lần bán)',
                  en: 'Individuals & Foreign Orgs (0.1% / sale)',
                  zh: '个人与外国机构（每次卖出0.1%）',
                })}
              </div>
              <div>
                <span className="text-[11px] text-ink-500 block">
                  {tx({
                    vi: 'Tổng thuế khấu trừ tại nguồn',
                    en: 'Total withholding tax deducted at source',
                    zh: '源泉扣缴税额合计',
                  })}
                </span>
                <strong className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 tabular-nums">
                  {fmtVnd(cmp.retailTaxVnd, lang)}
                </strong>
              </div>
              <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                <div
                  className="h-full bg-violet-600 transition-all"
                  style={{ width: `${Math.min(100, (cmp.retailTaxVnd / maxTaxBar) * 100)}%` }}
                />
              </div>
              <div className="pt-1 border-t border-paper-200 dark:border-ink-800 flex justify-between text-xs">
                <span className="text-ink-600 dark:text-ink-400">
                  {tx({
                    vi: 'Lãi / Lỗ ròng bỏ túi:',
                    en: 'Net take-home profit / loss:',
                    zh: '税后净盈亏：',
                  })}
                </span>
                <strong
                  className={`font-mono ${
                    cmp.retailNetAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(cmp.retailNetAfterTaxVnd, lang)}
                </strong>
              </div>
            </div>

            {/* Cột Doanh nghiệp VN */}
            <div className="rounded-xl border border-teal-300 dark:border-teal-800 bg-white dark:bg-ink-950/70 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                {tx({
                  vi: 'Doanh nghiệp Nội địa (20% Lợi nhuận ròng)',
                  en: 'Domestic Enterprise (20% Net Profit)',
                  zh: '越南本土企业（净利润20%）',
                })}
              </div>
              <div>
                <span className="text-[11px] text-ink-500 block">
                  {tx({
                    vi: 'Thuế TNDN quyết toán năm',
                    en: 'Annual finalized Corporate Income Tax (CIT)',
                    zh: '年度汇算清缴企业所得税（CIT）',
                  })}
                </span>
                <strong className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 tabular-nums">
                  {fmtVnd(cmp.enterpriseTaxVnd, lang)}
                </strong>
              </div>
              <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all"
                  style={{ width: `${Math.min(100, (cmp.enterpriseTaxVnd / maxTaxBar) * 100)}%` }}
                />
              </div>
              <div className="pt-1 border-t border-paper-200 dark:border-ink-800 flex justify-between text-xs">
                <span className="text-ink-600 dark:text-ink-400">
                  {tx({
                    vi: 'Lãi / Lỗ ròng sau thuế:',
                    en: 'Net profit / loss after tax:',
                    zh: '税后净盈亏：',
                  })}
                </span>
                <strong
                  className={`font-mono ${
                    cmp.enterpriseNetAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(cmp.enterpriseNetAfterTaxVnd, lang)}
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#146EBE]/25 bg-[#146EBE]/8 dark:bg-sky-950/30 p-4 text-xs sm:text-sm text-ink-900 dark:text-paper-100 leading-relaxed space-y-1.5">
            <div className="font-bold text-[#146EBE] dark:text-sky-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              {tx({
                vi: 'Phân tích Định lượng Tự động',
                en: 'Automated Quantitative Analysis',
                zh: '自动量化分析结论',
              })}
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
  const { lang } = useTranslation();
  const [actorType, setActorType] = useState<'individual' | 'organization'>('individual');
  const [scenario, setScenario] = useState<ViolationScenarioId>('offshore_unlicensed_trade');
  const [amountM, setAmountM] = useState<number>(450);
  const [channel, setChannel] = useState<'domestic_bank' | 'cross_border_wire' | 'onchain_only'>(
    'domestic_bank',
  );

  const violationScenarios = useMemo(() => getViolationScenarios(lang), [lang]);

  const diag = useMemo(
    () =>
      diagnoseLegalRiskAndAml({
        actorType,
        scenario,
        amountMillionVnd: amountM,
        transferChannel: channel,
      }),
    [lang, actorType, scenario, amountM, channel],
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
          {tx({
            vi: 'Mô phỏng Định lượng 03 • Nghị định 284/2026/NĐ-CP • BLHS (Đ.206, 290, 324) • QĐ 11/2023 & TT 09/2023',
            en: 'Quantitative Simulator 03 • Decree 284/2026/NĐ-CP • Penal Code (Arts. 206, 290, 324) • Dec. 11/2023 & Circ. 09/2023',
            zh: '量化模拟器 03 • 第284/2026/NĐ-CP号议定 • 刑法典（第206、290、324条）• 第11/2023号决定及第09/2023号通知',
          })}
        </span>
        <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
          <Gavel className="w-5 h-5 text-red-700 dark:text-red-400" />
          {tx({
            vi: 'Máy Chẩn đoán Khung Phạt Hành chính, Ranh giới Hình sự & Ngưỡng Báo cáo AML/PCRT',
            en: 'Administrative Sanctions, Criminal Liability Threshold & AML/CFT Reporting Diagnostic',
            zh: '行政处罚幅度、刑事立案界限与反洗钱（AML/PCRT）申报门槛诊断器',
          })}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input controls */}
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div className="space-y-1.5">
            <span className="font-bold text-ink-700 dark:text-paper-300 block">
              {tx({
                vi: '1. Chủ thể thực hiện (Khoản 1 Điều 4 NĐ 284: Cá nhân = 1/2 Tổ chức)',
                en: '1. Subject Type (Art. 4 Cl. 1 Decree 284: Individual = 1/2 Organization)',
                zh: '1. 行为主体（第284号议定第4条第1款：个人罚额 = 机构的1/2）',
              })}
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
                {tx({
                  vi: 'Cá nhân (Trần 100tr)',
                  en: 'Individual (Cap 100M)',
                  zh: '个人（上限1亿）',
                })}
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
                {tx({
                  vi: 'Tổ chức (Trần 200tr)',
                  en: 'Organization (Cap 200M)',
                  zh: '机构（上限2亿）',
                })}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-ink-700 dark:text-paper-300 block">
              {tx({
                vi: '2. Chọn kịch bản giao dịch / hành vi cần kiểm tra',
                en: '2. Select transaction / conduct scenario to diagnose',
                zh: '2. 选择待评估的交易/行为情景',
              })}
            </label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as ViolationScenarioId)}
              className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-semibold text-ink-900 dark:text-paper-100"
            >
              {violationScenarios.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  [{sc.group}] {sc.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>
                {tx({
                  vi: '3. Quy mô giao dịch / Thiệt hại / Chiếm đoạt',
                  en: '3. Transaction Value / Damage / Misappropriation',
                  zh: '3. 交易规模 / 损失 / 侵占金额',
                })}
              </span>
              <strong className="font-mono text-sm text-ink-950 dark:text-paper-50">
                {tx({
                  vi: `${fmtNum(amountM, lang)} triệu đ`,
                  en: `${fmtNum(amountM, lang)}M VND`,
                  zh: `${fmtNum(amountM, lang)}百万越南盾`,
                })}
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
                  {presetVal >= 1000
                    ? tx({
                        vi: `${(presetVal / 1000).toFixed(1)} tỷ`,
                        en: `${(presetVal / 1000).toFixed(1)}B`,
                        zh: `${(presetVal / 1000).toFixed(1)}十亿`,
                      })
                    : tx({
                        vi: `${presetVal}tr`,
                        en: `${presetVal}M`,
                        zh: `${presetVal}百万`,
                      })}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="font-bold text-ink-700 dark:text-paper-300 block">
              {tx({
                vi: '4. Kênh thanh toán / Luân chuyển dòng tiền',
                en: '4. Payment / Fund Transfer Channel',
                zh: '4. 支付/资金流转渠道',
              })}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                {
                  id: 'domestic_bank' as const,
                  label: tx({ vi: 'NH Nội địa', en: 'Domestic Bank', zh: '境内银行' }),
                },
                {
                  id: 'cross_border_wire' as const,
                  label: tx({ vi: 'Quốc tế (USD)', en: 'Cross-Border (USD)', zh: '跨境汇款(USD)' }),
                },
                {
                  id: 'onchain_only' as const,
                  label: tx({ vi: 'On-chain ví', en: 'On-chain Wallet', zh: '链上钱包' }),
                },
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
              {tx({
                vi: 'Khung Xử phạt Vi phạm Hành chính Dự kiến',
                en: 'Expected Administrative Sanction Bracket',
                zh: '预计行政处罚罚款幅度',
              })}
            </div>
            <div className="font-serif font-bold text-xl">{diag.adminFineRangeText}</div>
          </div>

          {diag.criminalExposureText && (
            <div className="rounded-xl border border-red-400 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 space-y-1 text-xs sm:text-sm text-red-950 dark:text-red-200">
              <div className="font-bold uppercase text-[11px] tracking-wider flex items-center gap-1.5 text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4" />
                {tx({
                  vi: 'Cảnh báo Ranh giới Truy cứu Trách nhiệm Hình sự (BLHS)',
                  en: 'Criminal Liability Threshold Warning (Penal Code)',
                  zh: '刑事责任追究界限警示（刑法典）',
                })}
              </div>
              <p className="font-semibold leading-relaxed">{diag.criminalExposureText}</p>
            </div>
          )}

          <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-4 space-y-2 text-xs">
            <div className="font-bold text-ink-900 dark:text-paper-100">
              {tx({
                vi: 'Hình phạt bổ sung & Biện pháp khắc phục hậu quả / Lưu ý thực thi',
                en: 'Additional Penalties, Remedial Measures & Enforcement Notes',
                zh: '附加处罚、补救措施与合规执行提示',
              })}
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
              {tx({
                vi: 'Radar Kiểm tra 3 Ngưỡng Báo cáo Phòng, chống Rửa tiền (AML/PCRT)',
                en: '3-Threshold Anti-Money Laundering (AML/CFT) Reporting Radar',
                zh: '反洗钱（AML/PCRT）三项申报门槛监测雷达',
              })}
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
                    {fl.triggered
                      ? tx({ vi: 'KÍCH HOẠT', en: 'TRIGGERED', zh: '已触发' })
                      : tx({ vi: 'DƯỚI NGƯỠNG', en: 'BELOW LIMIT', zh: '低于门槛' })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <CitationDownloadList
            citations={diag.citations}
            label={tx({
              vi: 'Căn cứ áp dụng & tải văn bản gốc:',
              en: 'Applicable legal basis & official texts:',
              zh: '适用法律依据及原文下载：',
            })}
          />
        </div>
      </div>
    </section>
  );
};
