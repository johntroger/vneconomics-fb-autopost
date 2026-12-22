/** Xưởng đúc của Web3 Hub: kết nối ví, soạn NFT, gửi giao dịch thật, chờ chuỗi xác nhận, bộ sưu tập. */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, FileCheck2, Fingerprint, Loader2, RefreshCw, Sparkles, Wallet } from 'lucide-react';
import { sha256, bytesToHex } from 'viem';
import { tx } from '../../../core/i18n/i18nService.ts';
import { getPointsState } from '../../game/vneGameService.ts';
import { chainById } from '../../sim/testnet/tnModels.ts';
import { btnGhost, btnPrimary, inputCls, Note, Out, Pill, SectionCard, Seg, short } from '../../sim/testnet/tnUi.tsx';
import { connectCardanoWallet, connectEvmTestnetWallet, detectCardanoWallets, formatWalletError, getMintedNfts } from '../multiChainWalletService.ts';
import { useWalletSession } from '../useWalletSession.ts';
import { artPath, recordProof, type MintChain, type NftType } from './hubModels.ts';
import { COLLECTION_EVENT, getCollection, mintChains, mintOnCardano, mintOnEvm, refreshNft, type MintedNft } from './hubService.ts';

const TYPE_TEXT = (t: NftType): { name: string; hint: string; title: string } =>
  ({
    passport: { name: tx({ vi: 'Hộ chiếu số', en: 'Digital passport', zh: '数字通行证' }), hint: tx({ vi: 'Ghi cấp VNE hiện tại của bạn.', en: 'Records your current VNE level.', zh: '记录你当前的 VNE 等级。' }), title: tx({ vi: 'Hộ chiếu Kinh tế số VNEconomics', en: 'VNEconomics Digital Economy Passport', zh: 'VNEconomics 数字经济通行证' }) },
    certificate: { name: tx({ vi: 'Chứng nhận tự học', en: 'Self-study certificate', zh: '自学证书' }), hint: tx({ vi: 'Bạn tự khai điều đã học. Không phải bằng cấp.', en: 'You declare what you learned. It is not a qualification.', zh: '由你自行声明所学内容，并非资质证明。' }), title: tx({ vi: 'Hoàn thành 7 bài Web3 Hub', en: 'Completed the 7 Web3 Hub lessons', zh: '完成 Web3 Hub 7 课' }) },
    proof: { name: tx({ vi: 'Bằng chứng tài liệu', en: 'Document proof', zh: '文件证明' }), hint: tx({ vi: 'Đóng dấu thời gian cho một tệp mà không công khai tệp.', en: 'Timestamp a file without publishing it.', zh: '为文件加时间戳而不公开文件。' }), title: tx({ vi: 'Bản thảo nghiên cứu', en: 'Research manuscript', zh: '研究手稿' }) },
  })[t];

const ICONS: Record<NftType, React.ComponentType<{ className?: string }>> = { passport: Fingerprint, certificate: Award, proof: FileCheck2 };
const EMPTY_OWNER = '0x0000000000000000000000000000000000000000';

const WalletBox: React.FC<{ chain: MintChain }> = ({ chain }) => {
  const { evm, cardano, setEvm, setCardano } = useWalletSession();
  const [err, setErr] = useState('');
  const [found, setFound] = useState<string[]>(() => detectCardanoWallets());
  useEffect(() => {
    setErr('');
    const t = window.setTimeout(() => setFound(detectCardanoWallets()), 800); // tiện ích ví nạp chậm hơn trang
    return () => window.clearTimeout(t);
  }, [chain]);
  const run = async (fn: () => Promise<void>) => {
    setErr('');
    try {
      await fn();
    } catch (e) {
      setErr(formatWalletError(e, tx({ vi: 'Không kết nối được ví.', en: 'Could not connect the wallet.', zh: '无法连接钱包。' })));
    }
  };
  const on = chain === 'preprod' ? cardano : evm;
  const address = chain === 'preprod' ? cardano?.addressHex : evm?.address;
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Ví của bạn', en: 'Your wallet', zh: '你的钱包' })}</p>
      {on && address ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Wallet className="w-4 h-4 text-emerald-600" />
          <strong>{chain === 'preprod' ? cardano?.walletId.toUpperCase() : evm?.walletName}</strong>
          <code className="font-mono text-xs">{short(address, 10, 6)}</code>
          {on.isMainnetDanger && <Pill tone="bad">{tx({ vi: 'Đang ở mạng chính', en: 'On mainnet', zh: '处于主网' })}</Pill>}
          <button type="button" className="ml-auto text-xs underline text-ink-500" onClick={() => (chain === 'preprod' ? setCardano(null) : setEvm(null))}>
            {tx({ vi: 'Ngắt', en: 'Disconnect', zh: '断开' })}
          </button>
        </div>
      ) : chain === 'preprod' ? (
        found.length ? (
          <div className="flex flex-wrap gap-2">
            {found.map((w) => (
              <button key={w} type="button" className={btnGhost} onClick={() => run(async () => setCardano(await connectCardanoWallet(w)))}>
                <Wallet className="w-3.5 h-3.5" /> {tx({ vi: 'Kết nối', en: 'Connect', zh: '连接' })} {w}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-700 dark:text-ink-400">
            {tx({ vi: 'Chưa thấy ví Cardano. Cài Eternl, Lace hoặc Vespr, chọn mạng Preprod rồi tải lại trang.', en: 'No Cardano wallet found. Install Eternl, Lace or Vespr, choose Preprod, then reload.', zh: '未检测到 Cardano 钱包。请安装 Eternl、Lace 或 Vespr，选择 Preprod 后刷新。' })}
          </p>
        )
      ) : (
        <button type="button" className={btnGhost} onClick={() => run(async () => setEvm(await connectEvmTestnetWallet()))}>
          <Wallet className="w-3.5 h-3.5" /> {tx({ vi: 'Kết nối MetaMask, Rabby hoặc OKX', en: 'Connect MetaMask, Rabby or OKX', zh: '连接 MetaMask、Rabby 或 OKX' })}
        </button>
      )}
      {err && <Note tone="bad">{err}</Note>}
    </div>
  );
};

export const MintStudio: React.FC = () => {
  const { evm, cardano } = useWalletSession();
  const [type, setType] = useState<NftType>('passport');
  const [titles, setTitles] = useState<Partial<Record<NftType, string>>>({});
  const [chain, setChain] = useState<MintChain>('sepolia');
  const [file, setFile] = useState<{ name: string; hash: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState<MintedNft | null>(null);
  const list = useCollection();
  const stage = Math.max(1, Math.min(4, getPointsState().tierLevel));

  const text = TYPE_TEXT(type);
  const title = titles[type] ?? text.title;
  const owner = chain === 'preprod' ? cardano?.addressHex : evm?.address;
  const proof = type === 'proof' ? (file?.hash ?? '') : recordProof(type, title.trim(), stage, owner || EMPTY_OWNER);
  const live = sent ? (list.find((n) => n.tx === sent.tx) ?? sent) : null;

  const pickFile = async (f: File | undefined) => {
    if (!f) return;
    setErr('');
    if (f.size > 50 * 1024 * 1024) {
      setErr(tx({ vi: 'Tệp quá 50 MB. Hãy chọn tệp nhỏ hơn.', en: 'The file is over 50 MB. Pick a smaller one.', zh: '文件超过 50 MB，请选择更小的文件。' }));
      return;
    }
    setFile({ name: f.name, hash: sha256(bytesToHex(new Uint8Array(await f.arrayBuffer()))).slice(2) });
  };
  const mint = async () => {
    setBusy(true);
    setErr('');
    setSent(null);
    try {
      const input = { type, title: title.trim(), stage, proof };
      if (chain === 'preprod') {
        if (cardano) setSent(await mintOnCardano(input, cardano));
      } else if (evm) setSent(await mintOnEvm(chain, input, evm.address));
    } catch (e) {
      setErr(formatWalletError(e, tx({ vi: 'Chưa gửi được giao dịch đúc.', en: 'The mint transaction was not sent.', zh: '铸造交易未发送。' })));
    } finally {
      setBusy(false);
    }
  };
  const ready = Boolean(owner && title.trim() && proof);

  return (
    <SectionCard title={tx({ vi: 'Xưởng đúc NFT', en: 'NFT mint studio', zh: 'NFT 铸造工坊' })} icon={<Sparkles className="w-5 h-5 text-amber-500" />}>
      <div className="grid lg:grid-cols-[1fr_20rem] gap-5">
        <div className="space-y-4 min-w-0">
          <div className="grid sm:grid-cols-3 gap-2" role="radiogroup" aria-label={tx({ vi: 'Loại NFT', en: 'NFT type', zh: 'NFT 类型' })}>
            {(['passport', 'certificate', 'proof'] as NftType[]).map((t) => {
              const Icon = ICONS[t];
              return (
                <button key={t} type="button" role="radio" aria-checked={type === t} onClick={() => { setType(t); setErr(''); }} className={`rounded-xl border p-3 text-left space-y-1 ${type === t ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/40' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}>
                  <span className="flex items-center gap-1.5 text-sm font-bold"><Icon className="w-4 h-4 text-[#146EBE] dark:text-sky-400" /> {TYPE_TEXT(t).name}</span>
                  <span className="block text-xs text-ink-700 dark:text-ink-400">{TYPE_TEXT(t).hint}</span>
                </button>
              );
            })}
          </div>

          {type === 'proof' && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Chọn tệp (tệp không rời khỏi máy bạn)', en: 'Choose a file (it never leaves your device)', zh: '选择文件（文件不会离开你的设备）' })}</span>
              <input type="file" onChange={(e) => void pickFile(e.target.files?.[0])} className="block w-full text-sm" />
              {file && <code className="block text-xs font-mono break-all text-ink-500">SHA-256: {file.hash}</code>}
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Tên ghi lên chuỗi (công khai)', en: 'Title written on-chain (public)', zh: '写入链上的标题（公开）' })}</span>
            <input value={title} maxLength={80} onChange={(e) => setTitles((s) => ({ ...s, [type]: e.target.value }))} className={inputCls} />
          </label>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Đúc trên mạng', en: 'Mint on', zh: '铸造网络' })}</p>
            <Seg value={chain} onChange={(c) => { setChain(c); setErr(''); }} options={mintChains().map((c) => ({ id: c, label: chainById(c).name }))} />
          </div>
          <WalletBox chain={chain} />

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void mint()} disabled={busy || !ready} className={`${btnPrimary} !text-sm !px-5 !py-2.5`}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {busy ? tx({ vi: 'Xác nhận trong ví…', en: 'Confirm in your wallet…', zh: '请在钱包中确认…' }) : tx({ vi: 'Đúc NFT', en: 'Mint NFT', zh: '铸造 NFT' })}
            </button>
            <Link to="/mo-phong/testnet-swap/mang-thu-va-faucet/" className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 underline">
              {tx({ vi: 'Lấy token thử ở đâu?', en: 'Where do I get test tokens?', zh: '哪里领取测试代币？' })}
            </Link>
          </div>
          {!owner && <p className="text-xs text-ink-500">{tx({ vi: 'Kết nối ví để bật nút đúc.', en: 'Connect a wallet to enable minting.', zh: '连接钱包后即可铸造。' })}</p>}
          {err && <Note tone="bad">{err}</Note>}
          {live && (
            <Note tone={live.state === 'minted' ? 'good' : live.state === 'failed' ? 'bad' : 'info'}>
              {live.state === 'minted' ? (
                <>
                  {tx({ vi: 'NFT đã có trên blockchain.', en: 'Your NFT is on the blockchain.', zh: 'NFT 已在区块链上。' })}{' '}
                  {live.code && <Link className="font-bold underline" to={`/verify/${live.code}`}>{tx({ vi: 'Mở trang xác thực công khai', en: 'Open its public verification page', zh: '打开公开验证页' })}</Link>}
                </>
              ) : live.state === 'failed' ? (
                tx({ vi: 'Giao dịch đã vào khối nhưng bị từ chối, không có NFT nào được tạo.', en: 'The transaction was included but reverted, so no NFT was created.', zh: '交易已入块但被拒绝，未创建 NFT。' })
              ) : (
                <span className="inline-flex flex-wrap items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> {tx({ vi: 'Đã gửi, đang chờ mạng đưa vào khối.', en: 'Sent. Waiting for the network to include it.', zh: '已发送，等待网络打包。' })}
                  <Out href={`${chainById(live.chain).txUrl}${live.tx}`}>{short(live.tx, 8, 6)}</Out>
                </span>
              )}
            </Note>
          )}
        </div>

        <figure className="space-y-2">
          <img src={artPath(type, stage, proof || '0'.repeat(16))} alt={tx({ vi: 'Ảnh NFT vẽ từ dấu vân tay SHA-256', en: 'NFT image drawn from its SHA-256 fingerprint', zh: '由 SHA-256 指纹绘制的 NFT 图片' })} width={600} height={600} className="w-full max-w-xs mx-auto lg:max-w-none aspect-square rounded-2xl border border-paper-300 dark:border-ink-800 bg-ink-900" />
          <figcaption className="text-xs text-ink-700 dark:text-ink-400 leading-relaxed">
            {tx({ vi: 'Hoa văn vẽ từ dấu vân tay của NFT. Đổi tên, đổi ví hay đổi tệp thì hình đổi theo.', en: 'The pattern is drawn from the NFT’s fingerprint. Change the title, wallet or file and it changes too.', zh: '图案由 NFT 指纹绘制。更改标题、钱包或文件，图案随之变化。' })}
          </figcaption>
        </figure>
      </div>
    </SectionCard>
  );
};

function useCollection(): MintedNft[] {
  const [list, setList] = useState<MintedNft[]>(() => getCollection());
  useEffect(() => {
    const sync = () => setList(getCollection());
    window.addEventListener(COLLECTION_EVENT, sync);
    return () => window.removeEventListener(COLLECTION_EVENT, sync);
  }, []);
  return list;
}

const LOST_MS = 3 * 3600_000;

export const Collection: React.FC = () => {
  const list = useCollection();
  const [legacy] = useState(() => getMintedNfts().length);
  const [checking, setChecking] = useState(false);
  const busy = useRef(false);
  const pending = list.filter((n) => n.state === 'pending');
  const waiting = pending.some((n) => Date.now() - new Date(n.at).getTime() < LOST_MS);

  const check = async () => {
    if (busy.current) return;
    busy.current = true;
    setChecking(true);
    for (const n of getCollection().filter((x) => x.state === 'pending').slice(0, 5)) {
      try {
        await refreshNft(n);
      } catch {
        // Nút blockchain bận: lượt sau hỏi lại
      }
    }
    busy.current = false;
    setChecking(false);
  };
  useEffect(() => {
    if (!waiting) return;
    void check();
    const t = window.setInterval(() => {
      if (!document.hidden) void check();
    }, 10_000);
    return () => window.clearInterval(t);
  }, [waiting]);

  if (!list.length && !legacy) return null;
  return (
    <section className="space-y-3" aria-labelledby="hub-collection">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="hub-collection" className="font-bold text-lg">{tx({ vi: 'NFT bạn đã đúc', en: 'NFTs you minted', zh: '你铸造的 NFT' })}</h2>
        {pending.length > 0 && (
          <button type="button" className={btnGhost} onClick={() => void check()} disabled={checking}>
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} /> {tx({ vi: 'Kiểm tra lại', en: 'Check again', zh: '重新检查' })}
          </button>
        )}
      </div>
      {legacy > 0 && (
        <Note tone="warn">
          {tx({
            vi: `Trình duyệt này còn ${legacy} bản ghi từ trang Cardano Hub cũ. Chúng chỉ được lưu trên máy, chưa có trên blockchain. Bạn có thể đúc lại miễn phí ở trên.`,
            en: `This browser holds ${legacy} record(s) from the old Cardano Hub page. They were only saved locally and are not on a blockchain. You can mint again above for free.`,
            zh: `此浏览器仍有 ${legacy} 条来自旧版 Cardano Hub 的记录。它们只保存在本地，并不在区块链上。你可以在上方免费重新铸造。`,
          })}
        </Note>
      )}
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {list.map((n) => (
          <li key={n.tx} className="flex gap-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3">
            <img src={artPath(n.type, n.stage, n.proof)} alt="" width={72} height={72} loading="lazy" className="w-[72px] h-[72px] rounded-lg shrink-0" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold truncate" title={n.title}>{n.title}</p>
              <p className="text-xs text-ink-500">{chainById(n.chain).name}</p>
              {n.state === 'minted' && n.code ? (
                <Link to={`/verify/${n.code}`} className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 underline">{tx({ vi: 'Xác thực', en: 'Verify', zh: '验证' })}</Link>
              ) : (
                <span className="flex flex-wrap items-center gap-2">
                  <Pill tone={n.state === 'failed' ? 'bad' : 'info'}>{n.state === 'failed' ? tx({ vi: 'Bị từ chối', en: 'Reverted', zh: '已被拒绝' }) : tx({ vi: 'Đang chờ', en: 'Pending', zh: '等待中' })}</Pill>
                  <Out href={`${chainById(n.chain).txUrl}${n.tx}`} className="text-xs">{short(n.tx, 6, 4)}</Out>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
