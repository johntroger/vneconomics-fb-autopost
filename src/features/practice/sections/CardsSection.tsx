/** Thẻ ghi nhớ xếp lịch FSRS-6: thuật ngữ → nghĩa, hoặc nghĩa → gõ thuật ngữ. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Volume2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { markTermMastered } from '../../account/accountService.ts';
import { getLexiconEntries, type GlossaryDomain, type LexiconEntry } from '../../glossary/glossaryEnrichment.ts';
import { Bar, BTN, BTN_GHOST, CARD } from '../../game/hub/hubUi.tsx';
import { coreDomainOf, getCardSettings, getSrsMap, isSrsDue, newCardsToday, nextCardInterval, recallNow, saveCardSettings, submitCardReview, type CardSettings } from '../practiceEngine.ts';
import { maskTerm, shuffled, termMatches, type FsrsGrade } from '../practiceModels.ts';
import { Choice, domainName, Quests, Stat, type SectionProps } from './practiceUi.tsx';

type Mode = 'read' | 'type';

function speak(term: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(term.replace(/\s*\([^)]*\)/g, ''));
  u.lang = 'en-US';
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
}

function makeQueue(entries: LexiconEntry[], extraNew = 0): string[] {
  const map = getSrsMap();
  const due = entries.filter((e) => isSrsDue(map[e.slug])).sort((a, b) => recallNow(map[a.slug]) - recallNow(map[b.slug]));
  const room = extraNew || Math.max(0, getCardSettings().newPerDay - newCardsToday(map));
  const fresh = entries.filter((e) => !map[e.slug]);
  // Thuật ngữ chủ chốt trước, trong mỗi nhóm thì ngẫu nhiên
  const ordered = [...shuffled(fresh.filter((e) => e.isFlagship), Math.random), ...shuffled(fresh.filter((e) => !e.isFlagship), Math.random)];
  return [...due, ...ordered.slice(0, room)].map((e) => e.slug);
}

export const CardsSection: React.FC<SectionProps> = (p) => {
  const [domain, setDomain] = useState<'all' | GlossaryDomain>('all');
  const [mode, setMode] = useState<Mode>('read');
  const [settings, setSettings] = useState<CardSettings>(getCardSettings);
  const all = useMemo(() => getLexiconEntries(p.lang), [p.lang]);
  const entries = useMemo(() => all.filter((e) => domain === 'all' || e.domain === domain), [all, domain]);
  const [queue, setQueue] = useState<string[]>(() => makeQueue(entries));
  const [done, setDone] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const gradeRef = useRef<HTMLButtonElement>(null);

  const reset = (list: LexiconEntry[], extra = 0) => {
    setQueue(makeQueue(list, extra));
    setFlipped(false);
    setTyped('');
  };
  const changeSettings = (s: CardSettings) => {
    saveCardSettings(s);
    setSettings(s);
    reset(entries);
  };

  const card = all.find((e) => e.slug === queue[0]);
  const map = getSrsMap();
  const record = card ? map[card.slug] : undefined;
  const right = !!card && termMatches(typed, card.term);

  const grade = (g: FsrsGrade) => {
    if (!card || !flipped) return;
    const r = submitCardReview(card.slug, g);
    if ((r.stability ?? 0) >= 21) markTermMastered(card.slug);
    const rest = queue.slice(1);
    setQueue(g === 1 ? [...rest.slice(0, 4), card.slug, ...rest.slice(4)] : rest);
    if (g !== 1) setDone((d) => d + 1);
    setFlipped(false);
    setTyped('');
    p.refresh();
  };

  useEffect(() => {
    if (flipped) gradeRef.current?.focus();
  }, [flipped]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target instanceof HTMLElement ? e.target.tagName : '';
      // Không cướp phím của ô nhập, nút và liên kết đang được chọn
      if (tag === 'INPUT' || (e.key === ' ' && tag === 'BUTTON') || (e.key === 'Enter' && (tag === 'BUTTON' || tag === 'A'))) return;
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) grade(Number(e.key) as FsrsGrade);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const learned = all.filter((e) => map[e.slug]);
  const avg = learned.length ? learned.reduce((s, e) => s + recallNow(map[e.slug]), 0) / learned.length : 0;
  const days = (n: number) => (n >= 30 ? tx({ vi: `${Math.round(n / 30)} tháng`, en: `${Math.round(n / 30)} mo`, zh: `${Math.round(n / 30)} 个月` }) : tx({ vi: `${n} ngày`, en: `${n} d`, zh: `${n} 天` }));
  const grades: { g: FsrsGrade; label: string; cls: string }[] = [
    { g: 1, label: tx({ vi: 'Quên', en: 'Forgot', zh: '忘了' }), cls: 'border-red-600' },
    { g: 2, label: tx({ vi: 'Khó', en: 'Hard', zh: '困难' }), cls: 'border-amber-600' },
    { g: 3, label: tx({ vi: 'Nhớ', en: 'Good', zh: '记得' }), cls: 'border-emerald-600' },
    { g: 4, label: tx({ vi: 'Dễ', en: 'Easy', zh: '简单' }), cls: 'border-[#146EBE]' },
  ];

  return (
    <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5 items-start">
      <div className="space-y-5">
        {card ? (
          <section className={`${CARD} space-y-5`}>
            <div className="flex items-center gap-3">
              <Bar className="flex-1" value={done} max={done + queue.length} label={tx({ vi: 'Tiến độ ôn thẻ', en: 'Review progress', zh: '复习进度' })} />
              <span className="text-sm font-semibold tabular-nums">{tx({ vi: `còn ${queue.length}`, en: `${queue.length} left`, zh: `剩 ${queue.length}` })}</span>
            </div>
            <p className="text-xs font-semibold text-ink-600 dark:text-ink-400">
              {domainName(coreDomainOf(card.domain))} · {record ? tx({ vi: `ôn lại, khả năng còn nhớ ước tính ${Math.round(recallNow(record) * 100)}%`, en: `review, estimated recall ${Math.round(recallNow(record) * 100)}%`, zh: `复习，估计记忆概率 ${Math.round(recallNow(record) * 100)}%` }) : tx({ vi: 'thẻ mới', en: 'new card', zh: '新卡' })}
            </p>
            {mode === 'read' || flipped ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold">{card.term}</h2>
                {card.ipa && <span className="text-sm text-ink-600 dark:text-ink-400">{card.ipa}</span>}
                <button type="button" onClick={() => speak(card.term)} aria-label={tx({ vi: 'Nghe phát âm', en: 'Hear it', zh: '听发音' })} className="p-2 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800">
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <p className="font-serif text-lg leading-relaxed">{maskTerm(card.coreDefinition, card.term)}</p>
            )}

            {!flipped && mode === 'type' && (
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  setFlipped(true);
                }}
              >
                <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" aria-label={tx({ vi: 'Gõ thuật ngữ', en: 'Type the term', zh: '输入术语' })} placeholder={tx({ vi: 'Gõ thuật ngữ tiếng Anh', en: 'Type the term', zh: '输入术语（英文）' })} className="flex-1 min-w-[12rem] rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#146EBE]" />
                <button type="submit" className={BTN}>{typed ? tx({ vi: 'Kiểm tra', en: 'Check', zh: '检查' }) : tx({ vi: 'Chịu, xem đáp án', en: 'Show answer', zh: '显示答案' })}</button>
              </form>
            )}
            {!flipped && mode === 'read' && (
              <div className="space-y-3">
                <p className="text-sm">{tx({ vi: 'Tự nói ra nghĩa trong đầu trước, rồi mới lật.', en: 'Say the meaning to yourself first, then flip.', zh: '先在心里说出释义，再翻面。' })}</p>
                <button type="button" onClick={() => setFlipped(true)} className={BTN}>
                  <Eye className="w-4 h-4" /> {tx({ vi: 'Lật thẻ', en: 'Flip', zh: '翻面' })}
                </button>
              </div>
            )}

            {flipped && (
              <>
                {mode === 'type' && typed && (
                  <p role="status" className={`text-sm font-bold ${right ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
                    {right ? tx({ vi: `Đúng: ${typed}`, en: `Correct: ${typed}`, zh: `正确：${typed}` }) : tx({ vi: `Chưa đúng, bạn gõ: ${typed}`, en: `Not quite, you typed: ${typed}`, zh: `不对，你输入的是：${typed}` })}
                  </p>
                )}
                <div className="space-y-2 leading-relaxed">
                  {card.vietnamese && card.vietnamese !== card.term && <p className="font-semibold">{card.vietnamese}</p>}
                  <p>{card.coreDefinition}</p>
                  {card.pitfalls && (
                    <p className="text-sm">
                      <strong>{tx({ vi: 'Dễ nhầm:', en: 'Easy to confuse:', zh: '易混淆：' })}</strong> {card.pitfalls}
                    </p>
                  )}
                  <Link to={`/tu-dien/${card.slug}/`} className="inline-block text-sm font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
                    {tx({ vi: 'Mở mục từ đầy đủ', en: 'Open the full entry', zh: '查看完整词条' })}
                  </Link>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold">{tx({ vi: 'Bạn nhớ tới đâu?', en: 'How well did you recall it?', zh: '记得怎么样？' })}</p>
                  <div className="grid grid-cols-4 gap-2">
                    {grades.map(({ g, label, cls }) => (
                      <button key={g} ref={g === 3 ? gradeRef : undefined} type="button" onClick={() => grade(g)} className={`rounded-xl border-2 ${cls} px-1 py-2 text-sm font-bold hover:bg-paper-100 dark:hover:bg-ink-800`}>
                        {label}
                        <span className="block text-xs font-normal text-ink-600 dark:text-ink-400">{g === 1 ? tx({ vi: 'lát nữa', en: 'soon', zh: '稍后' }) : days(nextCardInterval(record, g, settings.target))}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        ) : (
          <section className={`${CARD} space-y-4`}>
            <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Hết thẻ cần ôn hôm nay', en: 'No more cards for today', zh: '今天的卡片已复习完' })}</h2>
            <p className="text-sm">
              {done
                ? tx({ vi: `Bạn vừa ôn ${done} thẻ. Quay lại ngày mai để ôn đúng lúc sắp quên.`, en: `You just reviewed ${done}. Come back tomorrow to catch cards before they fade.`, zh: `刚刚复习了 ${done} 张。明天再来，在即将遗忘时复习。` })
                : tx({ vi: 'Lĩnh vực này chưa có thẻ đến hạn và đã đủ số thẻ mới trong ngày.', en: 'No cards are due in this field and the daily new-card limit is used up.', zh: '该领域没有到期卡片，今日新卡额度也已用完。' })}
            </p>
            <Quests {...p} onlyReady />
            {entries.some((e) => !map[e.slug]) && (
              <button type="button" onClick={() => reset(entries, 10)} className={BTN_GHOST}>
                {tx({ vi: 'Học thêm 10 thẻ mới', en: 'Learn 10 more new cards', zh: '再学 10 张新卡' })}
              </button>
            )}
          </section>
        )}
      </div>

      <aside className="space-y-5">
        <section className={`${CARD} grid grid-cols-2 gap-4`}>
          <Stat label={tx({ vi: 'Đến hạn', en: 'Due', zh: '到期' })} value={all.filter((e) => isSrsDue(map[e.slug])).length} />
          <Stat label={tx({ vi: 'Thẻ mới hôm nay', en: 'New today', zh: '今日新卡' })} value={`${newCardsToday(map)}/${settings.newPerDay}`} />
          <Stat label={tx({ vi: 'Đã học', en: 'Learned', zh: '已学' })} value={`${learned.length}/${all.length}`} />
          <Stat label={tx({ vi: 'Khả năng nhớ TB', en: 'Average recall', zh: '平均记忆概率' })} value={learned.length ? `${Math.round(avg * 100)}%` : '—'} />
        </section>
        <section className={`${CARD} space-y-4`}>
          <Choice<Mode>
            label={tx({ vi: 'Cách ôn', en: 'Mode', zh: '模式' })}
            value={mode}
            options={[
              { v: 'read', label: tx({ vi: 'Nhìn thuật ngữ, nhớ nghĩa', en: 'See term, recall meaning', zh: '看术语，忆释义' }) },
              { v: 'type', label: tx({ vi: 'Đọc nghĩa, gõ thuật ngữ', en: 'Read meaning, type term', zh: '看释义，写术语' }) },
            ]}
            onChange={(m) => {
              setMode(m);
              setFlipped(false);
              setTyped('');
            }}
          />
          <Choice<'all' | GlossaryDomain>
            label={tx({ vi: 'Lĩnh vực', en: 'Field', zh: '领域' })}
            value={domain}
            options={[
              { v: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) },
              { v: 'kinh-te-so', label: domainName('kinh-te-so') },
              { v: 'blockchain', label: domainName('blockchain-tai-san-so') },
              { v: 'ai', label: domainName('ai-cong-nghe') },
            ]}
            onChange={(d) => {
              setDomain(d);
              reset(all.filter((e) => d === 'all' || e.domain === d));
            }}
          />
          <Choice<CardSettings['newPerDay']> label={tx({ vi: 'Thẻ mới mỗi ngày', en: 'New cards a day', zh: '每日新卡' })} value={settings.newPerDay} options={([5, 10, 20] as const).map((v) => ({ v, label: String(v) }))} onChange={(newPerDay) => changeSettings({ ...settings, newPerDay })} />
          <div className="space-y-1.5">
            <Choice<CardSettings['target']> label={tx({ vi: 'Hẹn ôn khi khả năng nhớ còn', en: 'Review when recall drops to', zh: '记忆概率降至多少时复习' })} value={settings.target} options={([0.85, 0.9, 0.95] as const).map((v) => ({ v, label: `${v * 100}%` }))} onChange={(target) => changeSettings({ ...settings, target })} />
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Mức càng cao thì nhớ càng chắc nhưng phải ôn nhiều hơn.', en: 'A higher level means firmer memory but more reviews.', zh: '数值越高记得越牢，但复习次数也越多。' })}</p>
          </div>
        </section>
      </aside>
    </div>
  );
};
