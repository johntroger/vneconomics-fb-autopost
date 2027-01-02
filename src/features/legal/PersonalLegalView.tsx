import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  Radar,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx, withLocalePrefix, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { estimateDigitalAssetTax } from './digitalAssetLegalData.ts';
import { CitationBadge, CitationDownloadList, VbplDownloadLink } from './LegalCitationLinks.tsx';
import { LegalRiskAndAmlSimulator } from './LegalInteractiveSimulators.tsx';
import { getArticle33aSigns, getVbplFiles } from './i18n/legalQuantI18n.ts';

function fmtVnd(v: number, lang: SupportedLanguage): string {
  const rounded = Math.round(v);
  if (lang === 'vi') return `${rounded.toLocaleString('vi-VN')} đ`;
  if (lang === 'zh') return `${rounded.toLocaleString('en-US')} 越南盾`;
  return `${rounded.toLocaleString('en-US')} VND`;
}

export const PersonalLegalView: React.FC = () => {
  const { lang } = useTranslation();
  const [residency, setResidency] = useState<'vn_resident' | 'foreign_individual'>('vn_resident');
  const [sellM, setSellM] = useState<number>(300);
  const [buyM, setBuyM] = useState<number>(250);
  const [feeM, setFeeM] = useState<number>(1);
  const [trades, setTrades] = useState<number>(4);
  const [showAll15, setShowAll15] = useState<boolean>(false);
  const [showAllDocs, setShowAllDocs] = useState<boolean>(false);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const personalTax = useMemo(
    () =>
      estimateDigitalAssetTax({
        investorType: 'retail_vn',
        sellValueVnd: sellM * 1_000_000,
        buyCostVnd: buyM * 1_000_000,
        feeVnd: feeM * 1_000_000,
        tradesCount: trades,
      }),
    [sellM, buyM, feeM, trades],
  );

  const personalDocs = useMemo(
    () => getVbplFiles(lang).filter((d) => d.audience === 'both' || d.audience === 'individual'),
    [lang],
  );

  const article33aSigns = useMemo(() => getArticle33aSigns(lang), [lang]);

  const displayedSigns = showAll15 ? article33aSigns : article33aSigns.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header chuyên mục Cá nhân */}
      <section className="rounded-2xl border border-sky-300/80 dark:border-sky-800/70 bg-gradient-to-br from-sky-50/80 via-paper-50 to-paper-100/60 dark:from-sky-950/30 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-600/15 text-sky-800 dark:text-sky-300">
              <User className="w-3.5 h-3.5" />
              {tx({
                vi: 'Chuyên mục 01 • Dành riêng cho Nhà đầu tư Cá nhân',
                en: 'Section 01 • Dedicated to Individual Investors',
                zh: '专栏 01 • 个人投资者专属',
              })}
            </span>
            <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-paper-50">
              {tx({
                vi: 'Pháp lý Tài sản số dành cho Cá nhân tại Việt Nam',
                en: 'Digital Asset Law for Individuals in Vietnam',
                zh: '越南个人数字资产法律指南',
              })}
            </h2>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed max-w-3xl">
              {tx({
                vi: 'Toàn bộ quyền sở hữu, nghĩa vụ thuế TNCN 0,1%, mốc chuyển tiếp 06 tháng, quy tắc tránh phạt 30–100 triệu đồng và 15 dấu hiệu giao dịch đáng ngờ áp dụng trực tiếp cho cá nhân. Bấm trực tiếp vào từng thẻ trích dẫn để tải văn bản gốc.',
                en: 'Complete ownership rights, 0.1% PIT obligations, the 6-month transition deadline, rules to avoid VND 30–100M fines, and 15 suspicious transaction indicators applying directly to individuals. Click any citation badge to download the official legal text.',
                zh: '涵盖所有权、0.1% 个人所得税义务、6 个月过渡期节点、规避 3,000 万–1 亿越南盾罚款的规则及直接适用于个人的 15 项可疑交易特征。点击任意引用标签即可下载官方原文法规。',
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setResidency('vn_resident')}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                residency === 'vn_resident'
                  ? 'bg-[#146EBE] text-white border-[#146EBE]'
                  : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
              }`}
            >
              {tx({
                vi: 'Cá nhân Việt Nam (Trong nước)',
                en: 'Vietnamese Individual (Domestic)',
                zh: '越南个人（境内）',
              })}
            </button>
            <button
              type="button"
              onClick={() => setResidency('foreign_individual')}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors inline-flex items-center gap-1.5 ${
                residency === 'foreign_individual'
                  ? 'bg-[#146EBE] text-white border-[#146EBE]'
                  : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              {tx({
                vi: 'Cá nhân Nước ngoài',
                en: 'Foreign Individual',
                zh: '外国个人',
              })}
            </button>
          </div>
        </div>

        <CitationDownloadList
          citations={[
            tx({
              vi: 'Điều 46–47 Luật 71/2025/QH15',
              en: 'Art. 46–47 Law 71/2025/QH15',
              zh: '第71/2025/QH15号法第46–47条',
            }),
            tx({
              vi: 'Điều 7 & Điều 16 Nghị quyết 05/2025/NQ-CP',
              en: 'Art. 7 & Art. 16 Resolution 05/2025/NQ-CP',
              zh: '第05/2025/NQ-CP号决议第7条与第16条',
            }),
            tx({
              vi: 'Điều 5 Thông tư 32/2026/TT-BTC',
              en: 'Art. 5 Circular 32/2026/TT-BTC',
              zh: '第32/2026/TT-BTC号通知第5条',
            }),
            tx({
              vi: 'Điều 9 Nghị định 284/2026/NĐ-CP',
              en: 'Art. 9 Decree 284/2026/ND-CP',
              zh: '第284/2026/ND-CP号议定第9条',
            }),
          ]}
          label={tx({
            vi: 'Văn bản gốc cá nhân cần đọc:',
            en: 'Essential official texts for individuals:',
            zh: '个人必读官方原文法规：',
          })}
        />

        <Link
          to={withLocalePrefix('/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/', lang)}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-amber-400/80 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 text-xs hover:border-amber-600 transition-colors"
        >
          <span className="flex items-center gap-2 text-amber-950 dark:text-amber-200 font-semibold">
            <CalendarClock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>
              {tx({
                vi: (
                  <>
                    <strong>Chuyên mục đặc biệt:</strong> Sàn SCEX cấp phép ngày{' '}
                    <strong>24/12/2026</strong> → Hành vi nào được phép / bị cấm sau mốc 06 tháng (
                    <strong>24/06/2027</strong>)? Tự rà soát ngay!
                  </>
                ),
                en: (
                  <>
                    <strong>Special Guide:</strong> SCEX licensed on <strong>24/12/2026</strong> →
                    Which activities are permitted or prohibited after the 6-month deadline (
                    <strong>24/06/2027</strong>)? Self-check now!
                  </>
                ),
                zh: (
                  <>
                    <strong>特别专栏：</strong>SCEX 交易所于 <strong>2026年12月24日</strong> 获牌 →
                    6个月过渡期满（<strong>2027年06月24日</strong>）后哪些行为允许/禁止？立即自查！
                  </>
                ),
              })}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300 shrink-0">
            {tx({
              vi: 'Mở bảng đối chiếu 12 hành vi',
              en: 'Open 12-Activity Comparison Matrix',
              zh: '打开12项行为对照表',
            })}{' '}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        {/* Thanh nhảy nhanh trong trang cho Cá nhân */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-sky-200/70 dark:border-sky-900/50">
          <span className="text-[11px] font-bold text-ink-500 mr-1">
            {tx({ vi: 'Đi nhanh tới:', en: 'Jump to:', zh: '快速跳转：' })}
          </span>
          {[
            {
              id: 'personal-rights',
              label: tx({
                vi: 'Quyền & Điều cấm',
                en: 'Rights & Prohibitions',
                zh: '权利与禁令',
              }),
            },
            {
              id: 'personal-tax',
              label: tx({
                vi: 'Máy tính Thuế 0,1%',
                en: '0.1% Tax Calculator',
                zh: '0.1% 税费计算器',
              }),
            },
            {
              id: 'personal-aml15',
              label: tx({
                vi: '15 Dấu hiệu AML',
                en: '15 AML Red Flags',
                zh: '15项反洗钱特征',
              }),
            },
            {
              id: 'personal-radar',
              label: tx({
                vi: 'Chẩn đoán Mức phạt',
                en: 'Penalty Diagnostics',
                zh: '处罚风险诊断',
              }),
            },
            {
              id: 'personal-vbpl',
              label: tx({
                vi: 'Tải Văn bản Gốc',
                en: 'Download Official Texts',
                zh: '下载官方原文',
              }),
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-ink-950/80 border border-paper-300 dark:border-ink-700 text-[11px] font-semibold text-ink-800 dark:text-paper-200 hover:border-[#146EBE] hover:text-[#146EBE] transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Khối 1: Quyền lợi pháp lý & Những điều BẮT BUỘC biết theo tư cách cư trú */}
      <div id="personal-rights" className="scroll-mt-24">
        {residency === 'vn_resident' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <article className="rounded-2xl border border-emerald-300/80 dark:border-emerald-900/60 bg-emerald-50/35 dark:bg-emerald-950/15 p-5 space-y-3">
              <h3 className="font-serif font-bold text-lg text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                {tx({
                  vi: '5 Quyền lợi Pháp lý của Cá nhân Việt Nam',
                  en: '5 Legal Rights of Vietnamese Individuals',
                  zh: '越南个人的 5 项法定权利',
                })}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Được công nhận quyền sở hữu dân sự từ 01/01/2026:</strong> Tài sản
                          số là tài sản hợp pháp theo Bộ luật Dân sự, có cơ sở bảo vệ trước Tòa
                          án/Trọng tài khi xảy ra tranh chấp hoặc bị chiếm đoạt.
                        </>
                      ),
                      en: (
                        <>
                          <strong>Civil ownership recognized from 01/01/2026:</strong> Digital
                          assets are lawful property under the Civil Code, with standing for
                          protection before Courts/Arbitration in disputes or misappropriation.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>自2026年01月01日起承认民事所有权：</strong>
                          数字资产依《民法典》属合法财产，发生纠纷或被侵占时可在法院/仲裁机构依法主张权益。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điều 46 Luật 71/2025/QH15',
                        en: 'Art. 46 Law 71/2025/QH15',
                        zh: '第71/2025/QH15号法第46条',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Mở nhiều tài khoản ở nhiều sàn cấp phép:</strong> Được mở tài
                          khoản tại nhiều VASP do Bộ Tài chính cấp phép (nguyên tắc mỗi VASP chỉ mở{' '}
                          <strong>01 tài khoản</strong>).
                        </>
                      ),
                      en: (
                        <>
                          <strong>Hold accounts across multiple licensed exchanges:</strong> May
                          open accounts at multiple Ministry of Finance–licensed VASPs (subject to{' '}
                          <strong>01 account per VASP</strong>).
                        </>
                      ),
                      zh: (
                        <>
                          <strong>可在多家持牌交易所开户：</strong>
                          可在多家经财政部发牌的 VASP 开设账户（原则上每家 VASP 仅限开设{' '}
                          <strong>01个账户</strong>）。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điểm a Khoản 1 Điều 16 Nghị quyết 05/2025/NQ-CP',
                        en: 'Point a, Clause 1, Art. 16 Resolution 05/2025/NQ-CP',
                        zh: '第05/2025/NQ-CP号决议第16条第1款a点',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Quyền yêu cầu bồi thường thiệt hại từ Sàn:</strong> VASP bắt buộc
                          giải quyết và bồi thường nếu nhà đầu tư mất tiền/tài sản do hệ thống bảo
                          mật của sàn mất an toàn, bị xâm nhập; được báo trước tối thiểu{' '}
                          <strong>30 ngày</strong> khi sàn đổi biểu phí.
                        </>
                      ),
                      en: (
                        <>
                          <strong>Right to claim compensation from the Exchange:</strong> VASPs must
                          resolve and compensate investors for losses caused by exchange security
                          breaches or system compromise, and must give at least{' '}
                          <strong>30 days’</strong> advance notice before fee schedule changes.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>有权要求交易所赔偿损失：</strong>
                          若因交易所安全系统失守或遭入侵导致投资者资金/资产损失，VASP 必须处理并赔偿；调整费率表须至少提前{' '}
                          <strong>30天</strong> 通知。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điểm e & m Khoản 2 Điều 15 Nghị quyết 05/2025/NQ-CP',
                        en: 'Points e & m, Clause 2, Art. 15 Resolution 05/2025/NQ-CP',
                        zh: '第05/2025/NQ-CP号决议第15条第2款e、m点',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Miễn thuế GTGT & Sàn khấu trừ thuế TNCN thay:</strong> Chuyển
                          nhượng tài sản mã hóa không chịu thuế GTGT; sàn tự khấu trừ{' '}
                          <strong>0,1%</strong> ngay khi khớp lệnh bán và cấp{' '}
                          <strong>Chứng từ khấu trừ thuế điện tử năm (Mẫu 01/CTKT-TSMH)</strong>.
                        </>
                      ),
                      en: (
                        <>
                          <strong>VAT-exempt & automatic PIT withholding by the Exchange:</strong>{' '}
                          Crypto-asset transfers are VAT-exempt; the exchange automatically
                          withholds <strong>0.1%</strong> upon sell execution and issues an{' '}
                          <strong>Annual Electronic Tax Withholding Certificate (Form 01/CTKT-TSMH)</strong>.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>免征增值税且由交易所代扣个税：</strong>
                          加密资产转让不征收增值税；卖出成交时交易所自动代扣{' '}
                          <strong>0.1%</strong> 税款并出具{' '}
                          <strong>年度电子扣税凭证（01/CTKT-TSMH表）</strong>。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điều 5 Thông tư 32/2026/TT-BTC',
                        en: 'Art. 5 Circular 32/2026/TT-BTC',
                        zh: '第32/2026/TT-BTC号通知第5条',
                      })}
                    />{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điều 5 Thông tư 41/2026/TT-BTC',
                        en: 'Art. 5 Circular 41/2026/TT-BTC',
                        zh: '第41/2026/TT-BTC号通知第5条',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Tài sản khách hàng được tách biệt tuyệt đối:</strong> Khi sàn bị
                          thu hồi phép, khách hàng có quyền chuyển lưu ký sang sàn khác và được tất
                          toán tài sản trong vòng <strong>45 ngày</strong>.
                        </>
                      ),
                      en: (
                        <>
                          <strong>Strict segregation of client assets:</strong> If an exchange’s
                          license is revoked, clients have the right to transfer custody to another
                          licensed exchange and settle assets within <strong>45 days</strong>.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>客户资产严格隔离托管：</strong>
                          若交易所牌照被吊销，客户有权将托管资产转至其他持牌交易所，并在{' '}
                          <strong>45天</strong> 内完成清算。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điều 12 Nghị quyết 05/2025/NQ-CP',
                        en: 'Art. 12 Resolution 05/2025/NQ-CP',
                        zh: '第05/2025/NQ-CP号决议第12条',
                      })}
                    />
                  </span>
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-red-300/80 dark:border-red-900/60 bg-red-50/35 dark:bg-red-950/15 p-5 space-y-3">
              <h3 className="font-serif font-bold text-lg text-red-900 dark:text-red-300 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                {tx({
                  vi: '5 Điều Cấm Kỵ & Mốc Chuyển tiếp Cá nhân Cần Tránh',
                  en: '5 Key Prohibitions & Transition Deadlines Individuals Must Avoid',
                  zh: '个人必须规避的 5 项禁令与过渡期红线',
                })}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Mốc chuyển tiếp 06 tháng (hạn cuối ~06/2027):</strong> Sau 06
                          tháng kể từ khi sàn đầu tiên (SCEX, cuối 12/2026) được cấp phép, cá nhân
                          trong nước giao dịch ngoài VASP được Bộ Tài chính cấp phép bị phạt{' '}
                          <strong>30 – 50 triệu đồng</strong>.
                        </>
                      ),
                      en: (
                        <>
                          <strong>6-month transition deadline (by ~06/2027):</strong> Six months
                          after the first exchange (SCEX, late Dec 2026) is licensed, domestic
                          individuals trading outside Ministry of Finance–licensed VASPs face fines
                          of <strong>VND 30 – 50 million</strong>.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>6个月过渡期节点（截止约2027年06月）：</strong>
                          自首家交易所（SCEX，2026年12月底）获牌起满6个月后，境内个人在未经财政部发牌的 VASP 之外交易将面临{' '}
                          <strong>3,000万–5,000万越南盾</strong> 罚款。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP',
                        en: 'Clause 2, Art. 7 Resolution 05/2025/NQ-CP',
                        zh: '第05/2025/NQ-CP号决议第7条第2款',
                      })}
                    />{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Khoản 1 Điều 9 Nghị định 284/2026/NĐ-CP',
                        en: 'Clause 1, Art. 9 Decree 284/2026/ND-CP',
                        zh: '第284/2026/ND-CP号议定第9条第1款',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>Không mua bán token chỉ phát hành cho NĐT nước ngoài:</strong> Tài
                          sản mã hóa phát hành mới trong thí điểm chỉ dành cho NĐT nước ngoài; cá
                          nhân trong nước giao dịch loại này bị phạt{' '}
                          <strong>70 – 100 triệu đồng</strong>.
                        </>
                      ),
                      en: (
                        <>
                          <strong>Do not trade tokens issued exclusively to foreign investors:</strong>{' '}
                          Newly issued pilot crypto-assets are restricted to foreign investors;
                          domestic individuals trading them face fines of{' '}
                          <strong>VND 70 – 100 million</strong>.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>禁止买卖仅面向外国投资者发行的代币：</strong>
                          试点期间新发行的加密资产仅限外国投资者认购与交易；境内个人参与交易将被罚款{' '}
                          <strong>7,000万–1亿越南盾</strong>。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Khoản 2 Điều 9 Nghị định 284/2026/NĐ-CP',
                        en: 'Clause 2, Art. 9 Decree 284/2026/ND-CP',
                        zh: '第284/2026/ND-CP号议定第9条第2款',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>KOL / Cá nhân KHÔNG quảng cáo, tiếp thị sàn chưa cấp phép:</strong>{' '}
                          Hành vi quảng cáo, tiếp thị tài sản mã hóa khi chưa có giấy phép bị phạt{' '}
                          <strong>90 – 100 triệu đồng</strong> đối với cá nhân (1/2 khung 180–200
                          triệu của tổ chức).
                        </>
                      ),
                      en: (
                        <>
                          <strong>KOLs / Individuals must NOT advertise unlicensed exchanges:</strong>{' '}
                          Advertising or marketing crypto-assets without a license incurs fines of{' '}
                          <strong>VND 90 – 100 million</strong> for individuals (half of the VND
                          180–200M corporate bracket).
                        </>
                      ),
                      zh: (
                        <>
                          <strong>KOL / 个人严禁推广、宣传无牌交易所：</strong>
                          未经许可广告宣传或营销加密资产的个人将被罚款{' '}
                          <strong>9,000万–1亿越南盾</strong>（为机构 1.8亿–2亿罚幅的一半）。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điểm b Khoản 4 Điều 7 Nghị định 284/2026/NĐ-CP',
                        en: 'Point b, Clause 4, Art. 7 Decree 284/2026/ND-CP',
                        zh: '第284/2026/ND-CP号议定第7条第4款b点',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>TUYỆT ĐỐI không dùng USDT/Bitcoin thanh toán hàng hóa, BĐS:</strong>{' '}
                          Mọi giao dịch phải thanh toán bằng Đồng Việt Nam (VNĐ); thanh toán bằng
                          crypto vi phạm điều cấm, có thể bị phạt 50–100tr hoặc truy cứu{' '}
                          <strong>Điều 206 BLHS</strong> (tới 20 năm tù nếu thiệt hại ≥ 3 tỷ).
                        </>
                      ),
                      en: (
                        <>
                          <strong>NEVER use USDT/Bitcoin to pay for goods or real estate:</strong>{' '}
                          All settlements must be in Vietnamese Dong (VND); paying with crypto is
                          strictly prohibited, carrying VND 50–100M fines or criminal prosecution
                          under <strong>Article 206 of the Penal Code</strong> (up to 20 years’
                          imprisonment if damage ≥ VND 3 billion).
                        </>
                      ),
                      zh: (
                        <>
                          <strong>严禁使用 USDT/比特币支付商品或房产：</strong>
                          所有交易必须以越南盾（VND）结算；使用加密货币支付属违法行为，可罚款 5,000万–1亿越南盾，或依{' '}
                          <strong>《刑法典》第206条</strong> 追究刑责（损失 ≥ 30亿越南盾最高可判20年徒刑）。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Khoản 7 Điều 4 Nghị quyết 05/2025/NQ-CP',
                        en: 'Clause 7, Art. 4 Resolution 05/2025/NQ-CP',
                        zh: '第05/2025/NQ-CP号决议第4条第7款',
                      })}
                    />{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Nghị định 52/2024/NĐ-CP',
                        en: 'Decree 52/2024/ND-CP',
                        zh: '第52/2024/ND-CP号议定',
                      })}
                    />
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    {tx({
                      vi: (
                        <>
                          <strong>
                            Không cho thuê/đứng tên hộ tài khoản & không mua bán dữ liệu tài khoản:
                          </strong>{' '}
                          Vi phạm mua bán thông tin tài khoản tài sản mã hóa bị phạt{' '}
                          <strong>75 – 100 triệu đồng</strong> (cá nhân) và đình chỉ giao dịch 01–03
                          tháng.
                        </>
                      ),
                      en: (
                        <>
                          <strong>
                            No renting/nominee accounts & no buying/selling account data:
                          </strong>{' '}
                          Trading crypto-asset account information carries fines of{' '}
                          <strong>VND 75 – 100 million</strong> (individuals) and a 1–3 month
                          trading suspension.
                        </>
                      ),
                      zh: (
                        <>
                          <strong>禁止出租/代持账户及买卖账户数据：</strong>
                          非法买卖加密资产账户信息的个人将被罚款{' '}
                          <strong>7,500万–1亿越南盾</strong>，并暂停交易 1–3 个月。
                        </>
                      ),
                    })}{' '}
                    <CitationBadge
                      text={tx({
                        vi: 'Điều 11 Nghị định 284/2026/NĐ-CP',
                        en: 'Art. 11 Decree 284/2026/ND-CP',
                        zh: '第284/2026/ND-CP号议定第11条',
                      })}
                    />
                  </span>
                </li>
              </ul>
            </article>
          </div>
        ) : (
          <section className="rounded-2xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-3.5 text-xs sm:text-sm">
            <h3 className="font-serif font-bold text-lg text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              {tx({
                vi: 'Quy định Đặc thù dành cho Cá nhân Nước ngoài (Không cư trú)',
                en: 'Specific Rules for Foreign Individuals (Non-Residents)',
                zh: '外国个人（非居民）专属规定',
              })}
            </h3>
            <ul className="space-y-2 text-ink-800 dark:text-paper-200 leading-relaxed list-disc pl-5">
              <li>
                {tx({
                  vi: (
                    <>
                      <strong>Bắt buộc mở 01 Tài khoản Chuyên dùng bằng VNĐ:</strong> Cá nhân mang
                      quốc tịch nước ngoài phải mở duy nhất 01 tài khoản thanh toán chuyên dùng bằng
                      Đồng Việt Nam tại 01 ngân hàng được phép kinh doanh ngoại hối tại Việt Nam để
                      thực hiện mọi giao dịch thu, chi mua bán tài sản mã hóa.
                    </>
                  ),
                  en: (
                    <>
                      <strong>Mandatory single Dedicated VND Account:</strong> Foreign nationals
                      must open exactly 01 dedicated VND payment account at 01 authorized FX bank in
                      Vietnam to execute all receipts and payments for crypto-asset trading.
                    </>
                  ),
                  zh: (
                    <>
                      <strong>必须开设 01 个越南盾专用账户：</strong>
                      外国国籍个人必须在越南 01 家获准经营外汇业务的银行开设唯一 01 个越南盾专用支付账户，用于办理全部加密资产买卖收支。
                    </>
                  ),
                })}{' '}
                <CitationBadge
                  text={tx({
                    vi: 'Khoản 1–2 Điều 13 Nghị quyết 05/2025/NQ-CP',
                    en: 'Clauses 1–2, Art. 13 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第13条第1–2款',
                  })}
                />
              </li>
              <li>
                {tx({
                  vi: (
                    <>
                      <strong>
                        Hồ sơ tiếng nước ngoài phải công chứng/chứng thực trong vòng 12 tháng:
                      </strong>{' '}
                      Nếu đổi sang ngân hàng khác, phải chuyển toàn bộ số dư và đóng tất toán tài
                      khoản chuyên dùng cũ trước khi dùng tài khoản mới.
                    </>
                  ),
                  en: (
                    <>
                      <strong>
                        Foreign-language documents must be notarized/certified within 12 months:
                      </strong>{' '}
                      When switching banks, the entire balance must be transferred and the previous
                      dedicated account closed before using the new one.
                    </>
                  ),
                  zh: (
                    <>
                      <strong>外文材料须在 12 个月内完成公证/认证：</strong>
                      若更换开户银行，必须将全部余额转出并注销原专用账户后，方可使用新账户。
                    </>
                  ),
                })}{' '}
                <CitationBadge
                  text={tx({
                    vi: 'Khoản 4–5 Điều 13 Nghị quyết 05/2025/NQ-CP',
                    en: 'Clauses 4–5, Art. 13 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第13条第4–5款',
                  })}
                />
              </li>
              <li>
                {tx({
                  vi: (
                    <>
                      <strong>
                        Được quyền mua tài sản mã hóa phát hành mới (RWA) & chuyển tiền hợp pháp ra
                        nước ngoài:
                      </strong>{' '}
                      Cá nhân nước ngoài được mua ngoại tệ từ nguồn thu bán tài sản mã hóa hợp pháp
                      để chuyển ra nước ngoài; chịu thuế TNCN <strong>0,1%/lần bán</strong> (sàn
                      khấu trừ thay).
                    </>
                  ),
                  en: (
                    <>
                      <strong>
                        Eligible to purchase newly issued crypto-assets (RWA) & repatriate proceeds
                        abroad:
                      </strong>{' '}
                      Foreign individuals may purchase foreign currency from lawful crypto-asset
                      sale proceeds for outward remittance; subject to{' '}
                      <strong>0.1% PIT per sell transaction</strong> (withheld by the exchange).
                    </>
                  ),
                  zh: (
                    <>
                      <strong>有权认购新发行加密资产（RWA）并合法汇出境外：</strong>
                      外国个人可使用合法出售加密资产所得购汇汇出境外；每次卖出缴纳{' '}
                      <strong>0.1% 个人所得税</strong>（由交易所代扣）。
                    </>
                  ),
                })}{' '}
                <CitationBadge
                  text={tx({
                    vi: 'Điều 6 Nghị quyết 05/2025/NQ-CP',
                    en: 'Art. 6 Resolution 05/2025/NQ-CP',
                    zh: '第05/2025/NQ-CP号决议第6条',
                  })}
                />{' '}
                <CitationBadge
                  text={tx({
                    vi: 'Điều 5 Thông tư 32/2026/TT-BTC',
                    en: 'Art. 5 Circular 32/2026/TT-BTC',
                    zh: '第32/2026/TT-BTC号通知第5条',
                  })}
                />
              </li>
              <li>
                {tx({
                  vi: (
                    <>
                      <strong>Chế tài riêng cho Cá nhân nước ngoài:</strong> Mở/sử dụng sai tài
                      khoản chuyên dùng phạt <strong>30 – 50 triệu đồng</strong>; cung cấp hồ sơ
                      không xác thực hoặc kê khai giao dịch không trung thực phạt{' '}
                      <strong>70 – 100 triệu đồng</strong>.
                    </>
                  ),
                  en: (
                    <>
                      <strong>Specific sanctions for Foreign Individuals:</strong> Improperly
                      opening/using a dedicated account incurs fines of{' '}
                      <strong>VND 30 – 50 million</strong>; submitting unverified documents or
                      dishonest transaction declarations incurs{' '}
                      <strong>VND 70 – 100 million</strong>.
                    </>
                  ),
                  zh: (
                    <>
                      <strong>外国个人专项罚则：</strong>违规开立或使用专用账户罚款{' '}
                      <strong>3,000万–5,000万越南盾</strong>；提供虚假材料或不如实申报交易罚款{' '}
                      <strong>7,000万–1亿越南盾</strong>。
                    </>
                  ),
                })}{' '}
                <CitationBadge
                  text={tx({
                    vi: 'Khoản 1–2 Điều 10 Nghị định 284/2026/NĐ-CP',
                    en: 'Clauses 1–2, Art. 10 Decree 284/2026/ND-CP',
                    zh: '第284/2026/ND-CP号议定第10条第1–2款',
                  })}
                />
              </li>
            </ul>
          </section>
        )}
      </div>

      {/* Khối 2: Máy tính thuế TNCN 0,1% dành riêng cho Cá nhân */}
      <section
        id="personal-tax"
        className="scroll-mt-24 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              {tx({
                vi: 'Máy tính Thuế TNCN 0,1% & Lãi ròng cho Nhà đầu tư Cá nhân',
                en: '0.1% PIT & Net Profit Calculator for Individual Investors',
                zh: '个人投资者 0.1% 个税与净收益计算器',
              })}
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Áp dụng thống nhất cho cả Cá nhân cư trú và Không cư trú — sàn khấu trừ tự động tại thời điểm xác nhận giao dịch bán thành công.',
                en: 'Applies uniformly to both Resident and Non-Resident individuals — automatically withheld by the exchange upon successful sell confirmation.',
                zh: '统一适用于居民与非居民个人——卖出交易确认成功时由交易所自动代扣。',
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <CitationBadge
              text={tx({
                vi: 'Điều 5 Thông tư 32/2026/TT-BTC',
                en: 'Art. 5 Circular 32/2026/TT-BTC',
                zh: '第32/2026/TT-BTC号通知第5条',
              })}
            />
            <CitationBadge
              text={tx({
                vi: 'Điều 4 Thông tư 41/2026/TT-BTC',
                en: 'Art. 4 Circular 41/2026/TT-BTC',
                zh: '第41/2026/TT-BTC号通知第4条',
              })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1 block">
              <span className="font-semibold text-ink-700 dark:text-paper-300">
                {tx({
                  vi: 'Tổng giá trị bán (Triệu VNĐ)',
                  en: 'Total Sell Proceeds (Million VND)',
                  zh: '卖出总金额（百万越南盾）',
                })}
              </span>
              <input
                type="number"
                min={0}
                step={10}
                value={sellM}
                onChange={(e) => setSellM(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-sm"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold text-ink-700 dark:text-paper-300">
                {tx({
                  vi: 'Tổng tiền vốn mua vào (Triệu VNĐ)',
                  en: 'Total Purchase Cost (Million VND)',
                  zh: '买入总成本（百万越南盾）',
                })}
              </span>
              <input
                type="number"
                min={0}
                step={10}
                value={buyM}
                onChange={(e) => setBuyM(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-sm"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold text-ink-700 dark:text-paper-300">
                {tx({
                  vi: 'Phí giao dịch sàn (Triệu VNĐ)',
                  en: 'Exchange Trading Fees (Million VND)',
                  zh: '交易所手续费（百万越南盾）',
                })}
              </span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={feeM}
                onChange={(e) => setFeeM(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-sm"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold text-ink-700 dark:text-paper-300">
                {tx({
                  vi: 'Số lần đặt lệnh bán',
                  en: 'Number of Sell Orders',
                  zh: '卖出订单次数',
                })}
              </span>
              <input
                type="number"
                min={1}
                step={1}
                value={trades}
                onChange={(e) => setTrades(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-sm"
              />
            </label>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-violet-200 dark:border-violet-900/60 bg-white dark:bg-ink-950/70 p-4 space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-paper-100 dark:bg-ink-900 p-3">
                <span className="text-ink-500 block text-[11px]">
                  {tx({
                    vi: 'Thuế TNCN sàn khấu trừ (0,1%)',
                    en: 'PIT Withheld by Exchange (0.1%)',
                    zh: '交易所代扣个税（0.1%）',
                  })}
                </span>
                <strong className="font-serif font-bold text-lg text-violet-700 dark:text-violet-300 tabular-nums">
                  {fmtVnd(personalTax.incomeTaxVnd, lang)}
                </strong>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-900 p-3">
                <span className="text-ink-500 block text-[11px]">
                  {tx({
                    vi: 'Lãi / Lỗ ròng thực nhận',
                    en: 'Net Realized Profit / Loss',
                    zh: '实际净盈亏',
                  })}
                </span>
                <strong
                  className={`font-serif font-bold text-lg tabular-nums ${
                    personalTax.netProfitAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(personalTax.netProfitAfterTaxVnd, lang)}
                </strong>
              </div>
            </div>
            <p className="text-ink-600 dark:text-ink-400 leading-relaxed">
              {tx({
                vi: (
                  <>
                    Cuối năm, sàn có trách nhiệm cấp{' '}
                    <strong>Chứng từ khấu trừ thuế điện tử Mẫu 01/CTKT-TSMH</strong> cho bạn. Chuyển
                    nhượng tài sản mã hóa <strong>không chịu thuế GTGT (0 đ)</strong>.
                  </>
                ),
                en: (
                  <>
                    At year-end, the exchange must issue you an{' '}
                    <strong>Electronic Tax Withholding Certificate (Form 01/CTKT-TSMH)</strong>.
                    Crypto-asset transfers are <strong>VAT-exempt (0 VND)</strong>.
                  </>
                ),
                zh: (
                  <>
                    年末，交易所有义务向您出具{' '}
                    <strong>电子扣税凭证（01/CTKT-TSMH表）</strong>。加密资产转让{' '}
                    <strong>免征增值税（0 越南盾）</strong>。
                  </>
                ),
              })}
            </p>
          </div>
        </div>
      </section>

      {/* Khối 3: 15 Dấu hiệu Giao dịch Đáng ngờ (Điều 33a Luật 23/2026/QH16) dưới góc nhìn Cá nhân */}
      <section
        id="personal-aml15"
        className="scroll-mt-24 rounded-2xl border border-amber-300/80 dark:border-amber-900/60 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Radar className="w-5 h-5 text-amber-600" />
              {tx({
                vi: '15 Dấu hiệu Giao dịch Đáng ngờ Cá nhân Cần Tránh (Hiệu lực 01/12/2026)',
                en: '15 Suspicious Transaction Red Flags Individuals Must Avoid (Effective 01/12/2026)',
                zh: '个人必须规避的 15 项可疑交易特征（2026年12月01日生效）',
              })}
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Trích nguyên văn Điều 33a Luật Phòng, chống rửa tiền (bổ sung bởi Luật số 23/2026/QH16) để nhà đầu tư cá nhân không vô tình bị khóa tài khoản hoặc đưa vào báo cáo giao dịch đáng ngờ (STR).',
                en: 'Directly based on Article 33a of the Anti-Money Laundering Law (added by Law 23/2026/QH16) so individual investors avoid accidental account freezes or Suspicious Transaction Reports (STR).',
                zh: '摘自《反洗钱法》第33a条（由第23/2026/QH16号法增补），帮助个人投资者避免无意触发账户冻结或被列入可疑交易报告（STR）。',
              })}
            </p>
          </div>
          <CitationBadge
            text={tx({
              vi: 'Điều 33a Luật 23/2026/QH16',
              en: 'Art. 33a Law 23/2026/QH16',
              zh: '第23/2026/QH16号法第33a条',
            })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayedSigns.map((s) => (
            <div
              key={s.num}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-3.5 space-y-1.5 text-xs"
            >
              <div className="font-bold text-ink-950 dark:text-paper-50">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-600/15 text-amber-800 dark:text-amber-300 font-mono text-[11px] mr-1.5">
                  {s.num}
                </span>
                {s.title}
              </div>
              <p className="text-ink-600 dark:text-ink-400 leading-relaxed">{s.exactRule}</p>
              <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 px-2.5 py-1.5 text-[11px] text-emerald-900 dark:text-emerald-300">
                <strong>
                  {tx({
                    vi: 'Lời khuyên cá nhân:',
                    en: 'Personal tip:',
                    zh: '个人建议：',
                  })}
                </strong>{' '}
                {s.individualTip}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAll15((v) => !v)}
          className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:bg-paper-100 dark:hover:bg-ink-800"
        >
          {showAll15
            ? tx({
                vi: 'Thu gọn danh sách',
                en: 'Collapse list',
                zh: '收起列表',
              })
            : tx({
                vi: 'Xem đầy đủ cả 15 dấu hiệu tại Điều 33a Luật 23/2026/QH16',
                en: 'View all 15 indicators under Art. 33a Law 23/2026/QH16',
                zh: '查看第23/2026/QH16号法第33a条全部15项特征',
              })}
        </button>
      </section>

      {/* Khối 4: Máy chẩn đoán rủi ro & Radar AML */}
      <div id="personal-radar" className="scroll-mt-24">
        <LegalRiskAndAmlSimulator />
      </div>

      {/* Khối 5: Tải nhanh văn bản gốc liên quan trực tiếp đến Cá nhân */}
      <section
        id="personal-vbpl"
        className="scroll-mt-24 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Download className="w-5 h-5 text-[#146EBE]" />
            {tx({
              vi: `Kho Văn bản Gốc dành cho Cá nhân (${personalDocs.length} văn bản tải trực tiếp)`,
              en: `Official Legal Library for Individuals (${personalDocs.length} direct downloads)`,
              zh: `个人官方原文法规库（${personalDocs.length} 份直接下载）`,
            })}
          </h3>
          {personalDocs.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllDocs((v) => !v)}
              className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              {showAllDocs
                ? tx({
                    vi: 'Thu gọn danh sách',
                    en: 'Collapse list',
                    zh: '收起列表',
                  })
                : tx({
                    vi: `Xem toàn bộ ${personalDocs.length} văn bản →`,
                    en: `View all ${personalDocs.length} documents →`,
                    zh: `查看全部 ${personalDocs.length} 份法规 →`,
                  })}
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(showAllDocs ? personalDocs : personalDocs.slice(0, 4)).map((doc) => (
            <div
              key={doc.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <strong className="text-[#146EBE] dark:text-sky-400">{doc.code}</strong>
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
