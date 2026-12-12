import React from 'react';
import { useTranslation } from '../../core/i18n/index.ts';
import { LeftSidebarShell, type SidebarNavGroup } from '../../core/ui/LeftSidebarShell.tsx';
import { getSimMenuGroups } from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface SimSidebarLayoutProps {
  activeSlug: string;
  children: React.ReactNode;
}

export const SimSidebarLayout: React.FC<SimSidebarLayoutProps> = ({ activeSlug, children }) => {
  const { isEn, lang } = useTranslation();

  const pick = (vi: string, en: string, zh: string) => (lang === 'zh' ? zh : isEn ? en : vi);

  const groups: SidebarNavGroup[] = getSimMenuGroups().map((g) => ({
    label: pick(g.titleVi, g.titleEn, g.titleZh),
    items: g.items.map((m) => ({
      id: m.slug,
      to: m.to,
      title: pick(m.titleVi, m.titleEn, m.titleZh),
      accentColor: m.accentColor,
      active: m.slug === activeSlug,
    })),
  }));

  return (
    <LeftSidebarShell
      sidebarTitle={tx({ vi: "Danh mục Mô phỏng", en: "Sim & Exchange Hub", zh: "模拟与交易中心" })}
      groups={groups}
    >
      {children}
    </LeftSidebarShell>
  );
};
