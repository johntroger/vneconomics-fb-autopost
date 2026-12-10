export type TechDivision = 'hardware' | 'solution';

export type TechCategorySlug =
  | 'flycam-uav'
  | 'robot-automation'
  | 'hardware-wallet-security'
  | '3d-printing-fab'
  | 'edge-ai-xr'
  | 'clean-energy-storage'
  | 'iot-satellite-connectivity'
  | 'medtech-wearables'
  | 'ai-workstations-servers'
  | 'distributed-ledger'
  | 'quantum-computing'
  | 'cloud-ai-infra'
  | 'zero-trust-security'
  | 'big-data-ai-platforms'
  | 'generative-ai-agents'
  | 'digital-twin-rpa-erp'
  | 'fintech-payments-regtech'
  | 'esg-carbon-tech'
  | 'ai-dev-tools'
  | 'commerce-crm-cx'
  | 'edtech-learning'
  | 'ev-smart-mobility'
  | 'smart-home'
  | 'agritech-traceability'
  | 'collaboration-productivity'
  | 'gaming-digital-content';

export type TechMaturity = 'mass' | 'enterprise' | 'frontier';
export type TechCostModel = 'consumer_hardware' | 'open_source' | 'cloud_payg' | 'enterprise_saas';

export interface TechCategoryMeta {
  slug: TechCategorySlug;
  division: TechDivision;
  nameVi: string;
  nameEn: string;
  iconKey: string;
  accentColor: string;
  conceptSummaryVi: string;
  conceptSummaryEn: string;
  glossarySlug?: string;
}

export interface TechSpecRow {
  labelVi: string;
  labelEn: string;
  valueVi: string;
  valueEn: string;
}

export interface TechProductItem {
  slug: string;
  division: TechDivision;
  categorySlug: TechCategorySlug;
  titleVi: string;
  titleEn: string;
  vendor: string;
  originCountryVi: string;
  originCountryEn: string;
  releaseYear: string;
  maturity: TechMaturity;
  costModel: TechCostModel;
  priceNoteVi: string;
  priceNoteEn: string;
  priceSourceUrl?: string;
  verifiedAt?: string;
  shortDescVi: string;
  shortDescEn: string;
  tldrVi: string;
  tldrEn: string;
  referenceUrl: string;
  referenceDomain: string;
  docsUrl?: string;
  coverImage?: string;
  highlightsVi: string[];
  highlightsEn: string[];
  specs: TechSpecRow[];
  economicImpactVi: string;
  economicImpactEn: string;
  prosVi: string[];
  prosEn: string[];
  considerationsVi: string[];
  considerationsEn: string[];
  scores: {
    maturity: number;
    deployEase: number;
    costEfficiency: number;
    security: number;
    economicImpact: number;
  };
  industriesVi: string[];
  industriesEn: string[];
  relatedVnePath?: string;
  relatedVneLabelVi?: string;
  relatedVneLabelEn?: string;
}

export const TECH_CATEGORIES: TechCategoryMeta[] = [
  // HARDWARE (11)
  {
    slug: 'flycam-uav',
    division: 'hardware',
    nameVi: 'Flycam & UAV Tự hành',
    nameEn: 'Drones & Autonomous UAVs',
    iconKey: 'plane',
    accentColor: '#0284C7',
    conceptSummaryVi:
      'Thiết bị bay không người lái (UAV/Flycam) thương mại hóa phục vụ quay dựng điện ảnh, khảo sát địa hình LiDAR, kiểm tra hạ tầng năng lượng và nông nghiệp chính xác.',
    conceptSummaryEn:
      'Commercialized unmanned aerial vehicles (UAVs) for cinema production, LiDAR mapping, energy infrastructure inspection, and precision agriculture.',
  },
  {
    slug: 'robot-automation',
    division: 'hardware',
    nameVi: 'Robot & Tự động hóa',
    nameEn: 'Robotics & Automation',
    iconKey: 'bot',
    accentColor: '#2563EB',
    conceptSummaryVi:
      'Từ cánh tay robot cộng tác (Cobot) trong nhà máy đến robot bốn chân tuần tra và robot hình người thế hệ mới tích hợp thị giác máy tính.',
    conceptSummaryEn:
      'From collaborative factory cobots to quadruped inspection robots and next-generation humanoid robotics powered by computer vision.',
  },
  {
    slug: 'hardware-wallet-security',
    division: 'hardware',
    nameVi: 'Ví cứng & Bảo mật Vật lý',
    nameEn: 'Hardware Wallets & Keys',
    iconKey: 'key',
    accentColor: '#4F46E5',
    conceptSummaryVi:
      'Thiết bị lưu trữ khóa riêng tư ngoại tuyến (Cold Storage) dùng chip phần tử bảo mật (Secure Element) và khóa xác thực phần cứng FIDO2/Passkey chống lừa đảo.',
    conceptSummaryEn:
      'Offline private key cold-storage devices built with Secure Element chips and FIDO2/Passkey hardware authentication keys.',
  },
  {
    slug: '3d-printing-fab',
    division: 'hardware',
    nameVi: 'Máy in 3D & Sản xuất số',
    nameEn: '3D Printing & Digital Fab',
    iconKey: 'box',
    accentColor: '#0891B2',
    conceptSummaryVi:
      'Công nghệ bồi đắp vật liệu (FDM tốc độ cao, SLA quang trùng hợp, SLS công nghiệp) giúp rút ngắn chu kỳ tạo mẫu R&D và sản xuất linh kiện theo yêu cầu.',
    conceptSummaryEn:
      'Additive manufacturing systems (high-speed FDM, precision SLA, industrial SLS) accelerating R&D prototyping and on-demand production.',
  },
  {
    slug: 'edge-ai-xr',
    division: 'hardware',
    nameVi: 'Thiết bị AI Biên & XR',
    nameEn: 'Edge AI & Spatial XR',
    iconKey: 'cpu',
    accentColor: '#7C3AED',
    conceptSummaryVi:
      'Phần cứng xử lý mô hình AI cục bộ (Edge AI) không cần gửi dữ liệu lên đám mây và kính tính toán không gian phục vụ đào tạo, y tế, thiết kế công nghiệp.',
    conceptSummaryEn:
      'On-premise Edge AI compute modules for low-latency inference and spatial computing headsets for industrial design and training.',
  },
  {
    slug: 'clean-energy-storage',
    division: 'hardware',
    nameVi: 'Năng lượng Xanh & Lưu trữ',
    nameEn: 'Clean Energy & Storage',
    iconKey: 'zap',
    accentColor: '#16A34A',
    conceptSummaryVi:
      'Hệ thống pin lưu trữ năng lượng (BESS), biến tần thông minh và trạm sạc xe điện tốc độ cao phục vụ chuyển dịch năng lượng xanh và tối ưu chi phí điện.',
    conceptSummaryEn:
      'Battery energy storage systems (BESS), smart microinverters, and commercial EV fast chargers enabling clean energy transition.',
  },
  {
    slug: 'iot-satellite-connectivity',
    division: 'hardware',
    nameVi: 'IoT Công nghiệp & Vệ tinh',
    nameEn: 'Industrial IoT & Satellite',
    iconKey: 'radio',
    accentColor: '#0369A1',
    conceptSummaryVi:
      'Thiết bị kết nối Internet vệ tinh quỹ đạo thấp (LEO), gateway LoRaWAN, đầu đọc RFID và bộ điều khiển công nghiệp cho logistics và vùng sâu.',
    conceptSummaryEn:
      'Low-Earth-Orbit satellite terminals, industrial LoRaWAN gateways, RFID readers, and edge PLCs powering remote connectivity.',
  },
  {
    slug: 'medtech-wearables',
    division: 'hardware',
    nameVi: 'Thiết bị Y tế số & Sinh trắc',
    nameEn: 'MedTech & Biometrics',
    iconKey: 'heart',
    accentColor: '#DC2626',
    conceptSummaryVi:
      'Thiết bị theo dõi sức khỏe liên tục (CGM, nhẫn sinh trắc, siêu âm cầm tay) giúp chuyển dịch y tế từ chữa bệnh bị động sang dự phòng chủ động.',
    conceptSummaryEn:
      'Continuous health monitoring hardware (CGMs, biometric smart rings, handheld ultrasound) shifting care toward proactive prevention.',
  },
  {
    slug: 'ai-workstations-servers',
    division: 'hardware',
    nameVi: 'Máy trạm AI & Hạ tầng Server',
    nameEn: 'AI Workstations & Servers',
    iconKey: 'server',
    accentColor: '#475569',
    conceptSummaryVi:
      'Máy trạm GPU bộ nhớ hợp nhất và máy chủ AI tại chỗ cho phép doanh nghiệp tự vận hành mô hình ngôn ngữ lớn (Private LLM) bảo mật tuyệt đối.',
    conceptSummaryEn:
      'Unified-memory AI workstations and on-premise GPU servers enabling organizations to run Private LLMs with full data sovereignty.',
  },

  {
    slug: 'ev-smart-mobility',
    division: 'hardware',
    nameVi: 'Xe điện & Di chuyển thông minh',
    nameEn: 'EVs & Smart Mobility',
    iconKey: 'car',
    accentColor: '#0D9488',
    conceptSummaryVi:
      'Ô tô và xe máy điện, mô hình đổi pin và hạ tầng sạc tại nhà hoặc công cộng, phục vụ chuyển đổi giao thông xanh.',
    conceptSummaryEn:
      'Electric cars and motorbikes, battery-swap models, and home or public charging infrastructure for the shift to green transport.',
  },
  {
    slug: 'smart-home',
    division: 'hardware',
    nameVi: 'Nhà thông minh & Matter',
    nameEn: 'Smart Home & Matter',
    iconKey: 'home',
    accentColor: '#CA8A04',
    conceptSummaryVi:
      'Bộ trung tâm, chiếu sáng và điều khiển nhà thông minh theo chuẩn Matter, Thread, Zigbee, ưu tiên tự động hóa chạy cục bộ và tiết kiệm điện.',
    conceptSummaryEn:
      'Smart-home hubs, lighting and controllers built on Matter, Thread and Zigbee, favouring local automations and energy savings.',
  },
  // SOLUTIONS (15)
  {
    slug: 'distributed-ledger',
    division: 'solution',
    nameVi: 'Sổ cái Phân tán (DLT)',
    nameEn: 'Distributed Ledger (DLT)',
    iconKey: 'blocks',
    accentColor: '#0F766E',
    conceptSummaryVi:
      'Hạ tầng ghi nhận dữ liệu bất biến, đồng thuận phi tập trung cho chuỗi cung ứng, tài chính số, chứng chỉ xác thực và tài sản hóa (RWA) cấp doanh nghiệp.',
    conceptSummaryEn:
      'Immutable, decentralized consensus infrastructure powering supply-chain traceability, digital finance, verifiable credentials, and enterprise RWA.',
  },
  {
    slug: 'quantum-computing',
    division: 'solution',
    nameVi: 'Tính toán Lượng tử',
    nameEn: 'Quantum Computing',
    iconKey: 'atom',
    accentColor: '#0D9488',
    conceptSummaryVi:
      'Nền tảng bộ xử lý lượng tử (QPU) truy cập qua đám mây giải quyết bài toán tối ưu danh mục, mô phỏng phân tử vật liệu mới và mật mã hậu lượng tử.',
    conceptSummaryEn:
      'Cloud-accessible Quantum Processing Units (QPUs) tackling portfolio optimization, molecular simulation, and post-quantum cryptography.',
  },
  {
    slug: 'cloud-ai-infra',
    division: 'solution',
    nameVi: 'Điện toán Đám mây & GPU',
    nameEn: 'Cloud & AI Infrastructure',
    iconKey: 'cloud',
    accentColor: '#059669',
    conceptSummaryVi:
      'Hạ tầng đám mây đàn hồi toàn cầu và cụm GPU chuyên dụng giúp doanh nghiệp triển khai phần mềm, lưu trữ dữ liệu và huấn luyện AI theo mô hình trả phí theo mức dùng.',
    conceptSummaryEn:
      'Elastic hyperscale cloud and dedicated GPU compute clusters enabling global SaaS deployment and AI model training on pay-as-you-go pricing.',
  },
  {
    slug: 'zero-trust-security',
    division: 'solution',
    nameVi: 'Bảo mật Không tin cậy',
    nameEn: 'Zero Trust Security',
    iconKey: 'shield',
    accentColor: '#15803D',
    conceptSummaryVi:
      'Kiến trúc an ninh mạng hiện đại với nguyên tắc "Không bao giờ tin mặc định, luôn xác minh liên tục" cho mọi người dùng, thiết bị và phiên truy cập.',
    conceptSummaryEn:
      'Modern cybersecurity architecture built on "Never trust, always verify" for every user, device, and API session regardless of network perimeter.',
  },
  {
    slug: 'big-data-ai-platforms',
    division: 'solution',
    nameVi: 'Dữ liệu lớn & AI Doanh nghiệp',
    nameEn: 'Big Data & Enterprise AI',
    iconKey: 'database',
    accentColor: '#047857',
    conceptSummaryVi:
      'Nền tảng hợp nhất kho dữ liệu (Lakehouse), quản trị luồng dữ liệu thời gian thực và triển khai tác tử AI (AI Agents) an toàn trên dữ liệu nội bộ.',
    conceptSummaryEn:
      'Unified Data Lakehouse platforms, real-time analytics pipelines, and governed enterprise AI Agent orchestration.',
  },
  {
    slug: 'generative-ai-agents',
    division: 'solution',
    nameVi: 'AI Tạo sinh & Agents Tự động',
    nameEn: 'Generative AI & Agents',
    iconKey: 'sparkles',
    accentColor: '#0EA5E9',
    conceptSummaryVi:
      'Mô hình nền tảng đa phương thức và khung điều phối tác tử AI tự động hóa quy trình lập trình, chăm sóc khách hàng, phân tích tài liệu và nghiên cứu.',
    conceptSummaryEn:
      'Multimodal foundation models and AI agent orchestration frameworks automating coding, customer operations, and research workflows.',
  },
  {
    slug: 'digital-twin-rpa-erp',
    division: 'solution',
    nameVi: 'Bản sao số, RPA & ERP Số',
    nameEn: 'Digital Twin, RPA & ERP',
    iconKey: 'workflow',
    accentColor: '#2563EB',
    conceptSummaryVi:
      'Giải pháp mô phỏng bản sao số 3D nhà máy, tự động hóa quy trình bằng robot phần mềm (RPA) và hệ thống hoạch định nguồn lực doanh nghiệp đám mây.',
    conceptSummaryEn:
      '3D industrial digital twins, robotic process automation (RPA), and cloud ERP suites driving operational efficiency.',
  },
  {
    slug: 'fintech-payments-regtech',
    division: 'solution',
    nameVi: 'Hạ tầng FinTech & RegTech',
    nameEn: 'FinTech & RegTech Infra',
    iconKey: 'landmark',
    accentColor: '#4338CA',
    conceptSummaryVi:
      'API thanh toán xuyên biên giới, lưu ký tài sản số đa bên (MPC), truy vết rủi ro on-chain và công nghệ tuân thủ pháp lý tài chính tự động.',
    conceptSummaryEn:
      'Cross-border payment APIs, institutional MPC custody, on-chain compliance analytics, and automated financial RegTech.',
  },
  {
    slug: 'esg-carbon-tech',
    division: 'solution',
    nameVi: 'Công nghệ Carbon & ESG',
    nameEn: 'Carbon & ESG Tech',
    iconKey: 'leaf',
    accentColor: '#16A34A',
    conceptSummaryVi:
      'Phần mềm kiểm kê khí nhà kính Scope 1-2-3, giám sát tín chỉ carbon số (dMRV) và hộ chiếu sản phẩm số (DPP) phục vụ xuất khẩu xanh.',
    conceptSummaryEn:
      'Enterprise carbon accounting (Scope 1-3), digital MRV for carbon credits, and Digital Product Passports for green trade compliance.',
  },
  {
    slug: 'ai-dev-tools',
    division: 'solution',
    nameVi: 'Lập trình AI & DevOps',
    nameEn: 'AI Coding & DevOps',
    iconKey: 'code',
    accentColor: '#7C3AED',
    conceptSummaryVi:
      'Trợ lý và tác tử lập trình AI, nền tảng quản lý mã nguồn, CI/CD, giám sát lỗi và triển khai ứng dụng, giúp đội phần mềm làm nhanh hơn.',
    conceptSummaryEn:
      'AI coding assistants and agents, source control, CI/CD, error monitoring and app deployment platforms that help software teams ship faster.',
  },
  {
    slug: 'commerce-crm-cx',
    division: 'solution',
    nameVi: 'Thương mại, CRM & CSKH',
    nameEn: 'Commerce, CRM & CX',
    iconKey: 'store',
    accentColor: '#EA580C',
    conceptSummaryVi:
      'Nền tảng mở cửa hàng trực tuyến, bán hàng đa kênh, quản lý quan hệ khách hàng, tự động hóa marketing và chăm sóc khách hàng.',
    conceptSummaryEn:
      'Online store builders, omnichannel selling, customer relationship management, marketing automation and customer support platforms.',
  },
  {
    slug: 'edtech-learning',
    division: 'solution',
    nameVi: 'Giáo dục số & EdTech',
    nameEn: 'EdTech & Digital Learning',
    iconKey: 'graduation',
    accentColor: '#DB2777',
    conceptSummaryVi:
      'Hệ thống quản lý học tập (LMS), nền tảng MOOC, công cụ tạo nội dung tương tác và trợ lý AI cho dạy và học.',
    conceptSummaryEn:
      'Learning management systems, MOOC platforms, interactive content tools and AI assistants for teaching and learning.',
  },
  {
    slug: 'agritech-traceability',
    division: 'solution',
    nameVi: 'Nông nghiệp số & Truy xuất',
    nameEn: 'AgriTech & Traceability',
    iconKey: 'sprout',
    accentColor: '#65A30D',
    conceptSummaryVi:
      'Phần mềm quản lý trang trại, ảnh vệ tinh theo dõi ruộng, canh tác chính xác và dữ liệu vùng nguyên liệu phục vụ truy xuất nguồn gốc nông sản xuất khẩu.',
    conceptSummaryEn:
      'Farm management software, satellite field monitoring, precision farming and sourcing-area data for agri-export traceability.',
  },
  {
    slug: 'collaboration-productivity',
    division: 'solution',
    nameVi: 'Cộng tác & Năng suất',
    nameEn: 'Collaboration & Productivity',
    iconKey: 'users',
    accentColor: '#0891B2',
    conceptSummaryVi:
      'Không gian làm việc số, nhắn tin nhóm, họp trực tuyến, quản lý tài liệu và lưu trữ đám mây (gồm cả bản tự triển khai mã nguồn mở) giúp đội ngũ phối hợp hiệu quả hơn.',
    conceptSummaryEn:
      'Digital workspaces, team messaging, video meetings, document management and cloud storage (including self-hosted open-source options) that help teams work together.',
  },
  {
    slug: 'gaming-digital-content',
    division: 'solution',
    nameVi: 'Game & Nội dung số',
    nameEn: 'Gaming & Digital Content',
    iconKey: 'gamepad',
    accentColor: '#9333EA',
    conceptSummaryVi:
      'Công cụ làm game (game engine), phần mềm dựng 3D và các sản phẩm game, nội dung số Việt Nam có người dùng toàn cầu.',
    conceptSummaryEn:
      'Game engines, 3D creation software and Vietnamese games and digital content products with a global audience.',
  },
];

export const TECH_MATURITY_LABELS: Record<'vi' | 'en', Record<TechMaturity, string>> = {
  vi: {
    mass: 'Thương mại đại trà',
    enterprise: 'Chuẩn Doanh nghiệp',
    frontier: 'Tiên phong / Cloud Lab',
  },
  en: {
    mass: 'Mass Commercial',
    enterprise: 'Enterprise Ready',
    frontier: 'Frontier / Cloud Lab',
  },
};

export const TECH_COST_LABELS: Record<'vi' | 'en', Record<TechCostModel, string>> = {
  vi: {
    consumer_hardware: 'Thiết bị Thương mại',
    open_source: 'Mã nguồn mở / Miễn phí',
    cloud_payg: 'Đám mây Pay-as-you-go',
    enterprise_saas: 'Giải pháp Enterprise',
  },
  en: {
    consumer_hardware: 'Commercial Hardware',
    open_source: 'Open Source / Free',
    cloud_payg: 'Cloud Pay-as-you-go',
    enterprise_saas: 'Enterprise Solution',
  },
};

export const TECH_MALL_FAQS: Array<{ qVi: string; aVi: string; qEn: string; aEn: string }> = [
  {
    qVi: 'Sàn Công nghệ VNEconomics có bán hàng trực tiếp hay thu phí trung gian không?',
    aVi: 'Không. Sàn Công nghệ VNEconomics là danh mục tra cứu phi giao dịch (0đ), được thiết kế theo trải nghiệm sàn TMĐT để bạn dễ lọc, so sánh thông số phần cứng và giải pháp công nghệ, sau đó bấm nút "Xem thêm" để truy cập trực tiếp website chính hãng hoặc tài liệu kỹ thuật gốc.',
    qEn: 'Does VNEconomics Tech Mall sell hardware or charge intermediary fees?',
    aEn: 'No. VNEconomics Tech Mall is a zero-checkout discovery catalog modeled after e-commerce UX for filtering and comparing specs, linking directly to official vendor websites and documentation via the Explore button.',
  },
  {
    qVi: 'Mức giá phần cứng hiển thị trên Sàn Công nghệ được tính như thế nào?',
    aVi: 'Mức giá phần cứng (nếu có) chỉ là giá bán lẻ tham khảo trên thị trường tại thời điểm đăng bài, không phải báo giá cố định hay cam kết bán hàng. Với nhóm Công nghệ Giải pháp, sàn hiển thị mô hình thương mại như Mã nguồn mở, Pay-as-you-go hoặc Enterprise SaaS.',
    qEn: 'How are hardware prices displayed on the Tech Mall?',
    aEn: 'Listed hardware prices are market reference estimates at the time of publication, not binding retail quotes. For Enterprise Solutions, the catalog displays licensing models such as Open Source, Cloud Pay-as-you-go, or Enterprise SaaS.',
  },
  {
    qVi: 'Thang điểm đánh giá 5 tiêu chí (/10) trên mỗi công nghệ được xác định ra sao?',
    aVi: 'Điểm số do VNEconomics Tech Research Desk tổng hợp đánh giá biên tập dựa trên 5 trục: Độ chín thương mại, Dễ triển khai, Hiệu quả chi phí, Bảo mật & Tin cậy, và Tác động Kinh tế số từ tài liệu kỹ thuật chính thức và mức độ ứng dụng thực tiễn.',
    qEn: 'How is the 5-axis editorial benchmark score (/10) calculated?',
    aEn: 'Scores are curated by the VNEconomics Tech Research Desk across five axes: Commercial Maturity, Ease of Deployment, Cost Efficiency, Security & Reliability, and Digital Economy Impact based on official specs and real-world adoption.',
  },
];

export function getTechCategoryBySlug(slug: TechCategorySlug): TechCategoryMeta | undefined {
  return TECH_CATEGORIES.find((c) => c.slug === slug);
}
