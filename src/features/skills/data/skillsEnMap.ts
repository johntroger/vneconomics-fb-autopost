import type { AISkillItem } from '../aiSkillsData.ts';

export const AI_SKILLS_EN_MAP: Record<string, Partial<AISkillItem>> = {
  'nhan-xet-khoa-luan-ung-dung': {
    title: 'Applied Enterprise Thesis Reviewer (Gemini Skill)',
    shortDesc:
      'Rulebook and prompt pack for reviewing applied undergraduate enterprise internship theses (Theory - Practice - Solutions).',
    summary:
      'Structured reviewer skill designed for academic advisors and grading panels evaluating applied enterprise graduation theses.',
    tldrAnswer:
      'Applied Enterprise Thesis Reviewer by VNEconomics audits the coherence between corporate diagnosis and proposed business solutions, classifying issues by severity (Critical, Moderate, Minor) with actionable edits in minutes.',
    primaryTag: 'Applied Thesis',
    tags: ['Thesis', 'Internship', 'Faculty', 'Gemini'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'Vietnamese Academic / Bilingual',
    adviceStudent:
      'Run this skill on your empirical findings and recommendations chapters before advisor submission to catch vague solutions early.',
    benefitNote:
      'Unlock the official .zip bundle with 10 VNE Points (earned free via daily reset and practice, $0 real money).',
    useCases: [
      'Audit alignment between company diagnosis and proposed business solutions.',
      'Score severity of formatting, data, and citation issues.',
      'Generate a concrete revision table for students.',
    ],
    pros: [
      'Calibrated for undergraduate standards rather than over-demanding Q1 rules.',
      'Separates structural, financial data, and tone issues clearly.',
    ],
    limits: ['Requires full text from the empirical situation and solution chapters.'],
    steps: [
      'Unlock the package using 10 VNE Points and download the .zip.',
      'Extract SKILL.md or configure Gemini Gem instructions.',
      'Attach the Word/PDF thesis draft.',
      'Run the review prompt to generate a prioritized fix table.',
    ],
    faqs: [
      {
        q: 'Which academic majors benefit most from Applied Enterprise Thesis Reviewer?',
        a: 'It is tailored for Economics, Business Administration, Marketing, Finance, Accounting, and E-Commerce students writing applied enterprise theses.',
      },
      {
        q: 'Can I run this bundle in Gemini or ChatGPT?',
        a: 'Yes. The archive includes instructions compatible with Gemini Gems, Claude Projects, Antigravity, and Custom GPTs.',
      },
    ],
    samplePrompt:
      'Act as a faculty reviewer for an applied undergraduate thesis. Audit alignment between enterprise situational analysis and proposed solutions, classify issues (Critical / Moderate / Minor), and suggest actionable edits.',
  },
  'nhan-xet-khoa-luan-nghien-cuu': {
    title: 'Quantitative Research Thesis Reviewer',
    shortDesc:
      'Evaluates research models, hypotheses, measurement scales, Cronbach Alpha, EFA, regression & SEM for theses.',
    summary:
      'Specialized evaluation skill for empirical quantitative theses in Economics, Business Administration, and Marketing.',
    tldrAnswer:
      'Quantitative Research Thesis Reviewer verifies alignment from research objectives and hypotheses to SPSS/SmartPLS tables (Cronbach Alpha, EFA, VIF, regression, PLS-SEM), catching statistical misinterpretations before defense.',
    primaryTag: 'SPSS / PLS-SEM',
    tags: ['SPSS', 'SmartPLS', 'Research Model', 'Hypotheses'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'Vietnamese / English Quantitative',
    adviceStudent:
      'Run immediately after exporting SPSS/SmartPLS tables to verify beta coefficients, R-squared, and p-values match narrative text.',
    benefitNote: 'Unlock the .zip bundle with 10 VNE Points ($0 real money via Learn-to-Earn).',
    useCases: [
      'Check coherence across objectives, hypotheses, and conceptual framework.',
      'Catch misinterpretations of Cronbach Alpha, EFA, VIF, and significance.',
      'Generate mock defense committee questions.',
    ],
    pros: [
      'Follows standard 5-chapter empirical economics thesis structure.',
      'Flags numeric discrepancies between tables and prose.',
    ],
    limits: ['Does not execute raw .sav/.csv files unless exported result tables are provided.'],
    steps: [
      'Unlock with 10 VNE Points and download the .zip bundle.',
      'Load SKILL.md into your AI Agent.',
      'Provide Chapters 1-4 or result tables.',
      'Request model, hypothesis, and statistical audit.',
    ],
    faqs: [
      {
        q: 'Does it support both SPSS and SmartPLS outputs?',
        a: 'Yes. It checks Cronbach Alpha, KMO, EFA, and multiple regression (SPSS) as well as Outer Loadings, AVE, HTMT, and Bootstrapping (PLS-SEM).',
      },
    ],
    samplePrompt:
      'Audit the attached quantitative thesis: verify coherence from research gap to hypotheses and conceptual model, cross-check Cronbach Alpha / EFA / Regression numbers against interpretation, and list 5 likely defense questions.',
  },
  'q1-doctoral-dissertation': {
    title: 'Q1 Doctoral Dissertation & Reviewer Critique',
    shortDesc:
      'Develop, critique, and elevate PhD proposals and dissertations to Scopus Q1 journal standards in Business & Economics.',
    summary:
      'Senior Associate Editor & Reviewer #2 persona packaged as a downloadable .zip SKILL.md to stress-test theoretical positioning and Q1 rigor.',
    tldrAnswer:
      'Q1 Doctoral Dissertation & Reviewer Critique is a downloadable SKILL.md bundle that stress-tests doctoral proposals and manuscripts against Scopus Q1 standards, checking theoretical contribution, endogeneity controls, robustness checks, and reviewer responses.',
    primaryTag: 'Q1 Journal',
    tags: ['PhD', 'Scopus Q1', 'Reviewer #2', 'Theory'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Ideal before doctoral proposal defense or submitting manuscripts to Elsevier, Springer, or Emerald journals.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points ($0 real money).',
    useCases: [
      'Evaluate theoretical contribution and research gap novelty.',
      'Check endogeneity controls, robustness checks, and mediation/moderation.',
      'Draft structured Response to Reviewers letters.',
    ],
    pros: [
      'Applies strict Q1 peer-review standards for management and economics.',
      'Identifies causal and logic vulnerabilities before submission.',
    ],
    limits: ['Requires clear statement of research questions and empirical setting.'],
    steps: [
      'Unlock with 10 VNE Points and download q1-doctoral-dissertation.zip.',
      'Extract SKILL.md into your Claude Code / Antigravity skills folder.',
      'Attach your proposal or manuscript chapter.',
      'Receive a criterion-by-criterion Q1 critique report.',
    ],
    faqs: [
      {
        q: 'Can this skill review Q1 journal manuscripts as well as PhD proposals?',
        a: 'Yes. The evaluation criteria align with both doctoral proposal defense committees and Scopus Q1 peer-review rubrics.',
      },
    ],
  },
  'research-gap-finder': {
    title: 'Research Gap Finder & Stress-Test Q1',
    shortDesc:
      'Discovers, classifies, and stress-tests research gaps across 3 rigorous tests (So What, Jargon Overlap, Feasibility).',
    summary:
      'Downloadable SKILL.md bundle helping researchers move beyond context-only gaps to build defensible theoretical contributions and conceptual models.',
    tldrAnswer:
      'Research Gap Finder automatically surfaces and stress-tests research gaps across three rigorous gates—So What? (theoretical value), Jargon Overlap (construct redundancy), and Feasibility—proposing validated scales and academic problem statements.',
    primaryTag: 'Research Gap',
    tags: ['Gap Finder', 'Conceptual Model', 'Scopus', 'WoS'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Always run So What, Jargon Overlap, and Feasibility tests before locking in a thesis topic.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Surface 3-5 literature-grounded research gap candidates.',
      'Eliminate redundant construct overlap.',
      'Suggest validated scales and academic problem statements.',
    ],
    pros: [
      'Prevents choosing outdated or unfeasible data-collection topics.',
      'Outputs IV-Mediator-Moderator-DV conceptual maps.',
    ],
    limits: ['Pair with live Scopus/Google Scholar queries to verify latest publications.'],
    steps: [
      'Unlock and download research-gap-finder.zip.',
      'Load SKILL.md into a search-enabled agent.',
      'Evaluate candidate gaps across the 3 stress tests.',
      'Select the strongest conceptual model for your proposal.',
    ],
    faqs: [
      {
        q: 'Why does the skill reject "never studied in country X" as a standalone gap?',
        a: 'Q1 journals reject context-only gaps. The skill guides you to frame regional settings as theoretically meaningful moderators or boundary conditions.',
      },
    ],
    samplePrompt:
      'Identify Q1-grade research gaps for the topic: [INSERT TOPIC]. Stress-test each gap on (1) So What?, (2) Jargon Overlap, and (3) Feasibility; then propose a conceptual model, theoretical lens, and validated scales.',
  },
  'citation-integrity-check': {
    title: 'Citation Integrity & Anti-Hallucination Audit',
    shortDesc:
      'Audits whether every citation exists, matches author/year metadata, and genuinely supports the attached claim.',
    summary:
      'Essential verification .zip bundle to catch AI-fabricated references (hallucinations) and misattributions before review.',
    tldrAnswer:
      'Citation Integrity Audit runs a two-layer check: verifying whether every cited paper and DOI genuinely exists in scholarly indexes, and confirming that the original study actually supports the claim attributed to it.',
    primaryTag: 'Citation Audit',
    tags: ['Citation', 'DOI', 'Crossref', 'Anti-Fake'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Never submit AI-assisted writing without verifying raw DOIs and primary source claims first.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Cross-check paper titles, authors, years, and venues against Crossref/DOI.',
      'Flag claims misattributed to unrelated studies.',
      'Spot secondary citations needing primary verification.',
    ],
    pros: [
      'Eliminates rejection risks from fabricated references.',
      'Outputs per-citation status: Verified / Mismatch / Suspect.',
    ],
    limits: ['Requires web lookup tools or user-supplied abstracts/DOIs.'],
    steps: [
      'Unlock and download citation-integrity-check.zip.',
      'Paste claims with inline citations and the reference list.',
      'Inspect flagged Suspect items.',
      'Replace with DOI-verified Q1 sources.',
    ],
    faqs: [
      {
        q: 'How does it catch real citations used out of context?',
        a: 'It compares your manuscript sentence against the cited paper abstract and empirical findings, flagging mismatches even when the DOI is real.',
      },
    ],
    samplePrompt:
      'Audit the authenticity of every citation in the following text and reference list: verify whether each paper/DOI exists, whether author/year metadata matches, and whether the source truly supports the attributed claim.',
  },
  'ra-soat-trich-dan-apa': {
    title: 'APA 7 Citation & Reference Auditor',
    shortDesc:
      'Standardizes APA 7th edition formatting and verifies 100% 1-to-1 matching between in-text citations and reference lists.',
    summary:
      'Comprehensive 30KB SKILL.md pack catching punctuation errors, & vs and, et al. rules, italicized journals, and orphan citations.',
    tldrAnswer:
      'APA 7 Citation & Reference Auditor enforces strict 1-to-1 parity between in-text citations and bibliography entries, fixing APA 7th punctuation, italics, et al. thresholds, DOIs, and government report formatting.',
    primaryTag: 'APA 7th',
    tags: ['APA 7', 'Citations', 'Bibliography'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Clean up your entire APA 7 reference list in 10 minutes before exporting your final document.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Verify strict 1-to-1 parity between in-text citations and reference list.',
      'Standardize government reports and journal DOIs.',
      'Sort bibliography alphabetically for hanging-indent export.',
    ],
    pros: ['Handles both international Q1 papers and regulatory reports cleanly.'],
    limits: ['For long manuscripts (>100 pages), process chapter by chapter.'],
    steps: [
      'Unlock and download ra-soat-trich-dan-apa.zip.',
      'Copy in-text citations and bibliography.',
      'Apply the line-by-line corrections.',
      'Format hanging indents in Word.',
    ],
    faqs: [
      {
        q: 'Does it detect orphan citations missing from the reference list?',
        a: 'Yes. It outputs two separate lists for in-text citations missing from the bibliography and unused bibliography entries.',
      },
    ],
    samplePrompt:
      'Audit the following text and references for strict APA 7th compliance: (1) check 1-to-1 parity between in-text citations and reference list, (2) fix punctuation, italics, et al., and DOI formatting, (3) flag missing metadata.',
  },
  'academic-english-check': {
    title: 'Academic English Register & Tone Polisher',
    shortDesc:
      'Polishes academic English register for journal manuscripts while removing conversational tone and AI cliches.',
    summary:
      'Elevates sentences to crisp scholarly prose, eliminates buzzword fluff, and calibrates scientific hedging carefully.',
    tldrAnswer:
      'Academic English Register Polisher audits scholarly drafts to strip conversational phrasing and common AI cliches, calibrate epistemic hedging, and offer concise academic rewrites without altering empirical meaning.',
    primaryTag: 'Academic English',
    tags: ['Proofread', 'Manuscript', 'De-AI Tone', 'Q1'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Avoid asking AI to "sound fancy"; this skill enforces concise active subjects and calibrated hedging.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Polish Abstract, Introduction, and Discussion sections.',
      'Replace informal idioms with formal scholarly phrasing.',
      'Calibrate hedging (suggests, indicates instead of proves).',
    ],
    pros: ['Explains why each edit improves academic precision.'],
    limits: ['Focuses on language and register, not empirical design.'],
    steps: [
      'Unlock and download academic-english-check.zip.',
      'Paste one manuscript section.',
      'Compare the suggested rewrites and accept the sharpest fit.',
    ],
    faqs: [
      {
        q: 'Will rewriting alter my statistical claims?',
        a: 'No. The skill enforces strict preservation of all variables, statistical coefficients, and causal boundaries.',
      },
    ],
  },
  'phan-bien-de-tai-nckh': {
    title: 'Institutional Research Project Reviewer (5 Chapters)',
    shortDesc:
      'Generates page-by-page error tables (location, flaw, root cause, fix) plus a Python structure-scanning script.',
    summary:
      'Downloadable .zip bundle with a Python structure scanner tailored for faculty and student teams preparing 5-chapter institutional research reports.',
    tldrAnswer:
      'Institutional Research Project Reviewer (bundled with Python script quet_cau_truc.py) audits 5-chapter research reports, outputting a page-by-page revision table and probable defense committee questions.',
    primaryTag: 'Research Review',
    tags: ['Acceptance Review', 'Error Table', '5 Chapters', 'Python Script'],
    formatLabel: '.ZIP Pack + Python Script',
    languageLabel: 'Bilingual',
    adviceStudent: 'Ideal for preparing final defense responses and proofreading committee reports.',
    benefitNote: 'Unlock the .zip + Python script with 10 VNE Points.',
    useCases: [
      'Create structured page-by-page error tracking tables.',
      'Run the Python script to verify heading hierarchy and citation density.',
      'Anticipate 5-7 review committee questions.',
    ],
    pros: ['Clean tabular audit format easy to assign across co-authors.'],
    limits: ['Works best with clearly numbered headings or paginated drafts.'],
    steps: [
      'Unlock and download phan-bien-de-tai-nckh.zip.',
      'Upload the research report draft.',
      'Resolve flagged items sequentially.',
    ],
    faqs: [
      {
        q: 'What does the included Python script do?',
        a: 'It scans heading numbering consistency and citation distribution across chapters before the AI performs deep qualitative review.',
      },
    ],
    samplePrompt:
      'Critique the attached 5-chapter institutional research report. Output a structured revision table with: Location | Specific Issue | Root Cause | Fix + 5 probable acceptance committee questions.',
  },
  'doi-chieu-tai-lieu-paper': {
    title: 'Paper-to-Proposal Matrix Cross-Checker',
    shortDesc:
      'Summarizes PDF papers rapidly and maps what constructs, scales, or contradictions apply to your own study.',
    summary:
      'Cuts literature screening time by 70% via structured side-by-side comparison against your research proposal.',
    tldrAnswer:
      'Paper-to-Proposal Matrix Cross-Checker reads scientific PDFs and maps them directly against your study proposal, separating transferable constructs/scales from non-transferable gaps and conflicting findings.',
    primaryTag: 'Literature Review',
    tags: ['Paper Summary', 'PDF Paper', 'Literature Matrix'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Always include a 1-paragraph summary of your proposal alongside the PDF so AI extracts what actually transfers.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Summarize setting, sample, methods, and key findings.',
      'Identify transferable constructs/scales vs non-transferable gaps.',
      'Highlight hypothesis contradictions for discussion framing.',
    ],
    pros: ['Prevents aimless reading without mapping takeaways to your model.'],
    limits: ['Analyzes strictly within the supplied paper content.'],
    steps: [
      'Unlock and download doi-chieu-tai-lieu-paper.zip.',
      'Paste your short proposal abstract alongside the target PDF.',
      'Log the structured comparison into your synthesis matrix.',
    ],
    faqs: [
      {
        q: 'When should I use this skill during my dissertation?',
        a: 'Use it while building your Literature Review matrix and selecting validated measurement scales for your methodology.',
      },
    ],
    samplePrompt:
      'Read the attached paper, summarize its context, theory, sample, methods, and findings, then compare against my proposal [DESCRIBE PROPOSAL] to specify: (1) What is transferable, (2) What is not, (3) Any conflicting findings.',
  },
  'find-citation-support': {
    title: 'Scholarly Source Finder for Claims',
    shortDesc:
      'Finds Q1 papers, systematic reviews, or World Bank/IMF/OECD reports to substantiate conceptual arguments.',
    summary:
      'Downloadable SKILL.md bundle transforming unsupported assertions into empirically grounded claims backed by credible literature.',
    tldrAnswer:
      'Scholarly Source Finder locates genuine Q1 journal articles, systematic reviews, and World Bank/IMF/OECD reports to substantiate unsupported assertions in proposals and academic manuscripts.',
    primaryTag: 'Find Citations',
    tags: ['Q1 Source', 'OECD/IMF', 'Literature Support'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Always open and inspect suggested DOIs/URLs directly before citing them in your manuscript.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Source macro indicators from World Bank, IMF, and UNCTAD.',
      'Locate foundational papers supporting hypothesized relationships.',
    ],
    pros: ['Recommends exact scholarly search terms alongside verified leads.'],
    limits: ['Requires an agent equipped with live web search tools.'],
    steps: [
      'Unlock and download find-citation-support.zip.',
      'Flag unsupported claims in your draft.',
      'Inspect original DOIs and insert APA 7 citations.',
    ],
    faqs: [
      {
        q: 'How is this different from Citation Integrity Check?',
        a: 'Source Finder discovers new authoritative references for unsupported claims, while Integrity Check audits existing references in a draft.',
      },
    ],
    samplePrompt:
      'Find 3 genuine authoritative sources (Q1 journals, systematic reviews, or IMF/World Bank/OECD reports) with real DOIs/URLs supporting this claim: "[PASTE CLAIM]", and rewrite the sentence objectively.',
  },
  'create-word-academic-doc': {
    title: 'Academic Microsoft Word (.docx) Generator',
    shortDesc:
      'Formats structured .docx files with academic cover pages, APA borderless tables, callouts, and hanging indents.',
    summary:
      'Downloadable .zip bundle with Python build_docx.py script converting research drafts into submission-ready Microsoft Word documents.',
    tldrAnswer:
      'Academic Microsoft Word Generator (bundled with Python script build_docx.py and APA formatting guide) converts Markdown or text drafts into submission-ready .docx files featuring cover pages, APA horizontal-only tables, and hanging-indent references.',
    primaryTag: 'Word (.docx)',
    tags: ['DOCX', 'APA Table', 'Python Script', 'Report'],
    formatLabel: '.ZIP Pack + Python Script',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Saves hours of manual Word formatting for APA tables and hanging-indent reference sections.',
    benefitNote: 'Unlock the .zip + build_docx.py script with 10 VNE Points.',
    useCases: [
      'Export dissertation proposals into clean .docx files.',
      'Format executive briefs with structured typography.',
    ],
    pros: ['Includes ready-to-run `build_docx.py` and academic formatting guide.'],
    limits: ['Requires an agent runtime capable of running Python (`python-docx`).'],
    steps: [
      'Unlock and download create-word-academic-doc.zip.',
      'Prepare Markdown or text draft.',
      'Invoke the skill to generate and inspect the .docx output.',
    ],
    faqs: [
      {
        q: 'Do generated tables follow APA 7 horizontal-only border rules?',
        a: 'Yes. The included build_docx.py script enforces clean horizontal header/footer borders without vertical gridlines.',
      },
    ],
    samplePrompt:
      'Convert the following report into a submission-ready Microsoft Word (.docx) document with an academic cover page, clean heading hierarchy, APA horizontal-only data tables, and hanging-indent references.',
  },

  // ============================================================================
  // 2. CURATED TOP-RATED OPEN-SOURCE SKILLS FROM GITHUB (18 EN TRANSLATIONS)
  // ============================================================================
  'k-dense-scientific-agent-skills': {
    title: 'Scientific Agent Skills (177+ Research Skills)',
    shortDesc:
      'Top-rated open-source scientific skills library (~60.1K Stars, MIT) with 177+ validated skills for literature review, statistics, and scientific writing.',
    summary:
      'Maintained by K-Dense AI, turning Claude Code, Cursor, Codex, and Antigravity into an end-to-end AI research assistant.',
    tldrAnswer:
      'Scientific Agent Skills (K-Dense-AI/scientific-agent-skills) is the #1 open-source scientific skills repository on GitHub (~60,000+ Stars, MIT license), offering 177+ validated SKILL.md workflows for literature synthesis, statistical analysis, and scientific manuscript drafting.',
    primaryTag: '60.1K Stars',
    tags: ['Scientific Research', 'Literature Review', 'MIT', 'Open Source'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Selectively install the literature-review, statistical-analysis, and LaTeX modules relevant to your field rather than loading all 177 skills at once.',
    benefitNote: 'Unlock the official GitHub repository link and CLI install command with 10 VNE Points.',
    useCases: [
      'Synthesize multi-source literature and build structured evidence matrices.',
      'Run statistical analysis and scientific data visualization in Python/R.',
      'Standardize manuscript drafting and peer-review preparation.',
    ],
    pros: [
      'Used by 250,000+ researchers worldwide with open Agent Skills portability.',
      'Modular directory structure with clear documentation.',
    ],
    limits: [
      'Includes life-science specific modules; Economics researchers should pick general stats and writing skills.',
    ],
    steps: [
      'Unlock with 10 VNE Points to access the official GitHub link and CLI command.',
      'Run `npx skills add K-Dense-AI/scientific-agent-skills` or clone the repository.',
      'Copy target skill folders into `.claude/skills/` or `.gemini/skills/`.',
      'Invoke directly during data analysis or manuscript drafting.',
    ],
    faqs: [
      {
        q: 'Is K-Dense Scientific Agent Skills free for academic research?',
        a: 'Yes. It is released under the permissive MIT license on GitHub for both academic and commercial use.',
      },
      {
        q: 'Which AI agents support this repository?',
        a: 'It works natively with Claude Code, Cursor, Antigravity, OpenAI Codex, and Gemini CLI.',
      },
    ],
  },
  'orchestra-ai-research-skills': {
    title: 'AI Research Skills (Orchestra Research)',
    shortDesc:
      'Comprehensive open-source library (~15.1K Stars, MIT) of AI research and engineering skills for systematic experiments and reporting.',
    summary:
      'Maintained by Orchestra Research to equip Claude Code, Codex, and Gemini agents with rigorous experimental workflows.',
    tldrAnswer:
      'AI Research Skills by Orchestra Research (~15,100+ GitHub Stars, MIT license) provides structured SKILL.md workflows for designing reproducible experiments, benchmarking models, and writing technical research reports.',
    primaryTag: '15.1K Stars',
    tags: ['AI Research', 'Experiment Design', 'MIT', 'Open Source'],
    languageLabel: 'English (Technical)',
    adviceStudent:
      'Ideal for students and PhD candidates applying machine learning and econometrics to financial datasets.',
    benefitNote: 'Unlock the official GitHub link and CLI install command with 10 VNE Points.',
    useCases: [
      'Design reproducible benchmarks for economic and financial forecasting models.',
      'Standardize training, evaluation, and ablation logging.',
    ],
    pros: ['Clean modular architecture maintained actively for modern AI research stacks.'],
    limits: ['Oriented toward technical Python experimentation and modeling.'],
    steps: [
      'Unlock with 10 VNE Points to view the official GitHub source.',
      'Install via CLI or copy required SKILL.md modules.',
      'Invoke when designing experiments or drafting Methodology sections.',
    ],
    faqs: [
      {
        q: 'Who is Orchestra AI Research Skills built for?',
        a: 'Researchers, PhD students, and data scientists working on AI, ML, NLP, and quantitative finance.',
      },
    ],
  },
  'research-paper-writing-skills': {
    title: 'Research Paper Writing Skills (Prof. Peng Sida)',
    shortDesc:
      'Curated academic paper writing skill pack (~8.9K Stars) adapted from Prof. Peng Sida notes for Codex, Claude Code, and Gemini.',
    summary:
      'Guides agents to write crisp Introductions, persuasive contributions, structured experiments, and clear reviewer rebuttals.',
    tldrAnswer:
      'Research Paper Writing Skills (Master-cai/Research-Paper-Writing-Skills, ~8,900+ Stars) distills Prof. Peng Sida academic writing notes into actionable SKILL.md rules for Claude Code, Codex, and Gemini.',
    primaryTag: '8.9K Stars',
    tags: ['Paper Writing', 'Academic Style', 'LaTeX', 'Rebuttal'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Study the 4-paragraph Introduction storytelling rule before drafting your English manuscript.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Structure compelling Abstracts and Introductions from the first paragraph.',
      'Present empirical tables and discussion points clearly.',
    ],
    pros: ['Concise, practical rules focused directly on manuscript acceptance.'],
    limits: ['Original examples lean toward CS/AI; adapt narrative structure for Business/Economics.'],
    steps: [
      'Unlock to reveal the GitHub source link and install command.',
      'Load the SKILL.md writing rules into your agent.',
      'Provide core findings to scaffold each paper section.',
    ],
    faqs: [
      {
        q: 'What core writing flaw does this skill solve?',
        a: 'It fixes unfocused Introductions and results sections that merely list numbers without explaining mechanisms.',
      },
    ],
  },
  'economics-research-claude-skills': {
    title: 'Economics & Finance Research Skills (Prof. Adrien Matray)',
    shortDesc:
      'Purpose-built skills for empirical economists: Stata code auditing (/audit-code), referee simulation, and LaTeX citation verification.',
    summary:
      'Created by academic economist Adrien Matray for empirical economics and corporate finance workflows on Stata, LaTeX, and Overleaf.',
    tldrAnswer:
      'Economics & Finance Research Skills (amatray/claude-skills-public) by economist Adrien Matray delivers specialized commands for empirical economics: auditing Stata .do files, simulating journal referees, verifying LaTeX citations, and syncing Overleaf.',
    primaryTag: 'Economics & Stata',
    tags: ['Economics', 'Stata', 'LaTeX', 'Referee'],
    languageLabel: 'English (Economics)',
    adviceStudent:
      'If your empirical research relies on Stata and LaTeX/Overleaf, this is one of the closest domain-matched skill packs available.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Audit Stata `.do` scripts for macro bugs, hardcoded paths, and unused variables.',
      'Simulate Editor + 2 Referees reviewing empirical identification.',
      'Cross-verify claim-citation pairs in `.tex` manuscripts.',
    ],
    pros: ['Authored by an active empirical economist matching top economics journal norms.'],
    limits: ['Assumes familiarity with Stata and LaTeX workflows.'],
    steps: [
      'Unlock to access Adrien Matray official GitHub repository.',
      'Clone the repo and place skills in `~/.claude/skills/`.',
      'Run `/audit-code` or `/simulate-referee` inside your project.',
    ],
    faqs: [
      {
        q: 'Can this skill audit Stata .do files?',
        a: 'Yes. The `/audit-code` command systematically inspects Stata scripts for macro definitions, path consistency, and dead variables.',
      },
    ],
  },
  'anthropic-docx-coauthoring': {
    title: 'Anthropic Official DOCX & Doc Co-Authoring',
    shortDesc:
      'Official Anthropic skills (~206K Stars) for creating/editing Word (.docx) files and structured document co-authoring.',
    summary:
      'Combines Anthropic flagship `docx` and `doc-coauthoring` skills for students, faculty, and analysts.',
    tldrAnswer:
      'Anthropic Official DOCX & Doc Co-Authoring from anthropics/skills (~206,100+ GitHub Stars) is the reference standard built by Anthropic for generating formatted Word (.docx) files and co-authoring structured proposals and reports.',
    primaryTag: '206K Stars',
    tags: ['Anthropic', 'DOCX', 'Co-Authoring', 'Official'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Use the Doc Co-Authoring workflow to turn scattered notes into a rigorous proposal before exporting to Word.',
    benefitNote: 'Unlock the official Anthropic GitHub link with 10 VNE Points.',
    useCases: [
      'Create, edit, and format complex `.docx` tables and layouts.',
      'Follow a 3-stage co-authoring workflow for proposals and technical specs.',
    ],
    pros: ['The #1 reference standard for the global Agent Skills ecosystem.'],
    limits: ['Requires Node.js or Python runtime for programmatic `.docx` generation.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/skills`.',
      'Install `docx` and `doc-coauthoring` skills.',
      'Invoke when drafting or exporting `.docx` deliverables.',
    ],
    faqs: [
      {
        q: 'Why does anthropics/skills have over 206,100 stars?',
        a: 'It is Anthropic official reference repository establishing the SKILL.md standard with battle-tested office document workflows.',
      },
    ],
  },
  'anthropic-pptx-pdf-academic': {
    title: 'Anthropic Official Slides (PPTX) & PDF Toolkit',
    shortDesc:
      'Official Anthropic skills (~206K Stars) to extract tables from academic PDFs and generate clean PowerPoint (.pptx) defense decks.',
    summary:
      'Covers two essential academic workflows: parsing complex multi-column PDFs and building clean presentation slides.',
    tldrAnswer:
      'Anthropic Official PPTX & PDF Toolkit (from anthropics/skills, ~206,100+ Stars) equips AI agents to parse multi-column PDF tables accurately and generate well-proportioned PowerPoint (.pptx) decks for thesis defenses and lectures.',
    primaryTag: 'PPTX & PDF',
    tags: ['Anthropic', 'PowerPoint', 'PDF', 'Presentation'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Use `pptx` to distill your thesis into a crisp 12-15 slide defense deck with clear visual hierarchy.',
    benefitNote: 'Unlock the official Anthropic GitHub link with 10 VNE Points.',
    useCases: [
      'Generate thesis defense, lecture, and executive PowerPoint decks.',
      'Extract structured tables from annual reports and PDF papers.',
    ],
    pros: ['Prevents overlapping text boxes and cluttered slide layouts.'],
    limits: ['Requires Python/Node tools in the agent environment to render `.pptx` and parse PDFs.'],
    steps: [
      'Unlock with 10 VNE Points to view `anthropics/skills`.',
      'Install `pptx` and `pdf` skill folders.',
      'Provide source text or PDFs and request a 12-slide presentation.',
    ],
    faqs: [
      {
        q: 'Does the PDF skill handle multi-column academic papers?',
        a: 'Yes. It specifies layout-aware extraction workflows to preserve column reading order and table structure.',
      },
    ],
  },
  'anthropic-financial-services': {
    title: 'Anthropic Financial Services Suite (DCF, Comps, Equity)',
    shortDesc:
      'Official Anthropic finance suite (~41.8K Stars, Apache-2.0) for 3-Statement Models, DCF valuation, Comps, and Equity Research.',
    summary:
      'Institutional-grade corporate finance and equity research workflows open-sourced directly by Anthropic.',
    tldrAnswer:
      'Anthropic Financial Services (anthropics/financial-services, ~41,700+ GitHub Stars, Apache-2.0) is an official finance skill suite featuring /dcf, /comps, and /earnings commands for 3-statement modeling, valuation, and equity research.',
    primaryTag: '41.8K Stars',
    tags: ['DCF', 'Comps', 'Equity Research', 'Anthropic'],
    languageLabel: 'English (Finance)',
    adviceStudent:
      'Finance and Banking students can study these DCF and Comps templates for corporate valuation capstones.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub repository link with 10 VNE Points.',
    useCases: [
      'Build integrated 3-Statement financial models.',
      'Run Discounted Cash Flow (`/dcf`) and Comparable Company (`/comps`) valuations.',
      'Draft earnings updates (`/earnings`) and equity research memos.',
    ],
    pros: ['Open-sourced under Apache-2.0 by Anthropic following institutional finance standards.'],
    limits: ['Requires clean financial inputs; educational modeling only, not investment advice.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/financial-services`.',
      'Install the `financial-analysis` plugin in Claude Code or Antigravity.',
      'Run `/dcf` or `/comps` on target corporate statements.',
    ],
    faqs: [
      {
        q: 'Can this suite model companies outside the US?',
        a: 'Yes. DCF, WACC, and EV/EBITDA Comps frameworks are universal—simply supply local-currency financial statements.',
      },
    ],
  },
  'anthropic-xlsx-financial-modeler': {
    title: 'Anthropic Official Spreadsheet & XLSX Modeler',
    shortDesc:
      'Official Anthropic Excel skill (~206K Stars) enforcing dynamic formulas (=SUM, =NPV, =IRR), zero #REF! errors, and clean formatting.',
    summary:
      'Teaches AI agents to build auditable Excel/CSV financial models without hardcoding calculated values.',
    tldrAnswer:
      'Anthropic Official XLSX Skill (from anthropics/skills, ~206,100+ Stars) enforces dynamic Excel formula generation, automated formula error auditing, and executive table formatting across `.xlsx` and `.csv` workbooks.',
    primaryTag: 'Excel & XLSX',
    tags: ['Excel', 'XLSX', 'NPV/IRR', 'Data Cleaning'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Always instruct agents to run a final formula-error check (`#REF!`, `#DIV/0!`, `#VALUE!`) before saving.',
    benefitNote: 'Unlock the official GitHub link with 10 VNE Points.',
    useCases: [
      'Clean raw survey or accounting `.csv`/`.xlsx` exports.',
      'Build 5-year project cash-flow models computing NPV, IRR, and sensitivity.',
    ],
    pros: ['Preserves full spreadsheet auditability using 100% live Excel formulas.'],
    limits: ['Requires Python (`openpyxl`/`pandas`) or LibreOffice for formula recalculation.'],
    steps: [
      'Unlock with 10 VNE Points to access `skills/xlsx` on GitHub.',
      'Add `SKILL.md` to your data workspace.',
      'Generate and audit your `.xlsx` workbook.',
    ],
    faqs: [
      {
        q: 'What common AI spreadsheet mistake does this skill prevent?',
        a: 'It stops agents from hardcoding calculated numbers into cells instead of writing live `=SUM()` and `=NPV()` formulas.',
      },
    ],
  },
  'business-cfo-commercial-skills': {
    title: 'Business, CFO & Commercial Advisory Skills',
    shortDesc:
      'Library of 410+ Agent Skills (~31.1K Stars, MIT) covering CFO finance, business operations, commercial strategy, and compliance.',
    summary:
      'Extensive open-source collection by Alireza Rezvani for corporate strategy, financial KPIs, and executive decision support.',
    tldrAnswer:
      'Business, CFO & Commercial Advisory Skills (alirezarezvani/claude-skills, ~31,000+ GitHub Stars, MIT license) packages 410+ skills and 120+ specialist personas spanning CFO advisory, commercial operations, product strategy, and compliance.',
    primaryTag: '31.1K Stars',
    tags: ['CFO', 'Business Ops', 'Strategy', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Great for MBA and Business students role-playing CFO or COO decisions in case studies.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Evaluate SaaS and corporate unit economics from a CFO perspective.',
      'Structure commercial KPIs, operational playbooks, and risk checklists.',
    ],
    pros: ['Broad cross-functional coverage under a permissive MIT license.'],
    limits: ['Large catalog (410+ skills)—select only the 3-5 modules your project needs.'],
    steps: [
      'Unlock with 10 VNE Points to view the repo link and install command.',
      'Browse the Finance / C-Level Advisory folders.',
      'Load selected `SKILL.md` files into your agent.',
    ],
    faqs: [
      {
        q: 'Does this repository work with Gemini CLI and Cursor?',
        a: 'Yes. It is formatted for cross-tool compatibility across Claude Code, Cursor, Gemini CLI, Codex, and Antigravity.',
      },
    ],
  },
  'trailofbits-web3-security': {
    title: 'Trail of Bits Security & Smart Contract Audit',
    shortDesc:
      '85+ production-tested security skills (~8.7K Stars) from premier cybersecurity firm Trail of Bits for smart contract auditing.',
    summary:
      'Trains AI agents in threat modeling, vulnerability research, static analysis, and secure smart contract review.',
    tldrAnswer:
      'Trail of Bits Skills (trailofbits/skills, ~8,700+ GitHub Stars, CC-BY-SA-4.0) delivers 85+ security research and smart contract audit workflows authored by Trail of Bits to catch reentrancy, access-control, and cryptographic flaws.',
    primaryTag: 'Trail of Bits',
    tags: ['Security Audit', 'Smart Contract', 'Threat Model', 'Web3'],
    languageLabel: 'English (Security)',
    adviceStudent:
      'Web3 learners should run these security checklists on Testnet contracts to build defensive engineering habits.',
    benefitNote: 'Unlock the official Trail of Bits GitHub link with 10 VNE Points.',
    useCases: [
      'Build threat models and check Reentrancy, Access Control, and integer casting.',
      'Integrate static analysis (Slither) and property-based security tests.',
    ],
    pros: ['Authored by one of the world’s most respected Web3 security firms.'],
    limits: ['Does not replace formal third-party audits for Mainnet production funds.'],
    steps: [
      'Unlock with 10 VNE Points to access `trailofbits/skills`.',
      'Install via plugin/CLI or copy audit skills into your repo.',
      'Run security reviews on Testnet smart contracts.',
    ],
    faqs: [
      {
        q: 'Who is Trail of Bits?',
        a: 'Trail of Bits is an industry-leading cybersecurity and blockchain audit firm trusted by major protocols and infrastructure teams.',
      },
    ],
  },
  'cardano-foundation-dev-skills': {
    title: 'Cardano Foundation & MeshJS Dev Skills (Aiken / CIP-1694)',
    shortDesc:
      'Official Cardano Foundation & MeshJS skills for Aiken / Plutus V3 validators, eUTxO transactions, and CIP-1694 governance.',
    summary:
      'Prevents AI agents from hallucinating outdated Cardano syntax by injecting official Cardano Foundation and Mesh SDK guidelines.',
    tldrAnswer:
      'Cardano Foundation Dev Skills (cardano-foundation/cardano-dev-skills, Apache-2.0) paired with MeshJS/skills equips AI agents with up-to-date eUTxO architecture, Aiken / Plutus V3 validator patterns, CIP-30 wallet hooks, and CIP-1694 governance specs.',
    primaryTag: 'Cardano Official',
    tags: ['Cardano', 'Aiken', 'eUTxO', 'MeshJS', 'CIP-1694'],
    languageLabel: 'English',
    adviceStudent:
      'Pair with VNEconomics 219-term Cardano Glossary and Cardano Preprod Testnet Hub for hands-on practice.',
    benefitNote: 'Unlock both official Cardano Foundation & MeshJS GitHub links with 10 VNE Points.',
    useCases: [
      'Scaffold Aiken validators and MeshTxBuilder TypeScript off-chain code.',
      'Test eUTxO minting policies and CIP-30 signing on Preprod Testnet.',
    ],
    pros: ['Official Cardano Foundation maintenance covering Conway era and Plutus V3.'],
    limits: ['Always test on Preprod/Preview Testnets—never use Mainnet wallets for learning.'],
    steps: [
      'Unlock with 10 VNE Points to view the official Cardano Foundation & MeshJS links.',
      'Install via `/plugin marketplace add cardano-foundation/cardano-dev-skills` or clone `cardano-dev-skills`.',
      'Build and test Aiken contracts safely on Preprod Testnet.',
    ],
    faqs: [
      {
        q: 'Why does Cardano development need dedicated Agent Skills?',
        a: 'Rapid Conway-era upgrades (Plutus V3, CIP-1694) and Aiken/MeshJS API changes cause generic LLMs to output deprecated syntax without grounded skills.',
      },
    ],
  },
  'openzeppelin-pashov-solidity-audit': {
    title: 'OpenZeppelin & Pashov Solidity Security Suite',
    shortDesc:
      'Combines official OpenZeppelin contract skills with Pashov Audit Group (~229 Stars) Solidity auditing workflows.',
    summary:
      'Pairs secure ERC-20/ERC-721 architecture guidelines from OpenZeppelin with parallelized vulnerability auditing from Pashov.',
    tldrAnswer:
      'OpenZeppelin & Pashov Solidity Security Suite unites OpenZeppelin/openzeppelin-skills and pashov/skills to guide secure ERC-7201 proxy storage, AccessControl design, and automated Solidity vulnerability scanning.',
    primaryTag: 'OpenZeppelin',
    tags: ['Solidity', 'ERC-721', 'Pashov', 'Smart Contract'],
    languageLabel: 'English (Solidity)',
    adviceStudent:
      'Essential when building ERC-721 credential NFTs or practicing contract security on Sepolia Testnet.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Implement secure ERC-20/ERC-721 contracts using OpenZeppelin standards.',
      'Audit proxy upgrades, signature nonces, and access controls.',
    ],
    pros: ['Combines builder best practices (OpenZeppelin) with auditor rigor (Pashov).'],
    limits: ['Intended for learning, Testnet verification, and pre-audit hardening.'],
    steps: [
      'Unlock with 10 VNE Points to access OpenZeppelin & Pashov repositories.',
      'Install via `npx skills add OpenZeppelin/openzeppelin-skills`.',
      'Audit Solidity contracts in your IDE.',
    ],
    faqs: [
      {
        q: 'Which standards does OpenZeppelin Skills cover?',
        a: 'It covers ERC-20, ERC-721, AccessControl, ERC-7201 namespaced proxy storage, and safe initializer patterns.',
      },
    ],
  },
  'coreyhaines-marketing-skills': {
    title: 'Marketing & Growth Engineering Skills (CRO, Copy, Funnel)',
    shortDesc:
      'GitHub largest Marketing Agent Skills pack (~65.3K Stars, MIT) covering CRO, copywriting, pricing psychology, and growth funnels.',
    summary:
      'Built by Corey Haines to turn AI agents into disciplined growth marketers instead of generic copywriters.',
    tldrAnswer:
      'Marketing Skills (coreyhaines31/marketingskills, ~65,300+ GitHub Stars, MIT license) is the #1 open-source marketing skill collection on GitHub, providing battle-tested playbooks for CRO, copywriting, email sequences, pricing, and funnel analytics.',
    primaryTag: '65.3K Stars',
    tags: ['Digital Marketing', 'CRO', 'Copywriting', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Digital Marketing students can apply these CRO and copywriting playbooks directly to capstone campaign plans.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Audit landing pages using Conversion Rate Optimization (CRO) frameworks.',
      'Write high-converting copy and lifecycle email sequences.',
      'Design pricing tiers and go-to-market launch funnels.',
    ],
    pros: ['Grounded in proven SaaS and e-commerce growth frameworks.'],
    limits: ['Adapt idioms and benchmarks to your local market audience.'],
    steps: [
      'Unlock with 10 VNE Points to access `coreyhaines31/marketingskills`.',
      'Install via `/plugin marketplace add coreyhaines31/marketingskills`.',
      'Invoke Copywriting, CRO, or Launch Strategy modules.',
    ],
    faqs: [
      {
        q: 'Can non-developers use coreyhaines31/marketingskills?',
        a: 'Yes. You can copy any `SKILL.md` file directly into Claude Projects, Gemini Gems, or Custom GPT instructions.',
      },
    ],
  },
  'claude-universal-seo-geo-aeo': {
    title: 'Universal SEO + GEO/AEO Audit Suite (26 Sub-Skills)',
    shortDesc:
      'Comprehensive SEO skill suite (~35.2K Stars, MIT) with 26 sub-skills covering Technical SEO, E-E-A-T, JSON-LD Schema, and llms.txt.',
    summary:
      'Maintained by AgriciDaniel to audit websites across both traditional Google Search and modern AI Answer Engines.',
    tldrAnswer:
      'Universal SEO Audit Suite (AgriciDaniel/claude-seo, ~35,200+ GitHub Stars, MIT license) orchestrates 26 sub-skills and 19 sub-agents to audit Technical SEO, E-E-A-T signals, JSON-LD schema markup, llms.txt, and AI agent readiness.',
    primaryTag: '35.2K Stars',
    tags: ['SEO', 'GEO', 'AEO', 'Schema JSON-LD', 'llms.txt'],
    languageLabel: 'English',
    adviceStudent:
      'Run this audit on news portals, e-commerce sites, or startup landing pages before submitting to Google Search Console.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Audit Technical SEO, internal linking, and E-E-A-T authority signals.',
      'Generate and validate JSON-LD (`Article`, `FAQPage`, `SoftwareApplication`).',
      'Verify `llms.txt` and AI search crawler readiness.',
    ],
    pros: ['Unifies SEO, AEO, and GEO audits under one modular architecture.'],
    limits: ['Live traffic and backlink metrics require optional third-party API keys.'],
    steps: [
      'Unlock with 10 VNE Points to access `AgriciDaniel/claude-seo`.',
      'Install into Claude Code or Antigravity.',
      'Run full-site SEO/GEO/AEO audits on target URLs.',
    ],
    faqs: [
      {
        q: 'How do GEO and AEO differ from traditional SEO?',
        a: 'SEO ranks links on search pages; AEO targets direct answer boxes and FAQ/HowTo schema; GEO optimizes entity authority and factual density for citations in ChatGPT, Perplexity, and AI Overviews.',
      },
    ],
  },
  'geo-seo-ai-search-optimizer': {
    title: 'GEO-First AI Search Optimization (ChatGPT & Perplexity)',
    shortDesc:
      'GEO-focused skill (~12.2K Stars, MIT) scoring AI Citability, auditing AI crawlers (GPTBot, PerplexityBot), and boosting AI search visibility.',
    summary:
      'Focused 100% on helping websites earn citations and brand mentions inside generative answer engines.',
    tldrAnswer:
      'GEO-First AI Search Optimization (zubair-trabzada/geo-seo-claude, ~12,200+ GitHub Stars, MIT license) evaluates Citability Scores, AI bot crawler permissions, and entity clarity to maximize citations in ChatGPT Search, Perplexity, and Google AI Overviews.',
    primaryTag: '12.2K Stars • GEO',
    tags: ['GEO', 'AI Search', 'Citability', 'Perplexity'],
    languageLabel: 'English',
    adviceStudent:
      'Pair with Pillar articles to ensure opening summaries are concise and fact-dense enough for AI extraction.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Score article Citability and factual density.',
      'Check `robots.txt` for GPTBot, ClaudeBot, and PerplexityBot access.',
    ],
    pros: ['Targets generative answer engine citation mechanics directly.'],
    limits: ['Works best when paired with original data and authoritative research.'],
    steps: [
      'Unlock with 10 VNE Points to access `zubair-trabzada/geo-seo-claude`.',
      'Clone the repository and run the setup script.',
      'Audit target domains or pillar articles.',
    ],
    faqs: [
      {
        q: 'Which AI crawlers should be allowed in robots.txt for GEO?',
        a: 'Key crawlers include Google-Extended, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, and ClaudeBot.',
      },
    ],
  },
  'obra-superpowers-workflow': {
    title: 'Superpowers Agentic Coding Methodology (TDD + Plan)',
    shortDesc:
      'World #1 coding agent methodology (~335K Stars, 1M+ installs, MIT): enforces Brainstorm, Spec, TDD, and self-review before shipping.',
    summary:
      'Created by Jesse Vincent (obra) to stop AI coding agents from rushing into broken edits without planning or tests.',
    tldrAnswer:
      'Superpowers (obra/superpowers, ~335,200+ GitHub Stars, MIT license) is the most popular agentic software engineering framework on GitHub, forcing agents to brainstorm, write specs, practice Test-Driven Development (TDD), and review diffs before finishing.',
    primaryTag: '335K Stars #1',
    tags: ['Vibe Coding', 'TDD', 'Architecture', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Essential for Vibe Coding real production apps rather than one-off throwaway prototypes.',
    benefitNote: 'Unlock the official GitHub link and install command with 10 VNE Points.',
    useCases: [
      'Build complex features via Brainstorm -> Spec -> TDD -> Code Review.',
      'Coordinate subagents cleanly across modules without regressions.',
    ],
    pros: ['335K+ stars and over 1 million installs; drastically cuts Vibe Coding bugs.'],
    limits: ['Deliberate workflow adds extra steps for trivial one-line edits.'],
    steps: [
      'Unlock with 10 VNE Points to view `obra/superpowers`.',
      'Install via plugin marketplace or `/plugin install superpowers@claude-plugins-official`.',
      'Start every new feature with brainstorming and spec planning.',
    ],
    faqs: [
      {
        q: 'Why should Vibe Coding beginners use Superpowers?',
        a: 'Default AI agents rush into editing without tests. Superpowers enforces structured planning and TDD verification from the start.',
      },
    ],
  },
  'ui-ux-pro-max-design': {
    title: 'UI/UX Pro Max Design Intelligence',
    shortDesc:
      'Design intelligence skill (~161K Stars, MIT) for crisp typography, color tokens, and layouts free of generic AI template patterns.',
    summary:
      'Elevates React, Tailwind, and web interfaces generated by AI agents to agency-grade visual hierarchy and responsiveness.',
    tldrAnswer:
      'UI/UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill, ~161,400+ GitHub Stars, MIT license) provides curated typography rules, color systems, and layout intelligence across industries to eliminate generic AI-looking UI.',
    primaryTag: '161K Stars',
    tags: ['UI/UX', 'Tailwind', 'Design System', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Combine with VNEconomics Vibe-Coded Websites projects to ship commercial-grade web interfaces.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Design SaaS dashboards, financial data hubs, and marketplaces.',
      'Enforce light/dark mode contrast and responsive mobile grids.',
    ],
    pros: ['Industry-tailored design systems and clean visual hierarchy rules.'],
    limits: ['Always inspect rendered breakpoints in a live browser.'],
    steps: [
      'Unlock with 10 VNE Points to access `nextlevelbuilder/ui-ux-pro-max-skill`.',
      'Install into your coding agent.',
      'Specify your domain and apply design tokens before coding.',
    ],
    faqs: [
      {
        q: 'Which frontend stacks work best with UI/UX Pro Max?',
        a: 'It is optimized for Tailwind CSS, React, Next.js, and modern HTML/CSS.',
      },
    ],
  },
  'vercel-gemini-cloudflare-skills': {
    title: 'Official Cloud & AI SDK Pack (Vercel + Gemini + Cloudflare)',
    shortDesc:
      'Three official vendor skill packs from Vercel (~35.7K Stars), Google Gemini (~4.9K Stars), and Cloudflare (~3.5K Stars).',
    summary:
      'Keeps AI agents grounded in current Next.js/React patterns, official Google Gemini SDKs, and Cloudflare Workers/Wrangler configs.',
    tldrAnswer:
      'Official Cloud & AI SDK Pack curates three vendor-maintained repositories—Vercel Labs (vercel-labs/agent-skills, ~35,700+ Stars), Google Gemini (google-gemini/gemini-skills, ~4,900+ Stars), and Cloudflare (cloudflare/skills, ~3,500+ Stars)—for accurate modern web and AI deployment.',
    primaryTag: 'Official Cloud Pack',
    tags: ['Vercel', 'Gemini API', 'Cloudflare', 'Next.js'],
    languageLabel: 'English',
    adviceStudent:
      'Prevents agents from hallucinating deprecated Gemini SDK methods or broken Cloudflare Wrangler configurations.',
    benefitNote: 'Unlock all three official vendor GitHub links with 10 VNE Points.',
    useCases: [
      'Optimize React/Next.js performance and Vercel deployments.',
      'Integrate current Google Gemini API (`@google/genai` / `google-genai`) patterns.',
      'Configure Cloudflare Workers, R2, D1, and edge caching.',
    ],
    pros: ['Maintained directly by Vercel, Google, and Cloudflare engineering teams.'],
    limits: ['Pick the repository matching your active deployment stack.'],
    steps: [
      'Unlock with 10 VNE Points to view all 3 official GitHub repositories.',
      'Install via `npx skills add <owner/repo>`.',
      'Build and deploy using current-SDK best practices.',
    ],
    faqs: [
      {
        q: 'Are Google Gemini and Cloudflare repository links included separately?',
        a: 'Yes. Along with `vercel-labs/agent-skills`, the unlocked resource section provides direct links to `google-gemini/gemini-skills` and `cloudflare/skills`.',
      },
    ],
  },

  // ============================================================================
  // 3. BATCH 2: STUDENTS, TEACHERS, LECTURERS & RESEARCHERS (EN TRANSLATIONS)
  // ============================================================================
  'phd-proposal-review': {
    title: 'PhD Research Proposal Stress-Test (Q1 Standard)',
    shortDesc:
      'Evaluates and stress-tests doctoral research proposals across Research Gap, Research Questions, Conceptual Model, and Methodology.',
    summary:
      'Exclusive Make-in-VNE SKILL.md .zip bundle calibrated to Q1 journal standards for doctoral candidates preparing for proposal defense.',
    tldrAnswer:
      'PhD Research Proposal Stress-Test (phd-proposal-review.zip) by VNEconomics audits doctoral proposals against Scopus Q1 rigor, checking coherence from Research Gap to Research Questions, Conceptual Model, and empirical feasibility.',
    primaryTag: 'PhD Proposal',
    tags: ['PhD Proposal', 'Scopus Q1', 'Research Design', 'Make-in-VNE'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Run this skill at least two weeks before proposal defense to catch moderator/endogeneity blind spots early.',
    benefitNote: 'Unlock phd-proposal-review.zip with 10 VNE Points ($0 real money).',
    useCases: [
      'Audit alignment across Research Gap, Research Questions, and Conceptual Model.',
      'Spot committee vulnerabilities around Endogeneity or Common Method Bias.',
      'Generate mock defense questions with strong response strategies.',
    ],
    pros: ['Packaged as a clean .zip SKILL.md compatible with Gemini Skills, ChatGPT Projects, and Claude.'],
    limits: ['Requires full theoretical framing and planned sampling design in the proposal.'],
    steps: [
      'Unlock with 10 VNE Points and download phd-proposal-review.zip.',
      'Extract SKILL.md into Claude Skills, Gemini Skills, or ChatGPT Projects.',
      'Attach your doctoral proposal draft and run the stress-test.',
    ],
    faqs: [
      {
        q: 'How does this differ from Q1 Doctoral Dissertation?',
        a: 'PhD Proposal Review focuses specifically on the proposal stage (gap justification, feasibility, model design), whereas Q1 Doctoral Dissertation covers full chapters and journal peer-review responses.',
      },
    ],
  },
  'imbad-academic-research-skills': {
    title: 'Academic Research Pipeline (Research -> Write -> Review)',
    shortDesc:
      'Top-starred research suite (~60.2K Stars): Socratic planning (/ars-plan), personal voice calibration, and anti-hallucination citation gates.',
    summary:
      'Complete 5-stage academic lifecycle for researchers: Research -> Write -> Review -> Revise -> Finalize.',
    tldrAnswer:
      'Academic Research Pipeline (Imbad0202/academic-research-skills, ~60,100+ GitHub Stars) equips AI agents with a 5-stage scholarly workflow featuring Socratic dialogue planning (/ars-plan), style calibration, and strict anti-hallucination blocking gates.',
    primaryTag: '60.2K Stars',
    tags: ['Academic Pipeline', 'Socratic Plan', 'Anti-Hallucination', 'PhD'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Start every new paper with `/ars-plan` so the agent challenges and sharpens your thesis before drafting.',
    benefitNote: 'Unlock the official GitHub link (~60.2K Stars) and CLI command with 10 VNE Points.',
    useCases: [
      'Plan scholarly papers through Socratic questioning.',
      'Enforce citation verification and preserve your authentic academic voice.',
    ],
    pros: ['Strict blocking gates prevent fabricated statistics and references.'],
    limits: ['Multi-step workflow suited for full papers and theses rather than short essays.'],
    steps: [
      'Unlock with 10 VNE Points to access `Imbad0202/academic-research-skills`.',
      'Install via `/plugin marketplace add Imbad0202/academic-research-skills` or copy SKILL.md.',
      'Run the planning step before generating manuscript prose.',
    ],
    faqs: [
      {
        q: 'Can undergraduate students use this for senior theses?',
        a: 'Yes. Students can apply the Socratic outlining and literature coherence checks to their literature review chapters.',
      },
    ],
  },
  'k-dense-scientific-writer': {
    title: 'Scientific Writer & LaTeX Citation Pipeline (K-Dense AI)',
    shortDesc:
      'General-purpose scientific writer (~2.6K Stars, MIT) by K-Dense AI combining literature extraction, verified citations, and LaTeX output.',
    summary:
      'Streamlines scholarly manuscript composition, synthesis, and verifiable bibliography management.',
    tldrAnswer:
      'Scientific Writer (K-Dense-AI/claude-scientific-writer, ~2,600+ GitHub Stars, MIT license) integrates real-time literature extraction, verified citation management, and LaTeX manuscript rendering for researchers and faculty.',
    primaryTag: '2.6K Stars • LaTeX',
    tags: ['Scientific Writer', 'LaTeX', 'Citations', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Great for synthesizing multiple primary studies into a structured, well-cited Literature Review.',
    benefitNote: 'Unlock the official MIT GitHub repository link with 10 VNE Points.',
    useCases: [
      'Draft IMRAD scientific manuscripts in clean LaTeX.',
      'Manage and verify scholarly bibliographies.',
    ],
    pros: ['Built by the creators of the 58.9K-star Scientific Agent Skills suite.'],
    limits: ['Requires network search or local PDFs for citation verification.'],
    steps: [
      'Unlock with 10 VNE Points to access `K-Dense-AI/claude-scientific-writer`.',
      'Install the plugin or load writing instructions into your workspace.',
      'Provide outlines and empirical findings to draft the manuscript.',
    ],
    faqs: [
      {
        q: 'How does Scientific Writer differ from the 177 Scientific Agent Skills?',
        a: 'The 177-skill pack focuses on domain tools and data analysis, while Scientific Writer specializes in manuscript composition, citation grounding, and LaTeX editing.',
      },
    ],
  },
  'claude-prism-latex-workspace': {
    title: 'Claude Prism: Offline LaTeX + Python Scientific Workspace',
    shortDesc:
      'Offline-first scientific writing workspace (~1.9K Stars, MIT) uniting LaTeX, Python, and 100+ local research skills.',
    summary:
      'Designed for researchers and faculty handling sensitive or unpublished datasets locally.',
    tldrAnswer:
      'Claude Prism (delibae/claude-prism, ~1,800+ GitHub Stars, MIT license) is an offline-first scientific workspace combining LaTeX, Python, and 100+ research skills running locally to protect unpublished research data.',
    primaryTag: 'LaTeX + Python',
    tags: ['LaTeX', 'Python', 'Offline Research', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Ideal for PhD candidates working with confidential survey or proprietary financial datasets locally.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Run Python statistical scripts and embed tables directly into LaTeX.',
      'Manage multi-chapter dissertations offline.',
    ],
    pros: ['Strong data privacy via local offline-first execution.'],
    limits: ['Requires local Python and LaTeX (TeX Live / MiKTeX) installations.'],
    steps: [
      'Unlock with 10 VNE Points to view `delibae/claude-prism`.',
      'Clone the repository and follow the local setup README.',
      'Open your research workspace in Claude Code or Antigravity.',
    ],
    faqs: [
      {
        q: 'Can non-LaTeX users still benefit from this repository?',
        a: 'You can extract its modular research skills for Gemini or ChatGPT, though running the full local workspace works best with basic LaTeX familiarity.',
      },
    ],
  },
  'paper-skill-sci-ieee-nature': {
    title: 'SCI / IEEE / Nature Manuscript Writing & Rebuttal Pack',
    shortDesc:
      'Academic writing, polishing, translation, and rebuttal skill pack for SCI, IEEE, and Nature-family journals.',
    summary:
      'Combines `cLin-c/paper-skill` (MIT) and `SyntaxSmith/nature-writing-skill` distilled from 44 open-access Nature papers.',
    tldrAnswer:
      'SCI / IEEE / Nature Manuscript Pack unites cLin-c/paper-skill (MIT) and SyntaxSmith/nature-writing-skill to guide agents in crafting tight Abstracts, gap-chain Introductions, evidence-ladder Results, and structured reviewer rebuttals.',
    primaryTag: 'SCI / IEEE / Nature',
    tags: ['SCI', 'IEEE', 'Nature', 'Rebuttal', 'MIT'],
    languageLabel: 'English (Q1/SCI)',
    adviceStudent:
      'Useful for elevating intermediate drafts to crisp, high-impact SCI/SSCI journal prose.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Construct tight gap-chain Introductions.',
      'Condense Abstracts to strict IEEE/Nature word limits.',
      'Draft point-by-point Reviewer Rebuttal letters.',
    ],
    pros: ['Distilled directly from published Nature and IEEE journal patterns.'],
    limits: ['Original examples lean toward CS/Engineering; preserve Business/Economics terminology when adapting.'],
    steps: [
      'Unlock with 10 VNE Points to access `cLin-c/paper-skill` and `SyntaxSmith/nature-writing-skill`.',
      'Install via CLI or load SKILL.md into Gemini Skills / ChatGPT Projects.',
      'Submit sections sequentially for structural critique and polishing.',
    ],
    faqs: [
      {
        q: 'Does it include templates for responding to reviewers?',
        a: 'Yes. It includes structured point-by-point rebuttal workflows referencing exact line and page edits.',
      },
    ],
  },
  'ngtiendong-research-agent-skill': {
    title: 'Master & PhD Research Mentor (Novelty Gate & Review)',
    shortDesc:
      'Human-guided research skill (MIT) for Master and PhD students featuring novelty gates, math formalization, and reviewer simulation.',
    summary:
      'Keeps the researcher in control while enforcing rigorous literature grounding and novelty checks.',
    tldrAnswer:
      'Master & PhD Research Mentor (ngtiendong/Academic-Research-Agent-Skill, MIT license) enforces human-guided novelty gates, literature grounding, experiment risk planning, and reviewer simulation for graduate students.',
    primaryTag: 'Master & PhD',
    tags: ['Master Thesis', 'PhD', 'Novelty Gate', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Master students should run the Novelty Gate check before locking in a thesis topic.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Stress-test topic originality via Novelty Gates.',
      'Plan experiment risks and verify every claim against primary sources.',
    ],
    pros: ['Clear human-in-the-loop governance rather than blind AI generation.'],
    limits: ['Examples focus primarily on CS, AI, Mathematics, and Engineering.'],
    steps: [
      'Unlock with 10 VNE Points to access `ngtiendong/Academic-Research-Agent-Skill`.',
      'Install via `npx skills add` or paste SKILL.md into your web AI.',
      'Progress sequentially from Literature Grounding to Reviewer Simulation.',
    ],
    faqs: [
      {
        q: 'How does the Novelty Gate work?',
        a: 'The agent compares your idea against closest recent studies, flags overlap, and requires clear differentiation before advancing.',
      },
    ],
  },
  'kalaris-research-co-scientist': {
    title: 'Research Co-Scientist (280+ Research & Synthesis Skills)',
    shortDesc:
      '280+ open-source agent skills for literature reviews, hypothesis formation, experimental design, data analysis, and peer review.',
    summary:
      'Unites `KalarisLabs/research-agent-skills` (280+ skills) and `WenyuChiou/ai-research-skills` (~258 Stars, MIT) for cross-agent research.',
    tldrAnswer:
      'Research Co-Scientist (KalarisLabs/research-agent-skills & WenyuChiou/ai-research-skills) delivers 280+ modular SKILL.md workflows covering literature synthesis, hypothesis formulation, experiment design, citation checks, and peer review.',
    primaryTag: '280+ Research Skills',
    tags: ['Co-Scientist', 'Hypothesis', 'Data Analysis', 'Peer Review'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Student researchers can pick 3-4 Hypothesis and Data Analysis modules for capstone or competition papers.',
    benefitNote: 'Unlock the official GitHub links and CLI command with 10 VNE Points.',
    useCases: [
      'Formulate theory-grounded testable hypotheses.',
      'Maintain project memory and verify citations across long studies.',
    ],
    pros: ['Broad coverage across the full research lifecycle and all major Agent Skills harnesses.'],
    limits: ['Large 280+ skill catalog—select only modules relevant to your current stage.'],
    steps: [
      'Unlock with 10 VNE Points to view GitHub links and CLI commands.',
      'Run `npx skills add KalarisLabs/research-agent-skills` or copy target modules.',
      'Apply systematically from hypothesis design to data analysis.',
    ],
    faqs: [
      {
        q: 'Does it support long-term research project memory?',
        a: 'Yes. It includes project memory structures so agents retain locked hypotheses and variables across sessions.',
      },
    ],
  },
  'obsidian-academic-second-brain': {
    title: 'Obsidian Official Skills (Second Brain & Study Vault)',
    shortDesc:
      'Official Obsidian skills (~57.5K Stars, MIT) teaching AI agents Markdown, Obsidian Bases, and JSON Canvas for study and teaching vaults.',
    summary:
      'Helps students, lecturers, and researchers turn scattered lecture slides and PDFs into connected knowledge graphs.',
    tldrAnswer:
      'Obsidian Official Skills (obsidianmd/obsidian-skills, ~57,500+ GitHub Stars, MIT license) is maintained by the Obsidian team to help AI agents build bidirectional study notes, Obsidian Bases literature tables, and JSON Canvas mind maps.',
    primaryTag: '57.5K Stars • Official',
    tags: ['Obsidian', 'Second Brain', 'Study Notes', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Students can combine Obsidian with this skill to organize lecture slides, formulas, and book summaries for fast exam revision.',
    benefitNote: 'Unlock the official Obsidian GitHub link (~57.5K Stars) with 10 VNE Points.',
    useCases: [
      'Convert lecture slides and PDFs into interconnected Markdown study notes.',
      'Build Obsidian Bases literature tables for dissertations.',
      'Generate visual JSON Canvas mind maps for courses and frameworks.',
    ],
    pros: ['Official MIT-licensed release using open, future-proof Markdown files.'],
    limits: ['Requires the free Obsidian app on desktop or mobile to render canvases and links.'],
    steps: [
      'Unlock with 10 VNE Points to access `obsidianmd/obsidian-skills`.',
      'Install via `/plugin marketplace add obsidianmd/obsidian-skills` inside your Vault.',
      'Ask your agent to synthesize lectures or generate Canvas diagrams.',
    ],
    faqs: [
      {
        q: 'Can non-technical students use Obsidian Skills?',
        a: 'Yes. Copy SKILL.md into Gemini Skills or Claude Projects to generate clean Markdown notes and `.canvas` files directly.',
      },
    ],
  },
  'deep-paper-note-obsidian': {
    title: 'DeepPaperNote: Deep Paper Reading & Vault Linking',
    shortDesc:
      'Turns dense academic PDFs into structured reading notes (~1.5K Stars, MIT) linked directly to your existing research vault.',
    summary:
      'Helps students, postgraduates, and faculty read papers through their discipline lens rather than producing shallow summaries.',
    tldrAnswer:
      'DeepPaperNote (917Dhj/DeepPaperNote, ~1,400+ GitHub Stars, MIT license) guides AI agents to dissect dense research papers by methodology and contribution while linking takeaways to papers already in your research vault.',
    primaryTag: '1.5K Stars',
    tags: ['Paper Reading', 'Obsidian', 'Literature Note', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Ideal when reading 15-30 foundational papers for Chapter 2 so key details stay organized over months.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Create structured scholarly reading notes (Research Question, Data, Method, Limits).',
      'Cross-link related studies inside an Obsidian research vault.',
    ],
    pros: ['Produces deep, field-aware notes tailored to your own research question.'],
    limits: ['Works best when storing notes inside a unified research folder or Vault.'],
    steps: [
      'Unlock with 10 VNE Points to view `917Dhj/DeepPaperNote`.',
      'Install via `npx skills add 917Dhj/DeepPaperNote` or load SKILL.md in Claude/Gemini.',
      'Attach a PDF paper plus a 2-line summary of your topic.',
    ],
    faqs: [
      {
        q: 'How is DeepPaperNote better than generic PDF summarization?',
        a: 'Generic summaries list surface points; DeepPaperNote reads from your discipline perspective and links findings to your prior notes.',
      },
    ],
  },
  'full-stack-teaching-skills': {
    title: 'Teachers & Lecturers: Syllabus, Rubric & Exam Designer',
    shortDesc:
      'Three pedagogical skills (Apache-2.0): course-designer (Bloom backward design), learning-assessor (exams & rubrics), and lecture resources.',
    summary:
      'Purpose-built for school teachers and university lecturers designing outcome-aligned courses and active-learning materials.',
    tldrAnswer:
      'Teaching Skills (full-stack-skills/teaching-skills, Apache-2.0 license) provides three modular skills for teachers and university lecturers: backward-design syllabi tagged with Bloom Taxonomy (course-designer), blueprint-first exams and rubrics (learning-assessor), and lecture/case-study generators.',
    primaryTag: 'Teachers & Faculty',
    tags: ['Syllabus', 'Bloom Taxonomy', 'Rubric', 'Lesson Plan'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Faculty can load `course-designer`, `learning-assessor`, and `teaching-resource-generator` into Gemini Skills for weekly prep.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub link with 10 VNE Points.',
    useCases: [
      'Design university syllabi mapped to measurable Bloom Taxonomy CLOs.',
      'Build exam blueprints and transparent 4-level grading rubrics.',
      'Draft active-learning classroom activities, lecture notes, and case studies.',
    ],
    pros: ['Grounded in Backward Design pedagogy (Outcomes -> Assessment -> Instruction).'],
    limits: ['Instructors should adapt outputs to their institution formatting templates.'],
    steps: [
      'Unlock with 10 VNE Points to access `full-stack-skills/teaching-skills`.',
      'Open `course-designer`, `learning-assessor`, and `teaching-resource-generator`.',
      'Load into Gemini Skills, ChatGPT Projects, or Claude to build new courses.',
    ],
    faqs: [
      {
        q: 'Can K-12 teachers also use this skill pack?',
        a: 'Yes. Bloom Taxonomy alignment, exam blueprints, and grading rubrics work well for both K-12 and higher education.',
      },
    ],
  },
  'harness-zotero-office-academic': {
    title: 'Zotero + Office + 27 Academic Skills Hub',
    shortDesc:
      'AI agent control hub (~3.3K Stars, MIT) connecting Zotero, MS Office/WPS, SVG-to-PPTX conversion, and 27 academic skills.',
    summary:
      'Automates everyday academic document workflows linking Zotero reference libraries with Word and PowerPoint.',
    tldrAnswer:
      'Harness Anything (yb2460/harness-anything, ~3,300+ GitHub Stars, MIT license) bridges Zotero, MS Office/WPS, editable SVG-to-PowerPoint (.pptx) conversion, and 27 academic skills for lecturers, students, and researchers.',
    primaryTag: '3.3K Stars • Zotero',
    tags: ['Zotero', 'PowerPoint', 'MS Office', '27 Academic Skills'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'SVG-to-PPTX conversion is great for turning conceptual framework diagrams into editable vector PowerPoint slides.',
    benefitNote: 'Unlock the official MIT GitHub link (~3.3K Stars) with 10 VNE Points.',
    useCases: [
      'Query and organize citations directly with Zotero.',
      'Convert SVG conceptual diagrams into editable PowerPoint (.pptx) slides.',
      'Automate Word, Excel, and PowerPoint workflows with 27 academic skills.',
    ],
    pros: ['Bridges both everyday office suites and academic Zotero libraries.'],
    limits: ['Full desktop automation requires local Zotero and Office installations.'],
    steps: [
      'Unlock with 10 VNE Points to access `yb2460/harness-anything`.',
      'Clone the repository or extract specific modules from the 27 academic skills.',
      'Connect Zotero or run SVG-to-PPTX conversion for lectures and defenses.',
    ],
    faqs: [
      {
        q: 'Can I edit text inside diagrams converted to PowerPoint?',
        a: 'Yes. Converting SVG into native PowerPoint vector shapes lets faculty and students edit labels and colors directly on slides.',
      },
    ],
  },
  'letitbk-academic-starter-kit': {
    title: 'Academic AI Starter Kit for Faculty & PhD Researchers',
    shortDesc:
      'Beginner-friendly academic setup (~240+ Stars, MIT) with safe read-only data settings, core skills, and cross-model review workflows.',
    summary:
      'Helps faculty and graduate researchers adopt AI coding agents safely without risking raw datasets or multi-project confusion.',
    tldrAnswer:
      'Academic AI Starter Kit (letitbk/claude-academic-setup, ~240+ GitHub Stars, MIT license) provides safe workspace guardrails, core academic skills, and cross-model review workflows (e.g., Claude + Codex/Gemini) for researchers new to AI agents.',
    primaryTag: 'Starter Kit',
    tags: ['Academic Setup', 'Cross-Model Review', 'Safe Settings', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Adopt the "Safe Settings" pattern to prevent AI agents from accidentally overwriting raw `.csv`/`.sav` survey data.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Protect raw empirical datasets with read-only workspace guardrails.',
      'Run cross-model reviews where a second AI critiques the first AI output.',
    ],
    pros: ['Written specifically for academic researchers rather than software engineers.'],
    limits: ['Focuses on workspace safety, organization, and review habits.'],
    steps: [
      'Unlock with 10 VNE Points to view `letitbk/claude-academic-setup`.',
      'Adopt the safe configuration rules and core skills.',
      'Apply across active paper or curriculum folders.',
    ],
    faqs: [
      {
        q: 'What is cross-model review and why does it help researchers?',
        a: 'It uses a second AI model (such as Gemini or Codex) to critique logic and statistical code drafted by another model, catching blind spots early.',
      },
    ],
  },

  // ============================================================================
  // 4. BATCH 3: DATA SCIENCE, VISUALIZATION & CAREER PRODUCTIVITY (EN)
  // ============================================================================
  'huggingface-official-skills': {
    title: 'Hugging Face Official AI & ML Skills',
    shortDesc:
      'Official Hugging Face skills (~11.5K Stars, Apache-2.0) empowering AI agents to query datasets, evaluate models, and run ML pipelines.',
    summary:
      'Connects AI agents to the Hugging Face ecosystem for open dataset discovery, model benchmarking, and fine-tuning.',
    tldrAnswer:
      'Hugging Face Official Skills (huggingface/skills, ~11,400+ GitHub Stars, Apache-2.0 license) equips AI agents with current workflows to search Hugging Face Datasets, evaluate open-weight models, and build reproducible ML experiments.',
    primaryTag: '11.5K Stars • HF',
    tags: ['Hugging Face', 'Machine Learning', 'Datasets', 'Apache-2.0'],
    languageLabel: 'English (AI/ML)',
    adviceStudent:
      'Data Science and FinTech students can use this skill to locate benchmark datasets and avoid outdated Transformers syntax.',
    benefitNote: 'Unlock the official Hugging Face GitHub link with 10 VNE Points.',
    useCases: [
      'Discover and preprocess public datasets on Hugging Face Hub.',
      'Write clean NLP / FinBERT evaluation scripts using current libraries.',
    ],
    pros: ['Maintained officially by Hugging Face under the Apache-2.0 license.'],
    limits: ['Large model fine-tuning requires GPU compute or Google Colab / Kaggle.'],
    steps: [
      'Unlock with 10 VNE Points to access `huggingface/skills`.',
      'Install via `/plugin marketplace add huggingface/skills`.',
      'Ask your agent to search datasets or scaffold ML evaluation pipelines.',
    ],
    faqs: [
      {
        q: 'Can this skill find open financial or economics datasets on Hugging Face?',
        a: 'Yes. Agents can inspect dataset cards to select suitable corpora for financial sentiment or time-series forecasting.',
      },
    ],
  },
  'excalidraw-diagram-skill': {
    title: 'Excalidraw Diagram & Architecture Sketcher',
    shortDesc:
      'Generates clean Excalidraw architecture maps, conceptual models, and lecture flowcharts (~5.4K Stars) with visual layout checks.',
    summary:
      'Converts natural-language descriptions into editable Excalidraw diagrams without overlapping text or broken arrows.',
    tldrAnswer:
      'Excalidraw Diagram Skill (coleam00/excalidraw-diagram-skill, ~5,400+ GitHub Stars) enables AI agents to generate hand-drawn style conceptual frameworks, system maps, and lecture flowcharts in valid Excalidraw JSON with layout verification.',
    primaryTag: '5.4K Stars • Diagram',
    tags: ['Excalidraw', 'Diagram', 'Flowchart', 'Conceptual Model'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Students and lecturers can quickly sketch conceptual models (IV -> Mediator -> DV) for thesis slides and reports.',
    benefitNote: 'Unlock the official GitHub link (~5.4K Stars) with 10 VNE Points.',
    useCases: [
      'Sketch Conceptual Frameworks and research methodology pipelines.',
      'Create system architecture and data-flow diagrams for lectures.',
    ],
    pros: ['Clean hand-drawn Excalidraw aesthetic ideal for presentations and papers.'],
    limits: ['Automated Playwright visual verification loop requires a local IDE/CLI browser runtime.'],
    steps: [
      'Unlock with 10 VNE Points to view `coleam00/excalidraw-diagram-skill`.',
      'Install into your project or copy the Excalidraw generation rules.',
      'Open the exported `.excalidraw` file on excalidraw.com to tweak or export PNG/SVG.',
    ],
    faqs: [
      {
        q: 'Can I edit generated diagrams visually in the browser?',
        a: 'Yes. Drag and drop the `.excalidraw` file onto `excalidraw.com` to adjust colors, labels, or export high-res PNG/SVG.',
      },
    ],
  },
  'anthropic-claude-cookbooks-skills': {
    title: 'Anthropic Claude Cookbooks (RAG, Data & Multimodal)',
    shortDesc:
      'Official Anthropic recipes (~55.9K Stars, MIT) for RAG pipelines, PDF/chart data extraction, LLM evaluations, and structured analysis.',
    summary:
      'Production-tested notebooks and architectural guides directly from Anthropic engineers.',
    tldrAnswer:
      'Anthropic Claude Cookbooks (anthropics/claude-cookbooks, ~55,800+ GitHub Stars, MIT license) provides official engineering recipes for Contextual Retrieval (RAG), multimodal PDF/chart extraction, and automated LLM evaluation (Evals).',
    primaryTag: '55.9K Stars • Official',
    tags: ['RAG', 'Evals', 'Multimodal', 'Python', 'MIT'],
    languageLabel: 'English (Python)',
    adviceStudent:
      'AI/FinTech students building RAG chatbots or PDF financial-statement extractors should study the official `capabilities/` recipes.',
    benefitNote: 'Unlock the official Anthropic GitHub link (~55.9K Stars) with 10 VNE Points.',
    useCases: [
      'Build citation-grounded RAG assistants for private document libraries.',
      'Extract structured JSON/CSV data from charts and financial PDFs.',
    ],
    pros: ['Clean, MIT-licensed reference implementations maintained by Anthropic.'],
    limits: ['Many recipes use Python Jupyter Notebooks requiring an API key to execute live.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/claude-cookbooks`.',
      'Browse the matching pattern folder (RAG, Summarization, Multimodal, Evals).',
      'Adapt the recipe into your capstone or production app.',
    ],
    faqs: [
      {
        q: 'Do these Cookbook patterns work with Gemini or OpenAI models too?',
        a: 'Yes. Core architectures like Contextual Retrieval, hybrid search, and LLM-as-a-Judge transfer cleanly across modern LLMs.',
      },
    ],
  },
  'voltagent-awesome-agent-skills': {
    title: 'VoltAgent Awesome Agent Skills (1,000+ Official & Community)',
    shortDesc:
      'Curated catalog of 1,000+ Agent Skills (~37.9K Stars, MIT) spanning Python/Pandas data analysis, SQL, Matplotlib charts, and AI dev.',
    summary:
      'Helps analysts, developers, and faculty quickly discover vetted skills from official dev teams and the community.',
    tldrAnswer:
      'VoltAgent Awesome Agent Skills (VoltAgent/awesome-agent-skills, ~37,900+ GitHub Stars, MIT license) curates over 1,000 SKILL.md modules from official teams and the open-source community across Python data science, SQL, visualization, and automation.',
    primaryTag: '37.9K Stars • 1,000+ Skills',
    tags: ['Data Analysis', 'SQL', 'Python', 'Awesome List', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Use this directory as a curated index whenever you need specialized skills for SQL, Pandas, PostgreSQL, or visualization.',
    benefitNote: 'Unlock the official MIT GitHub link (~37.9K Stars) with 10 VNE Points.',
    useCases: [
      'Find vetted skills for Pandas EDA, SQL optimization, and Matplotlib plotting.',
      'Browse official vendor skills organized by technology stack.',
    ],
    pros: ['Clearly distinguishes official vendor skills from community contributions.'],
    limits: ['Large index—inspect each individual skill README before installing.'],
    steps: [
      'Unlock with 10 VNE Points to access `VoltAgent/awesome-agent-skills`.',
      'Locate your target data or engineering category.',
      'Install the selected sub-skill into your AI agent.',
    ],
    faqs: [
      {
        q: 'How is VoltAgent Awesome Agent Skills useful alongside individual skills?',
        a: 'It serves as a vetted directory of 1,000+ categorized skills so you do not have to hunt blindly across GitHub.',
      },
    ],
  },
  'sickn33-agentic-awesome-skills': {
    title: 'Agentic Awesome Skills (3,000+ Skills & Local Discovery)',
    shortDesc:
      'Massive collection of 3,000+ reusable Agent Skills (~51.2K Stars, MIT) with local catalog discovery and plan preview tooling.',
    summary:
      'Includes AAS Core CLI for searching, selecting, and previewing skills across Claude Code, Codex, Cursor, and Gemini CLI.',
    tldrAnswer:
      'Agentic Awesome Skills (sickn33/agentic-awesome-skills, ~51,200+ GitHub Stars, MIT license) offers 3,000+ reusable skills paired with AAS Core local catalog discovery and plan previews for Claude Code, Cursor, Codex, and Gemini CLI.',
    primaryTag: '51.2K Stars • 3,000+ Skills',
    tags: ['Catalog', 'Data & AI', 'MCP', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Use its local catalog discovery tool so your agent only loads 2-3 relevant skills instead of flooding context.',
    benefitNote: 'Unlock the official MIT GitHub link (~51.2K Stars) with 10 VNE Points.',
    useCases: [
      'Discover reusable skills for data profiling, automation, and coding.',
      'Preview execution plans before an agent modifies files.',
    ],
    pros: ['Huge 50.6K-star catalog paired with selective local discovery tooling.'],
    limits: ['For specialized academic peer review, prefer dedicated research skills.'],
    steps: [
      'Unlock with 10 VNE Points to view `sickn33/agentic-awesome-skills`.',
      'Install via `git clone https://github.com/sickn33/agentic-awesome-skills.git`.',
      'Query the local catalog to activate only the skills needed for your task.',
    ],
    faqs: [
      {
        q: 'Will installing a 3,000-skill catalog slow down my AI agent?',
        a: 'No—when using AAS Core local discovery, only the 2-3 matching skills are loaded into active context.',
      },
    ],
  },
  'phuryn-pm-skills': {
    title: 'PM Skills Marketplace (100+ Product Strategy & Growth)',
    shortDesc:
      'GitHub leading Product Management skills pack (~28.6K Stars, MIT): Discovery, PRDs, User Stories, Positioning, and Go-to-Market.',
    summary:
      'Equips Business/Digital Economy students, Product Managers, and Founders with 100+ structured product workflows.',
    tldrAnswer:
      'PM Skills Marketplace (phuryn/pm-skills, ~28,600+ GitHub Stars, MIT license) packages 100+ Product Management skills and commands spanning Customer Discovery, PRD drafting, feature prioritization, and Go-to-Market execution.',
    primaryTag: '28.6K Stars • PM',
    tags: ['Product Management', 'PRD', 'Startup', 'Strategy', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Great for Business students preparing startup pitch decks, case competitions, or digital product capstones.',
    benefitNote: 'Unlock the official MIT GitHub link (~28.6K Stars) with 10 VNE Points.',
    useCases: [
      'Run structured Customer Discovery and Value Proposition framing.',
      'Draft PRDs, User Stories, and RICE/ICE prioritization matrices.',
      'Build Go-to-Market launch plans for new digital products.',
    ],
    pros: ['Battle-tested PM frameworks easily usable in web AI chats too.'],
    limits: ['Supply your own target customer segment and local market constraints.'],
    steps: [
      'Unlock with 10 VNE Points to access `phuryn/pm-skills`.',
      'Install via CLI or paste SKILL.md into ChatGPT Projects / Gemini Skills.',
      'Progress from Discovery to PRD and launch planning.',
    ],
    faqs: [
      {
        q: 'Can non-engineering business students use PM Skills?',
        a: 'Yes. Over 70% of the skills focus on market discovery, business strategy, positioning, and user value.',
      },
    ],
  },
  'remotion-video-skills': {
    title: 'Remotion Official Video Skills (Explainer & Lecture Videos)',
    shortDesc:
      'Official Remotion Agent Skills (~9K Stars) for generating animated lecture videos, data charts, and synchronized captions in React.',
    summary:
      'Empowers lecturers, educators, and creators to render crisp 1080p MP4 educational videos programmatically.',
    tldrAnswer:
      'Remotion Official Video Skills (remotion-dev/skills, ~9,000+ GitHub Stars) teaches AI agents to build programmatic explainer videos, animated data charts, and synchronized captions in React + TypeScript for clean MP4 rendering.',
    primaryTag: '9K Stars • Video',
    tags: ['Remotion', 'Video Lecture', 'Captions', 'React'],
    languageLabel: 'English (React/TS)',
    adviceStudent:
      'Educators and media students can use this to render crisp animated explainers for economics concepts or project demos.',
    benefitNote: 'Unlock the official Remotion GitHub link (~9K Stars) with 10 VNE Points.',
    useCases: [
      'Create animated explainer clips for finance, economics, and tech lessons.',
      'Generate synchronized word-level captions and data-driven motion charts.',
    ],
    pros: ['Official Remotion guidance preventing janky frame-timing bugs.'],
    limits: ['Requires Node.js and FFmpeg locally to render final MP4 video files.'],
    steps: [
      'Unlock with 10 VNE Points to view `remotion-dev/skills`.',
      'Install via `npx skills add remotion-dev/skills` inside a Remotion project.',
      'Describe your lecture storyboard to generate React video scenes.',
    ],
    faqs: [
      {
        q: 'Does Remotion Skills support automated video captions?',
        a: 'Yes. It includes dedicated rules for transcribing, timing, and animating captions.',
      },
    ],
  },
  'proficiently-resume-career-skills': {
    title: 'ATS Resume Tailoring & Career Interview Prep',
    shortDesc:
      'Tailors CVs truthfully to target Job Descriptions (JDs) for ATS systems, writes Cover Letters, and drills STAR interviews.',
    summary:
      'Unites `proficientlyjobs/proficiently-claude-skills` (~488 Stars) and `amanattar/resume-tailoring-skill` (MIT) for graduating students and professionals.',
    tldrAnswer:
      'ATS Resume Tailoring & Career Prep combines proficiently-claude-skills and resume-tailoring-skill (MIT) to benchmark your master CV against a target Job Description, optimize ATS keywords without inventing metrics, and practice STAR interviews.',
    primaryTag: 'CV & Interview',
    tags: ['Resume', 'CV ATS', 'Cover Letter', 'STAR Interview'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Final-year students should keep one complete master CV of real achievements and use this skill to tailor per internship or job.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Score CV-to-JD alignment and surface relevant real experience.',
      'Rewrite bullets using Action-Metric-Result framing.',
      'Generate tailored Cover Letters and mock STAR behavioral interviews.',
    ],
    pros: ['Strictly forbids fabricating metrics or unverified experience.'],
    limits: ['Requires authentic personal project and work history inputs.'],
    steps: [
      'Unlock with 10 VNE Points to access `proficiently-claude-skills` and `resume-tailoring-skill`.',
      'Load SKILL.md into Gemini Skills, ChatGPT Projects, or Claude.',
      'Provide your master CV and target Job Description.',
    ],
    faqs: [
      {
        q: 'What does ATS-ready resume formatting mean?',
        a: 'Applicant Tracking Systems (ATS) parse resumes automatically; this skill enforces clean single-column structure and exact domain keywords.',
      },
    ],
  },
  'composio-awesome-claude-skills': {
    title: 'Composio Awesome Claude Skills (81.3K Stars Mega Directory)',
    shortDesc:
      'One of GitHub largest curated Claude Skills directories (~81.3K Stars) covering Notion, Google Workspace, research, and daily productivity.',
    summary:
      'Maintained by ComposioHQ as a central catalog for personal productivity, office automation, and research workflows.',
    tldrAnswer:
      'Composio Awesome Claude Skills (ComposioHQ/awesome-claude-skills, ~81,300+ GitHub Stars) is a premier curated directory of Agent Skills and tools spanning Google Workspace, Notion, Slack, academic research, and daily productivity.',
    primaryTag: '81.3K Stars #1 Dir',
    tags: ['Productivity', 'Workspace', 'Automation', 'Awesome List'],
    languageLabel: 'English',
    adviceStudent:
      'Bookmark this repository as a reference index whenever you want skills for Notion, Google Docs, or study scheduling.',
    benefitNote: 'Unlock the official GitHub link (~81.3K Stars) with 10 VNE Points.',
    useCases: [
      'Find productivity skills for Google Workspace, Notion, and note organization.',
      'Explore popular community-vetted agent workflows.',
    ],
    pros: ['81,300+ GitHub stars with active community curation across categories.'],
    limits: ['Curated index—open linked sub-repositories to grab specific `SKILL.md` files.'],
    steps: [
      'Unlock with 10 VNE Points to access `ComposioHQ/awesome-claude-skills`.',
      'Pick a category (Productivity, Writing, Research, Office).',
      'Copy the chosen `SKILL.md` into Gemini, ChatGPT, or Claude.',
    ],
    faqs: [
      {
        q: 'Can non-developers use skills from this 80.7K-star directory?',
        a: 'Yes. Many listed skills are pure Markdown `SKILL.md` playbooks ready to paste into Gemini Skills, ChatGPT Projects, and Claude Web.',
      },
    ],
  },

  // ============================================================================
  // 5. BATCH 4: DEDICATED POWERPOINT & SLIDE DESIGN SKILLS (EN TRANSLATIONS)
  // ============================================================================
  'zarazhangrui-frontend-slides': {
    title: 'Frontend Slides (Magazine-Grade Web Presentations)',
    shortDesc:
      'GitHub most popular presentation skill (~34.2K Stars, MIT): creates crisp, animated, responsive HTML slide decks in the browser.',
    summary:
      'Turns AI coding agents into visual presentation designers shipping self-contained HTML decks with strong typography.',
    tldrAnswer:
      'Frontend Slides (zarazhangrui/frontend-slides, ~34,100+ GitHub Stars, MIT license) is the highest-starred slide skill on GitHub, enabling AI agents to craft magazine-grade, responsive HTML/CSS slide decks runnable directly in any browser.',
    primaryTag: '34.2K Stars • Slides',
    tags: ['Slides', 'Presentation', 'HTML Deck', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Ideal for students and lecturers wanting sleek, animated presentations runnable directly in Chrome or Edge.',
    benefitNote: 'Unlock the official MIT GitHub link (~34.2K Stars) with 10 VNE Points.',
    useCases: [
      'Design startup pitch decks, project demos, and interactive lecture slides.',
      'Condense long reports into high-impact visual slide narratives.',
    ],
    pros: ['34,100+ GitHub stars—eliminates dull wall-of-text bullet slides.'],
    limits: ['Default output is an HTML presentation (exportable via browser Print-to-PDF).'],
    steps: [
      'Unlock with 10 VNE Points to access `zarazhangrui/frontend-slides`.',
      'Install via `/plugin marketplace add https://github.com/zarazhangrui/frontend-slides` or load SKILL.md.',
      'Specify topic, slide count, and visual direction to generate the deck.',
    ],
    faqs: [
      {
        q: 'How do I share HTML slides created with Frontend Slides?',
        a: 'The output is typically a single self-contained HTML file you can email, share, open in any browser, or save as PDF.',
      },
    ],
  },
  'huashu-design-pptx': {
    title: 'Huashu Design: Editable PPTX & 92 Visual Styles',
    shortDesc:
      'Versatile design skill (~32K Stars, MIT) with 92 visual style presets, supporting editable PowerPoint (.pptx) and infographics.',
    summary:
      'Lets users pick 3 visual directions from 6 candidates before exporting a fully editable `.pptx` deck.',
    tldrAnswer:
      'Huashu Design (alchaincyf/huashu-design, ~31,900+ GitHub Stars, MIT license) offers a 92-style visual library and workflows to generate fully editable PowerPoint (.pptx) presentations, infographics, and product visuals.',
    primaryTag: '32K Stars • PPTX',
    tags: ['Editable PPTX', '92 Styles', 'Infographic', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Preview multiple style directions before locking in your final editable `.pptx` export.',
    benefitNote: 'Unlock the official MIT GitHub link (~32K Stars) with 10 VNE Points.',
    useCases: [
      'Design corporate PowerPoint decks, infographics, and visual reports.',
      'Pick curated color and layout presets from 92 documented styles.',
    ],
    pros: ['Outputs editable `.pptx` shapes and text boxes rather than flat static images.'],
    limits: ['Original docs include bilingual English/Chinese guides; prompt in English for English slides.'],
    steps: [
      'Unlock with 10 VNE Points to view `alchaincyf/huashu-design`.',
      'Install via `npx skills add alchaincyf/huashu-design`.',
      'Choose a style preset and export your editable `.pptx` file.',
    ],
    faqs: [
      {
        q: 'Can I edit text and shapes inside the exported .pptx file?',
        a: 'Yes. The skill generates native editable text and shapes compatible with Microsoft PowerPoint.',
      },
    ],
  },
  'genspark-genoffice-pptx': {
    title: 'GenOffice AI Suite (Local .PPTX / .DOCX Editor & CLI)',
    shortDesc:
      'Open-source AI Office suite (~13.7K Stars, Apache-2.0) with CLI and agent skills to create and edit real .pptx, .docx, and .xlsx files locally.',
    summary:
      'By Genspark AI—lets Claude Code, Codex, and Cursor create and modify native PowerPoint files on your machine.',
    tldrAnswer:
      'GenOffice (genspark-ai/genoffice, ~13,700+ GitHub Stars, Apache-2.0 license) is an open-source office suite with a built-in CLI and agent skill allowing AI agents to create and edit real PowerPoint (.pptx), Word, and Excel files locally using your own API key.',
    primaryTag: '13.7K Stars • PPTX',
    tags: ['PowerPoint', 'GenOffice', 'BYOK', 'Apache-2.0'],
    languageLabel: 'English',
    adviceStudent:
      'Great for users who want both a visual slide editor and an AI agent skill modifying real `.pptx` files locally.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub link (~13.7K Stars) with 10 VNE Points.',
    useCases: [
      'Create and edit `.pptx`, `.docx`, and `.xlsx` locally on Windows, macOS, or Linux.',
      'Use your own API key (BYOK) to redesign existing slide decks.',
    ],
    pros: ['Fully open-source under Apache-2.0 across all major desktop OS platforms.'],
    limits: ['Requires installing the GenOffice desktop app or `genoffice` CLI locally.'],
    steps: [
      'Unlock with 10 VNE Points to access `genspark-ai/genoffice`.',
      'Install GenOffice or its CLI following the repository README.',
      'Connect your API key to generate or edit `.pptx` decks.',
    ],
    faqs: [
      {
        q: 'Is GenOffice free to use?',
        a: 'Yes. Both the office suite and agent skill are open-source under Apache-2.0 using your own API key (BYOK).',
      },
    ],
  },
  'dashi-ppt-skill': {
    title: 'Dashi PPT Skill (Browser-Editable & PPTX / PDF Export)',
    shortDesc:
      'Presentation skill (~11.7K Stars, AGPL-3.0) generating browser-editable decks exportable directly to PowerPoint (.pptx), PDF, and HTML.',
    summary:
      'Lets you tweak slides visually in the browser across multiple themes before downloading the final `.pptx` or `.pdf`.',
    tldrAnswer:
      'Dashi PPT Skill (chuspeeism/dashi-ppt-skill, ~11,700+ GitHub Stars, AGPL-3.0 license) empowers AI agents to generate multi-theme presentations you can edit visually in the browser and export to PowerPoint (.pptx), PDF, or HTML.',
    primaryTag: '11.7K Stars • PPTX',
    tags: ['PowerPoint', 'Browser Editor', 'PDF Export', 'PPTX'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Convenient for students and analysts who want to polish slide wording in the browser before exporting `.pptx`.',
    benefitNote: 'Unlock the official GitHub link (~11.7K Stars) with 10 VNE Points.',
    useCases: [
      'Generate themed slide decks exportable to `.pptx`, `.pdf`, or HTML.',
      'Edit slide copy and layouts visually in the browser without coding.',
    ],
    pros: ['Supports all three standard delivery formats: HTML, PDF, and PowerPoint (`.pptx`).'],
    limits: ['AGPL-3.0 license: free for personal/internal use; review terms before embedding in commercial SaaS.'],
    steps: [
      'Unlock with 10 VNE Points to view `chuspeeism/dashi-ppt-skill`.',
      'Install via `npx dashi-ppt-skill@latest`.',
      'Generate, tweak visually in the browser, and export to `.pptx`.',
    ],
    faqs: [
      {
        q: 'Can Dashi PPT Skill export directly to PDF for emailing?',
        a: 'Yes. Alongside editable PowerPoint (.pptx) and HTML, it exports clean 16:9 PDFs.',
      },
    ],
  },
  'academic-pptx-defense': {
    title: 'Academic PPTX (Thesis Defense, Seminars & Conferences)',
    shortDesc:
      'Academic presentation skill (~1.8K Stars, MIT) for thesis defenses and conference talks enforcing action titles and citation rigor.',
    summary:
      'Pairs with Anthropic `pptx` skill to enforce structured scholarly arguments, exhibit discipline, and clean citations.',
    tldrAnswer:
      'Academic PPTX Skill (Gabberflast/academic-pptx-skill, ~1,800+ GitHub Stars, MIT license) specializes in thesis defenses, doctoral seminars, and conference talks, enforcing takeaway Action Titles, exhibit discipline, and strict citation standards.',
    primaryTag: '1.8K Stars • Defense',
    tags: ['Thesis Defense', 'Academic PPTX', 'Conference', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Use this before thesis defense to distill 60 pages of text into 14 crisp slides without dumping paragraphs onto slides.',
    benefitNote: 'Unlock the official MIT GitHub link (~1.8K Stars) with 10 VNE Points.',
    useCases: [
      'Convert dissertations and theses into 12-15 defense committee slides.',
      'Build conference talks and grant briefings with strict citation discipline.',
    ],
    pros: ['Enforces takeaway Action Titles instead of generic labels like "Results".'],
    limits: ['Works best alongside Anthropic `pptx` skill for final `.pptx` rendering.'],
    steps: [
      'Unlock with 10 VNE Points to access `Gabberflast/academic-pptx-skill`.',
      'Install alongside `anthropics/skills` (pptx) or load SKILL.md into Gemini/Claude.',
      'Attach your thesis abstract and generate the defense deck.',
    ],
    faqs: [
      {
        q: 'What is an Action Title on an academic slide?',
        a: 'Instead of a generic heading like "Regression Results", an Action Title states the finding directly—e.g., "Digital trust increases FinTech adoption by 34% (p < 0.01)".',
      },
    ],
  },
  'slides-maker-editable-pptx': {
    title: 'Slides Maker: Papers -> PPTX Native Charts & Animations',
    shortDesc:
      'Converts papers, code, and docs into natively editable PPTX (~733 Stars, MIT) with native charts, equations, speaker notes, and critic review.',
    summary:
      'Includes click-build animations and an independent critic review pass before delivering the final PowerPoint deck.',
    tldrAnswer:
      'Slides Maker (addsumtech/slides_maker, ~733+ GitHub Stars, MIT license) transforms papers, codebases, and docs into natively editable PowerPoint (.pptx) decks complete with native charts, math equations, speaker notes, click-build animations, and critic review.',
    primaryTag: '733 Stars • Native PPTX',
    tags: ['Native Charts', 'Equations', 'Speaker Notes', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Ideal for faculty and PhD researchers needing editable PowerPoint charts and math equations from papers.',
    benefitNote: 'Unlock the official MIT GitHub link (~733 Stars) with 10 VNE Points.',
    useCases: [
      'Turn PDF papers or technical docs into lecture decks with speaker notes.',
      'Generate native PowerPoint charts and mathematical equations.',
    ],
    pros: ['Runs an independent critic review pass to catch layout flaws before delivery.'],
    limits: ['Requires a Python/Node runtime capable of executing PPTX generation scripts.'],
    steps: [
      'Unlock with 10 VNE Points to view `addsumtech/slides_maker`.',
      'Install via `npx skills add addsumtech/slides_maker`.',
      'Supply your source paper or notes to build the `.pptx` deck.',
    ],
    faqs: [
      {
        q: 'Does Slides Maker generate Speaker Notes automatically?',
        a: 'Yes. Each slide can include structured speaker notes to help lecturers and students rehearse delivery.',
      },
    ],
  },
  'consulting-mck-ppt-design': {
    title: 'Consulting PPT Design System (70 McKinsey / BCG Layouts)',
    shortDesc:
      'Consulting-grade PowerPoint system (~361+ Stars, Apache-2.0 & MIT): 70 flat-design python-pptx layouts, Pyramid Principle, and Storyline.',
    summary:
      'Unites `likaku/Mck-ppt-design-skill` (70 layouts) and `andreworia/claude-powerpoint-skills` (12 board-ready deck skills).',
    tldrAnswer:
      'Consulting PPT Design System combines likaku/Mck-ppt-design-skill and andreworia/claude-powerpoint-skills to deliver 70 McKinsey/BCG-style flat PowerPoint layouts alongside 12 executive storyline, chart selection, and action-title review workflows.',
    primaryTag: '70 Consulting Layouts',
    tags: ['McKinsey Style', 'Consulting Deck', 'python-pptx', 'Apache-2.0'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Business, Finance, and Marketing students in case competitions can use these 70 layouts for crisp consulting decks.',
    benefitNote: 'Unlock both official consulting PowerPoint repositories with 10 VNE Points.',
    useCases: [
      'Build corporate strategy, market sizing, and executive recommendation decks.',
      'Apply Pyramid Principle storylines and consulting chart patterns (Waterfall, 2x2 Matrix).',
    ],
    pros: ['70 clean flat-design `python-pptx` layouts built for high-clarity executive slides.'],
    limits: ['Requires concise data and clear takeaways to avoid overcrowding boxes.'],
    steps: [
      'Unlock with 10 VNE Points to access `likaku/Mck-ppt-design-skill` and `andreworia/claude-powerpoint-skills`.',
      'Install into Claude Code/Antigravity or paste SKILL.md into Gemini/ChatGPT.',
      'Pick matching layouts (2x2 Matrix, Waterfall, Roadmap) and export `.pptx`.',
    ],
    faqs: [
      {
        q: 'Are these consulting layouts suitable for corporate and university case competitions?',
        a: 'Yes. Flat-design Pyramid Principle slides with clear 2x2 matrices and data exhibits are the gold standard in management consulting.',
      },
    ],
  },
  'brand-docs-pptx-templates': {
    title: 'BrandDocs & Marp Slides (Preserve Existing PPTX Templates)',
    shortDesc:
      'Learns your existing PowerPoint (.pptx) templates to generate on-brand decks (~314+ Stars, MIT) plus Marp Markdown Slides.',
    summary:
      'Combines `ferdinandobons/brand-docs` (template-preserving `.pptx/.docx/.xlsx`) and `robonuggets/marp-slides` (22 curated Marp decks).',
    tldrAnswer:
      'BrandDocs & Marp Slides unites ferdinandobons/brand-docs (~314 Stars, MIT) and robonuggets/marp-slides (~336 Stars) so AI agents preserve your university or company PowerPoint Slide Master, logos, fonts, and colors—plus fast Markdown-to-Slides via Marp.',
    primaryTag: 'Keep Brand Template',
    tags: ['PPTX Template', 'Brand Kit', 'Marp Slides', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'When your university or company mandates an official `.pptx` Slide Master, use BrandDocs so AI preserves every logo and color.',
    benefitNote: 'Unlock both BrandDocs and Marp Slides repositories with 10 VNE Points.',
    useCases: [
      'Populate existing branded `.pptx` templates while preserving Slide Masters and logos.',
      'Convert Markdown lecture outlines into clean slide decks using Marp CLI.',
    ],
    pros: ['Preserves 100% of existing corporate/university brand styles and master layouts.'],
    limits: ['Requires a clean input `template.pptx` with properly configured Slide Masters.'],
    steps: [
      'Unlock with 10 VNE Points to access `ferdinandobons/brand-docs` and `robonuggets/marp-slides`.',
      'Install via `/plugin marketplace add ferdinandobons/brand-docs`.',
      'Provide your `template.pptx` and prompt the agent to generate new slides on-brand.',
    ],
    faqs: [
      {
        q: 'Does BrandDocs preserve logos and footers from my existing Slide Master?',
        a: 'Yes. It inspects the underlying XML structure of your template `.pptx` so logos, fonts, and master layouts stay intact.',
      },
    ],
  },
};
