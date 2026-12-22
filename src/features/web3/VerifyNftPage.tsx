/**
 * Trang xác thực NFT công khai (/verify/<mã>).
 * - sepolia-<id>, base-<id>, preprod-<txhash>: đọc thẳng blockchain, máy nào mở cũng ra cùng kết quả.
 * - Mã sách độc bản 1-of-1: đọc sổ đăng ký của thư viện như trước.
 * - Mã cũ của Cardano Hub: chỉ là bản ghi trên trình duyệt, nói rõ là không có trên blockchain.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, CheckCircle2, FileSearch, Loader2, RefreshCw, ShieldAlert, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { bytesToHex, sha256 } from 'viem';
import { getProductBySlug } from '../../core/data/catalogService.ts';
import { getNftByVerifyCode } from './multiChainWalletService.ts';
import { formatShortWallet, getBookNftByVerifyCode } from '../library/bookNftRegistryService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { chainById } from '../sim/testnet/tnModels.ts';
import { btnGhost, btnPrimary, CopyButton, Note, Out, Row, short } from '../sim/testnet/tnUi.tsx';
import { artPath, decodeAddressResult, decodeCertificate, NFT_TYPES, parseVerifyCode, recordProof, type NftType, type VerifyRef } from './hub/hubModels.ts';
import { contractOf, readMint, readNft } from './hub/hubService.ts';

interface ChainCert {
  title: string;
  type: string;
  stage: number;
  proof: string;
  owner: string | null;
  mintedAt: number | null;
  tokenLabel: string;
  contract: string;
  link: string;
  /** Dấu vân tay tính lại từ dữ liệu trên chuỗi và chủ hiện tại; null khi không áp dụng. */
  proofMatch: boolean | null;
}
type Result = { state: 'loading' } | { state: 'error' } | { state: 'missing' } | { state: 'pending' } | { state: 'ok'; cert: ChainCert };

const joined = (v: unknown): string => (Array.isArray(v) ? v.join('') : typeof v === 'string' || typeof v === 'number' ? String(v) : '');
/** Tìm bản ghi CIP-25 có trường sha256 trong metadata nhãn 721. */
function findVneMeta(node: unknown, depth = 0): Record<string, unknown> | null {
  if (!node || typeof node !== 'object' || Array.isArray(node) || depth > 5) return null;
  const o = node as Record<string, unknown>;
  if ('sha256' in o && 'name' in o) return o;
  for (const v of Object.values(o)) {
    const hit = findVneMeta(v, depth + 1);
    if (hit) return hit;
  }
  return null;
}

async function readChain(ref: VerifyRef): Promise<Result> {
  if (ref.kind === 'token') {
    const contract = contractOf(ref.chain);
    if (!contract) return { state: 'missing' };
    const r = await readNft(ref.chain, contract, ref.id);
    const c = decodeCertificate(r.cert);
    if (!r.found || !c || !c.title) return { state: 'missing' };
    const owner = decodeAddressResult(r.owner);
    const known = NFT_TYPES.includes(c.nftType as NftType);
    return {
      state: 'ok',
      cert: {
        title: c.title,
        type: c.nftType,
        stage: c.stage,
        proof: c.proof,
        owner,
        mintedAt: c.mintedAt || null,
        tokenLabel: `#${ref.id}`,
        contract,
        link: `${chainById(ref.chain).addressUrl}${contract}`,
        proofMatch: known && c.nftType !== 'proof' && owner ? recordProof(c.nftType as NftType, c.title, c.stage, owner) === c.proof : null,
      },
    };
  }
  const r = await readMint('preprod', ref.tx);
  if (r.state === 'rpc_error') return { state: 'error' };
  if (r.state === 'pending') return { state: 'pending' };
  const m = findVneMeta(r.metadata);
  if (r.state !== 'minted' || !r.minted?.length || !m) return { state: 'missing' };
  return {
    state: 'ok',
    cert: {
      title: joined(m.name),
      type: joined(m.type),
      stage: Number(joined(m.stage)) || 1,
      proof: joined(m.sha256),
      owner: r.owner ?? null,
      mintedAt: r.time ?? null,
      tokenLabel: r.minted[0].fingerprint,
      contract: r.minted[0].policy,
      link: `${chainById('preprod').txUrl}${ref.tx}`,
      proofMatch: null,
    },
  };
}

const typeName = (t: string): string =>
  t === 'passport'
    ? tx({ vi: 'Hộ chiếu số', en: 'Digital passport', zh: '数字通行证' })
    : t === 'certificate'
      ? tx({ vi: 'Chứng nhận tự học', en: 'Self-study certificate', zh: '自学证书' })
      : t === 'proof'
        ? tx({ vi: 'Bằng chứng tài liệu', en: 'Document proof', zh: '文件证明' })
        : t === 'book'
          ? tx({ vi: 'Sách NFT', en: 'Book NFT', zh: '图书 NFT' })
          : t || 'NFT';

const FileCheck: React.FC<{ proof: string }> = ({ proof }) => {
  const [res, setRes] = useState<{ name: string; ok: boolean } | null>(null);
  const pick = async (f: File | undefined) => {
    if (f) setRes({ name: f.name, ok: sha256(bytesToHex(new Uint8Array(await f.arrayBuffer()))).slice(2) === proof.toLowerCase().replace(/^0x/, '') });
  };
  return (
    <section className="rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-3">
      <h2 className="font-bold inline-flex items-center gap-2">
        <FileSearch className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Bạn có tệp gốc? Đối chiếu tại đây', en: 'Have the original file? Compare it here', zh: '有原始文件？在此比对' })}
      </h2>
      <input type="file" aria-label={tx({ vi: 'Chọn tệp để đối chiếu', en: 'Choose a file to compare', zh: '选择要比对的文件' })} onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-sm" />
      {res && (
        <Note tone={res.ok ? 'good' : 'bad'}>
          {res.ok
            ? tx({ vi: `${res.name} khớp từng byte với tệp được ghi lên chuỗi.`, en: `${res.name} matches the recorded file byte for byte.`, zh: `${res.name} 与链上记录的文件逐字节一致。` })
            : tx({ vi: `${res.name} khác với tệp được ghi lên chuỗi, dù chỉ một byte.`, en: `${res.name} differs from the recorded file, even if by one byte.`, zh: `${res.name} 与链上记录的文件不同，哪怕只差一个字节。` })}
        </Note>
      )}
      <p className="text-xs text-ink-500">{tx({ vi: 'Tệp được tính ngay trên máy bạn, không tải lên.', en: 'The file is hashed on your device and never uploaded.', zh: '文件仅在你的设备上计算，不会上传。' })}</p>
    </section>
  );
};

const CertView: React.FC<{ code: string; refr: VerifyRef; cert: ChainCert }> = ({ code, refr, cert }) => {
  const chain = chainById(refr.chain);
  return (
    <div className="rounded-2xl border border-emerald-300 dark:border-emerald-900 bg-paper-50 dark:bg-ink-900 p-5 sm:p-8 space-y-5">
      <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
        <CheckCircle2 className="w-5 h-5" /> {tx({ vi: `NFT này có thật trên ${chain.name}`, en: `This NFT exists on ${chain.name}`, zh: `该 NFT 确实存在于 ${chain.name}` })}
      </p>
      <div className="grid md:grid-cols-[18rem_1fr] gap-6">
        <img src={artPath(cert.type, cert.stage, cert.proof)} alt={cert.title} width={600} height={600} className="w-full max-w-xs mx-auto md:max-w-none aspect-square rounded-2xl border border-paper-300 dark:border-ink-800 bg-ink-900" />
        <div className="min-w-0 space-y-3">
          <p className="text-sm text-ink-500">{typeName(cert.type)}</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50 break-words">{cert.title}</h1>
          <dl>
            <Row label={tx({ vi: 'Mã tra cứu', en: 'Verification code', zh: '验证码' })}>
              <span className="inline-flex items-center gap-2"><code className="font-mono text-xs break-all">{code}</code> <CopyButton text={window.location.href} /></span>
            </Row>
            <Row label={tx({ vi: 'Chủ sở hữu hiện tại', en: 'Current owner', zh: '当前所有者' })}>{cert.owner ? <Out href={`${chain.addressUrl}${cert.owner}`}><code className="font-mono text-xs">{short(cert.owner, 14, 8)}</code></Out> : tx({ vi: 'Chưa đọc được', en: 'Not available', zh: '暂不可用' })}</Row>
            <Row label="Token"><code className="font-mono text-xs break-all">{cert.tokenLabel}</code></Row>
            <Row label={refr.kind === 'token' ? tx({ vi: 'Hợp đồng', en: 'Contract', zh: '合约' }) : tx({ vi: 'Chính sách đúc', en: 'Minting policy', zh: '铸造策略' })}><Out href={cert.link}><code className="font-mono text-xs">{short(cert.contract, 14, 8)}</code></Out></Row>
            {cert.mintedAt && <Row label={tx({ vi: 'Đúc lúc', en: 'Minted', zh: '铸造时间' })}>{new Date(cert.mintedAt * 1000).toLocaleString(tx({ vi: 'vi-VN', en: 'en-GB', zh: 'zh-CN' }))}</Row>}
            <Row label="SHA-256"><code className="font-mono text-xs break-all">{cert.proof}</code></Row>
          </dl>
          {cert.proofMatch !== null && (
            <Note tone={cert.proofMatch ? 'good' : 'warn'}>
              {cert.proofMatch
                ? tx({ vi: 'Dấu vân tay khớp với loại, tên, cấp và chủ hiện tại.', en: 'The fingerprint matches the type, title, level and current owner.', zh: '指纹与类型、标题、等级及当前所有者一致。' })
                : tx({ vi: 'Dấu vân tay không khớp với chủ hiện tại. NFT có thể đã được chuyển cho ví khác, hoặc không đúc từ Web3 Hub.', en: 'The fingerprint does not match the current owner. The NFT may have been transferred or was not minted through Web3 Hub.', zh: '指纹与当前所有者不符。该 NFT 可能已转移，或并非由 Web3 Hub 铸造。' })}
            </Note>
          )}
        </div>
      </div>
      {cert.type === 'proof' && <FileCheck proof={cert.proof} />}
      <Note tone="info">
        {tx({
          vi: 'Blockchain chứng minh ví nào giữ NFT và nội dung được ghi lúc nào. Người giữ tự đúc NFT này, VNEconomics không chứng nhận năng lực hay sự thật của nội dung.',
          en: 'The blockchain proves which wallet holds the NFT and when its content was recorded. The holder minted it themselves; VNEconomics does not vouch for skills or for the truth of the content.',
          zh: '区块链证明哪个钱包持有该 NFT 以及内容何时被记录。该 NFT 由持有人自行铸造，VNEconomics 不为其能力或内容真实性作保。',
        })}
      </Note>
    </div>
  );
};

export const VerifyNftPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { lang } = useTranslation();
  const chainRef = parseVerifyCode(id);
  const bookRecord = chainRef ? undefined : getBookNftByVerifyCode(id);
  const legacy = chainRef || bookRecord ? undefined : getNftByVerifyCode(id);
  const localizedBook = bookRecord ? getProductBySlug(bookRecord.book_slug, lang) : undefined;
  const [res, setRes] = useState<Result>({ state: 'loading' });

  const load = useCallback(async () => {
    const ref = parseVerifyCode(id);
    if (!ref) return;
    setRes({ state: 'loading' });
    try {
      setRes(await readChain(ref));
    } catch {
      setRes({ state: 'error' });
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  const shownCode = id.length > 28 ? short(id, 18, 6) : id;
  useSEO({
    title: tx({ vi: `Xác thực NFT ${shownCode} | VNEconomics`, en: `Verify NFT ${shownCode} | VNEconomics`, zh: `验证 NFT ${shownCode} | VNEconomics` }),
    description: tx({
      vi: 'Tra cứu NFT trực tiếp trên blockchain: chủ sở hữu, thời điểm đúc và dấu vân tay SHA-256 của hộ chiếu số, chứng nhận tự học, bằng chứng tài liệu và sách độc bản.',
      en: 'Look an NFT up directly on the blockchain: owner, mint time and SHA-256 fingerprint of digital passports, self-study certificates, document proofs and 1-of-1 books.',
      zh: '直接在区块链上查询 NFT：数字通行证、自学证书、文件证明与独家图书的所有者、铸造时间和 SHA-256 指纹。',
    }),
    canonicalPath: `/verify/${id}`,
  });

  const box = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-8 text-center space-y-3';
  const mintLink = (
    <Link to="/web3-hub/" className={btnPrimary}>
      <Sparkles className="w-4 h-4" /> {tx({ vi: 'Đúc NFT ở Web3 Hub', en: 'Mint an NFT in Web3 Hub', zh: '在 Web3 Hub 铸造 NFT' })}
    </Link>
  );
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#146EBE] dark:text-sky-400">
        <Link to="/web3-hub/" className="inline-flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" /> Web3 Hub
        </Link>
        <Link to="/thu-vien-sach/">{tx({ vi: 'Thư viện Sách', en: 'Book Library', zh: '图书库' })}</Link>
      </div>

      {chainRef ? (
        res.state === 'ok' ? (
          <CertView code={id} refr={chainRef} cert={res.cert} />
        ) : res.state === 'loading' ? (
          <div className={box} role="status">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#146EBE]" />
            <p className="text-sm">{tx({ vi: `Đang đọc ${chainById(chainRef.chain).name}…`, en: `Reading ${chainById(chainRef.chain).name}…`, zh: `正在读取 ${chainById(chainRef.chain).name}…` })}</p>
          </div>
        ) : (
          <div className={box}>
            <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
            <h1 className="font-serif text-xl font-bold">
              {res.state === 'missing'
                ? tx({ vi: 'Không có NFT nào mang mã này', en: 'No NFT has this code', zh: '没有对应此代码的 NFT' })
                : res.state === 'pending'
                  ? tx({ vi: 'NFT đang chờ vào khối', en: 'The NFT is waiting to be included', zh: 'NFT 正等待入块' })
                  : tx({ vi: 'Chưa đọc được blockchain', en: 'The blockchain could not be read', zh: '暂时无法读取区块链' })}
            </h1>
            <p className="text-sm text-ink-700 dark:text-ink-400">
              {res.state === 'missing'
                ? tx({ vi: 'Blockchain đã trả lời và không có bản ghi nào khớp. Hãy kiểm lại mã.', en: 'The blockchain answered and holds no matching record. Check the code.', zh: '区块链已回应，但没有匹配记录，请检查代码。' })
                : tx({ vi: 'Điều này chưa nói gì về NFT. Hãy thử lại sau ít phút.', en: 'This says nothing about the NFT yet. Try again in a few minutes.', zh: '这还不能说明 NFT 的真伪，请几分钟后重试。' })}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button type="button" className={btnGhost} onClick={() => void load()}>
                <RefreshCw className="w-4 h-4" /> {tx({ vi: 'Đọc lại', en: 'Read again', zh: '重新读取' })}
              </button>
              {res.state === 'missing' && mintLink}
            </div>
          </div>
        )
      ) : bookRecord ? (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-900 bg-paper-50 dark:bg-ink-900 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" /> {tx({ vi: 'Sách NFT độc bản 1-of-1 trong sổ đăng ký thư viện', en: '1-of-1 book NFT in the library registry', zh: '图书库登记的 1-of-1 图书 NFT' })}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold">
              <Award className="w-3.5 h-3.5" /> 1-of-1 Master Edition
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">{localizedBook?.title || bookRecord.book_title}</h1>
          <dl>
            <Row label={tx({ vi: 'Mã tra cứu', en: 'Verification code', zh: '验证码' })}><code className="font-mono text-xs">{bookRecord.verify_code}</code></Row>
            <Row label={tx({ vi: 'Mạng lưới', en: 'Network', zh: '网络' })}>{bookRecord.network}</Row>
            <Row label={tx({ vi: 'Chủ sở hữu đầu tiên', en: 'First owner', zh: '首位所有者' })}><span className="inline-flex items-center gap-1 font-bold"><UserCheck className="w-3.5 h-3.5" /> {bookRecord.owner_name}</span></Row>
            <Row label={tx({ vi: 'Ví sở hữu', en: 'Owner wallet', zh: '拥有者钱包' })}><code className="font-mono text-xs">{formatShortWallet(bookRecord.owner_address)}</code></Row>
            <Row label="Token ID">#{bookRecord.token_id}</Row>
            <Row label={tx({ vi: 'Thời gian đúc', en: 'Minted at', zh: '铸造时间' })}>{bookRecord.minted_at.slice(0, 19).replace('T', ' ')}</Row>
            <Row label="Transaction hash"><code className="font-mono text-xs break-all">{bookRecord.tx_hash}</code></Row>
            <Row label="SHA-256 Proof"><code className="font-mono text-xs break-all">{bookRecord.sha256_proof}</code></Row>
          </dl>
        </div>
      ) : legacy ? (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 p-6 sm:p-8 space-y-4">
          <p className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" /> {tx({ vi: 'Bản ghi cũ, không có trên blockchain', en: 'Old record, not on a blockchain', zh: '旧记录，不在区块链上' })}
          </p>
          <h1 className="font-serif text-2xl font-bold">{legacy.title}</h1>
          <p className="text-sm">
            {tx({
              vi: 'Trang Cardano Hub cũ chỉ lưu bản ghi này trên trình duyệt của bạn, nên người khác không kiểm được. Bạn có thể đúc lại miễn phí để có NFT thật.',
              en: 'The old Cardano Hub page saved this record only in your browser, so nobody else can check it. You can mint again for free to get a real NFT.',
              zh: '旧版 Cardano Hub 仅把此记录保存在你的浏览器中，他人无法核验。你可以免费重新铸造，获得真正的 NFT。',
            })}
          </p>
          {mintLink}
        </div>
      ) : (
        <div className={box}>
          <ShieldCheck className="w-10 h-10 text-ink-500 mx-auto" />
          <h1 className="font-serif text-xl font-bold">{tx({ vi: 'Mã này không đúng dạng', en: 'This code is not in a known format', zh: '该代码格式不正确' })}</h1>
          <p className="text-sm text-ink-700 dark:text-ink-400">
            {tx({ vi: 'Mã NFT có dạng sepolia-12 hoặc preprod- kèm mã giao dịch. Mã cũ chỉ tra được trên trình duyệt đã tạo ra nó.', en: 'NFT codes look like sepolia-12, or preprod- followed by a transaction hash. Older codes work only in the browser that created them.', zh: 'NFT 代码形如 sepolia-12，或 preprod- 加交易哈希。旧代码只能在创建它的浏览器中查询。' })}
          </p>
          <div className="pt-2">{mintLink}</div>
        </div>
      )}
    </div>
  );
};
