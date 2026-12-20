/**
 * Phần 2. Tiền mã hóa: Giao dịch, Coinbase, Chữ ký số, Cây Merkle.
 */
import React, { useMemo, useState } from 'react';
import { CheckCircle2, Coins, Fingerprint, KeyRound, Link2, Minus, Plus, RotateCcw, ShieldAlert, Trash2, XCircle } from 'lucide-react';
import { verifyMessage, type Hex } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  COINBASE_REWARD,
  buildMerkleTree,
  checkLedger,
  computeChain,
  merklePath,
  merkleProof,
  mineTxChain,
  sha256Hex,
  txBlockToInput,
  verifyMerkleProof,
  type SimTx,
  type TxBlockInput,
} from './blockchainSimService.ts';
import { BlockCard, Explain, Panel, Quiz, Stat, TryIt, btnGhost, btnPrimary, fmtNum, inputCls, type Miner } from './blockchainUi.tsx';
import type { LessonProps } from './lessonsFoundation.tsx';

/* ------------------------- Trình sửa chuỗi giao dịch ------------------------- */

interface TxChainEditorProps {
  id: string;
  blocks: TxBlockInput[];
  setBlocks: React.Dispatch<React.SetStateAction<TxBlockInput[]>>;
  difficulty: number;
  miner: Miner;
  withCoinbase: boolean;
}

const TxChainEditor: React.FC<TxChainEditorProps> = ({ id, blocks, setBlocks, difficulty, miner, withCoinbase }) => {
  const chain = useMemo(() => computeChain(blocks.map(txBlockToInput), difficulty), [blocks, difficulty]);
  const ledger = useMemo(() => checkLedger(blocks), [blocks]);
  const patchBlock = (i: number, fn: (b: TxBlockInput) => TxBlockInput) => setBlocks((bs) => bs.map((b, j) => (j === i ? fn(b) : b)));
  const patchTx = (i: number, k: number, patch: Partial<SimTx>) => patchBlock(i, (b) => ({ ...b, txs: b.txs.map((t, j) => (j === k ? { ...t, ...patch } : t)) }));
  const cell = `min-w-0 ${inputCls} px-1 py-0.5 text-[11px]`;

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 items-stretch snap-x">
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
                  className={`${cell} w-20`}
                />
              </div>
            )}
            {b.txs.map((t, k) => {
              const ok = ledger.funded[i]?.[k];
              return (
                <div key={k} className={`grid grid-cols-[3.5rem_1fr_auto_1fr_auto] items-center gap-1 rounded px-1 py-0.5 ${withCoinbase && !ok ? 'bg-red-200/60 dark:bg-red-900/40' : ''}`}>
                  <input type="number" aria-label={tx({ vi: 'Số tiền', en: 'Amount', zh: '金额' })} value={t.amount} onChange={(e) => patchTx(i, k, { amount: Number(e.target.value) })} className={cell} />
                  <input aria-label={tx({ vi: 'Người gửi', en: 'Sender', zh: '发送方' })} value={t.from} onChange={(e) => patchTx(i, k, { from: e.target.value })} className={cell} />
                  <span>→</span>
                  <input aria-label={tx({ vi: 'Người nhận', en: 'Receiver', zh: '接收方' })} value={t.to} onChange={(e) => patchTx(i, k, { to: e.target.value })} className={cell} />
                  <button
                    type="button"
                    aria-label={tx({ vi: 'Xóa giao dịch', en: 'Remove transaction', zh: '删除交易' })}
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
              <Plus className="w-3.5 h-3.5" /> {tx({ vi: 'Thêm giao dịch', en: 'Add transaction', zh: '添加交易' })}
            </button>
            {withCoinbase && (
              <div className="text-[10px] text-ink-600 dark:text-ink-400">
                {tx({ vi: 'Số dư sau khối:', en: 'Balances after block:', zh: '本区块后余额：' })}{' '}
                {Object.entries(ledger.balancesAfter[i] || {})
                  .map(([name, v]) => `${name} ${v}`)
                  .join(' · ')}
              </div>
            )}
          </div>
        );
        return (
          <React.Fragment key={cb.number}>
            {i > 0 && <Link2 className={`w-5 h-5 self-center shrink-0 ${chain[i - 1].valid && cb.valid ? 'text-emerald-500' : 'text-red-400'}`} />}
            <div className="snap-start">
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
            </div>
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

/* --------------------------------- Bài 5: Giao dịch --------------------------------- */

export const TokensLesson: React.FC<LessonProps> = ({ difficulty, miner, done, onPass }) => {
  const [blocks, setBlocks] = useState<TxBlockInput[]>(() => mineTxChain(TOKEN_BLOCKS, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 5. Giao dịch (Token)', en: 'Lesson 5. Transactions (tokens)', zh: '第 5 课：交易（代币）' })}>
        <p>{tx({ vi: 'Trong tiền mã hóa, dữ liệu của khối chính là danh sách giao dịch: ai chuyển bao nhiêu cho ai. Vì nằm trong chuỗi khối, sửa một giao dịch cũ (ví dụ đổi 25 thành 250) sẽ làm hỏng khối đó và mọi khối sau.', en: 'In a cryptocurrency the block data is a list of transactions: who sent how much to whom. Because they sit inside the chain, changing an old transaction (say 25 to 250) breaks that block and every block after it.', zh: '在加密货币中，区块数据就是交易列表：谁给谁转了多少。由于交易位于链中，修改一笔旧交易（比如把 25 改成 250）会破坏该区块及其后的所有区块。' })}</p>
        <p>{tx({ vi: 'Mỗi khối Bitcoin thật chứa khoảng 3.000 đến 5.000 giao dịch.', en: 'A real Bitcoin block holds roughly 3,000 to 5,000 transactions.', zh: '真实的比特币区块约包含 3,000 到 5,000 笔交易。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Đổi số tiền 25 ở khối #1 thành 250 và xem chuỗi phản ứng. Câu hỏi để suy nghĩ: An lấy tiền ở đâu ra để chuyển cho Binh? Bài 6 sẽ trả lời.', en: 'Change the 25 in block #1 to 250 and watch the chain react. Something to think about: where did An get the money to pay Binh? Lesson 6 answers that.', zh: '把 1 号区块中的 25 改成 250，观察链的反应。思考题：An 转给 Binh 的钱从哪里来？第 6 课会回答。' })}</TryIt>
      <TxChainEditor id="tokens" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} withCoinbase={false} />
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Ngân hàng giữ sổ cái trong máy chủ riêng. Blockchain giữ sổ cái ở đâu?', en: 'A bank keeps its ledger on its own servers. Where does a blockchain keep its ledger?', zh: '银行把账本保存在自己的服务器上。区块链把账本保存在哪里？' }),
            options: [
              tx({ vi: 'Trong máy chủ của một công ty', en: 'On one company’s server', zh: '在某家公司的服务器上' }),
              tx({ vi: 'Mỗi nút trong mạng giữ một bản sao giống nhau', en: 'Every node in the network keeps an identical copy', zh: '网络中每个节点都保存一份相同的副本' }),
              tx({ vi: 'Trong ví của người dùng', en: 'Inside users’ wallets', zh: '在用户的钱包里' }),
            ],
            correct: 1,
            why: tx({ vi: 'Ví chỉ giữ khóa; số dư nằm trên sổ cái chung mà mọi nút cùng lưu.', en: 'A wallet only holds keys; balances live on the shared ledger that every node stores.', zh: '钱包只保存密钥；余额记录在所有节点共同保存的账本上。' }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 6: Coinbase --------------------------------- */

export const CoinbaseLesson: React.FC<LessonProps> = ({ difficulty, miner, done, onPass }) => {
  const [blocks, setBlocks] = useState<TxBlockInput[]>(() => mineTxChain(COINBASE_BLOCKS, difficulty));
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 6. Coinbase: tiền mới sinh ra từ đâu?', en: 'Lesson 6. Coinbase: where does new money come from?', zh: '第 6 课：Coinbase——新币从哪里来？' })}>
        <p>{tx({ vi: 'Mỗi khối có một giao dịch đặc biệt gọi là coinbase: thưởng cho người đào được khối (ở đây 100). Đây là cách duy nhất tiền mới xuất hiện. Mọi giao dịch khác phải có đủ số dư, tính lại từ đầu chuỗi.', en: 'Each block has a special transaction called the coinbase: the reward for the miner who found the block (100 here). It is the only way new money appears. Every other transaction must be covered by a balance computed from the start of the chain.', zh: '每个区块都有一笔特殊交易叫 coinbase：奖励给挖出该区块的矿工（这里是 100）。这是新币产生的唯一方式。其他每笔交易都必须有足够余额，余额从链的开头开始计算。' })}</p>
        <p>{tx({ vi: 'Trong Bitcoin, phần thưởng hiện là 3,125 BTC mỗi khối cộng phí giao dịch. Bài 11 giải thích vì sao con số này giảm dần.', en: 'In Bitcoin the reward is currently 3.125 BTC per block plus transaction fees. Lesson 11 explains why it keeps shrinking.', zh: '比特币目前每个区块奖励 3.125 BTC 加上交易手续费。第 11 课解释它为何不断减少。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Ở khối #3, Chi chuyển 30 cho Dung nhưng Chi chỉ có 20, nên giao dịch bị tô đỏ. Sửa số tiền thành 20 rồi đào lại khối.', en: 'In block #3 Chi sends 30 to Dung but only has 20, so the transaction is shown in red. Change the amount to 20 and re-mine the block.', zh: '在 3 号区块中 Chi 向 Dung 转 30，但 Chi 只有 20，所以该交易显示为红色。把金额改为 20 后重新挖矿。' })}</TryIt>
      <TxChainEditor id="coinbase" blocks={blocks} setBlocks={setBlocks} difficulty={difficulty} miner={miner} withCoinbase />
      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Trong Bitcoin, phần thưởng coinbase dùng để làm gì?', en: 'In Bitcoin, what is the coinbase reward for?', zh: '在比特币中，coinbase 奖励的作用是什么？' }),
            options: [
              tx({ vi: 'Phát hành tiền mới và trả công cho thợ đào bảo vệ mạng', en: 'Issue new coins and pay miners for securing the network', zh: '发行新币并奖励维护网络安全的矿工' }),
              tx({ vi: 'Hoàn phí cho người gửi', en: 'Refund the sender fees', zh: '退还发送者手续费' }),
              tx({ vi: 'Trả lãi cho người giữ coin', en: 'Pay interest to coin holders', zh: '向持币者支付利息' }),
            ],
            correct: 0,
            why: tx({ vi: 'Phần thưởng giảm một nửa khoảng 4 năm một lần (halving), nên tổng cung Bitcoin có giới hạn 21 triệu.', en: 'The reward halves roughly every four years, which caps the total Bitcoin supply at 21 million.', zh: '奖励大约每四年减半一次，因此比特币总量上限为 2100 万枚。' }),
          },
          {
            q: tx({ vi: 'Chi có 20 mà chuyển 30. Mạng xử lý thế nào?', en: 'Chi has 20 but sends 30. What does the network do?', zh: 'Chi 只有 20 却转出 30，网络会怎么处理？' }),
            options: [
              tx({ vi: 'Cho nợ 10', en: 'Lets Chi owe 10', zh: '允许 Chi 欠 10' }),
              tx({ vi: 'Từ chối giao dịch vì không đủ số dư', en: 'Rejects it for insufficient balance', zh: '因余额不足拒绝该交易' }),
              tx({ vi: 'Tự động giảm còn 20', en: 'Automatically lowers it to 20', zh: '自动减为 20' }),
            ],
            correct: 1,
            why: tx({ vi: 'Mọi nút tự kiểm tra số dư từ lịch sử, nên không ai tiêu được tiền mình không có, cũng không tiêu được hai lần (double spending).', en: 'Every node checks balances from the history, so nobody can spend money they do not have, or spend it twice (double spending).', zh: '每个节点都根据历史核对余额，因此没人能花自己没有的钱，也不能重复花费（双花）。' }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------------ Bài 7: Khóa và chữ ký ------------------------------ */

export const KeysLesson: React.FC<LessonProps> = ({ done, onPass }) => {
  const [privateKey, setPrivateKey] = useState<Hex>(() => generatePrivateKey());
  const account = useMemo(() => privateKeyToAccount(privateKey), [privateKey]);
  const [thiefKey] = useState<Hex>(() => generatePrivateKey());
  const thief = useMemo(() => privateKeyToAccount(thiefKey), [thiefKey]);
  const [message, setMessage] = useState('25: me -> Binh');
  const [signature, setSignature] = useState<Hex | ''>('');
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyAddr, setVerifyAddr] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  const signWith = async (who: 'me' | 'thief') => {
    setBusy(true);
    try {
      const acc = who === 'me' ? account : thief;
      const sig = await acc.signMessage({ message });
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
      setResult(await verifyMessage({ address: verifyAddr as Hex, message: verifyMsg, signature }));
    } catch {
      setResult(false);
    }
  };

  const fieldCls = 'mt-1 w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 px-3 py-2 text-xs font-mono';

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 7. Khóa công khai và chữ ký số', en: 'Lesson 7. Public keys and digital signatures', zh: '第 7 课：公钥与数字签名' })}>
        <p>{tx({ vi: 'Làm sao biết đúng là An ra lệnh chuyển tiền? Mỗi người có một khóa bí mật (giữ kín) và một địa chỉ công khai suy ra từ nó. Dùng khóa bí mật để ký giao dịch; ai cũng kiểm tra được chữ ký bằng địa chỉ công khai mà không cần biết khóa bí mật.', en: 'How do we know An really ordered the payment? Everyone has a private key (kept secret) and a public address derived from it. The private key signs the transaction; anyone can check the signature against the public address without learning the private key.', zh: '怎么知道确实是 An 下达了转账指令？每个人都有一把私钥（保密）以及由它推导出的公开地址。用私钥对交易签名；任何人都可以用公开地址验证签名，而无需知道私钥。' })}</p>
        <p className="text-xs">{tx({ vi: 'Đây là cùng loại khóa secp256k1 mà Ethereum và Bitcoin dùng. Khóa ở đây chỉ để học, sinh ngẫu nhiên trên trình duyệt, không gửi đi đâu và không chứa tiền thật. Đừng bao giờ dán khóa bí mật thật vào bất kỳ trang web nào.', en: 'These are the same secp256k1 keys Ethereum and Bitcoin use. The key here is for learning only: generated in your browser, never sent anywhere, holding no real funds. Never paste a real private key into any website.', zh: '这与以太坊和比特币使用的是同一种 secp256k1 密钥。此处密钥仅供学习，在浏览器中随机生成，不会发送到任何地方，也不含真实资金。切勿把真实私钥粘贴到任何网站。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Ký rồi kiểm tra: hợp lệ. Sau đó đổi 25 thành 250 ở ô "Nội dung nhận được" và kiểm tra lại. Cuối cùng bấm "Kẻ gian ký thay" để thấy chữ ký giả bị lộ.', en: 'Sign, then verify: valid. Then change 25 to 250 in "Message received" and verify again. Finally press "Thief signs instead" to see a forged signature get caught.', zh: '先签名再验证：有效。然后把"收到的内容"中的 25 改为 250 再验证。最后点击"盗贼代签"，看伪造签名如何被识破。' })}</TryIt>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><KeyRound className="w-4 h-4" /> {tx({ vi: '1. Cặp khóa của bạn', en: '1. Your key pair', zh: '1. 你的密钥对' })}</>}>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: 'Khóa bí mật (không bao giờ chia sẻ)', en: 'Private key (never share it)', zh: '私钥（切勿分享）' })}
            <code className={`${fieldCls} block break-all text-red-700 dark:text-red-400`}>{privateKey}</code>
          </label>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: 'Địa chỉ công khai', en: 'Public address', zh: '公开地址' })}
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
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Tạo cặp khóa mới', en: 'New key pair', zh: '生成新密钥对' })}
          </button>
          <label className="block text-[11px] font-semibold">
            {tx({ vi: 'Nội dung cần ký (giao dịch)', en: 'Message to sign (a transaction)', zh: '待签名内容（交易）' })}
            <input value={message} onChange={(e) => setMessage(e.target.value)} className={fieldCls} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => signWith('me')} disabled={busy} className={btnPrimary}>
              <Fingerprint className="w-4 h-4" /> {tx({ vi: 'Ký bằng khóa của bạn', en: 'Sign with your key', zh: '用你的私钥签名' })}
            </button>
            <button type="button" onClick={() => signWith('thief')} disabled={busy} className={`${btnGhost} text-red-700 dark:text-red-400`}>
              <ShieldAlert className="w-4 h-4" /> {tx({ vi: 'Kẻ gian ký thay', en: 'Thief signs instead', zh: '盗贼代签' })}
            </button>
          </div>
          {signature && (
            <div className="text-[11px]">
              <span className="font-semibold">{tx({ vi: 'Chữ ký (65 byte)', en: 'Signature (65 bytes)', zh: '签名（65 字节）' })}</span>
              <code className="block break-all font-mono">{signature}</code>
            </div>
          )}
        </Panel>

        <Panel title={<><CheckCircle2 className="w-4 h-4" /> {tx({ vi: '2. Người khác kiểm tra', en: '2. Someone else verifies', zh: '2. 他人验证' })}</>}>
          {!signature ? (
            <p className="text-xs text-ink-500">{tx({ vi: 'Hãy ký một nội dung ở bên trái trước.', en: 'Sign a message on the left first.', zh: '请先在左侧签署一条内容。' })}</p>
          ) : (
            <>
              <label className="block text-[11px] font-semibold">
                {tx({ vi: 'Nội dung nhận được', en: 'Message received', zh: '收到的内容' })}
                <input value={verifyMsg} onChange={(e) => { setVerifyMsg(e.target.value); setResult(null); }} className={fieldCls} />
              </label>
              <label className="block text-[11px] font-semibold">
                {tx({ vi: 'Địa chỉ người gửi', en: 'Sender address', zh: '发送者地址' })}
                <input value={verifyAddr} onChange={(e) => { setVerifyAddr(e.target.value); setResult(null); }} className={fieldCls} />
              </label>
              <button type="button" onClick={verify} className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2">
                {tx({ vi: 'Kiểm tra chữ ký', en: 'Verify signature', zh: '验证签名' })}
              </button>
              {result !== null && (
                <p className={`text-xs font-bold inline-flex items-center gap-1 ${result ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                  {result ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {result
                    ? tx({ vi: 'Chữ ký hợp lệ: đúng người gửi, nội dung nguyên vẹn.', en: 'Valid signature: right sender, untouched message.', zh: '签名有效：发送者正确，内容未被篡改。' })
                    : tx({ vi: 'Chữ ký không hợp lệ: nội dung đã bị sửa hoặc không phải chủ địa chỉ ký.', en: 'Invalid signature: the message was changed or the address owner did not sign it.', zh: '签名无效：内容已被修改，或并非该地址的持有者签名。' })}
                </p>
              )}
            </>
          )}
        </Panel>
      </div>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Để kiểm tra chữ ký của An, người khác cần gì?', en: 'What does someone need to verify An’s signature?', zh: '他人验证 An 的签名需要什么？' }),
            options: [
              tx({ vi: 'Khóa bí mật của An', en: 'An’s private key', zh: 'An 的私钥' }),
              tx({ vi: 'Nội dung, chữ ký và địa chỉ công khai của An', en: 'The message, the signature and An’s public address', zh: '内容、签名以及 An 的公开地址' }),
              tx({ vi: 'Xin phép ngân hàng', en: 'Permission from a bank', zh: '银行的许可' }),
            ],
            correct: 1,
            why: tx({ vi: 'Khóa bí mật không bao giờ rời khỏi chủ sở hữu.', en: 'The private key never leaves its owner.', zh: '私钥永远不离开持有者。' }),
          },
          {
            q: tx({ vi: 'Bạn làm mất khóa bí mật (và cụm từ khôi phục). Điều gì xảy ra?', en: 'You lose your private key (and recovery phrase). What happens?', zh: '你丢失了私钥（以及助记词），会怎样？' }),
            options: [
              tx({ vi: 'Gọi tổng đài để cấp lại', en: 'Call support to get a new one', zh: '致电客服重新获取' }),
              tx({ vi: 'Mất quyền tiêu số tiền ở địa chỉ đó, không ai khôi phục được', en: 'You lose the ability to spend the funds at that address, and nobody can restore it', zh: '你将无法再动用该地址上的资金，没人能帮你恢复' }),
              tx({ vi: 'Tiền tự chuyển về ngân hàng', en: 'The money returns to a bank', zh: '资金自动退回银行' }),
            ],
            correct: 1,
            why: tx({ vi: '"Không giữ khóa thì không giữ coin" (not your keys, not your coins). Hãy sao lưu cụm từ khôi phục an toàn, không chụp ảnh lên mạng.', en: '"Not your keys, not your coins." Back up your recovery phrase safely and never upload a photo of it.', zh: '"不掌握私钥就不掌握币"。请安全备份助记词，切勿拍照上传。' }),
          },
        ]}
      />
    </div>
  );
};

/* --------------------------------- Bài 8: Merkle --------------------------------- */

const MERKLE_TXS = ['An -> Binh: 25', 'Chi -> Dung: 4', 'Binh -> Chi: 10', 'Dung -> An: 7', 'Chi -> An: 3', 'An -> Giang: 12', 'Giang -> Hoa: 5', 'Hoa -> Binh: 2'];

export const MerkleLesson: React.FC<LessonProps> = ({ done, onPass }) => {
  const [txs, setTxs] = useState<string[]>(MERKLE_TXS);
  const [original, setOriginal] = useState<string[][]>(() => buildMerkleTree(MERKLE_TXS));
  const [sel, setSel] = useState(2);
  const levels = useMemo(() => buildMerkleTree(txs), [txs]);
  const root = levels[levels.length - 1][0];
  const selIdx = Math.min(sel, txs.length - 1);
  const proof = useMemo(() => merkleProof(levels, selIdx), [levels, selIdx]);
  const pathSet = useMemo(() => new Set(merklePath(levels, selIdx).map(([l, i]) => `${l}-${i}`)), [levels, selIdx]);
  const siblingSet = useMemo(() => {
    const s = new Set<string>();
    let i = selIdx;
    for (let lv = 0; lv < levels.length - 1; lv++) {
      const sib = i % 2 === 1 ? i - 1 : Math.min(i + 1, levels[lv].length - 1);
      s.add(`${lv}-${sib}`);
      i = Math.floor(i / 2);
    }
    return s;
  }, [levels, selIdx]);
  const origRoot = original[original.length - 1][0];
  const proofOk = verifyMerkleProof(sha256Hex(txs[selIdx] ?? ''), proof, origRoot);
  const resetBase = (next: string[]) => {
    setTxs(next);
    setOriginal(buildMerkleTree(next));
  };

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 8. Cây Merkle: gói hàng nghìn giao dịch vào một hash', en: 'Lesson 8. Merkle trees: thousands of transactions in one hash', zh: '第 8 课：Merkle 树——把成千上万笔交易装进一个哈希' })}>
        <p>{tx({ vi: 'Khối Bitcoin không băm thẳng cả danh sách giao dịch. Mỗi giao dịch được băm thành một lá; hai hash cạnh nhau ghép lại băm tiếp, cứ thế lên tới một hash duy nhất gọi là gốc Merkle (Merkle root). Tiêu đề khối chỉ chứa gốc này.', en: 'A Bitcoin block does not hash the transaction list directly. Each transaction is hashed into a leaf; neighbouring hashes are paired and hashed again, up to a single hash called the Merkle root. The block header stores only that root.', zh: '比特币区块并不直接对交易列表做哈希。每笔交易先被哈希成一个叶子；相邻的两个哈希拼接后再哈希，层层向上，直到得到唯一的 Merkle 根。区块头只保存这个根。' })}</p>
        <p>{tx({ vi: 'Lợi ích: để chứng minh một giao dịch có trong khối, chỉ cần vài hash anh em trên đường lên gốc (khoảng log₂ N). Ví điện thoại (SPV) nhờ vậy không cần tải cả khối.', en: 'The payoff: to prove one transaction is in the block you only need the sibling hashes on its path to the root (about log₂ N of them). That is how light (SPV) phone wallets avoid downloading whole blocks.', zh: '好处：要证明某笔交易在区块中，只需其通往根路径上的兄弟哈希（约 log₂ N 个）。手机轻钱包（SPV）因此无需下载整个区块。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Bấm chọn một giao dịch để xem đường đi (xanh dương) và các hash cần cho bằng chứng (vàng). Sau đó sửa nội dung một giao dịch: các nút bị ảnh hưởng chuyển đỏ và gốc Merkle đổi.', en: 'Click a transaction to see its path (blue) and the hashes needed for the proof (amber). Then edit a transaction: the affected nodes turn red and the Merkle root changes.', zh: '点击某笔交易，查看其路径（蓝色）和证明所需的哈希（琥珀色）。然后修改一笔交易：受影响的节点变红，Merkle 根随之改变。' })}</TryIt>

      <Panel>
        <div className="space-y-2 overflow-x-auto">
          {[...levels].reverse().map((row, ri) => {
            const lv = levels.length - 1 - ri;
            return (
              <div key={lv} className="flex items-center gap-2 min-w-max">
                <span className="w-16 shrink-0 text-[10px] font-semibold text-ink-500">
                  {lv === levels.length - 1 ? tx({ vi: 'Gốc', en: 'Root', zh: '根' }) : lv === 0 ? tx({ vi: 'Lá', en: 'Leaves', zh: '叶子' }) : `${tx({ vi: 'Tầng', en: 'Level', zh: '层' })} ${lv}`}
                </span>
                <div className="flex gap-1.5 justify-center flex-1">
                  {row.map((h, i) => {
                    const key = `${lv}-${i}`;
                    const changed = original[lv]?.[i] !== h;
                    const onPath = pathSet.has(key);
                    const isSib = siblingSet.has(key);
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => lv === 0 && setSel(i)}
                        title={h}
                        className={`font-mono text-[10px] rounded-md border-2 px-1.5 py-1 ${lv === 0 ? 'cursor-pointer' : 'cursor-default'} ${
                          changed ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300' : onPath ? 'border-[#146EBE] bg-sky-50 dark:bg-sky-950/40' : isSib ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-paper-300 dark:border-ink-700'
                        }`}
                        style={{ minWidth: `${Math.max(4.5, 36 / row.length)}rem` }}
                      >
                        {h.slice(0, 8)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-[11px]">
          <span className="font-semibold">Merkle root</span> <code className={`font-mono break-all ${root !== origRoot ? 'text-red-600' : 'text-emerald-700 dark:text-emerald-400'}`}>{root}</code>
        </div>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tx({ vi: 'Giao dịch trong khối', en: 'Transactions in the block', zh: '区块中的交易' })}>
          <div className="space-y-1">
            {txs.map((t, i) => (
              <div key={i} className={`flex items-center gap-1.5 rounded px-1 ${i === selIdx ? 'bg-sky-50 dark:bg-sky-950/40' : ''}`}>
                <button type="button" onClick={() => setSel(i)} className="w-7 text-[10px] font-bold text-ink-500 hover:text-[#146EBE]">
                  #{i + 1}
                </button>
                <input value={t} onChange={(e) => setTxs((s) => s.map((x, j) => (j === i ? e.target.value : x)))} className={`flex-1 min-w-0 font-mono ${inputCls}`} />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} disabled={txs.length >= 16} onClick={() => resetBase([...txs, `Tx ${txs.length + 1}`])}>
              <Plus className="w-3.5 h-3.5" /> {tx({ vi: 'Thêm', en: 'Add', zh: '添加' })}
            </button>
            <button type="button" className={btnGhost} disabled={txs.length <= 2} onClick={() => resetBase(txs.slice(0, -1))}>
              <Minus className="w-3.5 h-3.5" /> {tx({ vi: 'Bớt', en: 'Remove', zh: '减少' })}
            </button>
            <button type="button" className={btnGhost} onClick={() => resetBase(txs)}>
              <CheckCircle2 className="w-3.5 h-3.5" /> {tx({ vi: 'Chốt làm bản gốc', en: 'Set as original', zh: '设为原始版本' })}
            </button>
            <button type="button" className={btnGhost} onClick={() => resetBase(MERKLE_TXS)}>
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Khôi phục', en: 'Restore', zh: '恢复' })}
            </button>
          </div>
          {txs.length % 2 === 1 && (
            <p className="text-[11px] text-ink-500">{tx({ vi: 'Số lá lẻ: như Bitcoin, hash cuối được nhân đôi để ghép cặp.', en: 'Odd number of leaves: as in Bitcoin, the last hash is duplicated to make a pair.', zh: '叶子数为奇数：与比特币一样，复制最后一个哈希来配对。' })}</p>
          )}
        </Panel>
        <Panel title={tx({ vi: `Bằng chứng Merkle cho giao dịch #${selIdx + 1}`, en: `Merkle proof for transaction #${selIdx + 1}`, zh: `交易 #${selIdx + 1} 的 Merkle 证明` })}>
          <ol className="space-y-1 text-[11px] font-mono">
            <li>
              <span className="font-sans font-semibold">{tx({ vi: 'Lá', en: 'Leaf', zh: '叶子' })}:</span> {sha256Hex(txs[selIdx] ?? '').slice(0, 24)}…
            </li>
            {proof.map((p, i) => (
              <li key={i}>
                <span className="font-sans">{i + 1}. {p.side === 'left' ? tx({ vi: 'ghép bên trái', en: 'pair on the left', zh: '左侧拼接' }) : tx({ vi: 'ghép bên phải', en: 'pair on the right', zh: '右侧拼接' })}:</span>{' '}
                <span className="text-amber-700 dark:text-amber-400">{p.hash.slice(0, 24)}…</span>
              </li>
            ))}
          </ol>
          <p className={`text-xs font-bold inline-flex items-center gap-1 ${proofOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {proofOk ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {proofOk
              ? tx({ vi: 'Khớp gốc Merkle gốc: giao dịch này nằm trong khối.', en: 'Matches the original Merkle root: this transaction is in the block.', zh: '与原始 Merkle 根一致：该交易在区块中。' })
              : tx({ vi: 'Không khớp gốc Merkle gốc: giao dịch đã bị sửa.', en: 'Does not match the original Merkle root: the transaction was altered.', zh: '与原始 Merkle 根不一致：交易已被篡改。' })}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Giao dịch', en: 'Transactions', zh: '交易数' })} value={fmtNum(txs.length)} />
            <Stat label={tx({ vi: 'Hash cần gửi', en: 'Hashes sent', zh: '需发送哈希' })} value={fmtNum(proof.length)} />
            <Stat label={tx({ vi: 'Khối 4.000 giao dịch', en: 'A 4,000-tx block', zh: '4,000 笔交易的区块' })} value={`12 × 32 B`} hint="≈ 384 byte" />
          </div>
        </Panel>
      </div>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Sửa một giao dịch ở lá #3 thì những hash nào thay đổi?', en: 'If you edit the transaction in leaf #3, which hashes change?', zh: '修改叶子 #3 中的交易，哪些哈希会改变？' }),
            options: [
              tx({ vi: 'Chỉ lá #3', en: 'Only leaf #3', zh: '只有叶子 #3' }),
              tx({ vi: 'Lá #3 và mọi nút trên đường từ nó lên gốc', en: 'Leaf #3 and every node on its path to the root', zh: '叶子 #3 及其通往根路径上的所有节点' }),
              tx({ vi: 'Toàn bộ cây', en: 'The entire tree', zh: '整棵树' }),
            ],
            correct: 1,
            why: tx({ vi: 'Vì vậy gốc Merkle trong tiêu đề khối đổi, và hash khối cũng đổi theo.', en: 'So the Merkle root in the block header changes, and with it the block hash.', zh: '因此区块头中的 Merkle 根改变，区块哈希也随之改变。' }),
          },
          {
            q: tx({ vi: 'Khối có khoảng 4.000 giao dịch. Bằng chứng Merkle cần khoảng bao nhiêu hash?', en: 'A block has about 4,000 transactions. Roughly how many hashes does a Merkle proof need?', zh: '一个区块约有 4,000 笔交易，Merkle 证明大约需要多少个哈希？' }),
            options: [fmtNum(4000), '12', fmtNum(2000)],
            correct: 1,
            why: tx({ vi: '2¹² = 4.096, nên chỉ cần 12 hash (khoảng 384 byte) thay vì tải cả khối hơn 1 MB.', en: '2¹² = 4,096, so 12 hashes (about 384 bytes) are enough instead of downloading a block of over 1 MB.', zh: '2¹² = 4,096，因此只需 12 个哈希（约 384 字节），无需下载超过 1 MB 的整个区块。' }),
          },
        ]}
      />
    </div>
  );
};
