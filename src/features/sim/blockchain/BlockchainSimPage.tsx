/**
 * Trang Mô phỏng Blockchain cho sinh viên (/mo-phong/blockchain/).
 * - /mo-phong/blockchain/            : tổng quan, lộ trình 12 bài, Bitcoin trực tiếp, FAQ
 * - /mo-phong/blockchain/<slug-bài>/ : từng bài thực hành
 * Tiến độ học lưu trên trình duyệt (localStorage), không cần đăng nhập.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Blocks,
  CheckCircle2,
  ChevronDown,
  Coins,
  Gauge,
  GitFork,
  Hash,
  Inbox,
  KeyRound,
  Layers,
  Link2,
  Network,
  Pickaxe,
  RotateCcw,
  Scale,
  Timer,
} from 'lucide-react';
import { useTranslation } from '../../../core/i18n/index.ts';
import { tx } from '../../../core/i18n/i18nService.ts';
import { useSEO } from '../../../core/seo/useSEO.ts';
import { recordLearningActivity } from '../../game/vneGameService.ts';
import { DEFAULT_DIFFICULTY, MAX_DIFFICULTY, MIN_DIFFICULTY } from './blockchainSimService.ts';
import { BLOCKCHAIN_FAQ, BLOCKCHAIN_LESSONS, LESSON_GROUPS, lessonBySlug, lessonIndex, type LessonId, type LessonMeta } from './blockchainContent.ts';
import { useMiner } from './blockchainUi.tsx';
import { LabReport } from '../report/LabReport.tsx';
import { BitcoinLivePanel } from './BitcoinLivePanel.tsx';
import { BlockLesson, ChainLesson, DistributedLesson, HashLesson, type LessonProps } from './lessonsFoundation.tsx';
import { CoinbaseLesson, KeysLesson, MerkleLesson, TokensLesson } from './lessonsCrypto.tsx';
import { ConsensusLesson, HalvingLesson, MempoolLesson, PosLesson } from './lessonsNetwork.tsx';
import { useBitcoinLive } from './useBitcoinLive.ts';

const BASE = '/mo-phong/blockchain/';
const PROGRESS_KEY = 'vne_blockchain_progress_v1';

const LESSON_ICONS: Record<LessonId, React.ComponentType<{ className?: string }>> = {
  hash: Hash,
  block: Blocks,
  chain: Link2,
  distributed: Network,
  tokens: Coins,
  coinbase: Pickaxe,
  keys: KeyRound,
  merkle: Layers,
  mempool: Inbox,
  consensus: GitFork,
  halving: Timer,
  pos: Scale,
};

const LESSON_COMPONENTS: Record<LessonId, React.FC<LessonProps>> = {
  hash: HashLesson,
  block: BlockLesson,
  chain: ChainLesson,
  distributed: DistributedLesson,
  tokens: TokensLesson,
  coinbase: CoinbaseLesson,
  keys: KeysLesson,
  merkle: MerkleLesson,
  mempool: MempoolLesson,
  consensus: ConsensusLesson,
  halving: HalvingLesson,
  pos: PosLesson,
};

/** Các bài có nút Đào, cần thanh chọn độ khó. */
const MINING_LESSONS = new Set<LessonId>(['block', 'chain', 'distributed', 'tokens', 'coinbase']);

function useProgress() {
  const [done, setDone] = useState<Set<LessonId>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const arr = raw ? (JSON.parse(raw) as string[]) : [];
      return new Set(arr.filter((id): id is LessonId => BLOCKCHAIN_LESSONS.some((l) => l.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<LessonId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: LessonId) => {
    setDone((s) => {
      if (s.has(id)) return s;
      const next = new Set(s);
      next.add(id);
      save(next);
      recordLearningActivity('lab');
      return next;
    });
  }, []);
  const reset = useCallback(() => {
    setDone(new Set());
    save(new Set());
  }, []);
  return { done, mark, reset };
}

const ProgressBar: React.FC<{ done: number; total: number; light?: boolean }> = ({ done, total, light }) => (
  <div className="space-y-1">
    <div className={`flex justify-between text-[11px] font-semibold ${light ? 'text-sky-100' : ''}`}>
      <span>{tx({ vi: 'Tiến độ của bạn', en: 'Your progress', zh: '你的进度' })}</span>
      <span className="tabular-nums">
        {done}/{total} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
      </span>
    </div>
    <div className={`h-2 rounded-full overflow-hidden ${light ? 'bg-white/20' : 'bg-paper-200 dark:bg-ink-800'}`}>
      <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  </div>
);

const LessonCard: React.FC<{ lesson: LessonMeta; index: number; done: boolean }> = ({ lesson, index, done }) => {
  const Icon = LESSON_ICONS[lesson.id];
  return (
    <Link
      to={`${BASE}${lesson.slug}/`}
      className={`group rounded-xl border p-3 flex gap-3 items-start transition-colors hover:border-[#146EBE] ${
        done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'
      }`}
    >
      <span className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-sky-100 dark:bg-sky-950 text-[#146EBE]'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {lesson.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#146EBE]">{tx(lesson.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(lesson.summary)}</span>
      </span>
    </Link>
  );
};

const Faq: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="space-y-2" aria-labelledby="bc-faq">
      <h2 id="bc-faq" className="font-bold text-lg">{tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}</h2>
      {BLOCKCHAIN_FAQ.map((f, i) => (
        <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" aria-expanded={open === i}>
            {tx(f.q)}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-3 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{tx(f.a)}</p>}
        </div>
      ))}
    </section>
  );
};

const Attribution: React.FC = () => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3">
    {tx({ vi: 'Các bài 1 đến 7 dựa trên cách trình bày của Blockchain Demo (Anders Brownworth, giấy phép MIT); bài 8 đến 12 do VNEconomics phát triển. Công thức bài 10 theo sách trắng Bitcoin (Satoshi Nakamoto, 2008). Dữ liệu Bitcoin thật từ mempool.space. Mô phỏng đã lược bớt so với mạng thật, chỉ dùng cho học tập.', en: 'Lessons 1 to 7 follow the presentation of Blockchain Demo (Anders Brownworth, MIT License); lessons 8 to 12 were developed by VNEconomics. The lesson 10 formula comes from the Bitcoin whitepaper (Satoshi Nakamoto, 2008). Real Bitcoin data from mempool.space. The simulation is simplified compared with real networks and is for learning only.', zh: '第 1 至 7 课参考 Blockchain Demo（Anders Brownworth，MIT 许可证）的展示方式；第 8 至 12 课由 VNEconomics 开发。第 10 课公式出自比特币白皮书（中本聪，2008）。真实比特币数据来自 mempool.space。本模拟相比真实网络有所简化，仅供学习。' })}{' '}
    <a href="https://github.com/anders94/blockchain-demo" target="_blank" rel="noopener noreferrer" className="underline">
      github.com/anders94/blockchain-demo
    </a>
    {' · '}
    <a href="https://bitcoin.org/bitcoin.pdf" target="_blank" rel="noopener noreferrer" className="underline">
      bitcoin.org/bitcoin.pdf
    </a>
  </p>
);

/* --------------------------------- Trang tổng quan --------------------------------- */

const Overview: React.FC<{ done: Set<LessonId>; onReset: () => void; live: ReturnType<typeof useBitcoinLive> }> = ({ done, onReset, live }) => {
  const next = BLOCKCHAIN_LESSONS.find((l) => !done.has(l.id)) ?? BLOCKCHAIN_LESSONS[0];
  const totalMin = BLOCKCHAIN_LESSONS.reduce((s, l) => s + l.minutes, 0);
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#123A5E] to-[#146EBE] text-white p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
            {tx({ vi: 'Chạy trên trình duyệt, không cần ví, miễn phí', en: 'Runs in your browser, no wallet, free', zh: '浏览器内运行，无需钱包，免费' })}
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Mô phỏng Blockchain: tự tay hiểu blockchain vận hành thế nào', en: 'Blockchain Simulator: see for yourself how a blockchain works', zh: '区块链模拟器：亲手理解区块链如何运作' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-100/90 max-w-3xl">
          {tx({ vi: `12 bài thực hành, khoảng ${totalMin} phút: từ hàm băm, đào khối, chuỗi chống sửa, chữ ký số, cây Merkle tới phí giao dịch, tấn công 51%, halving và Proof of Stake. Mỗi bài tự tay thao tác, có câu hỏi kiểm tra, so sánh với dữ liệu Bitcoin thật.`, en: `12 hands-on lessons, about ${totalMin} minutes: from hashing, mining and tamper-evident chains to signatures, Merkle trees, fees, 51% attacks, halving and Proof of Stake. Every lesson is interactive, ends with a quick check and is compared with real Bitcoin data.`, zh: `12 个动手实验，约 ${totalMin} 分钟：从哈希、挖矿、防篡改链、数字签名、Merkle 树，到手续费、51% 攻击、减半和权益证明。每课均可亲手操作，附测验，并与真实比特币数据对比。` })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={BLOCKCHAIN_LESSONS.length} light />
          <Link to={`${BASE}${next.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#0F3A66] hover:bg-sky-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0 ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' }) : done.size >= BLOCKCHAIN_LESSONS.length ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' }) : tx({ vi: `Học tiếp bài ${lessonIndex(next.id) + 1}`, en: `Continue with lesson ${lessonIndex(next.id) + 1}`, zh: `继续第 ${lessonIndex(next.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {done.size >= BLOCKCHAIN_LESSONS.length && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 12 bài.', en: 'Congratulations! You have finished all 12 lessons.', zh: '恭喜！你已完成全部 12 课。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Thử áp dụng trên mạng thử nghiệm: đúc chứng chỉ NFT 0 đồng hoặc giao dịch token testnet.', en: 'Put it into practice on a testnet: mint a free certificate NFT or trade testnet tokens.', zh: '到测试网实践一下：免费铸造证书 NFT 或交易测试网代币。' })}</p>
          </div>
          <Link to="/web3-hub/" className="text-xs font-bold text-[#146EBE]">{tx({ vi: 'Xưởng đúc NFT testnet', en: 'Testnet NFT studio', zh: '测试网 NFT 工坊' })} →</Link>
          <Link to="/mo-phong/defi-lab/" className="text-xs font-bold text-[#146EBE]">DeFi Lab →</Link>
        </div>
      )}

      <section className="space-y-4" aria-labelledby="bc-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="bc-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Lộ trình 12 bài', en: 'The 12-lesson path', zh: '12 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={onReset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        {LESSON_GROUPS.map((g) => (
          <div key={g.id} className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-ink-500">{tx(g.title)}</h3>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
              {BLOCKCHAIN_LESSONS.filter((l) => l.group === g.id).map((l) => (
                <LessonCard key={l.id} lesson={l} index={lessonIndex(l.id)} done={done.has(l.id)} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <BitcoinLivePanel data={live.data} loading={live.loading} error={live.error} />
      <Faq />
      <Attribution />
    </div>
  );
};

/* --------------------------------- Trang một bài --------------------------------- */

const LessonView: React.FC<{ lesson: LessonMeta; done: Set<LessonId>; mark: (id: LessonId) => void; live: ReturnType<typeof useBitcoinLive> }> = ({ lesson, done, mark, live }) => {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [resetKey, setResetKey] = useState(0);
  const miner = useMiner();
  const idx = lessonIndex(lesson.id);
  const prev = BLOCKCHAIN_LESSONS[idx - 1];
  const next = BLOCKCHAIN_LESSONS[idx + 1];
  const Body = LESSON_COMPONENTS[lesson.id];
  const onPass = useCallback(() => mark(lesson.id), [mark, lesson.id]);
  const { cancel } = miner;

  useEffect(() => {
    cancel();
    window.scrollTo({ top: 0 });
  }, [lesson.id, cancel]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#123A5E] to-[#146EBE] text-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Mô phỏng Blockchain', en: 'Blockchain Simulator', zh: '区块链模拟器' })}
          </Link>
          <span className="text-sky-100/80">
            {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{BLOCKCHAIN_LESSONS.length}
            {tx({ vi: '', en: '', zh: ' 课' })} · {lesson.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
          </span>
        </div>
        <ProgressBar done={done.size} total={BLOCKCHAIN_LESSONS.length} light />
        <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {BLOCKCHAIN_LESSONS.map((l, i) => {
            const Icon = LESSON_ICONS[l.id];
            const active = l.id === lesson.id;
            return (
              <Link
                key={l.id}
                to={`${BASE}${l.slug}/`}
                title={tx(l.title)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  active ? 'bg-white text-[#0F3A66] border-white' : done.has(l.id) ? 'bg-emerald-500/25 border-emerald-300/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'
                }`}
              >
                {done.has(l.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                <span className={active ? '' : 'hidden md:inline'}>{i + 1}. {tx(l.title)}</span>
                {!active && <span className="md:hidden">{i + 1}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {MINING_LESSONS.has(lesson.id) && (
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs rounded-xl border border-paper-300 dark:border-ink-700 px-3 sm:px-4 py-2.5 bg-white dark:bg-ink-950">
          <span className="font-semibold inline-flex items-center gap-1">
            <Gauge className="w-4 h-4" /> {tx({ vi: 'Độ khó (số chữ số 0 đầu hash):', en: 'Difficulty (leading zeros in the hash):', zh: '难度（哈希开头 0 的个数）：' })}
          </span>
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
          <span className="text-ink-500 basis-full sm:basis-auto">
            {tx({ vi: 'Đổi độ khó thì khối cũ có thể chuyển đỏ: hãy đào lại. Độ khó 5 có thể mất vài giây mỗi khối.', en: 'Changing the difficulty can turn existing blocks red: mine them again. Difficulty 5 can take several seconds per block.', zh: '更改难度后旧区块可能变红：请重新挖矿。难度 5 每个区块可能需要几秒钟。' })}
          </span>
          <button
            type="button"
            onClick={() => {
              miner.cancel();
              setResetKey((k) => k + 1);
            }}
            className="sm:ml-auto inline-flex items-center gap-1 font-semibold text-[#146EBE]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Làm lại bài này', en: 'Reset this lesson', zh: '重置本课' })}
          </button>
        </div>
      )}

      <LabReport path={`blockchain/${lesson.slug}`} labName={tx({ vi: 'Mô phỏng Blockchain', en: 'Blockchain Simulator', zh: '区块链模拟器' })} lessonTitle={tx(lesson.title)} passed={done.has(lesson.id)} ownAi>
        <div key={`${lesson.id}-${resetKey}`}>
          <Body difficulty={difficulty} miner={miner} live={live.data} done={done.has(lesson.id)} onPass={onPass} />
        </div>
      </LabReport>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        {prev ? (
          <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-4 py-2.5 text-sm font-semibold">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> {tx(prev.title)}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5a9c] text-white px-4 py-2.5 text-sm font-bold">
            <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> {tx(next.title)} <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
            <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
          </Link>
        )}
      </div>

      {(lesson.id === 'chain' || lesson.id === 'distributed') && <BitcoinLivePanel data={live.data} loading={live.loading} error={live.error} compact />}
      <Attribution />
    </div>
  );
};

/* --------------------------------- Trang chính --------------------------------- */

export const BlockchainSimPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const lesson = lessonBySlug(slug);
  const { done, mark, reset } = useProgress();
  const live = useBitcoinLive();

  const seoTitle = lesson
    ? `${tx(lesson.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${lessonIndex(lesson.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${tx({ vi: 'Mô phỏng Blockchain | VNEconomics', en: 'Blockchain Simulator | VNEconomics', zh: '区块链模拟器 | VNEconomics' })}`
    : tx({ vi: 'Mô phỏng Blockchain cho sinh viên: 12 bài từ Hash, Đào, Merkle đến 51% và PoS | VNEconomics', en: 'Blockchain Simulator for Students: 12 lessons from hashing and mining to Merkle trees, 51% attacks and PoS | VNEconomics', zh: '学生区块链模拟器：从哈希、挖矿到 Merkle 树、51% 攻击与 PoS 的 12 课 | VNEconomics' });
  const seoDesc = lesson
    ? `${tx(lesson.summary)} ${tx({ vi: 'Thực hành tương tác trên trình duyệt, có câu hỏi kiểm tra, miễn phí cho sinh viên.', en: 'Interactive in your browser, with a quick check, free for students.', zh: '浏览器内互动练习，附测验，学生免费使用。' })}`
    : tx({ vi: '12 bài thực hành trên trình duyệt: hàm băm SHA-256, đào Proof of Work, chuỗi chống sửa, mạng phân tán, giao dịch, coinbase, chữ ký số, cây Merkle, mempool và phí, fork và tấn công 51%, halving và độ khó, Proof of Stake. Kèm dữ liệu Bitcoin thật.', en: '12 hands-on browser lessons: SHA-256 hashing, Proof of Work mining, tamper-evident chains, distributed peers, transactions, coinbase, digital signatures, Merkle trees, mempool and fees, forks and 51% attacks, halving and difficulty, Proof of Stake. With live Bitcoin data.', zh: '12 个浏览器内动手实验：SHA-256 哈希、工作量证明挖矿、防篡改链、分布式节点、交易、coinbase、数字签名、Merkle 树、交易池与手续费、分叉与 51% 攻击、减半与难度、权益证明，并附真实比特币数据。' });
  const canonical = lesson ? `${BASE}${lesson.slug}/` : BASE;

  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    if (lesson) {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: tx(lesson.title),
          description: tx(lesson.summary),
          url: `${url}${lesson.slug}/`,
          learningResourceType: 'Interactive simulation',
          educationalLevel: 'Beginner',
          timeRequired: `PT${lesson.minutes}M`,
          isAccessibleForFree: true,
          inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
          isPartOf: { '@type': 'Course', name: tx({ vi: 'Mô phỏng Blockchain cho sinh viên', en: 'Blockchain Simulator for Students', zh: '学生区块链模拟器' }), url },
        },
      ];
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: tx({ vi: 'Mô phỏng Blockchain cho sinh viên', en: 'Blockchain Simulator for Students', zh: '学生区块链模拟器' }),
        description: seoDesc,
        url,
        isAccessibleForFree: true,
        inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${BLOCKCHAIN_LESSONS.reduce((s, l) => s + l.minutes, 0)}M` },
        syllabusSections: BLOCKCHAIN_LESSONS.map((l) => ({ '@type': 'Syllabus', name: tx(l.title), description: tx(l.summary), url: `${url}${l.slug}/` })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: BLOCKCHAIN_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id, seoDesc]);

  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !lesson) return <Navigate to={BASE} replace />;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      {lesson ? <LessonView lesson={lesson} done={done} mark={mark} live={live} /> : <Overview done={done} onReset={reset} live={live} />}
    </div>
  );
};

export default BlockchainSimPage;
