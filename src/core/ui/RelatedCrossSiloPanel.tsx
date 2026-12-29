import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass } from 'lucide-react';
import { tx } from '../i18n/i18nService.ts';
import type { InternalLinkNodeType, InternalLinkTarget } from '../seo/internalLinkClient.ts';

function typeBadgeLabel(type: InternalLinkNodeType): string {
  switch (type) {
    case 'post':
      return tx({ vi: 'Bài viết', en: 'Article', zh: '文章' });
    case 'product':
      return tx({ vi: 'Thư viện sách', en: 'Book', zh: '图书' });
    case 'course':
      return tx({ vi: 'Khóa học', en: 'Course', zh: '课程' });
    case 'glossary':
      return tx({ vi: 'Từ điển', en: 'Glossary', zh: '术语' });
    case 'hub':
      return tx({ vi: 'Mô phỏng & Hub', en: 'Sim Lab & Hub', zh: '模拟与专题' });
    case 'tech':
      return tx({ vi: 'Sàn Công nghệ', en: 'Tech Mall', zh: '科技商城' });
    case 'skill':
      return tx({ vi: 'AI Skills', en: 'AI Skills', zh: 'AI Skills' });
    case 'static':
    default:
      return tx({ vi: 'Chuyên trang', en: 'Guide', zh: '专题指南' });
  }
}

interface RelatedCrossSiloPanelProps {
  items: InternalLinkTarget[];
  title?: string;
  compact?: boolean;
}

export const RelatedCrossSiloPanel: React.FC<RelatedCrossSiloPanelProps> = ({
  items,
  title,
  compact = false,
}) => {
  if (!items || items.length === 0) return null;

  const heading =
    title ||
    tx({
      vi: 'Khám phá liên kết chéo trên VNEconomics',
      en: 'Explore Related Resources Across VNEconomics',
      zh: '探索 VNEconomics 相关跨栏目资源',
    });

  return (
    <section
      aria-label={heading}
      className={
        compact
          ? 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3'
          : 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4'
      }
    >
      <h2 className="font-serif text-lg font-bold flex items-center gap-2 text-ink-950 dark:text-paper-50">
        <Compass className="w-4 h-4 text-editorial-teal shrink-0" />
        <span>{heading}</span>
      </h2>
      <div className={compact ? 'space-y-2.5' : 'grid gap-3 sm:grid-cols-2'}>
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="group flex flex-col justify-between gap-1.5 p-3 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100 dark:bg-ink-950/60 hover:border-editorial-teal transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300">
                {typeBadgeLabel(item.type)}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-ink-400 group-hover:text-editorial-teal shrink-0 transition-colors" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-ink-900 dark:text-paper-100 group-hover:text-editorial-teal line-clamp-2 leading-snug">
              {item.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};
