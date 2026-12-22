/** Bài 4 đến 7 của Web3 Hub: văn bằng Merkle, chứng chỉ xác minh được, chọn chuỗi, pháp lý. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgeCheck, GraduationCap, Landmark, Layers, RefreshCw, Scale, SearchCheck, ShieldAlert, ShieldCheck, SlidersHorizontal, UserSearch } from 'lucide-react';
import { recoverMessageAddress, type Hex } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { fetchDefiOverview } from '../../market/defi/defiService.ts';
import { btnGhost, btnPrimary, Explain, inputCls, LiveBadge, Mono, Note, num, Out, Row, SectionCard, Seg, short, Slider, Stat, Toggle, TriQuiz, TryIt } from '../../sim/testnet/tnUi.tsx';
import { ADA_MINT_FEE, CHAIN_PROFILES, FACTS_CHECKED, HUB_CHAINS, HUB_QUIZZES, LEGAL_CASES, LEGAL_SOURCES, LEGAL_TIMELINE, LEGAL_UNSURE, MINT_GAS, SOL_MINT, type HubChain } from './hubContent.ts';
import {
  claimDigest, costScore, credentialMessage, diplomaLeaf, guessGpa, judgePresentation, merkleLevels, merkleProof, merkleRoot, speedScore, tvlScore, verifyProof, weighted,
  type Claim, type Criterion, type Diploma, type LegalClass, type VcFailure,
} from './hubModels.ts';
import { readChains, type ChainFeed } from './hubService.ts';
import type { HubLessonProps } from './lessonsNft.tsx';

const randomHex = (bytes: number): string => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
const checkedOn = (): string => new Date(FACTS_CHECKED).toLocaleDateString(tx({ vi: 'vi-VN', en: 'en-GB', zh: 'zh-CN' }));
const plain = (s: string): string => (getLanguage() === 'vi' ? s : s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'));

/** Giá gas và giá coin thật; failed=true khi máy chủ chưa đọc được. */
function useChainFeed() {
  const [feed, setFeed] = useState<ChainFeed | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setFeed(await readChains());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return { feed, failed, load };
}
const usd = (v: number): string => (v > 0 && v < 0.0001 ? '< $0.0001' : `$${v.toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { maximumFractionDigits: v >= 100 ? 0 : v >= 1 ? 2 : 4 })}`);

/* ─────────────── Bài 4 ─────────────── */

const CLASS: Diploma[] = [
  ['SV001', 'Nguyễn Minh An', 'Kinh tế số', '3.62'], ['SV002', 'Trần Gia Bảo', 'Marketing', '3.15'], ['SV003', 'Lê Thu Cúc', 'Kinh tế số', '3.88'], ['SV004', 'Phạm Quốc Duy', 'Tài chính', '2.94'],
  ['SV005', 'Võ Hải Yến', 'Marketing', '3.47'], ['SV006', 'Đặng Khánh Linh', 'Kinh tế số', '3.71'], ['SV007', 'Bùi Tuấn Kiệt', 'Tài chính', '3.08'],
].map(([id, name, major, gpa]) => ({ id, name, major, gpa }));
const MAJORS: Record<string, { en: string; zh: string }> = { 'Kinh tế số': { en: 'Digital Economy', zh: '数字经济' }, Marketing: { en: 'Marketing', zh: '市场营销' }, 'Tài chính': { en: 'Finance', zh: '金融' } };
const localClass = (): Diploma[] => CLASS.map((d) => ({ ...d, name: plain(d.name), major: tx({ vi: d.major, ...MAJORS[d.major] }) }));

export const DiplomaLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [list] = useState<Diploma[]>(localClass);
  const [salts] = useState(() => CLASS.map(() => randomHex(16)));
  const [salted, setSalted] = useState(true);
  const [sel, setSel] = useState(2);
  const [gpa, setGpa] = useState(list[2].gpa);
  const [attack, setAttack] = useState<{ gpa: string | null; tries: number } | null>(null);
  const [n, setN] = useState(1000);
  const { feed } = useChainFeed();

  const saltOf = (i: number) => (salted ? salts[i] : '');
  const leaves = useMemo(() => list.map((d, i) => diplomaLeaf(d, salted ? salts[i] : '')), [list, salts, salted]);
  const root = merkleRoot(leaves);
  const levels = merkleLevels(leaves);
  const proof = merkleProof(leaves, sel);
  const shown = { ...list[sel], gpa };
  const leaf = diplomaLeaf(shown, saltOf(sel));
  const ok = verifyProof(leaf, proof, root);
  const eth = feed?.chains.find((c) => c.id === 'ethereum');
  const perGas = eth?.usd ? (eth.gasGwei / 1e9) * eth.usd : null;

  useEffect(() => {
    onSummary(`Class of ${list.length} diplomas, Merkle root ${root.slice(0, 16)}. Checking ${list[sel].id} with GPA ${gpa} (issued ${list[sel].gpa}): ${ok ? 'valid' : 'invalid'}. Salted: ${salted}. Guessing attack: ${attack ? (attack.gpa ? `found GPA ${attack.gpa} after ${attack.tries} tries` : `failed after ${attack.tries} tries`) : 'not run'}.`);
  }, [list, root, sel, gpa, ok, salted, attack, onSummary]);
  const choose = (i: number) => {
    setSel(i);
    setGpa(list[i].gpa);
    setAttack(null);
  };
  const last = levels.length - 1;
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một mã 32 byte đại diện cho cả khóa', en: 'One 32-byte code stands for the whole class', zh: '一个 32 字节代码代表整届学生' })}>
        <p>{tx({ vi: 'Trường băm từng văn bằng, ghép đôi rồi băm tiếp tới khi còn một mã gọi là gốc Merkle. Chỉ gốc này lên blockchain. Mỗi sinh viên giữ văn bằng của mình kèm vài mã trung gian để chứng minh nó thuộc về gốc.', en: 'The school hashes each diploma, then hashes the results in pairs until one code is left: the Merkle root. Only the root goes on-chain. Each student keeps their diploma and a few intermediate hashes that prove it belongs to the root.', zh: '学校对每张证书哈希，两两配对再哈希，直到只剩一个代码，即 Merkle 根。只有根上链。每位学生保管自己的证书和几个中间哈希，以证明它属于该根。' })}</p>
        <p>{tx({ vi: 'Từ 15/4/2026, Thông tư 10/2026/TT-BGDĐT công nhận văn bằng số và chứng chỉ số. Các bài báo chúng tôi đọc không nêu yêu cầu dùng blockchain, nên đây là mô hình để học.', en: 'Since 15 April 2026, Circular 10/2026/TT-BGDDT has recognised digital diplomas and certificates in Vietnam. The reports we read mention no blockchain requirement, so treat this as a teaching model.', zh: '自 2026 年 4 月 15 日起，越南第 10/2026/TT-BGDDT 号通知承认数字文凭与证书。我们查阅的报道未提及必须使用区块链，因此这里仅为教学模型。' })}{' '}<Out href="https://congluan.vn/quet-sach-gian-lan-van-bang-10-trieu-ho-so-san-sang-tra-cuu-cong-khai-10336552.html">{plain('Công Luận')}</Out></p>
      </Explain>

      <SectionCard title={tx({ vi: 'Danh sách tốt nghiệp (dữ liệu giả)', en: 'Graduation list (fictional)', zh: '毕业名单（虚构）' })} icon={<GraduationCap className="w-5 h-5 text-[#146EBE]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-ink-500 text-left">
              <tr>
                <th className="py-1.5 pr-3">{tx({ vi: 'Mã', en: 'ID', zh: '编号' })}</th>
                <th className="py-1.5 pr-3">{tx({ vi: 'Họ tên', en: 'Name', zh: '姓名' })}</th>
                <th className="py-1.5 pr-3">{tx({ vi: 'Ngành', en: 'Major', zh: '专业' })}</th>
                <th className="py-1.5 pr-3">GPA</th>
                <th className="py-1.5 pr-3">{tx({ vi: 'Mã băm', en: 'Hash', zh: '哈希' })}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((d, i) => (
                <tr key={d.id} className={`border-t border-paper-200 dark:border-ink-800 ${i === sel ? 'bg-sky-50 dark:bg-sky-950/40' : ''}`}>
                  <td className="py-1.5 pr-3 pl-1">{d.id}</td>
                  <td className="py-1.5 pr-3 whitespace-nowrap font-semibold">{d.name}</td>
                  <td className="py-1.5 pr-3 whitespace-nowrap">{d.major}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{d.gpa}</td>
                  <td className="py-1.5 pr-3 font-mono text-xs">{leaves[i].slice(0, 10)}…</td>
                  <td className="py-1.5 text-right pr-1"><button type="button" onClick={() => choose(i)} className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 underline">{tx({ vi: 'Xác minh', en: 'Verify', zh: '验证' })}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <p className="text-xs font-semibold text-ink-700 dark:text-ink-400 mb-1">{tx({ vi: 'Gốc Merkle ghi lên chuỗi', en: 'Merkle root written on-chain', zh: '写入链上的 Merkle 根' })}</p>
          <Mono>{root}</Mono>
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Nhà tuyển dụng kiểm một văn bằng', en: 'An employer checks a diploma', zh: '雇主核验证书' })} icon={<SearchCheck className="w-5 h-5 text-emerald-600" />}>
        <div className="flex flex-wrap items-end gap-3">
          <p className="text-sm"><strong>{shown.name}</strong> · {shown.major}</p>
          <label className="inline-flex items-center gap-2 text-sm">GPA <input value={gpa} onChange={(e) => setGpa(e.target.value)} className={`${inputCls} !w-24`} /></label>
          <button type="button" className={btnGhost} onClick={() => setGpa('4.00')}>{tx({ vi: 'Sửa thành 4.00', en: 'Change to 4.00', zh: '改为 4.00' })}</button>
          <button type="button" className={btnGhost} onClick={() => setGpa(list[sel].gpa)}>{tx({ vi: 'Trả về điểm gốc', en: 'Restore grade', zh: '恢复原成绩' })}</button>
        </div>
        <Note tone={ok ? 'good' : 'bad'}>{ok ? tx({ vi: 'Hợp lệ. Văn bằng tính ra đúng gốc đã công bố.', en: 'Valid. The diploma leads to the published root.', zh: '有效。该证书可算出已公布的根。' }) : tx({ vi: 'Không hợp lệ. Nội dung này không dẫn tới gốc đã công bố.', en: 'Invalid. This content does not lead to the published root.', zh: '无效。该内容无法得出已公布的根。' })}</Note>
        <div className="space-y-2" aria-label={tx({ vi: 'Cây Merkle', en: 'Merkle tree', zh: 'Merkle 树' })}>
          {[...levels].reverse().map((level, r) => {
            const depth = last - r;
            return (
              <div key={depth} className="flex flex-wrap justify-center gap-1.5">
                {level.map((h, i) => {
                  const onPath = i === sel >> depth;
                  const sibling = depth < last && i === ((sel >> depth) ^ 1);
                  return <code key={i} className={`rounded-md border px-1.5 py-1 text-[11px] font-mono ${onPath ? (ok ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : 'border-red-500 bg-red-50 dark:bg-red-950/40') : sibling ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-paper-300 dark:border-ink-700 text-ink-500'}`}>{h.slice(0, 6)}</code>;
                })}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: `Ô vàng là ${proof.length} mã trung gian sinh viên phải đưa kèm. Với 1.000 văn bằng cũng chỉ cần 10 mã.`, en: `Amber boxes are the ${proof.length} intermediate hashes the student supplies. Even 1,000 diplomas need only 10.`, zh: `黄色框为学生需附带的 ${proof.length} 个中间哈希。即使 1000 张证书也只需 10 个。` })}</p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Đóng vai kẻ tò mò', en: 'Play the snoop', zh: '扮演窥探者' })} icon={<UserSearch className="w-5 h-5 text-red-600" />}>
        <p className="text-sm">{tx({ vi: 'Bạn biết mã, tên, ngành của một bạn học và nhìn thấy mã băm văn bằng của người đó. Bạn chỉ thiếu điểm. Hãy thử mọi điểm từ 0,00 đến 4,00.', en: 'You know a classmate’s ID, name and major and can see their diploma hash. Only the GPA is missing. Try every value from 0.00 to 4.00.', zh: '你知道同学的编号、姓名和专业，也看得到其证书哈希，只缺绩点。试遍 0.00 到 4.00。' })}</p>
        <Toggle checked={salted} onChange={(v) => { setSalted(v); setAttack(null); }} label={tx({ vi: 'Trường thêm muối ngẫu nhiên vào mỗi văn bằng', en: 'The school adds a random salt to each diploma', zh: '学校为每张证书加入随机盐' })} hint={tx({ vi: '16 byte ngẫu nhiên, chỉ sinh viên và trường biết', en: '16 random bytes known only to the student and the school', zh: '16 个随机字节，仅学生与学校知道' })} />
        <button type="button" className={btnPrimary} onClick={() => setAttack(guessGpa(leaves[sel], list[sel]))}>{tx({ vi: `Dò điểm của ${list[sel].name}`, en: `Guess ${list[sel].name}’s GPA`, zh: `猜测 ${list[sel].name} 的绩点` })}</button>
        {attack && <Note tone={attack.gpa ? 'bad' : 'good'}>{attack.gpa ? tx({ vi: `Lộ rồi: ${attack.gpa}, sau ${attack.tries} lần thử. Mã băm không che được dữ liệu dễ đoán.`, en: `Exposed: ${attack.gpa}, after ${attack.tries} tries. Hashing does not hide guessable data.`, zh: `已泄露：${attack.gpa}，仅试 ${attack.tries} 次。哈希掩盖不了易猜的数据。` }) : tx({ vi: `Thử hết ${attack.tries} giá trị mà không khớp. Muối làm cho việc dò trở nên vô vọng.`, en: `All ${attack.tries} values tried, no match. The salt makes guessing hopeless.`, zh: `试完 ${attack.tries} 个值均不匹配。盐让猜测毫无希望。` })}</Note>}
        <TryIt>{tx({ vi: 'Tắt muối rồi bấm dò lại.', en: 'Turn the salt off and guess again.', zh: '关闭加盐后再猜一次。' })}</TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Đúc từng bằng hay ghi một gốc?', en: 'Mint each diploma or write one root?', zh: '逐张铸造还是只写一个根？' })} right={<LiveBadge live={perGas !== null} />}>
        <Slider label={tx({ vi: 'Số văn bằng', en: 'Diplomas', zh: '证书数量' })} value={n} min={100} max={10000} step={100} onChange={setN} />
        <div className="grid sm:grid-cols-2 gap-3">
          <Stat label={tx({ vi: `Đúc ${num(n, 0)} NFT trên Ethereum`, en: `Mint ${num(n, 0)} NFTs on Ethereum`, zh: `在 Ethereum 铸造 ${num(n, 0)} 个 NFT` })} value={perGas === null ? `${num((n * MINT_GAS) / 1e6, 0)} ${tx({ vi: 'triệu gas', en: 'M gas', zh: '百万 Gas' })}` : usd(n * MINT_GAS * perGas)} />
          <Stat label={tx({ vi: 'Ghi một gốc Merkle', en: 'Write one Merkle root', zh: '写入一个 Merkle 根' })} value={perGas === null ? `${num(45000, 0)} gas` : usd(45000 * perGas)} />
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: 'Ước tính 150.000 gas mỗi NFT và 45.000 gas cho một lần ghi, nhân với giá gas Ethereum lúc này.', en: 'Assumes 150,000 gas per NFT and 45,000 gas for one write, times the current Ethereum gas price.', zh: '假设每个 NFT 150,000 Gas、一次写入 45,000 Gas，乘以当前 Ethereum Gas 价格。' })}</p>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.diploma} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

const claimLabel = (k: string): string =>
  ({
    name: tx({ vi: 'Họ tên', en: 'Full name', zh: '姓名' }),
    birth: tx({ vi: 'Ngày sinh', en: 'Date of birth', zh: '出生日期' }),
    degree: tx({ vi: 'Bằng cấp', en: 'Degree', zh: '学位' }),
    gpa: 'GPA',
    national_id: tx({ vi: 'Số định danh', en: 'National ID', zh: '身份证号' }),
  })[k] ?? k;
const makeClaims = (): Claim[] =>
  [
    ['name', tx({ vi: 'Lê Thu Cúc', en: 'Le Thu Cuc', zh: 'Le Thu Cuc' })],
    ['birth', '2004-08-17'],
    ['degree', tx({ vi: 'Cử nhân Kinh tế số', en: 'BSc Digital Economy', zh: '数字经济学士' })],
    ['gpa', '3.88'],
    ['national_id', '079204000000'],
  ].map(([key, value]) => ({ key, value, salt: randomHex(8) }));
const FAIL_TEXT = (f: VcFailure): string =>
  ({
    signature: tx({ vi: 'Chữ ký không khớp với nội dung.', en: 'The signature does not match the content.', zh: '签名与内容不符。' }),
    issuer: tx({ vi: 'Khóa ký không thuộc danh sách nơi cấp được tin.', en: 'The signing key is not on the trusted issuer list.', zh: '签名密钥不在可信颁发方名单中。' }),
    claim: tx({ vi: 'Có thông tin bị sửa: mã băm của nó không nằm trong phần đã ký.', en: 'A claim was altered: its hash is not in the signed part.', zh: '有信息被篡改：其哈希不在已签名部分。' }),
    revoked: tx({ vi: 'Nơi cấp đã thu hồi chứng chỉ này.', en: 'The issuer has revoked this credential.', zh: '颁发方已撤销该凭证。' }),
  })[f];

export const CredentialLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [keys] = useState(() => ({ school: generatePrivateKey(), fake: generatePrivateKey() }));
  const [claims] = useState<Claim[]>(makeClaims);
  const [forged, setForged] = useState(false);
  const [tampered, setTampered] = useState(false);
  const [revoked, setRevoked] = useState(false);
  const [show, setShow] = useState<string[]>(['name', 'degree']);
  const [signed, setSigned] = useState<{ sig: Hex; recovered: string } | null>(null);
  const school = useMemo(() => privateKeyToAccount(keys.school), [keys]);
  const signer = useMemo(() => privateKeyToAccount(forged ? keys.fake : keys.school), [forged, keys]);
  const digests = useMemo(() => claims.map(claimDigest), [claims]);
  const cred = useMemo(() => ({ issuer: signer.address, issuerName: tx({ vi: 'Trường Đại học Mẫu', en: 'Sample University', zh: '示例大学' }), validFrom: '2026-12-01', statusIndex: 42, digests }), [signer, digests]);
  useEffect(() => {
    let live = true;
    void (async () => {
      const message = credentialMessage(cred);
      const sig = await signer.signMessage({ message });
      const recovered = await recoverMessageAddress({ message, signature: sig });
      if (live) setSigned({ sig, recovered });
    })();
    return () => {
      live = false;
    };
  }, [cred, signer]);
  const disclosed = claims.filter((c) => show.includes(c.key)).map((c) => (tampered && c.key === 'degree' ? { ...c, value: tx({ vi: 'Tiến sĩ Kinh tế số', en: 'PhD Digital Economy', zh: '数字经济博士' }) } : c));
  const failures = signed ? judgePresentation({ signatureOk: signed.recovered === cred.issuer, issuer: cred.issuer, trusted: [school.address], disclosed, digests, revoked }) : [];
  useEffect(() => {
    onSummary(`Holder reveals: ${show.join(', ') || 'nothing'} out of ${claims.length} claims. Forged issuer: ${forged}. Tampered degree: ${tampered}. Revoked: ${revoked}. Verifier result: ${failures.length ? failures.join(', ') : 'accepted'}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, forged, tampered, revoked, failures.length, onSummary]);
  const over = show.includes('national_id') || show.includes('birth');
  const compare: { name: string; pub: string; move: string; revoke: string; fit: string }[] = [
    { name: tx({ vi: 'NFT thường', en: 'Ordinary NFT', zh: '普通 NFT' }), pub: tx({ vi: 'Ai cũng xem được', en: 'Visible to everyone', zh: '人人可见' }), move: tx({ vi: 'Bán được', en: 'Can be sold', zh: '可出售' }), revoke: tx({ vi: 'Tùy hợp đồng', en: 'Depends on contract', zh: '取决于合约' }), fit: tx({ vi: 'Vé, tranh, vật phẩm', en: 'Tickets, art, items', zh: '门票、艺术、道具' }) },
    { name: 'ERC-5192', pub: tx({ vi: 'Ai cũng xem được', en: 'Visible to everyone', zh: '人人可见' }), move: tx({ vi: 'Khóa khi locked là true', en: 'Blocked while locked is true', zh: 'locked 为 true 时禁止' }), revoke: tx({ vi: 'Tùy hợp đồng', en: 'Depends on contract', zh: '取决于合约' }), fit: tx({ vi: 'Huy hiệu công khai', en: 'Public badges', zh: '公开徽章' }) },
    { name: 'W3C VC 2.0', pub: tx({ vi: 'Chỉ người bạn đưa', en: 'Only whom you show', zh: '仅你出示的对象' }), move: tx({ vi: 'Gắn với người được cấp', en: 'Tied to its subject', zh: '绑定持有人' }), revoke: tx({ vi: 'Có, danh sách trạng thái', en: 'Yes, a status list', zh: '有，状态列表' }), fit: tx({ vi: 'Văn bằng, giấy tờ', en: 'Diplomas, IDs', zh: '文凭、证件' }) },
  ];
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Nơi cấp ký, bạn giữ, người kiểm tự xác minh', en: 'The issuer signs, you hold, the verifier checks alone', zh: '颁发方签名，你保管，核验方自行验证' })}>
        <p>{tx({ vi: 'Chứng chỉ xác minh được là chuẩn của W3C, bản 2.0 được khuyến nghị chính thức ngày 15/5/2025. Nơi cấp chỉ ký lên các mã băm của từng thông tin. Nhờ vậy bạn đưa ra vài dòng cần thiết, phần còn lại vẫn kín mà chữ ký vẫn đúng.', en: 'Verifiable Credentials are a W3C standard; version 2.0 became a Recommendation on 15 May 2025. Here the issuer signs only the hash of each claim. You reveal the few lines that matter, the rest stay hidden, and the signature still holds.', zh: '可验证凭证是 W3C 标准，2.0 版于 2025 年 5 月 15 日成为正式推荐标准。这里颁发方只对每项信息的哈希签名，因此你只需出示必要的几行，其余保密，签名依然有效。' })}{' '}<Out href="https://www.w3.org/TR/2025/REC-vc-data-model-2.0-20250515/">W3C VC 2.0</Out></p>
      </Explain>
      <div className="grid lg:grid-cols-2 gap-4">
        <SectionCard title={tx({ vi: 'Ví của người học', en: 'The learner’s wallet', zh: '学习者的钱包' })} icon={<BadgeCheck className="w-5 h-5 text-[#146EBE]" />}>
          <p className="text-sm">{tx({ vi: 'Nhà tuyển dụng hỏi: bạn tên gì và có bằng đại học không? Chọn điều bạn sẽ đưa ra.', en: 'An employer asks: what is your name and do you have a degree? Choose what to reveal.', zh: '雇主问：你叫什么，有没有大学学位？选择要出示的内容。' })}</p>
          <div className="space-y-2">
            {claims.map((c) => (
              <Toggle key={c.key} checked={show.includes(c.key)} onChange={(v) => setShow((s) => (v ? [...s, c.key] : s.filter((k) => k !== c.key)))} label={<>{claimLabel(c.key)}: <span className="font-normal">{c.value}</span></>} />
            ))}
          </div>
          {over && <Note tone="warn">{tx({ vi: 'Nhà tuyển dụng không hỏi ngày sinh hay số định danh. Đưa thừa là tự tạo rủi ro lộ dữ liệu.', en: 'The employer did not ask for your date of birth or national ID. Oversharing creates needless risk.', zh: '雇主没有要求出生日期或身份证号，过度披露只会带来风险。' })}</Note>}
        </SectionCard>
        <SectionCard title={tx({ vi: 'Người kiểm nhìn thấy', en: 'What the verifier sees', zh: '核验方看到的' })} icon={failures.length ? <ShieldAlert className="w-5 h-5 text-red-600" /> : <ShieldCheck className="w-5 h-5 text-emerald-600" />}>
          <dl>
            <Row label={tx({ vi: 'Nơi cấp tự xưng', en: 'Claimed issuer', zh: '自称颁发方' })}>{cred.issuerName}</Row>
            <Row label={tx({ vi: 'Khóa đã ký', en: 'Signing key', zh: '签名密钥' })}><code className="font-mono text-xs">did:pkh:eip155:1:{short(cred.issuer, 8, 6)}</code></Row>
            {claims.map((c, i) => {
              const d = disclosed.find((x) => x.key === c.key);
              return <Row key={c.key} label={d ? claimLabel(c.key) : tx({ vi: 'Đã ẩn', en: 'Hidden', zh: '已隐藏' })}>{d ? <strong>{d.value}</strong> : <code className="font-mono text-xs text-ink-500">{digests[i].slice(0, 20)}…</code>}</Row>;
            })}
          </dl>
          {signed && (failures.length ? failures.map((f) => <Note key={f} tone="bad">{FAIL_TEXT(f)}</Note>) : <Note tone="good">{tx({ vi: 'Chấp nhận: chữ ký đúng, nơi cấp được tin, thông tin khớp, chưa bị thu hồi.', en: 'Accepted: the signature is right, the issuer is trusted, the claims match and nothing is revoked.', zh: '接受：签名正确、颁发方可信、信息匹配且未撤销。' })}</Note>)}
        </SectionCard>
      </div>
      <SectionCard title={tx({ vi: 'Thử phá', en: 'Try to break it', zh: '尝试攻破' })}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Toggle checked={tampered} onChange={(v) => { setTampered(v); if (v && !show.includes('degree')) setShow((s) => [...s, 'degree']); }} label={tx({ vi: 'Sửa bằng cử nhân thành tiến sĩ', en: 'Change the bachelor’s to a PhD', zh: '把学士改成博士' })} />
          <Toggle checked={forged} onChange={setForged} label={tx({ vi: 'Tự tạo khóa và mạo danh trường', en: 'Make a key and pose as the school', zh: '自建密钥冒充学校' })} />
          <Toggle checked={revoked} onChange={setRevoked} label={tx({ vi: 'Trường thu hồi chứng chỉ', en: 'The school revokes it', zh: '学校撤销凭证' })} />
        </div>
        <TryIt>{tx({ vi: 'Mạo danh trường: chữ ký vẫn đúng về toán học. Người kiểm chỉ chặn được vì có danh sách khóa của các trường thật.', en: 'Pose as the school: the signature is still mathematically valid. The verifier only catches it because they hold a list of real schools’ keys.', zh: '冒充学校：签名在数学上依然有效。核验方能拦下，是因为持有真实学校的密钥名单。' })}</TryIt>
      </SectionCard>
      <SectionCard title={tx({ vi: 'NFT, NFT khóa hay chứng chỉ?', en: 'NFT, locked NFT or credential?', zh: 'NFT、锁定 NFT 还是凭证？' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[36rem]">
            <thead className="text-xs text-ink-500 text-left"><tr><th className="py-1.5 pr-3" /><th className="py-1.5 pr-3">{tx({ vi: 'Ai xem được', en: 'Who can see it', zh: '谁能看到' })}</th><th className="py-1.5 pr-3">{tx({ vi: 'Chuyển nhượng', en: 'Transfer', zh: '转让' })}</th><th className="py-1.5 pr-3">{tx({ vi: 'Thu hồi', en: 'Revocation', zh: '撤销' })}</th><th className="py-1.5">{tx({ vi: 'Hợp với', en: 'Good for', zh: '适用' })}</th></tr></thead>
            <tbody>{compare.map((r) => <tr key={r.name} className="border-t border-paper-200 dark:border-ink-800"><th className="py-2 pr-3 text-left">{r.name}</th><td className="py-2 pr-3">{r.pub}</td><td className="py-2 pr-3">{r.move}</td><td className="py-2 pr-3">{r.revoke}</td><td className="py-2">{r.fit}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: 'Phần thực hành dùng cách băm từng thông tin giống SD-JWT và chữ ký secp256k1 để dễ quan sát, chưa phải một bộ mã hóa đầy đủ theo W3C.', en: 'The exercise hashes each claim as SD-JWT does and signs with secp256k1 so you can follow it. It is not a full W3C cryptosuite.', zh: '本实验采用类似 SD-JWT 的逐项哈希与 secp256k1 签名以便观察，并非完整的 W3C 密码套件。' })}</p>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.credential} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

const CRITERIA: { id: Criterion; label: () => string }[] = [
  { id: 'cost', label: () => tx({ vi: 'Phí thấp', en: 'Low cost', zh: '低费用' }) },
  { id: 'speed', label: () => tx({ vi: 'Chốt nhanh', en: 'Fast finality', zh: '快速确认' }) },
  { id: 'security', label: () => tx({ vi: 'Bảo mật, phi tập trung', en: 'Security, decentralisation', zh: '安全与去中心化' }) },
  { id: 'ecosystem', label: () => tx({ vi: 'Hệ sinh thái lớn', en: 'Large ecosystem', zh: '生态规模' }) },
];
const secs = (s: number): string => (s >= 90 ? `${num(s / 60, 0)} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}` : `${num(s, 2)} ${tx({ vi: 'giây', en: 's', zh: '秒' })}`);

export const ChainLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const { feed, failed, load } = useChainFeed();
  const [tvl, setTvl] = useState<Record<string, number>>({});
  const [w, setW] = useState(CHAIN_PROFILES[1].w);
  const [profile, setProfile] = useState(CHAIN_PROFILES[1].id);
  useEffect(() => {
    let live = true;
    fetchDefiOverview()
      .then((o) => {
        if (live && o) setTvl(Object.fromEntries((o.chains ?? []).map((c) => [c.name, c.tvl])));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const mintCost = (c: HubChain): number | null => {
    if (c.id === 'solana') return feed?.solUsd ? SOL_MINT * feed.solUsd : null;
    if (c.id === 'cardano') return feed?.adaUsd ? ADA_MINT_FEE * feed.adaUsd : null;
    const r = feed?.chains.find((x) => x.id === c.id);
    return r?.usd ? (r.gasGwei / 1e9) * MINT_GAS * r.usd : null;
  };
  const rows = HUB_CHAINS.map((c) => {
    const cost = mintCost(c);
    const t = tvl[c.llama] ?? null;
    const block = feed?.chains.find((x) => x.id === c.id)?.blockSec ?? null;
    const scores = { cost: cost === null ? 50 : costScore(cost), speed: speedScore(c.finalitySec), security: c.security, ecosystem: t === null ? 50 : tvlScore(t) };
    return { c, cost, tvl: t, block, scores, total: weighted(scores, w) };
  }).sort((a, b) => b.total - a.total);
  const missing = rows.some((r) => r.cost === null || r.tvl === null);
  const top = rows.map((r) => `${r.c.name} ${r.total.toFixed(0)}`).join(', ');
  useEffect(() => {
    onSummary(`Weights cost ${w.cost}, speed ${w.speed}, security ${w.security}, ecosystem ${w.ecosystem}. Ranking: ${top}. Mint cost USD: ${rows.map((r) => `${r.c.name} ${r.cost === null ? 'n/a' : r.cost.toFixed(5)}`).join(', ')}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, top, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Không có chuỗi tốt nhất, chỉ có chuỗi hợp việc', en: 'There is no best chain, only one that fits the job', zh: '没有最好的链，只有适合的链' })}>
        <p>{tx({ vi: 'Phí và nhịp khối dưới đây đo từ các mạng đang chạy. Thời gian chốt và điểm bảo mật do VNEconomics tổng hợp, bạn có thể không đồng ý. Hãy đổi trọng số trước khi tin bảng xếp hạng.', en: 'Fees and block times below are measured from live networks. Finality and security scores are our own summary and open to debate. Change the weights before trusting the ranking.', zh: '以下费用与出块时间取自运行中的网络。最终性与安全评分由 VNEconomics 汇总，可以商榷。请先调整权重再相信排名。' })}</p>
      </Explain>
      <SectionCard title={tx({ vi: 'Dự án của bạn cần gì?', en: 'What does your project need?', zh: '你的项目需要什么？' })} icon={<SlidersHorizontal className="w-5 h-5 text-[#146EBE]" />}>
        <Seg value={profile} onChange={(id) => { const p = CHAIN_PROFILES.find((x) => x.id === id); if (p) { setProfile(id); setW(p.w); } }} options={CHAIN_PROFILES.map((p) => ({ id: p.id, label: tx(p.label) }))} />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {CRITERIA.map((k) => <Slider key={k.id} label={k.label()} value={w[k.id]} min={0} max={10} step={1} onChange={(v) => { setW({ ...w, [k.id]: v }); setProfile(''); }} />)}
        </div>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Xếp hạng theo trọng số của bạn', en: 'Ranking under your weights', zh: '按你的权重排名' })} icon={<Layers className="w-5 h-5 text-emerald-600" />} right={<span className="inline-flex items-center gap-2"><LiveBadge live={Boolean(feed)} /><button type="button" aria-label={tx({ vi: 'Tải lại', en: 'Reload', zh: '刷新' })} onClick={() => void load()}><RefreshCw className="w-4 h-4 text-ink-500" /></button></span>}>
        {failed && <Note tone="warn">{tx({ vi: 'Chưa đọc được phí trực tiếp. Tiêu chí phí tạm tính 50 điểm cho mọi chuỗi.', en: 'Live fees are unavailable. The cost criterion is set to 50 for every chain for now.', zh: '暂无法读取实时费用，所有链的费用项暂按 50 分计。' })}</Note>}
        <ol className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.c.id} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="w-6 text-lg font-bold tabular-nums text-ink-500">{i + 1}</span>
                <span className="w-3 h-3 rounded-full" style={{ background: r.c.color }} />
                <strong className="text-sm">{r.c.name}</strong>
                <span className="ml-auto text-lg font-bold tabular-nums">{num(r.total, 0)}</span>
              </div>
              <div className="h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${r.total}%`, background: r.c.color }} /></div>
              <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-1 text-xs">
                <div><dt className="text-ink-500">{tx({ vi: 'Phí đúc một NFT', en: 'Cost to mint one NFT', zh: '铸造一个 NFT' })}</dt><dd className="font-semibold tabular-nums">{r.cost === null ? '…' : usd(r.cost)}</dd></div>
                <div><dt className="text-ink-500">{tx({ vi: 'Nhịp khối', en: 'Block time', zh: '出块时间' })}</dt><dd className="font-semibold tabular-nums">{secs(r.block ?? r.c.blockSec)}{r.block === null && ' *'}</dd></div>
                <div><dt className="text-ink-500">{tx({ vi: 'Chốt sau', en: 'Final after', zh: '最终确认' })} *</dt><dd className="font-semibold tabular-nums">{secs(r.c.finalitySec)}</dd></div>
                <div><dt className="text-ink-500">TVL DeFi</dt><dd className="font-semibold tabular-nums">{r.tvl === null ? '…' : `$${new Intl.NumberFormat(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { notation: 'compact', maximumFractionDigits: 1 }).format(r.tvl)}`}</dd></div>
              </dl>
              <p className="text-xs text-ink-700 dark:text-ink-400">{tx(r.c.note)}</p>
            </li>
          ))}
        </ol>
        <p className="text-xs text-ink-500 leading-relaxed">
          {tx({ vi: `* Số tham khảo, rà ngày ${checkedOn()}. Phí EVM tính cho 150.000 gas, chưa gồm phí ghi dữ liệu về Ethereum của Base và Arbitrum. Solana gồm khoảng 0,0045 SOL giữ chỗ và phí. NFT Cardano còn cần kèm khoảng 1,2 ADA, tiền này vẫn thuộc về người giữ NFT.`, en: `* Reference figures checked on ${checkedOn()}. EVM cost assumes 150,000 gas and leaves out the Ethereum data fee on Base and Arbitrum. Solana includes about 0.0045 SOL of rent and fees. A Cardano NFT also carries about 1.2 ADA, which stays with its holder.`, zh: `* 参考数据，核对于 ${checkedOn()}。EVM 费用按 150,000 Gas 计算，不含 Base 与 Arbitrum 写回 Ethereum 的数据费。Solana 含约 0.0045 SOL 租金与费用。Cardano NFT 需附带约 1.2 ADA，仍归持有人所有。` })}{' '}
          {missing && !failed && tx({ vi: 'Ô có dấu ba chấm là chưa có số, tạm tính 50 điểm.', en: 'An ellipsis means no figure yet; it counts as 50 points.', zh: '省略号表示暂无数据，按 50 分计。' })}{' '}
          <Out href="https://solana.com/upgrades">Solana Upgrades</Out> · <Out href="https://defillama.com/chains">DefiLlama</Out>
        </p>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.chain} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

const CLASS_TEXT = (c: LegalClass): string =>
  ({
    crypto: tx({ vi: 'Tài sản mã hóa', en: 'Crypto asset', zh: '加密资产' }),
    virtual: tx({ vi: 'Tài sản ảo', en: 'Virtual asset', zh: '虚拟资产' }),
    other: tx({ vi: 'Tài sản số khác', en: 'Other digital asset', zh: '其他数字资产' }),
    excluded: tx({ vi: 'Bị loại trừ', en: 'Excluded', zh: '被排除' }),
    none: tx({ vi: 'Không phải tài sản số', en: 'Not a digital asset', zh: '非数字资产' }),
  })[c];
const PICKS: LegalClass[] = ['crypto', 'virtual', 'other', 'excluded'];

export const LawLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [ans, setAns] = useState<Record<number, LegalClass>>({});
  const right = LEGAL_CASES.filter((c, i) => ans[i] === c.answer).length;
  const count = Object.keys(ans).length;
  useEffect(() => {
    onSummary(`Vietnamese law classification exercise: ${count}/${LEGAL_CASES.length} answered, ${right} correct. ${LEGAL_CASES.map((c, i) => (ans[i] ? `${c.title.en}: chose ${ans[i]}, expected ${c.answer}` : '')).filter(Boolean).join('; ')}.`);
  }, [ans, count, right, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Luật nhìn vào bản chất, không nhìn vào chữ "token"', en: 'The law looks at substance, not the word "token"', zh: '法律看实质，而非「代币」二字' })}>
        <p>{tx({ vi: 'Điều 46 và 47 của Luật 71/2025/QH15 chia tài sản số thành ba nhóm: tài sản ảo dùng để trao đổi hoặc đầu tư, tài sản mã hóa được xác thực bằng công nghệ mã hóa, và tài sản số khác. Chứng khoán, dạng số của tiền pháp định và tài sản tài chính khác bị loại ra.', en: 'Articles 46 and 47 of Law 71/2025/QH15 split digital assets into three groups: virtual assets used for exchange or investment, crypto assets authenticated by cryptography, and other digital assets. Securities, digital fiat and other financial assets are left out.', zh: '第 71/2025/QH15 号法律第 46、47 条把数字资产分为三类：用于交换或投资的虚拟资产、以加密技术验证的加密资产，以及其他数字资产。证券、法定货币的数字形式及其他金融资产被排除。' })}</p>
      </Explain>
      <SectionCard title={tx({ vi: '6 tình huống', en: '6 cases', zh: '6 个案例' })} icon={<Scale className="w-5 h-5 text-[#146EBE]" />} right={<span className="text-sm font-bold tabular-nums">{right}/{LEGAL_CASES.length}</span>}>
        <ol className="space-y-3">
          {LEGAL_CASES.map((c, i) => (
            <li key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
              <p className="text-sm font-bold">{i + 1}. {tx(c.title)}</p>
              <div className="flex flex-wrap gap-2">
                {PICKS.map((p) => {
                  const chosen = ans[i] === p;
                  const reveal = ans[i] !== undefined;
                  return <button key={p} type="button" disabled={reveal} aria-pressed={chosen} onClick={() => setAns((s) => ({ ...s, [i]: p }))} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${reveal && p === c.answer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : chosen ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : 'border-paper-300 dark:border-ink-700 enabled:hover:border-[#146EBE]'}`}>{CLASS_TEXT(p)}</button>;
                })}
              </div>
              {ans[i] !== undefined && <p className="text-sm text-ink-700 dark:text-ink-400">{tx(c.why)}</p>}
            </li>
          ))}
        </ol>
        {count > 0 && <button type="button" className={btnGhost} onClick={() => setAns({})}>{tx({ vi: 'Làm lại', en: 'Start over', zh: '重新开始' })}</button>}
      </SectionCard>
      <SectionCard title={tx({ vi: 'Các mốc cần nhớ', en: 'Key dates', zh: '关键时间点' })} icon={<Landmark className="w-5 h-5 text-amber-600" />}>
        <ol className="space-y-3 border-l-2 border-[#146EBE] pl-4">
          {LEGAL_TIMELINE.map((s) => <li key={s.date} className="text-sm"><strong className="tabular-nums">{s.date}</strong><span className="block text-ink-700 dark:text-ink-400">{tx(s.text)}</span></li>)}
        </ol>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Chỗ các nguồn còn nói khác nhau', en: 'Where sources still disagree', zh: '各来源仍有分歧之处' })}>
        <ul className="list-disc pl-5 space-y-2 text-sm">{LEGAL_UNSURE.map((u, i) => <li key={i}>{tx(u)}</li>)}</ul>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{LEGAL_SOURCES.map((s) => <Out key={s.url} href={s.url}>{plain(s.label)}</Out>)}</p>
        <Note tone="info">{tx({ vi: `Bài này tổng hợp từ báo chí và trang pháp luật, rà ngày ${checkedOn()}. Đây là tài liệu học, không thay cho tư vấn của luật sư.`, en: `Compiled from news and legal sites, checked on ${checkedOn()}. It is study material, not legal advice.`, zh: `本课汇总自新闻与法律网站，核对于 ${checkedOn()}。仅供学习，不构成法律意见。` })}</Note>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.law} onPass={onPass} done={done} />
    </div>
  );
};
