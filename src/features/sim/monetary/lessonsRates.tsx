/** Bài 1–2: Truyền dẫn lãi suất điều hành · Quy tắc Taylor trên số liệu Việt Nam 2011–2025. */
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Home, Ruler, Table2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { MP_QUIZZES } from './mpContent.ts';
import { DEFAULT_PARAMS, HISTORY, IMF_B2 } from './mpData.ts';
import { impulse, rmse, taylorRate, type TaylorCoef } from './mpModels.ts';
import { AMBER, BLUE, btnGhost, Explain, fmtNum, Formula, GRAY, GREEN, LineChart, ModelNote, Note, pc, pp, qAxis, RED, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, wholeTick, type LessonProps } from './mpUi.tsx';

const peak = (rows: { t: number }[], key: string) => rows.reduce((b, r) => (Math.abs((r as unknown as Record<string, number>)[key]) > Math.abs((b as unknown as Record<string, number>)[key]) ? r : b)) as unknown as Record<string, number>;

export const TransmissionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [change, setChange] = useState(1);
  const [holdQ, setHoldQ] = useState(4);
  const [strength, setStrength] = useState<'imf' | 'lab' | 'strong'>('lab');
  const [speed, setSpeed] = useState(0.35);
  const b2 = strength === 'imf' ? IMF_B2 : strength === 'lab' ? DEFAULT_PARAMS.b2 : 0.4;
  const rows = useMemo(() => impulse({ ...DEFAULT_PARAMS, b2, passThrough: speed }, { rateChange: change, hold: holdQ, horizon: 16 }), [b2, speed, change, holdQ]);
  const pg = peak(rows, 'gap');
  const pi = peak(rows, 'cpi');
  const pl = peak(rows, 'lending');

  useEffect(() => {
    onSummary(`Policy rate change ${change} pp held ${holdQ} quarters, demand sensitivity b2=${b2}, pass-through ${speed}/quarter. Lending rate peak ${pl.lending.toFixed(2)} pp in Q${pl.t}; output gap peak ${pg.gap.toFixed(2)} pp in Q${pg.t}; inflation peak ${pi.cpi.toFixed(2)} pp in Q${pi.t}.`);
  }, [change, holdQ, b2, speed, pl.lending, pl.t, pg.gap, pg.t, pi.cpi, pi.t, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Lãi suất đi đường vòng', en: 'Interest rates take the long way round', zh: '利率要绕远路' })}>
        <p>
          {tx({
            vi: 'Ngân hàng Nhà nước không đặt giá rau hay lương công nhân. Họ đổi lãi suất tái cấp vốn, lãi vay của ngân hàng đổi theo từng phần, người dân và doanh nghiệp vay ít hoặc nhiều hơn, tổng cầu đổi, rồi giá mới đổi.',
            en: 'The State Bank does not set the price of vegetables or wages. It changes the refinancing rate, bank lending rates follow in part, households and firms borrow more or less, demand shifts, and only then do prices move.',
            zh: '央行并不决定菜价或工资。它调整再融资利率，银行贷款利率部分跟随，居民与企业借款增减，总需求变化，最后物价才变。',
          })}
        </p>
        <Formula>{tx({ vi: 'khoảng trống GDP(t) = 0,65·khoảng trống(t−1) − b2·điều kiện tiền tệ(t)\nđiều kiện tiền tệ = 0,5·lãi thực − 0,2·tín dụng − 0,3·tỷ giá thực', en: 'output gap(t) = 0.65·gap(t−1) − b2·monetary conditions(t)\nmonetary conditions = 0.5·real rate − 0.2·credit − 0.3·real exchange rate', zh: '产出缺口(t) = 0.65·缺口(t−1) − b2·货币条件(t)\n货币条件 = 0.5·实际利率 − 0.2·信贷 − 0.3·实际汇率' })}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Quyết định của bạn', en: 'Your decision', zh: '你的决定' })} icon={<Activity className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Đổi lãi suất điều hành', en: 'Policy rate change', zh: '政策利率变动' })} value={change} min={-3} max={3} step={0.25} onChange={setChange} display={pp(change)} />
          <Slider label={tx({ vi: 'Giữ trong bao lâu', en: 'Held for', zh: '维持多久' })} value={holdQ} min={1} max={12} onChange={setHoldQ} display={`${holdQ} ${tx({ vi: 'quý', en: 'quarters', zh: '个季度' })}`} />
          <Slider label={tx({ vi: 'Lãi vay đuổi kịp mỗi quý', en: 'Lending rate catch-up per quarter', zh: '贷款利率每季跟进' })} value={speed} min={0.1} max={0.9} step={0.05} onChange={setSpeed} display={pc(speed * 100, 0)} hint={tx({ vi: 'Phần chênh lệch được thu hẹp trong một quý', en: 'Share of the gap closed in one quarter', zh: '每季缩小的差距比例' })} />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Cầu nhạy với lãi suất:', en: 'Demand sensitivity to rates:', zh: '需求对利率的敏感度：' })}</span>
          <Seg
            value={strength}
            onChange={setStrength}
            options={[
              { id: 'imf', label: tx({ vi: 'IMF cho Việt Nam (0,1)', en: 'IMF for Vietnam (0.1)', zh: 'IMF 越南校准 (0.1)' }) },
              { id: 'lab', label: tx({ vi: 'Phòng này (0,2)', en: 'This lab (0.2)', zh: '本实验室 (0.2)' }) },
              { id: 'strong', label: tx({ vi: 'Truyền dẫn mạnh (0,4)', en: 'Strong (0.4)', zh: '强传导 (0.4)' }) },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Lãi vay đổi nhiều nhất', en: 'Peak lending rate change', zh: '贷款利率最大变动' })} value={pp(pl.lending)} hint={`${tx({ vi: 'ở quý', en: 'in quarter', zh: '第' })} ${pl.t}${tx({ vi: '', en: '', zh: ' 季' })}`} />
          <Stat label={tx({ vi: 'GDP so với tiềm năng', en: 'GDP vs potential', zh: 'GDP 相对潜在水平' })} value={pp(pg.gap)} hint={`${tx({ vi: 'mạnh nhất ở quý', en: 'strongest in quarter', zh: '最强在第' })} ${pg.t}${tx({ vi: '', en: '', zh: ' 季' })}`} tone={pg.gap < -0.005 ? 'bad' : pg.gap > 0.005 ? 'good' : 'default'} />
          <Stat label={tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' })} value={pp(pi.cpi)} hint={`${tx({ vi: 'mạnh nhất ở quý', en: 'strongest in quarter', zh: '最强在第' })} ${pi.t}${tx({ vi: '', en: '', zh: ' 季' })}`} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <LineChart
           
            ariaLabel={tx({ vi: 'Lãi suất điều hành và lãi vay', en: 'Policy and lending rates', zh: '政策利率与贷款利率' })}
            xFmt={qAxis}
            yFmt={(v) => fmtNum(v, 1)}
            series={[
              { label: tx({ vi: 'Lãi suất điều hành', en: 'Policy rate', zh: '政策利率' }), color: BLUE, points: rows.map((r) => [r.t, r.rate]) },
              { label: tx({ vi: 'Lãi cho vay', en: 'Lending rate', zh: '贷款利率' }), color: AMBER, points: rows.map((r) => [r.t, r.lending]) },
            ]}
          />
          <LineChart
           
            ariaLabel={tx({ vi: 'GDP và lạm phát phản ứng', en: 'GDP and inflation response', zh: 'GDP 与通胀的反应' })}
            xFmt={qAxis}
            yFmt={(v) => fmtNum(v, 2)}
            series={[
              { label: tx({ vi: 'Khoảng trống GDP', en: 'Output gap', zh: '产出缺口' }), color: GREEN, points: rows.map((r) => [r.t, r.gap]) },
              { label: tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' }), color: RED, points: rows.map((r) => [r.t, r.cpi]) },
            ]}
          />
        </div>
        <ModelNote />
        <Note tone="info">
          <Home className="w-4 h-4 inline mr-1 -mt-0.5" />
          {tx({
            vi: `Quy ra đời thường: khoản vay mua nhà 2 tỷ đồng lãi thả nổi sẽ ${pl.lending >= 0 ? 'tốn thêm' : 'bớt'} khoảng ${fmtNum((Math.abs(pl.lending) / 100) * 2000, 1)} triệu đồng tiền lãi mỗi năm khi lãi vay đổi ${fmtNum(Math.abs(pl.lending), 2)} điểm %.`,
            en: `In everyday terms: a VND 2 billion floating-rate mortgage would cost about VND ${fmtNum((Math.abs(pl.lending) / 100) * 2000, 1)} million ${pl.lending >= 0 ? 'more' : 'less'} in interest a year when lending rates move ${fmtNum(Math.abs(pl.lending), 2)} pp.`,
            zh: `换成日常语言：一笔 20 亿越南盾的浮动利率房贷，贷款利率变动 ${fmtNum(Math.abs(pl.lending), 2)} 个百分点时，每年利息约${pl.lending >= 0 ? '多付' : '少付'} ${fmtNum((Math.abs(pl.lending) / 100) * 200000, 0)} 万越南盾。`,
          })}
        </Note>
      </SectionCard>
      <TryIt>{tx({ vi: 'Tăng 2 điểm trong 2 quý, rồi tăng 0,5 điểm trong 8 quý. Cách nào làm lạm phát giảm nhiều hơn, cách nào làm GDP đau hơn?', en: 'Try +2 pp for 2 quarters, then +0.5 pp for 8 quarters. Which lowers inflation more, and which hurts GDP more?', zh: '先试加息 2 个百分点维持 2 季，再试 0.5 个百分点维持 8 季。哪种更能压低通胀？哪种对 GDP 伤害更大？' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.transmission} onPass={onPass} done={done} />
    </div>
  );
};

const TAYLOR_DEFAULT: TaylorCoef = { rStar: 1, target: 4, aPi: 0.5, aGap: 0.5, trend: 6.5 };

export const TaylorLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [c, setC] = useState<TaylorCoef>(TAYLOR_DEFAULT);
  const set = (k: keyof TaylorCoef) => (v: number) => setC((o) => ({ ...o, [k]: v }));
  const rows = useMemo(() => HISTORY.map((h) => ({ ...h, rule: taylorRate(h.cpi, h.gdp, c), diff: h.refi - taylorRate(h.cpi, h.gdp, c) })), [c]);
  const err = rmse(rows.map((r) => r.refi), rows.map((r) => r.rule));
  const loose = rows.reduce((a, b) => (b.diff < a.diff ? b : a));
  const tight = rows.reduce((a, b) => (b.diff > a.diff ? b : a));
  /** Dò lưới tìm hệ số khớp lịch sử nhất. */
  const fit = () => {
    let best = c;
    let bestErr = Infinity;
    for (let r = -1; r <= 4; r += 0.5)
      for (let a = -0.8; a <= 1.5; a += 0.1)
        for (let g = 0; g <= 1.5; g += 0.25) {
          const k = { ...c, rStar: r, aPi: Math.round(a * 10) / 10, aGap: g };
          const e = rmse(HISTORY.map((h) => h.refi), HISTORY.map((h) => taylorRate(h.cpi, h.gdp, k)));
          if (e < bestErr) [best, bestErr] = [k, e];
        }
    setC(best);
  };
  useEffect(() => {
    onSummary(`Taylor rule r*=${c.rStar}, target ${c.target}, inflation weight ${c.aPi}, growth weight ${c.aGap}, trend growth ${c.trend}. RMSE vs SBV refinancing rate 2011-2025: ${err.toFixed(2)} pp. Actual rate furthest below the rule: ${loose.y} (${loose.diff.toFixed(1)} pp); furthest above: ${tight.y} (${tight.diff.toFixed(1)} pp).`);
  }, [c, err, loose.y, loose.diff, tight.y, tight.diff, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một công thức để chấm điểm Thống đốc', en: 'One formula to grade a governor', zh: '用一个公式给行长打分' })}>
        <p>
          {tx({
            vi: 'John Taylor (1993) nhận ra quyết định của Fed gần như theo một công thức: lãi suất tăng khi lạm phát vượt mục tiêu và khi kinh tế chạy nhanh hơn sức. Việt Nam không theo công thức này, nhưng dùng nó làm thước đo giúp thấy năm nào chính sách chặt, năm nào lỏng.',
            en: 'John Taylor (1993) noticed that Fed decisions nearly followed a formula: rates rise when inflation exceeds target and when the economy outruns its capacity. Vietnam does not follow it, but as a yardstick it shows which years were tight and which were loose.',
            zh: 'John Taylor（1993）发现美联储的决定几乎遵循一个公式：通胀超过目标、经济超出产能时加息。越南并不遵循它，但把它当尺子，可以看出哪些年份偏紧、哪些偏松。',
          })}
        </p>
        <Formula>{tx({ vi: 'i = r* + lạm phát + a·(lạm phát − mục tiêu) + b·(GDP − xu hướng)', en: 'i = r* + inflation + a·(inflation − target) + b·(GDP growth − trend)', zh: 'i = r* + 通胀 + a·(通胀 − 目标) + b·(GDP 增速 − 趋势)' })}</Formula>
      </Explain>
      <SectionCard
        title={tx({ vi: 'Lãi suất thật và lãi suất theo quy tắc', en: 'Actual rate and rule-implied rate', zh: '实际利率与规则利率' })}
        icon={<Ruler className="w-5 h-5 text-[#1D4ED8]" />}
        right={
          <span className="flex gap-2">
            <button type="button" className={btnGhost} onClick={fit}>{tx({ vi: 'Tìm hệ số khớp nhất', en: 'Find best fit', zh: '寻找最佳拟合' })}</button>
            <button type="button" className={btnGhost} onClick={() => setC(TAYLOR_DEFAULT)}>{tx({ vi: 'Đặt lại', en: 'Reset', zh: '重置' })}</button>
          </span>
        }
      >
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2">
          <Slider label={tx({ vi: 'Lãi thực trung lập r*', en: 'Neutral real rate r*', zh: '中性实际利率 r*' })} value={c.rStar} min={-1} max={4} step={0.5} onChange={set('rStar')} display={pc(c.rStar, 1)} />
          <Slider label={tx({ vi: 'Mục tiêu lạm phát', en: 'Inflation target', zh: '通胀目标' })} value={c.target} min={2} max={7} step={0.5} onChange={set('target')} display={pc(c.target, 1)} />
          <Slider label={tx({ vi: 'Trọng số lạm phát a', en: 'Inflation weight a', zh: '通胀权重 a' })} value={c.aPi} min={-0.8} max={1.5} step={0.1} onChange={set('aPi')} display={fmtNum(c.aPi, 1)} />
          <Slider label={tx({ vi: 'Trọng số tăng trưởng b', en: 'Growth weight b', zh: '增长权重 b' })} value={c.aGap} min={0} max={1.5} step={0.25} onChange={set('aGap')} display={fmtNum(c.aGap, 2)} />
          <Slider label={tx({ vi: 'Tăng trưởng xu hướng', en: 'Trend growth', zh: '趋势增速' })} value={c.trend} min={5} max={9} step={0.5} onChange={set('trend')} display={pc(c.trend, 1)} />
        </div>
        <LineChart
          ariaLabel={tx({ vi: 'Lãi suất tái cấp vốn cuối năm so với quy tắc Taylor, 2011–2025', en: 'Year-end refinancing rate vs Taylor rule, 2011–2025', zh: '年末再融资利率与泰勒规则，2011–2025' })}
          xFmt={(v) => wholeTick(v, String)}
          yFmt={(v) => pc(v, 1)}
          height={250}
          series={[
            { label: tx({ vi: 'Lãi suất tái cấp vốn cuối năm', en: 'Year-end refinancing rate', zh: '年末再融资利率' }), color: BLUE, width: 3, points: rows.map((r) => [r.y, r.refi]) },
            { label: tx({ vi: 'Quy tắc Taylor', en: 'Taylor rule', zh: '泰勒规则' }), color: RED, dashed: true, points: rows.map((r) => [r.y, r.rule]) },
            { label: tx({ vi: 'CPI bình quân', en: 'Average CPI', zh: '平均 CPI' }), color: GRAY, width: 1.4, points: rows.map((r) => [r.y, r.cpi]) },
          ]}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Sai lệch trung bình (RMSE)', en: 'Typical miss (RMSE)', zh: '平均偏差 (RMSE)' })} value={pp(err).replace('+', '')} />
          <Stat label={tx({ vi: 'Lỏng nhất so với quy tắc', en: 'Loosest vs the rule', zh: '相对规则最宽松' })} value={`${loose.y}: ${pp(loose.diff, 1)}`} />
          <Stat label={tx({ vi: 'Chặt nhất so với quy tắc', en: 'Tightest vs the rule', zh: '相对规则最紧缩' })} value={`${tight.y}: ${pp(tight.diff, 1)}`} />
        </div>
        {c.aPi <= 0 && (
          <Note tone="warn">
            {tx({
              vi: 'Trọng số a bằng 0 hoặc âm nghĩa là lãi suất tăng không nhiều hơn lạm phát, vi phạm nguyên tắc Taylor. Nếu máy khớp ra số này, đó là vì năm 2011 lãi suất tái cấp vốn (15%) thấp hơn lạm phát (18,58%), và NHNN khi đó còn dựa nhiều vào trần lãi suất và hạn mức tín dụng.',
              en: 'A weight a of zero or less means rates rise by no more than inflation, violating the Taylor principle. If the fit gives this, it is because in 2011 the refinancing rate (15%) was below inflation (18.58%), and the State Bank also leaned heavily on deposit caps and credit limits.',
              zh: '权重 a 为零或负，表示利率升幅不超过通胀，违反泰勒原则。若拟合得出该结果，是因为 2011 年再融资利率（15%）低于通胀（18.58%），当时央行还大量依赖存款利率上限与信贷额度。',
            })}
          </Note>
        )}
      </SectionCard>
      <SectionCard title={tx({ vi: 'Từng năm', en: 'Year by year', zh: '逐年' })} icon={<Table2 className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm tabular-nums">
            <thead className="text-left text-xs text-ink-500">
              <tr>
                <th className="py-1.5 pr-2 sm:pr-3">{tx({ vi: 'Năm', en: 'Year', zh: '年份' })}</th>
                <th className="pr-2 sm:pr-3">GDP</th>
                <th className="pr-2 sm:pr-3">CPI</th>
                <th className="pr-2 sm:pr-3">{tx({ vi: 'Tái cấp vốn', en: 'Refinancing', zh: '再融资' })}</th>
                <th className="pr-2 sm:pr-3">{tx({ vi: 'Quy tắc', en: 'Rule', zh: '规则' })}</th>
                <th>{tx({ vi: 'Chênh (điểm %)', en: 'Gap (pp)', zh: '差距（百分点）' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {rows.map((r) => (
                <tr key={r.y}>
                  <th className="py-1.5 pr-2 sm:pr-3 text-left">{r.y}</th>
                  <td className="pr-2 sm:pr-3">{pc(r.gdp)}</td>
                  <td className="pr-2 sm:pr-3">{pc(r.cpi)}</td>
                  <td className="pr-2 sm:pr-3">{pc(r.refi)}</td>
                  <td className="pr-2 sm:pr-3">{pc(r.rule, 1)}</td>
                  <td className={Math.abs(r.diff) > 3 ? 'font-bold text-red-600 dark:text-red-400' : ''}>{r.diff >= 0.05 ? '+' : ''}{fmtNum(r.diff, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-500">
          {tx({
            vi: 'GDP theo số điều chỉnh trong thông cáo tháng 1/2026 của Cục Thống kê, năm 2025 là ước tính. CPI là bình quân năm. Lãi suất tái cấp vốn theo các quyết định của NHNN còn hiệu lực cuối năm (2646/2012, 496/2014, 1424/2017, 1870/2019, 1728/2020, 1123/2023…).',
            en: 'GDP uses the revised series in the statistics office’s January 2026 release; 2025 is an estimate. CPI is the annual average. The refinancing rate follows the State Bank decisions in force at year-end (2646/2012, 496/2014, 1424/2017, 1870/2019, 1728/2020, 1123/2023…).',
            zh: 'GDP 采用越南统计局 2026 年 1 月公报中的修订数据，2025 年为估计值。CPI 为年平均。再融资利率依据年末有效的央行决定（2646/2012、496/2014、1424/2017、1870/2019、1728/2020、1123/2023 等）。',
          })}
        </p>
      </SectionCard>
      <TryIt>{tx({ vi: 'Năm 2015 CPI chỉ 0,63% mà lãi suất vẫn 6,5%. Bấm "Tìm hệ số khớp nhất" rồi thử giải thích: vì tỷ giá, vì nợ xấu, hay vì giá dầu giảm chỉ là tạm thời?', en: 'In 2015 CPI was just 0.63% yet the rate stayed at 6.5%. Press "Find best fit" and try to explain it: the exchange rate, bad debt, or an oil price fall seen as temporary?', zh: '2015 年 CPI 仅 0.63%，利率却仍为 6.5%。点击“寻找最佳拟合”，试着解释：是汇率、不良贷款，还是油价下跌被视为暂时？' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.taylor} onPass={onPass} done={done} />
    </div>
  );
};
