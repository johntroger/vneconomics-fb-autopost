/**
 * Lớp nối trang Testnet Swap với máy chủ và ví: đọc trạng thái mạng, tra và chấm giao dịch, cộng điểm, lưu lệnh đang chờ.
 * Người đã đăng nhập: api/game.php tự đọc blockchain rồi cộng điểm. Tài khoản chỉ lưu trên máy: cộng vào ví cục bộ.
 */
import { tx } from '../../../core/i18n/i18nService.ts';
import { getFirebaseIdToken, getSavedProfile } from '../../account/accountService.ts';
import { creditVerifiedPoints, hasRegisteredAccount } from '../../game/vneGameService.ts';
import { vnDayKey } from '../../game/hubModels.ts';
import { chainById, DAILY_CAP, swapCode, toDecimal, type ChainId, type ChainMeta, type TxState } from './tnModels.ts';

/* ─────────────── API ─────────────── */

export interface NetworkRow {
  id: ChainId;
  online: boolean;
  height?: number;
  time?: number;
  baseFeeHex?: string | null;
  gasPriceHex?: string | null;
  fullPct?: number | null;
  txCount?: number | null;
  blockSec?: number | null;
  sampleTx?: string | null;
  treasuryHex?: string | null;
  treasuryLovelace?: string;
  epoch?: number;
}
export interface NetworkStatus {
  updatedAt: string;
  networks: NetworkRow[];
}

export interface TxInfo {
  found: boolean;
  error?: string;
  from?: string;
  to?: string;
  valueHex?: string;
  nonce?: number | null;
  type?: number | null;
  gasLimit?: number | null;
  gasUsed?: number | null;
  gasPriceHex?: string;
  maxFeeHex?: string | null;
  tipHex?: string | null;
  l1FeeHex?: string | null;
  dataBytes?: number;
  selector?: string;
  logs?: number;
  ok?: boolean | null;
  block?: number | null;
  time?: number | null;
  confirmations?: number;
  outputs?: { to: string; lovelace: string }[];
  feeLovelace?: string;
  inputs?: number;
  size?: number;
}
export interface Verdict {
  state: TxState;
  vne: number;
  need: number;
  confirmations: number;
}

async function getJson<T>(query: string): Promise<T> {
  const res = await fetch(`/api/testnet.php?${query}`, { headers: { Accept: 'application/json' } });
  const j = (await res.json()) as { ok: boolean; data?: T; error?: { message?: string } };
  if (!j.ok || !j.data) throw new Error(j.error?.message || `HTTP ${res.status}`);
  return j.data;
}
export const fetchStatus = (): Promise<NetworkStatus> => getJson('action=status');
export const fetchTx = (chain: ChainId, hash: string): Promise<{ hash: string; tx: TxInfo }> => getJson(`action=tx&chain=${chain}&tx=${encodeURIComponent(hash)}`);
export const verifyTx = (chain: ChainId, hash: string, code: number): Promise<{ hash: string; tx: TxInfo; verdict: Verdict }> =>
  getJson(`action=verify&chain=${chain}&tx=${encodeURIComponent(hash)}&code=${code}`);

/* ─────────────── Mã của tài khoản ─────────────── */

/** Định danh dùng để sinh mã: uid trong phiên đăng nhập, hoặc id hồ sơ cục bộ. Null khi chưa có tài khoản. */
export async function resolveSwapIdentity(): Promise<{ code: number; signedIn: boolean } | null> {
  const token = await getFirebaseIdToken();
  if (token) {
    try {
      const body = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const sub = (JSON.parse(atob(body)) as { sub?: string }).sub;
      if (sub) return { code: swapCode(sub), signedIn: true };
    } catch {
      // Token lạ thì coi như chưa đăng nhập
    }
  }
  const p = getSavedProfile();
  return hasRegisteredAccount() && p?.uid ? { code: swapCode(p.uid), signedIn: false } : null;
}

/* ─────────────── Lịch sử và lệnh chờ ─────────────── */

const KEY_HISTORY = 'vne_testnet_swaps_v1';
const KEY_PENDING = 'vne_testnet_pending_v1';

/** Giữ các trường của bản cũ để lịch sử trước đây vẫn hiện. */
export interface SwapRecord {
  id: string;
  network: string;
  chain?: ChainId;
  txHash: string;
  amountLabel: string;
  vneCredited: number;
  createdAt: string;
}
export interface PendingSwap {
  chain: ChainId;
  hash: string;
  code: number;
  startedAt: number;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown): void {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // Ignore storage errors
  }
}
export const getHistory = (): SwapRecord[] => read<SwapRecord[]>(KEY_HISTORY, []);
export const getPending = (): PendingSwap | null => read<PendingSwap | null>(KEY_PENDING, null);
export const setPending = (p: PendingSwap | null): void => write(KEY_PENDING, p);

/** Tổng đã đổi trong ngày theo giờ Việt Nam. */
export const sumToday = (list: SwapRecord[], now = Date.now()): number =>
  list.filter((s) => vnDayKey(new Date(s.createdAt).getTime()) === vnDayKey(now)).reduce((n, s) => n + s.vneCredited, 0);
export const getTodaySwapped = (): number => sumToday(getHistory());

/* ─────────────── Cộng điểm ─────────────── */

export type CreditResult = { ok: true; vne: number } | { ok: false; reason: 'account' | 'used' | 'cap' | 'mismatch' | 'retry' };

export async function creditSwap(p: PendingSwap, vne: number, amount: bigint): Promise<CreditResult> {
  if (!hasRegisteredAccount()) return { ok: false, reason: 'account' };
  const history = getHistory();
  if (history.some((h) => h.txHash.toLowerCase() === p.hash)) return { ok: false, reason: 'used' };
  if (sumToday(history) + vne > DAILY_CAP) return { ok: false, reason: 'cap' };

  const token = await getFirebaseIdToken();
  if (token) {
    try {
      const res = await fetch('/api/game.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'testnet_swap', chain: p.chain, tx_hash: p.hash }),
      });
      const j = (await res.json()) as { ok: boolean; error?: { code?: string } };
      if (!j.ok) {
        const code = j.error?.code;
        if (code === 'TX_ALREADY_REDEEMED') return { ok: false, reason: 'used' };
        if (code === 'DAILY_SWAP_CAP') return { ok: false, reason: 'cap' };
        if (code === 'TX_NOT_VERIFIED') return { ok: false, reason: 'mismatch' };
        // Tài khoản chưa đồng bộ lên máy chủ thì điểm vẫn vào ví trên trình duyệt như các trang khác
        if (code !== 'USER_NOT_SYNCED') return { ok: false, reason: 'retry' };
      }
    } catch {
      return { ok: false, reason: 'retry' };
    }
  }

  const c = chainById(p.chain);
  const amountLabel = `${toDecimal(amount, c.decimals)} ${c.symbol}`;
  creditVerifiedPoints(vne, tx({ vi: `Đổi testnet ${c.name}`, en: `Testnet swap on ${c.name}`, zh: `测试网兑换 ${c.name}` }));
  const rec: SwapRecord = { id: `swap_${Date.now()}`, network: c.name, chain: p.chain, txHash: p.hash, amountLabel, vneCredited: vne, createdAt: new Date().toISOString() };
  write(KEY_HISTORY, [rec, ...history].slice(0, 50));
  return { ok: true, vne };
}

/* ─────────────── Ví EVM ─────────────── */

/** Chuyển ví sang mạng thử đã chọn, tự thêm mạng nếu ví chưa có. */
export async function switchWalletTo(c: ChainMeta): Promise<void> {
  const eth = window.ethereum;
  if (!eth) throw new Error(tx({ vi: 'Chưa có ví EVM.', en: 'No EVM wallet found.', zh: '未找到 EVM 钱包。' }));
  const chainId = `0x${c.chainId.toString(16)}`;
  try {
    await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] });
  } catch (err) {
    const e = err as { code?: number; data?: { originalError?: { code?: number } } };
    if (e?.code !== 4902 && e?.data?.originalError?.code !== 4902) throw err;
    await eth.request({
      method: 'wallet_addEthereumChain',
      params: [{ chainId, chainName: c.name, nativeCurrency: { name: c.symbol, symbol: c.symbol, decimals: 18 }, rpcUrls: [c.rpcUrl], blockExplorerUrls: [c.txUrl.replace(/\/tx\/$/, '')] }],
    });
  }
  const now = Number(await eth.request({ method: 'eth_chainId' }));
  if (now !== c.chainId) throw new Error(tx({ vi: `Ví chưa chuyển sang ${c.name}.`, en: `The wallet did not switch to ${c.name}.`, zh: `钱包未切换到 ${c.name}。` }));
}

export async function walletBalance(address: string): Promise<bigint> {
  return BigInt(String(await window.ethereum?.request({ method: 'eth_getBalance', params: [address, 'latest'] })));
}

export async function sendTestTransfer(from: string, to: string, value: bigint, c: ChainMeta): Promise<string> {
  await switchWalletTo(c); // kiểm lại ngay trước khi gửi, tránh người dùng vừa đổi sang mạng chính
  const hash = await window.ethereum?.request({ method: 'eth_sendTransaction', params: [{ from, to, value: `0x${value.toString(16)}`, chainId: `0x${c.chainId.toString(16)}` }] });
  return String(hash).toLowerCase();
}
