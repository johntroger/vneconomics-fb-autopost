import type { MarketLang, MarketMenuItem } from '../marketPages.ts';

const ORIGIN = 'https://vneconomics.com';
const HOME: Record<MarketLang, string> = { vi: 'Thị trường', en: 'Markets', zh: '市场' };

export interface FaqItem {
  q: string;
  a: string;
}

/** Dữ liệu có cấu trúc của một trang thị trường: Dataset, FAQPage, BreadcrumbList. */
export function marketJsonLd(
  page: Pick<MarketMenuItem, 'type' | 'path'>,
  lang: MarketLang,
  text: { name: string; crumb: string; description: string; faq: FaqItem[]; dataset?: Record<string, unknown> },
): Array<Record<string, unknown>> {
  const crumbs = [['VNEconomics', '/'], [HOME[lang], '/thi-truong/'], ...(page.type === 'overview' ? [] : [[text.crumb, page.path]])];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: text.name,
      description: text.description,
      creator: { '@type': 'Organization', name: 'VNEconomics' },
      url: `${ORIGIN}${page.path}`,
      isAccessibleForFree: true,
      ...text.dataset,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: text.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}${path}` })),
    },
  ];
}
