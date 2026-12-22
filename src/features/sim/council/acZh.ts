/** Bản tiếng Trung cho các chuỗi song ngữ VI/EN của academicCouncilService.ts. */
import type { CitationAuditFinding, CouncilTierId, ResearchTopicId, ReviewerPersonaId } from '../academicCouncilService.ts';

export const TIER_ZH: Record<CouncilTierId, string> = {
  undergrad_thesis: '本科毕业论文',
  institutional_grant: '硕士论文与校级课题',
  q1_journal: 'Scopus Q1 期刊与博士论文',
};

export const TOPIC_ZH: Record<ResearchTopicId, string> = {
  ai_banking_trust: 'AI 智能体信任与数字银行采纳',
  green_credit_esg: '绿色信贷、ESG 与东盟银行绩效',
  cbdc_defi_liquidity: '央行数字货币与 DeFi 流动性',
  genai_sme_productivity: '生成式 AI 与越南中小企业生产率',
  social_commerce_impulse: '直播电商与冲动购买',
};

export const PERSONA_ZH: Record<ReviewerPersonaId, { title: string; desc: string }> = {
  constructive_baseline: { title: '建设性编委', desc: '按评审级别均衡评估理论、方法、引文与表述。' },
  endogeneity_hawk: { title: '审稿人 #2：内生性与因果猎手', desc: '严查遗漏变量、反向因果以及对横截面数据的因果断言。' },
  theory_purist: { title: '副主编："那又怎样？"把关人', desc: '拒绝机械拼接变量或仅重复本地情境而无新机制的选题。' },
  psychometric_police: { title: '测量与量表专家', desc: '严查 CR、AVE、HTMT、VIF 与统计功效。' },
  citation_integrity_inspector: { title: '引文诚信检查员', desc: '重罚孤立引用、APA 7 不符、未核实的 DOI 与套话。' },
  defense_chair: { title: '答辩主席：实践与政策意义', desc: '追问从研究空白到结论再到具体管理启示的一致性。' },
};

/** Cảnh báo khoảng trống: nhận diện theo câu tiếng Anh gốc. */
export function GAP_WARN_ZH(en: string): string {
  const p = en.match(/(\d+)%/)?.[1];
  if (en.startsWith('Context-Only')) return '"仅情境"陷阱：若缺少制度或文化的调节机制，期刊与研究生评审会直接退稿。';
  if (en.startsWith('Acceptable')) return '本科阶段可以接受，但仍需说明实际意义。';
  if (en.startsWith('Jargon')) return `概念重叠警告（${p}%）：所提构念可能与已发表的量表重复。`;
  return '问题、研究问题、理论与方法的链条断裂：评审会质疑假设的一致性。';
}

/** Tiêu đề và giải thích của từng phát hiện khi kiểm toán trích dẫn. */
export function findingZh(f: CitationAuditFinding): { title: string; detail: string } {
  const tail = f.titleEn.includes(': ') ? f.titleEn.slice(f.titleEn.indexOf(': ') + 2) : '';
  if (f.id.startsWith('orphan_')) return { title: `孤立引用：${tail}`, detail: '正文中引用，但参考文献中未列出。' };
  if (f.id.startsWith('unused_')) return { title: `参考文献多余条目：${tail}`, detail: '列在参考文献中，但所检查的正文未引用。' };
  if (f.id === 'apa_numeric_style') return { title: '混用 [1] 数字编号格式', detail: 'APA 7 要求使用作者–年份格式。' };
  if (f.id === 'apa_and_in_parens') return { title: '括号内使用"and/và"而非"&"', detail: 'APA 7：括号引用用"&"，叙述引用用"and"。' };
  if (f.id.startsWith('apa_old_doi')) return { title: '旧式 DOI 写法（"DOI: 10.xxx"）', detail: 'APA 7 要求完整网址：https://doi.org/10.xxxx/xxxxx。' };
  if (f.id.startsWith('apa_pub_location')) return { title: '多余的出版地', detail: 'APA 7 已取消出版社前的城市名。' };
  if (f.id.startsWith('apa_vn_style')) return { title: '越南作者姓名未转换为国际格式', detail: '例如将"Nguyễn Văn An"写作"Nguyen, V. A."。' };
  if (f.id.startsWith('ai_')) return { title: `套话：${tail}`, detail: '建议改用简洁直接的学术动词。' };
  if (f.id.startsWith('hedge_')) return { title: `断言过强：${tail}`, detail: '相关证据不能证明因果，宜用"suggests"或"is associated with"。' };
  return { title: `不可数名词错误：${tail}`, detail: 'research、evidence、information、literature 不用复数。' };
}
