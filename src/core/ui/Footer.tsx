import React from 'react';
import { Link } from 'react-router-dom';
import { getLocalizedPillar, TOPIC_PILLARS } from '../config/pillars.ts';
import { useTranslation } from '../i18n/index.ts';
import { tx } from '../i18n/i18nService.ts';

export const Footer: React.FC = () => {
  const { lang, t } = useTranslation();

  return (
    <footer className="border-t border-paper-300 dark:border-ink-800 bg-paper-200/60 dark:bg-ink-900/50 mt-16 pb-20 md:pb-8">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-vneconomics.png"
              alt="Logo VNEconomics"
              className="h-9 w-9 object-contain rounded-lg bg-white p-0.5 border border-paper-300 dark:border-ink-700"
            />
            <span className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
              VNEconomics
            </span>
          </div>
          <p className="text-ink-600 dark:text-ink-400 leading-relaxed text-xs">
            {t('footer.brandDesc')}
          </p>
          <div className="pt-1 space-y-2.5">
            <Link
              to="/founder/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-editorial-teal hover:underline"
            >
              <span>{tx({ vi: "Nhà sáng lập & Admin: ThS. Trần Thanh Tùng", en: "Founder & Admin: Tran Thanh Tung, MBA", zh: "创始人兼管理员：陈青松，工商管理硕士" })}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {[
                { name: 'Facebook', href: 'https://www.facebook.com/vneconomics/', label: 'FB' },
                { name: 'YouTube', href: 'https://www.youtube.com/@vn-economics', label: 'YT' },
                { name: 'LinkedIn', href: 'https://www.linkedin.com/company/vneconomics/', label: 'IN' },
                { name: 'Telegram', href: 'https://t.me/VNEconomic', label: 'TG' },
                { name: 'TikTok', href: 'https://www.tiktok.com/@vneconomics', label: 'TT' },
                { name: 'Twitter / X', href: 'https://twitter.com/vneconomics_com', label: 'X' },
              ].map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="px-2 py-1 rounded-md border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-800 text-[10px] font-bold text-ink-700 dark:text-paper-200 hover:border-editorial-teal hover:text-editorial-teal transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-ink-900 dark:text-paper-100 mb-3">{t('footer.pillarsHeading')}</h3>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-400">
            {TOPIC_PILLARS.map((p) => {
              const loc = getLocalizedPillar(p, lang);
              return (
                <li key={p.slug}>
                  <Link to={`/${p.slug}/`} className="hover:text-editorial-teal transition-colors">
                    {loc.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-ink-900 dark:text-paper-100 mb-3">{t('footer.ecosystemHeading')}</h3>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-400">
            <li><Link to="/thi-truong/" className="hover:text-editorial-teal">{t('footer.marketData')}</Link></li>
            <li><Link to="/san-cong-nghe/" className="hover:text-editorial-teal">{t('footer.techMallLink')}</Link></li>
            <li><Link to="/phap-ly-tai-san-so/" className="hover:text-editorial-teal font-medium">{tx({ vi: "Pháp lý Tài sản số Việt Nam", en: "Vietnam Digital Asset Law", zh: "越南数字资产法律" })}</Link></li>
            <li><Link to="/tin-kinh-te-viet-nam/" className="hover:text-editorial-teal">{tx({ vi: "Tin tức Kinh tế Việt Nam", en: "Vietnam Economic News", zh: "越南经济新闻" })}</Link></li>
            <li><Link to="/tin-tai-san-so/" className="hover:text-editorial-teal">{tx({ vi: "Bản tin Tài sản số", en: "Digital Asset News", zh: "数字资产快讯" })}</Link></li>
            <li><Link to="/tin-tri-tue-nhan-tao/" className="hover:text-editorial-teal">{tx({ vi: "Bản tin Trí tuệ nhân tạo", en: "AI News & Intelligence", zh: "人工智能快讯" })}</Link></li>
            <li><Link to="/tin-quoc-te/" className="hover:text-editorial-teal">{tx({ vi: "Tin Quốc tế (PR Newswire)", en: "International News Wire", zh: "国际新闻快讯" })}</Link></li>
            <li><Link to="/thu-vien-sach/" className="hover:text-editorial-teal">{t('footer.libraryLink')}</Link></li>
            <li><Link to="/hoc-vien/" className="hover:text-editorial-teal">{t('footer.academyLink')}</Link></li>
            <li><Link to="/danh-gia-nang-luc-so/" className="hover:text-editorial-teal">{tx({ vi: "Đánh giá Năng lực số (TT 02/2025)", en: "Digital Competence Assessment", zh: "数字能力自评（02/2025通告）" })}</Link></li>
            <li><Link to="/tu-dien/" className="hover:text-editorial-teal">{t('footer.glossaryLink')}</Link></li>
            <li><Link to="/web3-hub/" className="hover:text-editorial-teal">{t('footer.web3HubLink')}</Link></li>
            <li><Link to="/drep/" className="hover:text-editorial-teal">{tx({ vi: "Cổng Quản trị dRep", en: "Cardano dRep Portal", zh: "卡尔达诺 dRep 门户" })}</Link></li>
            <li><Link to="/giao-duc-mo/" className="hover:text-editorial-teal">{tx({ vi: "Giáo dục Mở (OER)", en: "Open Education (OER)", zh: "开放教育 (OER)" })}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-ink-900 dark:text-paper-100 mb-3">{t('footer.complianceHeading')}</h3>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-400">
            <li><Link to="/ve-chung-toi/" className="hover:text-editorial-teal">{tx({ vi: "Về VNEconomics", en: "About VNEconomics", zh: "关于 VNEconomics" })}</Link></li>
            <li><Link to="/contact/" className="hover:text-editorial-teal">{tx({ vi: "Liên hệ", en: "Contact & Faculty", zh: "联系我们与师资" })}</Link></li>
            <li><Link to="/hop-tac-dang-bai/" className="hover:text-editorial-teal">{tx({ vi: "Hợp tác đăng bài", en: "Guest Publishing", zh: "投稿合作" })}</Link></li>
            <li><a href="/llms.txt" className="hover:text-editorial-teal">GEO Knowledge Map (/llms.txt)</a></li>
            <li><a href="/sitemap_index.xml" className="hover:text-editorial-teal">XML Sitemap Index</a></li>
            <li><Link to="/learn-and-earn/" className="hover:text-editorial-teal">{t('footer.simLink')}</Link></li>
            <li><Link to="/privacy-and-cookie-policy/" className="hover:text-editorial-teal">{t('footer.privacyLink')}</Link></li>
            <li><Link to="/terms-of-use/" className="hover:text-editorial-teal">{t('footer.termsLink')}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper-300 dark:border-ink-800 py-4 px-4 text-center text-xs text-ink-500 dark:text-ink-400 space-y-1.5">
        <p>© {new Date().getFullYear()} {t('footer.copyright')}</p>
        <p>
          {tx({
            vi: 'Trừ khi có ghi chú khác, nội dung của website này được cấp phép theo giấy phép ',
            en: 'Unless otherwise noted, content on this website is licensed under ',
            zh: '除非另有说明，本网站内容依据 ',
          })}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="license noopener noreferrer"
            className="font-medium text-editorial-teal hover:underline"
          >
            CC BY 4.0
          </a>
          {tx({
            vi: ' (Creative Commons Ghi nhận công 4.0 Quốc tế).',
            en: ' (Creative Commons Attribution 4.0 International).',
            zh: '（知识共享署名 4.0 国际许可协议）发布。',
          })}
        </p>
      </div>
    </footer>
  );
};
