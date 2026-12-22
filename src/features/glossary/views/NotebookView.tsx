/** /tu-dien/so-tay/ : mục đã lưu và vừa xem, xuất CSV hoặc in. */
import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { BTN, BTN_GHOST, CARD, Heading } from '../../game/hub/hubUi.tsx';
import { getRecent, toCsv } from '../glossaryData.ts';
import { GLOSSARY_BASE, termPath } from '../glossaryMeta.ts';
import { DomainPill, LINK, TermRow, type ViewProps } from './glossaryUi.tsx';

export const NotebookView: React.FC<ViewProps> = ({ bySlug, saved, onToggleSave }) => {
  const mine = saved.map((s) => bySlug.get(s)).filter((e) => !!e);
  const recent = getRecent().map((s) => bySlug.get(s)).filter((e) => !!e);
  const exportCsv = () => {
    const head: [string, string, string, string] = [tx({ vi: 'Thuật ngữ', en: 'Term', zh: '术语' }), tx({ vi: 'Tiếng Anh', en: 'English', zh: '英文' }), tx({ vi: 'Lĩnh vực', en: 'Field', zh: '领域' }), tx({ vi: 'Định nghĩa', en: 'Definition', zh: '定义' })];
    const url = URL.createObjectURL(new Blob([toCsv(mine, head)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vneconomics-so-tay-tu-dien.csv';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="space-y-7">
      {mine.length ? (
        <section className="space-y-3">
          <Heading
            right={
              <span className="flex flex-wrap gap-2 print:hidden">
                <button type="button" onClick={exportCsv} className={BTN_GHOST}>
                  <Download className="w-4 h-4" /> {tx({ vi: 'Tải tệp Excel (CSV)', en: 'Download CSV', zh: '下载 CSV' })}
                </button>
                <button type="button" onClick={() => window.print()} className={BTN_GHOST}>
                  <Printer className="w-4 h-4" /> {tx({ vi: 'In', en: 'Print', zh: '打印' })}
                </button>
              </span>
            }
          >
            {tx({ vi: `Đã lưu ${mine.length} mục`, en: `${mine.length} saved`, zh: `已收藏 ${mine.length} 条` })}
          </Heading>
          <ul className="space-y-3">
            {mine.map((e) => (
              <li key={e.slug} className={`${CARD} flex gap-3`}>
                <div className="flex-1 min-w-0 space-y-1">
                  <Link to={termPath(e.slug)} className={LINK}>{e.name}</Link>
                  {e.term !== e.name && <p className="text-xs text-ink-500 dark:text-ink-400">{e.term}</p>}
                  <p className="text-sm">{e.coreDefinition}</p>
                  <DomainPill id={e.domain} />
                </div>
                <button type="button" onClick={() => onToggleSave(e.slug)} aria-label={tx({ vi: `Bỏ lưu ${e.name}`, en: `Remove ${e.name}`, zh: `取消收藏 ${e.name}` })} className="self-start p-2 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800 print:hidden">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
          <Link to="/luyen-tap/the-ghi-nho/" className={`${BTN} print:hidden`}>{tx({ vi: 'Ôn bằng thẻ ghi nhớ', en: 'Review with flashcards', zh: '用记忆卡复习' })}</Link>
        </section>
      ) : (
        <section className={`${CARD} space-y-3`}>
          <Heading>{tx({ vi: 'Sổ tay đang trống', en: 'Your notebook is empty', zh: '笔记为空' })}</Heading>
          <p>{tx({ vi: 'Mở một thuật ngữ rồi bấm “Lưu vào sổ tay”. Danh sách lưu trên trình duyệt này, có thể tải về hoặc in.', en: 'Open a term and press “Save to notebook”. The list stays in this browser and can be downloaded or printed.', zh: '打开术语并点击“收藏到笔记”。列表保存在本浏览器，可下载或打印。' })}</p>
          <Link to={GLOSSARY_BASE} className={BTN}>{tx({ vi: 'Tra cứu thuật ngữ', en: 'Browse terms', zh: '浏览术语' })}</Link>
        </section>
      )}
      {recent.length > 0 && (
        <section className="space-y-3 print:hidden">
          <Heading>{tx({ vi: 'Vừa xem', en: 'Recently viewed', zh: '最近浏览' })}</Heading>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {recent.map((e) => (
              <TermRow key={e.slug} e={e} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
