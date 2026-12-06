import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface TimelineEntry {
  period: string;
  periodZh?: string;
  roleVi: string;
  roleEn: string;
  roleZh: string;
  org: string;
  orgEn?: string;
  orgZh?: string;
  deptVi: string;
  deptEn: string;
  deptZh: string;
  location: string;
  locationEn?: string;
  locationZh?: string;
  url?: string;
  current?: boolean;
}

interface EducationEntry {
  period: string;
  degreeVi: string;
  degreeEn: string;
  degreeZh: string;
  schoolVi: string;
  schoolEn: string;
  schoolZh: string;
  facultyVi: string;
  facultyEn: string;
  facultyZh: string;
  ror: string;
}

interface WorkEntry {
  year: string;
  typeVi: string;
  typeEn: string;
  typeZh: string;
  title: string;
  titleEn?: string;
  titleZh?: string;
  venueVi: string;
  venueEn: string;
  venueZh: string;
  doi?: string;
  issn?: string;
  url?: string;
}

const CAREER_TIMELINE: TimelineEntry[] = [
  {
    period: '10/2025 – Nay',
    periodZh: '2025年10月 – 至今',
    roleVi: 'Phó Trưởng Bộ môn Kinh tế số',
    roleEn: 'Deputy Head of Digital Economics Department',
    roleZh: '数字经济系副主任',
    org: 'Trường Đại học Nguyễn Tất Thành (NTTU)',
    orgEn: 'Nguyen Tat Thanh University (NTTU)',
    orgZh: '阮必成大学 (NTTU)',
    deptVi: 'Bộ môn Kinh tế số, Khoa Quản trị Kinh doanh',
    deptEn: 'Digital Economics Department, Faculty of Business Administration',
    deptZh: '工商管理学院数字经济系',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
    url: 'https://fba.ntt.edu.vn/kinh-te-so/',
    current: true,
  },
  {
    period: '08/2022 – Nay',
    periodZh: '2022年08月 – 至今',
    roleVi: 'Giảng viên cơ hữu ngành Digital Marketing',
    roleEn: 'Full-time Lecturer in Digital Marketing',
    roleZh: '数字营销专业全职讲师',
    org: 'Trường Đại học Nguyễn Tất Thành (NTTU)',
    orgEn: 'Nguyen Tat Thanh University (NTTU)',
    orgZh: '阮必成大学 (NTTU)',
    deptVi: 'Khoa Quản trị Kinh doanh',
    deptEn: 'Faculty of Business Administration',
    deptZh: '工商管理学院',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
    current: true,
  },
  {
    period: '02/2021 – Nay',
    periodZh: '2021年02月 – 至今',
    roleVi: 'Nhà sáng lập & Biên tập viên (Founder & Editor)',
    roleEn: 'Founder & Editor',
    roleZh: '创始人兼主编 (Founder & Editor)',
    org: 'VNEconomics',
    deptVi: 'Nền tảng Nghiên cứu & Giáo dục Mở về Kinh tế số',
    deptEn: 'Research & Educational Platform',
    deptZh: '数字经济开放研究与教育平台',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
    url: 'https://vneconomics.com',
    current: true,
  },
  {
    period: '11/2021 – 06/2022',
    roleVi: 'Chuyên viên Cao cấp Digital Marketing',
    roleEn: 'Senior Digital Marketing Specialist',
    roleZh: '高级数字营销专员',
    org: 'KPMG Vietnam',
    deptVi: 'Phòng Marketing & Truyền thông',
    deptEn: 'Marketing & Communications',
    deptZh: '市场与传播部',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
  },
  {
    period: '11/2020 – 11/2021',
    roleVi: 'Chuyên viên Digital Marketing & Đối tác',
    roleEn: 'Digital Marketing & Association Specialist',
    roleZh: '数字营销与合作伙伴专员',
    org: 'Công ty Cổ phần VeXeRe',
    orgEn: 'VeXeRe JSC',
    orgZh: 'VeXeRe 股份公司',
    deptVi: 'Phòng Marketing (SaaS & Platform)',
    deptEn: 'Marketing Department (SaaS & Platform)',
    deptZh: '市场部 (SaaS 与平台业务)',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
  },
  {
    period: '10/2017 – 04/2020',
    roleVi: 'Chuyên viên Hoạch định Digital Cao cấp',
    roleEn: 'Senior Digital Planning Officer',
    roleZh: '高级数字策划专员',
    org: 'Công ty Cho thuê Tài chính Quốc tế Chailease',
    orgEn: 'Chailease International Leasing',
    orgZh: '中租迪和国际融资租赁公司 (Chailease)',
    deptVi: 'Phòng Marketing & Hoạch định',
    deptEn: 'Marketing & Planning Department',
    deptZh: '市场与策划部',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
  },
  {
    period: '12/2016 – 09/2017',
    roleVi: 'Chuyên viên Marketing',
    roleEn: 'Marketing Executive',
    roleZh: '市场营销专员',
    org: 'Prime Group',
    deptVi: 'Phòng Marketing',
    deptEn: 'Marketing Department',
    deptZh: '市场部',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    locationEn: 'Ho Chi Minh City, Vietnam',
    locationZh: '越南胡志明市',
  },
];

const EDUCATION_LIST: EducationEntry[] = [
  {
    period: '2014 – 2017',
    degreeVi: 'Thạc sĩ Quản trị Kinh doanh (MBA)',
    degreeEn: 'Master of Business Administration (MBA) in Business Administration & Management',
    degreeZh: '工商管理硕士 (MBA)',
    schoolVi: 'Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
    schoolEn: 'University of Economics Ho Chi Minh City (UEH)',
    schoolZh: '胡志明市经济大学 (UEH)',
    facultyVi: 'Khoa Quản trị',
    facultyEn: 'School of Business Administration',
    facultyZh: '管理学院',
    ror: 'https://ror.org/010yce376',
  },
  {
    period: '2010 – 2014',
    degreeVi: 'Cử nhân Quản trị Kinh doanh (BBA)',
    degreeEn: 'Bachelor of Business Administration & Management',
    degreeZh: '工商管理学士 (BBA)',
    schoolVi: 'Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
    schoolEn: 'University of Economics Ho Chi Minh City (UEH)',
    schoolZh: '胡志明市经济大学 (UEH)',
    facultyVi: 'Khoa Quản trị',
    facultyEn: 'School of Business Administration',
    facultyZh: '管理学院',
    ror: 'https://ror.org/010yce376',
  },
];

const SELECTED_WORKS: WorkEntry[] = [
  {
    year: '2026',
    typeVi: 'Sách chuyên khảo',
    typeEn: 'Book',
    typeZh: '学术专著',
    title: 'Thập kỷ Tài sản số Việt Nam: Pháp lý, Quản trị, Giáo dục, Marketing',
    titleEn: 'Vietnam Digital Asset Decade: Legal, Governance, Education & Marketing',
    titleZh: '越南数字资产十年：法律、治理、教育与营销',
    venueVi: 'Thư viện Tri thức VNEconomics',
    venueEn: 'VNEconomics Digital Library',
    venueZh: 'VNEconomics 数字知识库',
    url: 'https://vneconomics.com/product/thap-ky-tai-san-so-viet-nam-phap-ly-quan-tri-giao-duc-marketing/',
  },
  {
    year: '2023',
    typeVi: 'Chương sách giáo trình',
    typeEn: 'Book Chapter',
    typeZh: '教材章节',
    title: 'Chapter 9: Digital Marketing',
    titleEn: 'Chapter 9: Digital Marketing',
    titleZh: '第 9 章：数字营销 (Digital Marketing)',
    venueVi: 'Principles of Marketing (Giáo trình Nguyên lý Marketing)',
    venueEn: 'Principles of Marketing (University Textbook)',
    venueZh: '《营销学原理》（高校教材）',
  },
  {
    year: '2022',
    typeVi: 'Bài báo khoa học',
    typeEn: 'Journal Article',
    typeZh: '期刊论文',
    title: 'Ứng dụng mạng xã hội trong việc định hướng dư luận sinh viên tại các trường đại học ở Việt Nam',
    titleEn: 'Applying Social Media in Shaping Student Public Opinion at Universities in Vietnam',
    titleZh: '社交媒体在引导越南高校学生舆论中的应用研究',
    venueVi: 'Tạp chí Khoa học và Công nghệ - Trường Đại học Nguyễn Tất Thành',
    venueEn: 'Journal of Science and Technology - Nguyen Tat Thanh University',
    venueZh: '《阮必成大学科学与技术期刊》',
    doi: '10.55401/75z0j675',
    issn: '2615-9015',
    url: 'https://jst.ntt.edu.vn/index.php/jst/article/view/80',
  },
];

const RESEARCH_KEYWORDS = [
  'Digital Marketing',
  'Digital Economy',
  'E-Commerce',
  'Consumer Behavior',
  'Social Media Marketing',
  'Search Engine Optimization (SEO)',
  'Blockchain & Digital Assets',
  'AI & Marketing Automation',
  'Higher Education Accreditation',
];

const RESEARCH_KEYWORDS_ZH = [
  '数字营销 (Digital Marketing)',
  '数字经济 (Digital Economy)',
  '电子商务 (E-Commerce)',
  '消费者行为学 (Consumer Behavior)',
  '社交媒体营销 (Social Media Marketing)',
  '搜索引擎优化 (SEO/GEO)',
  '区块链与数字资产 (Blockchain)',
  'AI 与营销自动化 (Marketing Automation)',
  '高等教育质量认证',
];

export const FounderPage: React.FC = () => {
  const { isEn, isZh } = useTranslation();

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: {
        '@type': 'Person',
        name: 'Tran Thanh Tung',
        alternateName: ['Trần Thanh Tùng', 'Tung Thanh Tran', 'Tran, T. T.', 'Tung Tran'],
        honorificSuffix: 'MBA',
        jobTitle: 'Deputy Head of Digital Economics Department & Founder of VNEconomics',
        description:
          'Tran Thanh Tung, MBA, is the Deputy Head of the Digital Economics Department and a full-time Lecturer in the Faculty of Business Administration at Nguyen Tat Thanh University (NTTU), Ho Chi Minh City, Vietnam, and the Founder of VNEconomics.',
        image: 'https://vneconomics.com/founder-tran-thanh-tung.jpg',
        email: 'mailto:tran.tung@ntt.edu.vn',
        url: 'https://vneconomics.com/founder/',
        identifier: 'https://orcid.org/0009-0003-9206-916X',
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'University of Economics Ho Chi Minh City',
          sameAs: 'https://ror.org/010yce376',
        },
        worksFor: [
          {
            '@type': 'CollegeOrUniversity',
            name: 'Nguyen Tat Thanh University',
            sameAs: 'https://ror.org/04r9s1v23',
          },
          {
            '@type': 'Organization',
            name: 'VNEconomics',
            url: 'https://vneconomics.com',
          },
        ],
        sameAs: [
          'https://orcid.org/0009-0003-9206-916X',
          'https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en',
          'https://www.linkedin.com/in/tranthanhtung37/',
          'https://fba.ntt.edu.vn/kinh-te-so/',
        ],
        knowsAbout: RESEARCH_KEYWORDS,
      },
    }),
    [],
  );

  useSEO({
    title: tx({ vi: "ThS. Trần Thanh Tùng (MBA) — Nhà sáng lập & Quản trị | VNEconomics", en: "Tran Thanh Tung, MBA — Founder & Admin | VNEconomics", zh: "陈青松 (MBA) — 创始人兼管理员 | VNEconomics" }),
    description: tx({ vi: "Hồ sơ học thuật & chuyên môn của ThS. Trần Thanh Tùng — Phó Trưởng Bộ môn Kinh tế số (ĐH Nguyễn Tất Thành) và Nhà sáng lập nền tảng VNEconomics (ORCID: 0009-0003-9206-916X).", en: "Academic & industry profile of Tran Thanh Tung, MBA — Deputy Head of Digital Economics Department at NTTU and Founder of VNEconomics (ORCID: 0009-0003-9206-916X).", zh: "陈青松 (MBA) 的学术与行业履历 — 胡志明市阮达塔大学数字经济系副主任兼 VNEconomics 创始人 (ORCID: 0009-0003-9206-916X)。" }),
    canonicalPath: '/founder/',
    jsonLd,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Hero Profile Card */}
      <section className="relative overflow-hidden rounded-3xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm">
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-editorial-teal/15 via-sky-500/10 to-amber-500/10 pointer-events-none" />
        <div className="relative p-6 sm:p-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-start">
          {/* Portrait */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden border-2 border-white dark:border-ink-800 shadow-lg bg-paper-100 dark:bg-ink-800">
              <img
                src="/founder-tran-thanh-tung.jpg"
                alt={tx({
                  vi: 'ThS. Trần Thanh Tùng (Tran Thanh Tung, MBA)',
                  en: 'Tran Thanh Tung, MBA — Founder of VNEconomics',
                  zh: '陈青松硕士 (Tran Thanh Tung, MBA) — VNEconomics 创始人',
                })}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <a
              href="https://orcid.org/0009-0003-9206-916X"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>ORCID: 0009-0003-9206-916X</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          </div>

          {/* Bio & Core Identity */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-editorial-teal/10 text-editorial-teal text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                {tx({ vi: "Nhà sáng lập & Quản trị viên", en: "Founder & Platform Admin", zh: "创始人兼平台管理员" })}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300 text-xs font-medium">
                <MapPin className="w-3.5 h-3.5" />
                {tx({ vi: "TP. Hồ Chí Minh, Việt Nam", en: "Ho Chi Minh City, Vietnam", zh: "越南胡志明市" })}
              </span>
            </div>

            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950 dark:text-paper-50 tracking-tight">
                {tx({ vi: "ThS. Trần Thanh Tùng (MBA)", en: "Tran Thanh Tung, MBA", zh: "陈青松 (MBA)" })}
              </h1>
              <p className="mt-1.5 text-base sm:text-lg font-medium text-editorial-teal">
                {tx({ vi: "Phó Trưởng Bộ môn Kinh tế số (ĐH Nguyễn Tất Thành) · Nhà sáng lập & Biên tập VNEconomics", en: "Deputy Head of Digital Economics Department (NTTU) · Founder & Editor of VNEconomics", zh: "数字经济系副主任 (NTTU) · VNEconomics 创始人兼主编" })}
              </p>
              <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
                {tx({ vi: "Tên trích dẫn học thuật:", en: "Citation names:", zh: "学术引用名称：" })}{' '}
                <span className="font-mono">Tran Thanh Tung · Tung Thanh Tran · Tran, T. T.</span>
              </p>
            </div>

            <div className="text-sm sm:text-base text-ink-700 dark:text-ink-300 leading-relaxed space-y-3">
              {isZh ? (
                <>
                  <p>
                    陈青松硕士（Tran Thanh Tung, MBA）现任越南胡志明市阮必成大学（NTTU）工商管理学院<strong>数字经济系副主任</strong>兼全职讲师。他本科与工商管理硕士（MBA）均毕业于胡志明市经济大学（UEH）。在全职投身高等教育与学术研究之前，他曾在 <strong>KPMG Vietnam、中租迪和国际融资租赁（Chailease）、VeXeRe</strong> 与 <strong>Prime Group</strong> 等跨国企业及科技公司担任数字营销与数据分析高管，拥有超过 10 年一线实战经验。
                  </p>
                  <p>
                    在 NTTU 任职期间，他负责主持数字经济本科专业培养方案设计，并深度参与高等教育质量保障与专业认证工作（依据越南教育与培训部第 04 与 17 号通知及 UPM 国际对标标准）。同时，他也是 <strong>VNEconomics 创始人兼主编</strong> — 致力于构建面向数字经济、区块链、人工智能与定量科学研究的开放知识与模拟平台。
                  </p>
                </>
              ) : isEn ? (
                <>
                  <p>
                    Tran Thanh Tung, MBA, is the Deputy Head of the Digital Economics Department and a full-time Lecturer
                    in the Faculty of Business Administration at Nguyen Tat Thanh University (NTTU), Ho Chi Minh City,
                    Vietnam. He holds a Master of Business Administration (MBA) and a Bachelor of Business
                    Administration from the University of Economics Ho Chi Minh City (UEH). Prior to his academic
                    career, he accumulated over a decade of industry leadership experience in digital marketing,
                    marketing strategy, and CRM/analytics at leading multinational and technology enterprises, including
                    KPMG Vietnam, Chailease International Leasing, VeXeRe, and Prime Group.
                  </p>
                  <p>
                    At NTTU, he leads curriculum design for the Digital Economy program and actively contributes to
                    higher education quality assurance and program accreditations (MOET Circulars 04 &amp; 17, and UPM
                    standards). He is also the Founder of VNEconomics (vneconomics.com), an open educational platform
                    dedicated to digital economics and emerging technologies.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    ThS. Trần Thanh Tùng hiện là <strong>Phó Trưởng Bộ môn Kinh tế số</strong> kiêm Giảng viên cơ hữu
                    tại Khoa Quản trị Kinh doanh, Trường Đại học Nguyễn Tất Thành (NTTU), TP. Hồ Chí Minh. Ông tốt
                    nghiệp Thạc sĩ Quản trị Kinh doanh (MBA) và Cử nhân Quản trị Kinh doanh tại Đại học Kinh tế TP. Hồ
                    Chí Minh (UEH). Trước khi gắn bó toàn thời gian với giảng dạy và nghiên cứu học thuật, ông có hơn
                    10 năm kinh nghiệm thực tiễn ở vị trí quản lý/chuyên viên cao cấp về Digital Marketing, chiến lược
                    tiếp thị và phân tích dữ liệu tại các tập đoàn đa quốc gia và doanh nghiệp công nghệ hàng đầu như{' '}
                    <strong>KPMG Vietnam, Chailease International Leasing, VeXeRe</strong> và{' '}
                    <strong>Prime Group</strong>.
                  </p>
                  <p>
                    Tại NTTU, ông phụ trách thiết kế chương trình đào tạo ngành Kinh tế số và tham gia công tác đảm bảo
                    chất lượng, kiểm định chương trình đào tạo đại học (theo Thông tư 04 &amp; 17 của Bộ GD&amp;ĐT và
                    chuẩn đối sánh UPM). Đồng thời, ông là <strong>Nhà sáng lập &amp; Quản trị viên VNEconomics</strong>{' '}
                    — nền tảng giáo dục mở về Kinh tế số, Blockchain, Trí tuệ nhân tạo và Nghiên cứu khoa học.
                  </p>
                </>
              )}
            </div>

            {/* Verified Links */}
            <div className="pt-2 flex flex-wrap gap-2.5">
              <a
                href="mailto:tran.tung@ntt.edu.vn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <Mail className="w-3.5 h-3.5" />
                tran.tung@ntt.edu.vn
              </a>
              <a
                href="https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-800 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-editorial-teal transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5 text-editorial-teal" />
                Google Scholar
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <a
                href="https://www.linkedin.com/in/tranthanhtung37/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-800 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-editorial-teal transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-sky-600" />
                LinkedIn
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <a
                href="https://fba.ntt.edu.vn/kinh-te-so/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-800 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-editorial-teal transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-amber-600" />
                {tx({ vi: "Bộ môn Kinh tế số NTTU", en: "NTTU Digital Economics", zh: "NTTU 数字经济系" })}
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Research Interests */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 sm:p-7">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-editorial-teal" />
          <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({ vi: "Lĩnh vực Giảng dạy & Nghiên cứu", en: "Teaching & Research Interests", zh: "教学与研究方向" })}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {(isZh ? RESEARCH_KEYWORDS_ZH : RESEARCH_KEYWORDS).map((kw) => (
            <span
              key={kw}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-paper-100 dark:bg-ink-800 text-ink-800 dark:text-paper-200 border border-paper-300/80 dark:border-ink-700"
            >
              {kw}
            </span>
          ))}
        </div>
      </section>

      {/* Two-Column: Career + Education */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Employment History */}
        <section className="lg:col-span-2 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-editorial-teal" />
            <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Quá trình Công tác Học thuật & Doanh nghiệp", en: "Academic & Industry Experience", zh: "学术与行业经历" })}
            </h2>
          </div>

          <div className="relative pl-5 border-l-2 border-paper-300 dark:border-ink-700 space-y-6">
            {CAREER_TIMELINE.map((item) => (
              <div key={`${item.period}-${item.org}-${item.roleEn}`} className="relative">
                <span
                  className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-ink-900 ${
                    item.current ? 'bg-editorial-teal' : 'bg-ink-400 dark:bg-ink-600'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-editorial-teal">
                    {isZh
                      ? item.periodZh || item.period.replace('Nay', '至今')
                      : isEn
                        ? item.period.replace('Nay', 'Present')
                        : item.period}
                  </span>
                  {item.current && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {tx({ vi: "Hiện tại", en: "Current", zh: "当前" })}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-semibold text-base text-ink-950 dark:text-paper-50">
                  {isZh ? item.roleZh : isEn ? item.roleEn : item.roleVi}
                </h3>
                <p className="text-sm font-medium text-ink-700 dark:text-ink-300">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-editorial-teal inline-flex items-center gap-1"
                    >
                      {isZh ? item.orgZh || item.org : isEn ? item.orgEn || item.org : item.org}
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ) : (
                    isZh ? item.orgZh || item.org : isEn ? item.orgEn || item.org : item.org
                  )}
                </p>
                <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
                  {isZh ? item.deptZh : isEn ? item.deptEn : item.deptVi} ·{' '}
                  {isZh ? item.locationZh || item.location : isEn ? item.locationEn || item.location : item.location}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Education & Academic Contributions */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-editorial-teal" />
              <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Học vấn", en: "Education", zh: "教育背景" })}
              </h2>
            </div>

            <div className="space-y-4">
              {EDUCATION_LIST.map((edu) => (
                <div
                  key={edu.period}
                  className="p-4 rounded-xl bg-paper-50 dark:bg-ink-800/60 border border-paper-200 dark:border-ink-700 space-y-1"
                >
                  <span className="text-xs font-mono font-semibold text-editorial-teal">{edu.period}</span>
                  <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50">
                    {isZh ? edu.degreeZh : isEn ? edu.degreeEn : edu.degreeVi}
                  </h3>
                  <p className="text-xs font-medium text-ink-700 dark:text-ink-300">
                    {isZh ? edu.schoolZh : isEn ? edu.schoolEn : edu.schoolVi}
                  </p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    {isZh ? edu.facultyZh : isEn ? edu.facultyEn : edu.facultyVi}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-editorial-teal" />
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Hoạt động Học thuật", en: "Academic Governance", zh: "学术治理" })}
              </h2>
            </div>
            <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-300 leading-relaxed list-disc pl-4">
              <li>
                {tx({ vi: "Chủ trì thiết kế chương trình đào tạo ngành Kinh tế số tại ĐH Nguyễn Tất Thành.", en: "Leads curriculum design for the Digital Economy undergraduate program at NTTU.", zh: "主导 NTTU 数字经济本科专业课程设计。" })}
              </li>
              <li>
                {tx({ vi: "Đảm bảo chất lượng & kiểm định chương trình đào tạo (Thông tư 04, Thông tư 17 Bộ GD&ĐT, chuẩn UPM).", en: "Higher education quality assurance & program accreditation (MOET Circulars 04 & 17, UPM).", zh: "高等教育质量保障与专业认证（越南教育部第 04 与 17 号通知，UPM 标准）。" })}
              </li>
              <li>
                {tx({ vi: "Kiến trúc sư & quản trị hệ sinh thái học liệu mở, mô phỏng Web3/AI trên VNEconomics.", en: "Architect & maintainer of VNEconomics open learning & Web3/AI simulation sandbox.", zh: "VNEconomics 开放学习与 Web3/AI 模拟沙盒架构师兼维护者。" })}
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Selected Works & Publications */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-editorial-teal" />
            <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Công trình & Xuất bản Tiêu biểu (ORCID)", en: "Selected Works & Publications (ORCID)", zh: "精选著作与出版物 (ORCID)" })}
            </h2>
          </div>
          <a
            href="https://orcid.org/0009-0003-9206-916X"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-editorial-teal hover:underline inline-flex items-center gap-1"
          >
            {tx({ vi: "Xem toàn bộ hồ sơ ORCID", en: "View full ORCID record", zh: "查看完整 ORCID 记录" })}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SELECTED_WORKS.map((work) => (
            <article
              key={work.title}
              className="flex flex-col justify-between p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50/70 dark:bg-ink-800/40 space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 rounded bg-editorial-teal/10 text-editorial-teal font-semibold">
                    {isZh ? work.typeZh : isEn ? work.typeEn : work.typeVi}
                  </span>
                  <span className="font-mono text-ink-500 dark:text-ink-400">{work.year}</span>
                </div>
                <h3 className="font-semibold text-sm text-ink-950 dark:text-paper-50 leading-snug">
                  {isZh ? work.titleZh || work.title : isEn ? work.titleEn || work.title : work.title}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400">
                  {isZh ? work.venueZh : isEn ? work.venueEn : work.venueVi}
                </p>
                {work.doi && (
                  <p className="text-[11px] font-mono text-ink-500 dark:text-ink-400">
                    DOI: {work.doi} {work.issn ? `· ISSN: ${work.issn}` : ''}
                  </p>
                )}
              </div>

              {work.url && (
                <a
                  href={work.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-editorial-teal hover:underline"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {tx({ vi: "Xem tài liệu", en: "Read publication", zh: "阅读出版物" })}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-900/60 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
            {tx({ vi: "Kết nối Nghiên cứu & Hợp tác Học thuật", en: "Academic Collaboration & Platform Inquiries", zh: "学术合作与平台垂询" })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 mt-1">
            {tx({ vi: "Liên hệ trao đổi chuyên môn, hợp tác nghiên cứu, giảng dạy hoặc đóng góp học liệu mở trên VNEconomics.", en: "Reach out for guest lectures, research partnerships, or VNEconomics open-education initiatives.", zh: "欢迎联系开展客座讲座、研究合作或 VNEconomics 开放教育倡议。" })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/contact/"
            className="px-4 py-2 rounded-xl bg-editorial-teal text-white text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            {tx({ vi: "Trang Liên hệ", en: "Contact Page", zh: "联系页面" })}
          </Link>
          <Link
            to="/ve-chung-toi/"
            className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-semibold text-ink-800 dark:text-paper-100 hover:border-editorial-teal transition-colors"
          >
            {tx({ vi: "Về VNEconomics", en: "About VNEconomics", zh: "关于 VNEconomics" })}
          </Link>
        </div>
      </section>
    </div>
  );
};
