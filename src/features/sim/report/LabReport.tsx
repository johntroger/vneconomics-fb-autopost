/** Bọc phần thân một bài mô phỏng, ghi lại các lần thử và gắn khung "Phân tích và báo cáo" ngay bên dưới. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguage } from '../../../core/i18n/i18nService.ts';
import { buildLabReport } from './labEngine.ts';
import { inputKey, readSnapshot, runSweep } from './reportCapture.ts';
import { ReportPanel, t3, type Result } from './ReportPanel.tsx';
import type { ReportLang, Trial } from './reportTypes.ts';

const MAX_TRIALS = 20;
export interface LabAdvice {
  text: string;
  /** Thiết lập lúc hỏi AI, để biết nhận xét còn khớp với báo cáo không. */
  summary: string;
}

const words = () => ({ on: t3('Bật', 'On', '开'), off: t3('Tắt', 'Off', '关'), choice: t3('Lựa chọn', 'Choice', '选项') });

export const LabReport: React.FC<{
  /** Đường dẫn bài, ví dụ khoi-nghiep-goi-von/dong-tien; dùng đặt tên tệp. */
  path: string;
  labName: string;
  lessonTitle: string;
  passed?: boolean;
  summary?: string;
  advice?: LabAdvice | null;
  /** Trang không có khung hỏi AI riêng. */
  ownAi?: boolean;
  children: React.ReactNode;
}> = ({ path, labName, lessonTitle, passed, summary, advice, ownAi, children }) => {
  const root = useRef<HTMLDivElement>(null);
  const trials = useRef<Trial[]>([]);
  const sweeping = useRef(false);
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [resultKey, setResultKey] = useState('');
  const [stale, setStale] = useState(false);
  const keyRef = useRef('');
  keyRef.current = resultKey;

  const note = useCallback(() => {
    const el = root.current;
    if (!el || sweeping.current) return;
    const s = readSnapshot(el, words());
    const key = inputKey(s.inputs);
    if (keyRef.current) setStale(key !== keyRef.current);
    if (!s.inputs.length || !s.stats.length) return;
    const list = trials.current.filter((x) => inputKey(x.inputs) !== key);
    trials.current = [...list, { at: Date.now(), inputs: s.inputs, stats: s.stats }].slice(-MAX_TRIALS);
  }, []);

  useEffect(() => {
    trials.current = [];
    setResult(null);
    setResultKey('');
    setStale(false);
    const el = root.current;
    if (!el) return;
    let timer = 0;
    // Chờ người dùng dừng tay rồi mới ghi, để kéo thanh trượt không thành hàng chục lần thử
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(note, 900);
    };
    const events = ['input', 'change', 'click'];
    events.forEach((e) => el.addEventListener(e, later));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => el.removeEventListener(e, later));
    };
  }, [path, note]);

  const run = async () => {
    const el = root.current;
    if (!el || sweeping.current) return;
    note();
    sweeping.current = true;
    setBusy({ done: 0, total: 0 });
    try {
      const at = new Date();
      const snapshot = readSnapshot(el, words());
      const sweep = await runSweep(el, (done, total) => setBusy({ done, total }));
      if (!el.isConnected) return;
      const input = { lang: getLanguage() as ReportLang, labName, lessonTitle, url: window.location.href.split(/[?#]/)[0], at, snapshot, sweep, trials: [...trials.current], passed };
      const first = buildLabReport(input);
      setResult({
        findings: first.findings,
        levers: first.analysis.levers.map((l) => ({ label: l.input.label, share: l.influence })),
        build: (x) => buildLabReport({ ...input, ...x }).doc,
      });
      setResultKey(inputKey(snapshot.inputs));
      setStale(false);
    } finally {
      // Các sự kiện do phép thử tạo ra vẫn đang chờ trong bộ hẹn giờ ghi lần thử
      window.setTimeout(() => {
        sweeping.current = false;
      }, 1000);
      setBusy(null);
    }
  };

  return (
    <>
      <div ref={root} className={`space-y-4 ${busy ? 'pointer-events-none opacity-70' : ''}`} aria-busy={busy ? true : undefined}>
        {children}
      </div>
      <ReportPanel
        fileName={`bao-cao-${path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`}
        intro={t3(
          'Thuật toán có sẵn đọc kết quả trên màn hình, tự đổi từng thông số để tìm yếu tố quyết định rồi soạn báo cáo. Không cần key AI, không gửi dữ liệu đi đâu.',
          'A built-in algorithm reads the results on screen, moves each setting to find what matters, and writes a report. No AI key needed and nothing leaves your device.',
          '内置算法会读取屏幕上的结果，逐一调整参数找出关键因素并生成报告。无需 AI 密钥，数据不会离开你的设备。',
        )}
        buttonLabel={t3('Phân tích kết quả của tôi', 'Analyse my result', '分析我的结果')}
        busy={busy}
        result={result}
        stale={stale}
        onRun={run}
        advice={advice ? { text: advice.text, stale: advice.summary !== summary } : null}
        ownAi={ownAi}
      />
    </>
  );
};
