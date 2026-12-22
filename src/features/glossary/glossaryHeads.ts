/**
 * Tiêu đề và mô tả của các trang Từ điển.
 * Trình duyệt dùng trực tiếp; npm run sync:glossary ghi vào public/glossary-content/index.<lang>.json
 * để bản SSR cho bot (api/ssr/glossary.php) dùng đúng cùng câu chữ.
 */
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';

export interface Head {
  h1: string;
  title: string;
  desc: string;
}
export interface GlossaryHeads {
  site: string;
  home: Head;
  compare: Head;
  formulas: Head;
  notebook: Head;
  /** {n} = tên thuật ngữ, tên lĩnh vực; {a} {b} = hai thuật ngữ của một cặp */
  termTitle: string;
  domainTitle: string;
  pairH1: string;
}

export const fill = (tpl: string, v: Record<string, string>): string => tpl.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');

export function glossaryHeads(lang: SupportedLanguage, terms: number, formulas: number): GlossaryHeads {
  const L = (vi: string, en: string, zh: string): string => (lang === 'zh' ? zh : lang === 'en' ? en : vi);
  const site = L('Từ điển VNEconomics', 'VNEconomics Glossary', 'VNEconomics 词典');
  return {
    site,
    home: {
      h1: L('Từ điển Kinh tế số', 'Digital Economy Glossary', '数字经济词典'),
      title: L(`Từ điển Kinh tế, Tài chính, Blockchain, AI, Marketing: ${terms} thuật ngữ | VNEconomics`, `Economics, finance, blockchain, AI and marketing glossary: ${terms} terms | VNEconomics`, `经济、金融、区块链、AI 与营销词典：${terms} 个术语 | VNEconomics`),
      desc: L(
        `${terms} thuật ngữ kinh tế, tài chính, blockchain, AI, marketing và nghiên cứu, giải thích dễ hiểu kèm ví dụ, chỗ hay nhầm và nguồn.`,
        `${terms} terms in economics, finance, blockchain, AI, marketing and research, explained plainly with examples, common mistakes and sources.`,
        `${terms} 个经济、金融、区块链、AI、营销与科研术语，附通俗解释、示例、易混点与来源。`,
      ),
    },
    compare: {
      h1: L('Các cặp thuật ngữ hay bị nhầm', 'Terms people often confuse', '容易混淆的术语对'),
      title: `${L('So sánh thuật ngữ dễ nhầm', 'Compare confusing terms', '易混术语对比')} | ${site}`,
      desc: L('Hai khái niệm nghe giống nhau khác ở đâu, khi nào dùng cái nào: mỗi cặp có một câu trả lời ngắn và bảng so sánh.', 'How two similar-sounding concepts differ and when to use each: every pair has a short answer and a comparison table.', '两个相近概念有何不同、何时使用哪一个：每一对都有简短回答和对比表。'),
    },
    formulas: {
      h1: L('Công thức kèm máy tính', 'Formulas with calculators', '公式与计算器'),
      title: `${L('Công thức kinh tế, tài chính, marketing, nghiên cứu kèm máy tính', 'Economics, finance, marketing and research formulas with calculators', '经济、金融、营销与科研公式计算器')} | ${site}`,
      desc: L(`${formulas} công thức từ lãi kép, NPV, P/E tới ROAS, LTV, cỡ mẫu. Đổi số để xem kết quả ngay.`, `${formulas} formulas from compound interest, NPV and P/E to ROAS, LTV and sample size. Change the numbers and see the result.`, `${formulas} 个公式，从复利、NPV、市盈率到 ROAS、LTV 和样本量，修改数字即可看到结果。`),
    },
    notebook: {
      h1: L('Sổ tay thuật ngữ', 'Your term notebook', '术语笔记'),
      title: `${L('Sổ tay thuật ngữ', 'Term notebook', '术语笔记')} | ${site}`,
      desc: L('Các thuật ngữ bạn đã lưu, tải về hoặc in ra để ôn.', 'The terms you saved, ready to download or print.', '你收藏的术语，可下载或打印复习。'),
    },
    termTitle: `${L('{n} là gì?', 'What is {n}?', '什么是{n}？')} | ${site}`,
    domainTitle: `${L('Thuật ngữ {n}', '{n} terms', '{n}术语')} | ${site}`,
    pairH1: L('{a} và {b} khác nhau thế nào?', '{a} vs {b}: what is the difference?', '{a} 与 {b} 有什么区别？'),
  };
}
