/** Bài 3–4: Kiểm định thang đo trên dữ liệu thật của người học · Nội sinh và nhân quả (OLS, 2SLS, DiD). */
import React, { useEffect, useMemo, useState } from 'react';
import { GitCompare, Ruler, Shuffle, Upload, Waypoints } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { AC_QUIZZES } from './acContent.ts';
import { analyseScale, bootstrapHtmt, median, parseScaleCsv, simulateDid, simulateIv, simulateLikert, type ScaleData } from './acModels.ts';
import { btnGhost, btnPrimary, Explain, fmtNum, Formula, HBars, Histo, LineChart, LiveBadge, Note, num, Panel, pct, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, type LessonProps } from './acUi.tsx';

const good = 'text-emerald-700 dark:text-emerald-400';
const bad = 'text-red-600 dark:text-red-400 font-bold';

export const ScaleLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [own, setOwn] = useState<{ data: ScaleData; name: string; skipped: number } | null>(null);
  const [err, setErr] = useState('');
  const [n, setN] = useState(300);
  const [itemsPer, setItemsPer] = useState(4);
  const [loading, setLoading] = useState(0.8);
  const [corr, setCorr] = useState(0.5);
  const [method, setMethod] = useState(0);
  const [weak, setWeak] = useState(0);
  const [cut, setCut] = useState<0.85 | 0.9>(0.85);
  const [boot, setBoot] = useState<{ key: string; own: ScaleData | undefined; ci: ReturnType<typeof bootstrapHtmt> } | null>(null);

  const data = useMemo(() => own?.data ?? simulateLikert({ n, itemsPer, loading, corr, method, weakItems: weak, seed: 21 }), [own, n, itemsPer, loading, corr, method, weak]);
  const rep = useMemo(() => analyseScale(data), [data]);
  // Khoảng tin cậy gắn với đúng bộ dữ liệu: đổi thông số thì ẩn, đưa về như cũ thì hiện lại
  const bootKey = [n, itemsPer, loading, corr, method, weak].join('|');
  const ci = boot && boot.own === own?.data && (own || boot.key === bootKey) ? boot.ci : null;

  const pairs = useMemo(() => {
    const out: { a: number; b: number; v: number }[] = [];
    rep.constructs.forEach((_, a) => rep.constructs.forEach((__, b) => b > a && out.push({ a, b, v: rep.htmt[a][b] })));
    return out;
  }, [rep]);
  const issues = [
    ...rep.constructs.flatMap((c) => c.items.filter((i) => i.loading < 0.708).map((i) => tx({ vi: `${i.name}: hệ số tải ${num(i.loading, 2)} dưới 0,708, cân nhắc bỏ nếu nội dung cho phép`, en: `${i.name}: loading ${num(i.loading, 2)} is below 0.708; consider dropping it if content allows`, zh: `${i.name}：载荷 ${num(i.loading, 2)} 低于 0.708，在内容允许时可考虑删除` }))),
    ...rep.constructs.filter((c) => c.ave < 0.5).map((c) => tx({ vi: `${c.name}: AVE ${num(c.ave, 2)} dưới 0,50, chưa đạt giá trị hội tụ`, en: `${c.name}: AVE ${num(c.ave, 2)} is below 0.50; convergent validity not established`, zh: `${c.name}：AVE ${num(c.ave, 2)} 低于 0.50，收敛效度不足` })),
    ...rep.constructs.filter((c) => c.cr < 0.7).map((c) => tx({ vi: `${c.name}: CR ${num(c.cr, 2)} dưới 0,70`, en: `${c.name}: CR ${num(c.cr, 2)} is below 0.70`, zh: `${c.name}：CR ${num(c.cr, 2)} 低于 0.70` })),
    ...rep.constructs.filter((c) => c.cr > 0.95).map((c) => tx({ vi: `${c.name}: CR ${num(c.cr, 2)} trên 0,95, các câu hỏi có thể đang lặp ý nhau`, en: `${c.name}: CR ${num(c.cr, 2)} exceeds 0.95; items may be redundant`, zh: `${c.name}：CR ${num(c.cr, 2)} 高于 0.95，题项可能重复` })),
    ...pairs.filter((p) => p.v > cut).map((p) => tx({ vi: `${rep.constructs[p.a].name} và ${rep.constructs[p.b].name}: HTMT ${num(p.v, 2)} vượt ${num(cut, 2)}, hai khái niệm khó phân biệt`, en: `${rep.constructs[p.a].name} and ${rep.constructs[p.b].name}: HTMT ${num(p.v, 2)} exceeds ${num(cut, 2)}; the constructs are hard to tell apart`, zh: `${rep.constructs[p.a].name} 与 ${rep.constructs[p.b].name}：HTMT ${num(p.v, 2)} 超过 ${num(cut, 2)}，两构念难以区分` })),
  ];

  const load = async (f: File | undefined) => {
    if (!f) return;
    const parsed = f.size < 8_000_000 ? parseScaleCsv(await f.text()) : null;
    if (!parsed || !analyseScale(parsed).constructs.length) {
      setErr(tx({ vi: 'Không đọc được. Cần tệp CSV dưới 8 MB, dòng đầu là tên câu hỏi có số ở cuối (TR1, TR2, PU1…), ít nhất 10 phiếu và mỗi khái niệm từ 2 câu.', en: 'Could not read it. Use a CSV under 8 MB whose first row holds item names ending in a number (TR1, TR2, PU1…), with at least 10 responses and 2 items per construct.', zh: '无法读取。请使用小于 8 MB 的 CSV，首行为以数字结尾的题项名（TR1、TR2、PU1…），至少 10 份问卷、每个构念至少 2 题。' }));
      return;
    }
    setErr('');
    setOwn({ data: parsed, name: f.name, skipped: parsed.skipped });
  };
  const sampleCsv = () => {
    const csv = [data.items.join(','), ...data.rows.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'vneconomics-likert.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  useEffect(() => {
    onSummary(
      `${own ? 'Student survey CSV' : `Simulated Likert (loading ${loading}, latent corr ${corr}, method factor ${method}, weak items ${weak})`}, N=${rep.n}. ${rep.constructs.map((c) => `${c.name}: alpha ${c.alpha.toFixed(2)}, CR ${c.cr.toFixed(2)}, AVE ${c.ave.toFixed(2)}, loadings ${c.items.map((i) => i.loading.toFixed(2)).join('/')}`).join('; ')}. HTMT: ${pairs.map((p) => `${rep.constructs[p.a].name}-${rep.constructs[p.b].name} ${p.v.toFixed(2)}`).join(', ')}. Harman first factor ${(rep.harmanPct * 100).toFixed(0)}%.`,
    );
  }, [own, loading, corr, method, weak, rep, pairs, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bốn câu hỏi trước khi chạy mô hình', en: 'Four questions before running the model', zh: '运行模型前的四个问题' })}>
        <p>
          {tx({
            vi: 'Mỗi câu hỏi có đo đúng khái niệm không (hệ số tải)? Các câu có nhất quán không (alpha, CR)? Khái niệm có giải thích được hơn một nửa phương sai câu hỏi không (AVE)? Hai khái niệm có thật sự khác nhau không (HTMT)? Ngưỡng dưới đây theo Hair và cộng sự (2022) và Henseler và cộng sự (2015).',
            en: 'Does each item measure its construct (loading)? Are items consistent (alpha, CR)? Does the construct explain over half the item variance (AVE)? Are two constructs really different (HTMT)? Thresholds follow Hair et al. (2022) and Henseler et al. (2015).',
            zh: '每个题项是否测量了其构念（载荷）？题项是否一致（alpha、CR）？构念是否解释了一半以上的题项方差（AVE）？两个构念是否真的不同（HTMT）？阈值依据 Hair 等（2022）与 Henseler 等（2015）。',
          })}
        </p>
        <Formula>{'CR = (Σλ)² / [(Σλ)² + Σ(1 − λ²)]      AVE = Σλ² / p\nHTMT = mean|r_ij (khác khái niệm)| / √(mean|r (trong A)| · mean|r (trong B)|)'.replace('khác khái niệm', tx({ vi: 'khác khái niệm', en: 'between', zh: '构念间' })).replace(/trong ([AB])/g, tx({ vi: 'trong $1', en: 'within $1', zh: '$1 内' }))}</Formula>
      </Explain>

      <SectionCard
        title={tx({ vi: 'Dữ liệu', en: 'Data', zh: '数据' })}
        icon={<Upload className="w-5 h-5 text-[#0F766E]" />}
        right={<LiveBadge live={Boolean(own)} label={own ? `${own.name} · ${rep.n} ${tx({ vi: 'phiếu', en: 'responses', zh: '份' })}` : tx({ vi: 'Dữ liệu mô phỏng', en: 'Simulated data', zh: '模拟数据' })} />}
      >
        <div className="flex flex-wrap gap-2">
          <label className={`${btnPrimary} cursor-pointer`}>
            <Upload className="w-4 h-4" /> {tx({ vi: 'Tải CSV khảo sát của bạn', en: 'Load your survey CSV', zh: '载入你的问卷 CSV' })}
            <input type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <button type="button" onClick={sampleCsv} className={btnGhost}>{tx({ vi: 'Tải tệp mẫu', en: 'Download sample', zh: '下载示例' })}</button>
          {own && <button type="button" onClick={() => setOwn(null)} className={btnGhost}>{tx({ vi: 'Quay về dữ liệu mô phỏng', en: 'Back to simulated data', zh: '返回模拟数据' })}</button>}
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: 'Tệp được đọc ngay trên máy bạn, không tải lên máy chủ. Các câu cùng tiền tố (TR1, TR2, TR3) được gom thành một khái niệm. Câu hỏi đảo chiều cần được mã hóa lại trước.', en: 'The file is read on your device and never uploaded. Items sharing a prefix (TR1, TR2, TR3) form one construct. Recode reversed items first.', zh: '文件仅在你的设备上读取，不会上传。相同前缀的题项（TR1、TR2、TR3）归为一个构念。反向题需先重新编码。' })}{own?.skipped ? ` ${tx({ vi: `Đã bỏ ${own.skipped} phiếu thiếu dữ liệu.`, en: `${own.skipped} incomplete responses skipped.`, zh: `已跳过 ${own.skipped} 份不完整问卷。` })}` : ''}</p>
        {err && <Note tone="warn">{err}</Note>}
        {!own && (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
            <Slider label={tx({ vi: 'Số phiếu', en: 'Responses', zh: '问卷数' })} value={n} min={50} max={1000} step={50} onChange={setN} display={fmtNum(n, 0)} />
            <Slider label={tx({ vi: 'Số câu mỗi khái niệm', en: 'Items per construct', zh: '每构念题项数' })} value={itemsPer} min={3} max={7} onChange={setItemsPer} />
            <Slider label={tx({ vi: 'Chất lượng câu hỏi (tải thật)', en: 'Item quality (true loading)', zh: '题项质量（真实载荷）' })} value={loading} min={0.45} max={0.92} step={0.01} onChange={setLoading} display={num(loading, 2)} />
            <Slider label={tx({ vi: 'Tương quan thật giữa các khái niệm', en: 'True correlation between constructs', zh: '构念间真实相关' })} value={corr} min={0} max={0.95} step={0.05} onChange={setCorr} display={num(corr, 2)} />
            <Slider label={tx({ vi: 'Sai lệch phương pháp chung', en: 'Common method bias', zh: '共同方法偏差' })} value={method} min={0} max={0.6} step={0.05} onChange={setMethod} display={num(method, 2)} />
            <Slider label={tx({ vi: 'Số câu hỏng ở khái niệm TIN', en: 'Broken items in construct TIN', zh: 'TIN 构念中的坏题数' })} value={weak} min={0} max={2} onChange={setWeak} />
          </div>
        )}
      </SectionCard>

      <SectionCard title={tx({ vi: 'Kết quả kiểm định', en: 'Validation results', zh: '检验结果' })} icon={<Ruler className="w-5 h-5 text-[#0F766E]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="text-left text-xs text-ink-500">
              <tr>
                <th className="py-1.5 pr-3">{tx({ vi: 'Khái niệm', en: 'Construct', zh: '构念' })}</th>
                <th className="pr-3">{tx({ vi: 'Hệ số tải (≥ 0,708)', en: 'Loadings (≥ 0.708)', zh: '载荷（≥ 0.708）' })}</th>
                <th className="pr-3">Alpha (≥ {num(0.7, 1)})</th>
                <th className="pr-3">CR ({num(0.7, 1)}–{num(0.95, 2)})</th>
                <th>AVE (≥ {num(0.5, 1)})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {rep.constructs.map((c) => (
                <tr key={c.name}>
                  <th className="py-2 pr-3 text-left">{c.name}</th>
                  <td className="pr-3">
                    <span className="flex flex-wrap gap-x-2.5">
                      {c.items.map((i) => (
                        <span key={i.name} title={i.name} className={i.loading >= 0.708 ? '' : bad}>
                          {num(i.loading, 2)}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className={`pr-3 ${c.alpha >= 0.7 ? good : bad}`}>{num(c.alpha, 3)}</td>
                  <td className={`pr-3 ${c.cr >= 0.7 && c.cr <= 0.95 ? good : bad}`}>{num(c.cr, 3)}</td>
                  <td className={c.ave >= 0.5 ? good : bad}>{num(c.ave, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title="HTMT">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {tx({ vi: 'Ngưỡng', en: 'Threshold', zh: '阈值' })}
              <Seg size="xs" options={[{ id: 0.85 as const, label: tx({ vi: '0,85 (khái niệm khác xa)', en: '0.85 (distinct constructs)', zh: '0.85（差异较大）' }) }, { id: 0.9 as const, label: tx({ vi: '0,90 (khái niệm gần nhau)', en: '0.90 (similar constructs)', zh: '0.90（较相近）' }) }]} value={cut} onChange={setCut} />
            </div>
            <ul className="space-y-1.5 text-sm tabular-nums">
              {pairs.map((p) => {
                const c = ci?.find((x) => x.a === p.a && x.b === p.b);
                return (
                  <li key={`${p.a}-${p.b}`} className="flex flex-wrap justify-between gap-2 border-b border-paper-200 dark:border-ink-800 pb-1.5">
                    <span>{rep.constructs[p.a].name} – {rep.constructs[p.b].name}</span>
                    <span>
                      <strong className={p.v <= cut ? good : bad}>{num(p.v, 3)}</strong>
                      {c && <span className={`ml-2 text-xs ${c.hi < cut ? 'text-ink-500' : bad}`}>[{num(c.lo, 2)}; {num(c.hi, 2)}]</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setBoot({ key: bootKey, own: own?.data, ci: bootstrapHtmt(data, data.rows.length * data.items.length ** 2 > 400_000 ? 200 : 1000) })} className={btnGhost}>
              <Shuffle className="w-3.5 h-3.5" /> {tx({ vi: 'Tính khoảng tin cậy bootstrap', en: 'Bootstrap confidence interval', zh: '计算自助法置信区间' })}
            </button>
            {ci && <p className="text-xs text-ink-500">{tx({ vi: 'Khoảng phân vị 90% hai phía. Phân biệt được khi cận trên nằm dưới ngưỡng (kiểm định một phía 5%).', en: '90% two-sided percentile interval. Discriminant validity holds when the upper bound is below the threshold (one-sided 5% test).', zh: '90% 双侧百分位区间。上限低于阈值时区分效度成立（5% 单侧检验）。' })}</p>}
          </Panel>
          <Panel title="Fornell–Larcker">
            <div className="overflow-x-auto">
              <table className="text-sm tabular-nums">
                <thead><tr><th />{rep.constructs.map((c) => <th key={c.name} className="px-2 py-1 text-xs text-ink-500">{c.name}</th>)}</tr></thead>
                <tbody>
                  {rep.constructs.map((c, a) => (
                    <tr key={c.name}>
                      <th className="pr-2 text-left text-xs">{c.name}</th>
                      {rep.constructs.map((_, b) => (
                        <td key={b} className={`px-2 py-1 text-right ${a === b ? 'font-bold bg-teal-50 dark:bg-teal-950/40' : ''}`}>{b > a ? '' : num(a === b ? Math.sqrt(c.ave) : rep.compCorr[a][b], 2)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-ink-500">{tx({ vi: 'Đường chéo là √AVE, phải lớn hơn các tương quan trong cùng hàng và cột. Phép kiểm này kém nhạy hơn HTMT.', en: 'The diagonal is √AVE and must exceed correlations in its row and column. This test is less sensitive than HTMT.', zh: '对角线为 √AVE，应大于同行同列的相关系数。该检验不如 HTMT 灵敏。' })}</p>
            <Stat label={tx({ vi: 'Harman: nhân tố đầu giải thích', en: 'Harman: first factor explains', zh: 'Harman：第一因子解释' })} value={pct(rep.harmanPct, 0)} tone={rep.harmanPct > 0.5 ? 'bad' : 'default'} hint={tx({ vi: 'dưới 50% vẫn chưa chứng minh được là không có sai lệch', en: 'below 50% still proves nothing', zh: '低于 50% 也不能证明没有偏差' })} />
          </Panel>
        </div>
        {issues.length ? (
          <Note tone="warn">
            <strong>{tx({ vi: 'Hội đồng sẽ hỏi:', en: 'The council will ask about:', zh: '评审会追问：' })}</strong>
            <ul className="list-disc pl-5 mt-1 space-y-0.5">{issues.slice(0, 10).map((x) => <li key={x}>{x}</li>)}</ul>
          </Note>
        ) : (
          <Note tone="good">{tx({ vi: 'Mọi chỉ số đều đạt ngưỡng thông dụng. Nhớ rằng ngưỡng không thay được lập luận về nội dung câu hỏi.', en: 'All indices meet the usual thresholds. Remember that thresholds do not replace arguments about item content.', zh: '所有指标均达到常用阈值。但阈值不能取代对题项内容的论证。' })}</Note>
        )}
        {!own && <TryIt>{tx({ vi: 'Đặt hệ số tải 0,65, tương quan thật 0,5, rồi kéo sai lệch phương pháp chung từ 0 lên 0,4. HTMT tăng dù hai khái niệm không hề giống nhau hơn. Harman có vượt 50% để báo động không?', en: 'Set loadings to 0.65 and the true correlation to 0.5, then raise method bias from 0 to 0.4. HTMT rises although the constructs are no more alike. Does Harman pass 50% and sound the alarm?', zh: '把载荷设为 0.65、真实相关设为 0.5，再把共同方法偏差从 0 拉到 0.4。HTMT 上升，尽管两构念并没有更相似。Harman 会超过 50% 而报警吗？' })}</TryIt>}
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.scale} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4: nhân quả ─────────────── */

function histogram(v: number[], lo: number, hi: number, bins: number): number[] {
  const out = Array<number>(bins).fill(0);
  for (const x of v) out[Math.min(bins - 1, Math.max(0, Math.floor(((x - lo) / (hi - lo)) * bins)))]++;
  return out.map((c) => c / v.length);
}

export const CausalLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [n, setN] = useState(300);
  const [beta, setBeta] = useState(0.3);
  const [confound, setConfound] = useState(0.7);
  const [inst, setInst] = useState(0.6);
  const [excl, setExcl] = useState(0);
  const iv = useMemo(() => simulateIv({ n, beta, confound, instrument: inst, exclusion: excl, runs: n > 1000 ? 150 : 300 }), [n, beta, confound, inst, excl]);
  const m = { ols: median(iv.ols), iv: median(iv.iv), control: median(iv.control) };
  const lo = beta - 0.8;
  const hi = beta + 0.8;
  const bins = 24;
  const verdict = excl !== 0 ? 'invalid' : iv.medianF < 10 ? 'weak' : 'ok';

  const [effect, setEffect] = useState(5);
  const [sel, setSel] = useState(8);
  const [trend, setTrend] = useState(2);
  const [viol, setViol] = useState(false);
  const did = useMemo(() => simulateDid({ effect, selection: sel, trend, violation: viol ? 1.5 : 0, n: 300 }), [effect, sel, trend, viol]);

  useEffect(() => {
    onSummary(`IV lab: true beta ${beta}, N=${n}, confounding ${confound}, instrument strength ${inst}, exclusion violation ${excl}. Median estimates: OLS ${m.ols.toFixed(2)} (95% CI covers truth ${(iv.olsCover * 100).toFixed(0)}%), 2SLS ${m.iv.toFixed(2)} (covers ${(iv.ivCover * 100).toFixed(0)}%), OLS controlling the confounder ${m.control.toFixed(2)}; median first-stage F ${iv.medianF.toFixed(1)}. DiD lab: true effect ${effect}; before-after ${did.beforeAfter.toFixed(1)}, treated-vs-control after ${did.naivePost.toFixed(1)}, DiD ${did.did.toFixed(1)}, parallel trends ${viol ? 'violated' : 'hold'}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iv, did, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hồi quy ra hệ số, thiết kế nghiên cứu mới ra nhân quả', en: 'Regression gives a coefficient; design gives causality', zh: '回归给出系数，研究设计才给出因果' })}>
        <p>
          {tx({
            vi: 'Ví dụ: X là mức dùng AI của doanh nghiệp, Y là năng suất, U là năng lực quản lý mà bảng hỏi không đo. Doanh nghiệp quản lý giỏi vừa dùng AI nhiều vừa năng suất cao, nên OLS gán nhầm công của U cho X. Ở đây ta biết trước hệ số thật để xem mỗi phương pháp sai bao nhiêu.',
            en: 'Say X is a firm’s AI use, Y its productivity and U the management quality your survey never measured. Well-run firms use more AI and are more productive, so OLS credits X with U’s work. Here the true coefficient is known, so you can see how far off each method is.',
            zh: '例如 X 是企业的 AI 使用程度，Y 是生产率，U 是问卷未测量的管理能力。管理好的企业既多用 AI 又生产率高，于是 OLS 把 U 的功劳算给了 X。这里真实系数已知，可以看出每种方法偏离多少。',
          })}
        </p>
        <Formula>{'X = π·Z + γ·U + v        Y = β·X + γ·U + δ·Z + e\nβ_2SLS = Cov(Z, Y) / Cov(Z, X)'}</Formula>
      </Explain>
      <SectionCard title={tx({ vi: 'OLS và biến công cụ: lặp lại nghiên cứu hàng trăm lần', en: 'OLS versus instruments: repeat the study hundreds of times', zh: 'OLS 与工具变量：把研究重复数百次' })} icon={<Waypoints className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Hệ số thật β', en: 'True coefficient β', zh: '真实系数 β' })} value={beta} min={0} max={0.8} step={0.1} onChange={setBeta} display={num(beta, 1)} />
            <Slider label={tx({ vi: 'Biến bị bỏ sót mạnh tới đâu (γ)', en: 'Strength of the omitted variable (γ)', zh: '遗漏变量强度（γ）' })} value={confound} min={0} max={1.2} step={0.1} onChange={setConfound} display={num(confound, 1)} />
            <Slider label={tx({ vi: 'Công cụ Z đẩy X mạnh tới đâu (π)', en: 'How strongly Z moves X (π)', zh: '工具 Z 对 X 的影响（π）' })} value={inst} min={0.05} max={1} step={0.05} onChange={setInst} display={num(inst, 2)} />
            <Slider label={tx({ vi: 'Z tác động thẳng lên Y (vi phạm, δ)', en: 'Z affects Y directly (violation, δ)', zh: 'Z 直接影响 Y（违反假设，δ）' })} value={excl} min={0} max={0.5} step={0.05} onChange={setExcl} display={num(excl, 2)} />
            <Slider label={tx({ vi: 'Cỡ mẫu mỗi nghiên cứu', en: 'Sample per study', zh: '每项研究样本量' })} value={n} min={100} max={3000} step={100} onChange={setN} display={fmtNum(n, 0)} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'OLS (bỏ sót U)', en: 'OLS (U omitted)', zh: 'OLS（遗漏 U）' })} value={num(m.ols, 2)} tone={Math.abs(m.ols - beta) > 0.05 ? 'bad' : 'good'} hint={tx({ vi: `KTC 95% chứa sự thật: ${pct(iv.olsCover, 0)}`, en: `95% CI covers truth: ${pct(iv.olsCover, 0)}`, zh: `95% 区间含真值：${pct(iv.olsCover, 0)}` })} />
              <Stat label="2SLS" value={num(m.iv, 2)} tone={Math.abs(m.iv - beta) > 0.05 ? 'bad' : 'good'} hint={tx({ vi: `KTC 95% chứa sự thật: ${pct(iv.ivCover, 0)}`, en: `95% CI covers truth: ${pct(iv.ivCover, 0)}`, zh: `95% 区间含真值：${pct(iv.ivCover, 0)}` })} />
              <Stat label={tx({ vi: 'OLS nếu đo được U', en: 'OLS if U were measured', zh: '若能测得 U 的 OLS' })} value={num(m.control, 2)} />
              <Stat label={tx({ vi: 'F giai đoạn 1 (trung vị)', en: 'First-stage F (median)', zh: '第一阶段 F（中位数）' })} value={num(iv.medianF, 1)} tone={iv.medianF < 10 ? 'bad' : 'good'} hint={tx({ vi: 'dưới 10 là công cụ yếu', en: 'below 10 is a weak instrument', zh: '低于 10 为弱工具' })} />
            </div>
            <Histo a={histogram(iv.ols, lo, hi, bins)} b={histogram(iv.iv, lo, hi, bins)} aLabel="OLS" bLabel="2SLS" labels={Array.from({ length: bins }, (_, i) => num(lo + ((i + 0.5) * (hi - lo)) / bins, 2))} ariaLabel={tx({ vi: 'Phân bố ước lượng OLS và 2SLS', en: 'Distribution of OLS and 2SLS estimates', zh: 'OLS 与 2SLS 估计值分布' })} />
            <p className="text-xs text-ink-500">{tx({ vi: `Sự thật nằm giữa trục ngang (β = ${num(beta, 1)}). Giá trị ngoài khung được dồn vào cột ngoài cùng.`, en: `The truth sits at the centre of the axis (β = ${num(beta, 1)}). Values off the chart are stacked in the outer bars.`, zh: `真值位于横轴中央（β = ${num(beta, 1)}）。超出范围的值计入最外侧柱。` })}</p>
          </div>
        </div>
        <Note tone={verdict === 'ok' ? 'good' : 'bad'}>
          {verdict === 'invalid'
            ? tx({ vi: 'Z tác động thẳng lên Y nên 2SLS cũng sai, có khi sai hơn OLS, và không phép kiểm nào với một công cụ phát hiện được. Bạn phải bảo vệ giả định loại trừ bằng lập luận.', en: 'Z affects Y directly, so 2SLS is wrong too, sometimes worse than OLS, and no test with a single instrument can detect it. You must defend the exclusion restriction by argument.', zh: 'Z 直接影响 Y，因此 2SLS 也是错的，有时比 OLS 更糟，而单一工具变量无法检验这一点。必须用论证来捍卫排他性假设。' })
            : verdict === 'weak'
              ? tx({ vi: 'Công cụ yếu: ước lượng 2SLS văng rất xa và bị kéo về phía OLS. Báo cáo F giai đoạn 1 và dùng khoảng tin cậy Anderson–Rubin.', en: 'Weak instrument: 2SLS estimates scatter widely and drift towards OLS. Report the first-stage F and use Anderson–Rubin intervals.', zh: '弱工具：2SLS 估计值高度离散并偏向 OLS。请报告第一阶段 F 并使用 Anderson–Rubin 区间。' })
              : tx({ vi: 'Công cụ đủ mạnh và hợp lệ: 2SLS nằm quanh sự thật nhưng phân tán rộng hơn OLS. Đó là cái giá phải trả để bớt thiên lệch.', en: 'The instrument is strong and valid: 2SLS centres on the truth but is more spread out than OLS. That is the price of removing bias.', zh: '工具足够强且有效：2SLS 以真值为中心，但比 OLS 更分散。这是消除偏误的代价。' })}
        </Note>
        <TryIt>{tx({ vi: 'Tăng cỡ mẫu từ 300 lên 3.000. OLS có gần sự thật hơn không? Tỷ lệ khoảng tin cậy chứa sự thật thay đổi thế nào?', en: 'Raise the sample from 300 to 3,000. Does OLS get closer to the truth? What happens to its coverage?', zh: '把样本从 300 增到 3,000。OLS 更接近真值了吗？其区间覆盖率如何变化？' })}</TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Khác biệt trong khác biệt (DiD)', en: 'Difference-in-differences (DiD)', zh: '双重差分（DiD）' })} icon={<GitCompare className="w-5 h-5 text-[#0F766E]" />}>
        <p className="text-sm text-ink-700 dark:text-ink-300">{tx({ vi: 'Một chương trình hỗ trợ chuyển đổi số bắt đầu từ kỳ 4 cho một nhóm doanh nghiệp. Nhóm này vốn đã khá hơn, và cả nền kinh tế cũng đang tăng trưởng.', en: 'A digitalisation support programme starts in period 4 for one group of firms. That group was already doing better, and the whole economy is growing.', zh: '某数字化扶持计划从第 4 期开始覆盖一组企业。该组原本就更好，而整体经济也在增长。' })}</p>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Tác động thật của chương trình', en: 'True programme effect', zh: '计划真实效应' })} value={effect} min={0} max={12} onChange={setEffect} />
            <Slider label={tx({ vi: 'Nhóm tham gia vốn đã hơn', en: 'Head start of the treated group', zh: '参与组原有优势' })} value={sel} min={-10} max={15} onChange={setSel} />
            <Slider label={tx({ vi: 'Tăng trưởng chung mỗi kỳ', en: 'Common growth per period', zh: '每期共同增长' })} value={trend} min={0} max={4} step={0.5} onChange={setTrend} display={num(trend, 1)} />
            <Toggle checked={viol} onChange={setViol} label={tx({ vi: 'Nhóm tham gia vốn tăng nhanh hơn', en: 'Treated group was already growing faster', zh: '参与组原本增长更快' })} hint={tx({ vi: 'vi phạm xu hướng song song', en: 'violates parallel trends', zh: '违反平行趋势' })} />
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'Kết quả hai nhóm theo kỳ', en: 'Outcome of both groups by period', zh: '两组各期结果' })}
            series={[
              { points: did.treated.map((v, i) => [i + 1, v]), color: '#0F766E', label: tx({ vi: 'Nhóm tham gia', en: 'Treated', zh: '参与组' }), width: 3 },
              { points: did.counterfactual.map((v, i) => [i + 1, v]), color: '#0F766E', label: tx({ vi: 'Nếu không có chương trình (sự thật bị ẩn)', en: 'Without the programme (hidden truth)', zh: '若无该计划（隐藏真相）' }), dashed: true },
              { points: did.control.map((v, i) => [i + 1, v]), color: '#D97706', label: tx({ vi: 'Nhóm đối chứng', en: 'Control', zh: '对照组' }), width: 3 },
            ]}
            xFmt={(v) => num(v, 1)}
            yFmt={(v) => fmtNum(v, 0)}
            vMarkers={[{ x: 3.5, label: tx({ vi: 'bắt đầu', en: 'start', zh: '开始' }) }]}
          />
        </div>
        <HBars
          ariaLabel={tx({ vi: 'So các cách ước lượng', en: 'Estimator comparison', zh: '估计方法比较' })}
          fmt={(v) => num(v, 1)}
          rows={[
            { label: tx({ vi: 'Sự thật', en: 'Truth', zh: '真值' }), value: effect, color: '#111827' },
            { label: tx({ vi: 'Trước và sau (chỉ nhóm tham gia)', en: 'Before–after (treated only)', zh: '前后对比（仅参与组）' }), value: did.beforeAfter, color: '#DC2626' },
            { label: tx({ vi: 'So với đối chứng sau chương trình', en: 'Versus control, after only', zh: '仅事后与对照组比较' }), value: did.naivePost, color: '#DC2626' },
            { label: 'DiD', value: did.did, color: '#0F766E' },
          ]}
        />
        <Note tone={viol ? 'bad' : 'good'}>
          {viol
            ? tx({ vi: `Trước chương trình, khoảng cách hai nhóm đã giãn thêm ${num(did.preGap, 1)} điểm. DiD cộng phần đà này vào tác động nên thổi phồng kết quả. Luôn vẽ xu hướng trước can thiệp.`, en: `Before the programme the gap had already widened by ${num(did.preGap, 1)} points. DiD counts that momentum as impact and overstates it. Always plot pre-trends.`, zh: `计划开始前，两组差距已扩大 ${num(did.preGap, 1)} 点。DiD 把这一势头算作影响，从而高估结果。务必绘制事前趋势。` })
            : tx({ vi: 'Hai nhóm song song trước chương trình nên DiD loại được cả lợi thế sẵn có lẫn tăng trưởng chung.', en: 'Both groups moved in parallel beforehand, so DiD removes both the head start and the common growth.', zh: '两组事前平行，因此 DiD 同时消除了原有优势与共同增长。' })}
        </Note>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.causal} onPass={onPass} done={done} />
    </div>
  );
};
