import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route, useParams } from 'react-router-dom';
import { ThemeProvider } from './core/context/ThemeContext.tsx';
import { LanguageProvider } from './core/i18n/index.ts';
import { Layout } from './core/ui/Layout.tsx';
import { ErrorBoundary } from './core/ui/ErrorBoundary.tsx';
import { PageSkeleton } from './core/ui/Skeleton.tsx';

// Code-splitting theo từng phân hệ để giữ First Load JS nhẹ (< 2s LCP)
const HomePage = lazy(() => import('./features/home/HomePage.tsx').then((m) => ({ default: m.HomePage })));
const PillarPage = lazy(() => import('./features/blog/PillarPage.tsx').then((m) => ({ default: m.PillarPage })));
const PostDetailPage = lazy(() => import('./features/blog/PostDetailPage.tsx').then((m) => ({ default: m.PostDetailPage })));
const LibraryPage = lazy(() => import('./features/library/LibraryPage.tsx').then((m) => ({ default: m.LibraryPage })));
const OpenResourcesPage = lazy(() => import('./features/library/OpenResourcesPage.tsx').then((m) => ({ default: m.OpenResourcesPage })));
const AcademyPage = lazy(() => import('./features/academy/AcademyPage.tsx').then((m) => ({ default: m.AcademyPage })));
const DigitalCompetencePage = lazy(() =>
  import('./features/digital-competence/DigitalCompetencePage.tsx').then((m) => ({ default: m.DigitalCompetencePage })),
);
const GlossaryPage = lazy(() => import('./features/glossary/GlossaryPage.tsx').then((m) => ({ default: m.GlossaryPage })));
const GameHubPage = lazy(() => import('./features/game/GameHubPage.tsx').then((m) => ({ default: m.GameHubPage })));
const TestnetSwapPage = lazy(() => import('./features/sim/TestnetSwapPage.tsx').then((m) => ({ default: m.TestnetSwapPage })));
const CryptoExchangePage = lazy(() => import('./features/sim/CryptoExchangePage.tsx').then((m) => ({ default: m.CryptoExchangePage })));
const StockExchangePage = lazy(() => import('./features/sim/StockExchangePage.tsx').then((m) => ({ default: m.StockExchangePage })));
const CommodityExchangePage = lazy(() => import('./features/sim/CommodityExchangePage.tsx').then((m) => ({ default: m.CommodityExchangePage })));
const ForexExchangePage = lazy(() => import('./features/sim/ForexExchangePage.tsx').then((m) => ({ default: m.ForexExchangePage })));
const CarbonExchangePage = lazy(() => import('./features/sim/CarbonExchangePage.tsx').then((m) => ({ default: m.CarbonExchangePage })));
const MonetaryPolicyPage = lazy(() => import('./features/sim/MonetaryPolicyPage.tsx').then((m) => ({ default: m.MonetaryPolicyPage })));
const MacroLabPage = lazy(() => import('./features/sim/MacroLabPage.tsx').then((m) => ({ default: m.MacroLabPage })));
const DefiLabPage = lazy(() => import('./features/sim/DefiLabPage.tsx').then((m) => ({ default: m.DefiLabPage })));
const DaoLabPage = lazy(() => import('./features/sim/DaoLabPage.tsx').then((m) => ({ default: m.DaoLabPage })));
const SeoLabPage = lazy(() => import('./features/sim/SeoLabPage.tsx').then((m) => ({ default: m.SeoLabPage })));
const PlatformLabPage = lazy(() => import('./features/sim/PlatformLabPage.tsx').then((m) => ({ default: m.PlatformLabPage })));
const MarketingSimPage = lazy(() => import('./features/sim/MarketingSimPage.tsx').then((m) => ({ default: m.MarketingSimPage })));
const StartupLabPage = lazy(() => import('./features/sim/StartupLabPage.tsx').then((m) => ({ default: m.StartupLabPage })));
const PersonalFinancePage = lazy(() => import('./features/sim/PersonalFinancePage.tsx').then((m) => ({ default: m.PersonalFinancePage })));
const InvestmentScenarioPage = lazy(() => import('./features/sim/InvestmentScenarioPage.tsx').then((m) => ({ default: m.InvestmentScenarioPage })));
const RetirementDecisionPage = lazy(() => import('./features/sim/RetirementDecisionPage.tsx').then((m) => ({ default: m.RetirementDecisionPage })));
const TokenomicsPage = lazy(() => import('./features/sim/TokenomicsPage.tsx').then((m) => ({ default: m.TokenomicsPage })));
const EcomOpsPage = lazy(() => import('./features/sim/EcomOpsPage.tsx').then((m) => ({ default: m.EcomOpsPage })));
const GameTheoryPage = lazy(() => import('./features/sim/GameTheoryPage.tsx').then((m) => ({ default: m.GameTheoryPage })));
const SafetyLabPage = lazy(() => import('./features/sim/SafetyLabPage.tsx').then((m) => ({ default: m.SafetyLabPage })));
const BehaviorLabPage = lazy(() => import('./features/sim/BehaviorLabPage.tsx').then((m) => ({ default: m.BehaviorLabPage })));
const AIDataLabPage = lazy(() => import('./features/sim/AIDataLabPage.tsx').then((m) => ({ default: m.AIDataLabPage })));
const BlockchainSimPage = lazy(() => import('./features/sim/blockchain/BlockchainSimPage.tsx').then((m) => ({ default: m.BlockchainSimPage })));
const AcademicCouncilPage = lazy(() => import('./features/sim/AcademicCouncilPage.tsx').then((m) => ({ default: m.AcademicCouncilPage })));
const SimLabsPage = lazy(() => import('./features/sim/SimLabsPage.tsx').then((m) => ({ default: m.SimLabsPage })));
const SkillsMarketplacePage = lazy(() => import('./features/skills/SkillsMarketplacePage.tsx').then((m) => ({ default: m.SkillsMarketplacePage })));
const TechMallPage = lazy(() => import('./features/tech-mall/TechMallPage.tsx').then((m) => ({ default: m.TechMallPage })));
const PracticeArenaPage = lazy(() => import('./features/practice/PracticeArenaPage.tsx').then((m) => ({ default: m.PracticeArenaPage })));
const AILabPage = lazy(() => import('./features/ai/AILabPage.tsx').then((m) => ({ default: m.AILabPage })));
const AdminPage = lazy(() => import('./features/admin/AdminPage.tsx').then((m) => ({ default: m.AdminPage })));
const MarketHubPage = lazy(() => import('./features/market/MarketHubPage.tsx').then((m) => ({ default: m.MarketHubPage })));
const WorldPage = lazy(() => import('./features/market/world/WorldPage.tsx').then((m) => ({ default: m.WorldPage })));
const SilverPage = lazy(() => import('./features/market/silver/SilverPage.tsx').then((m) => ({ default: m.SilverPage })));
const CalendarPage = lazy(() => import('./features/market/calendar/CalendarPage.tsx').then((m) => ({ default: m.CalendarPage })));
const RealEstatePage = lazy(() => import('./features/market/realestate/RealEstatePage.tsx').then((m) => ({ default: m.RealEstatePage })));
const CarbonPage = lazy(() => import('./features/market/carbon/CarbonPage.tsx').then((m) => ({ default: m.CarbonPage })));
const PredictionMarketPage = lazy(() => import('./features/predictions/PredictionMarketPage.tsx').then((m) => ({ default: m.PredictionMarketPage })));
const InternationalNewsPage = lazy(() => import('./features/news/InternationalNewsPage.tsx').then((m) => ({ default: m.InternationalNewsPage })));
const VietnamEconomicNewsPage = lazy(() => import('./features/news/VietnamEconomicNewsPage.tsx').then((m) => ({ default: m.VietnamEconomicNewsPage })));
const DigitalAssetNewsPage = lazy(() => import('./features/news/DigitalAssetNewsPage.tsx').then((m) => ({ default: m.DigitalAssetNewsPage })));
const VietnamDigitalAssetLegalPage = lazy(() => import('./features/legal/VietnamDigitalAssetLegalPage.tsx').then((m) => ({ default: m.VietnamDigitalAssetLegalPage })));
const AiNewsPage = lazy(() => import('./features/news/AiNewsPage.tsx').then((m) => ({ default: m.AiNewsPage })));
const StaticContentPage = lazy(() => import('./features/pages/StaticContentPage.tsx').then((m) => ({ default: m.StaticContentPage })));
const FounderPage = lazy(() => import('./features/pages/FounderPage.tsx').then((m) => ({ default: m.FounderPage })));
const Web3HubPage = lazy(() => import('./features/web3/hub/Web3HubPage.tsx').then((m) => ({ default: m.Web3HubPage })));
const VerifyNftPage = lazy(() => import('./features/web3/VerifyNftPage.tsx').then((m) => ({ default: m.VerifyNftPage })));
const AccountPage = lazy(() => import('./features/account/AccountPage.tsx').then((m) => ({ default: m.AccountPage })));
const PublicProfilePage = lazy(() => import('./features/account/PublicProfilePage.tsx').then((m) => ({ default: m.PublicProfilePage })));
const MyBookshelfPage = lazy(() => import('./features/bookshelf/MyBookshelfPage.tsx').then((m) => ({ default: m.MyBookshelfPage })));
const PublicNftBookshelfPage = lazy(() => import('./features/bookshelf/PublicNftBookshelfPage.tsx').then((m) => ({ default: m.PublicNftBookshelfPage })));

const STATIC_PAGE_SLUGS = [
  've-chung-toi',
  'contact',
  'hop-tac-dang-bai',
  'bao-gia-quang-cao',
  'terms-of-use',
  'privacy-and-cookie-policy',
  'tai-nguyen-giao-duc-mo',
  'giao-duc-mo',
  'lamo-edusystem',
  'blocktree',
  'drep',
  'drep-la-gi',
  'huong-dan-uy-quyen-cho-drep',
  'vietnam-cardano-blockchain-map',
  'cardano-catalyst-viet-nam',
  'cardano-annual-market-report',
  'world-mobile-token-viet-nam',
  'kols-blockchain-crypto-vietnam',
  'san-giao-dich-tien-ma-hoa',
  'pi-network',
] as const;

const LEGACY_PAGE_REDIRECTS: ReadonlyArray<[string, string]> = [
  ['shop', '/thu-vien-sach/'],
  ['cua-hang', '/thu-vien-sach/'],
  ['tai-lieu', '/thu-vien-sach/'],
  ['sach-blockchain-cryptocurrency', '/thu-vien-sach/'],
  ['checkout', '/thu-vien-sach/'],
  ['purchase-history', '/thu-vien-sach/'],
  ['transaction-failed', '/thu-vien-sach/'],
  ['purchase-confirmation', '/thu-vien-sach/'],
  ['khoa-hoc', '/hoc-vien/'],
  ['hoc-vien-blockchain', '/hoc-vien/'],
  ['e-learning', '/hoc-vien/'],
  ['become_a_teacher', '/hoc-vien/'],
  ['instructor', '/hoc-vien/'],
  ['instructors', '/hoc-vien/'],
  ['blockchain', '/blockchain-tai-san-so/'],
  ['blockchain-2', '/blockchain-tai-san-so/'],
  ['kien-thuc-blockchain', '/blockchain-tai-san-so/'],
  ['tien-ma-hoa', '/blockchain-tai-san-so/'],
  ['cardano-ada', '/blockchain-tai-san-so/'],
  ['kinh-te-ky-thuat-so', '/kinh-te-so/'],
  ['nghien-cuu', '/nghien-cuu-khoa-hoc/'],
  ['phuong-phap-nghien-cuu', '/nghien-cuu-khoa-hoc/'],
  ['blog', '/'],
  ['vne-blogs', '/'],
  ['tin-tuc', '/tin-quoc-te/'],
  ['my-account', '/learn-and-earn/'],
  ['learn-profile', '/learn-and-earn/'],
  ['learn-log-out', '/learn-and-earn/'],
  ['learn-check-out', '/learn-and-earn/'],
];

const LegacyUserRedirect: React.FC = () => {
  const { username } = useParams<{ username?: string }>();
  return <Navigate to={username ? `/user/${username}` : '/user/'} replace />;
};

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <Layout>
        <ErrorBoundary>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />

            {/* 5 Topic Pillars */}
            <Route path="/kinh-te-so/*" element={<PillarPage pillarSlug="kinh-te-so" />} />
            <Route path="/blockchain-tai-san-so/*" element={<PillarPage pillarSlug="blockchain-tai-san-so" />} />
            <Route path="/ai-cong-nghe/*" element={<PillarPage pillarSlug="ai-cong-nghe" />} />
            <Route path="/digital-marketing/*" element={<PillarPage pillarSlug="digital-marketing" />} />
            <Route path="/nghien-cuu-khoa-hoc/*" element={<PillarPage pillarSlug="nghien-cuu-khoa-hoc" />} />

            {/* Library, Academy, Glossary */}
            <Route path="/thu-vien-sach/*" element={<LibraryPage />} />
            <Route path="/nguon-hoc-lieu-mo/*" element={<OpenResourcesPage />} />
            <Route path="/tu-sach-cong-cong/*" element={<PublicNftBookshelfPage />} />
            <Route path="/tu-sach-cua-toi/*" element={<MyBookshelfPage />} />
            <Route path="/product/:slug/*" element={<LibraryPage />} />
            <Route path="/danh-gia-nang-luc-so/*" element={<DigitalCompetencePage />} />
            <Route path="/hoc-vien/danh-gia-nang-luc-so/*" element={<Navigate to="/danh-gia-nang-luc-so/" replace />} />
            <Route path="/hoc-vien/*" element={<AcademyPage />} />
            <Route path="/course/:slug/*" element={<AcademyPage />} />
            <Route path="/tu-dien/*" element={<GlossaryPage />} />
            <Route path="/ai-skills" element={<SkillsMarketplacePage />} />
            <Route path="/ai-skills/*" element={<SkillsMarketplacePage />} />
            <Route path="/san-cong-nghe" element={<TechMallPage />} />
            <Route path="/san-cong-nghe/:slug/*" element={<TechMallPage />} />
            <Route path="/san-cong-nghe/*" element={<TechMallPage />} />

            {/* Market Data Hub (Overview + 7 dedicated realtime data pages) & Economic News */}
            <Route path="/tin-kinh-te-viet-nam/theo-ngay/*" element={<VietnamEconomicNewsPage cadenceFilter="daily" />} />
            <Route path="/tin-kinh-te-viet-nam/theo-tuan/*" element={<VietnamEconomicNewsPage cadenceFilter="weekly" />} />
            <Route path="/tin-kinh-te-viet-nam/theo-thang/*" element={<VietnamEconomicNewsPage cadenceFilter="monthly" />} />
            <Route path="/tin-kinh-te-viet-nam/theo-nam/*" element={<VietnamEconomicNewsPage cadenceFilter="yearly" />} />
            <Route path="/tin-kinh-te-viet-nam/*" element={<VietnamEconomicNewsPage />} />
            <Route path="/tin-tai-san-so/theo-ngay/*" element={<DigitalAssetNewsPage cadenceFilter="daily" />} />
            <Route path="/tin-tai-san-so/theo-tuan/*" element={<DigitalAssetNewsPage cadenceFilter="weekly" />} />
            <Route path="/tin-tai-san-so/theo-thang/*" element={<DigitalAssetNewsPage cadenceFilter="monthly" />} />
            <Route path="/tin-tai-san-so/theo-nam/*" element={<DigitalAssetNewsPage cadenceFilter="yearly" />} />
            <Route path="/tin-tai-san-so/*" element={<DigitalAssetNewsPage />} />
            <Route path="/phap-ly-tai-san-so/*" element={<VietnamDigitalAssetLegalPage />} />
            <Route path="/tin-tri-tue-nhan-tao/theo-ngay/*" element={<AiNewsPage cadenceFilter="daily" />} />
            <Route path="/tin-tri-tue-nhan-tao/theo-tuan/*" element={<AiNewsPage cadenceFilter="weekly" />} />
            <Route path="/tin-tri-tue-nhan-tao/theo-thang/*" element={<AiNewsPage cadenceFilter="monthly" />} />
            <Route path="/tin-tri-tue-nhan-tao/theo-nam/*" element={<AiNewsPage cadenceFilter="yearly" />} />
            <Route path="/tin-tri-tue-nhan-tao/*" element={<AiNewsPage />} />
            <Route path="/tin-quoc-te/*" element={<InternationalNewsPage />} />
            <Route path="/thi-truong/vi-mo-hang-hoa/*" element={<MarketHubPage marketType="macro" />} />
            <Route path="/thi-truong/defi-onchain/*" element={<MarketHubPage marketType="defi" />} />
            <Route path="/thi-truong/defi-cardano/*" element={<Navigate to="/thi-truong/defi-onchain/" replace />} />
            <Route path="/thi-truong/*" element={<MarketHubPage marketType="overview" />} />
            <Route path="/gia-nong-san/*" element={<MarketHubPage marketType="agri" />} />
            <Route path="/gia-vang/*" element={<MarketHubPage marketType="gold" />} />
            <Route path="/gia-crypto/*" element={<MarketHubPage marketType="crypto" />} />
            <Route path="/ty-gia-ngoai-te/*" element={<MarketHubPage marketType="forex" />} />
            <Route path="/quy-mo-etf-trai-phieu/*" element={<MarketHubPage marketType="funds" />} />
            <Route path="/lai-suat-ngan-hang/*" element={<MarketHubPage marketType="interest_rate" />} />
            <Route path="/lai-suat-vay-ngan-hang/*" element={<MarketHubPage marketType="interest_rate" />} />
            <Route path="/gia-xang-dau/*" element={<MarketHubPage marketType="fuel" />} />
            <Route path="/gia-chung-khoan/*" element={<MarketHubPage marketType="stock" />} />
            <Route path="/chung-khoan-the-gioi/*" element={<WorldPage />} />
            <Route path="/gia-bac/*" element={<SilverPage />} />
            <Route path="/lich-kinh-te/*" element={<CalendarPage />} />
            <Route path="/gia-bat-dong-san/*" element={<RealEstatePage />} />
            <Route path="/gia-tin-chi-carbon/*" element={<CarbonPage />} />
            <Route path="/du-bao/*" element={<PredictionMarketPage />} />

            {/* Game, Sim Labs, Testnet Swap, Web3 Multi-chain, AI BYOK & Verify */}
            <Route path="/learn-and-earn/*" element={<GameHubPage />} />
            <Route path="/mo-phong/testnet-swap/*" element={<TestnetSwapPage />} />
            <Route path="/mo-phong/san-crypto/*" element={<CryptoExchangePage />} />
            <Route path="/mo-phong/san-chung-khoan/*" element={<StockExchangePage />} />
            <Route path="/mo-phong/san-hang-hoa/*" element={<CommodityExchangePage />} />
            <Route path="/mo-phong/san-ngoai-hoi/*" element={<ForexExchangePage />} />
            <Route path="/mo-phong/san-tin-chi-carbon/*" element={<CarbonExchangePage />} />
            <Route path="/mo-phong/san-vi-mo/*" element={<MacroLabPage />} />
            <Route path="/mo-phong/chinh-sach-tien-te/*" element={<MonetaryPolicyPage />} />
            <Route path="/mo-phong/defi-lab/*" element={<DefiLabPage />} />
            <Route path="/mo-phong/dao-drep/*" element={<DaoLabPage />} />
            <Route path="/mo-phong/seo-tim-kiem-ai/*" element={<SeoLabPage />} />
            <Route path="/mo-phong/kinh-te-nen-tang/*" element={<PlatformLabPage />} />
            <Route path="/mo-phong/marketing-sim/*" element={<MarketingSimPage />} />
            <Route path="/mo-phong/khoi-nghiep-goi-von/*" element={<StartupLabPage />} />
            <Route path="/mo-phong/tai-chinh-ca-nhan/*" element={<PersonalFinancePage />} />
            <Route path="/mo-phong/tinh-huong-dau-tu/*" element={<InvestmentScenarioPage />} />
            <Route path="/mo-phong/quyet-dinh-nghi-huu/*" element={<RetirementDecisionPage />} />
            <Route path="/mo-phong/tokenomics/*" element={<TokenomicsPage />} />
            <Route path="/mo-phong/van-hanh-thuong-mai-dien-tu/*" element={<EcomOpsPage />} />
            <Route path="/mo-phong/ly-thuyet-tro-choi-dau-gia/*" element={<GameTheoryPage />} />
            <Route path="/mo-phong/an-toan-so/*" element={<SafetyLabPage />} />
            <Route path="/mo-phong/kinh-te-hoc-hanh-vi/*" element={<BehaviorLabPage />} />
            <Route path="/mo-phong/ai-data-lab/*" element={<AIDataLabPage />} />
            <Route path="/mo-phong/hoi-dong-khoa-hoc/*" element={<AcademicCouncilPage />} />
            <Route path="/mo-phong/blockchain/*" element={<BlockchainSimPage />} />
            <Route path="/mo-phong-blockchain/*" element={<Navigate to="/mo-phong/blockchain/" replace />} />
            <Route path="/mo-phong/:labSlug/*" element={<SimLabsPage />} />
            <Route path="/luyen-tap/*" element={<PracticeArenaPage />} />
            <Route path="/tai-khoan/*" element={<AccountPage />} />
            <Route path="/user" element={<PublicProfilePage />} />
            <Route path="/user/" element={<PublicProfilePage />} />
            <Route path="/user/:username/*" element={<PublicProfilePage />} />
            <Route path="/u/:username/*" element={<LegacyUserRedirect />} />
            <Route path="/web3-hub/*" element={<Web3HubPage />} />
            <Route path="/cardano-hub/*" element={<Navigate to="/web3-hub/" replace />} />
            <Route path="/verify/:id" element={<VerifyNftPage />} />
            <Route path="/ai-lab/*" element={<AILabPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="/founder/*" element={<FounderPage />} />

            {/* 20 Redesigned Standalone Content Pages */}
            {STATIC_PAGE_SLUGS.map((slug) => (
              <Route
                key={slug}
                path={`/${slug}/*`}
                element={<StaticContentPage forcedSlug={slug} />}
              />
            ))}

            {/* 29 Legacy WP/WooCommerce/LearnPress Utility Redirects */}
            {LEGACY_PAGE_REDIRECTS.map(([fromSlug, toTarget]) => (
              <Route
                key={fromSlug}
                path={`/${fromSlug}/*`}
                element={<Navigate to={toTarget} replace />}
              />
            ))}

            {/* Catch-all cho 216 bài viết giữ nguyên slug gốc /<slug>/ */}
            <Route path="/:slug/*" element={<PostDetailPage />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </Layout>
    </ThemeProvider>
    </LanguageProvider>
  );
}
