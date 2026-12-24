/**
 * Thành phần giao diện dùng chung cho các bài Mô phỏng Blockchain:
 * bộ đào bất đồng bộ có đo tốc độ, hộp giải thích, câu đố, thẻ khối, trình sửa chuỗi.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Blocks, CheckCircle2, Lightbulb, Link2, Loader2, Pickaxe, Wand2, XCircle } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { computeChain, difficultyPrefix, mineRange, type BlockInput, type ComputedBlock } from './blockchainSimService.ts';

/* ----------------------------- Đào bất đồng bộ ----------------------------- */

/** Mỗi lượt chỉ đào trong khoảng thời gian này rồi nhường trình duyệt vẽ lại. */
const FRAME_BUDGET_MS = 28;

export interface MinerStats {
  attempts: number;
  ms: number;
  /** Tốc độ băm (hash/giây) của lần đào gần nhất. */
  hashRate: number;
}

export function useMiner() {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [last, setLast] = useState<MinerStats | null>(null);
  const cancelRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelRef.current = true;
    };
  }, []);

  const mine = useCallback(
    (key: string, number: number, data: string, prev: string, difficulty: number): Promise<number | null> =>
      new Promise((resolve) => {
        cancelRef.current = false;
        setBusyKey(key);
        setAttempts(0);
        let start = 0;
        let batch = 2_000;
        const t0 = performance.now();
        const finish = (nonce: number | null, tried: number) => {
          const ms = Math.max(1, performance.now() - t0);
          if (mountedRef.current) {
            setBusyKey(null);
            setAttempts(tried);
            setLast({ attempts: tried, ms, hashRate: (tried / ms) * 1000 });
          }
          resolve(nonce);
        };
        const step = () => {
          if (cancelRef.current || !mountedRef.current) {
            finish(null, start);
            return;
          }
          const frameStart = performance.now();
          while (performance.now() - frameStart < FRAME_BUDGET_MS) {
            const r = mineRange(number, data, prev, difficulty, start, batch);
            if (r.found) {
              finish(r.nonce, r.nonce + 1);
              return;
            }
            start = r.nonce;
          }
          batch = Math.min(50_000, batch * 2);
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

  return { busyKey, attempts, last, mine, cancel };
}

export type Miner = ReturnType<typeof useMiner>;

/* --------------------------------- Định dạng --------------------------------- */

export function fmtNum(n: number, digits = 0): string {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

/** Rút gọn số lớn: 1,2 nghìn / 3,4 triệu / 5,6 tỷ. */
export function fmtCompact(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const locale = tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

export function fmtHashRate(hps: number): string {
  if (!Number.isFinite(hps) || hps <= 0) return '—';
  const units = ['H/s', 'kH/s', 'MH/s', 'GH/s', 'TH/s', 'PH/s', 'EH/s', 'ZH/s'];
  let u = 0;
  let v = hps;
  while (v >= 1000 && u < units.length - 1) {
    v /= 1000;
    u++;
  }
  return `${fmtNum(v, v < 10 ? 2 : v < 100 ? 1 : 0)} ${units[u]}`;
}

export function fmtDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '∞';
  if (seconds < 1) return tx({ vi: 'dưới 1 giây', en: 'under 1 second', zh: '不到 1 秒' });
  if (seconds < 90) return `${fmtNum(seconds, 0)} ${tx({ vi: 'giây', en: 'sec', zh: '秒' })}`;
  if (seconds < 5400) return `${fmtNum(seconds / 60, 1)} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}`;
  if (seconds < 172800) return `${fmtNum(seconds / 3600, 1)} ${tx({ vi: 'giờ', en: 'hours', zh: '小时' })}`;
  if (seconds < 3.15e7 * 2) return `${fmtNum(seconds / 86400, 0)} ${tx({ vi: 'ngày', en: 'days', zh: '天' })}`;
  return `${fmtCompact(seconds / 3.15e7)} ${tx({ vi: 'năm', en: 'years', zh: '年' })}`;
}

/* --------------------------------- Khung chung --------------------------------- */

export const Explain: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div data-rp="explain" className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 p-4 space-y-2 text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
    <h2 className="font-bold text-base sm:text-lg text-[#146EBE] dark:text-sky-300">{title}</h2>
    {children}
  </div>
);

export const TryIt: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p data-rp="tryit" className="flex items-start gap-1.5 text-xs rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-3 py-2 text-amber-900 dark:text-amber-200">
    <Lightbulb className="w-4 h-4 shrink-0 mt-px" />
    <span>{children}</span>
  </p>
);

export const Panel: React.FC<{ title?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-3 bg-white dark:bg-ink-950 ${className}`}>
    {title && <h3 className="font-bold text-sm inline-flex items-center gap-1.5">{title}</h3>}
    {children}
  </div>
);

export const Stat: React.FC<{ label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: 'default' | 'good' | 'bad' }> = ({ label, value, hint, tone = 'default' }) => (
  <div data-rp="stat" data-tone={tone} className="rounded-lg border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-3 py-2 min-w-0">
    <div className="text-[10px] uppercase tracking-wide text-ink-500 font-semibold truncate">{label}</div>
    <div className={`text-sm sm:text-base font-bold tabular-nums truncate ${tone === 'good' ? 'text-emerald-700 dark:text-emerald-400' : tone === 'bad' ? 'text-red-700 dark:text-red-400' : ''}`}>{value}</div>
    {hint && <div className="text-[10px] text-ink-500 truncate">{hint}</div>}
  </div>
);

export const HashText: React.FC<{ value: string; difficulty?: number; className?: string }> = ({ value, difficulty, className = '' }) => {
  const n = difficulty ?? 0;
  const head = value.slice(0, n);
  const ok = n > 0 && head === difficultyPrefix(n);
  return (
    <code className={`block break-all font-mono text-[11px] leading-snug ${className}`}>
      {n > 0 && <span className={ok ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 font-bold'}>{head}</span>}
      {value.slice(n)}
    </code>
  );
};

export const inputCls = 'rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1 text-xs';
export const btnPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5a9c] disabled:opacity-60 text-white text-xs font-bold px-3 py-2';
export const btnGhost = 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] disabled:opacity-50 text-xs font-semibold px-3 py-2';

/* --------------------------------- Câu đố --------------------------------- */

export interface QuizItem {
  q: string;
  options: string[];
  correct: number;
  why: string;
}

/** Câu đố cuối bài. Gọi `onPass` một lần khi mọi câu đã được chọn đúng. */
export const Quiz: React.FC<{ items: QuizItem[]; onPass?: () => void; done?: boolean }> = ({ items, onPass, done }) => {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const firedRef = useRef(false);
  const allSolved = items.every((_, i) => solved[i]);
  useEffect(() => {
    if (allSolved && !firedRef.current) {
      firedRef.current = true;
      onPass?.();
    }
  }, [allSolved, onPass]);

  return (
    <div data-rp="quiz" className="rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold text-sm">{tx({ vi: 'Kiểm tra nhanh', en: 'Quick check', zh: '快速测验' })}</h3>
        <span className="text-[11px] text-ink-500">
          {tx({ vi: 'Trả lời đúng tất cả để hoàn thành bài.', en: 'Answer every question correctly to complete the lesson.', zh: '全部答对即可完成本课。' })}
        </span>
        {(done || allSolved) && (
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> {tx({ vi: 'Đã hoàn thành', en: 'Completed', zh: '已完成' })}
          </span>
        )}
      </div>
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
                const state =
                  p === undefined ? '' : oi === it.correct && chosen ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : chosen ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : '';
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => {
                      setPicked((s) => ({ ...s, [qi]: oi }));
                      if (oi === it.correct) setSolved((s) => ({ ...s, [qi]: true }));
                    }}
                    className={`text-left text-xs px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] ${state}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {p !== undefined && (
              <p className={`text-xs ${p === it.correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {p === it.correct ? tx({ vi: 'Chính xác. ', en: 'Correct. ', zh: '正确。' }) + it.why : tx({ vi: 'Chưa đúng, thử lại nhé.', en: 'Not quite, try again.', zh: '不对，再试一次。' })}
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

export const BlockCard: React.FC<BlockCardProps> = ({ block, difficulty, mining, attempts, onNonce, onData, onMine, showPrev = true, dataEditor, compact }) => (
  <div
    className={`rounded-xl border-2 p-3 space-y-2 shrink-0 transition-colors ${compact ? 'w-64' : 'w-72 sm:w-80'} ${
      block.valid ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30' : 'border-red-400 bg-red-50 dark:bg-red-950/30'
    }`}
  >
    <div className="flex items-center justify-between text-xs font-bold">
      <span className="inline-flex items-center gap-1">
        <Blocks className="w-4 h-4" /> {tx({ vi: 'Khối', en: 'Block', zh: '区块' })} #{block.number}
      </span>
      <span className={`inline-flex items-center gap-1 ${block.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
        {block.valid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
        {block.valid ? tx({ vi: 'Hợp lệ', en: 'Valid', zh: '有效' }) : tx({ vi: 'Không hợp lệ', en: 'Invalid', zh: '无效' })}
      </span>
    </div>
    <label className="block text-[11px] font-semibold">
      Nonce
      <input
        type="number"
        min={0}
        value={block.nonce}
        onChange={(e) => onNonce(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        className={`mt-0.5 w-full font-mono ${inputCls}`}
      />
    </label>
    {dataEditor ?? (
      <label className="block text-[11px] font-semibold">
        {tx({ vi: 'Dữ liệu', en: 'Data', zh: '数据' })}
        <textarea value={block.data} onChange={(e) => onData?.(e.target.value)} rows={compact ? 2 : 3} className={`mt-0.5 w-full ${inputCls}`} />
      </label>
    )}
    {showPrev && (
      <div className="text-[11px]">
        <span className="font-semibold">{tx({ vi: 'Hash khối trước', en: 'Previous hash', zh: '前一区块哈希' })}</span>
        <HashText value={block.prev} />
      </div>
    )}
    <div className="text-[11px]">
      <span className="font-semibold">Hash</span>
      <HashText value={block.hash} difficulty={difficulty} />
    </div>
    <button type="button" onClick={onMine} disabled={mining} className={`w-full ${btnPrimary} py-1.5`}>
      {mining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Pickaxe className="w-3.5 h-3.5" />}
      {mining ? `${tx({ vi: 'Đang đào', en: 'Mining', zh: '挖矿中' })}… ${fmtNum(attempts)}` : tx({ vi: 'Đào (Mine)', en: 'Mine', zh: '挖矿 (Mine)' })}
    </button>
  </div>
);

/* ------------------------------ Trình sửa chuỗi khối ------------------------------ */

/**
 * Đào lại lần lượt mọi khối không hợp lệ từ trái sang phải. Khối sau dùng
 * hash mới của khối trước nên phải đào tuần tự.
 */
export async function mineAllInvalid(
  id: string,
  blocks: BlockInput[],
  difficulty: number,
  miner: Miner,
  commit: (i: number, nonce: number) => void,
): Promise<void> {
  const local = blocks.map((b) => ({ ...b }));
  for (let i = 0; i < local.length; i++) {
    const chain = computeChain(local, difficulty);
    if (chain[i].valid) continue;
    const nonce = await miner.mine(`${id}-${i}`, chain[i].number, chain[i].data, chain[i].prev, difficulty);
    if (nonce === null) return;
    local[i].nonce = nonce;
    commit(i, nonce);
  }
}

interface ChainEditorProps {
  id: string;
  blocks: BlockInput[];
  setBlocks: React.Dispatch<React.SetStateAction<BlockInput[]>>;
  difficulty: number;
  miner: Miner;
  compact?: boolean;
}

export const ChainEditor: React.FC<ChainEditorProps> = ({ id, blocks, setBlocks, difficulty, miner, compact }) => {
  const chain = useMemo(() => computeChain(blocks, difficulty), [blocks, difficulty]);
  const invalid = chain.filter((b) => !b.valid).length;
  const update = (i: number, patch: Partial<BlockInput>) => setBlocks((bs) => bs.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const busy = miner.busyKey !== null && miner.busyKey.startsWith(`${id}-`);
  return (
    <div className="space-y-2">
      {chain.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className={invalid ? 'font-semibold text-red-700 dark:text-red-400' : 'font-semibold text-emerald-700 dark:text-emerald-400'}>
            {invalid
              ? tx({ vi: `${invalid} khối không hợp lệ`, en: `${invalid} invalid block(s)`, zh: `${invalid} 个区块无效` })
              : tx({ vi: 'Cả chuỗi hợp lệ', en: 'The whole chain is valid', zh: '整条链有效' })}
          </span>
          {invalid > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => mineAllInvalid(id, blocks, difficulty, miner, (i, nonce) => update(i, { nonce }))}
              className="inline-flex items-center gap-1 font-semibold text-[#146EBE] disabled:opacity-50"
            >
              <Wand2 className="w-3.5 h-3.5" /> {tx({ vi: 'Đào lại cả chuỗi', en: 'Re-mine the whole chain', zh: '重新挖出整条链' })}
            </button>
          )}
        </div>
      )}
      <div className="flex gap-2 overflow-x-auto pb-2 items-stretch snap-x">
        {chain.map((b, i) => (
          <React.Fragment key={b.number}>
            {i > 0 && <Link2 className={`w-5 h-5 self-center shrink-0 ${chain[i - 1].valid && b.valid ? 'text-emerald-500' : 'text-red-400'}`} />}
            <div className="snap-start">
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
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const DEFAULT_CHAIN_DATA = ['', 'Lop Kinh te so', 'NTTU', 'Blockchain 101', 'VNEconomics'];

/** Thanh ngang đơn giản cho biểu đồ cột. */
export const Bar: React.FC<{ value: number; max: number; color?: string; label?: React.ReactNode }> = ({ value, max, color = '#146EBE', label }) => (
  <div className="flex items-center gap-2 text-[11px]">
    <div className="flex-1 h-3 rounded bg-paper-200 dark:bg-ink-800 overflow-hidden">
      <div className="h-full rounded" style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`, background: color }} />
    </div>
    {label !== undefined && <span className="w-20 text-right tabular-nums">{label}</span>}
  </div>
);
