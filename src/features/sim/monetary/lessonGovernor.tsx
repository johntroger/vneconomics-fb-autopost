/** Bài 7: Ghế Thống đốc. Ván chơi 12 quý, lưu trên trình duyệt; đường đi tính lại từ danh sách quyết định nên không lệch. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardList, Download, ExternalLink, Gavel, Landmark, Newspaper, RotateCcw, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { MP_UPDATED, SCENARIOS, scenarioById, scenarioParams, SNAPSHOT, type Scenario } from './mpData.ts';
import { autopilot, hold, initState, reserveMonths, runPath, scorePath, step, type MpDecision, type MpParams, type MpState, type ScoreCard } from './mpModels.ts';
import { AMBER, BLUE, btnGhost, btnPrimary, GRAY, GREEN, HBars, LineChart, Note, num, pc, Pill, qAxis, quarter, RED, SectionCard, Slider, Stat, Toggle, vnd, type LessonProps, type Tone } from './mpUi.tsx';
import { useMonetaryLive, type MonetaryLiveState } from './useMonetaryLive.ts';

const SAVE_KEY = 'vne_monetary_term_v1';
const BEST_KEY = 'vne_monetary_best_v1';
const TERM = 12;
export const PASS_SCORE = 65;

interface Save {
  scenario: string;
  decisions: MpDecision[];
  useLiveStart?: boolean;
}
const okDecision = (d: unknown): d is MpDecision => !!d && ['rate', 'crawl', 'sell', 'credit'].every((k) => Number.isFinite((d as Record<string, unknown>)[k]));
function readSave(): Save | null {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') as Save | null;
    if (!raw || !SCENARIOS.some((s) => s.id === raw.scenario) || !Array.isArray(raw.decisions) || !raw.decisions.every(okDecision)) return null;
    return { scenario: raw.scenario, decisions: raw.decisions.slice(0, TERM), useLiveStart: Boolean(raw.useLiveStart) };
  } catch {
    return null;
  }
}
function readBest(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(BEST_KEY) || '{}') as unknown;
    return v && typeof v === 'object' ? (v as Record<string, number>) : {};
  } catch {
    return {};
  }
}
const store = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
};

const LEVEL: Record<Scenario['level'], { tone: Tone; t: { vi: string; en: string; zh: string } }> = {
  1: { tone: 'good', t: { vi: 'Dễ', en: 'Easy', zh: '简单' } },
  2: { tone: 'warn', t: { vi: 'Vừa', en: 'Medium', zh: '中等' } },
  3: { tone: 'bad', t: { vi: 'Khó', en: 'Hard', zh: '困难' } },
};

const verdict = (s: number): { vi: string; en: string; zh: string } =>
  s >= 90
    ? { vi: 'Xuất sắc: Quốc hội muốn bạn thêm một nhiệm kỳ', en: 'Outstanding: the National Assembly wants you for another term', zh: '卓越：国会希望你连任' }
    : s >= 78
      ? { vi: 'Vững tay: thị trường tin bạn', en: 'Steady hand: markets trust you', zh: '稳健：市场信任你' }
      : s >= PASS_SCORE
        ? { vi: 'Đạt: qua được sóng gió, còn vài vết xước', en: 'Pass: you rode out the storm with a few scratches', zh: '合格：挺过风浪，略有擦伤' }
        : s >= 45
          ? { vi: 'Chưa đạt: phiên chất vấn sẽ rất dài', en: 'Not yet: it will be a long questioning session', zh: '未达标：质询会将会很漫长' }
          : { vi: 'Mất kiểm soát: cần làm lại từ đầu', en: 'Lost control: time to start over', zh: '失控：需要重新开始' };

/** Nhận xét rút ra từ chính đường đi của người chơi. */
function lessons(path: MpState[], decisions: MpDecision[], p: MpParams): { vi: string; en: string; zh: string }[] {
  const q = path.slice(1);
  const out: { vi: string; en: string; zh: string }[] = [];
  const broke = q.filter((s) => s.bandBroken);
  if (broke.length) out.push({ vi: `Tỷ giá vỡ biên độ ${broke.length} quý, lần đầu ở quý ${broke[0].t}. Nên nâng tỷ giá trung tâm sớm hoặc tăng lãi suất trước khi dự trữ cạn.`, en: `The currency broke the band in ${broke.length} quarter(s), first in quarter ${broke[0].t}. Raise the central rate earlier, or hike before reserves run out.`, zh: `汇率有 ${broke.length} 个季度突破波幅，首次在第 ${broke[0].t} 季。应更早上调中心汇率，或在储备耗尽前加息。` });
  const forced = q.reduce((a, s) => a + Math.max(0, s.forced), 0);
  if (forced > 3) out.push({ vi: `Bạn buộc phải bán thêm khoảng ${num(forced, 1)} tỷ USD chỉ để giữ trần. Can thiệp chỉ mua thời gian, không thay được lãi suất và tỷ giá.`, en: `You were forced to sell about USD ${num(forced, 1)} billion more just to defend the ceiling. Intervention buys time; it does not replace interest and exchange rate moves.`, zh: `你被迫额外出售约 ${num(forced * 10, 0)} 亿美元以守住上限。干预只能争取时间，不能代替利率与汇率调整。` });
  const hot = Math.max(...q.map((s) => s.cpi));
  if (hot > p.target + 2 && path[0].cpi < p.target + 2) out.push({ vi: `Lạm phát lên tới ${pc(hot, 1)}. Hãy xem lại tin tức những quý đó: do cầu nóng thì phản ứng chậm, do giá dầu thì khó tránh.`, en: `Inflation peaked at ${pc(hot, 1)}. Look back at the news: if demand was hot you reacted late; if it was oil, some of it was unavoidable.`, zh: `通胀最高达 ${pc(hot, 1)}。回看当时的新闻：若因需求过热，则反应偏慢；若因油价，则部分难以避免。` });
  const cold = Math.min(...q.map((s) => s.gap));
  if (cold < -2.5) out.push({ vi: `GDP có lúc thấp hơn tiềm năng ${num(-cold, 1)} điểm. Nếu lãi suất khi đó vẫn cao, bạn đã hãm quá tay hoặc nới quá muộn.`, en: `GDP fell as much as ${num(-cold, 1)} pp below potential. If rates were still high then, you braked too hard or eased too late.`, zh: `GDP 一度低于潜在水平 ${num(-cold, 1)} 个百分点。若当时利率仍高，说明你刹车过猛或放松过晚。` });
  const swings = decisions.reduce((a, d, i) => a + (i > 1 && Math.sign(d.rate - decisions[i - 1].rate) * Math.sign(decisions[i - 1].rate - decisions[i - 2].rate) < 0 ? 1 : 0), 0);
  if (swings >= 3) out.push({ vi: `Lãi suất đảo chiều ${swings} lần. Thị trường khó đoán ý bạn, còn độ trễ khiến mỗi lần đảo chiều tới nơi thì đã muộn.`, en: `You reversed rates ${swings} times. Markets cannot read you, and with lags each reversal arrives too late.`, zh: `利率反转了 ${swings} 次。市场难以读懂你的意图，而时滞使每次反转都来得太迟。` });
  const npl = Math.max(...q.map((s) => s.npl)) - path[0].npl;
  if (npl > 1.5) out.push({ vi: `Nợ xấu tăng ${num(npl, 1)} điểm. Tín dụng nóng rồi lãi cao là công thức quen thuộc của nợ xấu.`, en: `Bad debt rose ${num(npl, 1)} pp. Hot credit followed by high rates is a familiar recipe.`, zh: `不良率上升 ${num(npl, 1)} 个百分点。信贷过热后接高利率，是坏账的常见配方。` });
  if (!out.length) out.push({ vi: 'Không có lỗi lớn nào. Thử kịch bản khó hơn, hoặc chơi lại để vượt điều hành theo quy tắc.', en: 'No major mistakes. Try a harder scenario, or replay to beat the rule.', zh: '没有重大失误。试试更难的情景，或重玩以超越规则。' });
  return out;
}

const SCORE_ROWS: { k: keyof ScoreCard; t: { vi: string; en: string; zh: string } }[] = [
  { k: 'inflation', t: { vi: 'Lạm phát', en: 'Inflation', zh: '通胀' } },
  { k: 'growth', t: { vi: 'Tăng trưởng', en: 'Growth', zh: '增长' } },
  { k: 'fx', t: { vi: 'Tỷ giá và dự trữ', en: 'Currency and reserves', zh: '汇率与储备' } },
  { k: 'stability', t: { vi: 'An toàn tín dụng', en: 'Credit safety', zh: '信贷安全' } },
  { k: 'smooth', t: { vi: 'Lãi suất dễ đoán', en: 'Predictable rates', zh: '利率可预测性' } },
];

const Snapshot: React.FC<{ live: MonetaryLiveState; useLive: boolean; setUseLive: (v: boolean) => void }> = ({ live, useLive, setUseLive }) => (
  <SectionCard title={tx({ vi: 'Kinh tế Việt Nam khi bạn nhận ghế', en: 'Vietnam’s economy as you take office', zh: '你上任时的越南经济' })} icon={<ClipboardList className="w-5 h-5 text-[#1D4ED8]" />} right={<span className="text-xs text-ink-500">{tx({ vi: 'Số công bố đến', en: 'Published up to', zh: '数据截至' })} {MP_UPDATED}</span>}>
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
      {SNAPSHOT.map((r, idx) => {
        const isRefi = idx === 0 && live.live;
        const val = isRefi ? live.refinancingRate : r.value;
        return (
          <a key={r.url + r.label.en} href={r.url} target="_blank" rel="noopener noreferrer" className="group rounded-lg border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#1D4ED8] px-3 py-2 min-w-0">
            <span className="flex items-start justify-between gap-1 text-xs font-semibold text-ink-600 dark:text-ink-400">
              {tx(r.label)} <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 opacity-50 group-hover:opacity-100" />
            </span>
            <span className="block text-lg font-bold tabular-nums">{r.unit === 'vnd' ? vnd(val) : r.unit === 'range' ? `${tx({ vi: '4,00–4,25', en: '4.00–4.25', zh: '4.00–4.25' })}%` : pc(val)}</span>
            <span className="block text-[11px] text-ink-500">{tx(r.note)}</span>
          </a>
        );
      })}
    </div>
    {live.live && (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-3 py-2 text-xs">
        <span>
          {tx({ vi: 'Dữ liệu trực tiếp hôm nay: tái cấp vốn', en: 'Live market feed today: refinancing', zh: '今日实时数据：再融资' })} <strong>{pc(live.refinancingRate)}</strong>
          {', '}
          {tx({ vi: 'tỷ giá USD ngân hàng', en: 'bank USD rate', zh: '银行美元汇率' })} <strong>{vnd(live.usdVndSell)}</strong>
          {live.interbankOn !== null ? ` · O/N ${pc(live.interbankOn)}` : ''}
        </span>
        <Toggle checked={useLive} onChange={setUseLive} label={tx({ vi: 'Dùng tỷ giá & lãi suất thật hôm nay làm điểm xuất phát', en: 'Start from today live rate and USD exchange rate', zh: '以今日实时利率与汇率为起点' })} />
      </div>
    )}
    <p className="text-xs text-ink-500">
      {tx({
        vi: 'Dự trữ ngoại hối (90 tỷ USD, khoảng 2 tháng nhập khẩu), nợ xấu 2%, lãi cho vay bình quân 9%, tăng trưởng tiềm năng 8,5% và lãi suất trung lập 4,5% là giả định của mô phỏng.',
        en: 'Foreign reserves (USD 90 billion, about 2 months of imports), a 2% bad-debt ratio, a 9% average lending rate, 8.5% potential growth and a 4.5% neutral rate are assumptions of the simulation.',
        zh: '外汇储备（900 亿美元，约 2 个月进口）、2% 不良率、9% 平均贷款利率、8.5% 潜在增速与 4.5% 中性利率均为模拟假设。',
      })}
    </p>
  </SectionCard>
);

const Picker: React.FC<{ onPick: (id: string) => void; best: Record<string, number> }> = ({ onPick, best }) => (
  <SectionCard title={tx({ vi: 'Chọn nhiệm kỳ', en: 'Choose your term', zh: '选择任期' })} icon={<Landmark className="w-5 h-5 text-[#1D4ED8]" />}>
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {SCENARIOS.map((s) => (
        <button key={s.id} type="button" onClick={() => onPick(s.id)} className="flex flex-col items-start justify-start text-left rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#1D4ED8] bg-white dark:bg-ink-950 p-4 space-y-2">
          <span className="flex flex-wrap items-center gap-2">
            <Pill tone={LEVEL[s.level].tone}>{tx(LEVEL[s.level].t)}</Pill>
            {Number.isFinite(best[s.id]) && (
              <span className="text-xs font-semibold text-ink-500">
                {tx({ vi: 'Điểm cao nhất', en: 'Best', zh: '最高分' })}: {num(best[s.id], 0)}
              </span>
            )}
          </span>
          <span className="block font-bold">{tx(s.title)}</span>
          <span className="block text-sm text-ink-600 dark:text-ink-400">{tx(s.brief)}</span>
        </button>
      ))}
    </div>
  </SectionCard>
);

export const GovernorLesson: React.FC<LessonProps> = ({ onPass, onSummary }) => {
  const [save, setSave] = useState<Save | null>(readSave);
  const [best, setBest] = useState<Record<string, number>>(readBest);
  const [useLiveStart, setUseLiveStart] = useState(true);
  const live = useMonetaryLive();
  const topRef = useRef<HTMLDivElement>(null);
  const sc = scenarioById(save?.scenario ?? '');
  const p = useMemo(() => scenarioParams(sc), [sc]);
  const start = useMemo(() => {
    const applyLive = (save ? save.useLiveStart : useLiveStart) && live.live && sc.id !== 'y2011';
    const baseStart = applyLive
      ? { ...sc.start, rate: live.refinancingRate, fx: live.usdVndSell, central: Math.round(live.usdVndSell / 1.0165) }
      : sc.start;
    return initState(baseStart, p);
  }, [sc, p, save, useLiveStart, live.live, live.refinancingRate, live.usdVndSell]);
  const decisions = useMemo(() => save?.decisions ?? [], [save]);
  const path = useMemo(() => runPath(start, p, sc.quarters.slice(0, decisions.length), (_, i) => decisions[i]), [start, p, sc, decisions]);
  const now = path[path.length - 1];
  const over = decisions.length >= TERM;
  const [draft, setDraft] = useState<MpDecision>(() => ({ rate: now.rate, crawl: 0.5, sell: 0, credit: p.creditNeutral }));

  // Quý mới hoặc kịch bản mới: đặt lại bảng điều khiển theo quyết định gần nhất
  useEffect(() => {
    const last = decisions[decisions.length - 1];
    setDraft({ rate: now.rate, crawl: last?.crawl ?? 0.5, sell: 0, credit: last?.credit ?? p.creditNeutral });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save?.scenario, decisions.length]);

  const commit = (next: Save | null) => {
    setSave(next);
    store(SAVE_KEY, next);
  };
  const score = useMemo(() => (over ? scorePath(path, p) : null), [over, path, p]);
  const rule = useMemo(() => runPath(start, p, sc.quarters, (s) => autopilot(s, p)), [start, p, sc]);
  const idle = useMemo(() => runPath(start, p, sc.quarters, (s) => hold(s, p.creditNeutral)), [start, p, sc]);
  const ruleScore = useMemo(() => scorePath(rule, p), [rule, p]);
  const idleScore = useMemo(() => scorePath(idle, p), [idle, p]);

  useEffect(() => {
    if (!score || !save) return;
    if (score.total >= PASS_SCORE) onPass();
    setBest((b) => {
      if ((b[save.scenario] ?? -1) >= score.total) return b;
      const n = { ...b, [save.scenario]: score.total };
      store(BEST_KEY, n);
      return n;
    });
  }, [score, save, onPass]);

  useEffect(() => {
    if (!save) {
      onSummary('');
      return;
    }
    onSummary(
      `Scenario "${sc.title.en}", quarter ${decisions.length}/${TERM}. Inflation ${now.cpi.toFixed(1)}% (target ${p.target}), growth ${now.growth.toFixed(1)}% (potential ${p.potential}), policy rate ${now.rate}%, bank FX rate ${now.fx.toFixed(0)}, reserves ${reserveMonths(now, p).toFixed(1)} months of imports (assumed), credit ${now.credit.toFixed(1)}%, bad debt ${now.npl.toFixed(1)}%, credibility ${(now.cred * 100).toFixed(0)}%. Decisions so far (rate/central-rate change %/USD bn sold/credit target): ${decisions.map((d, i) => `Q${i + 1} ${d.rate}/${d.crawl}/${d.sell}/${d.credit}`).join('; ') || 'none'}.${score ? ` Final score ${score.total.toFixed(0)}, rule score ${ruleScore.total.toFixed(0)}.` : ''}`,
    );
  }, [save, sc, decisions, now, p, score, ruleScore.total, onSummary]);

  if (!save) {
    return (
      <div className="space-y-4">
        <Snapshot live={live} useLive={useLiveStart} setUseLive={setUseLiveStart} />
        <Picker best={best} onPick={(id) => commit({ scenario: id, decisions: [], useLiveStart: useLiveStart && live.live && id !== 'y2011' })} />
        <Note tone="info">
          {tx({
            vi: `Điểm gồm lạm phát 35, tăng trưởng 25, tỷ giá và dự trữ 20, an toàn tín dụng 10, lãi suất dễ đoán 10. Riêng nhiệm kỳ lạm phát 2011, lạm phát chiếm 50 và tăng trưởng 10. Đạt ${PASS_SCORE} điểm ở bất kỳ kịch bản nào là hoàn thành bài.`,
            en: `Scoring: inflation 35, growth 25, currency and reserves 20, credit safety 10, predictable rates 10. In the 2011 term, inflation counts 50 and growth 10. Score ${PASS_SCORE} in any scenario to complete the lesson.`,
            zh: `评分：通胀 35、增长 25、汇率与储备 20、信贷安全 10、利率可预测性 10。2011 年任期中通胀占 50、增长占 10。任一情景达到 ${PASS_SCORE} 分即完成本课。`,
          })}
        </Note>
      </div>
    );
  }

  const news = sc.quarters[decisions.length - 1];
  const months = reserveMonths(now, p);
  const ceil = now.central * (1 + p.band / 100);
  const room = (ceil / now.fx - 1) * 100;
  // Dự báo nội bộ: giữ quyết định đang chọn trong 4 quý, không có cú sốc mới
  const forecast = over ? [] : runPath(now, p, [{}, {}, {}, {}], (_, i) => ({ ...draft, sell: i ? 0 : draft.sell }));
  const f1 = over ? now : step(now, draft, {}, p);
  const announce = () => {
    commit({ scenario: save.scenario, decisions: [...decisions, draft] });
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const csv = () => {
    const head = 'quarter,news,policy_rate,central_rate_change_pct,usd_sold_bn,credit_target,cpi_yoy,gdp_growth,output_gap,central_rate,bank_rate,reserve_months,credit_growth,bad_debt,credibility';
    const rows = decisions.map((d, i) => {
      const s = path[i + 1];
      return [i + 1, `"${tx(sc.quarters[i].news).replace(/"/g, '""')}"`, d.rate, d.crawl, s.sold.toFixed(2), d.credit, s.cpi.toFixed(2), s.growth.toFixed(2), s.gap.toFixed(2), s.central.toFixed(0), s.fx.toFixed(0), reserveMonths(s, p).toFixed(2), s.credit.toFixed(2), s.npl.toFixed(2), s.cred.toFixed(2)].join(',');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`\ufeff${head}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8' }));
    a.download = `vneconomics-thong-doc-${sc.id}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const usd = tx({ vi: 'tỷ USD', en: 'bn USD', zh: '十亿美元' });

  return (
    <div className="space-y-4 scroll-mt-24" ref={topRef}>
      <SectionCard
        title={tx(sc.title)}
        icon={<Landmark className="w-5 h-5 text-[#1D4ED8]" />}
        right={
          <span className="flex flex-wrap items-center gap-2">
            <Pill tone={over ? 'good' : 'info'}>{over ? tx({ vi: 'Hết nhiệm kỳ', en: 'Term complete', zh: '任期结束' }) : `${quarter(decisions.length + 1)}/${TERM}`}</Pill>
            <button type="button" className={btnGhost} onClick={() => commit(null)}>
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Chọn nhiệm kỳ khác', en: 'Choose another term', zh: '选择其他任期' })}
            </button>
          </span>
        }
      >
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: TERM }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < decisions.length ? 'bg-[#1D4ED8]' : 'bg-paper-200 dark:bg-ink-800'}`} />
          ))}
        </div>
        <p className="flex items-start gap-2 text-sm rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2.5" aria-live="polite">
          <Newspaper className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4ED8] dark:text-sky-400" />
          <span>
            <strong>{news ? `${quarter(decisions.length)}: ` : ''}</strong>
            {news ? tx(news.news) : tx(sc.brief)}
          </span>
        </p>
        {now.bandBroken && <Note tone="bad">{tx({ vi: 'Tỷ giá đã vỡ biên độ vì dự trữ không đủ để giữ. Niềm tin giảm mạnh.', en: 'The currency broke the band because reserves could not hold it. Trust has dropped sharply.', zh: '储备不足以守住，汇率突破波幅。信任度大幅下降。' })}</Note>}
        {!now.bandBroken && now.forced > 0.05 && <Note tone="warn">{tx({ vi: `Tỷ giá chạm trần, NHNN buộc phải bán thêm ${num(now.forced, 1)} tỷ USD.`, en: `The rate hit the ceiling; you had to sell another USD ${num(now.forced, 1)} billion.`, zh: `汇率触及上限，央行被迫再出售 ${num(now.forced * 10, 0)} 亿美元。` })}</Note>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' })} value={pc(now.cpi, 1)} hint={`${tx({ vi: 'mục tiêu', en: 'target', zh: '目标' })} ${pc(p.target, 1)}`} tone={Math.abs(now.cpi - p.target) < 1 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Tăng trưởng GDP', en: 'GDP growth', zh: 'GDP 增速' })} value={pc(now.growth, 1)} hint={`${tx({ vi: 'tiềm năng', en: 'potential', zh: '潜在' })} ${pc(p.potential, 1)}`} tone={now.gap > -1 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Tỷ giá ngân hàng', en: 'Bank USD rate', zh: '银行汇率' })} value={vnd(now.fx)} hint={room >= 0 ? `${tx({ vi: 'cách trần', en: 'below ceiling', zh: '距上限' })} ${pc(room, 1)}` : tx({ vi: 'vượt trần', en: 'above ceiling', zh: '超出上限' })} tone={room > 1 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Dự trữ', en: 'Reserves', zh: '储备' })} value={`${num(now.reserves, 0)} ${usd}`} hint={`${num(months, 1)} ${tx({ vi: 'tháng nhập khẩu', en: 'months of imports', zh: '个月进口' })}`} tone={months > 1.75 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Lãi cho vay', en: 'Lending rate', zh: '贷款利率' })} value={pc(now.lending, 1)} />
          <Stat label={tx({ vi: 'Tín dụng', en: 'Credit growth', zh: '信贷增速' })} value={pc(now.credit, 1)} />
          <Stat label={tx({ vi: 'Nợ xấu', en: 'Bad debt', zh: '不良率' })} value={pc(now.npl, 1)} tone={now.npl < 3.5 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'Niềm tin vào bạn', en: 'Trust in you', zh: '对你的信任' })} value={pc(now.cred * 100, 0)} hint={`Fed ${pc(now.us)}`} tone={now.cred > 0.5 ? 'good' : 'bad'} />
        </div>
      </SectionCard>

      {!over && (
        <SectionCard title={tx({ vi: `Quyết định cho ${quarter(decisions.length + 1).toLowerCase()}`, en: `Decisions for ${quarter(decisions.length + 1)}`, zh: `${quarter(decisions.length + 1)}度的决定` })} icon={<Gavel className="w-5 h-5 text-[#1D4ED8]" />}>
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Lãi suất điều hành', en: 'Policy rate', zh: '政策利率' })} value={draft.rate} min={Math.max(0, now.rate - 2)} max={now.rate + 2} step={0.25} onChange={(v) => setDraft((d) => ({ ...d, rate: v }))} display={`${pc(draft.rate)} (${draft.rate === now.rate ? tx({ vi: 'giữ nguyên', en: 'unchanged', zh: '不变' }) : `${draft.rate > now.rate ? '+' : '−'}${num(Math.abs(draft.rate - now.rate), 2)}`})`} hint={tx({ vi: 'Tối đa 2 điểm mỗi quý. Cao: hãm lạm phát, giữ vốn, giảm GDP', en: 'At most 2 pp a quarter. Higher: cools inflation, keeps capital, lowers GDP', zh: '每季最多 2 个百分点。升高：抑制通胀、留住资本、降低 GDP' })} />
            <Slider label={tx({ vi: 'Tỷ giá trung tâm', en: 'Central rate', zh: '中心汇率' })} value={draft.crawl} min={-1} max={3} step={0.25} onChange={(v) => setDraft((d) => ({ ...d, crawl: v }))} display={`${pc(draft.crawl, 2, true)} → ${vnd(now.central * (1 + draft.crawl / 100))}`} hint={tx({ vi: 'Nâng lên để có thêm khoảng thở dưới trần', en: 'Raise it for more room under the ceiling', zh: '上调可在上限下获得更多空间' })} />
            <Slider label={tx({ vi: 'Bán (+) hoặc mua (−) ngoại tệ', en: 'Sell (+) or buy (−) dollars', zh: '出售（+）或买入（−）外汇' })} value={draft.sell} min={-5} max={Math.max(0, Math.min(8, Math.floor(now.reserves)))} step={0.5} onChange={(v) => setDraft((d) => ({ ...d, sell: v }))} display={`${num(draft.sell, 1)} ${usd}`} hint={tx({ vi: 'Bán để đỡ tỷ giá, mua để tích dự trữ khi yên ắng', en: 'Sell to support the currency, buy to rebuild reserves in calm times', zh: '出售以支撑汇率，平静时买入以积累储备' })} />
            <Slider label={tx({ vi: 'Chỉ tiêu tín dụng cả năm', en: 'Annual credit target', zh: '全年信贷目标' })} value={draft.credit} min={5} max={25} onChange={(v) => setDraft((d) => ({ ...d, credit: v }))} display={pc(draft.credit, 0)} hint={`${tx({ vi: 'Mức trung lập khoảng', en: 'Neutral is about', zh: '中性水平约' })} ${pc(p.creditNeutral, 0)}`} />
          </div>
          <div className="grid lg:grid-cols-[1fr_auto] gap-3 items-center">
            <p className="text-sm text-ink-700 dark:text-ink-300">
              {tx({ vi: 'Dự báo của ban tham mưu nếu không có gì bất ngờ: quý tới', en: 'Staff forecast with no surprises: next quarter', zh: '若无意外，参谋团队预测：下一季' })} {tx({ vi: 'lạm phát', en: 'inflation', zh: '通胀' })} <strong>{pc(f1.cpi, 1)}</strong>, GDP <strong>{pc(f1.growth, 1)}</strong>, {tx({ vi: 'tỷ giá', en: 'USD rate', zh: '汇率' })} <strong>{vnd(f1.fx)}</strong>.{' '}
              {tx({ vi: 'Sau một năm: lạm phát', en: 'In a year: inflation', zh: '一年后：通胀' })} <strong>{pc(forecast[4].cpi, 1)}</strong>, GDP <strong>{pc(forecast[4].growth, 1)}</strong>.
              {f1.bandBroken && <span className="block font-bold text-red-600 dark:text-red-400">{tx({ vi: 'Cảnh báo: với quyết định này tỷ giá sẽ vỡ biên độ.', en: 'Warning: this decision would break the band.', zh: '警告：该决定将使汇率突破波幅。' })}</span>}
            </p>
            <button type="button" onClick={announce} className={`${btnPrimary} !text-sm !px-5 !py-3`}>
              <Gavel className="w-4 h-4" /> {tx({ vi: 'Công bố quyết định', en: 'Announce decision', zh: '公布决定' })}
            </button>
          </div>
        </SectionCard>
      )}

      {over && score && (
        <SectionCard title={tx({ vi: 'Biên bản cuối nhiệm kỳ', en: 'End-of-term report', zh: '任期总结' })} icon={<Trophy className="w-5 h-5 text-amber-500" />}>
          <div className="grid lg:grid-cols-[auto_1fr] gap-5 items-center">
            <div className="text-center px-4">
              <div className="text-5xl font-bold tabular-nums" style={{ color: score.total >= PASS_SCORE ? GREEN : RED }}>{num(score.total, 0)}</div>
              <div className="text-xs text-ink-500">/100</div>
            </div>
            <div className="space-y-2">
              <p className="font-bold">{tx(verdict(score.total))}</p>
              <HBars ariaLabel={tx({ vi: 'Điểm thành phần', en: 'Component scores', zh: '分项得分' })} rows={SCORE_ROWS.map((r) => ({ label: tx(r.t), value: score[r.k], color: score[r.k] >= 60 ? GREEN : score[r.k] >= 35 ? AMBER : RED }))} fmt={(v) => num(v, 0)} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-xs text-ink-500">
                <tr>
                  <th className="py-1.5 pr-3">{tx({ vi: 'Người điều hành', en: 'Who is in charge', zh: '执掌者' })}</th>
                  <th className="pr-3">{tx({ vi: 'Điểm', en: 'Score', zh: '得分' })}</th>
                  <th className="pr-3">{tx({ vi: 'CPI bình quân', en: 'Average CPI', zh: '平均 CPI' })}</th>
                  <th className="pr-3">{tx({ vi: 'GDP bình quân', en: 'Average GDP', zh: '平均 GDP' })}</th>
                  <th className="pr-3">{tx({ vi: 'USD tăng mỗi năm', en: 'USD rise per year', zh: '美元年涨幅' })}</th>
                  <th>{tx({ vi: 'Dự trữ thấp nhất', en: 'Lowest reserves', zh: '最低储备' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {[
                  { n: tx({ vi: 'Bạn', en: 'You', zh: '你' }), s: score, me: true },
                  { n: tx({ vi: 'Theo quy tắc', en: 'The rule', zh: '规则' }), s: ruleScore },
                  { n: tx({ vi: 'Không làm gì', en: 'Do nothing', zh: '无所作为' }), s: idleScore },
                ].map((r) => (
                  <tr key={r.n} className={r.me ? 'font-bold' : ''}>
                    <th className="py-2 pr-3 text-left">{r.n}</th>
                    <td className="pr-3">{num(r.s.total, 0)}</td>
                    <td className="pr-3">{pc(r.s.avgCpi, 1)}</td>
                    <td className="pr-3">{pc(r.s.avgGrowth, 1)}</td>
                    <td className="pr-3">{pc(r.s.fxChange, 1, true)}</td>
                    <td>{num(r.s.minReserveMonths, 1)} {tx({ vi: 'tháng', en: 'months', zh: '个月' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-sm">{tx({ vi: 'Rút kinh nghiệm', en: 'What to learn', zh: '经验教训' })}</h3>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {lessons(path, decisions, p).map((l) => (
                <li key={l.en}>{tx(l)}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={() => commit({ scenario: save.scenario, decisions: [] })}>
              <RotateCcw className="w-4 h-4" /> {tx({ vi: 'Làm lại nhiệm kỳ này', en: 'Replay this term', zh: '重来此任期' })}
            </button>
            <button type="button" className={btnGhost} onClick={csv}>
              <Download className="w-4 h-4" /> {tx({ vi: 'Tải nhật ký CSV', en: 'Download CSV log', zh: '下载 CSV 记录' })}
            </button>
          </div>
        </SectionCard>
      )}

      {(decisions.length > 0 || forecast.length > 0) && (
        <SectionCard title={tx({ vi: 'Diễn biến nhiệm kỳ', en: 'Your term so far', zh: '任期走势' })} icon={<ClipboardList className="w-5 h-5 text-[#1D4ED8]" />}>
          <div className="grid lg:grid-cols-2 gap-4">
            <LineChart
             
              ariaLabel={tx({ vi: 'Lạm phát trong nhiệm kỳ', en: 'Inflation over the term', zh: '任期内通胀' })}
              xFmt={qAxis}
              yFmt={(v) => pc(v, 1)}
              hLines={[{ y: p.target, label: tx({ vi: 'Mục tiêu', en: 'Target', zh: '目标' }), color: GREEN }]}
              series={[
                { label: tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' }), color: RED, width: 2.8, points: path.map((s) => [s.t, s.cpi]) },
                ...(over ? [{ label: tx({ vi: 'Nếu theo quy tắc', en: 'Under the rule', zh: '按规则' }), color: GRAY, dashed: true, points: rule.map((s) => [s.t, s.cpi] as [number, number]) }] : [{ label: tx({ vi: 'Dự báo', en: 'Forecast', zh: '预测' }), color: GRAY, dashed: true, points: forecast.map((s) => [s.t, s.cpi] as [number, number]) }]),
              ]}
            />
            <LineChart
             
              ariaLabel={tx({ vi: 'Tăng trưởng GDP trong nhiệm kỳ', en: 'GDP growth over the term', zh: '任期内 GDP 增速' })}
              xFmt={qAxis}
              yFmt={(v) => pc(v, 1)}
              hLines={[{ y: p.potential, label: tx({ vi: 'Tiềm năng', en: 'Potential', zh: '潜在' }), color: AMBER }]}
              series={[
                { label: tx({ vi: 'Tăng trưởng GDP', en: 'GDP growth', zh: 'GDP 增速' }), color: BLUE, width: 2.8, points: path.map((s) => [s.t, s.growth]) },
                ...(over ? [{ label: tx({ vi: 'Nếu theo quy tắc', en: 'Under the rule', zh: '按规则' }), color: GRAY, dashed: true, points: rule.map((s) => [s.t, s.growth] as [number, number]) }] : [{ label: tx({ vi: 'Dự báo', en: 'Forecast', zh: '预测' }), color: GRAY, dashed: true, points: forecast.map((s) => [s.t, s.growth] as [number, number]) }]),
              ]}
            />
          </div>
          {decisions.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead className="text-left text-ink-500">
                  <tr>
                    <th className="py-1.5 pr-3">{tx({ vi: 'Quý', en: 'Quarter', zh: '季度' })}</th>
                    <th className="pr-3">{tx({ vi: 'Lãi suất', en: 'Rate', zh: '利率' })}</th>
                    <th className="pr-3">{tx({ vi: 'TG trung tâm', en: 'Central rate', zh: '中心汇率' })}</th>
                    <th className="pr-3">{tx({ vi: 'USD bán', en: 'USD sold', zh: '售汇' })}</th>
                    <th className="pr-3">{tx({ vi: 'Tín dụng', en: 'Credit', zh: '信贷' })}</th>
                    <th className="pr-3">CPI</th>
                    <th className="pr-3">GDP</th>
                    <th className="min-w-[14rem]">{tx({ vi: 'Tin trong quý', en: 'News', zh: '当季新闻' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {decisions.map((d, i) => (
                    <tr key={i}>
                      <td className="py-1.5 pr-3">{i + 1}</td>
                      <td className="pr-3">{pc(d.rate)}</td>
                      <td className="pr-3">{vnd(path[i + 1].central)}</td>
                      <td className="pr-3">{num(path[i + 1].sold, 1)}</td>
                      <td className="pr-3">{pc(d.credit, 0)}</td>
                      <td className="pr-3">{pc(path[i + 1].cpi, 1)}</td>
                      <td className="pr-3">{pc(path[i + 1].growth, 1)}</td>
                      <td className="text-ink-600 dark:text-ink-400">{tx(sc.quarters[i].news)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}
      <p className="text-xs text-ink-500">{tx({ vi: 'Ván chơi được lưu trên trình duyệt này, bạn có thể rời đi và quay lại.', en: 'Your game is saved in this browser; you can leave and come back.', zh: '进度保存在此浏览器中，可随时离开再回来。' })}</p>
    </div>
  );
};
