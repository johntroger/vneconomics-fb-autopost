/** Bài 7–8: Kiểm toán trích dẫn với Crossref · Khai báo AI, liêm chính và đóng góp CRediT. */
import React, { useEffect, useMemo, useState } from 'react';
import { BookCheck, ExternalLink, FileText, Gavel, Loader2, Scale, Users } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { auditAcademicManuscript, SAMPLE_MANUSCRIPTS, type VietnameseAuthorStyle } from '../academicCouncilService.ts';
import { AC_QUIZZES, type Tri } from './acContent.ts';
import { findingZh } from './acZh.ts';
import { checkReferences, type RefCheck, type RefStatus } from './crossref.ts';
import { btnGhost, btnPrimary, CopyButton, Explain, inputCls, Note, Pill, SectionCard, Seg, Stat, Toggle, TriQuiz, TryIt, type LessonProps, type Tone } from './acUi.tsx';

const RETRACTED_SAMPLE = {
  id: 'retracted',
  body: 'Myc has been proposed as a therapeutic target in osteosarcoma (Feng et al., 2020). Trust shapes online purchase decisions (Gefen et al., 2003). Technology acceptance rests on perceived usefulness (Davis, 1989).',
  refs: 'Feng, W., et al. (2020). Myc is a prognostic biomarker and potential therapeutic target in osteosarcoma. Therapeutic Advances in Medical Oncology, 12. https://doi.org/10.1177/1758835920922055\nGefen, D., Karahanna, E., & Straub, D. W. (2003). Trust and TAM in online shopping: An integrated model. MIS Quarterly, 27(1), 51-90.\nDavis, F. D. (1989). Perceived usefulness, perceived ease of use, and user acceptance of information technology. MIS Quarterly, 13(3), 319-340. https://doi.org/10.2307/30036519',
};
const SAMPLE_ZH: Record<string, string> = { student_apa_traps: '示例 1：学生论文的 APA 7 错误', ai_slop_q1: '示例 2：套话与虚假 DOI', clean_q1_benchmark: '示例 3：规范稿件' };
const SAMPLE_SHORT: Record<string, Tri> = {
  student_apa_traps: { vi: 'Mẫu 1: Khóa luận nhiều lỗi APA', en: 'Sample 1: Thesis with APA errors', zh: SAMPLE_ZH.student_apa_traps },
  ai_slop_q1: { vi: 'Mẫu 2: Sáo rỗng và DOI giả', en: 'Sample 2: Stock phrases and a fake DOI', zh: SAMPLE_ZH.ai_slop_q1 },
  clean_q1_benchmark: { vi: 'Mẫu 3: Bản thảo chuẩn', en: 'Sample 3: Clean manuscript', zh: SAMPLE_ZH.clean_q1_benchmark },
};

const STATUS: Record<RefStatus, { tone: Tone; label: Tri; note: Tri }> = {
  ok: { tone: 'good', label: { vi: 'Khớp', en: 'Match', zh: '匹配' }, note: { vi: 'Tiêu đề và năm khớp với Crossref.', en: 'Title and year match Crossref.', zh: '标题与年份与 Crossref 一致。' } },
  mismatch: { tone: 'bad', label: { vi: 'Lệch', en: 'Mismatch', zh: '不符' }, note: { vi: 'DOI này thuộc về bài khác hoặc sai năm. Sửa DOI hoặc kiểm tra xem nguồn có thật không.', en: 'This DOI belongs to another paper or the year is wrong. Fix the DOI or check that the source is real.', zh: '该 DOI 属于另一篇论文或年份有误。请更正 DOI 或核实文献是否真实。' } },
  retracted: { tone: 'bad', label: { vi: 'ĐÃ BỊ RÚT', en: 'RETRACTED', zh: '已撤稿' }, note: { vi: 'Crossref ghi nhận bài này đã bị rút. Đọc thông báo rút bài và thay nguồn khác.', en: 'Crossref records this paper as retracted. Read the notice and use another source.', zh: 'Crossref 显示该论文已被撤稿。请阅读撤稿声明并更换文献。' } },
  notfound: { tone: 'bad', label: { vi: 'Không có DOI này', en: 'DOI not found', zh: 'DOI 不存在' }, note: { vi: 'Crossref không có DOI này. Có thể là DOI bịa, gõ sai, hoặc do cơ quan khác cấp.', en: 'Crossref has no such DOI. It may be invented, mistyped or registered elsewhere.', zh: 'Crossref 没有该 DOI。可能是编造、误写或由其他机构注册。' } },
  suggest: { tone: 'info', label: { vi: 'Thiếu DOI', en: 'Missing DOI', zh: '缺少 DOI' }, note: { vi: 'Tìm thấy bài trùng tiêu đề. Kiểm tra rồi thêm DOI này vào danh mục:', en: 'Found a paper with the same title. Check it, then add this DOI:', zh: '找到标题相同的论文。核对后可补充此 DOI：' } },
  nomatch: { tone: 'warn', label: { vi: 'Chưa tìm thấy', en: 'No match', zh: '未找到' }, note: { vi: 'Không có bài khớp rõ trong Crossref. Sách và tạp chí trong nước thường như vậy; hãy tự mở nguồn để xác nhận.', en: 'No clear match in Crossref. This is common for books and local journals; open the source yourself to confirm.', zh: 'Crossref 中没有明确匹配。书籍和本地期刊常见此情况，请自行打开来源确认。' } },
  error: { tone: 'warn', label: { vi: 'Lỗi mạng', en: 'Network error', zh: '网络错误' }, note: { vi: 'Chưa tra được, chưa kết luận gì. Thử lại sau.', en: 'The lookup failed, so nothing is concluded. Try again.', zh: '查询失败，暂无结论。请重试。' } },
};

export const CitationLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [body, setBody] = useState(SAMPLE_MANUSCRIPTS[0].bodyText);
  const [refs, setRefs] = useState(SAMPLE_MANUSCRIPTS[0].referenceList);
  const [style, setStyle] = useState<VietnameseAuthorStyle>('full_name_vn');
  const [checks, setChecks] = useState<RefCheck[] | null>(null);
  const [busy, setBusy] = useState(false);
  const audit = useMemo(() => auditAcademicManuscript({ bodyText: body, referenceList: refs, vnAuthorStyle: style }), [body, refs, style]);
  const lines = useMemo(() => refs.split(/\r?\n+/).map((l) => l.trim()).filter((l) => l.length > 8), [refs]);
  useEffect(() => setChecks(null), [refs]);
  const MAX = 40;

  const run = async () => {
    setBusy(true);
    setChecks([]);
    try {
      setChecks(await checkReferences(lines.slice(0, MAX), setChecks));
    } finally {
      setBusy(false);
    }
  };
  const count = (s: RefStatus[]) => (checks ?? []).filter((c) => s.includes(c.status)).length;

  useEffect(() => {
    onSummary(`Citation audit: ${audit.inTextCitations.length} in-text citations, ${audit.referenceEntriesCount} references. Orphans: ${audit.orphanInText.join('; ') || 'none'}. Unused references: ${audit.unusedReferences.length}. APA issues: ${audit.apaViolationsCount}. Cliches: ${audit.aiClichesFound.join(', ') || 'none'}. Overclaims: ${audit.hedgingFlagsFound.join(', ') || 'none'}. ${checks ? `Crossref: ${checks.map((c) => `${c.line.slice(0, 40)} -> ${c.status}`).join(' | ')}` : 'Crossref check not run.'}`);
  }, [audit, checks, onSummary]);

  const pick = (b: string, r: string) => {
    setBody(b);
    setRefs(r);
  };
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Danh mục tài liệu là nơi hội đồng kiểm tra độ thật đầu tiên', en: 'The reference list is where examiners first test honesty', zh: '参考文献是评审最先检验真实性的地方' })}>
        <p>
          {tx({
            vi: 'Công cụ AI có thể tạo ra tài liệu trông rất thật: đúng kiểu APA, có DOI, có tên tạp chí, nhưng không tồn tại. Hướng dẫn liêm chính của Bộ Khoa học và Công nghệ (Quyết định 2557/QĐ-BKHCN, 2026) nêu rõ không được dùng AI để tạo tài liệu tham khảo không có thật. Kiểm tra ba lớp: có khớp giữa bài và danh mục không, DOI có đúng bài không, bài có bị rút chưa.',
            en: 'AI tools can produce very realistic references, in APA style with a DOI and a journal name, that do not exist. Vietnam’s Ministry of Science and Technology integrity guidance (Decision 2557/QD-BKHCN, 2026) bars using AI to create fictitious references. Check three layers: do text and list agree, does the DOI point to that paper, and has the paper been retracted?',
            zh: 'AI 工具能生成非常逼真的参考文献：APA 格式、有 DOI、有期刊名，但并不存在。越南科技部诚信指引（第 2557/QD-BKHCN 号决定，2026）明确禁止用 AI 编造文献。请检查三层：正文与列表是否一致、DOI 是否指向该论文、论文是否已被撤稿。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Bài và danh mục tài liệu', en: 'Text and references', zh: '正文与参考文献' })} icon={<FileText className="w-5 h-5 text-[#0F766E]" />}>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_MANUSCRIPTS.map((s) => (
            <button key={s.id} type="button" className={btnGhost} onClick={() => pick(s.bodyText, s.referenceList)}>
              {tx(SAMPLE_SHORT[s.id])}
            </button>
          ))}
          <button type="button" className={btnGhost} onClick={() => pick(RETRACTED_SAMPLE.body, RETRACTED_SAMPLE.refs)}>
            {tx({ vi: 'Mẫu 4: Bài bị rút và DOI sai', en: 'Sample 4: Retracted paper and wrong DOI', zh: '示例 4：撤稿论文与错误 DOI' })}
          </button>
          <button type="button" className={btnGhost} onClick={() => pick('', '')}>{tx({ vi: 'Xóa để dán bài của tôi', en: 'Clear and paste mine', zh: '清空并粘贴我的稿件' })}</button>
        </div>
        <div className="grid lg:grid-cols-2 gap-3">
          <label className="block text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Phần thân bài', en: 'Body text', zh: '正文' })}</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={9} className={`${inputCls} leading-relaxed`} />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>{tx({ vi: 'Danh mục tài liệu, mỗi mục một dòng', en: 'References, one per line', zh: '参考文献，每行一条' })}</span>
            <textarea value={refs} onChange={(e) => setRefs(e.target.value)} rows={9} className={`${inputCls} leading-relaxed`} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {tx({ vi: 'Tên tác giả Việt', en: 'Vietnamese author names', zh: '越南作者姓名' })}
          <Seg size="xs" options={[{ id: 'full_name_vn' as const, label: 'Nguyễn Văn An' }, { id: 'surname_initial_intl' as const, label: 'Nguyen, V. A.' }]} value={style} onChange={setStyle} />
        </div>
      </SectionCard>

      <SectionCard
        title={tx({ vi: 'Đối chiếu từng mục với Crossref', en: 'Check every entry against Crossref', zh: '逐条与 Crossref 核对' })}
        icon={<BookCheck className="w-5 h-5 text-[#0F766E]" />}
        right={
          <button type="button" onClick={run} disabled={busy || !lines.length} className={btnPrimary}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookCheck className="w-4 h-4" />} {tx({ vi: `Kiểm ${Math.min(MAX, lines.length)} mục`, en: `Check ${Math.min(MAX, lines.length)} entries`, zh: `核对 ${Math.min(MAX, lines.length)} 条` })}
          </button>
        }
      >
        {lines.length > MAX && <p className="text-xs text-ink-500">{tx({ vi: `Mỗi lần kiểm ${MAX} mục đầu.`, en: `The first ${MAX} entries are checked at a time.`, zh: `每次核对前 ${MAX} 条。` })}</p>}
        {!checks && <p className="text-sm text-ink-600 dark:text-ink-400">{tx({ vi: 'Bấm nút để gửi từng dòng tài liệu tới Crossref. Phần thân bài không được gửi đi.', en: 'Press the button to send each reference line to Crossref. The body text is not sent.', zh: '点击按钮把每条文献发送给 Crossref。正文不会被发送。' })}</p>}
        {checks && (
          <div className="space-y-3" aria-live="polite">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'Khớp', en: 'Match', zh: '匹配' })} value={count(['ok'])} tone="good" />
              <Stat label={tx({ vi: 'DOI sai hoặc không có', en: 'Wrong or missing DOI record', zh: 'DOI 错误或不存在' })} value={count(['mismatch', 'notfound'])} tone={count(['mismatch', 'notfound']) ? 'bad' : 'default'} />
              <Stat label={tx({ vi: 'Bài đã bị rút', en: 'Retracted', zh: '已撤稿' })} value={count(['retracted'])} tone={count(['retracted']) ? 'bad' : 'default'} />
              <Stat label={tx({ vi: 'Tự kiểm tra thêm', en: 'Check by hand', zh: '需人工核实' })} value={count(['suggest', 'nomatch', 'error'])} />
            </div>
            <ul className="divide-y divide-paper-200 dark:divide-ink-800">
              {checks.map((c, i) => {
                const s = STATUS[c.status];
                return (
                  <li key={i} className="py-2.5 space-y-1 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="shrink-0"><Pill tone={s.tone}>{tx(s.label)}</Pill></span>
                      <span className="min-w-0 break-words">{c.line}</span>
                    </div>
                    <p className="text-xs text-ink-600 dark:text-ink-400">
                      {tx(s.note)}{' '}
                      {c.work && c.status !== 'ok' && c.status !== 'nomatch' && (
                        <a href={`https://doi.org/${c.work.doi}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F766E] dark:text-teal-400 break-words">
                          {c.work.title} ({c.work.year ?? '—'}){c.work.journal ? `, ${c.work.journal}` : ''} · https://doi.org/{c.work.doi} <ExternalLink className="inline w-3 h-3" />
                        </a>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </SectionCard>

      <SectionCard title={tx({ vi: 'Lỗi trong bài và hình thức APA 7', en: 'Text problems and APA 7 format', zh: '正文问题与 APA 7 格式' })} icon={<Scale className="w-5 h-5 text-[#0F766E]" />}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Trích dẫn trong bài', en: 'In-text citations', zh: '正文引用' })} value={audit.inTextCitations.length} />
          <Stat label={tx({ vi: 'Trích dẫn mồ côi', en: 'Orphan citations', zh: '孤立引用' })} value={audit.orphanInText.length} tone={audit.orphanInText.length ? 'bad' : 'good'} />
          <Stat label={tx({ vi: 'Tài liệu không được trích', en: 'Uncited references', zh: '未被引用的文献' })} value={audit.unusedReferences.length} tone={audit.unusedReferences.length ? 'bad' : 'good'} />
          <Stat label={tx({ vi: 'Lỗi hình thức APA', en: 'APA format issues', zh: 'APA 格式问题' })} value={audit.apaViolationsCount} tone={audit.apaViolationsCount ? 'bad' : 'good'} />
        </div>
        {audit.findings.length ? (
          <ul className="space-y-2">
            {[...audit.findings]
              .sort((a, b) => ['critical', 'major', 'minor'].indexOf(a.severity) - ['critical', 'major', 'minor'].indexOf(b.severity))
              .map((f, i) => {
                const zh = findingZh(f);
                return (
                  <li key={`${f.id}-${i}`}>
                    <Note tone={f.severity === 'critical' ? 'bad' : f.severity === 'major' ? 'warn' : 'info'}>
                      <strong className="break-words">{tx({ vi: f.titleVi, en: f.titleEn, zh: zh.title })}</strong>
                      <span className="block text-xs mt-0.5">{tx({ vi: f.detailVi, en: f.detailEn, zh: zh.detail })}</span>
                    </Note>
                  </li>
                );
              })}
          </ul>
        ) : (
          <Note tone="good">{tx({ vi: 'Không thấy lỗi nào trong các quy tắc đã kiểm.', en: 'No problems found under the rules checked.', zh: '在所检查的规则中未发现问题。' })}</Note>
        )}
        <p className="text-xs text-ink-500">{tx({ vi: 'Cụm từ sáo rỗng chỉ là gợi ý về văn phong, không phải bằng chứng bài do AI viết.', en: 'Stock phrases are style hints, not evidence that AI wrote the text.', zh: '套话仅为文风提示，并非 AI 撰写的证据。' })}</p>
        <TryIt>{tx({ vi: 'Chọn Mẫu 4 rồi đối chiếu Crossref: ba tài liệu đều trông chuẩn APA. Mục nào bị rút, mục nào mang DOI của bài khác, mục nào thiếu DOI?', en: 'Load Sample 4 and run the Crossref check: all three entries look like proper APA. Which is retracted, which carries another paper’s DOI, and which lacks one?', zh: '载入示例 4 并核对 Crossref：三条看上去都符合 APA。哪条已撤稿，哪条用了别的论文的 DOI，哪条缺 DOI？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.citation} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8: AI và liêm chính ─────────────── */

type Verdict = 'ok' | 'disclose' | 'no';
const V_LABEL: Record<Verdict, Tri> = {
  ok: { vi: 'Được làm', en: 'Allowed', zh: '可以' },
  disclose: { vi: 'Được, phải khai báo', en: 'Allowed if disclosed', zh: '可以，但须披露' },
  no: { vi: 'Không được', en: 'Not allowed', zh: '不可以' },
};

export const ETHICS_CASES: { q: Tri; a: Verdict; why: Tri }[] = [
  { q: { vi: 'Nhờ AI sửa lỗi chính tả và dấu câu trong đoạn bạn tự viết.', en: 'You ask AI to fix spelling and punctuation in a paragraph you wrote.', zh: '请 AI 修正你自己写的段落中的拼写与标点。' }, a: 'ok', why: { vi: 'Phần lớn nhà xuất bản không bắt khai công cụ sửa lỗi cơ bản. Nếu trường bạn quy định khác thì theo trường.', en: 'Most publishers do not require disclosure of basic proofreading. If your university says otherwise, follow it.', zh: '多数出版商不要求披露基础校对工具。若学校另有规定，以学校为准。' } },
  { q: { vi: 'Nhờ AI viết lại toàn bộ phần tổng quan từ gạch đầu dòng của bạn, bạn đọc và sửa lại.', en: 'AI rewrites your whole literature review from bullet points; you read and revise it.', zh: 'AI 根据你的要点重写整篇文献综述，你再阅读修改。' }, a: 'disclose', why: { vi: 'AI đã tạo ra câu chữ của bài. Phải khai công cụ, mục đích, phần áp dụng, và bạn chịu trách nhiệm từng câu.', en: 'AI produced the wording. Declare the tool, purpose and sections, and take responsibility for every sentence.', zh: 'AI 生成了文字。须披露工具、用途与涉及部分，并对每句话负责。' } },
  { q: { vi: 'Thiếu 80 phiếu nên nhờ AI sinh thêm phiếu trả lời cho giống mẫu thật.', en: 'You are 80 responses short, so AI generates extra ones resembling the real sample.', zh: '缺 80 份问卷，于是让 AI 生成与真实样本相似的答卷。' }, a: 'no', why: { vi: 'Đây là ngụy tạo dữ liệu, thuộc nhóm vi phạm nghiêm trọng. Hãy tính lại lực thống kê với số phiếu có thật.', en: 'This is data fabrication, a serious violation. Recompute power with the responses you really have.', zh: '这是伪造数据，属于严重违规。请用真实问卷数重新计算功效。' } },
  { q: { vi: 'Dùng dữ liệu tổng hợp để thử mã phân tích, và nói rõ đó là dữ liệu tổng hợp.', en: 'You use synthetic data to test your analysis code and say clearly it is synthetic.', zh: '用合成数据测试分析代码，并明确说明是合成数据。' }, a: 'disclose', why: { vi: 'Hợp lệ khi được gắn nhãn rõ và không đưa vào làm bằng chứng thực nghiệm.', en: 'Legitimate when clearly labelled and never presented as empirical evidence.', zh: '只要明确标注且不作为实证证据，就是合理的。' } },
  { q: { vi: 'AI gợi ý 15 tài liệu tham khảo, bạn đưa thẳng vào danh mục cho kịp nộp.', en: 'AI suggests 15 references and you paste them straight in to meet the deadline.', zh: 'AI 推荐了 15 篇文献，你为赶截止日期直接粘贴进列表。' }, a: 'no', why: { vi: 'Hướng dẫn của Bộ KH&CN không cho dùng nội dung AI chưa kiểm chứng làm tài liệu tham khảo. Phải mở, đọc và xác nhận từng nguồn.', en: 'Ministry guidance bars using unverified AI output as references. Open, read and confirm each source.', zh: '科技部指引禁止将未经核实的 AI 内容用作参考文献。必须逐一打开、阅读并确认。' } },
  { q: { vi: 'Dùng AI viết mã R chạy mô hình, bạn kiểm tra lại kết quả bằng phần mềm khác.', en: 'AI writes the R code for your model and you verify results in other software.', zh: '用 AI 编写 R 代码运行模型，并用其他软件核对结果。' }, a: 'disclose', why: { vi: 'Khai trong phần phương pháp để người khác lặp lại được, kèm mã nguồn nếu có thể.', en: 'State it in the methods so others can reproduce the work, with the code if possible.', zh: '在方法部分说明，以便他人复现，并尽可能附上代码。' } },
  { q: { vi: 'Bạn được mời bình duyệt và dán bản thảo mật vào chatbot công cộng để tóm tắt.', en: 'Invited as a reviewer, you paste the confidential manuscript into a public chatbot for a summary.', zh: '受邀审稿时，你把保密稿件粘贴到公共聊天机器人中求摘要。' }, a: 'no', why: { vi: 'Bản thảo đang bình duyệt là tài liệu mật. Tải lên công cụ bên ngoài là làm lộ công trình của người khác.', en: 'A manuscript under review is confidential. Uploading it to an outside tool leaks someone else’s work.', zh: '在审稿件属于保密材料。上传到外部工具等于泄露他人成果。' } },
  { q: { vi: 'Ghi tên trưởng khoa vào danh sách tác giả dù người đó không tham gia.', en: 'You list the dean as an author although they did not take part.', zh: '把未参与的院长列为作者。' }, a: 'no', why: { vi: 'Đây là tác giả danh dự, một dạng ghi sai tư cách tác giả. Nếu có hỗ trợ khác thì đưa vào lời cảm ơn.', en: 'This is gift authorship, a form of false authorship. Other support belongs in the acknowledgements.', zh: '这是挂名作者，属于虚假署名。其他支持应写入致谢。' } },
  { q: { vi: 'Dịch bài của chính mình từ tiếng Việt sang tiếng Anh bằng AI rồi rà lại thuật ngữ.', en: 'You translate your own paper from Vietnamese to English with AI and check the terminology.', zh: '用 AI 把自己的论文从越南语译成英语，并核对术语。' }, a: 'disclose', why: { vi: 'Khai công cụ dịch. Nếu bản tiếng Việt đã đăng, phải xin phép và ghi rõ là bản dịch để tránh đăng trùng.', en: 'Declare the tool. If the Vietnamese version is published, get permission and label it a translation to avoid duplicate publication.', zh: '须披露翻译工具。若越南语版已发表，须获许可并注明为译文，以免重复发表。' } },
  { q: { vi: 'Thử 6 mô hình, chỉ một mô hình ra p < 0,05 nên chỉ báo cáo mô hình đó và viết như đã định từ đầu.', en: 'You try six models, one gives p < 0.05, and you report only that one as if planned.', zh: '尝试六个模型，只有一个 p < 0.05，于是只报告它并写成事先计划好的。' }, a: 'no', why: { vi: 'Đây là bóp méo kết quả nghiên cứu. Hãy báo cáo cả 6 và ghi rõ phần nào là khám phá.', en: 'This distorts the findings. Report all six and mark what was exploratory.', zh: '这是歪曲研究结果。应报告全部六个，并注明哪些是探索性分析。' } },
];

const AI_USES: { id: string; label: Tri }[] = [
  { id: 'lang', label: { vi: 'sửa ngôn ngữ và văn phong', en: 'language and style editing', zh: '语言与文风润色' } },
  { id: 'translate', label: { vi: 'dịch thuật', en: 'translation', zh: '翻译' } },
  { id: 'ideas', label: { vi: 'gợi ý dàn ý', en: 'outlining ideas', zh: '构思提纲' } },
  { id: 'search', label: { vi: 'hỗ trợ tìm tài liệu', en: 'assisting the literature search', zh: '辅助文献检索' } },
  { id: 'code', label: { vi: 'viết mã phân tích dữ liệu', en: 'writing data analysis code', zh: '编写数据分析代码' } },
  { id: 'figure', label: { vi: 'tạo hình minh họa', en: 'creating illustrations', zh: '制作插图' } },
];

const CREDIT: [string, string, string][] = [
  ['Conceptualization', 'Hình thành ý tưởng', '构思'],
  ['Methodology', 'Phương pháp', '方法论'],
  ['Software', 'Phần mềm', '软件'],
  ['Validation', 'Kiểm chứng', '验证'],
  ['Formal analysis', 'Phân tích', '形式分析'],
  ['Investigation', 'Thu thập dữ liệu', '调查'],
  ['Resources', 'Nguồn lực', '资源'],
  ['Data curation', 'Quản lý dữ liệu', '数据管理'],
  ['Writing – original draft', 'Viết bản thảo đầu', '撰写初稿'],
  ['Writing – review & editing', 'Góp ý và chỉnh sửa', '审阅与编辑'],
  ['Visualization', 'Trực quan hóa', '可视化'],
  ['Supervision', 'Hướng dẫn', '指导'],
  ['Project administration', 'Quản lý đề tài', '项目管理'],
  ['Funding acquisition', 'Tìm kinh phí', '经费获取'],
];

export const EthicsLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [ans, setAns] = useState<Record<number, Verdict>>({});
  const answered = Object.keys(ans).length;
  const right = ETHICS_CASES.filter((c, i) => ans[i] === c.a).length;

  const [tool, setTool] = useState('Claude');
  const [version, setVersion] = useState('');
  const [month, setMonth] = useState(() => `${String(new Date().getMonth() + 1).padStart(2, '0')}/${new Date().getFullYear()}`);
  const [uses, setUses] = useState<string[]>(['lang']);
  const [sections, setSections] = useState('');
  const [docLang, setDocLang] = useState<'vi' | 'en'>(() => tx({ vi: 'vi', en: 'en', zh: 'en' }) as 'vi' | 'en');
  const statement = useMemo(() => {
    const list = AI_USES.filter((u) => uses.includes(u.id)).map((u) => u.label[docLang]);
    const name = `${tool.trim() || '[…]'}${version.trim() ? ` (${version.trim()})` : ''}`;
    if (!list.length) return docLang === 'vi' ? 'Tác giả không sử dụng công cụ AI tạo sinh trong quá trình thực hiện và viết công trình này.' : 'The authors did not use generative AI tools in conducting or writing this work.';
    return docLang === 'vi'
      ? `Khai báo sử dụng AI: Trong quá trình thực hiện công trình này, tác giả đã dùng ${name}, tháng ${month}, để ${list.join(', ')}${sections.trim() ? `, tại phần ${sections.trim()}` : ''}. Tác giả đã kiểm tra, chỉnh sửa nội dung sau khi dùng công cụ và chịu hoàn toàn trách nhiệm về công trình. Công cụ AI không được dùng để tạo dữ liệu, kết quả hoặc tài liệu tham khảo.`
      : `Declaration of generative AI use: During the preparation of this work the author(s) used ${name} in ${month} for ${list.join(', ')}${sections.trim() ? ` in the following section(s): ${sections.trim()}` : ''}. After using this tool, the author(s) reviewed and edited the content as needed and take full responsibility for the work. AI tools were not used to generate data, results or references.`;
  }, [tool, version, month, uses, sections, docLang]);

  const [authors, setAuthors] = useState<{ name: string; roles: number[] }[]>([
    { name: 'Nguyễn Văn An', roles: [0, 1, 4, 8] },
    { name: 'Trần Thị Bình', roles: [5, 7, 9] },
  ]);
  const credit = authors.filter((a) => a.name.trim() && a.roles.length).map((a) => `${a.name.trim()}: ${a.roles.map((r) => CREDIT[r][0]).join(', ')}`).join('. ');

  useEffect(() => {
    onSummary(`Integrity cases answered ${answered}/${ETHICS_CASES.length}, correct ${right}. AI-use statement draft: ${statement}`);
  }, [answered, right, statement, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Quy định đang áp dụng ở Việt Nam', en: 'Rules in force in Vietnam', zh: '越南现行规定' })}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <a href="https://www.vietnamplus.vn/bo-gd-dt-ban-hanh-quy-dinh-ve-su-dung-ai-trong-dao-tao-nghien-cuu-khoa-hoc-post1121996.vnp" target="_blank" rel="noopener noreferrer" className="font-bold underline">{tx({ vi: 'Thông tư 49/2026/TT-BGDĐT', en: 'Circular 49/2026/TT-BGDDT', zh: '第 49/2026/TT-BGDDT 号通知' })}</a>
            {tx({ vi: ' (hiệu lực 15/8/2026): AI là công cụ hỗ trợ, không thay vai trò và trách nhiệm học thuật của giảng viên. Vi phạm gồm dùng AI để gian lận, đạo văn, làm sai lệch dữ liệu, nhờ người làm thay, và không khai báo việc dùng AI khi được yêu cầu. Từng trường phải ban hành quy định nội bộ.', en: ' (in force from 15 August 2026): AI is a support tool and does not replace lecturers’ academic role and responsibility. Violations include cheating with AI, plagiarism, distorting data, having others do the work, and failing to disclose AI use when required. Each institution must issue its own rules.', zh: '（2026 年 8 月 15 日生效）：AI 是辅助工具，不取代教师的学术角色与责任。违规包括用 AI 作弊、抄袭、歪曲数据、请人代做，以及在被要求时不披露 AI 使用。各校须制定内部规定。' })}
          </li>
          <li>
            <a href="https://vneconomy.vn/ban-hanh-khung-nguyen-tac-toan-dien-ve-liem-chinh-khoa-hoc.htm" target="_blank" rel="noopener noreferrer" className="font-bold underline">{tx({ vi: 'Hướng dẫn kèm Quyết định 2557/QĐ-BKHCN', en: 'Guidance under Decision 2557/QD-BKHCN', zh: '第 2557/QD-BKHCN 号决定所附指引' })}</a>
            {tx({ vi: ' (25/5/2026): không dùng AI để tạo dữ liệu giả, hình ảnh giả, tài liệu tham khảo không có thật. Hình thức xử lý từ nhắc nhở, rút bài, thu hồi kinh phí đến cấm tham gia nghiên cứu có thời hạn hoặc vô thời hạn với trường hợp nghiêm trọng.', en: ' (25 May 2026): AI must not be used to create fake data, images or references. Measures range from a warning, retraction and repayment of funds to a fixed-term or indefinite research ban in serious cases.', zh: '（2026 年 5 月 25 日）：不得用 AI 制造虚假数据、图像或参考文献。处理方式从警告、撤稿、追回经费，到严重情形下的限期或无限期禁止参与研究。' })}
          </li>
        </ul>
        <p className="text-xs text-ink-500">{tx({ vi: 'Tóm tắt theo báo chí. Khi áp dụng, hãy đọc văn bản gốc và quy định của trường bạn.', en: 'Summarised from news reports. Read the official texts and your institution’s rules before applying them.', zh: '据新闻报道概括。实际应用时请阅读官方文本与所在学校规定。' })}</p>
      </Explain>

      <SectionCard title={tx({ vi: '10 tình huống: bạn xử thế nào?', en: 'Ten cases: what is your ruling?', zh: '10 个情境：你如何判断？' })} icon={<Gavel className="w-5 h-5 text-[#0F766E]" />} right={<Pill tone={answered === ETHICS_CASES.length && right >= 8 ? 'good' : 'info'}>{right}/{ETHICS_CASES.length} {tx({ vi: 'đúng', en: 'correct', zh: '正确' })}</Pill>}>
        <ol className="space-y-3">
          {ETHICS_CASES.map((c, i) => {
            const a = ans[i];
            return (
              <li key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
                <p className="text-sm font-semibold">{i + 1}. {tx(c.q)}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['ok', 'disclose', 'no'] as Verdict[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      disabled={Boolean(a)}
                      onClick={() => setAns((s) => ({ ...s, [i]: v }))}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold ${a ? (v === c.a ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300' : v === a ? 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300' : 'border-paper-200 dark:border-ink-800 opacity-50') : 'border-paper-300 dark:border-ink-700 hover:border-[#0F766E]'}`}
                    >
                      {tx(V_LABEL[v])}
                    </button>
                  ))}
                </div>
                {a && <p className="text-sm text-ink-700 dark:text-ink-300">{tx(c.why)}</p>}
              </li>
            );
          })}
        </ol>
        {answered > 0 && <button type="button" className={btnGhost} onClick={() => setAns({})}>{tx({ vi: 'Làm lại', en: 'Start over', zh: '重做' })}</button>}
        <p className="text-xs text-ink-500">{tx({ vi: 'Đáp án theo thông lệ chung của COPE và các nhà xuất bản lớn; quy định của trường hoặc tạp chí có thể chặt hơn.', en: 'Answers follow common COPE and publisher practice; your institution or journal may be stricter.', zh: '答案依据 COPE 与主要出版商的通行做法；学校或期刊的规定可能更严格。' })}</p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Tạo đoạn khai báo dùng AI', en: 'Generate an AI-use statement', zh: '生成 AI 使用声明' })} icon={<FileText className="w-5 h-5 text-[#0F766E]" />} right={<Seg size="xs" options={[{ id: 'vi' as const, label: 'Tiếng Việt' }, { id: 'en' as const, label: 'English' }]} value={docLang} onChange={setDocLang} />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {(
            [
              [tx({ vi: 'Công cụ', en: 'Tool', zh: '工具' }), tool, setTool, ''],
              [tx({ vi: 'Phiên bản', en: 'Version', zh: '版本' }), version, setVersion, tx({ vi: 'ghi đúng tên mô hình đã dùng', en: 'exact model name', zh: '填写所用模型名称' })],
              [tx({ vi: 'Thời gian dùng', en: 'When used', zh: '使用时间' }), month, setMonth, ''],
              [tx({ vi: 'Áp dụng ở phần', en: 'Applied to', zh: '涉及部分' }), sections, setSections, tx({ vi: 'ví dụ: 2.1, 4.3', en: 'e.g. 2.1, 4.3', zh: '如 2.1、4.3' })],
            ] as [string, string, (v: string) => void, string][]
          ).map(([l, v, set, ph]) => (
            <label key={l} className="text-xs font-semibold space-y-1">
              <span>{l}</span>
              <input value={v} placeholder={ph} onChange={(e) => set(e.target.value)} className={inputCls} />
            </label>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {AI_USES.map((u) => (
            <Toggle key={u.id} checked={uses.includes(u.id)} onChange={(x) => setUses((s) => (x ? [...s, u.id] : s.filter((k) => k !== u.id)))} label={<span className="first-letter:uppercase inline-block">{tx(u.label)}</span>} />
          ))}
        </div>
        <blockquote className="rounded-lg border-l-4 border-[#0F766E] bg-paper-100 dark:bg-ink-900 px-4 py-3 text-sm leading-relaxed">{statement}</blockquote>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={statement} />
          <span className="text-xs text-ink-500">{tx({ vi: 'Câu cuối chỉ giữ lại nếu đúng với việc bạn làm.', en: 'Keep the last sentence only if it is true for your work.', zh: '仅在属实时保留最后一句。' })}</span>
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Bảng đóng góp tác giả CRediT', en: 'CRediT author contributions', zh: 'CRediT 作者贡献' })} icon={<Users className="w-5 h-5 text-[#0F766E]" />}>
        <div className="space-y-3">
          {authors.map((a, i) => (
            <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-2">
              <div className="flex gap-2">
                <input value={a.name} aria-label={tx({ vi: 'Tên tác giả', en: 'Author name', zh: '作者姓名' })} placeholder={tx({ vi: 'Tên tác giả', en: 'Author name', zh: '作者姓名' })} onChange={(e) => setAuthors((s) => s.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className={inputCls} />
                {authors.length > 1 && <button type="button" className={btnGhost} onClick={() => setAuthors((s) => s.filter((_, j) => j !== i))}>{tx({ vi: 'Bỏ', en: 'Remove', zh: '移除' })}</button>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CREDIT.map(([en, vi, zh], r) => {
                  const on = a.roles.includes(r);
                  return (
                    <button key={en} type="button" aria-pressed={on} title={en} onClick={() => setAuthors((s) => s.map((x, j) => (j === i ? { ...x, roles: on ? x.roles.filter((k) => k !== r) : [...x.roles, r].sort((p, q) => p - q) } : x)))} className={`rounded-full border px-2.5 py-1.5 text-xs font-semibold ${on ? 'bg-[#0F766E] border-[#0F766E] text-white' : 'border-paper-300 dark:border-ink-700 hover:border-[#0F766E]'}`}>
                      {tx({ vi, en, zh })}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {authors.length < 8 && <button type="button" className={btnGhost} onClick={() => setAuthors((s) => [...s, { name: '', roles: [] }])}>{tx({ vi: 'Thêm tác giả', en: 'Add author', zh: '添加作者' })}</button>}
        </div>
        {credit && (
          <>
            <blockquote className="rounded-lg border-l-4 border-[#0F766E] bg-paper-100 dark:bg-ink-900 px-4 py-3 text-sm leading-relaxed">{credit}.</blockquote>
            <CopyButton text={`${credit}.`} />
          </>
        )}
      </SectionCard>
      <TriQuiz items={AC_QUIZZES.ethics} onPass={onPass} done={done} />
    </div>
  );
};
