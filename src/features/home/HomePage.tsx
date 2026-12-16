import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  KeyRound,
  Layers,
  PlayCircle,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getLocalizedPillar, TOPIC_PILLARS } from '../../core/config/pillars.ts';
import {
  getCatalogStats,
  getCourses,
  getGlossaryTerms,
  getPosts,
  getProducts,
  handleCoverImageError,
  resolveCoverOrLogo,
  resolveMediaUrl,
} from '../../core/data/catalogService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getResourcePointCost } from '../game/vneGameService.ts';
import { PrNewswireWidget } from '../news/PrNewswireWidget.tsx';
import {
  HomeInteractiveLabsBento,
  HomeLiveMarketBar,
  useHomeLiveMarket,
} from './HomeMarketAndLabs.tsx';
import { tx } from '../../core/i18n/i18nService.ts';

const INVESTING_RATES_IFRAME_EN =
  'https://sslirates.investing.com/index.php?rows=4&bg1=FFFFFF&bg2=F1F5F8&text_color=333333&enable_border=show&border_color=0452A1&header_bg=0452A1&header_text=FFFFFF&force_lang=1';
const INVESTING_RATES_IFRAME_VI =
  'https://sslirates.investing.com/index.php?rows=4&bg1=FFFFFF&bg2=F1F5F8&text_color=333333&enable_border=show&border_color=0452A1&header_bg=0452A1&header_text=FFFFFF&force_lang=52';

const QUICK_SEARCH_TOPICS_VI = ['Cardano', 'Lãi suất', 'AI Agent', 'Kinh tế lượng', 'DeFi'];
const QUICK_SEARCH_TOPICS_EN = ['Cardano', 'Interest Rates', 'AI Agent', 'Econometrics', 'DeFi'];
const QUICK_SEARCH_TOPICS_ZH = ['Cardano', '银行利率', 'AI 智能体', '计量经济学', 'DeFi'];

export const HomePage: React.FC = () => {
  const { lang, isEn, isZh, t } = useTranslation();
  const [globalQuery, setGlobalQuery] = useState('');
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<string>('all');
  const [heroNewsTab, setHeroNewsTab] = useState<'vn' | 'digital' | 'ai' | 'intl'>('vn');

  const { bundle, wsConnected } = useHomeLiveMarket();

  const stats = getCatalogStats(lang);
  const allPosts = getPosts(undefined, lang);
  const allProducts = getProducts(lang);
  const allCourses = getCourses(lang);
  const allGlossary = getGlossaryTerms(lang);

  const leadCoverPost = allPosts[0];
  const vnEconomicNewsPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.pillar_slug === 'tin-kinh-te-viet-nam')
        .sort((a, b) => b.published_at.localeCompare(a.published_at))
        .slice(0, 3),
    [allPosts],
  );
  const digitalAssetNewsPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.pillar_slug === 'tin-tai-san-so')
        .sort((a, b) => b.published_at.localeCompare(a.published_at))
        .slice(0, 3),
    [allPosts],
  );
  const aiNewsPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.pillar_slug === 'tin-tri-tue-nhan-tao')
        .sort((a, b) => b.published_at.localeCompare(a.published_at))
        .slice(0, 3),
    [allPosts],
  );
  const internationalNewsPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.pillar_slug === 'ai-cong-nghe' || p.pillar_slug === 'kinh-te-so')
        .slice(0, 3),
    [allPosts],
  );

  // Editorial Broadsheet Posts filtered by selected pillar (excluding the cover post when showing 'all' so there's zero duplication)
  const editorialPosts = useMemo(() => {
    if (selectedPillarFilter === 'all') {
      return allPosts.slice(1, 8);
    }
    return allPosts.filter((p) => p.pillar_slug === selectedPillarFilter).slice(0, 7);
  }, [allPosts, selectedPillarFilter]);

  const spotlightArticle = editorialPosts[0];
  const secondaryArticles = editorialPosts.slice(1, 3);
  const briefingArticles = editorialPosts.slice(3, 7);

  const featuredCourses = useMemo(() => allCourses.slice(0, 4), [allCourses]);
  const featuredBooks = useMemo(() => allProducts.slice(0, 4), [allProducts]);

  const pillarCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of allPosts) {
      map[p.pillar_slug] = (map[p.pillar_slug] || 0) + 1;
    }
    return map;
  }, [allPosts]);

  const pillarNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const raw of TOPIC_PILLARS) {
      const loc = getLocalizedPillar(raw, lang);
      map[loc.slug] = loc.name;
    }
    return map;
  }, [lang]);

  const usefulDataTables = useMemo(() => {
    const sjcM = ((bundle.gold.sjcReferenceSellVnd || 86500000) / 1_000_000).toFixed(2);
    const btcPrice = Math.round(bundle.crypto.tickers.BTCUSDT?.price || 95000).toLocaleString('en-US');
    const usdVnd = Math.round(bundle.forex.usdVnd || 25450).toLocaleString('en-US');
    const top12m =
      bundle.rates.banks.length > 0
        ? Math.max(...bundle.rates.banks.map((b) => b.online?.m12 || b.m12 || 0)).toFixed(2)
        : '6.10';
    const big4Loan =
      bundle.rates.banks.length > 0
        ? (
            bundle.rates.banks
              .filter((b) => b.group === 'Big4')
              .reduce((acc, b) => acc + (b.loanAvg || 6.8), 0) /
            Math.max(1, bundle.rates.banks.filter((b) => b.group === 'Big4').length)
          ).toFixed(2)
        : '6.65';

    return isZh
      ? [
          {
            title: '黄金价格与 SJC 价差',
            desc: '实时 SJC、9999、DOJI、PNJ 金价与国际 XAU/USD 溢价追踪。',
            path: '/gia-vang/',
            metric: `${sjcM}M VND`,
          },
          {
            title: '越南与全球股市',
            desc: '追踪 VN-Index、VN30、S&P 500 指数与定投复利计算。',
            path: '/gia-chung-khoan/',
            metric: 'HOSE · SPX',
          },
          {
            title: '外汇汇率与实时换算',
            desc: 'Vietcombank 官方外汇牌价与跨境支付手续费估算。',
            path: '/ty-gia-ngoai-te/',
            metric: `${usdVnd} VND`,
          },
          {
            title: '30+ 银行存款利率',
            desc: '对比 30+ 商业银行定期存款利率与实际通胀后收益。',
            path: '/lai-suat-ngan-hang/',
            metric: `最高 ${top12m}%`,
          },
          {
            title: '房贷利率与压力测试',
            desc: '模拟优惠期与浮动利率还款、DTI 负债率与加息冲击测试。',
            path: '/lai-suat-vay-ngan-hang/',
            metric: `均值 ${big4Loan}%`,
          },
          {
            title: '加密货币与 Cardano 行情',
            desc: 'BTC、ETH、ADA 实时 WebSocket 行情与恐慌贪婪情绪指数。',
            path: '/gia-crypto/',
            metric: `BTC $${btcPrice}`,
          },
        ]
      : isEn
      ? [
          {
            title: 'Gold Price & SJC Spread',
            desc: 'Real-time SJC, 9999, DOJI, PNJ quotes & global XAU/USD premium.',
            path: '/gia-vang/',
            metric: `${sjcM}M VND`,
          },
          {
            title: 'Vietnam & US Equities',
            desc: 'Track VN-Index, VN30, S&P 500 benchmarks & DCA compounding.',
            path: '/gia-chung-khoan/',
            metric: 'HOSE · SPX',
          },
          {
            title: 'FX Rates & Converter',
            desc: 'Official Vietcombank FX board & cross-border fee estimator.',
            path: '/ty-gia-ngoai-te/',
            metric: `${usdVnd} VND`,
          },
          {
            title: 'Bank Deposit Rates',
            desc: 'Compare term deposits across 30+ commercial banks vs CPI.',
            path: '/lai-suat-ngan-hang/',
            metric: `Up to ${top12m}%`,
          },
          {
            title: 'Mortgage & Loan Advisor',
            desc: 'Simulate promotional vs floating rates, DTI & rate shocks.',
            path: '/lai-suat-vay-ngan-hang/',
            metric: `Avg ${big4Loan}%`,
          },
          {
            title: 'Crypto & Cardano Markets',
            desc: 'Live BTC, ETH, ADA WebSocket feed & Fear/Greed sentiment.',
            path: '/gia-crypto/',
            metric: `BTC $${btcPrice}`,
          },
        ]
      : [
          {
            title: 'Giá Vàng & Chênh lệch SJC',
            desc: 'Bảng giá SJC, 9999, DOJI, PNJ trực tuyến và độ vênh XAU/USD.',
            path: '/gia-vang/',
            metric: `${sjcM} tr/lượng`,
          },
          {
            title: 'Chứng khoán VN & Quốc tế',
            desc: 'Biểu đồ VN-Index, VN30, S&P 500 và công cụ tích sản DCA.',
            path: '/gia-chung-khoan/',
            metric: 'HOSE · SPX',
          },
          {
            title: 'Tỷ giá Ngoại tệ & Quy đổi',
            desc: 'Tỷ giá niêm yết Vietcombank và ước tính phí thanh toán quốc tế.',
            path: '/ty-gia-ngoai-te/',
            metric: `${usdVnd} ₫`,
          },
          {
            title: 'Lãi suất Tiền gửi 30+ NH',
            desc: 'So sánh lãi tiết kiệm tại quầy/online và lãi thực dương sau CPI.',
            path: '/lai-suat-ngan-hang/',
            metric: `Đỉnh ${top12m}%`,
          },
          {
            title: 'Lãi suất Vay & Thẩm định Nợ',
            desc: 'Mô phỏng lãi ưu đãi/thả nổi, tỷ lệ DTI và kịch bản biến động lãi.',
            path: '/lai-suat-vay-ngan-hang/',
            metric: `Big4 ~${big4Loan}%`,
          },
          {
            title: 'Thị trường Crypto & Cardano',
            desc: 'Giá BTC, ETH, ADA từng giây cùng chỉ số Tham lam & Sợ hãi.',
            path: '/gia-crypto/',
            metric: `BTC $${btcPrice}`,
          },
        ];
  }, [bundle, isEn, isZh]);

  const youtubePlaylists = useMemo(
    () =>
      isZh
        ? [
            {
              videoId: 'r1zDigw12Pc',
              title: '区块链与数字资产深度研讨',
              url: 'https://www.youtube.com/watch?v=r1zDigw12Pc&list=PLKmW2URrf3HiMYN-14KxN2DD0kbZvHW8K',
              tag: '区块链与 Web3',
            },
            {
              videoId: '-FFQdJ3918M',
              title: '数字营销免费系统课程系列',
              url: 'https://www.youtube.com/watch?v=-FFQdJ3918M&list=PLKmW2URrf3HjXe1Xv5nUlyBtuPmyE8lSt',
              tag: '数字营销',
            },
            {
              videoId: 'RlKSfx5OcQ0',
              title: '人工智能 (AI) 商业应用简报',
              url: 'https://www.youtube.com/watch?v=RlKSfx5OcQ0&list=PLKmW2URrf3Hh4o8hGOb9Z9M04Vg7nov4T',
              tag: '人工智能',
            },
            {
              videoId: 'VwcCdML5-5w',
              title: '大数据分析与商业建模实战',
              url: 'https://www.youtube.com/watch?v=VwcCdML5-5w&list=PLKmW2URrf3HitmfhJco6YyVL9eesLBx51',
              tag: '大数据与分析',
            },
            {
              videoId: 'M5lbUYuPHJI',
              title: '企业数字化转型战略',
              url: 'https://www.youtube.com/watch?v=M5lbUYuPHJI&list=PLKmW2URrf3HgLlHjocd0vZCdCaXl9v_7B',
              tag: '数字化转型',
            },
            {
              videoId: 'BTZ_ZRHwLI8',
              title: '数字经济理论与宏观经济探讨',
              url: 'https://www.youtube.com/watch?v=BTZ_ZRHwLI8&list=PLKmW2URrf3HidKwSgbUfdqp0mJkGN5SgG',
              tag: '数字经济与宏观',
            },
          ]
        : isEn
        ? [
            {
              videoId: 'r1zDigw12Pc',
              title: 'Blockchain & Digital Assets Discussions',
              url: 'https://www.youtube.com/watch?v=r1zDigw12Pc&list=PLKmW2URrf3HiMYN-14KxN2DD0kbZvHW8K',
              tag: 'Blockchain & Web3',
            },
            {
              videoId: '-FFQdJ3918M',
              title: 'Free Digital Marketing Course Series',
              url: 'https://www.youtube.com/watch?v=-FFQdJ3918M&list=PLKmW2URrf3HjXe1Xv5nUlyBtuPmyE8lSt',
              tag: 'Digital Marketing',
            },
            {
              videoId: 'RlKSfx5OcQ0',
              title: 'Artificial Intelligence (AI) Briefings',
              url: 'https://www.youtube.com/watch?v=RlKSfx5OcQ0&list=PLKmW2URrf3Hh4o8hGOb9Z9M04Vg7nov4T',
              tag: 'Artificial Intelligence',
            },
            {
              videoId: 'VwcCdML5-5w',
              title: 'Applied Big Data Analytics',
              url: 'https://www.youtube.com/watch?v=VwcCdML5-5w&list=PLKmW2URrf3HitmfhJco6YyVL9eesLBx51',
              tag: 'Big Data & Analytics',
            },
            {
              videoId: 'M5lbUYuPHJI',
              title: 'Enterprise Digital Transformation',
              url: 'https://www.youtube.com/watch?v=M5lbUYuPHJI&list=PLKmW2URrf3HgLlHjocd0vZCdCaXl9v_7B',
              tag: 'Digital Transformation',
            },
            {
              videoId: 'BTZ_ZRHwLI8',
              title: 'Economic Theory & Macro Discussions',
              url: 'https://www.youtube.com/watch?v=BTZ_ZRHwLI8&list=PLKmW2URrf3HidKwSgbUfdqp0mJkGN5SgG',
              tag: 'Digital Economics',
            },
          ]
        : [
            {
              videoId: 'r1zDigw12Pc',
              title: 'Thảo luận về Blockchain & Tài sản số',
              url: 'https://www.youtube.com/watch?v=r1zDigw12Pc&list=PLKmW2URrf3HiMYN-14KxN2DD0kbZvHW8K',
              tag: 'Blockchain & Web3',
            },
            {
              videoId: '-FFQdJ3918M',
              title: 'Khóa học Digital Marketing miễn phí',
              url: 'https://www.youtube.com/watch?v=-FFQdJ3918M&list=PLKmW2URrf3HjXe1Xv5nUlyBtuPmyE8lSt',
              tag: 'Digital Marketing',
            },
            {
              videoId: 'RlKSfx5OcQ0',
              title: 'Trí tuệ nhân tạo (AI) trong Kinh doanh',
              url: 'https://www.youtube.com/watch?v=RlKSfx5OcQ0&list=PLKmW2URrf3Hh4o8hGOb9Z9M04Vg7nov4T',
              tag: 'Artificial Intelligence',
            },
            {
              videoId: 'VwcCdML5-5w',
              title: 'Phân tích & Ứng dụng Big Data',
              url: 'https://www.youtube.com/watch?v=VwcCdML5-5w&list=PLKmW2URrf3HitmfhJco6YyVL9eesLBx51',
              tag: 'Big Data & Analytics',
            },
            {
              videoId: 'M5lbUYuPHJI',
              title: 'Chuyển đổi số Doanh nghiệp',
              url: 'https://www.youtube.com/watch?v=M5lbUYuPHJI&list=PLKmW2URrf3HgLlHjocd0vZCdCaXl9v_7B',
              tag: 'Digital Transformation',
            },
            {
              videoId: 'BTZ_ZRHwLI8',
              title: 'Thảo luận Kinh tế học & Vĩ mô',
              url: 'https://www.youtube.com/watch?v=BTZ_ZRHwLI8&list=PLKmW2URrf3HidKwSgbUfdqp0mJkGN5SgG',
              tag: 'Kinh tế số & Vĩ mô',
            },
          ],
    [isEn, isZh],
  );

  const vibecodeProjects = useMemo(
    () =>
      isZh
        ? [
            {
              title: 'VNEconomics 商店与 AI VibeCode 实验室',
              desc: 'AI 软件工程实战枢纽，分享生产级模板、数字产品与开源代码库。',
              url: 'https://store.vneconomics.com/',
              domain: 'store.vneconomics.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/vibelab-banner-square-qr-800x800.png',
              monogram: 'VS',
              badge: 'Store & VibeCode',
            },
            {
              title: '在线考试与能力测评平台',
              desc: '面向数字经济、金融与区块链课程的标准化在线题库与能力测评门户。',
              url: 'https://staging-store.vneconomics.com/',
              domain: 'staging-store.vneconomics.com',
              image: '',
              monogram: 'EX',
              badge: '在线测评平台',
            },
            {
              title: '经管学生数字营销实战站',
              desc: '专为经济与商科学生打造的数字营销、SEO、内容策略与增长案例库。',
              url: 'https://marketing2student.com/',
              domain: 'marketing2student.com',
              image: '',
              monogram: 'M2S',
              badge: 'Marketing Edu',
            },
            {
              title: 'AI 与区块链智慧农业平台',
              desc: '融合物联网遥测、AI 作物诊断与区块链溯源的现代智慧农业知识平台。',
              url: 'https://yeutrongcay.com/',
              domain: 'yeutrongcay.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/11/yeutrongcay-nong-nghiep-so-1.jpg',
              monogram: 'YTC',
              badge: 'AgriTech & Web3',
            },
            {
              title: '免费 AI 雅思 (IELTS) 智能备考平台',
              desc: '覆盖雅思听说读写 4 项技能，提供即时 AI 批改与个性化提分诊断。',
              url: 'https://ielts-practice-vietnamese.vercel.app/',
              domain: 'ielts-practice-vietnamese.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/ielts-practice-vietnamese.vercel.app_-800x800.jpg',
              monogram: 'IE',
              badge: 'EdTech AI',
            },
            {
              title: '科研术语词典与期刊核验工具',
              desc: '快速查询定量研究方法论核心概念，并核验 Q1/Scopus 学术期刊诚信度。',
              url: 'https://vnresearch-dictionary.vercel.app/',
              domain: 'vnresearch-dictionary.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/academic-modern-1080x1080-1-800x800.png',
              monogram: 'VR',
              badge: 'Academic Tool',
            },
          ]
        : isEn
        ? [
            {
              title: 'VNEconomics Store & AI VibeCode Lab',
              desc: 'Hands-on AI software engineering hub sharing production templates, digital products, and open-source repos.',
              url: 'https://store.vneconomics.com/',
              domain: 'store.vneconomics.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/vibelab-banner-square-qr-800x800.png',
              monogram: 'VS',
              badge: 'Store & VibeCode',
            },
            {
              title: 'Exam & Competency Assessment Portal',
              desc: 'Dedicated online testing and coursework portal hosting standardized Economics, Finance & Blockchain exam banks.',
              url: 'https://staging-store.vneconomics.com/',
              domain: 'staging-store.vneconomics.com',
              image: '',
              monogram: 'EX',
              badge: 'Exam Portal',
            },
            {
              title: 'Digital Marketing Hub for Students',
              desc: 'Practical Digital Marketing, SEO, Content & campaign case studies tailored for Economics & Business students.',
              url: 'https://marketing2student.com/',
              domain: 'marketing2student.com',
              image: '',
              monogram: 'M2S',
              badge: 'Marketing Edu',
            },
            {
              title: 'Smart Agriculture with AI & Blockchain',
              desc: 'Digital farming platform integrating IoT telemetry, AI crop diagnostics, and blockchain traceability.',
              url: 'https://yeutrongcay.com/',
              domain: 'yeutrongcay.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/11/yeutrongcay-nong-nghiep-so-1.jpg',
              monogram: 'YTC',
              badge: 'AgriTech & Web3',
            },
            {
              title: 'Free AI-Powered IELTS Practice Platform',
              desc: 'Practice all 4 IELTS skills with instant AI scoring and personalized diagnostics for Vietnamese learners.',
              url: 'https://ielts-practice-vietnamese.vercel.app/',
              domain: 'ielts-practice-vietnamese.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/ielts-practice-vietnamese.vercel.app_-800x800.jpg',
              monogram: 'IE',
              badge: 'EdTech AI',
            },
            {
              title: 'Scientific Research Lexicon & Journal Checker',
              desc: 'Look up quantitative methodology concepts and verify Q1/Scopus journal integrity.',
              url: 'https://vnresearch-dictionary.vercel.app/',
              domain: 'vnresearch-dictionary.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/academic-modern-1080x1080-1-800x800.png',
              monogram: 'VR',
              badge: 'Academic Tool',
            },
          ]
        : [
            {
              title: 'VNEconomics Store & Kho VibeCode AI',
              desc: 'Cổng học liệu số & cộng đồng thực hành lập trình cùng AI, chia sẻ template và mã nguồn mở thực chiến.',
              url: 'https://store.vneconomics.com/',
              domain: 'store.vneconomics.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/vibelab-banner-square-qr-800x800.png',
              monogram: 'VS',
              badge: 'Store & VibeCode',
            },
            {
              title: 'Cổng Thi & Đánh giá Năng lực Trực tuyến',
              desc: 'Hệ thống ngân hàng đề thi trắc nghiệm chuyên biệt cho các khóa học Kinh tế số, Tài chính & Blockchain.',
              url: 'https://staging-store.vneconomics.com/',
              domain: 'staging-store.vneconomics.com',
              image: '',
              monogram: 'EX',
              badge: 'Cổng Thi Online',
            },
            {
              title: 'Digital Marketing cho Sinh viên Kinh tế',
              desc: 'Chuyên trang kiến thức Digital Marketing, SEO, Content & case study thực chiến dành cho sinh viên.',
              url: 'https://marketing2student.com/',
              domain: 'marketing2student.com',
              image: '',
              monogram: 'M2S',
              badge: 'Marketing Edu',
            },
            {
              title: 'Nông nghiệp Thông minh & Truy xuất Web3',
              desc: 'Nền tảng tri thức trồng trọt hiện đại kết hợp IoT, AI chẩn đoán cây trồng và truy xuất nguồn gốc.',
              url: 'https://yeutrongcay.com/',
              domain: 'yeutrongcay.com',
              image: 'https://vneconomics.com/wp-content/uploads/2026/11/yeutrongcay-nong-nghiep-so-1.jpg',
              monogram: 'YTC',
              badge: 'AgriTech & Web3',
            },
            {
              title: 'Luyện thi IELTS Miễn phí cùng AI',
              desc: 'Luyện 4 kỹ năng IELTS kèm AI chấm chữa chi tiết, lộ trình cá nhân hóa dành cho người Việt.',
              url: 'https://ielts-practice-vietnamese.vercel.app/',
              domain: 'ielts-practice-vietnamese.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/ielts-practice-vietnamese.vercel.app_-800x800.jpg',
              monogram: 'IE',
              badge: 'EdTech AI',
            },
            {
              title: 'Từ điển Nghiên cứu Khoa học & Tạp chí',
              desc: 'Công cụ tra cứu khái niệm nghiên cứu định lượng, phương pháp luận và danh mục tạp chí uy tín.',
              url: 'https://vnresearch-dictionary.vercel.app/',
              domain: 'vnresearch-dictionary.vercel.app',
              image: 'https://vneconomics.com/wp-content/uploads/2026/10/academic-modern-1080x1080-1-800x800.png',
              monogram: 'VR',
              badge: 'Academic Tool',
            },
          ],
    [isEn, isZh],
  );

  const intlFeeds = useMemo(
    () =>
      isZh
        ? [
            {
              title: '大宗商品与越南宏观数据 (World Bank)',
              desc: '世界银行官方越南 GDP、CPI 通胀、FDI 流入及布伦特原油基准行情。',
              href: '/thi-truong/vi-mo-hang-hoa/',
              internal: true,
            },
            {
              title: 'Investing.com 全球财经快讯',
              desc: '全球宏观经济日历、主权债券收益率与各国央行货币政策动向。',
              href: 'https://www.investing.com/',
              internal: false,
            },
            {
              title: '全球链上 DeFi 锁仓量 (TVL) 排名',
              desc: '实时追踪 Ethereum、Solana、Base 与 Cardano 等多链流动性资金流向。',
              href: '/thi-truong/defi-onchain/',
              internal: true,
            },
          ]
        : isEn
        ? [
            {
              title: 'Commodities & Vietnam Macro (World Bank)',
              desc: 'Vietnam GDP, CPI inflation, FDI inflows & Brent Crude benchmarks.',
              href: '/thi-truong/vi-mo-hang-hoa/',
              internal: true,
            },
            {
              title: 'Investing.com Global Finance Wire',
              desc: 'Economic calendars, sovereign bond yields, and central bank moves.',
              href: 'https://www.investing.com/',
              internal: false,
            },
            {
              title: 'Global On-Chain DeFi TVL Rankings',
              desc: 'Cross-chain liquidity flows across Ethereum, Solana, Base & Cardano.',
              href: '/thi-truong/defi-onchain/',
              internal: true,
            },
          ]
        : [
            {
              title: 'Vĩ mô Việt Nam & Hàng hóa (World Bank)',
              desc: 'Số liệu chuẩn GDP, CPI, FDI Việt Nam và biểu đồ giá dầu Brent quốc tế.',
              href: '/thi-truong/vi-mo-hang-hoa/',
              internal: true,
            },
            {
              title: 'Investing.com Tin Tài chính Toàn cầu',
              desc: 'Lịch kinh tế, lợi suất trái phiếu và động thái các ngân hàng trung ương.',
              href: 'https://vn.investing.com/',
              internal: false,
            },
            {
              title: 'Xếp hạng Thanh khoản DeFi Toàn cầu (TVL)',
              desc: 'Theo dõi dòng vốn On-chain thực tế trên Ethereum, Solana, Base & Cardano.',
              href: '/thi-truong/defi-onchain/',
              internal: true,
            },
          ],
    [isEn, isZh],
  );

  const unifiedSearch = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const posts = allPosts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.tldr_summary || p.excerpt).toLowerCase().includes(q),
      )
      .slice(0, 4);

    const courses = allCourses.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 3);
    const products = allProducts
      .filter(
        (pr) =>
          pr.title.toLowerCase().includes(q) ||
          pr.short_description.toLowerCase().includes(q),
      )
      .slice(0, 3);
    const glossary = allGlossary
      .filter(
        (g) =>
          g.term.toLowerCase().includes(q) ||
          g.short_definition.toLowerCase().includes(q),
      )
      .slice(0, 3);

    const total = posts.length + courses.length + products.length + glossary.length;
    return { posts, courses, products, glossary, total };
  }, [globalQuery, allPosts, allCourses, allProducts, allGlossary]);

  const ratesIframeUrl = isEn ? INVESTING_RATES_IFRAME_EN : INVESTING_RATES_IFRAME_VI;
  const quickSearchTopics = isZh
    ? QUICK_SEARCH_TOPICS_ZH
    : isEn
      ? QUICK_SEARCH_TOPICS_EN
      : QUICK_SEARCH_TOPICS_VI;

  useSEO({
    title: tx({ vi: "VNEconomics · Tri thức Kinh tế số, Blockchain, AI & Dữ liệu lớn", en: "VNEconomics · Digital Economy, Blockchain, AI & Big Data Research", zh: "VNEconomics · 数字经济、区块链、AI 与大数据研究" }),
    description: tx({ vi: "Chuyên trang Kinh tế số, Tài sản số, Trí tuệ nhân tạo, Digital Marketing & Nghiên cứu khoa học tại Việt Nam. Chuẩn SEO, GEO, AEO.", en: "Digital Economy, Digital Assets, AI, Digital Marketing & Scientific Research knowledge platform. SEO, GEO & AEO optimized.", zh: "数字经济、数字资产、AI、数字营销与科学研究知识平台。已针对 SEO、GEO 和 AEO 进行优化。" }),
    canonicalPath: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'VNEconomics',
      url: 'https://vneconomics.com/',
      inLanguage: tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }),
    },
  });

  const leadCoverImg = leadCoverPost ? resolveMediaUrl(leadCoverPost.featured_image) : '';

  return (
    <div className="space-y-10 sm:space-y-20 pb-16">
      {/* 1. REAL-TIME FINANCIAL PULSE TAPE */}
      <HomeLiveMarketBar
        bundle={bundle}
        wsConnected={wsConnected}
        isEn={isEn}
        label={t('home.marketTickerLabel')}
      />

      {/* 2. EDITORIAL FRONT-PAGE HERO & INTEGRATED COMMAND SEARCH */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols: Masthead Value Prop + Integrated Search + Primary CTAs */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-mono font-medium text-editorial-teal dark:text-emerald-400">
              <span>
                {stats.posts} {tx({ vi: "bài phân tích", en: "research articles", zh: "研究文章" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.courses} {tx({ vi: "khóa học mở", en: "free courses", zh: "免费课程" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.products} {tx({ vi: "ấn phẩm & skills", en: "books & skills", zh: "书籍与技能" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.glossary_terms} {tx({ vi: "thuật ngữ AEO", en: "AEO terms", zh: "AEO 术语" })}
              </span>
            </div>

            <h1 className="font-serif text-[1.75rem] sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-ink-950 dark:text-paper-50 leading-[1.12] [text-wrap:balance]">
              {t('home.heroTitle')}
            </h1>

            <p className="text-[15px] sm:text-lg text-ink-700 dark:text-ink-300 leading-relaxed max-w-[60ch]">
              {t('home.heroDesc')}
            </p>

            {/* Integrated Instant Knowledge Search */}
            <div className="space-y-2.5 max-w-2xl">
              <div className="relative">
                <Search className="w-4 h-4 text-editorial-teal dark:text-emerald-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label={t('home.searchHeading')}
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder={
                    tx({ vi: "Tìm bài phân tích, khóa học, sách, kinh tế lượng, Cardano...", en: "Search articles, courses, books, Stata/PLS-SEM, Cardano...", zh: "搜索文章、课程、书籍、计量经济学、Cardano..." })
                  }
                  className="w-full pl-11 pr-10 py-3.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-sm text-ink-950 dark:text-paper-50 placeholder:text-ink-500 dark:placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-editorial-teal/30 focus:border-editorial-teal shadow-sm transition-all"
                />
                {globalQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalQuery('')}
                    aria-label={tx({ vi: "Xóa tìm kiếm", en: "Clear search", zh: "清除搜索" })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-500 hover:text-ink-900 dark:hover:text-paper-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                <span className="text-ink-500 dark:text-ink-400 mr-1 shrink-0 whitespace-nowrap">
                  {tx({ vi: "Tra cứu nhanh:", en: "Quick lookup:", zh: "快速查找：" })}
                </span>
                {quickSearchTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setGlobalQuery(topic)}
                    className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg bg-paper-200/80 dark:bg-ink-800 hover:bg-editorial-teal/15 hover:text-editorial-teal text-ink-700 dark:text-ink-300 font-medium transition-colors"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Primary + Secondary Action Hierarchy */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <Link
                to="/hoc-vien/"
                className="inline-flex items-center justify-center text-center gap-2 px-3 leading-tight sm:px-5 py-3 rounded-xl bg-editorial-teal hover:bg-[#0d655e] text-white text-sm font-semibold transition-all active:scale-[0.98]"
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{t('home.ctaAcademy', { count: stats.courses })}</span>
              </Link>
              <Link
                to="/thu-vien-sach/"
                className="inline-flex items-center justify-center text-center gap-2 px-3 leading-tight sm:px-5 py-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-ink-900 dark:text-paper-100 text-sm font-semibold hover:border-editorial-teal transition-all active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-editorial-teal dark:text-emerald-400" />
                <span>{t('home.ctaLibrary', { count: stats.products })}</span>
              </Link>
            </div>

            {/* Vietnam Economic News & Digital Asset News — Editorial Hero Digest Box */}
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-3.5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 dark:border-ink-800 pb-2.5">
                <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => setHeroNewsTab('vn')}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      heroNewsTab === 'vn'
                        ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                        : 'text-ink-600 dark:text-ink-400 hover:bg-paper-100 dark:hover:bg-ink-800'
                    }`}
                  >
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600" />
                    </span>
                    <span>{tx({ vi: 'Tin Kinh tế Việt Nam', en: 'Vietnam Economic News', zh: '越南经济新闻' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroNewsTab('digital')}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      heroNewsTab === 'digital'
                        ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/30'
                        : 'text-ink-600 dark:text-ink-400 hover:bg-paper-100 dark:hover:bg-ink-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#0284C7] shrink-0" />
                    <span>{tx({ vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroNewsTab('ai')}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      heroNewsTab === 'ai'
                        ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                        : 'text-ink-600 dark:text-ink-400 hover:bg-paper-100 dark:hover:bg-ink-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5] shrink-0" />
                    <span>{tx({ vi: 'Bản tin AI', en: 'AI News', zh: 'AI 快讯' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroNewsTab('intl')}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      heroNewsTab === 'intl'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : 'text-ink-600 dark:text-ink-400 hover:bg-paper-100 dark:hover:bg-ink-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#0F766E] shrink-0" />
                    <span>{tx({ vi: 'Tin Quốc tế', en: 'International News', zh: '国际新闻' })}</span>
                  </button>
                </div>
                <Link
                  to={
                    heroNewsTab === 'vn'
                      ? '/tin-kinh-te-viet-nam/'
                      : heroNewsTab === 'digital'
                        ? '/tin-tai-san-so/'
                        : heroNewsTab === 'ai'
                          ? '/tin-tri-tue-nhan-tao/'
                          : '/tin-quoc-te/'
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-editorial-teal hover:underline shrink-0"
                >
                  <span>{tx({ vi: 'Xem chuyên mục', en: 'Open Desk', zh: '进入频道' })}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {(() => {
                const isVn = heroNewsTab === 'vn';
                const isAi = heroNewsTab === 'ai';
                const isIntl = heroNewsTab === 'intl';
                const baseSlug = isVn
                  ? '/tin-kinh-te-viet-nam'
                  : isAi
                    ? '/tin-tri-tue-nhan-tao'
                    : isIntl
                      ? '/tin-quoc-te'
                      : '/tin-tai-san-so';
                const activePosts = isVn
                  ? vnEconomicNewsPosts
                  : isAi
                    ? aiNewsPosts
                    : isIntl
                      ? internationalNewsPosts
                      : digitalAssetNewsPosts;
                const fallbackBoxes = isVn
                  ? [
                      {
                        to: '/tin-kinh-te-viet-nam/theo-ngay/',
                        title: tx({ vi: 'Bản tin Kinh tế Ngày', en: 'Daily Market Brief', zh: '每日经济简报' }),
                        desc: tx({
                          vi: 'Tỷ giá, vàng SJC, lãi suất liên ngân hàng & dòng tiền phiên.',
                          en: 'FX rates, SJC gold, interbank yields & session liquidity.',
                          zh: '汇率、SJC 黄金、银行间利率与盘中资金流向。',
                        }),
                      },
                      {
                        to: '/tin-kinh-te-viet-nam/theo-tuan/',
                        title: tx({ vi: 'Tổng hợp Kinh tế Tuần', en: 'Weekly Macro Digest', zh: '每周宏观综述' }),
                        desc: tx({
                          vi: 'Nhịp đập VN-Index, trái phiếu, xuất nhập khẩu & chính sách.',
                          en: 'VN-Index pulse, bond yields, trade balance & policy shifts.',
                          zh: 'VN-Index 走势、国债收益率、进出口与政策动向。',
                        }),
                      },
                      {
                        to: '/tin-kinh-te-viet-nam/theo-thang/',
                        title: tx({ vi: 'Báo cáo Vĩ mô Tháng', en: 'Monthly Macro Report', zh: '月度宏观报告' }),
                        desc: tx({
                          vi: 'Chỉ số CPI, tăng trưởng tín dụng, FDI & sản xuất công nghiệp.',
                          en: 'CPI inflation, credit growth, FDI inflows & IIP output.',
                          zh: 'CPI 通胀、信贷增速、FDI 外资与工业产出。',
                        }),
                      },
                      {
                        to: '/tin-kinh-te-viet-nam/theo-nam/',
                        title: tx({ vi: 'Niên giám Kinh tế Năm', en: 'Annual Economic Yearbook', zh: '年度经济年鉴' }),
                        desc: tx({
                          vi: 'Toàn cảnh GDP, đầu tư công, chuyển đổi số & triển vọng.',
                          en: 'Full-year GDP, public investment, digital shift & outlook.',
                          zh: '全年 GDP、公共投资、数字化转型与宏观展望。',
                        }),
                      },
                    ]
                  : isAi
                    ? [
                        {
                          to: '/tin-tri-tue-nhan-tao/theo-ngay/',
                          title: tx({ vi: 'Bản tin AI Ngày', en: 'Daily AI Brief', zh: 'AI 每日简报' }),
                          desc: tx({
                            vi: 'Mô hình mới, AI Agent, GPU compute & thương vụ nổi bật.',
                            en: 'Model launches, AI agents, GPU compute & key deals.',
                            zh: '大模型发布、AI 智能体、算力动态与核心融资。',
                          }),
                        },
                        {
                          to: '/tin-tri-tue-nhan-tao/theo-tuan/',
                          title: tx({ vi: 'Tổng hợp AI Tuần', en: 'Weekly AI Digest', zh: 'AI 每周综述' }),
                          desc: tx({
                            vi: 'Bảng xếp hạng benchmark, mã nguồn mở & ứng dụng doanh nghiệp.',
                            en: 'Benchmark leaderboards, open-source & enterprise adoption.',
                            zh: '模型基准榜单、开源生态与企业级 AI 落地。',
                          }),
                        },
                        {
                          to: '/tin-tri-tue-nhan-tao/theo-thang/',
                          title: tx({ vi: 'Báo cáo AI Tháng', en: 'Monthly AI Report', zh: 'AI 月度报告' }),
                          desc: tx({
                            vi: 'Chi phí inference, đầu tư hạ tầng AI & chính sách an toàn.',
                            en: 'Inference pricing, AI infra capex & safety governance.',
                            zh: '推理成本、AI 基础设施资本开支与治理政策。',
                          }),
                        },
                        {
                          to: '/tin-tri-tue-nhan-tao/theo-nam/',
                          title: tx({ vi: 'Toàn cảnh AI Năm', en: 'Annual AI Yearbook', zh: 'AI 年度报告' }),
                          desc: tx({
                            vi: 'Bước nhảy năng lực mô hình, kinh tế học AI & xu hướng dài hạn.',
                            en: 'Capability leaps, AI economics & long-term trajectory.',
                            zh: '模型能力跃迁、AI 经济学与长期产业趋势。',
                          }),
                        },
                      ]
                    : [
                      {
                        to: '/tin-tai-san-so/theo-ngay/',
                        title: tx({ vi: 'Bản tin Tài sản số Ngày', en: 'Daily Digital Asset Brief', zh: '数字资产每日简报' }),
                        desc: tx({
                          vi: 'Biến động BTC/ETH, dòng tiền Spot ETF, thanh khoản stablecoin.',
                          en: 'BTC/ETH moves, Spot ETF flows & stablecoin liquidity.',
                          zh: 'BTC/ETH 走势、现货 ETF 资金流与稳定币流动性。',
                        }),
                      },
                      {
                        to: '/tin-tai-san-so/theo-tuan/',
                        title: tx({ vi: 'Tổng hợp Tài sản số Tuần', en: 'Weekly Digital Asset Digest', zh: '数字资产每周综述' }),
                        desc: tx({
                          vi: 'DeFi TVL, dòng tiền tổ chức, Layer-1/L2 & pháp lý.',
                          en: 'DeFi TVL, institutional flows, Layer-1/L2 & regulation.',
                          zh: 'DeFi TVL、机构资金流、公链生态与监管动向。',
                        }),
                      },
                      {
                        to: '/tin-tai-san-so/theo-thang/',
                        title: tx({ vi: 'Báo cáo Tài sản số Tháng', en: 'Monthly Digital Asset Report', zh: '数字资产月度报告' }),
                        desc: tx({
                          vi: 'Chỉ số On-chain, RWA token hóa, khối lượng DEX/CEX.',
                          en: 'On-chain metrics, RWA tokenization & DEX/CEX volumes.',
                          zh: '链上指标、RWA 代币化与去中心化/中心化交易所成交量。',
                        }),
                      },
                      {
                        to: '/tin-tai-san-so/theo-nam/',
                        title: tx({ vi: 'Toàn cảnh Tài sản số Năm', en: 'Annual Digital Asset Yearbook', zh: '数字资产年度报告' }),
                        desc: tx({
                          vi: 'Chu kỳ thị trường, khung pháp lý toàn cầu & hạ tầng Web3.',
                          en: 'Market cycles, global regulatory frameworks & Web3 infra.',
                          zh: '市场周期、全球监管框架与 Web3 基础设施全景。',
                        }),
                      },
                    ];

                return (
                  <>
                    {/* Sub-navigation Strip */}
                    {isIntl ? (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-[11px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>
                            {tx({
                              vi: 'PR Newswire Official Feed • Kinh tế, AI & Tài chính Toàn cầu',
                              en: 'PR Newswire Official Feed • Global Economy, AI & Finance',
                              zh: 'PR Newswire 官方源 • 全球经济、AI 与金融动态',
                            })}
                          </span>
                        </div>
                        <Link
                          to="/tin-quoc-te/"
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                        >
                          {tx({ vi: 'Mở dòng tin trực tiếp →', en: 'Live Wire →', zh: '打开实时快讯 →' })}
                        </Link>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          {
                            to: `${baseSlug}/theo-ngay/`,
                            label: tx({ vi: 'Theo Ngày', en: 'Daily', zh: '每日' }),
                            cls: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25 hover:bg-sky-500/20',
                          },
                          {
                            to: `${baseSlug}/theo-tuan/`,
                            label: tx({ vi: 'Theo Tuần', en: 'Weekly', zh: '每周' }),
                            cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20',
                          },
                          {
                            to: `${baseSlug}/theo-thang/`,
                            label: tx({ vi: 'Theo Tháng', en: 'Monthly', zh: '每月' }),
                            cls: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25 hover:bg-violet-500/20',
                          },
                          {
                            to: `${baseSlug}/theo-nam/`,
                            label: tx({ vi: 'Theo Năm', en: 'Annual', zh: '年度' }),
                            cls: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25 hover:bg-amber-500/20',
                          },
                        ].map((cad) => (
                          <Link
                            key={cad.to}
                            to={cad.to}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${cad.cls}`}
                          >
                            {cad.label}
                          </Link>
                        ))}
                      </div>
                    )}

                    {activePosts.length > 0 ? (
                      <div className="divide-y divide-paper-200 dark:divide-ink-800">
                        {activePosts.map((news) => {
                          const cadence = news.news_meta?.cadence;
                          const cadenceText =
                            cadence === 'daily'
                              ? tx({ vi: 'NGÀY', en: 'DAILY', zh: '日度' })
                              : cadence === 'weekly'
                                ? tx({ vi: 'TUẦN', en: 'WEEKLY', zh: '周度' })
                                : cadence === 'monthly'
                                  ? tx({ vi: 'THÁNG', en: 'MONTHLY', zh: '月度' })
                                  : cadence === 'yearly'
                                    ? tx({ vi: 'NĂM', en: 'ANNUAL', zh: '年度' })
                                    : isVn
                                      ? tx({ vi: 'TIN VN', en: 'VN NEWS', zh: '越南新闻' })
                                      : isAi
                                        ? tx({ vi: 'BẢN TIN AI', en: 'AI NEWS', zh: 'AI 快讯' })
                                        : isIntl
                                          ? tx({ vi: 'QUỐC TẾ', en: 'GLOBAL', zh: '国际' })
                                          : tx({ vi: 'TÀI SẢN SỐ', en: 'DIGITAL ASSET', zh: '数字资产' });
                          return (
                            <Link
                              key={news.slug}
                              to={`/${news.slug}/`}
                              className="group py-2.5 first:pt-1 last:pb-0.5 flex items-start justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 text-[10px] font-mono">
                                  <span className="px-1.5 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300 font-semibold">
                                    {cadenceText}
                                  </span>
                                  <span className="text-ink-500 dark:text-ink-400">
                                    {news.published_at.slice(0, 10)}
                                  </span>
                                </div>
                                <div className="text-xs sm:text-sm font-semibold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors line-clamp-1">
                                  {news.title}
                                </div>
                              </div>
                              <ArrowUpRight className="w-3.5 h-3.5 text-ink-400 group-hover:text-editorial-teal shrink-0 mt-1 transition-colors" />
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                        {fallbackBoxes.map((box) => (
                          <Link
                            key={box.to}
                            to={box.to}
                            className="group p-2.5 sm:p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950/60 hover:border-editorial-teal transition-colors space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-bold leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors">
                                {box.title}
                              </span>
                              <ArrowUpRight className="w-3 h-3 text-ink-400 group-hover:text-editorial-teal shrink-0" />
                            </div>
                            <p className="text-[11px] text-ink-600 dark:text-ink-400 line-clamp-2 leading-snug">
                              {box.desc}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Right 5 Cols: Lead Cover Story + Compact Workspace Strip */}
          <div className="lg:col-span-5 space-y-4">
            {leadCoverPost && (
              <Link
                to={`/${leadCoverPost.slug}/`}
                className="group block rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-editorial-teal transition-all shadow-sm"
              >
                {leadCoverImg && (
                  <div className="relative aspect-[16/9] bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <img
                      src={leadCoverImg}
                      alt={leadCoverPost.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-4 sm:p-6 space-y-2 sm:space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-ink-500 dark:text-ink-400">
                    <span className="font-semibold text-editorial-teal dark:text-emerald-400">
                      {tx({ vi: "Tiêu điểm biên tập", en: "Cover Story", zh: "封面报道" })} ·{' '}
                      {pillarNameMap[leadCoverPost.pillar_slug] || leadCoverPost.pillar_slug}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3 h-3" /> {leadCoverPost.reading_minutes}{' '}
                      {tx({ vi: "phút", en: "min", zh: "分钟" })}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors line-clamp-2 leading-snug">
                    {leadCoverPost.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 line-clamp-2 leading-relaxed">
                    {leadCoverPost.tldr_summary || leadCoverPost.excerpt}
                  </p>
                  <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-editorial-teal">
                    <span>{tx({ vi: "Đọc chuyên khảo (+10 VNE)", en: "Read cover analysis (+10 VNE)", zh: "阅读封面分析 (+10 VNE)" })}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            )}

            {/* Dual Compact Utility Tiles */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              <Link
                to="/ai-lab/"
                className="group p-3 sm:p-4 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-editorial-teal transition-all flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <KeyRound className="w-4 h-4 text-editorial-teal dark:text-emerald-400" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-400 group-hover:text-editorial-teal transition-colors" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-snug text-ink-950 dark:text-paper-50">
                    {tx({ vi: "Trợ lý AI & Phản biện Khóa luận", en: "Personal AI & Thesis Lab", zh: "个人 AI 与毕业论文实验室" })}
                  </div>
                  <p className="text-[11px] text-ink-600 dark:text-ink-400 mt-0.5 line-clamp-2">
                    {tx({ vi: "Kết nối key Gemini/OpenAI riêng trên trình duyệt để hỏi đáp & góp ý bài.", en: "Connect Gemini/OpenAI key in-browser for Q&A and thesis critique.", zh: "在浏览器中连接 Gemini/OpenAI 密钥，用于问答与毕业论文评审。" })}
                  </p>
                </div>
              </Link>

              <Link
                to="/cardano-hub/"
                className="group p-3 sm:p-4 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-editorial-teal transition-all flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <ShieldCheck className="w-4 h-4 text-editorial-navy dark:text-sky-400" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-400 group-hover:text-editorial-teal transition-colors" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-snug text-ink-950 dark:text-paper-50">
                    {tx({ vi: "Cardano & Chứng chỉ NFT 0đ", en: "Testnet & Cardano Hub", zh: "测试网与 Cardano 中心" })}
                  </div>
                  <p className="text-[11px] text-ink-600 dark:text-ink-400 mt-0.5 line-clamp-2">
                    {tx({ vi: "Ví CIP-30 & EVM Testnet, quản trị dRep và đúc chứng chỉ học thuật.", en: "CIP-30 & EVM Testnet wallets, dRep governance & verifiable NFTs.", zh: "CIP-30 与 EVM 测试网钱包、dRep 治理及可验证 NFT。" })}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Live Instant Search Drawer when typing >= 2 chars */}
        {unifiedSearch && (
          <div className="rounded-2xl border border-editorial-teal/40 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-paper-200 dark:border-ink-800 pb-3">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-300">
                {tx({
                  vi: `Tìm thấy ${unifiedSearch.total} kết quả cho “${globalQuery}”`,
                  en: `Found ${unifiedSearch.total} results for "${globalQuery}"`,
                  zh: `找到 ${unifiedSearch.total} 条与 “${globalQuery}” 相关的结果`,
                })}
              </span>
              <button
                type="button"
                onClick={() => setGlobalQuery('')}
                className="text-xs font-semibold text-editorial-teal hover:underline"
              >
                {tx({ vi: "Đóng kết quả", en: "Close", zh: "关闭" })}
              </button>
            </div>

            {unifiedSearch.total === 0 ? (
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({
                  vi: `Chưa có tài liệu khớp chính xác với “${globalQuery}”. Bạn có thể đặt câu hỏi trực tiếp tại `,
                  en: `No exact match for "${globalQuery}". Ask directly in `,
                  zh: `未找到与 “${globalQuery}” 精确匹配的资料。您可以直接前往询问 `,
                })}
                <Link to="/ai-lab/" className="text-editorial-teal font-semibold hover:underline">
                  {tx({ vi: "Trợ lý AI cá nhân", en: "Personal AI Assistant", zh: "个人 AI 助手" })}
                </Link>
                .
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {unifiedSearch.posts.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-teal flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Bài phân tích", en: "Articles", zh: "文章" })} ({unifiedSearch.posts.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.posts.map((p) => (
                        <Link
                          key={p.slug}
                          to={`/${p.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.courses.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-navy dark:text-sky-400 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Khóa học", en: "Courses", zh: "课程" })} ({unifiedSearch.courses.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.courses.map((c) => (
                        <Link
                          key={c.slug}
                          to={`/course/${c.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.products.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-amber dark:text-amber-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Sách & AI Skills", en: "Books & Skills", zh: "书籍与 AI 技能" })} ({unifiedSearch.products.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.products.map((pr) => (
                        <Link
                          key={pr.slug}
                          to={`/product/${pr.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {pr.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.glossary.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-ink-700 dark:text-ink-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Thuật ngữ AEO", en: "AEO Lexicon", zh: "AEO 词典" })} ({unifiedSearch.glossary.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.glossary.map((g) => (
                        <Link
                          key={g.slug}
                          to={`/tu-dien/${g.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {g.term}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. EDITORIAL BROADSHEET (5-4-3 MAGAZINE HIERARCHY WITH LIVE PILLAR FILTER) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-paper-300 dark:border-ink-800 pb-3 sm:pb-4 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
              {tx({ vi: "Chuyên khảo & Phân tích Mới nhất", en: "Latest Research & Deep-Dive Briefings", zh: "最新研究与深度简报" })}
            </h2>
            <Link
              to={selectedPillarFilter === 'all' ? '/kinh-te-so/' : `/${selectedPillarFilter}/`}
              className="text-xs sm:text-sm font-semibold text-editorial-teal hover:underline"
            >
              {tx({ vi: "Xem toàn bộ chuyên mục →", en: "Browse full archive →", zh: "浏览完整档案 →" })}
            </Link>
          </div>

          {/* Interactive Pillar Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 text-xs">
            <button
              type="button"
              onClick={() => setSelectedPillarFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                selectedPillarFilter === 'all'
                  ? 'bg-ink-950 text-paper-50 dark:bg-paper-100 dark:text-ink-950'
                  : 'bg-paper-200/70 dark:bg-ink-900 text-ink-700 dark:text-ink-300 hover:text-editorial-teal'
              }`}
            >
              {tx({ vi: "Tất cả mới nhất", en: "All Latest", zh: "全部最新" })}
            </button>
            {TOPIC_PILLARS.map((raw) => {
              const p = getLocalizedPillar(raw, lang);
              const active = selectedPillarFilter === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedPillarFilter(p.slug)}
                  className={`px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-editorial-teal text-white'
                      : 'bg-paper-200/70 dark:bg-ink-900 text-ink-700 dark:text-ink-300 hover:text-editorial-teal'
                  }`}
                >
                  {p.name} ({pillarCounts[p.slug] || 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Asymmetric Broadsheet Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Column 1 (5 cols): Primary Feature Article */}
          {spotlightArticle && (
            <div className="lg:col-span-5">
              <Link
                to={`/${spotlightArticle.slug}/`}
                className="group block space-y-3.5"
              >
                {resolveMediaUrl(spotlightArticle.featured_image) && (
                  <div className="aspect-[16/10] rounded-2xl bg-paper-200 dark:bg-ink-800 overflow-hidden border border-paper-300 dark:border-ink-800">
                    <img
                      src={resolveMediaUrl(spotlightArticle.featured_image)}
                      alt={spotlightArticle.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-ink-500 dark:text-ink-400">
                    <span className="font-semibold text-editorial-teal dark:text-emerald-400">
                      {pillarNameMap[spotlightArticle.pillar_slug] || spotlightArticle.pillar_slug}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {spotlightArticle.reading_minutes} {tx({ vi: "phút đọc", en: "min read", zh: "分钟阅读" })}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors leading-snug">
                    {spotlightArticle.title}
                  </h3>
                  <p className="text-sm text-ink-600 dark:text-ink-400 leading-relaxed line-clamp-3">
                    {spotlightArticle.tldr_summary || spotlightArticle.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-editorial-teal pt-1">
                    {tx({ vi: "Đọc bài & nhận +10 VNE", en: "Read article (+10 VNE)", zh: "阅读文章 (+10 VNE)" })}{' '}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          )}

          {/* Column 2 (4 cols): Two Illustrated Secondary Stories */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6 lg:border-x lg:border-paper-300 dark:lg:border-ink-800 lg:px-6">
            {secondaryArticles.map((post) => {
              const thumb = resolveMediaUrl(post.featured_image);
              return (
                <Link
                  key={post.slug}
                  to={`/${post.slug}/`}
                  className="group grid grid-cols-[96px_1fr] sm:block gap-x-3 sm:space-y-2.5 pb-4 sm:pb-6 last:pb-0 border-b last:border-b-0 border-paper-200 dark:border-ink-800"
                >
                  {thumb && (
                    <div className="row-span-3 aspect-square sm:aspect-[16/9] rounded-xl bg-paper-200 dark:bg-ink-800 overflow-hidden border border-paper-200 dark:border-ink-800">
                      <img
                        src={thumb}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
                    <span className="font-semibold text-editorial-teal dark:text-emerald-400">
                      {pillarNameMap[post.pillar_slug] || post.pillar_slug}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {post.reading_minutes} {tx({ vi: "phút", en: "min", zh: "分钟" })}
                    </span>
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors line-clamp-3 sm:line-clamp-2 leading-snug mt-0.5 sm:mt-0">
                    {post.title}
                  </h3>
                  <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-2 leading-relaxed mt-1 sm:mt-0">
                    {post.tldr_summary || post.excerpt}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* Column 3 (3 cols): Clean Editorial Briefing Stream (No box soup) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="text-xs font-bold text-ink-900 dark:text-paper-100 pb-2 border-b border-ink-900/15 dark:border-paper-100/15">
              {tx({ vi: "Điểm tin Nghiên cứu", en: "Research Dispatches", zh: "研究简报" })}
            </div>
            <div className="divide-y divide-paper-300 dark:divide-ink-800">
              {briefingArticles.map((post, idx) => (
                <Link
                  key={post.slug}
                  to={`/${post.slug}/`}
                  className="group py-3.5 first:pt-1 last:pb-0 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-ink-400 dark:text-ink-500 pt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-serif text-sm sm:text-base font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h4>
                    <div className="text-[11px] text-ink-500 dark:text-ink-400 font-mono tabular-nums">
                      {pillarNameMap[post.pillar_slug] || post.pillar_slug} · {post.reading_minutes}m
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE SIMULATION LABS, AI SKILLS & PRACTICE BENTO */}
      <HomeInteractiveLabsBento isEn={isEn} />

      {/* 5. ACADEMY & CURATED PUBLICATIONS (TINTED FULL-BLEED EDITORIAL BAND) */}
      <section className="border-y border-paper-300 dark:border-ink-800 bg-paper-200/50 dark:bg-ink-900/45 py-10 sm:py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
          {/* 5A. Free University-Grade Courses */}
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
                  {t('home.coursesHeading')}
                </h2>
                <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
                  {tx({ vi: "Bài giảng video hệ thống, tài liệu slide PPT/PDF đại học và cấp Chứng chỉ NFT trên Testnet.", en: "Structured video lectures, academic PPT/PDF slides, and verifiable Testnet NFT Certificates.", zh: "结构化视频讲座、学术 PPT/PDF 幻灯片及可验证的测试网 NFT 证书。" })}
                </p>
              </div>
              <Link
                to="/hoc-vien/"
                className="text-xs sm:text-sm font-semibold text-editorial-teal hover:underline"
              >
                {tx({
                  vi: `Xem tất cả ${stats.courses} khóa học →`,
                  en: `View all ${stats.courses} courses →`,
                  zh: `查看全部 ${stats.courses} 门课程 →`,
                })}
              </Link>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 no-scrollbar -mx-4 px-4 pb-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0 sm:gap-5">
              {featuredCourses.map((course) => {
                const { src: coverSrc, isFallbackLogo } = resolveCoverOrLogo(course.cover_image);
                const lessonTotal =
                  course.lessons_count ||
                  (course.sections?.reduce((acc, s) => acc + s.items.length, 0) ?? 0);
                const hasVideo = (course.youtube_videos?.length ?? 0) > 0;
                const hasAttachments = (course.attachments?.length ?? 0) > 0;

                return (
                  <Link
                    key={course.slug}
                    to={`/course/${course.slug}/`}
                    className="w-[74%] shrink-0 snap-start sm:w-auto group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-editorial-teal transition-all flex flex-col"
                  >
                    <div className="h-32 sm:h-40 bg-paper-200 dark:bg-ink-800 overflow-hidden flex items-center justify-center">
                      <img
                        src={coverSrc}
                        alt={course.title}
                        loading="lazy"
                        onError={handleCoverImageError}
                        className={
                          isFallbackLogo
                            ? 'w-full h-full object-contain p-6 bg-paper-50 dark:bg-ink-900 group-hover:scale-[1.03] transition-transform duration-300'
                            : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
                        }
                      />
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500 dark:text-ink-400">
                          <span className="px-2 py-0.5 rounded-md bg-paper-200 dark:bg-ink-800 font-medium">
                            {course.level_label}
                          </span>
                          {lessonTotal > 0 && (
                            <span className="font-mono tabular-nums">
                              · {lessonTotal} {tx({ vi: "bài", en: "lessons", zh: "课时" })}
                            </span>
                          )}
                          {hasVideo && <span>· Video</span>}
                          {hasAttachments && <span>· PDF/PPT</span>}
                        </div>
                        <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal line-clamp-2 leading-snug">
                          {course.title}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-paper-200 dark:border-ink-800">
                        <span className="font-mono font-semibold text-editorial-amber dark:text-amber-400 tabular-nums">
                          +{course.reward_points} VNE · NFT
                        </span>
                        <span className="font-semibold text-editorial-teal inline-flex items-center gap-1">
                          {tx({ vi: "Vào học", en: "Enroll", zh: "开始学习" })} <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 5B. Digital Bookshelf Showcase (Uncropped Cover Presentation) */}
          <div className="space-y-4 sm:space-y-6 pt-4 border-t border-paper-300 dark:border-ink-800">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
                  {t('home.booksHeading')}
                </h2>
                <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
                  {tx({ vi: "Mở khóa sách chuyên khảo, cẩm nang định lượng và tài liệu số bằng điểm thưởng học tập VNE Points.", en: "Unlock academic monographs, quantitative guides, and AI prompts using earned VNE Points.", zh: "使用赚取的 VNE 积分解锁学术专著、量化指南和 AI 提示词。" })}
                </p>
              </div>
              <Link
                to="/thu-vien-sach/"
                className="text-xs sm:text-sm font-semibold text-editorial-teal hover:underline"
              >
                {tx({
                  vi: `Khám phá ${allProducts.length} tài liệu →`,
                  en: `Explore all ${allProducts.length} publications →`,
                  zh: `探索全部 ${allProducts.length} 本数字出版物 →`,
                })}
              </Link>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 no-scrollbar -mx-4 px-4 pb-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0 sm:gap-5">
              {featuredBooks.map((book) => {
                const { src: coverSrc } = resolveCoverOrLogo(book.cover_image);
                return (
                  <Link
                    key={book.slug}
                    to={`/product/${book.slug}/`}
                    className="w-[74%] shrink-0 snap-start sm:w-auto group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-editorial-teal transition-all flex flex-col"
                  >
                    <div className="h-40 sm:h-52 bg-paper-100 dark:bg-ink-950/70 p-4 flex items-center justify-center border-b border-paper-200 dark:border-ink-800">
                      <img
                        src={coverSrc}
                        alt={book.title}
                        loading="lazy"
                        onError={handleCoverImageError}
                        className="max-h-full max-w-full object-contain rounded shadow-sm group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold text-editorial-teal dark:text-emerald-400">
                          {book.category_name}
                        </div>
                        <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal line-clamp-2 leading-snug">
                          {book.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-paper-200 dark:border-ink-800">
                        <span className="font-mono font-semibold text-ink-700 dark:text-ink-300 tabular-nums">
                          {getResourcePointCost(book.points_cost)} VNE Points
                        </span>
                        <span className="font-semibold text-editorial-teal">
                          {tx({ vi: "Đọc sách →", en: "Read →", zh: "阅读 →" })}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINANCIAL DATA DESK & INTERNATIONAL MACRO WIRE */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
              {t('home.tablesHeading')}
            </h2>
            <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
              {tx({ vi: "Bảng dữ liệu thị trường Việt Nam, công cụ tính toán chuyên sâu và lãi suất điều hành các NHTW lớn.", en: "Live domestic benchmarks, specialized financial calculators, and global central-bank policy rates.", zh: "实时国内基准、专业金融计算器和全球央行政策利率。" })}
            </p>
          </div>
          <Link
            to="/thi-truong/"
            className="text-xs sm:text-sm font-semibold text-editorial-teal hover:underline"
          >
            {tx({ vi: "Mở Trung tâm Thị trường →", en: "Open Market Data Hub →", zh: "打开市场数据中心 →" })}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3.5">
              {usefulDataTables.map((tbl) => (
                <Link
                  key={tbl.path}
                  to={tbl.path}
                  className="group p-3 sm:p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-editorial-teal transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <BarChart3 className="w-4 h-4 text-editorial-teal dark:text-emerald-400 shrink-0" />
                      <span className="truncate text-[10px] sm:text-[11px] font-mono font-semibold text-ink-700 dark:text-ink-300 bg-paper-200/80 dark:bg-ink-800 px-2 py-0.5 rounded-md tabular-nums">
                        {tbl.metric}
                      </span>
                    </div>
                    <h3 className="font-semibold text-[13px] sm:text-sm leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors">
                      {tbl.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-ink-600 dark:text-ink-400 line-clamp-3 sm:line-clamp-2 leading-relaxed">
                      {tbl.desc}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex text-[11px] font-semibold text-editorial-teal items-center gap-1">
                    {tx({ vi: "Mở bảng & công cụ", en: "Open board & calculator", zh: "打开面板与计算器" })}{' '}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>

            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-editorial-teal dark:text-emerald-400" />
                  {tx({ vi: "Dòng tin Tài chính & Công nghệ Quốc tế", en: "Global Finance & Technology Wire", zh: "全球金融与科技快讯" })}
                </h3>
                <Link
                  to="/tin-quoc-te/"
                  className="text-xs font-semibold text-editorial-teal hover:underline inline-flex items-center gap-1"
                >
                  {tx({ vi: "Xem toàn bộ Tin Quốc tế", en: "Full International Wire", zh: "查看全部国际快讯" })}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <PrNewswireWidget mode="widget" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3 pt-1">
                {intlFeeds.map((item) =>
                  item.internal ? (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="p-3 sm:p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/80 dark:bg-ink-950/60 hover:border-editorial-teal transition-colors space-y-1"
                    >
                      <div className="text-xs font-bold text-ink-900 dark:text-paper-100 line-clamp-2">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-ink-600 dark:text-ink-400 line-clamp-2">
                        {item.desc}
                      </p>
                    </Link>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 sm:p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/80 dark:bg-ink-950/60 hover:border-editorial-teal transition-colors space-y-1"
                    >
                      <div className="text-xs font-bold text-ink-900 dark:text-paper-100 flex items-start justify-between gap-1">
                        <span className="line-clamp-2">{item.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-ink-400" />
                      </div>
                      <p className="text-[11px] text-ink-600 dark:text-ink-400 line-clamp-2">
                        {item.desc}
                      </p>
                    </a>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-6 space-y-3 sm:space-y-3.5">
            <div className="flex items-start sm:items-center justify-between gap-2">
              <h3 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Lãi suất Điều hành Ngân hàng Trung ương", en: "Global Central Bank Policy Rates", zh: "全球央行政策利率" })}
              </h3>
              <a
                href={ratesIframeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 whitespace-nowrap text-xs font-semibold text-editorial-teal hover:underline inline-flex items-center gap-1"
              >
                {tx({ vi: "Mở bảng lớn", en: "Full Table", zh: "完整表格" })} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
              {tx({ vi: "Theo dõi lãi suất cơ sở của Fed, ECB, BoJ, BoE để đối chiếu áp lực tỷ giá USD/VND và mặt bằng lãi suất trong nước.", en: "Live benchmark interest rates across Fed, ECB, BoJ, and BoE to contextualize domestic FX and capital costs.", zh: "追踪美联储、欧洲央行、日本央行和英国央行的实时基准利率，以了解国内汇率和资本成本的背景。" })}
            </p>
            <div className="rounded-xl overflow-hidden border border-paper-200 dark:border-ink-800 bg-white">
              <iframe
                src={ratesIframeUrl}
                title={
                  tx({ vi: "Bảng lãi suất quốc tế · Investing.com", en: "Global Central Bank Rates · Investing.com", zh: "全球央行利率 · Investing.com" })
                }
                loading="lazy"
                className="w-full h-64 sm:h-80 border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. 5 TOPICAL KNOWLEDGE PILLARS & AEO LEXICON */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
              {t('home.pillarsHeading')}
            </h2>
            <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
              {tx({ vi: "Kiến trúc chuyên mục chuyên sâu chuẩn hóa cho tra cứu học thuật, Google Search và trích dẫn AI.", en: "Structured topical silos engineered for academic rigor, Google Search, and Generative AI citation.", zh: "为学术严谨性、谷歌搜索和生成式 AI 引用而设计的结构化专题栏目。" })}
            </p>
          </div>
          <Link
            to="/tu-dien/"
            className="text-xs sm:text-sm font-semibold text-editorial-teal hover:underline shrink-0"
          >
            {tx({
              vi: `Từ điển ${stats.glossary_terms} thuật ngữ →`,
              en: `${stats.glossary_terms} Defined Terms →`,
              zh: `词典收录 ${stats.glossary_terms} 条专业术语 →`,
            })}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
          {TOPIC_PILLARS.map((rawPillar) => {
            const pillar = getLocalizedPillar(rawPillar, lang);
            return (
              <Link
                key={pillar.slug}
                to={`/${pillar.slug}/`}
                style={{ borderTopColor: pillar.accentColor, '--pillar-accent': pillar.accentColor } as React.CSSProperties}
                className="group p-3.5 sm:p-5 rounded-2xl border border-l-4 md:border-l md:border-t-4 border-paper-300 dark:border-ink-800 max-md:!border-l-[color:var(--pillar-accent)] bg-paper-50 dark:bg-ink-900 hover:border-editorial-teal transition-all flex flex-row md:flex-col items-center md:items-stretch justify-between gap-3 md:gap-4"
              >
                <div className="min-w-0 space-y-1 md:space-y-2">
                  <div className="text-[11px] sm:text-xs font-mono tabular-nums text-ink-500 dark:text-ink-400">
                    {pillarCounts[pillar.slug] || 0} {tx({ vi: "bài nghiên cứu", en: "studies", zh: "研究文章" })}
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-bold leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors">
                    {pillar.name}
                  </h3>
                  <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed line-clamp-2 md:line-clamp-none">
                    {pillar.description}
                  </p>
                </div>
                <div className="shrink-0 text-xs font-semibold text-editorial-teal inline-flex items-center gap-1">
                  <span className="hidden md:inline">{tx({ vi: "Vào chuyên mục", en: "Enter pillar", zh: "进入栏目" })}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 8. VIDEO LECTURES & 6 ECOSYSTEM PLATFORMS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* 8A. YouTube Playlists */}
        <div className="space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
                {t('home.youtubeHeading')}
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
                {tx({ vi: "6 danh sách phát chuyên đề trên kênh YouTube chính thức về Blockchain, AI, Big Data & Kinh tế số.", en: "6 official playlists on Blockchain, AI, Big Data, Digital Transformation & Macroeconomics.", zh: "关于区块链、AI、大数据、数字化转型和宏观经济的 6 个官方精选播放列表。" })}
              </p>
            </div>
            <a
              href="https://www.youtube.com/@vn-economics"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-editorial-teal hover:underline shrink-0"
            >
              <PlayCircle className="w-4 h-4" />
              <span>@vn-economics</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 no-scrollbar -mx-4 px-4 pb-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0 sm:gap-4">
            {youtubePlaylists.map((pl) => (
              <a
                key={pl.videoId}
                href={pl.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[62%] shrink-0 snap-start sm:w-auto group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-editorial-teal transition-all flex flex-col"
              >
                <div className="relative aspect-video bg-ink-900 overflow-hidden">
                  <img
                    src={`https://i.ytimg.com/vi/${pl.videoId}/hqdefault.jpg`}
                    alt={pl.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-ink-950/25 group-hover:bg-ink-950/10 transition-colors flex items-center justify-center">
                    <PlayCircle className="w-9 h-9 text-white drop-shadow" />
                  </div>
                </div>
                <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-editorial-teal dark:text-emerald-400">
                      {pl.tag}
                    </div>
                    <h3 className="font-semibold text-xs sm:text-sm text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal line-clamp-2 leading-snug">
                      {pl.title}
                    </h3>
                  </div>
                  <span className="text-[11px] text-ink-500 inline-flex items-center gap-1">
                    {tx({ vi: "Xem chuỗi video", en: "Watch series", zh: "观看系列视频" })}{' '}
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* 8B. 6 VNEconomics Ecosystem Websites (Balanced 3x2 Grid) */}
        <div className="space-y-4 sm:space-y-5 pt-4 border-t border-paper-300 dark:border-ink-800">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
              {t('home.vibecodeHeading')}
            </h2>
            <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
              {tx({ vi: "Các chuyên trang vệ tinh phục vụ thi đánh giá năng lực, thực hành VibeCode, tra cứu tạp chí khoa học, IELTS & nông nghiệp số.", en: "Specialized satellite platforms for online exams, VibeCoding, academic journal verification, IELTS & AgriTech.", zh: "用于在线考试、VibeCoding、学术期刊验证、IELTS 和农业科技的专业卫星平台。" })}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {vibecodeProjects.map((proj) => (
              <a
                key={proj.url}
                href={proj.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-editorial-teal transition-all flex flex-row sm:flex-col"
              >
                <div className="relative w-24 shrink-0 sm:w-auto sm:h-44 bg-paper-200 dark:bg-ink-800 overflow-hidden border-r sm:border-r-0 sm:border-b border-paper-200 dark:border-ink-800">
                  {proj.image ? (
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      className="absolute inset-0 sm:static w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 sm:static w-full h-full bg-gradient-to-br from-ink-900 via-ink-800 to-editorial-teal/90 flex flex-col items-center justify-center p-2 sm:p-6 text-paper-50 text-center gap-2.5 group-hover:scale-[1.02] transition-transform duration-300">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl border border-white/20 bg-white/10 flex items-center justify-center font-serif text-base sm:text-lg font-bold tracking-tight">
                        {proj.monogram}
                      </div>
                      <span className="hidden sm:inline text-xs font-mono text-paper-200">{proj.domain}</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0 p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1 sm:space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                      <span className="font-mono text-ink-500 dark:text-ink-400 truncate">
                        {proj.domain}
                      </span>
                      <span className="font-semibold text-editorial-teal dark:text-emerald-400 shrink-0">
                        {proj.badge}
                      </span>
                    </div>
                    <h3 className="font-serif text-[15px] sm:text-lg font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal line-clamp-2 leading-snug">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-2 leading-relaxed">
                      {proj.desc}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex text-xs font-semibold text-editorial-teal items-center gap-1">
                    {tx({ vi: "Truy cập nền tảng", en: "Visit platform", zh: "访问平台" })}{' '}
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 9. EDITORIAL MISSION & COLOPHON */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-200/70 dark:bg-ink-900 p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
              {t('home.aboutTitle')}
            </h2>
            <p className="text-sm sm:text-base text-ink-700 dark:text-ink-300 leading-relaxed max-w-[62ch]">
              {t('home.aboutDesc')}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-2 text-xs font-semibold">
              <Link to="/ve-chung-toi/" className="text-editorial-teal hover:underline">
                {tx({ vi: "Sứ mệnh & Ban biên tập →", en: "Editorial Mission & Faculty →", zh: "编辑使命与教职团队 →" })}
              </Link>
              <Link to="/hop-tac-dang-bai/" className="text-ink-800 dark:text-paper-200 hover:underline">
                {tx({ vi: "Hợp tác gửi bài nghiên cứu →", en: "Submit Research Article →", zh: "提交研究文章 →" })}
              </Link>
              <Link to="/contact/" className="text-ink-800 dark:text-paper-200 hover:underline">
                {tx({ vi: "Liên hệ →", en: "Contact VNEconomics →", zh: "联系 VNEconomics →" })}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3.5">
            <blockquote className="p-4 sm:p-5 rounded-xl bg-paper-50 dark:bg-ink-950 border border-paper-300 dark:border-ink-800 space-y-2">
              <p className="font-serif italic text-sm sm:text-base text-ink-900 dark:text-paper-100 leading-[1.45] pb-1">
                {tx({ vi: "“Công nghệ định hình lại cách nền kinh tế vận hành và phân bổ niềm tin. Chủ động tiếp cận tri thức mở hôm nay là cách tốt nhất để không bị bỏ lại phía sau.”", en: "“Technology reshapes how economies allocate capital and trust. Starting early with open knowledge keeps learners and businesses ahead.”", zh: "“技术重塑了经济体分配资本和信任的方式。尽早接触开放知识能让学习者和企业保持领先。”" })}
              </p>
              <footer className="text-xs font-medium text-ink-500 dark:text-ink-400">
                {tx({ vi: "Ban Biên tập VNEconomics · Nghiên cứu Kinh tế số Ứng dụng", en: "VNEconomics Editorial Board · Applied Digital Economy", zh: "VNEconomics 编辑委员会 · 应用数字经济学" })}
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
    </div>
  );
};
