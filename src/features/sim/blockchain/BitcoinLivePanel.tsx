/**
 * Bảng "Bitcoin đang chạy": khối thật mới nhất nối với nhau bằng hash khối trước,
 * cùng số liệu mạng (độ khó, hashrate, phí, kỳ điều chỉnh, halving).
 */
import React from 'react';
import { Activity, ExternalLink, Link2, Loader2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SATS_PER_BTC, blockSubsidySats, leadingZeros, nextHalvingHeight } from './blockchainSimService.ts';
import { HashText, Stat, fmtDuration, fmtHashRate, fmtNum } from './blockchainUi.tsx';
import type { BtcLive } from './useBitcoinLive.ts';

function ago(ts: number): string {
  const s = Math.max(0, Date.now() / 1000 - ts);
  if (s < 60) return tx({ vi: 'vừa xong', en: 'just now', zh: '刚刚' });
  if (s < 3600) return tx({ vi: `${Math.floor(s / 60)} phút trước`, en: `${Math.floor(s / 60)} min ago`, zh: `${Math.floor(s / 60)} 分钟前` });
  return tx({ vi: `${Math.floor(s / 3600)} giờ trước`, en: `${Math.floor(s / 3600)} h ago`, zh: `${Math.floor(s / 3600)} 小时前` });
}

export const BitcoinLivePanel: React.FC<{ data: BtcLive | null; loading: boolean; error: boolean; compact?: boolean }> = ({ data, loading, error, compact }) => {
  const blocks = data?.blocks ?? [];
  const btc = data?.btc;
  const tip = blocks[0];
  const height = tip?.height ?? btc?.height ?? 0;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-4" aria-labelledby="btc-live-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="btc-live-title" className="font-bold text-base sm:text-lg inline-flex items-center gap-2">
          <span className="relative flex w-2.5 h-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full ${tip ? 'bg-emerald-400 animate-ping opacity-60' : 'bg-ink-300'}`} />
            <span className={`relative inline-flex w-2.5 h-2.5 rounded-full ${tip ? 'bg-emerald-500' : 'bg-ink-400'}`} />
          </span>
          {tx({ vi: 'Blockchain thật đang chạy: Bitcoin', en: 'A real blockchain, live: Bitcoin', zh: '真实区块链实时运行：比特币' })}
        </h2>
        <span className="text-[11px] text-ink-500">
          {tx({ vi: 'Nguồn: mempool.space, cập nhật mỗi phút', en: 'Source: mempool.space, refreshed every minute', zh: '来源：mempool.space，每分钟更新' })}
        </span>
        {loading && !data && <Loader2 className="w-4 h-4 animate-spin text-ink-400" />}
      </div>

      {!data && !loading && error && (
        <p className="text-xs text-ink-500">
          {tx({ vi: 'Chưa tải được dữ liệu Bitcoin lúc này. Các bài mô phỏng vẫn hoạt động bình thường.', en: 'Bitcoin data could not be loaded right now. The lessons still work normally.', zh: '暂时无法加载比特币数据，课程仍可正常使用。' })}
        </p>
      )}

      {(btc || tip) && (
        <div className={`grid grid-cols-2 ${compact ? 'sm:grid-cols-3' : 'sm:grid-cols-3 lg:grid-cols-6'} gap-2`}>
          <Stat label={tx({ vi: 'Khối mới nhất', en: 'Latest block', zh: '最新区块' })} value={height ? `#${fmtNum(height)}` : '—'} hint={tip ? ago(tip.time) : undefined} />
          <Stat label={tx({ vi: 'Sức đào toàn mạng', en: 'Network hash rate', zh: '全网算力' })} value={btc?.hashrate ? fmtHashRate(btc.hashrate) : '—'} />
          <Stat label={tx({ vi: 'Độ khó', en: 'Difficulty', zh: '难度' })} value={btc?.difficulty ? `${fmtNum(btc.difficulty / 1e12, 1)} T` : '—'} hint={btc?.retargetPct != null ? `${tx({ vi: 'Kỳ tới', en: 'Next', zh: '下期' })} ${btc.retargetPct > 0 ? '+' : ''}${fmtNum(btc.retargetPct, 1)}%` : undefined} />
          <Stat label={tx({ vi: 'Thời gian khối TB', en: 'Avg block time', zh: '平均出块时间' })} value={btc?.avgBlockSec ? fmtDuration(btc.avgBlockSec) : '—'} hint={tx({ vi: 'Mục tiêu 10 phút', en: 'Target 10 min', zh: '目标 10 分钟' })} />
          <Stat label={tx({ vi: 'Phí nhanh nhất', en: 'Fastest fee', zh: '最快费率' })} value={btc?.fastest ? `${fmtNum(btc.fastest, 1)} sat/vB` : '—'} hint={btc?.mempoolTx ? `${fmtNum(btc.mempoolTx)} ${tx({ vi: 'giao dịch chờ', en: 'waiting', zh: '笔待确认' })}` : undefined} />
          <Stat
            label={tx({ vi: 'Halving tiếp theo', en: 'Next halving', zh: '下次减半' })}
            value={height ? `${fmtNum(nextHalvingHeight(height) - height)} ${tx({ vi: 'khối', en: 'blocks', zh: '块' })}` : '—'}
            hint={height ? `${fmtNum(blockSubsidySats(height) / SATS_PER_BTC, 3)} → ${fmtNum(blockSubsidySats(nextHalvingHeight(height)) / SATS_PER_BTC, 4)} BTC` : undefined}
          />
        </div>
      )}

      {blocks.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2 snap-x items-stretch">
            {blocks.slice(0, compact ? 4 : 6).map((b, i, arr) => {
              const z = leadingZeros(b.hash);
              const linked = i < arr.length - 1 && arr[i + 1].hash === b.prev;
              return (
                <React.Fragment key={b.hash}>
                  <a
                    href={`https://mempool.space/block/${b.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="snap-start shrink-0 w-60 rounded-xl border-2 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-3 space-y-1.5 hover:border-[#146EBE] transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>#{fmtNum(b.height)}</span>
                      <span className="text-[10px] font-semibold text-ink-500">{ago(b.time)}</span>
                    </div>
                    <div className="text-[10px]">
                      <span className="font-semibold">Hash</span> <span className="text-ink-500">({z} {tx({ vi: 'số 0 đầu', en: 'leading zeros', zh: '个前导 0' })})</span>
                      <HashText value={b.hash} difficulty={z} className="text-[10px]" />
                    </div>
                    <div className="text-[10px]">
                      <span className="font-semibold">{tx({ vi: 'Hash khối trước', en: 'Previous hash', zh: '前一区块哈希' })}</span>
                      <code className="block font-mono truncate text-ink-600 dark:text-ink-400">{b.prev}</code>
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 text-[10px] text-ink-700 dark:text-ink-300">
                      <span>{fmtNum(b.txCount)} {tx({ vi: 'giao dịch', en: 'txs', zh: '笔交易' })}</span>
                      <span className="text-right">{fmtNum(b.size / 1e6, 2)} MB</span>
                      <span className="truncate">{b.pool || '—'}</span>
                      <span className="text-right">{b.reward ? `${fmtNum(b.reward / SATS_PER_BTC, 3)} BTC` : ''}</span>
                      <span className="col-span-2 truncate">Nonce {fmtNum(b.nonce)}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#146EBE] font-semibold">
                      mempool.space <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                  {i < arr.length - 1 && <Link2 className={`w-5 h-5 self-center shrink-0 ${linked ? 'text-emerald-500' : 'text-ink-300'}`} />}
                </React.Fragment>
              );
            })}
          </div>
          <p className="text-[11px] text-ink-500 inline-flex items-start gap-1.5">
            <Activity className="w-3.5 h-3.5 shrink-0 mt-px" />
            {tx({ vi: '"Hash khối trước" của mỗi khối trùng với hash của khối bên phải nó: đúng cơ chế bạn vừa thử ở bài 3. Hash thật bắt đầu bằng khoảng 19 số 0, nên toàn mạng phải thử hàng chục nghìn tỷ tỷ lần mỗi khối.', en: 'Each block’s previous hash equals the hash of the block to its right: exactly what you tried in lesson 3. Real hashes start with about 19 zeros, so the whole network must try tens of sextillions of times per block.', zh: '每个区块的"前一区块哈希"都等于其右侧区块的哈希：正是你在第 3 课中尝试的机制。真实哈希以约 19 个 0 开头，所以全网每个区块要尝试数千万亿亿次。' })}
          </p>
        </>
      )}
    </section>
  );
};
