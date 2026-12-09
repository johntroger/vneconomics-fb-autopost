import type { AISkillFAQ } from '../aiSkillsData.ts';

export const MARKETPLACE_FAQS: Record<'vi' | 'en', AISkillFAQ[]> = {
  vi: [
    {
      q: 'AI Agent Skill (SKILL.md) là gì và khác gì prompt thông thường?',
      a: 'AI Agent Skill là gói hướng dẫn chuyên môn có cấu trúc (gồm tệp SKILL.md, tài liệu tham chiếu và script kiểm thử) giúp AI Agent như Claude Code, Antigravity, Cursor hay Gemini CLI nạp đúng quy trình chuẩn mà không làm phình bộ nhớ hội thoại.',
    },
    {
      q: 'Mở khóa AI Skills trên VNEconomics có mất tiền thật không?',
      a: 'Không. Toàn bộ Sàn AI Skills sử dụng 10 VNE Points ($0 tiền thật). Hệ thống cấp sẵn 10 VNE Points mặc định, tự động làm mới tối thiểu 100 VNE Points mỗi ngày và thưởng thêm khi bạn đọc bài hoặc luyện tập.',
    },
    {
      q: 'Các bộ Skills mã nguồn mở trên sàn được kiểm chứng nguồn gốc thế nào?',
      a: 'Mỗi bộ Skills mã nguồn mở trên sàn đều dẫn link thẳng về kho GitHub gốc. Số sao, giấy phép và lệnh cài được đối chiếu với GitHub và README chính thức ngày 09/12/2026. Các kho có quy mô rất khác nhau, từ vài sao đến hơn 300.000 sao, và một số kho dùng giấy phép hạn chế (ví dụ CC BY-NC 4.0 chỉ cho dùng phi thương mại) hoặc chưa khai báo giấy phép, nên hãy đọc giấy phép của kho gốc trước khi dùng. VNEconomics chưa cài đặt hay chạy thử từng bộ.',
    },
  ],
  en: [
    {
      q: 'What is an AI Agent Skill (SKILL.md) and how does it differ from a normal prompt?',
      a: 'An AI Agent Skill is a modular capability package (SKILL.md instructions, reference guides, and optional scripts) that lets agents like Claude Code, Antigravity, Cursor, and Gemini CLI load specialized workflows on demand without bloating the context window.',
    },
    {
      q: 'Does unlocking AI Skills on VNEconomics cost real money?',
      a: 'No. Every skill costs 10 VNE Points ($0 real money). Users start with 10 VNE Points, receive a daily reset up to at least 100 VNE Points, and earn extra points through reading and practice.',
    },
    {
      q: 'How are the open-source skills on the marketplace verified?',
      a: 'Every open-source pack links directly to its original GitHub repository. Star counts, licenses, and install commands were checked against GitHub and the official README on 9 December 2026. Repositories vary widely in size, from a handful of stars to more than 300,000, and some use restrictive licenses (for example CC BY-NC 4.0, non-commercial use only) or declare no license, so read the original license before use. VNEconomics has not installed or run every pack.',
    },
  ],
};
