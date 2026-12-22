/** Bài 5–7: đóng gói giờ cao điểm · giao hàng một hay hai kho · đơn hoàn COD. */
import React, { useEffect, useMemo, useState } from 'react';
import { Box, MapPinned, PackageCheck, PhoneCall, ShieldAlert, Undo2, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { AREA_NAMES, HUB_NAMES, ZONE_NAMES, type AreaId, type HubId } from './opData.ts';
import { OP_QUIZZES } from './opContent.ts';
import {
  AREAS, chargeable, codEconomics, fulfil, minStaff, network, returnFee, riskOrders, secondsPerOrder, shipFee, thresholdPolicy, THRESHOLDS, twoHubBreakEven, withLevers,
  type FulfilParams, type Mix, type Parcel, type PickMethod,
} from './opModels.ts';
import { Assumption, axisM, C, CompareTable, Explain, fmtNum, Formula, type LessonProps, LineChart, money, Note, p100, Panel, SectionCard, Seg, Slider, SplitBar, Stat, t3, TriQuiz, TryIt } from './opUi.tsx';

const hours = (v: number): string => t3(`${fmtNum(v, 1)} giờ`, `${fmtNum(v, 1)} h`, `${fmtNum(v, 1)} 小时`);

/* ─────────────── Bài 5 ─────────────── */

export const FulfilLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [p, setP] = useState<FulfilParams>({ normalOrders: 300, peak: 4, staff: 4, shifts: 1, method: 'single', lines: 2, slaHours: 24, wage: 35e3 });
  const set = (x: Partial<FulfilParams>) => setP((s) => ({ ...s, ...x }));
  const r = useMemo(() => fulfil(p), [p]);
  const need = useMemo(() => minStaff(p), [p]);
  const names: Record<PickMethod, string> = {
    single: t3('Từng đơn', 'One by one', '逐单'),
    batch: t3('Gom 12 đơn', 'Batch of 12', '12 单一批'),
    zone: t3('Gom 30 đơn', 'Batch of 30', '30 单一批'),
  };
  const table = useMemo(() => (['single', 'batch', 'zone'] as PickMethod[]).map((m) => ({ m, s: secondsPerOrder(m, p.lines), n: minStaff({ ...p, method: m }) })), [p]);
  const sec = secondsPerOrder(p.method, p.lines);

  useEffect(() => {
    onSummary(`Sale-day fulfilment over 7 days: ${p.normalOrders} normal orders/day, sale day ${p.peak}x, ${p.staff} people per shift, ${p.shifts} shift(s), picking "${p.method}", ${p.lines} lines/order, deadline ${p.slaHours}h. On-time ${(r.onTime * 100).toFixed(0)}%, peak backlog ${Math.round(r.maxBacklog)}, average wait ${r.avgWait.toFixed(1)}h, capacity ${Math.round(r.capacityPerDay)}/day, labour ${Math.round(r.perOrder)} VND/order. Minimum staff per shift for 95% on time: ${need ?? 'not reachable'}.`);
  }, [p, r, need, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Đơn về theo giờ, người làm theo ca', 'Orders arrive by the hour, people work by the shift', '订单按小时涌入，人手按班次工作')}>
        <p>
          {t3(
            'Trong ngày sale, một phần lớn đơn về ngay sau 0 giờ, lúc kho chưa mở cửa. Mỗi giờ công suất thấp hơn số đơn về, hàng đợi lại dài thêm.',
            'On sale day a large share of orders lands just after midnight, before the warehouse opens. Every hour that capacity is below arrivals, the queue grows.',
            '大促当天，大量订单在零点刚过时到达，而仓库尚未开门。只要某小时产能低于进单量，队伍就会变长。',
          )}
        </p>
        <Formula>{t3('Đơn đang chờ = đơn về mỗi giờ × số giờ chờ (định luật Little)', 'Orders waiting = arrivals per hour × hours waited (Little’s law)', '等待订单 = 每小时进单 × 等待小时数（利特尔法则）')}</Formula>
      </Explain>
      <SectionCard title={t3('Kho trong 7 ngày kể từ ngày sale', 'The warehouse for 7 days from the sale', '大促起 7 天内的仓库')} icon={<PackageCheck className="w-5 h-5 text-[#C2410C]" />}>
        <div className="flex flex-wrap gap-2">
          <Seg<PickMethod> value={p.method} onChange={(method) => set({ method })} options={(['single', 'batch', 'zone'] as PickMethod[]).map((id) => ({ id, label: names[id] }))} />
          <Seg<1 | 2 | 3> value={p.shifts} onChange={(shifts) => set({ shifts })} options={([1, 2, 3] as const).map((id) => ({ id, label: t3(`${id} ca`, `${id} shift${id > 1 ? 's' : ''}`, `${id} 班`) }))} />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Người mỗi ca', 'People per shift', '每班人数')} value={p.staff} min={1} max={40} onChange={(v) => set({ staff: v })} display={fmtNum(p.staff, 0)} />
          <Slider label={t3('Đơn ngày thường', 'Orders on a normal day', '平日订单')} value={p.normalOrders} min={50} max={3000} step={50} onChange={(v) => set({ normalOrders: v })} display={fmtNum(p.normalOrders, 0)} />
          <Slider label={t3('Ngày sale gấp', 'Sale-day multiple', '大促日倍数')} value={p.peak} min={1} max={10} step={0.5} onChange={(v) => set({ peak: v })} display={`${fmtNum(p.peak, 1)}×`} />
          <Slider label={t3('Số món mỗi đơn', 'Items per order', '每单件数')} value={p.lines} min={1} max={8} onChange={(v) => set({ lines: v })} display={fmtNum(p.lines, 0)} />
          <Slider label={t3('Phải bàn giao trong', 'Hand over within', '交接时限')} value={p.slaHours} min={6} max={48} step={2} onChange={(v) => set({ slaHours: v })} display={hours(p.slaHours)} />
          <Slider label={t3('Tiền công một giờ', 'Hourly wage', '时薪')} value={p.wage} min={20e3} max={80e3} step={1e3} onChange={(v) => set({ wage: v })} display={money(p.wage)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Đơn kịp hạn', 'On-time orders', '按时订单')} value={p100(r.onTime, 0)} tone={r.onTime >= 0.95 ? 'good' : 'bad'} />
          <Stat label={t3('Đơn ứ nhiều nhất', 'Peak backlog', '最大积压')} value={fmtNum(r.maxBacklog, 0)} hint={t3(`công suất ${fmtNum(r.capacityPerDay, 0)}/ngày`, `capacity ${fmtNum(r.capacityPerDay, 0)}/day`, `产能 ${fmtNum(r.capacityPerDay, 0)}/天`)} />
          <Stat label={t3('Chờ bình quân', 'Average wait', '平均等待')} value={hours(r.avgWait)} />
          <Stat label={t3('Tiền công mỗi đơn', 'Labour per order', '每单人工')} value={money(r.perOrder)} />
        </div>
        <LineChart
          series={[{ points: r.backlog.map((v, i) => [i, v]), color: r.onTime >= 0.95 ? C.green : C.red, label: t3('Đơn chưa đóng gói', 'Orders not yet packed', '未打包订单') }]}
          xFmt={(v) => t3(`ngày ${fmtNum(v / 24 + 1, 1)}`, `day ${fmtNum(v / 24 + 1, 1)}`, `第 ${fmtNum(v / 24 + 1, 1)} 天`)}
          yFmt={(v) => fmtNum(v, 0)}
          yMin={0}
          ariaLabel={t3('Số đơn chờ đóng gói theo giờ', 'Orders waiting by the hour', '每小时待打包订单')}
        />
        <Note tone={r.onTime >= 0.95 ? 'good' : 'warn'}>
          {need === null
            ? t3('Với lịch ca này, thêm bao nhiêu người cũng không đạt 95% vì đơn đêm phải chờ kho mở cửa quá lâu. Hãy thêm ca hoặc nới hạn.', 'With this shift pattern no team size reaches 95%, because night orders wait too long for the doors to open. Add a shift or extend the deadline.', '在该班次安排下，再多人手也达不到 95%，因为夜间订单等开门太久。请增加班次或放宽时限。')
            : t3(`Cần ít nhất ${need} người mỗi ca để 95% đơn kịp hạn. Bạn đang có ${p.staff}.`, `At least ${need} people per shift are needed for 95% on time. You have ${p.staff}.`, `每班至少需要 ${need} 人才能让 95% 订单按时。你现在有 ${p.staff} 人。`)}
        </Note>
      </SectionCard>
      <SectionCard title={t3('Một đơn mất bao lâu?', 'How long does one order take?', '一单要多久？')} icon={<Users className="w-5 h-5 text-[#C2410C]" />}>
        <SplitBar
          ariaLabel={t3('Thời gian xử lý một đơn', 'Time to process one order', '处理一单的时间')}
          parts={[
            { label: t3('Đi lại', 'Walking', '行走'), value: sec.walk, color: C.amber, note: `${fmtNum(sec.walk, 0)}s` },
            { label: t3('Nhặt hàng', 'Picking', '拣货'), value: sec.pick, color: C.blue, note: `${fmtNum(sec.pick, 0)}s` },
            { label: t3('Chia về từng đơn', 'Sorting', '分拣'), value: sec.sort, color: C.violet, note: `${fmtNum(sec.sort, 0)}s` },
            { label: t3('Đóng gói, dán nhãn', 'Packing, labelling', '打包贴标'), value: sec.pack, color: C.green, note: `${fmtNum(sec.pack, 0)}s` },
          ]}
        />
        <CompareTable
          head={[t3('Cách nhặt', 'Method', '拣货方式'), t3('Giây mỗi đơn', 'Seconds per order', '每单秒数'), t3('Nhầm hàng', 'Error rate', '出错率'), t3('Người cần mỗi ca', 'People needed', '每班所需人数')]}
          rows={table.map((x) => [names[x.m], fmtNum(x.s.total, 0), `${fmtNum(x.s.errorPct, 1)}%`, x.n ?? '—'])}
          strongCol={3}
        />
        <Assumption>{t3('Thời gian từng công đoạn và tỷ lệ nhầm là số giả định cho kho nhỏ. Hãy bấm giờ 20 đơn thật ở kho của bạn để thay vào.', 'Task times and error rates are assumptions for a small warehouse. Time 20 real orders in yours to replace them.', '各环节时间与出错率为小型仓库的假设值。请在你的仓库实测 20 单后替换。')}</Assumption>
        <TryIt>{t3('Tăng số món mỗi đơn từ 1 lên 6. Gom 30 đơn có còn nhanh hơn gom 12 không?', 'Raise items per order from 1 to 6. Is a batch of 30 still faster than a batch of 12?', '把每单件数从 1 调到 6。30 单一批还比 12 单一批快吗？')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.fulfil} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

type HubPlan = 'hcm' | 'hn' | 'both';
const HUBS: Record<HubPlan, HubId[]> = { hcm: ['hcm'], hn: ['hn'], both: ['hn', 'hcm'] };

export const ShipLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [parcel, setParcel] = useState<Parcel>({ kg: 0.8, l: 25, w: 20, h: 15 });
  const [mix, setMix] = useState<Mix>({ hn: 20, north: 15, central: 15, hcm: 30, south: 20 });
  const [orders, setOrders] = useState(3000);
  const [rural, setRural] = useState(35);
  const [fixed, setFixed] = useState(20e6);
  const [safety, setSafety] = useState(150e6);
  const [plan, setPlan] = useState<HubPlan>('hcm');
  const p = useMemo(() => ({ orders, mix, parcel, rural: rural / 100, fixed, safetyValue: safety, holdPct: 25 }), [orders, mix, parcel, rural, fixed, safety]);
  const all = useMemo(() => (['hcm', 'hn', 'both'] as HubPlan[]).map((id) => ({ id, r: network(p, HUBS[id]) })), [p]);
  const cur = (all.find((x) => x.id === plan) ?? all[0]).r;
  const best = all.reduce((a, b) => (b.r.total < a.r.total ? b : a));
  const be = useMemo(() => twoHubBreakEven(p), [p]);
  const w = chargeable(parcel);
  const w5 = chargeable(parcel, 5000);
  const airCost = shipFee('far', w.billed, p.rural) - shipFee('far', parcel.kg, p.rural);
  const names: Record<HubPlan, string> = { hcm: tx(HUB_NAMES.hcm), hn: tx(HUB_NAMES.hn), both: t3('Cả hai kho', 'Both', '两仓') };

  useEffect(() => {
    onSummary(`Delivery network on GHTK Dec 2026 prices: parcel ${parcel.kg}kg ${parcel.l}x${parcel.w}x${parcel.h}cm, volumetric ${w.volumetric.toFixed(2)}kg, billed ${w.billed.toFixed(2)}kg. ${orders} orders/month, customer mix HN ${mix.hn}/North ${mix.north}/Central ${mix.central}/HCMC ${mix.hcm}/South ${mix.south}, rural ${rural}%. ${all.map((x) => `${x.id}: freight ${Math.round(x.r.fee)}/order, ${x.r.days.toFixed(1)} days, total ${Math.round(x.r.total)}/month`).join('; ')}. Cheapest: ${best.id}. Two warehouses break even at ${be ?? 'no'} orders/month.`);
  }, [parcel, w.volumetric, w.billed, orders, mix, rural, all, best.id, be, onSummary]);

  const dim = (k: 'l' | 'w' | 'h', label: string) => <Slider label={label} value={parcel[k]} min={5} max={80} onChange={(v) => setParcel((s) => ({ ...s, [k]: v }))} display={`${parcel[k]} cm`} />;

  return (
    <div className="space-y-4">
      <Explain title={t3('Cước giao hàng phụ thuộc vào chỗ hàng nằm và cái thùng', 'Freight depends on where stock sits and on the box', '运费取决于货放在哪里以及用什么箱子')}>
        <p>
          {t3(
            'Hãng vận chuyển so cân thật với khối lượng quy đổi từ kích thước thùng rồi tính theo số lớn hơn. Kho gần khách thì cước rẻ và giao nhanh, nhưng mỗi kho thêm vào là một khoản tiền thuê và một phần tồn dự phòng.',
            'Carriers compare actual weight with volumetric weight from the box size and bill the larger. Stock near customers ships cheaper and faster, but each extra warehouse adds rent and safety stock.',
            '承运商把实重与按箱体尺寸折算的体积重相比，按较大者计费。仓库离顾客近，运费更低、送达更快，但每多一个仓就多一份租金和安全库存。',
          )}
        </p>
        <Formula>{t3('Khối lượng quy đổi (kg) = dài × rộng × cao (cm) / 6000', 'Volumetric weight (kg) = length × width × height (cm) / 6000', '体积重（公斤）= 长 × 宽 × 高（厘米）/ 6000')}</Formula>
      </Explain>
      <SectionCard title={t3('Bạn có đang trả tiền cho không khí?', 'Are you paying for air?', '你在为空气付费吗？')} icon={<Box className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={t3('Cân nặng', 'Weight', '重量')} value={parcel.kg} min={0.1} max={15} step={0.1} onChange={(v) => setParcel((s) => ({ ...s, kg: v }))} display={`${fmtNum(parcel.kg, 1)} kg`} />
          {dim('l', t3('Dài', 'Length', '长'))}
          {dim('w', t3('Rộng', 'Width', '宽'))}
          {dim('h', t3('Cao', 'Height', '高'))}
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Khối lượng quy đổi', 'Volumetric weight', '体积重')} value={`${fmtNum(w.volumetric, 2)} kg`} hint={t3(`GHN chia 5000: ${fmtNum(w5.volumetric, 2)} kg`, `GHN divides by 5000: ${fmtNum(w5.volumetric, 2)} kg`, `GHN 除以 5000：${fmtNum(w5.volumetric, 2)} 公斤`)} />
          <Stat label={t3('Bị tính cước theo', 'Billed weight', '计费重量')} value={`${fmtNum(w.billed, 2)} kg`} tone={w.wasted > 0 ? 'bad' : 'good'} />
          <Stat label={t3('Tiền trả cho không khí, liên miền xa', 'Paid for air, distant region', '为空气付费（远距大区）')} value={money(airCost)} tone={airCost > 0 ? 'bad' : 'good'} hint={t3(`${money(airCost * orders)}/tháng nếu mọi đơn đi xa`, `${money(airCost * orders)}/month if every order went far`, `若全部远距，每月 ${money(airCost * orders)}`)} />
        </div>
      </SectionCard>
      <SectionCard title={t3('Chọn kho', 'Choose your warehouses', '选择仓库')} icon={<MapPinned className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={t3('Khách của bạn ở đâu?', 'Where are your customers?', '你的顾客在哪里？')}>
            {AREAS.map((a: AreaId) => (
              <Slider key={a} label={tx(AREA_NAMES[a])} value={mix[a]} min={0} max={100} step={5} onChange={(v) => setMix((s) => ({ ...s, [a]: v }))} display={p100(mix[a] / Math.max(1, AREAS.reduce((s, x) => s + mix[x], 0)), 0)} />
            ))}
          </Panel>
          <div className="space-y-2">
            <Slider label={t3('Đơn mỗi tháng', 'Orders per month', '每月订单')} value={orders} min={200} max={30000} step={100} onChange={setOrders} display={fmtNum(orders, 0)} />
            <Slider label={t3('Tỷ lệ đơn giao tới xã', 'Orders to rural communes', '送往乡镇的比例')} value={rural} min={0} max={100} step={5} onChange={setRural} display={`${rural}%`} />
            <Slider label={t3('Chi phí cố định mỗi kho/tháng', 'Fixed cost per warehouse/month', '每仓每月固定成本')} value={fixed} min={2e6} max={150e6} step={1e6} onChange={setFixed} display={money(fixed)} />
            <Slider label={t3('Tồn dự phòng khi dùng một kho', 'Safety stock with one warehouse', '单仓时的安全库存')} value={safety} min={0} max={1e9} step={10e6} onChange={setSafety} display={money(safety)} hint={t3('phí giữ 25% một năm', 'held at 25% a year', '年持有成本 25%')} />
            <Note tone="info">
              {be === null
                ? t3('Với phân bố khách này, hai kho không bao giờ rẻ hơn một kho.', 'With this customer mix, two warehouses never beat one.', '按此顾客分布，两仓永远不会比一仓便宜。')
                : t3(`Hai kho bắt đầu rẻ hơn từ khoảng ${fmtNum(be, 0)} đơn mỗi tháng. Bạn đang có ${fmtNum(orders, 0)}.`, `Two warehouses become cheaper from about ${fmtNum(be, 0)} orders a month. You have ${fmtNum(orders, 0)}.`, `每月约 ${fmtNum(be, 0)} 单起两仓更便宜。你现在有 ${fmtNum(orders, 0)} 单。`)}
            </Note>
          </div>
        </div>
        <CompareTable
          head={[t3('Phương án', 'Option', '方案'), t3('Cước mỗi đơn', 'Freight per order', '每单运费'), t3('Ngày giao', 'Days', '送达天数'), t3('Tiền kho', 'Warehouse', '仓库费'), t3('Giữ tồn dự phòng', 'Safety stock cost', '安全库存成本'), t3('Tổng mỗi tháng', 'Monthly total', '每月总计')]}
          rows={all.map((x) => [`${names[x.id]}${x.id === best.id ? ' ★' : ''}`, money(x.r.fee), fmtNum(x.r.days, 1), money(x.r.fixed), money(x.r.holding), money(x.r.total)])}
          strongCol={5}
        />
        <Seg<HubPlan> value={plan} onChange={setPlan} options={all.map((x) => ({ id: x.id, label: names[x.id] }))} />
        <CompareTable
          head={[t3('Khách ở', 'Customer area', '顾客地区'), t3('Gửi từ', 'Shipped from', '发货仓'), t3('Tuyến', 'Zone', '线路'), t3('Cước một đơn', 'Fee', '单价'), t3('Phí hoàn nếu bị từ chối', 'Return fee if refused', '拒收退回费')]}
          rows={cur.byArea.map((a) => [tx(AREA_NAMES[a.area]), tx(HUB_NAMES[a.hub]), tx(ZONE_NAMES[a.zone]), money(a.fee), money(returnFee(a.zone, a.fee))])}
          strongCol={3}
        />
        <Assumption>
          {t3(
            'Cước theo bảng giá Express của GHTK áp dụng từ 18/12/2026, gửi từ Hà Nội và TP.HCM, đã gồm VAT và phụ phí nhiên liệu 5%. Trang gốc không ghi tên vùng trên từng cột nên cách ghép là suy luận. Ngày giao là điểm giữa khoảng hãng công bố. Chưa tính phí khai giá và tuyến riêng đi Đà Nẵng.',
            'Fees follow GHTK’s Express list effective 18 December 2026 for parcels from Hanoi and HCMC, including VAT and a 5% fuel surcharge. The source page does not label every column by zone, so the matching is inferred. Delivery days are midpoints of the published ranges. Declared-value fees and the special Da Nang route are left out.',
            '运费依据 GHTK 自 2026-12-18 起对河内与胡志明市发货的 Express 价目表，含增值税与 5% 燃油附加费。原页面未逐列标注区域，对应关系为推断。送达天数取公布区间的中点。未计声明价值费与岘港专线。',
          )}
        </Assumption>
        <TryIt>{t3('Cho 70% khách ở miền Nam. Kho Hà Nội còn đáng mở không, hay chỉ nên thu nhỏ cái thùng?', 'Put 70% of customers in the South. Is a Hanoi warehouse still worth it, or should you just shrink the box?', '让 70% 的顾客在南部。河内仓还值得开吗，还是只需缩小箱子？')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.ship} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

export const ReturnsLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [p, setP] = useState({ orders: 1000, price: 250e3, cost: 110e3, feePct: 18, adPerOrder: 20e3, packing: 5e3, ship: 32e3, shipBack: 16e3, damagePct: 10, codShare: 0.7, codFail: 0.18, prepaidFail: 0.04 });
  const set = (x: Partial<typeof p>) => setP((s) => ({ ...s, ...x }));
  const [confirm, setConfirm] = useState(true);
  const [discount, setDiscount] = useState(0);
  const [threshold, setThreshold] = useState(0.5);
  const [keepGood, setKeepGood] = useState(50);
  const e = codEconomics(p);
  const lev = withLevers(p, { confirm, confirmCost: 3000, confirmCatch: 0.45, confirmLose: 0.03, prepayDiscountPct: discount, prepaySwitch: Math.min(0.6, discount * 0.08) });
  const risk = useMemo(() => riskOrders(p.codFail), [p.codFail]);
  const sweep = useMemo(() => THRESHOLDS.map((t) => ({ t, r: thresholdPolicy(risk, e.win, e.lose, t, keepGood / 100, p.adPerOrder) })), [risk, e.win, e.lose, keepGood, p.adPerOrder]);
  const none = thresholdPolicy(risk, e.win, e.lose, 1.01, keepGood / 100, p.adPerOrder);
  const now = thresholdPolicy(risk, e.win, e.lose, threshold, keepGood / 100, p.adPerOrder);
  const best = sweep.reduce((a, b) => (b.r.perOrder > a.r.perOrder ? b : a));
  const helps = best.r.perOrder > none.perOrder + 1;
  const drop = e.at(0.1) > 0 ? 1 - e.at(0.2) / e.at(0.1) : null;

  useEffect(() => {
    onSummary(`COD refusals: price ${p.price}, cost ${p.cost}, COD share ${(p.codShare * 100).toFixed(0)}%, COD refusal ${(p.codFail * 100).toFixed(0)}%. A delivered order earns ${Math.round(e.win)}, a refused one loses ${Math.round(e.lose)}; break-even refusal rate ${(e.breakEven * 100).toFixed(0)}%. Monthly profit on ${p.orders} orders ${Math.round(e.profit)}. With confirmation calls ${confirm ? 'on' : 'off'} and prepay discount ${discount}%: profit change ${Math.round(lev.gain)}, refusal rate ${(lev.failRate * 100).toFixed(1)}%. Risk threshold ${threshold}: flags ${(now.flagged * 100).toFixed(0)}% of COD orders, catches ${(now.caught * 100).toFixed(0)}% of refusals, loses ${(now.goodLost * 100).toFixed(1)}% of good customers, profit/COD order ${Math.round(now.perOrder)} vs ${Math.round(none.perOrder)} without. Best threshold ${best.t}.`);
  }, [p, e.win, e.lose, e.breakEven, e.profit, confirm, discount, lev.gain, lev.failRate, threshold, now, none.perOrder, best.t, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Một đơn hoàn ăn hết lãi của mấy đơn tốt?', 'How many good orders does one refusal wipe out?', '一单拒收会吃掉几单利润？')}>
        <p>
          {t3(
            'Đơn bị từ chối vẫn tốn quảng cáo, đóng gói, cước đi, cước về và một phần giá trị hàng. Có hai cách sai: để lọt đơn xấu, hoặc chặn quá tay làm mất khách tốt.',
            'A refused order still costs advertising, packing, freight both ways and some of the product’s value. You can fail in two ways: letting bad orders through, or blocking so hard that good customers leave.',
            '拒收订单仍要承担广告、打包、往返运费以及部分货值。错误有两种：放过坏单，或拦得太狠而流失好顾客。',
          )}
        </p>
        <Formula>{t3('Tỷ lệ hoàn hòa vốn = lãi đơn thành công / (lãi đơn thành công + lỗ đơn hoàn)', 'Break-even refusal rate = profit per delivery / (profit per delivery + loss per refusal)', '保本拒收率 = 成功单利润 / (成功单利润 + 拒收单损失)')}</Formula>
      </Explain>
      <SectionCard title={t3('Sổ lãi lỗ của đơn COD', 'The COD ledger', '货到付款账本')} icon={<Undo2 className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Giá bán', 'Price', '售价')} value={p.price} min={50e3} max={1.5e6} step={10e3} onChange={(v) => set({ price: v })} display={money(p.price)} />
          <Slider label={t3('Giá vốn', 'Unit cost', '成本')} value={p.cost} min={10e3} max={1e6} step={5e3} onChange={(v) => set({ cost: v })} display={money(p.cost)} />
          <Slider label={t3('Phí sàn khi giao thành công', 'Marketplace fees on delivery', '成功交付的平台费')} value={p.feePct} min={0} max={38} onChange={(v) => set({ feePct: v })} display={`${p.feePct}%`} />
          <Slider label={t3('Quảng cáo mỗi đơn', 'Ads per order', '每单广告费')} value={p.adPerOrder} min={0} max={150e3} step={1e3} onChange={(v) => set({ adPerOrder: v })} display={money(p.adPerOrder)} />
          <Slider label={t3('Cước chiều đi', 'Outbound freight', '去程运费')} value={p.ship} min={15e3} max={100e3} step={1e3} onChange={(v) => set({ ship: v, shipBack: Math.round(v / 2) })} display={money(p.ship)} hint={t3(`hoàn về ${money(p.shipBack)}, bằng nửa cước đi`, `return ${money(p.shipBack)}, half the outbound fee`, `退回 ${money(p.shipBack)}，为去程一半`)} />
          <Slider label={t3('Giá trị hàng mất khi quay về', 'Value lost on returned goods', '退回货值损失')} value={p.damagePct} min={0} max={60} step={5} onChange={(v) => set({ damagePct: v })} display={`${p.damagePct}%`} />
          <Slider label={t3('Tỷ lệ đơn COD', 'COD share', '货到付款占比')} value={p.codShare * 100} min={0} max={100} step={5} onChange={(v) => set({ codShare: v / 100 })} display={p100(p.codShare, 0)} />
          <Slider label={t3('Đơn COD bị từ chối', 'COD orders refused', '货到付款拒收率')} value={Math.round(p.codFail * 100)} min={2} max={45} onChange={(v) => set({ codFail: v / 100 })} display={p100(p.codFail, 0)} />
          <Slider label={t3('Đơn trả trước bị hoàn', 'Prepaid orders returned', '预付订单退回率')} value={Math.round(p.prepaidFail * 100)} min={0} max={20} onChange={(v) => set({ prepaidFail: v / 100 })} display={p100(p.prepaidFail, 0)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Đơn thành công', 'Delivered order', '成功一单')} value={money(e.win)} tone={e.win > 0 ? 'good' : 'bad'} />
          <Stat label={t3('Đơn bị hoàn', 'Refused order', '拒收一单')} value={money(-e.lose)} tone="bad" hint={e.win > 0 ? t3(`bằng lãi của ${fmtNum(e.lose / e.win, 1)} đơn tốt`, `equals ${fmtNum(e.lose / e.win, 1)} good orders`, `相当于 ${fmtNum(e.lose / e.win, 1)} 单利润`) : undefined} />
          <Stat label={t3('Tỷ lệ hoàn hòa vốn', 'Break-even refusal rate', '保本拒收率')} value={p100(e.breakEven, 0)} hint={`${t3('hiện tại', 'now', '目前')} ${p100(e.failRate, 1)}`} tone={e.failRate < e.breakEven ? 'good' : 'bad'} />
          <Stat label={t3('Lãi 1.000 đơn', 'Profit on 1,000 orders', '1,000 单利润')} value={money(e.profit)} tone={e.profit > 0 ? 'good' : 'bad'} />
        </div>
        <LineChart
          series={[{ points: Array.from({ length: 41 }, (_, i) => [i, e.at(i / 100)] as [number, number]), color: C.blue, label: t3('Lãi 1.000 đơn theo tỷ lệ hoàn', 'Profit on 1,000 orders by refusal rate', '不同拒收率下 1,000 单利润') }]}
          hLines={[{ y: 0, color: C.red }]}
          vMarkers={[{ x: e.failRate * 100, label: t3('bạn', 'you', '你'), color: C.amber }]}
          xFmt={(v) => `${fmtNum(v, 0)}%`}
          yFmt={axisM}
          ariaLabel={t3('Lãi theo tỷ lệ hoàn', 'Profit by refusal rate', '利润与拒收率')}
        />
        {drop !== null && (
          <Note tone="info">
            {t3(`Với số của bạn, tỷ lệ hoàn đi từ 10% lên 20% làm mất ${p100(drop, 0)} lãi. Một người bán phát biểu trên VnEconomy (16/12/2026) ước mức này có thể tới 37%.`, `With your numbers, moving from 10% to 20% refusals cuts profit by ${p100(drop, 0)}. A seller quoted by VnEconomy (16 December 2026) put the hit at up to 37%.`, `按你的数据，拒收率从 10% 升至 20% 会减少 ${p100(drop, 0)} 的利润。VnEconomy（2026-12-16）引述的一位卖家估计最高可达 37%。`)}
          </Note>
        )}
      </SectionCard>
      <SectionCard title={t3('Hai biện pháp áp cho mọi đơn', 'Two measures for every order', '适用于所有订单的两项措施')} icon={<PhoneCall className="w-5 h-5 text-[#C2410C]" />}>
        <div className="grid sm:grid-cols-2 gap-3 items-start">
          <div className="space-y-2">
            <Seg value={confirm ? 'on' : 'off'} onChange={(v) => setConfirm(v === 'on')} options={[{ id: 'on', label: t3('Có gọi xác nhận', 'Confirm by phone', '电话确认') }, { id: 'off', label: t3('Không gọi', 'No calls', '不打电话') }]} />
            <Assumption>{t3('Giả định: 3.000 đồng mỗi cuộc, loại được 45% đơn sẽ bị từ chối, làm mất 3% đơn tốt.', 'Assumed: 3,000 dong a call, removes 45% of would-be refusals, loses 3% of good orders.', '假设：每通 3,000 盾，排除 45% 将被拒收的订单，流失 3% 好订单。')}</Assumption>
          </div>
          <Slider label={t3('Giảm giá khi trả trước', 'Prepayment discount', '预付折扣')} value={discount} min={0} max={10} step={0.5} onChange={setDiscount} display={`${fmtNum(discount, 1)}%`} hint={t3('giả định mỗi 1% kéo 8% khách COD sang trả trước', 'assumes each 1% moves 8% of COD buyers to prepay', '假设每 1% 可让 8% 的货到付款顾客改为预付')} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Lãi thay đổi', 'Change in profit', '利润变化')} value={money(lev.gain)} tone={lev.gain > 0 ? 'good' : lev.gain < 0 ? 'bad' : 'default'} />
          <Stat label={t3('Tỷ lệ hoàn sau biện pháp', 'Refusal rate afterwards', '措施后拒收率')} value={p100(lev.failRate)} hint={`${t3('trước đó', 'before', '之前')} ${p100(e.failRate)}`} />
          <Stat label={t3('Đơn thực gửi', 'Orders shipped', '实际发货')} value={fmtNum(lev.shipped, 0)} hint={t3('trên 1.000 đơn đặt', 'of 1,000 placed', '共 1,000 单')} />
        </div>
      </SectionCard>
      <SectionCard title={t3('Chỉ yêu cầu trả trước với đơn rủi ro cao', 'Ask only risky orders to prepay', '仅要求高风险订单预付')} icon={<ShieldAlert className="w-5 h-5 text-[#C2410C]" />}>
        <p className="text-sm">
          {t3(
            '5.000 đơn COD giả lập được chấm điểm theo đơn giá trị cao, khách mới, từng từ chối nhận, địa chỉ thiếu và đơn từ livestream. Đơn có điểm từ ngưỡng trở lên phải trả trước. Khách xấu bỏ đơn, một phần khách tốt cũng bỏ.',
            '5,000 simulated COD orders are scored on order value, new customer, past refusals, incomplete address and livestream origin. Orders at or above the cut-off must prepay. Bad buyers drop out, and so do some good ones.',
            '对 5,000 笔模拟货到付款订单按金额、新客、拒收历史、地址不全与直播来源评分。达到阈值的订单须预付。坏顾客会放弃，部分好顾客也会放弃。',
          )}
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Ngưỡng xác suất từ chối', 'Refusal probability cut-off', '拒收概率阈值')} value={threshold} min={0} max={1} step={0.025} onChange={setThreshold} display={p100(threshold)} />
          <Slider label={t3('Khách tốt chịu trả trước', 'Good buyers who agree to prepay', '愿意预付的好顾客')} value={keepGood} min={0} max={100} step={5} onChange={setKeepGood} display={`${keepGood}%`} />
        </div>
        <LineChart
          series={[{ points: sweep.map((x) => [x.t * 100, x.r.perOrder / 1000]), color: C.violet, label: t3('Lãi mỗi đơn COD (nghìn đồng)', 'Profit per COD order (thousand dong)', '每单利润（千盾）') }]}
          hLines={[{ y: none.perOrder / 1000, label: t3('không chặn', 'no filter', '不拦截'), color: C.slate }]}
          dots={[{ x: threshold * 100, y: now.perOrder / 1000, color: C.red, label: t3('bạn', 'you', '你') }]}
          xFmt={(v) => `${fmtNum(v, 0)}%`}
          yFmt={(v) => fmtNum(v, 1)}
          ariaLabel={t3('Lãi mỗi đơn theo ngưỡng rủi ro', 'Profit per order by risk cut-off', '每单利润与风险阈值')}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Đơn bị yêu cầu trả trước', 'Orders asked to prepay', '被要求预付')} value={p100(now.flagged, 0)} />
          <Stat label={t3('Đơn xấu bắt được', 'Bad orders caught', '拦下的坏单')} value={p100(now.caught, 0)} tone="good" />
          <Stat label={t3('Khách tốt bị mất', 'Good buyers lost', '流失的好顾客')} value={p100(now.goodLost)} tone="bad" />
          <Stat label={t3('Lãi thêm mỗi đơn', 'Extra profit per order', '每单多赚')} value={money(now.perOrder - none.perOrder)} tone={now.perOrder >= none.perOrder ? 'good' : 'bad'} />
        </div>
        <Note tone={helps ? 'good' : 'info'}>
          {helps
            ? t3(`Ngưỡng tốt nhất là ${p100(best.t)}: chỉ hỏi ${p100(best.r.flagged, 0)} số đơn mà chặn được ${p100(best.r.caught, 0)} đơn xấu.`, `The best cut-off is ${p100(best.t)}: ask only ${p100(best.r.flagged, 0)} of orders and stop ${p100(best.r.caught, 0)} of the bad ones.`, `最佳阈值为 ${p100(best.t)}：只需询问 ${p100(best.r.flagged, 0)} 的订单，就能拦下 ${p100(best.r.caught, 0)} 的坏单。`)
            : t3('Với các con số này, không ngưỡng nào đáng dùng: khách tốt mất đi đắt hơn đơn xấu chặn được.', 'With these numbers no cut-off is worth using: the good customers lost cost more than the bad orders stopped.', '按这些数字，没有阈值值得使用：流失的好顾客比拦下的坏单更贵。')}
        </Note>
        <Assumption>{t3('Điểm rủi ro ở đây là mô hình giả lập để học cách chọn ngưỡng, không phải công cụ chấm khách thật.', 'The risk score is simulated to teach how to choose a cut-off. It is not a tool for scoring real customers.', '此处风险评分为模拟模型，用于学习如何选择阈值，并非评估真实顾客的工具。')}</Assumption>
        <TryIt>{t3('Kéo ngưỡng về 0%, tức bắt mọi khách trả trước. Lãi mỗi đơn thay đổi ra sao?', 'Drag the cut-off to 0%, so everyone must prepay. What happens to profit per order?', '把阈值拖到 0%，即所有人都须预付。每单利润如何变化？')}</TryIt>
      </SectionCard>
      <TriQuiz items={OP_QUIZZES.returns} onPass={onPass} done={done} />
    </div>
  );
};
