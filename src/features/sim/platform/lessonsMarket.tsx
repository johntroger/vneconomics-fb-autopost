/** Bài 4–6: giá động gọi xe · cuộc đua hai nền tảng · chiết khấu và giao dịch ngoài sàn. */
import React, { useEffect, useMemo, useState } from 'react';
import { CloudRain, Landmark, Percent, Swords } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { BE_SPLIT, MARKETS, RIDE_PRESETS, TAKE_PRESETS } from './pfData.ts';
import { armstrongDuopoly, bestTake, hhi, racePath, RIDE, rideCapacity, rideCurve, rideDemand, rideEquilibrium, ridePeak, takeRateAt, tippingIndex } from './pfModels.ts';
import { BLUE, btnGhost, CompareTable, Explain, fmtNum, Formula, GREEN, HBars, k, type LessonProps, LineChart, ORANGE, p100, Panel, RED, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, Verdict } from './pfUi.tsx';

/* ─────────────── Bài 4 ─────────────── */

export const SurgeLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [scene, setScene] = useState<'normal' | 'rush' | 'rain'>('rain');
  const [mult, setMult] = useState(1);
  const [drivers, setDrivers] = useState(RIDE_PRESETS[2].p.drivers);
  const [potential, setPotential] = useState(RIDE_PRESETS[2].p.potential);
  const [commission, setCommission] = useState(25);
  const [elastic, setElastic] = useState(0.4);
  const r = useMemo(() => ({ drivers, potential, fare: 40, commission: commission / 100, supplyElasticity: elastic }), [drivers, potential, commission, elastic]);
  const now = useMemo(() => rideEquilibrium(r, mult), [r, mult]);
  const flat = useMemo(() => rideEquilibrium(r, 1), [r]);
  const curve = useMemo(() => rideCurve(r), [r]);
  const bestTrips = curve.reduce((a, b) => (b.trips > a.trips ? b : a));
  const peak = useMemo(() => ridePeak(now.drivers), [now.drivers]);
  const chase = now.eta > peak.eta * 1.05;
  const etas = Array.from({ length: 100 }, (_, i) => RIDE.etaScale / Math.sqrt(now.drivers) + i * 0.5);
  useEffect(() => {
    onSummary(`Ride-hailing: ${drivers} drivers online, ${potential} potential riders/hour, base fare 40k VND, commission ${commission}%, surge ${mult}x. Pick-up time ${now.eta.toFixed(1)} min, completed trips ${Math.round(now.trips)}/h (vs ${Math.round(flat.trips)}/h at 1x), driver income ${now.driverHourly.toFixed(0)}k/h (vs ${flat.driverHourly.toFixed(0)}k), share of driver time spent on pick-ups ${(now.pickupShare * 100).toFixed(0)}%. Trips peak at ${bestTrips.mult.toFixed(2)}x. ${chase ? 'The market is in the wild-goose-chase region.' : 'The market is in the efficient region.'}`);
  }, [drivers, potential, commission, mult, now, flat, bestTrips, chase, onSummary]);
  const pick = (id: 'normal' | 'rush' | 'rain') => {
    const n = RIDE_PRESETS.find((x) => x.id === id) ?? RIDE_PRESETS[0];
    setScene(id);
    setDrivers(n.p.drivers);
    setPotential(n.p.potential);
    setMult(1);
  };
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Đuổi theo khách ở xa', en: 'Chasing distant riders', zh: '追赶远处的乘客' })}>
        <p>
          {tx({
            vi: 'Khi còn nhiều xe rảnh, luôn có xe ở gần bạn. Khi gần hết xe rảnh, ứng dụng phải gọi xe ở rất xa. Tài xế mất 20 đến 30 phút chỉ để đi đón, nên càng ít xe rảnh hơn nữa, và số chuyến hoàn thành giảm. Kinh tế học gọi tình trạng này là "đuổi ngỗng trời" (wild goose chase).',
            en: 'With many idle cars there is always one near you. When almost none are idle, the app must send a car from far away. Drivers spend 20 to 30 minutes just reaching riders, which leaves even fewer idle cars, and completed trips fall. Economists call this a wild goose chase.',
            zh: '空车多时，附近总有车。空车几乎用尽时，应用只能派远处的车。司机花 20 到 30 分钟去接人，空车更少，完成的行程随之下降。经济学家称之为"野鹅追逐"（wild goose chase）。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Bạn là người đặt hệ số giá', en: 'You set the surge multiplier', zh: '由你设定加价倍数' })} icon={<CloudRain className="w-5 h-5 text-[#146EBE]" />}>
        <Seg options={RIDE_PRESETS.map((x) => ({ id: x.id, label: tx(x.name) }))} value={scene} onChange={pick} />
        <Slider label={tx({ vi: 'Hệ số giá', en: 'Surge multiplier', zh: '加价倍数' })} value={mult} min={0.7} max={2.5} step={0.05} onChange={setMult} display={`${fmtNum(mult, 2)}× = ${k(40 * mult)}`} />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Tài xế đang bật app', en: 'Drivers online', zh: '在线司机' })} value={drivers} min={300} max={2000} step={50} onChange={setDrivers} display={fmtNum(drivers, 0)} />
          <Slider label={tx({ vi: 'Người muốn đi mỗi giờ', en: 'Potential riders per hour', zh: '每小时潜在乘客' })} value={potential} min={1000} max={10000} step={100} onChange={setPotential} display={fmtNum(potential, 0)} />
          <Slider label={tx({ vi: 'Tài xế phản ứng với giá', en: 'Driver response to price', zh: '司机对价格的反应' })} value={elastic} min={0} max={1.2} step={0.1} onChange={setElastic} display={fmtNum(elastic, 1)} hint={tx({ vi: '0,4: giá tăng 10% thì thêm khoảng 4% tài xế', en: '0.4: a 10% higher price brings about 4% more drivers', zh: '0.4：价格涨 10% 约增加 4% 司机' })} />
          <Slider label={tx({ vi: 'Chiết khấu nền tảng', en: 'Platform commission', zh: '平台抽成' })} value={commission} min={0} max={40} onChange={setCommission} display={`${commission}%`} />
        </div>
        {chase ? (
          <Verdict tone="bad">{tx({ vi: `Thị trường đang kẹt: tài xế dùng ${p100(now.pickupShare)} thời gian để chạy đi đón, khách chờ ${fmtNum(now.eta, 0)} phút. Thử tăng hệ số giá.`, en: `The market is stuck: drivers spend ${p100(now.pickupShare)} of their time reaching riders, who wait ${fmtNum(now.eta, 0)} minutes. Try a higher multiplier.`, zh: `市场陷入僵局：司机把 ${p100(now.pickupShare)} 的时间花在接客路上，乘客等待 ${fmtNum(now.eta, 0)} 分钟。试着提高倍数。` })}</Verdict>
        ) : mult > bestTrips.mult + 0.15 ? (
          <Verdict tone="warn">{tx({ vi: 'Xe đến nhanh, nhưng giá đang cao hơn mức cần thiết: nhiều người bỏ chuyến dù vẫn còn xe rảnh.', en: 'Cars arrive quickly, but the price is higher than needed: people give up trips while cars sit idle.', zh: '车来得很快，但价格高于必要水平：仍有空车，却有许多人放弃出行。' })}</Verdict>
        ) : (
          <Verdict tone="good">{tx({ vi: `Thị trường chạy trơn: khách chờ ${fmtNum(now.eta, 1)} phút và số chuyến gần mức cao nhất.`, en: `The market runs smoothly: riders wait ${fmtNum(now.eta, 1)} minutes and trips are near their peak.`, zh: `市场运转顺畅：乘客等待 ${fmtNum(now.eta, 1)} 分钟，行程数接近峰值。` })}</Verdict>
        )}
        <CompareTable
          strongCol={2}
          head={['', tx({ vi: 'Giữ giá thường (1×)', en: 'Flat price (1×)', zh: '原价 (1×)' }), tx({ vi: `Giá của bạn (${fmtNum(mult, 2)}×)`, en: `Your price (${fmtNum(mult, 2)}×)`, zh: `你的价格 (${fmtNum(mult, 2)}×)` })]}
          rows={[
            [tx({ vi: 'Khách chờ xe', en: 'Waiting time', zh: '等待时间' }), ...[flat, now].map((x) => `${fmtNum(x.eta, 1)} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}`)],
            [tx({ vi: 'Chuyến hoàn thành mỗi giờ', en: 'Completed trips per hour', zh: '每小时完成行程' }), ...[flat, now].map((x) => fmtNum(x.trips, 0))],
            [tx({ vi: 'Tài xế nhận mỗi giờ', en: 'Driver income per hour', zh: '司机每小时收入' }), ...[flat, now].map((x) => k(x.driverHourly))],
            [tx({ vi: 'Nền tảng thu mỗi giờ', en: 'Platform revenue per hour', zh: '平台每小时收入' }), ...[flat, now].map((x) => `${fmtNum(x.platformRevenue / 1000, 1)} ${tx({ vi: 'triệu ₫', en: 'M VND', zh: '百万盾' })}`)],
            [tx({ vi: 'Lợi ích của khách mỗi giờ', en: 'Rider surplus per hour', zh: '乘客每小时剩余' }), ...[flat, now].map((x) => `${fmtNum(x.riderSurplus / 1000, 1)} ${tx({ vi: 'triệu ₫', en: 'M VND', zh: '百万盾' })}`)],
          ]}
        />
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={tx({ vi: 'Số chuyến theo thời gian chờ', en: 'Trips by waiting time', zh: '行程数随等待时间变化' })}>
            <LineChart
              series={[
                { points: etas.map((t) => [t, rideCapacity(now.drivers, t)]), color: BLUE, label: tx({ vi: 'Đội xe phục vụ được', en: 'What the fleet can serve', zh: '车队可服务量' }) },
                { points: etas.map((t) => [t, rideDemand(r, mult, t)]), color: ORANGE, label: tx({ vi: 'Khách muốn đi ở giá này', en: 'Riders at this price', zh: '此价格下的乘客' }) },
              ]}
              dots={[{ x: now.eta, y: now.trips, color: chase ? RED : GREEN, label: tx({ vi: 'hiện tại', en: 'now', zh: '当前' }) }]}
              yMin={0}
              width={460}
              xFmt={(v) => `${fmtNum(v, 0)}'`}
              yFmt={(v) => fmtNum(v, 0)}
              ariaLabel={tx({ vi: 'Cung và cầu chuyến xe theo thời gian chờ', en: 'Trip supply and demand by waiting time', zh: '按等待时间的行程供需' })}
            />
          </Panel>
          <Panel title={tx({ vi: 'Số chuyến theo hệ số giá', en: 'Trips by multiplier', zh: '行程数随倍数变化' })}>
            <LineChart
              series={[{ points: curve.map((c) => [c.mult, c.trips]), color: BLUE, label: tx({ vi: 'Chuyến hoàn thành mỗi giờ', en: 'Completed trips per hour', zh: '每小时完成行程' }) }]}
              dots={[{ x: mult, y: now.trips, color: ORANGE }]}
              vMarkers={[{ x: bestTrips.mult, label: tx({ vi: 'nhiều chuyến nhất', en: 'most trips', zh: '行程最多' }), color: GREEN }]}
              yMin={0}
              width={460}
              xFmt={(v) => `${fmtNum(v, 1)}×`}
              yFmt={(v) => fmtNum(v, 0)}
              ariaLabel={tx({ vi: 'Số chuyến theo hệ số giá', en: 'Trips by surge multiplier', zh: '行程数随加价倍数变化' })}
            />
          </Panel>
        </div>
        <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Mô hình chỉ đo hiệu quả, không đo công bằng: khi giá tăng, người thu nhập thấp là người bỏ chuyến trước. Đây là lý do nhiều nơi đặt trần hệ số giá lúc thiên tai.', en: 'The model measures efficiency, not fairness: when prices rise, lower-income riders give up first. That is why some places cap surge during disasters.', zh: '模型衡量效率而非公平：涨价时，低收入乘客最先放弃出行。因此一些地方在灾害期间对加价设上限。' })}</p>
        <TryIt>{tx({ vi: 'Ở kịch bản mưa lớn, tăng dần hệ số giá từ 1. Đến một mức, thời gian chờ rơi từ hàng chục phút xuống vài phút và cả ba bên cùng lợi. Sau đó chuyển sang giờ thường: hệ số giá nào tốt nhất?', en: 'In heavy rain, raise the multiplier step by step from 1. At some point waiting drops from tens of minutes to a few, and all three parties gain. Then switch to a normal hour: which multiplier is best?', zh: '在暴雨情景中，从 1 逐步提高倍数。到某一点，等待时间从几十分钟降到几分钟，三方同时受益。再切换到平峰：哪个倍数最好？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.surge} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

export const RaceLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [net, setNet] = useState(3);
  const [mb, setMb] = useState(10);
  const [ms, setMs] = useState(10);
  const [edge, setEdge] = useState(0);
  const [start, setStart] = useState(55);
  const [churn, setChurn] = useState(12);
  const r = useMemo(() => ({ netBuyer: net, netSeller: net, multiBuyer: mb / 100, multiSeller: ms / 100, edge: edge / 10, start: start / 100, churn: churn / 100 }), [net, mb, ms, edge, start, churn]);
  const path = useMemo(() => racePath(r, 60), [r]);
  const idx = tippingIndex(r);
  const end = path[60].x;
  const [t1, setT1] = useState(60);
  const [cross, setCross] = useState(40);
  const duo = armstrongDuopoly({ t1, t2: t1, a1: cross, a2: cross, f1: 20, f2: 20 });
  useEffect(() => {
    onSummary(`Two-platform race: network pull ${net}, buyers using both ${mb}%, sellers on both ${ms}%, quality edge of A ${edge / 10}, starting share of A ${start}%, monthly churn ${churn}%. Tipping index ${idx.toFixed(2)} (>1 means a 50/50 split is unstable). Share of A after 60 months ${(end * 100).toFixed(0)}%, HHI ${Math.round(hhi([end * 100, 100 - end * 100]))}. Armstrong duopoly with differentiation ${t1} and cross benefit ${cross}: ${duo.shares ? `price ${duo.p1}k, profit ${duo.profit}k per platform` : 'no market-sharing equilibrium'}.`);
  }, [net, mb, ms, edge, start, churn, idx, end, t1, cross, duo.shares, duo.p1, duo.profit, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Chia đôi hay thắng hết?', en: 'Split or winner-take-all?', zh: '平分还是赢家通吃？' })}>
        <p>
          {tx({
            vi: 'Hiệu ứng mạng lưới kéo mọi người về nơi đông hơn. Nhưng nếu người bán đăng hàng trên cả hai sàn, người mua mở cả hai ứng dụng để so giá, thì sàn lớn mất lợi thế đó. Chỉ số nghiêng dưới đây gộp hai lực: lớn hơn 1 là thị trường sẽ đổ về một bên.',
            en: 'Network effects pull everyone to the busier platform. But if sellers list on both and buyers open both apps to compare, the larger one loses that advantage. The tipping index below combines the two forces: above 1, the market falls to one side.',
            zh: '网络效应把所有人拉向更热闹的平台。但如果卖家在两个平台都上架、买家同时打开两个应用比价，大平台就失去优势。下方的倾斜指数综合了两种力量：大于 1，市场将倒向一方。',
          })}
        </p>
        <Formula>{tx({ vi: 'Chỉ số nghiêng = [sức hút × (1 − người bán dùng cả hai) / 2] × [sức hút × (1 − người mua dùng cả hai) / 2]', en: 'Tipping index = [pull × (1 − sellers on both) / 2] × [pull × (1 − buyers on both) / 2]', zh: '倾斜指数 = [吸引力 × (1 − 双平台卖家) / 2] × [吸引力 × (1 − 双平台买家) / 2]' })}</Formula>
      </Explain>
      <SectionCard title={tx({ vi: 'Sàn A gặp sàn B', en: 'Platform A meets platform B', zh: '平台 A 对平台 B' })} icon={<Swords className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Sức hút mạng lưới', en: 'Network pull', zh: '网络吸引力' })} value={net} min={0} max={6} step={0.1} onChange={setNet} display={fmtNum(net, 1)} />
          <Slider label={tx({ vi: 'Người bán có mặt trên cả hai sàn', en: 'Sellers on both platforms', zh: '同时入驻两平台的卖家' })} value={ms} min={0} max={100} step={5} onChange={setMs} display={`${ms}%`} />
          <Slider label={tx({ vi: 'Người mua dùng cả hai sàn', en: 'Buyers using both', zh: '同时使用两平台的买家' })} value={mb} min={0} max={100} step={5} onChange={setMb} display={`${mb}%`} />
          <Slider label={tx({ vi: 'Thị phần ban đầu của A', en: 'Starting share of A', zh: 'A 的初始份额' })} value={start} min={5} max={95} onChange={setStart} display={`${start}%`} />
          <Slider label={tx({ vi: 'Lợi thế chất lượng của A', en: 'Quality edge of A', zh: 'A 的质量优势' })} value={edge} min={-10} max={10} onChange={setEdge} display={fmtNum(edge / 10, 1)} />
          <Slider label={tx({ vi: 'Khách xem xét đổi sàn mỗi tháng', en: 'Users reconsidering each month', zh: '每月考虑换平台的用户' })} value={churn} min={1} max={40} onChange={setChurn} display={`${churn}%`} hint={tx({ vi: 'Chi phí chuyển đổi cao thì tỷ lệ này thấp', en: 'High switching costs make this low', zh: '转换成本越高，比例越低' })} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Chỉ số nghiêng', en: 'Tipping index', zh: '倾斜指数' })} value={fmtNum(idx, 2)} tone={idx > 1 ? 'bad' : 'good'} hint={idx > 1 ? tx({ vi: 'sẽ nghiêng về một bên', en: 'will tip to one side', zh: '将倒向一方' }) : tx({ vi: 'hai bên cùng tồn tại', en: 'both can coexist', zh: '双方可共存' })} />
          <Stat label={tx({ vi: 'A sau 5 năm', en: 'A after 5 years', zh: '5 年后的 A' })} value={p100(end)} />
          <Stat label={tx({ vi: 'B sau 5 năm', en: 'B after 5 years', zh: '5 年后的 B' })} value={p100(1 - end)} />
          <Stat label="HHI" value={fmtNum(hhi([end * 100, 100 - end * 100]), 0)} hint={tx({ vi: 'thấp nhất với 2 sàn: 5.000', en: 'lowest with 2 platforms: 5,000', zh: '两平台最低：5,000' })} />
        </div>
        <LineChart
          series={[
            { points: path.map((q, i) => [i, q.x * 100]), color: BLUE, label: tx({ vi: 'Người mua của A', en: 'Buyers on A', zh: 'A 的买家' }) },
            { points: path.map((q, i) => [i, q.y * 100]), color: ORANGE, dashed: true, label: tx({ vi: 'Người bán của A', en: 'Sellers on A', zh: 'A 的卖家' }) },
          ]}
          hLines={[{ y: 50, color: '#94A3B8' }]}
          yMin={0}
          yMax={100}
          height={190}
          xFmt={(v) => `T${Math.round(v)}`}
          yFmt={(v) => `${Math.round(v)}%`}
          ariaLabel={tx({ vi: 'Thị phần của A theo tháng', en: 'Share of A by month', zh: 'A 的每月份额' })}
        />
        <TryIt>{tx({ vi: 'Với sức hút 3 và 10% dùng cả hai, A dẫn 55% là đủ thắng áp đảo. Tăng người bán có mặt trên cả hai sàn lên 70% và xem cuộc đua đổi hẳn. Đó là lý do sàn lớn hay muốn người bán độc quyền.', en: 'With pull 3 and 10% using both, a 55% lead is enough for A to dominate. Raise sellers on both to 70% and the race changes completely. That is why large platforms like seller exclusivity.', zh: '吸引力为 3、10% 双平台使用时，A 领先 55% 就足以压倒对手。把双平台卖家提高到 70%，竞赛彻底改变。这就是大平台偏好卖家独家的原因。' })}</TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Thị trường Việt Nam đang tập trung đến đâu', en: 'How concentrated Vietnamese markets are', zh: '越南市场集中度如何' })} icon={<Landmark className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-3 gap-4">
          {MARKETS.map((m) => (
            <Panel key={m.id} title={`${tx(m.name)} · ${m.period}`}>
              <HBars rows={m.rows.map((x) => ({ label: x.name, value: x.share }))} fmt={(v) => `${fmtNum(v, 1)}%`} ariaLabel={`${tx(m.name)} ${m.period}`} />
              <p className="text-sm font-bold">HHI ≈ {fmtNum(hhi(m.rows.map((x) => x.share)), 0)}</p>
              <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx(m.note)}</p>
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#146EBE] dark:text-sky-300 underline">
                {m.source}
              </a>
            </Panel>
          ))}
        </div>
        <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
          {tx({
            vi: 'Theo Luật Cạnh tranh, doanh nghiệp có thị phần từ 30% trở lên trên thị trường liên quan được coi là có vị trí thống lĩnh. Có vị trí thống lĩnh không phải là vi phạm; lạm dụng nó mới bị cấm. Luật sửa đổi được Quốc hội thông qua tháng 11/2026, hiệu lực từ 1/7/2027, giữ mốc 30% và cộng gộp thị phần của nhóm doanh nghiệp liên kết.',
            en: 'Under the Competition Law, a firm with 30% or more of the relevant market is deemed dominant. Dominance itself is not a violation; abusing it is. The amendment passed in November 2026, effective 1 July 2027, keeps the 30% mark and adds up the shares of affiliated companies.',
            zh: '根据《竞争法》，在相关市场份额达到 30% 及以上的企业被视为具有支配地位。具有支配地位本身并不违法，滥用才被禁止。2026 年 11 月通过、自 2027 年 7 月 1 日起生效的修正案保留 30% 门槛，并合并计算关联企业的份额。',
          })}{' '}
          <a href="https://vnbusiness.vn/luat-canh-tranh-moi-cong-gop-thi-phan-doanh-nghiep-phai-ra-soat-lien-ket.html" target="_blank" rel="noopener noreferrer" className="text-[#146EBE] dark:text-sky-300 underline">
            VnBusiness
          </a>
        </p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Khi hai sàn chia đôi thị trường, giá là bao nhiêu?', en: 'When two platforms share a market, what is the price?', zh: '两平台平分市场时，价格是多少？' })}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Mức khác biệt giữa hai sàn', en: 'How different the platforms are', zh: '两平台的差异程度' })} value={t1} min={10} max={120} step={5} onChange={setT1} display={k(t1)} />
          <Slider label={tx({ vi: 'Lợi ích mỗi phía nhận từ phía kia', en: 'Benefit each side gets from the other', zh: '每一方从另一方获得的好处' })} value={cross} min={0} max={110} step={5} onChange={setCross} display={k(cross)} />
        </div>
        {duo.shares ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Giá mỗi phía', en: 'Price per side', zh: '每方价格' })} value={k(duo.p1)} hint={`${tx({ vi: 'chi phí', en: 'cost', zh: '成本' })} ${k(20)}`} tone={duo.p1 >= 20 ? 'default' : 'bad'} />
            <Stat label={tx({ vi: 'Nếu không có mạng lưới', en: 'Without network effects', zh: '若无网络效应' })} value={k(20 + t1)} />
            <Stat label={tx({ vi: 'Lãi mỗi sàn trên một cặp khách', en: 'Profit per platform per pair', zh: '每平台每对客户利润' })} value={k(duo.profit, 1)} />
          </div>
        ) : (
          <Verdict tone="bad">{tx({ vi: 'Lợi ích mạng lưới lớn hơn mức khác biệt: không còn điểm cân bằng chia đôi, một sàn sẽ thắng.', en: 'Network benefits exceed differentiation: no market-sharing equilibrium exists and one platform wins.', zh: '网络收益超过差异：不再存在平分市场的均衡，一个平台将胜出。' })}</Verdict>
        )}
        <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Theo Armstrong (2006), mệnh đề 2: giá = chi phí + mức khác biệt − lợi ích tạo cho phía kia. Hiệu ứng mạng lưới càng mạnh, cạnh tranh giành từng người dùng càng gắt và giá càng thấp.', en: 'From Armstrong (2006), Proposition 2: price = cost + differentiation − benefit created for the other side. The stronger the network effect, the fiercer the fight for each user and the lower the price.', zh: '依据 Armstrong（2006）命题 2：价格 = 成本 + 差异程度 − 为另一方创造的好处。网络效应越强，对每位用户的争夺越激烈，价格越低。' })}</p>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.race} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

export const TakeLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [id, setId] = useState(TAKE_PRESETS[0].id);
  const [p, setP] = useState(TAKE_PRESETS[0].p);
  const [t, setT] = useState(15);
  const now = takeRateAt(p, t / 100);
  const best = useMemo(() => bestTake(p), [p]);
  const curve = useMemo(() => Array.from({ length: 61 }, (_, i) => takeRateAt(p, i / 100)), [p]);
  const noLeak = useMemo(() => Array.from({ length: 61 }, (_, i) => takeRateAt({ ...p, repeat: 0 }, i / 100)), [p]);
  const table = useMemo(() => TAKE_PRESETS.map((x) => ({ x, b: bestTake(x.p) })), []);
  const pick = (v: string) => {
    setId(v);
    setP((TAKE_PRESETS.find((x) => x.id === v) ?? TAKE_PRESETS[0]).p);
  };
  useEffect(() => {
    onSummary(`Take-rate model (${id}): take ${t}%, demand elasticity ${p.demandElasticity}, supply elasticity ${p.supplyElasticity}, repeat pairs ${(p.repeat * 100).toFixed(0)}%, platform value ${p.protection}% of order, cost ${p.cost}% of GMV. Buyer price +${((now.consumerPrice - 1) * 100).toFixed(1)}%, seller net ${((now.sellerNet - 1) * 100).toFixed(1)}%, seller bears ${(now.sellerBurden * 100).toFixed(0)}% of the fee, GMV index ${now.gmv.toFixed(0)}, off-platform ${(now.leakage * 100).toFixed(0)}%, profit ${now.profit.toFixed(2)}. Best take rate ${(best.take * 100).toFixed(1)}% with profit ${best.profit.toFixed(2)}.`);
  }, [id, t, p, now.consumerPrice, now.sellerNet, now.sellerBurden, now.gmv, now.leakage, now.profit, best, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Phí cao hơn chưa chắc thu được nhiều hơn', en: 'A higher fee does not always earn more', zh: '费用更高未必赚得更多' })}>
        <p>
          {tx({
            vi: 'Chiết khấu làm ba việc cùng lúc. Người bán tăng giá để bù phí. Người mua bớt mua hoặc sang nơi khác. Và cặp người mua, người bán đã quen nhau thì hẹn giao dịch riêng. Phí nên cao tới đâu phụ thuộc vào giá trị sàn mang lại cho mỗi giao dịch.',
            en: 'A take rate does three things at once. Sellers raise prices to cover it. Buyers buy less or go elsewhere. And pairs who already know each other deal privately. How high it can go depends on the value the platform adds to each transaction.',
            zh: '抽成同时带来三个结果：卖家涨价以弥补费用；买家少买或转向别处；已经熟识的买卖双方私下交易。费用能多高，取决于平台为每笔交易增加的价值。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Tìm mức chiết khấu của bạn', en: 'Find your take rate', zh: '找到你的抽成' })} icon={<Percent className="w-5 h-5 text-[#146EBE]" />}>
        <Seg options={TAKE_PRESETS.map((x) => ({ id: x.id, label: tx(x.name) }))} value={id} onChange={pick} />
        <Slider label={tx({ vi: 'Chiết khấu thu từ người bán', en: 'Take rate charged to sellers', zh: '向卖家收取的抽成' })} value={t} min={0} max={60} onChange={setT} display={`${t}%`} />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Người mua nhạy giá', en: 'Buyer price sensitivity', zh: '买家价格敏感度' })} value={p.demandElasticity} min={1.2} max={10} step={0.2} onChange={(v) => setP({ ...p, demandElasticity: v })} display={fmtNum(p.demandElasticity, 1)} />
          <Slider label={tx({ vi: 'Người bán nhạy giá', en: 'Seller price sensitivity', zh: '卖家价格敏感度' })} value={p.supplyElasticity} min={0.2} max={10} step={0.2} onChange={(v) => setP({ ...p, supplyElasticity: v })} display={fmtNum(p.supplyElasticity, 1)} />
          <Slider label={tx({ vi: 'Giao dịch lặp lại cùng một người', en: 'Repeat deals with the same person', zh: '与同一人的重复交易' })} value={Math.round(p.repeat * 100)} min={0} max={95} step={5} onChange={(v) => setP({ ...p, repeat: v / 100 })} display={p100(p.repeat)} />
          <Slider label={tx({ vi: 'Giá trị sàn thêm vào mỗi đơn', en: 'Value the platform adds per order', zh: '平台为每单增加的价值' })} value={p.protection} min={0} max={40} onChange={(v) => setP({ ...p, protection: v })} display={`${p.protection}%`} hint={tx({ vi: 'bảo vệ thanh toán, đánh giá, giao hàng', en: 'payment protection, reviews, delivery', zh: '支付保障、评价、配送' })} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
          <Stat label={tx({ vi: 'Người mua trả', en: 'Buyers pay', zh: '买家支付' })} value={`+${fmtNum((now.consumerPrice - 1) * 100, 1)}%`} />
          <Stat label={tx({ vi: 'Người bán nhận', en: 'Sellers receive', zh: '卖家所得' })} value={`${now.sellerNet < 1 ? '−' : ''}${fmtNum(Math.abs(now.sellerNet - 1) * 100, 1)}%`} hint={`${tx({ vi: 'gánh', en: 'bear', zh: '承担' })} ${p100(now.sellerBurden)} ${tx({ vi: 'khoản phí', en: 'of the fee', zh: '的费用' })}`} />
          <Stat label={tx({ vi: 'Tổng giá trị giao dịch', en: 'Total transaction value', zh: '交易总额' })} value={fmtNum(now.gmv, 0)} hint={tx({ vi: 'không thu phí = 100', en: 'no fee = 100', zh: '零费用 = 100' })} />
          <Stat label={tx({ vi: 'Giao dịch ngoài sàn', en: 'Off-platform deals', zh: '场外交易' })} value={p100(now.leakage)} tone={now.leakage > 0.2 ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Lãi của sàn', en: 'Platform profit', zh: '平台利润' })} value={fmtNum(now.profit, 1)} hint={`${tx({ vi: 'cao nhất', en: 'best', zh: '最高' })} ${fmtNum(best.profit, 1)}`} tone={now.profit >= best.profit * 0.95 ? 'good' : now.profit < 0 ? 'bad' : 'default'} />
        </div>
        <LineChart
          series={[
            { points: curve.map((c) => [c.take * 100, c.profit]), color: BLUE, label: tx({ vi: 'Lãi của sàn', en: 'Platform profit', zh: '平台利润' }) },
            { points: noLeak.map((c) => [c.take * 100, c.profit]), color: '#94A3B8', dashed: true, label: tx({ vi: 'Nếu không ai giao dịch ngoài sàn', en: 'If nobody dealt off-platform', zh: '若无场外交易' }) },
          ]}
          vMarkers={[{ x: best.take * 100, label: `${tx({ vi: 'lãi nhất', en: 'best', zh: '最优' })} ${fmtNum(best.take * 100, 0)}%`, color: GREEN }]}
          dots={[{ x: t, y: now.profit, color: ORANGE }]}
          xFmt={(v) => `${Math.round(v)}%`}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={tx({ vi: 'Lãi của sàn theo chiết khấu', en: 'Platform profit by take rate', zh: '平台利润随抽成变化' })}
        />
        <button type="button" className={btnGhost} onClick={() => setT(Math.round(best.take * 100))}>
          {tx({ vi: 'Đặt mức lãi nhất', en: 'Use the best rate', zh: '采用最优抽成' })}
        </button>
        <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Mức "lãi nhất" ở đây chỉ tính trong ngắn hạn và chưa có đối thủ hạ phí theo. Sàn thật thường thu thấp hơn để giữ người bán; bài 7 cho thấy vì sao.', en: 'The "best" rate here is short-run and ignores a rival cutting its fee. Real platforms usually charge less to keep sellers; lesson 7 shows why.', zh: '此处的"最优"仅为短期结果，未考虑对手降费。真实平台通常收得更低以留住卖家，第 7 课说明原因。' })}</p>
        <TryIt>{tx({ vi: 'Chọn "Gia sư, giúp việc, sửa nhà" rồi kéo chiết khấu từ 10% lên 25%: lãi giảm mạnh vì khách quen rời sàn. Sau đó tăng giá trị sàn thêm vào lên 30% và xem mức phí hợp lý đổi thế nào.', en: 'Pick "Tutors, cleaners, repairs" and move the take rate from 10% to 25%: profit drops sharply as regulars leave. Then raise the value the platform adds to 30% and see how the sensible fee changes.', zh: '选择"家教、家政、维修"，把抽成从 10% 提到 25%：熟客离开，利润大降。再把平台增加的价值提高到 30%，看合理费用如何变化。' })}</TryIt>
      </SectionCard>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tx({ vi: 'Bốn loại nền tảng, bốn mức phí', en: 'Four platforms, four fees', zh: '四类平台，四种费用' })}>
          <CompareTable
            head={[tx({ vi: 'Loại nền tảng', en: 'Platform type', zh: '平台类型' }), tx({ vi: 'Lặp lại', en: 'Repeat', zh: '重复率' }), tx({ vi: 'Phí lãi nhất', en: 'Best fee', zh: '最优费用' }), tx({ vi: 'Ngoài sàn', en: 'Off-platform', zh: '场外' })]}
            rows={table.map(({ x, b }) => [tx(x.name), p100(x.p.repeat), p100(b.take), p100(b.leakage)])}
          />
          <p className="text-[11px] text-ink-500">{tx({ vi: 'Tham số minh họa. Phí thật của Shopee, TikTok Shop, Lazada có ở Phòng Thí nghiệm Marketing.', en: 'Illustrative parameters. Actual Shopee, TikTok Shop and Lazada fees are in the Marketing Lab.', zh: '参数仅作示意。Shopee、TikTok Shop、Lazada 的真实费率见营销实验室。' })}</p>
        </Panel>
        <Panel title={tx({ vi: 'Ngoài đời: 100.000 ₫ tiền xe trên be chia ra sao', en: 'In practice: how be splits a 100,000 VND fare', zh: '现实案例：be 如何分配 10 万越南盾车费' })}>
          <CompareTable
            head={['', tx({ vi: 'Tài xế', en: 'Driver', zh: '司机' }), tx({ vi: 'Nền tảng', en: 'Platform', zh: '平台' }), tx({ vi: 'Thuế thu hộ', en: 'Tax withheld', zh: '代收税' })]}
            rows={BE_SPLIT.rows.map((x) => [tx(x.city), `${fmtNum(x.driver * 1000, 0)} ₫`, `${fmtNum(x.app * 1000, 0)} ₫`, `${fmtNum(x.tax * 1000, 0)} ₫`])}
          />
          <a href={BE_SPLIT.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#146EBE] dark:text-sky-300 underline">
            {BE_SPLIT.source}
          </a>
        </Panel>
      </div>
      <TriQuiz items={PF_QUIZZES.take} onPass={onPass} done={done} />
    </div>
  );
};
