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
import { estimateDigitalAssetTax } from './digitalAssetLegalData.ts';
import { CitationBadge, CitationDownloadList, VbplDownloadLink } from './LegalCitationLinks.tsx';
import { LegalRiskAndAmlSimulator } from './LegalInteractiveSimulators.tsx';
import { ARTICLE_33A_SUSPICIOUS_SIGNS, VBPL_FILES } from './vbplRegistry.ts';

function fmtVnd(v: number): string {
  return `${Math.round(v).toLocaleString('vi-VN')} đ`;
}

export const PersonalLegalView: React.FC = () => {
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
    () => VBPL_FILES.filter((d) => d.audience === 'both' || d.audience === 'individual'),
    [],
  );

  const displayedSigns = showAll15
    ? ARTICLE_33A_SUSPICIOUS_SIGNS
    : ARTICLE_33A_SUSPICIOUS_SIGNS.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header chuyên mục Cá nhân */}
      <section className="rounded-2xl border border-sky-300/80 dark:border-sky-800/70 bg-gradient-to-br from-sky-50/80 via-paper-50 to-paper-100/60 dark:from-sky-950/30 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-600/15 text-sky-800 dark:text-sky-300">
              <User className="w-3.5 h-3.5" />
              Chuyên mục 01 • Dành riêng cho Nhà đầu tư Cá nhân
            </span>
            <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-paper-50">
              Pháp lý Tài sản số dành cho Cá nhân tại Việt Nam
            </h2>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed max-w-3xl">
              Toàn bộ quyền sở hữu, nghĩa vụ thuế TNCN 0,1%, mốc chuyển tiếp 06 tháng, quy tắc tránh phạt 30–100 triệu đồng và 15 dấu hiệu giao dịch đáng ngờ áp dụng trực tiếp cho cá nhân. Bấm trực tiếp vào từng thẻ trích dẫn để tải văn bản gốc.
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
              Cá nhân Việt Nam (Trong nước)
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
              Cá nhân Nước ngoài
            </button>
          </div>
        </div>

        <CitationDownloadList
          citations={[
            'Điều 46–47 Luật 71/2025/QH15',
            'Điều 7 & Điều 16 Nghị quyết 05/2025/NQ-CP',
            'Điều 5 Thông tư 32/2026/TT-BTC',
            'Điều 9 Nghị định 284/2026/NĐ-CP',
          ]}
          label="Văn bản gốc cá nhân cần đọc:"
        />

        <Link
          to="/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-amber-400/80 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 text-xs hover:border-amber-600 transition-colors"
        >
          <span className="flex items-center gap-2 text-amber-950 dark:text-amber-200 font-semibold">
            <CalendarClock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Chuyên mục đặc biệt:</strong> Sàn SCEX cấp phép ngày <strong>24/12/2026</strong> → Hành vi nào được phép / bị cấm sau mốc 06 tháng (<strong>24/06/2027</strong>)? Tự rà soát ngay!
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300 shrink-0">
            Mở bảng đối chiếu 12 hành vi <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        {/* Thanh nhảy nhanh trong trang cho Cá nhân */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-sky-200/70 dark:border-sky-900/50">
          <span className="text-[11px] font-bold text-ink-500 mr-1">Đi nhanh tới:</span>
          {[
            { id: 'personal-rights', label: 'Quyền & Điều cấm' },
            { id: 'personal-tax', label: 'Máy tính Thuế 0,1%' },
            { id: 'personal-aml15', label: '15 Dấu hiệu AML' },
            { id: 'personal-radar', label: 'Chẩn đoán Mức phạt' },
            { id: 'personal-vbpl', label: 'Tải Văn bản Gốc' },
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
              5 Quyền lợi Pháp lý của Cá nhân Việt Nam
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Được công nhận quyền sở hữu dân sự từ 01/01/2026:</strong> Tài sản số là tài sản hợp pháp theo Bộ luật Dân sự, có cơ sở bảo vệ trước Tòa án/Trọng tài khi xảy ra tranh chấp hoặc bị chiếm đoạt.{' '}
                  <CitationBadge text="Điều 46 Luật 71/2025/QH15" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Mở nhiều tài khoản ở nhiều sàn cấp phép:</strong> Được mở tài khoản tại nhiều VASP do Bộ Tài chính cấp phép (nguyên tắc mỗi VASP chỉ mở <strong>01 tài khoản</strong>).{' '}
                  <CitationBadge text="Điểm a Khoản 1 Điều 16 Nghị quyết 05/2025/NQ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Quyền yêu cầu bồi thường thiệt hại từ Sàn:</strong> VASP bắt buộc giải quyết và bồi thường nếu nhà đầu tư mất tiền/tài sản do hệ thống bảo mật của sàn mất an toàn, bị xâm nhập; được báo trước tối thiểu <strong>30 ngày</strong> khi sàn đổi biểu phí.{' '}
                  <CitationBadge text="Điểm e & m Khoản 2 Điều 15 Nghị quyết 05/2025/NQ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Miễn thuế GTGT & Sàn khấu trừ thuế TNCN thay:</strong> Chuyển nhượng tài sản mã hóa không chịu thuế GTGT; sàn tự khấu trừ <strong>0,1%</strong> ngay khi khớp lệnh bán và cấp <strong>Chứng từ khấu trừ thuế điện tử năm (Mẫu 01/CTKT-TSMH)</strong>.{' '}
                  <CitationBadge text="Điều 5 Thông tư 32/2026/TT-BTC" />{' '}
                  <CitationBadge text="Điều 5 Thông tư 41/2026/TT-BTC" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Tài sản khách hàng được tách biệt tuyệt đối:</strong> Khi sàn bị thu hồi phép, khách hàng có quyền chuyển lưu ký sang sàn khác và được tất toán tài sản trong vòng <strong>45 ngày</strong>.{' '}
                  <CitationBadge text="Điều 12 Nghị quyết 05/2025/NQ-CP" />
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-2xl border border-red-300/80 dark:border-red-900/60 bg-red-50/35 dark:bg-red-950/15 p-5 space-y-3">
            <h3 className="font-serif font-bold text-lg text-red-900 dark:text-red-300 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              5 Điều Cấm Kỵ & Mốc Chuyển tiếp Cá nhân Cần Tránh
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Mốc chuyển tiếp 06 tháng (hạn cuối ~06/2027):</strong> Sau 06 tháng kể từ khi sàn đầu tiên (SCEX, cuối 12/2026) được cấp phép, cá nhân trong nước giao dịch ngoài VASP được Bộ Tài chính cấp phép bị phạt <strong>30 – 50 triệu đồng</strong>.{' '}
                  <CitationBadge text="Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP" />{' '}
                  <CitationBadge text="Khoản 1 Điều 9 Nghị định 284/2026/NĐ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Không mua bán token chỉ phát hành cho NĐT nước ngoài:</strong> Tài sản mã hóa phát hành mới trong thí điểm chỉ dành cho NĐT nước ngoài; cá nhân trong nước giao dịch loại này bị phạt <strong>70 – 100 triệu đồng</strong>.{' '}
                  <CitationBadge text="Khoản 2 Điều 9 Nghị định 284/2026/NĐ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>KOL / Cá nhân KHÔNG quảng cáo, tiếp thị sàn chưa cấp phép:</strong> Hành vi quảng cáo, tiếp thị tài sản mã hóa khi chưa có giấy phép bị phạt <strong>90 – 100 triệu đồng</strong> đối với cá nhân (1/2 khung 180–200 triệu của tổ chức).{' '}
                  <CitationBadge text="Điểm b Khoản 4 Điều 7 Nghị định 284/2026/NĐ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>TUYỆT ĐỐI không dùng USDT/Bitcoin thanh toán hàng hóa, BĐS:</strong> Mọi giao dịch phải thanh toán bằng Đồng Việt Nam (VNĐ); thanh toán bằng crypto vi phạm điều cấm, có thể bị phạt 50–100tr hoặc truy cứu <strong>Điều 206 BLHS</strong> (tới 20 năm tù nếu thiệt hại ≥ 3 tỷ).{' '}
                  <CitationBadge text="Khoản 7 Điều 4 Nghị quyết 05/2025/NQ-CP" />{' '}
                  <CitationBadge text="Nghị định 52/2024/NĐ-CP" />
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Không cho thuê/đứng tên hộ tài khoản & không mua bán dữ liệu tài khoản:</strong> Vi phạm mua bán thông tin tài khoản tài sản mã hóa bị phạt <strong>75 – 100 triệu đồng</strong> (cá nhân) và đình chỉ giao dịch 01–03 tháng.{' '}
                  <CitationBadge text="Điều 11 Nghị định 284/2026/NĐ-CP" />
                </span>
              </li>
            </ul>
          </article>
        </div>
      ) : (
        <section className="rounded-2xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-3.5 text-xs sm:text-sm">
          <h3 className="font-serif font-bold text-lg text-amber-950 dark:text-amber-200 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Quy định Đặc thù dành cho Cá nhân Nước ngoài (Không cư trú)
          </h3>
          <ul className="space-y-2 text-ink-800 dark:text-paper-200 leading-relaxed list-disc pl-5">
            <li>
              <strong>Bắt buộc mở 01 Tài khoản Chuyên dùng bằng VNĐ:</strong> Cá nhân mang quốc tịch nước ngoài phải mở duy nhất 01 tài khoản thanh toán chuyên dùng bằng Đồng Việt Nam tại 01 ngân hàng được phép kinh doanh ngoại hối tại Việt Nam để thực hiện mọi giao dịch thu, chi mua bán tài sản mã hóa.{' '}
              <CitationBadge text="Khoản 1–2 Điều 13 Nghị quyết 05/2025/NQ-CP" />
            </li>
            <li>
              <strong>Hồ sơ tiếng nước ngoài phải công chứng/chứng thực trong vòng 12 tháng:</strong> Nếu đổi sang ngân hàng khác, phải chuyển toàn bộ số dư và đóng tất toán tài khoản chuyên dùng cũ trước khi dùng tài khoản mới.{' '}
              <CitationBadge text="Khoản 4–5 Điều 13 Nghị quyết 05/2025/NQ-CP" />
            </li>
            <li>
              <strong>Được quyền mua tài sản mã hóa phát hành mới (RWA) & chuyển tiền hợp pháp ra nước ngoài:</strong> Cá nhân nước ngoài được mua ngoại tệ từ nguồn thu bán tài sản mã hóa hợp pháp để chuyển ra nước ngoài; chịu thuế TNCN <strong>0,1%/lần bán</strong> (sàn khấu trừ thay).{' '}
              <CitationBadge text="Điều 6 Nghị quyết 05/2025/NQ-CP" />{' '}
              <CitationBadge text="Điều 5 Thông tư 32/2026/TT-BTC" />
            </li>
            <li>
              <strong>Chế tài riêng cho Cá nhân nước ngoài:</strong> Mở/sử dụng sai tài khoản chuyên dùng phạt <strong>30 – 50 triệu đồng</strong>; cung cấp hồ sơ không xác thực hoặc kê khai giao dịch không trung thực phạt <strong>70 – 100 triệu đồng</strong>.{' '}
              <CitationBadge text="Khoản 1–2 Điều 10 Nghị định 284/2026/NĐ-CP" />
            </li>
          </ul>
        </section>
      )}
      </div>

      {/* Khối 2: Máy tính thuế TNCN 0,1% dành riêng cho Cá nhân */}
      <section id="personal-tax" className="scroll-mt-24 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              Máy tính Thuế TNCN 0,1% & Lãi ròng cho Nhà đầu tư Cá nhân
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              Áp dụng thống nhất cho cả Cá nhân cư trú và Không cư trú — sàn khấu trừ tự động tại thời điểm xác nhận giao dịch bán thành công.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <CitationBadge text="Điều 5 Thông tư 32/2026/TT-BTC" />
            <CitationBadge text="Điều 4 Thông tư 41/2026/TT-BTC" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1 block">
              <span className="font-semibold text-ink-700 dark:text-paper-300">Tổng giá trị bán (Triệu VNĐ)</span>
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
              <span className="font-semibold text-ink-700 dark:text-paper-300">Tổng tiền vốn mua vào (Triệu VNĐ)</span>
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
              <span className="font-semibold text-ink-700 dark:text-paper-300">Phí giao dịch sàn (Triệu VNĐ)</span>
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
              <span className="font-semibold text-ink-700 dark:text-paper-300">Số lần đặt lệnh bán</span>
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
                <span className="text-ink-500 block text-[11px]">Thuế TNCN sàn khấu trừ (0,1%)</span>
                <strong className="font-serif font-bold text-lg text-violet-700 dark:text-violet-300 tabular-nums">
                  {fmtVnd(personalTax.incomeTaxVnd)}
                </strong>
              </div>
              <div className="rounded-lg bg-paper-100 dark:bg-ink-900 p-3">
                <span className="text-ink-500 block text-[11px]">Lãi / Lỗ ròng thực nhận</span>
                <strong
                  className={`font-serif font-bold text-lg tabular-nums ${
                    personalTax.netProfitAfterTaxVnd >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {fmtVnd(personalTax.netProfitAfterTaxVnd)}
                </strong>
              </div>
            </div>
            <p className="text-ink-600 dark:text-ink-400 leading-relaxed">
              Cuối năm, sàn có trách nhiệm cấp <strong>Chứng từ khấu trừ thuế điện tử Mẫu 01/CTKT-TSMH</strong> cho bạn. Chuyển nhượng tài sản mã hóa <strong>không chịu thuế GTGT (0 đ)</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Khối 3: 15 Dấu hiệu Giao dịch Đáng ngờ (Điều 33a Luật 23/2026/QH16) dưới góc nhìn Cá nhân */}
      <section id="personal-aml15" className="scroll-mt-24 rounded-2xl border border-amber-300/80 dark:border-amber-900/60 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Radar className="w-5 h-5 text-amber-600" />
              15 Dấu hiệu Giao dịch Đáng ngờ Cá nhân Cần Tránh (Hiệu lực 01/12/2026)
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              Trích nguyên văn Điều 33a Luật Phòng, chống rửa tiền (bổ sung bởi Luật số 23/2026/QH16) để nhà đầu tư cá nhân không vô tình bị khóa tài khoản hoặc đưa vào báo cáo giao dịch đáng ngờ (STR).
            </p>
          </div>
          <CitationBadge text="Điều 33a Luật 23/2026/QH16" />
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
                <strong>Lời khuyên cá nhân:</strong> {s.individualTip}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAll15((v) => !v)}
          className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:bg-paper-100 dark:hover:bg-ink-800"
        >
          {showAll15 ? 'Thu gọn danh sách' : 'Xem đầy đủ cả 15 dấu hiệu tại Điều 33a Luật 23/2026/QH16'}
        </button>
      </section>

      {/* Khối 4: Máy chẩn đoán rủi ro & Radar AML */}
      <div id="personal-radar" className="scroll-mt-24">
        <LegalRiskAndAmlSimulator />
      </div>

      {/* Khối 5: Tải nhanh văn bản gốc liên quan trực tiếp đến Cá nhân */}
      <section id="personal-vbpl" className="scroll-mt-24 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Download className="w-5 h-5 text-[#146EBE]" />
            Kho Văn bản Gốc dành cho Cá nhân ({personalDocs.length} văn bản tải trực tiếp)
          </h3>
          {personalDocs.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllDocs((v) => !v)}
              className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              {showAllDocs ? 'Thu gọn danh sách' : `Xem toàn bộ ${personalDocs.length} văn bản →`}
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
                    <Clock className="w-3 h-3" /> HL: {doc.effectiveDate}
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
