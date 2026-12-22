/** Bài 1 đến 3 của Web3 Hub: chuẩn NFT, lưu trữ metadata, soi NFT thật. */
import React, { useEffect, useMemo, useState } from 'react';
import { Database, FileCode2, Fingerprint, Loader2, ScanSearch, Skull } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { btnGhost, btnPrimary, Explain, inputCls, Mono, Note, num, Out, Pill, Row, SectionCard, Seg, short, TriQuiz, TryIt } from '../../sim/testnet/tnUi.tsx';
import { HUB_QUIZZES, NFT_PRESETS } from './hubContent.ts';
import {
  buildMetadata, checkDraft, cidV1Raw, decodeAddressResult, decodeBoolResult, decodeRoyalty, decodeStringResult, parseDataJson, storageOf, SURVIVAL, utf8Len,
  type Check, type Draft, type StdId, type StorageChoice, type StorageEvent, type StorageKind, type Survival,
} from './hubModels.ts';
import { contractOf, readNft, type NftRead } from './hubService.ts';

export interface HubLessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

/* ─────────────── Bài 1 ─────────────── */

const STD_INFO = (s: StdId): { chain: string; where: string; edit: string; copies: string } => {
  const minter = tx({ vi: 'Tùy hợp đồng', en: 'Depends on the contract', zh: '取决于合约' });
  return {
    erc721: { chain: 'Ethereum, Base, Polygon…', where: tx({ vi: 'Liên kết tokenURI trong hợp đồng', en: 'A tokenURI link in the contract', zh: '合约中的 tokenURI 链接' }), edit: minter, copies: '1' },
    erc1155: { chain: 'Ethereum, Base, Polygon…', where: tx({ vi: 'Một liên kết uri dùng chung, thay {id}', en: 'One shared uri link with {id} filled in', zh: '共用 uri 链接，替换 {id}' }), edit: minter, copies: tx({ vi: 'Nhiều bản mỗi mã', en: 'Many per ID', zh: '每个 ID 多份' }) },
    cip25: { chain: 'Cardano', where: tx({ vi: 'Trong giao dịch đúc, nhãn 721', en: 'In the mint transaction, label 721', zh: '铸造交易中，标签 721' }), edit: tx({ vi: 'Chỉ khi chính sách đúc còn mở', en: 'Only while the minting policy is open', zh: '仅在铸造策略开放期间' }), copies: tx({ vi: 'Do số lượng đúc', en: 'Set by quantity minted', zh: '由铸造数量决定' }) },
    cip68: { chain: 'Cardano', where: tx({ vi: 'Trong datum của token tham chiếu', en: 'In the datum of a reference token', zh: '参考代币的 datum 中' }), edit: tx({ vi: 'Có, nếu người phát hành cho phép', en: 'Yes, if the issuer allows it', zh: '可以，若发行方允许' }), copies: '1' },
    core: { chain: 'Solana', where: tx({ vi: 'Tên và uri nằm trong một tài khoản', en: 'Name and uri in a single account', zh: '名称与 uri 存于单一账户' }), edit: tx({ vi: 'Có, bởi khóa cập nhật', en: 'Yes, by the update authority', zh: '可以，由更新权限持有者' }), copies: '1' },
  }[s];
};
const CHECK_TEXT = (c: Check): string =>
  ({
    name: tx({ vi: 'Thiếu tên. Ví sẽ hiện NFT không tên.', en: 'No name. Wallets will show an untitled NFT.', zh: '缺少名称，钱包会显示无名 NFT。' }),
    image: tx({ vi: 'Ảnh phải là liên kết ipfs://, ar://, https:// hoặc data:.', en: 'The image must be an ipfs://, ar://, https:// or data: link.', zh: '图片须为 ipfs://、ar://、https:// 或 data: 链接。' }),
    web: tx({ vi: 'Ảnh nằm trên máy chủ web. Chủ máy chủ đổi hoặc xóa lúc nào cũng được, xem bài 2.', en: 'The image is on a web server whose owner can change or delete it. See lesson 2.', zh: '图片存于网站服务器，所有者可随时更改或删除，见第 2 课。' }),
    chunk: tx({ vi: 'Có trường dài hơn 64 byte. Sổ cái Cardano buộc cắt thành mảng, phần JSON bên cạnh đã cắt sẵn.', en: 'A field is over 64 bytes. The Cardano ledger requires splitting it into an array, already done in the JSON.', zh: '有字段超过 64 字节。Cardano 账本要求拆成数组，JSON 中已拆分。' }),
    supply: tx({ vi: 'Chuẩn này mỗi token chỉ có một bản. Muốn nhiều bản giống nhau hãy dùng ERC-1155 hoặc đúc nhiều token.', en: 'This standard has one copy per token. For identical copies use ERC-1155 or mint many tokens.', zh: '该标准每个代币只有一份。需要多份相同代币请用 ERC-1155 或多次铸造。' }),
    ok: tx({ vi: 'Metadata hợp lệ với chuẩn này.', en: 'The metadata is valid for this standard.', zh: '元数据符合该标准。' }),
  })[c.id];

export const StandardsLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [std, setStd] = useState<StdId>('erc721');
  const [d, setD] = useState<Draft>({
    name: tx({ vi: 'Vé hội thảo Kinh tế số 2027', en: 'Digital Economy Forum 2027 ticket', zh: '2027 数字经济论坛门票' }),
    description: tx({ vi: 'Vé tham dự một ngày, ghế tự chọn, có phiên hỏi đáp với diễn giả.', en: 'One-day pass with free seating and a Q&A session with the speakers.', zh: '单日门票，自由入座，含与讲者的问答环节。' }),
    image: 'https://vneconomics.com/logo-vneconomics.png',
    traits: [{ k: 'Track', v: 'Blockchain' }, { k: 'Seat', v: 'Open' }],
    supply: 200,
  });
  const json = useMemo(() => JSON.stringify(buildMetadata(std, d), null, 2), [std, d]);
  const checks = checkDraft(std, d);
  const info = STD_INFO(std);
  useEffect(() => {
    onSummary(`Standard ${std}; metadata size ${utf8Len(json)} bytes; intended copies ${d.supply}; image storage ${storageOf(d.image)}; checks: ${checks.map((c) => c.id).join(', ')}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json, std, d.supply, onSummary]);
  const field = (label: string, key: 'name' | 'description' | 'image') => (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{label}</span>
      {key === 'description' ? <textarea rows={3} maxLength={300} value={d[key]} onChange={(e) => setD({ ...d, [key]: e.target.value })} className={inputCls} /> : <input value={d[key]} maxLength={200} onChange={(e) => setD({ ...d, [key]: e.target.value })} className={inputCls} />}
    </label>
  );
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'NFT là một dòng ghi "token số này thuộc ví kia"', en: 'An NFT is a line saying "this token belongs to that wallet"', zh: 'NFT 就是一行记录：「该代币属于某钱包」' })}>
        <p>{tx({ vi: 'Tên, ảnh và thuộc tính nằm trong một tệp JSON gọi là metadata. Mỗi blockchain quy định khác nhau về hình dạng tệp đó, nơi cất và ai được sửa. Chọn sai chuẩn thì sau khi đúc rất khó làm lại.', en: 'The name, image and traits sit in a JSON file called metadata. Each blockchain has its own rules for its shape, where it is kept and who may edit it. Picking the wrong standard is hard to undo after minting.', zh: '名称、图片和属性保存在称为元数据的 JSON 文件中。每条链对其格式、存放位置和修改权限都有不同规定。选错标准，铸造后很难重来。' })}</p>
      </Explain>
      <SectionCard title={tx({ vi: 'Soạn một NFT', en: 'Write an NFT', zh: '编写 NFT' })} icon={<FileCode2 className="w-5 h-5 text-[#146EBE]" />}>
        <Seg value={std} onChange={setStd} options={[{ id: 'erc721', label: 'ERC-721' }, { id: 'erc1155', label: 'ERC-1155' }, { id: 'cip25', label: 'CIP-25' }, { id: 'cip68', label: 'CIP-68' }, { id: 'core', label: 'Solana Core' }]} />
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3 min-w-0">
            {field(tx({ vi: 'Tên', en: 'Name', zh: '名称' }), 'name')}
            {field(tx({ vi: 'Mô tả', en: 'Description', zh: '描述' }), 'description')}
            {field(tx({ vi: 'Liên kết ảnh', en: 'Image link', zh: '图片链接' }), 'image')}
            {d.traits.map((t, i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                <input aria-label={tx({ vi: `Tên thuộc tính ${i + 1}`, en: `Trait name ${i + 1}`, zh: `属性名 ${i + 1}` })} value={t.k} onChange={(e) => setD({ ...d, traits: d.traits.map((x, j) => (j === i ? { ...x, k: e.target.value } : x)) })} className={inputCls} />
                <input aria-label={tx({ vi: `Giá trị ${i + 1}`, en: `Trait value ${i + 1}`, zh: `属性值 ${i + 1}` })} value={t.v} onChange={(e) => setD({ ...d, traits: d.traits.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)) })} className={inputCls} />
              </div>
            ))}
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Số bản giống nhau', en: 'Identical copies', zh: '相同份数' })}</span>
              <input type="number" min={1} max={10000} value={d.supply} onChange={(e) => setD({ ...d, supply: Math.max(1, Math.min(10000, Number(e.target.value) || 1)) })} className={inputCls} />
            </label>
          </div>
          <div className="space-y-3 min-w-0">
            <pre className="rounded-lg bg-ink-950 text-sky-200 text-xs p-3 overflow-auto max-h-96 whitespace-pre-wrap break-words">{json}</pre>
            <p className="text-xs text-ink-500 tabular-nums">{num(utf8Len(json), 0)} byte</p>
          </div>
        </div>
        {checks.map((c) => <Note key={c.id} tone={c.level}>{CHECK_TEXT(c)}</Note>)}
        <dl>
          <Row label={tx({ vi: 'Chuỗi', en: 'Chains', zh: '链' })}>{info.chain}</Row>
          <Row label={tx({ vi: 'Metadata nằm ở', en: 'Metadata lives', zh: '元数据位置' })}>{info.where}</Row>
          <Row label={tx({ vi: 'Sửa sau khi đúc', en: 'Editable after minting', zh: '铸造后可否修改' })}>{info.edit}</Row>
          <Row label={tx({ vi: 'Số bản mỗi token', en: 'Copies per token', zh: '每个代币份数' })}>{info.copies}</Row>
        </dl>
        <TryIt>{tx({ vi: 'Chuyển sang CIP-25 và nhìn phần mô tả bị cắt thành mảng. Rồi đặt số bản về 1 và quay lại ERC-721.', en: 'Switch to CIP-25 and watch the description split into an array. Then set copies to 1 and return to ERC-721.', zh: '切换到 CIP-25，看描述被拆成数组。再把份数设为 1，回到 ERC-721。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.standards} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const CHOICES: StorageChoice[] = ['server', 'ipfs_free', 'ipfs_pinned', 'arweave', 'onchain'];
const CHOICE_TEXT = (c: StorageChoice): { name: string; note: string } =>
  ({
    server: { name: tx({ vi: 'Máy chủ web', en: 'Web server', zh: '网站服务器' }), note: 'https://' },
    ipfs_free: { name: tx({ vi: 'IPFS, một nút của công ty', en: 'IPFS, one company node', zh: 'IPFS，仅公司一个节点' }), note: 'ipfs://' },
    ipfs_pinned: { name: tx({ vi: 'IPFS, thuê dịch vụ ghim', en: 'IPFS, paid pinning', zh: 'IPFS，付费固定服务' }), note: 'ipfs://' },
    arweave: { name: 'Arweave', note: tx({ vi: 'trả một lần, quỹ dự trữ trả dần', en: 'pay once, an endowment funds storage', zh: '一次付费，由基金持续供养' }) },
    onchain: { name: tx({ vi: 'Ngay trên chuỗi', en: 'Fully on-chain', zh: '完全上链' }), note: 'data:' },
  })[c];
const EVENTS: { id: StorageEvent; text: () => string }[] = [
  { id: 'edit', text: () => tx({ vi: 'Người phát hành thay ảnh', en: 'The issuer swaps the image', zh: '发行方替换图片' }) },
  { id: 'company', text: () => tx({ vi: 'Công ty phá sản, tắt máy chủ', en: 'The company goes bankrupt and shuts its servers', zh: '公司破产并关闭服务器' }) },
  { id: 'pin', text: () => tx({ vi: 'Hết hạn dịch vụ ghim', en: 'The pinning plan expires', zh: '固定服务到期' }) },
  { id: 'domain', text: () => tx({ vi: 'Tên miền rơi vào tay người khác', en: 'Someone else buys the domain', zh: '域名落入他人之手' }) },
  { id: 'years', text: () => tx({ vi: '20 năm trôi qua, không ai chăm sóc', en: '20 years pass with no maintenance', zh: '20 年无人维护' }) },
];
const SURV: Record<Survival, { tone: 'good' | 'warn' | 'bad'; text: () => string }> = {
  ok: { tone: 'good', text: () => tx({ vi: 'Còn nguyên', en: 'Intact', zh: '完好' }) },
  changed: { tone: 'bad', text: () => tx({ vi: 'Bị đổi âm thầm', en: 'Silently changed', zh: '被悄悄更改' }) },
  lost: { tone: 'bad', text: () => tx({ vi: 'Mất ảnh', en: 'Image lost', zh: '图片丢失' }) },
  risk: { tone: 'warn', text: () => tx({ vi: 'Tùy có ai trả phí', en: 'Depends who pays', zh: '取决于谁付费' }) },
};

export const StorageLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [text, setText] = useState('{"name":"VNE #1","level":3}');
  const [file, setFile] = useState<{ name: string; size: number; cid: string } | null>(null);
  const [event, setEvent] = useState<StorageEvent>('company');
  const base = useMemo(() => cidV1Raw(new TextEncoder().encode('{"name":"VNE #1","level":3}')), []);
  const cid = useMemo(() => cidV1Raw(new TextEncoder().encode(text)), [text]);
  const same = [...cid].filter((c, i) => c === base[i]).length;
  useEffect(() => {
    onSummary(`Content "${text.slice(0, 80)}" has CID ${cid}. Compared with the original CID, ${same} of ${cid.length} characters match by position. Failure event selected: ${event}; survival: ${CHOICES.map((c) => `${c}=${SURVIVAL[c][event]}`).join(', ')}.`);
  }, [text, cid, same, event, onSummary]);
  const pick = async (f: File | undefined) => {
    if (f) setFile({ name: f.name, size: f.size, cid: f.size <= 262144 ? cidV1Raw(new Uint8Array(await f.arrayBuffer())) : '' });
  };
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Blockchain thường chỉ giữ một đường dẫn', en: 'The blockchain usually keeps only a link', zh: '区块链通常只保存一个链接' })}>
        <p>{tx({ vi: 'Ghi một tấm ảnh thẳng lên Ethereum rất đắt, nên đa số NFT chỉ lưu liên kết. NFT vẫn thuộc về bạn, còn ảnh thì phụ thuộc vào nơi cất. Đầu năm 2026 sàn Nifty Gateway đóng cửa và khoảng 650.000 NFT phải rút ra trước hạn.', en: 'Writing a picture directly to Ethereum is expensive, so most NFTs store a link. You still own the NFT, but the picture depends on where it is kept. When Nifty Gateway closed in early 2026, about 650,000 NFTs had to be withdrawn before a deadline.', zh: '把图片直接写入 Ethereum 成本很高，因此多数 NFT 只存链接。NFT 仍归你所有，但图片取决于存放位置。2026 年初 Nifty Gateway 关闭，约 65 万个 NFT 需在截止日前取出。' })}{' '}
          <Out href="https://blockonomi.com/nft-marketplace-collapse-nifty-gateway-foundation-lead-wave-of-major-platform-shutdowns/">Blockonomi</Out>
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Địa chỉ tính từ nội dung', en: 'An address computed from content', zh: '由内容算出的地址' })} icon={<Fingerprint className="w-5 h-5 text-[#146EBE]" />}>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Nội dung tệp', en: 'File content', zh: '文件内容' })}</span>
          <textarea rows={2} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} className={`${inputCls} font-mono`} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => setText('{"name":"VNE #1","level":4}')}>{tx({ vi: 'Đổi level 3 thành 4', en: 'Change level 3 to 4', zh: '把 level 3 改为 4' })}</button>
          <button type="button" className={btnGhost} onClick={() => setText('{"name":"VNE #1","level":3}')}>{tx({ vi: 'Trả về bản gốc', en: 'Restore original', zh: '恢复原文' })}</button>
        </div>
        <Mono>ipfs://{cid}</Mono>
        <Note tone={cid === base ? 'good' : 'warn'}>
          {cid === base
            ? tx({ vi: 'Đây là CID của bản gốc. Ai chạy IPFS cũng tính ra đúng mã này.', en: 'This is the CID of the original. Anyone running IPFS gets the same code.', zh: '这是原文的 CID，任何运行 IPFS 的人都会得到相同代码。' })
            : tx({ vi: 'Nội dung khác nên CID khác hẳn. NFT đang trỏ tới CID cũ sẽ không bao giờ hiện nội dung mới.', en: 'Different content, entirely different CID. An NFT pointing to the old CID will never show the new content.', zh: '内容不同，CID 完全不同。指向旧 CID 的 NFT 永远不会显示新内容。' })}
        </Note>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-ink-700 dark:text-ink-400">{tx({ vi: 'Hoặc tính CID cho tệp của bạn (tối đa 256 KB, không tải lên)', en: 'Or compute the CID of your own file (up to 256 KB, not uploaded)', zh: '或计算你自己文件的 CID（最大 256 KB，不会上传）' })}</span>
          <input type="file" onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-sm" />
        </label>
        {file && (file.cid ? <Mono>{file.name}: {file.cid}</Mono> : <Note tone="warn">{tx({ vi: 'Tệp lớn hơn 256 KB được IPFS chia thành nhiều khối nên cách tính khác. Hãy chọn tệp nhỏ hơn.', en: 'IPFS splits files over 256 KB into blocks, so the calculation differs. Pick a smaller file.', zh: 'IPFS 会把超过 256 KB 的文件拆成多个块，计算方式不同，请选择更小的文件。' })}</Note>)}
      </SectionCard>
      <SectionCard title={tx({ vi: 'Biến cố nào làm NFT mất ảnh?', en: 'Which event costs the NFT its image?', zh: '什么事件会让 NFT 失去图片？' })} icon={<Skull className="w-5 h-5 text-red-600" />}>
        <div className="flex flex-wrap gap-2">
          {EVENTS.map((e) => (
            <button key={e.id} type="button" aria-pressed={event === e.id} onClick={() => setEvent(e.id)} className={event === e.id ? btnPrimary : btnGhost}>{e.text()}</button>
          ))}
        </div>
        <ul className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
          {CHOICES.map((c) => {
            const s = SURV[SURVIVAL[c][event]];
            return (
              <li key={c} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
                <p className="text-sm font-bold">{CHOICE_TEXT(c).name}</p>
                <p className="text-xs text-ink-500">{CHOICE_TEXT(c).note}</p>
                <Pill tone={s.tone}>{s.text()}</Pill>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-ink-500">{tx({ vi: 'Lưu trên chuỗi bền nhất nhưng đắt nhất, nên thường chỉ dùng cho ảnh SVG nhỏ. Arweave dựa vào giả định quỹ dự trữ đủ trả chi phí lưu trữ lâu dài.', en: 'On-chain storage lasts best and costs most, so it is mostly used for small SVG images. Arweave assumes its endowment keeps covering storage costs.', zh: '链上存储最持久也最昂贵，多用于小型 SVG。Arweave 假设其基金足以长期支付存储成本。' })}</p>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.storage} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

const STORAGE_TEXT = (k: StorageKind): { tone: 'good' | 'warn' | 'bad' | 'info'; name: string; text: string } =>
  ({
    onchain: { tone: 'good' as const, name: tx({ vi: 'Trên chuỗi', en: 'On-chain', zh: '链上' }), text: tx({ vi: 'Metadata nằm ngay trong câu trả lời của hợp đồng. Chuỗi còn thì ảnh còn.', en: 'The metadata is inside the contract’s own answer. As long as the chain lives, so does the image.', zh: '元数据就在合约返回内容中，链在图在。' }) },
    ipfs: { tone: 'good' as const, name: 'IPFS', text: tx({ vi: 'Nội dung sau liên kết này không sửa được, nhưng cần có người tiếp tục ghim. Hợp đồng vẫn có thể cho chủ dự án đổi sang liên kết khác.', en: 'The content behind this link cannot be edited, but someone must keep it pinned. The contract may still let its owner change the link.', zh: '该链接背后的内容无法修改，但需要有人持续固定。合约仍可能允许项目方更换链接。' }) },
    arweave: { tone: 'good' as const, name: 'Arweave', text: tx({ vi: 'Lưu trả phí một lần, nội dung không sửa được.', en: 'Paid once, and the content cannot be edited.', zh: '一次付费存储，内容不可修改。' }) },
    web: { tone: 'warn' as const, name: tx({ vi: 'Máy chủ web', en: 'Web server', zh: '网站服务器' }), text: tx({ vi: 'Chủ tên miền có thể đổi hoặc xóa nội dung bất cứ lúc nào.', en: 'The domain owner can change or delete the content at any time.', zh: '域名所有者可随时更改或删除内容。' }) },
    unknown: { tone: 'bad' as const, name: tx({ vi: 'Không rõ', en: 'Unknown', zh: '未知' }), text: tx({ vi: 'Hợp đồng không trả về liên kết metadata đọc được.', en: 'The contract returned no readable metadata link.', zh: '合约未返回可读的元数据链接。' }) },
  })[k];

export const InspectLesson: React.FC<HubLessonProps> = ({ done, onPass, onSummary }) => {
  const [chain, setChain] = useState<'ethereum' | 'sepolia'>('ethereum');
  const [contract, setContract] = useState(NFT_PRESETS[0].contract);
  const [id, setId] = useState('1');
  const [res, setRes] = useState<NftRead | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async (c = chain, a = contract, t = id) => {
    setBusy(true);
    setErr('');
    setRes(null);
    try {
      setRes(await readNft(c, a.trim(), t.trim()));
    } catch {
      setErr(tx({ vi: 'Chưa đọc được hợp đồng. Kiểm tra địa chỉ và số token rồi thử lại.', en: 'Could not read the contract. Check the address and token number, then try again.', zh: '无法读取合约，请检查地址与代币编号后重试。' }));
    } finally {
      setBusy(false);
    }
  };
  const uri = decodeStringResult(res?.uri);
  const kind = storageOf(uri);
  const st = STORAGE_TEXT(kind);
  const owner = decodeAddressResult(res?.owner);
  const royalty = decodeRoyalty(res?.royalty);
  const locked = decodeBoolResult(res?.locked);
  const meta = useMemo(() => (uri ? parseDataJson(uri) : null), [uri]);
  const image = typeof meta?.image === 'string' && meta.image.startsWith('data:image/') ? meta.image : null;
  const name = decodeStringResult(res?.name);
  useEffect(() => {
    onSummary(res?.found ? `NFT ${name ?? '?'} #${res.id} on ${res.chain}: owner ${owner}, metadata storage ${kind}, tokenURI ${(uri ?? '').slice(0, 120)}, ERC-2981 royalty ${royalty ? `${royalty.pct}%` : 'not declared'}, ERC-5192 locked ${locked}.` : 'No NFT loaded yet.');
  }, [res, name, owner, kind, uri, royalty?.pct, locked, onSummary]);
  const explorer = chain === 'ethereum' ? 'https://etherscan.io' : 'https://sepolia.etherscan.io';
  const http = kind === 'ipfs' && uri?.startsWith('ipfs://') ? `https://ipfs.io/ipfs/${uri.slice(7).replace(/^ipfs\//, '')}` : kind === 'web' || kind === 'ipfs' ? uri : null;
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hỏi thẳng hợp đồng, đừng tin trang bán hàng', en: 'Ask the contract, not the sales page', zh: '直接问合约，别信销售页面' })}>
        <p>{tx({ vi: 'Máy chủ gọi các hàm ownerOf, tokenURI, royaltyInfo và locked của hợp đồng rồi trả kết quả nguyên trạng. Đây là những gì blockchain thật sự biết về một NFT.', en: 'Our server calls the contract’s ownerOf, tokenURI, royaltyInfo and locked functions and passes the answers through. This is what the blockchain really knows about an NFT.', zh: '服务器调用合约的 ownerOf、tokenURI、royaltyInfo 与 locked 函数并原样返回结果。这就是区块链真正了解的 NFT 信息。' })}</p>
      </Explain>
      <SectionCard title={tx({ vi: 'Kính lúp NFT', en: 'NFT magnifier', zh: 'NFT 放大镜' })} icon={<ScanSearch className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap gap-2">
          {NFT_PRESETS.map((p) => (
            <button key={p.name} type="button" disabled={busy} className={btnGhost} onClick={() => { setChain(p.chain); setContract(p.contract); setId(p.id); void load(p.chain, p.contract, p.id); }}>{p.name}</button>
          ))}
          <button type="button" disabled={busy} className={btnGhost} onClick={() => { setChain('sepolia'); setContract(contractOf('sepolia')); setId('1'); void load('sepolia', contractOf('sepolia'), '1'); }}>VNEconomics (Sepolia)</button>
        </div>
        <form className="grid sm:grid-cols-[auto_1fr_8rem_auto] gap-2 items-center" onSubmit={(e) => { e.preventDefault(); void load(); }}>
          <Seg value={chain} onChange={setChain} options={[{ id: 'ethereum', label: 'Ethereum' }, { id: 'sepolia', label: 'Sepolia' }]} />
          <input aria-label={tx({ vi: 'Địa chỉ hợp đồng', en: 'Contract address', zh: '合约地址' })} value={contract} spellCheck={false} onChange={(e) => setContract(e.target.value)} className={`${inputCls} font-mono`} />
          <input aria-label={tx({ vi: 'Số token', en: 'Token number', zh: '代币编号' })} value={id} inputMode="numeric" onChange={(e) => setId(e.target.value)} className={inputCls} />
          <button type="submit" disabled={busy} className={btnPrimary}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanSearch className="w-4 h-4" />} {tx({ vi: 'Soi', en: 'Inspect', zh: '检视' })}</button>
        </form>
        {err && <Note tone="bad">{err}</Note>}
        {res && !res.found && (
          <Note tone="warn">
            {res.noContract
              ? tx({ vi: 'Địa chỉ này không phải hợp đồng trên mạng đang chọn.', en: 'This address is not a contract on the selected network.', zh: '该地址在所选网络上不是合约。' })
              : decodeBoolResult(res.is1155)
                ? tx({ vi: 'Đây là hợp đồng ERC-1155: một mã có nhiều người giữ nên không có ownerOf.', en: 'This is an ERC-1155 contract: many people can hold one ID, so there is no ownerOf.', zh: '这是 ERC-1155 合约：一个 ID 可由多人持有，因此没有 ownerOf。' })
                : tx({ vi: 'Hợp đồng nói token này chưa tồn tại hoặc đã bị đốt.', en: 'The contract says this token does not exist or was burned.', zh: '合约表示该代币不存在或已销毁。' })}
          </Note>
        )}
        {res?.found && (
          <div className="grid lg:grid-cols-[1fr_16rem] gap-4">
            <dl className="min-w-0">
              <Row label={tx({ vi: 'Bộ sưu tập', en: 'Collection', zh: '系列' })}>{name ?? '…'} {decodeStringResult(res.symbol) && <span className="text-ink-500">({decodeStringResult(res.symbol)})</span>} #{res.id}</Row>
              <Row label={tx({ vi: 'Chủ sở hữu', en: 'Owner', zh: '所有者' })} hint={tx({ vi: 'Một địa chỉ ví, không phải tên người.', en: 'A wallet address, not a person’s name.', zh: '是钱包地址，不是人名。' })}>{owner ? <Out href={`${explorer}/address/${owner}`}><code className="font-mono text-xs">{short(owner, 12, 8)}</code></Out> : '…'}</Row>
              <Row label={tx({ vi: 'Nơi cất metadata', en: 'Metadata storage', zh: '元数据存储' })} hint={st.text}><Pill tone={st.tone}>{st.name}</Pill></Row>
              <Row label="tokenURI">
                <code className="block font-mono text-xs break-all">{uri ? (uri.length > 180 ? `${uri.slice(0, 180)}… (${num(uri.length, 0)})` : uri) : '…'}</code>
                {http && <Out href={http} className="text-xs">{tx({ vi: 'Mở metadata', en: 'Open metadata', zh: '打开元数据' })}</Out>}
              </Row>
              <Row label={tx({ vi: 'Bản quyền ERC-2981', en: 'ERC-2981 royalty', zh: 'ERC-2981 版税' })} hint={tx({ vi: 'Chỉ là đề nghị, sàn có thể không trả.', en: 'A request only; marketplaces may ignore it.', zh: '仅为建议，市场可不支付。' })}>{royalty ? `${num(royalty.pct, 2)}%` : tx({ vi: 'Không khai báo', en: 'Not declared', zh: '未声明' })}</Row>
              <Row label={tx({ vi: 'Khóa chuyển nhượng ERC-5192', en: 'ERC-5192 transfer lock', zh: 'ERC-5192 转让锁定' })}>{locked === null ? tx({ vi: 'Không khai báo, chuyển nhượng được', en: 'Not declared, transferable', zh: '未声明，可转让' }) : locked ? tx({ vi: 'Đang khóa', en: 'Locked', zh: '已锁定' }) : tx({ vi: 'Không khóa', en: 'Unlocked', zh: '未锁定' })}</Row>
              {res.block && <Row label={tx({ vi: 'Đọc tại khối', en: 'Read at block', zh: '读取区块' })}>{num(res.block, 0)}</Row>}
            </dl>
            {image ? (
              <figure className="space-y-1">
                <img src={image} alt={String(meta?.name ?? name ?? 'NFT')} className="w-full rounded-xl border border-paper-300 dark:border-ink-700" />
                <figcaption className="text-xs text-ink-500">{tx({ vi: 'Ảnh lấy thẳng từ hợp đồng.', en: 'Image taken straight from the contract.', zh: '图片直接取自合约。' })}</figcaption>
              </figure>
            ) : (
              <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-4 text-sm text-ink-700 dark:text-ink-400 flex flex-col items-center justify-center gap-2 text-center">
                <Database className="w-6 h-6 text-ink-500" />
                {tx({ vi: 'Hợp đồng không chứa ảnh, chỉ chứa liên kết.', en: 'The contract holds no image, only a link.', zh: '合约不含图片，只有链接。' })}
              </div>
            )}
          </div>
        )}
        <TryIt>{tx({ vi: 'So BAYC với Nouns: một bên chỉ có liên kết IPFS, một bên có cả bức ảnh ngay trong hợp đồng.', en: 'Compare BAYC with Nouns: one has only an IPFS link, the other keeps the picture inside the contract.', zh: '比较 BAYC 与 Nouns：前者只有 IPFS 链接，后者把图片直接放在合约中。' })}</TryIt>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Điều hợp đồng không nói', en: 'What the contract does not say', zh: '合约没有告诉你的' })}>
        <ul className="list-disc pl-5 text-sm space-y-1.5">
          <li>{tx({ vi: 'Người bán có phải tác giả bức tranh hay không.', en: 'Whether the seller is the artist.', zh: '卖家是否为画作作者。' })}</li>
          <li>{tx({ vi: 'Bạn được dùng ảnh vào việc gì. Quyền đó nằm ở giấy phép bên ngoài, nếu có.', en: 'What you may do with the picture. That sits in an outside licence, if there is one.', zh: '你可以如何使用图片。该权利取决于外部许可（如有）。' })}</li>
          <li>{tx({ vi: 'Có bản sao y hệt ở hợp đồng khác hay không.', en: 'Whether an identical copy exists in another contract.', zh: '其他合约中是否存在相同副本。' })}</li>
        </ul>
      </SectionCard>
      <TriQuiz items={HUB_QUIZZES.inspect} onPass={onPass} done={done} />
    </div>
  );
};
