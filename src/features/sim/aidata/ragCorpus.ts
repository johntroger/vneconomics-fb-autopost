/**
 * Kho tài liệu cho bài RAG: mỗi AI Skill của VNEconomics (mô tả, tóm tắt, câu trả lời nhanh, FAQ, thẻ) cắt thành đoạn N từ.
 * words = 0 giữ nguyên cả tài liệu. source = slug skill để chấm đúng/sai.
 */
import { AI_SKILLS_CATALOG } from '../../skills/aiSkillsData.ts';
import type { RetrievalDoc } from './aiModels.ts';

function skillText(s: (typeof AI_SKILLS_CATALOG)[number]): string {
  return [s.shortDesc, s.summary, s.tldrAnswer, ...(s.faqs || []).map((f) => `${f.q} ${f.a}`), (s.tags || []).join(', ')].filter(Boolean).join(' ');
}

export const SKILL_COUNT = AI_SKILLS_CATALOG.length;

export function buildSkillChunks(words: number): RetrievalDoc[] {
  const out: RetrievalDoc[] = [];
  AI_SKILLS_CATALOG.forEach((s) => {
    const text = skillText(s);
    if (!words) {
      out.push({ id: s.slug, source: s.slug, title: s.title, text });
      return;
    }
    const w = text.split(/\s+/);
    for (let i = 0, k = 0; i < w.length; i += words, k++) out.push({ id: `${s.slug}#${k}`, source: s.slug, title: s.title, text: w.slice(i, i + words).join(' ') });
  });
  return out;
}
