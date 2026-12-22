/** Bài 9: hồ sơ thiên kiến cá nhân, quy tắc tự bảo vệ, mã kết quả và bảng tổng hợp cả lớp. */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCopy, Download, GraduationCap, ListChecks, Trash2, UserRound } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { classCsv, classStats, encodeResults, parseClass, TESTS, type Results, type TestId } from './bhModels.ts';
import { BH_BASE, BH_MODULES, BH_QUIZZES, BH_RULES } from './bhContent.ts';
import { ACCENT, Assumption, btnGhost, btnPrimary, clearResults, CompareTable, fmtNum, formatResult, inputCls, LEVEL_COLORS, LevelBadge, levelName, loadResults, Note, SectionCard, Stat, t3, TriQuiz, TryIt, type LessonProps } from './bhUi.tsx';

const RULES_KEY = 'vne_behavior_rules_v1';
export const testName = (id: TestId): string =>
  ({
    anchor: t3('Neo giá', 'Anchoring', '锚定'),
    loss: t3('Sợ mất mát', 'Loss aversion', '损失厌恶'),
    frame: t3('Cách diễn đạt và may rủi', 'Framing and risk', '框架与风险'),
    over: t3('Tự tin quá mức', 'Overconfidence', '过度自信'),
    disposition: t3('Bán lời giữ lỗ', 'Disposition effect', '处置效应'),
    shopping: t3('Bẫy mua sắm', 'Shopping traps', '购物陷阱'),
    present: t3('Thiên lệch hiện tại', 'Present bias', '现时偏好'),
    sunk: t3('Chi phí chìm', 'Sunk costs', '沉没成本'),
  })[id];
const unitNote = (id: TestId): string =>
  ({
    anchor: t3('0 là không bị kéo, 1 là theo mốc hoàn toàn', '0 no pull, 1 follows the anchor', '0 无牵引，1 完全跟随'),
    loss: t3('cần được λ đồng để bù mất 1 đồng', 'λ won to make up for 1 lost', '赢 λ 才能抵消输 1'),
    frame: t3('số khuynh hướng thể hiện', 'patterns shown', '表现出的倾向数'),
    over: t3('khoảng 90% trúng đáp án, nên khoảng 9', '90% ranges that hit; aim for about 9', '九成区间命中数，应约为 9'),
    disposition: t3('PGR trừ PLR', 'PGR minus PLR', 'PGR 减 PLR'),
    shopping: t3('tình huống bị cách bày hàng đẩy', 'situations where the layout moved you', '受陈列影响的情境数'),
    present: t3('1 là nhất quán, nhỏ hơn 1 là thiên về hôm nay', '1 is consistent, below 1 favours today', '1 为一致，小于 1 偏向今天'),
    sunk: t3('muốn đi tiếp hơn khi đã tốn nhiều, thang 100', 'keener to go on after spending more, out of 100', '花费多时更想继续的程度，满分 100'),
  })[id];

async function copyText(s: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    return false;
  }
}

const Copy: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  useEffect(() => setState('idle'), [text]);
  return (
    <button type="button" className={btnPrimary} onClick={async () => setState((await copyText(text)) ? 'ok' : 'fail')}>
      <ClipboardCopy className="w-3.5 h-3.5" />
      {state === 'ok' ? t3('Đã chép', 'Copied', '已复制') : state === 'fail' ? t3('Không chép được, hãy bôi đen rồi chép', 'Could not copy; select the text instead', '无法复制，请手动选中') : label}
    </button>
  );
};

/** Lớp giả lập để xem thử bảng tổng hợp khi chưa có mã thật. */
const SAMPLE = Array.from({ length: 12 }, (_, i) =>
  encodeResults(`${t3('Mẫu', 'Sample', '示例')} ${i + 1}`, {
    anchor: [0.52, 0.31, 0.08, 0.64, 0.27, 0.45, 0.12, 0.71, 0.38, 0.22, -0.05, 0.49][i],
    loss: [2.2, 1.6, 1.1, 2.9, 1.9, 2.4, 1.3, 3.8, 2.0, 1.5, 0.9, 2.6][i],
    frame: [3, 2, 1, 4, 2, 3, 0, 3, 2, 1, 2, 3][i],
    over: [4, 5, 7, 3, 6, 4, 8, 2, 5, 6, 9, 4][i],
    disposition: [0.31, 0.12, -0.08, 0.42, 0.2, 0.05, -0.15, 0.36, 0.18, 0.09, 0.27, -0.02][i],
    shopping: [2, 1, 0, 3, 2, 4, 1, 3, 2, 1, 0, 2][i],
    present: [0.93, 1, 0.98, 0.84, 0.95, 0.9, 1.02, 0.8, 0.97, 1, 0.99, 0.91][i],
    sunk: [12.5, 5, 0, 30, 10, 17.5, -2.5, 25, 7.5, 2.5, 0, 15][i],
  }),
).join('\n');

const ClassBoard: React.FC = () => {
  const [text, setText] = useState('');
  const { rows, bad } = useMemo(() => parseClass(text), [text]);
  const download = () => {
    const url = URL.createObjectURL(new Blob(['\ufeff', classCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'behavioral-lab-class.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <SectionCard title={t3('Dành cho giảng viên: tổng hợp cả lớp', 'For lecturers: class summary', '教师专用：全班汇总')} icon={<GraduationCap className={`w-5 h-5 ${ACCENT}`} />}>
      <p className="text-sm max-w-3xl">{t3('Dán mã của sinh viên, mỗi dòng một mã. Có thể dán nguyên đoạn chat, phần chữ trước mã sẽ được bỏ qua. Dữ liệu chỉ nằm trên máy này và mất khi đóng trang.', 'Paste student codes, one per line. You can paste a chat excerpt; text before each code is ignored. The data stays on this device and is gone when you close the page.', '粘贴学生代码，每行一个。可直接粘贴聊天内容，代码前的文字会被忽略。数据只在本机，关闭页面即消失。')}</p>
      <label className="block space-y-1 text-sm font-semibold">
        <span>{t3('Mã kết quả của lớp', 'Class result codes', '班级结果代码')}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} spellCheck={false} placeholder="BH1|An|A0.42|L2.1|F2|O4" className={`${inputCls} font-mono !text-xs`} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnGhost} onClick={() => setText(SAMPLE)}>{t3('Xem thử với lớp mẫu', 'Try a sample class', '用示例班级试试')}</button>
        <button type="button" className={btnGhost} disabled={!rows.length} onClick={download}><Download className="w-3.5 h-3.5" /> {t3('Tải CSV', 'Download CSV', '下载 CSV')}</button>
        {text && <button type="button" className={btnGhost} onClick={() => setText('')}><Trash2 className="w-3.5 h-3.5" /> {t3('Xóa', 'Clear', '清空')}</button>}
      </div>
      {text.trim() && (
        <p className="text-sm font-semibold">
          {t3(`Đọc được ${rows.length} mã.`, `${rows.length} codes read.`, `已读取 ${rows.length} 个代码。`)} {bad > 0 && <span className="text-red-700 dark:text-red-400">{t3(`${bad} dòng không có mã hợp lệ.`, `${bad} lines had no valid code.`, `${bad} 行没有有效代码。`)}</span>}
        </p>
      )}
      {rows.length > 0 && (
        <>
          <div className="space-y-2">
            {TESTS.map((id) => {
              const s = classStats(rows, id);
              if (!s.n) return null;
              return (
                <div key={id} className="grid sm:grid-cols-[11rem_1fr] gap-x-3 gap-y-1 items-center">
                  <span className="text-sm font-semibold">{testName(id)}</span>
                  <div className="flex h-6 rounded-md overflow-hidden gap-0.5" role="img" aria-label={`${testName(id)}: ${s.levels.map((n, l) => `${levelName(l as 0 | 1 | 2)} ${n}`).join(', ')}`}>
                    {s.levels.map((n, l) => n > 0 && (
                      <span key={l} className="flex items-center justify-center text-xs font-bold text-white" style={{ width: `${(n / s.n) * 100}%`, background: ['#047857', '#B45309', '#B91C1C'][l] }}>{n}</span>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {([0, 1, 2] as const).map((l) => (
                <span key={l} className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: LEVEL_COLORS[l] }} /> {levelName(l)}</span>
              ))}
              <span className="text-ink-500">{t3('số người ở mỗi mức', 'people at each level', '各水平人数')}</span>
            </div>
          </div>
          <CompareTable
            head={[t3('Thí nghiệm', 'Experiment', '实验'), t3('Số người', 'People', '人数'), t3('Trung bình', 'Mean', '均值'), t3('Trung vị', 'Median', '中位数'), t3('Sai số chuẩn', 'Standard error', '标准误')]}
            rows={TESTS.map((id) => ({ id, s: classStats(rows, id) })).filter((x) => x.s.n).map(({ id, s }) => [testName(id), s.n, fmtNum(s.mean, 2), fmtNum(s.median, 2), s.n > 1 ? `± ${fmtNum(s.se, 2)}` : '—'])}
          />
          <Note tone="info">{t3('Khoảng tin cậy 95% xấp xỉ trung bình cộng trừ hai lần sai số chuẩn. Nếu khoảng đó của chỉ số neo không chứa 0, cả lớp thật sự bị mốc kéo.', 'The 95% confidence interval is roughly the mean plus or minus two standard errors. If that range for the anchoring index excludes 0, the class really was pulled by the numbers.', '95% 置信区间约为均值加减两倍标准误。若锚定指数的区间不含 0，说明全班确实受到参考数牵引。')}</Note>
        </>
      )}
      <TryIt>{t3('Bài tập: tải CSV, kiểm tra xem người sợ mất nhiều hơn có bán lời giữ lỗ nhiều hơn không.', 'Assignment: download the CSV and test whether more loss-averse students also keep their losers longer.', '作业：下载 CSV，检验损失厌恶更强的人是否更倾向于卖盈持亏。')}</TryIt>
    </SectionCard>
  );
};

export const ProfileLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [r, setR] = useState<Results>(loadResults);
  const [name, setName] = useState('');
  const [rules, setRules] = useState<TestId[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(RULES_KEY) || '[]') as string[];
      return TESTS.filter((t) => v.includes(t));
    } catch {
      return [];
    }
  });
  const toggle = (id: TestId) => {
    const next = rules.includes(id) ? rules.filter((x) => x !== id) : [...rules, id];
    setRules(next);
    try {
      localStorage.setItem(RULES_KEY, JSON.stringify(next));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const have = TESTS.filter((t) => r[t] !== undefined);
  const code = encodeResults(name, r);
  const chosen = TESTS.filter((t) => rules.includes(t));
  useEffect(() => {
    onSummary(have.length ? `Bias profile from 8 short tests: ${have.map((t) => `${t}=${(r[t] as number).toFixed(2)}`).join(', ')}. (anchor 0-1 scale; loss = lambda; frame patterns of 4; over = hits of 10 at 90% confidence; disposition = PGR-PLR; shopping switches of 6; present = beta; sunk = points of 100.) Rules chosen: ${chosen.join(', ') || 'none'}.` : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r, rules, onSummary]);
  return (
    <div className="space-y-4">
      <SectionCard
        title={t3('Hồ sơ của bạn', 'Your profile', '你的档案')}
        icon={<UserRound className={`w-5 h-5 ${ACCENT}`} />}
        right={
          have.length > 0 && (
            <button type="button" className={btnGhost} onClick={() => { clearResults(); setR({}); }}>
              <Trash2 className="w-3.5 h-3.5" /> {t3('Xóa mọi kết quả', 'Delete all results', '删除全部结果')}
            </button>
          )
        }
      >
        <div className="max-w-xs"><Stat label={t3('Thí nghiệm đã có kết quả', 'Experiments with a result', '已有结果的实验')} value={`${have.length}/${TESTS.length}`} /></div>
        <ul className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {TESTS.map((id) => {
            const v = r[id];
            const slug = BH_MODULES.find((m) => m.id === id)?.slug;
            return (
              <li key={id} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-1 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`${BH_BASE}${slug}/`} className="font-bold hover:underline">{testName(id)}</Link>
                  {v !== undefined && <LevelBadge id={id} value={v} />}
                </div>
                {v === undefined ? (
                  <Link to={`${BH_BASE}${slug}/`} className={`font-semibold underline ${ACCENT}`}>{t3('Chưa có, làm ngay', 'No result yet, take it now', '尚无结果，立即参与')}</Link>
                ) : (
                  <>
                    <p className="text-lg font-bold tabular-nums">{formatResult(id, v)}</p>
                    <p className="text-xs text-ink-500">{unitNote(id)}</p>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <Assumption>{t3('Các mức Ít, Vừa, Nhiều do trang tự đặt để dễ đọc, không phải chuẩn tâm lý học. Mỗi bài chỉ có 4 đến 15 câu nên làm lại có thể ra khác.', 'The Low, Moderate and High levels are set by this site for easy reading; they are not psychological norms. Each test is short, so a retake may differ.', '较低、中等、较高为本站为便于阅读而设，并非心理学常模。每项测试较短，重做结果可能不同。')}</Assumption>
      </SectionCard>
      <SectionCard title={t3('Chọn quy tắc tự bảo vệ', 'Choose rules to protect yourself', '选择自我保护规则')} icon={<ListChecks className={`w-5 h-5 ${ACCENT}`} />}>
        <p className="text-sm">{t3('Chọn 2 hoặc 3 quy tắc bạn thật sự sẽ dùng, rồi chép vào ghi chú hoặc dán cạnh màn hình.', 'Pick 2 or 3 rules you will really use, then copy them to your notes or stick them by your screen.', '选出 2 至 3 条你真正会用的规则，复制到备忘录或贴在屏幕旁。')}</p>
        <div className="grid md:grid-cols-2 gap-2">
          {TESTS.map((id) => (
            <label key={id} className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm cursor-pointer ${rules.includes(id) ? 'border-[#86198F] bg-fuchsia-50 dark:bg-fuchsia-950/30' : 'border-paper-300 dark:border-ink-700'}`}>
              <input type="checkbox" checked={rules.includes(id)} onChange={() => toggle(id)} className="mt-0.5 w-4 h-4 accent-[#86198F]" />
              <span><strong>{testName(id)}.</strong> {tx(BH_RULES[id])}</span>
            </label>
          ))}
        </div>
        {chosen.length > 0 && <Copy text={chosen.map((id, i) => `${i + 1}. ${tx(BH_RULES[id])}`).join('\n')} label={t3(`Chép ${chosen.length} quy tắc`, `Copy ${chosen.length} rules`, `复制 ${chosen.length} 条规则`)} />}
      </SectionCard>
      <SectionCard title={t3('Mã kết quả để nộp cho giảng viên', 'Your result code for the lecturer', '提交给教师的结果代码')} icon={<ClipboardCopy className={`w-5 h-5 ${ACCENT}`} />}>
        {have.length ? (
          <div className="space-y-3 max-w-2xl">
            <label className="block text-sm font-semibold space-y-1">
              <span>{t3('Tên hoặc bí danh (không bắt buộc)', 'Name or alias (optional)', '姓名或代号（可选）')}</span>
              <input type="text" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </label>
            <code className="block rounded-lg bg-ink-950 text-sky-200 text-xs px-3 py-2 break-all select-all">{code}</code>
            <Copy text={code} label={t3('Chép mã', 'Copy code', '复制代码')} />
            <p className="text-xs text-ink-500">{t3('Mã chỉ gồm tên bạn nhập và các con số kết quả, không có từng câu trả lời.', 'The code holds only the name you typed and the result figures, not your individual answers.', '代码仅含你输入的名称与结果数字，不含逐题答案。')}</p>
          </div>
        ) : (
          <Note tone="info">{t3('Làm ít nhất một thí nghiệm để có mã.', 'Take at least one experiment to get a code.', '至少完成一个实验即可获得代码。')}</Note>
        )}
      </SectionCard>
      <ClassBoard />
      <TriQuiz items={BH_QUIZZES.profile} onPass={onPass} done={done} />
    </div>
  );
};
