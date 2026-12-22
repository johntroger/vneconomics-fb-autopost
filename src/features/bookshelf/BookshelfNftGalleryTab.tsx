import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Check, Copy, ExternalLink, Eye, Layers, ShieldCheck } from 'lucide-react';
import { handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { getProductBySlug } from '../../core/data/products.ts';
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { formatShortWallet, type BookNftRecord } from '../library/bookNftRegistryService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface BookshelfNftGalleryTabProps {
  lang: SupportedLanguage;
  isEn: boolean;
  bookNfts: BookNftRecord[];
}

function resolveExplorerLinks(nft: BookNftRecord) {
  const net = (nft.network || '').toLowerCase();
  const hasRealContract = nft.contract_address.startsWith('0x') && nft.contract_address.length === 42;
  const isBase = net.includes('base');
  const isCardano = nft.chain_family === 'cardano' || net.includes('cardano');

  if (isCardano) {
    return {
      blockscoutUrl: `https://preprod.cardanoscan.io/transaction/${nft.tx_hash}`,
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

export const BookshelfNftGalleryTab: React.FC<BookshelfNftGalleryTabProps> = ({
  lang,
  bookNfts,
}) => {
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const handleCopySha = (sha: string) => {
    void navigator.clipboard?.writeText(sha);
    setCopiedSha(sha);
    setTimeout(() => setCopiedSha(null), 1800);
  };

  if (bookNfts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-10 text-center space-y-3">
        <Award className="w-10 h-10 text-amber-500 mx-auto" />
        <h3 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: "Chưa có NFT Sách Độc bản (1/1) On-Chain nào", en: "No On-Chain 1-of-1 Book NFTs Minted Yet", zh: "尚无上链的 1/1 独版图书 NFT" })}
        </h3>
        <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 max-w-lg mx-auto">
          {tx({ vi: "Kết nối ví Testnet thật (Ethereum Sepolia / Base Sepolia) để đúc NFT Sách ERC-721 độc bản 1/1 và xem trực tiếp trên Blockscout.", en: "Connect your real Testnet wallet (Ethereum Sepolia / Base Sepolia) to mint a 1-of-1 ERC-721 Book NFT viewable live on Blockscout.", zh: "连接您的真实测试网钱包（Ethereum Sepolia / Base Sepolia）以铸造 1/1 ERC-721 图书 NFT，可在 Blockscout 上实时查看。" })}
        </p>
        <Link
          to="/thu-vien-sach/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
        >
          {tx({ vi: "Khám phá Sách để đúc NFT →", en: "Explore Books to Mint →", zh: "探索图书以铸造 NFT →" })}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {bookNfts.map((nft) => {
        const localized = getProductBySlug(nft.book_slug, lang);
        const { src: coverSrc, isFallbackLogo } = resolveCoverOrLogo(
          localized?.cover_image ?? nft.cover_image,
        );
        const { blockscoutUrl, txUrl, explorerLabel } = resolveExplorerLinks(nft);

        return (
          <div
            key={nft.verify_code}
            className="bg-paper-50 dark:bg-ink-900 rounded-3xl border border-paper-300 dark:border-ink-800 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group"
          >
            {/* Book Cover + On-Chain Badges (Blockscout-style gallery card) */}
            <div className="relative aspect-[4/3] w-full bg-slate-950/90 overflow-hidden flex items-center justify-center p-4">
              <img
                src={coverSrc}
                alt={localized?.title || nft.book_title}
                onError={handleCoverImageError}
                className={
                  isFallbackLogo
                    ? 'h-full w-full object-contain p-4'
                    : 'h-full w-full object-contain group-hover:scale-105 transition-transform duration-500'
                }
                loading="lazy"
              />

              {/* Top-left: Token ID & Master Original */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-1 rounded-xl bg-slate-950/85 backdrop-blur-md text-amber-300 font-mono font-bold text-xs border border-amber-500/40 shadow-sm flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  <span>#{nft.token_id}</span>
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-950/85 backdrop-blur-md text-emerald-300 font-semibold text-[10px] border border-emerald-500/40 shadow-sm flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{tx({ vi: "Độc Bản Gốc 1/1", en: "Master Original 1/1", zh: "原创 1/1 大师" })}</span>
                </span>
              </div>

              {/* Bottom-right: Network badge */}
              <div className="absolute bottom-3 right-3">
                <span className="px-2.5 py-1 rounded-xl bg-slate-950/90 backdrop-blur-md text-white font-medium text-[10px] border border-slate-700 shadow-sm">
                  {nft.network}
                </span>
              </div>
            </div>

            {/* Metadata & Attributes */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="text-[11px] font-bold text-[#146EBE] dark:text-sky-400 uppercase tracking-wide">
                    ERC-721 • {nft.verify_code}
                  </div>
                  <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 line-clamp-2 mt-0.5">
                    {localized?.title || nft.book_title}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-paper-100 dark:bg-ink-950 p-2.5 rounded-xl border border-paper-200 dark:border-ink-800">
                  <div className="min-w-0">
                    <div className="text-ink-500">{tx({ vi: "Chủ sở hữu", en: "Owner", zh: "所有者" })}</div>
                    <div className="font-bold text-ink-900 dark:text-paper-100 truncate">{nft.owner_name}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-ink-500">{tx({ vi: "Địa chỉ ví", en: "Wallet", zh: "钱包" })}</div>
                    <div className="font-mono font-semibold text-ink-800 dark:text-paper-200 truncate">
                      {formatShortWallet(nft.owner_address)}
                    </div>
                  </div>
                </div>

                {/* SHA-256 Cryptographic Proof */}
                <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-800/70 border border-paper-200 dark:border-ink-700/70 text-[11px] space-y-1">
                  <div className="flex items-center justify-between text-ink-500 dark:text-ink-400">
                    <span className="flex items-center gap-1 font-mono">
                      <Layers className="w-3 h-3 text-emerald-500" />
                      <span>{tx({ vi: "Bằng chứng SHA-256", en: "SHA-256 Proof", zh: "SHA-256 证明" })}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopySha(nft.sha256_proof)}
                      className="hover:text-ink-950 dark:hover:text-white transition cursor-pointer"
                      title={tx({ vi: "Sao chép mã SHA-256", en: "Copy SHA-256", zh: "复制 SHA-256" })}
                    >
                      {copiedSha === nft.sha256_proof ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <div className="font-mono text-ink-700 dark:text-paper-200 truncate">{nft.sha256_proof}</div>
                </div>
              </div>

              {/* Action Links: Blockscout Primary + Etherscan + VNE Verify */}
              <div className="pt-3 border-t border-paper-200 dark:border-ink-800 space-y-2">
                {blockscoutUrl && (
                  <a
                    href={blockscoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{tx({ vi: "Xem Ảnh & Metadata Trên Blockscout", en: "View Live on Blockscout", zh: "在 Blockscout 上实时查看" })}</span>
                    <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
                  </a>
                )}

                <div className="flex items-center gap-2">
                  <a
                    href={txUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-paper-100 dark:bg-ink-800 hover:bg-paper-200 dark:hover:bg-ink-700 text-ink-800 dark:text-paper-200 text-[11px] font-medium transition flex items-center justify-center gap-1 border border-paper-300 dark:border-ink-700"
                  >
                    <span>Tx ({explorerLabel})</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                  <Link
                    to={`/verify/${nft.verify_code}`}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#146EBE]/10 hover:bg-[#146EBE]/20 text-[#146EBE] dark:text-sky-300 text-[11px] font-bold transition flex items-center justify-center gap-1"
                  >
                    <span>{tx({ vi: "Chứng nhận", en: "Certificate", zh: "证书" })}</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
