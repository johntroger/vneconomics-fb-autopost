import type { SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import {
  KEY_NUMBER_CATEGORY_META,
  LEGAL_KEY_NUMBERS,
  VIOLATION_SCENARIOS,
  type KeyNumberCategory,
  type LegalKeyNumberItem,
  type ViolationScenarioId,
} from '../digitalAssetLegalQuantitative.ts';
import {
  ARTICLE_33A_SUSPICIOUS_SIGNS,
  VBPL_FILES,
  type VbplFileRecord,
} from '../vbplRegistry.ts';
import {
  PERSONAL_ACTIVITIES_MATRIX,
  type PersonalActivityComparison,
} from '../personalTransitionData.ts';

type NonViLang = 'en' | 'zh';

// ============================================================================
// 1. KEY NUMBER CATEGORY META
// ============================================================================

const KEY_NUMBER_CATEGORY_META_I18N: Record<
  NonViLang,
  Record<KeyNumberCategory, { label: string; color: string }>
> = {
  en: {
    capital_licensing: { label: 'Capital, Shareholders & Exchange Licensing', color: '#0F766E' },
    tax_accounting: { label: 'Tax Rates & Accounting', color: '#7C3AED' },
    admin_sanctions: { label: 'Administrative Sanctions (Decree 284)', color: '#DC2626' },
    criminal_thresholds: { label: 'Criminal Prosecution Thresholds (Penal Code)', color: '#991B1B' },
    aml_reporting: { label: 'AML / CFT Reporting Thresholds', color: '#D97706' },
  },
  zh: {
    capital_licensing: { label: '资本、股东与交易所牌照', color: '#0F766E' },
    tax_accounting: { label: '税率与会计处理', color: '#7C3AED' },
    admin_sanctions: { label: '行政处罚（第284号议定）', color: '#DC2626' },
    criminal_thresholds: { label: '刑事立案标准（刑法典）', color: '#991B1B' },
    aml_reporting: { label: '反洗钱（AML/PCRT）申报门槛', color: '#D97706' },
  },
};

export function getKeyNumberCategoryMeta(
  lang: SupportedLanguage,
): Record<KeyNumberCategory, { label: string; color: string }> {
  if (lang === 'vi') return KEY_NUMBER_CATEGORY_META;
  return KEY_NUMBER_CATEGORY_META_I18N[lang];
}

// ============================================================================
// 2. LEGAL KEY NUMBERS (18 ITEMS)
// ============================================================================

type KeyNumberTranslation = Pick<
  LegalKeyNumberItem,
  'figure' | 'unit' | 'title' | 'citation' | 'explanation' | 'practicalImpact'
>;

const LEGAL_KEY_NUMBERS_I18N: Record<NonViLang, Record<string, KeyNumberTranslation>> = {
  en: {
    'num-10000-ty': {
      figure: '10,000B VND',
      unit: 'Billion VND',
      title: 'Minimum Paid-in Charter Capital for a Crypto Exchange (VASP)',
      citation: 'Resolution 05/2025/NQ-CP',
      explanation:
        'A Vietnamese enterprise applying for a license to organize a crypto-asset trading market must have a minimum paid-in charter capital of VND 10,000 billion denominated in Vietnamese Dong.',
      practicalImpact:
        'Roughly 33x the minimum capital for standard securities brokerage, effectively limiting applicants to major banking, financial institution, and technology consortiums.',
    },
    'num-65-pct-org': {
      figure: '≥ 65%',
      unit: '% Charter Capital',
      title: 'Minimum Ownership Ratio of Institutional (Corporate) Shareholders',
      citation: 'Resolution 05/2025/NQ-CP',
      explanation:
        'At least 65% of a VASP’s charter capital must be held by institutional shareholders/capital-contributing members (domestic and foreign individuals may hold at most 35%).',
      practicalImpact:
        'For a VND 10,000 billion exchange, institutional shareholders must contribute at least VND 6,500 billion; contributing institutions must be profitable for 02 consecutive preceding years with unqualified audited financial statements.',
    },
    'num-35-pct-inst': {
      figure: '> 35% (≥ 2 Inst.)',
      unit: '% Charter Capital',
      title: 'OVER 35% Charter Capital Held by at Least 02 Financial / Tech Institutions',
      citation: 'Point a, Clause 3, Article 8, Resolution 05/2025/NQ-CP',
      explanation:
        'Within the minimum 65% institutional ownership, OVER 35% of charter capital must be held by at least 02 organizations that are commercial banks, securities companies, fund management companies, insurance companies, or technology enterprises; each organization/individual may contribute capital to only 01 VASP.',
      practicalImpact:
        'Prevents single-controller shell companies and cross-ownership across the maximum of 05 pilot licensed exchanges (Point d, Clause 1, Article 17, Resolution 05).',
    },
    'num-49-pct-fol': {
      figure: '≤ 49%',
      unit: '% Charter Capital',
      title: 'Foreign Ownership Limit (FOL)',
      citation: 'Resolution 05/2025/NQ-CP',
      explanation:
        'Total capital contribution and share ownership by foreign investors in a crypto-asset trading market service provider must not exceed 49% of charter capital.',
      practicalImpact:
        'International exchanges seeking lawful entry into Vietnam cannot form a 100% foreign-owned entity and must form a joint venture with domestic partners holding at least 51% controlling interest.',
    },
    'num-level-4-infosec': {
      figure: 'Level 4 / 5',
      unit: 'National InfoSec Level',
      title: 'Mandatory Information System Security Standard for Exchanges',
      citation: 'Resolution 05/2025/NQ-CP & Law on Cyberinformation Security',
      explanation:
        'The IT infrastructure of the exchange and custody operator must be appraised and approved as meeting Information Security Level 4 on Vietnam’s 5-level scale.',
      practicalImpact:
        'Equivalent to core banking systems and critical national financial infrastructure security, subject to direct inspection by Department A05 (Ministry of Public Security).',
    },
    'num-20-staff': {
      figure: '10 + 10 Staff',
      unit: 'Certified Personnel',
      title: 'Minimum Qualified Personnel (10 InfoSec + 10 Securities)',
      citation: 'Point c, Clause 5, Article 8, Resolution 05/2025/NQ-CP',
      explanation:
        'Must have at least 10 technology personnel holding cyberinformation security degrees/certificates and at least 10 operational staff holding securities practicing certificates; the CEO must have at least 02 years of management experience.',
      practicalImpact:
        'Combines securities market operational discipline with specialized cybersecurity defense capabilities.',
    },
    'num-15-days-prospectus': {
      figure: '≥ 15 Days',
      unit: 'Days Before Issuance',
      title: 'Prospectus Disclosure Deadline Prior to Token Offering',
      citation: 'Clause 3, Article 6, Resolution 05/2025/NQ-CP',
      explanation:
        'Issuers must publish the Prospectus (Form No. 01, Appendix to Resolution 05) on their own website and the VASP’s website at least 15 days before the offering/issuance of crypto-assets backed by real assets.',
      practicalImpact:
        'In addition, a VASP must announce its official launch date within 07 working days of licensing (violations incur VND 70–100 million fines under Decree 284/2026).',
    },
    'num-01-pct-pit': {
      figure: '0.1% / Sale',
      unit: '% Transfer Value',
      title: 'PIT (Individuals) & CIT (Foreign Organizations)',
      citation: 'Circular 32/2026/TT-BTC & Circular 41/2026/TT-BTC',
      explanation:
        'Individuals (resident and non-resident) pay 0.1% PIT on the transfer value of each sale; foreign organizations pay 0.1% CIT on transfer revenue per sale. Exchanges withhold tax at source.',
      practicalImpact:
        'Tax is levied on gross sale proceeds regardless of profit or loss. Active trading turning capital over 100 times/year incurs cumulative tax roughly equal to ~10% of principal.',
    },
    'num-20-pct-cit': {
      figure: '20% Net Profit',
      unit: '% Taxable Income',
      title: 'Corporate Income Tax (CIT) for Vietnam-Incorporated Enterprises',
      citation: 'Circular 32/2026/TT-BTC & Circular 15/2026/TT-BTC',
      explanation:
        'Domestic enterprises pay the standard 20% CIT on taxable income (= Sale Price − Purchase Cost − Lawful Trading/Custody Fees). If operating at a loss during the period, no CIT is payable.',
      practicalImpact:
        'The mathematical crossover between 0.1% turnover tax and 20% net profit tax lies at a 0.5% net profit margin per sale: below 0.5% margin, a corporate entity pays less tax; above 0.5%, individuals hold a major advantage.',
    },
    'num-0-pct-vat': {
      figure: 'VAT Exempt',
      unit: '% Transfer VAT',
      title: 'Crypto-Asset Transfers Are Exempt from VAT',
      citation: 'Circular 32/2026/TT-BTC',
      explanation:
        'The buying, selling, and transfer of crypto-assets themselves are not subject to VAT. However, fee-based brokerage, custody, and trading platform services provided by VASPs remain subject to VAT under current law.',
      practicalImpact:
        'Prevents investors from incurring 10% VAT on the underlying principal value of Bitcoin/ETH traded on domestic exchanges.',
    },
    'num-30-50m-offshore': {
      figure: '30 – 50M VND',
      unit: 'Million VND (Individual)',
      title: 'Fine for Domestic Individuals Trading Outside Licensed Exchanges',
      citation: 'Decree 284/2026/NĐ-CP (effective 01/09/2026)',
      explanation:
        'Domestic investors trading crypto-assets outside a service provider (VASP) licensed by the Ministry of Finance face fines of VND 30–50 million (the same bracket applies to foreign investors using improper payment accounts).',
      practicalImpact:
        'Directly incentivizes retail investors to migrate accounts from unlicensed offshore exchanges to domestic pilot exchanges.',
    },
    'num-50-70m-kyc': {
      figure: '50 – 70M VND',
      unit: 'Million VND (Organization)',
      title: 'Fine for VASPs Failing Proper KYC Verification',
      citation: 'Decree 284/2026/NĐ-CP',
      explanation:
        'Crypto-asset service providers that open customer accounts without conducting or fully completing identity verification (KYC) face fines of VND 50–70 million.',
      practicalImpact:
        'Compels domestic exchanges to enforce strict eKYC matching 100% verified national IDs and owner-matched bank accounts.',
    },
    'num-70-100m-restricted': {
      figure: '70 – 100M VND',
      unit: 'Million VND',
      title: 'Fine for Trading Unauthorized / Restricted-Audience Crypto-Assets',
      citation: 'Decree 284/2026/NĐ-CP',
      explanation:
        'Applies to investors trading crypto-assets not yet permitted for trading or offered exclusively to foreign investors; also applies to VASPs delaying official launch disclosure beyond 07 working days.',
      practicalImpact:
        'VND 100 million is also the maximum statutory administrative fine for Individuals under Clause 1, Article 4 of Decree 284/2026/NĐ-CP.',
    },
    'num-150-200m-max': {
      figure: '150 – 200M VND',
      unit: 'Million VND (Organization)',
      title: 'Maximum Fine Bracket: Unlicensed Exchange, Illegal Issuance & Data Breach',
      citation: 'Clause 1, Article 4, Decree 284/2026/NĐ-CP',
      explanation:
        'Maximum fine of VND 150–200 million for organizations (individuals pay 1/2 = VND 75–100 million) applies to: operating an unlicensed exchange; unlawful token offering/issuance; unlawful trading or disclosure of crypto account data.',
      practicalImpact:
        'Accompanied by 01–03 months operational suspension, mandatory cancellation of offerings, full refund to investors, and disgorgement of illegal gains.',
    },
    'num-400m-aml': {
      figure: '≥ 400M VND',
      unit: 'Million VND / Day',
      title: 'Large-Value Transaction Reporting Threshold (AML / CTR)',
      citation: 'Decision 11/2023/QĐ-TTg & AML Law 14/2022/QH15',
      explanation:
        'Any transaction totaling VND 400 million or more in a single day (replacing the prior VND 300 million threshold from 01/12/2023) must be reported by reporting entities to the Anti-Money Laundering Department (SBV).',
      practicalImpact:
        'Splitting deposits/withdrawals below VND 400 million per day to evade reporting is one of the 15 specific suspicious indicators that trigger an STR.',
    },
    'num-500m-1000usd-wire': {
      figure: '500M VND / 1,000 USD',
      unit: 'EFT Reporting Threshold',
      title: 'Domestic & Cross-Border Electronic Funds Transfer (EFT) Reporting Thresholds',
      citation: 'Circular 09/2023/TT-NHNN',
      explanation:
        'Mandatory reporting for electronic funds transfers of VND 500 million or more (domestic) or USD 1,000 or more / foreign currency equivalent (international — aligned with FATF Travel Rule). KYC records must be retained for at least 05 years.',
      practicalImpact:
        'Cross-border on/off-ramp flows from USD 1,000 upward fall within the inter-agency MOF – MPS – SBV cross-checking grid.',
    },
    'num-blhs-206': {
      figure: '100M → 3B VND (20 yrs)',
      unit: 'Art. 206 Damage Threshold',
      title: 'Criminal Threshold for Using Unlawful Payment Instruments',
      citation: 'Article 206, 2015 Penal Code (amended 2017) & Decree 52/2024',
      explanation:
        'Using crypto as a payment instrument causing damage: 100M – <300M (VND 50–300M fine or 06 months – 03 years imprisonment); 300M – <1B (03–07 years); 1B – <3B (07–12 years); ≥ 3B VND (12–20 years). Below criminal threshold: administrative fine of VND 50–150M under Decrees 88/2019 & 143/2021.',
      practicalImpact:
        'Accepting USDT/BTC for real estate, vehicles, or high-value goods carries severe criminal prosecution risk.',
    },
    'num-blhs-290-324': {
      figure: '50M → 500M VND (20 yrs)',
      unit: 'Art. 290 & 324 Thresholds',
      title: 'Criminal Thresholds for Cyber Asset Appropriation & Money Laundering',
      citation: 'Articles 290 & 324, 2015 Penal Code (amended 2017)',
      explanation:
        'Article 290 (crypto scams, rug-pulls, wallet hacks): appropriating 50M – <200M (02–07 years imprisonment); 200M – <500M (07–15 years); ≥ 500M VND (12–20 years). Article 324 (Money Laundering via crypto): top bracket 10–15 years imprisonment when criminal proceeds ≥ VND 500 million.',
      practicalImpact:
        'Because Law 71/2025/QH15 recognizes digital assets as civil property, criminal valuation of damages in wallet hacks and rug-pulls from 2026 onward has a firm statutory basis.',
    },
  },
  zh: {
    'num-10000-ty': {
      figure: '100,000亿越南盾',
      unit: '十亿越南盾',
      title: '加密资产交易所（VASP）最低实缴注册资本',
      citation: '第05/2025/NQ-CP号决议',
      explanation:
        '申请提供加密资产交易市场组织服务牌照的越南企业，必须以越南盾实缴至少10,000十亿越南盾（10万亿越南盾）的注册资本。',
      practicalImpact:
        '约为普通证券经纪业务最低资本的33倍，仅允许大型商业银行、金融机构及科技集团财团参与。',
    },
    'num-65-pct-org': {
      figure: '≥ 65%',
      unit: '% 注册资本',
      title: '机构（法人）股东最低持股比例',
      citation: '第05/2025/NQ-CP号决议',
      explanation:
        'VASP至少65%的注册资本必须由法人机构股东/出资成员持有（境内外自然人合计最多持有35%）。',
      practicalImpact:
        '按10万亿越南盾注册资本计算，机构股东须实缴至少6.5万亿越南盾；出资机构须连续02年盈利且财务报表获无保留意见审计。',
    },
    'num-35-pct-inst': {
      figure: '> 35%（≥ 2家机构）',
      unit: '% 注册资本',
      title: '至少02家金融/科技机构持有超过35%注册资本',
      citation: '第05/2025/NQ-CP号决议第8条第3款a点',
      explanation:
        '在至少65%的机构持股中，必须有超过35%的注册资本由至少02家商业银行、证券公司、基金管理公司、保险公司或科技企业持有；每个机构/个人仅可向01家VASP出资。',
      practicalImpact:
        '防止“单一幕后控制人”设立壳公司，并防止在最多05家试点获牌交易所之间交叉持股（第05号决议第17条第1款đ点）。',
    },
    'num-49-pct-fol': {
      figure: '≤ 49%',
      unit: '% 注册资本',
      title: '外资持股上限（FOL）',
      citation: '第05/2025/NQ-CP号决议',
      explanation:
        '外国投资者在加密资产交易市场服务机构中的出资及持股总比例不得超过注册资本的49%。',
      practicalImpact:
        '国际交易所若想合法进入越南，不得设立100%外商独资公司，必须与持有至少51%控股权的越南本土伙伴合资。',
    },
    'num-level-4-infosec': {
      figure: '第4级 / 5级',
      unit: '国家信息安全等级',
      title: '交易所强制信息系统安全等级标准',
      citation: '第05/2025/NQ-CP号决议及《网络信息安全法》',
      explanation:
        '交易所及托管运营机构的IT系统必须经评审批准，达到越南5级信息安全体系中的第4级标准。',
      practicalImpact:
        '相当于核心银行系统与国家关键金融基础设施的安全级别，接受公安部A05局直接核查。',
    },
    'num-20-staff': {
      figure: '10 + 10名人员',
      unit: '持证专业人员',
      title: '最低专业持证人员要求（10名信息安全 + 10名证券）',
      citation: '第05/2025/NQ-CP号决议第8条第5款c点',
      explanation:
        '技术部门须至少有10名持有网络信息安全学历/证书的人员，业务部门须至少有10名持有证券从业资格证的人员；总经理（CEO）须具备至少02年管理经验。',
      practicalImpact:
        '将证券市场运营纪律与深度网络安全防御能力相结合。',
    },
    'num-15-days-prospectus': {
      figure: '≥ 15天',
      unit: '发行前天数',
      title: '代币发行前披露招股说明书的最低时限',
      citation: '第05/2025/NQ-CP号决议第6条第3款',
      explanation:
        '发行机构须在公开发售/发行基于实物资产的加密资产前至少15天，在自身及VASP官网公布招股说明书（第05号决议附录第01号表格）。',
      practicalImpact:
        '此外，VASP须在获牌后07个工作日内公告正式运营日期（违规按第284/2026号议定罚款7,000万–1亿越南盾）。',
    },
    'num-01-pct-pit': {
      figure: '0.1% / 每次卖出',
      unit: '% 转让金额',
      title: '个人所得税（个人）与企业所得税（外国机构）',
      citation: '第32/2026/TT-BTC号通知及第41/2026/TT-BTC号通知',
      explanation:
        '自然人（居民及非居民）按每次卖出转让金额缴纳0.1%个人所得税；外国机构按每次转让收入缴纳0.1%企业所得税。由交易所源泉扣缴。',
      practicalImpact:
        '税款按卖出总成交额计征（无论盈亏）。若高频交易每年资金周转100次，累计税负将约等于本金的10%。',
    },
    'num-20-pct-cit': {
      figure: '净利润的20%',
      unit: '% 应纳税所得额',
      title: '越南境内设立企业的企业所得税（CIT）',
      citation: '第32/2026/TT-BTC号通知及第15/2026/TT-BTC号通知',
      explanation:
        '本土企业按应纳税所得额（= 卖出价 − 买入成本 − 合法交易/托管费用）缴纳20%标准企业所得税。当期亏损则无需缴纳企业所得税。',
      practicalImpact:
        '0.1%交易额税与20%利润税的数学平衡点为单笔卖出净利润率0.5%：利润率<0.5%时企业税负更低；利润率>0.5%时个人优势明显。',
    },
    'num-0-pct-vat': {
      figure: '免征增值税',
      unit: '% 转让增值税',
      title: '加密资产转让免征增值税（VAT）',
      citation: '第32/2026/TT-BTC号通知',
      explanation:
        '加密资产买卖、转让行为本身不属于增值税征税对象。但VASP收取手续费的经纪、托管、交易组织服务仍按现行规定缴纳增值税。',
      practicalImpact:
        '避免投资者在境内交易所买卖比特币/ETH时被对本金价值征收10%增值税。',
    },
    'num-30-50m-offshore': {
      figure: '3,000万–5,000万越南盾',
      unit: '百万越南盾（个人）',
      title: '境内个人未通过持牌交易所交易的罚款',
      citation: '第284/2026/NĐ-CP号议定（2026年09月01日生效）',
      explanation:
        '境内投资者未通过财政部许可的服务机构（VASP）交易加密资产，处3,000万至5,000万越南盾罚款（外国投资者违规使用支付账户亦适用同档罚款）。',
      practicalImpact:
        '直接促使个人投资者将账户从无牌境外交易所迁回境内试点持牌交易所。',
    },
    'num-50-70m-kyc': {
      figure: '5,000万–7,000万越南盾',
      unit: '百万越南盾（机构）',
      title: 'VASP未按规定执行KYC身份核验的罚款',
      citation: '第284/2026/NĐ-CP号议定',
      explanation:
        '加密资产服务机构为客户开户但未执行或未完整执行身份识别流程（KYC）的，处5,000万至7,000万越南盾罚款。',
      practicalImpact:
        '强制境内交易所严格实施eKYC，100%核对身份证件与本人实名银行账户。',
    },
    'num-70-100m-restricted': {
      figure: '7,000万–1亿越南盾',
      unit: '百万越南盾',
      title: '交易未获准/限定对象加密资产的罚款',
      citation: '第284/2026/NĐ-CP号议定',
      explanation:
        '适用于交易未获准交易或仅面向外国投资者发售的加密资产的投资者；亦适用于逾期超07个工作日未公告正式运营日期的VASP。',
      practicalImpact:
        '1亿越南盾同时也是第284/2026/NĐ-CP号议定第4条第1款规定的个人行政罚款上限。',
    },
    'num-150-200m-max': {
      figure: '1.5亿–2亿越南盾',
      unit: '百万越南盾（机构）',
      title: '顶格罚款档：非法设交易所、违规发币及泄露账户数据',
      citation: '第284/2026/NĐ-CP号议定第4条第1款',
      explanation:
        '机构最高罚款1.5亿–2亿越南盾（个人减半为7,500万–1亿越南盾），适用于：无牌组织交易所；违规发售/发行代币；非法买卖或公开加密资产账户数据。',
      practicalImpact:
        '并处停业整顿01–03个月、强制撤销发行、全额退还投资者资金并没收非法所得。',
    },
    'num-400m-aml': {
      figure: '≥ 4亿越南盾',
      unit: '百万越南盾 / 日',
      title: '大额交易申报门槛（反洗钱 / CTR）',
      citation: '第11/2023/QĐ-TTg号决定及第14/2022/QH15号反洗钱法',
      explanation:
        '单日累计交易金额达4亿越南盾及以上（自2023年12月01日起取代原3亿越南盾标准），报告机构须向越南国家银行反洗钱局申报。',
      practicalImpact:
        '故意拆分为多笔低于4亿越南盾的充提以规避申报，属于15项特定可疑交易特征之一，极易触发可疑交易报告（STR）。',
    },
    'num-500m-1000usd-wire': {
      figure: '5亿越南盾 / 1,000美元',
      unit: '电子转账申报门槛',
      title: '境内及跨境电子资金转账申报门槛',
      citation: '第09/2023/TT-NHNN号通知',
      explanation:
        '强制申报5亿越南盾及以上（境内）或1,000美元及以上/等值外币（跨境——与FATF旅行规则接轨）的电子资金转账。KYC档案须至少保存05年。',
      practicalImpact:
        '金额达1,000美元以上的跨境出入金资金流均纳入财政部–公安部–国家银行三部门联合核查网。',
    },
    'num-blhs-206': {
      figure: '1亿 → 30亿越南盾（20年刑期）',
      unit: '第206条损失门槛',
      title: '使用非法支付工具的刑事立案标准',
      citation: '2015年刑法典（2017年修订）第206条及第52/2024号议定',
      explanation:
        '使用加密资产作为支付工具造成损失：1亿–<3亿（罚金5,000万–3亿或有期徒刑06个月–03年）；3亿–<10亿（03–07年）；10亿–<30亿（07–12年）；≥30亿越南盾（12–20年）。未达刑事标准按第88/2019及143/2021号议定处5,000万–1.5亿行政罚款。',
      practicalImpact:
        '收取USDT/BTC支付房产、汽车或大额商品货款面临极高刑事风险。',
    },
    'num-blhs-290-324': {
      figure: '5,000万 → 5亿越南盾（20年刑期）',
      unit: '第290条及第324条门槛',
      title: '网络侵占资产罪与洗钱罪刑事标准',
      citation: '2015年刑法典（2017年修订）第290条及第324条',
      explanation:
        '第290条（加密项目诈骗、Rug-pull、盗钱包）：侵占5,000万–<2亿（02–07年徒刑）；2亿–<5亿（07–15年）；≥5亿越南盾（12–20年）。第324条（加密洗钱）：涉案资金/资产≥5亿越南盾最高处10–15年徒刑。',
      practicalImpact:
        '因第71/2025/QH15号法确认数字资产为民事财产，2026年起盗币/Rug-pull案件的刑事定损具备坚实法律依据。',
    },
  },
};

export function getLegalKeyNumbers(lang: SupportedLanguage): LegalKeyNumberItem[] {
  if (lang === 'vi') return LEGAL_KEY_NUMBERS;
  const map = LEGAL_KEY_NUMBERS_I18N[lang];
  return LEGAL_KEY_NUMBERS.map((item) => {
    const tr = map[item.id];
    return tr ? { ...item, ...tr } : item;
  });
}

// ============================================================================
// 3. VIOLATION SCENARIOS (10 ITEMS)
// ============================================================================

const VIOLATION_SCENARIOS_I18N: Record<
  NonViLang,
  Record<ViolationScenarioId, { label: string; group: string }>
> = {
  en: {
    compliant_licensed_trade: {
      label: 'Lawful trading via an MOF-licensed exchange (with completed eKYC)',
      group: 'Full Compliance',
    },
    offshore_unlicensed_trade: {
      label: 'Domestic investor trading on international / MOF-unlicensed exchanges',
      group: 'Trading (Decree 284/2026)',
    },
    foreign_only_token_trade: {
      label: 'Domestic investor trading unauthorized tokens or foreign-investor-only tokens',
      group: 'Trading (Decree 284/2026)',
    },
    crypto_payment_goods: {
      label: 'Using USDT / Bitcoin / ETH to pay for goods, services, or real estate',
      group: 'Payments & Banking (Decree 52/2024 & Art. 206 Penal Code)',
    },
    vasp_missing_kyc: {
      label: 'VASP opening customer accounts without identity verification (KYC)',
      group: 'VASP Operations (Decree 284/2026)',
    },
    vasp_late_disclosure_7d: {
      label: 'VASP delaying official launch announcement > 07 working days / false disclosure',
      group: 'Information Disclosure (Decree 284/2026)',
    },
    unlicensed_exchange_or_issuance: {
      label: 'Operating an unlicensed exchange or unlawful token offering/issuance',
      group: 'Issuance & Market Operation (Decree 284/2026)',
    },
    account_data_breach_sale: {
      label: 'Unlawfully collecting, buying/selling, or disclosing crypto account data',
      group: 'Data & Security (Decree 284/2026)',
    },
    fraud_rugpull_cyber: {
      label: 'Creating scam projects, rug-pulls, or phishing websites/wallets to steal digital assets',
      group: 'Cybercrime (Article 290 Penal Code)',
    },
    money_laundering_crypto: {
      label: 'Using crypto-assets / mixers to launder proceeds of crime',
      group: 'Money Laundering (Article 324 Penal Code)',
    },
  },
  zh: {
    compliant_licensed_trade: {
      label: '通过财政部持牌交易所合规交易（已完成eKYC）',
      group: '合规标准',
    },
    offshore_unlicensed_trade: {
      label: '境内投资者在国际交易所或未经财政部许可的机构交易',
      group: '交易合规（第284/2026号议定）',
    },
    foreign_only_token_trade: {
      label: '境内投资者买卖未获准或仅限外国投资者的代币',
      group: '交易合规（第284/2026号议定）',
    },
    crypto_payment_goods: {
      label: '使用USDT / 比特币 / ETH支付商品、服务或房地产货款',
      group: '支付与银行（第52/2024号议定及刑法典第206条）',
    },
    vasp_missing_kyc: {
      label: 'VASP机构开立客户账户但未核验客户身份（KYC）',
      group: 'VASP运营（第284/2026号议定）',
    },
    vasp_late_disclosure_7d: {
      label: 'VASP逾期超07个工作日未公告正式运营日期或虚假披露信息',
      group: '信息披露（第284/2026号议定）',
    },
    unlicensed_exchange_or_issuance: {
      label: '擅自开设无牌交易所或违规公开发售/发行代币',
      group: '发行与市场组织（第284/2026号议定）',
    },
    account_data_breach_sale: {
      label: '非法收集、买卖或公开加密资产账户数据',
      group: '数据与安全（第284/2026号议定）',
    },
    fraud_rugpull_cyber: {
      label: '设立虚假项目、Rug-pull或仿冒网站/钱包侵占数字资产',
      group: '网络犯罪（刑法典第290条）',
    },
    money_laundering_crypto: {
      label: '利用加密资产/混币器清洗犯罪所得资金',
      group: '洗钱罪（刑法典第324条）',
    },
  },
};

export function getViolationScenarios(
  lang: SupportedLanguage,
): Array<{ id: ViolationScenarioId; label: string; group: string }> {
  if (lang === 'vi') return VIOLATION_SCENARIOS;
  const map = VIOLATION_SCENARIOS_I18N[lang];
  return VIOLATION_SCENARIOS.map((item) => ({
    ...item,
    ...map[item.id],
  }));
}

// ============================================================================
// 4. VBPL FILES (15 RECORDS)
// ============================================================================

type VbplTranslation = {
  code: string;
  shortTitle: string;
  issuer: string;
  formsLabel?: string;
};

const VBPL_FILES_I18N: Record<NonViLang, Record<string, VbplTranslation>> = {
  en: {
    'luat-71-2025-qh15': {
      code: 'Law No. 71/2025/QH15',
      shortTitle: 'Law on Digital Technology Industry (Arts. 46–48: Digital Assets)',
      issuer: '15th National Assembly',
    },
    'nq-05-2025-nq-cp': {
      code: 'Resolution No. 05/2025/NQ-CP',
      shortTitle: 'Pilot Implementation of the Crypto-Asset Market in Vietnam (5-Year Pilot)',
      issuer: 'Government of Vietnam',
      formsLabel: 'Download 9 Official Forms (Forms 01–09, Res. 05)',
    },
    'nd-284-2026-nd-cp': {
      code: 'Decree No. 284/2026/NĐ-CP',
      shortTitle: 'Administrative Sanctions in Crypto-Assets & the Crypto-Asset Market',
      issuer: 'Government of Vietnam',
    },
    'tt-32-2026-tt-btc': {
      code: 'Circular No. 32/2026/TT-BTC',
      shortTitle: 'Guidance on VAT, CIT, and PIT for Crypto-Assets',
      issuer: 'Ministry of Finance',
    },
    'tt-41-2026-tt-btc': {
      code: 'Circular No. 41/2026/TT-BTC',
      shortTitle: 'Guidance on Tax Declaration, Withholding, Payment & Finalization for Crypto-Assets',
      issuer: 'Ministry of Finance',
      formsLabel: 'Download 3 Tax Forms (01/TSMH, 01-1/BK-TSMH, 01/CTKT-TSMH)',
    },
    'luat-23-2026-qh16': {
      code: 'Law No. 23/2026/QH16',
      shortTitle: 'Amendments to SBV Law, AML Law (Art. 33a: 15 Red Flags) & Credit Institutions Law',
      issuer: '16th National Assembly',
    },
    'qd-96-qd-btc': {
      code: 'Decision No. 96/QĐ-BTC',
      shortTitle: 'Publication of 03 Administrative Procedures for VASP Licensing, Amendment & Revocation',
      issuer: 'Ministry of Finance',
    },
    'nd-353-2025-nd-cp': {
      code: 'Decree No. 353/2025/NĐ-CP',
      shortTitle: 'Implementing Guidance for Digital Technology Industry Law & Digital Sandbox',
      issuer: 'Government of Vietnam',
      formsLabel: 'Download 11 Digital Tech Sandbox Forms (TNCNS01–11)',
    },
    'nq-222-2025-qh15': {
      code: 'Resolution No. 222/2025/QH15',
      shortTitle: 'International Financial Centers in Vietnam (Ho Chi Minh City & Da Nang)',
      issuer: '15th National Assembly',
    },
    'nd-94-2025-nd-cp': {
      code: 'Decree No. 94/2025/NĐ-CP',
      shortTitle: 'Controlled Regulatory Sandbox Mechanism in the Banking Sector',
      issuer: 'Government of Vietnam',
      formsLabel: 'Download 17 Banking Sandbox Forms & Appendices',
    },
    'nd-52-2024-nd-cp': {
      code: 'Decree No. 52/2024/NĐ-CP',
      shortTitle: 'Regulations on Non-Cash Payments',
      issuer: 'Government of Vietnam',
      formsLabel: 'Download 16 Forms of Decree 52/2024/NĐ-CP',
    },
    'luat-14-2022-qh15': {
      code: 'Law No. 14/2022/QH15',
      shortTitle: 'Law on Anti-Money Laundering (2022)',
      issuer: '15th National Assembly',
    },
    'nd-19-2023-nd-cp': {
      code: 'Decree No. 19/2023/NĐ-CP',
      shortTitle: 'Detailed Implementation of the Law on Anti-Money Laundering',
      issuer: 'Government of Vietnam',
      formsLabel: 'Download National Money Laundering Risk Assessment Appendix',
    },
    'qd-11-2023-qd-ttg': {
      code: 'Decision No. 11/2023/QĐ-TTg',
      shortTitle: 'Large-Value Transaction Reporting Threshold (VND 400 Million)',
      issuer: 'Prime Minister',
    },
    'tt-09-2023-tt-nhnn': {
      code: 'Circular No. 09/2023/TT-NHNN',
      shortTitle: 'Implementing Guidance for AML Law (VND 500M / USD 1,000 EFT Thresholds)',
      issuer: 'State Bank of Vietnam (SBV)',
      formsLabel: 'Download 8 AML Reporting Forms (Forms 01–07 & Appendix I)',
    },
  },
  zh: {
    'luat-71-2025-qh15': {
      code: '第71/2025/QH15号法',
      shortTitle: '《数字技术产业法》（第46–48条：数字资产）',
      issuer: '第十五届国会',
    },
    'nq-05-2025-nq-cp': {
      code: '第05/2025/NQ-CP号决议',
      shortTitle: '越南加密资产市场试点实施决议（5年期）',
      issuer: '越南政府',
      formsLabel: '下载9份官方表格（第05号决议表格01–09）',
    },
    'nd-284-2026-nd-cp': {
      code: '第284/2026/NĐ-CP号议定',
      shortTitle: '加密资产及加密资产市场行政违法处罚规定',
      issuer: '越南政府',
    },
    'tt-32-2026-tt-btc': {
      code: '第32/2026/TT-BTC号通知',
      shortTitle: '加密资产增值税、企业所得税及个人所得税指导通知',
      issuer: '越南财政部',
    },
    'tt-41-2026-tt-btc': {
      code: '第41/2026/TT-BTC号通知',
      shortTitle: '加密资产税款申报、扣缴、缴纳及汇算清缴指导通知',
      issuer: '越南财政部',
      formsLabel: '下载3份税务表格（01/TSMH、01-1/BK-TSMH、01/CTKT-TSMH）',
    },
    'luat-23-2026-qh16': {
      code: '第23/2026/QH16号法',
      shortTitle: '修订国家银行法、反洗钱法（第33a条：15项特征）及信贷机构法',
      issuer: '第十六届国会',
    },
    'qd-96-qd-btc': {
      code: '第96/QĐ-BTC号决定',
      shortTitle: '公布VASP牌照核发、变更及吊销03项行政程序',
      issuer: '越南财政部',
    },
    'nd-353-2025-nd-cp': {
      code: '第353/2025/NĐ-CP号议定',
      shortTitle: '《数字技术产业法》实施细则及数字沙盒机制',
      issuer: '越南政府',
      formsLabel: '下载11份数字技术沙盒表格（TNCNS01–11）',
    },
    'nq-222-2025-qh15': {
      code: '第222/2025/QH15号决议',
      shortTitle: '关于越南国际金融中心（胡志明市及岘港）',
      issuer: '第十五届国会',
    },
    'nd-94-2025-nd-cp': {
      code: '第94/2025/NĐ-CP号议定',
      shortTitle: '银行业可控监管沙盒机制',
      issuer: '越南政府',
      formsLabel: '下载17份银行业沙盒表格及附录',
    },
    'nd-52-2024-nd-cp': {
      code: '第52/2024/NĐ-CP号议定',
      shortTitle: '关于非现金支付的规定',
      issuer: '越南政府',
      formsLabel: '下载第52/2024/NĐ-CP号议定16份表格',
    },
    'luat-14-2022-qh15': {
      code: '第14/2022/QH15号法',
      shortTitle: '2022年《反洗钱法》',
      issuer: '第十五届国会',
    },
    'nd-19-2023-nd-cp': {
      code: '第19/2023/NĐ-CP号议定',
      shortTitle: '《反洗钱法》详细实施细则',
      issuer: '越南政府',
      formsLabel: '下载国家洗钱风险评估附录',
    },
    'qd-11-2023-qd-ttg': {
      code: '第11/2023/QĐ-TTg号决定',
      shortTitle: '大额交易须申报标准（4亿越南盾）',
      issuer: '政府总理',
    },
    'tt-09-2023-tt-nhnn': {
      code: '第09/2023/TT-NHNN号通知',
      shortTitle: '《反洗钱法》实施指导通知（5亿越南盾 / 1,000美元）',
      issuer: '越南国家银行（SBV）',
      formsLabel: '下载8份反洗钱申报表格（表格01–07及附录I）',
    },
  },
};

export function getVbplFiles(lang: SupportedLanguage): VbplFileRecord[] {
  if (lang === 'vi') return VBPL_FILES;
  const map = VBPL_FILES_I18N[lang];
  return VBPL_FILES.map((doc) => {
    const tr = map[doc.id];
    if (!tr) return doc;
    return {
      ...doc,
      code: tr.code,
      shortTitle: tr.shortTitle,
      issuer: tr.issuer,
      formsLabel: tr.formsLabel ?? doc.formsLabel,
    };
  });
}

// ============================================================================
// 5. ARTICLE 33a SUSPICIOUS SIGNS (15 SIGNS)
// ============================================================================

export type Article33aSignItem = (typeof ARTICLE_33A_SUSPICIOUS_SIGNS)[number];

type Article33aTranslation = Omit<Article33aSignItem, 'num'>;

const ARTICLE_33A_SIGNS_I18N: Record<NonViLang, Record<number, Article33aTranslation>> = {
  en: {
    1: {
      title: 'Structuring Below Thresholds or Rapid Clustered Transactions',
      exactRule:
        'Splitting crypto-asset transactions into multiple amounts below CDD or reporting thresholds, or executing numerous large-value transactions within a short period without a clear business purpose.',
      individualTip: 'Never intentionally split deposits/withdrawals under VND 400M or USD 1,000 to evade reporting.',
      organizationControl: 'Deploy automated Structuring / Smurfing alerts aggregating daily/weekly totals.',
    },
    2: {
      title: 'Abnormal Activity Immediately After Account Opening or on Dormant Accounts',
      exactRule:
        'Sequential deposits, trades, and withdrawals within a very short time after opening an account; an unusually large initial deposit; or a long-dormant account suddenly generating abnormal value or frequency.',
      individualTip: 'When making a large initial deposit or reactivating an old account, prepare source-of-funds documents in advance.',
      organizationControl: 'Trigger Enhanced Due Diligence (EDD) reviews for new or dormant accounts with sudden spikes.',
    },
    3: {
      title: 'Immediate Transfers to VASPs in High-Risk Jurisdictions (FATF List)',
      exactRule:
        'Immediately transferring crypto-assets to multiple VASPs in countries/territories on FATF warning lists or lacking adequate AML frameworks without a reasonable connection to the customer’s residence or business.',
      individualTip: 'Avoid withdrawing assets to offshore exchanges domiciled in FATF high-risk jurisdictions.',
      organizationControl: 'Continuously update FATF high-risk jurisdiction lists and enforce Travel Rule counterparty screening.',
    },
    4: {
      title: 'Circular Asset Swapping or Accepting Abnormal Losses/Fees',
      exactRule:
        'Converting across multiple different crypto-assets without a rational investment purpose, or converting to fiat under unfavorable pricing while accepting unusual losses or excessively high fees.',
      individualTip: 'Avoid pointless multi-token circular swaps solely to cash out.',
      organizationControl: 'Monitor chain-hopping and rapid economically irrational asset conversions.',
    },
    5: {
      title: 'Consolidating Multiple Wallets or Mass Distribution (Fan-in / Fan-out)',
      exactRule:
        'Multiple unrelated accounts or wallet addresses transferring into a single wallet address, or a single account transferring roughly equal amounts consecutively to many wallet addresses in a short span.',
      individualTip: 'Never use a personal exchange account to pool funds or distribute tokens for unrelated third parties.',
      organizationControl: 'Run on-chain graph analytics to detect abnormal fan-in / fan-out patterns.',
    },
    6: {
      title: 'Privacy Coins or Mixing / Tumbling Services',
      exactRule:
        'Transacting in anonymity-enhanced crypto-assets, using mixing/tumbling services, or repeatedly converting from public ledgers into privacy assets to break traceability.',
      individualTip: 'Strictly avoid mixers/tumblers or privacy coins when depositing into licensed exchanges.',
      organizationControl: 'Immediately block and report assets with transaction history linked to mixers or privacy protocols.',
    },
    7: {
      title: 'Links to Darknet, Ransomware, Scams, Illegal Gambling, or Stolen Assets',
      exactRule:
        'Transactions from wallet addresses or VASPs identified or flagged by competent authorities as linked to darknet markets, ransomware, fraud, illegal online gambling, or hacked/stolen assets.',
      individualTip: 'Do not receive crypto from online gambling, unverified P2P counterparties, or opaque projects.',
      organizationControl: 'Integrate real-time KYT (Know Your Transaction) blacklist and sanctions screening.',
    },
    8: {
      title: 'IP Anonymizers (VPN/Tor) or Multiple Accounts Sharing One Device',
      exactRule:
        'Accessing a VASP platform via identity/IP anonymizing tools, or multiple accounts registered under different identities operating from the same device or IP address.',
      individualTip: 'Disable VPN/Tor when logging into licensed exchanges; never log into another person’s account on your device.',
      organizationControl: 'Log and cross-check IP history and device fingerprints for at least 10 years on servers located in Vietnam (Art. 15, Res. 05).',
    },
    9: {
      title: 'Refusal/Delay of KYC or Suspected Forged Documents',
      exactRule:
        'Customer refuses or delays providing KYC/source-of-assets documents; submits forged documents or inconsistent information; or fails to reasonably explain transaction purpose and counterparties.',
      individualTip: 'Keep your national ID/eID up to date and respond truthfully to exchange verification requests.',
      organizationControl: 'Decline transactions and file an STR when a customer fails KYC/EDD.',
    },
    10: {
      title: 'Wallets Flagged in Public Illicit Sources or High-Risk Cross-Chain Bridges',
      exactRule:
        'Wallet address appears in public intelligence sources linked to illicit activity, or deposited/withdrawn assets have a history passing through cross-chain bridges rated high-risk.',
      individualTip: 'Verify the reputation and security of cross-chain bridges before moving assets onto a domestic exchange.',
      organizationControl: 'Incorporate cross-chain bridge risk scoring into KYT rule engines.',
    },
    11: {
      title: 'Nominee Accounts, Money Mules, or Fraud Victims',
      exactRule:
        'Customer shows signs of acting as a nominee, being exploited as an intermediary, or being a fraud victim (including limited knowledge paired with high-frequency/high-value trades inconsistent with profile, or acting on third-party instructions).',
      individualTip: 'NEVER rent out, lend, or open an exchange or bank account in your name for someone else.',
      organizationControl: 'Flag mule-account risks and conduct direct customer outreach verification.',
    },
    12: {
      title: 'Assets Originating from Fraudulent ICOs or Weak-AML Exchanges',
      exactRule:
        'Asset origin primarily derives from opaque or potentially fraudulent Initial Coin Offerings (ICOs), or directly from mixing services or VASPs lacking AML controls.',
      individualTip: 'Maintain transparent purchase and trading records proving asset origin before depositing onto domestic exchanges.',
      organizationControl: 'Verify Source of Wealth / Source of Funds for substantial deposits.',
    },
    13: {
      title: 'Transacting with VASPs of Unclear Legal Status or Suspended/Revoked Licenses',
      exactRule:
        'Transacting with a VASP whose valid legal status cannot be verified, operating in an unregulated jurisdiction, absent from local licensing registries, or subject to warnings/suspension/revocation.',
      individualTip: 'Trade only with VASPs on the official list licensed by the Ministry of Finance.',
      organizationControl: 'Maintain a counterparty VASP whitelist and review it periodically.',
    },
    14: {
      title: 'Suspicious Transfer Memos, Frequent Credential Changes, or Mismatched IPs',
      exactRule:
        'Transaction remarks indicate illicit activity; customer frequently alters identification/authentication details; transactions originate from IPs inconsistent with residence; or multiple accounts are opened from a single IP.',
      individualTip: 'Use clear transfer memos and avoid unusually frequent phone/email/2FA device changes.',
      organizationControl: 'Monitor transfer memo keywords and security-credential change frequency.',
    },
    15: {
      title: 'Transacting via VASPs Domiciled in FATF High-Risk Jurisdictions',
      exactRule:
        'Customer conducts transactions through a VASP headquartered or operating in a country/territory on FATF warning lists or lacking sufficient AML regulations for crypto-assets.',
      individualTip: 'Avoid depositing or withdrawing through platforms headquartered in jurisdictions without AML supervision.',
      organizationControl: 'Apply Enhanced Due Diligence (EDD) or block flows to/from FATF black/grey-list jurisdictions.',
    },
  },
  zh: {
    1: {
      title: '拆分交易规避门槛或短时间密集交易',
      exactRule:
        '将加密资产交易拆分为多笔低于客户尽职调查或申报门槛的金额，或在短时间内无明确商业目的频繁进行大额交易。',
      individualTip: '切勿故意将充提拆分为低于4亿越南盾或1,000美元的小额交易以规避申报。',
      organizationControl: '部署自动拆分/化整为零（Structuring/Smurfing）预警，按日/周汇总监测。',
    },
    2: {
      title: '开户后立即出现异常或“休眠账户”突然活跃',
      exactRule:
        '开户后极短时间内连续充值、交易并提现；首次充值金额异常巨大；或长期不活跃的账户突然产生异常大额或高频交易。',
      individualTip: '首次大额充值或重新启用旧账户时，提前准备好资金来源证明材料。',
      organizationControl: '对出现突发性异动的新开户或休眠账户启动强化尽职调查（EDD）。',
    },
    3: {
      title: '立即转往高风险国家/地区（FATF名单）的VASP',
      exactRule:
        '将加密资产立即转往位于FATF警示名单国家/地区或缺乏完善反洗钱框架的多家VASP，且与客户居住地或经营活动无合理关联。',
      individualTip: '避免将资产提现至注册在FATF高风险司法管辖区的境外交易所。',
      organizationControl: '自动更新FATF高风险地区名单并执行旅行规则（Travel Rule）对手方筛查。',
    },
    4: {
      title: '循环兑换或接受异常亏损/高额手续费',
      exactRule:
        '无合理投资目的在多种加密资产间反复兑换，或在价格明显不利的条件下兑换法币、接受异常亏损或畸高手续费。',
      individualTip: '避免仅为套现而在多种代币间进行无意义的循环闪兑。',
      organizationControl: '监测链上跳转（chain-hopping）及违背经济理性的快速资产转换行为。',
    },
    5: {
      title: '多钱包集中归集或集中分散转账（Fan-in / Fan-out）',
      exactRule:
        '多个无明显关联的账户或钱包地址共同转入同一钱包地址，或单一账户在短时间内连续向多个钱包地址转出相近金额。',
      individualTip: '切勿使用个人交易所账户替陌生人代收归集或批量分发资金/代币。',
      organizationControl: '利用链上图谱分析识别异常的归集（fan-in）与分散（fan-out）模式。',
    },
    6: {
      title: '使用隐私币或混币服务（Mixer / Tumbler）',
      exactRule:
        '交易具备增强匿名特性的加密资产、使用混币服务，或多次将公开账本资产转换为匿名资产以切断资金追踪链路。',
      individualTip: '严禁使用混币器/隐私币向持牌交易所充值。',
      organizationControl: '立即拦截并上报曾与混币器或隐私协议交互的资产。',
    },
    7: {
      title: '关联暗网、勒索、诈骗、非法赌博或被盗资产钱包',
      exactRule:
        '交易源自经主管机关认定或预警与暗网、勒索软件、诈骗、非法网络赌博或被盗资产相关的钱包地址或VASP。',
      individualTip: '切勿接收来自网络赌博、不明P2P对手方或不透明项目的加密资产。',
      organizationControl: '集成实时KYT（了解你的交易）黑名单及制裁名单筛查系统。',
    },
    8: {
      title: '使用IP匿名工具（VPN/Tor）或多账户共用设备',
      exactRule:
        '通过身份/IP匿名工具访问VASP平台，或多个不同实名账户在同一设备或同一IP地址上操作。',
      individualTip: '登录持牌交易所时关闭VPN/Tor；切勿在同一设备上代他人登录账户。',
      organizationControl: '在越南境内服务器至少保存10年IP历史与设备指纹并交叉核对（第05号决议第15条）。',
    },
    9: {
      title: '拒绝/拖延KYC或材料涉嫌伪造',
      exactRule:
        '客户拒绝或拖延提供KYC/资产来源材料；提供伪造证件或前后矛盾的信息；或无法合理解释交易目的及交易对手方。',
      individualTip: '及时更新本人实名身份证件/电子身份证，并如实配合交易所核验要求。',
      organizationControl: '客户未通过KYC/EDD时拒绝交易并提交可疑交易报告（STR）。',
    },
    10: {
      title: '钱包出现在公开非法情报源或经过高风险跨链桥',
      exactRule:
        '钱包地址出现在与非法活动相关的公开信息源中，或充提资产历史记录经过被评估为高风险的跨链桥（cross-chain bridge）。',
      individualTip: '将资产转回境内交易所前，务必核查所用跨链桥的信誉与安全性。',
      organizationControl: '将跨链桥风险评分纳入KYT监测规则体系。',
    },
    11: {
      title: '代持账户、被利用作中转或沦为诈骗受害者',
      exactRule:
        '客户存在代持账户、被利用充当中介或遭受诈骗的迹象（包括缺乏相关认知但交易频率/金额与个人资料明显不符，或在第三方指示下操作）。',
      individualTip: '绝对不要出租、出借或替他人实名代开交易所账户或银行账户。',
      organizationControl: '预警“出租账户/钱骡账户（mule account）”风险并直接联系客户核实。',
    },
    12: {
      title: '资产源自欺诈性ICO或缺乏反洗钱管控的交易所',
      exactRule:
        '资产主要来源于不透明或涉嫌欺诈的首次代币发行（ICO），或直接来自混币服务及缺乏反洗钱管控的VASP。',
      individualTip: '向境内交易所充值前，妥善保存证明资产合法来源的完整买卖记录。',
      organizationControl: '对大额充值核查财富来源（SoW）与资金来源（SoF）。',
    },
    13: {
      title: '与法律地位不明或被暂停/吊销牌照的VASP交易',
      exactRule:
        '与无法确认合法主体资格、位于无监管框架地区、未列入当地持牌名录或已被警示/暂停/吊销牌照的VASP发生交易。',
      individualTip: '仅与财政部官方公布获牌名单中的VASP开展交易。',
      organizationControl: '维护合规对手方VASP白名单并定期复核。',
    },
    14: {
      title: '交易备注异常、频繁变更认证信息或IP与居住地不符',
      exactRule:
        '转账备注含有非法迹象；客户频繁更换身份/认证信息；交易IP与常住地明显不符，或从同一IP开立多个账户。',
      individualTip: '清晰填写转账附言，避免异常频繁地更换手机号、邮箱或安全验证设备。',
      organizationControl: '监控转账附言敏感词及安全认证信息变更频率。',
    },
    15: {
      title: '通过总部位于FATF高风险地区的VASP进行交易',
      exactRule:
        '客户通过总部设在或运营于FATF警示名单国家/地区，或尚未建立完善加密资产反洗钱法律框架地区的VASP开展交易。',
      individualTip: '避免通过总部位于无反洗钱监管地区的平台进行充提。',
      organizationControl: '对往来FATF黑/灰名单地区的资金流采取强化尽职调查（EDD）或予以拦截。',
    },
  },
};

export function getArticle33aSigns(lang: SupportedLanguage): Article33aSignItem[] {
  if (lang === 'vi') return ARTICLE_33A_SUSPICIOUS_SIGNS;
  const map = ARTICLE_33A_SIGNS_I18N[lang];
  return ARTICLE_33A_SUSPICIOUS_SIGNS.map((sign) => {
    const tr = map[sign.num];
    return tr ? { ...sign, ...tr } : sign;
  });
}

// ============================================================================
// 6. PERSONAL ACTIVITIES MATRIX (12 ACTIVITIES)
// ============================================================================

type PersonalActivityTranslation = Pick<
  PersonalActivityComparison,
  | 'title'
  | 'beforeDec2026'
  | 'duringTransition'
  | 'afterJun24_2027'
  | 'penaltyOrRisk'
  | 'referenceNote'
  | 'citations'
  | 'selfCheckPrompt'
>;

const PERSONAL_ACTIVITIES_MATRIX_I18N: Record<
  NonViLang,
  Record<string, PersonalActivityTranslation>
> = {
  en: {
    'spot-offshore': {
      title: '1. Spot Trading on Unlicensed International Exchanges (Binance, OKX, Bybit...)',
      beforeDec2026:
        'Fell in a "grey zone" prior to domestic pilot exchanges; no dedicated administrative sanction existed specifically for trading on offshore exchanges.',
      duringTransition:
        '06-month transition window (24/12/2026 – 24/06/2027): Investors may open accounts at MOF-licensed VASPs (such as SCEX) to prepare migration and lawful custody.',
      afterJun24_2027:
        'PROHIBITED for domestic investors. All crypto-asset trading must be conducted through VASPs licensed by the Ministry of Finance.',
      penaltyOrRisk:
        'Fine of VND 30 – 50 million (Art. 9 Cl. 1, Decree 284/2026) or criminal prosecution depending on nature and severity (Art. 7 Cl. 2, Res. 05).',
      referenceNote:
        'Reference: Audit assets held on offshore exchanges, export complete trade histories (CSV/statements) as proof of asset origin, and monitor the official MOF list of licensed VASPs ahead of 24/06/2027.',
      citations: ['Clause 2, Article 7, Resolution 05/2025/NQ-CP', 'Clause 1, Article 9, Decree 284/2026/NĐ-CP'],
      selfCheckPrompt: 'I am still Spot trading on international exchanges (not licensed by the MOF)',
    },
    'p2p-offshore': {
      title: '2. P2P Trading (USDT ↔ VND) via Personal Bank Accounts on Offshore Exchanges',
      beforeDec2026:
        'Widespread, but carried high risk of bank account freezes from inadvertently receiving funds tied to fraud or money laundering.',
      duringTransition:
        'AML risk rises sharply after Law 23/2026/QH16 takes effect (01/12/2026) and the MOF – MPS – SBV Inter-Agency Coordination Regulation launches (30/12/2026).',
      afterJun24_2027:
        'PROHIBITED (constitutes both trading outside a licensed VASP and carries extreme risk of tainted funds/P2P money laundering).',
      penaltyOrRisk:
        'Fine of VND 30 – 50 million (Decree 284/2026) + risk of bank account freeze / criminal exposure under Article 324 Penal Code if linked to illicit proceeds.',
      referenceNote:
        'Reference: Strictly minimize P2P trades with unverified merchants or personal bank accounts; prioritize owner-matched VND deposits/withdrawals via licensed VASPs.',
      citations: ['Article 9, Decree 284/2026/NĐ-CP', 'Article 33a, Law 23/2026/QH16'],
      selfCheckPrompt: 'I frequently buy/sell USDT via P2P using personal bank accounts on offshore exchanges',
    },
    'futures-margin-offshore': {
      title: '3. Derivatives (Futures), Leverage (Margin) & Copy Trading on Offshore Exchanges',
      beforeDec2026:
        'Unprotected under Vietnamese law in the event of disputes, exchange collapse, or liquidity manipulation.',
      duringTransition:
        'During the transition window, consider gradually closing long-term open positions and moving collateral back to lawful channels before 24/06/2027.',
      afterJun24_2027:
        'PROHIBITED through any organization not licensed by the Ministry of Finance.',
      penaltyOrRisk:
        'Fine of VND 30 – 50 million (Art. 9 Cl. 1, Decree 284/2026); no legal protection of property rights in disputes.',
      referenceNote:
        'Reference: Do not maintain derivatives contracts or margin collateral on unlicensed platforms past 24/06/2027; verify permitted product catalogs on domestic VASPs.',
      citations: ['Clause 2, Article 7, Resolution 05/2025/NQ-CP', 'Clause 1, Article 9, Decree 284/2026/NĐ-CP'],
      selfCheckPrompt: 'I currently trade Futures / Margin / Copy Trading on offshore exchanges',
    },
    'spot-licensed-vn': {
      title: '4. Opening Accounts, Custody & Trading on MOF-Licensed Exchanges (SCEX & up to 05 VASPs)',
      beforeDec2026:
        'No domestic exchange had been officially licensed prior to 24/12/2026.',
      duringTransition:
        'PERMITTED IMMEDIATELY: Domestic investors holding crypto-assets may open accounts at licensed VASPs (01 account per VASP) for custody and VND trading.',
      afterJun24_2027:
        'PERMITTED & FULLY PROTECTED: The sole lawful trading channel for domestic investors; exchanges withhold 0.1% PIT per sale and issue annual electronic tax certificates (Form 01/CTKT-TSMH).',
      penaltyOrRisk:
        'VND 0 fine — Full property rights protection (Law 71), segregated custody assets, and statutory right to compensation if exchange security fails (Art. 15 Cl. 2m, Res. 05).',
      referenceNote:
        'Reference: Verify the official VASP registry on the MOF / SSC portal; prepare your national ID/eID and owner-matched bank account for eKYC.',
      citations: [
        'Articles 7 & 16, Resolution 05/2025/NQ-CP',
        'Article 5, Circular 32/2026/TT-BTC',
        'Articles 4–5, Circular 41/2026/TT-BTC',
      ],
      selfCheckPrompt: 'I plan to open an account on an MOF-licensed exchange (SCEX or upcoming VASPs)',
    },
    'self-custody-hodl': {
      title: '5. Long-Term Holding (HODL) in Self-Custody Wallets (Ledger, Trezor, MetaMask, Cold Wallets)',
      beforeDec2026:
        'Lacked explicit statutory provisions on civil ownership of digital data stored in personal wallets.',
      duringTransition:
        'From 01/01/2026, Law 71/2025/QH15 recognizes digital assets as lawful property under the Civil Code. Res. 05 allows existing holders to deposit assets into licensed VASPs for custody.',
      afterJun24_2027:
        'CAUTION REQUIRED: Ownership of digital assets is legally recognized, but TRADING (buying/selling/transferring) by domestic investors after 24/06/2027 must go through licensed VASPs. Depositing from self-custody to sell requires proving clean asset origin.',
      penaltyOrRisk:
        'Lawful holding carries no fine; however, trading outside licensed exchanges incurs VND 30–50M fines, and wallets with mixer/high-risk bridge history easily trigger STRs (Art. 33a).',
      referenceNote:
        'Reference: Retain complete purchase/receipt records (TxHashes, prior exchange statements, bank receipts) to prove Source of Funds when transferring to domestic VASPs.',
      citations: ['Article 46, Law 71/2025/QH15', 'Article 7, Resolution 05/2025/NQ-CP', 'Article 33a, Law 23/2026/QH16'],
      selfCheckPrompt: 'I hold crypto-assets long-term (HODL) in self-custody wallets (MetaMask, Ledger...)',
    },
    'defi-dex-bridge': {
      title: '6. Swapping on DEXs, DeFi Lending & Cross-Chain Bridges',
      beforeDec2026:
        'No direct supervisory body, leaving users to bear full smart contract, hack, and rug-pull risks.',
      duringTransition:
        'Law 23/2026/QH16 (effective 01/12/2026) formally classifies high-risk cross-chain bridges (Red Flag #10) and mixing/anonymity services (Red Flag #6) as suspicious indicators.',
      afterJun24_2027:
        'HIGH-RISK ZONE: Trading crypto-assets outside licensed VASPs risks violating Art. 7 Cl. 2, Res. 05; assets routed through high-risk bridges/mixers may be rejected by domestic VASPs or trigger STRs.',
      penaltyOrRisk:
        'Risk of classification as unlicensed trading (VND 30–50M fine) + Art. 33a AML flagging when off-ramping into Vietnam’s banking system.',
      referenceNote:
        'Reference: Strictly avoid mixers/tumblers, privacy coins, and unverified bridges; monitor further MOF guidance on on-chain asset interactions.',
      citations: ['Clause 2, Article 7, Resolution 05/2025/NQ-CP', 'Article 33a, Law 23/2026/QH16'],
      selfCheckPrompt: 'I regularly swap on DEXs, use DeFi Lending, or use Cross-Chain Bridges',
    },
    'airdrop-staking-earn': {
      title: '7. Staking, Earn Products, and Airdrop / Retroactive Rewards from Foreign Projects',
      beforeDec2026:
        'No specific tax rules or legal framework existed for staking rewards or airdrops.',
      duringTransition:
        'No dedicated tax circular yet for staking/airdrop income; however, assets placed in Earn products on offshore exchanges remain outside Vietnamese legal protection.',
      afterJun24_2027:
        'CAUTION REQUIRED: Liquidating (selling to VND) after 24/06/2027 must occur via licensed VASPs (0.1% PIT on sale proceeds). You must prove assets did not originate from fraudulent ICOs (Red Flag #12, Art. 33a).',
      penaltyOrRisk:
        'Selling outside licensed exchanges incurs VND 30–50M fines; assets from opaque projects/ICOs may face source-of-funds inquiries.',
      referenceNote:
        'Reference: Document reward/airdrop receipt timestamps and issuing projects; consider withdrawing flexible Earn/savings balances from unlicensed exchanges before 24/06/2027.',
      citations: ['Article 5, Circular 32/2026/TT-BTC', 'Article 33a, Law 23/2026/QH16'],
      selfCheckPrompt: 'I use Staking/Earn on offshore exchanges or farm Airdrops/Retroactive rewards',
    },
    'foreign-only-rwa-token': {
      title: '8. Buying Newly Issued Crypto-Assets (RWA) Offered Exclusively to Foreign Investors',
      beforeDec2026:
        'No pilot mechanism existed for real-asset-backed crypto-asset issuance in Vietnam.',
      duringTransition:
        'PROHIBITED IMMEDIATELY: Article 6 of Res. 05 stipulates that newly issued crypto-assets may only be offered and traded among foreign investors.',
      afterJun24_2027:
        'PROHIBITED (remains subject to the heaviest investor trading fine bracket).',
      penaltyOrRisk:
        'Fine of VND 70 – 100 million for domestic individual investors (Clause 2, Article 9, Decree 284/2026/NĐ-CP).',
      referenceNote:
        'Reference: Carefully check asset classifications on exchanges before placing orders; never circumvent rules by using foreign nominees to buy foreign-only offerings.',
      citations: ['Article 6, Resolution 05/2025/NQ-CP', 'Clause 2, Article 9, Decree 284/2026/NĐ-CP'],
      selfCheckPrompt: 'I am interested in buying newly issued crypto-assets (RWA) restricted to foreign investors',
    },
    'kol-affiliate-promo': {
      title: '9. Acting as a KOL, Sharing Referral/Affiliate Links, or Promoting Unlicensed Exchanges/Projects',
      beforeDec2026:
        'Rampant across social media, with enforcement typically occurring only after a project collapsed into a criminal fraud case.',
      duringTransition:
        'BANNED IMMEDIATELY FROM 01/09/2026 (no 6-month grace period!): Only MOF-licensed organizations may advertise or market crypto-assets (Art. 4 Cl. 4, Res. 05).',
      afterJun24_2027:
        'STRICTLY PROHIBITED: Unlicensed advertising and marketing incur the maximum fine bracket under Decree 284/2026.',
      penaltyOrRisk:
        'Fine of VND 90 – 100 million for individuals (VND 180 – 200 million for organizations) + mandatory content removal and public correction (Point b, Cl. 4, Art. 7, Decree 284/2026).',
      referenceNote:
        'Reference: Immediately stop posting referral links, accepting promotional bookings, or soliciting deposits for unlicensed offshore exchanges or token projects; distinguish neutral educational/research content from commercial marketing.',
      citations: [
        'Clause 4, Article 4, Resolution 05/2025/NQ-CP',
        'Point b, Clause 4, Article 7, Decree 284/2026/NĐ-CP',
      ],
      selfCheckPrompt: 'I share Referral/Affiliate links or promote international crypto exchanges / projects',
    },
    'crypto-payment': {
      title: '10. Using USDT, Bitcoin, or ETH to Pay for Goods, Services, or Real Estate in Vietnam',
      beforeDec2026:
        'Long prohibited under SBV non-cash payment regulations.',
      duringTransition:
        'STRICTLY PROHIBITED: Even transactions on the licensed crypto-asset market must settle in Vietnamese Dong (Art. 4 Cl. 7, Res. 05).',
      afterJun24_2027:
        'STRICTLY PROHIBITED: Crypto-assets are investment assets, NOT legal tender or lawful payment instruments.',
      penaltyOrRisk:
        'Administrative fine of VND 50–100M (Decrees 88/2019 & 143/2021) or criminal prosecution under Art. 206 Penal Code (06 months – 20 years imprisonment if damage ≥ VND 100M – 3B).',
      referenceNote:
        'Reference: Always convert crypto-assets into VND lawfully through an MOF-licensed VASP before purchasing goods, services, or real estate.',
      citations: ['Clause 7, Article 4, Resolution 05/2025/NQ-CP', 'Decree 52/2024/NĐ-CP'],
      selfCheckPrompt: 'I have used or plan to use USDT/BTC directly to pay for goods or services in Vietnam',
    },
    'vpn-proxy-account-sharing': {
      title: '11. Using VPN/Tor to Access Exchanges, Splitting Orders Under 400M, or Nominee Accounts',
      beforeDec2026:
        'Many investors routinely used VPNs or shared family members’ accounts to trade.',
      duringTransition:
        'UNDER MANDATORY SURVEILLANCE FROM 01/12/2026: Directly triggers Red Flags #1, #8, #11, and #14 under Article 33a of Law 23/2026/QH16.',
      afterJun24_2027:
        'HIGH RISK OF ACCOUNT FREEZE & HEAVY FINES: VASPs retain IP/device logs for 10 years on Vietnam-based servers; buying/selling account info incurs VND 75–100M fines (individuals).',
      penaltyOrRisk:
        'Triggers Suspicious Transaction Reports (STR); fine of VND 75–100M for buying/selling/gifting account information (Art. 11, Decree 284/2026).',
      referenceNote:
        'Reference: Turn off VPN/Tor when accessing domestic exchanges; use strictly 01 personal account per VASP and never act as a nominee or lend your account.',
      citations: [
        'Article 33a, Law 23/2026/QH16',
        'Article 11, Decree 284/2026/NĐ-CP',
        'Point l, Clause 2, Article 15, Resolution 05/2025/NQ-CP',
      ],
      selfCheckPrompt: 'I often use a VPN on exchanges, or share / act as a nominee for another person’s account',
    },
    'large-fiat-onofframp': {
      title: '12. Large VND Deposits/Withdrawals (≥ 400M/day, ≥ 500M Domestic, or ≥ 1,000 USD Cross-Border)',
      beforeDec2026:
        'Large bank transfers were already subject to AML reporting thresholds, but lacked a lawful reconciliation channel with crypto-assets.',
      duringTransition:
        'PERMITTED IF LAWFUL & OWNER-MATCHED, automatically triggering bank and VASP reporting obligations to the AML Department (SBV).',
      afterJun24_2027:
        'PERMITTED & TRANSPARENT: Flows through licensed VASPs accompanied by Form 01/CTKT-TSMH tax certificates provide clear proof of lawful income.',
      penaltyOrRisk:
        'VND 0 fine for lawful, transparent funds; conversely, deliberately splitting orders to evade the VND 400M threshold triggers Red Flag #1 under Art. 33a.',
      referenceNote:
        'Reference: Conduct deposits/withdrawals transparently via your own bank account and retain annual electronic tax withholding certificates (Form 01/CTKT-TSMH) to verify income when needed.',
      citations: ['Decision 11/2023/QĐ-TTg', 'Circular 09/2023/TT-NHNN', 'Circular 41/2026/TT-BTC'],
      selfCheckPrompt: 'I plan to deposit or withdraw VND amounts of VND 400 million or more',
    },
  },
  zh: {
    'spot-offshore': {
      title: '1. 在未经财政部许可的国际交易所进行现货交易（Binance、OKX、Bybit等）',
      beforeDec2026:
        '在境内试点交易所推出前处于“灰色地带”，尚无专门针对在境外交易所交易的行政处罚规定。',
      duringTransition:
        '06个月过渡期（2026年12月24日 – 2027年06月24日）：投资者可在财政部持牌VASP（如SCEX）开户，准备迁移与合规托管。',
      afterJun24_2027:
        '境内投资者禁止进行。所有加密资产交易均须通过财政部许可的VASP开展。',
      penaltyOrRisk:
        '处3,000万–5,000万越南盾罚款（第284/2026号议定第9条第1款），情节严重者追究刑事责任（第05号决议第7条第2款）。',
      referenceNote:
        '参考建议：清查境外交易所持仓，导出完整交易记录（CSV/对账单）作为资产来源证明，并在2027年06月24日前关注财政部持牌VASP名单。',
      citations: ['第05/2025/NQ-CP号决议第7条第2款', '第284/2026/NĐ-CP号议定第9条第1款'],
      selfCheckPrompt: '我仍在国际交易所（未经财政部许可）进行现货买卖',
    },
    'p2p-offshore': {
      title: '2. 在国际交易所通过个人银行账户进行P2P买卖（USDT ↔ 越南盾）',
      beforeDec2026:
        '较为普遍，但因易误收涉诈/洗钱资金而面临极高的银行卡冻结风险。',
      duringTransition:
        '自第23/2026/QH16号法生效（2026年12月01日）及财政部–公安部–国家银行联合机制运行（2026年12月30日）起，反洗钱风险大幅攀升。',
      afterJun24_2027:
        '明确禁止（既属在无牌VASP外交易，又极易卷入P2P黑钱/洗钱链条）。',
      penaltyOrRisk:
        '处3,000万–5,000万越南盾罚款（第284/2026号议定）+ 银行账户冻结风险，若涉及犯罪资金可能牵连刑法典第324条洗钱罪。',
      referenceNote:
        '参考建议：最大限度减少与来源不明商家/个人银行卡的P2P交易；优先通过持牌VASP本人实名渠道出入金。',
      citations: ['第284/2026/NĐ-CP号议定第9条', '第23/2026/QH16号法第33a条'],
      selfCheckPrompt: '我经常在境外交易所通过个人银行卡进行P2P买卖USDT',
    },
    'futures-margin-offshore': {
      title: '3. 在国际交易所进行合约（Futures）、杠杆（Margin）及跟单交易',
      beforeDec2026:
        '发生纠纷、交易所暴雷或流动性操纵时不受越南法律保护。',
      duringTransition:
        '过渡期内应逐步平仓长期合约，并在2027年06月24日截止前将保证金资产撤回合规渠道。',
      afterJun24_2027:
        '禁止通过未经财政部许可的任何机构进行。',
      penaltyOrRisk:
        '处3,000万–5,000万越南盾罚款（第284/2026号议定第9条第1款）；发生纠纷时财产权益不受保护。',
      referenceNote:
        '参考建议：2027年06月24日后切勿在无牌平台保留衍生品合约或保证金；核查境内持牌VASP获准交易的产品目录。',
      citations: ['第05/2025/NQ-CP号决议第7条第2款', '第284/2026/NĐ-CP号议定第9条第1款'],
      selfCheckPrompt: '我正在国际交易所进行合约/杠杆/跟单交易',
    },
    'spot-licensed-vn': {
      title: '4. 在财政部持牌交易所开户、托管及买卖（SCEX及最多05家VASP）',
      beforeDec2026:
        '2026年12月24日之前尚无境内交易所正式获牌。',
      duringTransition:
        '立即可行：持有加密资产的境内投资者可在持牌VASP开户（每家VASP限开01户），进行托管并以越南盾买卖。',
      afterJun24_2027:
        '合法合规且全面受保护：境内投资者唯一合法交易渠道；交易所按每次卖出代扣0.1%个税并出具年度电子完税凭证（01/CTKT-TSMH表）。',
      penaltyOrRisk:
        '0罚款 — 享有完整财产权保护（第71号法）、托管资产隔离及交易所安全失守时的索赔权（第05号决议第15条第2款m点）。',
      referenceNote:
        '参考建议：在财政部/国家证委会官网核验官方持牌VASP名单；准备好公民身份证/电子身份证及本人实名银行账户以完成eKYC。',
      citations: [
        '第05/2025/NQ-CP号决议第7条及第16条',
        '第32/2026/TT-BTC号通知第5条',
        '第41/2026/TT-BTC号通知第4–5条',
      ],
      selfCheckPrompt: '我计划在财政部持牌交易所（SCEX或后续获牌VASP）开户',
    },
    'self-custody-hodl': {
      title: '5. 在个人自托管钱包长期持有（HODL：Ledger、Trezor、MetaMask、冷钱包）',
      beforeDec2026:
        '尚无关于个人钱包中数字数据民事所有权的具体法律规定。',
      duringTransition:
        '自2026年01月01日起，第71/2025/QH15号法确认数字资产为民法典项下的合法财产。第05号决议允许现有持有人将资产转入持牌VASP托管。',
      afterJun24_2027:
        '需特别注意：法律承认数字资产所有权，但2027年06月24日后境内投资者的交易（买卖/转让）必须通过持牌VASP进行。从自托管钱包充值至境内交易所变现时须证明资产来源清白。',
      penaltyOrRisk:
        '合法持有不处罚；但在场外私下变现罚款3,000万–5,000万；含混币器/高风险跨链桥记录的钱包极易触发可疑交易报告（第33a条）。',
      referenceNote:
        '参考建议：完整留存买入/接收证据（TxHash、旧交易所对账单、银行回单），以便转入境内VASP时核验资金来源（Source of Funds）。',
      citations: ['第71/2025/QH15号法第46条', '第05/2025/NQ-CP号决议第7条', '第23/2026/QH16号法第33a条'],
      selfCheckPrompt: '我目前在自托管钱包（MetaMask、Ledger等）长期囤币（HODL）',
    },
    'defi-dex-bridge': {
      title: '6. 在去中心化交易所（DEX）兑换、DeFi借贷及跨链桥（Bridge）',
      beforeDec2026:
        '无直接监管机构，用户需自行承担智能合约漏洞、黑客攻击及Rug-pull等全部风险。',
      duringTransition:
        '第23/2026/QH16号法（2026年12月01日生效）正式将高风险跨链桥（第10项特征）及混币/匿名服务（第6项特征）列入可疑交易警示范围。',
      afterJun24_2027:
        '高风险区域：在持牌VASP外买卖加密资产存在违反第05号决议第7条第2款的风险；经高风险跨链桥/混币器流转的资产极易被境内VASP拒收或上报STR。',
      penaltyOrRisk:
        '面临被认定为无牌场外交易风险（罚款3,000万–5,000万）+ 资金回流越南银行体系时触发第33a条反洗钱预警。',
      referenceNote:
        '参考建议：严禁使用混币器、隐私币及信誉不明的跨链桥；密切关注财政部关于链上交互资产的后续细则。',
      citations: ['第05/2025/NQ-CP号决议第7条第2款', '第23/2026/QH16号法第33a条'],
      selfCheckPrompt: '我经常在DEX闪兑、参与DeFi借贷或使用跨链桥',
    },
    'airdrop-staking-earn': {
      title: '7. 参与质押（Staking）、理财（Earn）或领取海外项目空投（Airdrop / Retroactive）',
      beforeDec2026:
        '尚无针对质押收益或空投收入的专门税务及法律框架。',
      duringTransition:
        '目前尚无质押/空投收入的专项税务通知；但存放在境外交易所Earn理财中的资产不受越南法律保护。',
      afterJun24_2027:
        '需特别注意：2027年06月24日后变现（卖出换越南盾）须通过持牌VASP进行（按卖出价缴0.1%个税），且须证明资产非源自欺诈性ICO（第33a条第12项特征）。',
      penaltyOrRisk:
        '在持牌交易所外变现罚款3,000万–5,000万；来自不透明项目/ICO的资产可能被要求说明来源。',
      referenceNote:
        '参考建议：记录奖励/空投领取时间及发行项目信息；考虑在2027年06月24日前将境外无牌交易所的活期理财资产撤出。',
      citations: ['第32/2026/TT-BTC号通知第5条', '第23/2026/QH16号法第33a条'],
      selfCheckPrompt: '我在境外交易所参与质押/理财，或撸空投/交互项目',
    },
    'foreign-only-rwa-token': {
      title: '8. 购买仅面向外国投资者发售的新发行加密资产（RWA）',
      beforeDec2026:
        '越南此前尚未建立实物资产锚定加密资产（RWA）试点发行机制。',
      duringTransition:
        '即日起禁止：第05号决议第6条规定，新发行的加密资产仅面向外国投资者发售并在外国投资者之间交易。',
      afterJun24_2027:
        '持续禁止（仍适用投资者交易违规中最高档罚款）。',
      penaltyOrRisk:
        '境内个人投资者处7,000万–1亿越南盾罚款（第284/2026/NĐ-CP号议定第9条第2款）。',
      referenceNote:
        '参考建议：下单前务必核实交易所资产分类；切勿借用外国人名义违规代购仅限外资认购的加密资产。',
      citations: ['第05/2025/NQ-CP号决议第6条', '第284/2026/NĐ-CP号议定第9条第2款'],
      selfCheckPrompt: '我有意认购仅面向外国投资者的新发行加密资产（RWA）',
    },
    'kol-affiliate-promo': {
      title: '9. 担任KOL、分享返佣邀请链接（Referral/Affiliate）或推广无牌交易所/项目',
      beforeDec2026:
        '在社交媒体上泛滥，通常仅在项目暴雷演变为刑事诈骗案后才被追责。',
      duringTransition:
        '自2026年09月01日起立即禁止（无6个月过渡期！）：仅财政部许可的机构方可开展加密资产相关广告与营销（第05号决议第4条第4款）。',
      afterJun24_2027:
        '严厉禁止：无牌广告与营销适用第284/2026号议定顶格罚款。',
      penaltyOrRisk:
        '个人罚款9,000万–1亿越南盾（机构1.8亿–2亿越南盾）+ 强制删除内容并公开更正（第284/2026号议定第7条第4款b点）。',
      referenceNote:
        '参考建议：立即停止挂载返佣链接、承接推广商单或号召向无牌境外交易所/代币项目充值；严格区分中立科普研究与商业营销。',
      citations: ['第05/2025/NQ-CP号决议第4条第4款', '第284/2026/NĐ-CP号议定第7条第4款b点'],
      selfCheckPrompt: '我曾分享返佣邀请链接，或为境外交易所/加密项目做推广',
    },
    'crypto-payment': {
      title: '10. 在越南使用USDT、比特币、ETH支付商品、服务或房产货款',
      beforeDec2026:
        '早已根据国家银行非现金支付规定明令禁止。',
      duringTransition:
        '严厉禁止：即便在持牌加密资产市场上的交易也必须以越南盾结算（第05号决议第4条第7款）。',
      afterJun24_2027:
        '严厉禁止：加密资产是投资资产，绝非法定货币或合法支付工具。',
      penaltyOrRisk:
        '行政罚款5,000万–1亿越南盾（第88/2019及143/2021号议定），或依刑法典第206条追究刑责（造成损失≥1亿–30亿可判06个月–20年徒刑）。',
      referenceNote:
        '参考建议：在越南消费购买商品、服务或房产前，务必先通过财政部持牌VASP合法将加密资产兑换为越南盾。',
      citations: ['第05/2025/NQ-CP号决议第4条第7款', '第52/2024/NĐ-CP号议定'],
      selfCheckPrompt: '我曾使用或计划直接使用USDT/BTC在越南支付商品或服务',
    },
    'vpn-proxy-account-sharing': {
      title: '11. 使用VPN/Tor访问交易所、拆分订单规避4亿门槛或代持账户',
      beforeDec2026:
        '不少投资者习惯开启VPN或借用亲友账户进行交易。',
      duringTransition:
        '自2026年12月01日起纳入强制监测：直接触犯第23/2026/QH16号法第33a条第1、8、11及14项可疑特征。',
      afterJun24_2027:
        '极高封户与重罚风险：VASP须在越南境内服务器保存IP/设备记录10年；买卖账户信息罚款7,500万–1亿（个人）。',
      penaltyOrRisk:
        '触发可疑交易报告（STR）；买卖/赠与账户信息罚款7,500万–1亿越南盾（第284/2026号议定第11条）。',
      referenceNote:
        '参考建议：登录境内交易所时关闭VPN/Tor；每家VASP严格仅使用01个本人实名账户，绝不代持或出借账户。',
      citations: [
        '第23/2026/QH16号法第33a条',
        '第284/2026/NĐ-CP号议定第11条',
        '第05/2025/NQ-CP号决议第15条第2款l点',
      ],
      selfCheckPrompt: '我经常开VPN登交易所，或与他人共用/代持账户',
    },
    'large-fiat-onofframp': {
      title: '12. 大额越南盾充提（单日≥4亿、境内转账≥5亿或跨境≥1,000美元）',
      beforeDec2026:
        '大额银行转账原本即属反洗钱申报范围，但此前缺乏与加密资产合法衔接的渠道。',
      duringTransition:
        '若资金合法且为本人实名则允许进行，但会自动触发银行及VASP向国家银行反洗钱局的申报义务。',
      afterJun24_2027:
        '合法且透明：通过持牌VASP流转并附有01/CTKT-TSMH完税凭证的资金，可清晰证明合法收入来源。',
      penaltyOrRisk:
        '合法透明交易0罚款；反之若故意拆单规避4亿门槛将触发第33a条第1项可疑特征。',
      referenceNote:
        '参考建议：使用本人实名银行账户公开透明地充提，并妥善保存年度电子扣税凭证（01/CTKT-TSMH表）以备核查资金来源。',
      citations: ['第11/2023/QĐ-TTg号决定', '第09/2023/TT-NHNN号通知', '第41/2026/TT-BTC号通知'],
      selfCheckPrompt: '我计划充值或提现4亿越南盾及以上的资金',
    },
  },
};

export function getPersonalActivitiesMatrix(
  lang: SupportedLanguage,
): PersonalActivityComparison[] {
  if (lang === 'vi') return PERSONAL_ACTIVITIES_MATRIX;
  const map = PERSONAL_ACTIVITIES_MATRIX_I18N[lang];
  return PERSONAL_ACTIVITIES_MATRIX.map((item) => {
    const tr = map[item.id];
    return tr ? { ...item, ...tr } : item;
  });
}
