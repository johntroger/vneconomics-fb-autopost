/** Bài 1–2: đọc đường link · hộp thư giả mạo. */
import React, { useEffect, useMemo, useState } from 'react';
import { Inbox, Link2, Mail, MessageCircle, MessageSquare, Phone, RotateCcw, ScanSearch, Target } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SA_QUIZZES } from './saContent.ts';
import { type Channel, FLAG_TEXT, LINK_DRILL, MESSAGES } from './saData.ts';
import { alarmPrecision, analyzeUrl, detection, FLAG_LEVEL, type UrlReport } from './saModels.ts';
import { Assumption, btnGhost, btnPrimary, C, Choice, CompareTable, Explain, fmtNum, ICON, inputCls, type LessonProps, LineChart, Note, p100, Pill, SectionCard, Slider, Stat, t3, TriQuiz, TryIt } from './saUi.tsx';

/** Địa chỉ được tô màu theo vai trò; chỉ là chữ, không bấm được. */
const UrlView: React.FC<{ url: string; r: UrlReport }> = ({ url, r }) => {
  const at = r.owner ? url.toLowerCase().lastIndexOf(r.owner, url.length - r.rest.length) : -1;
  if (at < 0) return <code className="font-mono text-sm break-all">{url}</code>;
  return (
    <code className="font-mono text-sm sm:text-base break-all">
      <span className="text-ink-500">{url.slice(0, at)}</span>
      <mark className="bg-amber-200 dark:bg-amber-700 text-ink-950 dark:text-white font-bold rounded px-0.5">{url.slice(at, at + r.owner.length)}</mark>
      <span className="text-ink-500">{url.slice(at + r.owner.length)}</span>
    </code>
  );
};

const Flags: React.FC<{ r: UrlReport }> = ({ r }) => (
  <ul className="space-y-1.5">
    {r.flags.map((f) => (
      <li key={f} className="flex items-start gap-2 text-sm">
        <Pill tone={FLAG_LEVEL[f]}>{FLAG_LEVEL[f] === 'bad' ? t3('Nguy hiểm', 'Danger', '危险') : t3('Đáng ngờ', 'Suspicious', '可疑')}</Pill>
        <span>{tx(FLAG_TEXT[f])}</span>
      </li>
    ))}
  </ul>
);

export const LinkLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [url, setUrl] = useState('https://cachepbank.example.xac-thuc-otp.test/dang-nhap');
  const [official, setOfficial] = useState('cachepbank.example');
  const r = useMemo(() => analyzeUrl(url, official), [url, official]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const answered = answers.length > i;
  const over = answers.length >= LINK_DRILL.length && i >= LINK_DRILL.length;
  const item = LINK_DRILL[Math.min(i, LINK_DRILL.length - 1)];
  const score = answers.filter((a, k) => a === LINK_DRILL[k].real).length;

  useEffect(() => {
    // Không đưa link người học dán vào bản tóm tắt gửi AI
    onSummary(`Link-reading drill with invented .example/.test domains: ${answers.length}/${LINK_DRILL.length} answered, ${score} correct. Wrong ones: ${answers.map((a, k) => (a === LINK_DRILL[k].real ? '' : LINK_DRILL[k].url)).filter(Boolean).join(' ; ') || 'none'}.`);
  }, [answers, score, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Quy tắc một dòng', 'The one-line rule', '一句话规则')}>
        <p>{t3('Tìm dấu / đầu tiên sau https://, rồi đọc ngược về bên trái. Phần tên ngay trước dấu đó là chủ thật. Mọi thứ đứng trước nữa, kể cả tên ngân hàng, ai cũng tự đặt được.', 'Find the first slash after https:// and read leftwards. The name right before it is the real owner. Anything further left, including a bank’s name, can be made up by anyone.', '找到 https:// 之后的第一个斜杠，再向左读。紧挨着它的名字才是真正的所有者。更左边的内容，包括银行名称，任何人都能随意设置。')}</p>
        <p>{t3('Ngoại lệ: với đuôi hai tầng như com.vn hay gov.vn, tên chủ là ba phần cuối. Đuôi gov.vn chỉ cấp cho cơ quan nhà nước.', 'One exception: with two-part endings such as com.vn or gov.vn, the owner is the last three parts. The gov.vn ending is reserved for state bodies.', '例外：com.vn、gov.vn 这类两级后缀，所有者是最后三段。gov.vn 只分配给国家机关。')}</p>
      </Explain>

      <SectionCard title={t3('Mổ xẻ một địa chỉ', 'Take an address apart', '拆解一个网址')} icon={<ScanSearch className={ICON} />}>
        <div className="grid lg:grid-cols-[2fr_1fr] gap-3">
          <label className="block space-y-1 text-xs font-semibold">
            <span>{t3('Link cần kiểm tra', 'Link to check', '待检查的链接')}</span>
            <input className={`${inputCls} font-mono`} value={url} onChange={(e) => setUrl(e.target.value)} spellCheck={false} autoCapitalize="none" autoCorrect="off" maxLength={2000} />
          </label>
          <label className="block space-y-1 text-xs font-semibold">
            <span>{t3('Tên miền thật bạn đã biết (nếu có)', 'The real domain, if you know it', '你已知的真实域名（可选）')}</span>
            <input className={`${inputCls} font-mono`} value={official} onChange={(e) => setOfficial(e.target.value)} spellCheck={false} autoCapitalize="none" autoCorrect="off" maxLength={200} />
          </label>
        </div>
        {r.ok ? (
          <div className="space-y-3">
            <div className="rounded-lg bg-paper-100 dark:bg-ink-900 px-3 py-2.5">
              <UrlView url={url.trim()} r={r} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Stat label={t3('Chủ thật của trang', 'Real owner', '真正的所有者')} value={<span className="break-all">{r.owner || '—'}</span>} />
              <Stat label={t3('Phần đặt thêm phía trước', 'Prefix anyone can set', '可随意设置的前缀')} value={<span className="break-all">{r.sub || '—'}</span>} />
            </div>
            {r.flags.length > 0 ? (
              <Flags r={r} />
            ) : (
              <Note tone="info">{r.sameOwner ? t3('Đúng tên miền bạn đã nhập. Nếu bạn chắc tên miền đó là thật thì link này về đúng chỗ.', 'It matches the domain you entered. If you are sure that domain is real, this link goes to the right place.', '与您输入的域名一致。如果确定该域名为真，这个链接就指向正确的地方。') : t3('Chưa thấy dấu hiệu lạ, nhưng điều đó không chứng minh trang an toàn. Hãy so với tên miền chính thức do bạn tự tìm.', 'No warning signs found, which does not prove the site is safe. Compare it with the official domain you looked up yourself.', '未发现异常，但这并不证明网站安全。请与你自己查到的官方域名比较。')}</Note>
            )}
          </div>
        ) : (
          <Note>{t3('Hãy dán một địa chỉ web, ví dụ abc.example/trang.', 'Paste a web address, such as abc.example/page.', '请粘贴一个网址，例如 abc.example/page。')}</Note>
        )}
        <Assumption>{t3('Công cụ chỉ đọc chữ trong địa chỉ ngay trên trình duyệt của bạn. Nó không mở link, không gửi link đi đâu và không tra danh sách đen.', 'The tool only reads the text of the address in your browser. It does not open the link, send it anywhere or check a blacklist.', '该工具只在浏览器中读取网址文字，不会打开链接、不会发送，也不查询黑名单。')}</Assumption>
      </SectionCard>

      <SectionCard title={t3('10 link: thật hay giả?', '10 links: real or fake?', '10 个链接：真还是假？')} icon={<Link2 className={ICON} />} right={<span className="text-xs font-bold tabular-nums">{Math.min(i + 1, LINK_DRILL.length)}/{LINK_DRILL.length} · {t3('đúng', 'correct', '答对')} {score}</span>}>
        {!over ? (
          <div className="space-y-3">
            <p className="text-sm">
              {t3('Tên miền chính thức là', 'The official domain is', '官方域名是')} <code className="font-mono font-bold">{item.official}</code>
            </p>
            <div className="rounded-lg bg-paper-100 dark:bg-ink-900 px-3 py-3">
              {answered ? <UrlView url={item.url} r={analyzeUrl(item.url, item.official)} /> : <code className="font-mono text-sm sm:text-base break-all">{item.url}</code>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Choice disabled={answered} active={answered && answers[i]} onClick={() => setAnswers((a) => [...a, true])}>{t3('Thật', 'Real', '真')}</Choice>
              <Choice disabled={answered} active={answered && !answers[i]} onClick={() => setAnswers((a) => [...a, false])}>{t3('Giả', 'Fake', '假')}</Choice>
            </div>
            {answered && (
              <>
                <Note tone={answers[i] === item.real ? 'good' : 'warn'}>
                  <b>{answers[i] === item.real ? t3('Đúng.', 'Correct.', '正确。') : item.real ? t3('Sai, link này thật.', 'No, this one is real.', '错，这个是真的。') : t3('Sai, link này giả.', 'No, this one is fake.', '错，这个是假的。')}</b> {tx(item.why)}
                </Note>
                <button type="button" className={btnPrimary} onClick={() => setI(i + 1)}>{i + 1 < LINK_DRILL.length ? t3('Link tiếp theo', 'Next link', '下一个链接') : t3('Xem kết quả', 'See the result', '查看结果')}</button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <Note tone={score >= 9 ? 'good' : 'info'}>{t3(`Bạn đúng ${score}/10.`, `You got ${score} out of 10.`, `你答对 ${score}/10。`)} {score >= 9 ? t3('Mắt rất tốt. Nhưng link chữ Nga cho thấy tự gõ địa chỉ vẫn chắc hơn nhìn kỹ.', 'A sharp eye. Yet the Cyrillic link shows that typing the address beats looking closely.', '眼力很好。但俄文字母链接说明，自己输入网址比仔细看更可靠。') : t3('Làm lại và luôn tìm dấu / đầu tiên trước khi nhìn tên thương hiệu.', 'Try again, and always find the first slash before looking at the brand.', '再试一次，先找第一个斜杠，再看品牌名。')}</Note>
            <button type="button" className={btnGhost} onClick={() => { setAnswers([]); setI(0); }}><RotateCcw className="w-3.5 h-3.5" /> {t3('Làm lại', 'Try again', '重做')}</button>
          </div>
        )}
      </SectionCard>
      <TryIt>{t3('Gõ https://cachepbank.example@trang-khac.test vào ô kiểm tra. Phần nào được tô vàng?', 'Type https://cachepbank.example@other-page.test into the checker. Which part turns yellow?', '在检查框输入 https://cachepbank.example@other-page.test，哪一部分会变黄？')}</TryIt>
      <TriQuiz items={SA_QUIZZES.link} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const CHANNEL_ICON: Record<Channel, React.ComponentType<{ className?: string }>> = { sms: MessageSquare, email: Mail, chat: MessageCircle, call: Phone };

export const InboxLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const [base, setBase] = useState(5);
  const n = Object.keys(ans).length;
  const over = n === MESSAGES.length;
  const scams = MESSAGES.filter((m) => m.scam);
  const real = MESSAGES.filter((m) => !m.scam);
  const hits = scams.filter((m) => ans[m.id] === true).length;
  const alarms = real.filter((m) => ans[m.id] === true).length;
  const d = detection(hits, scams.length, alarms, real.length);
  const channel: Record<Channel, string> = { sms: 'SMS', email: 'Email', chat: t3('Tin nhắn chat', 'Chat message', '聊天消息'), call: t3('Cuộc gọi', 'Phone call', '电话') };
  const kind = d.criterion < -0.35 ? 'wary' : d.criterion > 0.35 ? 'trusting' : 'balanced';
  const precision = alarmPrecision(base / 100, d.hitRate, d.falseRate);

  useEffect(() => {
    onSummary(over ? `Phishing inbox: 12 messages (7 scams, 5 genuine). Hit rate ${(d.hitRate * 100).toFixed(0)}%, false alarm rate ${(d.falseRate * 100).toFixed(0)}%, d-prime ${d.dPrime.toFixed(2)}, criterion ${d.criterion.toFixed(2)}. At a base rate of ${base}% scams, an alarm is right ${(precision * 100).toFixed(0)}% of the time.` : `Phishing inbox: ${n}/12 messages sorted so far.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ans, base, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Hai loại sai lầm', 'Two kinds of mistake', '两种错误')}>
        <p>{t3('Tin lầm tin giả thì mất tiền. Nghi lầm tin thật thì lỡ việc. Người giỏi không phải người nghi mọi thứ, mà là người tách được hai loại.', 'Trusting a fake costs money. Doubting a real one costs opportunities. Skill is not suspecting everything but telling the two apart.', '误信假消息会丢钱，误疑真消息会误事。高手不是怀疑一切，而是能把两者分开。')}</p>
      </Explain>
      <SectionCard title={t3('Hộp thư của bạn hôm nay', 'Your inbox today', '你今天的收件箱')} icon={<Inbox className={ICON} />} right={<span className="text-xs font-bold tabular-nums">{n}/{MESSAGES.length}</span>}>
        <div className="grid lg:grid-cols-2 gap-3 items-start">
          {MESSAGES.map((m) => {
            const a = ans[m.id];
            const Icon = CHANNEL_ICON[m.channel];
            const ok = a === m.scam;
            return (
              <article key={m.id} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3.5 space-y-2.5">
                <header className="flex items-center gap-2 text-xs">
                  <Icon className="w-4 h-4 shrink-0 text-ink-500" />
                  <span className="font-bold break-all">{tx(m.from)}</span>
                  <span className="ml-auto text-ink-500 whitespace-nowrap">{channel[m.channel]}</span>
                </header>
                <p className="text-sm leading-relaxed break-words">{tx(m.body)}</p>
                {a === undefined ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className={btnGhost} onClick={() => setAns((s) => ({ ...s, [m.id]: true }))}>{t3('Lừa đảo', 'Scam', '诈骗')}</button>
                    <button type="button" className={btnGhost} onClick={() => setAns((s) => ({ ...s, [m.id]: false }))}>{t3('Bình thường', 'Genuine', '正常')}</button>
                  </div>
                ) : (
                  <Note tone={ok ? 'good' : 'warn'}>
                    <b>{ok ? t3('Đúng, ', 'Right, ', '正确，') : t3('Chưa đúng, ', 'Not quite, ', '不对，')}{m.scam ? t3('đây là lừa đảo.', 'this is a scam.', '这是诈骗。') : t3('tin này bình thường.', 'this one is genuine.', '这条是正常的。')}</b> {tx(m.clue)}
                  </Note>
                )}
              </article>
            );
          })}
        </div>
      </SectionCard>

      {over && (
        <SectionCard title={t3('Mắt bạn tinh đến đâu?', 'How sharp is your eye?', '你的眼力如何？')} icon={<Target className={ICON} />} right={<button type="button" className={btnGhost} onClick={() => setAns({})}><RotateCcw className="w-3.5 h-3.5" /> {t3('Làm lại', 'Try again', '重做')}</button>}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Stat label={t3('Bắt trúng tin giả', 'Scams caught', '识破诈骗')} value={`${hits}/${scams.length}`} tone={d.hitRate >= 0.85 ? 'good' : 'bad'} />
            <Stat label={t3('Báo nhầm tin thật', 'False alarms', '误报')} value={`${alarms}/${real.length}`} tone={alarms <= 1 ? 'good' : 'bad'} />
            <Stat label={t3('Khả năng phân biệt d′', 'Sensitivity d′', '辨别力 d′')} value={fmtNum(d.dPrime, 2)} hint={t3('0 là đoán mò, trên 2 là tốt', '0 is guessing, above 2 is good', '0 为瞎猜，2 以上为好')} />
            <Stat label={t3('Xu hướng', 'Leaning', '倾向')} value={kind === 'wary' ? t3('Đa nghi', 'Suspicious', '多疑') : kind === 'trusting' ? t3('Dễ tin', 'Trusting', '轻信') : t3('Cân bằng', 'Balanced', '均衡')} hint={`c = ${fmtNum(d.criterion, 2)}`} />
          </div>
          <Slider label={t3('Trong đời thật, bao nhiêu phần tin nhắn là lừa đảo?', 'In real life, what share of messages are scams?', '现实中诈骗消息占多大比例？')} value={base} min={1} max={60} onChange={setBase} display={`${base}%`} />
          <LineChart
            series={[{ points: Array.from({ length: 60 }, (_, k) => [k + 1, alarmPrecision((k + 1) / 100, d.hitRate, d.falseRate) * 100] as [number, number]), color: C.blue, label: t3('Khi bạn báo động, khả năng đúng là lừa đảo', 'When you raise an alarm, chance it really is a scam', '你报警时确为诈骗的概率') }]}
            dots={[{ x: base, y: precision * 100, color: C.red, label: p100(precision) }]}
            yMin={0}
            yMax={100}
            xFmt={(v) => `${fmtNum(v, 0)}%`}
            yFmt={(v) => `${fmtNum(v, 0)}%`}
            ariaLabel={t3('Độ chính xác của báo động theo tỷ lệ tin lừa đảo', 'Alarm precision by share of scams', '报警准确率随诈骗占比变化')}
          />
          <CompareTable
            head={[t3('Trong 1.000 tin', 'In 1,000 messages', '1,000 条消息中'), t3('Bạn báo động', 'You flag', '你报警'), t3('Bạn cho qua', 'You let through', '你放过')]}
            rows={[
              [t3('Lừa đảo', 'Scams', '诈骗'), fmtNum(base * 10 * d.hitRate, 0), fmtNum(base * 10 * (1 - d.hitRate), 0)],
              [t3('Bình thường', 'Genuine', '正常'), fmtNum((1000 - base * 10) * d.falseRate, 0), fmtNum((1000 - base * 10) * (1 - d.falseRate), 0)],
            ]}
          />
          <Assumption>{t3('Chỉ 12 tin nên kết quả mang tính luyện tập. d′ và c được hiệu chỉnh theo phương pháp log-linear để tránh vô cực khi đúng hết.', 'With only 12 messages this is practice, not a diagnosis. d′ and c use the log-linear correction so a perfect score does not become infinite.', '仅 12 条消息，结果只供练习。d′ 与 c 采用对数线性校正，避免全对时出现无穷大。')}</Assumption>
        </SectionCard>
      )}
      <TriQuiz items={SA_QUIZZES.inbox} onPass={onPass} done={done} />
    </div>
  );
};
