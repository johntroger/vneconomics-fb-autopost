import type { Tri } from '../market/shared/text.ts';

const PLAYLIST = 'https://www.youtube.com/watch?v=';

export const YOUTUBE_CHANNEL = 'https://www.youtube.com/@vn-economics';

export const VIDEO_SERIES: Array<{ videoId: string; list: string; title: Tri }> = [
  { videoId: 'r1zDigw12Pc', list: 'PLKmW2URrf3HiMYN-14KxN2DD0kbZvHW8K', title: { vi: 'Thảo luận về Blockchain & Tài sản số', en: 'Blockchain & Digital Assets Discussions', zh: '区块链与数字资产深度研讨' } },
  { videoId: '-FFQdJ3918M', list: 'PLKmW2URrf3HjXe1Xv5nUlyBtuPmyE8lSt', title: { vi: 'Khóa học Digital Marketing miễn phí', en: 'Free Digital Marketing Course Series', zh: '数字营销免费系统课程系列' } },
  { videoId: 'RlKSfx5OcQ0', list: 'PLKmW2URrf3Hh4o8hGOb9Z9M04Vg7nov4T', title: { vi: 'Trí tuệ nhân tạo (AI) trong Kinh doanh', en: 'Artificial Intelligence (AI) Briefings', zh: '人工智能 (AI) 商业应用简报' } },
  { videoId: 'VwcCdML5-5w', list: 'PLKmW2URrf3HitmfhJco6YyVL9eesLBx51', title: { vi: 'Phân tích & Ứng dụng Big Data', en: 'Applied Big Data Analytics', zh: '大数据分析与商业建模实战' } },
  { videoId: 'M5lbUYuPHJI', list: 'PLKmW2URrf3HgLlHjocd0vZCdCaXl9v_7B', title: { vi: 'Chuyển đổi số Doanh nghiệp', en: 'Enterprise Digital Transformation', zh: '企业数字化转型战略' } },
  { videoId: 'BTZ_ZRHwLI8', list: 'PLKmW2URrf3HidKwSgbUfdqp0mJkGN5SgG', title: { vi: 'Thảo luận Kinh tế học & Vĩ mô', en: 'Economic Theory & Macro Discussions', zh: '数字经济理论与宏观经济探讨' } },
];

export const videoUrl = (v: { videoId: string; list: string }): string => `${PLAYLIST}${v.videoId}&list=${v.list}`;

const UPLOADS = 'https://vneconomics.com/wp-content/uploads';

export const SISTER_SITES: Array<{ url: string; image: string; monogram: string; title: Tri; desc: Tri }> = [
  {
    url: 'https://store.vneconomics.com/', image: `${UPLOADS}/2026/10/vibelab-banner-square-qr-800x800.png`, monogram: 'VS',
    title: { vi: 'VNEconomics Store & Kho VibeCode AI', en: 'VNEconomics Store & AI VibeCode Lab', zh: 'VNEconomics 商店与 AI VibeCode 实验室' },
    desc: { vi: 'Học liệu số, mẫu dự án và mã nguồn mở để thực hành lập trình cùng AI.', en: 'Digital products, project templates and open-source repos for coding with AI.', zh: '数字学习资料、项目模板与开源代码，用 AI 动手编程。' },
  },
  {
    url: 'https://staging-store.vneconomics.com/', image: '', monogram: 'EX',
    title: { vi: 'Cổng Thi & Đánh giá Năng lực Trực tuyến', en: 'Exam & Competency Assessment Portal', zh: '在线考试与能力测评平台' },
    desc: { vi: 'Ngân hàng đề trắc nghiệm Kinh tế số, Tài chính và Blockchain.', en: 'Exam banks for Digital Economics, Finance and Blockchain courses.', zh: '数字经济、金融与区块链课程题库。' },
  },
  {
    url: 'https://marketing2student.com/', image: '', monogram: 'M2S',
    title: { vi: 'Digital Marketing cho Sinh viên Kinh tế', en: 'Digital Marketing Hub for Students', zh: '经管学生数字营销实战站' },
    desc: { vi: 'Kiến thức SEO, nội dung, quảng cáo và tình huống thực tế cho sinh viên.', en: 'SEO, content, advertising and real case studies for business students.', zh: '面向学生的 SEO、内容、广告与真实案例。' },
  },
  {
    url: 'https://yeutrongcay.com/', image: `${UPLOADS}/2026/11/yeutrongcay-nong-nghiep-so-1.jpg`, monogram: 'YTC',
    title: { vi: 'Nông nghiệp Thông minh & Truy xuất Web3', en: 'Smart Agriculture with AI & Blockchain', zh: 'AI 与区块链智慧农业平台' },
    desc: { vi: 'Trồng trọt với cảm biến IoT, AI chẩn đoán cây và truy xuất nguồn gốc.', en: 'Farming with IoT sensors, AI crop diagnostics and traceability.', zh: '物联网传感、AI 作物诊断与溯源。' },
  },
  {
    url: 'https://ielts-practice-vietnamese.vercel.app/', image: `${UPLOADS}/2026/10/ielts-practice-vietnamese.vercel.app_-800x800.jpg`, monogram: 'IE',
    title: { vi: 'Luyện thi IELTS Miễn phí cùng AI', en: 'Free AI-Powered IELTS Practice Platform', zh: '免费 AI 雅思 (IELTS) 智能备考平台' },
    desc: { vi: 'Luyện đủ 4 kỹ năng, có AI chấm và chữa bài cho người Việt.', en: 'All four skills with AI scoring, built for Vietnamese learners.', zh: '听说读写四项练习，AI 批改。' },
  },
  {
    url: 'https://vnresearch-dictionary.vercel.app/', image: `${UPLOADS}/2026/10/academic-modern-1080x1080-1-800x800.png`, monogram: 'VR',
    title: { vi: 'Từ điển Nghiên cứu Khoa học & Tạp chí', en: 'Scientific Research Lexicon & Journal Checker', zh: '科研术语词典与期刊核验工具' },
    desc: { vi: 'Tra khái niệm nghiên cứu định lượng và danh mục tạp chí uy tín.', en: 'Look up quantitative research concepts and check journal quality.', zh: '查询定量研究概念并核验学术期刊。' },
  },
];
