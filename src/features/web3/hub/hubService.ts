/** Lớp nối Web3 Hub với máy chủ và ví: đọc chuỗi, đúc NFT trên Sepolia/Base và Cardano Preprod, giữ bộ sưu tập. */
import { hexToBytes } from '@noble/hashes/utils';
import { tx } from '../../../core/i18n/i18nService.ts';
import { VNE_CONTRACT_ADDRESSES } from '../contractsAbi.ts';
import { mintTestnetNft, restoreEvmWallet, type CardanoWalletState, type EvmWalletState } from '../multiChainWalletService.ts';
import { chainById } from '../../sim/testnet/tnModels.ts';
import { switchWalletTo } from '../../sim/testnet/tnService.ts';
import { assetName, artPath, metadataUrl, type MintChain, type NftType } from './hubModels.ts';

/* ─────────────── API ─────────────── */

async function getJson<T>(query: string): Promise<T> {
  const res = await fetch(`/api/web3.php?${query}`, { headers: { Accept: 'application/json' } });
  const j = (await res.json()) as { ok: boolean; data?: T; error?: { message?: string } };
  if (!j.ok || !j.data) throw new Error(j.error?.message || `HTTP ${res.status}`);
  return j.data;
}

export interface NftRead {
  chain: string;
  contract: string;
  id: string;
  found: boolean;
  noContract?: boolean;
  owner?: string | null;
  uri?: string | null;
  cert?: string | null;
  name?: string | null;
  symbol?: string | null;
  is721?: string | null;
  is1155?: string | null;
  royalty?: string | null;
  locked?: string | null;
  block?: number | null;
}
export const readNft = (chain: string, contract: string, id: string): Promise<NftRead> =>
  getJson(`action=nft&chain=${chain}&contract=${encodeURIComponent(contract)}&id=${encodeURIComponent(id)}`);

export interface MintRead {
  state: 'rpc_error' | 'not_found' | 'pending' | 'reverted' | 'not_mint' | 'minted';
  contract?: string;
  tokenId?: string | null;
  to?: string;
  owner?: string | null;
  block?: number | null;
  time?: number | null;
  minted?: { policy: string; name: string; fingerprint: string; quantity: string }[];
  metadata?: Record<string, unknown> | null;
  feeLovelace?: string;
}
export const readMint = (chain: MintChain, hash: string): Promise<MintRead> => getJson(`action=mint&chain=${chain}&tx=${hash}`);

export interface ChainRow {
  id: string;
  gasGwei: number;
  height: number;
  blockSec: number | null;
  usd: number | null;
}
export interface ChainFeed {
  updatedAt: string;
  chains: ChainRow[];
  solUsd: number | null;
  adaUsd: number | null;
}
export const readChains = (): Promise<ChainFeed> => getJson('action=chains');

/* ─────────────── Bộ sưu tập ─────────────── */

const KEY = 'vne_web3_nfts_v2';
export const COLLECTION_EVENT = 'vne:web3-nfts-updated';
export interface MintedNft {
  chain: MintChain;
  tx: string;
  type: NftType;
  title: string;
  stage: number;
  proof: string;
  at: string;
  state: 'pending' | 'minted' | 'failed';
  /** Mã tra cứu công khai /verify/<code>, có khi đã lên chuỗi. */
  code?: string;
}
export function getCollection(): MintedNft[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]') as MintedNft[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function saveNft(n: MintedNft): void {
  const rest = getCollection().filter((x) => x.tx !== n.tx);
  try {
    localStorage.setItem(KEY, JSON.stringify([n, ...rest].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 60)));
  } catch {
    // Trình duyệt hết chỗ: NFT vẫn ở trên chuỗi, chỉ không nhớ trong danh sách
  }
  window.dispatchEvent(new CustomEvent(COLLECTION_EVENT));
}
export const contractOf = (chain: 'sepolia' | 'base'): string => VNE_CONTRACT_ADDRESSES[`0x${chainById(chain).chainId.toString(16)}`]?.nft || '';
export const mintChains = (): MintChain[] => (['sepolia', 'base', 'preprod'] as MintChain[]).filter((c) => c === 'preprod' || /^0x[0-9a-f]{40}$/i.test(contractOf(c)));

/** Đọc lại một giao dịch đúc; trả về bản ghi đã cập nhật khi chuỗi có câu trả lời. */
export async function refreshNft(n: MintedNft): Promise<MintedNft> {
  const r = await readMint(n.chain, n.tx);
  let next = n;
  if (r.state === 'minted') {
    const code = n.chain === 'preprod' ? `preprod-${n.tx}` : r.tokenId ? `${n.chain}-${r.tokenId}` : undefined;
    next = { ...n, state: 'minted', code };
  } else if (r.state === 'reverted' || r.state === 'not_mint') next = { ...n, state: 'failed' };
  if (next !== n) saveNft(next);
  return next;
}

/* ─────────────── Đúc ─────────────── */

export interface MintInput {
  type: NftType;
  title: string;
  stage: number;
  proof: string;
}

export async function mintOnEvm(chain: 'sepolia' | 'base', input: MintInput, expectOwner: string): Promise<MintedNft> {
  await switchWalletTo(chainById(chain));
  const evm: EvmWalletState | null = await restoreEvmWallet();
  if (!evm || evm.address.toLowerCase() !== expectOwner.toLowerCase()) {
    throw new Error(tx({ vi: 'Tài khoản trong ví vừa thay đổi. Hãy kết nối lại rồi đúc.', en: 'The account in your wallet changed. Reconnect and mint again.', zh: '钱包账户已变更，请重新连接后再铸造。' }));
  }
  const hash = await mintTestnetNft({ evm, nftType: input.type, title: input.title, stage: input.stage, sha256Proof: input.proof, uri: metadataUrl(input.type, input.stage, input.proof) });
  const rec: MintedNft = { chain, tx: hash, ...input, at: new Date().toISOString(), state: 'pending' };
  saveNft(rec);
  return rec;
}

export async function mintOnCardano(input: MintInput, wallet: CardanoWalletState): Promise<MintedNft> {
  const api = await window.cardano?.[wallet.walletId]?.enable();
  if (!api?.getUtxos || !api.signTx || !api.submitTx) {
    throw new Error(tx({ vi: 'Ví này không hỗ trợ gửi giao dịch qua CIP-30.', en: 'This wallet cannot send transactions through CIP-30.', zh: '该钱包不支持通过 CIP-30 发送交易。' }));
  }
  if ((await api.getNetworkId()) !== 0) {
    throw new Error(tx({ vi: 'Ví Cardano đang ở mạng chính. Hãy chuyển sang Preprod.', en: 'Your Cardano wallet is on mainnet. Switch it to Preprod.', zh: 'Cardano 钱包处于主网，请切换至 Preprod。' }));
  }
  const { assemble, buildMint, parseUtxo } = await import('./cardanoMint.ts');
  const utxos = ((await api.getUtxos()) ?? []).map(parseUtxo).filter((u) => u !== null);
  let plan;
  try {
    plan = buildMint({
      utxos,
      change: hexToBytes(await api.getChangeAddress()),
      assetName: assetName(`VNE${input.type}${input.proof.slice(0, 10)}`),
      fields: {
        name: input.title,
        image: `https://vneconomics.com${artPath(input.type, input.stage, input.proof)}`,
        mediaType: 'image/svg+xml',
        type: input.type,
        stage: String(input.stage),
        sha256: input.proof,
        app: 'vneconomics.com/web3-hub',
        note: 'Self-minted, testnet only',
      },
      nowSec: Math.floor(Date.now() / 1000),
    });
  } catch (e) {
    if (e instanceof Error && e.message === 'NO_ADA') {
      throw new Error(tx({ vi: 'Ví cần ít nhất 3,5 tADA không kèm token khác. Hãy xin thêm ở vòi nước Preprod.', en: 'The wallet needs at least 3.5 tADA that is not bundled with other tokens. Get more from the Preprod faucet.', zh: '钱包需要至少 3.5 tADA 且未与其他代币捆绑。请到 Preprod 水龙头领取。' }));
    }
    throw e;
  }
  const witness = await api.signTx(plan.unsigned, true);
  const hash = (await api.submitTx(assemble(plan, witness))).toLowerCase();
  const rec: MintedNft = { chain: 'preprod', tx: hash, ...input, at: new Date().toISOString(), state: 'pending' };
  saveNft(rec);
  return rec;
}
