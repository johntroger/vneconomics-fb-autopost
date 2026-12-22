/** Bài 1–2: Khoảng trống nghiên cứu (quét Crossref thật) · Cỡ mẫu và lực thống kê. */
import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, FlaskConical, Loader2, Search, Target, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { buildAcademicDatabaseQueries, COUNCIL_TIERS, evaluateResearchGap, RESEARCH_TOPIC_PRESETS, type CouncilTierId, type ResearchGapType } from '../academicCouncilService.ts';
import { AC_QUIZZES } from './acContent.ts';
import { GAP_WARN_ZH, TIER_ZH, TOPIC_ZH } from './acZh.ts';
import { inverseSqrtN, minSampleForPower, monteCarloPower, regressionPower } from './acModels.ts';
import { fetchLandscape, type Landscape } from './crossref.ts';
import { btnPrimary, CopyButton, Explain, fmtNum, Formula, HBars, inputCls, LineChart, LiveBadge, Note, num, Panel, pct, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, type LessonProps } from './acUi.tsx';

const parseTerms = (s: string) =>
  s
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);

const GAP_TYPES: { id: ResearchGapType; vi: string; en: string; zh: string }[] = [
  { id: 'theoretical', vi: 'Lý thuyết: cơ chế chưa được kiểm định', en: 'Theoretical: untested mechanism', zh: '理论：机制尚未检验' },
  { id: 'empirical_conflicting', vi: 'Thực nghiệm: kết quả trước mâu thuẫn', en: 'Empirical: conflicting findings', zh: '实证：以往结论矛盾' },
  { id: 'contextual_rigorous', vi: 'Bối cảnh có lý do: thể chế, văn hóa làm đổi quan hệ', en: 'Contextual with a reason: institutions or culture change the relationship', zh: '有理由的情境：制度或文化改变关系' },
  { id: 'methodological', vi: 'Phương pháp: thiết kế trước chưa định danh được', en: 'Methodological: earlier designs could not identify it', zh: '方法：以往设计无法识别' },
  { id: 'context_only_amateur', vi: 'Chỉ bối cảnh: "chưa ai làm ở Việt Nam"', en: 'Context only: "nobody did it in Vietnam"', zh: '仅情境："越南还没人做过"' },
];

export const GapLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [topicId, setTopicId] = useState(RESEARCH_TOPIC_PRESETS[0].id);
  const [kw, setKw] = useState('artificial intelligence, trust, banking');
  const [fromYear, setFromYear] = useState(2018);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [land, setLand] = useState<{ terms: string[]; world: Landscape; vn: Landscape } | null>(null);

  const [tierId, setTierId] = useState<CouncilTierId>('institutional_grant');
  const tier = COUNCIL_TIERS.find((t) => t.id === tierId) ?? COUNCIL_TIERS[0];
  const [gapType, setGapType] = useState<ResearchGapType>('context_only_amateur');
  const [soWhat, setSoWhat] = useState(6);
  const [overlap, setOverlap] = useState(20);
  const [sources, setSources] = useState(6);
  const [mediator, setMediator] = useState(false);
  const [chain, setChain] = useState(true);
  const gap = useMemo(
    () => evaluateResearchGap({ tier, gapType, soWhatScore: soWhat, jargonOverlapPct: overlap, hasMediatorOrModerator: mediator, hasAlignmentChain: chain, verifiedPrimarySourcesCount: sources }),
    [tier, gapType, soWhat, overlap, mediator, chain, sources],
  );
  const queries = useMemo(() => buildAcademicDatabaseQueries(kw, fromYear), [kw, fromYear]);

  const scan = async () => {
    const terms = parseTerms(kw);
    if (!terms.length) {
      setErr(tx({ vi: 'Hãy nhập ít nhất một từ khóa tiếng Anh.', en: 'Enter at least one English keyword.', zh: '请至少输入一个英文关键词。' }));
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const [world, vn] = await Promise.all([fetchLandscape(terms, fromYear), fetchLandscape(terms, fromYear, 'Vietnam')]);
      setLand({ terms, world, vn });
    } catch {
      setLand(null);
      setErr(tx({ vi: 'Chưa gọi được Crossref (mạng chậm hoặc vượt giới hạn). Thử lại sau vài giây.', en: 'Crossref could not be reached (slow network or rate limit). Try again in a few seconds.', zh: '无法连接 Crossref（网络缓慢或超出限额）。请几秒后重试。' }));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    onSummary(
      `Topic keywords: ${kw}; from ${fromYear}. ${land ? `Crossref title scan: ${land.world.works.length} papers match all keywords, ${land.vn.works.length} of them (separate search) mention Vietnam. Top journals: ${land.world.journals.slice(0, 4).map((j) => `${j.name} (${j.n})`).join('; ')}.` : 'No Crossref scan run yet.'} Gap type: ${gapType}; tier: ${tier.titleEn}; teaching-rule scores: novelty ${gap.noveltyScore}, theory ${gap.theoreticalFitScore}, alignment ${gap.alignmentScore}, desk-reject risk score ${gap.deskRejectRiskPct}/100.`,
    );
  }, [kw, fromYear, land, gapType, tier, gap, onSummary]);

  const verdictTone = gap.verdict === 'strong_pass' ? 'good' : gap.verdict === 'major_revision' ? 'warn' : 'bad';
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Khoảng trống là một lập luận, không phải một chỗ trống', en: 'A gap is an argument, not an empty space', zh: '研究空白是论证，而不是空地' })}>
        <p>
          {tx({
            vi: '"Chưa có nghiên cứu nào ở Việt Nam" là câu mở đầu quen thuộc nhất trong khóa luận và cũng dễ bị bác nhất, vì hai lẽ: thường không đúng, và kể cả đúng thì chưa cho biết bài của bạn thêm được hiểu biết gì. Bước đầu tiên là tìm xem ai đã làm. Bước thứ hai là chỉ ra điều họ chưa giải thích được.',
            en: '"No study has been done in Vietnam" is the most common opening in student theses and the easiest to reject, for two reasons: it is often untrue, and even when true it does not say what your paper adds. First find out who has done it. Then show what they could not explain.',
            zh: '"越南尚无相关研究"是学位论文最常见的开头，也最容易被驳回，原因有二：往往不属实；即使属实，也没说明你的论文增加了什么认识。第一步是找出谁做过，第二步是指出他们未能解释的部分。',
          })}
        </p>
      </Explain>

      <SectionCard title={tx({ vi: 'Quét bài báo thật trên Crossref', en: 'Scan real papers on Crossref', zh: '在 Crossref 上扫描真实论文' })} icon={<Search className="w-5 h-5 text-[#0F766E]" />} right={<LiveBadge live={Boolean(land)} label={land ? tx({ vi: 'Dữ liệu Crossref trực tiếp', en: 'Live Crossref data', zh: 'Crossref 实时数据' }) : tx({ vi: 'Chưa quét', en: 'Not scanned yet', zh: '尚未扫描' })} />}>
        <div className="flex flex-wrap gap-1.5">
          {RESEARCH_TOPIC_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setTopicId(p.id);
                setKw(SCAN_KEYWORDS[p.id]);
              }}
              aria-pressed={topicId === p.id}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${topicId === p.id ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'border-paper-300 dark:border-ink-700 hover:border-[#0F766E]'}`}
            >
              {tx({ vi: p.titleVi, en: p.titleEn, zh: TOPIC_ZH[p.id] })}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-[1fr_9rem_auto] gap-2 items-end">
          <label className="block space-y-1 text-xs font-semibold">
            <span>{tx({ vi: 'Từ khóa tiếng Anh, cách nhau bằng dấu phẩy (tối đa 4)', en: 'English keywords, separated by commas (up to 4)', zh: '英文关键词，用逗号分隔（最多 4 个）' })}</span>
            <input value={kw} onChange={(e) => setKw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !busy && scan()} className={inputCls} />
          </label>
          <label className="block space-y-1 text-xs font-semibold">
            <span>{tx({ vi: 'Từ năm', en: 'From year', zh: '起始年份' })}</span>
            <input type="number" min={1990} max={new Date().getFullYear()} value={fromYear} onChange={(e) => setFromYear(Math.max(1990, Number(e.target.value) || 2018))} className={inputCls} />
          </label>
          <button type="button" onClick={scan} disabled={busy} className={`${btnPrimary} py-2.5 px-4`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} {tx({ vi: 'Quét', en: 'Scan', zh: '扫描' })}
          </button>
        </div>
        {err && <Note tone="warn">{err}</Note>}
        {land && (
          <div className="space-y-4" aria-live="polite">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'Bài có đủ từ khóa trong tiêu đề', en: 'Papers with every keyword in the title', zh: '标题含全部关键词的论文' })} value={fmtNum(land.world.works.length, 0)} hint={tx({ vi: `trong ${land.world.scanned} bài khớp nhất`, en: `out of the ${land.world.scanned} best matches`, zh: `在最匹配的 ${land.world.scanned} 篇中` })} />
              <Stat label={tx({ vi: 'Trong đó có "Vietnam"', en: 'With "Vietnam" in the title', zh: '标题含"Vietnam"' })} value={fmtNum(land.vn.works.length, 0)} tone={land.vn.works.length ? 'bad' : 'default'} />
              <Stat label={tx({ vi: 'Tạp chí đăng nhiều nhất', en: 'Most frequent journal', zh: '发表最多的期刊' })} value={<span className="text-sm">{land.world.journals[0]?.name ?? '—'}</span>} hint={land.world.journals[0] ? `${land.world.journals[0].n} ${tx({ vi: 'bài', en: 'papers', zh: '篇' })}` : undefined} />
              <Stat label={tx({ vi: 'Trích dẫn cao nhất', en: 'Most cited', zh: '最高被引' })} value={fmtNum(land.world.works[0]?.cited ?? 0, 0)} hint={land.world.works[0]?.year ? String(land.world.works[0].year) : undefined} />
            </div>
            <Note tone={land.vn.works.length ? 'bad' : 'info'}>
              {land.vn.works.length
                ? tx({ vi: `Câu "chưa ai nghiên cứu ở Việt Nam" không đứng được: đã có ít nhất ${land.vn.works.length} bài mang tên Việt Nam trong tiêu đề với đúng các từ khóa này. Hãy đọc chúng và nói rõ bạn khác ở đâu.`, en: `"Nobody has studied this in Vietnam" does not hold: at least ${land.vn.works.length} papers name Vietnam in the title with these exact keywords. Read them and say how yours differs.`, zh: `"越南还没人研究过"站不住脚：至少已有 ${land.vn.works.length} 篇论文标题含 Vietnam 且包含这些关键词。请阅读它们并说明你的不同之处。` })
                : tx({ vi: 'Chưa thấy bài nào có Vietnam trong tiêu đề với đúng các từ khóa này. Đó chưa phải bằng chứng là chưa ai làm: hãy thử từ đồng nghĩa, bớt từ khóa và tìm ở Scopus, Web of Science, tạp chí trong nước.', en: 'No paper has Vietnam in the title with these exact keywords. That is not proof nobody did it: try synonyms, fewer keywords, and search Scopus, Web of Science and local journals.', zh: '未发现标题含 Vietnam 且包含这些关键词的论文。但这并不能证明没人做过：请尝试同义词、减少关键词，并检索 Scopus、Web of Science 与国内期刊。' })}
            </Note>
            {land.world.works.length > 0 && (
              <div className="grid lg:grid-cols-2 gap-4">
                <Panel title={tx({ vi: 'Số bài theo năm', en: 'Papers by year', zh: '按年份统计' })}>
                  <HBars rows={land.world.byYear.map((y) => ({ label: String(y.year), value: y.n, color: '#0F766E' }))} fmt={(v) => fmtNum(v, 0)} ariaLabel={tx({ vi: 'Số bài theo năm', en: 'Papers by year', zh: '按年份统计' })} />
                </Panel>
                <Panel title={tx({ vi: 'Tạp chí hay đăng chủ đề này', en: 'Journals publishing this topic', zh: '常发表该主题的期刊' })}>
                  <HBars rows={land.world.journals.map((j) => ({ label: j.name, value: j.n }))} fmt={(v) => fmtNum(v, 0)} ariaLabel={tx({ vi: 'Tạp chí hay đăng', en: 'Top journals', zh: '主要期刊' })} />
                </Panel>
              </div>
            )}
            <div className="grid lg:grid-cols-2 gap-4">
              {[
                { t: tx({ vi: 'Nên đọc trước: bài được trích nhiều nhất', en: 'Read first: most cited', zh: '优先阅读：被引最多' }), w: land.world.works.slice(0, 6) },
                { t: tx({ vi: 'Bài về Việt Nam', en: 'Papers on Vietnam', zh: '关于越南的论文' }), w: land.vn.works.slice(0, 6) },
              ].map((b) =>
                b.w.length ? (
                  <Panel key={b.t} title={b.t}>
                    <ul className="space-y-2.5">
                      {b.w.map((w) => (
                        <li key={w.doi} className="text-sm leading-snug">
                          <a href={`https://doi.org/${w.doi}`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-[#0F766E]">
                            {w.title} <ExternalLink className="inline w-3 h-3" />
                          </a>
                          <span className="block text-xs text-ink-500">
                            {[w.authors, w.year, w.journal].filter(Boolean).join(' · ')} · {fmtNum(w.cited, 0)} {tx({ vi: 'trích dẫn', en: 'citations', zh: '次引用' })}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                ) : null,
              )}
            </div>
          </div>
        )}
        <div className="grid lg:grid-cols-2 gap-3">
          {[
            ['Scopus', queries.scopusQuery],
            ['Web of Science', queries.wosQuery],
          ].map(([n, q]) => (
            <div key={n} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                {tx({ vi: `Câu truy vấn ${n}`, en: `${n} query`, zh: `${n} 检索式` })} <CopyButton text={q} />
              </div>
              <code className="block rounded-lg bg-ink-950 text-sky-200 font-mono text-[11px] px-3 py-2 break-words whitespace-pre-wrap">{q}</code>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Chấm khoảng trống theo cấp hội đồng', en: 'Grade the gap at your council level', zh: '按评审级别为研究空白打分' })} icon={<Target className="w-5 h-5 text-[#0F766E]" />} right={<span className="text-[11px] text-ink-500">{tx({ vi: 'Quy tắc sư phạm của VNEconomics', en: 'VNEconomics teaching rules', zh: 'VNEconomics 教学规则' })}</span>}>
        <Seg options={COUNCIL_TIERS.map((t) => ({ id: t.id, label: tx({ vi: t.titleVi, en: t.titleEn, zh: TIER_ZH[t.id] }) }))} value={tierId} onChange={setTierId} />
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold space-y-1">
              <span>{tx({ vi: 'Loại khoảng trống', en: 'Type of gap', zh: '空白类型' })}</span>
              <select value={gapType} onChange={(e) => setGapType(e.target.value as ResearchGapType)} className={inputCls}>
                {GAP_TYPES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {tx(g)}
                  </option>
                ))}
              </select>
            </label>
            <Slider label={tx({ vi: 'Trả lời câu "thì sao?" thuyết phục tới đâu', en: 'How well you answer "so what?"', zh: '对"那又怎样？"的回答有多有力' })} value={soWhat} min={1} max={10} onChange={setSoWhat} display={`${soWhat}/10`} />
            <Slider label={tx({ vi: 'Khái niệm trùng với thang đo đã có', en: 'Overlap with existing constructs', zh: '与已有构念的重叠' })} value={overlap} min={0} max={80} onChange={setOverlap} display={`${overlap}%`} />
            <Slider label={tx({ vi: 'Nguồn gốc đã đọc trọn', en: 'Primary sources read in full', zh: '完整阅读的一手文献' })} value={sources} min={0} max={15} onChange={setSources} />
            <Toggle checked={mediator} onChange={setMediator} label={tx({ vi: 'Có biến trung gian hoặc điều tiết giải thích cơ chế', en: 'Has a mediator or moderator explaining the mechanism', zh: '有解释机制的中介或调节变量' })} />
            <Toggle checked={chain} onChange={setChain} label={tx({ vi: 'Vấn đề, câu hỏi, lý thuyết và phương pháp khớp nhau', en: 'Problem, question, theory and method align', zh: '问题、研究问题、理论与方法一致' })} />
          </div>
          <div className="space-y-3">
            <Note tone={verdictTone}>
              <strong>
                {gap.verdict === 'strong_pass'
                  ? tx({ vi: 'Đủ sức qua vòng sàng lọc', en: 'Strong enough for screening', zh: '足以通过初审' })
                  : gap.verdict === 'major_revision'
                    ? tx({ vi: 'Cần viết lại phần đóng góp', en: 'The contribution needs rewriting', zh: '需要重写贡献部分' })
                    : tx({ vi: 'Dễ bị trả bài ngay', en: 'Likely desk-reject', zh: '很可能被直接退稿' })}
              </strong>{' '}
              · {tx({ vi: 'điểm rủi ro', en: 'risk score', zh: '风险分' })} {gap.deskRejectRiskPct}/100
            </Note>
            <HBars
              ariaLabel={tx({ vi: 'Điểm từng mặt', en: 'Scores', zh: '各项得分' })}
              fmt={(v) => fmtNum(v, 0)}
              rows={[
                { label: tx({ vi: 'Tính mới', en: 'Novelty', zh: '新颖性' }), value: gap.noveltyScore, color: '#0F766E' },
                { label: tx({ vi: 'Nền lý thuyết', en: 'Theory', zh: '理论' }), value: gap.theoreticalFitScore, color: '#0F766E' },
                { label: tx({ vi: 'Sự khớp nhau', en: 'Alignment', zh: '一致性' }), value: gap.alignmentScore, color: '#0F766E' },
                { label: tx({ vi: 'Khả thi', en: 'Feasibility', zh: '可行性' }), value: gap.feasibilityScore, color: '#0F766E' },
              ]}
            />
            {gap.warningsVi.map((w, i) => (
              <Note key={i} tone="warn">
                {tx({ vi: w, en: gap.warningsEn[i], zh: GAP_WARN_ZH(gap.warningsEn[i]) })}
              </Note>
            ))}
            <Note tone="info">
              <strong>{tx({ vi: 'Khung câu để viết: ', en: 'Sentence frame: ', zh: '句式模板：' })}</strong>
              {tx({
                vi: '"Các nghiên cứu trước cho thấy [A], nhưng [B] vẫn chưa được giải thích vì [lý do về lý thuyết hoặc phương pháp]. Bài này kiểm định [cơ chế] trong [bối cảnh], nơi [đặc điểm] khiến lý thuyết dự đoán khác đi."',
                en: '"Prior work shows [A], yet [B] remains unexplained because [theoretical or methodological reason]. We test [mechanism] in [context], where [feature] leads theory to predict something different."',
                zh: '"以往研究表明 [A]，但由于 [理论或方法原因]，[B] 仍未得到解释。本文在 [情境] 中检验 [机制]，其中 [特征] 使理论给出不同预测。"',
              })}
            </Note>
          </div>
        </div>
        <TryIt>{tx({ vi: 'Giữ nguyên "chỉ bối cảnh" rồi chuyển từ Khóa luận sang Tạp chí Q1: vì sao cùng một câu lại được chấp nhận ở cấp này và bị trả ở cấp kia?', en: 'Keep "context only" and move from thesis to Q1 journal: why is the same sentence acceptable at one level and rejected at the other?', zh: '保持"仅情境"，从本科论文切换到 Q1 期刊：为什么同一句话在一个级别可接受，在另一个级别被拒？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.gap} onPass={onPass} done={done} />
    </div>
  );
};

const SCAN_KEYWORDS: Record<(typeof RESEARCH_TOPIC_PRESETS)[number]['id'], string> = {
  ai_banking_trust: 'artificial intelligence, trust, banking',
  green_credit_esg: 'ESG, bank, performance',
  cbdc_defi_liquidity: 'central bank digital currency',
  genai_sme_productivity: 'digital transformation, SMEs, performance',
  social_commerce_impulse: 'livestream, purchase intention',
};

/* ─────────────── Bài 2: cỡ mẫu ─────────────── */

export const PowerLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [f2, setF2] = useState(0.05);
  const [k, setK] = useState(5);
  const [n, setN] = useState(120);
  const [target, setTarget] = useState(80);
  const [seed, setSeed] = useState(0);
  const power = regressionPower(n, f2, k);
  const need = useMemo(() => minSampleForPower(f2, k, target / 100), [f2, k, target]);
  const beta = Math.sqrt(f2 / (1 + f2));
  const inv = inverseSqrtN(beta);
  const ten = k * 10;
  const curve = useMemo(() => {
    const hi = Math.max(300, Math.ceil(need * 1.5));
    const pts = (e: number): [number, number][] => Array.from({ length: 41 }, (_, i) => Math.round(20 + ((hi - 20) * i) / 40)).map((x) => [x, regressionPower(x, e, k) * 100]);
    return { cur: pts(f2), small: pts(0.02), med: pts(0.15), hi };
  }, [f2, k, need]);
  const mc = useMemo(() => (seed ? monteCarloPower(n, f2, k, 400, seed * 101) : null), [seed, n, f2, k]);

  useEffect(() => {
    onSummary(`Regression/PLS path power (noncentral F, alpha 5%): f2=${f2}, predictors=${k}, N=${n} -> power ${(power * 100).toFixed(1)}%. Needed N for ${target}%: ${need}. Inverse square root (beta ${beta.toFixed(2)}): ${inv}. 10-times rule: ${ten}. ${mc ? `Monte Carlo 400 studies: ${(mc.power * 100).toFixed(1)}% significant; mean significant estimate ${mc.meanAbsSig.toFixed(3)} vs true ${mc.trueBeta.toFixed(3)}.` : ''}`);
  }, [f2, k, n, power, target, need, beta, inv, ten, mc, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hỏi "cần bao nhiêu phiếu" tức là hỏi "muốn bắt được hiệu ứng nhỏ cỡ nào"', en: '"How many responses?" really means "how small an effect must I detect?"', zh: '"需要多少份问卷"其实是在问"要检测多小的效应"' })}>
        <p>
          {tx({
            vi: 'Quy tắc "10 lần số mũi tên" chỉ nhìn vào hình vẽ mô hình, không nhìn vào độ lớn của hiệu ứng, nên có thể cho cỡ mẫu nhỏ hơn nhu cầu nhiều lần. Phân tích lực thống kê bắt đầu từ hiệu ứng nhỏ nhất bạn thấy đáng quan tâm (f²: 0,02 nhỏ, 0,15 vừa, 0,35 lớn theo Cohen, 1988).',
            en: 'The "10 times the arrows" rule looks only at the diagram, not at the effect size, so it can fall several times short. Power analysis starts from the smallest effect you care about (f²: 0.02 small, 0.15 medium, 0.35 large; Cohen, 1988).',
            zh: '"箭头数的 10 倍"法则只看模型图，不看效应大小，因此可能比所需样本少数倍。功效分析从你关心的最小效应出发（f²：0.02 小、0.15 中、0.35 大；Cohen，1988）。',
          })}
        </p>
        <Formula>{'λ = f² · N      power = 1 − F_nc(F_crit; 1, N − k − 1, λ)\nN_isr = (2.486 / |β_min|)²      β = √(f² / (1 + f²))'}</Formula>
      </Explain>
      <SectionCard title={tx({ vi: 'Máy tính cỡ mẫu', en: 'Sample size calculator', zh: '样本量计算器' })} icon={<Users className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <Seg size="xs" options={[0.02, 0.05, 0.15, 0.35].map((v) => ({ id: v, label: `f² ${num(v, 2)}` }))} value={f2} onChange={setF2} />
            </div>
            <Slider label={tx({ vi: 'Hiệu ứng nhỏ nhất đáng quan tâm (f²)', en: 'Smallest effect of interest (f²)', zh: '最小关注效应（f²）' })} value={f2} min={0.01} max={0.4} step={0.01} onChange={setF2} display={num(f2, 2)} hint={`β ≈ ${num(beta, 2)}`} />
            <Slider label={tx({ vi: 'Số biến độc lập cùng trỏ vào một biến', en: 'Predictors pointing at one outcome', zh: '指向同一因变量的自变量数' })} value={k} min={1} max={12} onChange={setK} />
            <Slider label={tx({ vi: 'Cỡ mẫu bạn có (N)', en: 'Your sample size (N)', zh: '你的样本量（N）' })} value={n} min={30} max={1200} step={10} onChange={setN} display={fmtNum(n, 0)} />
            <Slider label={tx({ vi: 'Lực mong muốn', en: 'Target power', zh: '目标功效' })} value={target} min={70} max={95} step={5} onChange={setTarget} display={`${target}%`} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'Lực với N của bạn', en: 'Power at your N', zh: '你的 N 对应功效' })} value={pct(power, 1)} tone={power >= target / 100 ? 'good' : 'bad'} />
              <Stat label={tx({ vi: 'N cần có (F phi trung tâm)', en: 'Required N (noncentral F)', zh: '所需 N（非中心 F）' })} value={fmtNum(need, 0)} />
              <Stat label={tx({ vi: 'Căn bậc hai nghịch đảo', en: 'Inverse square root', zh: '平方根倒数法' })} value={fmtNum(inv, 0)} hint="Kock & Hadaya (2018)" />
              <Stat label={tx({ vi: 'Quy tắc 10 lần', en: '10-times rule', zh: '10 倍法则' })} value={fmtNum(ten, 0)} tone={ten < need ? 'bad' : 'default'} hint={ten < need ? tx({ vi: `lực chỉ ${pct(regressionPower(ten, f2, k), 0)}`, en: `power only ${pct(regressionPower(ten, f2, k), 0)}`, zh: `功效仅 ${pct(regressionPower(ten, f2, k), 0)}` }) : undefined} />
            </div>
            <LineChart
              ariaLabel={tx({ vi: 'Lực thống kê theo cỡ mẫu', en: 'Power by sample size', zh: '功效随样本量变化' })}
              series={[
                { points: curve.cur, color: '#0F766E', label: tx({ vi: `Hiệu ứng của bạn (f² ${num(f2, 2)})`, en: `Your effect (f² ${num(f2, 2)})`, zh: `你的效应（f² ${num(f2, 2)}）` }), width: 3 },
                { points: curve.small, color: '#D97706', label: tx({ vi: 'Nhỏ (0,02)', en: 'Small (0.02)', zh: '小（0.02）' }), dashed: true },
                { points: curve.med, color: '#146EBE', label: tx({ vi: 'Vừa (0,15)', en: 'Medium (0.15)', zh: '中（0.15）' }), dashed: true },
              ]}
              yMin={0}
              yMax={100}
              xFmt={(v) => fmtNum(v, 0)}
              yFmt={(v) => `${fmtNum(v, 0)}%`}
              hLines={[{ y: target, label: `${target}%` }]}
              dots={n <= curve.hi ? [{ x: n, y: power * 100, color: '#DC2626', label: `N = ${n}` }] : []}
            />
          </div>
        </div>
        <Note tone={power >= target / 100 ? 'good' : 'warn'}>
          {power >= target / 100
            ? tx({ vi: `N = ${n} đủ để bắt hiệu ứng f² = ${num(f2, 2)} với lực ${pct(power, 0)}. Hãy cộng thêm 10–20% cho phiếu hỏng.`, en: `N = ${n} is enough to detect f² = ${num(f2, 2)} with ${pct(power, 0)} power. Add 10–20% for unusable responses.`, zh: `N = ${n} 足以用 ${pct(power, 0)} 的功效检测 f² = ${num(f2, 2)}。请额外增加 10–20% 以应对无效问卷。` })
            : tx({ vi: `N = ${n} chỉ cho lực ${pct(power, 0)}. Cần thêm ${fmtNum(need - n, 0)} phiếu, hoặc nói rõ nghiên cứu chỉ bắt được hiệu ứng lớn hơn.`, en: `N = ${n} gives only ${pct(power, 0)} power. Collect ${fmtNum(need - n, 0)} more responses, or state that the study can only detect larger effects.`, zh: `N = ${n} 的功效仅 ${pct(power, 0)}。需再收集 ${fmtNum(need - n, 0)} 份，或说明本研究只能检测更大的效应。` })}
        </Note>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Tự kiểm chứng: chạy 400 nghiên cứu giả lập', en: 'Verify it: run 400 simulated studies', zh: '自行验证：运行 400 个模拟研究' })} icon={<FlaskConical className="w-5 h-5 text-[#0F766E]" />}>
        <p className="text-sm text-ink-700 dark:text-ink-300">{tx({ vi: 'Mỗi nghiên cứu lấy N người từ một tổng thể có hiệu ứng thật đúng bằng f² ở trên rồi chạy hồi quy. Tỷ lệ nghiên cứu ra p < 0,05 chính là lực thống kê.', en: 'Each study draws N people from a population with exactly the effect above and runs a regression. The share with p < 0.05 is the power.', zh: '每个研究从具有上述真实效应的总体中抽取 N 人并做回归。得到 p < 0.05 的比例就是功效。' })}</p>
        <button type="button" onClick={() => setSeed((s) => s + 1)} className={btnPrimary}>
          <FlaskConical className="w-4 h-4" /> {seed ? tx({ vi: 'Chạy lại với mẫu khác', en: 'Run again with new samples', zh: '用新样本再运行' }) : tx({ vi: 'Chạy 400 nghiên cứu', en: 'Run 400 studies', zh: '运行 400 个研究' })}
        </button>
        {mc && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" aria-live="polite">
            <Stat label={tx({ vi: 'Tỷ lệ bắt được (mô phỏng)', en: 'Detection rate (simulated)', zh: '检出率（模拟）' })} value={pct(mc.power, 1)} hint={`${tx({ vi: 'công thức', en: 'formula', zh: '公式' })} ${pct(power, 1)}`} />
            <Stat label={tx({ vi: 'Hệ số thật', en: 'True coefficient', zh: '真实系数' })} value={num(mc.trueBeta, 3)} />
            <Stat label={tx({ vi: 'Trung bình ở các bài "có ý nghĩa"', en: 'Average among "significant" studies', zh: '"显著"研究中的平均值' })} value={num(mc.meanAbsSig, 3)} />
            <Stat label={tx({ vi: 'Mức thổi phồng', en: 'Inflation', zh: '夸大倍数' })} value={mc.meanAbsSig ? `× ${num(mc.meanAbsSig / mc.trueBeta, 2)}` : '—'} tone={mc.meanAbsSig / mc.trueBeta > 1.25 ? 'bad' : 'good'} />
          </div>
        )}
        <TryIt>{tx({ vi: 'Đặt f² = 0,02 và N = 60 rồi chạy: chỉ khoảng một phần năm số nghiên cứu ra ý nghĩa, và những bài đó phóng đại hiệu ứng hơn hai lần. Đây là lý do bài đăng lần đầu thường khó tái lập.', en: 'Set f² = 0.02 and N = 60 and run: only about a fifth of the studies reach significance, and those overstate the effect more than twofold. That is why first findings often fail to replicate.', zh: '设 f² = 0.02、N = 60 并运行：只有约五分之一的研究达到显著，而这些研究把效应夸大两倍以上。这就是首次发现常常难以复现的原因。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.power} onPass={onPass} done={done} />
    </div>
  );
};
