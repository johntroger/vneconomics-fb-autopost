import React, { useState } from 'react';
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
import { CitationBadge, CitationDownloadList, VbplDownloadLink } from './LegalCitationLinks.tsx';
import {
  LegalRiskAndAmlSimulator,
  TaxStrategyCrossoverSimulator,
  VaspLicenseSimulator,
} from './LegalInteractiveSimulators.tsx';
import { ARTICLE_33A_SUSPICIOUS_SIGNS, VBPL_FILES } from './vbplRegistry.ts';

type OrgTabKey = 'vasp' | 'issuer_sandbox' | 'tax_accounting_fx' | 'aml_sanctions';

export const OrganizationLegalView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<OrgTabKey>('vasp');
  const [showAllOrgDocs, setShowAllOrgDocs] = useState<boolean>(false);
  const formBundleDocs = VBPL_FILES.filter((d) => Boolean(d.formsZipUrl));

  return (
    <div className="space-y-6">
      {/* Header chuyên mục Tổ chức */}
      <section className="rounded-2xl border border-teal-300/80 dark:border-teal-800/70 bg-gradient-to-br from-teal-50/80 via-paper-50 to-paper-100/60 dark:from-teal-950/30 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-teal-700/15 text-teal-800 dark:text-teal-300">
            <Building2 className="w-3.5 h-3.5" />
            Chuyên mục 02 • Dành riêng cho Doanh nghiệp, VASP, Tổ chức Phát hành & Quỹ
          </span>
          <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-paper-50">
            Pháp lý Tài sản số dành cho Tổ chức & Định chế tại Việt Nam
          </h2>
          <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed max-w-3xl">
            Hệ thống hóa đầy đủ điều kiện cấp phép sàn 10.000 tỷ (tối đa 05 VASP), 03 thủ tục hành chính tại UBCKNN (lệ phí 0 đ), phát hành token gắn tài sản thực (RWA), chế độ thuế TNDN 20% vs 0,1%, khấu trừ thuế hàng tháng, kế toán ngoại bảng, quản trị 15 dấu hiệu AML và khung phạt tới 200 triệu đồng.
          </p>
        </div>

        {/* 4 Tab nghiệp vụ Tổ chức */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { id: 'vasp' as const, icon: Landmark, label: '1. Sàn & Lưu ký (VASP 10.000 tỷ)' },
            { id: 'issuer_sandbox' as const, icon: Coins, label: '2. Phát hành RWA, IFC & Sandbox' },
            { id: 'tax_accounting_fx' as const, icon: Calculator, label: '3. Thuế TNDN, Kế toán & Ngoại hối' },
            { id: 'aml_sanctions' as const, icon: Gavel, label: '4. AML Điều 33a & Chế tài 200tr' },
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
          {/* Tóm tắt điều kiện cấp phép & Quy trình 2 chặng */}
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                Thủ tục Cấp phép VASP (Lựa chọn Tối đa 05 Tổ chức • Lệ phí 0 đồng)
              </h3>
              <CitationDownloadList
                citations={[
                  'Điều 8–12 & Điều 17 Nghị quyết 05/2025/NQ-CP',
                  'Quyết định 96/QĐ-BTC',
                ]}
                label="Tải văn bản & Mẫu 02–08:"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-teal-700 dark:text-teal-400 uppercase text-[11px]">
                  Chặng 1 • Nộp Hồ sơ Sơ bộ (20 ngày)
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  Nộp 01 bộ hồ sơ tiếng Việt tại Bộ phận Một cửa UBCKNN hoặc Cổng DVC Quốc gia gồm: Mẫu 02 + Điều lệ, ĐKDN, Danh sách nhân sự (Mẫu 05, 06 — CEO ≥ 2 năm, CTO ≥ 5 năm, 10 ATTT + 10 chứng khoán) và đủ <strong>10 quy trình nghiệp vụ</strong>. Bộ Tài chính trả lời trong <strong>20 ngày</strong>.
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-[#146EBE] dark:text-sky-400 uppercase text-[11px]">
                  Chặng 2 • Hoàn thiện Vốn & ATTT Cấp 4 (≤ 12 tháng)
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  Trong tối đa <strong>12 tháng</strong>, bổ sung: Danh sách cổ đông (Mẫu 03 — ≥ 65% tổ chức lãi 2 năm, &gt; 35% từ ≥ 2 định chế, ≤ 49% ngoại, mỗi tổ chức/cá nhân chỉ góp vào 01 VASP), Thuyết minh cơ sở vật chất (Mẫu 04), <strong>Văn bản thẩm định ATTT Cấp độ 4 của Bộ Công an</strong>, và kiểm toán vốn thực góp ≥ 10.000 tỷ VNĐ.
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <div className="font-bold text-violet-700 dark:text-violet-400 uppercase text-[11px]">
                  Chặng 3 • Cấp phép & Vận hành (30 ngày / 7 ngày / 30 ngày)
                </div>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  BTC phối hợp BCA & NHNN cấp phép (Mẫu 07) trong <strong>30 ngày</strong>. Trong <strong>07 ngày làm việc</strong> phải công bố ngày hoạt động trên web BTC & 01 báo 03 số liên tiếp. Phải vận hành trong vòng <strong>30 ngày</strong> sau cấp phép (nếu không bị thu hồi phép).
                </p>
              </div>
            </div>

            {/* Nghĩa vụ vận hành định kỳ của VASP (Điều 15) */}
            <div className="rounded-xl bg-paper-100/90 dark:bg-ink-950/60 border border-paper-300 dark:border-ink-800 p-4 space-y-2 text-xs">
              <div className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-teal-700" />
                Lịch Báo cáo, Lưu trữ & Công bố Thông tin Bắt buộc của VASP (Điều 15 Nghị quyết 05/2025/NQ-CP)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-teal-700 dark:text-teal-400 block">Lưu máy chủ VN ≥ 10 năm</strong>
                  Lịch sử giao dịch, địa chỉ ví, tên/địa chỉ, IP, thiết bị đăng nhập, TK ngân hàng liên kết (Điểm l K2 Đ15).
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-[#146EBE] dark:text-sky-400 block">Ngày 10 hàng tháng</strong>
                  Báo cáo tình hình thị trường giao dịch & các đợt phát hành tháng trước cho BTC, NHNN, BCA (Điểm c, d K2 Đ15).
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-violet-700 dark:text-violet-400 block">CBTT Định kỳ (90 / 45 / 15 ngày)</strong>
                  BCTC năm kiểm toán ≤ 90 ngày; bán niên soát xét ≤ 45 ngày; BCTC quý ≤ 15 ngày (Điểm a K3 Đ15).
                </div>
                <div className="rounded-lg bg-white dark:bg-ink-900 p-2.5 border border-paper-200 dark:border-ink-800">
                  <strong className="text-red-700 dark:text-red-400 block">CBTT Bất thường ≤ 24 giờ</strong>
                  Phong tỏa tài khoản, sự cố CNTT ảnh hưởng giao dịch, quyết định xử phạt thuế/VPHC (Điểm b K3 Đ15).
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
                Điều kiện & Quy trình Chào bán, Phát hành Tài sản mã hóa gắn Tài sản thực (RWA)
              </h3>
              <CitationDownloadList
                citations={['Điều 5, 6 & 14 Nghị quyết 05/2025/NQ-CP', 'Điều 6 Nghị định 284/2026/NĐ-CP']}
                label="Tải NQ 05 & Mẫu 01 Bản cáo bạch:"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <h4 className="font-bold text-ink-950 dark:text-paper-50">4 Điều kiện Cứng để Phát hành (Điều 5–6 NQ 05)</h4>
                <ul className="space-y-1.5 text-ink-700 dark:text-ink-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span><strong>Chủ thể phát hành:</strong> Bắt buộc là doanh nghiệp Việt Nam (Công ty TNHH hoặc Công ty cổ phần theo Luật Doanh nghiệp).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span><strong>Tài sản cơ sở là Tài sản thực:</strong> Không bao gồm tài sản là chứng khoán hoặc tiền pháp định; phải tuân thủ giới hạn sở hữu nước ngoài đối với tài sản cơ sở (nếu có).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span><strong>Đối tượng chào bán & giao dịch:</strong> Chỉ được chào bán, phát hành cho <strong>nhà đầu tư nước ngoài</strong> và chỉ giao dịch giữa các nhà đầu tư nước ngoài qua VASP được Bộ Tài chính cấp phép.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span><strong>Công bố Bản cáo bạch (Mẫu số 01) trước ≥ 15 ngày:</strong> Đăng tải đồng thời trên website tổ chức phát hành và website của VASP.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2">
                <h4 className="font-bold text-ink-950 dark:text-paper-50">Phân định 3 Không gian Thử nghiệm cho Doanh nghiệp</h4>
                <div className="space-y-2 text-xs text-ink-700 dark:text-ink-300">
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>Trung tâm Tài chính Quốc tế (TP.HCM & Đà Nẵng)</strong>
                      <CitationBadge text="Nghị quyết 222/2025/QH15" />
                    </div>
                    <p>Hiệu lực 01/09/2025. Không gian chính sách đặc thù về ngoại hối, thuế và tài sản số xuyên biên giới; bắt buộc tuân thủ tuyệt đối Luật PCRT Việt Nam.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>Sandbox Công nghệ số (Bộ KH&CN)</strong>
                      <CitationBadge text="Nghị định 353/2025/NĐ-CP" />
                    </div>
                    <p>Hiệu lực 01/01/2026 (kèm 11 biểu mẫu TNCNS01–11). Dành cho sản phẩm, dịch vụ ứng dụng công nghệ số mới (blockchain hạ tầng, AI, dữ liệu số).</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-900 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong>Sandbox Ngân hàng (NHNN) — Không gồm Crypto</strong>
                      <CitationBadge text="Nghị định 94/2025/NĐ-CP" />
                    </div>
                    <p>Chỉ thí điểm 3 mảng: Chấm điểm tín dụng, Open API và Cho vay ngang hàng (P2P Lending). Doanh nghiệp crypto không nộp hồ sơ vào đây.</p>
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
                Nghĩa vụ Thuế, Kê khai Điện tử, Kế toán & Tài khoản Chuyên dùng của Tổ chức
              </h3>
              <CitationDownloadList
                citations={[
                  'Thông tư 32/2026/TT-BTC',
                  'Thông tư 41/2026/TT-BTC',
                  'Điều 13 Nghị quyết 05/2025/NQ-CP',
                ]}
                label="Tải thông tư & biểu mẫu thuế:"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  1. Doanh nghiệp Việt Nam (Đầu tư & VASP)
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  • <strong>Thuế TNDN 20%</strong> trên thu nhập chịu thuế (= Giá bán − Giá mua − Chi phí có hóa đơn/chứng từ hợp lệ) theo Điều 4 TT 32/2026.<br />
                  • <strong>Tạm nộp hàng quý</strong> và nộp hồ sơ quyết toán thuế năm điện tử chậm nhất là <strong>ngày cuối cùng của tháng thứ 3</strong> sau khi kết thúc năm tài chính (Điều 3 khoản 2 TT 41/2026).<br />
                  • Chuyển nhượng tài sản mã hóa không chịu GTGT; phí dịch vụ của VASP chịu GTGT theo quy định chung.
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  2. Trách nhiệm Khấu trừ & Kê khai tháng của VASP (TT 41/2026)
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  • Khấu trừ <strong>0,1%</strong> (TNCN cá nhân & TNDN tổ chức nước ngoài) ngay tại thời điểm xác nhận giao dịch thành công.<br />
                  • Kê khai theo tháng bằng <strong>Mẫu 01/TSMH</strong> + Bảng kê XML <strong>01-1/BK-TSMH</strong> (gồm mã tài sản, địa chỉ smart contract, UBO).<br />
                  • Hạn nộp hồ sơ khai thuế và nộp tiền thuế chậm nhất là <strong>ngày thứ 20 của tháng tiếp theo</strong>; cấp Chứng từ <strong>01/CTKT-TSMH</strong> điện tử theo năm.
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  3. Tổ chức / Quỹ Nước ngoài & Ngân hàng Mở TK Chuyên dùng
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  • Tổ chức thành lập theo pháp luật nước ngoài nộp <strong>TNDN 0,1% trên doanh thu chuyển nhượng từng lần</strong> (sàn khấu trừ thay).<br />
                  • Mở 01 tài khoản chuyên dùng VNĐ tại ngân hàng được phép (Điều 13 NQ 05). Ngân hàng báo cáo tổng hợp thu chi hàng quý chậm nhất <strong>ngày 10 tháng đầu quý</strong> theo <strong>Mẫu số 09</strong> cho BTC, BCA, NHNN.
                </p>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5">
                <h4 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  4. Nguyên tắc Kế toán Ngoại bảng (TT 15/2026 & TT 99/2025)
                </h4>
                <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
                  • Tài sản mã hóa & tiền lưu ký của khách hàng <strong>tách biệt hoàn toàn ngoài Bảng cân đối kế toán</strong> của VASP.<br />
                  • Tự doanh hạch toán và trích lập dự phòng giảm giá tương tự kinh doanh chứng khoán; doanh nghiệp phát hành ghi nhận nghĩa vụ nợ theo bản chất kinh tế.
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
                Bảng Chế tài Chi tiết dành cho Tổ chức (Nghị định 284/2026/NĐ-CP)
              </h3>
              <CitationDownloadList
                citations={['Nghị định 284/2026/NĐ-CP', 'Điều 33a Luật 23/2026/QH16']}
                label="Tải văn bản gốc:"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                    <th className="py-2 pr-3 font-bold">Điều khoản (NĐ 284/2026)</th>
                    <th className="py-2 pr-3 font-bold">Hành vi vi phạm của Tổ chức</th>
                    <th className="py-2 pr-3 font-bold">Mức phạt Tổ chức</th>
                    <th className="py-2 font-bold">Bổ sung / Khắc phục</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 6 (K1–K3)</td>
                    <td className="py-2.5 pr-3">Vi phạm sở hữu ngoại tài sản cơ sở (70–100tr); thông tin sai lệch (100–150tr); chào bán sai đối tượng / không đủ ĐK / không công bố Bản cáo bạch 15 ngày (150–200tr)</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">70 – 200 triệu đ</td>
                    <td className="py-2.5">Đình chỉ phát hành 03–12 tháng; hủy đợt chào bán & hoàn tiền</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 7 (K1–K4)</td>
                    <td className="py-2.5 pr-3">Không CBTT ngày hoạt động trong 7 ngày làm việc (70–100tr); không điều chỉnh phép / sai phép (150–180tr); cung cấp dịch vụ hoặc quảng cáo tài sản mã hóa không phép (180–200tr)</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">70 – 200 triệu đ</td>
                    <td className="py-2.5">Tước Giấy phép 01–03 tháng; gỡ bỏ hệ thống/website; nộp lại lợi bất chính</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 8 (K2–K7)</td>
                    <td className="py-2.5 pr-3">Không xác minh KYC (50–70tr); không tách bạch tiền/tài sản khách hàng hoặc không lưu máy chủ VN 10 năm (100–150tr); mất an toàn hệ thống CNTT / không bảo vệ tài sản KH (150–200tr)</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">30 – 200 triệu đ</td>
                    <td className="py-2.5">Đình chỉ hoạt động cung cấp dịch vụ 01–06 tháng</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 10 (K3–K4)</td>
                    <td className="py-2.5 pr-3">Ngân hàng mở TK chuyên dùng chậm báo cáo quý (Mẫu 09) hoặc không kiểm tra/lưu giữ chứng từ ngoại hối</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-amber-700 dark:text-amber-400">50 – 100 triệu đ</td>
                    <td className="py-2.5">Chế tài xử lý từng lần vi phạm / tình tiết tăng nặng</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 11 & 12</td>
                    <td className="py-2.5 pr-3">Cản trở/che giấu chứng từ thanh tra (50–150tr); thu thập, mua bán, công khai trái phép dữ liệu tài khoản tài sản mã hóa (150–200tr)</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">50 – 200 triệu đ</td>
                    <td className="py-2.5">Đình chỉ 01–03 tháng; tịch thu chứng từ; nộp lại số lợi bất hợp pháp</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-mono font-bold">Điều 13 (K1–K9)</td>
                    <td className="py-2.5 pr-3">Vi phạm PCRT: không KYC/cập nhật danh sách đen (100–120tr); không báo cáo GD lớn/đáng ngờ hoặc không lưu hồ sơ (150–200tr); duy trì tài khoản vô danh/tên giả (160–180tr); trợ giúp rửa tiền (180–200tr)</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-red-700 dark:text-red-400">80 – 200 triệu đ</td>
                    <td className="py-2.5">Đình chỉ cung cấp dịch vụ 01–03 tháng; đình chỉ phát hành/giao dịch 06–12 tháng</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 15 dấu hiệu kiểm soát KYT cho Tổ chức */}
            <div className="rounded-xl border border-amber-300/70 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15 p-4 space-y-2.5">
              <div className="font-bold text-sm text-amber-900 dark:text-amber-300">
                Checklist 15 Quy tắc KYT Bắt buộc Tích hợp vào Hệ thống VASP (Điều 33a Luật 23/2026/QH16)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                {ARTICLE_33A_SUSPICIOUS_SIGNS.map((s) => (
                  <div
                    key={s.num}
                    className="rounded-lg bg-white dark:bg-ink-950/70 border border-paper-200 dark:border-ink-800 p-2.5 space-y-1"
                  >
                    <strong className="text-ink-950 dark:text-paper-50 block">
                      #{s.num}. {s.title}
                    </strong>
                    <p className="text-ink-600 dark:text-ink-400 leading-snug">{s.organizationControl}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <LegalRiskAndAmlSimulator />
        </div>
      )}

      {/* Kho tải nhanh 6 Bộ Biểu mẫu Hành chính & Thuế + Toàn văn gốc cho Tổ chức */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Download className="w-5 h-5 text-teal-700" />
              Kệ Biểu mẫu Hành chính – Thuế ({formBundleDocs.length} Bộ Biểu mẫu) & {VBPL_FILES.length} Văn bản Gốc
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              Ưu tiên hiển thị các văn bản có kèm bộ biểu mẫu kê khai, xin phép và báo cáo định kỳ của doanh nghiệp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllOrgDocs((v) => !v)}
            className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-bold text-teal-700 dark:text-teal-400 hover:bg-paper-100"
          >
            {showAllOrgDocs ? 'Chỉ hiện bộ có Biểu mẫu' : `Mở đủ ${VBPL_FILES.length} văn bản gốc`}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(showAllOrgDocs ? VBPL_FILES : formBundleDocs).map((doc) => (
            <div
              key={doc.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <strong className="text-teal-700 dark:text-teal-400">{doc.code}</strong>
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
