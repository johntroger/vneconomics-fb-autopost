/** Số liệu thật dùng trong Phòng Thí nghiệm Tokenomics, viết tay từ nguồn công khai. Sửa số thì sửa luôn TK_UPDATED. */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const TK_UPDATED = '22/12/2026';

/** Phân bổ ban đầu, % tổng cung. Cộng đồng gồm airdrop, thưởng và quỹ hệ sinh thái. */
export interface RealToken { id: string; name: string; team: number; investors: number; community: number; treasury: number }
export const REAL_TOKENS: RealToken[] = [
  { id: 'arb', name: 'Arbitrum (ARB)', team: 26.94, investors: 17.53, community: 12.75, treasury: 42.78 },
  { id: 'apt', name: 'Aptos (APT)', team: 19, investors: 13.48, community: 51.02, treasury: 16.5 },
  { id: 'hype', name: 'Hyperliquid (HYPE)', team: 23.8, investors: 0, community: 70.2, treasury: 6 },
];

/** ARB ngày 16/3/2024 (CoinDesk) và phần mở đều mỗi tháng sau đó (Gate). */
export const ARB_CLIFF = { tokens: 1.11e9, circBefore: 1.275e9, pct: 87, monthly: 92.65e6 };
/** Memento Research, 118 token ra mắt năm 2025, số chốt cuối tháng 12/2025. */
export const LAUNCH_2025 = { tokens: 118, below: 84, medianLoss: 70, lowFdvGreen: 40, bigCount: 28, bigMedian: 81 };
/** Keyrock 12/2024: hơn 16.000 đợt mở khóa của 40 token. */
export const KEYROCK = { events: 16000, tokens: 40, negative: 90, team: -25, ecosystem: 1.18 };
/** SLP của Axie Infinity. Giá: CoinDesk; phát hành và đốt mỗi ngày: Naavik 11/2021; người chơi: The Block. */
export const SLP = { peak: 0.39, later: 0.01, mint: [100, 200], burn: [50, 100], cut: 56, dauPeak: 2.5, dauLater: 1.2 };
/** Hyperliquid theo hồ sơ Blockworks, số tháng 8–9/2026. */
export const HYPE = { repurchased: 45e6, spent: 1.1e9, burnedVote: 37e6, monthlyUnlock: 9.92e6 };
export const UNI_BURN = { tokens: 100e6, usd: 596e6 };

export const TK_SOURCES: { name: Tri; url: string }[] = [
  { name: T('CoinDesk về đợt mở khóa ARB', 'CoinDesk on the ARB unlock', 'CoinDesk：ARB 解锁'), url: 'https://www.coindesk.com/markets/2023/08/16/arbitrum-will-unlock-12b-arb-in-march-2024-token-unlocks' },
  { name: T('Gate: lịch mở khóa ARB', 'Gate: ARB unlock schedule', 'Gate：ARB 解锁时间表'), url: 'https://www.gate.com/crypto-wiki/article/arb-token-unlock-schedule' },
  { name: T('Blockworks: hồ sơ Hyperliquid', 'Blockworks: Hyperliquid filing', 'Blockworks：Hyperliquid 披露文件'), url: 'https://blockworks.com/token-transparency/filing/hyperliquid' },
  { name: T('Aptos: đề xuất đổi tokenomics', 'Aptos: tokenomics proposal', 'Aptos：代币经济调整提案'), url: 'https://aptosnetwork.com/currents/aptos-tokenomics-update' },
  { name: T('Everstake: phân bổ APT', 'Everstake: APT allocation', 'Everstake：APT 分配'), url: 'https://everstake.com/resources/blog/is-aptos-inflationary-understanding-apt-tokenomics' },
  { name: T('Keyrock: 16.000 đợt mở khóa', 'Keyrock: 16,000 unlocks', 'Keyrock：16,000 次解锁'), url: 'https://keyrock.com/from-locked-to-liquidity-what-16000-token-unlocks-teach-us/' },
  { name: T('The Defiant dẫn Memento Research', 'The Defiant citing Memento Research', 'The Defiant 引述 Memento Research'), url: 'https://thedefiant.io/news/research-and-opinion/token-launches-with-low-fdvs-vastly-outperformed-hyped-debuts-in-2025-memento-research' },
  { name: T('Cointelegraph về việc đốt UNI', 'Cointelegraph on the UNI burn', 'Cointelegraph：UNI 销毁'), url: 'https://cointelegraph.com/news/uniswap-executes-100m-uni-burn-after-fee-switch-approval' },
  { name: T('CoinDesk về việc cắt phát hành SLP', 'CoinDesk on the SLP emission cut', 'CoinDesk：SLP 减产'), url: 'https://finance.yahoo.com/news/axie-infinity-reduces-slp-emissions-092625363.html' },
  { name: T('Naavik: kinh tế Axie Infinity', 'Naavik: the Axie economy', 'Naavik：Axie 经济分析'), url: 'https://naavik.co/deep-dives/axie-infinity/' },
  { name: T('The Block về Axie Infinity', 'The Block on Axie Infinity', 'The Block：Axie Infinity'), url: 'https://www.theblock.co/post/146915/the-decline-of-axie-infinity' },
  { name: T('LuatVietnam: Nghị quyết 05/2025', 'LuatVietnam: Resolution 05/2025', 'LuatVietnam：第 05/2025 号决议'), url: 'https://luatvietnam.vn/linh-vuc-khac/nghi-quyet-05-ve-tai-san-so-tong-hop-6-noi-dung-dang-chu-y-883-104054-article.html' },
  { name: T('LuatVietnam: Nghị định 284/2026', 'LuatVietnam: Decree 284/2026', 'LuatVietnam：第 284/2026 号法令'), url: 'https://luatvietnam.vn/hanh-chinh/noi-dung-dang-chu-y-tai-nghi-dinh-284-2026-nd-cp-570-111836-article.html' },
];
