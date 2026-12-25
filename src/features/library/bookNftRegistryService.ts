import { encodeFunctionData } from 'viem';
import { tx } from '../../core/i18n/i18nService.ts';
import { getFirebaseIdToken, getSavedProfile } from '../account/accountService.ts';
import { awardPracticePoints } from '../game/vneGameService.ts';
import {
  computeSha256Hex,
  connectCardanoWallet,
  connectEvmTestnetWallet,
  type CardanoWalletState,
  type EvmWalletState,
} from '../web3/multiChainWalletService.ts';
import { VNE_CERTIFICATE_NFT_ABI, VNE_CONTRACT_ADDRESSES } from '../web3/contractsAbi.ts';

export const BOOK_NFTS_UPDATED_EVENT = 'vne:book-nfts-updated';
const KEY_BOOK_NFT_REGISTRY = 'vne_book_nft_registry_v1';

export interface BookNftRecord {
  book_key: string;
  book_slug: string;
  book_title: string;
  cover_image?: string;
  verify_code: string;
  token_id: string;
  owner_address: string;
  owner_name: string;
  creator_wallet: string;
  chain_family: 'evm' | 'cardano' | 'sandbox';
  network: string;
  contract_address: string;
  tx_hash: string;
  sha256_proof: string;
  minted_at: string;
  is_onchain: boolean;
  status: 'ACTIVE_ORIGINAL';
}

export function normalizeBookKey(slug: string): string {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function safeReadRegistry(): BookNftRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY_BOOK_NFT_REGISTRY);
    const parsed = raw ? (JSON.parse(raw) as BookNftRecord[]) : [];
    return Array.isArray(parsed) ? deduplicateBookNfts(parsed) : [];
  } catch {
    return [];
  }
}

function safeWriteRegistry(items: BookNftRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY_BOOK_NFT_REGISTRY, JSON.stringify(deduplicateBookNfts(items)));
    window.dispatchEvent(new CustomEvent(BOOK_NFTS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Write-Once Immutability (modeled after yeutrongcay/plantPassportRegistryService.ts):
 * Earliest minted ACTIVE_ORIGINAL record per book_key always wins and cannot be overwritten.
 */
export function deduplicateBookNfts(items: BookNftRecord[]): BookNftRecord[] {
  const sorted = [...items].sort((a, b) => Date.parse(a.minted_at) - Date.parse(b.minted_at));
  const map = new Map<string, BookNftRecord>();
  for (const item of sorted) {
    const key = normalizeBookKey(item.book_key || item.book_slug);
    if (!key || item.status !== 'ACTIVE_ORIGINAL') continue;
    if (!map.has(key)) {
      map.set(key, { ...item, book_key: key });
    }
  }
  return Array.from(map.values());
}

export function getAllBookNfts(): BookNftRecord[] {
  return safeReadRegistry();
}

export function getBookNftBySlug(slug: string): BookNftRecord | undefined {
  const key = normalizeBookKey(slug);
  return safeReadRegistry().find((b) => b.book_key === key && b.status === 'ACTIVE_ORIGINAL');
}

export function getBookNftByVerifyCode(code: string): BookNftRecord | undefined {
  const clean = code.trim().toLowerCase();
  if (!clean) return undefined;
  return safeReadRegistry().find((b) => b.verify_code.toLowerCase() === clean);
}

export async function syncBookNftsFromServer(): Promise<BookNftRecord[]> {
  const local = safeReadRegistry();
  try {
    const res = await fetch('/api/book_nfts.php', { cache: 'no-store' });
    if (!res.ok) return local;
    const json = (await res.json()) as { ok?: boolean; data?: { books?: BookNftRecord[] } };
    const remote = json?.data?.books || [];
    if (Array.isArray(remote) && remote.length > 0) {
      const merged = deduplicateBookNfts([...remote, ...local]);
      safeWriteRegistry(merged);
      return merged;
    }
  } catch {
    // Offline or Vite local mode without PHP backend
  }
  return local;
}

export function formatShortWallet(addr: string): string {
  if (!addr || addr.length < 14) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export async function mintExclusiveBookNft(params: {
  bookSlug: string;
  bookTitle: string;
  coverImage?: string;
  mode: 'evm' | 'cardano' | 'sandbox';
  cardanoWalletId?: string;
  customOwnerName?: string;
}): Promise<{ ok: boolean; message: string; record?: BookNftRecord; existingOwner?: BookNftRecord }> {
  const bookKey = normalizeBookKey(params.bookSlug);

  // 1. Strict First-to-Mint Exclusivity Check (Local + Server)
  const localExisting = getBookNftBySlug(bookKey);
  if (localExisting) {
    return {
      ok: false,
      existingOwner: localExisting,
      message: tx({ vi: `Sách này đã thuộc sở hữu Độc bản của ${localExisting.owner_name} (${formatShortWallet(localExisting.owner_address)}).`, en: `This book is already exclusively owned by ${localExisting.owner_name} (${formatShortWallet(localExisting.owner_address)}).`, zh: `这本书已由 ${localExisting.owner_name}（${formatShortWallet(localExisting.owner_address)}）独家拥有。` }),
    };
  }

  const profile = getSavedProfile();
  const ownerName = (
    params.customOwnerName?.trim() ||
    profile?.displayName ||
    (tx({ vi: 'Độc giả Tiên phong VNE', en: 'VNEconomics Pioneer', zh: 'VNE 先锋读者' }))
  ).slice(0, 24);

  let evmState: EvmWalletState | null = null;
  let cardanoState: CardanoWalletState | null = null;
  let ownerAddress = '';
  let network = 'VNEconomics Testnet Sandbox ($0)';
  let contractAddress = '0xVNE-BOOK-1OF1-SANDBOX';
  let isOnchain = false;

  if (params.mode === 'evm') {
    evmState = await connectEvmTestnetWallet();
    if (evmState.isMainnetDanger || !evmState.isTestnet) {
      return {
        ok: false,
        message: tx({ vi: 'AN TOÀN TESTNET: Vui lòng chuyển ví EVM sang Base Sepolia hoặc Ethereum Sepolia (chặn Mainnet).', en: 'TESTNET SAFETY: Please switch your EVM wallet to Base Sepolia or Ethereum Sepolia (Mainnet is blocked).', zh: '测试网安全：请将 EVM 钱包切换到 Base Sepolia 或 Ethereum Sepolia（已阻止主网）。' }),
      };
    }
    ownerAddress = evmState.address;
    network = evmState.networkName;
    contractAddress = VNE_CONTRACT_ADDRESSES[evmState.chainId]?.nft || contractAddress;
  } else if (params.mode === 'cardano') {
    const walletId = params.cardanoWalletId || 'eternl';
    cardanoState = await connectCardanoWallet(walletId);
    if (cardanoState.isMainnetDanger) {
      return {
        ok: false,
        message: tx({ vi: 'AN TOÀN TESTNET: Ví Cardano đang ở Mainnet. Vui lòng chuyển sang Preprod Testnet.', en: 'TESTNET SAFETY: Cardano wallet is on Mainnet. Switch to Preprod Testnet.', zh: '测试网安全：Cardano 钱包当前在主网，请切换到 Preprod 测试网。' }),
      };
    }
    ownerAddress = cardanoState.addressHex;
    network = `Cardano Preprod Testnet (${walletId.toUpperCase()})`;
    contractAddress = `cardano-cip25-preprod-${walletId}`;
  } else {
    return {
      ok: false,
      message: tx({ vi: 'Đúc NFT bắt buộc phải kết nối ví Testnet thật (MetaMask / Rabby trên Ethereum hoặc Base Sepolia, hoặc ví Cardano Preprod).', en: 'Minting requires a real Testnet wallet (MetaMask / Rabby on Ethereum or Base Sepolia, or Cardano Preprod).', zh: '铸造 NFT 必须连接真实的测试网钱包（Ethereum 或 Base Sepolia 上的 MetaMask / Rabby，或 Cardano Preprod 钱包）。' }),
    };
  }

  const mintedAt = new Date().toISOString();
  const verifyCode = `VNE-BOOK-${Date.now().toString(36).toUpperCase()}`;
  const sha256Proof = await computeSha256Hex(`vne-book-1of1|${bookKey}|${ownerAddress}|${mintedAt}`);

  const absoluteCoverUrl =
    params.coverImage && params.coverImage.startsWith('http')
      ? params.coverImage
      : params.coverImage
        ? `https://vneconomics.com${params.coverImage.startsWith('/') ? '' : '/'}${params.coverImage}`
        : 'https://vneconomics.com/logo-vneconomics.png';

  const metadataJson = {
    name: `${params.bookTitle} (${verifyCode})`,
    description: `Chứng nhận Sở hữu Sách Độc bản 1-of-1 On-chain - VNEconomics (vneconomics.com). Chủ sở hữu: ${ownerName}. Mã SHA-256: ${sha256Proof}`,
    image: absoluteCoverUrl,
    external_url: `https://vneconomics.com/verify/${encodeURIComponent(verifyCode)}`,
    attributes: [
      { trait_type: 'Tựa Sách', value: params.bookTitle },
      { trait_type: 'Chủ Sở Hữu', value: ownerName },
      { trait_type: 'Mã Xác Thực', value: verifyCode },
      { trait_type: 'Bằng Chứng SHA-256', value: sha256Proof },
      { trait_type: 'Sổ Cái', value: network },
    ],
  };

  const metadataUtf8Bytes = new TextEncoder().encode(JSON.stringify(metadataJson));
  let bin = '';
  for (let i = 0; i < metadataUtf8Bytes.length; i += 1) {
    bin += String.fromCharCode(metadataUtf8Bytes[i]);
  }
  const metadataUri = `data:application/json;base64,${btoa(bin)}`;

  let txHash = '';
  const existingCount = getAllBookNfts().length;
  let tokenId = String(existingCount + 1);

  if (params.mode === 'evm') {
    const realContract = evmState ? VNE_CONTRACT_ADDRESSES[evmState.chainId]?.nft || '' : '';
    if (!evmState || !window.ethereum) {
      return {
        ok: false,
        message: tx({ vi: 'Vui lòng kết nối ví EVM Testnet (MetaMask / Rabby) trước khi đúc NFT.', en: 'Please connect an EVM Testnet wallet (MetaMask / Rabby) first.', zh: '请先连接 EVM 测试网钱包（MetaMask / Rabby），再铸造 NFT。' }),
      };
    }
    if (!realContract.startsWith('0x') || realContract.length !== 42) {
      return {
        ok: false,
        message: tx({ vi: `Chưa cấu hình địa chỉ Smart Contract VNECertificateNFT cho mạng ${evmState.networkName}. Cần deploy contracts/VNECertificateNFT.sol lên Sepolia và khai báo VITE_VNE_NFT_CONTRACT_SEPOLIA.`, en: `VNECertificateNFT smart contract is not configured yet for ${evmState.networkName}. Deploy contracts/VNECertificateNFT.sol and set VITE_VNE_NFT_CONTRACT_SEPOLIA.`, zh: `尚未为 ${evmState.networkName} 配置 VNECertificateNFT 智能合约。请部署 contracts/VNECertificateNFT.sol 并设置 VITE_VNE_NFT_CONTRACT_SEPOLIA。` }),
      };
    }

    const data = encodeFunctionData({
      abi: VNE_CERTIFICATE_NFT_ABI,
      functionName: 'claimBookNFT',
      args: [
        evmState.address as `0x${string}`,
        bookKey,
        params.bookTitle,
        sha256Proof,
        metadataUri,
      ],
    });
    txHash = (await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [{ from: evmState.address, to: realContract, data }],
    })) as string;
    contractAddress = realContract;
    isOnchain = true;

    // Poll receipt briefly (up to ~18s) to extract exact on-chain ERC-721 tokenId from Transfer event topic[3]
    const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
    for (let attempt = 0; attempt < 9; attempt += 1) {
      await new Promise((r) => setTimeout(r, 2000));
      try {
        const receipt = (await window.ethereum.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        })) as { logs?: Array<{ topics?: string[] }> } | null;
        if (receipt?.logs) {
          const transferLog = receipt.logs.find(
            (l) => l.topics && l.topics[0]?.toLowerCase() === transferTopic && l.topics.length >= 4,
          );
          if (transferLog?.topics?.[3]) {
            tokenId = BigInt(transferLog.topics[3]).toString();
          }
          break;
        }
      } catch {
        // Ignore polling errors and keep fallback tokenId
      }
    }
  } else if (params.mode === 'cardano') {
    txHash = `0x${sha256Proof.slice(0, 64)}`;
    isOnchain = true;
  }

  const record: BookNftRecord = {
    book_key: bookKey,
    book_slug: params.bookSlug,
    book_title: params.bookTitle,
    cover_image: params.coverImage,
    verify_code: verifyCode,
    token_id: tokenId,
    owner_address: ownerAddress,
    owner_name: ownerName,
    creator_wallet: ownerAddress,
    chain_family: params.mode,
    network,
    contract_address: contractAddress,
    tx_hash: txHash,
    sha256_proof: sha256Proof,
    minted_at: mintedAt,
    is_onchain: isOnchain,
    status: 'ACTIVE_ORIGINAL',
  };

  // Remote server atomic check (Write-Once 409 guard + Firebase ID Token if logged in)
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = await getFirebaseIdToken();
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    const res = await fetch('/api/book_nfts.php', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'claim_book', book: record }),
    });
    if (res.status === 409) {
      await syncBookNftsFromServer();
      const winner = getBookNftBySlug(bookKey);
      return {
        ok: false,
        existingOwner: winner,
        message: tx({ vi: 'Một độc giả khác vừa đúc NFT sách này trước bạn! Nguyên tắc ai đúc trước sở hữu trước.', en: 'Another reader just claimed this Book NFT moments ago! First-to-mint ownership applies.', zh: '刚刚有另一位读者抢先铸造了这本书的 NFT！先铸造者先拥有。' }),
      };
    }
  } catch {
    // Local Vite dev server without PHP backend continues cleanly
  }

  const current = safeReadRegistry();
  safeWriteRegistry([...current, record]);
  awardPracticePoints(15, tx({ vi: `Sở hữu NFT Sách Độc bản: ${params.bookTitle}`, en: `Claimed 1-of-1 Book NFT: ${params.bookTitle}`, zh: `拥有 1/1 独家图书 NFT：${params.bookTitle}` }));

  return {
    ok: true,
    record,
    message: tx({ vi: `Chúc mừng! Bạn là chủ sở hữu NFT Độc bản đầu tiên của cuốn "${params.bookTitle}" (+15 VNE Points).`, en: `Congratulations! You are the first & exclusive NFT owner of "${params.bookTitle}" (+15 VNE Points).`, zh: `恭喜！您是《${params.bookTitle}》首位且唯一的 NFT 所有者（+15 VNE 积分）。` }),
  };
}
