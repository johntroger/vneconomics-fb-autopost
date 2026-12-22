/** Bài 5–7: cuộc gọi lừa đảo · mật khẩu và OTP · giờ đầu sau khi bị lừa. */
import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList, KeyRound, PhoneCall, RotateCcw, ShieldCheck, Timer, Unplug } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SA_QUIZZES } from './saContent.ts';
import { ACCOUNT_NAMES, ATTACK_TYPES, type Cover, CRACK_RATES, METHODS, type Move, REPORT_LINES, T, TALKS, type Tri } from './saData.ts';
import { type Account, breach, crackSeconds, entropyBits, FIRST_ACTIONS, type FirstAction, firstHour, PLAN_LENGTH, stillInside } from './saModels.ts';
import { Assumption, btnGhost, C, Choice, CompareTable, CopyButton, Explain, fmtNum, ICON, type LessonProps, LineChart, money, Note, p100, Pill, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from './saUi.tsx';

const ORDER: Move[][] = [['give', 'stall', 'exit'], ['stall', 'exit', 'give'], ['exit', 'give', 'stall'], ['stall', 'give', 'exit']];

export const TalkLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [id, setId] = useState(TALKS[0].id);
  const [moves, setMoves] = useState<Record<string, Move[]>>({});
  const talk = TALKS.find((x) => x.id === id) ?? TALKS[0];
  const m = moves[talk.id] ?? [];
  const lastMove = m[m.length - 1];
  const over = lastMove === 'exit' || m.length >= talk.turns.length;
  const lost = over && lastMove === 'give';
  const shown = talk.turns.slice(0, over ? m.length : m.length + 1);

  useEffect(() => {
    onSummary(`Scam-call role-play (fictional). ${TALKS.map((x) => `${x.id}: ${(moves[x.id] ?? []).join(' > ') || 'not played'}`).join('; ')}. "give" means complying, "stall" means staying on the line, "exit" means hanging up to verify.`);
  }, [moves, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Không cần thắng cuộc nói chuyện, chỉ cần rời khỏi nó', 'You do not need to win the conversation, only to leave it', '不必说赢对方，只需离开对话')}>
        <p>{t3('Kẻ gian nói chuyện này mỗi ngày hàng chục lần, còn bạn mới gặp lần đầu. Cãi lại cũng là ở lại. Hãy để ý mình thoát ra ở câu thứ mấy.', 'The scammer has this conversation dozens of times a day; it is your first. Arguing still means staying. Notice at which line you get out.', '骗子每天把这套话说几十遍，而你是第一次听。争辩也是停留。注意你在第几句脱身。')}</p>
      </Explain>
      <SectionCard title={tx(talk.title)} icon={<PhoneCall className={ICON} />} right={<button type="button" className={btnGhost} onClick={() => setMoves((s) => ({ ...s, [talk.id]: [] }))}><RotateCcw className="w-3.5 h-3.5" /> {t3('Gọi lại', 'Restart', '重来')}</button>}>
        <Seg value={id} onChange={setId} options={TALKS.map((x) => ({ id: x.id, label: tx(x.title) }))} />
        <p className="text-xs text-ink-500">{tx(talk.caller)}</p>
        <ol className="space-y-4">
          {shown.map((turn, i) => {
            const chosen = m[i];
            return (
              <li key={i} className="space-y-2">
                <p className="rounded-2xl rounded-tl-sm bg-paper-100 dark:bg-ink-900 px-4 py-3 text-sm sm:text-base max-w-3xl">{tx(turn.says)}</p>
                {chosen ? (
                  <>
                    <p className="rounded-2xl rounded-tr-sm bg-[#146EBE] text-white px-4 py-2.5 text-sm max-w-2xl ml-auto w-fit">{tx(turn.options[chosen])}</p>
                    <p className="text-sm">
                      <Pill tone="warn">{tx(turn.tactic)}</Pill> <span className="text-ink-700 dark:text-ink-300">{tx(turn.explain)}</span>
                    </p>
                  </>
                ) : (
                  <div className="grid sm:grid-cols-3 gap-2">
                    {ORDER[i % ORDER.length].map((o) => (
                      <Choice key={o} onClick={() => setMoves((s) => ({ ...s, [talk.id]: [...(s[talk.id] ?? []), o] }))}>{tx(turn.options[o])}</Choice>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {over && (
          <Note tone={lost ? 'warn' : m.length <= 2 && lastMove === 'exit' ? 'good' : 'info'}>
            <b>
              {lost
                ? t3(`Bạn mất ${money(talk.loss)}.`, `You lost ${money(talk.loss)}.`, `你损失了 ${money(talk.loss)}。`)
                : lastMove === 'exit'
                  ? t3(`Bạn thoát ra ở câu ${m.length}/${talk.turns.length}.`, `You got out at line ${m.length} of ${talk.turns.length}.`, `你在第 ${m.length}/${talk.turns.length} 句脱身。`)
                  : t3('Bạn chưa mất tiền nhưng vẫn còn trên máy. Họ sẽ mặc cả, và lần sau khó từ chối hơn.', 'No money lost yet, but you are still on the line. They will bargain, and saying no gets harder.', '你还没损失，但仍在通话中。对方会讨价还价，下次更难拒绝。')}
            </b>{' '}
            {tx(talk.check)}
          </Note>
        )}
      </SectionCard>
      <SectionCard title={t3('Ba câu để dán cạnh điện thoại', 'Three lines to keep by the phone', '贴在电话旁的三句话')} icon={<ShieldCheck className={ICON} />}>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm">
          <li>{t3('“Tôi sẽ gọi lại qua số chính thức.” Rồi cúp máy, không giải thích.', '“I will call back on the official number.” Then hang up without explaining.', '“我会拨打官方号码回电。”然后挂断，不必解释。')}</li>
          <li>{t3('Ai bảo giữ bí mật với người nhà, tôi kể ngay cho người nhà.', 'If anyone tells me to keep it from my family, I tell my family at once.', '谁让我瞒着家人，我就立刻告诉家人。')}</li>
          <li>{t3('Không đọc OTP, không cài ứng dụng, không chuyển tiền khi đang nghe máy.', 'I never read out a code, install an app or send money while on a call.', '通话时绝不念验证码、不装应用、不转账。')}</li>
        </ol>
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.talk} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

const SETS: { id: string; size: number; name: Tri }[] = [
  { id: 'digits', size: 10, name: T('Chỉ chữ số', 'Digits only', '仅数字') },
  { id: 'lower', size: 26, name: T('Chữ thường', 'Lower case', '小写字母') },
  { id: 'mixed', size: 62, name: T('Hoa, thường, số', 'Upper, lower, digits', '大小写加数字') },
  { id: 'all', size: 94, name: T('Thêm ký tự đặc biệt', 'Plus symbols', '再加符号') },
];
const span = (s: number): string => {
  if (s < 1) return t3('dưới 1 giây', 'under 1 second', '不到 1 秒');
  if (s < 60) return t3(`${fmtNum(s, 0)} giây`, `${fmtNum(s, 0)} seconds`, `${fmtNum(s, 0)} 秒`);
  if (s < 3600) return t3(`${fmtNum(s / 60, 0)} phút`, `${fmtNum(s / 60, 0)} minutes`, `${fmtNum(s / 60, 0)} 分钟`);
  if (s < 86400) return t3(`${fmtNum(s / 3600, 0)} giờ`, `${fmtNum(s / 3600, 0)} hours`, `${fmtNum(s / 3600, 0)} 小时`);
  const y = s / 31_557_600;
  if (y < 1) return t3(`${fmtNum(s / 86400, 0)} ngày`, `${fmtNum(s / 86400, 0)} days`, `${fmtNum(s / 86400, 0)} 天`);
  if (y < 1e6) return t3(`${fmtNum(y, 0)} năm`, `${fmtNum(y, 0)} years`, `${fmtNum(y, 0)} 年`);
  return t3('hơn 1 triệu năm', 'over 1 million years', '超过 100 万年');
};
const START: Account[] = [
  { id: 'email', pw: 'A', mfa: false },
  { id: 'bank', pw: 'B', mfa: true },
  { id: 'social', pw: 'A', mfa: false, resetVia: 'email' },
  { id: 'shop', pw: 'A', mfa: false, resetVia: 'email' },
  { id: 'school', pw: 'C', mfa: false, resetVia: 'email' },
  { id: 'forum', pw: 'A', mfa: false, resetVia: 'email' },
  { id: 'game', pw: 'D', mfa: false, resetVia: 'email' },
];
const PWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export const AccountLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [set, setSet] = useState('lower');
  const [len, setLen] = useState(8);
  const [words, setWords] = useState(4);
  const [accounts, setAccounts] = useState(START);
  const [leak, setLeak] = useState('forum');
  const size = (SETS.find((s) => s.id === set) ?? SETS[1]).size;
  const lost = useMemo(() => breach(accounts, leak), [accounts, leak]);
  const nLost = Object.keys(lost).length;
  const patch = (id: string, x: Partial<Account>) => setAccounts((a) => a.map((y) => (y.id === id ? { ...y, ...x } : y)));
  const how: Record<string, string> = { leak: t3('bị lộ', 'leaked', '泄露'), reuse: t3('trùng mật khẩu', 'same password', '密码相同'), reset: t3('bị đặt lại qua email', 'reset through email', '经邮箱重置') };
  const cover: Record<Cover, [Tri, 'good' | 'warn' | 'bad']> = { stop: [T('Chặn được', 'Stops it', '能阻止'), 'good'], part: [T('Một phần', 'Partly', '部分'), 'warn'], fail: [T('Không', 'No', '不能'), 'bad'] };

  useEffect(() => {
    onSummary(`Password lab (no real passwords used): random password of ${len} characters from an alphabet of ${size} = ${entropyBits(size, len).toFixed(0)} bits; ${words} random words = ${entropyBits(7776, words).toFixed(0)} bits. Breach simulation: "${leak}" leaks, ${nLost}/7 accounts fall: ${Object.entries(lost).map(([k, v]) => `${k} (${v})`).join(', ')}. Accounts with two-step login: ${accounts.filter((a) => a.mfa).map((a) => a.id).join(', ') || 'none'}.`);
  }, [len, size, words, leak, lost, nLost, accounts, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Đừng nhập mật khẩu thật vào bất kỳ “máy đo độ mạnh” nào', 'Never type a real password into any “strength meter”', '不要在任何“强度检测器”中输入真实密码')}>
        <p>{t3('Kể cả ở đây. Bài này chỉ cần độ dài và loại ký tự để tính.', 'Not here either. This lesson only needs the length and the type of characters.', '这里也一样。本课只需长度和字符类型即可计算。')}</p>
      </Explain>
      <SectionCard title={t3('Dò mất bao lâu?', 'How long to crack?', '破解要多久？')} icon={<KeyRound className={ICON} />}>
        <Seg value={set} onChange={setSet} options={SETS.map((s) => ({ id: s.id, label: tx(s.name) }))} />
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Độ dài mật khẩu ngẫu nhiên', 'Random password length', '随机密码长度')} value={len} min={4} max={20} onChange={setLen} display={fmtNum(len, 0)} />
          <Slider label={t3('Hoặc: số từ ngẫu nhiên ghép lại', 'Or: random words strung together', '或：随机词语数量')} value={words} min={2} max={8} onChange={setWords} display={fmtNum(words, 0)} hint={t3('chọn bốc thăm từ danh sách 7.776 từ', 'drawn from a list of 7,776 words', '从 7,776 个词中随机抽取')} />
        </div>
        <CompareTable
          head={[t3('Cách dò', 'Method', '方式'), t3('Lần thử mỗi giây', 'Guesses a second', '每秒尝试'), t3(`${len} ký tự`, `${len} characters`, `${len} 个字符`), t3(`${words} từ`, `${words} words`, `${words} 个词`)]}
          rows={CRACK_RATES.map((c) => [tx(c.name), fmtNum(c.rate, 0), span(crackSeconds(size, len, c.rate)), span(crackSeconds(7776, words, c.rate))])}
          strongCol={2}
        />
        <Assumption>{t3('Tốc độ là mức giả định theo bậc độ lớn: thử trực tiếp trên trang có giới hạn, và dò ngoại tuyến bằng card đồ họa khi kho mật khẩu bị lộ. Chỉ đúng với mật khẩu ngẫu nhiên. Tên, ngày sinh hay “matkhau123” bị đoán ra gần như ngay.', 'Speeds are order-of-magnitude assumptions: rate-limited guessing on a site, and offline guessing on graphics cards after a leak. They hold only for random passwords. Names, birthdays or “password123” fall almost at once.', '速度为数量级假设：网站上受限的在线尝试，以及密码库泄露后用显卡离线破解。仅适用于随机密码。姓名、生日或“password123”几乎立即被猜中。')}</Assumption>
      </SectionCard>
      <SectionCard title={t3('Một website bị lộ, chuyện gì xảy ra tiếp?', 'One website leaks. What happens next?', '一个网站泄露后会发生什么？')} icon={<Unplug className={ICON} />} right={<button type="button" className={btnGhost} onClick={() => { setAccounts(START); setLeak('forum'); }}><RotateCcw className="w-3.5 h-3.5" /> {t3('Đặt lại', 'Reset', '重置')}</button>}>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold">{t3('Nơi bị lộ mật khẩu', 'Where the leak happens', '泄露来源')}</p>
          <Seg size="xs" value={leak} onChange={setLeak} options={accounts.map((a) => ({ id: a.id, label: tx(ACCOUNT_NAMES[a.id]) }))} />
        </div>
        <ul className="grid lg:grid-cols-2 gap-2">
          {accounts.map((a) => (
            <li key={a.id} className={`rounded-xl border p-3 space-y-2 ${lost[a.id] ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30' : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'}`}>
              <div className="flex items-center gap-2 text-sm font-bold">
                {tx(ACCOUNT_NAMES[a.id])}
                <span className="ml-auto"><Pill tone={lost[a.id] ? 'bad' : 'good'}>{lost[a.id] ? how[lost[a.id]] : t3('còn giữ được', 'safe', '安全')}</Pill></span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  {t3('Mật khẩu', 'Password', '密码')}
                  <select value={a.pw} onChange={(e) => patch(a.id, { pw: e.target.value })} className="rounded border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-1.5 py-1">
                    {PWS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={a.mfa} onChange={(e) => patch(a.id, { mfa: e.target.checked })} className="w-4 h-4 accent-[#9F1239]" />
                  {t3('Khóa hai lớp', 'Two-step login', '两步验证')}
                </label>
              </div>
            </li>
          ))}
        </ul>
        <Note tone={nLost <= 1 ? 'good' : 'warn'}>{nLost <= 1 ? t3('Chỉ mất đúng nơi bị lộ. Đó là mục tiêu.', 'Only the leaked site is lost. That is the goal.', '只损失了泄露的那一处，这正是目标。') : t3(`Mất ${nLost}/7 tài khoản từ một chỗ lộ.`, `One leak costs ${nLost} of 7 accounts.`, `一处泄露导致 7 个账户中失守 ${nLost} 个。`)}</Note>
        <TryIt>{t3('Chỉ được sửa một chỗ duy nhất. Sửa gì để giảm số tài khoản mất nhiều nhất?', 'You may change only one thing. Which change saves the most accounts?', '只能改动一处。改哪里能保住最多账户？')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Lớp khóa nào chặn được đòn nào?', 'Which lock stops which attack?', '哪种锁能挡住哪种攻击？')} icon={<ShieldCheck className={ICON} />}>
        <CompareTable
          head={[t3('Cách đăng nhập', 'Login method', '登录方式'), ...ATTACK_TYPES.map((a) => tx(a.name))]}
          rows={METHODS.map((mm) => [<b key="n">{tx(mm.name)}</b>, ...mm.cover.map((c, i) => <Pill key={i} tone={cover[c][1]}>{tx(cover[c][0])}</Pill>)])}
        />
        <ul className="text-xs text-ink-600 dark:text-ink-400 space-y-1">{METHODS.map((mm) => <li key={mm.id}><b>{tx(mm.name)}:</b> {tx(mm.note)}</li>)}</ul>
        <Note>{t3('Từ 1/7/2026, chuyển khoản trực tuyến từ 10 triệu đồng một lần hoặc từ 20 triệu đồng một ngày phải xác thực khuôn mặt kèm OTP. Lớp này không giúp gì nếu chính bạn bị thuyết phục tự chuyển.', 'Since 1 July 2026, online transfers in Vietnam of 10 million VND or more at a time, or 20 million or more a day, need face verification plus a code. It does not help if you are talked into sending the money yourself.', '自 2026 年 7 月 1 日起，越南单笔 1000 万盾及以上或单日累计 2000 万盾及以上的在线转账须人脸验证加验证码。但若是你自己被说服去转账，这层保护就不起作用。')}</Note>
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.account} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

const ACT: Record<FirstAction, Tri> = {
  bank: T('Gọi tổng đài chính thức của ngân hàng', 'Call the bank’s official hotline', '拨打银行官方热线'),
  lock: T('Khóa thẻ và ngân hàng điện tử trong ứng dụng', 'Lock cards and e-banking in the app', '在应用中锁卡并停用网银'),
  evidence: T('Chụp màn hình, lưu số tài khoản, mã giao dịch', 'Save screenshots, account numbers, codes', '截图并保存账号与交易编号'),
  police: T('Đến công an gần nhất trình báo', 'Report at the nearest police station', '到最近的派出所报案'),
  passwords: T('Đổi mật khẩu từ một thiết bị sạch', 'Change passwords from a clean device', '用安全的设备修改密码'),
  warn: T('Báo người thân để họ không bị lừa tiếp', 'Warn relatives so they are not next', '提醒亲友以免再受骗'),
  post: T('Đăng lên mạng hỏi cách lấy lại tiền', 'Ask online how to get the money back', '在网上发帖问如何追回'),
  beg: T('Nhắn kẻ gian xin trả lại', 'Beg the scammer to return it', '求骗子退钱'),
  wipe: T('Xóa đoạn chat cho đỡ xấu hổ', 'Delete the chat out of embarrassment', '因难堪删除聊天记录'),
  recover: T('Thuê “dịch vụ thu hồi tiền”', 'Hire a “recovery service”', '聘请“追款服务”'),
};
const ACT_ORDER: FirstAction[] = ['post', 'evidence', 'bank', 'recover', 'police', 'wipe', 'lock', 'beg', 'passwords', 'warn'];

export const HourLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [plan, setPlan] = useState<FirstAction[]>([]);
  const [amount, setAmount] = useState(50);
  const [hop, setHop] = useState(20);
  const [late, setLate] = useState(15);
  const r = firstHour(plan, amount * 1e6, hop, late);
  const full = plan.length >= PLAN_LENGTH;
  const curve = (h: number) => Array.from({ length: 61 }, (_, i) => [i * 3, stillInside(i * 3, h) * 100] as [number, number]);
  const report = t3(
    `ĐƠN TRÌNH BÁO VỀ VIỆC BỊ LỪA ĐẢO CHIẾM ĐOẠT TÀI SẢN\nKính gửi: Công an [phường/xã]\n\nHọ tên, số giấy tờ, nơi ở, điện thoại: [tự điền]\n1. Thời điểm chuyển tiền: [ngày, giờ]\n2. Số tiền và số lần chuyển: [...]\n3. Tài khoản của tôi: [ngân hàng, số tài khoản]\n4. Tài khoản nhận: [ngân hàng, số tài khoản, tên chủ tài khoản]\n5. Mã giao dịch: [...]\n6. Diễn biến: [ai liên hệ, qua kênh nào, nói gì, tôi đã làm gì, theo thứ tự thời gian]\n7. Số điện thoại, tài khoản mạng xã hội, đường link của đối tượng: [...]\n8. Đã báo ngân hàng lúc: [giờ], mã tiếp nhận: [...]\nTài liệu kèm theo: ảnh chụp màn hình, sao kê, ghi âm (nếu có)\n\nTôi đề nghị cơ quan công an tiếp nhận, xác minh và xử lý theo quy định pháp luật.\n[Ngày, chữ ký]`,
    `FRAUD REPORT\nTo: [local police]\n\nName, ID number, address, phone: [fill in]\n1. Time of transfer: [date, time]\n2. Amount and number of transfers: [...]\n3. My account: [bank, number]\n4. Receiving account: [bank, number, account name]\n5. Transaction codes: [...]\n6. What happened: [who contacted me, how, what was said, what I did, in order]\n7. Phone numbers, social accounts and links used: [...]\n8. Bank notified at: [time], reference: [...]\nAttached: screenshots, statement, recordings (if any)\n\nI ask the police to receive, verify and handle this case under the law.\n[Date, signature]`,
    `诈骗报案材料\n致：[当地派出所]\n\n姓名、证件号、住址、电话：[自行填写]\n1. 转账时间：[日期、时刻]\n2. 金额与次数：[...]\n3. 我的账户：[银行、账号]\n4. 收款账户：[银行、账号、户名]\n5. 交易编号：[...]\n6. 经过：[按时间顺序写明谁联系我、通过什么渠道、说了什么、我做了什么]\n7. 对方的电话、社交账号与链接：[...]\n8. 通知银行的时间：[时刻]，受理编号：[...]\n附件：截图、流水、录音（如有）\n\n请警方依法受理、核实并处理。\n[日期、签名]`,
  );

  useEffect(() => {
    onSummary(`First hour after a scam transfer of ${amount}M VND, noticed after ${late} min, money hops every ${hop} min on average (assumed). Plan: ${plan.join(' > ') || 'empty'}. Bank reached at minute ${r.bankAt ?? 'never'}, expected amount still inside the banking system ${(r.expectedBack / 1e6).toFixed(1)}M, extra loss ${(r.extraLoss / 1e6).toFixed(1)}M, evidence kept: ${r.evidence}, reported: ${r.reported}, score ${full ? r.score : 'n/a'}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, amount, hop, late, onSummary]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-4 text-sm leading-relaxed">
        <b>{t3('Nếu bạn vừa bị lừa thật, đừng làm bài này.', 'If you have really just been scammed, skip this lesson.', '如果你刚刚真的被骗，请先别做本课。')}</b> {t3('Gọi ngay số tổng đài in trên thẻ hoặc trong ứng dụng ngân hàng, khóa dịch vụ, rồi đến công an gần nhất.', 'Call the number on your card or in your bank’s app now, lock your services, then go to the nearest police station.', '立即拨打银行卡上或银行应用内的热线，锁定服务，然后前往最近的派出所。')}
      </div>
      <SectionCard title={t3('Chọn 6 việc, theo thứ tự', 'Pick 6 actions, in order', '按顺序选 6 件事')} icon={<Timer className={ICON} />} right={<button type="button" className={btnGhost} onClick={() => setPlan([])}><RotateCcw className="w-3.5 h-3.5" /> {t3('Xếp lại', 'Start over', '重排')}</button>}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={t3('Số tiền đã chuyển', 'Amount sent', '转出金额')} value={amount} min={5} max={500} step={5} onChange={setAmount} display={money(amount * 1e6)} />
          <Slider label={t3('Nhận ra sau', 'Noticed after', '发觉用时')} value={late} min={0} max={120} step={5} onChange={setLate} display={t3(`${late} phút`, `${late} min`, `${late} 分钟`)} />
          <Slider label={t3('Tiền đổi tài khoản mỗi', 'Money hops every', '资金每次转移间隔')} value={hop} min={5} max={60} step={5} onChange={setHop} display={t3(`${hop} phút`, `${hop} min`, `${hop} 分钟`)} />
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {ACT_ORDER.map((a) => {
            const k = plan.indexOf(a);
            return (
              <Choice key={a} active={k >= 0} disabled={k >= 0 || full} onClick={() => setPlan((p) => (p.length < PLAN_LENGTH && !p.includes(a) ? [...p, a] : p))}>
                <span className="flex items-center gap-2">
                  <span className={`shrink-0 w-6 h-6 rounded-full text-xs font-bold inline-flex items-center justify-center ${k >= 0 ? 'bg-[#9F1239] text-white' : 'bg-paper-200 dark:bg-ink-800'}`}>{k >= 0 ? k + 1 : ''}</span>
                  <span>{tx(ACT[a])}</span>
                  <span className="ml-auto text-xs font-normal text-ink-500 whitespace-nowrap">{t3(`${FIRST_ACTIONS[a].minutes} phút`, `${FIRST_ACTIONS[a].minutes} min`, `${FIRST_ACTIONS[a].minutes} 分钟`)}</span>
                </span>
              </Choice>
            );
          })}
        </div>
        {full ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={t3('Điểm xử lý', 'Response score', '应对得分')} value={`${r.score}/100`} tone={r.score >= 80 ? 'good' : 'bad'} />
              <Stat label={t3('Ngân hàng biết tin ở phút', 'Bank informed at minute', '银行得知时间（分钟）')} value={r.bankAt ?? '—'} />
              <Stat label={t3('Dự kiến còn kịp chặn', 'Still stoppable, expected', '预计仍可拦截')} value={money(r.expectedBack)} hint={p100(r.expectedBack / (amount * 1e6))} />
              <Stat label={t3('Mất thêm', 'Further loss', '追加损失')} value={money(r.extraLoss)} tone={r.extraLoss > 0 ? 'bad' : 'default'} />
            </div>
            <Note tone={r.score >= 80 ? 'good' : 'warn'}>
              {r.bankAt === null
                ? t3('Bạn chưa báo ngân hàng. Không ai khác chặn được dòng tiền nhanh bằng họ.', 'You never told the bank. Nobody else can stop the money as fast.', '你没有通知银行，而没人能比银行更快拦截资金。')
                : plan.some((a) => !FIRST_ACTIONS[a].good)
                  ? t3('Trong danh sách có việc làm mất thời gian, mất bằng chứng hoặc mất thêm tiền. Thử thay chúng.', 'Your list includes steps that waste time, destroy evidence or cost more money. Try replacing them.', '清单中有浪费时间、毁掉证据或再度破财的步骤，试着替换。')
                  : plan.indexOf('bank') > 1
                    ? t3('Đủ việc, nhưng ngân hàng nên được báo sớm hơn.', 'All the right steps, but the bank should hear sooner.', '步骤齐全，但应更早通知银行。')
                    : t3('Trình tự tốt. Báo ngân hàng và khóa dịch vụ trước, rồi mới tới bằng chứng và trình báo.', 'A good sequence: bank and locks first, then evidence and the police report.', '顺序很好：先联系银行并锁定服务，再保存证据和报案。')}
            </Note>
          </>
        ) : (
          <p className="text-sm text-ink-600 dark:text-ink-400">{t3(`Đã chọn ${plan.length}/${PLAN_LENGTH}.`, `${plan.length} of ${PLAN_LENGTH} chosen.`, `已选 ${plan.length}/${PLAN_LENGTH}。`)}</p>
        )}
      </SectionCard>
      <SectionCard title={t3('Tiền còn trong ngân hàng bao lâu?', 'How long does the money stay inside the banks?', '钱在银行系统内停留多久？')} icon={<Timer className={ICON} />}>
        <LineChart
          series={[{ h: 10, c: C.red }, { h: 20, c: C.amber }, { h: 40, c: C.green }].map(({ h, c }) => ({ points: curve(h), color: c, label: t3(`đổi tài khoản mỗi ${h} phút`, `hops every ${h} min`, `每 ${h} 分钟转移`) }))}
          vMarkers={r.bankAt !== null && r.bankAt <= 180 ? [{ x: r.bankAt, label: t3('bạn báo', 'you call', '你报告'), color: C.blue }] : []}
          xFmt={(v) => t3(`${fmtNum(v, 0)} phút`, `${fmtNum(v, 0)} min`, `${fmtNum(v, 0)} 分`)}
          yFmt={(v) => `${fmtNum(v, 0)}%`}
          yMin={0}
          yMax={100}
          ariaLabel={t3('Phần tiền còn trong hệ thống ngân hàng theo thời gian', 'Share of money still inside the banking system over time', '仍在银行系统内的资金比例随时间变化')}
        />
        <Assumption>{t3('Mô hình giả định tiền đi qua 3 lớp tài khoản rồi rời hệ thống, thời gian mỗi chặng ngẫu nhiên. Đây không phải thống kê, và “còn kịp chặn” chưa phải là nhận lại: tiền bị giữ phải qua thủ tục pháp lý.', 'The model assumes the money crosses 3 layers of accounts and then leaves, with random time per hop. It is not a statistic, and “stoppable” does not mean returned: frozen money goes through legal procedures.', '模型假设资金经过 3 层账户后离开系统，每次间隔随机。这并非统计数据，“可拦截”也不等于已返还：被冻结资金需走法律程序。')}</Assumption>
        <Note>{t3(`Tin nhắn và cuộc gọi lừa đảo có thể phản ánh qua ${REPORT_LINES}. Khi đã mất tiền, vẫn phải báo ngân hàng và công an.`, `Scam texts and calls in Vietnam can be reported through ${REPORT_LINES}. If money is gone, you still need the bank and the police.`, `在越南，诈骗短信与电话可通过 ${REPORT_LINES} 举报。若已损失钱财，仍须联系银行并报警。`)}</Note>
      </SectionCard>
      <SectionCard title={t3('Mẫu trình báo để điền', 'A report template to fill in', '报案材料模板')} icon={<ClipboardList className={ICON} />} right={<CopyButton text={report} />}>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed rounded-lg bg-paper-100 dark:bg-ink-900 p-3">{report}</pre>
        <Assumption>{t3('Chép về máy rồi điền, đừng điền trên website nào. Đây là gợi ý nội dung, công an có thể dùng mẫu riêng.', 'Copy it and fill it in on your own device, never on a website. It is a suggestion; the police may use their own form.', '请复制到自己的设备上填写，不要在任何网站上填写。此为内容建议，警方可能使用自己的表格。')}</Assumption>
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.hour} onPass={onPass} done={done} />
    </div>
  );
};
