/**
 * Bài 3–4: Chấm điểm tín dụng bằng hồi quy logistic, ROC/AUC, ma trận chi phí · Cây quyết định, rừng ngẫu nhiên, giải thích mô hình.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Gauge, Network, Trees, UserRound } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CREDIT_FEATURES, GERMAN_COST } from './aiData.ts';
import {
  bestThreshold,
  buildTree,
  confusion,
  costCurve,
  fitForest,
  fitLogistic,
  logLoss,
  mean,
  permutationImportance,
  pick,
  predictForest,
  predictLogistic,
  predictTree,
  roc,
  totalCost,
  treeStats,
} from './aiModels.ts';
import { AI_QUIZZES } from './aiContent.ts';
import { ConfusionGrid, Explain, featureName, fmtNum, Formula, HBars, LineChart, num, Panel, pct, SectionCard, Seg, Slider, Stat, TreeView, TriQuiz, TryIt } from './aiUi.tsx';
import { Toggle, type LessonProps } from './lessonsData.tsx';

function useCreditSplit(lab: LessonProps['lab'], split: LessonProps['split']) {
  return useMemo(
    () => ({
      trX: pick(lab.credit.X, split.train),
      trY: pick(lab.credit.y, split.train),
      teX: pick(lab.credit.X, split.test),
      teY: pick(lab.credit.y, split.test),
    }),
    [lab.credit, split],
  );
}

/* ─────────────── Bài 3: Logistic, ROC, chi phí ─────────────── */

const Applicant: React.FC<{ predict: (x: number[]) => number; thr: number }> = ({ predict, thr }) => {
  const [x, setX] = useState<number[]>([24, 3500, 3, 30, 1, 0, 0, 0, 0, 1, 0, 1, 0]);
  const set = (j: number, v: number) => setX((old) => old.map((o, k) => (k === j ? v : o)));
  const p = predict(x);
  const reject = p >= thr;
  return (
    <Panel title={<><UserRound className="w-4 h-4" /> {tx({ vi: 'Chấm thử một hồ sơ', en: 'Score an applicant', zh: '试评一份申请' })}</>}>
      <div className="grid sm:grid-cols-2 gap-2">
        <Slider label={tx(CREDIT_FEATURES[0].name)} value={x[0]} min={4} max={72} onChange={(v) => set(0, v)} />
        <Slider label={tx(CREDIT_FEATURES[1].name)} value={x[1]} min={250} max={18000} step={250} onChange={(v) => set(1, v)} display={fmtNum(x[1], 0)} />
        <Slider label={tx(CREDIT_FEATURES[3].name)} value={x[3]} min={19} max={75} onChange={(v) => set(3, v)} />
        <Slider label={tx(CREDIT_FEATURES[2].name)} value={x[2]} min={1} max={4} onChange={(v) => set(2, v)} />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {[5, 6, 7, 8, 9, 10, 11, 12].map((j) => (
          <Toggle key={j} checked={x[j] === 1} onChange={(v) => set(j, v ? 1 : 0)} label={tx(CREDIT_FEATURES[j].name)} />
        ))}
      </div>
      <div className={`rounded-xl p-3 flex flex-wrap items-center gap-3 ${reject ? 'bg-red-50 dark:bg-red-950/40' : 'bg-emerald-50 dark:bg-emerald-950/40'}`}>
        <span className="text-2xl font-bold tabular-nums">{pct(p)}</span>
        <span className="text-xs">{tx({ vi: 'xác suất nợ xấu', en: 'probability of default', zh: '违约概率' })}</span>
        <span className={`ml-auto rounded-lg px-3 py-1.5 text-xs font-bold text-white ${reject ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {reject ? tx({ vi: 'Từ chối', en: 'Reject', zh: '拒绝' }) : tx({ vi: 'Duyệt', en: 'Approve', zh: '批准' })} ({tx({ vi: 'ngưỡng', en: 'cut-off', zh: '阈值' })} {pct(thr, 0)})
        </span>
      </div>
    </Panel>
  );
};

export const LogitLesson: React.FC<LessonProps> = ({ lab, split, done, onPass, onSummary }) => {
  const d = useCreditSplit(lab, split);
  const [lamExp, setLamExp] = useState(-2);
  const [balanced, setBalanced] = useState(false);
  const [thr, setThr] = useState(0.5);
  const [costFn, setCostFn] = useState(GERMAN_COST.fn);
  const [costFp, setCostFp] = useState(GERMAN_COST.fp);
  const lambda = 10 ** lamExp;

  const model = useMemo(() => {
    const badRate = mean(d.trY);
    return fitLogistic(d.trX, d.trY, lambda, 30, balanced ? (1 - badRate) / badRate : 1);
  }, [d, lambda, balanced]);
  const res = useMemo(() => {
    const p = predictLogistic(model, d.teX);
    const r = roc(p, d.teY);
    const best = bestThreshold(p, d.teY, costFn, costFp);
    const curve = costCurve(p, d.teY, costFn, costFp);
    const allApprove = confusion(p.map(() => 0), d.teY, 0.5);
    return { p, r, best, curve, allApprove, trainAuc: roc(predictLogistic(model, d.trX), d.trY).auc, ll: logLoss(p, d.teY) };
  }, [model, d, costFn, costFp]);
  const c = confusion(res.p, d.teY, thr);
  const c50 = confusion(res.p, d.teY, 0.5);
  const theory = costFp / (costFp + costFn);
  const cost = totalCost(c, costFn, costFp);
  const coefRows = model.w
    .slice(1)
    .map((w, j) => ({ label: featureName(j), value: w, note: `OR ${num(Math.exp(w), 2)}` }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  useEffect(() => {
    onSummary(
      `Logistic regression on ${lab.credit.real ? 'real UCI German Credit' : 'synthetic credit'} data (${d.trX.length} train / ${d.teX.length} test, ${pct(mean(d.teY))} bad in test). λ=${lambda}, balanced class weights=${balanced}. Test AUC ${res.r.auc.toFixed(3)} (train ${res.trainAuc.toFixed(3)}), log-loss ${res.ll.toFixed(3)}. Top coefficients (log-odds per 1 SD): ${coefRows
        .slice(0, 4)
        .map((r) => `${r.label} ${r.value.toFixed(2)}`)
        .join('; ')}. At cut-off ${thr}: accuracy ${pct(c.accuracy)}, recall ${pct(c.recall)}, precision ${pct(c.precision)}, cost ${cost} (FN cost ${costFn}, FP cost ${costFp}). Cost-optimal cut-off ${res.best.thr.toFixed(2)} (theory ${theory.toFixed(2)}) with cost ${res.best.cost}. Approve-everyone baseline: accuracy ${pct(res.allApprove.accuracy)}, cost ${totalCost(res.allApprove, costFn, costFp)}.`,
    );
  }, [res, c, cost, lambda, balanced, thr, costFn, costFp, theory, lab.credit.real, d, coefRows, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hồi quy logistic: mô hình chấm điểm tín dụng kinh điển của ngân hàng', en: 'Logistic regression: the classic bank scorecard', zh: '逻辑回归：银行经典的信用评分卡' })}>
        <p>
          {tx({
            vi: 'Mô hình biến tổ hợp tuyến tính của các đặc trưng thành xác suất nợ xấu qua hàm sigmoid. Dễ giải thích (mỗi hệ số là thay đổi log-odds), nên vẫn là chuẩn chấm điểm tín dụng theo Basel và được nhiều ngân hàng Việt dùng. Ở đây mô hình được giải thật bằng Newton–IRLS trên 70% hồ sơ, chấm trên 30% còn lại.',
            en: 'The model turns a linear combination of features into a default probability through the sigmoid. Each coefficient is a change in log-odds, so it is easy to explain, which is why it remains the Basel-era scorecard standard. Here it is really solved by Newton–IRLS on 70% of the files and scored on the other 30%.',
            zh: '模型通过 sigmoid 函数把特征的线性组合变为违约概率。每个系数是对数优势的变化，易于解释，因此仍是巴塞尔时代评分卡的标准。这里用 Newton–IRLS 在 70% 的档案上真实求解，并在其余 30% 上评分。',
          })}
        </p>
        <Formula>{'P(nợ xấu | x) = 1 / (1 + e^−(β₀ + β₁x₁ + … + βₚxₚ))        odds ratio = e^β    AUC = P(score_xấu > score_tốt)'}</Formula>
      </Explain>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><Calculator className="w-4 h-4" /> {tx({ vi: 'Hệ số mô hình (log-odds trên 1 độ lệch chuẩn)', en: 'Model coefficients (log-odds per 1 SD)', zh: '模型系数（每 1 个标准差的对数优势）' })}</>}>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[12rem]">
              <Slider label={tx({ vi: 'Phạt L2 (λ)', en: 'L2 penalty (λ)', zh: 'L2 惩罚（λ）' })} value={lamExp} min={-4} max={0} step={0.5} onChange={setLamExp} display={`10^${lamExp}`} />
            </div>
            <Toggle checked={balanced} onChange={setBalanced} label={tx({ vi: 'Cân bằng trọng số lớp', en: 'Balanced class weights', zh: '平衡类别权重' })} />
          </div>
          <HBars rows={coefRows} fmt={(v) => num(v, 2)} ariaLabel={tx({ vi: 'Hệ số hồi quy logistic', en: 'Logistic coefficients', zh: '逻辑回归系数' })} />
          <p className="text-[11px] text-ink-500">
            {tx({
              vi: 'Đỏ = giảm rủi ro, xanh = tăng rủi ro. Lưu ý các dấu "ngược trực giác" có thật trong dữ liệu Đức thập niên 1970: người đang vay nơi khác lại ít nợ xấu hơn (họ đã được ngân hàng khác thẩm định). Hệ số là tương quan, không phải nhân quả.',
              en: 'Red lowers risk, blue raises it. Note the counter-intuitive signs that really exist in this 1970s German data: people with loans elsewhere default less (another bank already vetted them). Coefficients are associations, not causes.',
              zh: '红色降低风险，蓝色提高风险。注意 1970 年代德国数据中真实存在的反直觉符号：在其他银行有贷款的人违约更少（已被其他银行审核过）。系数是相关而非因果。',
            })}
          </p>
        </Panel>
        <Panel title={<><Gauge className="w-4 h-4" /> ROC · AUC</>}>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="AUC" value={num(res.r.auc)} tone={res.r.auc > 0.7 ? 'good' : 'default'} hint={`${tx({ vi: 'huấn luyện', en: 'train', zh: '训练' })} ${num(res.trainAuc)}`} />
            <Stat label="Gini" value={num(2 * res.r.auc - 1)} hint="= 2·AUC − 1" />
            <Stat label="Log-loss" value={num(res.ll)} />
          </div>
          <LineChart
            series={[
              { points: res.r.points.map((p) => [p.fpr, p.tpr]), color: '#146EBE', label: tx({ vi: 'Mô hình', en: 'Model', zh: '模型' }), width: 2.6 },
              { points: [[0, 0], [1, 1]], color: '#94A3B8', label: tx({ vi: 'Đoán bừa (AUC 0,5)', en: 'Coin flip (AUC 0.5)', zh: '瞎猜（AUC 0.5）' }), dashed: true },
            ]}
            dots={[{ x: 1 - c.specificity, y: c.recall, color: '#DC2626', label: `${tx({ vi: 'ngưỡng', en: 'cut-off', zh: '阈值' })} ${num(thr, 2)}` }]}
            yMin={0}
            yMax={1}
            width={420}
            height={260}
            xFmt={(v) => fmtNum(v, 1)}
            yFmt={(v) => fmtNum(v, 1)}
            ariaLabel={tx({ vi: 'Đường ROC', en: 'ROC curve', zh: 'ROC 曲线' })}
          />
          <p className="text-[11px] text-ink-500">{tx({ vi: 'Trục ngang: tỷ lệ khách tốt bị từ chối nhầm. Trục dọc: tỷ lệ khách xấu bị bắt được.', en: 'Horizontal: share of good customers wrongly rejected. Vertical: share of bad customers caught.', zh: '横轴：被误拒的好客户比例。纵轴：被识别的坏客户比例。' })}</p>
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Chọn ngưỡng duyệt vay theo chi phí', en: 'Set the approval cut-off by cost', zh: '按成本设定审批阈值' })}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Ngưỡng xác suất nợ xấu để từ chối', en: 'Default probability cut-off to reject', zh: '拒绝的违约概率阈值' })} value={thr} min={0.05} max={0.95} step={0.01} onChange={setThr} display={num(thr, 2)} />
          <Slider label={tx({ vi: 'Chi phí cho vay nhầm khách xấu (FN)', en: 'Cost of lending to a bad borrower (FN)', zh: '借给坏客户的成本（FN）' })} value={costFn} min={1} max={20} onChange={setCostFn} />
          <Slider label={tx({ vi: 'Chi phí từ chối nhầm khách tốt (FP)', en: 'Cost of rejecting a good borrower (FP)', zh: '误拒好客户的成本（FP）' })} value={costFp} min={1} max={10} onChange={setCostFp} />
        </div>
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-4 items-start">
          <div className="space-y-3">
            <ConfusionGrid c={c} costFn={costFn} costFp={costFp} />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Độ chính xác', en: 'Accuracy', zh: '准确率' })} value={pct(c.accuracy)} hint={`${tx({ vi: '"duyệt hết"', en: '"approve all"', zh: '“全部批准”' })}: ${pct(res.allApprove.accuracy)}`} />
              <Stat label={tx({ vi: 'Bắt được khách xấu (recall)', en: 'Bad caught (recall)', zh: '识别坏客户（召回率）' })} value={pct(c.recall)} />
              <Stat label={tx({ vi: 'Độ chuẩn (precision)', en: 'Precision', zh: '精确率' })} value={pct(c.precision)} />
              <Stat label="F1" value={num(c.f1)} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <Stat label={tx({ vi: 'Chi phí tại ngưỡng của bạn', en: 'Cost at your cut-off', zh: '你的阈值下成本' })} value={fmtNum(cost, 0)} tone={cost <= res.best.cost * 1.05 ? 'good' : 'bad'} />
              <Stat label={tx({ vi: 'Chi phí ngưỡng 0,5', en: 'Cost at 0.5', zh: '0.5 阈值成本' })} value={fmtNum(totalCost(c50, costFn, costFp), 0)} />
              <Stat label={tx({ vi: 'Ngưỡng tối ưu', en: 'Optimal cut-off', zh: '最优阈值' })} value={num(res.best.thr, 2)} tone="good" hint={`${tx({ vi: 'lý thuyết', en: 'theory', zh: '理论' })} ${num(theory, 2)} · ${fmtNum(res.best.cost, 0)}`} />
            </div>
            <LineChart
              series={[{ points: res.curve.map((x) => [x.thr, x.cost]), color: '#146EBE', label: tx({ vi: 'Tổng chi phí trên tập kiểm tra', en: 'Total test-set cost', zh: '测试集总成本' }) }]}
              vMarkers={[
                { x: thr, label: tx({ vi: 'bạn', en: 'you', zh: '你' }), color: '#DC2626' },
                { x: res.best.thr, label: tx({ vi: 'tối ưu', en: 'optimal', zh: '最优' }), color: '#10B981' },
                { x: theory, label: '1/(1+FN/FP)', color: '#8B5CF6' },
              ]}
              hLines={[{ y: totalCost(res.allApprove, costFn, costFp), label: tx({ vi: 'duyệt hết', en: 'approve all', zh: '全部批准' }), color: '#F59E0B' }]}
              xFmt={(v) => fmtNum(v, 2)}
              yFmt={(v) => fmtNum(v, 0)}
              ariaLabel={tx({ vi: 'Chi phí theo ngưỡng', en: 'Cost by cut-off', zh: '各阈值成本' })}
            />
          </div>
        </div>
        <TryIt>
          {tx({
            vi: 'Ma trận chi phí 5:1 do chính tác giả bộ dữ liệu đề xuất. Kéo ngưỡng về 0,5 rồi so với ngưỡng tối ưu: độ chính xác có thể cao hơn nhưng ngân hàng mất nhiều tiền hơn. Bật "Cân bằng trọng số lớp" để thấy xác suất bị đẩy lên và ngưỡng tối ưu dịch chuyển theo.',
            en: 'The 5:1 cost matrix comes from the dataset’s author. Set the cut-off to 0.5 and compare with the optimum: accuracy may be higher but the bank loses more money. Turn on "Balanced class weights" to see probabilities shift up and the optimal cut-off move with them.',
            zh: '5:1 成本矩阵由数据集作者本人提出。把阈值设为 0.5 再与最优值比较：准确率可能更高，但银行损失更多。打开“平衡类别权重”，可见概率整体上移，最优阈值随之移动。',
          })}
        </TryIt>
      </SectionCard>

      <Applicant predict={(x) => predictLogistic(model, [x])[0]} thr={thr} />
      <TriQuiz items={AI_QUIZZES.logit} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4: Cây và rừng ─────────────── */

export const TreesLesson: React.FC<LessonProps> = ({ lab, split, done, onPass, onSummary }) => {
  const d = useCreditSplit(lab, split);
  const [depth, setDepth] = useState(3);
  const [minLeaf, setMinLeaf] = useState(10);
  const [nTrees, setNTrees] = useState(60);
  const [fDepth, setFDepth] = useState(6);

  const tree = useMemo(() => buildTree(d.trX, d.trY, d.trX.map((_, i) => i), { maxDepth: depth, minLeaf }), [d, depth, minLeaf]);
  const treeRes = useMemo(() => {
    const pTe = d.teX.map((x) => predictTree(tree, x));
    const pTr = d.trX.map((x) => predictTree(tree, x));
    return { aucTe: roc(pTe, d.teY).auc, aucTr: roc(pTr, d.trY).auc, accTr: confusion(pTr, d.trY, 0.5).accuracy, accTe: confusion(pTe, d.teY, 0.5).accuracy, ...treeStats(tree) };
  }, [tree, d]);
  const depthCurve = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const t = buildTree(d.trX, d.trY, d.trX.map((_, k) => k), { maxDepth: i + 1, minLeaf });
        return { depth: i + 1, tr: roc(d.trX.map((x) => predictTree(t, x)), d.trY).auc, te: roc(d.teX.map((x) => predictTree(t, x)), d.teY).auc };
      }),
    [d, minLeaf],
  );
  const forest = useMemo(() => fitForest(d.trX, d.trY, nTrees, fDepth, 5, 17), [d, nTrees, fDepth]);
  const forestRes = useMemo(() => {
    const predict = (X: number[][]) => X.map((x) => predictForest(forest, x));
    const auc = roc(predict(d.teX), d.teY).auc;
    const imp = permutationImportance(predict, d.teX, d.teY, 5);
    const logit = fitLogistic(d.trX, d.trY, 0.01);
    return { auc, imp, logitAuc: roc(predictLogistic(logit, d.teX), d.teY).auc };
  }, [forest, d]);
  const impRows = forestRes.imp.map((v, j) => ({ label: featureName(j), value: v })).sort((a, b) => b.value - a.value);

  useEffect(() => {
    onSummary(
      `Credit data (${lab.credit.real ? 'real UCI German Credit' : 'synthetic'}). Single CART tree depth ${depth}, min leaf ${minLeaf}: ${treeRes.leaves} leaves, train AUC ${treeRes.aucTr.toFixed(3)}, test AUC ${treeRes.aucTe.toFixed(3)}. Random forest ${nTrees} trees depth ${fDepth}: test AUC ${forestRes.auc.toFixed(3)} vs logistic ${forestRes.logitAuc.toFixed(3)}. Permutation importance (AUC drop): ${impRows
        .slice(0, 5)
        .map((r) => `${r.label} ${r.value.toFixed(3)}`)
        .join('; ')}.`,
    );
  }, [treeRes, forestRes, depth, minLeaf, nTrees, fDepth, impRows, lab.credit.real, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Cây quyết định: chuỗi câu hỏi có/không mà chuyên viên tín dụng đọc được', en: 'Decision trees: yes/no questions a loan officer can read', zh: '决策树：信贷员能读懂的是/否问题链' })}>
        <p>
          {tx({
            vi: 'CART chọn ở mỗi nút câu hỏi chia tập hồ sơ thành hai nhóm "thuần" nhất (giảm Gini nhiều nhất). Cây nông dễ hiểu nhưng thô; cây sâu khớp mọi ngóc ngách của dữ liệu huấn luyện. Rừng ngẫu nhiên (Breiman, 2001) trồng hàng trăm cây trên mẫu bootstrap với tập biến ngẫu nhiên rồi lấy trung bình, thường mạnh hơn hẳn một cây.',
            en: 'At each node CART picks the question that splits the files into the two purest groups (largest Gini drop). Shallow trees are readable but coarse; deep trees fit every corner of the training data. A random forest (Breiman, 2001) grows hundreds of trees on bootstrap samples with random variable subsets and averages them, usually beating a single tree by far.',
            zh: 'CART 在每个节点选择能把档案分成两个最“纯”组的问题（Gini 降幅最大）。浅树易读但粗糙；深树贴合训练数据的每个角落。随机森林（Breiman，2001）在自助样本和随机变量子集上种植数百棵树后取平均，通常远胜单棵树。',
          })}
        </p>
        <Formula>{'Gini = 1 − p² − (1 − p)²        Δ = Gini(cha) − [nL/n·Gini(L) + nR/n·Gini(R)]        Rừng: p̂(x) = (1/B)·Σ cây_b(x)'}</Formula>
      </Explain>

      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-4">
        <Panel title={<><Network className="w-4 h-4" /> {tx({ vi: 'Một cây CART', en: 'One CART tree', zh: '一棵 CART 树' })}</>}>
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Độ sâu tối đa', en: 'Max depth', zh: '最大深度' })} value={depth} min={1} max={10} onChange={setDepth} />
            <Slider label={tx({ vi: 'Số hồ sơ tối thiểu mỗi lá', en: 'Min files per leaf', zh: '叶子最小样本数' })} value={minLeaf} min={1} max={60} onChange={setMinLeaf} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'Số lá', en: 'Leaves', zh: '叶子数' })} value={treeRes.leaves} />
            <Stat label={tx({ vi: 'Đúng (huấn luyện)', en: 'Accuracy (train)', zh: '准确率（训练）' })} value={pct(treeRes.accTr)} />
            <Stat label={tx({ vi: 'AUC huấn luyện', en: 'Train AUC', zh: '训练 AUC' })} value={num(treeRes.aucTr)} />
            <Stat label={tx({ vi: 'AUC kiểm tra', en: 'Test AUC', zh: '测试 AUC' })} value={num(treeRes.aucTe)} tone={treeRes.aucTr - treeRes.aucTe > 0.12 ? 'bad' : 'good'} />
          </div>
          <div className="rounded-lg bg-paper-50 dark:bg-ink-900 p-3 max-h-80 overflow-auto">
            <TreeView node={tree} maxShow={3} />
          </div>
        </Panel>
        <Panel title={tx({ vi: 'Cây càng sâu, khoảng cách huấn luyện – kiểm tra càng rộng', en: 'Deeper trees widen the train–test gap', zh: '树越深，训练与测试差距越大' })}>
          <LineChart
            series={[
              { points: depthCurve.map((r) => [r.depth, r.tr]), color: '#146EBE', label: tx({ vi: 'AUC huấn luyện', en: 'Train AUC', zh: '训练 AUC' }) },
              { points: depthCurve.map((r) => [r.depth, r.te]), color: '#DC2626', label: tx({ vi: 'AUC kiểm tra', en: 'Test AUC', zh: '测试 AUC' }) },
            ]}
            vMarkers={[{ x: depth, label: tx({ vi: 'đang chọn', en: 'selected', zh: '当前' }) }]}
            hLines={[{ y: forestRes.auc, label: tx({ vi: 'rừng', en: 'forest', zh: '森林' }), color: '#10B981' }]}
            xFmt={(v) => fmtNum(v, 0)}
            yFmt={(v) => fmtNum(v, 2)}
            ariaLabel={tx({ vi: 'AUC theo độ sâu cây', en: 'AUC by tree depth', zh: '各深度 AUC' })}
          />
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Rừng ngẫu nhiên và tầm quan trọng hoán vị', en: 'Random forest and permutation importance', zh: '随机森林与置换重要性' })} icon={<Trees className="w-5 h-5 text-emerald-600" />}>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Số cây', en: 'Trees', zh: '树的数量' })}</div>
            <Seg<number> value={nTrees} onChange={setNTrees} options={[10, 30, 60, 120].map((v) => ({ id: v, label: String(v) }))} />
          </div>
          <div className="min-w-[14rem] flex-1">
            <Slider label={tx({ vi: 'Độ sâu mỗi cây', en: 'Depth per tree', zh: '每棵树深度' })} value={fDepth} min={2} max={10} onChange={setFDepth} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'AUC rừng', en: 'Forest AUC', zh: '森林 AUC' })} value={num(forestRes.auc)} tone="good" />
          <Stat label={tx({ vi: 'AUC một cây', en: 'Single-tree AUC', zh: '单树 AUC' })} value={num(treeRes.aucTe)} />
          <Stat label={tx({ vi: 'AUC logistic', en: 'Logistic AUC', zh: '逻辑回归 AUC' })} value={num(forestRes.logitAuc)} />
        </div>
        <HBars rows={impRows} fmt={(v) => num(v, 3)} ariaLabel={tx({ vi: 'Tầm quan trọng hoán vị', en: 'Permutation importance', zh: '置换重要性' })} />
        <p className="text-[11px] text-ink-500">
          {tx({
            vi: 'Mỗi thanh là mức AUC trên tập kiểm tra giảm đi khi xáo trộn ngẫu nhiên cột đó (Breiman, 2001; Fisher và cộng sự, 2019). Không phụ thuộc loại mô hình, nhưng hai biến tương quan mạnh có thể "chia nhau" tầm quan trọng.',
            en: 'Each bar is how much test AUC falls when that column is shuffled (Breiman, 2001; Fisher et al., 2019). It works for any model, but two strongly correlated variables can split the importance between them.',
            zh: '每根条表示打乱该列后测试 AUC 下降多少（Breiman，2001；Fisher 等，2019）。适用于任何模型，但两个强相关变量可能“瓜分”重要性。',
          })}
        </p>
        <TryIt>
          {tx({
            vi: 'Với dữ liệu nhỏ, có cấu trúc gần tuyến tính như hồ sơ tín dụng này, logistic thường ngang ngửa rừng ngẫu nhiên mà dễ giải thích hơn. Đó là lý do nhiều ngân hàng vẫn dùng thẻ điểm logistic, còn rừng và boosting được dùng làm mô hình thách thức (challenger).',
            en: 'On small, nearly linear data like these credit files, logistic regression often matches the forest while being easier to explain. That is why many banks still run logistic scorecards and keep forests and boosting as challenger models.',
            zh: '在这类小规模、近似线性的信用数据上，逻辑回归常与随机森林不相上下，且更易解释。这就是许多银行仍使用逻辑回归评分卡，而把森林与提升树作为挑战者模型的原因。',
          })}
        </TryIt>
      </SectionCard>
      <TriQuiz items={AI_QUIZZES.trees} onPass={onPass} done={done} />
    </div>
  );
};
