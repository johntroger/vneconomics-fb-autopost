/**
 * Phần 1. Nền tảng: Hàm băm, Khối và đào, Chuỗi khối, Mạng phân tán.
 */
import React, { useMemo, useState } from 'react';
import { CheckCircle2, Cpu, Network, RefreshCw, XCircle } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { comparePeers, computeChain, expectedAttempts, leadingZeros, mineChain, sha256Hex, type BlockInput } from './blockchainSimService.ts';
import { ChainEditor, DEFAULT_CHAIN_DATA, Explain, HashText, Panel, Quiz, Stat, TryIt, fmtCompact, fmtDuration, fmtHashRate, fmtNum, inputCls, type Miner } from './blockchainUi.tsx';
import type { BtcLive } from './useBitcoinLive.ts';

export interface LessonProps {
  difficulty: number;
  miner: Miner;
  live: BtcLive | null;
  done: boolean;
  onPass: () => void;
}

/** Số bit khác nhau giữa hai hash hex cùng độ dài. */
function bitDiff(a: string, b: string): number {
  let n = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      n += x & 1;
      x >>= 1;
    }
  }
  return n;
}

/* --------------------------------- Bài 1: Hash --------------------------------- */

export const HashLesson: React.FC<LessonProps> = ({ done, onPass }) => {
  const [text, setText] = useState('VNEconomics');
  const [other, setOther] = useState('vNEconomics');
  const hash = useMemo(() => sha256Hex(text), [text]);
  const hash2 = useMemo(() => sha256Hex(other), [other]);
  const diff = bitDiff(hash, hash2);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 1. Hàm băm SHA-256 là gì?', en: 'Lesson 1. What is a SHA-256 hash?', zh: '第 1 课：什么是 SHA-256 哈希？' })}>
        <p>{tx({ vi: 'Hàm băm biến một dữ liệu bất kỳ (một chữ, một cuốn sách) thành một "dấu vân tay" dài cố định 64 ký tự hex (256 bit). Cùng dữ liệu luôn cho cùng hash; đổi dù chỉ một ký tự thì hash đổi hoàn toàn; và không thể suy ngược từ hash ra dữ liệu.', en: 'A hash function turns any data (a word, a whole book) into a fixed 64-hex-character (256-bit) "fingerprint". The same data always gives the same hash; changing even one character changes the hash completely; and you cannot work backwards from the hash to the data.', zh: '哈希函数把任意数据（一个词或一整本书）变成固定 64 个十六进制字符（256 位）的"指纹"。相同数据总是得到相同哈希；哪怕只改一个字符，哈希也会完全改变；并且无法从哈希反推出原始数据。' })}</p>
        <p>{tx({ vi: 'Bitcoin dùng SHA-256 để nối các khối và để đào. Ethereum dùng Keccak-256, cùng ý tưởng.', en: 'Bitcoin uses SHA-256 to link blocks and to mine. Ethereum uses Keccak-256, the same idea.', zh: '比特币用 SHA-256 连接区块和挖矿。以太坊使用 Keccak-256，原理相同。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Gõ tên bạn vào ô bên trái, rồi ở ô bên phải chỉ đổi một chữ hoa thành chữ thường. Xem có bao nhiêu bit trong 256 bit bị đổi.', en: 'Type your name on the left, then on the right change just one capital letter to lowercase. See how many of the 256 bits flip.', zh: '在左侧输入你的名字，然后在右侧只把一个大写字母改为小写，看看 256 位中有多少位翻转。' })}</TryIt>
      <div className="grid lg:grid-cols-2 gap-4">
        {[
          { v: text, set: setText, h: hash, label: tx({ vi: 'Dữ liệu A', en: 'Data A', zh: '数据 A' }) },
          { v: other, set: setOther, h: hash2, label: tx({ vi: 'Dữ liệu B (sửa một chút)', en: 'Data B (slightly changed)', zh: '数据 B（稍作修改）' }) },
        ].map((x, i) => (
          <Panel key={i}>
            <label className="block text-xs font-semibold">
              {x.label}
              <textarea value={x.v} onChange={(e) => x.set(e.target.value)} rows={3} className={`mt-1 w-full text-sm ${inputCls}`} />
            </label>
            <div className="text-xs">
              <span className="font-semibold">SHA-256</span>
              <HashText value={x.h} />
            </div>
          </Panel>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Bit khác nhau', en: 'Bits that differ', zh: '不同的位数' })} value={`${diff} / 256`} hint={tx({ vi: 'Lý tưởng khoảng 128 (50%)', en: 'Ideal is about 128 (50%)', zh: '理想值约 128（50%）' })} />
        <Stat label={tx({ vi: 'Độ dài dữ liệu A', en: 'Length of data A', zh: '数据 A 长度' })} value={`${fmtNum(new TextEncoder().encode(text).length)} byte`} />
        <Stat label={tx({ vi: 'Độ dài hash', en: 'Hash length', zh: '哈希长度' })} value="64 hex = 32 byte" />
        <Stat label={tx({ vi: 'Hai dữ liệu', en: 'The two inputs', zh: '两个输入' })} value={text === other ? tx({ vi: 'Giống nhau', en: 'Identical', zh: '相同' }) : tx({ vi: 'Khác nhau', en: 'Different', zh: '不同' })} tone={text === other ? 'good' : 'default'} />
      </div>
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Đổi một ký tự trong dữ liệu thì hash thay đổi thế nào?', en: 'If you change one character of the data, what happens to the hash?', zh: '如果数据改动一个字符，哈希会怎样？' }),
            options: [
              tx({ vi: 'Chỉ đổi một ký tự tương ứng', en: 'Only one matching character changes', zh: '只改变对应的一个字符' }),
              tx({ vi: 'Đổi gần như toàn bộ, khoảng một nửa số bit', en: 'Almost the whole hash changes, about half the bits', zh: '几乎整个哈希都会改变，约一半的位' }),
              tx({ vi: 'Không đổi', en: 'It stays the same', zh: '保持不变' }),
            ],
            correct: 1,
            why: tx({ vi: 'Đây là "hiệu ứng tuyết lở": thay đổi nhỏ ở đầu vào làm hash khác hẳn, nên không thể sửa lén dữ liệu.', en: 'This is the avalanche effect: a tiny input change gives a completely different hash, so data cannot be altered quietly.', zh: '这就是"雪崩效应"：输入的微小变化会产生完全不同的哈希，因此无法悄悄篡改数据。' }),
          },
          {
            q: tx({ vi: 'Băm một cuốn sách 500 trang bằng SHA-256 thì hash dài bao nhiêu?', en: 'If you hash a 500-page book with SHA-256, how long is the hash?', zh: '用 SHA-256 对一本 500 页的书做哈希，哈希有多长？' }),
            options: [
              tx({ vi: 'Dài gần bằng cuốn sách', en: 'Almost as long as the book', zh: '几乎和书一样长' }),
              tx({ vi: 'Vẫn đúng 64 ký tự hex (256 bit)', en: 'Still exactly 64 hex characters (256 bits)', zh: '仍然正好 64 个十六进制字符（256 位）' }),
              tx({ vi: 'Tùy số trang', en: 'It depends on the page count', zh: '取决于页数' }),
            ],
            correct: 1,
            why: tx({ vi: 'Hash luôn có độ dài cố định, nên khối chỉ cần lưu 32 byte để "khóa" toàn bộ dữ liệu của khối trước.', en: 'A hash always has a fixed length, so a block needs only 32 bytes to lock in all the data of the previous block.', zh: '哈希长度固定，所以区块只需 32 字节就能锁定前一区块的全部数据。' }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 2: Khối --------------------------------- */

export const BlockLesson: React.FC<LessonProps> = ({ difficulty, miner, live, done, onPass }) => {
  const [blocks, setBlocks] = useState<BlockInput[]>(() => mineChain(['Xin chao sinh vien'], difficulty));
  const exp = expectedAttempts(difficulty);
  const rate = miner.last?.hashRate ?? 0;
  const netRate = live?.btc?.hashrate ?? 0;
  const tip = live?.blocks?.[0];
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 2. Khối (Block) và đào (Mining)', en: 'Lesson 2. Blocks and mining', zh: '第 2 课：区块与挖矿' })}>
        <p>{tx({ vi: 'Một khối gồm số thứ tự, dữ liệu và một con số gọi là nonce. Hash của khối được tính từ tất cả các phần đó. Khối chỉ hợp lệ khi hash bắt đầu bằng đủ số chữ số 0 theo độ khó.', en: 'A block holds a number, some data and a value called the nonce. The block hash is computed from all of them. A block is valid only when its hash starts with enough zeros for the current difficulty.', zh: '一个区块包含编号、数据以及一个叫做 nonce 的数值。区块哈希由这些内容共同计算得出。只有当哈希以足够多的 0 开头（取决于难度）时，区块才有效。' })}</p>
        <p>{tx({ vi: 'Không có cách nào đoán trước nonce đúng, nên máy phải thử lần lượt từng số: đó là "đào" (Proof of Work). Tìm được nonce là bằng chứng đã bỏ công sức tính toán.', en: 'There is no shortcut to the right nonce, so the computer tries numbers one by one: that is mining (Proof of Work). Finding a nonce proves that computing work was done.', zh: '没有捷径可以猜到正确的 nonce，计算机只能逐个尝试：这就是"挖矿"（工作量证明）。找到 nonce 就证明付出了计算工作。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Sửa dữ liệu, khối chuyển đỏ. Bấm Đào để tìm nonce mới, rồi tăng độ khó lên 4 hoặc 5 ở thanh phía trên và đào lại để thấy thời gian tăng khoảng 16 lần mỗi bậc.', en: 'Edit the data and the block turns red. Press Mine to find a new nonce, then raise the difficulty to 4 or 5 in the bar above and mine again: each step takes about 16 times longer.', zh: '修改数据后区块变红。点击挖矿寻找新的 nonce，然后在上方把难度调到 4 或 5 再挖一次：每升一级耗时约增加 16 倍。' })}</TryIt>
      <ChainEditor id="block" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Số lần thử trung bình', en: 'Average attempts needed', zh: '平均尝试次数' })} value={`16^${difficulty} = ${fmtNum(exp)}`} />
        <Stat
          label={tx({ vi: 'Lần đào gần nhất', en: 'Last mining run', zh: '最近一次挖矿' })}
          value={miner.last ? `${fmtNum(miner.last.attempts)} ${tx({ vi: 'lần', en: 'tries', zh: '次' })}` : '—'}
          hint={miner.last ? `${fmtNum(miner.last.ms / 1000, 2)} s` : tx({ vi: 'Bấm Đào để đo', en: 'Press Mine to measure', zh: '点击挖矿开始测量' })}
        />
        <Stat label={tx({ vi: 'Tốc độ máy bạn', en: 'Your hash rate', zh: '你的算力' })} value={<span className="inline-flex items-center gap-1"><Cpu className="w-4 h-4" />{fmtHashRate(rate)}</span>} />
        <Stat
          label={tx({ vi: 'Dự kiến cho độ khó này', en: 'Expected at this difficulty', zh: '此难度预计耗时' })}
          value={rate > 0 ? fmtDuration(exp / rate) : '—'}
        />
      </div>
      {netRate > 0 && (
        <Panel title={tx({ vi: 'So với mạng Bitcoin thật', en: 'Compared with the real Bitcoin network', zh: '与真实比特币网络对比' })}>
          <p className="text-xs leading-relaxed">
            {tx({ vi: 'Toàn mạng Bitcoin đang băm khoảng', en: 'The whole Bitcoin network is hashing at about', zh: '整个比特币网络当前算力约为' })} <b>{fmtHashRate(netRate)}</b>
            {rate > 0 && (
              <>
                {', '}
                {tx({ vi: 'nhanh gấp khoảng', en: 'roughly', zh: '约为你的' })} <b>{fmtCompact(netRate / rate)}</b> {tx({ vi: 'lần máy bạn.', en: 'times faster than your browser.', zh: '倍。' })}
              </>
            )}
            {tip && (
              <>
                {' '}
                {tx({ vi: `Hash khối mới nhất (#${fmtNum(tip.height)}) bắt đầu bằng ${leadingZeros(tip.hash)} chữ số 0:`, en: `The latest block hash (#${fmtNum(tip.height)}) starts with ${leadingZeros(tip.hash)} zeros:`, zh: `最新区块（#${fmtNum(tip.height)}）的哈希以 ${leadingZeros(tip.hash)} 个 0 开头：` })}
              </>
            )}
          </p>
          {tip && <HashText value={tip.hash} difficulty={leadingZeros(tip.hash)} />}
        </Panel>
      )}
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Vì sao tăng độ khó lên 1 thì thời gian đào tăng khoảng 16 lần?', en: 'Why does adding 1 to the difficulty make mining take about 16 times longer?', zh: '为什么难度加 1，挖矿时间大约增加 16 倍？' }),
            options: [
              tx({ vi: 'Vì hash viết ở hệ 16, mỗi chữ số 0 thêm vào giảm xác suất trúng 16 lần', en: 'Hashes are hexadecimal, so each extra zero cuts the chance of a hit by 16', zh: '哈希是十六进制，每多一个 0，命中概率降低 16 倍' }),
              tx({ vi: 'Vì khối chứa nhiều dữ liệu hơn', en: 'Because the block holds more data', zh: '因为区块包含更多数据' }),
              tx({ vi: 'Vì mạng chậm hơn', en: 'Because the network is slower', zh: '因为网络变慢' }),
            ],
            correct: 0,
            why: tx({ vi: 'Mỗi ký tự hex có 16 giá trị, xác suất ký tự đó là 0 là 1/16.', en: 'Each hex character has 16 possible values, so the chance it is 0 is 1/16.', zh: '每个十六进制字符有 16 种取值，为 0 的概率是 1/16。' }),
          },
          {
            q: tx({ vi: 'Kiểm tra một nonce có đúng không thì mất bao lâu?', en: 'How long does it take to check whether a nonce is correct?', zh: '验证一个 nonce 是否正确需要多久？' }),
            options: [
              tx({ vi: 'Lâu như lúc đào', en: 'As long as mining it', zh: '和挖矿一样久' }),
              tx({ vi: 'Chỉ một lần băm, gần như tức thì', en: 'Just one hash, almost instant', zh: '只需一次哈希，几乎瞬间' }),
              tx({ vi: 'Phải hỏi thợ đào', en: 'You must ask the miner', zh: '必须询问矿工' }),
            ],
            correct: 1,
            why: tx({ vi: 'Tìm thì khó, kiểm tra thì dễ: đó là điểm mấu chốt của Proof of Work, ai cũng xác minh được khối mà không phải tin thợ đào.', en: 'Hard to find, easy to check: that asymmetry is the core of Proof of Work, so anyone can verify a block without trusting the miner.', zh: '难找易验：这正是工作量证明的核心，任何人都能验证区块而无需信任矿工。' }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 3: Chuỗi --------------------------------- */

export const ChainLesson: React.FC<LessonProps> = ({ difficulty, miner, done, onPass }) => {
  const [blocks, setBlocks] = useState<BlockInput[]>(() => mineChain(DEFAULT_CHAIN_DATA, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 3. Chuỗi khối (Blockchain)', en: 'Lesson 3. The blockchain', zh: '第 3 课：区块链' })}>
        <p>{tx({ vi: 'Mỗi khối chứa hash của khối trước. Vì vậy sửa một khối ở giữa sẽ làm hash của nó đổi, kéo theo mọi khối phía sau đều sai. Muốn sửa lịch sử, kẻ gian phải đào lại khối đó và toàn bộ khối sau nó.', en: 'Each block stores the hash of the block before it. Editing a block in the middle changes its hash, which breaks every block after it. To rewrite history an attacker must re-mine that block and every block after it.', zh: '每个区块都保存前一个区块的哈希。修改中间某个区块会改变它的哈希，导致其后的所有区块失效。想篡改历史，攻击者必须重新挖出该区块及其后的全部区块。' })}</p>
        <p>{tx({ vi: 'Khối đầu tiên của Bitcoin (khối "genesis", 3/1/2009) có "hash khối trước" toàn số 0, giống khối #1 ở đây.', en: 'Bitcoin’s first block (the genesis block, 3 January 2009) has an all-zero previous hash, just like block #1 here.', zh: '比特币的第一个区块（创世区块，2009 年 1 月 3 日）的前一区块哈希全为 0，与这里的 1 号区块相同。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Sửa dữ liệu khối #2, xem các khối #2 đến #5 chuyển đỏ. Đào lại từng khối từ trái sang phải, hoặc bấm "Đào lại cả chuỗi" để thấy công sức cần bỏ ra.', en: 'Edit block #2 and watch blocks #2 to #5 turn red. Re-mine them one by one from left to right, or press "Re-mine the whole chain" to see the work it takes.', zh: '修改 2 号区块，观察 2 到 5 号区块变红。从左到右逐个重新挖矿，或点击"重新挖出整条链"，体会所需的工作量。' })}</TryIt>
      <ChainEditor id="chain" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} />
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Sửa khối #2 trong chuỗi 5 khối thì những khối nào không còn hợp lệ?', en: 'In a 5-block chain, which blocks become invalid if you edit block #2?', zh: '在 5 个区块的链中修改 2 号区块，哪些区块会失效？' }),
            options: [
              tx({ vi: 'Chỉ khối #2', en: 'Only block #2', zh: '只有 2 号' }),
              tx({ vi: 'Khối #2 đến #5', en: 'Blocks #2 to #5', zh: '2 号到 5 号' }),
              tx({ vi: 'Khối #1', en: 'Block #1', zh: '1 号' }),
            ],
            correct: 1,
            why: tx({ vi: 'Hash khối #2 đổi nên trường "hash khối trước" của #3 đổi, cứ thế lan đến cuối chuỗi.', en: 'Block #2 gets a new hash, so the previous-hash field of #3 changes, and so on to the end of the chain.', zh: '2 号区块的哈希改变，3 号的"前一区块哈希"随之改变，一直传递到链尾。' }),
          },
          {
            q: tx({ vi: 'Khối càng cũ (nằm càng sâu) thì càng khó sửa. Vì sao?', en: 'The older (deeper) a block is, the harder it is to change. Why?', zh: '区块越旧（越深），越难修改。为什么？' }),
            options: [
              tx({ vi: 'Vì phải đào lại cả những khối nằm sau nó', en: 'Because every block after it must be re-mined too', zh: '因为其后的所有区块也必须重新挖出' }),
              tx({ vi: 'Vì khối cũ bị khóa mật khẩu', en: 'Because old blocks are password-locked', zh: '因为旧区块有密码锁' }),
              tx({ vi: 'Vì khối cũ bị xóa', en: 'Because old blocks are deleted', zh: '因为旧区块被删除' }),
            ],
            correct: 0,
            why: tx({ vi: 'Mỗi khối mới phía sau là một lớp bảo vệ thêm, đó là lý do người ta chờ nhiều "xác nhận".', en: 'Each new block on top adds a layer of protection, which is why people wait for several confirmations.', zh: '其后每个新区块都多一层保护，这就是人们等待多个"确认"的原因。' }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------------ Bài 4: Mạng phân tán ------------------------------ */

const PEERS = ['Peer A', 'Peer B', 'Peer C'];

export const DistributedLesson: React.FC<LessonProps> = ({ difficulty, miner, done, onPass }) => {
  const [initial] = useState(() => mineChain(DEFAULT_CHAIN_DATA, difficulty));
  const [a, setA] = useState<BlockInput[]>(initial);
  const [b, setB] = useState<BlockInput[]>(initial);
  const [c, setC] = useState<BlockInput[]>(initial);
  const states: [BlockInput[], React.Dispatch<React.SetStateAction<BlockInput[]>>][] = [
    [a, setA],
    [b, setB],
    [c, setC],
  ];
  const verdicts = useMemo(
    () => comparePeers([a, b, c].map((bl, i) => ({ peer: PEERS[i], chain: computeChain(bl, difficulty) }))),
    [a, b, c, difficulty],
  );
  const majorityIdx = verdicts.findIndex((v) => v.agreesWithMajority);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 4. Mạng phân tán: ai giữ sổ cái?', en: 'Lesson 4. Distributed network: who keeps the ledger?', zh: '第 4 课：分布式网络——谁来保管账本？' })}>
        <p>{tx({ vi: 'Không có máy chủ trung tâm: mỗi nút (peer) giữ một bản sao đầy đủ của chuỗi. Các nút chỉ cần so hash khối cuối là biết có khớp nhau không. Nếu một nút sửa và đào lại chuỗi của riêng mình, nó vẫn lệch với đa số và bị bỏ qua.', en: 'There is no central server: every node (peer) keeps a full copy of the chain. Peers only need to compare the hash of the last block to know whether they agree. If one peer edits and re-mines its own chain, it still disagrees with the majority and is ignored.', zh: '没有中心服务器：每个节点（peer）都保存完整的链副本。节点只需比较最后一个区块的哈希即可知道是否一致。如果某个节点修改并重新挖出自己的链，它仍与多数不一致，会被忽略。' })}</p>
        <p>{tx({ vi: 'Mạng Bitcoin thật có hàng chục nghìn nút công khai trên khắp thế giới.', en: 'The real Bitcoin network has tens of thousands of public nodes around the world.', zh: '真实的比特币网络在全球有数万个公开节点。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Sửa dữ liệu khối #4 của Peer B rồi đào lại cho xanh. Peer B vẫn bị đánh dấu lệch vì Peer A và C không đồng ý. Bấm "Đồng bộ theo đa số" để Peer B tải lại chuỗi đúng.', en: 'Edit block #4 on Peer B and re-mine until green. Peer B is still flagged because Peers A and C disagree. Press "Sync with majority" to make Peer B download the correct chain.', zh: '修改 Peer B 的 4 号区块并重新挖矿直到变绿。Peer B 仍被标记，因为 Peer A 和 C 不同意。点击"与多数同步"，让 Peer B 重新下载正确的链。' })}</TryIt>
      {states.map(([bl, setBl], i) => {
        const v = verdicts[i];
        return (
          <div key={PEERS[i]} className={`rounded-xl border p-3 space-y-2 ${v.agreesWithMajority ? 'border-paper-300 dark:border-ink-700' : 'border-red-300 dark:border-red-900 bg-red-50/40 dark:bg-red-950/10'}`}>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <Network className="w-4 h-4" /> {PEERS[i]}
              {v.agreesWithMajority ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {tx({ vi: 'Khớp với đa số', en: 'Agrees with the majority', zh: '与多数一致' })}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                  <XCircle className="w-3.5 h-3.5" /> {tx({ vi: 'Lệch với đa số', en: 'Out of sync with the majority', zh: '与多数不一致' })}
                </span>
              )}
              <code className="font-mono text-[10px] text-ink-500">{v.tipHash.slice(0, 16)}…</code>
              {!v.agreesWithMajority && majorityIdx >= 0 && (
                <button
                  type="button"
                  onClick={() => setBl(states[majorityIdx][0].map((x) => ({ ...x })))}
                  className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#146EBE]"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Đồng bộ theo đa số', en: 'Sync with majority', zh: '与多数同步' })}
                </button>
              )}
            </div>
            <ChainEditor id={`peer${i}`} blocks={bl} setBlocks={setBl} difficulty={difficulty} miner={miner} compact />
          </div>
        );
      })}
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Kẻ gian muốn thay lịch sử trên một mạng thật thì cần gì?', en: 'What would an attacker need to rewrite history on a real network?', zh: '攻击者想在真实网络上改写历史需要什么？' }),
            options: [
              tx({ vi: 'Sửa được bản sao trên máy mình', en: 'Edit the copy on their own computer', zh: '修改自己电脑上的副本' }),
              tx({ vi: 'Kiểm soát phần lớn sức mạnh đào của mạng (tấn công 51%)', en: 'Control most of the network mining power (a 51% attack)', zh: '控制网络大部分算力（51% 攻击）' }),
              tx({ vi: 'Biết mật khẩu quản trị viên', en: 'Know the admin password', zh: '知道管理员密码' }),
            ],
            correct: 1,
            why: tx({ vi: 'Phải đào lại nhanh hơn toàn bộ phần còn lại của mạng cộng lại. Bài 10 tính xác suất cụ thể.', en: 'They must out-mine the rest of the network combined. Lesson 10 computes the exact odds.', zh: '必须比网络其余部分加起来挖得更快。第 10 课会计算具体概率。' }),
          },
          {
            q: tx({ vi: 'Các nút so sánh với nhau bằng cách nào cho nhanh?', en: 'How do peers compare their chains quickly?', zh: '节点如何快速比较彼此的链？' }),
            options: [
              tx({ vi: 'So từng giao dịch một', en: 'Compare every transaction one by one', zh: '逐笔比较交易' }),
              tx({ vi: 'So hash của khối cuối cùng', en: 'Compare the hash of the last block', zh: '比较最后一个区块的哈希' }),
              tx({ vi: 'Gọi điện cho nhau', en: 'Phone each other', zh: '互相打电话' }),
            ],
            correct: 1,
            why: tx({ vi: 'Hash khối cuối "tóm tắt" toàn bộ lịch sử, vì nó phụ thuộc vào mọi khối trước đó.', en: 'The last block hash summarises the whole history, because it depends on every block before it.', zh: '最后一个区块的哈希"概括"了整段历史，因为它依赖之前的每个区块。' }),
          },
        ]}
      />
    </div>
  );
};
