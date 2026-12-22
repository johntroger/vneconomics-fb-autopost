/** Gộp toàn bộ thuật ngữ. Chỉ dùng cho script sinh dữ liệu và kiểm thử, trình duyệt đọc tệp JSON đã sinh. */
import { AI_TERMS } from './ai.ts';
import { BLOCKCHAIN_TERMS } from './blockchain.ts';
import { CARDANO_TERMS } from './cardano.ts';
import { DIGITAL_TERMS } from './digital.ts';
import { FINANCE_TERMS } from './finance.ts';
import { MACRO_TERMS } from './macro.ts';
import { MARKETING_TERMS } from './marketing.ts';
import { MICRO_TERMS } from './micro.ts';
import { RESEARCH_TERMS } from './research.ts';
import type { TermDomain, TermSource } from './types.ts';

export const TERMS_BY_DOMAIN: Record<TermDomain, TermSource[]> = {
  'vi-mo': MACRO_TERMS,
  'kinh-te-hoc': MICRO_TERMS,
  'tai-chinh': FINANCE_TERMS,
  'kinh-te-so': DIGITAL_TERMS,
  blockchain: BLOCKCHAIN_TERMS,
  cardano: CARDANO_TERMS,
  ai: AI_TERMS,
  marketing: MARKETING_TERMS,
  'nghien-cuu': RESEARCH_TERMS,
};

export const ALL_TERMS: (TermSource & { d: TermDomain })[] = (Object.keys(TERMS_BY_DOMAIN) as TermDomain[]).flatMap((d) => TERMS_BY_DOMAIN[d].map((t) => ({ ...t, d })));
