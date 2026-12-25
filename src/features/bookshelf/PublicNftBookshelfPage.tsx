import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookMarked,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Filter,
  Globe,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { getProductBySlug } from '../../core/data/products.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getSavedProfile } from '../account/accountService.ts';
import {
  getAllPublicProfiles,
  getCurrentUserPublicHandle,
  getPublicProfilePath,
  normalizeHandle,
} from '../account/publicProfileService.ts';
import {
  BOOK_NFTS_UPDATED_EVENT,
  formatShortWallet,
  getAllBookNfts,
  syncBookNftsFromServer,
  type BookNftRecord,
} from '../library/bookNftRegistryService.ts';
import { useWalletSession } from '../web3/useWalletSession.ts';
import { getPublicBookshelfPath } from './bookshelfService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type NftChainFilter = 'all' | 'eth-sepolia' | 'base-sepolia' | 'cardano' | 'sandbox';
type NftSortMode = 'newest' | 'token_asc' | 'title_asc';

function classifyNftNetwork(nft: BookNftRecord): Exclude<NftChainFilter, 'all'> {
  const net = (nft.network || '').toLowerCase();
  if (nft.chain_family === 'cardano' || net.includes('cardano')) return 'cardano';
  if (nft.chain_family === 'sandbox' || !nft.is_onchain) return 'sandbox';
  if (net.includes('base')) return 'base-sepolia';
  return 'eth-sepolia';
}

function resolveExplorerLinks(nft: BookNftRecord) {
  const net = (nft.network || '').toLowerCase();
  const hasRealContract = nft.contract_address.startsWith('0x') && nft.contract_address.length === 42;
  const isBase = net.includes('base');
  const isCardano = nft.chain_family === 'cardano' || net.includes('cardano');

  if (isCardano) {
    return {
      blockscoutUrl: null,
      txUrl: `https://preprod.cardanoscan.io/transaction/${nft.tx_hash}`,
      explorerLabel: 'Cardanoscan',
      hasBlockscout: false,
    };
  }

  return {
    blockscoutUrl: hasRealContract
      ? isBase
        ? `https://base-sepolia.blockscout.com/token/${nft.contract_address}/instance/${nft.token_id}`
        : `https://eth-sepolia.blockscout.com/token/${nft.contract_address}/instance/${nft.token_id}`
      : null,
    txUrl: isBase
      ? `https://sepolia.basescan.org/tx/${nft.tx_hash}`
      : `https://sepolia.etherscan.io/tx/${nft.tx_hash}`,
    explorerLabel: isBase ? 'Basescan' : 'Etherscan',
    hasBlockscout: hasRealContract,
  };
}

export const PublicNftBookshelfPage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const { evm, cardano } = useWalletSession();

  useSEO({
    title: tx({ vi: "Tủ Sách Công Cộng • Sổ Cái Sách NFT 1/1 | VNEconomics", en: "Public NFT Bookshelf (1/1 Registry) | VNEconomics", zh: "公共 NFT 书架 • 1/1 独版 NFT 注册表 | VNEconomics" }),
    description: tx({ vi: "Khám phá toàn bộ các đầu sách đã được đúc NFT Độc bản 1/1 trên VNEconomics cùng bộ lọc mạng lưới Blockchain, chủ đề sách, bằng chứng SHA-256 và liên kết tới tủ sách cá nhân của chủ sở hữu.", en: "Explore all 1-of-1 minted Book NFTs on VNEconomics with blockchain network filters, category filters, cryptographic SHA-256 proofs, and owner bookshelves.", zh: "探索 VNEconomics 上所有 1/1 独版 NFT 图书，支持区块链网络筛选、分类筛选、SHA-256 加密证明以及所有者个人书架。" }),
    canonicalPath: '/tu-sach-cong-cong/',
  });

  const [bookNfts, setBookNfts] = useState<BookNftRecord[]>(() => getAllBookNfts());
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [chainFilter, setChainFilter] = useState<NftChainFilter>('all');
  const [onlyOnChain, setOnlyOnChain] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [sortMode, setSortMode] = useState<NftSortMode>('newest');
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const myHandle = getCurrentUserPublicHandle();
  const savedProfile = getSavedProfile();

  useEffect(() => {
    void syncBookNftsFromServer().then(setBookNfts);
    const sync = () => setBookNfts(getAllBookNfts());
    window.addEventListener(BOOK_NFTS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BOOK_NFTS_UPDATED_EVENT, sync);
  }, []);

  const ownerHandleMap = useMemo(() => {
    const profiles = getAllPublicProfiles();
    const byName = new Map<string, string>();
    for (const cfg of Object.values(profiles)) {
      const h = normalizeHandle(cfg.custom_handle || cfg.original_handle);
      if (!h) continue;
      if (cfg.display_name) byName.set(cfg.display_name.trim().toLowerCase(), h);
      byName.set(cfg.original_handle.toLowerCase(), h);
      byName.set(cfg.custom_handle.toLowerCase(), h);
    }
    return byName;
  }, [bookNfts]);

  const enrichedNfts = useMemo(() => {
    return bookNfts.map((nft) => {
      const product = getProductBySlug(nft.book_slug, lang);
      const category =
        product?.category_name?.trim() || (tx({ vi: "Kinh tế & Tài sản số", en: "Economics & Digital Assets", zh: "经济学与数字资产" }));
      const displayTitle = product?.title || nft.book_title;
      const netGroup = classifyNftNetwork(nft);
      const rawOwnerLower = (nft.owner_name || '').replace(/^@/, '').trim().toLowerCase();
      const matchedHandle =
        ownerHandleMap.get(rawOwnerLower) ||
        (/^[a-z0-9_-]{3,32}$/.test(rawOwnerLower) ? rawOwnerLower : '');
      return {
        nft,
        product,
        category,
        displayTitle,
        netGroup,
        matchedHandle,
      };
    });
  }, [bookNfts, lang, isEn, ownerHandleMap]);

  const categoriesWithCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of enrichedNfts) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [enrichedNfts]);

  const chainCounts = useMemo(() => {
    const counts: Record<NftChainFilter, number> = {
      all: enrichedNfts.length,
      'eth-sepolia': 0,
      'base-sepolia': 0,
      cardano: 0,
      sandbox: 0,
    };
    for (const item of enrichedNfts) {
      counts[item.netGroup]++;
    }
    return counts;
  }, [enrichedNfts]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const myEvm = (evm?.address || '').toLowerCase();
    const myAda = (cardano?.addressHex || '').toLowerCase();
    const myName = (savedProfile?.displayName || '').trim().toLowerCase();

    const list = enrichedNfts.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (chainFilter !== 'all' && item.netGroup !== chainFilter) return false;
      if (onlyOnChain && !item.nft.is_onchain) return false;
      if (onlyMine) {
        const ownerAddr = (item.nft.owner_address || '').toLowerCase();
        const ownerName = (item.nft.owner_name || '').trim().toLowerCase();
        const matchWallet = (myEvm && ownerAddr === myEvm) || (myAda && ownerAddr === myAda);
        const matchIdentity =
          (myName && ownerName === myName) || (myHandle && item.matchedHandle === myHandle);
        if (!matchWallet && !matchIdentity) return false;
      }
      if (q) {
        const hay = `${item.displayTitle} ${item.nft.verify_code} ${item.nft.owner_name} ${item.nft.owner_address} ${item.nft.token_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'token_asc') {
        return (Number(a.nft.token_id) || 0) - (Number(b.nft.token_id) || 0);
      }
      if (sortMode === 'title_asc') {
        return a.displayTitle.localeCompare(b.displayTitle);
      }
      return Date.parse(b.nft.minted_at) - Date.parse(a.nft.minted_at);
    });
  }, [
    enrichedNfts,
    categoryFilter,
    chainFilter,
    onlyOnChain,
    onlyMine,
    searchQuery,
    sortMode,
    evm?.address,
    cardano?.addressHex,
    savedProfile?.displayName,
    myHandle,
  ]);

  const uniqueOwnersCount = useMemo(() => {
    const set = new Set(bookNfts.map((n) => (n.owner_address || n.owner_name).toLowerCase()));
    return set.size;
  }, [bookNfts]);

  const onChainCount = useMemo(
    () => bookNfts.filter((n) => n.is_onchain).length,
    [bookNfts],
  );

  const handleCopySha = (sha: string) => {
    void navigator.clipboard?.writeText(sha);
    setCopiedSha(sha);
    setTimeout(() => setCopiedSha(null), 1800);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setChainFilter('all');
    setOnlyOnChain(false);
    setOnlyMine(false);
    setSortMode('newest');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-14">
      {/* HERO HEADER */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-6 sm:p-8 space-y-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                {tx({ vi: "Tủ Sách Công Cộng • Sổ Cái NFT 1/1", en: "Public NFT Bookshelf • 1/1 Registry", zh: "公共 NFT 书架 • 1/1 注册表" })}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-semibold text-sky-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                {tx({ vi: "Mỗi cuốn sách chỉ 1 NFT Độc bản", en: "First-to-Mint Exclusivity", zh: "1/1 独版发行" })}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
              {tx({ vi: "Tủ Sách Công Cộng (Sách Đã Đúc NFT)", en: "Public 1-of-1 NFT Bookshelf", zh: "公共 1/1 NFT 书架" })}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {tx({ vi: "Trưng bày toàn bộ các đầu sách đã được cộng đồng đúc NFT Độc bản 1/1 trên VNEconomics. Lọc theo mạng lưới Blockchain, chủ đề sách và ghé thăm Tủ sách Cá nhân của chủ sở hữu để đọc cảm nhận.", en: "Showcasing all books minted as 1-of-1 NFTs by the VNEconomics community. Filter by blockchain network, topic category, or visit each owner’s personal bookshelf to read their reflections.", zh: "展示 VNEconomics 社区铸造的所有 1/1 独版 NFT 图书。按区块链网络、主题分类进行筛选，或访问所有者的个人书架阅读读书心得。" })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/tu-sach-cua-toi/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              <BookMarked className="w-4 h-4" />
              {tx({ vi: "Tủ sách Cá nhân của tôi", en: "My Personal Bookshelf", zh: "我的个人书架" })}
            </Link>
            <Link
              to="/thu-vien-sach/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-sky-200" />
              {tx({ vi: "Đúc thêm Sách NFT →", en: "Mint New Book NFT →", zh: "铸造新书 NFT →" })}
            </Link>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Tổng Sách đã NFT", en: "Total NFT Books", zh: "NFT 图书总数" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-amber-300">{bookNfts.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Xác thực On-Chain", en: "Verified On-Chain", zh: "链上已验证" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-emerald-300">{onChainCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Chủ sở hữu Độc bản", en: "Unique Collectors", zh: "独版收藏家" })}</div>
            <div className="text-xl font-extrabold tabular-nums">{uniqueOwnersCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Chủ đề Sách", en: "Book Categories", zh: "图书分类" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-sky-200">{categoriesWithCounts.length}</div>
          </div>
        </div>
      </section>

      {/* MOBILE FILTER TOGGLE */}
      <div className="flex lg:hidden items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileFilterOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-xs font-bold"
        >
          <Filter className="w-3.5 h-3.5 text-[#146EBE]" />
          <span>{mobileFilterOpen ? (tx({ vi: "Thu gọn Bộ lọc", en: "Hide Filters", zh: "收起筛选" })) : tx({ vi: "Bộ lọc Sách NFT", en: "Filter NFT Books", zh: "筛选 NFT 图书" })}</span>
        </button>
        <span className="text-xs font-semibold text-ink-500">
          {filteredItems.length} / {bookNfts.length} {tx({ vi: "sách NFT", en: "NFT books", zh: "NFT 图书" })}
        </span>
      </div>

      {/* MAIN LAYOUT: SIDEBAR FILTER + NFT GALLERY GRID */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        <aside
          className={`${
            mobileFilterOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-72 shrink-0 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-5 lg:sticky lg:top-20`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-paper-200 dark:border-ink-800">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#146EBE]" />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink-950 dark:text-paper-50">
                {tx({ vi: "Bộ lọc Sách NFT", en: "NFT Book Filters", zh: "NFT 图书筛选" })}
              </h2>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-[#146EBE]"
            >
              <RotateCcw className="w-3 h-3" />
              {tx({ vi: "Đặt lại", en: "Reset", zh: "重置" })}
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tx({ vi: "Tên sách, mã NFT, chủ sở hữu...", en: "Title, token #, owner, wallet...", zh: "书名、NFT 编号、所有者、钱包..." })}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs focus:outline-none focus:border-[#146EBE]"
            />
          </div>

          {/* Blockchain Network Filter */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-1">
              {tx({ vi: "Mạng lưới Blockchain", en: "Blockchain Network", zh: "区块链网络" })}
            </div>
            {(
              [
                { id: 'all', label: tx({ vi: "Tất cả Mạng lưới", en: "All Networks", zh: "所有网络" }) },
                { id: 'base-sepolia', label: 'Base Sepolia (ERC-721)' },
                { id: 'eth-sepolia', label: 'Ethereum Sepolia (ERC-721)' },
                { id: 'cardano', label: 'Cardano Preprod' },
                { id: 'sandbox', label: tx({ vi: "Bản ghi Sandbox", en: "Local / Sandbox Proof", zh: "本地 / 沙盒证明" }) },
              ] as const
            ).map((net) => {
              const active = chainFilter === net.id;
              return (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => setChainFilter(net.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                    active
                      ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-bold'
                      : 'text-ink-700 dark:text-paper-300 hover:bg-paper-100 dark:hover:bg-ink-800 font-medium'
                  }`}
                >
                  <span className="truncate">{net.label}</span>
                  <span className="text-[11px] tabular-nums opacity-80">({chainCounts[net.id]})</span>
                </button>
              );
            })}
          </div>

          {/* Book Category Filter */}
          <div className="space-y-1.5 pt-3 border-t border-paper-200 dark:border-ink-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-1">
              {tx({ vi: "Chủ đề Sách", en: "Book Topics", zh: "图书主题" })}
            </div>
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-bold'
                  : 'text-ink-700 dark:text-paper-300 hover:bg-paper-100 dark:hover:bg-ink-800 font-medium'
              }`}
            >
              <span>{tx({ vi: "Tất cả Chủ đề", en: "All Categories", zh: "所有分类" })}</span>
              <span className="text-[11px] tabular-nums opacity-80">({enrichedNfts.length})</span>
            </button>
            {categoriesWithCounts.map(([catName, cnt]) => {
              const active = categoryFilter === catName;
              return (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setCategoryFilter(catName)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                    active
                      ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-bold'
                      : 'text-ink-700 dark:text-paper-300 hover:bg-paper-100 dark:hover:bg-ink-800 font-medium'
                  }`}
                >
                  <span className="truncate">{catName}</span>
                  <span className="text-[11px] tabular-nums opacity-80">({cnt})</span>
                </button>
              );
            })}
          </div>

          {/* Quick Checkboxes */}
          <div className="space-y-2 pt-3 border-t border-paper-200 dark:border-ink-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-1">
              {tx({ vi: "Trạng thái & Sở hữu", en: "Ownership & Proof", zh: "所有权与证明" })}
            </div>
            <label className="flex items-center gap-2.5 px-1 text-xs text-ink-800 dark:text-paper-200 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyOnChain}
                onChange={(e) => setOnlyOnChain(e.target.checked)}
                className="rounded border-paper-300 text-[#146EBE]"
              />
              <span>{tx({ vi: "Chỉ hiện NFT On-Chain thật", en: "Verified On-Chain Only", zh: "仅显示链上验证 NFT" })}</span>
            </label>
            <label className="flex items-center gap-2.5 px-1 text-xs text-ink-800 dark:text-paper-200 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="rounded border-paper-300 text-[#146EBE]"
              />
              <span>{tx({ vi: "Sách NFT của tôi sở hữu", en: "Owned by Me", zh: "我拥有的 NFT" })}</span>
            </label>
          </div>
        </aside>

        {/* RIGHT CONTENT: SORT BAR + NFT CARDS */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3">
            <div className="text-xs font-semibold text-ink-700 dark:text-paper-200">
              {tx({ vi: `Hiển thị ${filteredItems.length} / ${bookNfts.length} đầu sách đã được đúc NFT 1/1`, en: `Showing ${filteredItems.length} of ${bookNfts.length} minted 1-of-1 Book NFTs`, zh: `显示 ${filteredItems.length} / ${bookNfts.length} 本已铸造 1/1 NFT 的图书` })}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-500 font-medium">{tx({ vi: "Sắp xếp:", en: "Sort by:", zh: "排序方式：" })}</span>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as NftSortMode)}
                className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-semibold"
              >
                <option value="newest">{tx({ vi: "Mới đúc gần nhất", en: "Recently Minted", zh: "最新铸造" })}</option>
                <option value="token_asc">{tx({ vi: "Số thứ tự Token (#1 → #N)", en: "Token ID (#1 → #N)", zh: "Token ID (#1 → #N)" })}</option>
                <option value="title_asc">{tx({ vi: "Tên sách (A → Z)", en: "Book Title (A → Z)", zh: "书名 (A → Z)" })}</option>
              </select>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-12 text-center space-y-3">
              <Award className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {bookNfts.length === 0
                  ? tx({ vi: "Chưa có đầu sách nào được đúc NFT 1/1", en: "No 1-of-1 Book NFTs Minted Yet", zh: "暂无 1/1 NFT 图书" })
                  : tx({ vi: "Không tìm thấy sách NFT phù hợp bộ lọc", en: "No NFT Books Match Your Filters", zh: "没有找到符合筛选条件的 NFT 图书" })}
              </h3>
              <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 max-w-md mx-auto">
                {bookNfts.length === 0
                  ? tx({ vi: "Hãy trở thành độc giả đầu tiên sở hữu NFT Sách Độc bản 1/1 từ Thư viện Sách VNEconomics.", en: "Be the first collector to claim a 1-of-1 Book NFT in the VNEconomics Digital Library.", zh: "成为在 VNEconomics 数字图书馆中收藏 1/1 独版图书 NFT 的第一位读者。" })
                  : tx({ vi: "Hãy thử đặt lại bộ lọc hoặc từ khóa tìm kiếm để xem toàn bộ sách NFT.", en: "Try clearing one or more filters to view all minted Book NFTs.", zh: "尝试清除一个或多个筛选条件以查看所有 NFT 图书。" })}
              </p>
              <div className="flex justify-center gap-2 pt-1">
                {bookNfts.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-bold"
                  >
                    {tx({ vi: "Xóa bộ lọc", en: "Reset Filters", zh: "重置筛选" })}
                  </button>
                )}
                <Link
                  to="/thu-vien-sach/"
                  className="px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
                >
                  {tx({ vi: "Mở Thư viện Sách →", en: "Go to Book Library →", zh: "前往图书库 →" })}
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredItems.map(({ nft, product, category, displayTitle, matchedHandle }) => {
                const { src: coverSrc, isFallbackLogo } = resolveCoverOrLogo(
                  product?.cover_image ?? nft.cover_image,
                );
                const { blockscoutUrl, txUrl, explorerLabel, hasBlockscout } = resolveExplorerLinks(nft);

                return (
                  <article
                    key={nft.verify_code}
                    className="bg-paper-50 dark:bg-ink-900 rounded-3xl border border-paper-300 dark:border-ink-800 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    {/* Cover & Badges */}
                    <div className="relative aspect-[4/3] w-full bg-slate-950/90 overflow-hidden flex items-center justify-center p-4">
                      <img
                        src={coverSrc}
                        alt={displayTitle}
                        onError={handleCoverImageError}
                        className={
                          isFallbackLogo
                            ? 'h-full w-full object-contain p-4'
                            : 'h-full w-full object-contain group-hover:scale-105 transition-transform duration-500'
                        }
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-950/85 backdrop-blur-md text-amber-300 font-mono font-bold text-xs border border-amber-500/40 flex items-center gap-1">
                          <Award className="w-3 h-3" /> #{nft.token_id}
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-950/85 backdrop-blur-md text-emerald-300 font-semibold text-[10px] border border-emerald-500/40 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          {tx({ vi: "Độc Bản 1/1", en: "1/1 Original", zh: "1/1 独版原版" })}
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-3">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-950/90 backdrop-blur-md text-white font-medium text-[10px] border border-slate-700">
                          {nft.network}
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-[#146EBE] dark:text-sky-400 truncate">
                              {category}
                            </span>
                            <span className="font-mono text-ink-400 shrink-0">
                              {nft.minted_at.slice(0, 10)}
                            </span>
                          </div>
                          <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 line-clamp-2">
                            <Link to={`/product/${nft.book_slug}/`} className="hover:text-[#146EBE]">
                              {displayTitle}
                            </Link>
                          </h3>
                        </div>

                        {/* Collector & Link to Personal Bookshelf */}
                        <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-ink-500">{tx({ vi: "Chủ sở hữu NFT", en: "Collector", zh: "NFT 所有者" })}</div>
                              <div className="font-bold text-ink-950 dark:text-paper-100 truncate">
                                {nft.owner_name}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-ink-500">{tx({ vi: "Địa chỉ ví", en: "Wallet", zh: "钱包" })}</div>
                              <div className="font-mono font-semibold text-ink-800 dark:text-paper-200">
                                {formatShortWallet(nft.owner_address)}
                              </div>
                            </div>
                          </div>

                          {matchedHandle && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <Link
                                to={getPublicProfilePath(matchedHandle)}
                                className="py-1.5 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <User className="w-3.5 h-3.5" />
                                <span className="truncate">/user/{matchedHandle}</span>
                              </Link>
                              <Link
                                to={getPublicBookshelfPath(matchedHandle)}
                                className="py-1.5 px-2.5 rounded-lg bg-[#146EBE]/10 hover:bg-[#146EBE]/20 text-[#146EBE] dark:text-sky-300 font-bold inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <span className="truncate">
                                  {tx({ vi: 'Xem Tủ sách →', en: 'Personal Shelf →', zh: '查看书架 →' })}
                                </span>
                              </Link>
                            </div>
                          )}
                        </div>

                        {/* SHA-256 Proof */}
                        <div className="p-2.5 rounded-xl bg-paper-100/70 dark:bg-ink-800/60 border border-paper-200 dark:border-ink-700/70 text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-ink-500 dark:text-ink-400">
                            <span className="flex items-center gap-1 font-mono">
                              <Layers className="w-3 h-3 text-emerald-500" />
                              <span>SHA-256</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopySha(nft.sha256_proof)}
                              className="inline-flex items-center gap-1 text-[#146EBE] dark:text-sky-400 font-semibold hover:underline"
                            >
                              {copiedSha === nft.sha256_proof ? (
                                <>
                                  <Check className="w-3 h-3" /> {tx({ vi: "Đã chép", en: "Copied", zh: "已复制" })}
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> {tx({ vi: "Sao chép", en: "Copy", zh: "复制" })}
                                </>
                              )}
                            </button>
                          </div>
                          <div className="font-mono text-[10px] text-ink-700 dark:text-ink-300 truncate">
                            {nft.sha256_proof}
                          </div>
                        </div>
                      </div>

                      {/* Footer Links */}
                      <div className="pt-2 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center gap-2 text-xs font-bold">
                        {hasBlockscout && blockscoutUrl ? (
                          <a
                            href={blockscoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Blockscout</span>
                          </a>
                        ) : (
                          <Link
                            to={`/verify/${nft.verify_code}`}
                            className="flex-1 py-2 px-3 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{tx({ vi: "Xác thực gốc", en: "Verify Certificate", zh: "验证证书" })}</span>
                          </Link>
                        )}
                        {nft.is_onchain && (
                          <a
                            href={txUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 px-3 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] text-ink-800 dark:text-paper-200 inline-flex items-center gap-1"
                          >
                            <span>{explorerLabel}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
