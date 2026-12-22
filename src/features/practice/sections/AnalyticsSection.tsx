/** Phân tích kết quả luyện tập từ nhật ký trên trình duyệt. */
import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Upload } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { vnDayKey } from '../../game/hubModels.ts';
import { getLexiconEntries } from '../../glossary/glossaryEnrichment.ts';
import { Bar, BTN, BTN_GHOST, CARD, fmt, fmtDay } from '../../game/hub/hubUi.tsx';
import { CORE_DOMAINS, sectionPath } from '../practiceContent.ts';
import { calibration, wilson } from '../practiceModels.ts';
import { exportBackup, getAttempts, getDiagnosticTagLabel, getExamLogs, getMistakeVault, getPracticeHistory, getSrsMap, importBackup, type DiagnosticTag } from '../practiceEngine.ts';
import { confidenceName, domainName, Stat, type SectionProps } from './practiceUi.tsx';

const DAY = 86_400_000;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const H: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="font-serif text-lg font-bold">{children}</h2>;
const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-sm text-ink-700 dark:text-ink-300">{children}</p>;

/** Cột đứng một dãy số, nhãn trên cột, chú thích khi rê chuột. */
const Columns: React.FC<{ rows: { label: string; value: number; text: string; tip: string }[]; max: number; label: string }> = ({ rows, max, label }) => (
  <div role="img" aria-label={`${label}: ${rows.map((r) => r.tip).join('; ')}`} className="flex items-end gap-0.5 h-36 border-b border-paper-300 dark:border-ink-700">
    {rows.map((r, i) => (
      <div key={i} className="group relative flex-1 h-full flex flex-col justify-end items-center">
        <span className="text-[11px] tabular-nums text-ink-700 dark:text-ink-300">{r.text}</span>
        <div className="w-full max-w-[24px] rounded-t bg-[#146EBE] dark:bg-sky-500 group-hover:opacity-80" style={{ height: `${max ? (r.value / max) * 78 : 0}%` }} />
        <span className="pointer-events-none absolute bottom-full mb-1 hidden group-hover:block whitespace-nowrap rounded bg-ink-950 text-white text-xs px-2 py-1 z-10">{r.tip}</span>
      </div>
    ))}
  </div>
);

export const AnalyticsSection: React.FC<SectionProps> = ({ lang, version, refresh, notify }) => {
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const d = useMemo(() => {
    const attempts = getAttempts();
    const terms = new Set(getLexiconEntries(lang).map((e) => e.slug));
    const cards = Object.values(getSrsMap()).filter((c) => terms.has(c.slug));
    const today = vnDayKey();
    const days = Array.from({ length: 14 }, (_, i) => vnDayKey(Date.now() + i * DAY));
    const tags = new Map<DiagnosticTag, number>();
    for (const m of getMistakeVault()) tags.set(m.question.diagnosticTag, (tags.get(m.question.diagnosticTag) ?? 0) + m.mistakeCount);
    return {
      attempts,
      domains: CORE_DOMAINS.map((c) => {
        const list = attempts.filter((a) => a.d === c.id);
        const ok = list.filter((a) => a.ok).length;
        return { id: c.id, n: list.length, ok, ...wilson(ok, list.length) };
      }),
      cal: calibration(attempts),
      forecast: days.map((day) => ({ day, n: cards.filter((c) => { const k = vnDayKey(Date.parse(c.nextReviewDate) || 0); return k === day || (day === today && k < today); }).length })),
      cards: cards.length,
      exams: getExamLogs().slice(-12),
      history: getPracticeHistory(),
      tags: [...tags].sort((a, b) => b[1] - a[1]),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, lang]);

  const ok = d.attempts.filter((a) => a.ok).length;
  const week = d.attempts.filter((a) => a.t > Date.now() - 7 * DAY).length;
  const sure = d.cal.rows[2];
  const gap = Math.round(d.cal.gap * 100);

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportBackup()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `vneconomics-luyen-tap-${vnDayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {d.attempts.length === 0 ? (
        <section className={`${CARD} space-y-3`}>
          <H>{tx({ vi: 'Chưa có dữ liệu để phân tích', en: 'No data to analyse yet', zh: '暂无可分析的数据' })}</H>
          <Note>{tx({ vi: 'Trang bắt đầu ghi từng câu trả lời từ bản nâng cấp này. Làm một phiên là có số liệu đầu tiên.', en: 'Individual answers are recorded from this version on. One session gives you the first figures.', zh: '本版起开始记录每道题的作答。完成一组练习即可看到首批数据。' })}</Note>
          <Link to={sectionPath('today')} className={BTN}>{tx({ vi: 'Làm phiên hôm nay', en: "Start today's session", zh: '开始今日练习' })}</Link>
        </section>
      ) : (
        <>
          <section className={`${CARD} grid grid-cols-2 sm:grid-cols-4 gap-4`}>
            <Stat label={tx({ vi: 'Câu đã trả lời', en: 'Answers', zh: '作答数' })} value={fmt(d.attempts.length)} />
            <Stat label={tx({ vi: 'Tỷ lệ đúng', en: 'Accuracy', zh: '正确率' })} value={pct(ok / d.attempts.length)} />
            <Stat label={tx({ vi: 'Bảy ngày qua', en: 'Last 7 days', zh: '最近 7 天' })} value={fmt(week)} />
            <Stat label={tx({ vi: 'Thẻ đang học', en: 'Cards in study', zh: '学习中的卡片' })} value={fmt(d.cards)} />
          </section>
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <section className={`${CARD} space-y-4`}>
              <H>{tx({ vi: 'Tỷ lệ đúng theo lĩnh vực', en: 'Accuracy by field', zh: '各领域正确率' })}</H>
              <ul className="space-y-3.5">
                {d.domains.map((x) => (
                  <li key={x.id} className="space-y-1" title={x.n ? `${x.ok}/${x.n}, 95%: ${pct(x.lo)}–${pct(x.hi)}` : undefined}>
                    <p className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold">{domainName(x.id)}</span>
                      <span className="tabular-nums">{x.n ? `${pct(x.ok / x.n)} (${x.ok}/${x.n})` : tx({ vi: 'chưa làm', en: 'none yet', zh: '尚未作答' })}</span>
                    </p>
                    <div className="relative h-2.5 rounded bg-paper-200 dark:bg-ink-800">
                      {x.n > 0 && (
                        <>
                          <div className="absolute inset-y-0 left-0 rounded bg-[#146EBE] dark:bg-sky-500" style={{ width: pct(x.ok / x.n) }} />
                          <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink-950 dark:bg-white" style={{ left: pct(x.lo), width: `${(x.hi - x.lo) * 100}%` }} />
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Vạch mảnh là khoảng tin cậy 95%. Vạch còn dài nghĩa là số câu còn ít, chưa nên kết luận mạnh hay yếu.', en: 'The thin line is the 95% confidence interval. A long line means few answers, so hold off judging the field.', zh: '细线为 95% 置信区间。线越长表示作答越少，暂不宜下结论。' })}</p>
            </section>

            <section className={`${CARD} space-y-4`}>
              <H>{tx({ vi: 'Tự tin có đúng chỗ không', en: 'Is your confidence accurate?', zh: '自信是否准确' })}</H>
              <ul className="space-y-4">
                {d.cal.rows.map((r) => (
                  <li key={r.level} className="space-y-1.5">
                    <p className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold">{confidenceName(r.level)}</span>
                      <span className="tabular-nums">{r.n ? tx({ vi: `đúng ${pct(r.actual)} trong ${r.n} câu`, en: `${pct(r.actual)} right over ${r.n}`, zh: `${r.n} 题中正确 ${pct(r.actual)}` }) : '—'}</span>
                    </p>
                    <div className="relative h-2.5 rounded bg-paper-200 dark:bg-ink-800" title={`${tx({ vi: 'Mức quy ước', en: 'Reference', zh: '参考值' })} ${pct(r.claimed)}`}>
                      {r.n > 0 && <div className="absolute inset-y-0 left-0 rounded bg-[#146EBE] dark:bg-sky-500" style={{ width: pct(r.actual) }} />}
                      <div className="absolute -inset-y-1 w-0.5 bg-ink-950 dark:bg-white" style={{ left: pct(r.claimed) }} />
                    </div>
                  </li>
                ))}
              </ul>
              <Note>
                {d.cal.n < 20
                  ? tx({ vi: `Mới có ${d.cal.n} câu kèm mức tự tin; từ 20 câu trở lên mới đủ để nhận xét.`, en: `Only ${d.cal.n} rated answers so far; at least 20 are needed for a verdict.`, zh: `目前仅有 ${d.cal.n} 题标注了自信度，至少 20 题才能判断。` })
                  : sure.n >= 10 && sure.actual < 0.8
                    ? tx({ vi: `Khi rất chắc, bạn chỉ đúng ${pct(sure.actual)}. Đây là chỗ dễ sai mà không hay biết: hãy đọc kỹ giải thích của những câu đó.`, en: `When very sure you are right only ${pct(sure.actual)} of the time. These are the errors you will not notice, so read those explanations closely.`, zh: `非常确定时，你的正确率仅为 ${pct(sure.actual)}。这类错误最难察觉，请仔细阅读相关解析。` })
                  : gap > 7
                    ? tx({ vi: `Bạn đang tự tin quá mức khoảng ${gap} điểm phần trăm. Hãy hạ mức tự tin khi chưa giải thích được vì sao.`, en: `You are overconfident by about ${gap} percentage points. Rate lower when you cannot explain why.`, zh: `你过度自信约 ${gap} 个百分点。说不清理由时，请降低自信度。` })
                    : gap < -7
                      ? tx({ vi: `Bạn đang đánh giá thấp mình khoảng ${-gap} điểm phần trăm: biết nhiều hơn bạn nghĩ.`, en: `You underrate yourself by about ${-gap} percentage points: you know more than you think.`, zh: `你低估自己约 ${-gap} 个百分点：你懂的比想象的多。` })
                      : tx({ vi: 'Mức tự tin của bạn khá khớp với kết quả thật.', en: 'Your confidence matches your results well.', zh: '你的自信度与实际结果相当吻合。' })}
              </Note>
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({ vi: 'Vạch đứng là mức quy ước: đoán 30%, hơi chắc 65%, rất chắc 95%.', en: 'The vertical mark is the reference: guessing 30%, fairly sure 65%, very sure 95%.', zh: '竖线为参考值：猜的 30%、比较确定 65%、非常确定 95%。' })}
                {d.cal.n > 0 && ` Brier ${fmt(d.cal.brier, 2)} (${tx({ vi: '0 là hoàn hảo', en: '0 is perfect', zh: '0 为完美' })}).`}
              </p>
            </section>
          </div>
        </>
      )}

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        {d.cards > 0 && (
          <section className={`${CARD} space-y-4`}>
            <H>{tx({ vi: 'Thẻ đến hạn trong 14 ngày', en: 'Cards due over 14 days', zh: '未来 14 天到期卡片' })}</H>
            <Columns label={tx({ vi: 'Thẻ đến hạn', en: 'Cards due', zh: '到期卡片' })} max={Math.max(1, ...d.forecast.map((f) => f.n))} rows={d.forecast.map((f) => ({ label: f.day, value: f.n, text: f.n ? String(f.n) : '', tip: `${fmtDay(f.day)}: ${f.n}` }))} />
            <p className="flex justify-between text-xs text-ink-600 dark:text-ink-400 tabular-nums"><span>{tx({ vi: 'Hôm nay', en: 'Today', zh: '今天' })}</span><span>{fmtDay(d.forecast[13].day)}</span></p>
          </section>
        )}
        {d.exams.length > 0 && (
          <section className={`${CARD} space-y-4`}>
            <H>{tx({ vi: 'Điểm thi thử qua các lần', en: 'Mock exam marks', zh: '历次模拟考试成绩' })}</H>
            <Columns label={tx({ vi: 'Điểm thang 10', en: 'Mark out of 10', zh: '十分制成绩' })} max={10} rows={d.exams.map((e) => { const day = vnDayKey(e.at); const m = (e.score / e.total) * 10; return { label: day, value: m, text: fmt(m, 1), tip: `${fmtDay(day)}: ${fmt(m, 1)}/10 (${e.score}/${e.total})` }; })} />
            <p className="flex justify-between text-xs text-ink-600 dark:text-ink-400 tabular-nums"><span>{fmtDay(vnDayKey(d.exams[0].at))}</span><span>{fmtDay(vnDayKey(d.exams[d.exams.length - 1].at))}</span></p>
          </section>
        )}
        {d.tags.length > 0 && (
          <section className={`${CARD} space-y-4`}>
            <H>{tx({ vi: 'Bạn hay sai vì đâu', en: 'Why you miss questions', zh: '错误原因' })}</H>
            <ul className="space-y-3">
              {d.tags.map(([tag, n]) => (
                <li key={tag} className="space-y-1">
                  <p className="flex justify-between text-sm"><span>{getDiagnosticTagLabel(tag, lang)}</span><span className="tabular-nums">{tx({ vi: `${n} lần`, en: `${n}×`, zh: `${n} 次` })}</span></p>
                  <Bar value={n} max={d.tags[0][1]} label={getDiagnosticTagLabel(tag, lang)} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {d.history.length > 0 && (
          <section className={`${CARD} space-y-3`}>
            <H>{tx({ vi: 'Các phiên gần đây', en: 'Recent sessions', zh: '最近练习' })}</H>
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-xs text-ink-600 dark:text-ink-400">
                <tr>
                  <th className="font-semibold py-1">{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
                  <th className="font-semibold py-1">{tx({ vi: 'Lĩnh vực', en: 'Field', zh: '领域' })}</th>
                  <th className="font-semibold py-1 text-right">{tx({ vi: 'Đúng', en: 'Correct', zh: '正确' })}</th>
                  <th className="font-semibold py-1 text-right">VNE</th>
                </tr>
              </thead>
              <tbody>
                {d.history.slice(0, 8).map((h) => (
                  <tr key={h.id} className="border-t border-paper-200 dark:border-ink-800">
                    <td className="py-1.5">{fmtDay(vnDayKey(Date.parse(h.completedAt) || 0))}</td>
                    <td className="py-1.5">{CORE_DOMAINS.some((c) => c.id === h.domain) ? domainName(h.domain as never) : tx({ vi: 'Tổng hợp', en: 'Mixed', zh: '综合' })}</td>
                    <td className="py-1.5 text-right">{h.score}/{h.total}</td>
                    <td className="py-1.5 text-right">{h.pointsEarned || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      <section className={`${CARD} space-y-3`}>
        <H>{tx({ vi: 'Sao lưu và chuyển máy', en: 'Back up and move devices', zh: '备份与更换设备' })}</H>
        <Note>{tx({ vi: 'Kết quả chỉ nằm trên trình duyệt này. Tải tệp về rồi nạp ở máy khác để học tiếp.', en: 'Results live only in this browser. Download the file and load it on another device to continue.', zh: '结果仅保存在此浏览器中。下载文件并在其他设备导入即可继续。' })}</Note>
        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" onClick={download} className={BTN_GHOST}><Download className="w-4 h-4" /> {tx({ vi: 'Tải tệp sao lưu', en: 'Download backup', zh: '下载备份' })}</button>
          <button type="button" onClick={() => file.current?.click()} className={BTN_GHOST}><Upload className="w-4 h-4" /> {tx({ vi: 'Nạp tệp', en: 'Load a file', zh: '导入文件' })}</button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label={tx({ vi: 'Chọn tệp sao lưu', en: 'Choose a backup file', zh: '选择备份文件' })}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              void f?.text().then(setPending);
            }}
          />
        </div>
        {pending !== null && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">{tx({ vi: 'Tiến độ hiện có trên máy này sẽ bị thay bằng tệp. Tiếp tục?', en: 'Progress on this device will be replaced by the file. Continue?', zh: '本机现有进度将被文件替换。继续吗？' })}</span>
            <button
              type="button"
              className={BTN}
              onClick={() => {
                const good = importBackup(pending);
                setPending(null);
                notify(good, good ? tx({ vi: 'Đã nạp tiến độ từ tệp.', en: 'Progress loaded from the file.', zh: '已从文件导入进度。' }) : tx({ vi: 'Tệp không đúng định dạng, chưa thay đổi gì.', en: 'Not a valid backup file; nothing was changed.', zh: '文件格式不正确，未作更改。' }));
                refresh();
              }}
            >
              {tx({ vi: 'Thay thế', en: 'Replace', zh: '替换' })}
            </button>
            <button type="button" className={BTN_GHOST} onClick={() => setPending(null)}>{tx({ vi: 'Hủy', en: 'Cancel', zh: '取消' })}</button>
          </div>
        )}
      </section>
    </div>
  );
};
