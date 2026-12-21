/**
 * Bài 1–2: Kinh tế đơn vị trên sàn (phí sàn, ROAS hòa vốn, POAS, LTV) · Đấu giá quảng cáo GSP / VCG.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Gavel, Receipt, Target } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { MarketingLabState } from './useMarketingLab.ts';
import { FEE_SOURCES, FEE_UPDATED, PLATFORM_PRESETS, type PlatformId } from './mkData.ts';
import { bestResponseBid, ltvGeometric, poasAt, runAuction, unitEconomics, type Bidder } from './mkModels.ts';
import { MK_QUIZZES } from './mkContent.ts';
import { Explain, fmtNum, Formula, LineChart, num, Panel, pct, SectionCard, Seg, Slider, Stat, StackBar, TriQuiz, TryIt, vnd } from './mkUi.tsx';

export interface LessonProps {
  lab: MarketingLabState;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

/* ─────────────── Bài 1: Kinh tế đơn vị ─────────────── */

const COST_COLORS: Record<string, string> = {
  cogs: '#64748B',
  fixed: '#DC2626',
  transaction: '#F97316',
  xtra: '#F59E0B',
  affiliate: '#A855F7',
  perOrder: '#EC4899',
  packaging: '#0EA5E9',
  returns: '#78716C',
};

const COST_LABELS: Record<string, { vi: string; en: string; zh: string }> = {
  cogs: { vi: 'Giá vốn', en: 'Cost of goods', zh: '商品成本' },
  fixed: { vi: 'Phí cố định / hoa hồng', en: 'Fixed fee / commission', zh: '固定费 / 佣金' },
  transaction: { vi: 'Phí giao dịch', en: 'Transaction fee', zh: '交易费' },
  xtra: { vi: 'Phí dịch vụ Xtra', en: 'Xtra service fee', zh: 'Xtra 服务费' },
  affiliate: { vi: 'Hoa hồng affiliate', en: 'Affiliate commission', zh: '联盟佣金' },
  perOrder: { vi: 'Phí mỗi đơn', en: 'Per-order fee', zh: '每单费用' },
  packaging: { vi: 'Đóng gói', en: 'Packaging', zh: '包装' },
  returns: { vi: 'Thiệt hại hoàn hàng', en: 'Return losses', zh: '退货损失' },
};

export const UnitLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [platform, setPlatform] = useState<PlatformId>('shopee');
  const preset = PLATFORM_PRESETS.find((p) => p.id === platform) ?? PLATFORM_PRESETS[0];
  const [price, setPrice] = useState(299_000);
  const [discount, setDiscount] = useState(10);
  const [cogs, setCogs] = useState(110_000);
  const [packaging, setPackaging] = useState(6_000);
  const [returns, setReturns] = useState(6);
  const [fixedPct, setFixedPct] = useState(preset.fixedPct);
  const [transactionPct, setTransactionPct] = useState(preset.transactionPct);
  const [xtraPct, setXtraPct] = useState(preset.serviceXtraPct);
  const [affPct, setAffPct] = useState(preset.affiliatePct);
  const [perOrder, setPerOrder] = useState(preset.perOrderVnd);
  const [roas, setRoas] = useState(5);
  const [retention, setRetention] = useState(25);
  const [cac, setCac] = useState(60_000);

  useEffect(() => {
    setFixedPct(preset.fixedPct);
    setTransactionPct(preset.transactionPct);
    setXtraPct(preset.serviceXtraPct);
    setAffPct(preset.affiliatePct);
    setPerOrder(preset.perOrderVnd);
  }, [preset]);

  const fees = { fixedPct, transactionPct, serviceXtraPct: xtraPct, affiliatePct: affPct, perOrderVnd: perOrder };
  const u = useMemo(() => unitEconomics({ priceVnd: price, discountPct: discount, cogsVnd: cogs, packagingVnd: packaging, returnRatePct: returns, fees }), [price, discount, cogs, packaging, returns, fixedPct, transactionPct, xtraPct, affPct, perOrder]); // eslint-disable-line react-hooks/exhaustive-deps
  const compare = useMemo(
    () =>
      PLATFORM_PRESETS.map((p) => ({
        p,
        r: unitEconomics({ priceVnd: price, discountPct: discount, cogsVnd: cogs, packagingVnd: packaging, returnRatePct: returns, fees: { fixedPct: p.fixedPct, transactionPct: p.transactionPct, serviceXtraPct: p.serviceXtraPct, affiliatePct: p.affiliatePct, perOrderVnd: p.perOrderVnd } }),
      })),
    [price, discount, cogs, packaging, returns],
  );
  const poas = poasAt(roas, u);
  const profitPerM = (poas - 1) * 1_000_000;
  const ltv = ltvGeometric(u.contributionVnd, retention / 100);
  const curve = useMemo(() => Array.from({ length: 41 }, (_, i) => [1 + i * 0.25, (poasAt(1 + i * 0.25, u) - 1) * 100] as [number, number]), [u]);

  useEffect(() => {
    onSummary(
      `Platform ${preset.id}; list price ${price} VND, discount ${discount}%, COGS ${cogs} VND, return rate ${returns}%. Fees: fixed ${fixedPct}%, transaction ${transactionPct}%, Xtra ${xtraPct}%, affiliate ${affPct}%, ${perOrder} VND/order. Net price ${Math.round(u.netPriceVnd)} VND, fees ${Math.round(u.feeVnd)} VND (${(u.feePctOfNet * 100).toFixed(1)}% of net), contribution ${Math.round(u.contributionVnd)} VND (${(u.contributionPct * 100).toFixed(1)}%). Break-even ROAS ${u.breakEvenRoas.toFixed(2)}, break-even CPA ${Math.round(u.breakEvenCpaVnd)} VND. At ROAS ${roas}: POAS ${poas.toFixed(2)}. LTV (monthly repeat ${retention}%) ${Math.round(ltv)} VND vs CAC ${cac} VND.`,
    );
  }, [u, preset.id, price, discount, cogs, returns, fixedPct, transactionPct, xtraPct, affPct, perOrder, roas, poas, retention, ltv, cac, onSummary]);

  const parts = u.feeBreakdown.map((b) => ({ label: tx(COST_LABELS[b.key]), value: b.vnd, color: COST_COLORS[b.key] }));
  const profitTone = u.contributionVnd > 0 ? 'good' : 'bad';

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Doanh thu không phải lợi nhuận', en: 'Revenue is not profit', zh: '收入不等于利润' })}>
        <p>
          {tx({
            vi: 'Bảng quảng cáo báo ROAS (doanh thu / chi quảng cáo) nhưng không biết bạn trả sàn bao nhiêu, giá vốn bao nhiêu, bao nhiêu đơn bị hoàn. Năm 2026 tổng phí trên Shopee và TikTok Shop với shop thường dễ vượt 20% giá bán. Muốn biết quảng cáo lời hay lỗ, phải đi từ biên đóng góp của một đơn.',
            en: 'Ad dashboards report ROAS (revenue / ad spend) but know nothing about your marketplace fees, cost of goods or returns. In 2026 total fees for a regular shop on Shopee or TikTok Shop easily exceed 20% of the price. To know whether ads make money you must start from the contribution of one order.',
            zh: '广告后台报告 ROAS（收入 / 广告支出），但不知道你付给平台多少、商品成本多少、多少订单被退回。2026 年普通店铺在 Shopee 或 TikTok Shop 的总费用很容易超过售价的 20%。要判断广告赚还是亏，必须从单笔订单的贡献毛利出发。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'ROAS hòa vốn = doanh thu / biên đóng góp = 1 / biên %\nPOAS = ROAS × biên %   (POAS > 1 mới có lãi sau quảng cáo)',
            en: 'Break-even ROAS = revenue / contribution = 1 / margin %\nPOAS = ROAS × margin %   (POAS > 1 means profit after ads)',
            zh: '保本 ROAS = 收入 / 贡献毛利 = 1 / 毛利率\nPOAS = ROAS × 毛利率   （POAS > 1 才在广告后盈利）',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Bóc tách một đơn hàng', en: 'Break down one order', zh: '拆解一笔订单' })} icon={<Receipt className="w-5 h-5 text-[#146EBE]" />}>
        <Seg options={PLATFORM_PRESETS.map((p) => ({ id: p.id, label: tx(p.name) }))} value={platform} onChange={setPlatform} />
        <p className="text-[11px] text-ink-600 dark:text-ink-400">
          {tx(preset.note)} <span className="text-ink-500">({tx({ vi: 'cập nhật', en: 'updated', zh: '更新于' })} {FEE_UPDATED})</span>
        </p>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Giá niêm yết', en: 'List price', zh: '标价' })} value={price} min={50_000} max={2_000_000} step={1_000} onChange={setPrice} display={vnd(price)} />
            <Slider label={tx({ vi: 'Giảm giá / voucher shop', en: 'Shop discount / voucher', zh: '店铺折扣 / 优惠券' })} value={discount} min={0} max={50} onChange={setDiscount} display={`${discount}%`} />
            <Slider label={tx({ vi: 'Giá vốn mỗi đơn', en: 'Cost of goods per order', zh: '每单商品成本' })} value={cogs} min={10_000} max={1_500_000} step={1_000} onChange={setCogs} display={vnd(cogs)} />
            <Slider label={tx({ vi: 'Đóng gói mỗi đơn', en: 'Packaging per order', zh: '每单包装' })} value={packaging} min={0} max={30_000} step={500} onChange={setPackaging} display={vnd(packaging)} />
            <Slider label={tx({ vi: 'Tỷ lệ hoàn hàng', en: 'Return rate', zh: '退货率' })} value={returns} min={0} max={30} onChange={setReturns} display={`${returns}%`} />
            <Slider
              label={tx({ vi: 'Phí cố định / hoa hồng sàn', en: 'Fixed fee / commission', zh: '固定费 / 佣金' })}
              value={fixedPct}
              min={0}
              max={25}
              step={0.1}
              onChange={setFixedPct}
              display={`${fmtNum(fixedPct, 1)}%`}
              hint={`${tx({ vi: 'Biên độ công bố', en: 'Published range', zh: '公布区间' })}: ${preset.fixedRange[0]}–${preset.fixedRange[1]}%`}
            />
            <Slider label={tx({ vi: 'Phí giao dịch / thanh toán', en: 'Transaction / payment fee', zh: '交易 / 支付费' })} value={transactionPct} min={0} max={10} step={0.1} onChange={setTransactionPct} display={`${fmtNum(transactionPct, 2)}%`} />
            <Slider label={tx({ vi: 'Phí dịch vụ Voucher/Freeship Xtra', en: 'Voucher/Freeship Xtra fee', zh: 'Voucher/Freeship Xtra 服务费' })} value={xtraPct} min={0} max={12} step={0.5} onChange={setXtraPct} display={`${fmtNum(xtraPct, 1)}%`} />
            <Slider label={tx({ vi: 'Hoa hồng affiliate / KOC', en: 'Affiliate / KOC commission', zh: '联盟 / KOC 佣金' })} value={affPct} min={0} max={30} step={0.5} onChange={setAffPct} display={`${fmtNum(affPct, 1)}%`} />
            <Slider label={tx({ vi: 'Phí cố định mỗi đơn', en: 'Fixed fee per order', zh: '每单固定费' })} value={perOrder} min={0} max={10_000} step={100} onChange={setPerOrder} display={vnd(perOrder)} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Giá bán thực', en: 'Net price', zh: '实际售价' })} value={vnd(u.netPriceVnd)} />
              <Stat label={tx({ vi: 'Tổng phí sàn', en: 'Total fees', zh: '平台总费用' })} value={vnd(u.feeVnd)} hint={`${pct(u.feePctOfNet)} ${tx({ vi: 'giá bán', en: 'of price', zh: '售价' })}`} tone="bad" />
              <Stat label={tx({ vi: 'Biên đóng góp / đơn', en: 'Contribution / order', zh: '每单贡献毛利' })} value={vnd(u.contributionVnd)} hint={pct(u.contributionPct)} tone={profitTone} />
              <Stat label={tx({ vi: 'ROAS hòa vốn', en: 'Break-even ROAS', zh: '保本 ROAS' })} value={Number.isFinite(u.breakEvenRoas) ? num(u.breakEvenRoas, 2) : '∞'} hint={`CPA ≤ ${vnd(Math.max(0, u.breakEvenCpaVnd))}`} tone={profitTone} />
            </div>
            <StackBar parts={[...parts, { label: tx({ vi: 'Còn lại cho quảng cáo + lãi', en: 'Left for ads + profit', zh: '剩余可用于广告与利润' }), value: Math.max(0, u.contributionVnd), color: '#10B981' }]} total={Math.max(u.netPriceVnd, sumParts(parts) + Math.max(0, u.contributionVnd))} ariaLabel={tx({ vi: 'Cơ cấu chi phí một đơn', en: 'Cost structure of one order', zh: '单笔订单成本结构' })} />
            {u.contributionVnd <= 0 && (
              <p className="text-xs font-semibold text-red-700 dark:text-red-400">
                {tx({ vi: 'Mỗi đơn đã lỗ trước cả khi chạy quảng cáo: không ROAS nào cứu được. Phải tăng giá, giảm giá vốn hoặc bỏ bớt chương trình tốn phí.', en: 'Every order already loses money before any ads: no ROAS can save it. Raise the price, cut cost of goods or drop costly programmes.', zh: '在投放广告前每单就已亏损：任何 ROAS 都救不了。必须提价、降低成本或退出高费用的活动。' })}
              </p>
            )}
          </div>
        </div>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><Calculator className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: 'ROAS trên báo cáo và lợi nhuận thật', en: 'Reported ROAS and real profit', zh: '报表 ROAS 与真实利润' })}</>}>
          <Slider label={tx({ vi: 'ROAS quảng cáo báo về', en: 'Reported ad ROAS', zh: '广告报表 ROAS' })} value={roas} min={1} max={11} step={0.1} onChange={setRoas} display={num(roas, 1)} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="POAS" value={num(poas, 2)} tone={poas >= 1 ? 'good' : 'bad'} />
            <Stat label={tx({ vi: 'Lãi / 1 triệu ₫ quảng cáo', en: 'Profit per 1M VND of ads', zh: '每 100 万越南盾广告利润' })} value={vnd(profitPerM)} tone={profitPerM >= 0 ? 'good' : 'bad'} />
          </div>
          <LineChart
            series={[{ points: curve, color: '#146EBE', label: tx({ vi: 'Lãi sau quảng cáo (% chi quảng cáo)', en: 'Profit after ads (% of ad spend)', zh: '广告后利润（占广告支出 %）' }) }]}
            hLines={[{ y: 0, label: tx({ vi: 'hòa vốn', en: 'break-even', zh: '保本' }), color: '#DC2626' }]}
            dots={[{ x: roas, y: (poas - 1) * 100, color: '#F59E0B' }]}
            xFmt={(v) => `ROAS ${fmtNum(v, 1)}`}
            yFmt={(v) => `${fmtNum(v, 0)}%`}
            height={180}
            ariaLabel={tx({ vi: 'Lợi nhuận theo ROAS', en: 'Profit by ROAS', zh: '利润随 ROAS 变化' })}
          />
        </Panel>
        <Panel title={<><Target className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: 'Khách quay lại: LTV so với CAC', en: 'Repeat buyers: LTV versus CAC', zh: '回头客：LTV 与 CAC' })}</>}>
          <Slider label={tx({ vi: 'Xác suất mua lại mỗi tháng', en: 'Monthly repeat probability', zh: '每月复购概率' })} value={retention} min={0} max={80} onChange={setRetention} display={`${retention}%`} />
          <Slider label={tx({ vi: 'Chi phí có một khách mới (CAC)', en: 'Cost to acquire a customer (CAC)', zh: '获客成本（CAC）' })} value={cac} min={5_000} max={500_000} step={1_000} onChange={setCac} display={vnd(cac)} />
          <div className="grid grid-cols-3 gap-2">
            <Stat label="LTV (36 th)" value={vnd(ltv)} />
            <Stat label="LTV : CAC" value={cac > 0 ? `${num(ltv / cac, 2)}×` : '—'} tone={ltv / cac >= 3 ? 'good' : ltv / cac < 1 ? 'bad' : 'default'} />
            <Stat label={tx({ vi: 'CAC tối đa (LTV/3)', en: 'Max CAC (LTV/3)', zh: '最高 CAC（LTV/3）' })} value={vnd(ltv / 3)} />
          </div>
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Quy tắc ngón tay cái LTV:CAC ≥ 3 để còn tiền cho vận hành. Nếu khách hay quay lại, bạn được phép lỗ ở đơn đầu: đó là lý do thương hiệu chấp nhận ROAS dưới mức hòa vốn khi tìm khách mới.',
              en: 'The rule of thumb is LTV:CAC ≥ 3 to leave room for operations. If customers come back often you can afford to lose on the first order, which is why brands accept sub-break-even ROAS when acquiring new buyers.',
              zh: '经验法则是 LTV:CAC ≥ 3，为运营留出空间。如果客户经常回购，你可以在首单亏损，这就是品牌在拉新时接受低于保本 ROAS 的原因。',
            })}
          </p>
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Cùng một sản phẩm, bốn nơi bán', en: 'Same product, four places to sell', zh: '同一商品，四个销售渠道' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-ink-500">
              <tr>
                <th className="py-1.5 pr-2">{tx({ vi: 'Nơi bán', en: 'Channel', zh: '渠道' })}</th>
                <th className="pr-2">{tx({ vi: 'Phí', en: 'Fees', zh: '费用' })}</th>
                <th className="pr-2">{tx({ vi: 'Biên đóng góp', en: 'Contribution', zh: '贡献毛利' })}</th>
                <th className="pr-2">{tx({ vi: 'ROAS hòa vốn', en: 'Break-even ROAS', zh: '保本 ROAS' })}</th>
                <th>{tx({ vi: 'POAS ở ROAS đang chọn', en: 'POAS at chosen ROAS', zh: '所选 ROAS 下的 POAS' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {compare.map(({ p, r }) => (
                <tr key={p.id} className={p.id === platform ? 'font-bold' : ''}>
                  <td className="py-1.5 pr-2">{tx(p.name)}</td>
                  <td className="pr-2">{pct(r.feePctOfNet)}</td>
                  <td className="pr-2">{vnd(r.contributionVnd)}</td>
                  <td className="pr-2">{Number.isFinite(r.breakEvenRoas) ? num(r.breakEvenRoas, 2) : '∞'}</td>
                  <td className={poasAt(roas, r) >= 1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>{num(poasAt(roas, r), 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-ink-500">{tx(FEE_SOURCES)}</p>
        <TryIt>
          {tx({
            vi: 'Chọn TikTok Shop, tăng affiliate lên 15% rồi xem ROAS hòa vốn. Sau đó đặt giảm giá 30%: ROAS hòa vốn nhảy lên bao nhiêu? Với sản phẩm giá 99.000 ₫, phí 3.000 ₫ mỗi đơn chiếm bao nhiêu phần trăm?',
            en: 'Pick TikTok Shop, raise affiliate to 15% and read the break-even ROAS. Then set a 30% discount: how far does it jump? For a 99,000 VND product, what share does the 3,000 VND per-order fee take?',
            zh: '选择 TikTok Shop，把联盟佣金提到 15%，看保本 ROAS。再设 30% 折扣：它跳到多少？对 99,000 越南盾的商品，每单 3,000 越南盾的费用占多少？',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MK_QUIZZES.unit} onPass={onPass} done={done} />
    </div>
  );
};

function sumParts(parts: { value: number }[]): number {
  return parts.reduce((s, p) => s + Math.max(0, p.value), 0);
}

/* ─────────────── Bài 2: Đấu giá GSP ─────────────── */

const RIVALS: Bidder[] = [
  { id: 'A', bid: 9_500, quality: 5, value: 11_000 },
  { id: 'B', bid: 7_000, quality: 8, value: 8_500 },
  { id: 'C', bid: 6_000, quality: 6, value: 7_200 },
  { id: 'D', bid: 4_200, quality: 9, value: 5_000 },
  { id: 'E', bid: 5_500, quality: 4, value: 6_500 },
];
const SLOT_CTR = [0.075, 0.045, 0.028];
const SEARCHES = 20_000;

export const AuctionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [bid, setBid] = useState(8_000);
  const [quality, setQuality] = useState(6);
  const [value, setValue] = useState(9_000);
  const [reserve, setReserve] = useState(500);
  const me: Bidder = { id: 'you', bid, quality, value };
  const all = useMemo(() => [me, ...RIVALS], [bid, quality, value]); // eslint-disable-line react-hooks/exhaustive-deps
  const res = useMemo(() => runAuction(all, SLOT_CTR, SEARCHES, reserve, 100), [all, reserve]);
  const best = useMemo(() => bestResponseBid(all, 'you', SLOT_CTR, SEARCHES, reserve, 100, 160), [all, reserve]);
  const mine = res.rows.find((r) => r.id === 'you');
  const truthful = useMemo(() => runAuction(all.map((b) => (b.id === 'you' ? { ...b, bid: value } : b)), SLOT_CTR, SEARCHES, reserve, 100).rows.find((r) => r.id === 'you'), [all, value, reserve]);

  useEffect(() => {
    onSummary(
      `Keyword auction, ${SEARCHES} searches, slot CTRs ${SLOT_CTR.join('/')}, reserve ${reserve} VND. My bid ${bid} VND, quality score ${quality}, true value per click ${value} VND. Result: slot ${mine && mine.slot >= 0 ? mine.slot + 1 : 'none'}, GSP CPC ${Math.round(mine?.gspCpc ?? 0)} VND, VCG CPC ${Math.round(mine?.vcgCpc ?? 0)} VND, profit ${Math.round(mine?.profitGsp ?? 0)} VND. Best-response bid ${Math.round(best.bid)} VND with profit ${Math.round(best.profit)} VND; truthful bid profit ${Math.round(truthful?.profitGsp ?? 0)} VND. Platform revenue GSP ${Math.round(res.revenueGsp)} vs VCG ${Math.round(res.revenueVcg)} VND.`,
    );
  }, [bid, quality, value, reserve, mine, best, truthful, res, onSummary]);

  const name = (id: string) => (id === 'you' ? tx({ vi: 'Bạn', en: 'You', zh: '你' }) : `${tx({ vi: 'Đối thủ', en: 'Rival', zh: '对手' })} ${id}`);
  const sorted = [...res.rows].sort((a, b) => (a.slot < 0 ? 99 : a.slot) - (b.slot < 0 ? 99 : b.slot) || b.adRank - a.adRank);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Mỗi lần ai đó tìm kiếm là một phiên đấu giá', en: 'Every search is an auction', zh: '每次搜索都是一场拍卖' })}>
        <p>
          {tx({
            vi: 'Google Ads và quảng cáo tìm kiếm trong sàn xếp hạng quảng cáo theo giá thầu nhân điểm chất lượng (dự đoán tỷ lệ nhấp, mức liên quan, trải nghiệm trang đích). Người thắng không trả giá thầu của mình mà trả vừa đủ để vượt người đứng sau: đó là đấu giá giá thứ hai tổng quát (GSP).',
            en: 'Google Ads and in-marketplace search ads rank ads by bid times quality score (expected click-through, relevance, landing-page experience). Winners do not pay their bid but just enough to beat the advertiser below: the generalised second-price (GSP) auction.',
            zh: 'Google Ads 与平台内搜索广告按出价乘以质量得分（预估点击率、相关性、落地页体验）排名。赢家不付自己的出价，而是刚好足以超过下一位：这就是广义第二价格（GSP）拍卖。',
          })}
        </p>
        <Formula>
          {tx({
            vi: 'Hạng quảng cáo = giá thầu × điểm chất lượng\nCPC (GSP) = hạng của người kế tiếp / điểm của bạn + 100 ₫\nVCG: trả đúng thiệt hại bạn gây ra cho những người còn lại',
            en: 'Ad rank = bid × quality score\nCPC (GSP) = next ad rank / your quality score + 100 VND\nVCG: pay exactly the harm you impose on everyone else',
            zh: '广告排名 = 出价 × 质量得分\nCPC（GSP）= 下一位排名 / 你的质量得分 + 100 越南盾\nVCG：恰好支付你给其他人造成的损失',
          })}
        </Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Phiên đấu giá từ khóa "giày chạy bộ"', en: 'Keyword auction: "running shoes"', zh: '关键词竞价："跑鞋"' })} icon={<Gavel className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[minmax(0,20rem)_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Giá thầu tối đa / click', en: 'Max bid per click', zh: '每次点击最高出价' })} value={bid} min={0} max={16_000} step={100} onChange={setBid} display={vnd(bid)} />
            <Slider label={tx({ vi: 'Điểm chất lượng', en: 'Quality score', zh: '质量得分' })} value={quality} min={1} max={10} onChange={setQuality} display={`${quality}/10`} hint={tx({ vi: 'Tăng nhờ quảng cáo sát từ khóa và trang đích tốt', en: 'Rises with relevant ads and good landing pages', zh: '广告贴合关键词、落地页优质可提升' })} />
            <Slider label={tx({ vi: 'Giá trị thật một click với bạn', en: 'Your true value per click', zh: '每次点击对你的真实价值' })} value={value} min={1_000} max={16_000} step={100} onChange={setValue} display={vnd(value)} hint={tx({ vi: '= tỷ lệ chuyển đổi × biên đóng góp mỗi đơn', en: '= conversion rate × contribution per order', zh: '= 转化率 × 每单贡献毛利' })} />
            <Slider label={tx({ vi: 'Giá sàn của nền tảng', en: 'Platform reserve price', zh: '平台底价' })} value={reserve} min={0} max={6_000} step={100} onChange={setReserve} display={vnd(reserve)} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead className="text-left text-ink-500">
                <tr>
                  <th className="py-1.5 pr-2">{tx({ vi: 'Người chơi', en: 'Bidder', zh: '竞价者' })}</th>
                  <th className="pr-2">{tx({ vi: 'Giá thầu × điểm', en: 'Bid × QS', zh: '出价 × 得分' })}</th>
                  <th className="pr-2">{tx({ vi: 'Vị trí', en: 'Slot', zh: '位置' })}</th>
                  <th className="pr-2">Click</th>
                  <th className="pr-2">CPC GSP</th>
                  <th className="pr-2">CPC VCG</th>
                  <th>{tx({ vi: 'Lãi (GSP)', en: 'Profit (GSP)', zh: '利润（GSP）' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {sorted.map((r) => {
                  const b = all.find((x) => x.id === r.id) as Bidder;
                  return (
                    <tr key={r.id} className={r.id === 'you' ? 'font-bold bg-sky-50 dark:bg-sky-950/30' : ''}>
                      <td className="py-1.5 pr-2">{name(r.id)}</td>
                      <td className="pr-2">
                        {fmtNum(b.bid, 0)} × {b.quality}
                      </td>
                      <td className="pr-2">{r.slot >= 0 ? `#${r.slot + 1}` : '—'}</td>
                      <td className="pr-2">{fmtNum(r.clicks, 0)}</td>
                      <td className="pr-2">{r.slot >= 0 ? vnd(r.gspCpc) : '—'}</td>
                      <td className="pr-2">{r.slot >= 0 ? vnd(r.vcgCpc) : '—'}</td>
                      <td className={r.profitGsp >= 0 ? '' : 'text-red-700 dark:text-red-400'}>{r.slot >= 0 ? vnd(r.profitGsp, true) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Vị trí của bạn', en: 'Your slot', zh: '你的位置' })} value={mine && mine.slot >= 0 ? `#${mine.slot + 1}` : tx({ vi: 'Không hiển thị', en: 'Not shown', zh: '未展示' })} />
          <Stat label={tx({ vi: 'Lãi của bạn', en: 'Your profit', zh: '你的利润' })} value={vnd(mine?.profitGsp ?? 0, true)} tone={(mine?.profitGsp ?? 0) >= 0 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Doanh thu nền tảng GSP', en: 'Platform revenue GSP', zh: '平台收入 GSP' })} value={vnd(res.revenueGsp, true)} />
          <Stat label={tx({ vi: 'Doanh thu nền tảng VCG', en: 'Platform revenue VCG', zh: '平台收入 VCG' })} value={vnd(res.revenueVcg, true)} hint={tx({ vi: 'cùng giá thầu', en: 'same bids', zh: '相同出价' })} />
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Giá thầu nào cho lãi nhiều nhất?', en: 'Which bid earns the most?', zh: '哪个出价利润最高？' })}>
        <LineChart
          series={[{ points: best.curve, color: '#146EBE', label: tx({ vi: 'Lãi của bạn theo giá thầu (đối thủ đứng yên)', en: 'Your profit by bid (rivals fixed)', zh: '你的利润随出价变化（对手不变）' }) }]}
          vMarkers={[
            { x: value, label: tx({ vi: 'giá trị thật', en: 'true value', zh: '真实价值' }), color: '#DC2626' },
            { x: best.bid, label: tx({ vi: 'tối ưu', en: 'optimal', zh: '最优' }), color: '#059669' },
          ]}
          dots={[{ x: bid, y: mine?.profitGsp ?? 0, color: '#F59E0B' }]}
          xFmt={(v) => vnd(v)}
          yFmt={(v) => vnd(v, true)}
          ariaLabel={tx({ vi: 'Lợi nhuận theo giá thầu', en: 'Profit by bid', zh: '利润随出价变化' })}
        />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Giá thầu tối ưu', en: 'Optimal bid', zh: '最优出价' })} value={vnd(best.bid)} hint={`${pct(best.bid / value, 0)} ${tx({ vi: 'giá trị thật', en: 'of true value', zh: '真实价值' })}`} tone="good" />
          <Stat label={tx({ vi: 'Lãi khi đặt đúng giá trị', en: 'Profit bidding true value', zh: '按真实价值出价的利润' })} value={vnd(truthful?.profitGsp ?? 0, true)} />
          <Stat label={tx({ vi: 'Lãi tối đa', en: 'Maximum profit', zh: '最高利润' })} value={vnd(best.profit, true)} tone="good" />
        </div>
        <TryIt>
          {tx({
            vi: 'Tăng điểm chất lượng từ 6 lên 9 mà giữ nguyên giá thầu: vị trí và CPC đổi thế nào? Rồi kéo giá sàn lên 5.000 ₫ để xem nền tảng thu thêm bao nhiêu và ai bị loại.',
            en: 'Raise the quality score from 6 to 9 without touching your bid: how do slot and CPC change? Then lift the reserve to 5,000 VND to see how much more the platform earns and who drops out.',
            zh: '出价不变，把质量得分从 6 提到 9：位置和 CPC 如何变化？再把底价提到 5,000 越南盾，看平台多收多少、谁被淘汰。',
          })}
        </TryIt>
      </SectionCard>

      <TriQuiz items={MK_QUIZZES.auction} onPass={onPass} done={done} />
    </div>
  );
};
