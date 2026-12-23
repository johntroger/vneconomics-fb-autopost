import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, PlayCircle } from 'lucide-react';
import type { CatalogCourse, CatalogProduct } from '../../core/data/catalogTypes.ts';
import { coverImageProps, handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { SISTER_SITES, VIDEO_SERIES, videoUrl, YOUTUBE_CHANNEL } from './homeData.ts';
import { FOCUS, LINK, SectionHead, WRAP } from './HomeSection.tsx';

const NAME = 'font-semibold leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal dark:group-hover:text-emerald-400';
const SMALL = 'text-[13px] leading-snug text-ink-700 dark:text-paper-300';
const HEAD3 = 'font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50';
const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Mỗi chuyên mục góp một cuốn trước, để kệ sách không chỉ có một chủ đề. */
export function shelfOf<T extends { cover_image: string | null; category_slug: string }>(books: T[], size: number): T[] {
  const real = books.filter((b) => b.cover_image?.includes('/book-covers/'));
  const first = real.filter((b, i) => real.findIndex((x) => x.category_slug === b.category_slug) === i);
  return [...first, ...real.filter((b) => !first.includes(b))].slice(0, size);
}

export const HomeLearn: React.FC<{ courses: CatalogCourse[]; products: CatalogProduct[]; terms: number }> = ({ courses, products, terms }) => {
  const shelf = useMemo(() => shelfOf(products, 6), [products]);
  const tools: Array<{ to: string; name: string; desc: string }> = [
    { to: '/luyen-tap/', name: tx({ vi: 'Luyện tập', en: 'Practice', zh: '练习' }), desc: tx({ vi: 'Câu hỏi và bài tính, hệ thống nhắc ôn đúng lúc sắp quên.', en: 'Questions and calculations, scheduled for review just before you forget.', zh: '题目与计算练习，在快忘记时提醒复习。' }) },
    { to: '/tu-dien/', name: tx({ vi: `Từ điển ${terms} thuật ngữ`, en: `Glossary of ${terms} terms`, zh: `${terms} 条术语词典` }), desc: tx({ vi: 'Kinh tế, tài chính, blockchain, AI và nghiên cứu.', en: 'Economics, finance, blockchain, AI and research.', zh: '经济、金融、区块链、AI 与科研。' }) },
    { to: '/ai-lab/', name: tx({ vi: 'Trợ lý AI và góp ý khóa luận', en: 'AI assistant and thesis feedback', zh: 'AI 助手与论文反馈' }), desc: tx({ vi: 'Dùng khóa Gemini hoặc OpenAI của bạn, lưu trên trình duyệt.', en: 'Uses your own Gemini or OpenAI key, kept in your browser.', zh: '使用您自己的 Gemini 或 OpenAI 密钥，仅存于浏览器。' }) },
    { to: '/ai-skills/', name: tx({ vi: 'Sàn AI Skills', en: 'AI Skills', zh: 'AI Skills 市场' }), desc: tx({ vi: 'Kỹ năng cài thêm cho trợ lý AI, lọc theo giấy phép và ngôn ngữ.', en: 'Add-on skills for AI assistants, filtered by licence and language.', zh: '为 AI 助手加装技能，可按许可证与语言筛选。' }) },
    { to: '/san-cong-nghe/', name: tx({ vi: 'Sàn Công nghệ', en: 'Tech Mall', zh: '科技商城' }), desc: tx({ vi: 'So sánh thiết bị và giải pháp công nghệ, có mục hàng Việt.', en: 'Compare devices and software, including Vietnamese technology.', zh: '比较科技设备与方案，含越南本土技术。' }) },
    { to: '/web3-hub/', name: 'Web3 Hub', desc: tx({ vi: 'Đúc NFT và chứng chỉ số trên mạng thử Ethereum, Cardano.', en: 'Mint NFTs and credentials on Ethereum and Cardano testnets.', zh: '在 Ethereum 与 Cardano 测试网铸造 NFT 与证书。' }) },
  ];

  return (
    <section aria-labelledby="home-learn" className="bg-paper-200/70 dark:bg-ink-900/60 py-10 sm:py-16">
      <div className={`${WRAP} space-y-8 sm:space-y-12`}>
        <SectionHead
          id="home-learn"
          title={tx({ vi: 'Học miễn phí, theo nhịp của bạn', en: 'Learn free, at your own pace', zh: '免费学习，按您的节奏' })}
          sub={tx({ vi: 'Học xong được điểm VNE để mở sách, và chứng chỉ NFT trên mạng thử.', en: 'Finishing lessons earns VNE points for books and an NFT certificate on a testnet.', zh: '完成课程可获得 VNE 积分兑换图书，并在测试网领取 NFT 证书。' })}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10">
          <div className="lg:col-span-7 min-w-0">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className={HEAD3}>{tx({ vi: 'Khóa học', en: 'Courses', zh: '课程' })}</h3>
              <Link to="/hoc-vien/" className={`${LINK} ${FOCUS} text-sm`}>{tx({ vi: `Cả ${courses.length} khóa`, en: `All ${courses.length} courses`, zh: `全部 ${courses.length} 门课程` })}</Link>
            </div>
            <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
              {courses.slice(0, 6).map((c, i) => {
                const lessons = c.lessons_count || (c.sections?.reduce((s, x) => s + x.items.length, 0) ?? 0);
                return (
                  <li key={c.slug} className={i > 3 ? 'hidden sm:block' : ''}>
                    <Link to={`/course/${c.slug}/`} className={`group flex gap-4 rounded-lg ${FOCUS}`}>
                      {/* Khung cố định: ảnh lỗi bị thay bằng logo kèm class khác, không được làm vỡ hàng */}
                      <span className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-white">
                        <img {...coverImageProps(resolveCoverOrLogo(c.cover_image).src, '80px')} alt="" onError={handleCoverImageError} className="w-full h-full object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className={`${NAME} text-[15px] line-clamp-3`}>{c.title}</span>
                        <span className={`${SMALL} mt-1 block tabular-nums`}>
                          {lessons > 0 && tx({ vi: `${lessons} bài, `, en: `${lessons} lessons, `, zh: `${lessons} 课时，` })}+{c.reward_points} VNE
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <h3 className={HEAD3}>{tx({ vi: 'Công cụ học', en: 'Study tools', zh: '学习工具' })}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-5 sm:gap-x-8 gap-y-4 sm:gap-y-5">
              {tools.map((x) => (
                <li key={x.to}>
                  <Link to={x.to} className={`group block rounded ${FOCUS}`}>
                    <span className={`${NAME} block text-[15px]`}>{x.name}</span>
                    <span className={`${SMALL} mt-0.5 hidden sm:block`}>{x.desc}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h3 className={HEAD3}>{tx({ vi: 'Kệ sách', en: 'Bookshelf', zh: '书架' })}</h3>
            <Link to="/thu-vien-sach/" className={`${LINK} ${FOCUS} text-sm`}>{tx({ vi: `Cả ${products.length} tài liệu`, en: `All ${products.length} titles`, zh: `全部 ${products.length} 种资料` })}</Link>
          </div>
          <ul className="mt-4 flex gap-5 overflow-x-auto no-scrollbar -mx-4 px-4 snap-x scroll-px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-7">
            {shelf.map((b) => (
              <li key={b.slug} className="w-32 shrink-0 snap-start sm:w-auto">
                <Link to={`/product/${b.slug}/`} className={`group block rounded ${FOCUS}`}>
                  {/* Sách đứng trên một đường kệ: bìa cao thấp khác nhau nhưng chân thẳng hàng */}
                  <span className="h-44 sm:h-52 flex items-end border-b-4 border-ink-900/80 dark:border-paper-300/70">
                    <img {...coverImageProps(resolveCoverOrLogo(b.cover_image).src, '200px')} alt="" onError={handleCoverImageError} className="max-h-full max-w-full object-contain object-bottom" />
                  </span>
                  <span className={`${NAME} mt-2.5 text-sm line-clamp-3`}>{b.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export const HomeVideosAndSites: React.FC = () => {
  const { lang } = useTranslation();
  return (
    <section className={`${WRAP} grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10`}>
      <div className="lg:col-span-7 min-w-0" aria-labelledby="home-video" role="group">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="home-video" className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">{tx({ vi: 'Bài giảng trên YouTube', en: 'Lectures on YouTube', zh: 'YouTube 讲座' })}</h2>
          <a href={YOUTUBE_CHANNEL} {...EXT} className={`${LINK} ${FOCUS} text-sm inline-flex items-center gap-1`}>@vn-economics <ArrowUpRight className="w-4 h-4" aria-hidden="true" /></a>
        </div>
        <ul className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-6">
          {VIDEO_SERIES.map((v) => (
            <li key={v.videoId}>
              <a href={videoUrl(v)} {...EXT} className={`group block rounded-lg ${FOCUS}`}>
                <span className="relative block aspect-video rounded-lg overflow-hidden bg-ink-900">
                  <img src={`https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`} alt="" loading="lazy" className="w-full h-full object-cover" />
                  <PlayCircle className="absolute right-2 bottom-2 w-8 h-8 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,.7)]" aria-hidden="true" />
                </span>
                <span className={`${NAME} mt-2 text-[15px] line-clamp-2`}>{v.title[lang]}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-5 min-w-0" aria-labelledby="home-sites" role="group">
        <h2 id="home-sites" className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">{tx({ vi: 'Các trang cùng hệ sinh thái', en: 'Our other websites', zh: '生态系统其他网站' })}</h2>
        <ul className="mt-3 divide-y divide-paper-300 dark:divide-ink-800">
          {SISTER_SITES.map((s) => (
            <li key={s.url}>
              <a href={s.url} {...EXT} className={`group flex items-center gap-4 py-3 rounded ${FOCUS}`}>
                {s.image ? (
                  <img src={s.image} alt="" loading="lazy" className="w-12 h-12 shrink-0 rounded-lg object-cover bg-paper-200" />
                ) : (
                  <span aria-hidden="true" className="w-12 h-12 shrink-0 rounded-lg bg-[#0B5A54] text-white font-serif font-bold text-sm flex items-center justify-center">{s.monogram}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className={`${NAME} block text-[15px]`}>{s.title[lang]}</span>
                  <span className={`${SMALL} block`}>{s.desc[lang]}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-ink-500" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
