import type { SupportedLanguage } from '../../../core/i18n/i18nService.ts';
import {
  COMPLIANCE_PROFILES,
  LEGAL_ANALYSIS_THEMES,
  LEGAL_DOCUMENTS,
  LEGAL_FAQS,
  LEGAL_LEVEL_META,
  LEGAL_TIMELINE,
  LEGAL_TOPIC_META,
  type ComplianceProfile,
  type LegalAnalysisTheme,
  type LegalDocLevel,
  type LegalDocument,
  type LegalFaqItem,
  type LegalTimelineMilestone,
  type LegalTopicTag,
} from '../digitalAssetLegalData.ts';

type NonViLang = Exclude<SupportedLanguage, 'vi'>;

type LegalDocTranslation = Pick<
  LegalDocument,
  | 'code'
  | 'shortTitle'
  | 'fullTitle'
  | 'issuer'
  | 'statusNote'
  | 'keyArticles'
  | 'summary'
  | 'deepAnalysis'
  | 'affectedEntities'
  | 'complianceChecklist'
> & {
  formsLabel?: string;
};

type LegalThemeTranslation = Pick<
  LegalAnalysisTheme,
  | 'badge'
  | 'title'
  | 'subtitle'
  | 'legalBasis'
  | 'executiveSummary'
  | 'keyFindings'
  | 'gapsAndRisks'
  | 'recommendations'
>;

type LegalTimelineTranslation = Pick<LegalTimelineMilestone, 'title' | 'docCode' | 'significance'>;

type ComplianceProfileTranslation = Pick<
  ComplianceProfile,
  | 'label'
  | 'subtitle'
  | 'allowed'
  | 'prohibitedOrRestricted'
  | 'taxObligation'
  | 'keyPenalties'
  | 'legalRefs'
>;

type LegalFaqTranslation = Pick<LegalFaqItem, 'question' | 'answer' | 'citations'>;

const LEVEL_META_I18N: Record<NonViLang, Record<LegalDocLevel, string>> = {
  en: {
    law: 'National Assembly Law',
    na_resolution: 'National Assembly Resolution',
    gov_resolution: 'Government Resolution',
    decree: 'Government Decree',
    circular: 'Ministerial Circular / Decision',
    inter_agency: 'Inter-Agency Regulation',
  },
  zh: {
    law: '国会法律',
    na_resolution: '国会决议',
    gov_resolution: '政府决议',
    decree: '政府议定',
    circular: '部委通告 / 决定',
    inter_agency: '跨部门协调规制',
  },
};

const TOPIC_META_I18N: Record<NonViLang, Record<LegalTopicTag, string>> = {
  en: {
    definition: 'Classification & Property Rights',
    exchange_pilot: 'Exchange Pilot & Custody',
    tax_accounting: 'Tax & Accounting',
    sanctions: 'Penalties & Criminal Law',
    aml_kyc: 'AML/KYC & FATF',
    payment_banking: 'Payments & Banking',
    ifc_sandbox: 'IFC & Sandbox',
  },
  zh: {
    definition: '法律定性与财产权',
    exchange_pilot: '交易所试点与托管',
    tax_accounting: '税收与会计',
    sanctions: '行政处罚与刑法边界',
    aml_kyc: '反洗钱 (AML/KYC) 与 FATF',
    payment_banking: '支付与银行监管',
    ifc_sandbox: '国际金融中心与沙盒',
  },
};

const LEGAL_DOCUMENTS_EN: Record<string, LegalDocTranslation> = {
  'luat-71-2025-qh15': {
    code: 'Law No. 71/2025/QH15',
    shortTitle: 'Law on Digital Technology Industry',
    fullTitle: 'Law on Digital Technology Industry 2025 (Codifying the Definition and Classification of Digital Assets)',
    issuer: '15th National Assembly',
    statusNote: 'In full force nationwide',
    keyArticles: [
      'Article 46: Defines Digital Assets as property under the Civil Code, expressed in the form of digital data that is created, issued, stored, transferred, and authenticated by digital technology.',
      'Article 47: Classifies Digital Assets into 3 categories: (1) Virtual assets in the electronic environment, (2) Crypto-assets using cryptographic/blockchain technology for authentication, and (3) Other digital assets.',
      'Strict statutory exclusion: Virtual assets and crypto-assets do not include securities, digital forms of fiat currency, or traditional financial assets governed by specialized legislation.',
    ],
    summary:
      'The first statute in Vietnamese legislative history to formally recognize "Digital Assets" as lawful property under the Civil Code, ending more than a decade of legal vacuum for virtual and crypto-assets.',
    deepAnalysis: [
      'Law 71/2025/QH15 establishes a pivotal "civil-law anchor": once digital assets are recognized as property under the Civil Code, ownership rights, transfer, inheritance, capital contribution, and judicial protection in disputes or misappropriation cases finally rest on an explicit statutory foundation.',
      'The three-tier classification in Article 47 (Virtual Assets — Crypto-Assets — Other Digital Assets) clearly separates in-game items/loyalty points (virtual assets) from blockchain-based crypto/tokens (crypto-assets), while preventing regulatory overlap with the Law on Securities and the Law on the State Bank of Vietnam.',
      'The Law empowers the Government to detail rights, obligations, risk management, information security, and controlled testing mechanisms (sandboxes), serving as the direct statutory basis for Decree 353/2025/NĐ-CP and the crypto-asset market pilot framework.',
    ],
    affectedEntities: [
      'Individuals and organizations owning and trading digital assets in Vietnam',
      'Digital technology, blockchain, Web3, and AI enterprises',
      'Judicial authorities, tax agencies, and financial market regulators',
    ],
    complianceChecklist: [
      'Accurately classify the legal nature of assets held or issued (crypto-asset vs. tokenized security vs. virtual asset).',
      'Retain electronic authentication records proving lawful ownership to secure protection under the Civil Code.',
      'Do not conflate crypto-assets with fiat currency or securities in public disclosures.',
    ],
  },
  'nq-05-2025-nq-cp': {
    code: 'Resolution No. 05/2025/NQ-CP',
    shortTitle: 'Crypto-Asset Market Pilot (5 Years)',
    fullTitle: 'Government Resolution on Implementing the Pilot Crypto-Asset Market in Vietnam',
    issuer: 'Government of Vietnam',
    statusNote: '5-year pilot (09/2025 – 09/2030); live market operations commencing early 2027',
    keyArticles: [
      'Five-year pilot period (from 09/09/2025) under the direct management of the Ministry of Finance in coordination with the Ministry of Public Security and the State Bank of Vietnam.',
      'VASP capital & shareholder requirements: Minimum paid-in charter capital of 10,000 billion VND; at least 65% held by institutional shareholders (profitable for 2 consecutive preceding years with unqualified audited financial statements), of which at least 35% must be held by at least 02 financial/technology institutions; foreign ownership capped at 49%.',
      'Infrastructure & personnel requirements (Point c, Clause 5, Article 8): IT system certified at Information Security Level 4 (on a 5-level scale); at least 10 technology staff holding cybersecurity/information security degrees or certifications and at least 10 business staff holding securities practicing certificates; CEO with at least 02 years of management experience.',
      'Issuance & Custody (Clause 3, Article 6): Issued crypto-assets must be backed by real underlying assets (excluding securities and fiat currency); Prospectus (Form No. 01) published at least 15 days in advance; strict segregation of trading and custody systems, with the majority of client assets stored in multi-signature cold wallets.',
    ],
    summary:
      'The centerpiece resolution bringing crypto-asset trading out of the "gray zone" under a prudent regime with ultra-high capital and cybersecurity thresholds; in late December 2026, the SSC licensed the first exchange (SCEX).',
    deepAnalysis: [
      'The 10,000 billion VND minimum charter capital threshold signals Vietnam’s unmistakable policy stance: only major financial and technology institutions with deep capital buffers, institutional risk governance, and compensation capacity may operate exchanges during the pilot.',
      'Mandatory trading–custody segregation and multi-signature cold wallet storage directly address lessons from international centralized exchange collapses (such as FTX) caused by commingling client funds with proprietary trading.',
      'With the licensing of Sacom Crypto-Asset Exchange JSC (SCEX) in late December 2026, 2027 becomes the pivotal proving ground for domestic liquidity and the migration of Vietnamese investors from offshore platforms to licensed domestic exchanges.',
    ],
    affectedEntities: [
      'Organizations applying for licenses to operate crypto-asset exchanges and custody services',
      'Crypto-asset issuers operating within the pilot framework',
      'Domestic and foreign individual and institutional investors trading in Vietnam',
    ],
    complianceChecklist: [
      'Domestic investors must trade crypto-assets exclusively through service providers licensed by the Ministry of Finance.',
      'Exchanges must maintain absolute segregation between client custody assets and proprietary assets.',
      'Complete information security appraisal and multi-signature cold wallet custody procedures prior to going live.',
    ],
  },
  'tt-32-2026-tt-btc': {
    code: 'Circular No. 32/2026/TT-BTC',
    shortTitle: 'Tax Policy for Crypto-Assets',
    fullTitle: 'Circular Guiding VAT, CIT, and PIT on Trading, Transfer, and Business Activities Involving Crypto-Assets During the Pilot Period',
    issuer: 'Ministry of Finance',
    statusNote: 'Applied jointly with Circular 41/2026/TT-BTC on tax declaration and withholding',
    keyArticles: [
      'VAT: Crypto-asset transfer and trading activities are VAT-exempt (ancillary fee-based services provided by exchanges remain subject to VAT under general rules).',
      'PIT (Resident & Non-resident individuals): Flat tax rate of 0.1% on transfer value per transaction (mirroring securities transfer taxation).',
      'CIT: Foreign organizations pay 0.1% on transfer revenue per transaction; Domestic enterprises pay the standard 20% CIT rate on taxable net income (selling price minus purchase cost and legitimate expenses).',
    ],
    summary:
      'Closes the fiscal gap with a streamlined tax regime: 0.1% per transfer for individuals and foreign organizations, 20% on net profit for domestic enterprises, and VAT exemption for crypto-asset transfers.',
    deepAnalysis: [
      'Applying a 0.1% turnover tax on each individual transfer (rather than annual capital gains netting) is a highly practical tax administration choice: it enables automatic withholding at source and eliminates disputes over historical cost basis for long-held crypto-assets.',
      'From a financial economics perspective, however, a 0.1% turnover levy hits high-frequency and day traders disproportionately harder than long-term holders (HODL), as tax is owed even on losing trades.',
      'For Vietnamese enterprises, the divergent 20% net-income CIT mechanism (allowing cost basis and legitimate expense deductions) requires rigorous accounting under Circular 15/2026/TT-BTC to substantiate acquisition costs and trading fees.',
    ],
    affectedEntities: [
      'Individual investors (resident and non-resident)',
      'Vietnamese enterprises investing in or trading crypto-assets',
      'Foreign funds and organizations trading via licensed exchanges in Vietnam',
      'Crypto-asset exchanges (tax withholding and remitting agents)',
    ],
    complianceChecklist: [
      'Track 0.1% tax withholding certificates issued by licensed exchanges under Circular 41/2026/TT-BTC.',
      'Domestic enterprises must archive complete trade statements, weighted-average/FIFO cost basis records, and exchange fees to accurately compute 20% taxable income.',
      'Segregate VAT-able service fee revenues from VAT-exempt crypto-asset transfer activities.',
    ],
  },
  'tt-41-2026-tt-btc': {
    code: 'Circular No. 41/2026/TT-BTC',
    shortTitle: 'Crypto-Asset Tax Declaration, Withholding, Payment & Finalization',
    fullTitle: 'Circular Guiding Tax Declaration, Withholding, Payment, and Finalization in the Crypto-Asset Market',
    issuer: 'Ministry of Finance',
    statusNote: 'Applied jointly with Circular 32/2026/TT-BTC; accompanied by 3 official forms (01/TSMH, 01-1/BK-TSMH, 01/CTKT-TSMH)',
    keyArticles: [
      'Article 3, Clause 2: Domestic enterprises and VASPs make quarterly provisional CIT payments and submit electronic annual tax finalization dossiers no later than the last day of the 3rd month following the end of the calendar/fiscal year.',
      'Article 4, Clauses 1–3: VASPs withhold the 0.1% tax for individuals and foreign organizations immediately upon confirmed transfer execution; file monthly returns using Form 01/TSMH and Detailed Schedule 01-1/BK-TSMH (exported in XML format containing asset ticker, smart contract address, and UBO details).',
      'Article 4, Clause 3, Point c: Deadline for filing monthly tax returns and remitting withheld tax is no later than the 20th day of the month following the month in which the tax obligation arises.',
      'Article 5, Clause 3: VASPs issue annual electronic Tax Withholding Certificates (Form 01/CTKT-TSMH) to investors.',
    ],
    summary:
      'Standardizes the entire electronic tax administration workflow for the crypto-asset market: sets the 20th-of-next-month deadline for VASP withholding returns, end-of-3rd-month annual finalization for enterprises, and annual electronic certificates for individuals.',
    deepAnalysis: [
      'Schedule 01-1/BK-TSMH requires VASPs to record granular on-chain and identity fields—including Asset Code (BTC, ETH, USDT, etc.), Smart Contract Address, transaction timestamp, and Ultimate Beneficial Owner (UBO) details of foreign entities—in XML format for direct reconciliation with the tax authority.',
      'For retail investors, Articles 4 and 5 drastically simplify compliance: the exchange withholds tax automatically upon each matched sell order and issues an annual electronic Form 01/CTKT-TSMH certificate.',
    ],
    affectedEntities: [
      'Crypto-Asset Service Providers (VASPs — withholding and remitting agents)',
      'Domestic enterprises investing in crypto-assets',
      'Individuals (resident & non-resident) and foreign organizations trading via licensed exchanges',
    ],
    complianceChecklist: [
      'VASPs must file Form 01/TSMH and XML Schedule 01-1/BK-TSMH electronically no later than the 20th of each month.',
      'Individuals should retain annual electronic Tax Withholding Certificates (Form 01/CTKT-TSMH) issued by exchanges.',
      'Vietnamese enterprises must pay quarterly provisional CIT and file annual finalization by the last day of the 3rd month of the following year.',
    ],
    formsLabel: 'Download 3 Official Tax Forms (Circular 41/2026)',
  },
  'luat-23-2026-qh16': {
    code: 'Law No. 23/2026/QH16',
    shortTitle: 'Amendments to SBV Law, AML Law (Article 33a: 15 Red Flags) & Credit Institutions Law',
    fullTitle: 'Law Amending and Supplementing a Number of Articles of the Law on the State Bank of Vietnam, the Law on Anti-Money Laundering, and the Law on Credit Institutions',
    issuer: '16th National Assembly',
    statusNote: 'Formally adds Crypto-Asset Services to the AML Law & enacts Article 33a (15 suspicious transaction indicators)',
    keyArticles: [
      'Article 2, Clause 2 (adding Point n, Clause 1, Article 4 of the AML Law): Formally designates "Crypto-Asset Services" as mandatory reporting entities under the Law on Anti-Money Laundering.',
      'Article 2, Clause 9 (adding Article 33a to the AML Law): Codifies verbatim 15 crypto-specific suspicious transaction indicators (structuring/smurfing to evade thresholds, mixers/privacy coins, dormant accounts, VPN/Tor usage, nominee accounts, high-risk cross-chain bridges, FATF high-risk jurisdictions, etc.).',
      'Article 2, Clause 13 (amending Article 51 of the AML Law): Assigns the Ministry of Finance lead authority to inspect, examine, and supervise AML compliance in the crypto-asset sector.',
      'Article 1, Clause 3 (adding Article 31a to the SBV Law): Reaffirms the prohibition on conducting transactions, payments, price listings, advertising, or pricing in foreign exchange within Vietnam unless permitted by law.',
    ],
    summary:
      'Elevates crypto-asset anti-money laundering obligations to full National Assembly statute, codifies 15 suspicious transaction red flags in Article 33a, and vests crypto AML inspection authority in the Ministry of Finance.',
    deepAnalysis: [
      'Prior to Law 23/2026/QH16, AML oversight of crypto-asset services rested primarily in pilot-level instruments. Effective 01/12/2026, Article 33a becomes a binding statutory benchmark for both VASPs and supervisory inspectors.',
      'Both individuals and institutions must understand the 15 indicators under Article 33a: common habits among legacy crypto users—such as logging in via VPN/Tor, splitting deposit/withdrawal amounts, using nominee accounts, or receiving funds from mixers or high-risk bridges—will automatically trigger Suspicious Transaction Reports (STRs).',
    ],
    affectedEntities: [
      'Crypto-Asset Service Providers (VASPs)',
      'Individual and institutional crypto-asset investors',
      'Commercial banks, Ministry of Finance, and SBV Anti-Money Laundering Department',
    ],
    complianceChecklist: [
      'VASPs must encode all 15 Article 33a alert rules into their KYT engines and retain complete KYC/transaction records.',
      'Individuals must avoid using VPN/Tor on domestic exchanges, avoid mixers, and never lend or borrow nominee accounts.',
    ],
  },
  'qd-96-qd-btc': {
    code: 'Decision No. 96/QĐ-BTC',
    shortTitle: '03 Administrative Procedures for Crypto-Asset Exchange Licensing',
    fullTitle: 'Decision Promulgating New Administrative Procedures for Implementing the Pilot Crypto-Asset Market under the Management Scope of the Ministry of Finance',
    issuer: 'Ministry of Finance',
    statusNote: 'Details the 5-step SSC dossier submission workflow; administrative fee: 0 VND',
    keyArticles: [
      'Promulgates 03 central-level administrative procedures received by the State Securities Commission (SSC): (1) Granting a VASP License, (2) Amending a VASP License, and (3) Revoking a VASP License.',
      'Two-stage licensing workflow (Article 10, Resolution 05): 20 days for Stage 1 dossier approval → up to 12 months to complete 10,000 billion VND capital contribution & obtain Ministry of Public Security Level 4 Information Security appraisal → 30 days for MOF (in coordination with MPS & SBV) to issue the license.',
      'Processing timelines: License Amendment within 07 business days; Voluntary Revocation within 05 business days. Administrative fee/charge: None (0 VND).',
    ],
    summary:
      'The primary practical handbook for enterprises and bank–securities–tech consortia preparing crypto-asset exchange license applications with the Ministry of Finance / SSC.',
    deepAnalysis: [
      'Decision 96/QĐ-BTC itemizes every required dossier component from Form No. 02 through Form No. 08 of Resolution 05/2025/NQ-CP, helping applicants avoid procedural rejections and leverage the 12-month post-Stage-1 window to complete Level 4 security infrastructure and 10,000 billion VND paid-in capital.',
    ],
    affectedEntities: [
      'Bank, securities firm, and technology consortia applying for VASP licenses',
      'Licensed VASPs applying for license amendments or revocation',
    ],
    complianceChecklist: [
      'Submit 01 original Vietnamese-language dossier directly at the SSC One-Stop Shop or via the National Public Service Portal.',
      'Complete all 10 mandatory operational procedures (Clause 6, Article 8, Resolution 05) and obtain MPS Level 4 Information Security appraisal within the 12-month window.',
    ],
    formsLabel: 'Download Full Forms 02–08 (VASP Licensing Dossier)',
  },
  'tt-15-2026-tt-btc': {
    code: 'Circular No. 15/2026/TT-BTC',
    shortTitle: 'Crypto-Asset Accounting Principles',
    fullTitle: 'Circular Guiding Accounting Principles for Organizations Participating in the Crypto-Asset Market During the Pilot Period',
    issuer: 'Ministry of Finance',
    statusNote: 'Applied alongside the Enterprise Accounting Regime under Circular 99/2025/TT-BTC',
    keyArticles: [
      'Scope of application: Crypto-Asset Service Providers (VASPs), crypto-asset issuers, and institutional investors established under Vietnamese law (built upon the Enterprise Accounting Regime in Circular 99/2025/TT-BTC).',
      'Off-balance-sheet custody segregation: Client cash and crypto-assets held in custody must be managed separately and MUST NOT be recognized as assets on the VASP’s Balance Sheet; they are tracked off-balance-sheet per client/asset ticker and disclosed transparently in financial statement notes.',
      'Proprietary trading, issuance & institutional investment: VASP proprietary trading recognizes revenue, expenses, and risk provisions similarly to securities/financial investments (for accounting purposes only); issuers account based on obligation substance (capital-raising tokens recorded as borrowings/liabilities); institutional investors record holdings as short-term or long-term financial investments.',
      'Accounting–tax separation: Circular 15/2026/TT-BTC governs financial accounting and reporting ONLY and does NOT apply to determining tax liabilities payable to the state budget.',
    ],
    summary:
      'Establishes Vietnam’s first accounting standard for recording, measuring, and disclosing crypto-assets at enterprises and exchanges, prohibiting the inflation of exchange balance sheets with client custody funds.',
    deepAnalysis: [
      'Prohibiting exchanges from recognizing client crypto-assets and cash deposits as corporate assets serves as a core accounting firewall protecting investors’ reclaim rights in the event of exchange insolvency.',
      'VASP fee revenues from market organization, custody, and issuance platforms are recorded cleanly under "Revenue from sales of goods and rendering of services" in accordance with Circular 99/2025/TT-BTC.',
      'Under the "accounting–tax separation" principle, enterprises must track differences between accounting measurements (e.g., impairment/mark-down of crypto holdings) and tax-deductible CIT expenses separately as temporary or permanent differences.',
    ],
    affectedEntities: [
      'Crypto-asset exchanges and custody providers',
      'Pilot crypto-asset issuers',
      'Domestic enterprises holding or investing in crypto-assets',
      'Independent auditing firms',
    ],
    complianceChecklist: [
      'Maintain a chart of accounts strictly segregating proprietary holdings from off-balance-sheet client custody assets.',
      'Periodically reconcile on-chain cold/hot wallet balances against custody accounting ledgers.',
      'Provide transparent financial statement disclosures on valuation methodologies and crypto-asset price volatility risks.',
    ],
  },
  'nd-284-2026-nd-cp': {
    code: 'Decree No. 284/2026/NĐ-CP',
    shortTitle: 'Administrative Sanctions in the Crypto-Asset Market',
    fullTitle: 'Decree on Administrative Sanctions for Violations Relating to Crypto-Assets and the Crypto-Asset Market',
    issuer: 'Government of Vietnam',
    statusNote: 'Dedicated sector-specific sanctions governing conduct in the pilot market',
    keyArticles: [
      'Article 4, Clause 1 (Maximum fines): Up to 200,000,000 VND for organizations and 100,000,000 VND for individuals (half the organizational fine for the same violation).',
      'Trading violations (30 – 100 million VND): Fines of 30–50 million VND if domestic investors trade outside MOF-licensed VASPs (or if foreign investors use improper payment accounts); fines of 70–100 million VND for trading unauthorized crypto-assets or products exclusively offered to foreign investors.',
      'VASP operations & disclosure violations (50 – 150 million VND for organizations): Fines of 50–70 million VND for failing to verify customer identity (KYC); 70–100 million VND for failing to announce the official operating date within 07 business days of licensing; 100–150 million VND for providing inaccurate/incomplete information or violating Prospectus disclosure rules.',
      'Maximum-tier violations (150 – 200 million VND for organizations): Operating an unlicensed crypto exchange/VASP; unlawful offering or issuance of crypto-assets; unauthorized collection, trading, or disclosure of crypto-asset account data. Accompanied by 01–03 months operational suspension, mandatory cancellation of offerings, and full investor refunds.',
    ],
    summary:
      'Establishes Vietnam’s first dedicated administrative sanction regime for the crypto-asset market, creating direct deterrence against off-exchange trading and unauthorized token issuances.',
    deepAnalysis: [
      'The provision with the broadest impact on retail investors is the 30–50 million VND fine for trading outside MOF-licensed VASPs—a direct legal lever channeling liquidity from unlicensed offshore exchanges to licensed domestic pilot exchanges.',
      'Decree 284/2026/NĐ-CP also enforces an "investor-ringfencing wall," imposing 70–100 million VND fines on domestic investors trading products restricted solely to foreign investors in order to manage foreign-exchange flows and protect retail participants.',
      'For VASPs and issuers, beyond fines up to 200 million VND, remedial orders and operational suspensions can jeopardize eligibility to remain in the pilot.',
    ],
    affectedEntities: [
      'Domestic individual investors',
      'Crypto-asset issuers',
      'Exchanges, custodians, and brokerage intermediaries',
    ],
    complianceChecklist: [
      'Verify the official list of MOF/SSC-licensed crypto-asset service providers before opening an account.',
      'Do not participate in or promote token offerings lacking eligibility or a valid Prospectus.',
      'Clearly distinguish crypto-assets permitted for domestic investor trading from foreign-only offerings.',
    ],
  },
  'nd-353-2025-nd-cp': {
    code: 'Decree No. 353/2025/NĐ-CP',
    shortTitle: 'Guiding the Digital Tech Industry Law & Digital Sandbox',
    fullTitle: 'Decree Detailing a Number of Articles and Implementation Measures of the Law on Digital Technology Industry',
    issuer: 'Government of Vietnam',
    statusNote: 'Issued concurrently with Decree 354/2025/NĐ-CP on concentrated digital technology zones',
    keyArticles: [
      'Details digital technology industry operations, criteria for digital technology enterprises, and incentives for high-quality digital talent.',
      'Establishes the controlled testing mechanism (sandbox) for novel digital technology products and services (including blockchain applications, AI, and digital data).',
      'Delineates state management responsibilities between the Ministry of Science and Technology and specialized ministries regarding technical standards and technology oversight.',
    ],
    summary:
      'The primary implementing decree operationalizing Law 71/2025/QH15, opening a technical sandbox corridor for emerging digital technology models alongside digital infrastructure incentives.',
    deepAnalysis: [
      'Decree 353/2025/NĐ-CP addresses technical and infrastructure innovation: while the Ministry of Finance regulates financial-market, tax, and accounting aspects of crypto-assets, the digital tech sandbox under Decree 353 provides room to test blockchain infrastructure, digital authentication, technical RWA tooling, and AI.',
      'Digital technology startups meeting high-quality talent and R&D investment criteria under Decrees 353 & 354/2025/NĐ-CP can access tax and infrastructure incentives within concentrated digital technology zones.',
    ],
    affectedEntities: [
      'Digital technology enterprises, blockchain & AI startups',
      'Developers of concentrated digital technology zones',
      'High-quality digital technology specialists and talent',
    ],
    complianceChecklist: [
      'Determine whether the business model falls under the digital tech sandbox (Decree 353) or the crypto-asset market pilot (Resolution 05).',
      'Meet technical standards, information security requirements, and periodic reporting obligations upon sandbox registration.',
    ],
  },
  'nq-222-2025-qh15': {
    code: 'Resolution No. 222/2025/QH15',
    shortTitle: 'International Financial Center in Vietnam',
    fullTitle: 'National Assembly Resolution on Establishing and Operating the International Financial Center in Vietnam (Ho Chi Minh City and Da Nang)',
    issuer: '15th National Assembly',
    statusNote: 'Creates a specialized institutional zone for Fintech & Digital Assets in HCMC and Da Nang',
    keyArticles: [
      'Establishes the International Financial Center (IFC) in Ho Chi Minh City and Da Nang with specialized regimes for foreign exchange, taxation, talent, and dispute resolution.',
      'Permits the formation of a Fintech ecosystem and controlled testing of digital assets/crypto-assets within the IFC.',
      'Mandatory compliance clause: every IFC member must strictly comply with Vietnamese laws on anti-money laundering and counter-terrorist financing (AML/CFT).',
    ],
    summary:
      'Launches an institutional growth pole for international digital finance and digital assets in HCMC and Da Nang, pairing specialized incentives with strict AML compliance discipline.',
    deepAnalysis: [
      'Resolution 222/2025/QH15 positions Vietnam to compete directly with regional digital-asset hubs (Singapore, Hong Kong, Dubai VARA) via a "one country – two complementary centers" model (HCMC focused on capital markets/institutions; Da Nang focused on innovation/Fintech/blockchain).',
      'Crucially, the IFC is NOT an "AML-exempt zone": all cross-border digital-asset transactions inside the IFC remain under rigorous oversight for AML, beneficial ownership (UBO), and suspicious transaction reporting.',
    ],
    affectedEntities: [
      'International financial institutions, investment funds, and exchanges seeking IFC presence',
      'Fintech, Web3, and real-world asset tokenization (RWA) enterprises',
      'IFC management authorities in Ho Chi Minh City and Da Nang',
    ],
    complianceChecklist: [
      'Evaluate IFC membership eligibility in HCMC or Da Nang for cross-border digital-asset business models.',
      'Build FATF-aligned and Vietnam-compliant AML/CFT systems from the initial application stage.',
    ],
  },
  'quy-che-lien-nganh-2026': {
    code: 'Inter-Agency Regulation 30/12/2026',
    shortTitle: 'MOF – MPS – SBV Inter-Agency Regulation',
    fullTitle: 'Inter-Agency Coordination Regulation on State Management of the Crypto-Asset Market Between the Ministry of Finance, Ministry of Public Security, and State Bank of Vietnam',
    issuer: 'MOF • MPS • SBV',
    statusNote: 'Three-pillar supervisory mechanism supporting live market operations from 2027',
    keyArticles: [
      'Establishes real-time market surveillance data sharing and risk-alert protocols across the three lead agencies.',
      'Clear three-pillar division: Ministry of Finance (licensing, taxation, accounting, market supervision); Ministry of Public Security (exchange cybersecurity, high-tech crime & AML enforcement); State Bank of Vietnam (VND payment flows, foreign exchange control, AML reporting).',
      'Rapid-response protocol for cyberattacks, custody wallet breaches, or suspected fraud and asset misappropriation.',
    ],
    summary:
      'Completes the inter-agency governance architecture ahead of 2027 live market operations, eliminating data silos between commercial bank fiat rails and blockchain transaction flows.',
    deepAnalysis: [
      'In crypto-asset markets, systemic risk concentrates at the bridge between traditional banking (fiat on/off-ramps) and blockchain ledgers. The MOF–MPS–SBV three-pillar coordination enables end-to-end traceability from bank accounts to licensed exchange wallets.',
      'For lawful investors, this framework strengthens market integrity; conversely, money-laundering rings, disguised pyramid schemes, and illicit cross-border crypto transfers face far faster detection and asset freezes.',
    ],
    affectedEntities: [
      'Licensed crypto-asset exchanges (such as SCEX and subsequent licensees)',
      'Commercial banks providing payment and cash custody services for exchanges',
      'AML reporting entities',
    ],
    complianceChecklist: [
      'Establish dedicated cybersecurity and suspicious transaction reporting channels as required by all three agencies.',
      'Ensure consistent KYC identity matching between settlement bank accounts and crypto-asset trading accounts.',
    ],
  },
  'luat-pcrt-14-2022-nd-19-2023': {
    code: 'Law No. 14/2022/QH15 & Decree 19/2023/NĐ-CP',
    shortTitle: 'Anti-Money Laundering (AML/KYC) & VASP Regime',
    fullTitle: 'Law on Anti-Money Laundering 2022 (as Amended to Bring VASPs under Supervision) and Decree 19/2023/NĐ-CP',
    issuer: 'National Assembly & Government',
    statusNote: 'Upgraded to cover crypto-asset service providers with 15 crypto-specific suspicious indicators',
    keyArticles: [
      'Places Crypto-Asset Service Providers (VASPs) into the mandatory reporting entity category alongside banks and securities firms; minimum 05-year retention of KYC and transaction records.',
      'Quantitative reporting thresholds to the SBV AML Department: Large-value transactions of 400,000,000 VND or more per day (Decision 11/2023/QĐ-TTg); domestic electronic funds transfers of 500,000,000 VND or more and international transfers of 1,000 USD or more (Circular 09/2023/TT-NHNN).',
      'Applies 15 crypto-specific suspicious transaction indicators (splitting trades to evade the 400 million VND threshold, using mixers/tumblers, rapid hopping across intermediary wallets without economic rationale, etc.).',
    ],
    summary:
      'The statutory pillar enabling Vietnam to satisfy FATF Recommendation 15 and its Grey List exit roadmap, requiring exchanges and crypto providers to enforce strict AML/KYC standards.',
    deepAnalysis: [
      'A primary driver behind Vietnam’s placement on the FATF Grey List was the absence of an AML supervisory framework for Virtual Asset Service Providers (VASPs). Codifying VASP reporting duties and the 15 crypto red flags directly resolves this bottleneck.',
      'In live operations, licensed Vietnamese exchanges will enforce Travel Rule-equivalent sender/recipient verification, meaning fully anonymous trading on domestic platforms is no longer possible.',
    ],
    affectedEntities: [
      'Crypto-Asset Service Providers (VASPs)',
      'Commercial banks and payment intermediaries',
      'Investors conducting large-value or cross-border transactions',
    ],
    complianceChecklist: [
      'Complete eKYC in your own legal name; never borrow, lend, or rent trading accounts.',
      'Maintain documentation proving lawful source of funds for large deposits and withdrawals.',
      'VASPs must deploy automated on-chain analytics (KYT) to screen for all 15 suspicious transaction indicators.',
    ],
  },
  'nd-94-2025-nd-cp': {
    code: 'Decree No. 94/2025/NĐ-CP',
    shortTitle: 'Banking Sector Sandbox (Jurisdictional Boundary)',
    fullTitle: 'Decree on the Controlled Testing Mechanism (Sandbox) in the Banking Sector',
    issuer: 'Government of Vietnam',
    statusNote: 'Critical distinction: DOES NOT apply to crypto-assets / cryptocurrencies',
    keyArticles: [
      'Designates 3 Fintech solutions eligible for controlled testing at the State Bank of Vietnam: (1) Credit Scoring, (2) Open API data sharing, and (3) Peer-to-Peer (P2P) Lending.',
      'Exclusion boundary: Crypto exchanges, token issuance, and crypto-asset payment models are OUTSIDE the scope of the Banking Sandbox under Decree 94/2025/NĐ-CP.',
    ],
    summary:
      'Clarifies a widespread market misconception: the SBV Banking Sandbox covers only 3 traditional Fintech verticals and is not a licensing pathway for crypto exchanges or token projects.',
    deepAnalysis: [
      'Many Fintech/Web3 ventures previously assumed they could apply to the Banking Sandbox to test crypto wallets or stablecoin payments. Decree 94/2025/NĐ-CP draws a bright line: the SBV pilots only Credit Scoring, Open API, and P2P Lending.',
      'All models involving crypto-asset issuance, trading, or custody must follow separate legal corridors: Resolution 05/2025/NQ-CP (led by the Ministry of Finance) or the specialized regime at the International Financial Center (Resolution 222/2025/QH15).',
    ],
    affectedEntities: [
      'Commercial banks and Fintech companies',
      'Web3 startups determining the proper competent licensing authority',
    ],
    complianceChecklist: [
      'Do not submit crypto/token business models to the Banking Sandbox under Decree 94/2025/NĐ-CP.',
      'Verify regulatory compatibility when integrating banking Open APIs into financial technology applications.',
    ],
  },
  'nd-52-2024-nd-cp': {
    code: 'Decree No. 52/2024/NĐ-CP',
    shortTitle: 'Non-Cash Payments (Prohibition as Payment Instrument)',
    fullTitle: 'Decree on Non-Cash Payments (Replacing Decree 101/2012/NĐ-CP)',
    issuer: 'Government of Vietnam',
    statusNote: 'Reaffirms that crypto-assets are NOT lawful means of payment',
    keyArticles: [
      'Defines lawful non-cash payment instruments (checks, payment orders, collection orders, bank cards, e-wallets, and e-money issued by banks/licensed payment intermediaries).',
      'Cryptocurrencies / crypto-assets are NOT legal tender and NOT lawful means of payment in Vietnam.',
      'Strictly prohibits issuing, supplying, or using unlawful payment instruments; tightens payment account and e-wallet controls to eliminate mule accounts used for money laundering.',
    ],
    summary:
      'Establishes the overarching principle of Vietnamese monetary policy: crypto-assets are recognized as property (for lawful ownership and investment) but are strictly PROHIBITED as a means of payment for goods and services.',
    deepAnalysis: [
      'Investors and enterprises must distinguish two frequently confused terms: "Electronic money" (e-money pegged 1:1 to VND in regulated e-wallets/prepaid cards under Decree 52/2024/NĐ-CP) is fundamentally distinct from "Crypto-assets" (decentralized crypto/stablecoins under Law 71/2025/QH15).',
      'Any merchant, enterprise, or individual accepting direct payment for goods, real estate, or services in USDT, Bitcoin, or ETH in Vietnam commits the offense of using unlawful payment instruments, facing administrative fines or criminal prosecution under Article 206 of the Penal Code.',
    ],
    affectedEntities: [
      'Retail, e-commerce, and real estate enterprises',
      'Individuals engaging in P2P trades and commercial payments',
      'Banks and payment intermediary organizations',
    ],
    complianceChecklist: [
      'Never quote prices or accept payment for goods or services in crypto/stablecoins in Vietnam.',
      'All domestic payment obligations for goods and services must be settled in Vietnamese Dong (VND) via lawful payment instruments.',
    ],
  },
  'blds-2015-blhs-2015': {
    code: 'Civil Code 91/2015/QH13 & Penal Code 100/2015/QH13',
    shortTitle: 'Civil Property Foundation & Criminal Liability Boundaries',
    fullTitle: 'Civil Code 2015 (Property Rights) & Penal Code 2015 as Amended 2017 (Articles 206, 290, 324)',
    issuer: 'National Assembly',
    statusNote: 'Foundational codes protecting property ownership and deterring digital-asset crimes',
    keyArticles: [
      'Articles 105 & 115 of the 2015 Civil Code: Define property and property rights—now directly linked with Article 46 of Law 71/2025/QH15 to establish ownership, transfer, inheritance, and civil damages remedies for digital assets.',
      'Article 206 of the Penal Code (Unlawful payment instruments): Damages of 100M – <300M VND (50–300M VND fine or 06 months – 03 years imprisonment); 300M – <1B VND (03–07 years); 1B – <3B VND (07–12 years); ≥ 3 billion VND (12–20 years). Below criminal thresholds, administrative fines of 50–150 million VND apply under Decrees 88/2019 & 143/2021.',
      'Article 290 of the Penal Code (Appropriating property via computer/telecom networks — rug-pulls, ghost projects, wallet hacks): Tier 1 (06 months – 03 years); 50M – <200M VND (02–07 years); 200M – <500M VND (07–15 years); ≥ 500 million VND (12–20 years).',
      'Article 324 of the Penal Code (Money laundering): Tier 1 (01–05 years); Tier 2 organized/professional (05–10 years); Tier 3 illicit funds/assets ≥ 500 million VND (10–15 years).',
    ],
    summary:
      'Two foundational codes forming "both sides of the legal shield": the Civil Code protects lawful ownership of digital assets, while the Penal Code draws red lines against unlawful payments, crypto fraud, and money laundering.',
    deepAnalysis: [
      'Before 01/01/2026, courts and prosecutors handling crypto theft or capital-contribution disputes struggled to value assets and establish statutory "property" status. Since Law 71/2025/QH15 took effect, digital assets formally fall under the 2015 Civil Code, paving the way for transparent civil adjudication, inheritance, and criminal damage valuation.',
      'The line between administrative infractions (Decree 284/2026/NĐ-CP) and criminal offenses (Penal Code) turns on fraudulent misappropriation (Article 290), money laundering (Article 324), illegal multi-level marketing, or unlawful payment instrument usage meeting criminal elements (Article 206).',
    ],
    affectedEntities: [
      'All individuals and organizations participating in the digital-asset ecosystem',
      'Investors harmed by scams, wallet hacks, or fraudulent token projects',
    ],
    complianceChecklist: [
      'Execute transparent civil contracts and never use crypto-assets to pay for goods/services in place of VND.',
      'Strictly avoid fixed-return Ponzi or multi-level marketing schemes disguised as crypto investments.',
      'If digital assets are stolen, immediately preserve on-chain evidence (TxHash, wallet addresses) and bank statements, and report to the police.',
    ],
  },
};

const LEGAL_DOCUMENTS_ZH: Record<string, LegalDocTranslation> = {
  'luat-71-2025-qh15': {
    code: '第 71/2025/QH15 号法律',
    shortTitle: '《数字技术产业法》',
    fullTitle: '2025 年《数字技术产业法》（正式立法界定与分类“数字资产”）',
    issuer: '第十五届国会',
    statusNote: '已在越南全国生效施行',
    keyArticles: [
      '第 46 条：界定“数字资产”为《民法典》项下的财产，以数字数据形式体现，通过数字技术创建、发行、存储、转让与验证。',
      '第 47 条：将数字资产划分为 3 类：（1）电子环境中的虚拟资产，（2）采用加密/区块链技术验证的加密资产，以及（3）其他数字资产。',
      '明确法定排除：虚拟资产与加密资产不包括证券、法定货币的数字化形式以及受专门法律调整的传统金融资产。',
    ],
    summary:
      '越南立法史上首部正式承认“数字资产”为《民法典》项下合法财产的法律，终结了虚拟资产与加密资产长达十余年的法律空白。',
    deepAnalysis: [
      '第 71/2025/QH15 号法律确立了至关重要的“民法锚点”：一旦数字资产被承认为《民法典》项下的财产，其所有权、转让、继承、出资以及在发生纠纷或被侵占时的司法救济首次拥有了明确的法律依据。',
      '第 47 条的三层分类结构（虚拟资产—加密资产—其他数字资产）将游戏道具/积分（虚拟资产）与运行在区块链上的加密货币/代币（加密资产）清晰剥离，同时避免与《证券法》和《越南国家银行法》的监管权限重叠。',
      '该法授权政府细化权利义务、风险管理、信息安全及可控试验机制（沙盒），直接构成第 353/2025/NĐ-CP 号议定及加密资产市场试点法规体系的上位法依据。',
    ],
    affectedEntities: [
      '在越南持有和交易数字资产的个人与组织',
      '数字技术、区块链、Web3 与人工智能企业',
      '司法机关、税务机关及金融市场监管机构',
    ],
    complianceChecklist: [
      '准确界定所持或所发行资产的法律性质（加密资产 vs 证券型代币 vs 虚拟资产）。',
      '妥善留存电子环境中的合法权属验证凭证，以便依据《民法典》获得法律保护。',
      '在信息披露中严禁将加密资产与法定货币或证券混为一谈。',
    ],
  },
  'nq-05-2025-nq-cp': {
    code: '第 05/2025/NQ-CP 号决议',
    shortTitle: '加密资产市场 5 年试点决议',
    fullTitle: '政府关于在越南实施加密资产市场试点的决议',
    issuer: '越南政府',
    statusNote: '试点期限 5 年（2025/09 – 2030/09）；2027 年初正式投入实际运行',
    keyArticles: [
      '试点期限为 05 年（自 2025 年 09 月 09 日起），由财政部直接牵头管理，并与公安部及越南国家银行协调配合。',
      'VASP 资本与股东门槛：实缴注册资本最低 10,000 十亿越南盾（10 万亿越南盾）；机构股东持股不少于 65%（须连续 02 年盈利且经审计财务报告为无保留意见），其中至少 35% 须由不少于 02 家金融/科技机构持有；外资持股上限为 49%。',
      '基础设施与人员条件（第 8 条第 5 款 c 项）：信息系统须达到信息安全第 4 级标准（共 5 级）；至少 10 名技术人员持有网络安全/信息安全学历或资质证书，至少 10 名业务人员持有证券执业资格证书；总经理须具备至少 02 年管理经验。',
      '发行与托管（第 6 条第 3 款）：发行的加密资产须以实体基础资产为支撑（不含证券与法币）；须提前至少 15 日公开《招股说明书》（第 01 号表格）；交易系统与托管系统严格隔离，客户绝大部分资产须存放于多重签名冷钱包（cold wallet）。',
    ],
    summary:
      '将加密资产交易从“灰色地带”全面纳入审慎监管的核心法规，设定了极高的资本与网络安全门槛；2026 年 12 月底国家证券委员会（SSC）已颁发首张交易所牌照（SCEX）。',
    deepAnalysis: [
      '高达 10,000 十亿越南盾（10 万亿越南盾）的最低注册资本门槛清晰传递了越南的政策导向：试点期间仅允许资本实力雄厚、风控治理完善且具备赔付能力的头部金融与科技机构运营交易所。',
      '强制要求交易与托管系统彻底隔离并采用多签冷钱包存储，直接吸取了 FTX 等境外中心化交易所混用客户资产与自营资金而崩盘的教训。',
      '随着 2026 年 12 月底 Sacom 加密资产交易所股份公司（SCEX）获批首张牌照，2027 年将成为检验本土流动性以及越南投资者从境外平台回流至境内持牌交易所的关键之年。',
    ],
    affectedEntities: [
      '申请运营加密资产交易所及托管服务的机构',
      '在试点框架内发行加密资产的发行主体',
      '在越南参与交易的境内外个人及机构投资者',
    ],
    complianceChecklist: [
      '越南境内投资者仅可通过财政部持牌服务机构进行加密资产交易。',
      '交易所必须严格隔离客户托管资产与机构自营资产。',
      '上线运营前须完成信息系统安全评审及多重签名冷钱包托管流程验收。',
    ],
  },
  'tt-32-2026-tt-btc': {
    code: '第 32/2026/TT-BTC 号通告',
    shortTitle: '加密资产税收政策',
    fullTitle: '关于试点期间加密资产交易、转让与经营活动增值税、企业所得税及个人所得税指导通告',
    issuer: '财政部',
    statusNote: '与第 41/2026/TT-BTC 号税务申报及代扣代缴通告同步实施',
    keyArticles: [
      '增值税（VAT）：加密资产转让与交易活动属于免征增值税对象（交易所收取手续费的辅助服务仍按一般规定缴纳增值税）。',
      '个人所得税（PIT，居民与非居民个人）：按每次交易转让金额适用 0.1% 税率（与证券转让税制保持一致）。',
      '企业所得税（CIT）：境外机构按每次转让收入缴纳 0.1%；越南境内企业按应税净所得（卖出价减去买入成本及合规费用）适用 20% 标准税率。',
    ],
    summary:
      '填补财政税收制度空白：为个人与境外机构确立简明的每次转让 0.1% 税率，为境内企业确立 20% 净利润税率，并对加密资产转让免征增值税。',
    deepAnalysis: [
      '对个人按每次转让金额征收 0.1%（而非按年度资本利得盈亏轧差计税）是高度务实的征管选择：便于交易所源泉自动代扣，避免长期持有加密资产的历史成本核定争议。',
      '但从金融经济学视角看，0.1% 的交易额税对高频与日内交易者（high-frequency / day traders）冲击远大于长期持有者（HODL），即便亏损卖出仍需纳税。',
      '越南境内企业适用 20% 应税净所得机制（允许扣除买入成本与合规费用），因此必须依据第 15/2026/TT-BTC 号通告建立完备账簿，以充分证明历史购入成本与交易手续费。',
    ],
    affectedEntities: [
      '个人投资者（居民与非居民）',
      '投资或经营加密资产的越南境内企业',
      '通过越南持牌交易所交易的境外基金与机构',
      '加密资产交易所（代扣代缴义务人）',
    ],
    complianceChecklist: [
      '核对并留存持牌交易所依据第 41/2026/TT-BTC 号通告出具的 0.1% 扣税凭证。',
      '境内企业须完整归档交易对账单、加权平均/先进先出（FIFO）成本记录及手续费票据，以准确核算 20% 应税所得。',
      '将应税服务费收入与免征增值税的加密资产转让收入分别核算。',
    ],
  },
  'tt-41-2026-tt-btc': {
    code: '第 41/2026/TT-BTC 号通告',
    shortTitle: '加密资产税务申报、代扣、缴纳与汇算清缴',
    fullTitle: '关于加密资产市场税务申报、代扣、缴纳税款及汇算清缴的指导通告',
    issuer: '财政部',
    statusNote: '与第 32/2026/TT-BTC 号通告同步适用；附 3 份官方表格（01/TSMH、01-1/BK-TSMH、01/CTKT-TSMH）',
    keyArticles: [
      '第 3 条第 2 款：境内企业与 VASP 按季预缴企业所得税；须于公历年度/会计年度结束后第 3 个月最后一日之前以电子方式提交年度汇算清缴申报资料。',
      '第 4 条第 1–3 款：VASP 在转让交易确认成交时即时对个人及境外机构代扣 0.1% 税款；按月通过 01/TSMH 表格及 01-1/BK-TSMH 明细附表申报（导出含资产代码、智能合约地址及实际受益人 UBO 信息的 XML 格式文件）。',
      '第 4 条第 3 款 c 项：月度申报及上缴代扣税款的截止日期为纳税义务发生月份次月第 20 日。',
      '第 5 条第 3 款：VASP 按年度向投资者签发电子版《代扣税款凭证》（第 01/CTKT-TSMH 号表格）。',
    ],
    summary:
      '全面标准化加密资产市场电子税务征管流程：明确 VASP 次月 20 日前代扣申报期限、企业次年第 3 个月底汇算期限以及面向个人的年度电子扣税凭证。',
    deepAnalysis: [
      '01-1/BK-TSMH 明细附表要求 VASP 完整记录资产代码（BTC、ETH、USDT 等）、智能合约地址（smart contract address）、交易时间戳及境外机构实际控制人（UBO）信息，并以 XML 格式导出供税务机关直接比对。',
      '对个人投资者而言，第 4 条与第 5 条极大简化了合规负担：交易所在每笔卖出撮合成交时自动扣税，并在年末签发 01/CTKT-TSMH 电子扣税凭证。',
    ],
    affectedEntities: [
      '加密资产服务提供商（VASP — 代扣代缴主体）',
      '投资加密资产的越南境内企业',
      '通过持牌交易所交易的个人（居民/非居民）及境外机构',
    ],
    complianceChecklist: [
      'VASP 须于每月 20 日前以电子方式提交 01/TSMH 申报表及 XML 格式 01-1/BK-TSMH 明细附表。',
      '个人投资者应保存交易所年末签发的 01/CTKT-TSMH 电子代扣税凭证。',
      '越南境内企业须按季预缴企业所得税，并于次年第 3 个月最后一日之前完成年度汇算清缴。',
    ],
    formsLabel: '下载 3 份官方税务表格（第 41/2026 号通告）',
  },
  'luat-23-2026-qh16': {
    code: '第 23/2026/QH16 号法律',
    shortTitle: '修订《国家银行法》《反洗钱法》（第 33a 条：15 项可疑特征）与《信贷机构法》',
    fullTitle: '关于修改和补充《越南国家银行法》《反洗钱法》及《信贷机构法》若干条款的法律',
    issuer: '第十六届国会',
    statusNote: '正式将“加密资产服务”纳入《反洗钱法》并增设第 33a 条（15 项可疑交易特征）',
    keyArticles: [
      '第 2 条第 2 款（增补《反洗钱法》第 4 条第 1 款 n 项）：正式将“加密资产服务”列为《反洗钱法》项下的法定报告义务主体。',
      '第 2 条第 9 款（增补《反洗钱法》第 33a 条）：逐条立法确立加密资产领域 15 项专属可疑交易特征（拆分交易规避限额、使用混币器/隐私币、休眠账户异动、使用 VPN/Tor 登录、借名代持账户、高风险跨链桥、FATF 高风险司法辖区等）。',
      '第 2 条第 13 款（修订《反洗钱法》第 51 条）：授权财政部牵头对加密资产领域的反洗钱合规实施稽查、检查与监督。',
      '第 1 条第 3 款（增补《越南国家银行法》第 31a 条）：重申除法定许可情形外，严禁在越南境内以外汇进行交易、支付、标价、广告或定价。',
    ],
    summary:
      '将加密资产反洗钱义务全面上升至国会法律层级，在第 33a 条确立 15 项法定可疑交易红线，并将加密资产反洗钱稽查权授予财政部。',
    deepAnalysis: [
      '在第 23/2026/QH16 号法律出台前，加密资产反洗钱监管主要依托试点性文件。自 2026 年 12 月 01 日起，第 33a 条成为 VASP 体系及监管稽查部门的强制性法律准则。',
      '个人与机构均须熟知第 33a 条的 15 项可疑特征：许多老币圈常见习惯——例如通过 VPN/Tor 登录交易所、拆分充提金额、使用代持账户或接收来自混币器/高风险跨链桥的资金——都将自动触发可疑交易报告（STR）。',
    ],
    affectedEntities: [
      '加密资产服务提供商（VASP）',
      '从事加密资产交易的个人与机构投资者',
      '商业银行、财政部及越南国家银行反洗钱局',
    ],
    complianceChecklist: [
      'VASP 须将第 33a 条全部 15 项预警规则写入 KYT 系统，并完整留存客户与交易档案。',
      '个人在境内持牌交易所交易时切勿使用 VPN/Tor、混币器，严禁出借或借用他人账户。',
    ],
  },
  'qd-96-qd-btc': {
    code: '第 96/QĐ-BTC 号决定',
    shortTitle: '公布 03 项加密资产交易所行政许可程序',
    fullTitle: '关于公布财政部管理职权范围内实施加密资产市场试点新设行政程序的决定',
    issuer: '财政部',
    statusNote: '细化国家证券委员会（SSC）5 步受理流程，行政规费：0 越南盾',
    keyArticles: [
      '公布由国家证券委员会（SSC）受理的 03 项中央级行政程序：（1）颁发 VASP 牌照，（2）变更 VASP 牌照，（3）撤销 VASP 牌照。',
      '两阶段发牌流程（第 05 号决议第 10 条）：20 日完成第一阶段材料审查 → 最长 12 个月内完成 10,000 十亿越南盾实缴出资并取得公安部第 4 级信息安全评审文件 → 30 日内财政部会同公安部与国家银行颁发牌照。',
      '办理时限：变更牌照 07 个工作日；依申请撤销牌照 05 个工作日。行政规费与手续费：无（0 越南盾）。',
    ],
    summary:
      '面向筹备向财政部/国家证券委员会申请加密资产交易所牌照的企业及银行—券商—科技联合体的核心实务指南。',
    deepAnalysis: [
      '第 96/QĐ-BTC 号决定逐项细化了第 05/2025/NQ-CP 号决议第 02 号至第 08 号表格的全部申报要件，帮助申请主体避免程序性补正退件，并充分利用第一阶段获批后的 12 个月窗口期完成第 4 级安防建设与 10 万亿越南盾注资。',
    ],
    affectedEntities: [
      '申请 VASP 牌照的银行、证券公司与科技企业联合体',
      '办理牌照变更或撤销手续的持牌 VASP 机构',
    ],
    complianceChecklist: [
      '向国家证券委员会一站式窗口或国家公共服务门户提交 01 套越南语正本申请材料。',
      '在 12 个月期限内完成全部 10 项业务流程制度（第 05 号决议第 8 条第 6 款）并取得公安部第 4 级信息安全评审文件。',
    ],
    formsLabel: '下载全套第 02–08 号表格（VASP 牌照申请材料）',
  },
  'tt-15-2026-tt-btc': {
    code: '第 15/2026/TT-BTC 号通告',
    shortTitle: '加密资产会计核算原则',
    fullTitle: '关于试点期间参与加密资产市场各机构会计核算原则的指导通告',
    issuer: '财政部',
    statusNote: '与第 99/2025/TT-BTC 号企业会计制度并行适用',
    keyArticles: [
      '适用主体：加密资产服务提供商（VASP）、加密资产发行机构以及依越南法律设立的机构投资者（以第 99/2025/TT-BTC 号企业会计制度为基础）。',
      '托管资产表外隔离：客户存管资金与加密资产必须独立管理，严禁计入 VASP 资产负债表内资产，仅按客户及币种进行表外明细登记并在财务报表附注中充分披露。',
      '自营、发行与机构投资：VASP 自营业务参照证券/金融投资确认收入、费用与风险准备（仅用于会计核算）；发行机构按义务实质入账（融资性质记为借款/负债）；机构投资者按短期或长期金融投资核算。',
      '税会分离原则：第 15/2026/TT-BTC 号通告仅规范会计核算与财务报表编制，不作为核定国家预算纳税义务的依据。',
    ],
    summary:
      '首次统一越南企业与交易所对加密资产的记账、收入确认及财务报表列报规范，严防交易所将客户托管资产虚增为自有资产。',
    deepAnalysis: [
      '禁止交易所将客户托管的加密资产与资金计入公司资产负债表，是交易所破产风险发生时保障投资者取回权的核心会计防火墙。',
      '服务机构来自市场组织、托管及发行平台的手续费收入，依据第 99/2025/TT-BTC 号通告规范计入“销售商品及提供劳务收入”科目。',
      '须注意“税会分离”原则：会计计量（如持仓减值准备）与企业所得税税前扣除费用之间的差异，企业应通过暂时性/永久性差异单独台账跟踪。',
    ],
    affectedEntities: [
      '加密资产交易所及托管机构',
      '试点加密资产发行机构',
      '持有或投资加密资产的越南境内企业',
      '独立审计机构',
    ],
    complianceChecklist: [
      '建立明细科目体系，严格区分自营资产与表外管理的客户托管资产。',
      '定期核对链上冷/热钱包余额与托管会计账簿。',
      '在财务报表附注中透明披露估值方法及加密资产价格波动风险。',
    ],
  },
  'nd-284-2026-nd-cp': {
    code: '第 284/2026/NĐ-CP 号议定',
    shortTitle: '加密资产市场行政违法处罚',
    fullTitle: '关于加密资产及加密资产市场领域行政违法行为处罚的议定',
    issuer: '越南政府',
    statusNote: '直接规制试点市场行为的专门行政罚则',
    keyArticles: [
      '第 4 条第 1 款（罚款上限）：对组织最高罚款 200,000,000 越南盾，对个人最高罚款 100,000,000 越南盾（同一违法行为个人罚额为组织的 1/2）。',
      '交易类违法（30–100 百万越南盾）：境内投资者未通过财政部持牌 VASP 进行交易（或境外投资者违规使用支付账户）罚款 30–50 百万越南盾；交易未经许可或仅面向境外投资者发行的加密资产罚款 70–100 百万越南盾。',
      'VASP 运营与信息披露违法（组织罚款 50–150 百万越南盾）：未核验客户身份（KYC）罚款 50–70 百万越南盾；获牌后 07 个工作日内未公告正式开业日期罚款 70–100 百万越南盾；提供虚假/不完整信息或违反招股说明书披露规定罚款 100–150 百万越南盾。',
      '顶格处罚类违法（组织罚款 150–200 百万越南盾）：无牌擅自开设交易所/提供 VASP 服务；违规公开发行加密资产；非法收集、买卖或泄露加密资产账户数据。并处停业整顿 01–03 个月、责令取消发行并全额退还投资者资金。',
    ],
    summary:
      '首次为越南加密资产市场设立专门行政处罚体系，对场外/境外无牌交易及非法发行代币形成直接法律威慑。',
    deepAnalysis: [
      '对个人投资者群体影响最广的条款是“未通过财政部持牌机构交易罚款 30–50 百万越南盾”——这是推动资金从无牌境外交易所回流境内持牌试点平台的直接法律杠杆。',
      '第 284/2026/NĐ-CP 号议定还构建了“投资者隔离墙”，对境内投资者买卖仅限境外投资者认购的产品处以 70–100 百万越南盾罚款，以管控外汇风险并保护散户。',
      '对服务机构和发行项目而言，除最高 200 百万越南盾罚款外，责令整改与停业措施可能导致企业丧失继续参与试点的资格。',
    ],
    affectedEntities: [
      '越南境内个人投资者',
      '加密资产发行机构',
      '交易所、托管机构及经纪中介',
    ],
    complianceChecklist: [
      '开户前核查财政部/国家证券委员会公布的持牌加密资产服务机构名单。',
      '不参与或宣传未达标、无合法招股说明书的代币发行项目。',
      '明确区分允许境内投资者交易的加密资产与仅限境外投资者认购的产品。',
    ],
  },
  'nd-353-2025-nd-cp': {
    code: '第 353/2025/NĐ-CP 号议定',
    shortTitle: '《数字技术产业法》实施细则与数字沙盒',
    fullTitle: '关于细化《数字技术产业法》若干条款及实施措施的议定',
    issuer: '越南政府',
    statusNote: '与第 354/2025/NĐ-CP 号集中式数字技术区议定同步颁布',
    keyArticles: [
      '细化数字技术产业活动、数字技术企业认定标准及高素质数字人才激励政策。',
      '为新型数字技术应用产品与服务（含区块链应用、人工智能、数字数据）建立可控试验机制（沙盒）。',
      '划分科学技术部与各专业部委在技术标准与技术监管方面的国家管理职责。',
    ],
    summary:
      '落实第 71/2025/QH15 号法律的最重要配套行政法规，为新兴数字技术模式开辟技术沙盒通道，并配套数字基础设施扶持政策。',
    deepAnalysis: [
      '第 353/2025/NĐ-CP 号议定聚焦技术与基础设施创新：财政部主管加密资产的金融市场、税收与会计监管，而第 353 号议定的数字技术沙盒则为企业试验区块链底层、数字身份认证、技术型 RWA 工具与 AI 提供合规空间。',
      '符合第 353 与第 354/2025/NĐ-CP 号议定高素质人才及研发投入标准的数字技术初创企业，可在集中式数字技术区享受税收与基础设施优惠。',
    ],
    affectedEntities: [
      '数字技术企业、区块链与人工智能初创公司',
      '集中式数字技术区投资建设主体',
      '高素质数字技术专家与专业人才',
    ],
    complianceChecklist: [
      '明确业务模式归属数字技术沙盒（第 353 号议定）还是加密资产市场试点（第 05 号决议）。',
      '申请沙盒测试时须满足技术标准、信息安全要求及定期报告义务。',
    ],
  },
  'nq-222-2025-qh15': {
    code: '第 222/2025/QH15 号决议',
    shortTitle: '越南国际金融中心（IFC）决议',
    fullTitle: '国会关于设立和运营越南国际金融中心（胡志明市与岘港市）的决议',
    issuer: '第十五届国会',
    statusNote: '在胡志明市与岘港市为金融科技与数字资产打造专属制度空间',
    keyArticles: [
      '在胡志明市与岘港市设立国际金融中心（IFC），在外汇、税收、人才及争议解决方面实行特殊政策机制。',
      '允许在 IFC 范围内构建金融科技（Fintech）生态，并开展数字资产/加密资产试验。',
      '强制性实施条款：IFC 内所有成员均须绝对遵守越南关于反洗钱与反恐怖融资的法律规定。',
    ],
    summary:
      '在胡志明市与岘港市打造国际数字金融与数字资产制度增长极，将特殊政策优惠与严格反洗钱合规纪律有机结合。',
    deepAnalysis: [
      '第 222/2025/QH15 号决议通过“一国两中心互补”模式（胡志明市侧重资本市场与金融机构，岘港侧重创新、Fintech 与区块链），推动越南直接竞逐新加坡、香港、迪拜 VARA 等区域数字资产枢纽。',
      '必须明确：IFC 绝非“反洗钱豁免区”，中心内所有跨境数字资产交易仍受严格的 AML、受益所有人（UBO）及可疑交易报告监管。',
    ],
    affectedEntities: [
      '拟入驻 IFC 的国际金融机构、投资基金及交易所',
      'Fintech、Web3 及实体资产代币化（RWA）企业',
      '胡志明市与岘港市 IFC 管理运营机构',
    ],
    complianceChecklist: [
      '针对跨境数字资产业务模式，评估加入胡志明市或岘港 IFC 成员的准入条件。',
      '自申请阶段起即按 FATF 标准与越南法律搭建 AML/CFT 合规体系。',
    ],
  },
  'quy-che-lien-nganh-2026': {
    code: '2026/12/30 跨部门协调规制',
    shortTitle: '财政部—公安部—国家银行跨部门协调规制',
    fullTitle: '财政部、公安部与越南国家银行关于加密资产市场国家管理工作的协调规制',
    issuer: '财政部 • 公安部 • 越南国家银行',
    statusNote: '服务于 2027 年起市场实际运行的三支柱协同监管机制',
    keyArticles: [
      '建立三部门之间的实时交易监测数据共享与风险预警机制。',
      '明确三支柱分工：财政部（发牌、税收、会计、市场监督）；公安部（交易所网络安全、打击高科技犯罪与反洗钱侦查）；国家银行（越南盾支付资金流、外汇管制、反洗钱报告）。',
      '建立针对网络攻击、托管钱包资产流失或诈骗侵占线索的快速应急响应机制。',
    ],
    summary:
      '在 2027 年加密资产市场正式运行前补齐跨部门治理拼图，彻底打通银行法币资金流与区块链资产流之间的数据壁垒。',
    deepAnalysis: [
      '加密资产市场最大的系统性风险集中于传统银行体系（法币出入金通道）与区块链账本的交汇点。财政部—公安部—国家银行三支柱协同机制实现了从银行账户到持牌交易所钱包的闭环追踪。',
      '对合规投资者而言，该机制显著提升系统安全性；而洗钱团伙、变相传销盘及非法跨境转移资金行为将面临更快速的识别与冻结。',
    ],
    affectedEntities: [
      '持牌加密资产交易所（如 SCEX 及后续获牌机构）',
      '为交易所提供支付与资金托管服务的商业银行',
      '反洗钱报告义务机构',
    ],
    complianceChecklist: [
      '按三部门要求建立网络安全与可疑交易报告对接接口。',
      '确保结算银行账户与加密资产交易账户的身份认证（KYC）完全一致。',
    ],
  },
  'luat-pcrt-14-2022-nd-19-2023': {
    code: '第 14/2022/QH15 号法律与第 19/2023/NĐ-CP 号议定',
    shortTitle: '反洗钱（AML/KYC）与 VASP 监管体系',
    fullTitle: '2022 年《反洗钱法》（含将 VASP 纳入监管的修订条款）及第 19/2023/NĐ-CP 号议定',
    issuer: '国会与政府',
    statusNote: '已升级覆盖加密资产服务提供商并纳入 15 项专属可疑交易特征',
    keyArticles: [
      '将加密资产服务提供商（VASP）纳入与银行、证券公司同等的强制报告义务主体；KYC 与交易档案最低保存期限为 05 年。',
      '向国家银行反洗钱局强制报告的定量门槛：单日大额交易 400,000,000 越南盾及以上（第 11/2023/QĐ-TTg 号决定）；境内电子资金划转 500,000,000 越南盾及以上、跨境电子资金划转 1,000 美元及以上（第 09/2023/TT-NHNN 号通告）。',
      '适用加密资产领域 15 项专属可疑交易识别特征（拆分交易规避 400 百万越南盾限额、使用混币器/tumbler、无合理经济目的经多个中间钱包快速流转等）。',
    ],
    summary:
      '助力越南满足金融行动特别工作组（FATF）第 15 号建议及退出灰名单路线图的核心法律支柱，强制交易所与加密服务机构执行严格 AML/KYC 标准。',
    deepAnalysis: [
      '越南曾被列入 FATF 灰名单的关键原因之一是缺乏针对虚拟资产服务提供商（VASP）的反洗钱监管框架。将报告义务立法并出台 15 项加密专属可疑特征直接破解了这一瓶颈。',
      '在实际运行中，越南持牌交易所将执行等同于“旅行规则（Travel Rule）”的收付款人信息核验，境内平台彻底告别完全匿名交易。',
    ],
    affectedEntities: [
      '加密资产服务提供商（VASP）',
      '商业银行与支付中介机构',
      '从事大额或跨境交易的投资者',
    ],
    complianceChecklist: [
      '以本人实名完成电子身份认证（eKYC），严禁借用或出租交易账户。',
      '大额充提时留存证明资金合法来源的完整凭据。',
      'VASP 须部署链上分析工具（KYT）自动筛查全部 15 项可疑交易特征。',
    ],
  },
  'nd-94-2025-nd-cp': {
    code: '第 94/2025/NĐ-CP 号议定',
    shortTitle: '银行业监管沙盒（权限边界界定）',
    fullTitle: '关于银行业可控试验机制（沙盒）的议定',
    issuer: '越南政府',
    statusNote: '关键区分：不适用于加密资产/加密货币业务',
    keyArticles: [
      '明确允许在越南国家银行参与可控试验的 3 类金融科技方案：（1）信用评分，（2）通过 Open API 共享数据，以及（3）点对点借贷（P2P Lending）。',
      '排除边界：加密货币交易所、代币发行及加密资产支付模式均不属于第 94/2025/NĐ-CP 号议定项下银行业沙盒的适用范围。',
    ],
    summary:
      '澄清市场普遍误解：国家银行银行业沙盒仅面向 3 类传统金融科技业务，并非加密交易所或代币项目的发牌通道。',
    deepAnalysis: [
      '此前许多 Fintech/Web3 项目误以为可申请加入银行业沙盒测试加密钱包或稳定币支付。第 94/2025/NĐ-CP 号议定划定了清晰界线：国家银行仅试点信用评分、Open API 与 P2P 借贷。',
      '凡涉及加密资产发行、交易与托管的模式，必须走财政部牵头的第 05/2025/NQ-CP 号决议通道，或国际金融中心（第 222/2025/QH15 号决议）特殊机制。',
    ],
    affectedEntities: [
      '商业银行与金融科技公司',
      '需要确定正确主管发牌机关的 Web3 初创企业',
    ],
    complianceChecklist: [
      '切勿将加密货币/代币业务模式提交至第 94/2025/NĐ-CP 号议定项下的银行业沙盒。',
      '在金融科技应用中集成银行 Open API 时须核查合规兼容性。',
    ],
  },
  'nd-52-2024-nd-cp': {
    code: '第 52/2024/NĐ-CP 号议定',
    shortTitle: '非现金支付（严禁作为支付工具）',
    fullTitle: '关于非现金支付的议定（替代第 101/2012/NĐ-CP 号议定）',
    issuer: '越南政府',
    statusNote: '重申加密资产不是越南合法支付手段',
    keyArticles: [
      '明确界定合法非现金支付工具（支票、付款委托书、托收、银行卡、电子钱包以及由银行/持牌支付中介依规发行的电子货币）。',
      '加密货币/加密资产不是货币，亦不是越南境内的合法支付手段。',
      '严禁发行、提供、使用非法支付工具；收紧支付账户与电子钱包管理以遏制用于洗钱的“垃圾账户”。',
    ],
    summary:
      '确立越南货币政策的最高底线：加密资产虽获承认为财产（可供依法持有与投资），但绝对禁止用作商品与服务的支付手段。',
    deepAnalysis: [
      '投资者与企业须严格区分两个易混淆概念：第 52/2024/NĐ-CP 号议定中的“电子货币（e-money）”（实名且与越南盾 1:1 锚定的合规电子钱包/预付卡余额）与第 71/2025/QH15 号法律中的“加密资产”（去中心化加密货币/稳定币）截然不同。',
      '任何商户、企业或个人在越南境内直接接受 USDT、比特币、ETH 支付商品、房产或服务款项，仍构成使用非法支付工具，面临行政处罚甚至依据《刑法》第 206 条追究刑事责任的风险。',
    ],
    affectedEntities: [
      '零售、电商及房地产企业',
      '从事 P2P 交易与商品结算的个人',
      '银行及支付中介机构',
    ],
    complianceChecklist: [
      '严禁在越南境内使用加密货币/稳定币对商品或服务标价或收款。',
      '越南境内一切商品与服务支付义务均须通过合法支付工具以越南盾（VND）结算。',
    ],
  },
  'blds-2015-blhs-2015': {
    code: '民法典 91/2015/QH13 与 刑法 100/2015/QH13',
    shortTitle: '民法财产权基础与刑事责任红线',
    fullTitle: '2015 年《民法典》（财产权）与 2015 年《刑法》（2017 年修订，第 206、290、324 条）',
    issuer: '国会',
    statusNote: '保护合法财产权与震慑数字资产犯罪的根本法基石',
    keyArticles: [
      '2015 年《民法典》第 105 条与第 115 条：规定财产与财产权——现与第 71/2025/QH15 号法律第 46 条直接衔接，确立数字资产的所有权、转让、继承与民事损害赔偿救济。',
      '《刑法》第 206 条（非法支付工具罪）：造成损失 100M–<300M 越南盾（罚金 50–300M 越南盾或 06 个月–03 年有期徒刑）；300M–<10 亿（03–07 年）；10 亿–<30 亿（07–12 年）；≥ 30 亿越南盾（12–20 年）。未达刑事门槛的按第 88/2019 与 143/2021 号议定处以 50–150 百万越南盾行政罚款。',
      '《刑法》第 290 条（利用计算机/电信网络侵占财产罪——土狗盘跑路、空气项目、盗窃钱包）：第一档（06 个月–03 年）；50M–<200M 越南盾（02–07 年）；200M–<500M 越南盾（07–15 年）；≥ 500 百万越南盾（12–20 年）。',
      '《刑法》第 324 条（洗钱罪）：第一档（01–05 年）；第二档有组织/职业化（05–10 年）；第三档涉案犯罪资金/资产 ≥ 500 百万越南盾（10–15 年）。',
    ],
    summary:
      '两部基本法典构成“法律盾牌的两面”：《民法典》保护数字资产合法所有权，《刑法》则对非法支付、加密诈骗与洗钱划定不可逾越的红线。',
    deepAnalysis: [
      '在 2026 年 01 月 01 日之前，司法机关审理加密货币盗窃或出资纠纷时常面临定性与估值难题。自第 71/2025/QH15 号法律生效后，数字资产正式纳入 2015 年《民法典》财产范畴，为民事确权、继承分割与刑事损失鉴定扫清了障碍。',
      '行政违法（第 284/2026/NĐ-CP 号议定）与刑事犯罪（《刑法》）的分界在于是否具备诈骗侵占（第 290 条）、洗钱（第 324 条）、非法传销或达到入罪标准的非法支付工具行为（第 206 条）。',
    ],
    affectedEntities: [
      '参与数字资产生态的全部个人与组织',
      '在诈骗、钱包被盗或虚假项目案件中受损的投资者',
    ],
    complianceChecklist: [
      '签署规范透明的民事合同，切勿以加密资产替代越南盾支付商品/服务款项。',
      '坚决远离打着加密旗号的固定高息庞氏/传销募资盘。',
      '一旦数字资产被盗或被骗，立即保存链上证据（TxHash、钱包地址）及银行流水并向公安机关报案。',
    ],
  },
};

const LEGAL_ANALYSIS_THEMES_I18N: Record<NonViLang, Record<string, LegalThemeTranslation>> = {
  en: {
    'taxonomy-property': {
      badge: 'Theme 01 • Legal Nature',
      title: 'Digital Asset Classification: Boundaries Between Virtual Assets, Crypto-Assets, Securities & Currency',
      subtitle: 'Dissecting Articles 46–47 of the Law on Digital Technology Industry 71/2025/QH15 alongside the 2015 Civil Code and Decree 52/2024/NĐ-CP.',
      legalBasis: [
        'Law on Digital Technology Industry 71/2025/QH15 (Articles 46, 47)',
        'Civil Code 91/2015/QH13 (Articles 105, 115)',
        'Decree 52/2024/NĐ-CP on non-cash payments',
      ],
      executiveSummary:
        'Vietnam has adopted a pragmatic and clear legislative model: recognizing digital assets as "property" under civil law while strictly separating them from "currency/means of payment" and "traditional securities."',
      keyFindings: [
        {
          heading: 'Civil property ownership recognized from 01/01/2026',
          detail:
            'Digital assets are property expressed as digital data created, issued, stored, transferred, and authenticated by digital technology. Owners now have a statutory basis to establish property rights, resolve disputes, and seek judicial protection.',
          citation: 'Article 46, Law No. 71/2025/QH15',
        },
        {
          heading: 'Three-tier classification preventing regulatory overlap',
          detail:
            'The Law separates Virtual Assets (used for exchange/investment without dedicated cryptographic authentication), Crypto-Assets (authenticated via cryptography/blockchain), and Other Digital Assets, while excluding securities and digital fiat currency.',
          citation: 'Article 47, Law No. 71/2025/QH15',
        },
        {
          heading: 'Prohibition as a means of payment remains intact',
          detail:
            'Recognition as property does NOT authorize paying for coffee, real estate, or services with crypto. Lawful e-money refers solely to VND value stored in e-wallets/prepaid cards issued by SBV-licensed institutions.',
          citation: 'Decree 52/2024/NĐ-CP',
        },
      ],
      gapsAndRisks: [
        'Valuation mechanisms for digital assets used as bank collateral, in judgment enforcement seizure, or estate distribution still require further guidance from judicial and appraisal authorities.',
        'The boundary between "utility tokens," "governance tokens (DAO)," and "security tokens" needs sharper quantitative criteria to avoid unlawful securities offering risks.',
      ],
      recommendations: [
        'Token issuers must audit the legal rights attached to tokens: promising dividends or profit-sharing akin to shares risks triggering regulation under the Law on Securities.',
        'Investors must keep lawful crypto-asset investment/transfers (on licensed exchanges) strictly separate from prohibited crypto payments for goods and services.',
      ],
    },
    'exchange-custody-pilot': {
      badge: 'Theme 02 • Market Structure',
      title: '5-Year Crypto-Asset Exchange Pilot: The 10,000 Billion VND Barrier & Cold Wallet Custody',
      subtitle: 'Analyzing the prudent operating framework under Resolution 05/2025/NQ-CP and the landmark licensing of SCEX in late 2026.',
      legalBasis: [
        'Resolution 05/2025/NQ-CP (5-year pilot from 09/09/2025)',
        'First crypto-asset market operator license (SCEX, 12/2026)',
        'MOF – MPS – SBV Inter-Agency Regulation (30/12/2026)',
      ],
      executiveSummary:
        'Vietnam follows a "strictly controlled opening" philosophy: selecting only a handful of entities with immense financial capacity (10,000 billion VND), MPS cybersecurity clearance, and segregated multi-sig cold wallet custody to launch live market operations from 2027.',
      keyFindings: [
        {
          heading: '10,000 billion VND charter capital barrier filters out weak operators',
          detail:
            'The 10,000 billion VND minimum capital exceeds that of securities firms and many smaller commercial banks, ensuring exchanges possess a substantial financial cushion to absorb operational risks and protect investors.',
          citation: 'Resolution 05/2025/NQ-CP',
        },
        {
          heading: 'Strict Trading–Custody Segregation & Multi-Sig Cold Wallets',
          detail:
            'Exchanges must separate order-matching engines from asset custody; the majority of client assets must be held offline in multi-signature cold wallets to eliminate hacking exposure and misuse of customer funds.',
          citation: 'Resolution 05/2025/NQ-CP & Circular 15/2026/TT-BTC',
        },
        {
          heading: 'Inflection point into live operations in 2027',
          detail:
            'Following the SSC’s licensing of Sacom Crypto-Asset Exchange JSC (SCEX) in late December 2026 and the signing of the three-ministry coordination regulation on 30/12/2026, the market transitions from legislative drafting into live execution.',
          citation: 'SSC / Ministry of Finance (12/2026)',
        },
      ],
      gapsAndRisks: [
        'Early-stage liquidity depth and bid–ask spreads on domestic pilot exchanges compared with major global platforms.',
        'Lack of a direct interoperability mechanism for decentralized finance (DeFi) protocols operating without a legal entity.',
      ],
      recommendations: [
        'Retail investors should proactively review account opening, eKYC, and asset migration procedures to MOF-licensed exchanges to avoid sanctions under Decree 284/2026/NĐ-CP.',
        'Service providers should invest in periodic security audits, Proof of Reserves, and institutional operational risk controls.',
      ],
    },
    'tax-accounting-regime': {
      badge: 'Theme 03 • Tax & Accounting',
      title: '0.1% vs. 20% Tax Regime and Crypto-Asset Custody Accounting Standards',
      subtitle: 'Detailed breakdown of Ministry of Finance Circulars 32/2026/TT-BTC, 41/2026/TT-BTC, and 15/2026/TT-BTC.',
      legalBasis: [
        'Circular 32/2026/TT-BTC (27/03/2026) on VAT, CIT, and PIT',
        'Circular 41/2026/TT-BTC on tax declaration, withholding, and remittance',
        'Circular 15/2026/TT-BTC (04/03/2026) & Circular 99/2025/TT-BTC on accounting',
      ],
      executiveSummary:
        'The Ministry of Finance mirrors the securities tax model for individuals and foreign organizations (0.1% on transfer value, withheld at source), while domestic enterprises pay 20% CIT on net profit and account for client custody assets off-balance-sheet.',
      keyFindings: [
        {
          heading: 'VAT exemption for crypto-asset transfers',
          detail:
            'Classifying crypto-asset transfers and trading as VAT-exempt avoids cascading taxation and keeps trading costs competitive. Only fee-based ancillary exchange services attract standard VAT.',
          citation: 'Circular 32/2026/TT-BTC',
        },
        {
          heading: '0.1% per-transfer tax rate & automatic withholding at source',
          detail:
            'Individuals (resident and non-resident) pay 0.1% PIT on transfer value per transaction; foreign organizations pay 0.1% CIT on transfer revenue per transaction. Licensed exchanges withhold, declare, and remit tax on their behalf.',
          citation: 'Circular 32/2026/TT-BTC & Circular 41/2026/TT-BTC',
        },
        {
          heading: 'Domestic enterprises pay 20% CIT & off-balance-sheet custody segregation',
          detail:
            'Enterprises incorporated in Vietnam pay 20% CIT on taxable net income (selling price minus purchase cost and legitimate expenses). Under accounting rules, client crypto-assets held in custody cannot be booked as exchange assets.',
          citation: 'Circular 32/2026/TT-BTC & Circular 15/2026/TT-BTC',
        },
      ],
      gapsAndRisks: [
        'For high-frequency retail traders or losing trades, the 0.1% turnover levy triggers tax liability on every sell execution regardless of net annual profit or loss.',
        'Specific guidance is still pending for on-chain income streams such as staking rewards, airdrops, mining, or off-exchange liquidity provision (LP).',
      ],
      recommendations: [
        'Individual investors should factor the 0.1% sell-side tax into strategy margins—especially for scalping and grid trading.',
        'Vietnamese enterprises investing in crypto-assets must maintain granular cost-basis sub-ledgers and trade vouchers to substantiate deductions under 20% CIT finalization.',
      ],
    },
    'sanctions-criminal-boundary': {
      badge: 'Theme 04 • Risks & Sanctions',
      title: 'Decree 284/2026/NĐ-CP and the Red Line to Criminal Liability',
      subtitle: 'Mapping administrative fines of 30–200 million VND and conduct that triggers prosecution under the Penal Code.',
      legalBasis: [
        'Decree 284/2026/NĐ-CP (effective 01/09/2026)',
        'Penal Code 2015 as amended 2017 (Articles 206, 290, 324)',
        'Decree 52/2024/NĐ-CP',
      ],
      executiveSummary:
        'Effective 01/09/2026, trading crypto-assets outside MOF-licensed providers is no longer an "unenforced gray zone"—it carries explicit administrative fines of 30–100 million VND for individuals and up to 200 million VND for organizations.',
      keyFindings: [
        {
          heading: '30 – 50 million VND fine for trading outside licensed exchanges',
          detail:
            'Domestic investors who trade crypto-assets without going through an MOF-licensed service provider face administrative fines of 30 to 50 million VND.',
          citation: 'Decree 284/2026/NĐ-CP',
        },
        {
          heading: '70 – 100 million VND fine for trading foreign-investor-only products',
          detail:
            'Domestic investors buying or selling crypto-assets permitted solely for private offering/issuance to foreign investors face steeper fines of 70 to 100 million VND.',
          citation: 'Decree 284/2026/NĐ-CP',
        },
        {
          heading: 'Threshold for criminal prosecution',
          detail:
            'Launching fraudulent crypto schemes to appropriate assets (Article 290 Penal Code), using crypto as unlawful payment instruments meeting criminal thresholds (Article 206), or laundering money via crypto (Article 324) leads to criminal prosecution rather than mere administrative fines.',
          citation: 'Articles 206, 290, 324 of the Penal Code',
        },
      ],
      gapsAndRisks: [
        'During the 2026–2027 transition while licensed exchanges are still limited, investors holding assets in self-custody wallets or offshore platforms should closely track MOF transition notices.',
        'High exposure for KOLs and influencers promoting ineligible token offerings or unlicensed exchanges.',
      ],
      recommendations: [
        'Do not broker, promote, or host fundraising events for unauthorized token issuances in Vietnam.',
        'Strictly avoid P2P trades with unverified bank accounts to prevent inadvertent involvement in fraud or money laundering rings (Article 324 Penal Code).',
      ],
    },
    'aml-kyc-fatf': {
      badge: 'Theme 05 • AML/KYC & FATF',
      title: 'Anti-Money Laundering (AML/KYC), 15 Red Flags & FATF Commitments',
      subtitle: 'How Vietnam closes virtual-asset money-laundering loopholes to satisfy FATF Recommendation 15.',
      legalBasis: [
        'Law on Anti-Money Laundering 14/2022/QH15 & Amending Law 23/2026/QH16',
        'Decree 19/2023/NĐ-CP guiding the AML Law',
        'MOF – MPS – SBV Inter-Agency Regulation (30/12/2026)',
      ],
      executiveSummary:
        'Vietnam’s entire 2025–2027 digital-asset legal architecture is anchored to a strategic objective: fulfilling FATF AML standards, designating VASPs as full reporting entities, and establishing closed-loop monitoring between banks and blockchains.',
      keyFindings: [
        {
          heading: 'VASPs designated as mandatory reporting entities',
          detail:
            'Crypto-asset service providers carry bank-grade duties: customer due diligence (KYC/CDD), Ultimate Beneficial Owner (UBO) identification, statutory record retention, and large-value/suspicious transaction reporting.',
          citation: 'AML Law & Decree 19/2023/NĐ-CP',
        },
        {
          heading: '15 crypto-specific suspicious transaction red flags',
          detail:
            'The amended AML Law codifies 15 specialized indicators including structuring transactions below reporting thresholds, rapid hopping across multiple wallets without economic purpose, using mixers, or transacting with sanctioned addresses.',
          citation: 'Law Amending the AML Law (23/2026/QH16)',
        },
        {
          heading: 'Integrated three-ministry supervision',
          detail:
            'The 30/12/2026 Inter-Agency Regulation connects supervisory feeds across MOF, MPS, and SBV to enable early detection of illicit funds moving across bank–crypto exchange bridges.',
          citation: 'Inter-Agency Regulation 30/12/2026',
        },
      ],
      gapsAndRisks: [
        'Substantial compliance costs for on-chain surveillance (KYT/Travel Rule) tooling and specialized AML compliance teams at new entrants.',
        'Risk of account freezes or source-of-funds inquiries for retail investors whose wallet history interacts with high-risk addresses.',
      ],
      recommendations: [
        'Investors should maintain clean transaction trails, deposit/withdraw solely via bank accounts in their own name, and avoid mixers or unverified wallets.',
        'VASP operators must embed automated KYT (Know Your Transaction) screening directly into core transaction rails.',
      ],
    },
    'ifc-and-sandboxes': {
      badge: 'Theme 06 • Institutions & Sandboxes',
      title: 'Mapping 3 Regulatory Testing Spaces: IFC, Digital Tech Sandbox & Banking Sandbox',
      subtitle: 'Jurisdictional map across Resolution 222/2025/QH15, Decree 353/2025/NĐ-CP, and Decree 94/2025/NĐ-CP.',
      legalBasis: [
        'Resolution 222/2025/QH15 (International Financial Center in HCMC & Da Nang)',
        'Decree 353/2025/NĐ-CP (Digital Technology Sandbox)',
        'Decree 94/2025/NĐ-CP (Banking Sector Sandbox)',
      ],
      executiveSummary:
        'Vietnam operates three distinct regulatory testing regimes differing in scope, eligible entities, and lead authorities. Understanding this jurisdictional map prevents Fintech, Web3, and institutional players from knocking on the wrong regulatory door.',
      keyFindings: [
        {
          heading: 'International Financial Center (Resolution 222/2025/QH15)',
          detail:
            'Launched in HCMC and Da Nang from 01/09/2025; opens a specialized institutional corridor for international financial institutions, Fintech, and digital/crypto-assets while mandating strict compliance with Vietnamese AML laws.',
          citation: 'Resolution 222/2025/QH15',
        },
        {
          heading: 'Digital Technology Sandbox (Decree 353/2025/NĐ-CP)',
          detail:
            'Operationalizes Law 71/2025/QH15; covers novel digital technology products and services (blockchain infrastructure, AI, digital identity/data) aligned with technical standards and concentrated digital tech zones.',
          citation: 'Decree 353/2025/NĐ-CP',
        },
        {
          heading: 'Banking Sandbox (Decree 94/2025/NĐ-CP) — Excludes Crypto',
          detail:
            'Administered by the SBV from 01/07/2025 exclusively for 3 solutions: Credit Scoring, Open API, and P2P Lending. Crypto-assets fall strictly outside this Decree.',
          citation: 'Decree 94/2025/NĐ-CP',
        },
      ],
      gapsAndRisks: [
        'Hybrid models (e.g., tokenized real-world assets / RWA linked to credit or real estate) may intersect the jurisdictions of MOF, SBV, and IFC authorities.',
      ],
      recommendations: [
        'Enterprises should map products to the right authority before applying: Crypto exchanges/issuances → MOF (Resolution 05); Digital tech infrastructure/apps → MOST (Decree 353); P2P/Open API/Credit Scoring → SBV (Decree 94); Cross-border financial models → HCMC/Da Nang IFC (Resolution 222).',
      ],
    },
  },
  zh: {
    'taxonomy-property': {
      badge: '专题 01 • 法律定性',
      title: '数字资产定性：虚拟资产、加密资产、证券与货币之间的法律界限',
      subtitle: '结合 2015 年《民法典》与第 52/2024/NĐ-CP 号议定，深度剖析《数字技术产业法》71/2025/QH15 第 46–47 条。',
      legalBasis: [
        '《数字技术产业法》71/2025/QH15（第 46、47 条）',
        '2015 年《民法典》91/2015/QH13（第 105、115 条）',
        '第 52/2024/NĐ-CP 号非现金支付议定',
      ],
      executiveSummary:
        '越南采取了务实而清晰的立法路径：在民法层面承认数字资产属于“财产”，但在金融监管层面将其与“货币/支付工具”和“传统证券”彻底剥离。',
      keyFindings: [
        {
          heading: '自 2026 年 01 月 01 日起正式承认民事所有权',
          detail:
            '数字资产是以数字数据形式存在、通过数字技术创建、发行、存储、转让并验证的财产。权利人由此获得确权、维权及司法救济的明确法律依据。',
          citation: '第 71/2025/QH15 号法律第 46 条',
        },
        {
          heading: '三类分层结构避免专门法权限重叠',
          detail:
            '法律区分了虚拟资产（用于交换/投资但不采用专门加密验证）、加密资产（采用加密/区块链技术验证）与其他数字资产，并明确排除证券与数字化法币。',
          citation: '第 71/2025/QH15 号法律第 47 条',
        },
        {
          heading: '严禁作为支付工具的红线依然有效',
          detail:
            '被承认为财产并不意味着可用于购买咖啡、房产或服务。合法电子货币（e-money）仅指国家银行持牌机构在电子钱包/预付卡中发行的越南盾等值余额。',
          citation: '第 52/2024/NĐ-CP 号议定',
        },
      ],
      gapsAndRisks: [
        '数字资产用于银行抵押贷款、法院查封执行及遗产继承分割时的估值机制，仍有待司法与评估主管部门出台配套细则。',
        '“功能型代币”、“治理代币（DAO）”与“证券型代币（security token）”之间的定量界定仍需细化，以防触发非法发行证券风险。',
      ],
      recommendations: [
        '发币企业须审慎核查代币附带权益：若承诺类似股票的分红或收益分配，项目可能落入《证券法》监管范围。',
        '投资者应严格区分合法的加密资产投资转让（在持牌交易所进行）与被禁止的加密货币商品支付行为。',
      ],
    },
    'exchange-custody-pilot': {
      badge: '专题 02 • 市场结构',
      title: '加密资产交易所 5 年试点：10,000 十亿越南盾门槛与冷钱包托管标准',
      subtitle: '解析第 05/2025/NQ-CP 号决议的审慎运行模式及 2026 年底首张牌照 SCEX 落地的里程碑意义。',
      legalBasis: [
        '第 05/2025/NQ-CP 号决议（2025/09/09 起试点 5 年）',
        '首张加密资产市场运营牌照（SCEX，2026/12）',
        '财政部—公安部—国家银行跨部门协调规制（2026/12/30）',
      ],
      executiveSummary:
        '越南秉持“严格可控开放”理念：仅筛选极少数具备雄厚资本（10,000 十亿越南盾）、通过公安部网络安全评审并落实多签冷钱包隔离托管的机构，自 2027 年起投入市场实盘运行。',
      keyFindings: [
        {
          heading: '10,000 十亿越南盾注册资本门槛淘汰弱势平台',
          detail:
            '10 万亿越南盾最低注册资本远高于证券公司及多家中小商业银行，确保交易所拥有充足财务缓冲以应对运营风险并保护投资者。',
          citation: '第 05/2025/NQ-CP 号决议',
        },
        {
          heading: '交易与托管绝对隔离及多重签名冷钱包',
          detail:
            '交易所必须将撮合引擎与资产托管系统分离；客户绝大部分资产须离线存放于多重签名冷钱包（multi-sig cold wallet），从根源杜绝黑客风险与挪用客户资产。',
          citation: '第 05/2025/NQ-CP 号决议与第 15/2026/TT-BTC 号通告',
        },
        {
          heading: '2027 年迈入实际运行转折点',
          detail:
            '随着国家证券委员会于 2026 年 12 月底向 Sacom 加密资产交易所（SCEX）颁发首张牌照，叠加 2026 年 12 月 30 日三部委签署跨部门协调规制，市场正式由建章立制转向实盘运营。',
          citation: '国家证券委员会 / 财政部（2026/12）',
        },
      ],
      gapsAndRisks: [
        '境内试点交易所初期流动性深度及买卖价差（spread）相较国际头部平台仍面临挑战。',
        '对于无运营法人主体的去中心化金融（DeFi）协议，目前尚未建立直接对接机制。',
      ],
      recommendations: [
        '个人投资者应提前了解财政部持牌交易所的开户、eKYC 认证及资产迁移流程，避免触碰第 284/2026/NĐ-CP 号议定罚则。',
        '服务机构应同步投入定期安全审计、储备证明（Proof of Reserves）及运营风险管理体系建设。',
      ],
    },
    'tax-accounting-regime': {
      badge: '专题 03 • 税收与会计',
      title: '0.1% 与 20% 税制对比及加密资产托管会计准则',
      subtitle: '深度拆解财政部第 32/2026/TT-BTC、第 41/2026/TT-BTC 与第 15/2026/TT-BTC 号通告。',
      legalBasis: [
        '第 32/2026/TT-BTC 号通告（2026/03/27）增值税、企业所得税与个人所得税',
        '第 41/2026/TT-BTC 号通告 税务申报与代扣代缴',
        '第 15/2026/TT-BTC 号通告（2026/03/04）与第 99/2025/TT-BTC 号企业会计制度',
      ],
      executiveSummary:
        '财政部对个人与境外机构采用类似证券市场的税制（按每次转让金额 0.1%，交易所源泉代扣），而越南境内企业按净利润缴纳 20% 企业所得税并实行托管资产表外核算。',
      keyFindings: [
        {
          heading: '加密资产转让免征增值税',
          detail:
            '将加密资产转让与交易列为免征增值税对象，有效避免重复征税并保持交易成本竞争力；仅交易所收取手续费的辅助服务适用常规增值税。',
          citation: '第 32/2026/TT-BTC 号通告',
        },
        {
          heading: '每次转让 0.1% 税率与源泉自动代扣',
          detail:
            '个人（居民与非居民）按每次转让金额缴纳 0.1% 个人所得税；境外机构按每次转让收入缴纳 0.1% 企业所得税，由持牌交易所负责代扣、申报与解缴。',
          citation: '第 32/2026/TT-BTC 号与第 41/2026/TT-BTC 号通告',
        },
        {
          heading: '境内企业缴纳 20% 企业所得税与资产负债表隔离',
          detail:
            '在越南设立的企业按应税净所得（卖出价减买入成本及合法费用）缴纳 20% 企业所得税。会计处理上，客户托管加密资产严禁确认为交易所资产。',
          citation: '第 32/2026/TT-BTC 号与第 15/2026/TT-BTC 号通告',
        },
      ],
      gapsAndRisks: [
        '对高频短线个人交易者或亏损交易而言，按每次卖出金额征收 0.1% 意味着无论全年净盈亏均须缴税。',
        '对于质押收益（staking rewards）、空投（airdrop）、挖矿（mining）或链上流动性提供（LP）等特殊链上收入，尚待更细化的税务指引。',
      ],
      recommendations: [
        '个人投资者应在策略利润空间中提前计入每次卖出 0.1% 的税负成本（尤其是高频剥头皮与网格交易）。',
        '投资加密资产的越南企业须建立明细成本辅助账簿并留存交易凭证，确保 20% 企业所得税汇算清缴时合规扣除。',
      ],
    },
    'sanctions-criminal-boundary': {
      badge: '专题 04 • 风险与罚则',
      title: '第 284/2026/NĐ-CP 号议定与《刑法》红线',
      subtitle: '系统梳理 30–200 百万越南盾行政罚款档位及触发刑事追责的高危行为。',
      legalBasis: [
        '第 284/2026/NĐ-CP 号议定（2026/09/01 起生效）',
        '2015 年《刑法》（2017 年修订，第 206、290、324 条）',
        '第 52/2024/NĐ-CP 号议定',
      ],
      executiveSummary:
        '自 2026 年 09 月 01 日起，在财政部持牌机构之外交易加密资产不再是“无人处罚的灰色地带”，个人面临 30–100 百万越南盾罚款，组织最高面临 200 百万越南盾罚款。',
      keyFindings: [
        {
          heading: '在无牌平台交易罚款 30–50 百万越南盾',
          detail:
            '越南境内投资者未通过财政部持牌服务机构进行加密资产交易的，处以 30 至 50 百万越南盾行政罚款。',
          citation: '第 284/2026/NĐ-CP 号议定',
        },
        {
          heading: '交易仅限境外投资者产品罚款 70–100 百万越南盾',
          detail:
            '境内投资者买卖仅获准面向境外投资者私募/发行的加密资产产品的，适用更重罚档（70–100 百万越南盾）。',
          citation: '第 284/2026/NĐ-CP 号议定',
        },
        {
          heading: '追究刑事责任的红线',
          detail:
            '设立虚假加密项目诈骗侵占财产（《刑法》第 290 条）、将加密货币作为非法支付工具达到入罪标准（第 206 条）或利用加密货币洗钱（第 324 条），将直接追究刑事责任而非仅作行政处罚。',
          citation: '《刑法》第 206、290、324 条',
        },
      ],
      gapsAndRisks: [
        '在 2026–2027 年持牌交易所数量有限的过渡期内，使用自托管钱包（self-custody）或境外平台的投资者应密切关注财政部发布的过渡指引。',
        'KOL 与意见领袖宣传未获批准的代币发行项目或无牌交易所面临极高合规风险。',
      ],
      recommendations: [
        '切勿在越南境内参与未经许可代币发行项目的中介、推广或路演募资活动。',
        '坚决避免与来源不明的银行账户进行 P2P 交易，防止无意卷入诈骗或洗钱团伙（《刑法》第 324 条）。',
      ],
    },
    'aml-kyc-fatf': {
      badge: '专题 05 • 反洗钱与 FATF',
      title: '反洗钱（AML/KYC）、15 项可疑特征与 FATF 履约承诺',
      subtitle: '越南如何封堵虚拟资产洗钱漏洞以全面满足 FATF 第 15 号建议。',
      legalBasis: [
        '《反洗钱法》14/2022/QH15 及修订法 23/2026/QH16',
        '第 19/2023/NĐ-CP 号《反洗钱法》实施细则议定',
        '财政部—公安部—国家银行跨部门协调规制（2026/12/30）',
      ],
      executiveSummary:
        '越南 2025–2027 年整个数字资产法律架构紧扣一项核心战略目标：全面对接 FATF 反洗钱标准，将 VASP 确立为法定报告主体，并打通银行与区块链之间的闭环资金监测。',
      keyFindings: [
        {
          heading: 'VASP 成为法定强制报告主体',
          detail:
            '加密资产服务提供商承担与银行同等的合规义务：客户尽职调查（KYC/CDD）、识别实际受益人（UBO）、依法留存档案以及报送大额与可疑交易报告。',
          citation: '《反洗钱法》与第 19/2023/NĐ-CP 号议定',
        },
        {
          heading: '15 项加密资产专属可疑交易特征',
          detail:
            '修订后的《反洗钱法》纳入 15 项专属识别特征，包括拆单规避报告限额、无合理经济目的经多个钱包快速流转、使用混币器（mixer）或与受制裁地址交互。',
          citation: '《反洗钱法》修订法（23/2026/QH16）',
        },
        {
          heading: '三部委联动监测',
          detail:
            '2026 年 12 月 30 日签署的跨部门协调规制打通了财政部、公安部与越南国家银行的监测信息，能够及早识别经由银行—加密交易所通道流转的洗钱资金。',
          citation: '2026/12/30 跨部门协调规制',
        },
      ],
      gapsAndRisks: [
        '链上监测技术（KYT/旅行规则）与专职 AML 合规团队建设对新设机构构成高昂合规成本。',
        '若个人投资者的历史链上记录曾与高风险地址交互，可能面临账户冻结或资金来源说明核查。',
      ],
      recommendations: [
        '投资者应保持透明清晰的交易记录，仅使用本人实名银行账户出入金，切勿接触混币器（mixers）或来源不明钱包。',
        'VASP 企业必须在核心交易系统中内嵌自动化 KYT（了解你的交易）实时筛查引擎。',
      ],
    },
    'ifc-and-sandboxes': {
      badge: '专题 06 • 制度与沙盒',
      title: '三大试验空间全景划分：国际金融中心、数字技术沙盒与银行业沙盒',
      subtitle: '厘清第 222/2025/QH15 号决议、第 353/2025/NĐ-CP 号议定与第 94/2025/NĐ-CP 号议定的管辖权边界。',
      legalBasis: [
        '第 222/2025/QH15 号决议（胡志明市与岘港国际金融中心）',
        '第 353/2025/NĐ-CP 号议定（数字技术沙盒）',
        '第 94/2025/NĐ-CP 号议定（银行业沙盒）',
      ],
      executiveSummary:
        '越南当前并行运作三套适用范围、准入对象与主管部门各不相同的试验机制。准确把握管辖权版图可帮助 Fintech、Web3 企业与投资者避免走错申报通道。',
      keyFindings: [
        {
          heading: '国际金融中心（第 222/2025/QH15 号决议）',
          detail:
            '自 2025 年 09 月 01 日起在胡志明市与岘港推进；面向国际金融机构、Fintech 及数字/加密资产开辟专属制度空间，但强制要求绝对遵守越南反洗钱法。',
          citation: '第 222/2025/QH15 号决议',
        },
        {
          heading: '数字技术沙盒（第 353/2025/NĐ-CP 号议定）',
          detail:
            '细化第 71/2025/QH15 号《数字技术产业法》；适用于新型数字技术应用产品与服务（区块链基础设施、AI、数字身份/数据），并与技术标准及集中式数字技术区政策衔接。',
          citation: '第 353/2025/NĐ-CP 号议定',
        },
        {
          heading: '银行业沙盒（第 94/2025/NĐ-CP 号议定）——不面向加密业务',
          detail:
            '自 2025 年 07 月 01 日起由越南国家银行管理，仅覆盖信用评分、Open API 与 P2P 借贷 3 类方案。加密资产不在本议定调整范围内。',
          citation: '第 94/2025/NĐ-CP 号议定',
        },
      ],
      gapsAndRisks: [
        '混合型业务模式（如挂钩信贷或不动产的实体资产代币化 RWA）可能同时触及财政部、国家银行与 IFC 管理机构的交叉管辖。',
      ],
      recommendations: [
        '企业在申报前应建立产品分类矩阵：加密交易所/发币 → 财政部（第 05 号决议）；数字技术基础设施/应用 → 科技部（第 353 号议定）；P2P/Open API/信用评分 → 国家银行（第 94 号议定）；跨境金融创新 → 胡志明市/岘港 IFC（第 222 号决议）。',
      ],
    },
  },
};

const LEGAL_TIMELINE_I18N: Record<NonViLang, LegalTimelineTranslation[]> = {
  en: [
    {
      title: '"Gray Zone" Era & Civil–AML Foundation',
      docCode: 'Civil Code 2015 • AML Law 14/2022 • Decree 19/2023',
      significance:
        'Crypto-assets lacked a statutory definition and were not recognized as means of payment. AML Law 2022 and Decree 19/2023 laid the foundation for money-laundering risk assessments under the FATF roadmap.',
    },
    {
      title: 'Tightening Non-Cash Payment Regulations',
      docCode: 'Decree 52/2024/NĐ-CP',
      significance:
        'Replaced Decree 101/2012, standardized VND-pegged "electronic money," and reaffirmed that cryptocurrencies/crypto-assets are not lawful means of payment.',
    },
    {
      title: 'Legislative Breakthrough: Digital Tech Industry Law & IFC Resolution Passed',
      docCode: 'Law 71/2025/QH15 • Resolution 222/2025/QH15 • Decree 94/2025',
      significance:
        'The National Assembly codified "Digital Assets" for the first time (Articles 46–47) and approved the HCMC & Da Nang International Financial Center; the Government ringfenced the Banking Sandbox under Decree 94/2025.',
    },
    {
      title: 'Launch of the 5-Year Crypto-Asset Market Pilot',
      docCode: 'Resolution 05/2025/NQ-CP',
      significance:
        'The Government opened a controlled crypto-asset exchange pilot with a 10,000 billion VND minimum charter capital requirement and multi-signature cold wallet custody standards.',
    },
    {
      title: 'Law on Digital Technology Industry Enters into Force',
      docCode: 'Law 71/2025/QH15 • Decree 353/2025 • Decree 354/2025',
      significance:
        'Digital assets formally became lawful property under the Civil Code nationwide alongside implementing decrees on digital tech sandboxes and concentrated tech zones.',
    },
    {
      title: 'Issuance of Crypto-Asset Accounting & Tax Circulars',
      docCode: 'Circular 15/2026/TT-BTC • Circular 32/2026/TT-BTC • Circular 41/2026/TT-BTC',
      significance:
        'The Ministry of Finance finalized segregated custody accounting and the tax regime (VAT-exempt, 0.1% PIT per transfer, 20% CIT for domestic enterprises, automatic exchange withholding).',
    },
    {
      title: 'Administrative Sanctions Regime Enters into Force',
      docCode: 'Decree 284/2026/NĐ-CP',
      significance:
        'Enforces fines of 30–100 million VND for individuals and up to 200 million VND for organizations trading outside licensed exchanges or conducting unlawful token offerings.',
    },
    {
      title: 'First Exchange Licensed (SCEX) & Transition to Live Operations',
      docCode: 'SCEX License • MOF – MPS – SBV Inter-Agency Regulation',
      significance:
        'The SSC granted the first license to Sacom Crypto-Asset Exchange JSC (SCEX) and the three agencies signed the Inter-Agency Coordination Regulation, ushering in live market operations from early 2027.',
    },
  ],
  zh: [
    {
      title: '“灰色地带”时期与民法—反洗钱基础',
      docCode: '2015 年民法典 • 反洗钱法 14/2022 • 第 19/2023 号议定',
      significance:
        '加密资产尚无法定定义，不被承认为支付工具。2022 年《反洗钱法》与第 19/2023 号议定按 FATF 路线图奠定了洗钱风险评估基础。',
    },
    {
      title: '收紧非现金支付监管',
      docCode: '第 52/2024/NĐ-CP 号议定',
      significance:
        '替代第 101/2012 号议定，规范锚定越南盾的“电子货币”概念，并重申加密货币/加密资产不是合法支付手段。',
    },
    {
      title: '立法转折点：通过《数字技术产业法》与 IFC 决议',
      docCode: '第 71/2025/QH15 号法律 • 第 222/2025/QH15 号决议 • 第 94/2025 号议定',
      significance:
        '国会首次将“数字资产”写入法律（第 46–47 条）并批准设立胡志明市与岘港国际金融中心；政府通过第 94/2025 号议定明确剥离银行业沙盒边界。',
    },
    {
      title: '启动加密资产市场 5 年试点',
      docCode: '第 05/2025/NQ-CP 号决议',
      significance:
        '政府正式开启可控加密资产交易试点，设定 10,000 十亿越南盾最低注册资本门槛与多重签名冷钱包托管标准。',
    },
    {
      title: '《数字技术产业法》正式生效',
      docCode: '第 71/2025/QH15 号法律 • 第 353/2025 号议定 • 第 354/2025 号议定',
      significance:
        '数字资产在全国范围内正式成为《民法典》项下合法财产，并同步施行数字技术沙盒与集中式数字技术区配套议定。',
    },
    {
      title: '颁布加密资产会计与税收系列通告',
      docCode: '第 15/2026/TT-BTC • 第 32/2026/TT-BTC • 第 41/2026/TT-BTC 号通告',
      significance:
        '财政部完善托管隔离会计准则与税收机制（免征增值税、个人每次 0.1%、境内企业 20% 企业所得税、交易所源泉代扣）。',
    },
    {
      title: '专门行政处罚法规正式生效',
      docCode: '第 284/2026/NĐ-CP 号议定',
      significance:
        '对在无牌平台交易或非法发行代币的行为实施个人 30–100 百万越南盾、组织最高 200 百万越南盾的行政罚款。',
    },
    {
      title: '颁发首张交易所牌照（SCEX）并迈入实盘运行',
      docCode: 'SCEX 牌照 • 财政部—公安部—国家银行跨部门协调规制',
      significance:
        '国家证券委员会向 Sacom 加密资产交易所（SCEX）颁发首张牌照，三部委签署跨部门协调规制，自 2027 年初全面开启市场实盘运行阶段。',
    },
  ],
};

const COMPLIANCE_PROFILES_I18N: Record<NonViLang, Record<ComplianceProfile['id'], ComplianceProfileTranslation>> = {
  en: {
    retail_vn: {
      label: 'Vietnamese Retail Investors',
      subtitle: 'Individuals residing in Vietnam who own or trade crypto-assets',
      allowed: [
        'Lawfully own digital assets as property under the Civil Code effective 01/01/2026.',
        'Buy, sell, and transfer crypto-assets through service providers licensed by the Ministry of Finance (such as SCEX and other approved pilot exchanges).',
        'Enjoy VAT exemption on crypto-asset transfer transactions.',
      ],
      prohibitedOrRestricted: [
        'MUST NOT use crypto-assets as a means of payment for goods or services in Vietnam.',
        'MUST NOT trade via platforms not licensed by the Ministry of Finance (30–50 million VND fine).',
        'MUST NOT trade products offered exclusively to foreign investors (70–100 million VND fine).',
      ],
      taxObligation:
        '0.1% PIT on transfer value per transaction (withheld and remitted by licensed exchanges); exempt from VAT.',
      keyPenalties:
        '30 – 100 million VND (Decree 284/2026/NĐ-CP); criminal prosecution for fraud, money laundering, or unlawful payment instrument violations meeting criminal thresholds.',
      legalRefs: ['Law 71/2025/QH15', 'Circular 32/2026/TT-BTC', 'Circular 41/2026/TT-BTC', 'Decree 284/2026/NĐ-CP', 'Decree 52/2024/NĐ-CP'],
    },
    enterprise_vn: {
      label: 'Vietnamese Enterprises / Organizations',
      subtitle: 'Legal entities incorporated under Vietnamese law investing in or holding crypto-assets',
      allowed: [
        'Invest in and trade crypto-assets via licensed exchanges during the pilot period.',
        'Account for crypto-assets on corporate books under Circular 15/2026/TT-BTC and Circular 99/2025/TT-BTC.',
        'Deduct acquisition cost basis and legitimate related expenses when calculating CIT taxable income.',
      ],
      prohibitedOrRestricted: [
        'MUST NOT accept payment for goods or services in crypto/stablecoins.',
        'MUST NOT misstate accounting records or conceal CIT obligations (Circular 15 does not override tax law).',
        'Must not raise capital or issue tokens to the public without meeting pilot eligibility requirements.',
      ],
      taxObligation:
        'Standard 20% CIT on taxable net income (Selling Price − Purchase Cost − Legitimate Expenses); transfers are VAT-exempt.',
      keyPenalties:
        'Administrative fines up to 200 million VND under Decree 284/2026/NĐ-CP, plus tax and accounting penalties for misreporting.',
      legalRefs: ['Circular 15/2026/TT-BTC', 'Circular 32/2026/TT-BTC', 'Circular 99/2025/TT-BTC', 'Decree 284/2026/NĐ-CP'],
    },
    vasp_issuer: {
      label: 'Exchanges, Custodians & Issuers (VASPs)',
      subtitle: 'Entities organizing trading markets, providing custody services, or issuing crypto-assets',
      allowed: [
        'Operate trading markets, custody services, and issuance platforms upon receiving MOF/SSC licensing.',
        'Recognize service fee revenue under Circular 15/2026/TT-BTC.',
        'Participate in specialized regimes at the International Financial Center (HCMC, Da Nang) upon meeting membership criteria.',
      ],
      prohibitedOrRestricted: [
        'Must maintain minimum paid-in charter capital of 10,000 billion VND and pass Ministry of Public Security Level 4 information security appraisal.',
        'STRICTLY PROHIBITED from commingling client custody assets/cash with corporate assets; must use multi-signature cold wallets.',
        'Mandatory compliance with KYC/AML, 15 suspicious transaction indicators, and investor tax withholding.',
      ],
      taxObligation:
        '20% CIT on service income; ancillary fee-based services subject to standard VAT; mandatory tax withholding and remittance for investors (Circular 41/2026/TT-BTC).',
      keyPenalties:
        'Fines up to 200 million VND, suspension or revocation of pilot license under Decree 284/2026/NĐ-CP; AML sanctions and criminal liability if misappropriation or money laundering occurs.',
      legalRefs: ['Resolution 05/2025/NQ-CP', 'Circular 15/2026/TT-BTC', 'Circular 41/2026/TT-BTC', 'Decree 284/2026/NĐ-CP', 'AML Law', 'Reg. 30/12/2026'],
    },
    foreign_investor: {
      label: 'Foreign Investors & Organizations',
      subtitle: 'Non-resident individuals and funds/entities incorporated outside Vietnam',
      allowed: [
        'Trade crypto-assets through licensed service providers in Vietnam.',
        'Access crypto-asset offerings and issuances designated for foreign investors within the pilot framework and International Financial Center.',
        'Benefit from a flat, transparent 0.1% tax rate on transfer revenue per transaction with streamlined settlement.',
      ],
      prohibitedOrRestricted: [
        'Must fully comply with Vietnam’s foreign exchange controls, KYC identity verification, and AML regulations.',
        'Must not conduct underground transactions outside licensed service providers.',
      ],
      taxObligation:
        'Foreign organizations: 0.1% CIT on transfer revenue per transaction. Non-resident individuals: 0.1% PIT on transfer value per transaction. Exempt from VAT.',
      keyPenalties:
        'Sanctions under Decree 284/2026/NĐ-CP alongside foreign exchange management and anti-money laundering penalties.',
      legalRefs: ['Circular 32/2026/TT-BTC', 'Circular 41/2026/TT-BTC', 'Resolution 05/2025/NQ-CP', 'Resolution 222/2025/QH15'],
    },
  },
  zh: {
    retail_vn: {
      label: '越南个人投资者',
      subtitle: '在越南居住并持有、买卖加密资产的个人',
      allowed: [
        '自 2026 年 01 月 01 日起依法作为《民法典》项下财产合法拥有数字资产。',
        '通过财政部持牌服务机构（如 SCEX 及后续获批试点交易所）买卖、转让加密资产。',
        '加密资产转让交易享受免征增值税待遇。',
      ],
      prohibitedOrRestricted: [
        '严禁在越南境内将加密资产用作商品或服务的支付工具。',
        '严禁通过未获财政部发牌的机构进行交易（罚款 30–50 百万越南盾）。',
        '严禁交易仅面向境外投资者私募发行的产品（罚款 70–100 百万越南盾）。',
      ],
      taxObligation:
        '按每次交易转让金额缴纳 0.1% 个人所得税（由持牌交易所代扣代缴）；免征增值税。',
      keyPenalties:
        '罚款 30–100 百万越南盾（第 284/2026/NĐ-CP 号议定）；若涉及诈骗、洗钱或非法支付达到刑事门槛则追究刑事责任。',
      legalRefs: ['法律 71/2025/QH15', '通告 32/2026/TT-BTC', '通告 41/2026/TT-BTC', '议定 284/2026/NĐ-CP', '议定 52/2024/NĐ-CP'],
    },
    enterprise_vn: {
      label: '越南境内企业 / 组织',
      subtitle: '依越南法律设立并投资或持有加密资产的法人机构',
      allowed: [
        '在试点期间通过持牌交易所投资与交易加密资产。',
        '依据第 15/2026/TT-BTC 号与第 99/2025/TT-BTC 号通告进行企业会计入账核算。',
        '核算企业所得税应税所得时允许扣除购入成本及合法相关费用。',
      ],
      prohibitedOrRestricted: [
        '严禁接受以加密货币/稳定币支付商品或服务款项。',
        '严禁虚假记账或隐瞒企业所得税义务（第 15 号通告不替代税法规定）。',
        '未满足试点条件前不得擅自向公众募资或发行代币。',
      ],
      taxObligation:
        '按应税净所得（卖出价 − 买入成本 − 合法费用）适用 20% 标准企业所得税；转让环节免征增值税。',
      keyPenalties:
        '依据第 284/2026/NĐ-CP 号议定最高罚款 200 百万越南盾；如申报不实还将叠加税务与会计行政处罚。',
      legalRefs: ['通告 15/2026/TT-BTC', '通告 32/2026/TT-BTC', '通告 99/2025/TT-BTC', '议定 284/2026/NĐ-CP'],
    },
    vasp_issuer: {
      label: '交易所、托管机构与发行方（VASP）',
      subtitle: '组织交易市场、提供托管服务或发行加密资产的持牌机构',
      allowed: [
        '获财政部/国家证券委员会发牌后，开展交易市场运营、资产托管及发行平台服务。',
        '依据第 15/2026/TT-BTC 号通告确认服务费收入。',
        '满足成员准入条件时可参与胡志明市与岘港国际金融中心特殊机制。',
      ],
      prohibitedOrRestricted: [
        '必须满足最低实缴注册资本 10,000 十亿越南盾并通过公安部第 4 级信息安全评审。',
        '绝对禁止将客户托管资产/资金与机构自有资产混同；必须采用多重签名冷钱包。',
        '强制履行 KYC/AML、15 项可疑交易监测及投资者税款代扣代缴义务。',
      ],
      taxObligation:
        '服务收入缴纳 20% 企业所得税；收费辅助服务按常规缴纳增值税；履行投资者税款代扣代缴义务（第 41/2026/TT-BTC 号通告）。',
      keyPenalties:
        '依据第 284/2026/NĐ-CP 号议定最高罚款 200 百万越南盾、停业或吊销试点牌照；若发生挪用/洗钱将承担反洗钱罚则及刑事责任。',
      legalRefs: ['决议 05/2025/NQ-CP', '通告 15/2026/TT-BTC', '通告 41/2026/TT-BTC', '议定 284/2026/NĐ-CP', '反洗钱法', '规制 30/12/2026'],
    },
    foreign_investor: {
      label: '境外投资者与机构',
      subtitle: '非居民个人及非依越南法律设立的境外基金/组织',
      allowed: [
        '通过越南境内持牌服务机构参与加密资产交易。',
        '在试点框架与国际金融中心内认购面向境外投资者的加密资产发行项目。',
        '适用清晰简明的每次转让收入 0.1% 固定税率，便于合规结算。',
      ],
      prohibitedOrRestricted: [
        '必须全面遵守越南外汇管制、身份核验（KYC）及反洗钱法律规定。',
        '严禁在持牌服务机构体系之外进行地下场外交易。',
      ],
      taxObligation:
        '境外机构：按每次转让收入缴纳 0.1% 企业所得税。非居民个人：按每次转让金额缴纳 0.1% 个人所得税。免征增值税。',
      keyPenalties:
        '适用第 284/2026/NĐ-CP 号议定罚则以及外汇管理与反洗钱相关处罚。',
      legalRefs: ['通告 32/2026/TT-BTC', '通告 41/2026/TT-BTC', '决议 05/2025/NQ-CP', '决议 222/2025/QH15'],
    },
  },
};

const LEGAL_FAQS_I18N: Record<NonViLang, Record<string, LegalFaqTranslation>> = {
  en: {
    'faq-is-crypto-legal': {
      question: 'From 2026–2027, is owning Bitcoin and crypto-assets legal in Vietnam?',
      answer:
        'Yes. Under Articles 46–47 of the Law on Digital Technology Industry No. 71/2025/QH15 (effective 01/01/2026), digital assets and crypto-assets are formally recognized as property under the Civil Code. However, trading must be conducted through MOF-licensed pilot service providers and crypto-assets MUST NOT be used as a means of payment for goods or services.',
      citations: ['Law 71/2025/QH15 (Articles 46–47)', 'Resolution 05/2025/NQ-CP', 'Decree 52/2024/NĐ-CP'],
    },
    'faq-tax-rate': {
      question: 'How much tax do individual investors pay when selling crypto-assets, and how is it collected?',
      answer:
        'Under Circular 32/2026/TT-BTC, crypto-asset transfers are VAT-exempt. Individuals (both resident and non-resident) pay 0.1% PIT on the transfer value of each transaction—identical to securities transfers. Under Circular 41/2026/TT-BTC, licensed exchanges automatically withhold, declare, and remit the tax upon each transaction.',
      citations: ['Circular 32/2026/TT-BTC', 'Circular 41/2026/TT-BTC'],
    },
    'faq-offshore-exchange': {
      question: 'Is trading on offshore exchanges not licensed by the Ministry of Finance subject to penalties?',
      answer:
        'Yes, it carries direct administrative sanction risk. Under Decree 284/2026/NĐ-CP (effective 01/09/2026), domestic investors trading crypto-assets outside MOF-licensed service providers face fines ranging from 30,000,000 VND to 50,000,000 VND.',
      citations: ['Decree 284/2026/NĐ-CP'],
    },
    'faq-enterprise-tax': {
      question: 'Do Vietnamese enterprises investing in crypto-assets pay 0.1% or 20% tax?',
      answer:
        'Enterprises incorporated under Vietnamese law pay the standard 20% CIT on taxable net income (selling price minus purchase cost and legitimate related expenses)—NOT the 0.1% turnover rate applied to foreign organizations. They must also account for holdings under Circular 15/2026/TT-BTC and Circular 99/2025/TT-BTC.',
      citations: ['Circular 32/2026/TT-BTC', 'Circular 15/2026/TT-BTC'],
    },
    'faq-bank-sandbox': {
      question: 'Can crypto wallet or token issuance projects apply to the Banking Sandbox under Decree 94/2025/NĐ-CP?',
      answer:
        'No. Decree 94/2025/NĐ-CP on the Banking Sector Sandbox applies strictly to 3 Fintech solutions: Credit Scoring, Open API, and Peer-to-Peer (P2P) Lending. Crypto-asset models are governed separately by Resolution 05/2025/NQ-CP (Ministry of Finance) or the International Financial Center regime (Resolution 222/2025/QH15).',
      citations: ['Decree 94/2025/NĐ-CP', 'Resolution 05/2025/NQ-CP', 'Resolution 222/2025/QH15'],
    },
    'faq-payment-ban': {
      question: 'May shops or businesses accept USDT or Bitcoin as payment?',
      answer:
        'Strictly no. Even though crypto-assets are recognized as civil property, Decree 52/2024/NĐ-CP explicitly stipulates that crypto-assets are not lawful means of payment in Vietnam. Accepting crypto for goods or services violates payment laws and risks administrative penalties or criminal prosecution under Article 206 of the Penal Code.',
      citations: ['Decree 52/2024/NĐ-CP', 'Article 206 of the Penal Code'],
    },
  },
  zh: {
    'faq-is-crypto-legal': {
      question: '2026–2027 年起，在越南持有比特币及加密资产是否合法？',
      answer:
        '合法。依据 2026 年 01 月 01 日生效的第 71/2025/QH15 号《数字技术产业法》第 46–47 条，数字资产与加密资产已正式获承认为《民法典》项下的财产。但交易必须通过财政部持牌试点机构进行，且严禁作为商品或服务的支付工具使用。',
      citations: ['法律 71/2025/QH15（第 46–47 条）', '决议 05/2025/NQ-CP', '议定 52/2024/NĐ-CP'],
    },
    'faq-tax-rate': {
      question: '个人投资者卖出加密资产需缴纳多少税款？如何缴纳？',
      answer:
        '依据第 32/2026/TT-BTC 号通告，加密资产转让免征增值税。个人（含居民与非居民）按每次交易转让金额缴纳 0.1% 个人所得税，与证券转让税率一致。依据第 41/2026/TT-BTC 号通告，持牌交易所将在每笔成交时自动代扣、申报并上缴税款。',
      citations: ['第 32/2026/TT-BTC 号通告', '第 41/2026/TT-BTC 号通告'],
    },
    'faq-offshore-exchange': {
      question: '在未获财政部发牌的境外交易所交易会被罚款吗？',
      answer:
        '存在直接行政处罚风险。依据 2026 年 09 月 01 日生效的第 284/2026/NĐ-CP 号议定，越南境内投资者未通过财政部持牌服务机构交易加密资产的，可被处以 30,000,000 越南盾至 50,000,000 越南盾罚款。',
      citations: ['第 284/2026/NĐ-CP 号议定'],
    },
    'faq-enterprise-tax': {
      question: '越南境内企业投资加密资产是按 0.1% 还是 20% 缴税？',
      answer:
        '依越南法律设立的企业按应税净所得（卖出价减去买入成本及合规费用）缴纳 20% 标准企业所得税，不适用境外机构的 0.1% 交易额税率。同时企业须依据第 15/2026/TT-BTC 号与第 99/2025/TT-BTC 号通告进行会计核算。',
      citations: ['第 32/2026/TT-BTC 号通告', '第 15/2026/TT-BTC 号通告'],
    },
    'faq-bank-sandbox': {
      question: '加密钱包或代币发行项目能否依据第 94/2025/NĐ-CP 号议定申请银行业沙盒？',
      answer:
        '不能。第 94/2025/NĐ-CP 号银行业可控试验机制（沙盒）议定仅适用于信用评分、Open API 与点对点借贷（P2P Lending）3 类金融科技业务。加密资产模式须走第 05/2025/NQ-CP 号决议（财政部）或国际金融中心（第 222/2025/QH15 号决议）渠道。',
      citations: ['第 94/2025/NĐ-CP 号议定', '第 05/2025/NQ-CP 号决议', '第 222/2025/QH15 号决议'],
    },
    'faq-payment-ban': {
      question: '门店或企业可以接受 USDT 或比特币付款吗？',
      answer:
        '绝对禁止。尽管加密资产已获承认为民事财产，但第 52/2024/NĐ-CP 号议定仍明确规定加密资产不是越南境内的合法支付手段。使用加密货币支付商品或服务违反支付法规，面临行政罚款甚至依据《刑法》第 206 条追究刑事责任。',
      citations: ['第 52/2024/NĐ-CP 号议定', '《刑法》第 206 条'],
    },
  },
};

export function getLegalLevelMeta(
  lang: SupportedLanguage
): Record<LegalDocLevel, { label: string; color: string }> {
  if (lang === 'vi') return LEGAL_LEVEL_META;
  const labels = LEVEL_META_I18N[lang];
  return {
    law: { ...LEGAL_LEVEL_META.law, label: labels.law },
    na_resolution: { ...LEGAL_LEVEL_META.na_resolution, label: labels.na_resolution },
    gov_resolution: { ...LEGAL_LEVEL_META.gov_resolution, label: labels.gov_resolution },
    decree: { ...LEGAL_LEVEL_META.decree, label: labels.decree },
    circular: { ...LEGAL_LEVEL_META.circular, label: labels.circular },
    inter_agency: { ...LEGAL_LEVEL_META.inter_agency, label: labels.inter_agency },
  };
}

export function getLegalTopicMeta(
  lang: SupportedLanguage
): Record<LegalTopicTag, { label: string; color: string }> {
  if (lang === 'vi') return LEGAL_TOPIC_META;
  const labels = TOPIC_META_I18N[lang];
  return {
    definition: { ...LEGAL_TOPIC_META.definition, label: labels.definition },
    exchange_pilot: { ...LEGAL_TOPIC_META.exchange_pilot, label: labels.exchange_pilot },
    tax_accounting: { ...LEGAL_TOPIC_META.tax_accounting, label: labels.tax_accounting },
    sanctions: { ...LEGAL_TOPIC_META.sanctions, label: labels.sanctions },
    aml_kyc: { ...LEGAL_TOPIC_META.aml_kyc, label: labels.aml_kyc },
    payment_banking: { ...LEGAL_TOPIC_META.payment_banking, label: labels.payment_banking },
    ifc_sandbox: { ...LEGAL_TOPIC_META.ifc_sandbox, label: labels.ifc_sandbox },
  };
}

export function getLegalDocuments(lang: SupportedLanguage): LegalDocument[] {
  if (lang === 'vi') return LEGAL_DOCUMENTS;
  const dict = lang === 'en' ? LEGAL_DOCUMENTS_EN : LEGAL_DOCUMENTS_ZH;
  return LEGAL_DOCUMENTS.map((doc) => {
    const tr = dict[doc.id];
    if (!tr) return doc;
    return {
      ...doc,
      ...tr,
      formsLabel: tr.formsLabel ?? doc.formsLabel,
    };
  });
}

export function getLegalAnalysisThemes(lang: SupportedLanguage): LegalAnalysisTheme[] {
  if (lang === 'vi') return LEGAL_ANALYSIS_THEMES;
  const dict = LEGAL_ANALYSIS_THEMES_I18N[lang];
  return LEGAL_ANALYSIS_THEMES.map((theme) => {
    const tr = dict[theme.id];
    if (!tr) return theme;
    return {
      ...theme,
      ...tr,
    };
  });
}

export function getLegalTimeline(lang: SupportedLanguage): LegalTimelineMilestone[] {
  if (lang === 'vi') return LEGAL_TIMELINE;
  const list = LEGAL_TIMELINE_I18N[lang];
  return LEGAL_TIMELINE.map((item, index) => {
    const tr = list[index];
    if (!tr) return item;
    return {
      ...item,
      ...tr,
    };
  });
}

export function getComplianceProfiles(lang: SupportedLanguage): ComplianceProfile[] {
  if (lang === 'vi') return COMPLIANCE_PROFILES;
  const dict = COMPLIANCE_PROFILES_I18N[lang];
  return COMPLIANCE_PROFILES.map((profile) => {
    const tr = dict[profile.id];
    if (!tr) return profile;
    return {
      ...profile,
      ...tr,
    };
  });
}

export function getLegalFaqs(lang: SupportedLanguage): LegalFaqItem[] {
  if (lang === 'vi') return LEGAL_FAQS;
  const dict = LEGAL_FAQS_I18N[lang];
  return LEGAL_FAQS.map((faq) => {
    const tr = dict[faq.id];
    if (!tr) return faq;
    return {
      ...faq,
      ...tr,
    };
  });
}
