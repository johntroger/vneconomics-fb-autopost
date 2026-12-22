/** Bài 5–6: P-hacking và tái lập · Thanh tra số liệu (GRIM, giới hạn SD, statcheck). */
import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Dices, ScanSearch, Sigma } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { AC_QUIZZES } from './acContent.ts';
import { grim, ppv, sdBounds, simulatePHacking, statcheck, type HackOptions } from './acModels.ts';
import { Explain, fmtNum, Formula, HBars, inputCls, LineChart, Note, num, Panel, pct, Pill, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, type LessonProps } from './acUi.tsx';

const HACKS: { id: keyof HackOptions; label: { vi: string; en: string; zh: string }; hint: { vi: string; en: string; zh: string } }[] = [
  { id: 'twoOutcomes', label: { vi: 'Đo hai biến phụ thuộc', en: 'Measure two outcomes', zh: '测量两个因变量' }, hint: { vi: 'báo cáo biến nào, hoặc trung bình nào, ra kết quả', en: 'report whichever one, or their average, works', zh: '报告其中有效的一个或其平均值' } },
  { id: 'addMore', label: { vi: 'Chưa có ý nghĩa thì thu thêm 50% mẫu', en: 'Not significant? Add 50% more people', zh: '不显著就追加 50% 样本' }, hint: { vi: 'xem kết quả rồi mới quyết định dừng', en: 'peek, then decide whether to stop', zh: '先看结果再决定是否停止' } },
  { id: 'subgroup', label: { vi: 'Tách riêng nam, nữ', en: 'Split men and women', zh: '按男女分组' }, hint: { vi: '"hiệu ứng chỉ có ở nữ"', en: '"the effect holds only for women"', zh: '"效应只存在于女性"' } },
  { id: 'dropCondition', label: { vi: 'Có ba nhóm, chọn hai nhóm để báo cáo', en: 'Run three conditions, report two', zh: '做三组，只报告两组' }, hint: { vi: 'nhóm còn lại "biến mất"', en: 'the third one disappears', zh: '第三组"消失"' } },
  { id: 'outliers', label: { vi: 'Thử bỏ ngoại lai quá 2 độ lệch chuẩn', en: 'Try dropping outliers beyond 2 SD', zh: '尝试剔除 2 倍标准差外的离群值' }, hint: { vi: 'giữ hay bỏ tùy kết quả', en: 'keep or drop depending on the result', zh: '视结果决定保留或剔除' } },
];

export const PhackLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [opt, setOpt] = useState<HackOptions>({ twoOutcomes: false, addMore: false, subgroup: false, dropCondition: false, outliers: false });
  const [d, setD] = useState(0);
  const [nPer, setNPer] = useState(20);
  const sim = useMemo(() => simulatePHacking(opt, d, nPer, nPer > 50 ? 800 : 1500), [opt, d, nPer]);
  const [prior, setPrior] = useState(20);
  const [pow, setPow] = useState(40);
  const [bias, setBias] = useState(10);
  const v = ppv(prior / 100, pow / 100, 0.05, bias / 100);
  const curve = useMemo(() => {
    const mk = (b: number): [number, number][] => Array.from({ length: 31 }, (_, i) => 5 + i * 3).map((p) => [p, ppv(prior / 100, p / 100, 0.05, b) * 100]);
    return { cur: mk(bias / 100), clean: mk(0) };
  }, [prior, bias]);
  const active = Object.values(opt).filter(Boolean).length;

  useEffect(() => {
    onSummary(`P-hacking simulator, true d=${d}, n per group ${nPer}, tricks on: ${HACKS.filter((h) => opt[h.id]).map((h) => h.label.en).join(', ') || 'none'}. Honest significant rate ${(sim.honest * 100).toFixed(1)}%, with tricks ${(sim.hacked * 100).toFixed(1)}%. PPV calculator: prior ${prior}%, power ${pow}%, bias ${bias}% -> PPV ${(v * 100).toFixed(0)}%.`);
  }, [opt, d, nPer, sim, prior, pow, bias, v, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Không ai bịa số liệu, mà kết quả vẫn giả', en: 'Nobody fabricated data, yet the result is false', zh: '没人造假，结果却是假的' })}>
        <p>
          {tx({
            vi: 'Năm 2015, dự án của Open Science Collaboration làm lại 100 nghiên cứu tâm lý học: 97% bản gốc có ý nghĩa thống kê, chỉ 36% bản làm lại còn ý nghĩa. Một nguyên nhân là những lựa chọn trông vô hại khi phân tích. Simmons, Nelson và Simonsohn (2011) cho thấy vài lựa chọn như vậy đủ đẩy tỷ lệ dương tính giả từ 5% lên 61%.',
            en: 'In 2015 the Open Science Collaboration repeated 100 psychology studies: 97% of the originals were significant, only 36% of the replications were. One cause is innocent-looking choices during analysis. Simmons, Nelson and Simonsohn (2011) showed that a handful of them can lift the false positive rate from 5% to 61%.',
            zh: '2015 年，Open Science Collaboration 重做了 100 项心理学研究：原研究 97% 显著，重复研究仅 36% 显著。原因之一是分析中看似无害的选择。Simmons、Nelson 与 Simonsohn（2011）表明，几个这样的选择就足以把假阳性率从 5% 推高到 61%。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Nhào nặn dữ liệu: khoảng một nghìn nghiên cứu giả lập', en: 'Torture the data: a thousand simulated studies', zh: '折腾数据：上千个模拟研究' })} icon={<Dices className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            {HACKS.map((h) => (
              <Toggle key={h.id} checked={opt[h.id]} onChange={(x) => setOpt((o) => ({ ...o, [h.id]: x }))} label={tx(h.label)} hint={tx(h.hint)} />
            ))}
            <Slider label={tx({ vi: 'Hiệu ứng thật (Cohen d)', en: 'True effect (Cohen’s d)', zh: '真实效应（Cohen d）' })} value={d} min={0} max={0.8} step={0.1} onChange={setD} display={d === 0 ? tx({ vi: '0 (không có gì)', en: '0 (nothing)', zh: '0（无效应）' }) : num(d, 1)} />
            <Slider label={tx({ vi: 'Số người mỗi nhóm', en: 'People per group', zh: '每组人数' })} value={nPer} min={10} max={100} step={10} onChange={setNPer} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Phân tích một lần, đúng kế hoạch', en: 'One planned analysis', zh: '按计划只分析一次' })} value={pct(sim.honest, 1)} hint={d === 0 ? tx({ vi: 'dương tính giả', en: 'false positives', zh: '假阳性' }) : tx({ vi: 'bắt được hiệu ứng', en: 'detected', zh: '检出' })} />
              <Stat label={tx({ vi: `Dùng ${active} thủ thuật`, en: `With ${active} tricks`, zh: `使用 ${active} 种手法` })} value={pct(sim.hacked, 1)} tone={d === 0 && sim.hacked > 0.08 ? 'bad' : 'default'} hint={tx({ vi: 'ra được p < 0,05', en: 'reach p < 0.05', zh: '得到 p < 0.05' })} />
            </div>
            <Panel title={tx({ vi: 'Đường p: các p-value có ý nghĩa nằm ở đâu', en: 'P-curve: where the significant p-values fall', zh: 'p 曲线：显著 p 值落在何处' })}>
              <HBars ariaLabel="p-curve" fmt={(x) => pct(x, 0)} rows={sim.pHist.map((x, i) => ({ label: `${num(i / 100, 2)} – ${num((i + 1) / 100, 2)}`, value: x, color: '#0F766E' }))} />
              <p className="text-xs text-ink-500">{tx({ vi: 'Không có hiệu ứng và phân tích trung thực: các cột bằng nhau, mỗi cột khoảng 20%. Có hiệu ứng thật: dồn về phía p nhỏ nhất. Chọn p nhỏ nhất trong nhiều phép thử cũng làm đường này dốc, nên đường p không phải bằng chứng tuyệt đối.', en: 'No effect, honest analysis: equal bars of about 20%. Real effect: piled up at the smallest p. Picking the smallest of many p-values also tilts the curve, so it is not absolute proof.', zh: '无效应且诚实分析：各柱相等，约 20%。有真实效应：集中在最小 p 值。从多次检验中挑最小 p 值也会使曲线倾斜，因此它并非绝对证据。' })}</p>
            </Panel>
          </div>
        </div>
        {d === 0 && active > 0 && <Note tone="bad">{tx({ vi: `Không có hiệu ứng nào trong dữ liệu, vậy mà ${pct(sim.hacked, 0)} số nghiên cứu "tìm ra" kết quả, gấp ${num(sim.hacked / 0.05, 1)} lần mức 5% ghi trong bài.`, en: `There is no effect in the data, yet ${pct(sim.hacked, 0)} of studies "find" one, ${num(sim.hacked / 0.05, 1)} times the 5% stated in the paper.`, zh: `数据中没有任何效应，却有 ${pct(sim.hacked, 0)} 的研究"发现"了结果，是论文所称 5% 的 ${num(sim.hacked / 0.05, 1)} 倍。` })}</Note>}
        <TryIt>{tx({ vi: 'Tăng số người mỗi nhóm lên 100 mà vẫn bật cả 5 thủ thuật. Mẫu lớn có chữa được p-hacking không?', en: 'Raise the group size to 100 with all five tricks on. Do large samples cure p-hacking?', zh: '把每组人数增到 100，同时开启全部 5 种手法。大样本能治好 p 值操纵吗？' })}</TryIt>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Kết quả có ý nghĩa này có thật không?', en: 'Is this significant result true?', zh: '这个显著结果是真的吗？' })} icon={<Sigma className="w-5 h-5 text-[#0F766E]" />}>
        <Formula>{'PPV = π·(P + u(1−P)) / [π·(P + u(1−P)) + (1−π)·(α + u(1−α))]      Ioannidis (2005)'}</Formula>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Tỷ lệ giả thuyết đúng trong lĩnh vực (π)', en: 'Share of true hypotheses in the field (π)', zh: '该领域真假设比例（π）' })} value={prior} min={1} max={80} onChange={setPrior} display={`${prior}%`} />
            <Slider label={tx({ vi: 'Lực thống kê (P)', en: 'Power (P)', zh: '统计功效（P）' })} value={pow} min={5} max={95} step={5} onChange={setPow} display={`${pow}%`} />
            <Slider label={tx({ vi: 'Tỷ lệ kết quả bị nhào nặn (u)', en: 'Share of analyses bent into results (u)', zh: '被操纵成"结果"的比例（u）' })} value={bias} min={0} max={60} step={5} onChange={setBias} display={`${bias}%`} />
            <Stat label={tx({ vi: 'Xác suất phát hiện là thật (PPV)', en: 'Chance the finding is true (PPV)', zh: '发现为真的概率（PPV）' })} value={pct(v, 0)} tone={v < 0.5 ? 'bad' : v > 0.8 ? 'good' : 'default'} />
          </div>
          <LineChart
            ariaLabel="PPV"
            series={[
              { points: curve.cur, color: '#0F766E', width: 3, label: tx({ vi: `Có nhào nặn ${bias}%`, en: `With ${bias}% bias`, zh: `偏差 ${bias}%` }) },
              { points: curve.clean, color: '#146EBE', dashed: true, label: tx({ vi: 'Không nhào nặn', en: 'No bias', zh: '无偏差' }) },
            ]}
            yMin={0}
            yMax={100}
            xFmt={(x) => `${fmtNum(x, 0)}%`}
            yFmt={(x) => `${fmtNum(x, 0)}%`}
            dots={[{ x: pow, y: v * 100, color: '#DC2626', label: pct(v, 0) }]}
            hLines={[{ y: 50, label: '50%' }]}
          />
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: 'Trục ngang: lực thống kê. Trục dọc: xác suất kết quả là thật.', en: 'Horizontal: power. Vertical: chance the result is true.', zh: '横轴：统计功效。纵轴：结果为真的概率。' })}</p>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.phack} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6: thanh tra số liệu ─────────────── */

const SAMPLE_TEXT = {
  vi: 'Kết quả hồi quy cho thấy niềm tin tác động tích cực đến ý định sử dụng, t(318) = 4,21, p < 0,001. Rủi ro cảm nhận có tác động tiêu cực, t(318) = 1,62, p = 0,03. Phân tích phương sai cho thấy khác biệt giữa ba nhóm tuổi, F(2, 317) = 5,48, p = 0,005. Tuổi và tần suất sử dụng tương quan yếu, r(318) = 0,11, p = 0,049. Giới tính không liên quan đến loại ngân hàng, χ2(1, N = 320) = 6,10, p = 0,21.',
  en: 'Trust had a positive effect on intention to use, t(318) = 4.21, p < .001. Perceived risk had a negative effect, t(318) = 1.62, p = .03. The three age groups differed, F(2, 317) = 5.48, p = .005. Age and frequency of use were weakly correlated, r(318) = .11, p = .049. Gender was unrelated to bank type, χ2(1, N = 320) = 6.10, p = .21.',
  zh: '信任对使用意愿有正向影响，t(318) = 4.21, p < .001。感知风险有负向影响，t(318) = 1.62, p = .03。三个年龄组存在差异，F(2, 317) = 5.48, p = .005。年龄与使用频率弱相关，r(318) = .11, p = .049。性别与银行类型无关，χ2(1, N = 320) = 6.10, p = .21。',
};

export const ForensicsLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [text, setText] = useState(() => tx(SAMPLE_TEXT));
  const hits = useMemo(() => statcheck(text), [text]);
  const wrong = hits.filter((h) => !h.consistent);
  const [meanStr, setMeanStr] = useState('3.47');
  const [n, setN] = useState(25);
  const [items, setItems] = useState(1);
  const [sdStr, setSdStr] = useState('2.10');
  const [scale, setScale] = useState<5 | 7>(5);
  const mean = Number(meanStr.replace(',', '.'));
  const dec = Math.min(4, meanStr.split(/[.,]/)[1]?.length ?? 0);
  const g = Number.isFinite(mean) && meanStr.trim() && n > 0 ? grim(mean, n, items, dec) : null;
  const sd = Number(sdStr.replace(',', '.'));
  const bounds = g && items === 1 ? sdBounds(mean, n, 1, scale) : null;
  const sdBad = bounds && sdStr.trim() && Number.isFinite(sd) ? sd > bounds.max + 0.006 || sd < bounds.min - 0.006 : false;
  const outOfScale = Number.isFinite(mean) && (mean < 1 || mean > scale);

  useEffect(() => {
    onSummary(`Statcheck found ${hits.length} APA-style results, ${wrong.length} inconsistent (${hits.filter((h) => h.decisionError).length} change the conclusion): ${wrong.map((h) => `${h.raw} -> recomputed p=${h.pComputed.toFixed(4)}`).join('; ') || 'none'}. GRIM: mean ${meanStr}, N ${n}, items ${items} -> ${g ? (g.ok ? 'possible' : 'impossible') : 'n/a'}; SD ${sdStr}${bounds ? ` allowed ${bounds.min.toFixed(2)}-${bounds.max.toFixed(2)}` : ''}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hits, meanStr, n, items, sdStr, scale, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Đọc một bảng kết quả như người thanh tra', en: 'Read a results table like an inspector', zh: '像核查员一样阅读结果表' })}>
        <p>
          {tx({
            vi: 'Các con số trong bài phải khớp với nhau. Biết t và bậc tự do là tính lại được p. Biết cỡ mẫu và thang điểm nguyên là biết trung bình nào có thể xảy ra. Nuijten và cộng sự (2016) quét hơn 250.000 p-value trong tạp chí tâm lý: một nửa số bài có ít nhất một p không khớp, một phần tám số bài có lỗi có thể đổi kết luận.',
            en: 'Numbers in a paper must agree with each other. From t and its degrees of freedom you can recompute p. From the sample size and an integer scale you know which means are possible. Nuijten et al. (2016) scanned over 250,000 p-values in psychology journals: half the papers had at least one inconsistent p, and one in eight had an error that may change the conclusion.',
            zh: '论文中的数字必须相互吻合。已知 t 与自由度即可重算 p；已知样本量与整数量表即可知道哪些均值可能出现。Nuijten 等（2016）扫描了心理学期刊中 25 万多个 p 值：一半论文至少有一个不一致的 p 值，八分之一的论文存在可能改变结论的错误。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Statcheck: tính lại p-value từ văn bản', en: 'Statcheck: recompute p-values from text', zh: 'Statcheck：从文本重算 p 值' })} icon={<ScanSearch className="w-5 h-5 text-[#0F766E]" />}>
        <label className="block text-xs font-semibold space-y-1">
          <span>{tx({ vi: 'Dán đoạn kết quả theo dạng t(28) = 2,20, p = 0,036 · F(2, 117) = … · r(98) = … · χ2(1) = … · z = …', en: 'Paste results such as t(28) = 2.20, p = .036 · F(2, 117) = … · r(98) = … · χ2(1) = … · z = …', zh: '粘贴形如 t(28) = 2.20, p = .036 · F(2, 117) = … · r(98) = … · χ2(1) = … · z = … 的结果' })}</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className={`${inputCls} leading-relaxed`} />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Kết quả đọc được', en: 'Results found', zh: '识别到的结果' })} value={hits.length} />
          <Stat label={tx({ vi: 'Không khớp', en: 'Inconsistent', zh: '不一致' })} value={wrong.length} tone={wrong.length ? 'bad' : 'good'} />
          <Stat label={tx({ vi: 'Đổi kết luận', en: 'Change the conclusion', zh: '改变结论' })} value={hits.filter((h) => h.decisionError).length} tone={hits.some((h) => h.decisionError) ? 'bad' : 'good'} />
        </div>
        {hits.length > 0 ? (
          <ul className="divide-y divide-paper-200 dark:divide-ink-800" aria-live="polite">
            {hits.map((h, i) => (
              <li key={i} className="py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <code className="font-mono text-xs sm:text-sm">{h.raw}</code>
                <span className="ml-auto text-xs tabular-nums text-ink-600 dark:text-ink-400">
                  {tx({ vi: 'tính lại', en: 'recomputed', zh: '重算' })} p {h.pComputed < 0.0001 ? `< ${num(0.0001, 4)}` : `= ${num(h.pComputed, 4)}`}
                </span>
                <Pill tone={h.consistent ? 'good' : h.decisionError ? 'bad' : 'warn'}>{h.consistent ? tx({ vi: 'Khớp', en: 'Consistent', zh: '一致' }) : h.decisionError ? tx({ vi: 'Sai, đổi kết luận', en: 'Wrong, changes conclusion', zh: '错误，改变结论' }) : tx({ vi: 'Không khớp', en: 'Inconsistent', zh: '不一致' })}</Pill>
              </li>
            ))}
          </ul>
        ) : (
          <Note tone="info">{tx({ vi: 'Chưa đọc được kết quả nào. Cần đủ thống kê, bậc tự do và p-value liền nhau.', en: 'No results recognised. Each needs the statistic, degrees of freedom and p-value together.', zh: '未识别到结果。每项需同时包含统计量、自由度与 p 值。' })}</Note>
        )}
        <p className="text-xs text-ink-500">{tx({ vi: 'Tính hai phía và có tính sai số làm tròn. Kiểm định một phía, hiệu chỉnh Bonferroni hoặc sai số chuẩn vững có thể khiến p khác đi một cách hợp lệ.', en: 'Two-sided, allowing for rounding. One-sided tests, Bonferroni corrections or robust standard errors can legitimately give a different p.', zh: '双侧检验，已考虑四舍五入。单侧检验、Bonferroni 校正或稳健标准误可能使 p 值合理地不同。' })}</p>
      </SectionCard>
      <SectionCard title={tx({ vi: 'GRIM: trung bình này có thể tồn tại không?', en: 'GRIM: can this mean exist?', zh: 'GRIM：这个均值可能存在吗？' })} icon={<Calculator className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Trung bình công bố', en: 'Reported mean', zh: '报告的均值' })}</span>
            <input value={meanStr} onChange={(e) => setMeanStr(e.target.value)} inputMode="decimal" className={inputCls} />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Độ lệch chuẩn công bố', en: 'Reported SD', zh: '报告的标准差' })}</span>
            <input value={sdStr} onChange={(e) => setSdStr(e.target.value)} inputMode="decimal" className={inputCls} />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Cỡ mẫu nhóm (N)', en: 'Group size (N)', zh: '组样本量（N）' })}</span>
            <input type="number" min={2} max={5000} value={n} onChange={(e) => setN(Math.max(2, Math.min(5000, Math.round(Number(e.target.value)) || 2)))} className={inputCls} />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Số câu gộp thành điểm', en: 'Items averaged', zh: '合并的题项数' })}</span>
            <input type="number" min={1} max={30} value={items} onChange={(e) => setItems(Math.max(1, Math.min(30, Math.round(Number(e.target.value)) || 1)))} className={inputCls} />
          </label>
        </div>
        <Seg size="xs" options={[{ id: 5 as const, label: 'Likert 1–5' }, { id: 7 as const, label: 'Likert 1–7' }]} value={scale} onChange={setScale} />
        {g && (
          <div className="space-y-2" aria-live="polite">
            <Note tone={outOfScale || !g.ok ? 'bad' : g.informative ? 'good' : 'info'}>
              {outOfScale
                ? tx({ vi: `Trung bình nằm ngoài thang 1–${scale}.`, en: `The mean lies outside the 1–${scale} scale.`, zh: `均值超出 1–${scale} 量表。` })
                : !g.informative
                  ? tx({ vi: `N × số câu = ${n * items} nên gần như mọi trung bình ${dec} số lẻ đều có thể xảy ra. GRIM chỉ có ích với mẫu nhỏ.`, en: `N × items = ${n * items}, so nearly every mean with ${dec} decimals is possible. GRIM only helps with small samples.`, zh: `N × 题项 = ${n * items}，因此几乎所有 ${dec} 位小数的均值都可能出现。GRIM 只对小样本有用。` })
                  : g.ok
                    ? tx({ vi: `Trung bình ${meanStr} có thể xảy ra. Với cỡ mẫu này chỉ khoảng ${pct(g.possibleShare, 0)} các số có ${dec} chữ số lẻ là hợp lệ.`, en: `A mean of ${meanStr} is possible. At this size only about ${pct(g.possibleShare, 0)} of ${dec}-decimal values are.`, zh: `均值 ${meanStr} 可能出现。在该样本量下，只有约 ${pct(g.possibleShare, 0)} 的 ${dec} 位小数值是可能的。` })
                    : tx({ vi: `Không thể có trung bình ${meanStr} với N = ${n}${items > 1 ? ` và ${items} câu` : ''}. Giá trị gần nhất là ${g.near.map((x) => num(x, dec + 1)).join(', ')}.`, en: `A mean of ${meanStr} cannot occur with N = ${n}${items > 1 ? ` and ${items} items` : ''}. The nearest values are ${g.near.map((x) => num(x, dec + 1)).join(', ')}.`, zh: `N = ${n}${items > 1 ? `、${items} 个题项` : ''} 时不可能出现均值 ${meanStr}。最接近的值是 ${g.near.map((x) => num(x, dec + 1)).join('、')}。` })}
            </Note>
            {bounds && (
              <Note tone={sdBad ? 'bad' : 'good'}>
                {tx({ vi: `Với trung bình này, độ lệch chuẩn phải nằm từ ${num(bounds.min, 2)} đến ${num(bounds.max, 2)}.`, en: `With this mean the SD must lie between ${num(bounds.min, 2)} and ${num(bounds.max, 2)}.`, zh: `在该均值下，标准差必须介于 ${num(bounds.min, 2)} 与 ${num(bounds.max, 2)} 之间。` })}{' '}
                {sdBad ? tx({ vi: `Con số ${sdStr} là không thể.`, en: `The reported ${sdStr} is impossible.`, zh: `报告的 ${sdStr} 不可能。` }) : ''}
              </Note>
            )}
          </div>
        )}
        <Note tone="info">{tx({ vi: 'Số không khớp chưa phải là gian lận. Có thể do gõ nhầm, thiếu phiếu ở một câu, hoặc dùng trọng số. Bước đúng là hỏi tác giả và xin dữ liệu gốc.', en: 'A mismatch is not fraud. It may be a typo, missing answers on one item or weighting. The right step is to ask the authors for the raw data.', zh: '数字不符不等于造假，可能是笔误、某题缺答或使用了权重。正确做法是向作者询问并索取原始数据。' })}</Note>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.forensics} onPass={onPass} done={done} />
    </div>
  );
};
