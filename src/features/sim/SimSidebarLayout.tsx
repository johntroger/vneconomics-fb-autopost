import React from 'react';
import { useTranslation } from '../../core/i18n/index.ts';
import { LeftSidebarShell, type SidebarNavGroup } from '../../core/ui/LeftSidebarShell.tsx';
import { SIM_MENU_ITEMS } from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface SimSidebarLayoutProps {
  activeSlug: string;
  children: React.ReactNode;
}

export const SimSidebarLayout: React.FC<SimSidebarLayoutProps> = ({ activeSlug, children }) => {
  const { isEn } = useTranslation();

  const exchangeSlugs = new Set(['san-crypto', 'san-chung-khoan', 'san-hang-hoa', 'san-ngoai-hoi', 'san-tin-chi-carbon']);
  const overviewSlugs = new Set(['overview', 'testnet-swap', 'nft-hub']);

  const toItem = (m: (typeof SIM_MENU_ITEMS)[number]) => ({
    id: m.slug,
    to: m.to,
    title: isEn ? m.titleEn : m.titleVi,
    accentColor: m.accentColor,
    active: m.slug === activeSlug,
  });

  const groups: SidebarNavGroup[] = [
    {
      label: tx({ vi: "5 Sàn Giao dịch (*/VNE)", en: "Exchanges (*/VNE)", zh: "交易所 (*/VNE)" }),
      items: SIM_MENU_ITEMS.filter((m) => exchangeSlugs.has(m.slug)).map(toItem),
    },
    {
      label: tx({ vi: "Phòng Thí nghiệm & Web3", en: "Labs & On-chain Web3", zh: "实验室与链上 Web3" }),
      items: SIM_MENU_ITEMS.filter((m) => !exchangeSlugs.has(m.slug) && !overviewSlugs.has(m.slug)).map(toItem),
    },
    {
      label: tx({ vi: "Ví Testnet & Trung tâm", en: "Wallet & Hub", zh: "测试网钱包与中心" }),
      items: SIM_MENU_ITEMS.filter((m) => overviewSlugs.has(m.slug)).map(toItem),
    },
  ];

  return (
    <LeftSidebarShell
      sidebarTitle={tx({ vi: "Danh mục Mô phỏng", en: "Sim & Exchange Hub", zh: "模拟与交易中心" })}
      groups={groups}
    >
      {children}
    </LeftSidebarShell>
  );
};
