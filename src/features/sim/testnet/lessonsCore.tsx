/** Bài 1 đến 3: ví và địa chỉ, mạng thử và vòi nước, giải phẫu giao dịch. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Droplets, KeyRound, Loader2, PenLine, RefreshCw, ScanSearch, Search, ShieldAlert, XCircle } from 'lucide-react';
import { parseTransaction, recoverTransactionAddress, serializeTransaction, keccak256, parseEther, parseGwei, type Hex, type TransactionSerializableEIP1559 } from 'viem';
import { generatePrivateKey, privateKeyToAccount, sign } from 'viem/accounts';
import { tx } from '../../../core/i18n/i18nService.ts';
import { VNE_CARDANO_TESTNET_TREASURY, VNE_EVM_TREASURY_ADDRESS } from '../simLabsService.ts';
import { FAUCETS, NETWORK_DRILL, TN_QUIZZES } from './tnContent.ts';
import { addressSteps, chainById, CHAINS, checkAddress, cleanTx, gweiOf, hexToBig, lookalikeTries, toDecimal, validTx, type AddressCheck, type ChainId } from './tnModels.ts';
import { fetchTx, type TxInfo } from './tnService.ts';
import { ago, btnGhost, btnPrimary, Explain, inputCls, Mono, Note, num, Out, Pill, Row, rowOf, SectionCard, Seg, short, Slider, Stat, TriQuiz, TryIt, type TnLessonProps } from './tnUi.tsx';

const big = (n: number): string => new Intl.NumberFormat(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { notation: 'compact', compactDisplay: tx({ vi: 'long', en: 'short', zh: 'short' }) as 'long' | 'short', maximumFractionDigits: 1 }).format(n);

/* ─────────────── Bài 1 ─────────────── */

const CHECK_TEXT = (c: AddressCheck): { tone: 'good' | 'warn' | 'bad'; text: string } =>
  ({
    ok: { tone: 'good' as const, text: tx({ vi: 'Đúng định dạng và khớp mã kiểm EIP-55.', en: 'Valid format and the EIP-55 checksum matches.', zh: '格式正确，EIP-55 校验通过。' }) },
    no_checksum: { tone: 'warn' as const, text: tx({ vi: 'Đúng độ dài nhưng viết toàn chữ thường hoặc toàn chữ hoa, nên ví không phát hiện được lỗi gõ.', en: 'Right length, but all lower or all upper case, so a wallet cannot detect typos.', zh: '长度正确，但全为小写或大写，钱包无法发现输入错误。' }) },
    bad_checksum: { tone: 'bad' as const, text: tx({ vi: 'Sai mã kiểm: có ký tự bị gõ nhầm. Ví tốt sẽ chặn gửi.', en: 'Checksum fails: a character is wrong. A good wallet blocks this transfer.', zh: '校验失败：有字符输入错误。合格的钱包会阻止发送。' }) },
    bad_length: { tone: 'bad' as const, text: tx({ vi: 'Địa chỉ EVM phải gồm 0x và đúng 40 ký tự.', en: 'An EVM address is 0x followed by exactly 40 characters.', zh: 'EVM 地址为 0x 加恰好 40 个字符。' }) },
    bad_char: { tone: 'bad' as const, text: tx({ vi: 'Có ký tự ngoài 0-9 và a-f.', en: 'It contains characters outside 0-9 and a-f.', zh: '含有 0-9、a-f 以外的字符。' }) },
    cardano_test: { tone: 'good' as const, text: tx({ vi: 'Trông giống địa chỉ Cardano mạng thử (addr_test1). Mã kiểm bech32 không được tính ở đây.', en: 'Looks like a Cardano testnet address (addr_test1). The bech32 checksum is not verified here.', zh: '看起来是 Cardano 测试网地址（addr_test1）。此处不验证 bech32 校验和。' }) },
    cardano_main: { tone: 'warn' as const, text: tx({ vi: 'Địa chỉ Cardano mạng chính, nơi có tiền thật.', en: 'A Cardano mainnet address, where funds are real.', zh: 'Cardano 主网地址，涉及真实资金。' }) },
  })[c];

/** Địa chỉ giả trùng đầu và đuôi với địa chỉ thật. */
const fakeOf = (real: string, seed: string): string => {
  const mid = addressSteps(`0x04${seed.slice(2)}${seed.slice(2)}` as Hex).lower.slice(2);
  return `${real.slice(0, 6)}${mid.slice(4, 36)}${real.slice(-4)}`;
};

export const WalletLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary }) => {
  const [pk, setPk] = useState<Hex>(() => generatePrivateKey());
  const [showKey, setShowKey] = useState(false);
  const acc = useMemo(() => privateKeyToAccount(pk), [pk]);
  const steps = useMemo(() => addressSteps(acc.publicKey), [acc]);
  const [addr, setAddr] = useState(VNE_EVM_TREASURY_ADDRESS);
  const res = CHECK_TEXT(checkAddress(addr));
  const [chars, setChars] = useState(8);
  const [full, setFull] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const history = useMemo(() => {
    const real = steps.checksum.toLowerCase();
    return [
      { a: fakeOf(real, keccak256(pk)), amt: '0' },
      { a: real, amt: '120' },
      { a: fakeOf(real, keccak256(keccak256(pk))), amt: '0.0001' },
    ];
  }, [steps, pk]);

  useEffect(() => {
    onSummary(`Practice address ${steps.checksum}. Address being checked: ${addr} -> ${checkAddress(addr)}. Lookalike with ${chars} matching hex characters needs about ${lookalikeTries(chars)} tries. Address-poisoning test: ${pick === null ? 'not answered' : pick === 1 ? 'picked the real address' : 'picked a fake address'}.`);
  }, [steps, addr, chars, pick, onSummary]);

  const tamper = () => {
    const i = 2 + Math.floor(Math.random() * 40);
    const pool = '0123456789abcdef'.replace(steps.checksum[i].toLowerCase(), '');
    setAddr(steps.checksum.slice(0, i) + pool[Math.floor(Math.random() * 15)] + steps.checksum.slice(i + 1));
  };
  const seconds = lookalikeTries(chars) / 1e8;

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ví không chứa tiền, ví giữ chìa khóa', en: 'A wallet holds keys, not coins', zh: '钱包保管的是密钥，不是币' })}>
        <p>{tx({ vi: 'Token nằm trên sổ cái. Ví chỉ giữ một số bí mật dài 256 bit gọi là khóa riêng. Từ khóa riêng tính ra khóa công khai, từ khóa công khai băm ra địa chỉ. Chiều ngược lại không ai tính nổi.', en: 'Tokens live on the ledger. A wallet only keeps a 256-bit secret called the private key. The private key gives the public key, and hashing the public key gives the address. Nobody can compute it backwards.', zh: '代币记录在账本上。钱包只保管一个 256 位的秘密数字，即私钥。由私钥算出公钥，再对公钥哈希得到地址。反方向无人能算。' })}</p>
      </Explain>

      <SectionCard title={tx({ vi: 'Từ khóa riêng tới địa chỉ', en: 'From private key to address', zh: '从私钥到地址' })} icon={<KeyRound className="w-5 h-5 text-[#146EBE]" />} right={<button type="button" className={btnPrimary} onClick={() => { setPk(generatePrivateKey()); setPick(null); }}><RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: 'Tạo khóa khác', en: 'New key', zh: '重新生成' })}</button>}>
        <dl>
          <Row label={tx({ vi: '1. Khóa riêng', en: '1. Private key', zh: '1. 私钥' })} hint={tx({ vi: 'Khóa thử, tạo ngay trên máy bạn. Đừng gửi tiền thật vào địa chỉ này.', en: 'A practice key made on your device. Never send real funds to this address.', zh: '在你设备上生成的练习密钥。切勿向该地址发送真实资金。' })}>
            <span className="flex flex-wrap items-center gap-2">
              <code className="font-mono text-xs break-all">{showKey ? pk : `${pk.slice(0, 6)}${'•'.repeat(24)}`}</code>
              <button type="button" className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 underline" onClick={() => setShowKey((v) => !v)}>
                {showKey ? tx({ vi: 'Ẩn', en: 'Hide', zh: '隐藏' }) : tx({ vi: 'Hiện', en: 'Show', zh: '显示' })}
              </button>
            </span>
          </Row>
          <Row label={tx({ vi: '2. Khóa công khai', en: '2. Public key', zh: '2. 公钥' })} hint={tx({ vi: 'Một điểm trên đường cong secp256k1: 64 byte sau khi bỏ đầu 04.', en: 'A point on the secp256k1 curve: 64 bytes after dropping the leading 04.', zh: 'secp256k1 曲线上的一个点：去掉开头的 04 后为 64 字节。' })}>
            <code className="font-mono text-xs break-all">{steps.body}</code>
          </Row>
          <Row label="3. keccak-256">
            <code className="font-mono text-xs break-all text-ink-500">
              {steps.hash.slice(0, -40)}
              <mark className="bg-amber-200 dark:bg-amber-800 text-ink-950 dark:text-white">{steps.hash.slice(-40)}</mark>
            </code>
          </Row>
          <Row label={tx({ vi: '4. Địa chỉ', en: '4. Address', zh: '4. 地址' })} hint={tx({ vi: '20 byte cuối, rồi viết hoa vài chữ theo EIP-55 để tạo mã kiểm.', en: 'The last 20 bytes, with some letters capitalised under EIP-55 to form a checksum.', zh: '取最后 20 字节，再按 EIP-55 将部分字母大写形成校验。' })}>
            <code className="font-mono text-sm font-bold break-all">{steps.checksum}</code>
          </Row>
        </dl>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Mã kiểm bắt lỗi gõ', en: 'The checksum catches typos', zh: '校验码捕捉输入错误' })} icon={<Search className="w-5 h-5 text-emerald-600" />}>
        <input aria-label={tx({ vi: 'Địa chỉ cần kiểm', en: 'Address to check', zh: '待检查地址' })} value={addr} onChange={(e) => setAddr(e.target.value)} spellCheck={false} className={`${inputCls} font-mono text-xs`} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => setAddr(steps.checksum)}>{tx({ vi: 'Địa chỉ đúng', en: 'Correct address', zh: '正确地址' })}</button>
          <button type="button" className={btnGhost} onClick={tamper}>{tx({ vi: 'Gõ nhầm một ký tự', en: 'Mistype one character', zh: '输错一个字符' })}</button>
          <button type="button" className={btnGhost} onClick={() => setAddr(steps.lower)}>{tx({ vi: 'Viết thường hết', en: 'All lower case', zh: '全部小写' })}</button>
          <button type="button" className={btnGhost} onClick={() => setAddr(VNE_CARDANO_TESTNET_TREASURY)}>Cardano</button>
        </div>
        <Note tone={res.tone}>{res.text}</Note>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Đầu độc địa chỉ', en: 'Address poisoning', zh: '地址投毒' })} icon={<ShieldAlert className="w-5 h-5 text-red-600" />}>
        <p className="text-sm text-ink-700 dark:text-ink-400">
          {tx({ vi: 'Kẻ gian tạo địa chỉ trùng vài ký tự đầu và cuối với người bạn hay gửi, rồi chuyển số tiền tí xíu để chen vào lịch sử ví. Tháng 12/2025 một người mất khoảng 50 triệu USD theo cách này, tháng 1/2026 thêm một vụ 12,25 triệu USD.', en: 'Scammers generate an address that matches the first and last characters of someone you pay, then send dust to slip into your history. One victim lost about $50 million this way in December 2025, and another lost $12.25 million in January 2026.', zh: '骗子生成与你常用收款人首尾相同的地址，再转入极小金额混进你的历史记录。2025 年 12 月有人因此损失约 5000 万美元，2026 年 1 月又有一起 1225 万美元。' })}{' '}
          <Out href="https://decrypt.co/357450/signature-phishing-up-200-as-january-losses-pass-6m">Decrypt</Out>
        </p>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold">
              {tx({ vi: 'Địa chỉ thật của bạn học bạn là địa chỉ ở bước 4 phía trên. Chọn dòng đúng để gửi tiếp:', en: 'Your classmate’s real address is the one in step 4 above. Pick the right line to pay again:', zh: '你同学的真实地址是上方第 4 步的地址。选择正确的一行再次付款：' })}
            </p>
            {history.map((h, i) => (
              <button key={h.a} type="button" onClick={() => setPick(i)} className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left ${pick === i ? (i === 1 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-red-500 bg-red-50 dark:bg-red-950/30') : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}>
                <code className="font-mono text-xs break-all">{full ? h.a : short(h.a, 6, 4)}</code>
                <span className="text-xs text-ink-500 shrink-0 tabular-nums">{h.amt} USDC</span>
              </button>
            ))}
            <button type="button" className={btnGhost} onClick={() => setFull((v) => !v)}>
              {full ? tx({ vi: 'Rút gọn như ví thường hiện', en: 'Shorten as wallets do', zh: '像钱包那样缩短显示' }) : tx({ vi: 'Hiện đầy đủ địa chỉ', en: 'Show full addresses', zh: '显示完整地址' })}
            </button>
            {pick !== null && <Note tone={pick === 1 ? 'good' : 'bad'}>{pick === 1 ? tx({ vi: 'Đúng. Bạn chỉ chắc chắn được khi hiện đủ 40 ký tự.', en: 'Correct. You can only be sure once all 40 characters are visible.', zh: '正确。只有显示全部 40 个字符才能确定。' }) : tx({ vi: 'Tiền đã sang ví kẻ gian. Bốn ký tự đầu và cuối giống nhau, phần giữa khác hẳn.', en: 'The money went to the scammer. The first and last four match; the middle does not.', zh: '钱进了骗子的钱包。首尾四位相同，中间完全不同。' })}</Note>}
          </div>
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Số ký tự trùng (đầu + cuối)', en: 'Matching characters (start + end)', zh: '相同字符数（首 + 尾）' })} value={chars} min={2} max={16} step={1} onChange={setChars} />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Số lần thử', en: 'Tries needed', zh: '所需尝试' })} value={big(lookalikeTries(chars))} />
              <Stat label={tx({ vi: 'Ở 100 triệu lần/giây', en: 'At 100 million/s', zh: '每秒 1 亿次' })} value={seconds < 1 ? tx({ vi: 'dưới 1 giây', en: 'under 1 s', zh: '不到 1 秒' }) : seconds < 7200 ? `${num(seconds / 60, 1)} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}` : seconds < 172800 ? `${num(seconds / 3600, 1)} ${tx({ vi: 'giờ', en: 'h', zh: '小时' })}` : `${big(seconds / 86400)} ${tx({ vi: 'ngày', en: 'days', zh: '天' })}`} tone={seconds < 86400 ? 'bad' : 'default'} />
            </div>
            <TryIt>{tx({ vi: '100 triệu lần/giây là giả định cho một máy có card đồ họa. Trùng 8 ký tự chỉ mất chưa tới một phút, nên so đầu và đuôi không đủ an toàn.', en: '100 million a second is an assumption for one machine with a graphics card. Matching 8 characters takes under a minute, so checking both ends is not enough.', zh: '每秒 1 亿次是对一台带显卡电脑的假设。匹配 8 个字符不到一分钟，所以只比对首尾并不安全。' })}</TryIt>
          </div>
        </div>
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.wallet} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

export const NetworkLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary, status }) => {
  const [filter, setFilter] = useState<ChainId | 'all'>('all');
  const [easy, setEasy] = useState(false);
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const right = NETWORK_DRILL.filter((d, i) => ans[i] === d.test).length;
  const list = FAUCETS.filter((f) => (filter === 'all' || f.chains.includes(filter)) && (!easy || f.easy));

  useEffect(() => {
    const live = status?.networks.filter((n) => n.online).map((n) => `${chainById(n.id).name}: block ${n.height}, ${n.blockSec ?? '?'} s per block`).join('; ');
    onSummary(`Live testnets: ${live || 'not loaded'}. Test-or-real drill: ${right}/${Object.keys(ans).length} correct so far out of ${NETWORK_DRILL.length}. Faucet filter: ${filter}.`);
  }, [status, right, ans, filter, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Mạng thử là bản sao để tập, token không có giá', en: 'A testnet is a rehearsal copy; its tokens are worth nothing', zh: '测试网是用来演练的副本，代币没有价值' })}>
        <p>{tx({ vi: 'Mạng thử chạy cùng phần mềm với mạng chính nhưng là chuỗi riêng, có chain ID riêng. Lập trình viên thử hợp đồng ở đây trước, còn bạn tập gửi, ký và đọc giao dịch mà không sợ mất tiền.', en: 'A testnet runs the same software as mainnet but is a separate chain with its own chain ID. Developers rehearse contracts here, and you can practise sending, signing and reading transactions without risking money.', zh: '测试网运行与主网相同的软件，但它是独立的链，有自己的链 ID。开发者先在此测试合约，你也可以练习发送、签名与阅读交易，而不必担心损失。' })}</p>
      </Explain>

      <SectionCard title={tx({ vi: '6 mạng thử lúc này', en: 'Six testnets right now', zh: '此刻的 6 个测试网' })} right={status && <span className="text-xs text-ink-500">{ago(Date.parse(status.updatedAt) / 1000)}</span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[40rem]">
            <thead>
              <tr className="text-left text-xs text-ink-500 border-b border-paper-200 dark:border-ink-800">
                {[tx({ vi: 'Mạng', en: 'Network', zh: '网络' }), 'Chain ID', 'Token', tx({ vi: 'Khối mới nhất', en: 'Latest block', zh: '最新区块' }), tx({ vi: 'Thời gian một khối', en: 'Block time', zh: '出块时间' }), tx({ vi: 'Số giao dịch trong khối', en: 'Transactions in block', zh: '区块交易数' })].map((h) => (
                  <th key={h} className="py-2 pr-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {CHAINS.map((c) => {
                const r = rowOf(status, c.id);
                return (
                  <tr key={c.id} className="border-b border-paper-100 dark:border-ink-900 last:border-0">
                    <td className="py-2 pr-3 font-semibold whitespace-nowrap"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: c.color }} />{c.name}</td>
                    <td className="pr-3">{c.chainId || 'magic 1'}</td>
                    <td className="pr-3">{c.symbol}</td>
                    <td className="pr-3">{r?.online ? num(r.height ?? 0, 0) : '…'}</td>
                    <td className="pr-3">{r?.blockSec ? `${num(r.blockSec, 2)} s` : '…'}</td>
                    <td>{r?.online && r.txCount !== null && r.txCount !== undefined ? num(r.txCount, 0) : '…'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Note tone="info">
          {tx({ vi: 'Sepolia từng được hẹn ngừng ngày 30/9/2026 nhưng vẫn chạy vì mạng thay thế chưa ra mắt. Đề xuất mới nhất là giữ tới giữa hoặc cuối năm 2027.', en: 'Sepolia was due to retire on 30 September 2026 but keeps running because its replacement has not launched. The latest proposal keeps it until mid to late 2027.', zh: 'Sepolia 原定 2026 年 9 月 30 日停用，但因替代网络尚未上线仍在运行。最新提案是维持到 2027 年中后期。' })}{' '}
          <Out href="https://ethereuminstitutional.org/insights/glamsterdam-mainnet-26-january">Ethereum Institutional, 12/2026</Out>
        </Note>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Chọn vòi nước', en: 'Choose a faucet', zh: '选择水龙头' })} icon={<Droplets className="w-5 h-5 text-sky-600" />}>
        <div className="flex flex-wrap items-center gap-3">
          <Seg size="xs" value={filter} onChange={setFilter} options={[{ id: 'all' as const, label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) }, ...CHAINS.map((c) => ({ id: c.id, label: c.name.replace(' Smart Chain Testnet', ' Testnet') }))]} />
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={easy} onChange={(e) => setEasy(e.target.checked)} className="w-4 h-4 accent-[#146EBE]" />
            {tx({ vi: 'Không bắt có tiền thật trong ví', en: 'No real balance required', zh: '不要求钱包有真实余额' })}
          </label>
        </div>
        <ul className="grid sm:grid-cols-2 gap-2">
          {list.map((f) => (
            <li key={f.name} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 text-sm space-y-0.5">
              <Out href={f.url}>{f.name}</Out>
              <p>{tx(f.amount)}</p>
              <p className="text-xs text-ink-500">{tx(f.need)} · {f.chains.map((c) => chainById(c).name).join(', ')}</p>
            </li>
          ))}
        </ul>
        {!list.length && <p className="text-sm text-ink-500">{tx({ vi: 'Mạng này chưa có vòi nước hợp điều kiện. Bỏ chọn bộ lọc để xem thêm.', en: 'No faucet matches here. Clear the filter to see more.', zh: '该网络没有符合条件的水龙头，取消筛选可查看更多。' })}</p>}
        <p className="text-xs text-ink-500">{tx({ vi: 'Lượng phát và điều kiện được kiểm lại tháng 12/2026, nhà cung cấp có thể đổi bất cứ lúc nào. Vòi nước không bao giờ cần khóa riêng hay 12 từ khôi phục.', en: 'Amounts and conditions were checked in December 2026 and may change at any time. A faucet never needs your private key or recovery words.', zh: '发放量与条件于 2026 年 12 月核对，提供方可能随时调整。水龙头绝不需要你的私钥或助记词。' })}</p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Tiền thử hay tiền thật?', en: 'Test money or real money?', zh: '测试币还是真钱？' })} right={<span className="text-xs font-bold tabular-nums">{right}/{NETWORK_DRILL.length}</span>}>
        <ul className="space-y-2">
          {NETWORK_DRILL.map((d, i) => (
            <li key={d.line} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono text-xs sm:text-sm break-all">{d.line}</code>
                <span className="flex gap-1.5">
                  {[true, false].map((v) => (
                    <button key={String(v)} type="button" disabled={ans[i] !== undefined} aria-pressed={ans[i] === v} onClick={() => setAns((s) => ({ ...s, [i]: v }))} className={`${btnGhost} ${ans[i] === v ? 'border-[#146EBE] ring-1 ring-[#146EBE]' : ''}`}>
                      {v ? tx({ vi: 'Thử', en: 'Test', zh: '测试' }) : tx({ vi: 'Thật', en: 'Real', zh: '真钱' })}
                    </button>
                  ))}
                </span>
              </div>
              {ans[i] !== undefined && (
                <p className={`flex items-start gap-1.5 text-xs ${ans[i] === d.test ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
                  {ans[i] === d.test ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  {tx(d.why)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.network} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

const TxView: React.FC<{ chain: ChainId; hash: string; t: TxInfo }> = ({ chain, hash, t }) => {
  const c = chainById(chain);
  if (!t.found) {
    return <Note tone="warn">{t.error ? tx({ vi: 'Nút công khai đang bận, thử lại sau vài giây.', en: 'The public nodes are busy; try again in a few seconds.', zh: '公共节点繁忙，请几秒后重试。' }) : tx({ vi: `Không thấy mã này trên ${c.name}. Có thể nó thuộc mạng khác.`, en: `This hash is not on ${c.name}. It may belong to another network.`, zh: `${c.name} 上没有该哈希，可能属于其他网络。` })}</Note>;
  }
  const ada = chain === 'preprod';
  const gasPrice = hexToBig(t.gasPriceHex);
  const fee = ada ? hexToBig(t.feeLovelace) : gasPrice * BigInt(t.gasUsed ?? 0) + hexToBig(t.l1FeeHex);
  return (
    <dl>
      <Row label={tx({ vi: 'Trạng thái', en: 'Status', zh: '状态' })}>
        {t.ok === false ? <Pill tone="bad">{tx({ vi: 'Thất bại, vẫn mất phí', en: 'Reverted, fee still paid', zh: '失败，仍扣费' })}</Pill> : t.block ? <Pill tone="good">{tx({ vi: 'Thành công', en: 'Success', zh: '成功' })}</Pill> : <Pill tone="warn">{tx({ vi: 'Đang chờ vào khối', en: 'Waiting to be mined', zh: '等待打包' })}</Pill>}{' '}
        <Out href={`${c.txUrl}${hash}`}>{tx({ vi: 'Mở trên trình duyệt khối', en: 'Open in block explorer', zh: '在区块浏览器打开' })}</Out>
      </Row>
      {t.block ? (
        <Row label={tx({ vi: 'Khối', en: 'Block', zh: '区块' })} hint={tx({ vi: 'Càng nhiều khối nối phía sau càng khó đảo ngược.', en: 'The more blocks on top, the harder it is to reverse.', zh: '后面接的区块越多，越难被逆转。' })}>
          #{num(t.block, 0)} · {num(t.confirmations ?? 0, 0)} {tx({ vi: 'xác nhận', en: 'confirmations', zh: '次确认' })} · {ago(t.time)}
        </Row>
      ) : null}
      <Row label={tx({ vi: 'Người gửi', en: 'From', zh: '发送方' })} hint={ada ? undefined : tx({ vi: 'Không có trong dữ liệu gốc: mạng khôi phục từ chữ ký.', en: 'Not in the raw data: the network recovers it from the signature.', zh: '原始数据中没有，由网络从签名恢复。' })}>
        <code className="font-mono text-xs break-all">{t.from || '…'}</code>
      </Row>
      {ada ? (
        <Row label={tx({ vi: 'Các đầu ra (UTXO)', en: 'Outputs (UTXO)', zh: '输出（UTXO）' })} hint={tx({ vi: 'Cardano tiêu trọn các UTXO cũ rồi tạo UTXO mới, thường có một đầu ra trả lại tiền thừa cho người gửi.', en: 'Cardano spends old UTXOs whole and creates new ones, usually with one output returning change to the sender.', zh: 'Cardano 会整体花掉旧 UTXO 并创建新的，通常有一个输出把找零还给发送方。' })}>
          {(t.outputs ?? []).slice(0, 6).map((o, i) => (
            <span key={i} className="block"><code className="font-mono text-xs">{short(o.to, 16, 8)}</code> · {toDecimal(hexToBig(o.lovelace), 6)} tADA</span>
          ))}
        </Row>
      ) : (
        <>
          <Row label={tx({ vi: 'Người nhận', en: 'To', zh: '接收方' })}><code className="font-mono text-xs break-all">{t.to || tx({ vi: '(trống: tạo hợp đồng mới)', en: '(empty: creates a contract)', zh: '（空：创建新合约）' })}</code></Row>
          <Row label={tx({ vi: 'Giá trị', en: 'Value', zh: '金额' })}>{toDecimal(hexToBig(t.valueHex), 18)} {c.symbol}</Row>
          <Row label="Nonce" hint={tx({ vi: 'Số thứ tự giao dịch của ví này, chống gửi lặp.', en: 'This wallet’s transaction counter; it prevents repeats.', zh: '该钱包的交易序号，防止重复发送。' })}>{num(t.nonce ?? 0, 0)}</Row>
          <Row label={tx({ vi: 'Dữ liệu', en: 'Data', zh: '数据' })} hint={t.dataBytes ? tx({ vi: `Gọi hàm có mã ${t.selector}, phát ra ${t.logs} sự kiện. Bài 5 dạy cách giải mã.`, en: `Calls function ${t.selector} and emits ${t.logs} events. Lesson 5 shows how to decode it.`, zh: `调用函数 ${t.selector}，触发 ${t.logs} 个事件。第 5 课讲解如何解码。` }) : tx({ vi: 'Chuyển token gốc đơn thuần.', en: 'A plain native-token transfer.', zh: '单纯的原生代币转账。' })}>{num(t.dataBytes ?? 0, 0)} byte</Row>
          <Row label="Gas">{num(t.gasUsed ?? 0, 0)} / {num(t.gasLimit ?? 0, 0)} · {num(gweiOf(t.gasPriceHex), 6)} gwei{t.type === 2 ? ' · EIP-1559' : ''}</Row>
        </>
      )}
      <Row label={tx({ vi: 'Phí đã trả', en: 'Fee paid', zh: '已付费用' })} hint={t.l1FeeHex ? tx({ vi: 'Gồm cả phí ghi dữ liệu về Ethereum (L1).', en: 'Includes the cost of posting data to Ethereum (L1).', zh: '包含向以太坊（L1）写入数据的费用。' }) : undefined}>{toDecimal(fee, c.decimals)} {c.symbol}</Row>
    </dl>
  );
};

export const TxLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary, status }) => {
  const [chain, setChain] = useState<ChainId>('base');
  const [input, setInput] = useState('');
  const [found, setFound] = useState<{ chain: ChainId; hash: string; t: TxInfo } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const look = useCallback(async (c: ChainId, raw: string) => {
    setBusy(true);
    setErr('');
    try {
      const r = await fetchTx(c, cleanTx(c, raw));
      setFound({ chain: c, hash: r.hash, t: r.tx });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, []);
  const sample = rowOf(status, chain)?.sampleTx;

  // Phòng ký thử
  const [pk] = useState<Hex>(() => generatePrivateKey());
  const acc = useMemo(() => privateKeyToAccount(pk), [pk]);
  const [amt, setAmt] = useState(0.01);
  const [nonce, setNonce] = useState(0);
  const [signed, setSigned] = useState<{ raw: Hex; hash: Hex; amt: number; nonce: number } | null>(null);
  const [tamper, setTamper] = useState<'none' | 'value' | 'nonce' | 'chain'>('none');
  const [seen, setSeen] = useState<{ from: string; hash: Hex } | null>(null);

  const doSign = async () => {
    const t: TransactionSerializableEIP1559 = { type: 'eip1559', chainId: 84532, nonce, to: VNE_EVM_TREASURY_ADDRESS as Hex, value: parseEther(String(amt)), gas: 21000n, maxFeePerGas: parseGwei('0.02'), maxPriorityFeePerGas: parseGwei('0.001') };
    const sig = await sign({ hash: keccak256(serializeTransaction(t)), privateKey: pk });
    const raw = serializeTransaction(t, sig);
    setSigned({ raw, hash: keccak256(raw), amt, nonce });
    setTamper('none');
  };

  useEffect(() => {
    let live = true;
    if (!signed) return undefined;
    void (async () => {
      const p = parseTransaction(signed.raw) as TransactionSerializableEIP1559 & { r: Hex; s: Hex; yParity: number };
      const { r, s, yParity, ...body } = p;
      const next: TransactionSerializableEIP1559 = { ...body, type: 'eip1559' };
      if (tamper === 'value') next.value = (next.value ?? 0n) * 100n;
      if (tamper === 'nonce') next.nonce = (next.nonce ?? 0) + 1;
      if (tamper === 'chain') next.chainId = 1;
      const raw = serializeTransaction(next, { r, s, yParity });
      const from = await recoverTransactionAddress({ serializedTransaction: raw as `0x02${string}` });
      if (live) setSeen({ from, hash: keccak256(raw) });
    })();
    return () => {
      live = false;
    };
  }, [signed, tamper]);

  useEffect(() => {
    const t = found?.t;
    onSummary(
      `${found && t?.found ? `Inspected tx ${found.hash} on ${chainById(found.chain).name}: status ${t.ok}, confirmations ${t.confirmations}, gas used ${t.gasUsed}, data bytes ${t.dataBytes}.` : 'No real transaction inspected yet.'} Signing lab: ${signed ? `signed ${signed.amt} ETH, tampering: ${tamper}, recovered sender ${seen?.from === acc.address ? 'matches the signer' : 'is a different address'}` : 'nothing signed yet'}.`,
    );
  }, [found, signed, tamper, seen, acc.address, onSummary]);

  const intact = seen?.from === acc.address;
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'txHash là vân tay, không phải biên lai', en: 'A txHash is a fingerprint, not a receipt', zh: 'txHash 是指纹，不是收据' })}>
        <p>{tx({ vi: 'Có txHash chưa có nghĩa là đã nhận được tiền. Phải đọc xem giao dịch gửi cho ai, bao nhiêu, thành công hay không và đã có mấy khối nối phía sau. Đó cũng là đúng những gì máy chủ của trang này làm trước khi cộng điểm.', en: 'Having a txHash does not mean money arrived. You must read who it went to, how much, whether it succeeded and how many blocks follow. This is exactly what this page’s server does before crediting points.', zh: '有 txHash 不代表钱已到账。必须查看收款方、金额、是否成功以及后面接了多少个区块。本页服务器在记分前做的正是这些。' })}</p>
      </Explain>

      <SectionCard title={tx({ vi: 'Soi một giao dịch thật', en: 'Inspect a real transaction', zh: '查看一笔真实交易' })} icon={<ScanSearch className="w-5 h-5 text-[#146EBE]" />}>
        <Seg size="xs" value={chain} onChange={(v) => { setChain(v); setErr(''); }} options={CHAINS.map((c) => ({ id: c.id, label: c.name.replace(' Smart Chain Testnet', ' Testnet') }))} />
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void look(chain, input); }}>
          <input aria-label="txHash" value={input} onChange={(e) => setInput(e.target.value)} placeholder={tx({ vi: 'Dán txHash hoặc đường dẫn trình duyệt khối', en: 'Paste a txHash or a block-explorer link', zh: '粘贴 txHash 或区块浏览器链接' })} spellCheck={false} className={`${inputCls} font-mono text-xs flex-1 min-w-[14rem]`} />
          <button type="submit" className={btnPrimary} disabled={busy || !validTx(chain, cleanTx(chain, input))}>{tx({ vi: 'Đọc giao dịch', en: 'Read it', zh: '读取交易' })}</button>
          <button type="button" className={btnGhost} disabled={busy || !sample} onClick={() => { if (sample) { setInput(sample); void look(chain, sample); } }}>
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />} {tx({ vi: 'Lấy giao dịch vừa xảy ra', en: 'Use one that just happened', zh: '取刚发生的交易' })}
          </button>
        </form>
        {err && <Note tone="bad">{err}</Note>}
        {found && <TxView chain={found.chain} hash={found.hash} t={found.t} />}
      </SectionCard>

      <SectionCard title={tx({ vi: 'Tự ký, rồi thử gian lận', en: 'Sign one, then try to cheat', zh: '亲自签名，再尝试作弊' })} icon={<PenLine className="w-5 h-5 text-violet-600" />}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Slider label={tx({ vi: 'Số ETH thử gửi', en: 'Test ETH to send', zh: '发送的测试 ETH' })} value={amt} min={0.01} max={1} step={0.01} onChange={setAmt} />
          <Slider label="Nonce" value={nonce} min={0} max={20} step={1} onChange={setNonce} />
        </div>
        <button type="button" className={btnPrimary} onClick={doSign}><PenLine className="w-3.5 h-3.5" /> {tx({ vi: 'Ký bằng khóa thử', en: 'Sign with a practice key', zh: '用练习密钥签名' })}</button>
        {signed && seen && (
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-ink-500">{tx({ vi: 'Giao dịch đã ký (dạng thô, chưa phát lên mạng)', en: 'Signed transaction (raw, not broadcast)', zh: '已签名交易（原始数据，未广播）' })}</p>
              <Mono>{signed.raw}</Mono>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {tx({ vi: 'Kẻ xấu ở giữa sửa:', en: 'A man in the middle changes:', zh: '中间人修改：' })}
              <Seg size="xs" value={tamper} onChange={setTamper} options={[{ id: 'none', label: tx({ vi: 'Không sửa', en: 'Nothing', zh: '不改' }) }, { id: 'value', label: tx({ vi: 'Số tiền ×100', en: 'Amount ×100', zh: '金额 ×100' }) }, { id: 'nonce', label: 'Nonce +1' }, { id: 'chain', label: tx({ vi: 'Phát lại trên mạng chính', en: 'Replay on mainnet', zh: '在主网重放' }) }]} />
            </div>
            <dl>
              <Row label="txHash"><code className="font-mono text-xs break-all">{seen.hash}</code></Row>
              <Row label={tx({ vi: 'Người ký thật', en: 'Real signer', zh: '真正的签名者' })}><code className="font-mono text-xs break-all">{acc.address}</code></Row>
              <Row label={tx({ vi: 'Mạng khôi phục ra', en: 'Network recovers', zh: '网络恢复出' })}><code className={`font-mono text-xs break-all ${intact ? '' : 'text-red-700 dark:text-red-400 font-bold'}`}>{seen.from}</code></Row>
            </dl>
            <Note tone={intact ? 'good' : 'bad'}>{intact ? tx({ vi: 'Khớp người ký. Mạng sẽ nhận giao dịch này nếu ví có đủ tiền.', en: 'The signer matches. The network would accept this if the wallet had funds.', zh: '与签名者一致。若钱包有余额，网络会接受该交易。' }) : tx({ vi: 'Ra một địa chỉ lạ, gần như chắc chắn trống tiền nên mạng từ chối. Bạn vẫn an toàn dù kẻ xấu có được giao dịch đã ký.', en: 'A random address comes out, almost certainly empty, so the network rejects it. You stay safe even if someone captures your signed transaction.', zh: '恢复出一个随机地址，几乎肯定没有余额，网络会拒绝。即使有人截获你已签名的交易，你依然安全。' })}</Note>
          </div>
        )}
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.tx} onPass={onPass} done={done} />
    </div>
  );
};
