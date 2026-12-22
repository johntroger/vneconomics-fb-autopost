import React, { useState } from 'react';
import { ArrowUpCircle, Calculator, Cpu, PlusCircle, Wrench } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { LineChart, Seg } from '../../sim/defi/defiLabUi.tsx';
import type { Tri } from '../hubContent.ts';
import { accruedYield, dailyOutput, decayOf, HARVEST_DAILY_CAP, MAX_ASSET_LEVEL, MIN_EFFICIENCY, paybackDays, UPGRADE_COST_PER_LEVEL } from '../hubModels.ts';
import { assetName, buySimAsset, harvestRoomToday, maintainAndHarvestAsset, SIM_ASSET_CATALOG, upgradeSimAsset } from '../vneGameService.ts';
import { Bar, BTN, BTN_GHOST, CARD, fmt, Heading, type SectionProps } from './hubUi.tsx';

type Kind = keyof typeof SIM_ASSET_CATALOG;
const KINDS = Object.keys(SIM_ASSET_CATALOG) as Kind[];
const COLORS: Record<Kind, string> = { validator_node: '#2563EB', ai_gpu_cluster: '#BE185D', digital_store: '#B45309', green_bond: '#047857' };
const NOTES: Record<Kind, Tri> = {
  validator_node: { vi: 'Sản lượng vừa phải, hao mòn trung bình.', en: 'Moderate output, average wear.', zh: '产量适中，损耗一般。' },
  ai_gpu_cluster: { vi: 'Sản lượng cao nhất nhưng xuống sức nhanh nhất.', en: 'Highest output, fastest wear.', zh: '产量最高，但损耗最快。' },
  digital_store: { vi: 'Sản lượng khá, cần ghé đều.', en: 'Solid output, needs regular visits.', zh: '产量较好，需要定期维护。' },
  green_bond: { vi: 'Sản lượng thấp, ít phải chăm.', en: 'Low output, little upkeep.', zh: '产量较低，几乎无需维护。' },
};
const VISITS = [6, 12, 24, 48];

export const AssetsSection: React.FC<SectionProps> = ({ hub, notify }) => {
  const [every, setEvery] = useState(24);
  const act = (r: { ok: boolean; message: string }) => {
    notify(r.ok, r.message);
    hub.refresh();
  };
  const room = harvestRoomToday(hub.sim);
  const fleet = hub.sim.assets.reduce((s, a) => s + dailyOutput(a.baseYieldPerHour * a.level, decayOf(a.kind), 24), 0);

  return (
    <div className="space-y-4">
      <section aria-labelledby="a-run" className={`${CARD} space-y-4`}>
        <Heading
          id="a-run"
          icon={<Cpu className="w-5 h-5 text-[#146EBE]" />}
          right={
            <span className="text-sm tabular-nums text-ink-700 dark:text-ink-400">
              {tx({ vi: 'Còn thu được hôm nay', en: 'Harvest left today', zh: '今日剩余可收获' })}: <strong>{room}/{HARVEST_DAILY_CAP}</strong>
            </span>
          }
        >
          {tx({ vi: 'Đang vận hành', en: 'Running now', zh: '运营中' })} ({hub.sim.assets.length})
        </Heading>
        <ul className="divide-y divide-paper-200 dark:divide-ink-800">
          {hub.sim.assets.map((a) => {
            const pending = a.pendingVne ?? 0;
            const daily = a.baseYieldPerHour * a.level;
            const cost = a.level * UPGRADE_COST_PER_LEVEL;
            return (
              <li key={a.id} className="py-4 first:pt-0 last:pb-0 grid md:grid-cols-[1.3fr_1fr_1fr_auto] gap-3 items-center">
                <div>
                  <p className="font-bold text-sm">{assetName(a.kind)}</p>
                  <p className="text-xs text-ink-600 dark:text-ink-400">
                    {tx({ vi: `Cấp ${a.level} · tối đa ${daily} VNE mỗi ngày`, en: `Level ${a.level} · up to ${daily} VNE a day`, zh: `${a.level} 级 · 每天最多 ${daily} VNE` })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs flex justify-between">
                    <span>{tx({ vi: 'Hiệu suất', en: 'Efficiency', zh: '效率' })}</span>
                    <strong className="tabular-nums">{fmt(a.efficiency)}%</strong>
                  </p>
                  <Bar value={a.efficiency} max={100} color={a.efficiency >= 60 ? '#047857' : a.efficiency >= 30 ? '#B45309' : '#B91C1C'} label={tx({ vi: 'Hiệu suất', en: 'Efficiency', zh: '效率' })} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs flex justify-between">
                    <span>{tx({ vi: 'Chờ thu', en: 'Ready', zh: '待收获' })}</span>
                    <strong className="tabular-nums">{fmt(pending, 1)} VNE</strong>
                  </p>
                  <Bar value={pending} max={daily} label={tx({ vi: 'Kho chứa', en: 'Storage', zh: '存储' })} />
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={pending < 1 || room < 1} onClick={() => act(maintainAndHarvestAsset(a.id))} className={`${BTN} flex-1 whitespace-nowrap`}>
                    <Wrench className="w-4 h-4" /> {tx({ vi: 'Thu hoạch', en: 'Harvest', zh: '收获' })}
                  </button>
                  <button type="button" disabled={a.level >= MAX_ASSET_LEVEL || hub.points.totalPoints < cost} onClick={() => act(upgradeSimAsset(a.id))} className={`${BTN_GHOST} flex-1 whitespace-nowrap`}>
                    <ArrowUpCircle className="w-4 h-4" />
                    {a.level >= MAX_ASSET_LEVEL ? tx({ vi: 'Tối đa', en: 'Max', zh: '已满级' }) : `${tx({ vi: 'Nâng', en: 'Upgrade', zh: '升级' })} ${cost}`}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-ink-700 dark:text-ink-400">
          {tx({
            vi: `Nếu ghé mỗi ngày một lần, cả nhà máy sinh khoảng ${fmt(Math.min(HARVEST_DAILY_CAP, fleet), 1)} VNE mỗi ngày. Mỗi tài sản chỉ chứa được một ngày sản lượng, đầy thì ngừng sinh thêm.`,
            en: `Visiting once a day, the whole fleet makes about ${fmt(Math.min(HARVEST_DAILY_CAP, fleet), 1)} VNE a day. Each asset stores at most one day of output, then stops earning.`,
            zh: `每天维护一次时，全部资产每天约产生 ${fmt(Math.min(HARVEST_DAILY_CAP, fleet), 1)} VNE。每项资产最多存储一天产量，存满即停止产出。`,
          })}
        </p>
      </section>

      <section aria-labelledby="a-buy" className={`${CARD} space-y-4`}>
        <Heading id="a-buy" icon={<Calculator className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Tính trước khi mua', en: 'Do the maths before buying', zh: '购买前先算一算' })}
        </Heading>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>{tx({ vi: 'Bạn sẽ ghé bảo trì', en: 'You will maintain it', zh: '你将多久维护一次' })}</span>
          <Seg
            value={every}
            onChange={setEvery}
            options={VISITS.map((h) => ({ id: h, label: tx({ vi: `${h} giờ/lần`, en: `every ${h}h`, zh: `每 ${h} 小时` }) }))}
          />
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {KINDS.map((k) => {
            const spec = SIM_ASSET_CATALOG[k];
            // Kho chỉ chứa một ngày sản lượng nên ghé thưa hơn cũng không vượt mức đó
            const out = Math.min(dailyOutput(spec.baseYieldPerHour, decayOf(k), every), (spec.baseYieldPerHour * 24) / every);
            const enough = hub.points.totalPoints >= spec.costPoints;
            return (
              <div key={k} className="rounded-xl border border-paper-300 dark:border-ink-800 p-4 flex flex-col gap-3">
                <div className="flex-1 space-y-1">
                  <p className="font-bold text-sm flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[k] }} />
                    {assetName(k)}
                  </p>
                  <p className="text-xs text-ink-600 dark:text-ink-400">{tx(NOTES[k])}</p>
                </div>
                <dl className="text-xs grid grid-cols-2 gap-y-1 tabular-nums">
                  <dt className="text-ink-600 dark:text-ink-400">{tx({ vi: 'Hao mòn', en: 'Wear', zh: '损耗' })}</dt>
                  <dd className="text-right font-semibold">{fmt(decayOf(k), 1)}%/{tx({ vi: 'giờ', en: 'hour', zh: '小时' })}</dd>
                  <dt className="text-ink-600 dark:text-ink-400">{tx({ vi: 'Sinh ra', en: 'Output', zh: '产出' })}</dt>
                  <dd className="text-right font-semibold">{fmt(out, 1)} VNE/{tx({ vi: 'ngày', en: 'day', zh: '天' })}</dd>
                  <dt className="text-ink-600 dark:text-ink-400">{tx({ vi: 'Hoàn vốn', en: 'Payback', zh: '回本' })}</dt>
                  <dd className="text-right font-semibold">{fmt(paybackDays(spec.costPoints, out), 1)} {tx({ vi: 'ngày', en: 'days', zh: '天' })}</dd>
                </dl>
                <button type="button" disabled={!enough} onClick={() => act(buySimAsset(k))} className={BTN_GHOST}>
                  <PlusCircle className="w-4 h-4" /> {tx({ vi: 'Triển khai', en: 'Deploy', zh: '部署' })} ({spec.costPoints} VNE)
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="a-curve" className={`${CARD} space-y-3`}>
        <Heading id="a-curve" icon={<Wrench className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Vì sao không nên để quá lâu', en: 'Why waiting too long costs you', zh: '为什么不宜拖太久' })}
        </Heading>
        <div className="max-w-3xl">
        <LineChart
          ariaLabel={tx({ vi: 'VNE tích lũy theo số giờ kể từ lần bảo trì gần nhất', en: 'VNE accumulated by hours since the last maintenance', zh: '自上次维护以来按小时累计的 VNE' })}
          series={KINDS.map((k) => ({
            label: assetName(k),
            color: COLORS[k],
            points: Array.from({ length: 49 }, (_, h) => [h, Math.min(SIM_ASSET_CATALOG[k].baseYieldPerHour, accruedYield(SIM_ASSET_CATALOG[k].baseYieldPerHour, 100, decayOf(k), h))] as [number, number]),
          }))}
          xFmt={(v) => `${fmt(v)}h`}
          yFmt={(v) => fmt(v, 1)}
          yMin={0}
          height={240}
        />
        </div>
        <p className="text-sm text-ink-700 dark:text-ink-400">
          {tx({
            vi: `Đường cong càng lúc càng phẳng vì hiệu suất giảm dần tới sàn ${MIN_EFFICIENCY}%; đoạn nằm ngang là lúc kho đã đầy. Đây là lợi ích cận biên giảm dần: mỗi giờ chờ thêm đem lại ít hơn giờ trước. Máy móc thật cũng vậy, nên doanh nghiệp cân chi phí bảo trì với phần sản lượng mất đi.`,
            en: `The curves flatten because efficiency falls to a ${MIN_EFFICIENCY}% floor; a level stretch means storage is full. That is diminishing marginal return: each extra hour of waiting adds less than the one before. Real equipment behaves the same way, so firms weigh maintenance cost against lost output.`,
            zh: `曲线逐渐变平，因为效率会降至 ${MIN_EFFICIENCY}% 的下限；水平段表示存储已满。这就是边际收益递减：每多等一小时，新增收益都比前一小时少。真实设备也是如此，企业需要在维护成本与产量损失之间权衡。`,
          })}
        </p>
      </section>
    </div>
  );
};
