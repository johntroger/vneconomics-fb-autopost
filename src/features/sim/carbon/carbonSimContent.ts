/**
 * Learning content for the carbon exchange simulator: Vietnam market timeline, pilot rules,
 * glossary, FAQ (also rendered server-side in api/ssr_render.php block 4c6) and sources.
 * Facts checked 19/12/2026; see SOURCES.
 */
import type { Tri } from './carbonSimModel.ts';

export interface TimelineItem {
  date: Tri;
  title: Tri;
  body: Tri;
  /** happened (true) or scheduled (false) */
  done: boolean;
}

export const TIMELINE: TimelineItem[] = [
  {
    date: { vi: '2020', en: '2020', zh: '2020 年' },
    title: { vi: 'Luật Bảo vệ môi trường 2020', en: 'Law on Environmental Protection 2020', zh: '《2020 年环境保护法》' },
    body: { vi: 'Lần đầu luật hóa thị trường carbon trong nước (Điều 139): hạn ngạch phát thải và tín chỉ carbon là hàng hóa được trao đổi.', en: 'First legal basis for a domestic carbon market (Article 139): emission quotas and carbon credits become tradable goods.', zh: '首次以法律形式确立国内碳市场（第 139 条）：排放配额和碳信用成为可交易商品。' },
    done: true,
  },
  {
    date: { vi: '07/01/2022', en: '7 Jan 2022', zh: '2022 年 1 月 7 日' },
    title: { vi: 'Nghị định 06/2022/NĐ-CP', en: 'Decree 06/2022/ND-CP', zh: '第 06/2022/ND-CP 号议定' },
    body: { vi: 'Quy định giảm nhẹ phát thải khí nhà kính, kiểm kê phát thải và lộ trình thị trường carbon; sau được Nghị định 119/2025/NĐ-CP sửa đổi phần phân bổ hạn ngạch.', en: 'Rules on GHG mitigation, inventories and the carbon-market roadmap; its quota allocation article was later amended by Decree 119/2025/ND-CP.', zh: '规定温室气体减排、排放清单及碳市场路线图；其配额分配条款后由第 119/2025/ND-CP 号议定修订。' },
    done: true,
  },
  {
    date: { vi: '24/01/2025', en: '24 Jan 2025', zh: '2025 年 1 月 24 日' },
    title: { vi: 'Quyết định 232/QĐ-TTg', en: 'Decision 232/QD-TTg', zh: '第 232/QD-TTg 号决定' },
    body: { vi: 'Thủ tướng phê duyệt Đề án thành lập và phát triển thị trường carbon: thí điểm đến hết 2028, vận hành chính thức từ 2029.', en: 'The Prime Minister approves the scheme to set up the carbon market: a pilot to the end of 2028, full operation from 2029.', zh: '总理批准建立和发展碳市场方案：试点至 2028 年底，2029 年起正式运行。' },
    done: true,
  },
  {
    date: { vi: 'Đầu 2026', en: 'Early 2026', zh: '2026 年初' },
    title: { vi: 'Nghị định 29/2026/NĐ-CP', en: 'Decree 29/2026/ND-CP', zh: '第 29/2026/ND-CP 号议定' },
    body: { vi: 'Quy định sàn giao dịch carbon trong nước: HNX tổ chức giao dịch, VSDC lưu ký và thanh toán, Bộ Nông nghiệp và Môi trường quản lý hệ thống đăng ký quốc gia.', en: 'Rules for the domestic carbon exchange: HNX runs trading, VSDC handles custody and settlement, the Ministry of Agriculture and Environment runs the national registry.', zh: '规定国内碳交易平台：河内证券交易所组织交易，越南证券存管结算公司负责存管和结算，农业与环境部管理国家登记系统。' },
    done: true,
  },
  {
    date: { vi: '09/02/2026', en: '9 Feb 2026', zh: '2026 年 2 月 9 日' },
    title: { vi: 'Quyết định 263/QĐ-TTg: tổng hạn ngạch', en: 'Decision 263/QD-TTg: total quota', zh: '第 263/QD-TTg 号决定：配额总量' },
    body: { vi: 'Phân bổ hạn ngạch miễn phí cho 110 cơ sở (34 nhiệt điện, 25 thép, 51 xi măng): 243.082.392 tấn CO2e cho năm 2025 và 268.391.454 tấn cho năm 2026.', en: 'Free quotas for 110 facilities (34 thermal power, 25 steel, 51 cement): 243,082,392 tCO2e for 2025 and 268,391,454 t for 2026.', zh: '向 110 家设施免费分配配额（34 家火电、25 家钢铁、51 家水泥）：2025 年 243,082,392 吨，2026 年 268,391,454 吨二氧化碳当量。' },
    done: true,
  },
  {
    date: { vi: '29/06/2026', en: '29 Jun 2026', zh: '2026 年 6 月 29 日' },
    title: { vi: 'Sàn giao dịch carbon khai trương tại HNX', en: 'Carbon exchange opens at HNX', zh: '碳交易平台在河内证券交易所启动' },
    body: { vi: 'Phiên đầu tiên mã VN2025: khoảng 1.200 tấn, giá cao nhất 136.000 đồng, đóng cửa 130.000 đồng/tấn, tổng giá trị 161,7 triệu đồng; 6 công ty chứng khoán là thành viên giao dịch.', en: 'First session in VN2025: about 1,200 t, high VND 136,000, close VND 130,000 per tonne, VND 161.7 million in total; six securities firms are trading members.', zh: '首场交易代码 VN2025：约 1,200 吨，最高 136,000 越南盾，收盘 130,000 越南盾/吨，总额 1.617 亿越南盾；6 家证券公司为交易会员。' },
    done: true,
  },
  {
    date: { vi: '15/09/2026', en: '15 Sep 2026', zh: '2026 年 9 月 15 日' },
    title: { vi: 'Giao dịch thứ hai', en: 'Second trade', zh: '第二笔交易' },
    body: { vi: 'Thêm 100 tấn đổi chủ sau hơn hai tháng không có giao dịch: thị trường thí điểm còn rất mỏng.', en: 'Another 100 t change hands after more than two months without trades: the pilot market is still very thin.', zh: '在两个多月无成交后又成交 100 吨：试点市场仍非常清淡。' },
    done: true,
  },
  {
    date: { vi: '02/2027', en: 'Feb 2027', zh: '2027 年 2 月' },
    title: { vi: 'EU bán chứng chỉ CBAM', en: 'EU starts selling CBAM certificates', zh: '欧盟开始出售 CBAM 证书' },
    body: { vi: 'Nhà nhập khẩu EU mua chứng chỉ cho hàng nhập năm 2026; từ 2027 giá chứng chỉ công bố theo tuần (2026 theo quý).', en: 'EU importers buy certificates for 2026 imports; from 2027 the price is published weekly (quarterly in 2026).', zh: '欧盟进口商为 2026 年进口购买证书；2027 年起价格按周公布（2026 年按季度）。' },
    done: false,
  },
  {
    date: { vi: '12/2027', en: 'Dec 2027', zh: '2027 年 12 月' },
    title: { vi: 'Hạn nộp trả hạn ngạch 2025–2026', en: '2025–2026 surrender deadline', zh: '2025–2026 年配额清缴截止' },
    body: { vi: 'Cơ sở nộp số liệu phát thải đã thẩm định và nộp trả hạn ngạch tương ứng; lúc đó mới biết hạn ngạch thí điểm có bị phân bổ thừa hay không.', en: 'Facilities file verified emissions and surrender allowances; only then will it be clear whether the pilot was over-allocated.', zh: '设施提交经核查的排放数据并清缴配额；届时才能判断试点是否分配过量。' },
    done: false,
  },
  {
    date: { vi: '2029', en: '2029', zh: '2029 年' },
    title: { vi: 'Thị trường vận hành chính thức', en: 'Full market operation', zh: '市场正式运行' },
    body: { vi: 'Hết giai đoạn miễn phí giao dịch (đến 31/12/2028), dự kiến mở rộng ngành và đưa tín chỉ carbon lên sàn.', en: 'The fee holiday ends (until 31 Dec 2028); more sectors and carbon credits are expected to join the exchange.', zh: '免交易费期结束（至 2028 年 12 月 31 日）；预计扩大行业覆盖并将碳信用纳入交易平台。' },
    done: false,
  },
];

export const RULES: Array<{ title: Tri; body: Tri }> = [
  {
    title: { vi: 'Ai được giao dịch', en: 'Who may trade', zh: '谁可以交易' },
    body: { vi: 'Giai đoạn thí điểm chỉ có các cơ sở được phân bổ hạn ngạch, qua 6 công ty chứng khoán thành viên; mỗi cơ sở một tài khoản giao dịch. Cá nhân chưa được tham gia.', en: 'In the pilot only facilities with quotas trade, through six member securities firms, one trading account each. Individuals cannot join yet.', zh: '试点期间只有获得配额的设施可通过 6 家会员证券公司交易，每家设施一个交易账户。个人尚不能参与。' },
  },
  {
    title: { vi: 'Thanh toán trong ngày', en: 'Same-day settlement', zh: '当日结算' },
    body: { vi: 'Giao dịch thanh toán theo từng lệnh, trong ngày, giao hàng đồng thời thanh toán (DvP), không có đối tác bù trừ trung tâm; lệnh mua phải đủ tiền, lệnh bán phải đủ hạn ngạch.', en: 'Trades settle one by one on the same day, delivery versus payment, with no central counterparty; buy orders need cash and sell orders need allowances up front.', zh: '逐笔当日结算，券款对付（DvP），无中央对手方；买单须资金足额，卖单须配额足额。' },
  },
  {
    title: { vi: 'Bù trừ tối đa 30%', en: 'Offsets up to 30%', zh: '抵消上限 30%' },
    body: { vi: 'Cơ sở được dùng tín chỉ carbon đủ điều kiện để bù trừ tối đa 30% hạn ngạch được phân bổ.', en: 'Facilities may use eligible carbon credits for up to 30% of their allocated quota.', zh: '设施可使用合格碳信用抵消最多 30% 的分配配额。' },
  },
  {
    title: { vi: 'Vay 15%, chuyển tiếp không giới hạn', en: 'Borrow 15%, bank surplus', zh: '可借 15%，盈余可结转' },
    body: { vi: 'Được vay tới 15% hạn ngạch của kỳ sau và chuyển phần dư sang kỳ sau.', en: 'Facilities may borrow up to 15% from the next period and bank any surplus.', zh: '可从下一期借用最多 15% 的配额，并可将盈余结转至下一期。' },
  },
  {
    title: { vi: 'Miễn phí giao dịch đến hết 2028', en: 'No fees until end-2028', zh: '2028 年底前免交易费' },
    body: { vi: 'Không thu phí giao dịch, lưu ký, thanh toán đến 31/12/2028. Thao túng giá, tung tin đồn bị xử phạt hành chính hoặc hình sự.', en: 'No trading, custody or settlement fees until 31 Dec 2028. Price manipulation and rumour-mongering carry administrative or criminal penalties.', zh: '2028 年 12 月 31 日前免收交易、存管和结算费。操纵价格、散布谣言将受行政或刑事处罚。' },
  },
];

export const GLOSSARY: Array<{ term: Tri; body: Tri }> = [
  { term: { vi: 'Hạn ngạch phát thải (allowance)', en: 'Emission allowance', zh: '排放配额' }, body: { vi: 'Quyền được phát thải 1 tấn CO2e do Nhà nước cấp trong một hệ thống có trần (cap-and-trade). Ví dụ: VN2025, EUA.', en: 'A right to emit one tonne of CO2e issued by a government under a cap-and-trade system, e.g. VN2025, EUA.', zh: '政府在总量控制与交易体系下发放的排放 1 吨二氧化碳当量的权利，如 VN2025、EUA。' } },
  { term: { vi: 'Tín chỉ carbon (credit)', en: 'Carbon credit', zh: '碳信用' }, body: { vi: 'Chứng nhận 1 tấn CO2e đã được giảm hoặc hấp thụ bởi một dự án (rừng, điện tái tạo, biochar…), được tiêu chuẩn như Verra, Gold Standard hay cơ chế trong nước cấp.', en: 'Certifies one tonne of CO2e reduced or removed by a project (forests, renewables, biochar…), issued by a standard such as Verra, Gold Standard or a national scheme.', zh: '证明某项目（森林、可再生能源、生物炭等）减少或清除了 1 吨二氧化碳当量，由 Verra、黄金标准或国家机制签发。' } },
  { term: { vi: 'Khử tín chỉ (retirement)', en: 'Retirement', zh: '注销' }, body: { vi: 'Hủy vĩnh viễn tín chỉ trên sổ đăng ký để tuyên bố bù trừ; tín chỉ đã khử không thể bán lại. Chỉ được tuyên bố trung hòa carbon sau khi đã khử.', en: 'Permanently cancelling a credit in the registry to claim the offset; a retired credit can never be resold. A carbon-neutral claim needs retired credits.', zh: '在登记簿中永久注销信用以声明抵消；已注销的信用不能再出售。碳中和声明须以注销信用为前提。' } },
  { term: { vi: 'Tính bổ sung (additionality)', en: 'Additionality', zh: '额外性' }, body: { vi: 'Lượng giảm phát thải chỉ có nhờ tiền từ tín chỉ; nếu dự án vẫn diễn ra mà không cần tín chỉ thì tín chỉ không có giá trị khí hậu.', en: 'The reduction happens only because of carbon finance; if the project would have happened anyway, its credits add nothing for the climate.', zh: '减排仅因碳融资才得以实现；若项目本来就会进行，其信用对气候并无贡献。' } },
  { term: { vi: 'Tính lâu dài và rò rỉ', en: 'Permanence and leakage', zh: '持久性与泄漏' }, body: { vi: 'Carbon trong rừng có thể quay lại khí quyển khi cháy rừng (lâu dài); bảo vệ rừng chỗ này có thể đẩy việc chặt phá sang chỗ khác (rò rỉ).', en: 'Forest carbon can return to the air in a fire (permanence); protecting one forest can push logging elsewhere (leakage).', zh: '森林碳可能因火灾重回大气（持久性）；保护一处森林可能把砍伐推向别处（泄漏）。' } },
  { term: { vi: 'CBAM', en: 'CBAM', zh: '碳边境调节机制（CBAM）' }, body: { vi: 'Cơ chế điều chỉnh biên giới carbon của EU: từ 2026 nhà nhập khẩu thép, xi măng, nhôm, phân bón, điện, hydro phải mua chứng chỉ theo lượng phát thải ẩn trong hàng, trừ phần giá carbon đã thực trả ở nước sản xuất.', en: 'The EU Carbon Border Adjustment Mechanism: from 2026 importers of steel, cement, aluminium, fertiliser, electricity and hydrogen buy certificates for the embedded emissions, minus any carbon price actually paid where the goods were made.', zh: '欧盟碳边境调节机制：自 2026 年起，钢铁、水泥、铝、化肥、电力和氢的进口商须按产品隐含排放购买证书，可扣除生产国实际支付的碳价。' } },
  { term: { vi: 'Điều 6 Thỏa thuận Paris', en: 'Article 6 of the Paris Agreement', zh: '《巴黎协定》第 6 条' }, body: { vi: 'Cho phép các nước chuyển giao kết quả giảm phát thải (ITMO) với điều chỉnh tương ứng để không đếm hai lần. Việt Nam quy định tại Nghị định 112/2026/NĐ-CP.', en: 'Lets countries transfer mitigation outcomes (ITMOs) with corresponding adjustments so nothing is counted twice. Vietnam regulates it in Decree 112/2026/ND-CP.', zh: '允许各国转让减缓成果（ITMO）并进行相应调整以避免重复计算。越南通过第 112/2026/ND-CP 号议定加以规范。' } },
  { term: { vi: 'MRV', en: 'MRV', zh: 'MRV（监测、报告、核查）' }, body: { vi: 'Đo đạc, báo cáo và thẩm định phát thải. Không có MRV đáng tin thì không phân bổ được hạn ngạch công bằng và không tin được tín chỉ.', en: 'Measurement, reporting and verification of emissions. Without credible MRV, quotas cannot be allocated fairly and credits cannot be trusted.', zh: '排放的监测、报告与核查。没有可信的 MRV，就无法公平分配配额，信用也难以令人信服。' } },
];

export const FAQ: Array<{ q: Tri; a: Tri }> = [
  {
    q: { vi: 'Sàn tín chỉ carbon mô phỏng có dùng tiền thật không?', en: 'Does the carbon exchange simulator use real money?', zh: '碳信用模拟交易所使用真钱吗？' },
    a: { vi: 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 đồng), không nạp hay rút được tiền thật. Giá EU ETS là giá thật cập nhật mỗi phút; các giá khác là giá thật đã công bố, có ghi ngày và nguồn.', en: 'No. You trade with VNE Points (learning points, 1 VNE = VND 1,000 by convention) and cannot deposit or withdraw money. The EU ETS price is live, refreshed every minute; the other prices are real published prices shown with their date and source.', zh: '不使用。您使用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现。欧盟碳价为每分钟更新的实时价格；其他价格为已公布的真实价格，并注明日期和来源。' },
  },
  {
    q: { vi: 'Việt Nam đã có sàn giao dịch carbon chưa?', en: 'Does Vietnam have a carbon exchange?', zh: '越南已有碳交易平台吗？' },
    a: { vi: 'Có. Sàn giao dịch carbon thí điểm khai trương ngày 29/06/2026 tại Sở Giao dịch Chứng khoán Hà Nội (HNX), VSDC lưu ký và thanh toán. 110 cơ sở nhiệt điện, thép, xi măng được phân bổ hơn 511 triệu tấn hạn ngạch cho 2025–2026. Phiên đầu khớp khoảng 1.200 tấn mã VN2025, đóng cửa 130.000 đồng/tấn.', en: 'Yes. The pilot carbon exchange opened on 29 June 2026 at the Hanoi Stock Exchange (HNX), with VSDC handling custody and settlement. 110 power, steel and cement facilities received over 511 million tonnes of quota for 2025–2026. The first session traded about 1,200 t of VN2025, closing at VND 130,000 per tonne.', zh: '有。试点碳交易平台于 2026 年 6 月 29 日在河内证券交易所（HNX）启动，由越南证券存管结算公司负责存管和结算。110 家火电、钢铁和水泥设施获得 2025–2026 年逾 5.11 亿吨配额。首场交易 VN2025 约 1,200 吨，收盘价 130,000 越南盾/吨。' },
  },
  {
    q: { vi: 'Hạn ngạch và tín chỉ carbon khác nhau thế nào?', en: 'How do allowances differ from carbon credits?', zh: '配额与碳信用有何不同？' },
    a: { vi: 'Hạn ngạch là quyền phát thải do Nhà nước cấp trong hệ thống có trần; thiếu thì phải mua. Tín chỉ là chứng nhận một dự án đã giảm hoặc hấp thụ 1 tấn CO2e; ở Việt Nam cơ sở được dùng tín chỉ đủ điều kiện để bù trừ tối đa 30% hạn ngạch.', en: 'An allowance is a government-issued right to emit under a cap; if you are short you must buy. A credit certifies that a project reduced or removed one tonne of CO2e; in Vietnam facilities may use eligible credits for up to 30% of their quota.', zh: '配额是政府在总量上限下发放的排放权，不足时必须购买。碳信用证明某项目减少或清除了 1 吨二氧化碳当量；在越南，设施可用合格信用抵消最多 30% 的配额。' },
  },
  {
    q: { vi: 'CBAM ảnh hưởng gì tới doanh nghiệp xuất khẩu Việt Nam?', en: 'How does CBAM affect Vietnamese exporters?', zh: 'CBAM 对越南出口企业有何影响？' },
    a: { vi: 'Từ 2026, thép, xi măng, nhôm, phân bón xuất sang EU phải chịu chi phí chứng chỉ CBAM theo lượng phát thải ẩn. Năm 2026 chỉ 2,5% phát thải phải mua chứng chỉ, tăng dần tới 100% năm 2034. Giá carbon đã thực trả ở Việt Nam được trừ, nên thị trường carbon trong nước có ý nghĩa trực tiếp với hàng xuất khẩu.', en: 'From 2026, steel, cement, aluminium and fertiliser exported to the EU carry a CBAM certificate cost based on embedded emissions. In 2026 only 2.5% of those emissions need certificates, rising to 100% in 2034. Carbon prices actually paid in Vietnam are deducted, so the domestic market matters directly for exporters.', zh: '自 2026 年起，出口欧盟的钢铁、水泥、铝和化肥须按隐含排放承担 CBAM 证书成本。2026 年仅 2.5% 的排放需购买证书，2034 年逐步升至 100%。在越南实际支付的碳价可以扣除，因此国内碳市场对出口企业有直接意义。' },
  },
  {
    q: { vi: 'Khử tín chỉ trên trang này có được công nhận không?', en: 'Is a retirement on this page recognised?', zh: '本页的注销会被认可吗？' },
    a: { vi: 'Không. Chứng nhận khử trên VNEconomics chỉ để học quy trình: chọn tín chỉ, ghi tên người thụ hưởng, nhận số sê-ri. Tín chỉ thật phải được khử trên sổ đăng ký của tiêu chuẩn cấp (Verra, Gold Standard) hoặc hệ thống đăng ký quốc gia.', en: 'No. A retirement certificate on VNEconomics only teaches the process: pick a credit, name a beneficiary, get a serial number. Real credits must be retired in the issuing standard’s registry (Verra, Gold Standard) or the national registry.', zh: '不会。VNEconomics 的注销证书仅用于学习流程：选择信用、填写受益人、获得序列号。真实信用必须在签发标准（Verra、黄金标准）或国家登记系统中注销。' },
  },
];

export const SOURCES: Array<{ label: string; url: string }> = [
  { label: 'The Investor: Vietnam officially launches first carbon trading exchange (29/06/2026)', url: 'https://theinvestor.vn/vietnam-officially-launches-first-carbon-trading-exchange-d19425.html' },
  { label: 'Vietnam Briefing: Decree 29/2026 operationalises the carbon trading market', url: 'https://www.vietnam-briefing.com/news/decree-29-2026-vietnam-operationalizes-its-first-carbon-trading-market.html/' },
  { label: 'East Asia Forum: Vietnam’s pilot carbon exchange is yet to soar (12/12/2026)', url: 'https://eastasiaforum.org/2026/12/12/vietnams-pilot-carbon-exchange-is-yet-to-soar/' },
  { label: 'European Commission: Price of CBAM certificates', url: 'https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/price-cbam-certificates_en' },
  { label: 'Green Calculus: Carbon credit prices (EU, UK, California, ACCU, voluntary)', url: 'https://greencalculus.com/data/carbon-credit-prices/' },
  { label: 'Yahoo Finance: SparkChange Physical Carbon EUA ETC (CO2.L)', url: 'https://finance.yahoo.com/quote/CO2.L/' },
  { label: 'Yahoo Finance: KraneShares California Carbon Allowance ETF (KCCA)', url: 'https://finance.yahoo.com/quote/KCCA/' },
  { label: 'Stockstar / Kaiyuan Securities: China carbon market monthly (09/12/2026)', url: 'https://wap.stockstar.com/detail/JC2026120900006929' },
];
