import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import type { CatalogProduct } from '../../core/data/catalogTypes.ts';
import { handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { getSavedProfile } from '../account/accountService.ts';
import { detectCardanoWallets, formatWalletError } from '../web3/multiChainWalletService.ts';
import {
  formatShortWallet,
  getBookNftBySlug,
  mintExclusiveBookNft,
  type BookNftRecord,
} from './bookNftRegistryService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface BookNftMintModalProps {
  book: CatalogProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onClaimed?: (record: BookNftRecord) => void;
}

export const BookNftMintModal: React.FC<BookNftMintModalProps> = ({
  book,
  isOpen,
  onClose,
  onClaimed,
}) => {
  useTranslation();
  const profile = getSavedProfile();

  const [ownerName, setOwnerName] = useState(() => (profile?.displayName || '').slice(0, 24));
  const [mintingMode, setMintingMode] = useState<'evm' | 'cardano' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [mintedRecord, setMintedRecord] = useState<BookNftRecord | null>(null);
  const [existingOwner, setExistingOwner] = useState<BookNftRecord | null>(null);
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());

  useEffect(() => {
    if (!isOpen || !book) {
      setErrorMsg('');
      setMintingMode(null);
      setMintedRecord(null);
      setExistingOwner(null);
      return;
    }
    const currentOwner = getBookNftBySlug(book.slug);
    setExistingOwner(currentOwner || null);
    setMintedRecord(null);
    setErrorMsg('');
    setOwnerName(getSavedProfile()?.displayName || '');
  }, [isOpen, book]);

  if (!isOpen || !book) return null;

  const { src: coverSrc, isFallbackLogo } = resolveCoverOrLogo(book.cover_image);
  const activeRecord = mintedRecord || existingOwner;

  const handleMint = async (mode: 'evm' | 'cardano', cardanoWalletId?: string) => {
    setErrorMsg('');
    setMintingMode(mode);
    try {
      const res = await mintExclusiveBookNft({
        bookSlug: book.slug,
        bookTitle: book.title,
        coverImage: book.cover_image || undefined,
        mode,
        cardanoWalletId,
        customOwnerName: ownerName,
      });

      if (!res.ok) {
        setErrorMsg(res.message);
        if (res.existingOwner) {
          setExistingOwner(res.existingOwner);
        }
        return;
      }

      if (res.record) {
        setMintedRecord(res.record);
        setExistingOwner(res.record);
        onClaimed?.(res.record);
      }
    } catch (err) {
      setErrorMsg(
        formatWalletError(
          err,
          tx({ vi: "Không thể đúc NFT Sách trên ví Testnet.", en: "Could not mint Book NFT.", zh: "无法铸造图书 NFT。" }),
        ),
      );
    } finally {
      setMintingMode(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-ink-900 rounded-2xl sm:rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-ink-800 overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1c244b] via-[#1e3a8a] to-[#146EBE] text-white p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base sm:text-lg truncate">
                {tx({ vi: "Studio Đúc NFT Sách Độc bản (1-of-1)", en: "1-of-1 Exclusive Book NFT Studio", zh: "1-of-1 专属图书 NFT 工作室" })}
              </h2>
              <p className="text-xs text-sky-100/85 truncate">
                {tx({ vi: "Ai đúc NFT trước, người đó sở hữu sách trước • 0đ Testnet", en: "First-to-Mint Owns This Book • $0 Testnet", zh: "首个铸造者拥有此书 • 零成本（¥0）测试网" })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white shrink-0"
            aria-label={tx({ vi: "Đóng", en: "Close", zh: "关闭" })}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Book Preview */}
          <div className="flex items-center gap-4 p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <div className="w-14 h-20 rounded-lg bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={coverSrc}
                alt={book.title}
                onError={handleCoverImageError}
                className={isFallbackLogo ? 'w-full h-full object-contain p-1.5' : 'w-full h-full object-contain'}
              />
            </div>
            <div className="min-w-0 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
                {book.category_name}
              </span>
              <h3 className="font-serif text-sm sm:text-base font-bold text-ink-950 dark:text-paper-50 line-clamp-2">
                {book.title}
              </h3>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {tx({ vi: "0đ tiền thật • Thưởng +15 VNE Points", en: "$0 Real Money • +15 VNE Bonus", zh: "零成本（¥0） • 奖励 +15 VNE 积分" })}
              </div>
            </div>
          </div>

          {/* Exclusivity Rule Banner */}
          <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              {tx({ vi: "Nguyên tắc Độc bản 1-of-1: Mỗi cuốn sách trong thư viện VNEconomics chỉ có DUY NHẤT 1 NFT gốc. Ai đúc NFT trước sẽ trở thành chủ sở hữu đầu tiên và duy nhất trong thế giới VNEconomics.", en: "1-of-1 Exclusivity Rule: Every book in VNEconomics has only ONE Master NFT. Whoever mints first holds permanent exclusive ownership in the VNEconomics registry.", zh: "1/1 独家规则：VNEconomics 图书馆中的每本书只有唯一一枚原始 NFT。谁先铸造，谁就成为 VNEconomics 登记册中首位且唯一的永久所有者。" })}
            </span>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeRecord ? (
            <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {mintedRecord
                  ? tx({ vi: "Bạn đã đúc thành công NFT Sách Độc bản!", en: "You Successfully Claimed This 1-of-1 Book NFT!", zh: "您已成功认领此 1-of-1 图书 NFT！" })
                  : tx({ vi: "Sách này đã có Chủ sở hữu NFT Độc bản", en: "Already Claimed — Exclusive Owner Registered", zh: "已被认领 — 已注册专属所有者" })}
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white/80 dark:bg-ink-950/70 p-3.5 rounded-xl border border-emerald-200/80 dark:border-emerald-900/50">
                <div>
                  <dt className="text-ink-500">{tx({ vi: "Chủ sở hữu đầu tiên", en: "First & Exclusive Owner", zh: "首位专属所有者" })}</dt>
                  <dd className="font-bold text-ink-950 dark:text-paper-50 mt-0.5 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#146EBE]" />
                    {activeRecord.owner_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">{tx({ vi: "Địa chỉ ví", en: "Wallet Address", zh: "钱包地址" })}</dt>
                  <dd className="font-mono font-semibold mt-0.5">{formatShortWallet(activeRecord.owner_address)}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">{tx({ vi: "Mã xác thực", en: "Verify Code", zh: "验证码" })}</dt>
                  <dd className="font-mono font-bold text-[#146EBE] mt-0.5">{activeRecord.verify_code}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">{tx({ vi: "Mạng lưới", en: "Network", zh: "网络" })}</dt>
                  <dd className="font-semibold mt-0.5">{activeRecord.network}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {activeRecord.contract_address.startsWith('0x') && (
                    <a
                      href={
                        activeRecord.network.toLowerCase().includes('base')
                          ? `https://base-sepolia.blockscout.com/token/${activeRecord.contract_address}/instance/${activeRecord.token_id}`
                          : `https://eth-sepolia.blockscout.com/token/${activeRecord.contract_address}/instance/${activeRecord.token_id}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                    >
                      {tx({ vi: "Xem NFT trên Blockscout", en: "View on Blockscout", zh: "在 Blockscout 上查看" })} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <Link
                    to={`/verify/${activeRecord.verify_code}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold transition-colors"
                  >
                    {tx({ vi: "Xem Chứng nhận Độc bản", en: "View Public Certificate", zh: "查看公开证书" })} <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-ink-700 text-xs font-semibold"
                >
                  {tx({ vi: "Đóng", en: "Close", zh: "关闭" })}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                    {tx({ vi: "Tên chủ sở hữu ghi trên NFT Sách", en: "Owner Display Name on Certificate", zh: "证书上的所有者显示名称" })}
                  </label>
                  <span className="text-[11px] tabular-nums text-ink-400">{ownerName.length}/24</span>
                </div>
                <input
                  type="text"
                  maxLength={24}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value.slice(0, 24))}
                  placeholder={tx({ vi: "Tối đa 24 ký tự (tùy chọn)", en: "Max 24 characters (optional)", zh: "最多 24 个字符（可选）" })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={mintingMode !== null}
                  onClick={() => handleMint('evm')}
                  className="w-full py-3 px-4 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
                >
                  {mintingMode === 'evm' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wallet className="w-4 h-4 text-amber-300" />
                  )}
                  {mintingMode === 'evm'
                    ? tx({ vi: "Đang xác nhận đúc On-Chain trên ví Testnet...", en: "Confirming On-Chain Mint in Wallet...", zh: "正在钱包中确认链上铸造..." })
                    : tx({ vi: "Đúc NFT Sách On-Chain qua Ví EVM Testnet (Sepolia)", en: "Mint 1-of-1 Book NFT via EVM Testnet (Sepolia)", zh: "通过 EVM 测试网 (Sepolia) 铸造 1/1 图书 NFT" })}
                </button>

                {cardanoWallets.length > 0 ? (
                  <button
                    type="button"
                    disabled={mintingMode !== null}
                    onClick={() => handleMint('cardano', cardanoWallets[0])}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-300 dark:border-ink-700 bg-slate-50 dark:bg-ink-800 hover:border-[#146EBE] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-editorial-navy dark:text-sky-400" />
                    {tx({
                      vi: `Đúc qua Ví Cardano Preprod (${cardanoWallets[0].toUpperCase()})`,
                      en: `Mint via Cardano Preprod (${cardanoWallets[0].toUpperCase()})`,
                      zh: `通过 Cardano Preprod 铸造（${cardanoWallets[0].toUpperCase()}）`,
                    })}
                  </button>
                ) : (
                  <Link
                    to="/web3-hub/"
                    onClick={onClose}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-300 dark:border-ink-700 bg-slate-50 dark:bg-ink-800 hover:border-[#146EBE] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Wallet className="w-3.5 h-3.5 text-editorial-navy dark:text-sky-400" />
                    {tx({ vi: "Kết nối Ví EVM / Cardano Testnet", en: "Connect EVM / Cardano Testnet Wallet", zh: "连接 EVM / Cardano 测试网钱包" })}
                  </Link>
                )}

                <p className="text-[11px] text-ink-500 text-center">
                  {tx({ vi: "Bắt buộc đúc thật qua ví Testnet (0đ tiền thật). NFT ERC-721 sau khi đúc sẽ hiển thị trực tiếp ảnh & metadata trên Blockscout.", en: "On-chain Testnet minting only ($0 real money). Minted ERC-721 NFTs appear live on Blockscout.", zh: "仅限链上测试网铸造（零成本（¥0））。铸造的 ERC-721 NFT 会直接显示在 Blockscout 上。" })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
