/** Khung phân tích của mọi trang thị trường: chọn chuỗi giá, chạy thuật toán trên máy người dùng, tải báo cáo về. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getLanguage } from '../../../core/i18n/i18nService.ts';
import type { MarketType } from '../../../core/types/index.ts';
import { ReportPanel, t3 } from '../../sim/report/ReportPanel.tsx';
import type { Block, ReportLang } from '../../sim/report/reportTypes.ts';
import { inputClass, labelClass } from '../shared/marketUi.tsx';
import { CORE, DEFAULT_PEERS, FACTS_FIRST, pageAssets, rangesOf, stockAsset, type Asset } from './assets.ts';
import { runMarketAnalysis, type MarketResult, type RangeId, type SeriesInfo } from './engine.ts';
import { pageFacts } from './facts.ts';

const NONE = '';
const MAX_PEERS = 4;
const RANGE_LABEL: Record<RangeId, () => string> = {
  '3m': () => t3('3 tháng', '3 months', '3 个月'),
  '6m': () => t3('6 tháng', '6 months', '6 个月'),
  '1y': () => t3('1 năm', '1 year', '1 年'),
  '5y': () => t3('5 năm', '5 years', '5 年'),
};
const num = (s: string): number | null => {
  const v = Number(s.replace(',', '.'));
  return s.trim() && Number.isFinite(v) && v >= 0 ? v : null;
};

/** Cùng biểu đồ với báo cáo tải về, vẽ lại theo bề rộng khung để chữ không bị thu nhỏ trên điện thoại. */
const Preview: React.FC<{ blocks: Block[] }> = ({ blocks }) => (
  <div className="space-y-3 min-w-0">
    {blocks.map((b, i) => {
      if (b.t === 'h') return <h3 key={i} className="font-serif text-base font-bold pt-2">{b.text}</h3>;
      if (b.t === 'p') return <p key={i} className="text-xs text-ink-600 dark:text-ink-400">{b.text}</p>;
      if (b.t === 'chart')
        return (
          <figure key={i} className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white p-2 sm:p-3">
            <figcaption className="text-xs font-bold text-slate-800 mb-1">{b.title}</figcaption>
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(b.svg)}`} width={b.width} height={b.height} alt={b.title} className="w-full h-auto" />
            {b.legend && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-700 mt-1">
                {b.legend.map((l) => <span key={l.label} className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: l.color }} />{l.label}</span>)}
              </div>
            )}
          </figure>
        );
      if (b.t !== 'table' || b.only) return null;
      return (
        <details key={i} open={b.rows.length <= 14} className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950">
          <summary className="cursor-pointer px-3 py-2 text-xs font-bold">{b.title}</summary>
          <div className="overflow-x-auto">
            <table className={`w-full text-xs ${b.head.length > 3 ? 'min-w-[30rem]' : ''}`}>
              <thead><tr>{b.head.map((h, j) => <th key={j} className="text-left font-semibold px-3 py-1.5 border-t border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900">{h}</th>)}</tr></thead>
              <tbody>
                {b.rows.map((r, k) => (
                  <tr key={k}>{r.map((c, j) => <td key={j} className="px-3 py-1.5 border-t border-paper-200 dark:border-ink-800 tabular-nums align-top">{typeof c === 'number' ? c.toLocaleString(getLanguage() === 'vi' ? 'vi-VN' : getLanguage() === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 6 }) : c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      );
    })}
  </div>
);

export const MarketAnalysis: React.FC<{ type: MarketType; pageTitle: string }> = ({ type, pageTitle }) => {
  const lang = getLanguage() as ReportLang;
  const own = !FACTS_FIRST.includes(type);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [listDone, setListDone] = useState(false);
  const [assetKey, setAssetKey] = useState(NONE);
  const [ticker, setTicker] = useState('');
  const [range, setRange] = useState<RangeId>('1y');
  const [months, setMonths] = useState(1);
  const [peers, setPeers] = useState<string[]>(DEFAULT_PEERS[type]);
  const [amount, setAmount] = useState('100');
  const [cost, setCost] = useState('');
  const [deposit, setDeposit] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MarketResult | null>(null);
  const [ranKey, setRanKey] = useState('');
  const [width, setWidth] = useState(680);
  const box = useRef<HTMLDivElement>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    pageAssets(type, lang)
      .catch(() => [] as Asset[])
      .then((got) => {
        if (!alive.current) return;
        const list = got.length ? got : CORE;
        setAssets(list);
        setAssetKey((k) => k || (own && list[0] ? list[0].key : NONE));
        setListDone(true);
      });
    // Lãi suất gợi ý: bình quân 12 tháng, chỉ dùng khi bảng lãi suất là số thật
    void import('../marketFeedService.ts').then(async ({ fetchMarketBundle }) => {
      const { termStats } = await import('../rates/ratesModel.ts');
      const r = (await fetchMarketBundle()).rates;
      if (!alive.current || r.live === false || !r.banks?.length) return;
      const avg = termStats(r.banks, 'm12', 'counter').avg;
      if (avg > 0) setDeposit((d) => d || String(Math.round(avg * 10) / 10));
    }).catch(() => undefined);
    const el = box.current;
    const ro = el ? new ResizeObserver(() => setWidth(Math.round(Math.min(760, Math.max(280, el.clientWidth - 60))))) : null;
    if (el) ro?.observe(el);
    return () => {
      alive.current = false;
      ro?.disconnect();
    };
  }, [type, lang, own]);

  const symbol = ticker.trim().toUpperCase();
  const customOk = type === 'stock' && /^[A-Z0-9]{3}$/.test(symbol);
  const asset = customOk ? stockAsset(symbol) : assets.find((a) => a.key === assetKey) ?? null;
  const pool = useMemo(() => {
    const m = new Map<string, Asset>();
    for (const a of [...CORE, ...assets]) if (!m.has(a.key)) m.set(a.key, a);
    return m;
  }, [assets]);
  const ranges = asset ? rangesOf(asset) : (['3m', '6m', '1y'] as RangeId[]);
  const useRange = ranges.includes(range) ? range : '1y';
  const shownPeers = asset ? peers.filter((k) => k !== asset.key && pool.has(k)) : [];
  const key = [asset?.key, useRange, months, shownPeers.join(), amount, cost, deposit].join('|');
  const groups = useMemo(() => {
    const g = new Map<string, Asset[]>();
    for (const a of assets) g.set(a.group[lang], [...(g.get(a.group[lang]) ?? []), a]);
    return [...g];
  }, [assets, lang]);

  const run = async () => {
    setBusy(true);
    const at = new Date();
    const info = async (a: Asset): Promise<{ s: SeriesInfo; costPct?: number } | null> => {
      const d = await a.load(useRange).catch(() => null);
      return d && d.points.length > 1 ? { s: { name: a.name[lang], unit: a.unit[lang], source: a.source, points: d.points, tradable: a.tradable, vnd: a.vnd, note: a.note?.[lang] }, costPct: d.costPct } : null;
    };
    const chosen = shownPeers.map((k) => pool.get(k) as Asset);
    const [main, facts, ...others] = await Promise.all([asset ? info(asset) : null, pageFacts(type, months * 30, at.getTime()).catch(() => null), ...chosen.map(info)]);
    if (!alive.current) return;
    const missing = [...(asset && !main ? [asset] : []), ...chosen.filter((_, i) => !others[i])].map((a) => a.name[lang]);
    if (!facts && !['overview'].includes(type)) missing.push(t3('bảng số của trang', 'the page’s own table', '本页数据表'));
    setResult(
      runMarketAnalysis({
        lang,
        pageTitle,
        url: window.location.href.split(/[?#]/)[0],
        at,
        range: useRange,
        months,
        amount: (num(amount) || 100) * 1e6,
        costPct: Math.min(50, num(cost) ?? main?.costPct ?? asset?.costPct ?? 0),
        depositPct: num(deposit),
        main: main?.s ?? null,
        peers: others.flatMap((o) => (o ? [o.s] : [])),
        facts,
        missing,
      }),
    );
    setRanKey(key);
    setBusy(false);
  };

  const blocks = useMemo(() => result?.blocks(width) ?? [], [result, width]);
  const field = (label: string, el: React.ReactNode, hint?: string) => (
    <label className="space-y-1 min-w-0 block">
      <span className={`${labelClass} block`}>{label}</span>
      {el}
      {hint && <span className="block text-[11px] text-ink-500">{hint}</span>}
    </label>
  );

  return (
    <div ref={box} id="phan-tich">
      <ReportPanel
        fileName={`phan-tich-${(asset?.key.split(':')[1] ?? type).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}
        intro={t3(
          'Thuật toán đọc giá thật, viết nhận xét về xu hướng, rủi ro, vùng dao động và so sánh với kênh khác. Không cần key AI. Đây là thống kê để tham khảo, không phải khuyến nghị mua bán.',
          'The algorithm reads real prices and describes trend, risk, likely range and how other markets compare. No AI key needed. These are statistics for reference, not buy or sell advice.',
          '算法读取真实价格，说明趋势、风险、波动区间，并与其他市场比较。无需 AI 密钥。统计结果仅供参考，不构成买卖建议。',
        )}
        buttonLabel={t3('Bắt đầu phân tích', 'Run the analysis', '开始分析')}
        busy={busy ? { done: 0, total: 0 } : null}
        result={result}
        stale={Boolean(result) && ranKey !== key}
        onRun={() => void run()}
        disabledReason={listDone ? undefined : t3('Đang tải danh sách mã.', 'Loading the list.', '正在加载列表。')}
        ownAi
        groupLabel={t3('Lớp, đơn vị (không bắt buộc)', 'Class or organisation (optional)', '班级或单位（可选）')}
        aiPrompt={(report, language) => `You explain market statistics to a general reader on VNEconomics. Reply in ${language}, under 350 words, plain text with short numbered points, no markdown.
The report below was computed from real price data by an algorithm, not by you:
${report}

1) Say in plain words what the figures show and which ones matter most.
2) Point out what the figures cannot tell, including weak statistics or a short window.
3) Give two scenarios to watch and the public data or events that would point to each.
4) Suggest 3 further checks the reader can do.
Use only numbers in the report. Do not recommend buying, selling or holding anything, and do not give price targets.`}
        controls={
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {field(
                own ? t3('Phân tích', 'Analyse', '分析对象') : t3('Thêm một chuỗi giá', 'Add a price series', '添加价格序列'),
                <select value={assetKey} onChange={(e) => { setAssetKey(e.target.value); setTicker(''); }} className={inputClass}>
                  {!own && <option value={NONE}>{t3('Không, chỉ số liệu của trang', 'No, this page’s figures only', '不添加，仅本页数据')}</option>}
                  {groups.map(([g, list]) => <optgroup key={g} label={g}>{list.map((a) => <option key={a.key} value={a.key}>{a.name[lang]}</option>)}</optgroup>)}
                </select>,
              )}
              {type === 'stock' && field(t3('Hoặc nhập mã khác', 'Or type another ticker', '或输入其他代码'), <input value={ticker} maxLength={3} onChange={(e) => setTicker(e.target.value)} placeholder="VD: DGW" className={`${inputClass} uppercase`} autoComplete="off" />, symbol && !customOk ? t3('Mã gồm 3 ký tự.', 'Tickers have 3 characters.', '代码为 3 个字符。') : undefined)}
              {asset && field(t3('Khung dữ liệu', 'Data window', '数据区间'), <select value={useRange} onChange={(e) => setRange(e.target.value as RangeId)} className={inputClass}>{ranges.map((r) => <option key={r} value={r}>{RANGE_LABEL[r]()}</option>)}</select>)}
              {(asset || type === 'calendar') && field(t3('Nhìn tới', 'Look ahead', '展望期'), <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputClass}>{[1, 3, 6].map((m) => <option key={m} value={m}>{t3(`${m} tháng`, m === 1 ? '1 month' : `${m} months`, `${m} 个月`)}</option>)}</select>)}
              {asset?.tradable && field(t3('Số tiền ví dụ (triệu đồng)', 'Example amount (VND million)', '示例金额（百万越南盾）'), <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />)}
              {asset?.tradable && field(t3('Phí mua và bán (%)', 'Round-trip cost (%)', '买卖总成本 (%)'), <input inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} placeholder={t3('Tự lấy', 'Automatic', '自动')} className={inputClass} />)}
              {asset?.tradable && field(t3('Lãi tiết kiệm để so (%/năm)', 'Deposit rate to compare (%)', '对比存款利率 (%)'), <input inputMode="decimal" value={deposit} onChange={(e) => setDeposit(e.target.value)} className={inputClass} />)}
            </div>
            {asset && (
              <fieldset>
                <legend className={`${labelClass} mb-1.5`}>{t3(`So với (tối đa ${MAX_PEERS})`, `Compare with (up to ${MAX_PEERS})`, `对比（最多 ${MAX_PEERS} 个）`)}</legend>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([...DEFAULT_PEERS[type], ...CORE.map((a) => a.key)])].map((k) => pool.get(k)).filter((a): a is Asset => Boolean(a) && a?.key !== asset.key).map((a) => {
                    const on = shownPeers.includes(a.key);
                    return (
                      <button key={a.key} type="button" aria-pressed={on} disabled={!on && shownPeers.length >= MAX_PEERS} onClick={() => setPeers(on ? shownPeers.filter((x) => x !== a.key) : [...shownPeers, a.key])} className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40 ${on ? 'bg-[#146EBE] border-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE]'}`}>
                        {a.name[lang]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>
        }
        preview={blocks.length ? <Preview blocks={blocks} /> : undefined}
      />
    </div>
  );
};
