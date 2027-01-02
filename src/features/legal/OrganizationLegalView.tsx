import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  FileCheck2,
  Gavel,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { CitationBadge, CitationDownloadList, VbplDownloadLink } from './LegalCitationLinks.tsx';
import {
  LegalRiskAndAmlSimulator,
  TaxStrategyCrossoverSimulator,
  VaspLicenseSimulator,
} from './LegalInteractiveSimulators.tsx';
import { getArticle33aSigns, getVbplFiles } from './i18n/legalQuantI18n.ts';

type OrgTabKey = 'vasp' | 'issuer_sandbox' | 'tax_accounting_fx' | 'aml_sanctions';

export const OrganizationLegalView: React.FC = () => {
  const { lang } = useTranslation();
  const [activeTab, setActiveTab] = useState<OrgTabKey>('vasp');
  const [showAllOrgDocs, setShowAllOrgDocs] = useState<boolean>(false);

  const vbplFiles = useMemo(() => getVbplFiles(lang), [lang]);
  const formBundleDocs = useMemo(
    () => vbplFiles.filter((d) => Boolean(d.formsZipUrl)),
    [vbplFiles],
  );
  const article33aSigns = useMemo(() => getArticle33aSigns(lang), [lang]);

  return (
    <div className="space-y-6">
      {/* Header chuyên mục Tổ chức */}
      <section className="rounded-2xl border border-teal-300/80 dark:border-teal-800/70 bg-gradient-to-br from-teal-50/80 via-paper-50 to-paper-100/60 dark:from-teal-950/30 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-teal-700/15 text-teal-800 dark:text-teal-300">
            <Building2 className="w-3.5 h-3.5" />
            {tx({
              vi: 'Chuyên mục 02 • Dành riêng cho Doanh nghiệp, VASP, Tổ chức Phát hành & Quỹ',
              en: 'Section 02 • Dedicated to Enterprises, VASPs, Issuers & Funds',
              zh: '专栏 02 • 企业、VASP、发行机构与基金专属',
            })}
          </span>
          <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Pháp lý Tài sản số dành cho Tổ chức & Định chế tại Việt Nam',
              en: 'Digital Asset Law for Organizations & Institutions in Vietnam',
              zh: '越南机构与企业数字资产法律指南',
            })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed max-w-3xl">
            {tx({
              vi: 'Hệ thống hóa đầy đủ điều kiện cấp phép sàn 10.000 tỷ (tối đa 05 VASP), 03 thủ tục hành chính tại UBCKNN (lệ phí 0 đ), phát hành token gắn tài sản thực (RWA), chế độ thuế TNDN 20% vs 0,1%, khấu trừ thuế hàng tháng, kế toán ngoại bảng, quản trị 15 dấu hiệu AML và khung phạt tới 200 triệu đồng.',
              en: 'Comprehensive framework covering VND 10,000B exchange licensing (up to 05 VASPs), 03 administrative procedures at the SSC (0 VND fee), RWA token issuance, 20% vs 0.1% CIT regimes, monthly tax withholding, off-balance-sheet accounting, 15 AML red-flag controls, and sanctions up to VND 200 million.',
              zh: '系统梳理10万亿越南盾交易所发牌条件（最多05家VASP）、国家证券委员会03项行政许可流程（0手续费）、实物资产代币（RWA）发行、20%与0.1%企业所得税制度、月度代扣代缴、表外会计核算、15项反洗钱风控及最高2亿越南盾行政处罚。',
            })}
          </p>
        </div>

        {/* 4 Tab nghiệp vụ Tổ chức */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            {
              id: 'vasp' as const,
              icon: Landmark,
              label: tx({
                vi: '1. Sàn & Lưu ký (VASP 10.000 tỷ)',
                en: '1. Exchange & Custody (10T VND VASP)',
                zh: '1. 交易所与托管（10万亿VASP）',
              }),
            },
            {
              id: 'issuer_sandbox' as const,
              icon: Coins,
              label: tx({
                vi: '2. Phát hành RWA, IFC & Sandbox',
                en: '2. RWA Issuance, IFC & Sandboxes',
                zh: '2. RWA发行、国际金融中心与沙盒',
              }),
            },
            {
              id: 'tax_accounting_fx' as const,
              icon: Calculator,
              label: tx({
                vi: '3. Thuế TNDN, Kế toán & Ngoại hối',
                en: '3. CIT, Accounting & FX',
                zh: '3. 企业所得税、会计与外汇',
              }),
            },
            {
              id: 'aml_sanctions' as const,
              icon: Gavel,
              label: tx({
                vi: '4. AML Điều 33a & Chế tài 200tr',
                en: '4. Art. 33a AML & 200M Sanctions',
                zh: '4. 第33a条反洗钱与2亿罚则',
              }),
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-colors ${
                  selected
                    ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                    : 'bg-white dark:bg-ink-950 text-ink-800 dark:text-paper-200 border-paper-300 dark:border-ink-700 hover:border-teal-600'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          TAB 1: SÀN GIAO DỊCH & LƯU KÝ (VASP)
          ============================================================ */}
      {activeTab === 'vasp' && (
        <div className="space-y-6">
          {/* Tóm tắt điều kiện cấp phép & Quy trình 3 chặng */}
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                {tx({
                  vi: 'Thủ tục Cấp phép VASP (Lựa chọn Tối đa 05 Tổ chức • Lệ phí 0 đồng)',
                  en: 'VASP Licensing Procedure (Max 05 Licensed Entities • 0 VND Fee)',
                  zh: 'VASP 牌照申请流程（最多遴选05家机构 • 行政收费0越南盾）',
                })}
              </h3>
              <CitationDownloadList
                citations={[
                  tx({
                    vi: 'Điều 8–12 & Điều 17 Nghị quyết 05/2025/NQ-CP',
                    en: 'Art. 8–12 & Art. 17 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第8–12条与第17条',
                  }),
                  tx({
                    vi: 'Quyết định 96/QĐ-BTC',
                    en: 'Decision 96/QD-BTC',
                    zh: '第96/QD-BTC号决定',
                  }),
                ]}
                label={tx({
                  vi: 'Tải văn bản & Mẫu 02–08:',
                  en: 'Download texts & Forms 02–08:',
                  zh: '下载法规与表格 02–08：',
                })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-teal-700 dark:text-teal-400 uppercase text-[11px]">
                  {tx({
                    vi: 'Chặng 1 • Nộp Hồ sơ Sơ bộ (20 ngày)',
                    en: 'Stage 1 • Preliminary Filing (20 days)',
                    zh: '阶段 1 • 提交初审材料（20天）',
                  })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        Nộp 01 bộ hồ sơ tiếng Việt tại Bộ phận Một cửa UBCKNN hoặc Cổng DVC Quốc gia
                        gồm: Mẫu 02 + Điều lệ, ĐKDN, Danh sách nhân sự (Mẫu 05, 06 — CEO ≥ 2 năm,
                        CTO ≥ 5 năm, 10 ATTT + 10 chứng khoán) và đủ{' '}
                        <strong>10 quy trình nghiệp vụ</strong>. Bộ Tài chính trả lời trong{' '}
                        <strong>20 ngày</strong>.
                      </>
                    ),
                    en: (
                      <>
                        Submit 01 Vietnamese dossier at the SSC One-Stop Desk or National Public
                        Service Portal: Form 02 + Charter, Enterprise Registration, Personnel Roster
                        (Forms 05 & 06 — CEO ≥ 2 yrs, CTO ≥ 5 yrs, 10 InfoSec + 10 Securities staff)
                        and all <strong>10 operational procedures</strong>. The Ministry of Finance
                        responds within <strong>20 days</strong>.
                      </>
                    ),
                    zh: (
                      <>
                        向国家证券委员会一站式窗口或国家公共服务门户提交 01 套越南语申请材料：表02 + 公司章程、营业执照、高管与人员名册（表05、06——CEO ≥ 2年、CTO ≥ 5年、10名网安 + 10名证券执业人员）及完整{' '}
                        <strong>10项业务流程</strong>。财政部于 <strong>20天</strong> 内回复。
                      </>
                    ),
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-[#146EBE] dark:text-sky-400 uppercase text-[11px]">
                  {tx({
                    vi: 'Chặng 2 • Hoàn thiện Vốn & ATTT Cấp 4 (≤ 12 tháng)',
                    en: 'Stage 2 • Capital & Level-4 InfoSec (≤ 12 months)',
                    zh: '阶段 2 • 实缴资本与4级网安验收（≤ 12个月）',
                  })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        Trong tối đa <strong>12 tháng</strong>, bổ sung: Danh sách cổ đông (Mẫu 03 —
                        ≥ 65% tổ chức lãi 2 năm, &gt; 35% từ ≥ 2 định chế, ≤ 49% ngoại, mỗi tổ
                        chức/cá nhân chỉ góp vào 01 VASP), Thuyết minh cơ sở vật chất (Mẫu 04),{' '}
                        <strong>Văn bản thẩm định ATTT Cấp độ 4 của Bộ Công an</strong>, và kiểm
                        toán vốn thực góp ≥ 10.000 tỷ VNĐ.
                      </>
                    ),
                    en: (
                      <>
                        Within up to <strong>12 months</strong>, supplement: Shareholder Register
                        (Form 03 — ≥ 65% profitable institutions for 2 yrs, &gt; 35% from ≥ 2
                        financial/tech institutions, ≤ 49% foreign, 1 VASP limit per investor),
                        Infrastructure Statement (Form 04),{' '}
                        <strong>MPS Level-4 InfoSec Approval</strong>, and audited paid-in capital ≥
                        VND 10,000 billion.
                      </>
                    ),
                    zh: (
                      <>
                        在最长 <strong>12个月</strong> 内补充提交：股东名册（表03——机构持股 ≥ 65% 且连续盈利2年、≥ 2家金融/科技机构持股 &gt; 35%、外资 ≤ 49%、每家机构/个人仅限参股01家VASP）、基础设施说明（表04）、{' '}
                        <strong>公安部第4级信息系统安全评审批文</strong>，以及实缴资本 ≥ 10万亿越南盾的审计报告。
                      </>
                    ),
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-violet-700 dark:text-violet-400 uppercase text-[11px]">
                  {tx({
                    vi: 'Chặng 3 • Cấp phép & Vận hành (30 ngày / 7 ngày / 30 ngày)',
                    en: 'Stage 3 • Licensing & Launch (30d / 7d / 30d)',
                    zh: '阶段 3 • 发牌与开业运营（30天 / 7天 / 30天）',
                  })}
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        BTC phối hợp BCA & NHNN cấp phép (Mẫu 07) trong <strong>30 ngày</strong>.
                        Trong <strong>07 ngày làm việc</strong> phải công bố ngày hoạt động trên web
                        BTC & 01 báo 03 số liên tiếp. Phải vận hành trong vòng{' '}
                        <strong>30 ngày</strong> sau cấp phép (nếu không bị thu hồi phép).
                      </>
                    ),
                    en: (
                      <>
                        MoF coordinates with MPS & SBV to grant the license (Form 07) within{' '}
                        <strong>30 days</strong>. Within <strong>07 business days</strong>, publish
                        the launch date on the MoF website & 01 newspaper for 03 consecutive issues.
                        Must commence operations within <strong>30 days</strong> of licensing (or
                        face revocation).
                      </>
                    ),
                    zh: (
                      <>
                        财政部会同公安部与国家银行在 <strong>30天</strong> 内核发牌照（表07）。须在{' '}
                        <strong>07个工作日</strong> 内于财政部官网及01家报刊连续03期公告开业日期，并在获牌后{' '}
                        <strong>30天</strong> 内正式运营（否则将被吊销牌照）。
                      </>
                    ),
                  })}
                </p>
              </div>
            </div>

            {/* Nghĩa vụ vận hành định kỳ của VASP (Điều 15) */}
            <div className="rounded-xl bg-paper-100/90 dark:bg-ink-950/60 border border-paper-300 dark:border-ink-800 p-4 space-y-2 text-xs">
              <div className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-teal-700" />
                {tx({
                  vi: 'Lịch Báo cáo, Lưu trữ & Công bố Thông tin Bắt buộc của VASP (Điều 15 Nghị quyết 05/2025/NQ-CP)',
                  en: 'Mandatory VASP Reporting, Retention & Disclosure Schedule (Art. 15 Resolution 05/2025/NQ-CP)',
                  zh: 'VASP 强制报告、数据留存与信息披露日程（第05/2025/NQ-CP号决议第15条）',
                })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-teal-700 dark:text-teal-400 block">
                    {tx({
                      vi: 'Lưu máy chủ VN ≥ 10 năm',
                      en: 'Vietnam Server Retention ≥ 10 Years',
                      zh: '越南境内服务器留存 ≥ 10年',
                    })}
                  </strong>
                  {tx({
                    vi: 'Lịch sử giao dịch, địa chỉ ví, tên/địa chỉ, IP, thiết bị đăng nhập, TK ngân hàng liên kết (Điểm l K2 Đ15).',
                    en: 'Trade history, wallet addresses, names/addresses, IPs, login devices, and linked bank accounts (Point l, Cl. 2, Art. 15).',
                    zh: '交易记录、钱包地址、姓名/地址、IP、登录设备及关联银行账户（第15条第2款l点）。',
                  })}
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-[#146EBE] dark:text-sky-400 block">
                    {tx({
                      vi: 'Ngày 10 hàng tháng',
                      en: '10th of Every Month',
                      zh: '每月10日前',
                    })}
                  </strong>
                  {tx({
                    vi: 'Báo cáo tình hình thị trường giao dịch & các đợt phát hành tháng trước cho BTC, NHNN, BCA (Điểm c, d K2 Đ15).',
                    en: 'Submit prior-month trading market & issuance activity reports to MoF, SBV, and MPS (Points c, d, Cl. 2, Art. 15).',
                    zh: '向财政部、国家银行及公安部报送上月交易市场及发行情况报告（第15条第2款c、d点）。',
                  })}
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-violet-700 dark:text-violet-400 block">
                    {tx({
                      vi: 'CBTT Định kỳ (90 / 45 / 15 ngày)',
                      en: 'Periodic Disclosure (90 / 45 / 15 days)',
                      zh: '定期信息披露（90 / 45 / 15天）',
                    })}
                  </strong>
                  {tx({
                    vi: 'BCTC năm kiểm toán ≤ 90 ngày; bán niên soát xét ≤ 45 ngày; BCTC quý ≤ 15 ngày (Điểm a K3 Đ15).',
                    en: 'Audited annual FS ≤ 90 days; reviewed semi-annual FS ≤ 45 days; quarterly FS ≤ 15 days (Point a, Cl. 3, Art. 15).',
                    zh: '经审计年报 ≤ 90天；经审阅半年报 ≤ 45天；季报 ≤ 15天（第15条第3款a点）。',
                  })}
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-red-700 dark:text-red-400 block">
                    {tx({
                      vi: 'CBTT Bất thường ≤ 24 giờ',
                      en: 'Ad-hoc Disclosure ≤ 24 Hours',
                      zh: '重大突发事项披露 ≤ 24小时',
                    })}
                  </strong>
                  {tx({
                    vi: 'Phong tỏa tài khoản, sự cố CNTT ảnh hưởng giao dịch, quyết định xử phạt thuế/VPHC (Điểm b K3 Đ15).',
                    en: 'Account freezes, IT incidents impacting trading, and tax/administrative sanction decisions (Point b, Cl. 3, Art. 15).',
                    zh: '账户冻结、影响交易的IT故障及税务/行政处罚决定（第15条第3款b点）。',
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Bộ Thẩm định 8 tiêu chí VASP */}
          <VaspLicenseSimulator />
        </div>
      )}

      {/* ============================================================
          TAB 2: TỔ CHỨC PHÁT HÀNH TOKEN (RWA), IFC & SANDBOX
          ============================================================ */}
      {activeTab === 'issuer_sandbox' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                {tx({
                  vi: 'Điều kiện & Quy trình Chào bán, Phát hành Tài sản mã hóa gắn Tài sản thực (RWA)',
                  en: 'Conditions & Process for Real-World Asset (RWA) Crypto-Asset Issuance',
                  zh: '挂钩实物资产（RWA）加密资产发售与发行条件及流程',
                })}
              </h3>
              <CitationDownloadList
                citations={[
                  tx({
                    vi: 'Điều 5, 6 & 14 Nghị quyết 05/2025/NQ-CP',
                    en: 'Art. 5, 6 & 14 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第5、6及14条',
                  }),
                  tx({
                    vi: 'Điều 6 Nghị định 284/2026/NĐ-CP',
                    en: 'Art. 6 Decree 284/2026/ND-CP',
                    zh: '第284/2026/ND-CP号议定第6条',
                  }),
                ]}
                label={tx({
                  vi: 'Tải NQ 05 & Mẫu 01 Bản cáo bạch:',
                  en: 'Download Res. 05 & Form 01 Prospectus:',
                  zh: '下载第05号决议及表01招股说明书：',
                })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <h4 className="font-bold text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: '4 Điều kiện Cứng để Phát hành (Điều 5–6 NQ 05)',
                    en: '4 Hard Requirements for Issuance (Art. 5–6 Res. 05)',
                    zh: '发行的 4 项硬性条件（第05号决议第5–6条）',
                  })}
                </h4>
                <ul className="space-y-1.5 text-ink-700 dark:text-ink-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: (
                          <>
                            <strong>Chủ thể phát hành:</strong> Bắt buộc là doanh nghiệp Việt Nam
                            (Công ty TNHH hoặc Công ty cổ phần theo Luật Doanh nghiệp).
                          </>
                        ),
                        en: (
                          <>
                            <strong>Eligible Issuer:</strong> Must be a Vietnamese enterprise (LLC
                            or Joint Stock Company under the Law on Enterprises).
                          </>
                        ),
                        zh: (
                          <>
                            <strong>发行主体：</strong>
                            必须为依《企业法》设立的越南企业（有限责任公司或股份公司）。
                          </>
                        ),
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: (
                          <>
                            <strong>Tài sản cơ sở là Tài sản thực:</strong> Không bao gồm tài sản là
                            chứng khoán hoặc tiền pháp định; phải tuân thủ giới hạn sở hữu nước
                            ngoài đối với tài sản cơ sở (nếu có).
                          </>
                        ),
                        en: (
                          <>
                            <strong>Backed by Real-World Assets (RWA):</strong> Excludes securities
                            and fiat currency; must comply with foreign ownership caps on the
                            underlying asset (if applicable).
                          </>
                        ),
                        zh: (
                          <>
                            <strong>底层资产须为实物资产：</strong>
                            不含证券或法定货币；须遵守底层资产的外资持股上限规定（如有）。
                          </>
                        ),
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: (
                          <>
                            <strong>Đối tượng chào bán & giao dịch:</strong> Chỉ được chào bán, phát
                            hành cho <strong>nhà đầu tư nước ngoài</strong> và chỉ giao dịch giữa
                            các nhà đầu tư nước ngoài qua VASP được Bộ Tài chính cấp phép.
                          </>
                        ),
                        en: (
                          <>
                            <strong>Eligible Offerees & Trading:</strong> May only be offered and
                            issued to <strong>foreign investors</strong> and traded exclusively among
                            foreign investors via MoF-licensed VASPs.
                          </>
                        ),
                        zh: (
                          <>
                            <strong>发售与交易对象：</strong>仅可面向{' '}
                            <strong>外国投资者</strong> 发售与发行，且仅限外国投资者之间通过财政部持牌 VASP 进行交易。
                          </>
                        ),
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: (
                          <>
                            <strong>Công bố Bản cáo bạch (Mẫu số 01) trước ≥ 15 ngày:</strong> Đăng
                            tải đồng thời trên website tổ chức phát hành và website của VASP.
                          </>
                        ),
                        en: (
                          <>
                            <strong>Publish Prospectus (Form 01) ≥ 15 days in advance:</strong>{' '}
                            Published simultaneously on both the issuer’s website and the VASP’s
                            website.
                          </>
                        ),
                        zh: (
                          <>
                            <strong>提前 ≥ 15天公告招股说明书（表01）：</strong>
                            须同步刊载于发行机构官网与 VASP 官网。
                          </>
                        ),
                      })}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <h4 className="font-bold text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: 'Phân định 3 Không gian Thử nghiệm cho Doanh nghiệp',
                    en: 'Distinguishing the 3 Regulatory Sandboxes for Enterprises',
                    zh: '区分面向企业的 3 大监管试验空间',
                  })}
                </h4>
                <div className="space-y-2 text-xs text-ink-700 dark:text-ink-300">
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>
                        {tx({
                          vi: 'Trung tâm Tài chính Quốc tế (TP.HCM & Đà Nẵng)',
                          en: 'International Financial Center (HCMC & Da Nang)',
                          zh: '国际金融中心（胡志明市与岘港）',
                        })}
                      </strong>
                      <CitationBadge
                        text={tx({
                          vi: 'Nghị quyết 222/2025/QH15',
                          en: 'Resolution 222/2025/QH15',
                          zh: '第222/2025/QH15号决议',
                        })}
                      />
                    </div>
                    <p>
                      {tx({
                        vi: 'Hiệu lực 01/09/2025. Không gian chính sách đặc thù về ngoại hối, thuế và tài sản số xuyên biên giới; bắt buộc tuân thủ tuyệt đối Luật PCRT Việt Nam.',
                        en: 'Effective 01/09/2025. Special policy zone for FX, tax, and cross-border digital assets; strict compliance with Vietnam’s AML Law remains mandatory.',
                        zh: '2025年09月01日生效。在外汇、税收及跨境数字资产方面享有特殊政策空间；必须严格遵守越南《反洗钱法》。',
                      })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>
                        {tx({
                          vi: 'Sandbox Công nghệ số (Bộ KH&CN)',
                          en: 'Digital Technology Sandbox (MOST)',
                          zh: '数字技术监管沙盒（科技部）',
                        })}
                      </strong>
                      <CitationBadge
                        text={tx({
                          vi: 'Nghị định 353/2025/NĐ-CP',
                          en: 'Decree 353/2025/ND-CP',
                          zh: '第353/2025/ND-CP号议定',
                        })}
                      />
                    </div>
                    <p>
                      {tx({
                        vi: 'Hiệu lực 01/01/2026 (kèm 11 biểu mẫu TNCNS01–11). Dành cho sản phẩm, dịch vụ ứng dụng công nghệ số mới (blockchain hạ tầng, AI, dữ liệu số).',
                        en: 'Effective 01/01/2026 (with 11 forms TNCNS01–11). Designed for emerging digital tech products and services (blockchain infrastructure, AI, digital data).',
                        zh: '2026年01月01日生效（附11份表格 TNCNS01–11）。面向新兴数字技术产品与服务（区块链基础设施、人工智能、数字数据）。',
                      })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>
                        {tx({
                          vi: 'Sandbox Ngân hàng (NHNN) — Không gồm Crypto',
                          en: 'Banking Sandbox (SBV) — Excludes Crypto',
                          zh: '银行业监管沙盒（国家银行）— 不含加密货币',
                        })}
                      </strong>
                      <CitationBadge
                        text={tx({
                          vi: 'Nghị định 94/2025/NĐ-CP',
                          en: 'Decree 94/2025/ND-CP',
                          zh: '第94/2025/ND-CP号议定',
                        })}
                      />
                    </div>
                    <p>
                      {tx({
                        vi: 'Chỉ thí điểm 3 mảng: Chấm điểm tín dụng, Open API và Cho vay ngang hàng (P2P Lending). Doanh nghiệp crypto không nộp hồ sơ vào đây.',
                        en: 'Covers only 3 areas: Credit Scoring, Open API, and P2P Lending. Crypto enterprises do not apply under this sandbox.',
                        zh: '仅试点 3 个领域：信用评分、开放 API 与点对点借贷（P2P）。加密企业不向此沙盒提交申请。',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ============================================================
          TAB 3: THUẾ TNDN, KẾ TOÁN & NGOẠI HỐI TỔ CHỨC
          ============================================================ */}
      {activeTab === 'tax_accounting_fx' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                {tx({
                  vi: 'Nghĩa vụ Thuế, Kê khai Điện tử, Kế toán & Tài khoản Chuyên dùng của Tổ chức',
                  en: 'Corporate Tax, E-Filing, Accounting & Dedicated FX Account Obligations',
                  zh: '机构税务、电子申报、会计核算与外汇专用账户义务',
                })}
              </h3>
              <CitationDownloadList
                citations={[
                  tx({
                    vi: 'Thông tư 32/2026/TT-BTC',
                    en: 'Circular 32/2026/TT-BTC',
                    zh: '第32/2026/TT-BTC号通知',
                  }),
                  tx({
                    vi: 'Thông tư 41/2026/TT-BTC',
                    en: 'Circular 41/2026/TT-BTC',
                    zh: '第41/2026/TT-BTC号通知',
                  }),
                  tx({
                    vi: 'Điều 13 Nghị quyết 05/2025/NQ-CP',
                    en: 'Art. 13 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第13条',
                  }),
                ]}
                label={tx({
                  vi: 'Tải thông tư & biểu mẫu thuế:',
                  en: 'Download tax circulars & forms:',
                  zh: '下载税务通知与申报表：',
                })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: '1. Doanh nghiệp Việt Nam (Đầu tư & VASP)',
                    en: '1. Vietnamese Enterprises (Investors & VASPs)',
                    zh: '1. 越南境内企业（投资方与 VASP）',
                  })}
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        • <strong>Thuế TNDN 20%</strong> trên thu nhập chịu thuế (= Giá bán − Giá
                        mua − Chi phí có hóa đơn/chứng từ hợp lệ) theo Điều 4 TT 32/2026.
                        <br />• <strong>Tạm nộp hàng quý</strong> và nộp hồ sơ quyết toán thuế năm
                        điện tử chậm nhất là <strong>ngày cuối cùng của tháng thứ 3</strong> sau khi
                        kết thúc năm tài chính (Điều 3 khoản 2 TT 41/2026).
                        <br />• Chuyển nhượng tài sản mã hóa không chịu GTGT; phí dịch vụ của VASP
                        chịu GTGT theo quy định chung.
                      </>
                    ),
                    en: (
                      <>
                        • <strong>20% CIT</strong> on taxable income (= Sale Price − Purchase Cost −
                        Documented Deductible Expenses) per Art. 4 Circular 32/2026.
                        <br />• <strong>Quarterly provisional payments</strong> and annual e-filing
                        finalization due no later than the{' '}
                        <strong>last day of the 3rd month</strong> after fiscal year-end (Art. 3.2
                        Circular 41/2026).
                        <br />• Crypto-asset transfers are VAT-exempt; VASP service fees remain
                        subject to standard VAT rules.
                      </>
                    ),
                    zh: (
                      <>
                        • 依第32/2026号通知第4条，按应纳税所得额（= 卖价 − 买价 − 合法凭据费用）缴纳{' '}
                        <strong>20% 企业所得税</strong>。
                        <br />• <strong>按季预缴</strong>，并最迟于财年结束后{' '}
                        <strong>第3个月最后一日</strong> 完成年度电子汇算清缴（第41/2026号通知第3条第2款）。
                        <br />• 加密资产转让免征增值税；VASP 收取的服务手续费按一般规定缴纳增值税。
                      </>
                    ),
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: '2. Trách nhiệm Khấu trừ & Kê khai tháng của VASP (TT 41/2026)',
                    en: '2. VASP Withholding & Monthly Filing Duties (Circular 41/2026)',
                    zh: '2. VASP 代扣与月度申报义务（第41/2026号通知）',
                  })}
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        • Khấu trừ <strong>0,1%</strong> (TNCN cá nhân & TNDN tổ chức nước ngoài)
                        ngay tại thời điểm xác nhận giao dịch thành công.
                        <br />• Kê khai theo tháng bằng <strong>Mẫu 01/TSMH</strong> + Bảng kê XML{' '}
                        <strong>01-1/BK-TSMH</strong> (gồm mã tài sản, địa chỉ smart contract, UBO).
                        <br />• Hạn nộp hồ sơ khai thuế và nộp tiền thuế chậm nhất là{' '}
                        <strong>ngày thứ 20 của tháng tiếp theo</strong>; cấp Chứng từ{' '}
                        <strong>01/CTKT-TSMH</strong> điện tử theo năm.
                      </>
                    ),
                    en: (
                      <>
                        • Withhold <strong>0.1%</strong> (PIT for individuals & CIT for foreign
                        entities) immediately upon trade settlement confirmation.
                        <br />• File monthly via <strong>Form 01/TSMH</strong> + XML schedule{' '}
                        <strong>01-1/BK-TSMH</strong> (asset code, smart contract address, UBO).
                        <br />• Tax returns and remittance are due by the{' '}
                        <strong>20th day of the following month</strong>; issue annual electronic
                        withholding certificates <strong>01/CTKT-TSMH</strong>.
                      </>
                    ),
                    zh: (
                      <>
                        • 交易确认成功时即刻代扣 <strong>0.1%</strong>（个人所得税及外国机构企业所得税）。
                        <br />• 按月提交 <strong>01/TSMH表</strong> 及 XML 明细表{' '}
                        <strong>01-1/BK-TSMH</strong>（含资产代码、智能合约地址、最终受益人 UBO）。
                        <br />• 纳税申报及税款解缴截止日为 <strong>次月20日</strong>；按年出具电子扣税凭证{' '}
                        <strong>01/CTKT-TSMH</strong>。
                      </>
                    ),
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: '3. Tổ chức / Quỹ Nước ngoài & Ngân hàng Mở TK Chuyên dùng',
                    en: '3. Foreign Entities / Funds & Dedicated Account Banks',
                    zh: '3. 外国机构/基金与专用账户开户银行',
                  })}
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        • Tổ chức thành lập theo pháp luật nước ngoài nộp{' '}
                        <strong>TNDN 0,1% trên doanh thu chuyển nhượng từng lần</strong> (sàn khấu
                        trừ thay).
                        <br />• Mở 01 tài khoản chuyên dùng VNĐ tại ngân hàng được phép (Điều 13 NQ
                        05). Ngân hàng báo cáo tổng hợp thu chi hàng quý chậm nhất{' '}
                        <strong>ngày 10 tháng đầu quý</strong> theo <strong>Mẫu số 09</strong> cho
                        BTC, BCA, NHNN.
                      </>
                    ),
                    en: (
                      <>
                        • Foreign-incorporated organizations pay{' '}
                        <strong>0.1% CIT on gross transfer proceeds per transaction</strong>{' '}
                        (withheld by the exchange).
                        <br />• Open 01 dedicated VND account at an authorized FX bank (Art. 13 Res.
                        05). The bank submits quarterly inflow/outflow summary reports by the{' '}
                        <strong>10th day of the first month of the next quarter</strong> via{' '}
                        <strong>Form 09</strong> to MoF, MPS, and SBV.
                      </>
                    ),
                    zh: (
                      <>
                        • 依外国法律设立的机构按{' '}
                        <strong>单笔转让收入缴纳 0.1% 企业所得税</strong>（由交易所代扣）。
                        <br />• 在获准经营外汇银行开设 01 个越南盾专用账户（第05号决议第13条）。银行须最迟于{' '}
                        <strong>下季度首月10日</strong> 按 <strong>表09</strong> 向财政部、公安部与国家银行报送季度收支汇总报告。
                      </>
                    ),
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: '4. Nguyên tắc Kế toán Ngoại bảng (TT 15/2026 & TT 99/2025)',
                    en: '4. Off-Balance-Sheet Accounting Principles (Circ. 15/2026 & 99/2025)',
                    zh: '4. 表外会计核算原则（第15/2026与99/2025号通知）',
                  })}
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  {tx({
                    vi: (
                      <>
                        • Tài sản mã hóa & tiền lưu ký của khách hàng{' '}
                        <strong>tách biệt hoàn toàn ngoài Bảng cân đối kế toán</strong> của VASP.
                        <br />• Tự doanh hạch toán và trích lập dự phòng giảm giá tương tự kinh
                        doanh chứng khoán; doanh nghiệp phát hành ghi nhận nghĩa vụ nợ theo bản chất
                        kinh tế.
                      </>
                    ),
                    en: (
                      <>
                        • Client crypto-assets and custodied cash are{' '}
                        <strong>strictly segregated off the VASP’s balance sheet</strong>.
                        <br />• Proprietary trading accounts for holdings and impairment provisions
                        similarly to securities trading; issuers recognize liabilities based on
                        economic substance.
                      </>
                    ),
                    zh: (
                      <>
                        • 客户加密资产与托管资金{' '}
                        <strong>完全隔离于 VASP 资产负债表之外</strong>。
                        <br />• 自营业务参照证券交易进行账务处理及跌价准备计提；发行企业按经济实质确认负债义务。
                      </>
                    ),
                  })}
                </p>
              </div>
            </div>
          </section>

          <TaxStrategyCrossoverSimulator />
        </div>
      )}

      {/* ============================================================
          TAB 4: QUẢN TRỊ AML ĐIỀU 33a & CHẾ TÀI TỔ CHỨC (NĐ 284/2026)
          ============================================================ */}
      {activeTab === 'aml_sanctions' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-700" />
                {tx({
                  vi: 'Bảng Chế tài Chi tiết dành cho Tổ chức (Nghị định 284/2026/NĐ-CP)',
                  en: 'Detailed Corporate Sanctions Table (Decree 284/2026/ND-CP)',
                  zh: '机构行政处罚明细表（第284/2026/ND-CP号议定）',
                })}
              </h3>
              <CitationDownloadList
                citations={[
                  tx({
                    vi: 'Nghị định 284/2026/NĐ-CP',
                    en: 'Decree 284/2026/ND-CP',
                    zh: '第284/2026/ND-CP号议定',
                  }),
                  tx({
                    vi: 'Điều 33a Luật 23/2026/QH16',
                    en: 'Art. 33a Law 23/2026/QH16',
                    zh: '第23/2026/QH16号法第33a条',
                  }),
                ]}
                label={tx({
                  vi: 'Tải văn bản gốc:',
                  en: 'Download official texts:',
                  zh: '下载官方原文：',
                })}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                    <th className="py-2 pr-3 font-bold">
                      {tx({
                        vi: 'Điều khoản (NĐ 284/2026)',
                        en: 'Provision (Decree 284/2026)',
                        zh: '条款（第284/2026号议定）',
                      })}
                    </th>
                    <th className="py-2 pr-3 font-bold">
                      {tx({
                        vi: 'Hành vi vi phạm của Tổ chức',
                        en: 'Corporate Violation',
                        zh: '机构违法行为',
                      })}
                    </th>
                    <th className="py-2 pr-3 font-bold">
                      {tx({
                        vi: 'Mức phạt Tổ chức',
                        en: 'Corporate Fine',
                        zh: '机构罚款额度',
                      })}
                    </th>
                    <th className="py-2 font-bold">
                      {tx({
                        vi: 'Bổ sung / Khắc phục',
                        en: 'Additional Penalties / Remedies',
                        zh: '附加处罚 / 补救措施',
                      })}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 6 (K1–K3)', en: 'Art. 6 (Cl. 1–3)', zh: '第6条（第1–3款）' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Vi phạm sở hữu ngoại tài sản cơ sở (70–100tr); thông tin sai lệch (100–150tr); chào bán sai đối tượng / không đủ ĐK / không công bố Bản cáo bạch 15 ngày (150–200tr)',
                        en: 'Breaching foreign ownership cap on underlying asset (70–100M); misleading disclosure (100–150M); offering to ineligible investors / unmet conditions / failing to publish Prospectus 15 days prior (150–200M)',
                        zh: '违反底层资产外资持股上限（7,000万–1亿）；披露虚假信息（1亿–1.5亿）；向不合格对象发售/不满足条件/未提前15天公告招股书（1.5亿–2亿）',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">
                      {tx({ vi: '70 – 200 triệu đ', en: 'VND 70 – 200M', zh: '7,000万–2亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Đình chỉ phát hành 03–12 tháng; hủy đợt chào bán & hoàn tiền',
                        en: 'Suspend issuance 3–12 months; cancel offering & refund investors',
                        zh: '暂停发行3–12个月；撤销发售并全额退款',
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 7 (K1–K4)', en: 'Art. 7 (Cl. 1–4)', zh: '第7条（第1–4款）' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Không CBTT ngày hoạt động trong 7 ngày làm việc (70–100tr); không điều chỉnh phép / sai phép (150–180tr); cung cấp dịch vụ hoặc quảng cáo tài sản mã hóa không phép (180–200tr)',
                        en: 'Failing to announce launch date within 7 business days (70–100M); failing to amend / acting beyond license (150–180M); unlicensed crypto service provision or marketing (180–200M)',
                        zh: '未在7个工作日内公告开业日（7,000万–1亿）；未变更牌照/超范围经营（1.5亿–1.8亿）；无牌提供加密服务或推广宣传（1.8亿–2亿）',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">
                      {tx({ vi: '70 – 200 triệu đ', en: 'VND 70 – 200M', zh: '7,000万–2亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Tước Giấy phép 01–03 tháng; gỡ bỏ hệ thống/website; nộp lại lợi bất chính',
                        en: 'Revoke license 1–3 months; take down platform/website; disgorge unlawful gains',
                        zh: '暂扣牌照1–3个月；下架系统/网站；没收违法所得',
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 8 (K2–K7)', en: 'Art. 8 (Cl. 2–7)', zh: '第8条（第2–7款）' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Không xác minh KYC (50–70tr); không tách bạch tiền/tài sản khách hàng hoặc không lưu máy chủ VN 10 năm (100–150tr); mất an toàn hệ thống CNTT / không bảo vệ tài sản KH (150–200tr)',
                        en: 'Failing KYC verification (50–70M); failing to segregate client cash/assets or retain data on VN servers for 10 years (100–150M); IT security breach / failing to safeguard client assets (150–200M)',
                        zh: '未核验KYC（5,000万–7,000万）；未隔离客户资金资产或未在越南服务器留存10年（1亿–1.5亿）；IT系统失守/未保障客户资产安全（1.5亿–2亿）',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">
                      {tx({ vi: '30 – 200 triệu đ', en: 'VND 30 – 200M', zh: '3,000万–2亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Đình chỉ hoạt động cung cấp dịch vụ 01–06 tháng',
                        en: 'Suspend service operations for 1–6 months',
                        zh: '暂停服务运营1–6个月',
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 10 (K3–K4)', en: 'Art. 10 (Cl. 3–4)', zh: '第10条（第3–4款）' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Ngân hàng mở TK chuyên dùng chậm báo cáo quý (Mẫu 09) hoặc không kiểm tra/lưu giữ chứng từ ngoại hối',
                        en: 'Dedicated-account bank late on quarterly report (Form 09) or failing to verify/retain FX documentation',
                        zh: '专用账户银行逾期报送季报（表09）或未核查/留存外汇凭证',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-amber-700 dark:text-amber-400">
                      {tx({ vi: '50 – 100 triệu đ', en: 'VND 50 – 100M', zh: '5,000万–1亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Chế tài xử lý từng lần vi phạm / tình tiết tăng nặng',
                        en: 'Per-violation sanctions / aggravating circumstances',
                        zh: '按次处罚 / 适用加重情节',
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 11 & 12', en: 'Art. 11 & 12', zh: '第11条与第12条' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Cản trở/che giấu chứng từ thanh tra (50–150tr); thu thập, mua bán, công khai trái phép dữ liệu tài khoản tài sản mã hóa (150–200tr)',
                        en: 'Obstructing/concealing inspection records (50–150M); unlawfully collecting, trading, or disclosing crypto-asset account data (150–200M)',
                        zh: '阻挠检查/隐匿凭证（5,000万–1.5亿）；非法收集、买卖或泄露加密资产账户数据（1.5亿–2亿）',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">
                      {tx({ vi: '50 – 200 triệu đ', en: 'VND 50 – 200M', zh: '5,000万–2亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Đình chỉ 01–03 tháng; tịch thu chứng từ; nộp lại số lợi bất hợp pháp',
                        en: 'Suspend 1–3 months; confiscate records; disgorge illegal profits',
                        zh: '暂停运营1–3个月；没收凭证；追缴非法所得',
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {tx({ vi: 'Điều 13 (K1–K9)', en: 'Art. 13 (Cl. 1–9)', zh: '第13条（第1–9款）' })}
                    </td>
                    <td className="py-2.5 pr-3">
                      {tx({
                        vi: 'Vi phạm PCRT: không KYC/cập nhật danh sách đen (100–120tr); không báo cáo GD lớn/đáng ngờ hoặc không lưu hồ sơ (150–200tr); duy trì tài khoản vô danh/tên giả (160–180tr); trợ giúp rửa tiền (180–200tr)',
                        en: 'AML breaches: no KYC/blacklist updates (100–120M); failing to report large/suspicious transactions or retain files (150–200M); maintaining anonymous/fake accounts (160–180M); abetting money laundering (180–200M)',
                        zh: '违反反洗钱规定：未KYC/未更新黑名单（1亿–1.2亿）；未申报大额/可疑交易或未归档（1.5亿–2亿）；保留匿名/虚假账户（1.6亿–1.8亿）；协助洗钱（1.8亿–2亿）',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">
                      {tx({ vi: '80 – 200 triệu đ', en: 'VND 80 – 200M', zh: '8,000万–2亿越南盾' })}
                    </td>
                    <td className="py-2.5">
                      {tx({
                        vi: 'Đình chỉ cung cấp dịch vụ 01–03 tháng; đình chỉ phát hành/giao dịch 06–12 tháng',
                        en: 'Suspend service 1–3 months; suspend issuance/trading 6–12 months',
                        zh: '暂停服务1–3个月；暂停发行/交易6–12个月',
                      })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 15 dấu hiệu kiểm soát KYT cho Tổ chức */}
            <div className="rounded-xl border border-amber-300/70 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15 p-4 space-y-2.5">
              <div className="font-bold text-sm text-amber-900 dark:text-amber-300">
                {tx({
                  vi: 'Checklist 15 Quy tắc KYT Bắt buộc Tích hợp vào Hệ thống VASP (Điều 33a Luật 23/2026/QH16)',
                  en: 'Checklist of 15 Mandatory KYT Rules to Integrate into VASP Systems (Art. 33a Law 23/2026/QH16)',
                  zh: 'VASP 系统强制集成的 15 项 KYT 风控规则清单（第23/2026/QH16号法第33a条）',
                })}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                {article33aSigns.map((s) => (
                  <div
                    key={s.num}
                    className="rounded-lg bg-white dark:bg-ink-950/70 border border-paper-200 dark:border-ink-800 p-2.5 space-y-1"
                  >
                    <strong className="text-ink-950 dark:text-paper-50 block">
                      #{s.num}. {s.title}
                    </strong>
                    <p className="text-ink-600 dark:text-ink-400 leading-snug">
                      {s.organizationControl}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <LegalRiskAndAmlSimulator />
        </div>
      )}

      {/* Kho tải nhanh Bộ Biểu mẫu Hành chính & Thuế + Toàn văn gốc cho Tổ chức */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Download className="w-5 h-5 text-teal-700" />
              {tx({
                vi: `Kệ Biểu mẫu Hành chính – Thuế (${formBundleDocs.length} Bộ Biểu mẫu) & ${vbplFiles.length} Văn bản Gốc`,
                en: `Administrative & Tax Forms Shelf (${formBundleDocs.length} Form Bundles) & ${vbplFiles.length} Official Texts`,
                zh: `行政与税务表格库（${formBundleDocs.length} 套官方表格）及 ${vbplFiles.length} 份原文法规`,
              })}
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Ưu tiên hiển thị các văn bản có kèm bộ biểu mẫu kê khai, xin phép và báo cáo định kỳ của doanh nghiệp.',
                en: 'Prioritizes legal texts bundled with corporate filing, licensing, and periodic reporting forms.',
                zh: '优先展示附带企业纳税申报、牌照申请及定期报告表格的官方文件。',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllOrgDocs((v) => !v)}
            className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-bold text-teal-700 dark:text-teal-400 hover:bg-paper-100"
          >
            {showAllOrgDocs
              ? tx({
                  vi: 'Chỉ hiện bộ có Biểu mẫu',
                  en: 'Show form bundles only',
                  zh: '仅显示含表格法规',
                })
              : tx({
                  vi: `Mở đủ ${vbplFiles.length} văn bản gốc`,
                  en: `Show all ${vbplFiles.length} official texts`,
                  zh: `展开全部 ${vbplFiles.length} 份原文法规`,
                })}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(showAllOrgDocs ? vbplFiles : formBundleDocs).map((doc) => (
            <div
              key={doc.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <strong className="text-teal-700 dark:text-teal-400">{doc.code}</strong>
                  <span className="text-ink-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />{' '}
                    {tx({
                      vi: `HL: ${doc.effectiveDate}`,
                      en: `Eff.: ${doc.effectiveDate}`,
                      zh: `生效：${doc.effectiveDate}`,
                    })}
                  </span>
                </div>
                <div className="text-xs font-semibold text-ink-900 dark:text-paper-100 mt-1">
                  {doc.shortTitle}
                </div>
              </div>
              <VbplDownloadLink doc={doc} compact />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
