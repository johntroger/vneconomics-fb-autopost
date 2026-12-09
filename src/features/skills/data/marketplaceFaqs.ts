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
      q: 'Các bộ Skills quốc tế trên sàn có đảm bảo nguồn gốc uy tín không?',
      a: 'Có. Tất cả 18 bộ Skills quốc tế đều được tuyển chọn từ các hãng công nghệ chính chủ (Anthropic, Vercel, Google Gemini, Cloudflare, Cardano Foundation, OpenZeppelin, Trail of Bits) hoặc các kho mã nguồn mở đạt hàng chục nghìn đến hơn 329.000 sao trên GitHub, kèm link truy cập trực tiếp kho gốc.',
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
      q: 'Are the open-source international skills verified with official sources?',
      a: 'Yes. All 18 international packs come from official organizations (Anthropic, Vercel, Google Gemini, Cloudflare, Cardano Foundation, OpenZeppelin, Trail of Bits) or top-starred GitHub repositories, complete with direct links to the official source.',
    },
  ],
};
