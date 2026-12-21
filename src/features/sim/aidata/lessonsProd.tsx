/**
 * Bài 5–7: Chuỗi thời gian và rò rỉ dữ liệu · RAG, truy hồi và chi phí token · MLOps, PSI và tái huấn luyện.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Bot, ClipboardCopy, Coins, LineChart as LineIcon, Loader2, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { callUserAI } from '../../ai/userAIService.ts';
import { buildSkillChunks, SKILL_COUNT } from './ragCorpus.ts';
import { costPer1k, GERMAN_COST, SERIES_META, type SeriesKey } from './aiData.ts';
import {
  backtestSignal,
  bestThreshold,
  buildBm25,
  buildKeyword,
  buildTfidf,
  buildTsDataset,
  confusion,
  estimateTokens,
  evaluateRetriever,
  fitLogistic,
  mean,
  mulberry32,
  pick,
  predictLogistic,
  psi,
  psiLevel,
  roc,
  stratifiedSplit,
  totalCost,
  walkForward,
  type RetrievalDoc,
  type Retriever,
} from './aiModels.ts';
import { AI_QUIZZES, RAG_EVAL_QUERIES } from './aiContent.ts';
import { btnGhost, btnPrimary, Explain, featureName, fmtNum, Formula, HBars, LineChart, LiveBadge, num, Panel, pct, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from './aiUi.tsx';
import { Toggle, type LessonProps } from './lessonsData.tsx';

const MAX_DAYS = 1500;

function useSeries(lab: LessonProps['lab'], key: SeriesKey) {
  return useMemo(() => {
    const s = lab.series[key];
    const from = Math.max(0, s.close.length - MAX_DAYS);
    return { ...s, dates: s.dates.slice(from), close: s.close.slice(from) };
  }, [lab.series, key]);
}

const SeriesPicker: React.FC<{ value: SeriesKey; onChange: (k: SeriesKey) => void; live: boolean }> = ({ value, onChange, live }) => (
  <div className="flex flex-wrap items-center gap-2">
    <Seg<SeriesKey> value={value} onChange={onChange} options={(['vnindex', 'btc'] as SeriesKey[]).map((k) => ({ id: k, label: tx(SERIES_META[k].name) }))} />
    <LiveBadge live={live} label={live ? tx({ vi: 'Giá ngày thật', en: 'Real daily prices', zh: '真实日价格' }) : tx({ vi: 'Chuỗi mô phỏng', en: 'Simulated series', zh: '模拟序列' })} />
  </div>
);

/* ─────────────── Bài 5: Chuỗi thời gian ─────────────── */

type EvalMode = 'random' | 'chrono' | 'walk';

function evaluateTs(close: number[], dates: string[], leaky: boolean, mode: EvalMode) {
  const ds = buildTsDataset(close, dates, leaky);
  const n = ds.X.length;
  if (mode === 'random') {
    const sp = stratifiedSplit(ds.y, 0.3, 3);
    const m = fitLogistic(pick(ds.X, sp.train), pick(ds.y, sp.train), 0.01, 25);
    const probs = predictLogistic(m, pick(ds.X, sp.test));
    return { ds, probs, y: pick(ds.y, sp.test), start: -1 };
  }
  if (mode === 'chrono') {
    const cut = Math.floor(n * 0.7);
    const m = fitLogistic(ds.X.slice(0, cut), ds.y.slice(0, cut), 0.01, 25);
    return { ds, probs: predictLogistic(m, ds.X.slice(cut)), y: ds.y.slice(cut), start: cut };
  }
  const wf = walkForward(ds, 0.7, 20, 0.01);
  return { ds, probs: wf.probs, y: ds.y.slice(wf.start), start: wf.start };
}

export const TimeSeriesLesson: React.FC<LessonProps> = ({ lab, done, onPass, onSummary }) => {
  const [key, setKey] = useState<SeriesKey>('vnindex');
  const [leaky, setLeaky] = useState(false);
  const [mode, setMode] = useState<EvalMode>('walk');
  const [thr, setThr] = useState(0.5);
  const [fee, setFee] = useState(0.15);
  const s = useSeries(lab, key);
  const meta = SERIES_META[key];

  const res = useMemo(() => evaluateTs(s.close, s.dates, leaky, mode), [s, leaky, mode]);
  const grid = useMemo(
    () =>
      (['random', 'chrono', 'walk'] as EvalMode[]).map((m) => ({
        mode: m,
        clean: (() => {
          const r = evaluateTs(s.close, s.dates, false, m);
          return confusion(r.probs, r.y, 0.5).accuracy;
        })(),
        leak: (() => {
          const r = evaluateTs(s.close, s.dates, true, m);
          return confusion(r.probs, r.y, 0.5).accuracy;
        })(),
      })),
    [s],
  );
  const acc = confusion(res.probs, res.y, 0.5).accuracy;
  const auc = roc(res.probs, res.y).auc;
  const upShare = mean(res.y);
  const baseline = Math.max(upShare, 1 - upShare);
  const bt = res.start >= 0 ? backtestSignal(res.probs, res.ds.nextRet.slice(res.start), thr, fee, meta.ppy) : null;
  const modeLabel: Record<EvalMode, string> = {
    random: tx({ vi: 'Chia ngẫu nhiên 70/30', en: 'Random 70/30 split', zh: '随机 70/30 划分' }),
    chrono: tx({ vi: 'Theo thời gian 70/30', en: 'Chronological 70/30', zh: '按时间 70/30' }),
    walk: tx({ vi: 'Kiểm định trượt (20 phiên)', en: 'Walk-forward (20 days)', zh: '滚动前推（20 天）' }),
  };

  useEffect(() => {
    onSummary(
      `${tx(meta.name)} daily closes (${s.real ? 'real' : 'simulated'}, ${s.dates[0]} to ${s.dates[s.dates.length - 1]}). Logistic model predicting next-day up/down from ret1, ret5, ret20, vol20, gap to MA20${leaky ? ' plus a LEAKY centred-MA feature' : ''}. Evaluation: ${modeLabel[mode]}. Accuracy ${pct(acc)} vs majority baseline ${pct(baseline)}, AUC ${auc.toFixed(3)}. Accuracy grid (no leak / leak): ${grid.map((g) => `${g.mode} ${pct(g.clean)} / ${pct(g.leak)}`).join('; ')}.${bt ? ` Strategy (cut-off ${thr}, fee ${fee}%): total ${pct(bt.totalRet)} vs buy-and-hold ${pct(bt.holdRet)}, Sharpe ${bt.sharpe.toFixed(2)}, max drawdown ${pct(bt.maxDd)}, ${bt.trades} trades.` : ''}`,
    );
  }, [s, meta, leaky, mode, acc, baseline, auc, grid, bt, thr, fee, modeLabel, onSummary]);

  const dateAt = (i: number) => s.dates[Math.max(0, Math.min(s.dates.length - 1, Math.round(i)))]?.slice(0, 7) ?? '';
  const btDate = (i: number) => res.ds.dates[Math.max(0, Math.min(res.ds.dates.length - 1, res.start + Math.round(i)))]?.slice(0, 7) ?? '';
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Thị trường gần như hiệu quả, và bẫy rò rỉ dữ liệu', en: 'Nearly efficient markets, and the leakage trap', zh: '近乎有效的市场与数据泄漏陷阱' })}>
        <p>
          {tx({
            vi: 'Dự báo hướng giá ngày mai là bài toán học máy khó nhất bạn có thể chọn: tín hiệu rất yếu, nhiễu rất lớn. Vì vậy cách kiểm định quyết định tất cả. Mô hình ở đây là logistic thật với 5 đặc trưng chỉ dùng dữ liệu quá khứ; bạn có thể cài thêm một đặc trưng rò rỉ và đổi cách chia dữ liệu để thấy con số "đẹp" sinh ra thế nào.',
            en: 'Predicting tomorrow’s price direction is the hardest ML problem you could pick: the signal is tiny and the noise huge, so the testing method decides everything. The model is a real logistic regression on five past-only features; plant a leaky feature and change the split to see how "great" numbers are manufactured.',
            zh: '预测明天价格方向是你能选的最难的机器学习问题：信号极弱、噪声极大，因此检验方法决定一切。这里的模型是只用过去数据的 5 个特征的真实逻辑回归；你可以植入一个泄漏特征并更换划分方式，看看“漂亮”数字是如何产生的。',
          })}
        </p>
        <Formula>{'y_t = 1[P_{t+1} > P_t]    x_t = (r_t, r_{t−4..t}, r_{t−19..t}, σ20_t, P_t/MA20_t − 1)    rò rỉ: P_t / MA_{t−5..t+5} − 1'}</Formula>
      </Explain>

      <SectionCard title={<><LineIcon className="w-5 h-5 text-[#146EBE]" /> {tx(meta.name)}</>} right={<SeriesPicker value={key} onChange={setKey} live={s.real} />}>
        <LineChart
          series={[{ points: s.close.map((c, i) => [i, c]), color: meta.color, label: `${tx(meta.name)} · ${s.dates[0]} → ${s.dates[s.dates.length - 1]}`, width: 1.6 }]}
          vMarkers={res.start >= 0 ? [{ x: res.start + 20, label: tx({ vi: 'bắt đầu kiểm tra', en: 'test starts', zh: '测试开始' }), color: '#8B5CF6' }] : []}
          xFmt={dateAt}
          yFmt={(v) => fmtNum(v, 0)}
          height={180}
          ariaLabel={tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格图' })}
        />
      </SectionCard>

      <div className="grid lg:grid-cols-[1fr_1fr] gap-4">
        <Panel title={tx({ vi: 'Thiết lập kiểm định', en: 'Test set-up', zh: '检验设置' })}>
          <Seg<EvalMode> value={mode} onChange={setMode} options={(['random', 'chrono', 'walk'] as EvalMode[]).map((m) => ({ id: m, label: modeLabel[m] }))} />
          <Toggle checked={leaky} onChange={setLeaky} label={tx({ vi: 'Thêm đặc trưng "MA căn giữa 11 phiên" (rò rỉ)', en: 'Add the "11-day centred MA" feature (leaky)', zh: '加入“11 日居中均线”特征（泄漏）' })} />
          <div className="grid grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Độ chính xác', en: 'Accuracy', zh: '准确率' })} value={pct(acc)} tone={acc > baseline + 0.1 ? 'bad' : acc > baseline ? 'good' : 'default'} hint={acc > baseline + 0.1 ? tx({ vi: 'quá đẹp: nghi rò rỉ!', en: 'too good: suspect leakage!', zh: '好得可疑：怀疑泄漏！' }) : undefined} />
            <Stat label={tx({ vi: 'Mốc "luôn đoán đa số"', en: 'Majority baseline', zh: '多数类基准' })} value={pct(baseline)} />
            <Stat label="AUC" value={num(auc)} />
          </div>
        </Panel>
        <Panel title={tx({ vi: 'Bảng so sánh: độ chính xác theo cách kiểm định', en: 'Comparison: accuracy by test method', zh: '对比：不同检验方法的准确率' })}>
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1" />
                <th>{tx({ vi: 'Không rò rỉ', en: 'No leakage', zh: '无泄漏' })}</th>
                <th>{tx({ vi: 'Có rò rỉ', en: 'With leakage', zh: '有泄漏' })}</th>
              </tr>
            </thead>
            <tbody>
              {grid.map((g) => (
                <tr key={g.mode} className={`border-b border-paper-100 dark:border-ink-900 ${g.mode === mode ? 'font-bold' : ''}`}>
                  <td className="py-1.5 pr-2">{modeLabel[g.mode]}</td>
                  <td>{pct(g.clean)}</td>
                  <td className={g.leak > 0.6 ? 'text-red-600 dark:text-red-400' : ''}>{pct(g.leak)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[11px] text-ink-500">{tx({ vi: 'Không rò rỉ, mọi cách đều quanh 50%: đúng như giả thuyết thị trường hiệu quả dạng yếu dự đoán. Rò rỉ làm mọi cách đều "thắng", vì đáp án đã nằm trong đặc trưng.', en: 'Without leakage every method hovers near 50%, as the weak-form efficient market hypothesis predicts. With leakage every method "wins", because the answer is inside the feature.', zh: '无泄漏时各方法都在 50% 左右，正如弱式有效市场假说所预测。有泄漏时各方法都“赢”，因为答案就藏在特征里。' })}</p>
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Chạy chiến lược theo tín hiệu, có phí giao dịch', en: 'Trade the signal, net of costs', zh: '按信号交易（扣除费用）' })}>
        {bt ? (
          <>
            <div className="grid sm:grid-cols-2 gap-2">
              <Slider label={tx({ vi: 'Mua khi xác suất tăng ≥', en: 'Buy when up-probability ≥', zh: '上涨概率 ≥ 时买入' })} value={thr} min={0.4} max={0.65} step={0.01} onChange={setThr} display={num(thr, 2)} />
              <Slider label={tx({ vi: 'Phí mỗi lần vào/ra', en: 'Cost per entry/exit', zh: '每次进出费用' })} value={fee} min={0} max={0.5} step={0.05} onChange={setFee} display={`${num(fee, 2)}%`} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <Stat label={tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' })} value={pct(bt.totalRet)} tone={bt.totalRet > bt.holdRet ? 'good' : 'bad'} />
              <Stat label={tx({ vi: 'Mua và giữ', en: 'Buy and hold', zh: '买入持有' })} value={pct(bt.holdRet)} />
              <Stat label="Sharpe" value={num(bt.sharpe, 2)} />
              <Stat label={tx({ vi: 'Sụt giảm lớn nhất', en: 'Max drawdown', zh: '最大回撤' })} value={pct(bt.maxDd)} tone="bad" />
              <Stat label={tx({ vi: 'Số lệnh · thời gian trong thị trường', en: 'Trades · time in market', zh: '交易次数 · 持仓时间' })} value={bt.trades} hint={pct(bt.exposure, 0)} />
            </div>
            <LineChart
              series={[
                { points: bt.equity.map((v, i) => [i, v]), color: '#146EBE', label: tx({ vi: 'Chiến lược theo mô hình', en: 'Model strategy', zh: '模型策略' }), width: 2.2 },
                { points: bt.hold.map((v, i) => [i, v]), color: '#94A3B8', label: tx({ vi: 'Mua và giữ', en: 'Buy and hold', zh: '买入持有' }), dashed: true },
              ]}
              hLines={[{ y: 1, label: '1', color: '#CBD5E1' }]}
              xFmt={btDate}
              yFmt={(v) => fmtNum(v, 2)}
              height={200}
              ariaLabel={tx({ vi: 'Đường vốn', en: 'Equity curve', zh: '资金曲线' })}
            />
          </>
        ) : (
          <p className="text-sm text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Chia ngẫu nhiên trộn lẫn các ngày nên không thể chạy chiến lược theo thứ tự thời gian. Chọn "Theo thời gian" hoặc "Kiểm định trượt".', en: 'A random split mixes days up, so a strategy cannot be run in time order. Choose "Chronological" or "Walk-forward".', zh: '随机划分打乱了日期，无法按时间顺序运行策略。请选择“按时间”或“滚动前推”。' })}
          </p>
        )}
        <TryIt>
          {tx({
            vi: 'Bật rò rỉ ở chế độ kiểm định trượt: đường vốn dựng đứng, lãi gấp nhiều lần. Không quỹ nào có được điều đó, vì ngoài đời không ai biết giá 5 phiên tới. Tắt rò rỉ và tăng phí lên 0,3%: lợi thế mong manh biến mất.',
            en: 'Turn leakage on in walk-forward mode: the equity curve goes vertical. No fund gets that, because nobody knows the next five days’ prices. Turn leakage off and raise costs to 0.3%: the fragile edge disappears.',
            zh: '在滚动前推模式下打开泄漏：资金曲线直线飙升。没有基金能做到，因为现实中没人知道未来 5 天的价格。关闭泄漏并把费用提到 0.3%：脆弱的优势消失了。',
          })}
        </TryIt>
      </SectionCard>
      <TriQuiz items={AI_QUIZZES.timeseries} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6: RAG ─────────────── */

type RetrieverKind = 'keyword' | 'tfidf' | 'bm25';

const makeRetriever = (kind: RetrieverKind, docs: RetrievalDoc[]): Retriever => (kind === 'bm25' ? buildBm25(docs) : kind === 'tfidf' ? buildTfidf(docs) : buildKeyword(docs));

export const RagLesson: React.FC<LessonProps> = ({ lab, done, onPass, onSummary }) => {
  const [kind, setKind] = useState<RetrieverKind>('bm25');
  const [words, setWords] = useState(80);
  const [k, setK] = useState(3);
  const [query, setQuery] = useState('chấm khóa luận định lượng có hồi quy và SEM');
  const [sysTok, setSysTok] = useState(1200);
  const [outTok, setOutTok] = useState(400);
  const [caching, setCaching] = useState(true);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const docs = useMemo(() => buildSkillChunks(words), [words]);
  const retriever = useMemo(() => makeRetriever(kind, docs), [kind, docs]);
  const ev = useMemo(() => evaluateRetriever(retriever, RAG_EVAL_QUERIES, k), [retriever, k]);
  const matrix = useMemo(
    () =>
      ([0, 160, 80, 40] as const).map((w) => {
        const d = buildSkillChunks(w);
        return { w, vals: (['keyword', 'tfidf', 'bm25'] as RetrieverKind[]).map((kd) => evaluateRetriever(makeRetriever(kd, d), RAG_EVAL_QUERIES, k).recall) };
      }),
    [k],
  );
  const hits = useMemo(() => retriever.search(query, k), [retriever, query, k]);
  const chunkTok = useMemo(() => mean(docs.map((d) => estimateTokens(`${d.title}\n${d.text}`))), [docs]);
  const qTok = estimateTokens(query) || 20;
  const inTok = Math.round(sysTok + qTok + k * chunkTok);
  const priced = useMemo(
    () =>
      lab.prices
        .map((p) => ({ p, cost: costPer1k(p, inTok, outTok, sysTok, caching), noCache: costPer1k(p, inTok, outTok, sysTok, false) }))
        .sort((a, b) => a.cost - b.cost),
    [lab.prices, inTok, outTok, sysTok, caching],
  );

  useEffect(() => {
    onSummary(
      `RAG over the VNEconomics AI Skills library (${SKILL_COUNT} skills, ${docs.length} chunks of ${words || 'whole-document'} words). Retriever ${kind}, top-k ${k}. On 12 labelled queries: Recall@${k} ${pct(ev.recall)}, MRR ${ev.mrr.toFixed(3)}. Recall@${k} matrix (rows chunk size whole/160/80/40; cols keyword, TF-IDF, BM25): ${matrix.map((r) => r.vals.map((v) => pct(v, 0)).join('/')).join('; ')}. Prompt ≈ ${inTok} input tokens (system ${sysTok}, ${k}×${Math.round(chunkTok)} chunk tokens), ${outTok} output tokens, caching ${caching}. Cheapest per 1,000 queries: ${priced
        .slice(0, 3)
        .map((x) => `${x.p.name} $${x.cost.toFixed(2)}`)
        .join('; ')}; most expensive: ${priced[priced.length - 1]?.p.name} $${priced[priced.length - 1]?.cost.toFixed(2)}.`,
    );
  }, [docs.length, words, kind, k, ev, matrix, inTok, sysTok, chunkTok, outTok, caching, priced, onSummary]);

  const ask = async () => {
    setBusy(true);
    setErr('');
    setAnswer('');
    try {
      const lang = tx({ vi: 'tiếng Việt', en: 'English', zh: '简体中文' });
      const ctx = hits.map((h, i) => `[${i + 1}] ${h.doc.title} (/ai-skills/${h.doc.source}/)\n${h.doc.text}`).join('\n\n');
      const prompt = `Answer the user's question in ${lang}, in under 150 words, using ONLY the numbered context passages below from the VNEconomics AI Skills library. Cite passages like [1]. If the context does not contain the answer, say so plainly.\n\nContext:\n${ctx || '(no passages retrieved)'}\n\nQuestion: ${query}`;
      setAnswer(await callUserAI({ prompt, maxTokens: 600 }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx({ vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI.', en: 'Connect your personal AI key in the AI Lab.', zh: '请在 AI 实验室连接个人 AI 密钥。' }));
    } finally {
      setBusy(false);
    }
  };

  const kindLabel: Record<RetrieverKind, string> = { keyword: tx({ vi: 'Từ khóa thô', en: 'Raw keywords', zh: '原始关键词' }), tfidf: 'TF-IDF', bm25: 'BM25' };
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'RAG = tìm đúng tài liệu trước, rồi mới để AI trả lời', en: 'RAG = find the right documents first, then let the AI answer', zh: 'RAG = 先找到正确文档，再让 AI 回答' })}>
        <p>
          {tx({
            vi: 'Retrieval-Augmented Generation (Lewis và cộng sự, 2020) ghép một bộ máy tìm kiếm với mô hình ngôn ngữ: chia tài liệu thành đoạn, tìm k đoạn liên quan nhất tới câu hỏi, đưa vào câu lệnh. Chất lượng câu trả lời bị chặn trên bởi chất lượng truy hồi, nên bài này chấm truy hồi bằng 12 câu hỏi có đáp án trên kho AI Skills thật của VNEconomics, rồi tính chi phí vận hành.',
            en: 'Retrieval-Augmented Generation (Lewis et al., 2020) pairs a search engine with a language model: split documents into chunks, retrieve the k chunks most relevant to the question and put them in the prompt. Answer quality is capped by retrieval quality, so this lesson scores retrieval on 12 answered questions over the real VNEconomics AI Skills library, then prices the operation.',
            zh: '检索增强生成（Lewis 等，2020）把搜索引擎与大模型结合：把文档切块，检索与问题最相关的 k 块放入提示词。回答质量受检索质量上限约束，因此本课用 12 道带答案的问题在真实的 VNEconomics AI Skills 库上评测检索，再计算运营成本。',
          })}
        </p>
        <Formula>{'BM25(q,d) = Σ IDF(t) · f(t,d)·(k₁+1) / (f(t,d) + k₁·(1 − b + b·|d|/avgdl))     Recall@k = P(đúng ∈ top-k)     MRR = mean(1/rank)'}</Formula>
      </Explain>

      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-4">
        <Panel title={<><Search className="w-4 h-4" /> {tx({ vi: 'Bộ máy truy hồi', en: 'Retriever', zh: '检索器' })}</>}>
          <Seg<RetrieverKind> value={kind} onChange={setKind} options={(['keyword', 'tfidf', 'bm25'] as RetrieverKind[]).map((x) => ({ id: x, label: kindLabel[x] }))} />
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Kích thước đoạn (chunk)', en: 'Chunk size', zh: '分块大小' })}</div>
            <Seg<number> value={words} onChange={setWords} options={[0, 160, 80, 40].map((w) => ({ id: w, label: w ? `${w} ${tx({ vi: 'từ', en: 'words', zh: '词' })}` : tx({ vi: 'Cả tài liệu', en: 'Whole doc', zh: '整篇' }) }))} />
          </div>
          <Slider label="top-k" value={k} min={1} max={10} onChange={setK} />
          <div className="grid grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Số đoạn', en: 'Chunks', zh: '分块数' })} value={docs.length} />
            <Stat label={`Recall@${k}`} value={pct(ev.recall, 0)} tone={ev.recall >= 0.8 ? 'good' : ev.recall < 0.5 ? 'bad' : 'default'} />
            <Stat label="MRR" value={num(ev.mrr)} />
          </div>
          <table className="w-full text-[11px] tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1">{`Recall@${k}`}</th>
                {(['keyword', 'tfidf', 'bm25'] as RetrieverKind[]).map((x) => (
                  <th key={x}>{kindLabel[x]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((r) => (
                <tr key={r.w} className={`border-b border-paper-100 dark:border-ink-900 ${r.w === words ? 'font-bold' : ''}`}>
                  <td className="py-1">{r.w ? `${r.w} ${tx({ vi: 'từ', en: 'words', zh: '词' })}` : tx({ vi: 'Cả tài liệu', en: 'Whole doc', zh: '整篇' })}</td>
                  {r.vals.map((v, i) => (
                    <td key={i}>{pct(v, 0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[10px] text-ink-500">
            {tx({
              vi: 'Câu hỏi được viết như người dùng thật, khác từ ngữ trong tài liệu ("chiết khấu dòng tiền" thay vì "DCF"). Truy hồi theo từ khóa trượt những câu đó; hệ thống thật thường kết hợp BM25 với tìm kiếm ngữ nghĩa bằng embedding (hybrid search) và xếp hạng lại (reranker).',
              en: 'Questions are phrased like real users, not like the documents ("discounted cash flow" instead of "DCF"). Keyword retrieval misses those; production systems combine BM25 with embedding-based semantic search (hybrid search) and a reranker.',
              zh: '问题像真实用户那样表述，与文档用词不同（如用“现金流折现”而非“DCF”）。关键词检索会漏掉这些；生产系统通常把 BM25 与基于向量嵌入的语义检索结合（混合检索），再加重排序。',
            })}
          </p>
        </Panel>
        <Panel title={tx({ vi: '12 câu hỏi chấm điểm', en: '12 scoring questions', zh: '12 道评测题' })}>
          <ol className="space-y-1 text-[11px]">
            {RAG_EVAL_QUERIES.map((q, i) => {
              const r = ev.ranks[i];
              const ok = r !== null && r <= k;
              return (
                <li key={i} className="flex gap-2 items-start">
                  <span className={`shrink-0 w-12 text-center rounded px-1 font-bold tabular-nums ${ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                    {r === null ? '—' : `#${r}`}
                  </span>
                  <button type="button" className="text-left hover:text-[#146EBE]" onClick={() => setQuery(q.q)}>
                    {q.q}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Số là thứ hạng của tài liệu đúng; bấm một câu để thử. Kho tài liệu viết bằng tiếng Việt.', en: 'Numbers are the rank of the correct document; click a question to try it. The corpus is in Vietnamese.', zh: '数字是正确文档的排名；点击问题即可试用。语料为越南语。' })}</p>
        </Panel>
      </div>

      <SectionCard title={tx({ vi: 'Hỏi thử: truy hồi rồi trả lời bằng AI của bạn', en: 'Try it: retrieve, then answer with your AI', zh: '试一试：先检索，再用你的 AI 回答' })} icon={<Bot className="w-5 h-5 text-violet-600" />}>
        <div className="flex flex-wrap gap-2">
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="flex-1 min-w-[14rem] rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm" aria-label={tx({ vi: 'Câu hỏi', en: 'Question', zh: '问题' })} />
          <button type="button" onClick={ask} disabled={busy || !query.trim()} className={btnPrimary}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} {tx({ vi: 'Trả lời bằng AI (BYOK)', en: 'Answer with AI (BYOK)', zh: '用 AI 回答（BYOK）' })}
          </button>
        </div>
        <div className="space-y-2">
          {hits.length === 0 && <p className="text-xs text-ink-500">{tx({ vi: 'Không tìm thấy đoạn nào khớp.', en: 'No matching chunks.', zh: '没有匹配的分块。' })}</p>}
          {hits.map((h, i) => (
            <div key={h.doc.id} className="rounded-lg border border-paper-200 dark:border-ink-800 p-2.5 text-xs space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">[{i + 1}]</span>
                <Link to={`/ai-skills/${h.doc.source}/`} className="font-bold text-[#146EBE] hover:underline">
                  {h.doc.title}
                </Link>
                <span className="ml-auto tabular-nums text-ink-500">
                  {tx({ vi: 'điểm', en: 'score', zh: '得分' })} {num(h.score, 2)}
                </span>
              </div>
              <p className="text-ink-600 dark:text-ink-400 line-clamp-3">{h.doc.text}</p>
            </div>
          ))}
        </div>
        {err && (
          <p className="text-xs text-amber-800 dark:text-amber-300">
            {err}{' '}
            <Link to="/ai-lab/" className="underline font-bold">
              {tx({ vi: 'Mở Trợ lý AI', en: 'Open AI Lab', zh: '打开 AI 实验室' })}
            </Link>
          </p>
        )}
        {answer && <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900 p-3 text-sm whitespace-pre-wrap">{answer}</div>}
      </SectionCard>

      <SectionCard
        title={<><Coins className="w-5 h-5 text-amber-500" /> {tx({ vi: 'Chi phí cho 1.000 câu hỏi', en: 'Cost per 1,000 questions', zh: '每 1,000 次提问的成本' })}</>}
        right={<LiveBadge live={lab.pricesLive} label={lab.pricesLive ? tx({ vi: `Giá thật OpenRouter · ${lab.prices.length} mô hình`, en: `Live OpenRouter prices · ${lab.prices.length} models`, zh: `OpenRouter 实时价格 · ${lab.prices.length} 个模型` }) : tx({ vi: 'Bảng giá tham khảo', en: 'Reference prices', zh: '参考价格' })} />}
      >
        <div className="grid sm:grid-cols-3 gap-2 items-end">
          <Slider label={tx({ vi: 'Token hướng dẫn hệ thống (cố định)', en: 'System prompt tokens (fixed)', zh: '系统提示 token（固定）' })} value={sysTok} min={100} max={6000} step={100} onChange={setSysTok} />
          <Slider label={tx({ vi: 'Token câu trả lời', en: 'Answer tokens', zh: '回答 token' })} value={outTok} min={50} max={2000} step={50} onChange={setOutTok} />
          <Toggle checked={caching} onChange={setCaching} label={tx({ vi: 'Bật bộ nhớ đệm câu lệnh', en: 'Prompt caching on', zh: '开启提示词缓存' })} />
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-400">
          {tx({ vi: 'Mỗi câu hỏi ≈', en: 'Each question ≈', zh: '每次提问 ≈' })} <strong className="tabular-nums">{fmtNum(inTok, 0)}</strong> {tx({ vi: 'token vào', en: 'input tokens', zh: '输入 token' })} ({fmtNum(sysTok, 0)} + {fmtNum(qTok, 0)} + {k} × {fmtNum(chunkTok, 0)}) + <strong className="tabular-nums">{fmtNum(outTok, 0)}</strong> {tx({ vi: 'token ra. Tiếng Việt có dấu tốn token gấp 2–3 lần tiếng Anh cùng độ dài.', en: 'output tokens. Accented Vietnamese uses 2–3× the tokens of English of the same length.', zh: '输出 token。带声调的越南语所需 token 约为同长度英文的 2–3 倍。' })}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1 pr-2">{tx({ vi: 'Mô hình', en: 'Model', zh: '模型' })}</th>
                <th className="pr-2">{tx({ vi: 'Vào $/1M', en: 'In $/1M', zh: '输入 $/1M' })}</th>
                <th className="pr-2">{tx({ vi: 'Ra $/1M', en: 'Out $/1M', zh: '输出 $/1M' })}</th>
                <th className="pr-2">{tx({ vi: 'Đệm $/1M', en: 'Cache $/1M', zh: '缓存 $/1M' })}</th>
                <th className="pr-2">{tx({ vi: 'Ngữ cảnh', en: 'Context', zh: '上下文' })}</th>
                <th>{tx({ vi: '$ / 1.000 câu', en: '$ / 1,000 q', zh: '$ / 1,000 次' })}</th>
              </tr>
            </thead>
            <tbody>
              {priced.slice(0, 18).map(({ p, cost, noCache }) => (
                <tr key={p.id} className="border-b border-paper-100 dark:border-ink-900">
                  <td className="py-1 pr-2 font-semibold max-w-[14rem] truncate" title={p.id}>
                    {p.name}
                  </td>
                  <td className="pr-2">{num(p.inUsd, 3)}</td>
                  <td className="pr-2">{num(p.outUsd, 3)}</td>
                  <td className="pr-2">{p.cacheUsd ? num(p.cacheUsd, 3) : '—'}</td>
                  <td className="pr-2">{p.context ? `${fmtNum(p.context / 1000, 0)}k` : '—'}</td>
                  <td className="font-bold">
                    ${num(cost, 2)}
                    {caching && noCache > cost * 1.01 ? <span className="ml-1 font-normal text-emerald-600">−{pct(1 - cost / noCache, 0)}</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TryIt>
          {tx({
            vi: 'Đổi chunk từ 80 từ sang "Cả tài liệu" với top-k 5: recall có thể nhích lên nhưng số token vào tăng vọt. Rồi tắt bộ nhớ đệm để thấy phần hướng dẫn hệ thống cố định chiếm bao nhiêu tiền.',
            en: 'Switch chunks from 80 words to "Whole doc" with top-k 5: recall may tick up but input tokens soar. Then turn caching off to see how much the fixed system prompt costs.',
            zh: '把分块从 80 词改为“整篇”并设 top-k 为 5：召回率可能略升，但输入 token 激增。再关闭缓存，看看固定系统提示占多少钱。',
          })}
        </TryIt>
      </SectionCard>
      <TriQuiz items={AI_QUIZZES.rag} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7: MLOps ─────────────── */

export const MlopsLesson: React.FC<LessonProps> = ({ lab, split, done, onPass, onSummary }) => {
  const [key, setKey] = useState<SeriesKey>('btc');
  const [inflation, setInflation] = useState(30);
  const [term, setTerm] = useState(6);
  const [younger, setYounger] = useState(5);
  const [concept, setConcept] = useState(20);
  const [copied, setCopied] = useState(false);
  const s = useSeries(lab, key);

  const drift = useMemo(() => {
    const ds = buildTsDataset(s.close, s.dates, false);
    const ref = ds.X.slice(0, 250);
    const rows: { i: number; date: string; vol: number; ret: number }[] = [];
    for (let a = 250, q = 0; a + 63 <= ds.X.length; a += 63, q++) {
      const cur = ds.X.slice(a, a + 63);
      rows.push({ i: q, date: ds.dates[a], vol: psi(ref.map((r) => r[3]), cur.map((r) => r[3])).value, ret: psi(ref.map((r) => r[1]), cur.map((r) => r[1])).value });
    }
    const n = ds.X.length;
    const policies = [
      { id: 'static', wf: walkForward(ds, 0.4, n, 0.01) },
      { id: 'expand', wf: walkForward(ds, 0.4, 63, 0.01) },
      { id: 'slide', wf: walkForward(ds, 0.4, 63, 0.01, 250) },
    ].map(({ id, wf }) => {
      const y = ds.y.slice(wf.start);
      const quarters: [number, number][] = [];
      for (let a = 0, q = 0; a + 63 <= y.length; a += 63, q++) quarters.push([q, confusion(wf.probs.slice(a, a + 63), y.slice(a, a + 63), 0.5).accuracy]);
      return { id, acc: confusion(wf.probs, y, 0.5).accuracy, quarters, start: wf.start };
    });
    return { rows, policies, dates: ds.dates };
  }, [s]);

  const credit = useMemo(() => {
    const trX = pick(lab.credit.X, split.train);
    const trY = pick(lab.credit.y, split.train);
    const teX = pick(lab.credit.X, split.test);
    const teY = pick(lab.credit.y, split.test);
    const model = fitLogistic(trX, trY, 0.01);
    const pTr = predictLogistic(model, trX);
    const pTe = predictLogistic(model, teX);
    const thr = bestThreshold(pTr, trY, GERMAN_COST.fn, GERMAN_COST.fp).thr;
    const rng = mulberry32(99);
    const shX = teX.map((r) => {
      const x = r.slice();
      x[0] = Math.min(72, x[0] + term);
      x[1] = x[1] * (1 + inflation / 100);
      x[3] = Math.max(19, x[3] - younger);
      return x;
    });
    const shY = teY.map((v, i) => (v === 0 && teX[i][6] === 1 && rng() < concept / 100 ? 1 : v));
    const pSh = predictLogistic(model, shX);
    const featPsi = trX[0].map((_, j) => psi(trX.map((r) => r[j]), shX.map((r) => r[j])).value);
    const before = confusion(pTe, teY, thr);
    const after = confusion(pSh, shY, thr);
    return {
      thr,
      aucBefore: roc(pTe, teY).auc,
      aucAfter: roc(pSh, shY).auc,
      scorePsi: psi(pTr, pSh).value,
      featPsi,
      badBefore: mean(teY),
      badAfter: mean(shY),
      approveBefore: (before.tn + before.fn) / teY.length,
      approveAfter: (after.tn + after.fn) / shY.length,
      costBefore: totalCost(before, GERMAN_COST.fn, GERMAN_COST.fp) / teY.length,
      costAfter: totalCost(after, GERMAN_COST.fn, GERMAN_COST.fp) / shY.length,
      n: trX.length,
    };
  }, [lab.credit, split, inflation, term, younger, concept]);

  const latest = drift.rows[drift.rows.length - 1];
  const driftQ = drift.rows.filter((r) => r.vol >= 0.25).length;
  const polLabel: Record<string, string> = {
    static: tx({ vi: 'Huấn luyện 1 lần', en: 'Train once', zh: '只训练一次' }),
    expand: tx({ vi: 'Mỗi quý · toàn bộ', en: 'Quarterly · all data', zh: '每季 · 全部' }),
    slide: tx({ vi: 'Mỗi quý · 250 phiên', en: 'Quarterly · 250 days', zh: '每季 · 250 天' }),
  };
  const polColor: Record<string, string> = { static: '#94A3B8', expand: '#146EBE', slide: '#F59E0B' };
  const psiRows = credit.featPsi.map((v, j) => ({ label: featureName(j), value: v, color: psiLevel(v) === 'drift' ? '#DC2626' : psiLevel(v) === 'watch' ? '#F59E0B' : '#10B981' })).sort((a, b) => b.value - a.value);

  const card = `MODEL CARD — Credit default scorecard (VNEconomics AI & Data Lab, educational)
Data: ${lab.credit.real ? 'UCI Statlog German Credit, 1,000 applications, 30% default (CC BY 4.0)' : 'Synthetic data shaped like German Credit'}; 70/30 stratified split; ${credit.n} training rows.
Model: L2-regularised logistic regression (Newton–IRLS), 13 features; sex/marital status and foreign-worker status excluded.
Performance (test): AUC ${credit.aucBefore.toFixed(3)}; cost-optimal cut-off ${credit.thr.toFixed(2)} under FN:FP = ${GERMAN_COST.fn}:${GERMAN_COST.fp}; expected cost ${credit.costBefore.toFixed(3)} per application.
Intended use: teaching credit scoring. Not for real lending decisions.
Limitations: 1970s German data; small sample; proxies for protected attributes may remain; probabilities not recalibrated for today's population.
Monitoring: monthly PSI on inputs and scores (alert 0.10, act 0.25); quarterly AUC and approval-rate review once labels mature; retrain only with evidence of drift.
Current stress scenario: score PSI ${credit.scorePsi.toFixed(3)}, AUC ${credit.aucAfter.toFixed(3)}, approval rate ${pct(credit.approveBefore)} → ${pct(credit.approveAfter)}.`;

  useEffect(() => {
    onSummary(
      `MLOps. Market drift on ${tx(SERIES_META[key].name)} (${s.real ? 'real' : 'simulated'}): PSI of 20-day volatility vs the first 250 days, latest quarter ${latest ? latest.vol.toFixed(3) : 'n/a'}, ${driftQ} of ${drift.rows.length} quarters above 0.25. Retraining policies (next-day direction accuracy): ${drift.policies.map((p) => `${p.id} ${pct(p.acc)}`).join('; ')}. Credit stress scenario (amount +${inflation}%, term +${term} months, applicants ${younger} years younger, ${concept}% of good no-account customers turn bad): score PSI ${credit.scorePsi.toFixed(3)}, AUC ${credit.aucBefore.toFixed(3)} → ${credit.aucAfter.toFixed(3)}, approval rate ${pct(credit.approveBefore)} → ${pct(credit.approveAfter)}, bad rate ${pct(credit.badBefore)} → ${pct(credit.badAfter)}, cost per application ${credit.costBefore.toFixed(3)} → ${credit.costAfter.toFixed(3)}. Top drifting features: ${psiRows
        .slice(0, 3)
        .map((r) => `${r.label} ${r.value.toFixed(2)}`)
        .join('; ')}.`,
    );
  }, [key, s.real, latest, driftQ, drift, credit, inflation, term, younger, concept, psiRows, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Mô hình không hỏng vì code, mà vì thế giới thay đổi', en: 'Models break not because of code but because the world changes', zh: '模型失效不是因为代码，而是因为世界在变' })}>
        <p>
          {tx({
            vi: 'Sau khi triển khai, dữ liệu đầu vào trôi dần (khách hàng, giá cả, hành vi thay đổi) và quan hệ giữa đầu vào với kết quả cũng có thể đổi. MLOps là bộ quy trình giám sát và bảo trì: đo PSI hằng tháng, theo dõi tỷ lệ duyệt và AUC khi nhãn thật về, quy định khi nào tái huấn luyện, và ghi lại tất cả trong "thẻ mô hình" (Mitchell và cộng sự, 2019).',
            en: 'After deployment the inputs drift (customers, prices and behaviour change) and the input–outcome relationship may shift too. MLOps is the monitoring and maintenance discipline: monthly PSI, approval-rate and AUC tracking once real labels arrive, rules for when to retrain, all recorded in a model card (Mitchell et al., 2019).',
            zh: '部署后输入数据会逐渐漂移（客户、价格与行为在变），输入与结果的关系也可能改变。MLOps 就是监控与维护规范：每月测 PSI，真实标签回来后跟踪审批率与 AUC，规定何时再训练，并全部记录在“模型卡”中（Mitchell 等，2019）。',
          })}
        </p>
        <Formula>{'PSI = Σ (cur_i − ref_i) · ln(cur_i / ref_i)    < 0,1 ổn định · 0,1–0,25 theo dõi · > 0,25 trôi mạnh'}</Formula>
      </Explain>

      <SectionCard title={<><Activity className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Trôi dạt trên dữ liệu thị trường thật, theo quý', en: 'Drift on real market data, by quarter', zh: '真实市场数据的季度漂移' })}</>} right={<SeriesPicker value={key} onChange={setKey} live={s.real} />}>
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'PSI biến động quý gần nhất', en: 'Latest-quarter volatility PSI', zh: '最近一季波动率 PSI' })} value={latest ? num(latest.vol) : '—'} tone={latest && latest.vol >= 0.25 ? 'bad' : 'good'} />
          <Stat label={tx({ vi: 'Số quý trôi mạnh', en: 'Quarters in major drift', zh: '严重漂移季度数' })} value={`${driftQ}/${drift.rows.length}`} />
          <Stat label={tx({ vi: 'Mốc tham chiếu', en: 'Reference window', zh: '参考窗口' })} value={tx({ vi: '250 phiên đầu', en: 'First 250 days', zh: '前 250 天' })} hint={drift.dates[0]} />
        </div>
        <LineChart
          series={[
            { points: drift.rows.map((r) => [r.i, Math.min(2, r.vol)]), color: '#DC2626', label: tx({ vi: 'PSI biến động 20 phiên', en: 'PSI of 20-day volatility', zh: '20 日波动率 PSI' }) },
            { points: drift.rows.map((r) => [r.i, Math.min(2, r.ret)]), color: '#146EBE', label: tx({ vi: 'PSI lợi suất 5 phiên', en: 'PSI of 5-day return', zh: '5 日收益率 PSI' }) },
          ]}
          hLines={[
            { y: 0.1, label: '0,1', color: '#F59E0B' },
            { y: 0.25, label: '0,25', color: '#DC2626' },
          ]}
          yMin={0}
          xFmt={(v) => drift.rows[Math.round(v)]?.date.slice(0, 7) ?? ''}
          yFmt={(v) => fmtNum(v, 2)}
          ariaLabel={tx({ vi: 'PSI theo quý', en: 'PSI by quarter', zh: '季度 PSI' })}
        />
        <p className="text-[11px] text-ink-500">{tx({ vi: 'Biến động trôi theo chế độ thị trường (bình lặng, khủng hoảng), còn phân phối lợi suất 5 phiên ổn định hơn. Mô hình dựa nhiều vào biến động sẽ cần theo dõi sát hơn.', en: 'Volatility drifts with market regimes (calm, crisis) while the 5-day return distribution is steadier. A model leaning on volatility needs closer watching.', zh: '波动率随市场状态（平静、危机）漂移，而 5 日收益率分布更稳定。依赖波动率的模型需要更密切的监控。' })}</p>
      </SectionCard>

      <SectionCard title={<><ShieldAlert className="w-5 h-5 text-amber-500" /> {tx({ vi: 'Kịch bản: khách vay thay đổi sau một đợt lạm phát', en: 'Scenario: borrowers change after an inflation wave', zh: '情景：通胀后借款人画像变化' })}</>}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Số tiền vay tăng', en: 'Loan amounts up', zh: '贷款金额上升' })} value={inflation} min={0} max={100} step={5} onChange={setInflation} display={`+${inflation}%`} />
          <Slider label={tx({ vi: 'Kỳ hạn dài thêm', en: 'Longer terms', zh: '期限延长' })} value={term} min={0} max={24} onChange={setTerm} display={`+${term} ${tx({ vi: 'tháng', en: 'mo', zh: '月' })}`} />
          <Slider label={tx({ vi: 'Người vay trẻ hơn', en: 'Younger applicants', zh: '申请人更年轻' })} value={younger} min={0} max={15} onChange={setYounger} display={`−${younger} ${tx({ vi: 'tuổi', en: 'yrs', zh: '岁' })}`} />
          <Slider label={tx({ vi: 'Trôi khái niệm: khách không tài khoản thành xấu', en: 'Concept drift: no-account customers turn bad', zh: '概念漂移：无账户客户变坏' })} value={concept} min={0} max={60} step={5} onChange={setConcept} display={`${concept}%`} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
          <Stat label={tx({ vi: 'PSI điểm số', en: 'Score PSI', zh: '分数 PSI' })} value={num(credit.scorePsi)} tone={credit.scorePsi >= 0.25 ? 'bad' : credit.scorePsi >= 0.1 ? 'default' : 'good'} />
          <Stat label="AUC" value={`${num(credit.aucBefore)} → ${num(credit.aucAfter)}`} tone={credit.aucAfter < credit.aucBefore - 0.02 ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Tỷ lệ duyệt', en: 'Approval rate', zh: '审批通过率' })} value={`${pct(credit.approveBefore, 0)} → ${pct(credit.approveAfter, 0)}`} />
          <Stat label={tx({ vi: 'Tỷ lệ nợ xấu thật', en: 'Actual bad rate', zh: '实际坏账率' })} value={`${pct(credit.badBefore, 0)} → ${pct(credit.badAfter, 0)}`} />
          <Stat label={tx({ vi: 'Chi phí mỗi hồ sơ', en: 'Cost per application', zh: '每份申请成本' })} value={`${num(credit.costBefore, 2)} → ${num(credit.costAfter, 2)}`} tone={credit.costAfter > credit.costBefore * 1.1 ? 'bad' : 'default'} />
        </div>
        <HBars rows={psiRows} fmt={(v) => num(v, 3)} ariaLabel={tx({ vi: 'PSI từng đặc trưng', en: 'PSI per feature', zh: '各特征 PSI' })} />
        <TryIt>
          {tx({
            vi: 'Chỉ bật trôi khái niệm (đưa 3 thanh trên về 0): PSI đầu vào bằng 0, PSI điểm số bằng 0, không có cảnh báo nào, nhưng AUC và chi phí xấu đi. Đó là lý do phải theo dõi cả kết quả thật chứ không chỉ phân phối đầu vào.',
            en: 'Turn on only concept drift (set the first three sliders to 0): input PSI is 0, score PSI is 0, no alarm fires, yet AUC and cost get worse. That is why you must monitor real outcomes, not just input distributions.',
            zh: '只开启概念漂移（前三个滑块归零）：输入 PSI 为 0，分数 PSI 为 0，不会触发任何警报，但 AUC 和成本都变差。这就是为什么必须监控真实结果，而不只是输入分布。',
          })}
        </TryIt>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tx({ vi: 'Chính sách tái huấn luyện (dự báo hướng giá ngày mai)', en: 'Retraining policy (next-day direction)', zh: '再训练策略（预测次日方向）' })}>
          <div className="grid grid-cols-3 gap-2">
            {drift.policies.map((p) => (
              <Stat key={p.id} label={polLabel[p.id]} value={pct(p.acc)} />
            ))}
          </div>
          <LineChart
            series={drift.policies.map((p) => ({ points: p.quarters, color: polColor[p.id], label: polLabel[p.id], dashed: p.id === 'static' }))}
            hLines={[{ y: 0.5, label: '50%', color: '#CBD5E1' }]}
            xFmt={(v) => `Q${Math.round(v) + 1}`}
            yFmt={(v) => pct(v, 0)}
            height={200}
            ariaLabel={tx({ vi: 'Độ chính xác theo quý', en: 'Accuracy by quarter', zh: '季度准确率' })}
          />
          <p className="text-[11px] text-ink-500">{tx({ vi: 'Trên thị trường gần như hiệu quả, tái huấn luyện không tạo ra lợi thế từ hư không; nó chỉ giúp khi quy luật thật sự đổi. Đừng tái huấn luyện chỉ vì lịch, hãy dựa vào bằng chứng giám sát.', en: 'In a nearly efficient market retraining cannot conjure an edge; it helps only when the pattern really changes. Retrain on monitoring evidence, not just the calendar.', zh: '在近乎有效的市场中，再训练无法凭空创造优势，只有在规律真正改变时才有帮助。应依据监控证据而非日历再训练。' })}</p>
        </Panel>
        <Panel
          title={tx({ vi: 'Thẻ mô hình (model card) tự sinh', en: 'Auto-generated model card', zh: '自动生成的模型卡' })}
        >
          <pre className="rounded-lg bg-ink-950 text-paper-100 text-[10.5px] leading-relaxed p-3 whitespace-pre-wrap max-h-72 overflow-auto">{card}</pre>
          <button
            type="button"
            className={btnGhost}
            onClick={() => {
              void navigator.clipboard?.writeText(card).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              });
            }}
          >
            <ClipboardCopy className="w-4 h-4" /> {copied ? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' }) : tx({ vi: 'Chép thẻ mô hình', en: 'Copy model card', zh: '复制模型卡' })}
          </button>
        </Panel>
      </div>
      <TriQuiz items={AI_QUIZZES.mlops} onPass={onPass} done={done} />
    </div>
  );
};
