import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../core/i18n/index.ts';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookMarked,
  BrainCircuit,
  Coins,
  Cpu,
  FlaskConical,
  Landmark,
  Layers,
  Scale,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  FALLBACK_MARKET_BUNDLE,
  fetchMarketBundle,
  getCachedMarketBundle,
  subscribeBinanceRealtime,
  type MarketBundle,
} from '../market/marketFeedService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

export function useHomeLiveMarket() {
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    let mounted = true;
    void fetchMarketBundle(false).then((next) => {
      if (mounted) setBundle(next);
    });

    const unsub = subscribeBinanceRealtime(
      ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'PAXGUSDT'],
      (symbol, price, changePercent24h) => {
        if (!mounted) return;
        setWsConnected(true);
        setBundle((prev) => {
          const fallbackTicker =
            prev.crypto.tickers[symbol] || FALLBACK_MARKET_BUNDLE.crypto.tickers[symbol];
          const nextTickers = {
            ...prev.crypto.tickers,
            [symbol]: {
              ...fallbackTicker,
              symbol,
              price,
              changePercent24h,
            },
          };
          let nextGold = prev.gold;
          if (symbol === 'PAXGUSDT') {
            const usdVnd = prev.forex.usdVnd || 25450;
            const globalVndPerTael = Math.round(price * 1.20565303 * usdVnd);
            const sjcSell =
              prev.gold.vnGoldItems.length > 0
                ? prev.gold.sjcReferenceSellVnd
                : Math.round(globalVndPerTael * 1.042);
            nextGold = {
              ...prev.gold,
              xauUsd: price,
              xauChange24h: changePercent24h,
              globalVndPerTael,
              sjcReferenceSellVnd: sjcSell,
              spreadVnd: sjcSell - globalVndPerTael,
            };
          }
          return {
            ...prev,
            crypto: { ...prev.crypto, tickers: nextTickers },
            gold: nextGold,
          };
        });
      },
    );

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  return { bundle, wsConnected };
}

export const HomeLiveMarketBar: React.FC<{
  bundle: MarketBundle;
  wsConnected: boolean;
  isEn: boolean;
  label: string;
}> = ({ bundle, wsConnected, isEn, label }) => {
  const { lang } = useTranslation();
  const isZh = lang === 'zh';
  const items = useMemo(() => {
    const btc = bundle.crypto.tickers.BTCUSDT;
    const ada = bundle.crypto.tickers.ADAUSDT;
    const sjcMillion = (bundle.gold.sjcReferenceSellVnd || 86500000) / 1_000_000;
    const topBankRate =
      bundle.rates.banks.length > 0
        ? Math.max(...bundle.rates.banks.map((b) => b.online?.m12 || b.m12 || 0))
        : 6.1;
    const defiBillion = (bundle.defi.totalDefiTvlUsd || 118_000_000_000) / 1e9;

    return [
      {
        path: '/gia-vang/',
        name: tx({ vi: "Vàng SJC", en: "SJC Gold", zh: "SJC 金条" }),
        value: isZh ? `${sjcMillion.toFixed(1)}M VND` : isEn ? `${sjcMillion.toFixed(1)}M VND` : `${sjcMillion.toFixed(2)} tr/lượng`,
        delta: bundle.gold.xauChange24h,
      },
      {
        path: '/gia-crypto/',
        name: 'BTC/USD',
        value: `$${Math.round(btc?.price || 95000).toLocaleString('en-US')}`,
        delta: btc?.changePercent24h ?? 0,
      },
      {
        path: '/gia-crypto/',
        name: 'ADA/USD',
        value: `$${(ada?.price || 0.98).toFixed(4)}`,
        delta: ada?.changePercent24h ?? 0,
      },
      {
        path: '/ty-gia-ngoai-te/',
        name: 'USD/VND',
        value: Math.round(bundle.forex.usdVnd || 25450).toLocaleString('en-US'),
        delta: null as number | null,
      },
      {
        path: '/lai-suat-ngan-hang/',
        name: tx({ vi: "Lãi TK 12T", en: "Top 12M Rate", zh: "12个月存款利率" }),
        value: `${topBankRate.toFixed(2)}%/yr`,
        delta: null as number | null,
      },
      {
        path: '/thi-truong/defi-onchain/',
        name: 'DeFi TVL',
        value: `$${defiBillion.toFixed(1)}B`,
        delta: null as number | null,
      },
    ];
  }, [bundle, isEn, isZh]);

  return (
    <section
      aria-label={label}
      className="border-b border-paper-300 dark:border-ink-800 bg-paper-50/90 dark:bg-ink-900/90 backdrop-blur-sm"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-3 overflow-x-auto text-xs">
        <Link
          to="/thi-truong/"
          className="inline-flex items-center gap-1.5 font-semibold text-ink-900 dark:text-paper-100 shrink-0 pr-3 border-r border-paper-300 dark:border-ink-700 hover:text-editorial-teal transition-colors"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-editorial-teal'
            }`}
          />
          <span>{label}</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3 flex-1 min-w-max">
          {items.map((item) => {
            const isPos = (item.delta ?? 0) >= 0;
            return (
              <Link
                key={item.name}
                to={item.path}
                className="group inline-flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-paper-200/80 dark:hover:bg-ink-800 transition-colors"
              >
                <span className="font-medium text-ink-500 dark:text-ink-400 group-hover:text-ink-900 dark:group-hover:text-paper-100 transition-colors">
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-ink-950 dark:text-paper-50 tabular-nums">
                  {item.value}
                </span>
                {item.delta !== null && Number.isFinite(item.delta) && (
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPos ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isPos ? '+' : ''}
                    {item.delta.toFixed(2)}%
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <Link
          to="/thi-truong/"
          className="hidden xl:inline-flex items-center gap-1 font-semibold text-editorial-teal hover:underline shrink-0 pl-2"
        >
          <span>{tx({ vi: "8 Bảng dữ liệu", en: "All 8 Boards", zh: "全部 8 个数据面板" })}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};

export const HomeInteractiveLabsBento: React.FC<{ isEn: boolean }> = ({ isEn }) => {
  const { lang } = useTranslation();
  const isZh = lang === 'zh';
  const sixSpecializedLabs = useMemo(
    () =>
      isZh
        ? [
            {
              to: '/mo-phong/san-vi-mo/',
              icon: BarChart3,
              tag: '6 大机构量化模型',
              title: '量化宏观与投资组合实验室',
              desc: '运用马科维茨 MPT、参数法 VaR/CVaR、蒙特卡洛 GBM 与凯利公式进行资产压力测试。',
            },
            {
              to: '/mo-phong/hoi-dong-khoa-hoc/',
              icon: Scale,
              tag: '9 课 · Crossref',
              title: '学术同行评审委员会',
              desc: '9 课：研究空白、样本量、CR/AVE/HTMT、p 值操纵、撤稿核查，并担任审稿人评审 6 份稿件。',
            },
            {
              to: '/mo-phong/ai-data-lab/',
              icon: BrainCircuit,
              tag: '真实模型 · 真实数据',
              title: 'AI 与数据实验室',
              desc: '在浏览器中训练逻辑回归、随机森林与 RAG：UCI 信用数据、VN 指数与比特币、PSI 漂移监控，共 7 课。',
            },
            {
              to: '/mo-phong/marketing-sim/',
              icon: Layers,
              tag: '8 课 · MMM · Uplift',
              title: '营销实验室与 CMO 竞技场',
              desc: '平台费与保本 ROAS、广告竞价、A/B 与 uplift（真实 Hillstrom 数据）、MMM、归因与 LTV，模型真实运行。',
            },
            {
              to: '/du-bao/',
              icon: Target,
              tag: '测试网预言机',
              title: '概率预测市场',
              desc: '使用零成本测试网签名预测宏观经济、加密货币与央行政策走向。',
            },
            {
              to: '/luyen-tap/',
              icon: Sparkles,
              tag: 'SM-2 主动回忆',
              title: '实战练习场与错题库',
              desc: '通过间隔重复闪卡 (SM-2) 与诊断型理解测验掌握核心经济与技术概念。',
            },
          ]
        : isEn
        ? [
            {
              to: '/mo-phong/san-vi-mo/',
              icon: BarChart3,
              tag: '6 Institutional Models',
              title: 'Quantitative Macro & Portfolio Lab',
              desc: 'Stress-test assets with Markowitz MPT, Parametric VaR/CVaR, Monte Carlo GBM & Kelly Criterion.',
            },
            {
              to: '/mo-phong/hoi-dong-khoa-hoc/',
              icon: Scale,
              tag: '9 lessons · Crossref',
              title: 'Academic Peer-Review Council',
              desc: '9 lessons: research gaps, sample size, CR/AVE/HTMT, p-hacking, retraction checks, and six manuscripts to review.',
            },
            {
              to: '/mo-phong/ai-data-lab/',
              icon: BrainCircuit,
              tag: 'Real models · real data',
              title: 'AI & Data Lab',
              desc: 'Train logistic regression, random forests and RAG in your browser on UCI credit data, VN-Index and Bitcoin, with PSI drift monitoring. 7 lessons.',
            },
            {
              to: '/mo-phong/marketing-sim/',
              icon: Layers,
              tag: '8 lessons · MMM · Uplift',
              title: 'Marketing Lab & CMO Arena',
              desc: 'Marketplace fees & break-even ROAS, ad auctions, A/B and uplift on real Hillstrom data, MMM, attribution and LTV, with live models.',
            },
            {
              to: '/du-bao/',
              icon: Target,
              tag: 'Testnet Oracle',
              title: 'Probability Prediction Market',
              desc: 'Forecast macro, crypto, and central-bank outcomes with 0-cost Testnet signatures.',
            },
            {
              to: '/luyen-tap/',
              icon: Sparkles,
              tag: 'SM-2 Active Recall',
              title: 'Practice Arena & Mistake Vault',
              desc: 'Master concepts via Spaced Repetition flashcards and diagnostic comprehension quizzes.',
            },
          ]
        : [
            {
              to: '/mo-phong/san-vi-mo/',
              icon: BarChart3,
              tag: '6 Mô hình Định lượng',
              title: 'Phòng Định lượng & Danh mục Vĩ mô',
              desc: 'Kiểm định cú sốc lãi suất và tối ưu danh mục bằng Markowitz MPT, VaR/CVaR, Monte Carlo & Kelly.',
            },
            {
              to: '/mo-phong/hoi-dong-khoa-hoc/',
              icon: Scale,
              tag: '9 bài · Crossref',
              title: 'Hội đồng Phản biện Khoa học',
              desc: '9 bài: khoảng trống, cỡ mẫu, thang đo CR/AVE/HTMT, p-hacking, kiểm trích dẫn và 6 hồ sơ để tập phản biện.',
            },
            {
              to: '/mo-phong/ai-data-lab/',
              icon: BrainCircuit,
              tag: 'Mô hình thật · dữ liệu thật',
              title: 'Phòng Thí nghiệm AI & Dữ liệu',
              desc: 'Tự huấn luyện logistic, rừng ngẫu nhiên, RAG ngay trên trình duyệt với dữ liệu tín dụng UCI, VN-Index, Bitcoin và giám sát PSI. 7 bài.',
            },
            {
              to: '/mo-phong/marketing-sim/',
              icon: Layers,
              tag: '8 bài · MMM · Uplift',
              title: 'Phòng Thí nghiệm Marketing & Đấu trường CMO',
              desc: 'Phí sàn & ROAS hòa vốn, đấu giá quảng cáo, A/B và uplift trên dữ liệu Hillstrom thật, MMM, phân bổ đa điểm chạm và LTV.',
            },
            {
              to: '/du-bao/',
              icon: Target,
              tag: 'Testnet Oracle',
              title: 'Thị trường Dự báo Xác suất',
              desc: 'Dự báo biến động vĩ mô, lãi suất và tài sản số bằng chữ ký ví Testnet 0đ tiền thật.',
            },
            {
              to: '/luyen-tap/',
              icon: Sparkles,
              tag: 'Ghi nhớ Chủ động SM-2',
              title: 'Đấu trường Luyện tập & Kho Lỗi sai',
              desc: 'Ôn luyện kiến thức qua Flashcard lặp lại ngắt quãng (SM-2) và trắc nghiệm phân tích chuyên sâu.',
            },
          ],
    [isEn, isZh],
  );

  const exchangePills = isZh
    ? [
        { label: 'HOSE 与 HNX 股票', to: '/mo-phong/san-chung-khoan/' },
        { label: '实时加密货币 (BTC/ADA)', to: '/mo-phong/san-crypto/' },
        { label: '黄金与大宗商品', to: '/mo-phong/san-hang-hoa/' },
        { label: '银行间外汇交易台', to: '/mo-phong/san-ngoai-hoi/' },
        { label: '碳信用交易所 (ESG)', to: '/mo-phong/san-tin-chi-carbon/' },
        { label: '链上 DeFi 与 DAO 治理', to: '/mo-phong/defi-lab/' },
      ]
    : isEn
    ? [
        { label: 'HOSE & HNX Equities', to: '/mo-phong/san-chung-khoan/' },
        { label: 'Live Crypto (BTC/ADA)', to: '/mo-phong/san-crypto/' },
        { label: 'Gold & Oil Commodities', to: '/mo-phong/san-hang-hoa/' },
        { label: 'FX Interbank Desk', to: '/mo-phong/san-ngoai-hoi/' },
        { label: 'Carbon Credits (ESG)', to: '/mo-phong/san-tin-chi-carbon/' },
        { label: 'On-chain DeFi & DAO', to: '/mo-phong/defi-lab/' },
      ]
    : [
        { label: 'Chứng khoán HOSE & HNX', to: '/mo-phong/san-chung-khoan/' },
        { label: 'Sàn Crypto (BTC/ADA)', to: '/mo-phong/san-crypto/' },
        { label: 'Vàng & Hàng hóa', to: '/mo-phong/san-hang-hoa/' },
        { label: 'Ngoại hối Liên ngân hàng', to: '/mo-phong/san-ngoai-hoi/' },
        { label: 'Tín chỉ Carbon (ESG)', to: '/mo-phong/san-tin-chi-carbon/' },
        { label: 'DeFi & Quản trị DAO', to: '/mo-phong/defi-lab/' },
      ];

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
      <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
          {tx({ vi: "Hệ thống Phòng Thí nghiệm Mô phỏng & Thực hành 0đ", en: "Zero-Cost Interactive Financial & Research Labs", zh: "零成本互动金融与研究实验室" })}
        </h2>
        <p className="text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
          {tx({ vi: "Kết nối lý thuyết với thực tiễn qua luồng giá thị trường thật, 100 triệu đồng vốn mô phỏng và giao dịch Testnet minh bạch không rủi ro tài chính.", en: "Bridge theory and practice with live market feeds, 100M virtual capital, and verifiable Testnet execution without risking real money.", zh: "以实时市场数据、一亿虚拟资本和可验证的测试网执行，将理论与实践相结合，零真实资金风险。" })}
        </p>
      </div>

      {/* Top Asymmetric Row: 8-col Multi-Asset Exchanges + 4-col AI Skills & Public NFT Shelf */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-paper-300 dark:border-ink-800 bg-gradient-to-br from-paper-50 via-paper-100 to-[#CAE5EC]/35 dark:from-ink-900 dark:via-ink-900 dark:to-editorial-teal/15 p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-editorial-teal dark:text-emerald-400">
              <FlaskConical className="w-4 h-4" />
              <span>
                {tx({ vi: "6 Sàn Giao dịch Giá thực Mô phỏng · 1 VNE = 1.000 VNĐ", en: "6 Live-Synced Simulated Exchanges · 1 VNE = 1,000 VND", zh: "6 大实时同步模拟交易所 · 1 VNE = 1,000 VND" })}
              </span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Tổ hợp Sàn Giao dịch Đa Tài sản & Kinh tế Xanh", en: "Multi-Asset Paper Trading & On-Chain DeFi Sandbox", zh: "多资产模拟交易与链上 DeFi 沙盒" })}
            </h3>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 max-w-[62ch] leading-relaxed">
              {tx({ vi: "Trải nghiệm khớp lệnh biên độ trần/sàn chuẩn HOSE, chênh lệch Bid-Ask động, đòn bẩy quản trị rủi ro và khử phát thải Carbon ngay trên trình duyệt.", en: "Experience order-book slippage, dynamic bid-ask spreads, HOSE ceiling/floor bands, and Testnet staking directly in your browser.", zh: "在浏览器中体验订单簿滑点、动态买卖价差、HOSE 涨跌停板及测试网质押。" })}
            </p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-1">
              {exchangePills.map((pill) => (
                <Link
                  key={pill.to}
                  to={pill.to}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg bg-paper-50/90 dark:bg-ink-950/80 border border-paper-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-paper-100 hover:border-editorial-teal hover:text-editorial-teal transition-colors"
                >
                  <Activity className="w-3 h-3 shrink-0 text-editorial-teal dark:text-emerald-400" />
                  <span className="leading-tight">{pill.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 sm:pt-4 border-t border-paper-300/80 dark:border-ink-800">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-ink-600 dark:text-ink-400 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-editorial-amber dark:text-amber-400" />
                {tx({ vi: "Cấp bù 100 VNE/ngày", en: "100 VNE Daily Reset", zh: "每日重置 100 VNE" })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5 text-editorial-teal dark:text-emerald-400" />
                {tx({ vi: "Sepolia & Cardano Preprod", en: "Sepolia & Cardano Preprod", zh: "Sepolia 与 Cardano Preprod" })}
              </span>
            </div>
            <Link
              to="/learn-and-earn/"
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-editorial-teal hover:bg-[#0d655e] text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              <span>{tx({ vi: "Mở Trung tâm Mô phỏng", en: "Open Economy Sim", zh: "开放经济模拟" })}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Complementary Dark-Tinted Editorial Accent Card */}
        <div className="lg:col-span-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-200/75 dark:bg-ink-900 p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-editorial-navy dark:text-sky-400">
              <Cpu className="w-4 h-4" />
              <span>{tx({ vi: "Chuẩn hóa Nghiên cứu & Web3", en: "Agentic Workflows & Web3", zh: "智能体工作流与 Web3" })}</span>
            </div>
            <h3 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Sàn AI Skills Học thuật & Tủ sách NFT Cộng đồng", en: "AI Skills Marketplace & Public 1/1 Book NFTs", zh: "AI 技能市场与公共 1/1 书籍 NFT" })}
            </h3>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
              {tx({ vi: "Trang bị bộ kỹ năng phản biện Q1, tra cứu APA 7 cho AI Agent và sưu tầm chứng nhận sách 1/1 minh bạch trên chuỗi khối.", en: "Equip Claude, Gemini, or Cursor with specialized academic/quant skills and claim 1-of-1 Book NFTs on Sepolia Testnet.", zh: "为 Claude、Gemini 或 Cursor 配备专业的学术/量化技能，并在 Sepolia 测试网上认领 1-of-1 书籍 NFT。" })}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:pt-2">
            <Link
              to="/ai-skills/"
              className="w-full flex items-center justify-between gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-paper-50 dark:bg-ink-950 border border-paper-300 dark:border-ink-700 text-xs font-semibold text-ink-900 dark:text-paper-100 hover:border-editorial-teal transition-colors"
            >
              <span>{tx({ vi: "Khám phá Sàn AI Skills", en: "Browse AI Skills Store", zh: "浏览 AI 技能商店" })}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-editorial-teal" />
            </Link>
            <Link
              to="/tu-sach-cong-cong/"
              className="w-full flex items-center justify-between gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-paper-50 dark:bg-ink-950 border border-paper-300 dark:border-ink-700 text-xs font-semibold text-ink-900 dark:text-paper-100 hover:border-editorial-navy transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <BookMarked className="w-3.5 h-3.5 shrink-0 text-editorial-navy dark:text-sky-400" />
                {tx({ vi: "Tủ sách NFT Công cộng", en: "Public NFT Bookshelf", zh: "公共 NFT 书架" })}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-editorial-navy dark:text-sky-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 3x2 Specialized Labs Grid (exact 6 cells: clean across 1, 2, and 3 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
        {sixSpecializedLabs.map((lab) => {
          const Icon = lab.icon;
          return (
            <Link
              key={lab.to}
              to={lab.to}
              className="group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3.5 sm:p-5 hover:border-editorial-teal transition-all flex flex-row sm:flex-col sm:justify-between items-start gap-3 sm:gap-4 active:scale-[0.99]"
            >
              <span className="sm:hidden w-9 h-9 shrink-0 rounded-xl bg-paper-200/80 dark:bg-ink-800 flex items-center justify-center text-editorial-teal dark:text-emerald-400">
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1 space-y-1 sm:space-y-2.5">
                <div className="hidden sm:flex items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-paper-200/80 dark:bg-ink-800 flex items-center justify-center text-editorial-teal dark:text-emerald-400 group-hover:bg-editorial-teal group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-mono font-medium text-ink-500 dark:text-ink-400">
                    {lab.tag}
                  </span>
                </div>
                <h3 className="font-serif text-[15px] sm:text-lg font-bold leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal transition-colors">
                  {lab.title}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {lab.desc}
                </p>
                <span className="sm:hidden block text-[10px] font-mono font-medium text-ink-500 dark:text-ink-400">
                  {lab.tag}
                </span>
              </div>
              <ArrowUpRight className="sm:hidden w-4 h-4 shrink-0 mt-0.5 text-editorial-teal" />
              <div className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-editorial-teal">
                <span>{tx({ vi: "Vào phòng thực hành", en: "Launch Lab", zh: "启动实验室" })}</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
