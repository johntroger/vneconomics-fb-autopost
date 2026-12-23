import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getLanguage } from '../../../core/i18n/i18nService.ts';
import { useSEO } from '../../../core/seo/useSEO.ts';
import type { MarketType } from '../../../core/types/index.ts';
import { vnTodayLabel } from '../gold/goldModel.ts';
import { marketPage, marketText } from '../marketPages.ts';
import { MarketHeader } from './MarketHeader.tsx';
import { marketJsonLd, type FaqItem } from './marketSeo.ts';
import { FaqSection, RelatedCard, SourcesFooter, type RelatedLink, type SourceLink } from './marketUi.tsx';

interface Props {
  type: MarketType;
  /** Mốc thời gian sau tiêu đề, mặc định là hôm nay theo giờ Việt Nam */
  period?: string;
  /** Phần sau dấu hai chấm của thẻ title */
  titleTail: string;
  /** Câu mô tả có số liệu mới; để trống thì dùng mô tả trong danh sách trang */
  seoDesc?: string;
  faq: FaqItem[];
  sources: SourceLink[];
  note?: string;
  related: RelatedLink[];
  aiContext: () => string;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Khung của trang thị trường đứng riêng (không tải gói lớn của MarketHubPage):
 * SEO, đầu trang, hai cột, hỏi đáp, nguồn, liên kết. Trang mới chỉ viết phần nội dung.
 */
export const MarketPageFrame: React.FC<Props> = ({ type, period, titleTail, seoDesc, faq, sources, note, related, aiContext, sidebar, children }) => {
  const { pathname } = useLocation();
  const lang = getLanguage();
  const page = marketPage(type);
  const name = marketText(page, 'title', lang);
  const title = `${name} ${period ?? vnTodayLabel()}`;
  const description = seoDesc || marketText(page, 'desc', lang);
  const jsonLd = useMemo(() => marketJsonLd(page, lang, { name: title, crumb: name, description, faq }), [page, lang, title, name, description, faq]);
  useSEO({ title: `${title}${lang === 'zh' ? '：' : ': '}${titleTail} | VNEconomics`, description, canonicalPath: pathname, jsonLd });
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <MarketHeader type={type} title={title} aiContext={aiContext} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {children}
          <FaqSection faq={faq} accent={page.accentColor} />
          <SourcesFooter sources={sources} note={note} />
        </div>
        <aside className="lg:col-span-4 space-y-6 min-w-0">
          {sidebar}
          <RelatedCard links={related} />
        </aside>
      </div>
    </div>
  );
};
