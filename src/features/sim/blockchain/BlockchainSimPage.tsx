import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Blocks,
  CheckCircle2,
  Coins,
  Fingerprint,
  Hash,
  KeyRound,
  Link2,
  Loader2,
  Network,
  Pickaxe,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { verifyMessage, type Hex } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { useTranslation } from '../../../core/i18n/index.ts';
import { tx } from '../../../core/i18n/i18nService.ts';
import { useSEO } from '../../../core/seo/useSEO.ts';
import {
  COINBASE_REWARD,
  DEFAULT_DIFFICULTY,
  MAX_DIFFICULTY,
  MIN_DIFFICULTY,
  checkLedger,
  comparePeers,
  computeChain,
  difficultyPrefix,
  mineChain,
  mineRange,
  mineTxChain,
  sha256Hex,
  txBlockToInput,
  type BlockInput,
  type ComputedBlock,
  type SimTx,
  type TxBlockInput,
} from './blockchainSimService.ts';

type LessonId = 'hash' | 'block' | 'chain' | 'distributed' | 'tokens' | 'coinbase' | 'keys';

const MINE_BATCH = 15_000;

/* ----------------------------- Đào bất đồng bộ ----------------------------- */

function useMiner() {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const cancelRef = useRef(false);

  const mine = useCallback(
    (key: string, number: number, data: string, prev: string, difficulty: number): Promise<number | null> =>
      new Promise((resolve) => {
        cancelRef.current = false;
        setBusyKey(key);
        setAttempts(0);
        let start = 0;
        const step = () => {
          if (cancelRef.current) {
            setBusyKey(null);
            resolve(null);
            return;
          }
          const r = mineRange(number, data, prev, difficulty, start, MINE_BATCH);
          if (r.found) {
            setAttempts(r.nonce + 1);
            setBusyKey(null);
            resolve(r.nonce);
            return;
          }
          start = r.nonce;
          setAttempts(start);
          window.setTimeout(step, 0);
        };
        window.setTimeout(step, 0);
      }),
    [],
  );

  const cancel = useCallback(() => {
    cancelRef.current = true;
  }, []);

  return { busyKey, attempts, mine, cancel };
}

/* --------------------------------- Giao diện chung --------------------------------- */

const Explain: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 p-4 space-y-2 text-sm text-ink-800 dark:text-paper-200">
    <h2 className="font-bold text-base text-[#146EBE] dark:text-sky-300">{title}</h2>
    {children}
  </div>
);

const HashText: React.FC<{ value: string; difficulty?: number }> = ({ value, difficulty }) => {
  const n = difficulty ?? 0;
  const head = value.slice(0, n);
  const ok = n > 0 && head === difficultyPrefix(n);
  return (
    <code className="block break-all font-mono text-[11px] leading-snug">
      {n > 0 && <span className={ok ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 font-bold'}>{head}</span>}
      {value.slice(n)}
    </code>
  );
};

interface QuizItem {
  q: string;
  options: string[];
  correct: number;
  why: string;
}

const Quiz: React.FC<{ items: QuizItem[] }> = ({ items }) => {
  const [picked, setPicked] = useState<Record<number, number>>({});
  return (
    <div className="rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-4 space-y-4">
      <h3 className="font-bold text-sm">{tx({ vi: "Kiểm tra nhanh", en: "Quick check", zh: "快速测验" })}</h3>
      {items.map((it, qi) => {
        const p = picked[qi];
        return (
          <div key={qi} className="space-y-2">
            <p className="text-sm font-semibold">
              {qi + 1}. {it.q}
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {it.options.map((opt, oi) => {
                const chosen = p === oi;
                const state = p === undefined ? '' : oi === it.correct ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : chosen ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : '';
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => setPicked((s) => ({ ...s, [qi]: oi }))}
                    className={`text-left text-xs px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] ${state}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {p !== undefined && (
              <p className={`text-xs ${p === it.correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {p === it.correct ? tx({ vi: "Chính xác. ", en: "Correct. ", zh: "正确。" }) : tx({ vi: "Chưa đúng. ", en: "Not quite. ", zh: "不对。" })}
                {it.why}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* --------------------------------- Thẻ khối --------------------------------- */

interface BlockCardProps {
  block: ComputedBlock;
  difficulty: number;
  mining: boolean;
  attempts: number;
  onNonce: (nonce: number) => void;
  onData?: (data: string) => void;
  onMine: () => void;
  showPrev?: boolean;
  dataEditor?: React.ReactNode;
  compact?: boolean;
}

const BlockCard: React.FC<BlockCardProps> = ({ block, difficulty, mining, attempts, onNonce, onData, onMine, showPrev = true, dataEditor, compact }) => (
  <div
    className={`rounded-xl border-2 p-3 space-y-2 shrink-0 ${compact ? 'w-64' : 'w-72 sm:w-80'} ${
      block.valid
        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
        : 'border-red-400 bg-red-50 dark:bg-red-950/30'
    }`}
  >
    <div className="flex items-center justify-between text-xs font-bold">
      <span className="inline-flex items-center gap-1">
        <Blocks className="w-4 h-4" /> {tx({ vi: "Khối", en: "Block", zh: "区块" })} #{block.number}
      </span>
      <span className={block.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
        {block.valid ? tx({ vi: "Hợp lệ", en: "Valid", zh: "有效" }) : tx({ vi: "Không hợp lệ", en: "Invalid", zh: "无效" })}
      </span>
    </div>
    <label className="block text-[11px] font-semibold">
      Nonce
      <input
        type="number"
        min={0}
        value={block.nonce}
        onChange={(e) => onNonce(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        className="mt-0.5 w-full rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1 font-mono text-xs"
      />
    </label>
    {dataEditor ?? (
      <label className="block text-[11px] font-semibold">
        {tx({ vi: "Dữ liệu", en: "Data", zh: "数据" })}
        <textarea
          value={block.data}
          onChange={(e) => onData?.(e.target.value)}
          rows={compact ? 2 : 3}
          className="mt-0.5 w-full rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1 text-xs"
        />
      </label>
    )}
    {showPrev && (
      <div className="text-[11px]">
        <span className="font-semibold">{tx({ vi: "Hash khối trước", en: "Previous hash", zh: "前一区块哈希" })}</span>
        <HashText value={block.prev} />
      </div>
    )}
    <div className="text-[11px]">
      <span className="font-semibold">Hash</span>
      <HashText value={block.hash} difficulty={difficulty} />
    </div>
    <button
      type="button"
      onClick={onMine}
      disabled={mining}
      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5a9c] disabled:opacity-70 text-white text-xs font-bold py-1.5"
    >
      {mining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Pickaxe className="w-3.5 h-3.5" />}
      {mining
        ? `${tx({ vi: "Đang đào", en: "Mining", zh: "挖矿中" })}… ${attempts.toLocaleString('en-US')}`
        : tx({ vi: "Đào (Mine)", en: "Mine", zh: "挖矿 (Mine)" })}
    </button>
  </div>
);

/* ------------------------------ Trình sửa chuỗi khối ------------------------------ */

interface ChainEditorProps {
  id: string;
  blocks: BlockInput[];
  setBlocks: React.Dispatch<React.SetStateAction<BlockInput[]>>;
  difficulty: number;
  miner: ReturnType<typeof useMiner>;
  compact?: boolean;
}

const ChainEditor: React.FC<ChainEditorProps> = ({ id, blocks, setBlocks, difficulty, miner, compact }) => {
  const chain = useMemo(() => computeChain(blocks, difficulty), [blocks, difficulty]);
  const update = (i: number, patch: Partial<BlockInput>) =>
    setBlocks((bs) => bs.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 items-stretch">
      {chain.map((b, i) => (
        <React.Fragment key={b.number}>
          {i > 0 && <Link2 className="w-5 h-5 self-center shrink-0 text-ink-400" />}
          <BlockCard
            block={b}
            difficulty={difficulty}
            compact={compact}
            mining={miner.busyKey === `${id}-${i}`}
            attempts={miner.attempts}
            onNonce={(nonce) => update(i, { nonce })}
            onData={(data) => update(i, { data })}
            onMine={async () => {
              const nonce = await miner.mine(`${id}-${i}`, b.number, b.data, b.prev, difficulty);
              if (nonce !== null) update(i, { nonce });
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
};

const DEFAULT_CHAIN_DATA = ['', 'Lop Kinh te so', 'NTTU', 'Blockchain 101', 'VNEconomics'];

/* --------------------------------- Bài 1: Hash --------------------------------- */

const HashLesson: React.FC = () => {
  const [text, setText] = useState('VNEconomics');
  const hash = useMemo(() => sha256Hex(text), [text]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 1. Hàm băm SHA-256 là gì?", en: "Lesson 1. What is a SHA-256 hash?", zh: "第 1 课：什么是 SHA-256 哈希？" })}>
        <p>{tx({ vi: "Hàm băm biến một dữ liệu bất kỳ (một chữ, một cuốn sách) thành một \"dấu vân tay\" dài cố định 64 ký tự. Cùng dữ liệu luôn cho cùng hash; đổi dù chỉ một ký tự thì hash đổi hoàn toàn; và không thể suy ngược từ hash ra dữ liệu.", en: "A hash function turns any data (a word, a whole book) into a fixed 64-character \"fingerprint\". The same data always gives the same hash; changing even one character changes the hash completely; and you cannot work backwards from the hash to the data.", zh: "哈希函数把任意数据（一个词或一整本书）变成固定 64 个字符的\"指纹\"。相同数据总是得到相同哈希；哪怕只改一个字符，哈希也会完全改变；并且无法从哈希反推出原始数据。" })}</p>
        <p className="text-xs">{tx({ vi: "Thử: gõ tên bạn, rồi đổi một chữ hoa thành chữ thường và quan sát.", en: "Try it: type your name, then change one capital letter to lowercase and watch.", zh: "试一试：输入你的名字，然后把一个大写字母改成小写，观察变化。" })}</p>
      </Explain>
      <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-3 bg-white dark:bg-ink-950">
        <label className="block text-xs font-semibold">
          {tx({ vi: "Dữ liệu đầu vào", en: "Input data", zh: "输入数据" })}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="mt-1 w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-3 py-2 text-sm"
          />
        </label>
        <div className="text-xs">
          <span className="font-semibold">SHA-256</span>
          <HashText value={hash} />
        </div>
      </div>
      <Quiz
        items={[
          {
            q: tx({ vi: "Đổi một ký tự trong dữ liệu thì hash thay đổi thế nào?", en: "If you change one character of the data, what happens to the hash?", zh: "如果数据改动一个字符，哈希会怎样？" }),
            options: [
              tx({ vi: "Chỉ đổi một ký tự tương ứng", en: "Only one matching character changes", zh: "只改变对应的一个字符" }),
              tx({ vi: "Đổi gần như toàn bộ", en: "Almost the whole hash changes", zh: "几乎整个哈希都会改变" }),
              tx({ vi: "Không đổi", en: "It stays the same", zh: "保持不变" }),
            ],
            correct: 1,
            why: tx({ vi: "Đây là \"hiệu ứng tuyết lở\": thay đổi nhỏ ở đầu vào làm hash khác hẳn, nên không thể sửa lén dữ liệu.", en: "This is the avalanche effect: a tiny input change gives a completely different hash, so data cannot be altered quietly.", zh: "这就是\"雪崩效应\"：输入的微小变化会产生完全不同的哈希，因此无法悄悄篡改数据。" }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 2: Khối --------------------------------- */

const BlockLesson: React.FC<{ difficulty: number; miner: ReturnType<typeof useMiner> }> = ({ difficulty, miner }) => {
  const [blocks, setBlocks] = useState<BlockInput[]>(() => mineChain(['Xin chao sinh vien'], difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 2. Khối (Block) và đào (Mining)", en: "Lesson 2. Blocks and mining", zh: "第 2 课：区块与挖矿" })}>
        <p>{tx({ vi: "Một khối gồm số thứ tự, dữ liệu và một con số gọi là nonce. Hash của khối được tính từ tất cả các phần đó. Khối chỉ hợp lệ khi hash bắt đầu bằng đủ số chữ số 0 theo độ khó.", en: "A block holds a number, some data and a value called the nonce. The block hash is computed from all of them. A block is valid only when its hash starts with enough zeros for the current difficulty.", zh: "一个区块包含编号、数据以及一个叫做 nonce 的数值。区块哈希由这些内容共同计算得出。只有当哈希以足够多的 0 开头（取决于难度）时，区块才有效。" })}</p>
        <p>{tx({ vi: "Không có cách nào đoán trước nonce đúng, nên máy phải thử lần lượt từng số: đó là \"đào\" (Proof of Work). Sửa dữ liệu, khối chuyển đỏ; bấm Đào để tìm nonce mới.", en: "There is no shortcut to the right nonce, so the computer tries numbers one by one: that is mining (Proof of Work). Edit the data and the block turns red; press Mine to find a new nonce.", zh: "没有捷径可以猜到正确的 nonce，计算机只能逐个尝试：这就是\"挖矿\"（工作量证明）。修改数据后区块变红；点击挖矿寻找新的 nonce。" })}</p>
      </Explain>
      <ChainEditor id="block" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} />
      <Quiz
        items={[
          {
            q: tx({ vi: "Vì sao tăng độ khó lên 1 thì thời gian đào tăng khoảng 16 lần?", en: "Why does adding 1 to the difficulty make mining take about 16 times longer?", zh: "为什么难度加 1，挖矿时间大约增加 16 倍？" }),
            options: [
              tx({ vi: "Vì hash viết ở hệ 16, mỗi chữ số 0 thêm vào giảm xác suất trúng 16 lần", en: "Hashes are hexadecimal, so each extra zero cuts the chance of a hit by 16", zh: "哈希是十六进制，每多一个 0，命中概率降低 16 倍" }),
              tx({ vi: "Vì khối chứa nhiều dữ liệu hơn", en: "Because the block holds more data", zh: "因为区块包含更多数据" }),
              tx({ vi: "Vì mạng chậm hơn", en: "Because the network is slower", zh: "因为网络变慢" }),
            ],
            correct: 0,
            why: tx({ vi: "Mỗi ký tự hex có 16 giá trị, xác suất ký tự đó là 0 là 1/16.", en: "Each hex character has 16 possible values, so the chance it is 0 is 1/16.", zh: "每个十六进制字符有 16 种取值，为 0 的概率是 1/16。" }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 3: Chuỗi --------------------------------- */

const ChainLesson: React.FC<{ difficulty: number; miner: ReturnType<typeof useMiner> }> = ({ difficulty, miner }) => {
  const [blocks, setBlocks] = useState<BlockInput[]>(() => mineChain(DEFAULT_CHAIN_DATA, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 3. Chuỗi khối (Blockchain)", en: "Lesson 3. The blockchain", zh: "第 3 课：区块链" })}>
        <p>{tx({ vi: "Mỗi khối chứa hash của khối trước. Vì vậy sửa một khối ở giữa sẽ làm hash của nó đổi, kéo theo mọi khối phía sau đều sai. Muốn sửa lịch sử, kẻ gian phải đào lại khối đó và toàn bộ khối sau nó.", en: "Each block stores the hash of the block before it. Editing a block in the middle changes its hash, which breaks every block after it. To rewrite history an attacker must re-mine that block and every block after it.", zh: "每个区块都保存前一个区块的哈希。修改中间某个区块会改变它的哈希，导致其后的所有区块失效。想篡改历史，攻击者必须重新挖出该区块及其后的全部区块。" })}</p>
        <p className="text-xs">{tx({ vi: "Thử: sửa dữ liệu khối #2, xem các khối #2 đến #5 chuyển đỏ, rồi đào lại lần lượt từ trái sang phải.", en: "Try it: edit block #2, watch blocks #2 to #5 turn red, then re-mine them from left to right.", zh: "试一试：修改 2 号区块，观察 2 到 5 号区块变红，然后从左到右依次重新挖矿。" })}</p>
      </Explain>
      <ChainEditor id="chain" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} />
      <Quiz
        items={[
          {
            q: tx({ vi: "Sửa khối #2 trong chuỗi 5 khối thì những khối nào không còn hợp lệ?", en: "In a 5-block chain, which blocks become invalid if you edit block #2?", zh: "在 5 个区块的链中修改 2 号区块，哪些区块会失效？" }),
            options: [
              tx({ vi: "Chỉ khối #2", en: "Only block #2", zh: "只有 2 号" }),
              tx({ vi: "Khối #2 đến #5", en: "Blocks #2 to #5", zh: "2 号到 5 号" }),
              tx({ vi: "Khối #1", en: "Block #1", zh: "1 号" }),
            ],
            correct: 1,
            why: tx({ vi: "Hash khối #2 đổi nên trường \"hash khối trước\" của #3 đổi, cứ thế lan đến cuối chuỗi.", en: "Block #2 gets a new hash, so the previous-hash field of #3 changes, and so on to the end of the chain.", zh: "2 号区块的哈希改变，3 号的\"前一区块哈希\"随之改变，一直传递到链尾。" }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------------ Bài 4: Mạng phân tán ------------------------------ */

const PEERS = ['Peer A', 'Peer B', 'Peer C'];

const DistributedLesson: React.FC<{ difficulty: number; miner: ReturnType<typeof useMiner> }> = ({ difficulty, miner }) => {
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
    () => comparePeers(states.map(([bl], i) => ({ peer: PEERS[i], chain: computeChain(bl, difficulty) }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a, b, c, difficulty],
  );
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 4. Mạng phân tán: ai giữ sổ cái?", en: "Lesson 4. Distributed network: who keeps the ledger?", zh: "第 4 课：分布式网络——谁来保管账本？" })}>
        <p>{tx({ vi: "Không có máy chủ trung tâm: mỗi nút (peer) giữ một bản sao đầy đủ của chuỗi. Các nút chỉ cần so hash khối cuối là biết có khớp nhau không. Nếu một nút sửa và đào lại chuỗi của riêng mình, nó vẫn lệch với đa số và bị bỏ qua.", en: "There is no central server: every node (peer) keeps a full copy of the chain. Peers only need to compare the hash of the last block to know whether they agree. If one peer edits and re-mines its own chain, it still disagrees with the majority and is ignored.", zh: "没有中心服务器：每个节点（peer）都保存完整的链副本。节点只需比较最后一个区块的哈希即可知道是否一致。如果某个节点修改并重新挖出自己的链，它仍与多数不一致，会被忽略。" })}</p>
        <p className="text-xs">{tx({ vi: "Thử: sửa dữ liệu khối #4 của Peer B rồi đào lại cho xanh. Peer B vẫn bị đánh dấu lệch vì Peer A và C không đồng ý.", en: "Try it: edit block #4 on Peer B and re-mine until green. Peer B is still flagged because Peers A and C disagree.", zh: "试一试：修改 Peer B 的 4 号区块并重新挖矿直到变绿。Peer B 仍会被标记，因为 Peer A 和 C 不同意。" })}</p>
      </Explain>
      {states.map(([bl, setBl], i) => {
        const v = verdicts[i];
        return (
          <div key={PEERS[i]} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <Network className="w-4 h-4" /> {PEERS[i]}
              {v.agreesWithMajority ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {tx({ vi: "Khớp với đa số", en: "Agrees with the majority", zh: "与多数一致" })}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                  <XCircle className="w-3.5 h-3.5" /> {tx({ vi: "Lệch với đa số", en: "Out of sync with the majority", zh: "与多数不一致" })}
                </span>
              )}
              <code className="font-mono text-[10px] text-ink-500">{v.tipHash.slice(0, 16)}…</code>
            </div>
            <ChainEditor id={`peer${i}`} blocks={bl} setBlocks={setBl} difficulty={difficulty} miner={miner} compact />
          </div>
        );
      })}
      <Quiz
        items={[
          {
            q: tx({ vi: "Kẻ gian muốn thay lịch sử trên một mạng thật thì cần gì?", en: "What would an attacker need to rewrite history on a real network?", zh: "攻击者想在真实网络上改写历史需要什么？" }),
            options: [
              tx({ vi: "Sửa được bản sao trên máy mình", en: "Edit the copy on their own computer", zh: "修改自己电脑上的副本" }),
              tx({ vi: "Kiểm soát phần lớn sức mạnh đào của mạng (tấn công 51%)", en: "Control most of the network mining power (a 51% attack)", zh: "控制网络大部分算力（51% 攻击）" }),
              tx({ vi: "Biết mật khẩu quản trị viên", en: "Know the admin password", zh: "知道管理员密码" }),
            ],
            correct: 1,
            why: tx({ vi: "Phải đào lại nhanh hơn toàn bộ phần còn lại của mạng cộng lại, điều gần như không thể với mạng lớn.", en: "They must out-mine the rest of the network combined, which is practically impossible on a large network.", zh: "必须比网络其余部分加起来挖得更快，这在大型网络中几乎不可能。" }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------- Bài 5-6: Giao dịch và Coinbase ------------------------- */

interface TxChainEditorProps {
  id: string;
  blocks: TxBlockInput[];
  setBlocks: React.Dispatch<React.SetStateAction<TxBlockInput[]>>;
  difficulty: number;
  miner: ReturnType<typeof useMiner>;
  withCoinbase: boolean;
}

const TxChainEditor: React.FC<TxChainEditorProps> = ({ id, blocks, setBlocks, difficulty, miner, withCoinbase }) => {
  const chain = useMemo(() => computeChain(blocks.map(txBlockToInput), difficulty), [blocks, difficulty]);
  const ledger = useMemo(() => checkLedger(blocks), [blocks]);
  const patchBlock = (i: number, fn: (b: TxBlockInput) => TxBlockInput) =>
    setBlocks((bs) => bs.map((b, j) => (j === i ? fn(b) : b)));
  const patchTx = (i: number, k: number, patch: Partial<SimTx>) =>
    patchBlock(i, (b) => ({ ...b, txs: b.txs.map((t, j) => (j === k ? { ...t, ...patch } : t)) }));
  const inputCls = 'min-w-0 rounded border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-1 py-0.5 text-[11px]';

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 items-stretch">
      {chain.map((cb, i) => {
        const b = blocks[i];
        const editor = (
          <div className="space-y-1 text-[11px]">
            {withCoinbase && b.coinbase && (
              <div className="flex items-center gap-1 rounded bg-amber-100 dark:bg-amber-900/40 px-1.5 py-1">
                <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="font-semibold">Coinbase +{b.coinbase.amount} →</span>
                <input
                  value={b.coinbase.to}
                  onChange={(e) => patchBlock(i, (x) => ({ ...x, coinbase: { amount: x.coinbase?.amount ?? COINBASE_REWARD, to: e.target.value } }))}
                  className={`${inputCls} w-20`}
                />
              </div>
            )}
            {b.txs.map((t, k) => {
              const ok = ledger.funded[i]?.[k];
              return (
                <div key={k} className={`grid grid-cols-[3.5rem_1fr_auto_1fr_auto] items-center gap-1 rounded px-1 py-0.5 ${withCoinbase && !ok ? 'bg-red-200/60 dark:bg-red-900/40' : ''}`}>
                  <input type="number" value={t.amount} onChange={(e) => patchTx(i, k, { amount: Number(e.target.value) })} className={inputCls} />
                  <input value={t.from} onChange={(e) => patchTx(i, k, { from: e.target.value })} className={inputCls} />
                  <span>→</span>
                  <input value={t.to} onChange={(e) => patchTx(i, k, { to: e.target.value })} className={inputCls} />
                  <button
                    type="button"
                    aria-label={tx({ vi: "Xóa giao dịch", en: "Remove transaction", zh: "删除交易" })}
                    onClick={() => patchBlock(i, (x) => ({ ...x, txs: x.txs.filter((_, j) => j !== k) }))}
                    className="text-ink-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => patchBlock(i, (x) => ({ ...x, txs: [...x.txs, { amount: 10, from: 'An', to: 'Binh' }] }))}
              className="inline-flex items-center gap-1 text-[#146EBE] font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> {tx({ vi: "Thêm giao dịch", en: "Add transaction", zh: "添加交易" })}
            </button>
            {withCoinbase && (
              <div className="text-[10px] text-ink-600 dark:text-ink-400">
                {tx({ vi: "Số dư sau khối:", en: "Balances after block:", zh: "本区块后余额：" })}{' '}
                {Object.entries(ledger.balancesAfter[i] || {})
                  .map(([name, v]) => `${name} ${v}`)
                  .join(' · ')}
              </div>
            )}
          </div>
        );
        return (
          <React.Fragment key={cb.number}>
            {i > 0 && <Link2 className="w-5 h-5 self-center shrink-0 text-ink-400" />}
            <BlockCard
              block={cb}
              difficulty={difficulty}
              mining={miner.busyKey === `${id}-${i}`}
              attempts={miner.attempts}
              onNonce={(nonce) => patchBlock(i, (x) => ({ ...x, nonce }))}
              onMine={async () => {
                const nonce = await miner.mine(`${id}-${i}`, cb.number, cb.data, cb.prev, difficulty);
                if (nonce !== null) patchBlock(i, (x) => ({ ...x, nonce }));
              }}
              dataEditor={editor}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
};

const TOKEN_BLOCKS: Omit<TxBlockInput, 'nonce'>[] = [
  { number: 1, txs: [{ amount: 25, from: 'An', to: 'Binh' }, { amount: 4, from: 'Chi', to: 'Dung' }] },
  { number: 2, txs: [{ amount: 10, from: 'Binh', to: 'Chi' }, { amount: 7, from: 'Dung', to: 'An' }] },
  { number: 3, txs: [{ amount: 3, from: 'Chi', to: 'An' }] },
];

const COINBASE_BLOCKS: Omit<TxBlockInput, 'nonce'>[] = [
  { number: 1, coinbase: { amount: COINBASE_REWARD, to: 'An' }, txs: [] },
  { number: 2, coinbase: { amount: COINBASE_REWARD, to: 'An' }, txs: [{ amount: 40, from: 'An', to: 'Binh' }, { amount: 20, from: 'An', to: 'Chi' }] },
  { number: 3, coinbase: { amount: COINBASE_REWARD, to: 'Binh' }, txs: [{ amount: 15, from: 'Binh', to: 'Dung' }, { amount: 30, from: 'Chi', to: 'Dung' }] },
];

const TokensLesson: React.FC<{ difficulty: number; miner: ReturnType<typeof useMiner> }> = ({ difficulty, miner }) => {
  const [blocks, setBlocks] = useState<TxBlockInput[]>(() => mineTxChain(TOKEN_BLOCKS, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 5. Giao dịch (Token)", en: "Lesson 5. Transactions (tokens)", zh: "第 5 课：交易（代币）" })}>
        <p>{tx({ vi: "Trong tiền mã hóa, dữ liệu của khối chính là danh sách giao dịch: ai chuyển bao nhiêu cho ai. Vì nằm trong chuỗi khối, sửa một giao dịch cũ (ví dụ đổi 25 thành 250) sẽ làm hỏng khối đó và mọi khối sau.", en: "In a cryptocurrency the block data is a list of transactions: who sent how much to whom. Because they sit inside the chain, changing an old transaction (say 25 to 250) breaks that block and every block after it.", zh: "在加密货币中，区块数据就是交易列表：谁给谁转了多少。由于交易位于链中，修改一笔旧交易（比如把 25 改成 250）会破坏该区块及其后的所有区块。" })}</p>
        <p className="text-xs">{tx({ vi: "Câu hỏi để suy nghĩ: ở bài này An lấy tiền ở đâu ra để chuyển cho Binh? Bài 6 sẽ trả lời.", en: "Something to think about: where did An get the money to pay Binh? Lesson 6 answers that.", zh: "思考题：An 转给 Binh 的钱是从哪里来的？第 6 课会给出答案。" })}</p>
      </Explain>
      <TxChainEditor id="tokens" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} withCoinbase={false} />
    </div>
  );
};

const CoinbaseLesson: React.FC<{ difficulty: number; miner: ReturnType<typeof useMiner> }> = ({ difficulty, miner }) => {
  const [blocks, setBlocks] = useState<TxBlockInput[]>(() => mineTxChain(COINBASE_BLOCKS, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 6. Coinbase: tiền mới sinh ra từ đâu?", en: "Lesson 6. Coinbase: where does new money come from?", zh: "第 6 课：Coinbase——新币从哪里来？" })}>
        <p>{tx({ vi: "Mỗi khối có một giao dịch đặc biệt gọi là coinbase: thưởng cho người đào được khối (ở đây 100). Đây là cách duy nhất tiền mới xuất hiện. Mọi giao dịch khác phải có đủ số dư, tính lại từ đầu chuỗi.", en: "Each block has a special transaction called the coinbase: the reward for the miner who found the block (100 here). It is the only way new money appears. Every other transaction must be covered by a balance computed from the start of the chain.", zh: "每个区块都有一笔特殊交易叫 coinbase：奖励给挖出该区块的矿工（这里是 100）。这是新币产生的唯一方式。其他每笔交易都必须有足够余额，余额从链的开头开始计算。" })}</p>
        <p className="text-xs">{tx({ vi: "Thử: ở khối #3, Chi chuyển 30 cho Dung nhưng Chi chỉ có 20, nên giao dịch bị tô đỏ. Sửa số tiền thành 20 rồi đào lại khối.", en: "Try it: in block #3 Chi sends 30 to Dung but only has 20, so the transaction is shown in red. Change the amount to 20 and re-mine the block.", zh: "试一试：在 3 号区块中 Chi 向 Dung 转 30，但 Chi 只有 20，所以该交易显示为红色。把金额改为 20 后重新挖矿。" })}</p>
      </Explain>
      <TxChainEditor id="coinbase" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} withCoinbase />
      <Quiz
        items={[
          {
            q: tx({ vi: "Trong Bitcoin, phần thưởng coinbase dùng để làm gì?", en: "In Bitcoin, what is the coinbase reward for?", zh: "在比特币中，coinbase 奖励的作用是什么？" }),
            options: [
              tx({ vi: "Phát hành tiền mới và trả công cho thợ đào bảo vệ mạng", en: "Issue new coins and pay miners for securing the network", zh: "发行新币并奖励维护网络安全的矿工" }),
              tx({ vi: "Hoàn phí cho người gửi", en: "Refund the sender fees", zh: "退还发送者手续费" }),
              tx({ vi: "Trả lãi cho người giữ coin", en: "Pay interest to coin holders", zh: "向持币者支付利息" }),
            ],
            correct: 0,
            why: tx({ vi: "Phần thưởng giảm một nửa khoảng 4 năm một lần (halving), nên tổng cung Bitcoin có giới hạn 21 triệu.", en: "The reward halves roughly every four years, which caps the total Bitcoin supply at 21 million.", zh: "奖励大约每四年减半一次，因此比特币总量上限为 2100 万枚。" }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------------ Bài 7: Khóa và chữ ký ------------------------------ */

const KeysLesson: React.FC = () => {
  const [privateKey, setPrivateKey] = useState<Hex>(() => generatePrivateKey());
  const account = useMemo(() => privateKeyToAccount(privateKey), [privateKey]);
  const [message, setMessage] = useState('25:me->Binh');
  const [signature, setSignature] = useState<Hex | ''>('');
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyAddr, setVerifyAddr] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  const sign = async () => {
    setBusy(true);
    try {
      const sig = await account.signMessage({ message });
      setSignature(sig);
      setVerifyMsg(message);
      setVerifyAddr(account.address);
      setResult(null);
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!signature) return;
    try {
      const ok = await verifyMessage({ address: verifyAddr as Hex, message: verifyMsg, signature });
      setResult(ok);
    } catch {
      setResult(false);
    }
  };

  const fieldCls = 'mt-1 w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-3 py-2 text-xs font-mono';

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: "Bài 7. Khóa công khai và chữ ký số", en: "Lesson 7. Public keys and digital signatures", zh: "第 7 课：公钥与数字签名" })}>
        <p>{tx({ vi: "Làm sao biết đúng là An ra lệnh chuyển tiền? Mỗi người có một khóa bí mật (giữ kín) và một địa chỉ công khai suy ra từ nó. Dùng khóa bí mật để ký giao dịch; ai cũng kiểm tra được chữ ký bằng địa chỉ công khai mà không cần biết khóa bí mật.", en: "How do we know An really ordered the payment? Everyone has a private key (kept secret) and a public address derived from it. The private key signs the transaction; anyone can check the signature against the public address without learning the private key.", zh: "怎么知道确实是 An 下达了转账指令？每个人都有一把私钥（保密）以及由它推导出的公开地址。用私钥对交易签名；任何人都可以用公开地址验证签名，而无需知道私钥。" })}</p>
        <p className="text-xs">{tx({ vi: "Đây là cùng loại khóa secp256k1 mà Ethereum và Bitcoin dùng. Khóa ở đây chỉ để học, sinh ngẫu nhiên trên trình duyệt, không gửi đi đâu và không chứa tiền thật.", en: "These are the same secp256k1 keys Ethereum and Bitcoin use. The key here is for learning only: generated in your browser, never sent anywhere, holding no real funds.", zh: "这与以太坊和比特币使用的是同一种 secp256k1 密钥。此处密钥仅供学习，在浏览器中随机生成，不会发送到任何地方，也不含真实资金。" })}</p>
      </Explain>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-3 bg-white dark:bg-ink-950">
          <h3 className="font-bold text-sm inline-flex items-center gap-1.5">
            <KeyRound className="w-4 h-4" /> {tx({ vi: "1. Cặp khóa của bạn", en: "1. Your key pair", zh: "1. 你的密钥对" })}
          </h3>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: "Khóa bí mật (không bao giờ chia sẻ)", en: "Private key (never share it)", zh: "私钥（切勿分享）" })}
            <code className={`${fieldCls} block break-all text-red-700 dark:text-red-400`}>{privateKey}</code>
          </label>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: "Địa chỉ công khai", en: "Public address", zh: "公开地址" })}
            <code className={`${fieldCls} block break-all text-emerald-700 dark:text-emerald-400`}>{account.address}</code>
          </label>
          <button
            type="button"
            onClick={() => {
              setPrivateKey(generatePrivateKey());
              setSignature('');
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#146EBE]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: "Tạo cặp khóa mới", en: "New key pair", zh: "生成新密钥对" })}
          </button>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: "Nội dung cần ký (giao dịch)", en: "Message to sign (a transaction)", zh: "待签名内容（交易）" })}
            <input value={message} onChange={(e) => setMessage(e.target.value)} className={fieldCls} />
          </label>
          <button
            type="button"
            onClick={sign}
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5a9c] text-white text-xs font-bold py-2"
          >
            <Fingerprint className="w-4 h-4" /> {tx({ vi: "Ký bằng khóa bí mật", en: "Sign with private key", zh: "用私钥签名" })}
          </button>
          {signature && (
            <div className="text-[11px]">
              <span className="font-semibold">{tx({ vi: "Chữ ký", en: "Signature", zh: "签名" })}</span>
              <code className="block break-all font-mono">{signature}</code>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-3 bg-white dark:bg-ink-950">
          <h3 className="font-bold text-sm inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {tx({ vi: "2. Người khác kiểm tra", en: "2. Someone else verifies", zh: "2. 他人验证" })}
          </h3>
          {!signature ? (
            <p className="text-xs text-ink-500">{tx({ vi: "Hãy ký một nội dung ở bên trái trước.", en: "Sign a message on the left first.", zh: "请先在左侧签署一条内容。" })}</p>
          ) : (
            <>
              <label className="block text-[11px] font-semibold">
                {tx({ vi: "Nội dung nhận được", en: "Message received", zh: "收到的内容" })}
                <input value={verifyMsg} onChange={(e) => { setVerifyMsg(e.target.value); setResult(null); }} className={fieldCls} />
              </label>
              <label className="block text-[11px] font-semibold">
                {tx({ vi: "Địa chỉ người gửi", en: "Sender address", zh: "发送者地址" })}
                <input value={verifyAddr} onChange={(e) => { setVerifyAddr(e.target.value); setResult(null); }} className={fieldCls} />
              </label>
              <button
                type="button"
                onClick={verify}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2"
              >
                {tx({ vi: "Kiểm tra chữ ký", en: "Verify signature", zh: "验证签名" })}
              </button>
              {result !== null && (
                <p className={`text-xs font-bold inline-flex items-center gap-1 ${result ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                  {result ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {result
                    ? tx({ vi: "Chữ ký hợp lệ: đúng người gửi, nội dung nguyên vẹn.", en: "Valid signature: right sender, untouched message.", zh: "签名有效：发送者正确，内容未被篡改。" })
                    : tx({ vi: "Chữ ký không hợp lệ: nội dung đã bị sửa hoặc sai người gửi.", en: "Invalid signature: the message was changed or the sender is wrong.", zh: "签名无效：内容已被修改或发送者不符。" })}
                </p>
              )}
              <p className="text-[11px] text-ink-500">{tx({ vi: "Thử đổi 25 thành 250 trong nội dung nhận được rồi kiểm tra lại.", en: "Try changing 25 to 250 in the received message and verify again.", zh: "试着把收到内容中的 25 改成 250，再验证一次。" })}</p>
            </>
          )}
        </div>
      </div>

      <Quiz
        items={[
          {
            q: tx({ vi: "Để kiểm tra chữ ký của An, người khác cần gì?", en: "What does someone need to verify An's signature?", zh: "他人验证 An 的签名需要什么？" }),
            options: [
              tx({ vi: "Khóa bí mật của An", en: "An's private key", zh: "An 的私钥" }),
              tx({ vi: "Nội dung, chữ ký và địa chỉ công khai của An", en: "The message, the signature and An's public address", zh: "内容、签名以及 An 的公开地址" }),
              tx({ vi: "Xin phép ngân hàng", en: "Permission from a bank", zh: "银行的许可" }),
            ],
            correct: 1,
            why: tx({ vi: "Khóa bí mật không bao giờ rời khỏi chủ sở hữu; mất khóa bí mật là mất tài sản.", en: "The private key never leaves its owner; lose the private key and you lose the funds.", zh: "私钥永远不离开持有者；丢失私钥就等于丢失资产。" }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Trang chính --------------------------------- */

export const BlockchainSimPage: React.FC = () => {
  useTranslation();
  const [lesson, setLesson] = useState<LessonId>('hash');
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [resetKey, setResetKey] = useState(0);
  const miner = useMiner();

  useSEO({
    title: tx({ vi: "Mô phỏng Blockchain trực quan cho sinh viên: Hash, Khối, Đào, Chữ ký số | VNEconomics", en: "Interactive Blockchain Simulator for Students: Hash, Blocks, Mining, Signatures | VNEconomics", zh: "面向学生的交互式区块链模拟器：哈希、区块、挖矿与数字签名 | VNEconomics" }),
    description: tx({ vi: "7 bài thực hành trên trình duyệt giúp sinh viên hiểu blockchain vận hành thế nào: hàm băm SHA-256, khối và đào Proof of Work, chuỗi khối chống sửa, mạng phân tán, giao dịch, coinbase và chữ ký số.", en: "Seven hands-on browser lessons that show students how a blockchain works: SHA-256 hashing, blocks and Proof of Work mining, tamper-evident chains, distributed peers, transactions, coinbase and digital signatures.", zh: "7 个浏览器内动手实验，帮助学生理解区块链如何运作：SHA-256 哈希、区块与工作量证明挖矿、防篡改链、分布式节点、交易、coinbase 与数字签名。" }),
    canonicalPath: '/mo-phong/blockchain/',
  });

  const lessons: { id: LessonId; icon: React.ReactNode; label: string }[] = [
    { id: 'hash', icon: <Hash className="w-4 h-4" />, label: tx({ vi: "1. Hàm băm", en: "1. Hash", zh: "1. 哈希" }) },
    { id: 'block', icon: <Blocks className="w-4 h-4" />, label: tx({ vi: "2. Khối và đào", en: "2. Block and mining", zh: "2. 区块与挖矿" }) },
    { id: 'chain', icon: <Link2 className="w-4 h-4" />, label: tx({ vi: "3. Chuỗi khối", en: "3. Blockchain", zh: "3. 区块链" }) },
    { id: 'distributed', icon: <Network className="w-4 h-4" />, label: tx({ vi: "4. Mạng phân tán", en: "4. Distributed", zh: "4. 分布式网络" }) },
    { id: 'tokens', icon: <Coins className="w-4 h-4" />, label: tx({ vi: "5. Giao dịch", en: "5. Transactions", zh: "5. 交易" }) },
    { id: 'coinbase', icon: <Pickaxe className="w-4 h-4" />, label: tx({ vi: "6. Coinbase", en: "6. Coinbase", zh: "6. Coinbase" }) },
    { id: 'keys', icon: <KeyRound className="w-4 h-4" />, label: tx({ vi: "7. Chữ ký số", en: "7. Signatures", zh: "7. 数字签名" }) },
  ];

  const lessonProps = { difficulty, miner };
  const body = (() => {
    switch (lesson) {
      case 'hash':
        return <HashLesson />;
      case 'block':
        return <BlockLesson {...lessonProps} />;
      case 'chain':
        return <ChainLesson {...lessonProps} />;
      case 'distributed':
        return <DistributedLesson {...lessonProps} />;
      case 'tokens':
        return <TokensLesson {...lessonProps} />;
      case 'coinbase':
        return <CoinbaseLesson {...lessonProps} />;
      case 'keys':
        return <KeysLesson />;
    }
  })();

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#123A5E] to-[#146EBE] text-white p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/learn-and-earn/"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
          </Link>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
            {tx({ vi: "Chạy hoàn toàn trên trình duyệt, không cần ví", en: "Runs entirely in your browser, no wallet needed", zh: "完全在浏览器中运行，无需钱包" })}
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold">
          {tx({ vi: "Mô phỏng Blockchain: blockchain vận hành thế nào?", en: "Blockchain Simulator: how does a blockchain work?", zh: "区块链模拟器：区块链是如何运作的？" })}
        </h1>
        <p className="text-xs sm:text-sm text-sky-100/90 max-w-3xl">
          {tx({ vi: "Đi qua 7 bài theo thứ tự, mỗi bài tự tay sửa dữ liệu, đào khối và quan sát chuỗi phản ứng. Khối xanh là hợp lệ, khối đỏ là đã bị sửa hoặc chưa được đào.", en: "Work through 7 lessons in order. In each one you edit data, mine blocks and watch how the chain reacts. Green blocks are valid; red blocks were edited or not yet mined.", zh: "按顺序完成 7 个课程。在每一课中亲手修改数据、挖矿并观察链的反应。绿色区块有效，红色区块表示已被修改或尚未挖出。" })}
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        {lessons.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => {
              miner.cancel();
              setLesson(l.id);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              lesson === l.id
                ? 'border-[#146EBE] bg-[#146EBE] text-white'
                : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
            }`}
          >
            {l.icon} {l.label}
          </button>
        ))}
      </div>

      {lesson !== 'hash' && lesson !== 'keys' && (
        <div className="flex flex-wrap items-center gap-3 text-xs rounded-xl border border-paper-300 dark:border-ink-700 px-4 py-2.5">
          <span className="font-semibold">{tx({ vi: "Độ khó (số chữ số 0 đầu hash):", en: "Difficulty (leading zeros in the hash):", zh: "难度（哈希开头 0 的个数）：" })}</span>
          {Array.from({ length: MAX_DIFFICULTY - MIN_DIFFICULTY + 1 }, (_, i) => MIN_DIFFICULTY + i).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                miner.cancel();
                setDifficulty(d);
              }}
              className={`w-8 h-8 rounded-lg border font-bold ${difficulty === d ? 'border-[#146EBE] bg-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700'}`}
            >
              {d}
            </button>
          ))}
          <span className="text-ink-500">
            {tx({ vi: "Đổi độ khó thì các khối cũ có thể chuyển đỏ: hãy đào lại. Độ khó 5 có thể mất vài giây mỗi khối.", en: "Changing the difficulty can turn existing blocks red: mine them again. Difficulty 5 can take several seconds per block.", zh: "更改难度后旧区块可能变红：请重新挖矿。难度 5 每个区块可能需要几秒钟。" })}
          </span>
          <button
            type="button"
            onClick={() => {
              miner.cancel();
              setResetKey((k) => k + 1);
            }}
            className="ml-auto inline-flex items-center gap-1 font-semibold text-[#146EBE]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: "Làm lại bài này", en: "Reset this lesson", zh: "重置本课" })}
          </button>
        </div>
      )}

      <div key={`${lesson}-${resetKey}`}>{body}</div>

      <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3">
        {tx({ vi: "Cách trình bày dựa trên Blockchain Demo của Anders Brownworth (mã nguồn mở, giấy phép MIT), viết lại bằng tiếng Việt cho sinh viên VNEconomics. Mô phỏng đã lược bớt so với Bitcoin thật (không có Merkle tree, phí giao dịch, mempool).", en: "Presentation based on Anders Brownworth's Blockchain Demo (open source, MIT License), rebuilt for VNEconomics students. The simulation is simplified compared with real Bitcoin (no Merkle tree, fees or mempool).", zh: "展示方式参考 Anders Brownworth 的 Blockchain Demo（开源，MIT 许可证），为 VNEconomics 学生重新开发。本模拟相比真实比特币做了简化（没有 Merkle 树、手续费或交易池）。" })}{' '}
        <a href="https://github.com/anders94/blockchain-demo" target="_blank" rel="noopener noreferrer" className="underline">
          github.com/anders94/blockchain-demo
        </a>
      </p>
    </div>
  );
};

export default BlockchainSimPage;
