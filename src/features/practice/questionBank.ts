/** Ngân hàng câu hỏi biên soạn: đủ ba ngôn ngữ, đáp án đúng để đầu danh sách và được trộn khi ra đề. */
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { CHAIN_ITEMS, ECONOMY_ITEMS } from './bankEconomyChain.ts';
import { AI_ITEMS, MARKETING_ITEMS, RESEARCH_ITEMS } from './bankAiMarketingResearch.ts';
import type { DiagnosticTag } from './practiceEngine.ts';
import type { CoreDomain } from './practiceContent.ts';

export interface BankText {
  /** Câu hỏi, phương án, giải thích. */
  p: string;
  o: string[];
  e: string;
}

export interface BankItem extends Record<SupportedLanguage, BankText> {
  id: string;
  d: CoreDomain;
  tag: DiagnosticTag;
  lv: 1 | 2 | 3;
  /** Số phương án đúng, đứng đầu danh sách. */
  n: number;
  /** Mục từ điển liên quan. */
  slug?: string;
  /** Bài thực hành liên quan. */
  lab?: string;
}

export const QUESTION_BANK: BankItem[] = [...ECONOMY_ITEMS, ...CHAIN_ITEMS, ...AI_ITEMS, ...MARKETING_ITEMS, ...RESEARCH_ITEMS];
