/**
 * Bài 1–2: Dữ liệu bẩn và làm sạch · Quá khớp, độ chệch – phương sai và kiểm định chéo.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Database, FileSpreadsheet, RefreshCw, Sigma, Upload } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { AiLabState } from './useAiLab.ts';
import { cleanData, DIRTY_COLS, makeDirty, type CleanConfig, type ImputeMethod, type OutlierMethod } from './aiData.ts';
import {
  fitLogistic,
  fitPoly,
  histogram,
  kFoldPolyError,
  makeCurveSample,
  mean,
  median,
  mse,
  pick,
  predictLogistic,
  predictPoly,
  profileCsv,
  roc,
  std,
  trueCurve,
  type CsvProfile,
} from './aiModels.ts';
import { AI_QUIZZES } from './aiContent.ts';
import { btnGhost, Explain, fmtNum, Formula, Histo, LineChart, num, Panel, pct, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from './aiUi.tsx';

export interface LessonProps {
  lab: AiLabState;
  split: { train: number[]; test: number[] };
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-[#146EBE]" />
    {label}
  </label>
);

export { Toggle };

/* ─────────────── Bài 1: Dữ liệu bẩn và làm sạch ─────────────── */

function colStats(X: (number | null)[][], j: number) {
  const v = X.map((r) => r[j]).filter((x): x is number => x !== null && Number.isFinite(x));
  return { mean: mean(v), median: median(v), std: std(v), missing: X.length - v.length };
}

const CsvProfiler: React.FC = () => {
  const [text, setText] = useState('');
  const [prof, setProf] = useState<CsvProfile | null>(null);
  const [err, setErr] = useState('');
  const run = (t: string) => {
    setText(t);
    const p = profileCsv(t);
    setProf(p);
    setErr(p ? '' : tx({ vi: 'Cần ít nhất một dòng tiêu đề và một dòng dữ liệu.', en: 'Need at least a header row and one data row.', zh: '至少需要一行表头和一行数据。' }));
  };
  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5_000_000) {
      setErr(tx({ vi: 'Tệp lớn hơn 5 MB, hãy cắt bớt.', en: 'File is over 5 MB, please trim it.', zh: '文件超过 5 MB，请裁剪。' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => run(String(reader.result || ''));
    reader.readAsText(f);
  };
  return (
    <SectionCard title={tx({ vi: 'Soi CSV của bạn (chạy trên máy bạn, không tải lên)', en: 'Profile your own CSV (runs on your device, nothing uploaded)', zh: '体检你的 CSV（在本机运行，不上传）' })} icon={<FileSpreadsheet className="w-5 h-5 text-emerald-600" />}>
      <div className="flex flex-wrap gap-2 items-center">
        <label className={`${btnGhost} cursor-pointer`}>
          <Upload className="w-4 h-4" /> {tx({ vi: 'Chọn tệp .csv', en: 'Choose a .csv file', zh: '选择 .csv 文件' })}
          <input type="file" accept=".csv,.tsv,.txt,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <button type="button" className={btnGhost} onClick={() => run('doanh_nghiep,nganh,doanh_thu_ty,no_vay_ty,dscr,qua_han\nA,Bán lẻ,120,45,1.4,0\nB,Xây dựng,80,,0.9,1\nC,Bán lẻ,95,30,1.6,0\nD,Thủy sản,4000,52,1.1,0\nE,Xây dựng,60,70,NA,1\nB,Xây dựng,80,,0.9,1')}>
          {tx({ vi: 'Dùng ví dụ', en: 'Use an example', zh: '使用示例' })}
        </button>
      </div>
      <textarea
        value={text}
        onChange={(e) => run(e.target.value)}
        rows={4}
        placeholder={tx({ vi: 'Hoặc dán nội dung CSV vào đây…', en: 'Or paste CSV text here…', zh: '或在此粘贴 CSV 内容…' })}
        className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-2 font-mono text-[11px]"
      />
      {err && text && <p className="text-xs text-red-600">{err}</p>}
      {prof && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'Số dòng', en: 'Rows', zh: '行数' })} value={fmtNum(prof.rows, 0)} />
            <Stat label={tx({ vi: 'Số cột', en: 'Columns', zh: '列数' })} value={fmtNum(prof.cols, 0)} />
            <Stat label={tx({ vi: 'Ô trống', en: 'Missing cells', zh: '缺失单元格' })} value={fmtNum(prof.missingCells, 0)} tone={prof.missingCells ? 'bad' : 'good'} hint={pct(prof.missingCells / Math.max(1, prof.rows * prof.cols))} />
            <Stat label={tx({ vi: 'Dòng trùng', en: 'Duplicate rows', zh: '重复行' })} value={fmtNum(prof.duplicateRows, 0)} tone={prof.duplicateRows ? 'bad' : 'good'} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] tabular-nums">
              <thead>
                <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-1 pr-2">{tx({ vi: 'Cột', en: 'Column', zh: '列' })}</th>
                  <th className="pr-2">{tx({ vi: 'Kiểu', en: 'Type', zh: '类型' })}</th>
                  <th className="pr-2">{tx({ vi: 'Trống', en: 'Missing', zh: '缺失' })}</th>
                  <th className="pr-2">{tx({ vi: 'Khác nhau', en: 'Unique', zh: '唯一值' })}</th>
                  <th className="pr-2">{tx({ vi: 'Trung bình', en: 'Mean', zh: '均值' })}</th>
                  <th className="pr-2">{tx({ vi: 'Trung vị', en: 'Median', zh: '中位数' })}</th>
                  <th className="pr-2">Min – Max</th>
                  <th>{tx({ vi: 'Ngoại lai (IQR)', en: 'Outliers (IQR)', zh: '离群值（IQR）' })}</th>
                </tr>
              </thead>
              <tbody>
                {prof.columns.slice(0, 40).map((c) => (
                  <tr key={c.name} className="border-b border-paper-100 dark:border-ink-900">
                    <td className="py-1 pr-2 font-semibold max-w-[10rem] truncate">{c.name}</td>
                    <td className="pr-2">{c.kind === 'number' ? tx({ vi: 'số', en: 'number', zh: '数值' }) : tx({ vi: 'chữ', en: 'text', zh: '文本' })}</td>
                    <td className={`pr-2 ${c.missing ? 'text-red-600 font-bold' : ''}`}>{c.missing}</td>
                    <td className="pr-2">{c.unique}</td>
                    <td className="pr-2">{c.mean !== undefined ? num(c.mean, 2) : c.top ? `"${c.top.slice(0, 14)}"` : '—'}</td>
                    <td className="pr-2">{c.median !== undefined ? num(c.median, 2) : '—'}</td>
                    <td className="pr-2">{c.min !== undefined ? `${num(c.min, 2)} – ${num(c.max as number, 2)}` : '—'}</td>
                    <td className={c.outliers ? 'text-amber-700 font-bold' : ''}>{c.outliers ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export const DataLesson: React.FC<LessonProps> = ({ lab, split, done, onPass, onSummary }) => {
  const { credit } = lab;
  const [missingPct, setMissingPct] = useState(15);
  const [errorPct, setErrorPct] = useState(3);
  const [dupPct, setDupPct] = useState(5);
  const [impute, setImpute] = useState<ImputeMethod>('median');
  const [outliers, setOutliers] = useState<OutlierMethod>('rule');
  const [dedupe, setDedupe] = useState(true);
  const [flag, setFlag] = useState(true);

  const res = useMemo(() => {
    const trX = pick(credit.X, split.train);
    const trY = pick(credit.y, split.train);
    const teX = pick(credit.X, split.test);
    const teY = pick(credit.y, split.test);
    const dirty = makeDirty(trX, trY, { missingPct, errorPct, dupPct }, 11);
    const cfg: CleanConfig = { impute, outliers, dedupe, flag };
    const cleaned = cleanData(dirty.X, dirty.y, cfg);
    const naive = cleanData(dirty.X, dirty.y, { impute: 'mean', outliers: 'none', dedupe: false, flag: false });
    const auc = (X: number[][], y: number[], withFlags: boolean) => {
      const m = fitLogistic(X, y, 0.01);
      const tX = withFlags ? teX.map((r) => [...r, 0, 0]) : teX;
      return roc(predictLogistic(m, tX), teY).auc;
    };
    return {
      truth: DIRTY_COLS.map((j) => colStats(trX, j)),
      dirtyS: DIRTY_COLS.map((j) => colStats(dirty.X, j)),
      cleanS: DIRTY_COLS.map((j) => colStats(cleaned.X, j)),
      nTrue: trX.length,
      nDirty: dirty.X.length,
      nClean: cleaned.X.length,
      dropped: cleaned.dropped,
      fixed: cleaned.fixed,
      aucTrue: auc(trX, trY, false),
      aucNaive: auc(naive.X, naive.y, false),
      aucClean: auc(cleaned.X, cleaned.y, flag),
      histTrue: histogram(trX.map((r) => r[1]), 18, 0, 18000).counts,
      histClean: histogram(cleaned.X.map((r) => Math.min(17999, r[1])), 18, 0, 18000).counts,
    };
  }, [credit, split, missingPct, errorPct, dupPct, impute, outliers, dedupe, flag]);

  useEffect(() => {
    onSummary(
      `Dataset: ${credit.real ? 'UCI German Credit (real)' : 'synthetic'}; training rows ${res.nTrue}. Corruption: ${missingPct}% missing, ${errorPct}% entry errors, ${dupPct}% duplicates → ${res.nDirty} rows. Cleaning: impute=${impute}, outliers=${outliers}, dedupe=${dedupe}, missing flags=${flag}; ${res.dropped} rows dropped, ${res.fixed} values fixed. Mean loan amount: true ${res.truth[0].mean.toFixed(0)}, dirty ${res.dirtyS[0].mean.toFixed(0)}, cleaned ${res.cleanS[0].mean.toFixed(0)} DM. Test AUC (clean test set): trained on true data ${res.aucTrue.toFixed(3)}, naive (mean fill, no fixes) ${res.aucNaive.toFixed(3)}, your cleaning ${res.aucClean.toFixed(3)}.`,
    );
  }, [res, credit.real, missingPct, errorPct, dupPct, impute, outliers, dedupe, flag, onSummary]);

  const colName = [tx({ vi: 'Số tiền vay (DM)', en: 'Loan amount (DM)', zh: '贷款金额（马克）' }), tx({ vi: 'Tuổi', en: 'Age', zh: '年龄' })];
  const row = (label: string, s: { mean: number; median: number; std: number; missing: number }, tone = '') => (
    <tr className={`border-b border-paper-100 dark:border-ink-900 ${tone}`}>
      <td className="py-1 pr-2 font-semibold">{label}</td>
      <td className="pr-2">{num(s.mean, 1)}</td>
      <td className="pr-2">{num(s.median, 1)}</td>
      <td className="pr-2">{num(s.std, 1)}</td>
      <td>{s.missing}</td>
    </tr>
  );

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: '80% công việc của nhà khoa học dữ liệu là làm sạch dữ liệu', en: '80% of a data scientist’s work is cleaning data', zh: '数据科学家 80% 的工作是清洗数据' })}>
        <p>
          {tx({
            vi: 'Mô hình chỉ tốt bằng dữ liệu nuôi nó ("rác vào, rác ra"). Bài này dùng 1.000 hồ sơ vay thật, rồi cố tình làm bẩn phần huấn luyện như dữ liệu nhập tay ở ngân hàng: ô trống (người trẻ hay bỏ trống hơn), số tiền bị nhân 1.000 vì nhầm dấu phân cách, tuổi ghi 999, dòng trùng khi gộp hai hệ thống. Bạn chọn cách làm sạch; mô hình được huấn luyện lại và luôn chấm trên tập kiểm tra sạch.',
            en: 'A model is only as good as its data ("garbage in, garbage out"). This lesson takes 1,000 real loan files and deliberately corrupts the training part the way hand-keyed bank data gets corrupted: blanks (young people skip fields more), amounts multiplied by 1,000 from a separator typo, age typed as 999, duplicate rows from merging two systems. You choose the cleaning; the model retrains and is always scored on a clean test set.',
            zh: '模型的好坏取决于喂给它的数据（“垃圾进，垃圾出”）。本课使用 1,000 份真实贷款档案，并像银行手工录入那样故意污染训练部分：空值（年轻人更常留空）、因分隔符错误金额被乘以 1,000、年龄写成 999、合并两套系统产生的重复行。你选择清洗方法，模型重新训练，并始终在干净测试集上评分。',
          })}
        </p>
      </Explain>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><Database className="w-4 h-4" /> {tx({ vi: '1. Làm bẩn dữ liệu huấn luyện', en: '1. Corrupt the training data', zh: '1. 污染训练数据' })}</>}>
          <Slider label={tx({ vi: 'Tỷ lệ ô trống', en: 'Missing values', zh: '缺失比例' })} value={missingPct} min={0} max={40} onChange={setMissingPct} display={`${missingPct}%`} />
          <Slider label={tx({ vi: 'Lỗi nhập liệu', en: 'Entry errors', zh: '录入错误' })} value={errorPct} min={0} max={10} step={0.5} onChange={setErrorPct} display={`${errorPct}%`} />
          <Slider label={tx({ vi: 'Dòng trùng', en: 'Duplicate rows', zh: '重复行' })} value={dupPct} min={0} max={20} onChange={setDupPct} display={`${dupPct}%`} />
        </Panel>
        <Panel title={<><Sigma className="w-4 h-4" /> {tx({ vi: '2. Chọn cách làm sạch', en: '2. Choose a cleaning recipe', zh: '2. 选择清洗方法' })}</>}>
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Ô trống', en: 'Missing values', zh: '缺失值' })}</div>
            <Seg<ImputeMethod>
              value={impute}
              onChange={setImpute}
              options={[
                { id: 'drop', label: tx({ vi: 'Xóa dòng', en: 'Drop rows', zh: '删除行' }) },
                { id: 'mean', label: tx({ vi: 'Điền trung bình', en: 'Mean', zh: '均值填补' }) },
                { id: 'median', label: tx({ vi: 'Điền trung vị', en: 'Median', zh: '中位数填补' }) },
              ]}
            />
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Giá trị bất thường', en: 'Abnormal values', zh: '异常值' })}</div>
            <Seg<OutlierMethod>
              value={outliers}
              onChange={setOutliers}
              options={[
                { id: 'none', label: tx({ vi: 'Để nguyên', en: 'Leave', zh: '不处理' }) },
                { id: 'rule', label: tx({ vi: 'Luật nghiệp vụ', en: 'Business rules', zh: '业务规则' }) },
                { id: 'winsor', label: tx({ vi: 'Cắt 1%–99%', en: 'Winsorise 1–99%', zh: '缩尾 1%–99%' }) },
              ]}
            />
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Toggle checked={dedupe} onChange={setDedupe} label={tx({ vi: 'Xóa dòng trùng', en: 'Remove duplicates', zh: '删除重复行' })} />
            <Toggle checked={flag} onChange={setFlag} label={tx({ vi: 'Thêm cờ "bị thiếu"', en: 'Add "was missing" flags', zh: '添加“曾缺失”标记' })} />
          </div>
        </Panel>
      </div>

      <SectionCard title={tx({ vi: '3. Kết quả: thống kê và chất lượng mô hình', en: '3. Results: statistics and model quality', zh: '3. 结果：统计量与模型质量' })}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Số dòng', en: 'Rows', zh: '行数' })} value={`${res.nTrue} → ${res.nDirty} → ${res.nClean}`} hint={tx({ vi: 'thật → bẩn → sạch', en: 'true → dirty → clean', zh: '真实 → 污染 → 清洗' })} />
          <Stat label={tx({ vi: 'AUC: dữ liệu gốc', en: 'AUC: original data', zh: 'AUC：原始数据' })} value={num(res.aucTrue)} hint={tx({ vi: 'mức chuẩn', en: 'benchmark', zh: '基准' })} />
          <Stat label={tx({ vi: 'AUC: không làm sạch', en: 'AUC: no cleaning', zh: 'AUC：未清洗' })} value={num(res.aucNaive)} tone={res.aucNaive < res.aucTrue - 0.01 ? 'bad' : 'default'} hint={tx({ vi: 'điền trung bình, giữ lỗi', en: 'mean fill, errors kept', zh: '均值填补，保留错误' })} />
          <Stat label={tx({ vi: 'AUC: cách của bạn', en: 'AUC: your recipe', zh: 'AUC：你的方法' })} value={num(res.aucClean)} tone={res.aucClean >= res.aucNaive ? 'good' : 'bad'} hint={`${res.dropped} ${tx({ vi: 'dòng bỏ', en: 'rows dropped', zh: '行删除' })} · ${res.fixed} ${tx({ vi: 'giá trị sửa', en: 'values fixed', zh: '值修正' })}`} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1 pr-2" />
                <th className="pr-2">{tx({ vi: 'Trung bình', en: 'Mean', zh: '均值' })}</th>
                <th className="pr-2">{tx({ vi: 'Trung vị', en: 'Median', zh: '中位数' })}</th>
                <th className="pr-2">{tx({ vi: 'Độ lệch chuẩn', en: 'Std dev', zh: '标准差' })}</th>
                <th>{tx({ vi: 'Ô trống', en: 'Missing', zh: '缺失' })}</th>
              </tr>
            </thead>
            <tbody>
              {colName.map((name, k) => (
                <React.Fragment key={name}>
                  <tr>
                    <td colSpan={5} className="pt-2 pb-0.5 text-[11px] font-bold text-[#146EBE]">
                      {name}
                    </td>
                  </tr>
                  {row(tx({ vi: 'Dữ liệu thật', en: 'True data', zh: '真实数据' }), res.truth[k])}
                  {row(tx({ vi: 'Sau khi bẩn', en: 'Dirty', zh: '污染后' }), res.dirtyS[k], 'text-red-700 dark:text-red-400')}
                  {row(tx({ vi: 'Sau khi làm sạch', en: 'Cleaned', zh: '清洗后' }), res.cleanS[k], 'text-emerald-700 dark:text-emerald-400')}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <Histo
          a={res.histTrue}
          b={res.histClean}
          aLabel={tx({ vi: 'Số tiền vay: dữ liệu thật', en: 'Loan amount: true data', zh: '贷款金额：真实数据' })}
          bLabel={tx({ vi: 'Sau khi làm sạch', en: 'After cleaning', zh: '清洗后' })}
          labels={Array.from({ length: 18 }, (_, i) => `${i}k`)}
          ariaLabel={tx({ vi: 'Phân phối số tiền vay', en: 'Loan amount distribution', zh: '贷款金额分布' })}
        />
        <TryIt>
          {tx({
            vi: 'Đặt "Để nguyên" giá trị bất thường: trung bình số tiền vay vọt lên hàng trăm nghìn DM vì vài lỗi nhân 1.000. Trung vị gần như không đổi, đó là lý do trung vị "chịu" ngoại lai tốt hơn. Thử "Xóa dòng" với 40% ô trống để thấy mất bao nhiêu dữ liệu.',
            en: 'Set abnormal values to "Leave": the mean amount jumps to hundreds of thousands of DM from a few ×1,000 typos while the median barely moves, which is why the median is robust. Try "Drop rows" at 40% missing to see how much data you lose.',
            zh: '把异常值设为“不处理”：几个 ×1,000 错误就让金额均值飙到几十万马克，而中位数几乎不变，这就是中位数稳健的原因。在 40% 缺失下试试“删除行”，看看损失多少数据。',
          })}
        </TryIt>
      </SectionCard>

      <CsvProfiler />
      <TriQuiz items={AI_QUIZZES.data} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2: Quá khớp ─────────────── */

export const OverfitLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [n, setN] = useState(30);
  const [noise, setNoise] = useState(0.3);
  const [degree, setDegree] = useState(3);
  const [lamExp, setLamExp] = useState(-9);
  const [seed, setSeed] = useState(1);
  const lambda = lamExp <= -9 ? 0 : 10 ** lamExp;

  const res = useMemo(() => {
    const tr = makeCurveSample(n, noise, seed);
    const te = makeCurveSample(400, noise, seed + 1000);
    const model = fitPoly(tr.xs, tr.ys, degree, lambda);
    const grid = Array.from({ length: 121 }, (_, i) => -1 + i / 60);
    const curve = grid.map((x) => [x, predictPoly(model, x)] as [number, number]);
    const truth = grid.map((x) => [x, trueCurve(x)] as [number, number]);
    const degs = Array.from({ length: 15 }, (_, i) => i + 1);
    const byDeg = degs.map((d) => {
      const m = fitPoly(tr.xs, tr.ys, d, lambda);
      return { d, train: mse(m, tr.xs, tr.ys), test: mse(m, te.xs, te.ys), cv: kFoldPolyError(tr.xs, tr.ys, d, lambda) };
    });
    const cvBest = byDeg.reduce((m, x) => (x.cv < m.cv ? x : m));
    return { tr, model, curve, truth, byDeg, cvBest, trainMse: mse(model, tr.xs, tr.ys), testMse: mse(model, te.xs, te.ys) };
  }, [n, noise, degree, lambda, seed]);

  useEffect(() => {
    onSummary(
      `Polynomial regression on ${n} noisy points (noise σ=${noise}, irreducible error σ²=${(noise ** 2).toFixed(3)}). Degree ${degree}, ridge λ=${lambda}. Train MSE ${res.trainMse.toFixed(3)}, test MSE ${res.testMse.toFixed(3)}. 5-fold CV picks degree ${res.cvBest.d} (CV MSE ${res.cvBest.cv.toFixed(3)}).`,
    );
  }, [res, n, noise, degree, lambda, onSummary]);

  const cap = (v: number) => Math.min(3, v);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Học thuộc lòng không phải là học', en: 'Memorising is not learning', zh: '死记硬背不是学习' })}>
        <p>
          {tx({
            vi: 'Dữ liệu thật = quy luật + nhiễu. Mô hình quá đơn giản bỏ sót quy luật (độ chệch cao); mô hình quá phức tạp học luôn cả nhiễu (phương sai cao) nên dự báo sai trên dữ liệu mới. Sai số kỳ vọng trên dữ liệu mới = độ chệch² + phương sai + nhiễu không thể giảm.',
            en: 'Real data = pattern + noise. A model that is too simple misses the pattern (high bias); one that is too complex learns the noise too (high variance) and fails on new data. Expected error on new data = bias² + variance + irreducible noise.',
            zh: '真实数据 = 规律 + 噪声。过于简单的模型漏掉规律（高偏差）；过于复杂的模型连噪声也学进去（高方差），在新数据上表现很差。新数据期望误差 = 偏差² + 方差 + 不可约噪声。',
          })}
        </p>
        <Formula>{'E[(y − f̂(x))²] = Bias[f̂(x)]² + Var[f̂(x)] + σ²        Ridge: min Σ(yᵢ − f̂(xᵢ))² + λ·n·Σβⱼ²'}</Formula>
      </Explain>

      <div className="grid lg:grid-cols-[18rem_1fr] gap-4">
        <Panel>
          <Slider label={tx({ vi: 'Bậc đa thức', en: 'Polynomial degree', zh: '多项式阶数' })} value={degree} min={1} max={15} onChange={setDegree} />
          <Slider label={tx({ vi: 'Phạt ridge λ', en: 'Ridge penalty λ', zh: '岭惩罚 λ' })} value={lamExp} min={-9} max={0} step={0.5} onChange={setLamExp} display={lambda === 0 ? '0' : `10^${lamExp}`} />
          <Slider label={tx({ vi: 'Số điểm huấn luyện', en: 'Training points', zh: '训练点数' })} value={n} min={12} max={200} onChange={setN} />
          <Slider label={tx({ vi: 'Độ nhiễu σ', en: 'Noise σ', zh: '噪声 σ' })} value={noise} min={0.05} max={0.8} step={0.05} onChange={setNoise} />
          <button type="button" className={btnGhost} onClick={() => setSeed((s) => s + 1)}>
            <RefreshCw className="w-4 h-4" /> {tx({ vi: 'Rút mẫu khác', en: 'Draw a new sample', zh: '重新抽样' })}
          </button>
        </Panel>
        <Panel>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'MSE huấn luyện', en: 'Train MSE', zh: '训练 MSE' })} value={num(res.trainMse)} />
            <Stat label={tx({ vi: 'MSE dữ liệu mới', en: 'New-data MSE', zh: '新数据 MSE' })} value={num(res.testMse)} tone={res.testMse > 2 * noise ** 2 + 0.05 ? 'bad' : 'good'} />
            <Stat label={tx({ vi: 'Nhiễu σ² (sàn)', en: 'Noise σ² (floor)', zh: '噪声 σ²（下限）' })} value={num(noise ** 2)} />
            <Stat label={tx({ vi: 'CV 5 lớp chọn bậc', en: '5-fold CV picks', zh: '5 折 CV 选择' })} value={res.cvBest.d} tone="good" />
          </div>
          <LineChart
            series={[
              { points: res.truth, color: '#10B981', label: tx({ vi: 'Quy luật thật', en: 'True pattern', zh: '真实规律' }), dashed: true },
              { points: res.curve, color: '#146EBE', label: tx({ vi: `Mô hình bậc ${degree}`, en: `Degree-${degree} model`, zh: `${degree} 次模型` }), width: 2.6 },
            ]}
            dots={res.tr.xs.slice(0, 200).map((x, i) => ({ x, y: Math.max(-2.4, Math.min(2.4, res.tr.ys[i])), color: '#F59E0B' }))}
            yMin={-2.5}
            yMax={2.5}
            xFmt={(v) => fmtNum(v, 1)}
            yFmt={(v) => fmtNum(v, 1)}
            ariaLabel={tx({ vi: 'Đường cong khớp dữ liệu', en: 'Fitted curve', zh: '拟合曲线' })}
          />
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Đường cong học: sai số theo độ phức tạp', en: 'Validation curve: error versus complexity', zh: '验证曲线：误差与复杂度' })}>
        <LineChart
          series={[
            { points: res.byDeg.map((r) => [r.d, cap(r.train)]), color: '#146EBE', label: tx({ vi: 'Huấn luyện', en: 'Training', zh: '训练' }) },
            { points: res.byDeg.map((r) => [r.d, cap(r.cv)]), color: '#8B5CF6', label: tx({ vi: 'Kiểm định chéo 5 lớp', en: '5-fold cross-validation', zh: '5 折交叉验证' }), dashed: true },
            { points: res.byDeg.map((r) => [r.d, cap(r.test)]), color: '#DC2626', label: tx({ vi: 'Dữ liệu mới (400 điểm)', en: 'New data (400 points)', zh: '新数据（400 点）' }) },
          ]}
          vMarkers={[
            { x: degree, label: tx({ vi: 'đang chọn', en: 'selected', zh: '当前' }), color: '#146EBE' },
            { x: res.cvBest.d, label: tx({ vi: 'CV tốt nhất', en: 'CV best', zh: 'CV 最优' }), color: '#8B5CF6' },
          ]}
          hLines={[{ y: noise ** 2, label: 'σ²', color: '#10B981' }]}
          yMin={0}
          xFmt={(v) => fmtNum(v, 0)}
          yFmt={(v) => fmtNum(v, 2)}
          ariaLabel={tx({ vi: 'Sai số theo bậc đa thức', en: 'Error by polynomial degree', zh: '各阶数误差' })}
        />
        <TryIt>
          {tx({
            vi: 'Kéo bậc lên 15 với 30 điểm: đường xanh uốn éo qua từng điểm, sai số dữ liệu mới nổ tung. Giữ bậc 15 nhưng tăng λ lên 10^-3: đường cong mượt lại. Rồi tăng số điểm lên 200: có nhiều dữ liệu, mô hình phức tạp ít hại hơn.',
            en: 'Push the degree to 15 with 30 points: the blue curve wiggles through every point and new-data error explodes. Keep degree 15 but raise λ to 10^-3: the curve calms down. Then raise points to 200: with more data, complexity hurts less.',
            zh: '在 30 个点时把阶数调到 15：蓝线穿过每个点剧烈摆动，新数据误差爆炸。保持 15 阶但把 λ 提到 10^-3：曲线变平滑。再把点数提到 200：数据越多，复杂度的危害越小。',
          })}
        </TryIt>
      </SectionCard>
      <TriQuiz items={AI_QUIZZES.overfit} onPass={onPass} done={done} />
    </div>
  );
};
