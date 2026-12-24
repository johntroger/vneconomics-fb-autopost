/** Khung "Phân tích và báo cáo" dùng chung cho các phòng mô phỏng và sàn giao dịch: nút phân tích, kết luận, tải về máy. */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CheckCircle2, ClipboardList, Download, FileSpreadsheet, FileText, Info, Loader2, Printer, Sparkles, TriangleAlert } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { callUserAI, getUserAIConfig } from '../../ai/userAIService.ts';
import type { ReportDoc, ReportLang, Tone } from './reportTypes.ts';

export const t3 = (vi: string, en: string, zh: string): string => tx({ vi, en, zh });

export interface Extras {
  learner: { name: string; group: string; comment: string };
  ai: { text: string; model: string; stale: boolean } | null;
}
export interface Result {
  findings: { tone: Tone; text: string }[];
  /** Dựng lại báo cáo lúc tải, để có tên, nhận định và nhận xét AI mới nhất. */
  build: (x: Extras) => ReportDoc;
  /** Thanh mức ảnh hưởng (0–1), nếu có. */
  levers?: { label: string; share: number }[];
}

interface Props {
  fileName: string;
  intro: string;
  buttonLabel: string;
  busy: { done: number; total: number } | null;
  result: Result | null;
  stale: boolean;
  onRun: () => void;
  disabledReason?: string;
  /** Nhận xét AI lấy từ khung hỏi AI có sẵn của trang; bỏ trống thì khung này tự có nút hỏi AI. */
  advice?: { text: string; stale: boolean } | null;
  ownAi?: boolean;
  /** Câu hỏi gửi AI; bỏ trống thì dùng câu dành cho bài mô phỏng. */
  aiPrompt?: (report: string, language: string) => string;
  /** Biểu đồ, bảng hiện ngay trên trang, dưới phần kết luận. */
  preview?: React.ReactNode;
  /** Các ô chọn đặt trước nút phân tích. */
  controls?: React.ReactNode;
  /** Tên trong câu hỏi về lớp, đơn vị; mặc định dành cho sinh viên. */
  groupLabel?: string;
}

// Nhớ tên và lớp giữa các bài trong lúc mở trang; không ghi xuống bộ nhớ trình duyệt vì máy phòng học dùng chung
const remembered = { name: '', group: '' };

const TONE: Record<Tone, string> = {
  good: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200',
  warn: 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200',
  bad: 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200',
  info: 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200',
  default: 'border-paper-300 dark:border-ink-700',
};
const field = 'w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 text-sm';
const saveBtn = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] disabled:opacity-60 px-3 py-2.5 text-sm font-bold';

/** Rút gọn báo cáo thành chữ cho câu hỏi gửi AI. */
export function docToPrompt(d: ReportDoc, max = 7000): string {
  const out: string[] = [];
  for (const b of d.blocks) {
    if (b.t === 'h') out.push(`\n## ${b.text}`);
    else if (b.t === 'p' || b.t === 'callout') out.push(b.text);
    else if (b.t === 'list') out.push(...b.items.map((x) => `- ${x}`));
    else if (b.t === 'table' && !b.only) out.push(`${b.title}: ${b.head.join(' | ')}`, ...b.rows.slice(0, 20).map((r) => r.join(' | ')));
  }
  return out.join('\n').slice(0, max);
}

export const ReportPanel: React.FC<Props> = ({ fileName, intro, buttonLabel, busy, result, stale, onRun, disabledReason, advice, ownAi, aiPrompt, preview, controls, groupLabel }) => {
  const lang = getLanguage() as ReportLang;
  const [name, setName] = useState(remembered.name);
  const [group, setGroup] = useState(remembered.group);
  const [comment, setComment] = useState('');
  const [ai, setAi] = useState<{ text: string; model: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState('');
  const [saved, setSaved] = useState('');
  const forResult = useRef(result);
  forResult.current = result;

  useEffect(() => {
    setAi(null);
    setErr('');
    setSaved('');
  }, [result]);

  const learner = { name, group, comment };
  const aiPart: Extras['ai'] = ownAi ? (ai ? { ...ai, stale: false } : null) : advice?.text ? { text: advice.text, model: getUserAIConfig().model, stale: advice.stale } : null;

  const save = async (kind: 'pdf' | 'docx' | 'xlsx' | 'html') => {
    if (!result) return;
    setSaving(kind);
    setErr('');
    try {
      const x = await import('./reportExport.ts');
      const doc = result.build({ learner, ai: aiPart });
      const file = `${fileName}-${new Date().toLocaleDateString('en-CA')}`;
      if (kind === 'pdf') x.printPdf(doc, file);
      else if (kind === 'docx') await x.saveDocx(doc, file);
      else if (kind === 'xlsx') x.saveXlsx(doc, file);
      else x.saveHtml(doc, file);
      setSaved(kind === 'pdf' ? t3('Trong hộp in, chọn "Lưu thành PDF" để lưu tệp về máy.', 'In the print dialog, choose "Save as PDF" to keep the file.', '在打印窗口中选择“另存为 PDF”即可保存文件。') : t3(`Đã tải ${file}.${kind} về thư mục Tải xuống của máy.`, `Saved ${file}.${kind} to your Downloads folder.`, `已将 ${file}.${kind} 保存到下载文件夹。`));
    } catch {
      setErr(t3('Trình duyệt không tạo được tệp. Hãy thử định dạng khác hoặc mở trang bằng Chrome, Edge, Safari bản mới.', 'The browser could not create the file. Try another format or a recent Chrome, Edge or Safari.', '浏览器无法生成文件。请换一种格式，或使用新版 Chrome、Edge、Safari。'));
    } finally {
      setSaving('');
    }
  };

  const askAi = async () => {
    if (!result) return;
    const asked = result;
    setAiBusy(true);
    setErr('');
    try {
      const doc = result.build({ learner: { name: '', group: '', comment: '' }, ai: null });
      const text = await callUserAI({
        maxTokens: 1500,
        prompt: aiPrompt ? aiPrompt(docToPrompt(doc), t3('tiếng Việt', 'English', '简体中文')) : `You are a careful lecturer reviewing a student's simulation report on VNEconomics. Reply in ${t3('tiếng Việt', 'English', '简体中文')}, under 300 words, plain text with short numbered points, no markdown.
The report below was computed by the simulator, not by you:
${docToPrompt(doc)}

1) Explain what the figures mean in plain words.
2) Point out the most important risk or weak assumption.
3) Suggest 3 concrete things to try next, with reasons.
Do not repeat the report, do not invent numbers and do not give investment recommendations.`,
      });
      if (forResult.current === asked) setAi({ text, model: getUserAIConfig().model });
    } catch (e) {
      if (forResult.current === asked) setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setAiBusy(false);
    }
  };

  const runButton = (
    <button type="button" onClick={onRun} disabled={Boolean(busy || disabledReason)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5a9c] disabled:opacity-60 text-white text-sm font-bold px-4 py-2.5">
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
      {busy ? (busy.total ? t3(`Đang thử thông số ${Math.min(busy.done + 1, busy.total)}/${busy.total}`, `Testing setting ${Math.min(busy.done + 1, busy.total)}/${busy.total}`, `正在测试参数 ${Math.min(busy.done + 1, busy.total)}/${busy.total}`) : t3('Đang phân tích', 'Analysing', '分析中')) : result ? t3('Phân tích lại', 'Analyse again', '重新分析') : buttonLabel}
    </button>
  );

  return (
    <section data-rp-ignore className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="font-serif text-base sm:text-lg font-bold inline-flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#146EBE]" /> {t3('Phân tích và báo cáo', 'Analysis and report', '分析与报告')}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">{intro}</p>
        </div>
        {!controls && runButton}
      </div>
      {controls && (
        <>
          {controls}
          <div>{runButton}</div>
        </>
      )}
      {disabledReason && <p className="text-xs text-ink-500">{disabledReason}</p>}

      {result && (
        <div className="space-y-4" role="status">
          {stale && (
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {t3('Bạn đã đổi thiết lập sau lần phân tích này. Bấm "Phân tích lại" để cập nhật.', 'You changed the settings after this analysis. Press "Analyse again" to refresh it.', '分析后设置已更改，请点击“重新分析”更新。')}
            </p>
          )}
          <ul className="space-y-2">
            {result.findings.map((f, i) => {
              const Icon = f.tone === 'good' ? CheckCircle2 : f.tone === 'info' || f.tone === 'default' ? Info : TriangleAlert;
              return (
                <li key={i} className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm leading-relaxed ${TONE[f.tone]}`}>
                  <Icon className="w-4 h-4 shrink-0 mt-0.5" /> <span className="min-w-0 break-words">{f.text}</span>
                </li>
              );
            })}
            {!result.findings.length && <li className="text-sm">{t3('Chưa có kết quả để phân tích. Hãy làm hoặc chơi xong phần trên rồi bấm "Phân tích lại". Báo cáo tải lúc này chỉ ghi lại nội dung đang hiện trên màn hình.', 'There is no result to analyse yet. Finish the activity above, then press "Analyse again". A report saved now only records what is on screen.', '还没有可分析的结果。请先完成上方的练习，再点击“重新分析”。现在保存的报告只记录屏幕上的内容。')}</li>}
          </ul>
          {result.levers && result.levers.length > 1 && (
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold">{t3('Thông số nào ảnh hưởng nhiều nhất', 'Which settings matter most', '哪些参数影响最大')}</h3>
              {result.levers.slice(0, 5).map((l, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] sm:grid-cols-[minmax(0,18rem)_1fr_auto] items-center gap-2 text-xs">
                  <span className="truncate" title={l.label}>{l.label}</span>
                  <span className="h-3 rounded bg-white dark:bg-ink-900 border border-sky-100 dark:border-ink-800 overflow-hidden">
                    <span className="block h-full bg-[#146EBE]" style={{ width: `${Math.max(2, l.share * 100)}%` }} />
                  </span>
                  <span className="w-10 text-right tabular-nums font-semibold">{Math.round(l.share * 100)}%</span>
                </div>
              ))}
            </div>
          )}

          {preview}

          <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-3 sm:p-4 space-y-3">
            <h3 className="text-sm font-bold">{t3('Tải báo cáo về máy', 'Save the report to your device', '将报告保存到本机')}</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              <input value={name} maxLength={80} onChange={(e) => { remembered.name = e.target.value; setName(e.target.value); }} aria-label={t3('Họ tên', 'Name', '姓名')} placeholder={t3('Họ tên (không bắt buộc)', 'Name (optional)', '姓名（可选）')} className={field} autoComplete="off" />
              <input value={group} maxLength={80} onChange={(e) => { remembered.group = e.target.value; setGroup(e.target.value); }} aria-label={groupLabel ?? t3('Lớp hoặc mã số sinh viên', 'Class or student ID', '班级或学号')} placeholder={groupLabel ?? t3('Lớp, mã số sinh viên (không bắt buộc)', 'Class or student ID (optional)', '班级、学号（可选）')} className={field} autoComplete="off" />
            </div>
            <textarea value={comment} maxLength={3000} onChange={(e) => setComment(e.target.value)} rows={2} aria-label={t3('Nhận định của bạn', 'Your own assessment', '你的看法')} placeholder={t3('Nhận định của bạn về kết quả này (không bắt buộc, sẽ có mục riêng trong báo cáo)', 'Your own reading of this result (optional, gets its own section)', '你对结果的看法（可选，将在报告中单独列出）')} className={field} />
            {ownAi && (
              <div className="space-y-2">
                <button type="button" onClick={askAi} disabled={aiBusy} className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 dark:border-violet-800 text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 disabled:opacity-60 px-3 py-2 text-xs font-bold">
                  {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />} {t3('Thêm nhận xét của AI bằng key của bạn', 'Add AI comments with your own key', '用你的密钥添加 AI 点评')}
                </button>
                <p className="text-[11px] text-ink-500">{t3('Chỉ khi bấm nút này, số liệu phân tích mới được gửi tới nhà cung cấp AI của bạn. Họ tên và nhận định của bạn không được gửi.', 'Only when you press this button do the figures go to your AI provider. Your name and comments are not sent.', '仅在点击此按钮时，分析数据才会发送给你的 AI 服务商。姓名和看法不会发送。')}</p>
                {ai && <div className="rounded-lg border border-violet-200 dark:border-violet-900 p-3 text-sm whitespace-pre-wrap leading-relaxed">{ai.text}</div>}
              </div>
            )}
            {!ownAi && (
              <p className="text-xs text-ink-600 dark:text-ink-400 inline-flex items-start gap-1.5">
                <Bot className="w-4 h-4 shrink-0 text-violet-600" />
                {aiPart ? t3('Báo cáo sẽ kèm nhận xét AI ở khung bên dưới.', 'The report will include the AI comments from the box below.', '报告将附上下方的 AI 点评。') : t3('Muốn có thêm nhận xét của AI, hãy bấm nút ở khung bên dưới (cần key AI của bạn) rồi tải báo cáo.', 'For AI comments as well, use the button in the box below (needs your own AI key), then save the report.', '如需 AI 点评，请先点击下方按钮（需要你的 AI 密钥），再保存报告。')}
              </p>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <button type="button" onClick={() => save('pdf')} disabled={Boolean(saving)} className={saveBtn}><Printer className="w-4 h-4 text-red-600" /> PDF</button>
              <button type="button" onClick={() => save('docx')} disabled={Boolean(saving)} className={saveBtn}>{saving === 'docx' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4 text-blue-600" />} Word</button>
              <button type="button" onClick={() => save('xlsx')} disabled={Boolean(saving)} className={saveBtn}><FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Excel</button>
              <button type="button" onClick={() => save('html')} disabled={Boolean(saving)} className={saveBtn}><Download className="w-4 h-4 text-amber-600" /> HTML</button>
            </div>
            {saved && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{saved}</p>}
            {err && (
              <p className="text-xs text-amber-800 dark:text-amber-300">
                {err}{' '}
                {ownAi && <Link to="/ai-lab/" className="underline font-bold">{t3('Mở Trợ lý AI', 'Open AI Lab', '打开 AI 实验室')}</Link>}
              </p>
            )}
            <p className="text-[11px] text-ink-500">{t3('Báo cáo được tạo ngay trên máy bạn. VNEconomics không nhận và không lưu bản nào, nên hãy giữ tệp cẩn thận.', 'The report is created on your device. VNEconomics never receives or stores a copy, so keep the file safe.', '报告在你的设备上生成，VNEconomics 不接收也不保存副本，请妥善保管文件。')}</p>
          </div>
        </div>
      )}
      <span className="sr-only" lang={lang}>{busy ? t3('Đang phân tích', 'Analysing', '分析中') : ''}</span>
    </section>
  );
};
