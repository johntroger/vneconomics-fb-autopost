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
  "viet-nhu-nguoi-vietnamese-humanizer": {
    title: "Viet Nhu Nguoi: Vietnamese Humanizer",
    shortDesc: "Anti-AI-voice skill for Vietnamese: slide titles that state the point, correct forms of address in email, no filler openers.",
    summary: "Natural Vietnamese writing rules for Claude Code, Codex and Cursor, shipped with an 87-case benchmark according to the README.",
    tldrAnswer: "Viet Nhu Nguoi (anhnx000/viet-nhu-nguoi) is an open-source GitHub repository with 88 stars (as of 2026-12-09) under the MIT license. Anti-AI-voice skill for Vietnamese: slide titles that state the point, correct forms of address in email, no filler openers.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Run it after the AI draft is done, then reread once yourself: it removes machine tone but cannot supply your own ideas.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish AI-drafted Vietnamese emails, reports and posts so they read less machine-made.",
      "Turn generic slide titles into conclusion-first headlines.",
      "Review student writing for common AI-writing tells."
    ],
    pros: [
      "Written specifically for Vietnamese, with a Vietnamese README.",
      "Builds on Wikipedia's Signs of AI writing guide and blader/humanizer."
    ],
    limits: [
      "New repository (created 11/2026) with a small user base; review the examples before using it on important documents.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `anhnx000/viet-nhu-nguoi` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Viet Nhu Nguoi use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Viet Nhu Nguoi?",
        a: "No. This page summarizes the README of anhnx000/viet-nhu-nguoi and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "vietnamese-language-skill-trussary": {
    title: "Vietnamese Language Skill (Trussary)",
    shortDesc: "Five skills that make Claude write Vietnamese like a working professional: no translationese, correct pronouns, natural CTAs, flags on absolute ad claims.",
    summary: "Fixes the translated-English feel of AI Vietnamese; per the README it also covers currency formatting and ad wording that may break Vietnamese law.",
    tldrAnswer: "Vietnamese Language Skill (Trussary) (trussary/vietnamese-language-skill) is an open-source GitHub repository with 108 stars (as of 2026-12-09) under the MIT license. Five skills that make Claude write Vietnamese like a working professional: no translationese, correct pronouns, natural CTAs, flags on absolute ad claims.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Marketing students should compare outputs before and after the skill to learn natural Vietnamese CTAs.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write Vietnamese Facebook ads and landing pages without machine-translated phrasing.",
      "Check ad copy for absolute claims such as best or number one.",
      "Format prices and units the Vietnamese way."
    ],
    pros: [
      "Targets the most common errors AI makes in Vietnamese.",
      "Vietnamese README with before-and-after examples per skill."
    ],
    limits: [
      "Legal flags are reminders only and do not replace checking current advertising regulations.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `trussary/vietnamese-language-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vietnamese Language Skill (Trussary) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vietnamese Language Skill (Trussary)?",
        a: "No. This page summarizes the README of trussary/vietnamese-language-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "kit-viet-mochistudio": {
    title: "Kit Viet: Vietnamese Agent Kit for 20 Professions",
    shortDesc: "Packaged professional workflows for people working in Vietnam: accounting, HR, construction, legal and more, with skills and permission-scoped assistants.",
    summary: "According to the README, each profession kit pairs task skills with assistants split into collector, executor, gatekeeper and coordinator roles.",
    tldrAnswer: "Kit Viet (mochistudio-vn/kitviet) is an open-source GitHub repository with 25 stars (as of 2026-12-09) under the MIT license. Packaged professional workflows for people working in Vietnam: accounting, HR, construction, legal and more, with skills and permission-scoped assistants.",
    languageLabel: "Vietnamese",
    adviceStudent: "Install only the profession kit you need; the repository holds more than 1,400 SKILL.md files.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draft contracts, job descriptions and receivable reconciliations with ready workflows.",
      "Show students how a professional workflow becomes an AI agent.",
      "Let small businesses trial department-level AI assistants."
    ],
    pros: [
      "Written in Vietnamese for Vietnamese business contexts.",
      "Clear assistant permissions: read-only, draft-only, report-only."
    ],
    limits: [
      "Very new repository (created 11/2026) with few stars; the README also mentions a paid Pro edition.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mochistudio-vn/kitviet` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Kit Viet use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Kit Viet?",
        a: "No. This page summarizes the README of mochistudio-vn/kitviet and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "humanizer-blader": {
    title: "Humanizer (blader)",
    shortDesc: "Rewrites AI-generated English so it reads as human-written without changing the meaning, based on Wikipedia's Signs of AI writing.",
    summary: "A widely used rewriting skill; the README cites a blind test where judges preferred its rewrite 16 out of 16 times.",
    tldrAnswer: "Humanizer (blader) (blader/humanizer) is an open-source GitHub repository with 78,628 stars (as of 2026-12-09) under the MIT license. Rewrites AI-generated English so it reads as human-written without changing the meaning, based on Wikipedia's Signs of AI writing.",
    languageLabel: "English",
    adviceStudent: "Do not use it to hide AI use in academic submissions; follow your institution's AI disclosure rules.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish AI-drafted LinkedIn posts and English emails.",
      "Strip cliches from English manuscript drafts.",
      "Teach students to recognize AI-writing tells."
    ],
    pros: [
      "Large community and frequent updates.",
      "Clear before-and-after examples in the README."
    ],
    limits: [
      "Optimized for English; for Vietnamese use the Viet Nhu Nguoi skill.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `blader/humanizer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Humanizer (blader) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Humanizer (blader)?",
        a: "No. This page summarizes the README of blader/humanizer and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "last30days-social-research": {
    title: "/last30days: 30-Day Social Trend Research",
    shortDesc: "Researches any topic across Reddit, X, YouTube, TikTok and more over the last 30 days, ranked by real engagement rather than editors.",
    summary: "A social research skill for agents, with READMEs in many languages including Simplified Chinese.",
    tldrAnswer: "/last30days (mvanhorn/last30days-skill) is an open-source GitHub repository with 82,621 stars (as of 2026-12-09) under the MIT license. Researches any topic across Reddit, X, YouTube, TikTok and more over the last 30 days, ranked by real engagement rather than editors.",
    languageLabel: "English (multilingual README)",
    adviceStudent: "Use it for ideas and early signals, then verify the numbers at the original source.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Spot topics people are discussing before planning content.",
      "Summarize user opinions on a product or brand.",
      "Gather current examples for marketing lectures."
    ],
    pros: [
      "Very popular and actively maintained.",
      "Documented install through the Claude Code plugin marketplace."
    ],
    limits: [
      "Results depend on platform access; verify sources before citing.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mvanhorn/last30days-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does /last30days use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested /last30days?",
        a: "No. This page summarizes the README of mvanhorn/last30days-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "claude-blog-agricidaniel": {
    title: "Claude Blog: Researched SEO/GEO Blog Writer",
    shortDesc: "Blog writer that researches current sources, writes answer-first, checks on-page SEO, scores each post out of 100 and runs five delivery gates.",
    summary: "A 32-skill blog suite from the author of Claude SEO (already listed), aiming at Google rankings and citations in ChatGPT, Perplexity and AI Overviews.",
    tldrAnswer: "Claude Blog (AgriciDaniel/claude-blog) is an open-source GitHub repository with 3,045 stars (as of 2026-12-09) under the MIT license. Blog writer that researches current sources, writes answer-first, checks on-page SEO, scores each post out of 100 and runs five delivery gates.",
    languageLabel: "English",
    adviceStudent: "Pair it with Claude SEO: one audits the site, the other writes content to fill the gaps.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write long, sourced blog posts for business websites.",
      "Build topic clusters for an SEO strategy.",
      "Score and fix old posts before republishing."
    ],
    pros: [
      "Same ecosystem as Claude SEO, so the two combine easily.",
      "Includes an independent reviewer step that scores each post."
    ],
    limits: [
      "Posts still need an editor to check facts, especially for the Vietnamese market.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AgriciDaniel/claude-blog` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Blog use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Blog?",
        a: "No. This page summarizes the README of AgriciDaniel/claude-blog and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "claude-youtube-agricidaniel": {
    title: "Claude YouTube: Channel Growth Skill",
    shortDesc: "Fourteen commands for YouTube creators: channel audits, video SEO, retention-focused scripts, thumbnail briefs and Shorts optimization.",
    summary: "A YouTube growth consultant skill; the README marks it as Beta.",
    tldrAnswer: "Claude YouTube (AgriciDaniel/claude-youtube) is an open-source GitHub repository with 967 stars (as of 2026-12-09) under the MIT license. Fourteen commands for YouTube creators: channel audits, video SEO, retention-focused scripts, thumbnail briefs and Shorts optimization.",
    languageLabel: "English",
    adviceStudent: "Lecturers running teaching channels can start with the script and thumbnail commands.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a YouTube channel and suggest improvements.",
      "Write hook-first scripts for lecture videos.",
      "Plan a content calendar and optimize titles and descriptions."
    ],
    pros: [
      "Covers both channel strategy and individual videos.",
      "Ships with channel templates and reference guides."
    ],
    limits: [
      "Marked Beta with possible breaking changes before 1.0; no update in about eight months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AgriciDaniel/claude-youtube` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude YouTube use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude YouTube?",
        a: "No. This page summarizes the README of AgriciDaniel/claude-youtube and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "marketing-engineering-skills-ryze": {
    title: "Marketing Engineering Skills (Ryze AI)",
    shortDesc: "49 skills for Google Ads, Meta Ads, TikTok Ads and SEO, each with an input contract, data checks and written thresholds.",
    summary: "Per the README, each skill states when to use it, which export it needs, and asks rather than estimates when a column is missing.",
    tldrAnswer: "Marketing Engineering Skills (Ryze AI) (Ryze-AI-Adgent/marketing-engineering-skills) is an open-source GitHub repository with 9,277 stars (as of 2026-12-09) under the No license file (all rights reserved) license. 49 skills for Google Ads, Meta Ads, TikTok Ads and SEO, each with an input contract, data checks and written thresholds.",
    languageLabel: "English",
    adviceStudent: "Read it to learn skill design, but do not copy its content into your own products without a license.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze Google Ads and Meta Ads exports with a fixed process.",
      "Teach marketing-as-engineering thinking.",
      "Standardize weekly ad reports."
    ],
    pros: [
      "Tightly structured skills with their own writing standard.",
      "Covers many ad platforms."
    ],
    limits: [
      "No LICENSE file, so copying, modifying or redistributing it is not legally permitted; the README promotes the Ryze MCP service.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Ryze-AI-Adgent/marketing-engineering-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Marketing Engineering Skills (Ryze AI) use, and can it be used commercially?",
        a: "The repository has no LICENSE file. By default the author keeps all rights: you can view and fork it on GitHub under GitHub's terms, but may not copy, modify or redistribute its content without the author's permission."
      },
      {
        q: "Has VNEconomics tested Marketing Engineering Skills (Ryze AI)?",
        a: "No. This page summarizes the README of Ryze-AI-Adgent/marketing-engineering-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "book-to-skill": {
    title: "Book to Skill",
    shortDesc: "Turns books and PDFs into structured skills (frameworks, rules, per-chapter files) that an agent reads on demand to answer from the text.",
    summary: "Condenses a document into structure rather than a summary; the README states answer accuracy has not been measured yet.",
    tldrAnswer: "Book to Skill (virgiliojr94/book-to-skill) is an open-source GitHub repository with 40,050 stars (as of 2026-12-09) under the MIT license. Turns books and PDFs into structured skills (frameworks, rules, per-chapter files) that an agent reads on demand to answer from the text.",
    languageLabel: "English",
    adviceStudent: "Best suited to textbooks and lecture notes you wrote yourself, to avoid copyright issues.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn your own textbook into a revision assistant for students.",
      "Build a quick-reference assistant for a specialist book.",
      "Extract the theoretical framework from long material."
    ],
    pros: [
      "Works in file mode without MCP.",
      "Chapter-level files so the agent reads only what it needs."
    ],
    limits: [
      "Answer accuracy is not yet measured per the README; use only material you have rights to.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `virgiliojr94/book-to-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Book to Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Book to Skill?",
        a: "No. This page summarizes the README of virgiliojr94/book-to-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "drawio-skill": {
    title: "Draw.io Skill: Text to Editable Diagrams",
    shortDesc: "Creates editable .drawio diagrams from text, Mermaid or whiteboard photos, then self-checks for overlaps and clipped labels.",
    summary: "An architecture and concept diagram skill; the README lists mindmap, gantt and timeline support via Mermaid.",
    tldrAnswer: "Draw.io Skill (Agents365-ai/drawio-skill) is an open-source GitHub repository with 11,204 stars (as of 2026-12-09) under the MIT license. Creates editable .drawio diagrams from text, Mermaid or whiteboard photos, then self-checks for overlaps and clipped labels.",
    languageLabel: "English / Chinese README",
    adviceStudent: "Describe variables, hypotheses and arrow directions precisely to get an accurate research model diagram.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draw research models and theoretical frameworks for theses.",
      "Turn classroom whiteboard photos into digital diagrams.",
      "Draw process diagrams for lectures and reports."
    ],
    pros: [
      "Outputs .drawio files you can keep editing by hand.",
      "Self-checks the exported image and fixes layout issues."
    ],
    limits: [
      "Needs draw.io desktop or CLI for export; the README notes some features require draw.io 30 or later.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Agents365-ai/drawio-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Draw.io Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Draw.io Skill?",
        a: "No. This page summarizes the README of Agents365-ai/drawio-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "prompt-master": {
    title: "Prompt Master",
    shortDesc: "Writes precise prompts for many AI tools such as ChatGPT, Midjourney, Cursor and Sora, cutting down on re-prompting.",
    summary: "The README recommends downloading the repo as a ZIP and uploading it under Skills on claude.ai, no command line needed.",
    tldrAnswer: "Prompt Master (nidhinjs/prompt-master) is an open-source GitHub repository with 16,749 stars (as of 2026-12-09) under the MIT license. Writes precise prompts for many AI tools such as ChatGPT, Midjourney, Cursor and Sora, cutting down on re-prompting.",
    languageLabel: "English",
    adviceStudent: "State the audience, goal and output format clearly so the skill writes a tighter prompt.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help AI beginners write better image, video and code prompts.",
      "Let lecturers prepare prompt templates for assignments.",
      "Standardize shared prompts in a team."
    ],
    pros: [
      "Installs on claude.ai without Claude Code.",
      "Supports a very wide list of AI tools."
    ],
    limits: [
      "Prompt quality still depends on the goal and context you provide.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nidhinjs/prompt-master` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Prompt Master use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Prompt Master?",
        a: "No. This page summarizes the README of nidhinjs/prompt-master and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "planning-with-files": {
    title: "Planning with Files",
    shortDesc: "Makes the agent write its plan, findings and progress to three Markdown files so work can resume after the context is cleared.",
    summary: "A context management skill for long projects using task_plan.md, findings.md and progress.md per the README.",
    tldrAnswer: "Planning with Files (OthmanAdi/planning-with-files) is an open-source GitHub repository with 28,450 stars (as of 2026-12-09) under the MIT license. Makes the agent write its plan, findings and progress to three Markdown files so work can resume after the context is cleared.",
    languageLabel: "English",
    adviceStudent: "Read progress.md each morning to see what the agent did the day before.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Keep multi-day vibe coding projects on track.",
      "Log a data analysis process done with AI.",
      "Hand work over between sessions."
    ],
    pros: [
      "Simple: plain Markdown files only.",
      "Supports many agents, including Antigravity and Gemini CLI."
    ],
    limits: [
      "The README carries sponsor ads; clean up plan files when the project ends.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `OthmanAdi/planning-with-files` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Planning with Files use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Planning with Files?",
        a: "No. This page summarizes the README of OthmanAdi/planning-with-files and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "n8n-skills": {
    title: "n8n Skills",
    shortDesc: "Fourteen skills that teach agents to build production-ready n8n workflows, used with the author's n8n-mcp server.",
    summary: "Includes an always-on router skill and a hooks layer that help agents avoid common n8n workflow mistakes, per the README.",
    tldrAnswer: "n8n Skills (czlonkowski/n8n-skills) is an open-source GitHub repository with 6,776 stars (as of 2026-12-09) under the MIT license. Fourteen skills that teach agents to build production-ready n8n workflows, used with the author's n8n-mcp server.",
    languageLabel: "English",
    adviceStudent: "Start with a small workflow such as RSS to Telegram before automating larger processes.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Automate posting, email and data sync with n8n.",
      "Teach digital economy students marketing automation.",
      "Fix and validate existing n8n workflows."
    ],
    pros: [
      "Same author as n8n-mcp, so the parts fit together.",
      "Validates node configuration and expressions."
    ],
    limits: [
      "Requires an n8n instance and n8n-mcp; the README mentions the author's paid consulting.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `czlonkowski/n8n-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does n8n Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested n8n Skills?",
        a: "No. This page summarizes the README of czlonkowski/n8n-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "hallmark-design-skill": {
    title: "Hallmark: Anti-AI-Slop Design Skill",
    shortDesc: "Design skill that deals themes from a catalog of fifty, builds around what the visitor came to do, and lints the page in a real browser for AI tells.",
    summary: "Made by Together AI; the README describes gates for contrast, focus, phone layout and invented facts.",
    tldrAnswer: "Hallmark (Nutlope/hallmark) is an open-source GitHub repository with 68,779 stars (as of 2026-12-09) under the MIT license. Design skill that deals themes from a catalog of fifty, builds around what the visitor came to do, and lints the page in a real browser for AI tells.",
    languageLabel: "English",
    adviceStudent: "Tell the skill who visits the page and what they came to do before choosing a theme.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build landing pages with a distinct look.",
      "Audit an existing site's interface.",
      "Teach students common design flaws of AI-made pages."
    ],
    pros: [
      "Fifty-theme catalog with sample pages.",
      "Checks in a real browser rather than guessing."
    ],
    limits: [
      "Geared to English pages; adjust fonts and copy for Vietnamese sites.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Nutlope/hallmark` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Hallmark use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Hallmark?",
        a: "No. This page summarizes the README of Nutlope/hallmark and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "unslop-ui-skill": {
    title: "Unslop: Fix Vibecoded UI",
    shortDesc: "Finds and fixes vibecoded UI tells: purple gradients, glows, emoji labels, shouty copy and uneven spacing.",
    summary: "A skill for Claude Code, Codex and Google Antigravity; the README documents installing it as a Claude Code plugin.",
    tldrAnswer: "Unslop (heydamir/unslop) is an open-source GitHub repository with 27,990 stars (as of 2026-12-09) under the CC-BY-4.0 license. Finds and fixes vibecoded UI tells: purple gradients, glows, emoji labels, shouty copy and uneven spacing.",
    languageLabel: "English",
    adviceStudent: "Run it on one page first and review the changes before applying it across the app.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Refresh the interface of an app built quickly with AI.",
      "Review UI before handing a product to a client.",
      "Illustrate design principles for students."
    ],
    pros: [
      "Supports Antigravity.",
      "Diagnoses first, then fixes, so changes are easy to follow."
    ],
    limits: [
      "CC-BY-4.0 license: commercial use allowed, attribution to the author required.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `heydamir/unslop` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Unslop use, and can it be used commercially?",
        a: "The repository uses CC-BY-4.0: you may use, share, adapt and use it commercially, but must credit the author and link the license."
      },
      {
        q: "Has VNEconomics tested Unslop?",
        a: "No. This page summarizes the README of heydamir/unslop and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "addyosmani-agent-skills": {
    title: "Agent Skills by Addy Osmani",
    shortDesc: "Twenty-six skills that package senior engineering workflows: spec, plan, build, test, review and ship.",
    summary: "Production-grade engineering skills from Addy Osmani, supporting many agents per the README.",
    tldrAnswer: "Agent Skills by Addy Osmani (addyosmani/agent-skills) is an open-source GitHub repository with 123,680 stars (as of 2026-12-09) under the MIT license. Twenty-six skills that package senior engineering workflows: spec, plan, build, test, review and ship.",
    languageLabel: "English",
    adviceStudent: "Pick the few skills for the stage you are in rather than installing all 26.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Move from vibe coding to a disciplined process.",
      "Teach IT students to write specs and tests before code.",
      "Align a small team on how to work with AI."
    ],
    pros: [
      "Well-known author in the web community.",
      "Covers the full development lifecycle."
    ],
    limits: [
      "Engineering-focused; not useful if you only write content.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `addyosmani/agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Agent Skills by Addy Osmani use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Agent Skills by Addy Osmani?",
        a: "No. This page summarizes the README of addyosmani/agent-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "vn-law-check": {
    title: "VN Law Check: Vietnamese Law Audit for Websites",
    shortDesc: "Agent scans website or app code and points to the file and line that may conflict with Vietnamese law (PDP Law 91/2025, e-commerce rules), citing the article.",
    summary: "Per the README it covers Personal Data Protection Law 91/2025/QH15, Decree 356/2025 and other new digital regulations.",
    tldrAnswer: "VN Law Check (mhfed/vn-law-check) is an open-source GitHub repository with 527 stars (as of 2026-12-09) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Agent scans website or app code and points to the file and line that may conflict with Vietnamese law (PDP Law 91/2025, e-commerce rules), citing the article.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Treat the output as questions for a lawyer, not as a legal conclusion.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Let online shops review data collection forms and privacy policies.",
      "Teach digital economy students website compliance.",
      "Build a fix list before launching a product."
    ],
    pros: [
      "Targets Vietnam's new digital legal framework.",
      "Points to exact locations in code."
    ],
    limits: [
      "Not legal advice; the legal content has not been verified by VNEconomics.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mhfed/vn-law-check` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does VN Law Check use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested VN Law Check?",
        a: "No. This page summarizes the README of mhfed/vn-law-check and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "awesome-finance-skills": {
    title: "Awesome Finance Skills",
    shortDesc: "Ten finance skills: real-time news, stock data, sentiment analysis, logic visualization and market prediction.",
    summary: "A plug-and-play finance skill collection with an English and Chinese README.",
    tldrAnswer: "Awesome Finance Skills (RKiding/Awesome-finance-skills) is an open-source GitHub repository with 3,157 stars (as of 2026-12-09) under the Apache-2.0 license. Ten finance skills: real-time news, stock data, sentiment analysis, logic visualization and market prediction.",
    languageLabel: "English / Chinese",
    adviceStudent: "Use for learning only; do not treat predictions as investment advice.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Summarize news and sentiment for a ticker.",
      "Demonstrate AI-assisted financial analysis in class.",
      "Map how news may affect price."
    ],
    pros: [
      "Business-friendly Apache-2.0 license.",
      "Bilingual README."
    ],
    limits: [
      "No update in about eight months; focused on Chinese and US markets with no Vietnamese stock data.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `RKiding/Awesome-finance-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Awesome Finance Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Awesome Finance Skills?",
        a: "No. This page summarizes the README of RKiding/Awesome-finance-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "vietnamese-docs-style": {
    title: "Vietnamese Docs Style: Vietnamese-Standard DOCX",
    shortDesc: "Skill and Python CLI that create, fill and check .docx files to Vietnamese standards such as Decree 30 administrative format, A4 and standard fonts.",
    summary: "The README lists typical AI Word export mistakes (Letter paper, Arial, blue headings) and reports 121/121 automated tests passing.",
    tldrAnswer: "Vietnamese Docs Style (bGiaHuy/vietnamese-docs-style) is an open-source GitHub repository with 18 stars (as of 2026-12-09) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Skill and Python CLI that create, fill and check .docx files to Vietnamese standards such as Decree 30 administrative format, A4 and standard fonts.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Try it first on a document template you know well.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draft official letters and decisions in the correct format.",
      "Standardize faculty templates and minutes.",
      "Check AI-generated Word files before signing."
    ],
    pros: [
      "Targets Vietnamese administrative document needs.",
      "Automated tests and a bilingual README."
    ],
    limits: [
      "Few stars and early-stage; still compare against your organization's own format rules.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `bGiaHuy/vietnamese-docs-style` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vietnamese Docs Style use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vietnamese Docs Style?",
        a: "No. This page summarizes the README of bGiaHuy/vietnamese-docs-style and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "vietnamese-writing-skills-longhang": {
    title: "Vietnamese Writing Skills",
    shortDesc: "Four skills for editing Vietnamese prose: more natural phrasing, translation cleanup, grammar checks, facts unchanged.",
    summary: "Per the README the product is called Vietnamese Writing Skills and ships with a web app and an AI-writing pattern catalog.",
    tldrAnswer: "Vietnamese Writing Skills (longhang2004/vietnamese-humanizer) is an open-source GitHub repository with 87 stars (as of 2026-12-09) under the MIT license. Four skills for editing Vietnamese prose: more natural phrasing, translation cleanup, grammar checks, facts unchanged.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Use the translation cleanup skill when adapting English material for Vietnamese students.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Clean up machine translations into Vietnamese.",
      "Check grammar in articles and reports.",
      "Polish AI text without changing numbers."
    ],
    pros: [
      "Web app usable without code.",
      "Split into task-specific skills."
    ],
    limits: [
      "Overlaps with Viet Nhu Nguoi; try both and choose.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `longhang2004/vietnamese-humanizer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vietnamese Writing Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vietnamese Writing Skills?",
        a: "No. This page summarizes the README of longhang2004/vietnamese-humanizer and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "ducpt-skills": {
    title: "DUCPT Skills: 14 Skills for One-Person Companies",
    shortDesc: "Fourteen skills for one-person companies: Vietnamese transcript cleanup, copy polishing, YouTube titles, Pinterest pins, mind maps.",
    summary: "A Vietnamese author's skill set with a bilingual README, for people running a business alone with AI.",
    tldrAnswer: "DUCPT Skills (ducdg88/ducpt-skills) is an open-source GitHub repository with 12 stars (as of 2026-12-09) under the MIT license. Fourteen skills for one-person companies: Vietnamese transcript cleanup, copy polishing, YouTube titles, Pinterest pins, mind maps.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Good for student founders and freelancers building a content workflow.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Clean up Vietnamese transcripts from videos and podcasts.",
      "Write YouTube titles and Pinterest pins.",
      "Build mind maps for business ideas."
    ],
    pros: [
      "Vietnamese author who knows the local creator context.",
      "Each skill maps to one concrete job."
    ],
    limits: [
      "Very few stars (12) and newly released.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ducdg88/ducpt-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does DUCPT Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested DUCPT Skills?",
        a: "No. This page summarizes the README of ducdg88/ducpt-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "tronghieu-agent-skills": {
    title: "Agent Skills by tronghieu",
    shortDesc: "Nineteen method-driven skills for people who use AI to decide, run projects, analyze evidence, and produce documents and slides.",
    summary: "README in English, Vietnamese and Chinese; designed for active collaborators who supply real context.",
    tldrAnswer: "Agent Skills by tronghieu (tronghieu/agent-skills) is an open-source GitHub repository with 132 stars (as of 2026-12-09) under the MIT license. Nineteen method-driven skills for people who use AI to decide, run projects, analyze evidence, and produce documents and slides.",
    languageLabel: "English / Vietnamese / Chinese",
    adviceStudent: "Lecturers can use the critical thinking skill as a frame for case analysis assignments.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze strategy and evaluate business options.",
      "Practice critical thinking when reading research.",
      "Produce structured documents and slides."
    ],
    pros: [
      "Vietnamese README for local learners.",
      "Focuses on methods rather than prompt tricks."
    ],
    limits: [
      "Small community so far (about 130 stars).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tronghieu/agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Agent Skills by tronghieu use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Agent Skills by tronghieu?",
        a: "No. This page summarizes the README of tronghieu/agent-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "claude-ads-paid-media": {
    title: "Paid Ads (Claude Ads)",
    shortDesc: "Paid-media operations plugin for 12 platforms (Google, Meta, YouTube, TikTok, LinkedIn and more): waste and budget analysis, read-only by default.",
    summary: "Per the README it never changes live ad accounts without approval, a diff preview and rollback checks.",
    tldrAnswer: "Paid Ads (Claude Ads) (AgriciDaniel/claude-ads) is an open-source GitHub repository with 11,654 stars (as of 2026-12-09) under the MIT license. Paid-media operations plugin for 12 platforms (Google, Meta, YouTube, TikTok, LinkedIn and more): waste and budget analysis, read-only by default.",
    languageLabel: "English",
    adviceStudent: "Start with CSV exports from the ad account before connecting APIs.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit ad accounts from exports or API data.",
      "Find wasted spend and suggest budget allocation.",
      "Teach students to read multi-platform ad data."
    ],
    pros: [
      "Same author as Claude SEO, already listed.",
      "Safe: read-only by default."
    ],
    limits: [
      "Live data connections need API keys for each ad platform.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AgriciDaniel/claude-ads` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Paid Ads (Claude Ads) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Paid Ads (Claude Ads)?",
        a: "No. This page summarizes the README of AgriciDaniel/claude-ads and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "social-media-research-skills": {
    title: "Social Media Research Skills",
    shortDesc: "Thirteen social research skills: outlier posts, comment mining, transcript summaries, competitor teardowns and ad libraries.",
    summary: "Covers TikTok, Instagram, YouTube, Reddit, X, LinkedIn, Facebook, Threads and more per the README, powered by ScrapeCreators data.",
    tldrAnswer: "Social Media Research Skills (ScrapeCreators/social-media-research-skills) is an open-source GitHub repository with 9,126 stars (as of 2026-12-09) under the MIT license. Thirteen social research skills: outlier posts, comment mining, transcript summaries, competitor teardowns and ad libraries.",
    languageLabel: "English",
    adviceStudent: "Check API costs before running large research jobs.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze competitor content on TikTok and Facebook.",
      "Mine comments for customer pain points.",
      "See which ads competitors are running."
    ],
    pros: [
      "Complete research workflows, not just API calls.",
      "Very broad platform coverage."
    ],
    limits: [
      "Requires a ScrapeCreators API key (third-party service).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ScrapeCreators/social-media-research-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Social Media Research Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Social Media Research Skills?",
        a: "No. This page summarizes the README of ScrapeCreators/social-media-research-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "social-media-skills-106": {
    title: "Social Media Skills (106 Skills)",
    shortDesc: "106 free social media skills: learn brand voice, plan the content calendar, write LinkedIn posts, script Reels, analyze results.",
    summary: "Covers strategy, writing, video, design, platform growth, publishing and analytics per the README.",
    tldrAnswer: "Social Media Skills (106 Skills) (social-media-skills/skills) is an open-source GitHub repository with 529 stars (as of 2026-12-09) under the MIT license. 106 free social media skills: learn brand voice, plan the content calendar, write LinkedIn posts, script Reels, analyze results.",
    languageLabel: "English",
    adviceStudent: "Install the skills for the platforms you use most first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan a month of page content.",
      "Script Reels and TikToks that hold attention.",
      "Let students practice running a social channel."
    ],
    pros: [
      "Large, task-specific skill set.",
      "No paid service required per the README."
    ],
    limits: [
      "Examples target English-speaking markets; adapt for Vietnamese audiences.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `social-media-skills/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Social Media Skills (106 Skills) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Social Media Skills (106 Skills)?",
        a: "No. This page summarizes the README of social-media-skills/skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "contentskills-blotato": {
    title: "ContentSkills (Blotato)",
    shortDesc: "Agent writes a vertical video storyboard, sends a preview link for your notes and approval, then renders; plus brief, hook, grader and scheduling skills.",
    summary: "Includes the theme, effect, transition and sound library and the rendering pipeline per the README.",
    tldrAnswer: "ContentSkills (Blotato) (blotato/contentskills) is an open-source GitHub repository with 597 stars (as of 2026-12-09) under the MIT license. Agent writes a vertical video storyboard, sends a preview link for your notes and approval, then renders; plus brief, hook, grader and scheduling skills.",
    languageLabel: "English",
    adviceStudent: "Start with the hook and brand brief skills, then try video rendering.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make short videos for products and lectures.",
      "Write hooks and repurpose content across platforms.",
      "Schedule posts."
    ],
    pros: [
      "Human approval step before rendering.",
      "Frequently updated."
    ],
    limits: [
      "The README mentions credits; publishing may require the Blotato service.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `blotato/contentskills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ContentSkills (Blotato) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ContentSkills (Blotato)?",
        a: "No. This page summarizes the README of blotato/contentskills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "meta-ads-analyzer": {
    title: "Meta Ads Analyzer",
    shortDesc: "Skill plus MCP server for Meta Ads analysis: Breakdown Effect, Learning Phase diagnostics and nine reference documents from Meta.",
    summary: "Analyzes performance at campaign, ad set and ad level per the README.",
    tldrAnswer: "Meta Ads Analyzer (mathiaschu/meta-ads-analyzer) is an open-source GitHub repository with 481 stars (as of 2026-12-09) under the MIT license. Skill plus MCP server for Meta Ads analysis: Breakdown Effect, Learning Phase diagnostics and nine reference documents from Meta.",
    languageLabel: "English",
    adviceStudent: "Cross-check conclusions with Meta's current help center.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Diagnose why Facebook Ads campaigns underperform.",
      "Explain the Breakdown Effect to students.",
      "Track campaigns in the Learning Phase."
    ],
    pros: [
      "Deep focus on one platform.",
      "Grounded in Meta's official documentation."
    ],
    limits: [
      "No update in about nine months; Meta Ads policies may have changed.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mathiaschu/meta-ads-analyzer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Meta Ads Analyzer use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Meta Ads Analyzer?",
        a: "No. This page summarizes the README of mathiaschu/meta-ads-analyzer and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "ai-marketing-suite-claude": {
    title: "AI Marketing Suite for Claude Code",
    shortDesc: "Fifteen marketing skills with parallel subagents: website marketing audits, copy, email sequences, content calendars, competitor analysis.",
    summary: "Aimed at agencies and people selling AI-powered marketing services per the README; same author as GEO SEO Claude, already listed.",
    tldrAnswer: "AI Marketing Suite for Claude Code (zubair-trabzada/ai-marketing-claude) is an open-source GitHub repository with 3,007 stars (as of 2026-12-09) under the MIT license. Fifteen marketing skills with parallel subagents: website marketing audits, copy, email sequences, content calendars, competitor analysis.",
    languageLabel: "English",
    adviceStudent: "Agency interns can use it to practice writing audit reports.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a client website's marketing.",
      "Write nurture email sequences.",
      "Prepare proposal reports for agency clients."
    ],
    pros: [
      "Parallel subagents make it fast.",
      "Outputs are shaped as client reports."
    ],
    limits: [
      "No update in about nine months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `zubair-trabzada/ai-marketing-claude` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Marketing Suite for Claude Code use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Marketing Suite for Claude Code?",
        a: "No. This page summarizes the README of zubair-trabzada/ai-marketing-claude and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "marketing-skills-kostja94": {
    title: "Marketing Skills by kostja94",
    shortDesc: "Library of marketing and SEO workflows for agents: technical and on-page SEO, research, content, channels, paid ads and launch strategy.",
    summary: "The README stresses that the agent needs real product context; the skills supply methods and checks.",
    tldrAnswer: "Marketing Skills by kostja94 (kostja94/marketing-skills) is an open-source GitHub repository with 1,178 stars (as of 2026-12-09) under the MIT license. Library of marketing and SEO workflows for agents: technical and on-page SEO, research, content, channels, paid ads and launch strategy.",
    languageLabel: "English",
    adviceStudent: "Install per task rather than the whole library.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan on-page SEO for a website.",
      "Build a product launch strategy.",
      "Serve as a methods reference for a digital marketing course."
    ],
    pros: [
      "Broad coverage in small task skills.",
      "Separates methods from project data."
    ],
    limits: [
      "Large (about 177 SKILL.md files); be selective when installing.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kostja94/marketing-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Marketing Skills by kostja94 use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Marketing Skills by kostja94?",
        a: "No. This page summarizes the README of kostja94/marketing-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "seo-skills-illyism": {
    title: "SEO Skills by Illyism",
    shortDesc: "Thirty-two SEO skills in SKILL.md format: technical SEO reviews, Ahrefs data work, content and page optimization.",
    summary: "SEO skills for Claude Code, Cursor and Codex; the README covers installing all or one at a time.",
    tldrAnswer: "SEO Skills by Illyism (Illyism/seo-skills) is an open-source GitHub repository with 2,355 stars (as of 2026-12-09) under the MIT license. Thirty-two SEO skills in SKILL.md format: technical SEO reviews, Ahrefs data work, content and page optimization.",
    languageLabel: "English",
    adviceStudent: "Pair with Claude SEO for both a full audit and item-level checks.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Review a site's technical SEO.",
      "Analyze Ahrefs exports.",
      "Optimize page content for a keyword."
    ],
    pros: [
      "Install skills individually.",
      "Frequently updated."
    ],
    limits: [
      "Some skills may need paid SEO tools such as Ahrefs.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Illyism/seo-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does SEO Skills by Illyism use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested SEO Skills by Illyism?",
        a: "No. This page summarizes the README of Illyism/seo-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "gtm-engineer-skills-aeo-geo": {
    title: "GTM Engineer Skills (AEO/GEO)",
    shortDesc: "Twelve AEO/GEO skills that ship concrete artifacts: brand DNA, keyword and GEO prompt clusters, content architecture, AI-citable charts, AEO audits.",
    summary: "The README argues the old Google playbook does not win in ChatGPT, Claude or Perplexity; each skill delivers a specific document.",
    tldrAnswer: "GTM Engineer Skills (AEO/GEO) (onvoyage-ai/gtm-engineer-skills) is an open-source GitHub repository with 1,391 stars (as of 2026-12-09) under the MIT license. Twelve AEO/GEO skills that ship concrete artifacts: brand DNA, keyword and GEO prompt clusters, content architecture, AI-citable charts, AEO audits.",
    languageLabel: "English",
    adviceStudent: "Digital marketing lecturers can use it to illustrate SEO versus GEO.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a strategy to get a brand cited by AI.",
      "Audit visibility in AI answers.",
      "Design a site's content architecture."
    ],
    pros: [
      "Focused on AEO/GEO.",
      "Clear output for each skill."
    ],
    limits: [
      "GEO impact is hard to measure and changes quickly across AI tools.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `onvoyage-ai/gtm-engineer-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does GTM Engineer Skills (AEO/GEO) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested GTM Engineer Skills (AEO/GEO)?",
        a: "No. This page summarizes the README of onvoyage-ai/gtm-engineer-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "affiliate-skills": {
    title: "Affiliate Skills",
    shortDesc: "Fifty-two affiliate marketing skills across eight stages: pick programs, scout trending content, write data-backed posts, build pages, track, optimize.",
    summary: "The README describes a closed loop from research to scaling, usable with many agents.",
    tldrAnswer: "Affiliate Skills (Affitor/affiliate-skills) is an open-source GitHub repository with 835 stars (as of 2026-12-09) under the MIT license. Fifty-two affiliate marketing skills across eight stages: pick programs, scout trending content, write data-backed posts, build pages, track, optimize.",
    languageLabel: "English",
    adviceStudent: "Follow affiliate disclosure rules when publishing.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Give students a clear affiliate workflow.",
      "Write data-backed product reviews.",
      "Track and optimize affiliate performance."
    ],
    pros: [
      "Complete eight-stage process.",
      "Works with many agents."
    ],
    limits: [
      "Many examples assume international affiliate programs; some steps may need API keys.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Affitor/affiliate-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Affiliate Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Affiliate Skills?",
        a: "No. This page summarizes the README of Affitor/affiliate-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "ecommerce-skills-nexscope": {
    title: "eCommerce Skills by Nexscope",
    shortDesc: "Free skills for Amazon, Shopify, eBay, Etsy, TikTok Shop and Walmart sellers: product research, marketing, supply chain and analytics.",
    summary: "An e-commerce skill set per the README, with about 160 SKILL.md files.",
    tldrAnswer: "eCommerce Skills by Nexscope (nexscope-ai/eCommerce-Skills) is an open-source GitHub repository with 1,666 stars (as of 2026-12-09) under the MIT license. Free skills for Amazon, Shopify, eBay, Etsy, TikTok Shop and Walmart sellers: product research, marketing, supply chain and analytics.",
    languageLabel: "English",
    adviceStudent: "Apply the product research method to Vietnam and swap in local data sources.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Research products before stocking.",
      "Write product descriptions and plan marketing.",
      "Illustrate e-commerce operations for students."
    ],
    pros: [
      "Covers many international marketplaces.",
      "Includes supply chain and analytics."
    ],
    limits: [
      "The README promotes Nexscope's paid MCP and APIs; no Shopee or Lazada support seen.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nexscope-ai/eCommerce-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does eCommerce Skills by Nexscope use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested eCommerce Skills by Nexscope?",
        a: "No. This page summarizes the README of nexscope-ai/eCommerce-Skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "journalism-skills-jamditis": {
    title: "Journalism Agent Skills",
    shortDesc: "Skills for journalists, researchers and academics: verification, data journalism, academic writing and communications.",
    summary: "The README links a docs site with an interactive skill browser; one repo serves Claude Code and Codex.",
    tldrAnswer: "Journalism Agent Skills (jamditis/claude-skills-journalism) is an open-source GitHub repository with 476 stars (as of 2026-12-09) under the MIT license. Skills for journalists, researchers and academics: verification, data journalism, academic writing and communications.",
    languageLabel: "English",
    adviceStudent: "Communication students can use the verification skill as a pre-publish checklist.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Verify claims before using them in lectures or articles.",
      "Do data journalism with public datasets.",
      "Support academic writing with citations."
    ],
    pros: [
      "Serves both media and academia.",
      "Thorough documentation."
    ],
    limits: [
      "Some skills, such as FOIA requests, apply only to the US.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `jamditis/claude-skills-journalism` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Journalism Agent Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Journalism Agent Skills?",
        a: "No. This page summarizes the README of jamditis/claude-skills-journalism and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "smart-illustrator": {
    title: "Smart Illustrator",
    shortDesc: "Detects where an article needs images and creates illustrations; draws concept diagrams with Excalidraw or Mermaid.",
    summary: "The README describes a three-engine system (Gemini, Excalidraw, Mermaid) and a cover style learning system.",
    tldrAnswer: "Smart Illustrator (axtonliu/smart-illustrator) is an open-source GitHub repository with 580 stars (as of 2026-12-09) under the MIT license. Detects where an article needs images and creates illustrations; draws concept diagrams with Excalidraw or Mermaid.",
    languageLabel: "English / Chinese",
    adviceStudent: "Use Excalidraw or Mermaid for diagrams if you have no Gemini key.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Add illustrations to blog posts and lectures.",
      "Draw hand-drawn concept diagrams.",
      "Create consistent covers for a series."
    ],
    pros: [
      "Finds where images belong automatically.",
      "Several drawing engines to choose from."
    ],
    limits: [
      "Image generation needs a Gemini API key; no update in about five months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `axtonliu/smart-illustrator` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Smart Illustrator use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Smart Illustrator?",
        a: "No. This page summarizes the README of axtonliu/smart-illustrator and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "web-asset-generator": {
    title: "Web Asset Generator",
    shortDesc: "Generates favicons, app icons and social sharing images from a logo, text or emoji through plain conversation with Claude.",
    summary: "A Claude Code skill producing ready-to-use web assets with format validation per the README.",
    tldrAnswer: "Web Asset Generator (alonw0/web-asset-generator) is an open-source GitHub repository with 548 stars (as of 2026-12-09) under the MIT license. Generates favicons, app icons and social sharing images from a logo, text or emoji through plain conversation with Claude.",
    languageLabel: "English",
    adviceStudent: "Prepare a transparent-background logo for better results.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Create a favicon set for a new site.",
      "Make Open Graph images for shared posts.",
      "Create icons for a prototype app."
    ],
    pros: [
      "Very simple, good for beginners.",
      "Also works on claude.ai per the README."
    ],
    limits: [
      "No update in about eleven months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `alonw0/web-asset-generator` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Web Asset Generator use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Web Asset Generator?",
        a: "No. This page summarizes the README of alonw0/web-asset-generator and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "book-to-course": {
    title: "Book to Course",
    shortDesc: "Turns a book (EPUB, PDF, HTML, DOCX, Markdown) into an interactive browser course: short lessons, quizzes and flashcards.",
    summary: "Per the README, courses include step-by-step lessons, worked examples, diagrams, animations, hinted quizzes, chapter tests and flashcards.",
    tldrAnswer: "Book to Course (sebastianhaba/book-to-course-skill) is an open-source GitHub repository with 89 stars (as of 2026-12-09) under the MIT license. Turns a book (EPUB, PDF, HTML, DOCX, Markdown) into an interactive browser course: short lessons, quizzes and flashcards.",
    languageLabel: "English",
    adviceStudent: "Review quiz questions before giving them to students; the AI may misread the author.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn lecture material into a self-study course.",
      "Create chapter review quizzes for a textbook.",
      "Learn a specialist book quickly."
    ],
    pros: [
      "Runs locally without an LMS.",
      "Includes both quizzes and flashcards."
    ],
    limits: [
      "Few stars (about 90); use only material you have rights to.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sebastianhaba/book-to-course-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Book to Course use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Book to Course?",
        a: "No. This page summarizes the README of sebastianhaba/book-to-course-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "bloomtutor": {
    title: "BloomTutor: Socratic AI Tutor",
    shortDesc: "Open-source Socratic AI tutor with adaptive lessons; use it as a terminal skill or self-host the web app.",
    summary: "The open-source edition of BloomTutor, inspired by Bloom's 2 Sigma effect of one-to-one tutoring.",
    tldrAnswer: "BloomTutor (Li-Evan/BloomTutor) is an open-source GitHub repository with 356 stars (as of 2026-12-09) under the MIT license. Open-source Socratic AI tutor with adaptive lessons; use it as a terminal skill or self-host the web app.",
    languageLabel: "English",
    adviceStudent: "Use it when you want deep understanding, not quick answers.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Self-study a new topic through dialogue.",
      "Ask questions while reading your own material.",
      "Let lecturers trial personalized tutoring."
    ],
    pros: [
      "Teaches through questions rather than handing over answers.",
      "Includes a self-hosted web app."
    ],
    limits: [
      "The README promotes courses on bloomtutor.app; the web app needs an AI model API key.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Li-Evan/BloomTutor` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does BloomTutor use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested BloomTutor?",
        a: "No. This page summarizes the README of Li-Evan/BloomTutor and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "learning-opportunities": {
    title: "Learning Opportunities",
    shortDesc: "After major work during AI coding, offers optional 10-15 minute exercises grounded in learning science to build real understanding.",
    summary: "A dynamic textbook approach using techniques such as prediction and generation per the README.",
    tldrAnswer: "Learning Opportunities (DrCatHicks/learning-opportunities) is an open-source GitHub repository with 2,625 stars (as of 2026-12-09) under the CC-BY-4.0 license. After major work during AI coding, offers optional 10-15 minute exercises grounded in learning science to build real understanding.",
    languageLabel: "English",
    adviceStudent: "Pair with the author's Learning Goal skill to set goals first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help IT students learn fundamentals while building.",
      "Help lecturers design learning activities where AI is allowed.",
      "Keep developers' skills sharp while using AI heavily."
    ],
    pros: [
      "Grounded in learning science research.",
      "Exercises are optional and do not block work."
    ],
    limits: [
      "CC-BY-4.0 license: commercial use allowed with attribution.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `DrCatHicks/learning-opportunities` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Learning Opportunities use, and can it be used commercially?",
        a: "The repository uses CC-BY-4.0: you may use, share, adapt and use it commercially, but must credit the author and link the license."
      },
      {
        q: "Has VNEconomics tested Learning Opportunities?",
        a: "No. This page summarizes the README of DrCatHicks/learning-opportunities and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "antivibe": {
    title: "AntiVibe: Learn What AI Writes",
    shortDesc: "Turns any code (AI-generated, legacy or otherwise) into educational deep dives or senior-level architecture audits.",
    summary: "A code learning and audit framework for Claude Code explaining what code does and why, per the README.",
    tldrAnswer: "AntiVibe (mohi-devhub/antivibe) is an open-source GitHub repository with 1,145 stars (as of 2026-12-09) under the MIT license. Turns any code (AI-generated, legacy or otherwise) into educational deep dives or senior-level architecture audits.",
    languageLabel: "English",
    adviceStudent: "Run it after each AI-written feature to make sure you can explain it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help students understand their own vibe-coded projects.",
      "Create explanatory material from sample code.",
      "Audit architecture before taking over a project."
    ],
    pros: [
      "No git history needed; point it at code.",
      "Two modes: learn and audit."
    ],
    limits: [
      "No update in about four months; documents Claude Code only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mohi-devhub/antivibe` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AntiVibe use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AntiVibe?",
        a: "No. This page summarizes the README of mohi-devhub/antivibe and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "rederive": {
    title: "Rederive",
    shortDesc: "Asks how you would build each part of your repo, so you can explain AI-written code in an interview or at work.",
    summary: "A reverse-questioning code understanding skill for people building with AI.",
    tldrAnswer: "Rederive (EricJujianZou/rederive) is an open-source GitHub repository with 2,389 stars (as of 2026-12-09) under the MIT license. Asks how you would build each part of your repo, so you can explain AI-written code in an interview or at work.",
    languageLabel: "English",
    adviceStudent: "Great before defending a thesis project built with AI help.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Prepare students for project defenses and interviews.",
      "Review project architecture before a code review.",
      "Let lecturers check students' understanding."
    ],
    pros: [
      "Focuses on the ability to explain, very practical.",
      "Supports many agents."
    ],
    limits: [
      "Only works if you answer honestly rather than asking the AI for answers.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `EricJujianZou/rederive` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Rederive use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Rederive?",
        a: "No. This page summarizes the README of EricJujianZou/rederive and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "claude-english-immersion": {
    title: "Claude English Immersion + PTE",
    shortDesc: "Turns daily Claude Code sessions into passive English immersion and PTE exam preparation.",
    summary: "The README describes an error taxonomy, a PTE absorption mechanism and the author's own teaching framework.",
    tldrAnswer: "Claude English Immersion + PTE (ozrwayne/claude-english-immersion) is an open-source GitHub repository with 73 stars (as of 2026-12-09) under the MIT license. Turns daily Claude Code sessions into passive English immersion and PTE exam preparation.",
    languageLabel: "English / Chinese",
    adviceStudent: "IELTS learners can still use the grammar and vocabulary corrections.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help non-native speakers practice English while using AI daily.",
      "Prepare for PTE during work.",
      "Correct English mistakes in prompts."
    ],
    pros: [
      "Learning built into work, no extra time needed.",
      "Chinese README available."
    ],
    limits: [
      "Few stars (about 70) and no update in about eight months; focused on PTE, not IELTS.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ozrwayne/claude-english-immersion` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude English Immersion + PTE use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude English Immersion + PTE?",
        a: "No. This page summarizes the README of ozrwayne/claude-english-immersion and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "cog-second-brain": {
    title: "COG: Agentic Second Brain",
    shortDesc: "A self-evolving second brain built on Obsidian, Git and Markdown, with 35 skills, 10 agents and a people CRM.",
    summary: "No database and no vendor lock-in, just .md files, per the README.",
    tldrAnswer: "COG (huytieu/COG-second-brain) is an open-source GitHub repository with 1,569 stars (as of 2026-12-09) under the MIT license. A self-evolving second brain built on Obsidian, Git and Markdown, with 35 skills, 10 agents and a people CRM.",
    languageLabel: "English",
    adviceStudent: "Researchers with many notes should try it, starting with a small folder.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Manage research notes and paper ideas.",
      "Track relationships with colleagues and partners.",
      "Build personal knowledge over time."
    ],
    pros: [
      "Data is plain Markdown, easy to back up.",
      "Supports many agents, including Antigravity."
    ],
    limits: [
      "Setup is fairly involved for beginners; requires Obsidian and Git familiarity.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `huytieu/COG-second-brain` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does COG use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested COG?",
        a: "No. This page summarizes the README of huytieu/COG-second-brain and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "aris-auto-research": {
    title: "ARIS: Auto-Research-In-Sleep",
    shortDesc: "Markdown-only skills for autonomous ML research: cross-model review loops, idea discovery, and experiment runs and evaluation.",
    summary: "The README stresses ARIS is a methodology, not a platform; works with Claude Code, Codex, Cursor and Antigravity.",
    tldrAnswer: "ARIS (wanshuiyin/Auto-claude-code-research-in-sleep) is an open-source GitHub repository with 20,633 stars (as of 2026-12-09) under the MIT license. Markdown-only skills for autonomous ML research: cross-model review loops, idea discovery, and experiment runs and evaluation.",
    languageLabel: "English / Chinese",
    adviceStudent: "Economics researchers can borrow the cross-model review loop for their writing process.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Let AI PhD students run experiments with automatic review.",
      "Find and screen research ideas.",
      "Learn to organize an iterative research process."
    ],
    pros: [
      "Very popular in the research community.",
      "Plain Markdown, easy to read and adapt."
    ],
    limits: [
      "Machine-learning focused; the README promotes a paid SuperARIS edition.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `wanshuiyin/Auto-claude-code-research-in-sleep` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ARIS use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ARIS?",
        a: "No. This page summarizes the README of wanshuiyin/Auto-claude-code-research-in-sleep and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "archify-diagrams": {
    title: "Archify",
    shortDesc: "Turns an idea, plan or codebase into an interactive diagram (10 types) or a one-page answer, with architecture diagnosis and video export.",
    summary: "A very popular visualization skill supporting Cursor, Claude Code, Codex and OpenCode per the README.",
    tldrAnswer: "Archify (tt-a1i/archify) is an open-source GitHub repository with 106,581 stars (as of 2026-12-09) under the Apache-2.0 license. Turns an idea, plan or codebase into an interactive diagram (10 types) or a one-page answer, with architecture diagnosis and video export.",
    languageLabel: "English",
    adviceStudent: "Start with a one-sentence idea before pointing it at a codebase.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draw architecture diagrams for software projects.",
      "Present a project plan visually.",
      "Explain an unfamiliar repo to students."
    ],
    pros: [
      "Many diagram types, interactive output.",
      "Apache-2.0 license."
    ],
    limits: [
      "The README mentions a paid plan for some features.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tt-a1i/archify` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Archify use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Archify?",
        a: "No. This page summarizes the README of tt-a1i/archify and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "lenny-product-skills": {
    title: "Lenny's Product Skills",
    shortDesc: "Seventy-six product management and engineering skills distilled from 597 Lenny's Podcast episodes and newsletter posts.",
    summary: "Version 2.0 groups skills by product operating model: strategy, planning, discovery, building, launch, growth and team.",
    tldrAnswer: "Lenny's Product Skills (RefoundAI/lenny-skills) is an open-source GitHub repository with 1,619 stars (as of 2026-12-09) under the MIT license. Seventy-six product management and engineering skills distilled from 597 Lenny's Podcast episodes and newsletter posts.",
    languageLabel: "English",
    adviceStudent: "Students should start with the customer discovery skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn product management from real experience.",
      "Write product strategies and launch plans.",
      "Teach digital product management courses."
    ],
    pros: [
      "Large knowledge base with source references.",
      "Organized around a clear process."
    ],
    limits: [
      "No update in about five months; examples mostly from US tech companies.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `RefoundAI/lenny-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Lenny's Product Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Lenny's Product Skills?",
        a: "No. This page summarizes the README of RefoundAI/lenny-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "startup-founder-skills": {
    title: "Startup Founder Skills",
    shortDesc: "Fifty skills for tech startup founders: fundraising, sales, product, recruiting, engineering, legal, operations and growth.",
    summary: "Inspired by Corey Haines's Marketing Skills (already listed) and extended to the whole founder stack, per the README.",
    tldrAnswer: "Startup Founder Skills (shawnpang/startup-founder-skills) is an open-source GitHub repository with 403 stars (as of 2026-12-09) under the MIT license. Fifty skills for tech startup founders: fundraising, sales, product, recruiting, engineering, legal, operations and growth.",
    languageLabel: "English",
    adviceStudent: "Check legal content against Vietnamese enterprise law.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help student founders draft pitch decks and investor emails.",
      "Write job descriptions and hiring processes.",
      "Plan early-stage growth."
    ],
    pros: [
      "Covers the full founder workload.",
      "Author has ten years of startup experience."
    ],
    limits: [
      "No update in about nine months; legal content assumes non-Vietnamese contexts.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `shawnpang/startup-founder-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Startup Founder Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Startup Founder Skills?",
        a: "No. This page summarizes the README of shawnpang/startup-founder-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "product-manager-skills-deanpeters": {
    title: "Product Manager Skills (Non-Commercial License)",
    shortDesc: "Product management skills: PRDs, stakeholder maps and other PM jobs, with a starter pack to upload to claude.ai.",
    summary: "Per the README, each skill teaches the AI to do one PM job the way a professional would.",
    tldrAnswer: "Product Manager Skills (Non-Commercial License) (deanpeters/Product-Manager-Skills) is an open-source GitHub repository with 8,314 stars (as of 2026-12-09) under the CC-BY-NC-SA-4.0 (non-commercial; GitHub shows NOASSERTION) license. Product management skills: PRDs, stakeholder maps and other PM jobs, with a starter pack to upload to claude.ai.",
    languageLabel: "English",
    adviceStudent: "Use for study and non-commercial personal work only; do not put its content into products you sell.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write PRDs for course projects.",
      "Map stakeholders.",
      "Learn how PM work breaks down."
    ],
    pros: [
      "Starter pack uploads to claude.ai in five minutes.",
      "Large community (over 8,000 stars)."
    ],
    limits: [
      "CC BY-NC-SA 4.0 license: no commercial use, and derivatives must keep the same license.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `deanpeters/Product-Manager-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Product Manager Skills (Non-Commercial License) use, and can it be used commercially?",
        a: "The repository uses CC BY-NC-SA 4.0: allowed for study and non-commercial use with attribution; commercial use is prohibited and derivatives must keep the same license."
      },
      {
        q: "Has VNEconomics tested Product Manager Skills (Non-Commercial License)?",
        a: "No. This page summarizes the README of deanpeters/Product-Manager-Skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "mattpocock-skills": {
    title: "Skills for Real Engineers (Matt Pocock)",
    shortDesc: "Small, adaptable, composable skills the author uses daily for real engineering, not vibe coding.",
    summary: "Matt Pocock shares the skills from his .agents directory; the README says they work with any model.",
    tldrAnswer: "Skills for Real Engineers (Matt Pocock) (mattpocock/skills) is an open-source GitHub repository with 343,343 stars (as of 2026-12-09) under the MIT license. Small, adaptable, composable skills the author uses daily for real engineering, not vibe coding.",
    languageLabel: "English",
    adviceStudent: "Read each skill as a template when writing your own.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Keep control of your process while using AI.",
      "Learn to write compact skills.",
      "Standardize habits for working with agents."
    ],
    pros: [
      "The most-starred skill repository in this survey.",
      "Compact and easy to customize."
    ],
    limits: [
      "Aimed at software engineers, especially TypeScript.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mattpocock/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Skills for Real Engineers (Matt Pocock) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Skills for Real Engineers (Matt Pocock)?",
        a: "No. This page summarizes the README of mattpocock/skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "taste-skill": {
    title: "Taste Skill",
    shortDesc: "Gives coding agents taste: art direction, reference images and a browser check to build professional company sites instead of generic landing pages.",
    summary: "The README benchmarks against sites like figma.com and x.ai and shows sample pages built from a single brief.",
    tldrAnswer: "Taste Skill (Leonxlnx/taste-skill) is an open-source GitHub repository with 127,420 stars (as of 2026-12-09) under the MIT license. Gives coding agents taste: art direction, reference images and a browser check to build professional company sites instead of generic landing pages.",
    languageLabel: "English",
    adviceStudent: "Prepare real company content first; the skill builds the page around it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build company websites.",
      "Make landing pages for events and courses.",
      "Compare before-and-after designs to learn web aesthetics."
    ],
    pros: [
      "Very popular and frequently updated.",
      "Real browser checks."
    ],
    limits: [
      "The README mentions credits and API keys for some image features.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Leonxlnx/taste-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Taste Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Taste Skill?",
        a: "No. This page summarizes the README of Leonxlnx/taste-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "caveman-token-saver": {
    title: "Caveman: Fewer Tokens for Coding Agents",
    shortDesc: "Skill plus local proxy that makes coding agents answer more briefly and shrink tool output, with every original recoverable.",
    summary: "A very popular token-saving repository; the README also promotes the Caveman Code app.",
    tldrAnswer: "Caveman (JuliusBrussee/caveman) is an open-source GitHub repository with 125,737 stars (as of 2026-12-09) under the Apache-2.0 license. Skill plus local proxy that makes coding agents answer more briefly and shrink tool output, with every original recoverable.",
    languageLabel: "English",
    adviceStudent: "Beginners should turn it off while learning to get full explanations.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Cut costs when using model APIs.",
      "Keep context lean in long sessions.",
      "Read answers faster."
    ],
    pros: [
      "Apache-2.0 license.",
      "Full original output stays recoverable."
    ],
    limits: [
      "The README promotes the Caveman Code app; very short answers can confuse beginners.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `JuliusBrussee/caveman` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Caveman use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Caveman?",
        a: "No. This page summarizes the README of JuliusBrussee/caveman and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "graphify-knowledge-graph": {
    title: "Graphify",
    shortDesc: "Turns a codebase with its docs, PDFs, images and video into a queryable knowledge graph instead of grepping files.",
    summary: "Per the README, code is parsed locally with tree-sitter and nothing leaves your machine; each edge is tagged as extracted or inferred.",
    tldrAnswer: "Graphify (Graphify-Labs/graphify) is an open-source GitHub repository with 158,882 stars (as of 2026-12-09) under the Apache-2.0 license. Turns a codebase with its docs, PDFs, images and video into a queryable knowledge graph instead of grepping files.",
    languageLabel: "English",
    adviceStudent: "Try a small folder first before mapping the whole repo.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Understand a large software project quickly.",
      "Query relationships between components.",
      "Keep project context for agents across sessions."
    ],
    pros: [
      "Code mapping runs locally without an LLM.",
      "Separates extracted facts from inferences."
    ],
    limits: [
      "Docs, images and video need a model or API key; the README mentions a paid plan.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Graphify-Labs/graphify` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Graphify use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Graphify?",
        a: "No. This page summarizes the README of Graphify-Labs/graphify and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "golive-skill": {
    title: "GoLive: Take Agent-Built Products Live",
    shortDesc: "Takes an agent-built product live on your own accounts: hosting, database, auth, domain, email and payments.",
    summary: "A skill plus zero-dependency Node tool; the README is available in Simplified Chinese and supports handing over or tearing everything down later.",
    tldrAnswer: "GoLive (mikehasa/golive-skill) is an open-source GitHub repository with 1,670 stars (as of 2026-12-09) under the MIT license. Takes an agent-built product live on your own accounts: hosting, database, auth, domain, email and payments.",
    languageLabel: "English (multilingual README)",
    adviceStudent: "Review access and secrets carefully before letting the agent create service accounts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Ship a first vibe-coded app.",
      "Deploy a student project for review.",
      "Hand a product over on the client's accounts."
    ],
    pros: [
      "Uses your own accounts, no platform lock-in.",
      "Clean teardown step."
    ],
    limits: [
      "Hosting, domain and payment services may have their own costs.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mikehasa/golive-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does GoLive use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested GoLive?",
        a: "No. This page summarizes the README of mikehasa/golive-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "vibecode-pro-max-kit": {
    title: "Vibecode Pro Max Kit",
    shortDesc: "Plan-first development process for vibecoders: seven gated phases, self-healing check loops and an autopilot mode.",
    summary: "Detects your stack and builds project knowledge groups that every skill reads first, per the README.",
    tldrAnswer: "Vibecode Pro Max Kit (withkynam/vibecode-pro-max-kit) is an open-source GitHub repository with 1,188 stars (as of 2026-12-09) under the MIT license. Plan-first development process for vibecoders: seven gated phases, self-healing check loops and an autopilot mode.",
    languageLabel: "English",
    adviceStudent: "Understand each phase before turning on autopilot.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help vibecoders and product owners work from a plan.",
      "Keep project memory for agents.",
      "Standardize a small team's process."
    ],
    pros: [
      "Aimed at non-engineers too.",
      "Supports many agents."
    ],
    limits: [
      "No update in about six months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `withkynam/vibecode-pro-max-kit` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vibecode Pro Max Kit use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vibecode Pro Max Kit?",
        a: "No. This page summarizes the README of withkynam/vibecode-pro-max-kit and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "cloudflare-security-audit": {
    title: "Cloudflare Security Audit Skill",
    shortDesc: "Turns a coding agent into a security auditor: reconnaissance, coverage-led hunting, validation, structured output and independent verification.",
    summary: "The README says this skill seeded Cloudflare's vulnerability discovery harness, described in an official blog post.",
    tldrAnswer: "Cloudflare Security Audit Skill (cloudflare/security-audit-skill) is an open-source GitHub repository with 83,485 stars (as of 2026-12-09) under the MIT license. Turns a coding agent into a security auditor: reconnaissance, coverage-led hunting, validation, structured output and independent verification.",
    languageLabel: "English",
    adviceStudent: "Verify findings yourself before fixing; never run it on systems you do not own.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a website or app before launch.",
      "Teach students a verified audit process.",
      "Review AI-written code."
    ],
    pros: [
      "Published by Cloudflare.",
      "Independent verification step to reduce false positives."
    ],
    limits: [
      "Use only on systems you own or are authorized to test.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `cloudflare/security-audit-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cloudflare Security Audit Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cloudflare Security Audit Skill?",
        a: "No. This page summarizes the README of cloudflare/security-audit-skill and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "google-agent-skills": {
    title: "Google Agent Skills",
    shortDesc: "Google's official Agent Skills for Google products and technologies, including Google Cloud.",
    summary: "An official repository following the open Agent Skills standard, with about 238 SKILL.md files.",
    tldrAnswer: "Google Agent Skills (google/skills) is an open-source GitHub repository with 25,836 stars (as of 2026-12-09) under the Apache-2.0 license. Google's official Agent Skills for Google products and technologies, including Google Cloud.",
    languageLabel: "English",
    adviceStudent: "Install only the skills for Google products you actually use.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Deploy Google Cloud services with an agent.",
      "Learn Google products through official skills.",
      "Run student data projects on Google infrastructure."
    ],
    pros: [
      "Official source from Google.",
      "Apache-2.0 license, frequently updated."
    ],
    limits: [
      "Many skills need a Google Cloud account and may incur service costs.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `google/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Google Agent Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Google Agent Skills?",
        a: "No. This page summarizes the README of google/skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "wordpress-agent-skills": {
    title: "Agent Skills for WordPress",
    shortDesc: "Teaches AI assistants to build WordPress the right way: blocks, themes, plugins and best practices.",
    summary: "The README discloses the skills were generated with AI from official Gutenberg and WordPress docs, then reviewed and edited by WordPress contributors.",
    tldrAnswer: "Agent Skills for WordPress (WordPress/agent-skills) is an open-source GitHub repository with 2,439 stars (as of 2026-12-09) under the GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION) license. Teaches AI assistants to build WordPress the right way: blocks, themes, plugins and best practices.",
    languageLabel: "English",
    adviceStudent: "Test in a local environment before touching a live site.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Develop WordPress themes and plugins with AI.",
      "Build standards-compliant Gutenberg blocks.",
      "Teach WordPress development courses."
    ],
    pros: [
      "Official source from the WordPress community.",
      "Transparent about how the skills were made."
    ],
    limits: [
      "GPL-2.0-or-later license: redistributed or modified versions must stay GPL.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `WordPress/agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Agent Skills for WordPress use, and can it be used commercially?",
        a: "The repository uses GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION): free to use and modify; if you redistribute the original or a modified version it must stay under the GPL with source available."
      },
      {
        q: "Has VNEconomics tested Agent Skills for WordPress?",
        a: "No. This page summarizes the README of WordPress/agent-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "jdevalk-skills": {
    title: "Skills by Joost de Valk",
    shortDesc: "Skills that audit and improve your GitHub presence, WordPress and Astro CI/CD, WordPress.org plugin pages, static-site SEO and readability.",
    summary: "Skills from Joost de Valk, founder of Yoast SEO, installable through the skills CLI per the README.",
    tldrAnswer: "Skills by Joost de Valk (jdevalk/skills) is an open-source GitHub repository with 110 stars (as of 2026-12-09) under the MIT license. Skills that audit and improve your GitHub presence, WordPress and Astro CI/CD, WordPress.org plugin pages, static-site SEO and readability.",
    languageLabel: "English",
    adviceStudent: "WordPress and SEO practitioners should start with the readability skill.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Check readability before publishing.",
      "Optimize a WordPress.org plugin page.",
      "Audit SEO for an Astro site."
    ],
    pros: [
      "Author is a leading WordPress SEO expert.",
      "Install skills individually."
    ],
    limits: [
      "No update in about five months; readability rules target English.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `jdevalk/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Skills by Joost de Valk use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Skills by Joost de Valk?",
        a: "No. This page summarizes the README of jdevalk/skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "devvn-wordpress-skills": {
    title: "DevVN WordPress Skills",
    shortDesc: "WordPress plugin and theme development skills: security audits, admin theming, license management and auto-updates.",
    summary: "By Le Van Toan (DevVN); the README says the skills are battle-tested across 20+ commercial WordPress plugins.",
    tldrAnswer: "DevVN WordPress Skills (levantoan/DevVN-WordPress-Skills) is an open-source GitHub repository with 30 stars (as of 2026-12-09) under the No license file (all rights reserved) license. WordPress plugin and theme development skills: security audits, admin theming, license management and auto-updates.",
    languageLabel: "English",
    adviceStudent: "Read it to learn; contact the author before reusing content.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Security-audit your own WordPress plugins.",
      "Add licensing and auto-updates to commercial plugins.",
      "Learn from commercial plugin experience."
    ],
    pros: [
      "Vietnamese author with commercial plugin experience.",
      "Focused on real needs of selling plugins."
    ],
    limits: [
      "No LICENSE file, so copying, modifying or redistributing it is not legally permitted; few stars and no update in about eight months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `levantoan/DevVN-WordPress-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does DevVN WordPress Skills use, and can it be used commercially?",
        a: "The repository has no LICENSE file. By default the author keeps all rights: you can view and fork it on GitHub under GitHub's terms, but may not copy, modify or redistribute its content without the author's permission."
      },
      {
        q: "Has VNEconomics tested DevVN WordPress Skills?",
        a: "No. This page summarizes the README of levantoan/DevVN-WordPress-Skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "alphagbm-stock-skills": {
    title: "AlphaGBM Skills",
    shortDesc: "Skills for stock research, options strategy comparison, news understanding, research breakdowns and investment decision reviews.",
    summary: "The README has a Chinese version and states data, access and usage limits explicitly.",
    tldrAnswer: "AlphaGBM Skills (AlphaGBM/skills) is an open-source GitHub repository with 3,384 stars (as of 2026-12-09) under the MIT license. Skills for stock research, options strategy comparison, news understanding, research breakdowns and investment decision reviews.",
    languageLabel: "English / Chinese",
    adviceStudent: "Use for learning only; not investment advice.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Demonstrate stock analysis in finance classes.",
      "Compare options strategies.",
      "Review the reasoning behind an investment decision."
    ],
    pros: [
      "Explicit about data limits and usage.",
      "Synthetic sample output to inspect before signing up."
    ],
    limits: [
      "Free to install but needs an AlphaGBM account or API key, with paid plans; mainly US markets.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AlphaGBM/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AlphaGBM Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AlphaGBM Skills?",
        a: "No. This page summarizes the README of AlphaGBM/skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "cc-equity-research": {
    title: "CC Equity Research Toolkit",
    shortDesc: "Twenty-four equity research skills, including nine from Anthropic's open-source financial-services bundle plus a community extension library.",
    summary: "A self-contained repo with the skill library, one data MCP and a personalization layer, per the README.",
    tldrAnswer: "CC Equity Research Toolkit (prof-little-bear/cc-equity-research) is an open-source GitHub repository with 107 stars (as of 2026-12-09) under the Apache-2.0 license. Twenty-four equity research skills, including nine from Anthropic's open-source financial-services bundle plus a community extension library.",
    languageLabel: "English / Chinese / Japanese",
    adviceStudent: "If you already use Anthropic's financial-services skills, add only the community extensions.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Practice company valuation in finance courses.",
      "Write sample equity research reports.",
      "Compare companies in the same sector."
    ],
    pros: [
      "Partly built on Anthropic's official skills.",
      "Apache-2.0 license."
    ],
    limits: [
      "Overlaps with anthropics/financial-services already listed; no update in about seven months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `prof-little-bear/cc-equity-research` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does CC Equity Research Toolkit use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested CC Equity Research Toolkit?",
        a: "No. This page summarizes the README of prof-little-bear/cc-equity-research and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "digital-oracle-macro": {
    title: "Digital Oracle",
    shortDesc: "Lets agents answer macro questions (housing, gold, BTC, geopolitics) with probability estimates mined from market data.",
    summary: "The README aims to cut through emotional social media predictions with signals from financial data.",
    tldrAnswer: "Digital Oracle (komako-workshop/digital-oracle) is an open-source GitHub repository with 921 stars (as of 2026-12-09) under the MIT license. Lets agents answer macro questions (housing, gold, BTC, geopolitics) with probability estimates mined from market data.",
    languageLabel: "English / Chinese",
    adviceStudent: "Treat results as a thinking exercise, not a reliable forecast.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Discuss macro scenarios in economics classes.",
      "Compare online predictions with market signals.",
      "Illustrate probabilistic decision-making."
    ],
    pros: [
      "Encourages probabilistic thinking over certainty.",
      "English and Chinese README."
    ],
    limits: [
      "Some data sources may need API keys; no update in about four months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `komako-workshop/digital-oracle` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Digital Oracle use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Digital Oracle?",
        a: "No. This page summarizes the README of komako-workshop/digital-oracle and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "claude-trading-skills": {
    title: "Claude Trading Skills",
    shortDesc: "Sixty-eight trading, DeFi and quantitative finance skills, crypto-first and extensible to all of quant finance.",
    summary: "A community collection following the Agent Skills standard, usable with Claude Code, Cursor, Codex and Gemini CLI per the README.",
    tldrAnswer: "Claude Trading Skills (agiprolabs/claude-trading-skills) is an open-source GitHub repository with 621 stars (as of 2026-12-09) under the MIT license. Sixty-eight trading, DeFi and quantitative finance skills, crypto-first and extensible to all of quant finance.",
    languageLabel: "English",
    adviceStudent: "Use historical data or testnets only; never give an agent real money.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn DeFi and quant trading concepts.",
      "Analyze crypto strategies on historical data.",
      "Illustrate trading risk in blockchain classes."
    ],
    pros: [
      "Large, crypto-focused skill set.",
      "Supports many agents."
    ],
    limits: [
      "Trading carries high financial risk; many skills need exchange or data API keys.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `agiprolabs/claude-trading-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Trading Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Trading Skills?",
        a: "No. This page summarizes the README of agiprolabs/claude-trading-skills and GitHub data from 2026-12-09. Read the original README before installing."
      }
    ]
  },
  "ai-business-skills-vn": {
    title: "AI Business Skills: 138 Bilingual Marketing Skills",
    shortDesc: "138 bilingual marketing skills (69 for Vietnam, 69 global): marketing plans, ads, video scripts, content calendars, Shopee, TikTok Shop and Lazada.",
    summary: "The README says it is built for Vietnam first; each skill teaches the AI one marketing job end to end and outputs a complete document.",
    tldrAnswer: "AI Business Skills (minhnv0807/ai-business-skills) is an open-source GitHub repository with 737 stars (as of 2026-12-10) under the MIT license. 138 bilingual marketing skills (69 for Vietnam, 69 global): marketing plans, ads, video scripts, content calendars, Shopee, TikTok Shop and Lazada.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Marketing students can use it to practice plans and compare with their own work.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write marketing plans with KPIs, budget and weekly timeline for small businesses.",
      "Write Facebook ad variants by audience awareness level.",
      "Run Shopee, TikTok Shop and Lazada stores."
    ],
    pros: [
      "Dedicated Vietnam pack, including local marketplaces.",
      "Supports many agents, including claude.ai and Antigravity."
    ],
    limits: [
      "Not for code or technical work per its README; benchmarks in the skills should be checked against your own data.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `minhnv0807/ai-business-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Business Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Business Skills?",
        a: "No. This page summarizes the README of minhnv0807/ai-business-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "humanizer-tieng-viet-supergrads": {
    title: "Humanizer Tieng Viet (SuperGrads)",
    shortDesc: "Makes AI-written Vietnamese read naturally without changing content: lesson plans, model essays, student feedback, reports and social posts.",
    summary: "Version 2.0 lists 42 Vietnamese AI-writing tells in six groups, each with before-and-after examples, per the README.",
    tldrAnswer: "Humanizer Tieng Viet (SuperGrads) (SuperGrads/claude-skill) is an open-source GitHub repository with 42 stars (as of 2026-12-10) under the MIT license. Makes AI-written Vietnamese read naturally without changing content: lesson plans, model essays, student feedback, reports and social posts.",
    languageLabel: "Vietnamese",
    adviceStudent: "Teachers can read the 42 tells to spot AI writing in student work.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help teachers polish AI-drafted lesson plans and student feedback.",
      "Make model essays less formulaic.",
      "Polish school and faculty page posts."
    ],
    pros: [
      "Targets Vietnamese education writing.",
      "Works on claude.ai and Antigravity."
    ],
    limits: [
      "New with few stars (about 40); overlaps with other Vietnamese writing skills listed.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `SuperGrads/claude-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Humanizer Tieng Viet (SuperGrads) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Humanizer Tieng Viet (SuperGrads)?",
        a: "No. This page summarizes the README of SuperGrads/claude-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "vietnamizer-finolabs": {
    title: "Vietnamizer: Vietnamese Editing with Your Voice",
    shortDesc: "Edits AI drafts and rough translations into natural Vietnamese, detecting errors by pattern while keeping meaning; can learn your or your brand's voice.",
    summary: "Written specifically for Vietnamese rather than translated from an English skill; by default keeps the text's voice and fixes only detected errors, per the README.",
    tldrAnswer: "Vietnamizer (finolabs/vietnamizer) is an open-source GitHub repository with 17 stars (as of 2026-12-10) under the MIT license. Edits AI drafts and rough translations into natural Vietnamese, detecting errors by pattern while keeping meaning; can learn your or your brand's voice.",
    languageLabel: "Vietnamese",
    adviceStudent: "The more samples of your writing you provide, the closer the voice profile.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish brand content in its own voice.",
      "Turn rough translations into natural Vietnamese.",
      "Keep a consistent voice across writers."
    ],
    pros: [
      "Voice profiles to write in your style.",
      "Supports Claude Code, Codex and Antigravity."
    ],
    limits: [
      "New with few stars; the README mentions API keys for some features.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `finolabs/vietnamizer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vietnamizer use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vietnamizer?",
        a: "No. This page summarizes the README of finolabs/vietnamizer and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "content-agent-kit-vn": {
    title: "Content Agent Kit (Vietnamese)",
    shortDesc: "Talk to the AI in Vietnamese to find trending topics, check competitors, write posts, render 9:16 videos, run Facebook ads and learn from eight brands.",
    summary: "The Vietnamese README says no coding or video editing skills are needed and most features are free.",
    tldrAnswer: "Content Agent Kit (Vietnamese) (XuHo-IT/Content-Agent-Kit) is an open-source GitHub repository with 11 stars (as of 2026-12-10) under the MIT license. Talk to the AI in Vietnamese to find trending topics, check competitors, write posts, render 9:16 videos, run Facebook ads and learn from eight brands.",
    languageLabel: "Vietnamese / English",
    adviceStudent: "Follow the quick start guide before trying the Facebook ads part.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make 9:16 short videos for pages and TikTok.",
      "Find trending topics and analyze competitors.",
      "Teach students an end-to-end content workflow."
    ],
    pros: [
      "Detailed Vietnamese guides with a quick start.",
      "End-to-end workflow from idea to posting."
    ],
    limits: [
      "New with few stars (about 10); the README says most features are free, so some may need paid services.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `XuHo-IT/Content-Agent-Kit` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Content Agent Kit (Vietnamese) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Content Agent Kit (Vietnamese)?",
        a: "No. This page summarizes the README of XuHo-IT/Content-Agent-Kit and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "md2html": {
    title: "md2html: Markdown to Readable HTML",
    shortDesc: "Turns long Markdown (plans, specs, reports, notes) into one self-contained HTML page with a sidebar table of contents and Mermaid diagrams.",
    summary: "A portable skill for Claude Code, Codex and Antigravity per the README, for AI docs that are too long to read in a terminal.",
    tldrAnswer: "md2html (haidang1810/md2html) is an open-source GitHub repository with 423 stars (as of 2026-12-10) under the MIT license. Turns long Markdown (plans, specs, reports, notes) into one self-contained HTML page with a sidebar table of contents and Mermaid diagrams.",
    languageLabel: "English",
    adviceStudent: "Use it for documents over 1,000 words, where the sidebar helps most.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn AI-written reports into pages to share.",
      "Present proposals and project plans more clearly.",
      "Share lecture notes as web pages."
    ],
    pros: [
      "Single HTML file output, no server needed.",
      "Supports Antigravity."
    ],
    limits: [
      "No update in about seven months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `haidang1810/md2html` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does md2html use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested md2html?",
        a: "No. This page summarizes the README of haidang1810/md2html and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "paperjury": {
    title: "PaperJury: Pre-submission Paper Review",
    shortDesc: "Pre-submission review loop for papers: review, verdict, revise, verify; edits LaTeX or Markdown manuscripts directly.",
    summary: "The method is described in an arXiv paper; the README stresses it does not replace peer review and must not be used to fabricate results.",
    tldrAnswer: "PaperJury (Spark-To-Paper-Skills/paperjury) is an open-source GitHub repository with 1,245 stars (as of 2026-12-10) under the MIT license. Pre-submission review loop for papers: review, verdict, revise, verify; edits LaTeX or Markdown manuscripts directly.",
    languageLabel: "Chinese / English",
    adviceStudent: "Review the samples first, and make scientific content decisions yourself.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Let PhD students self-review drafts before journal submission.",
      "Help supervisors flag weaknesses before submission.",
      "Re-check a manuscript after revisions."
    ],
    pros: [
      "Sample before-and-after PDFs with a manually checked run report.",
      "Method published on arXiv."
    ],
    limits: [
      "Main README is Chinese (English version available); works best with LaTeX manuscripts.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Spark-To-Paper-Skills/paperjury` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does PaperJury use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested PaperJury?",
        a: "No. This page summarizes the README of Spark-To-Paper-Skills/paperjury and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "academic-humanizer": {
    title: "Academic Humanizer",
    shortDesc: "Strips AI-writing tells from papers and grant proposals (NSF/NIH) while keeping a scholarly voice.",
    summary: "Built by authors who write many papers and proposals; the README describes generic, verbose AI drafts as the problem.",
    tldrAnswer: "Academic Humanizer (AIScientists-Dev/academic-humanizer) is an open-source GitHub repository with 7,404 stars (as of 2026-12-10) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Strips AI-writing tells from papers and grant proposals (NSF/NIH) while keeping a scholarly voice.",
    languageLabel: "English",
    adviceStudent: "Follow journal and funder AI disclosure rules.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish English manuscripts drafted with AI help.",
      "Make grant proposals tighter and more specific.",
      "Teach PhD students to spot AI boilerplate."
    ],
    pros: [
      "Keeps a scholarly voice rather than a popular one.",
      "Covers grant proposals, not only papers."
    ],
    limits: [
      "No update in about five months; tuned for academic English.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AIScientists-Dev/academic-humanizer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Academic Humanizer use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Academic Humanizer?",
        a: "No. This page summarizes the README of AIScientists-Dev/academic-humanizer and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "codex-claude-academic-skills": {
    title: "Academic Skills for Claude Code and Codex (zLanqing)",
    shortDesc: "Three complementary academic skill packs for paper writing, academic Office documents and scientific computing, for Claude Code and Codex.",
    summary: "Designed for Chinese researchers per the README; the three skills can work together on one task.",
    tldrAnswer: "Academic Skills for Claude Code and Codex (zLanqing) (zLanqing/codex-claude-academic-skills) is an open-source GitHub repository with 6,617 stars (as of 2026-12-10) under the MIT license. Three complementary academic skill packs for paper writing, academic Office documents and scientific computing, for Claude Code and Codex.",
    languageLabel: "Chinese",
    adviceStudent: "Useful as a model of how to structure academic skills, with translation if needed.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write and revise research papers.",
      "Produce academic Word and PowerPoint files.",
      "Run scientific computations with reports."
    ],
    pros: [
      "Three skills that cover writing through computing.",
      "Ships with reference material."
    ],
    limits: [
      "README and many conventions are Chinese and follow Chinese academic norms; no update in about seven months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `zLanqing/codex-claude-academic-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Academic Skills for Claude Code and Codex (zLanqing) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Academic Skills for Claude Code and Codex (zLanqing)?",
        a: "No. This page summarizes the README of zLanqing/codex-claude-academic-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "deep-research-skills-weizhena": {
    title: "Deep Research Skills (Weizhena)",
    shortDesc: "Two-phase research workflow: build an extensible outline, then investigate in depth, with human approval at each step.",
    summary: "Inspired by the RhinoInsight paper on arXiv; supports Claude Code, OpenCode and Codex per the README.",
    tldrAnswer: "Deep Research Skills (Weizhena) (Weizhena/Deep-Research-skills) is an open-source GitHub repository with 2,689 stars (as of 2026-12-10) under the MIT license. Two-phase research workflow: build an extensible outline, then investigate in depth, with human approval at each step.",
    languageLabel: "English / Chinese",
    adviceStudent: "Edit the phase-one outline carefully; it shapes the whole report.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Get a quick overview of a new research topic.",
      "Prepare material for lectures and briefings.",
      "Systematically compare many items (companies, technologies)."
    ],
    pros: [
      "You control the outline before the agent goes deep.",
      "English and Chinese README."
    ],
    limits: [
      "No update in about four months; quality depends on the agent's web search tools.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Weizhena/Deep-Research-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Deep Research Skills (Weizhena) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Deep Research Skills (Weizhena)?",
        a: "No. This page summarizes the README of Weizhena/Deep-Research-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "qinyan-academic-skills": {
    title: "Qinyan Academic Skills",
    shortDesc: "187 academic research skills across 18 domains, led by a Nature-style suite for writing, polishing, peer review, publication figures and statistics.",
    summary: "Multilingual README; install the whole set or only the skill or category you need.",
    tldrAnswer: "Qinyan Academic Skills (LeonChaoX/qinyan-academic-skills) is an open-source GitHub repository with 1,098 stars (as of 2026-12-10) under the MIT license. 187 academic research skills across 18 domains, led by a Nature-style suite for writing, polishing, peer review, publication figures and statistics.",
    languageLabel: "English / Chinese / Japanese / Korean",
    adviceStudent: "Economists should pick the writing and statistics categories.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish manuscripts in a top-journal style.",
      "Prepare publication-ready figures and tables.",
      "Simulate peer review before submission."
    ],
    pros: [
      "Large set organized by domain.",
      "Selective installation."
    ],
    limits: [
      "No update in about five months; many skills lean toward natural sciences.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `LeonChaoX/qinyan-academic-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Qinyan Academic Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Qinyan Academic Skills?",
        a: "No. This page summarizes the README of LeonChaoX/qinyan-academic-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "scientific-writing-skills-stanford": {
    title: "Scientific Writing Skills",
    shortDesc: "Six scientific writing skills: prose editing, IMRaD structure, writing process, peer review and ethics, grant proposals, public communication.",
    summary: "Distilled from the eight units of Stanford's Writing in the Sciences (Kristin Sainani), per the README.",
    tldrAnswer: "Scientific Writing Skills (dvdsosa/scientific-writing-skills) is an open-source GitHub repository with 53 stars (as of 2026-12-10) under the MIT license. Six scientific writing skills: prose editing, IMRaD structure, writing process, peer review and ethics, grant proposals, public communication.",
    languageLabel: "English",
    adviceStudent: "Works well as a supplement for research methods courses.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Tighten discussion and conclusion sections.",
      "Structure a manuscript in IMRaD.",
      "Write lay summaries."
    ],
    pros: [
      "Based on a respected writing course.",
      "Before-and-after examples in the repo."
    ],
    limits: [
      "Few stars (about 50); the repo author is not the course provider.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `dvdsosa/scientific-writing-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Scientific Writing Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Scientific Writing Skills?",
        a: "No. This page summarizes the README of dvdsosa/scientific-writing-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "translate-book": {
    title: "Translate Book",
    shortDesc: "Translates entire books (PDF, DOCX, EPUB) into any language using parallel subagents.",
    summary: "Restructured from the claude_translater project per the README, for Agent Skills-compatible agents.",
    tldrAnswer: "Translate Book (deusyu/translate-book) is an open-source GitHub repository with 2,550 stars (as of 2026-12-10) under the MIT license. Translates entire books (PDF, DOCX, EPUB) into any language using parallel subagents.",
    languageLabel: "English",
    adviceStudent: "Translate one chapter and check terminology first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Translate English reference material for study.",
      "Translate your own textbook into English.",
      "Produce draft translations for editing."
    ],
    pros: [
      "Parallel processing speeds up long books.",
      "Supports several formats."
    ],
    limits: [
      "Translate only material you have rights to; machine translations still need an editor.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `deusyu/translate-book` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Translate Book use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Translate Book?",
        a: "No. This page summarizes the README of deusyu/translate-book and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "latex-document-skill": {
    title: "LaTeX Document Skill",
    shortDesc: "Describe a document in plain English and get a compiled LaTeX PDF; 27 templates, 27 scripts, 26 reference guides and OCR.",
    summary: "README examples include turning handwritten math into lecture notes and a long textbook into a two-page cheat sheet.",
    tldrAnswer: "LaTeX Document Skill (ndpvt-web/latex-document-skill) is an open-source GitHub repository with 867 stars (as of 2026-12-10) under the MIT (stated in README; no LICENSE file) license. Describe a document in plain English and get a compiled LaTeX PDF; 27 templates, 27 scripts, 26 reference guides and OCR.",
    languageLabel: "English",
    adviceStudent: "Most useful for lecturers in quantitative subjects.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Prepare lecture notes with math and econometrics formulas.",
      "Make exam cheat sheets for students.",
      "Turn handwritten notes into LaTeX documents."
    ],
    pros: [
      "No LaTeX commands required.",
      "Many templates and a test suite."
    ],
    limits: [
      "README says MIT but there is no LICENSE file, so GitHub detects no license; requires a local LaTeX install.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ndpvt-web/latex-document-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does LaTeX Document Skill use, and can it be used commercially?",
        a: "The repository uses the MIT (stated in README; no LICENSE file) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested LaTeX Document Skill?",
        a: "No. This page summarizes the README of ndpvt-web/latex-document-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "instagram-agent-skill": {
    title: "Instagram Agent Skill",
    shortDesc: "Thirteen skills that run an Instagram account: Reels from 26 scored hook formulas, niche research on what works, captions and planning.",
    summary: "The README says free, no signup, no API key and nothing to connect.",
    tldrAnswer: "Instagram Agent Skill (Jakeschincariol/instagram-agent-skill) is an open-source GitHub repository with 12,829 stars (as of 2026-12-10) under the MIT license. Thirteen skills that run an Instagram account: Reels from 26 scored hook formulas, niche research on what works, captions and planning.",
    languageLabel: "English",
    adviceStudent: "Use the hook scoring to practice video openings.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write Reels scripts with strong hooks.",
      "Find what works in your niche.",
      "Let students practice running a brand account."
    ],
    pros: [
      "No API key needed.",
      "Scores the hook before you film."
    ],
    limits: [
      "Examples target English-speaking markets; documents Claude Code only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Jakeschincariol/instagram-agent-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Instagram Agent Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Instagram Agent Skill?",
        a: "No. This page summarizes the README of Jakeschincariol/instagram-agent-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "youtube-agent-skill": {
    title: "YouTube Agent Skill",
    shortDesc: "Eleven skills that run a YouTube channel: scripts from 21 scored hook formulas, title and thumbnail linted as a pair, and retention export analysis.",
    summary: "Same author as Instagram Agent Skill; the README says free with no API key.",
    tldrAnswer: "YouTube Agent Skill (Jakeschincariol/youtube-agent-skill) is an open-source GitHub repository with 9,415 stars (as of 2026-12-10) under the MIT license. Eleven skills that run a YouTube channel: scripts from 21 scored hook formulas, title and thumbnail linted as a pair, and retention export analysis.",
    languageLabel: "English",
    adviceStudent: "Lecturers with teaching channels can start with retention analysis.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write lecture video scripts with strong openings.",
      "Review title and thumbnail before publishing.",
      "Analyze retention exports from YouTube Studio."
    ],
    pros: [
      "No API key needed.",
      "Treats title and thumbnail together."
    ],
    limits: [
      "Overlaps with Claude YouTube already listed; documents Claude Code only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Jakeschincariol/youtube-agent-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does YouTube Agent Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested YouTube Agent Skill?",
        a: "No. This page summarizes the README of Jakeschincariol/youtube-agent-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "founder-skill": {
    title: "Founder Skill",
    shortDesc: "Eleven skills that test a business before launch: advisory board, marketing, CFO, customer, pricing, competitors and brand.",
    summary: "The README says free with no signup or API key.",
    tldrAnswer: "Founder Skill (Jakeschincariol/founder-skill) is an open-source GitHub repository with 6,344 stars (as of 2026-12-10) under the MIT license. Eleven skills that test a business before launch: advisory board, marketing, CFO, customer, pricing, competitors and brand.",
    languageLabel: "English",
    adviceStudent: "Use it as a critique session before pitching to a lecturer.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Let student founders stress-test ideas before competitions.",
      "Test price points and offer structures.",
      "Analyze competitors for a business plan."
    ],
    pros: [
      "Covers many founder perspectives.",
      "No external services needed."
    ],
    limits: [
      "Advisors modeled on famous people are reference viewpoints, not their real advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Jakeschincariol/founder-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Founder Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Founder Skill?",
        a: "No. This page summarizes the README of Jakeschincariol/founder-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "email-marketing-bible": {
    title: "Email Marketing Bible",
    shortDesc: "The agent plans, writes, designs, audits and sends email, sending to no more than one person until you type the confirmation.",
    summary: "By George Hartley, founder of SmartrMail; the README says free and vendor-neutral.",
    tldrAnswer: "Email Marketing Bible (CosmoBlk/email-marketing-bible) is an open-source GitHub repository with 394 stars (as of 2026-12-10) under the MIT license. The agent plans, writes, designs, audits and sends email, sending to no more than one person until you type the confirmation.",
    languageLabel: "English",
    adviceStudent: "Always send a test to yourself before the real list.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write welcome and nurture sequences.",
      "Audit existing email campaigns.",
      "Teach email marketing with real examples."
    ],
    pros: [
      "Confirmation step before bulk sends.",
      "Works on claude.ai, Claude Code, Codex and Cursor."
    ],
    limits: [
      "The README discloses the author's ties to email services and mentions platform paid plans.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `CosmoBlk/email-marketing-bible` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Email Marketing Bible use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Email Marketing Bible?",
        a: "No. This page summarizes the README of CosmoBlk/email-marketing-bible and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ai-sales-team-claude": {
    title: "AI Sales Team for Claude Code",
    shortDesc: "Researches companies, qualifies leads with BANT and MEDDIC, maps decision makers, writes outreach, preps meetings and produces PDF reports.",
    summary: "Runs parallel agents from the command line per the README; same author as AI Marketing Suite.",
    tldrAnswer: "AI Sales Team for Claude Code (zubair-trabzada/ai-sales-team-claude) is an open-source GitHub repository with 1,635 stars (as of 2026-12-10) under the MIT license. Researches companies, qualifies leads with BANT and MEDDIC, maps decision makers, writes outreach, preps meetings and produces PDF reports.",
    languageLabel: "English",
    adviceStudent: "Verify company facts before emailing real prospects.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Research a company before a B2B meeting.",
      "Write personalized outreach emails.",
      "Teach students BANT and MEDDIC."
    ],
    pros: [
      "Uses common sales frameworks.",
      "Clean PDF reports."
    ],
    limits: [
      "No update in about eight months; documents Claude Code only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `zubair-trabzada/ai-sales-team-claude` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Sales Team for Claude Code use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Sales Team for Claude Code?",
        a: "No. This page summarizes the README of zubair-trabzada/ai-sales-team-claude and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "wondelai-book-frameworks": {
    title: "Wondel.ai Skills: Frameworks from Bestselling Books",
    shortDesc: "Skills with 52 expert frameworks from bestselling books on business, marketing, UX and coding, plus guided journeys.",
    summary: "Also packaged as Agent Plugins; installable via the Claude Code plugin marketplace per the README.",
    tldrAnswer: "Wondel.ai Skills (wondelai/skills) is an open-source GitHub repository with 3,253 stars (as of 2026-12-10) under the MIT license. Skills with 52 expert frameworks from bestselling books on business, marketing, UX and coding, plus guided journeys.",
    languageLabel: "English",
    adviceStudent: "Lecturers can use it for framework-application exercises.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Apply book frameworks to case assignments.",
      "Review marketing plans against classic frameworks.",
      "Learn the core ideas of management books quickly."
    ],
    pros: [
      "Many classic frameworks in one place.",
      "Guided learning journeys."
    ],
    limits: [
      "Skills summarize other authors' books; read the originals for full understanding.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `wondelai/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Wondel.ai Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Wondel.ai Skills?",
        a: "No. This page summarizes the README of wondelai/skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "makerskills": {
    title: "Maker Skills",
    shortDesc: "Skills for founders and indie operators: decisions, research, second brain, content rotation, scenario modeling and CFO cadence.",
    summary: "By Corey Haines, author of Marketing Skills already listed.",
    tldrAnswer: "Maker Skills (coreyhaines31/makerskills) is an open-source GitHub repository with 983 stars (as of 2026-12-10) under the MIT license. Skills for founders and indie operators: decisions, research, second brain, content rotation, scenario modeling and CFO cadence.",
    languageLabel: "English",
    adviceStudent: "Pair it with Marketing Skills for operations plus marketing.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make structured decisions as a solo operator.",
      "Build simple financial scenarios.",
      "Manage notes and ideas."
    ],
    pros: [
      "Respected author in marketing skills.",
      "Supports many agents, including Antigravity."
    ],
    limits: [
      "Aimed at indie businesses in English-speaking markets.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `coreyhaines31/makerskills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Maker Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Maker Skills?",
        a: "No. This page summarizes the README of coreyhaines31/makerskills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "business-consulting-plugin": {
    title: "Business Consulting Plugin",
    shortDesc: "Sixteen consulting skills, 24 commands, 5 industry overlays and 48 template guides: market sizing, competitive analysis, M&A and digital transformation.",
    summary: "The README stresses no technical knowledge is needed; install the plugin and ask.",
    tldrAnswer: "Business Consulting Plugin (abinauv/business-consulting) is an open-source GitHub repository with 51 stars (as of 2026-12-10) under the MIT license. Sixteen consulting skills, 24 commands, 5 industry overlays and 48 template guides: market sizing, competitive analysis, M&A and digital transformation.",
    languageLabel: "English",
    adviceStudent: "Ask it to state assumptions when sizing a market.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Do industry and competitive analysis assignments.",
      "Size markets for business plans.",
      "Teach strategic management with cases."
    ],
    pros: [
      "Consultant-style structured outputs.",
      "Templates and references included."
    ],
    limits: [
      "Few stars (about 50); market figures need your own verification.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `abinauv/business-consulting` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Business Consulting Plugin use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Business Consulting Plugin?",
        a: "No. This page summarizes the README of abinauv/business-consulting and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cookiy-user-research": {
    title: "Cookiy User Research Skill",
    shortDesc: "Plan, run and synthesize user research (qualitative interviews and quantitative surveys) inside your AI agent.",
    summary: "An open-source skill tied to the Cookiy.ai platform, per the README.",
    tldrAnswer: "Cookiy User Research Skill (cookiy-ai/user-research-skill) is an open-source GitHub repository with 1,582 stars (as of 2026-12-10) under the MIT license. Plan, run and synthesize user research (qualitative interviews and quantitative surveys) inside your AI agent.",
    languageLabel: "English",
    adviceStudent: "Use the questionnaire design part for research projects and collect data with your own tools.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design customer survey questionnaires.",
      "Write user interview guides.",
      "Synthesize interviews into insights."
    ],
    pros: [
      "Covers qualitative and quantitative research.",
      "MIT license."
    ],
    limits: [
      "Running real interviews and surveys relies on the Cookiy.ai service, which may cost money.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `cookiy-ai/user-research-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cookiy User Research Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cookiy User Research Skill?",
        a: "No. This page summarizes the README of cookiy-ai/user-research-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "impeccable-design": {
    title: "Impeccable",
    shortDesc: "Removes AI slop, improves existing UI, creates new UI and checks the result with critique and audit commands.",
    summary: "One-command install, no account needed per the README; supports many agents including Antigravity.",
    tldrAnswer: "Impeccable (pbakaus/impeccable) is an open-source GitHub repository with 124,621 stars (as of 2026-12-10) under the Apache-2.0 license. Removes AI slop, improves existing UI, creates new UI and checks the result with critique and audit commands.",
    languageLabel: "English",
    adviceStudent: "Run critique first to see what to fix, then let the agent fix it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Raise the UI quality of vibe-coded apps.",
      "Audit interfaces before client handover.",
      "Learn design vocabulary to steer AI precisely."
    ],
    pros: [
      "Very popular and actively maintained.",
      "Supports Antigravity."
    ],
    limits: [
      "The README mentions an API key for some features.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `pbakaus/impeccable` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Impeccable use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Impeccable?",
        a: "No. This page summarizes the README of pbakaus/impeccable and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "emilkowalski-design-skills": {
    title: "Skills for Designers and Engineers (Emil Kowalski)",
    shortDesc: "Skills that help designers and engineers make the right UI calls faster, especially for animation.",
    summary: "Based on the author's experience at Vercel and Linear, per the README.",
    tldrAnswer: "Skills for Designers and Engineers (Emil Kowalski) (emilkowalski/skills) is an open-source GitHub repository with 64,165 stars (as of 2026-12-10) under the MIT license. Skills that help designers and engineers make the right UI calls faster, especially for animation.",
    languageLabel: "English",
    adviceStudent: "Read the principles in each skill to learn, not just for the AI.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design smooth web UI motion.",
      "Review design decisions before coding.",
      "Learn UI principles from a practitioner."
    ],
    pros: [
      "Respected author in interface design.",
      "Very popular."
    ],
    limits: [
      "Documents Claude Code only; aimed at frontend engineers.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `emilkowalski/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Skills for Designers and Engineers (Emil Kowalski) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Skills for Designers and Engineers (Emil Kowalski)?",
        a: "No. This page summarizes the README of emilkowalski/skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "diagram-design": {
    title: "Diagram Design",
    shortDesc: "Draws diagrams as one self-contained HTML + SVG file in your brand, 54 types; imports from draw.io, Mermaid, Excalidraw and PlantUML.",
    summary: "Very popular and supports many agents; the README includes a gallery and PNG/SVG export guide.",
    tldrAnswer: "Diagram Design (cathrynlavery/diagram-design) is an open-source GitHub repository with 81,118 stars (as of 2026-12-10) under the MIT license. Draws diagrams as one self-contained HTML + SVG file in your brand, 54 types; imports from draw.io, Mermaid, Excalidraw and PlantUML.",
    languageLabel: "English",
    adviceStudent: "Set up your brand colors once so every diagram matches.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draw matrices and processes for lectures.",
      "Draw app architecture for projects.",
      "Make report figures in your institution's branding."
    ],
    pros: [
      "Many diagram types in your brand colors.",
      "Imports from many tools."
    ],
    limits: [
      "Outputs HTML/SVG; export to PNG for Word.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `cathrynlavery/diagram-design` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Diagram Design use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Diagram Design?",
        a: "No. This page summarizes the README of cathrynlavery/diagram-design and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "architecture-diagram-generator": {
    title: "Architecture Diagram Generator",
    shortDesc: "Describe a system in plain English and Claude creates a dark-themed architecture diagram as an HTML file you open in a browser.",
    summary: "Works on claude.ai with no design skills needed, per the README.",
    tldrAnswer: "Architecture Diagram Generator (Cocoon-AI/architecture-diagram-generator) is an open-source GitHub repository with 7,713 stars (as of 2026-12-10) under the MIT license. Describe a system in plain English and Claude creates a dark-themed architecture diagram as an HTML file you open in a browser.",
    languageLabel: "English",
    adviceStudent: "List every component and data flow so the diagram is complete.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draw system architecture for software projects.",
      "Illustrate information systems in lectures.",
      "Update diagrams quickly as designs change."
    ],
    pros: [
      "Very easy, runs on claude.ai.",
      "Single HTML output."
    ],
    limits: [
      "Dark theme only; no update in about seven months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Cocoon-AI/architecture-diagram-generator` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Architecture Diagram Generator use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Architecture Diagram Generator?",
        a: "No. This page summarizes the README of Cocoon-AI/architecture-diagram-generator and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "hue-brand-design-system": {
    title: "Hue: Brand to Design System",
    shortDesc: "Learns a brand from a URL, name or screenshot and turns it into a full design system: color, type, spacing, components, light and dark modes.",
    summary: "Install once and every component the AI builds afterwards matches the brand, per the README.",
    tldrAnswer: "Hue (dominikmartn/hue) is an open-source GitHub repository with 975 stars (as of 2026-12-10) under the MIT license. Learns a brand from a URL, name or screenshot and turns it into a full design system: color, type, spacing, components, light and dark modes.",
    languageLabel: "English",
    adviceStudent: "Use it for your own brand or a client who agreed.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build UI consistent with brand identity.",
      "Create a design system for a new project.",
      "Teach students design tokens."
    ],
    pros: [
      "Consistent output across sessions.",
      "Light and dark modes."
    ],
    limits: [
      "Use only brands you have rights to.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `dominikmartn/hue` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Hue use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Hue?",
        a: "No. This page summarizes the README of dominikmartn/hue and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ux-ui-agent-skills": {
    title: "UX/UI Agent Skills (XIAS)",
    shortDesc: "Design-system doctrine, tokens, 26 runnable skills and 52 gates that measure what the agent builds, including WCAG 2.2 accessibility.",
    summary: "The README cites 2,144 reference design systems and no build tools or dependencies.",
    tldrAnswer: "UX/UI Agent Skills (XIAS) (plugin87/ux-ui-agent-skills) is an open-source GitHub repository with 3,301 stars (as of 2026-12-10) under the MIT license. Design-system doctrine, tokens, 26 runnable skills and 52 gates that measure what the agent builds, including WCAG 2.2 accessibility.",
    languageLabel: "English",
    adviceStudent: "Start with the accessibility gates, where the value is easiest to see.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Check UI against WCAG accessibility.",
      "Bring an existing design system into AI coding.",
      "Teach UX/UI design courses."
    ],
    pros: [
      "Measures output instead of trusting the agent.",
      "Supports many agents, including Antigravity."
    ],
    limits: [
      "Heavy for beginners; the README mentions a paid tier for some parts.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `plugin87/ux-ui-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does UX/UI Agent Skills (XIAS) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested UX/UI Agent Skills (XIAS)?",
        a: "No. This page summarizes the README of plugin87/ux-ui-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "gstack": {
    title: "gstack",
    shortDesc: "Slash-command roles: /office-hours pushes back on ideas, /review catches bugs in your diff, /qa tests in a real browser, plus a destructive-command guard.",
    summary: "Built by Garry Tan (President of Y Combinator) for daily use; the README publishes its evals.",
    tldrAnswer: "gstack (garrytan/gstack) is an open-source GitHub repository with 143,114 stars (as of 2026-12-10) under the MIT license. Slash-command roles: /office-hours pushes back on ideas, /review catches bugs in your diff, /qa tests in a real browser, plus a destructive-command guard.",
    languageLabel: "English",
    adviceStudent: "Start with /review on a small change.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Review AI-written code before production.",
      "Test UI in a real browser.",
      "Challenge a product idea before coding."
    ],
    pros: [
      "Public evals against running without it.",
      "Guards against destructive commands."
    ],
    limits: [
      "Aimed at developers using Git and pull requests.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `garrytan/gstack` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does gstack use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested gstack?",
        a: "No. This page summarizes the README of garrytan/gstack and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "spec-kit": {
    title: "Spec Kit by GitHub",
    shortDesc: "Open-source toolkit giving coding agents structured processes, reusable templates and documented outcomes; spec-driven development ships in core.",
    summary: "Published by GitHub; the README describes independent processes such as SDD, bug fixing and assessment.",
    tldrAnswer: "Spec Kit by GitHub (github/spec-kit) is an open-source GitHub repository with 154,845 stars (as of 2026-12-10) under the MIT license. Open-source toolkit giving coding agents structured processes, reusable templates and documented outcomes; spec-driven development ships in core.",
    languageLabel: "English",
    adviceStudent: "Read Choose your process to pick the right flow.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write specs before letting AI code.",
      "Standardize the process for student project teams.",
      "Record technical decisions systematically."
    ],
    pros: [
      "Official GitHub project, very popular.",
      "Customizable processes."
    ],
    limits: [
      "More a process toolkit than a single skill; the README mainly mentions GitHub Copilot.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `github/spec-kit` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Spec Kit by GitHub use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Spec Kit by GitHub?",
        a: "No. This page summarizes the README of github/spec-kit and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "understand-anything": {
    title: "Understand Anything",
    shortDesc: "A plugin that analyzes your project with multiple agents and builds a knowledge graph of every file, function, class and dependency to explore and search.",
    summary: "The README aims for graphs that teach rather than impress; supports many agents including Antigravity.",
    tldrAnswer: "Understand Anything (Egonex-AI/Understand-Anything) is an open-source GitHub repository with 96,014 stars (as of 2026-12-10) under the MIT license. A plugin that analyzes your project with multiple agents and builds a knowledge graph of every file, function, class and dependency to explore and search.",
    languageLabel: "English",
    adviceStudent: "Start with a small folder.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help new students understand a codebase quickly.",
      "Explain software architecture visually.",
      "Review a vibe-coded project part by part."
    ],
    pros: [
      "Built for understanding, not just drawing.",
      "Supports Antigravity."
    ],
    limits: [
      "The README promotes the team's other product; some parts need API keys.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Egonex-AI/Understand-Anything` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Understand Anything use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Understand Anything?",
        a: "No. This page summarizes the README of Egonex-AI/Understand-Anything and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "skill-seekers": {
    title: "Skill Seekers",
    shortDesc: "Converts 18 source types (docs sites, GitHub repos, PDFs, videos, notebooks, wikis and more) into structured knowledge for AI skills and RAG.",
    summary: "Multilingual README, with conflict detection across sources.",
    tldrAnswer: "Skill Seekers (yusufkaraaslan/Skill_Seekers) is an open-source GitHub repository with 15,463 stars (as of 2026-12-10) under the MIT license. Converts 18 source types (docs sites, GitHub repos, PDFs, videos, notebooks, wikis and more) into structured knowledge for AI skills and RAG.",
    languageLabel: "English",
    adviceStudent: "Feed it only material you have rights to.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build skills from internal faculty or company docs.",
      "Turn a library's documentation into a reference skill.",
      "Prepare data for RAG question answering."
    ],
    pros: [
      "Supports many source types.",
      "Detects contradictions across sources."
    ],
    limits: [
      "Technical setup required; some features need API keys.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `yusufkaraaslan/Skill_Seekers` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Skill Seekers use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Skill Seekers?",
        a: "No. This page summarizes the README of yusufkaraaslan/Skill_Seekers and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "unlazy": {
    title: "Unlazy",
    shortDesc: "Write the acceptance ledger first, run reviewed checks, reverify returned work and report only what the evidence supports.",
    summary: "Same author as Taste Skill; the README describes the Depth Tree method for multi-layer task splitting.",
    tldrAnswer: "Unlazy (Leonxlnx/unlazy) is an open-source GitHub repository with 4,601 stars (as of 2026-12-10) under the MIT license. Write the acceptance ledger first, run reviewed checks, reverify returned work and report only what the evidence supports.",
    languageLabel: "English",
    adviceStudent: "Pin an exact commit when installing.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Delegate large tasks while keeping quality control.",
      "Stop agents claiming done too early.",
      "Learn to write acceptance criteria."
    ],
    pros: [
      "Runnable gates.",
      "Evidence-based reporting."
    ],
    limits: [
      "Current version is not a tagged release per the README; no update in about three months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Leonxlnx/unlazy` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Unlazy use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Unlazy?",
        a: "No. This page summarizes the README of Leonxlnx/unlazy and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "career-ops": {
    title: "Career-Ops: Local AI Job Search Agent",
    shortDesc: "Paste a job and the agent checks whether it is still open, scores fit 1-5 against your CV, tailors the CV and drafts answers; you press Submit.",
    summary: "Runs on your machine per the README; the author used it to land a job, then open-sourced it.",
    tldrAnswer: "Career-Ops (career-ops-hq/career-ops) is an open-source GitHub repository with 87,665 stars (as of 2026-12-10) under the MIT license. Paste a job and the agent checks whether it is still open, scores fit 1-5 against your CV, tailors the CV and drafts answers; you press Submit.",
    languageLabel: "English",
    adviceStudent: "Never let the AI invent experience; check every CV line before sending.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Help final-year students filter suitable jobs.",
      "Tailor a CV for each role.",
      "Prepare interview answers."
    ],
    pros: [
      "You always press Submit yourself.",
      "Supports many agents, including Antigravity."
    ],
    limits: [
      "Examples lean toward overseas job markets; the README mentions paid services.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `career-ops-hq/career-ops` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Career-Ops use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Career-Ops?",
        a: "No. This page summarizes the README of career-ops-hq/career-ops and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "data-analytics-skills": {
    title: "Data Analytics Skills",
    shortDesc: "Thirty-one skills across the analyst workflow: data quality checks, deep dives, documentation, dashboards and presenting results.",
    summary: "The README says no setup required and works for any industry.",
    tldrAnswer: "Data Analytics Skills (nimrodfisher/data-analytics-skills) is an open-source GitHub repository with 583 stars (as of 2026-12-10) under the MIT license. Thirty-one skills across the analyst workflow: data quality checks, deep dives, documentation, dashboards and presenting results.",
    languageLabel: "English",
    adviceStudent: "Students should run the data quality skill before any analysis.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Check survey data quality before analysis.",
      "Dig into why a metric moved.",
      "Teach business data analytics."
    ],
    pros: [
      "Covers the whole analysis workflow.",
      "No complex setup."
    ],
    limits: [
      "Examples lean toward company data; verify calculations yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nimrodfisher/data-analytics-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Data Analytics Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Data Analytics Skills?",
        a: "No. This page summarizes the README of nimrodfisher/data-analytics-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "microsoft-fabric-skills": {
    title: "Microsoft Fabric Skills",
    shortDesc: "Reusable instructions that help AI understand Microsoft Fabric workloads, APIs, query patterns and operations; Power BI authoring is packaged separately.",
    summary: "Official Microsoft repository, installable via plugin marketplace per the README.",
    tldrAnswer: "Microsoft Fabric Skills (microsoft/skills-for-fabric) is an open-source GitHub repository with 1,423 stars (as of 2026-12-10) under the MIT license. Reusable instructions that help AI understand Microsoft Fabric workloads, APIs, query patterns and operations; Power BI authoring is packaged separately.",
    languageLabel: "English",
    adviceStudent: "Institutions with Microsoft 365 should check Fabric access first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build Power BI reports with AI help.",
      "Query Fabric data correctly.",
      "Teach MIS courses with enterprise tools."
    ],
    pros: [
      "Official Microsoft source.",
      "Frequently updated."
    ],
    limits: [
      "Requires a Microsoft Fabric account (usually paid per organization).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `microsoft/skills-for-fabric` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Microsoft Fabric Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Microsoft Fabric Skills?",
        a: "No. This page summarizes the README of microsoft/skills-for-fabric and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "agentii-investment-intelligence": {
    title: "Agentii Investment Intelligence",
    shortDesc: "Eighty-one skills across 14 verticals plus 30 MCP tools for equity research, covering 1,146+ US equities with full SEC filing history.",
    summary: "The README positions it as an open-source alternative to FactSet and S&P Global and warns it is not investment advice.",
    tldrAnswer: "Agentii Investment Intelligence (agentii-ai/agentii-investment-intelligence) is an open-source GitHub repository with 217 stars (as of 2026-12-10) under the Apache-2.0 license. Eighty-one skills across 14 verticals plus 30 MCP tools for equity research, covering 1,146+ US equities with full SEC filing history.",
    languageLabel: "English",
    adviceStudent: "Use for learning and research only, not investment advice.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze US company financials in finance courses.",
      "Query XBRL data for research.",
      "Practice writing equity research reports."
    ],
    pros: [
      "Structured SEC data.",
      "Apache-2.0 license."
    ],
    limits: [
      "Needs an Agentii API key (credits); US equities only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `agentii-ai/agentii-investment-intelligence` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Agentii Investment Intelligence use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Agentii Investment Intelligence?",
        a: "No. This page summarizes the README of agentii-ai/agentii-investment-intelligence and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "nature-skills": {
    title: "Nature Skills: Research Skills in the Style of Nature Papers",
    shortDesc: "About 25 research skills: reading and searching papers, writing, polishing, citations, scientific figures, statistics, reviewer responses, and turning papers into slides or Word.",
    summary: "The README stresses verifiable workflows and directly usable outputs; it includes a reference-checking skill (ref-verifier).",
    tldrAnswer: "Nature Skills (Yuan1z0825/nature-skills) is an open-source GitHub repository with 56,762 stars (as of 2026-12-10) under the Apache-2.0 license. About 25 research skills: reading and searching papers, writing, polishing, citations, scientific figures, statistics, reviewer responses, and turning papers into slides or Word.",
    languageLabel: "Chinese / English",
    adviceStudent: "Start with nature-polishing and nature-ref-verifier on a draft in progress.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Polish an English manuscript toward top-journal style.",
      "Redraw result figures to publication standard.",
      "Draft reviewer responses and check citations."
    ],
    pros: [
      "Covers almost the whole life of a paper.",
      "Includes a reference checker."
    ],
    limits: [
      "The main README is in Chinese with a shorter English version; it promotes the author's paid community.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Yuan1z0825/nature-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Nature Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Nature Skills?",
        a: "No. This page summarizes the README of Yuan1z0825/nature-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "auto-empirical-research-skills": {
    title: "Auto-Empirical Research Skills (AERS)",
    shortDesc: "A library of about 1,151 skills in 78 collections for empirical social science: causal inference, econometrics (DID, RD, IV, SCM), literature review, writing and replication.",
    summary: "Computation runs mainly on the author's StatsPAI Python library (MIT), with no Stata or R needed; a search page filters skills by method, stage, language and license.",
    tldrAnswer: "Auto-Empirical Research Skills (AERS) (brycewang-stanford/Auto-Empirical-Research-Skills) is an open-source GitHub repository with 5,530 stars (as of 2026-12-10) under the CC-BY-SA-4.0 (LICENSE file; GitHub shows NOASSERTION) license. A library of about 1,151 skills in 78 collections for empirical social science: causal inference, econometrics (DID, RD, IV, SCM), literature review, writing and replication.",
    languageLabel: "Chinese / English / Japanese / Korean",
    adviceStudent: "Economics PhD students should start with the root router skill, then pick the method collection.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design a DID or regression discontinuity model for an economics thesis.",
      "Replicate an econometrics paper in Python.",
      "Find the right skill for each research stage."
    ],
    pros: [
      "Strong fit for economics and policy research.",
      "No commercial statistics software required."
    ],
    limits: [
      "Many collections are snapshots of other repositories and keep their original licenses; check each collection's license before use.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `brycewang-stanford/Auto-Empirical-Research-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Auto-Empirical Research Skills (AERS) use, and can it be used commercially?",
        a: "The LICENSE file states CC BY-SA 4.0 (GitHub shows NOASSERTION): you may use, share, adapt and use it commercially, but must credit the author and keep derivatives under the same license."
      },
      {
        q: "Has VNEconomics tested Auto-Empirical Research Skills (AERS)?",
        a: "No. This page summarizes the README of brycewang-stanford/Auto-Empirical-Research-Skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "anti-defensive-writing": {
    title: "Anti-Defensive Writing for Academic Papers",
    shortDesc: "A lightweight, dependency-free skill that fixes the self-audit tone AI polishing gives papers: cuts self-undermining sentences and orders the argument as problem, gap, proposal, evidence.",
    summary: "Ships Chinese and English skills; the README has before and after tables.",
    tldrAnswer: "Anti-Defensive Writing for Academic Papers (Adkid-Zephyr/anti-defensive-writing-Skill) is an open-source GitHub repository with 7,976 stars (as of 2026-12-10) under the MIT license. A lightweight, dependency-free skill that fixes the self-audit tone AI polishing gives papers: cuts self-undermining sentences and orders the argument as problem, gap, proposal, evidence.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use it on drafts, then review to keep the limitations you need.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Fix discussion and conclusion sections that hedge too much.",
      "Restructure an introduction.",
      "Tie each experiment to one specific claim."
    ],
    pros: [
      "Very light, text only.",
      "English skill ready to use."
    ],
    limits: [
      "The \"lead with strengths\" rule can go too far; limitations must still be reported honestly as journals require.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Adkid-Zephyr/anti-defensive-writing-Skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Anti-Defensive Writing for Academic Papers use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Anti-Defensive Writing for Academic Papers?",
        a: "No. This page summarizes the README of Adkid-Zephyr/anti-defensive-writing-Skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "best-paper-writing-skill": {
    title: "Best-Paper-Writing-Skill",
    shortDesc: "A skill distilled from the abstracts and introductions of 60 CVPR, ICCV and NeurIPS award papers; drafts title, abstract, introduction, method, experiments and figures.",
    summary: "Comes with a text checker; the README reports the author's own test on one example.",
    tldrAnswer: "Best-Paper-Writing-Skill (gulucaptain/Best-Paper-Writing-Skill) is an open-source GitHub repository with 1,610 stars (as of 2026-12-10) under the CC-BY-4.0 (LICENSE file; GitHub shows NOASSERTION) license. A skill distilled from the abstracts and introductions of 60 CVPR, ICCV and NeurIPS award papers; drafts title, abstract, introduction, method, experiments and figures.",
    languageLabel: "English / Chinese",
    adviceStudent: "Give it your key points, then verify every number in the draft.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Rewrite an abstract to state the contribution instead of saying \"novel\".",
      "Draft an introduction with a concrete gap.",
      "Check a draft with the bundled checker."
    ],
    pros: [
      "Based on real award papers.",
      "Checker flags vague writing."
    ],
    limits: [
      "Patterns lean toward computer vision and ML; economics and social science need adaptation. GitHub shows NOASSERTION; the LICENSE file says CC BY 4.0.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `gulucaptain/Best-Paper-Writing-Skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Best-Paper-Writing-Skill use, and can it be used commercially?",
        a: "The repository uses CC-BY-4.0: you may use, share, adapt and use it commercially, but must credit the author and link the license."
      },
      {
        q: "Has VNEconomics tested Best-Paper-Writing-Skill?",
        a: "No. This page summarizes the README of gulucaptain/Best-Paper-Writing-Skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "labrat-ml-research": {
    title: "Lab Rat: Careful ML Research Skills",
    shortDesc: "Eleven skills that make the agent work like a careful ML researcher: reproduce papers, compare runs under the same conditions, and check every claim before spending compute.",
    summary: "The author holds a PhD in AI; the README says each guardrail comes from real mistakes across 2,200+ Claude Code and Codex sessions. Formerly named phd-skills.",
    tldrAnswer: "Lab Rat (fcakyon/labrat) is an open-source GitHub repository with 500 stars (as of 2026-12-10) under the MIT license. Eleven skills that make the agent work like a careful ML researcher: reproduce papers, compare runs under the same conditions, and check every claim before spending compute.",
    languageLabel: "English",
    adviceStudent: "Best for research groups running GPU experiments.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Reproduce an ML paper's results.",
      "Compare training runs fairly.",
      "Check claims in a paper before submission."
    ],
    pros: [
      "Guardrails based on real failures.",
      "Supports several agents."
    ],
    limits: [
      "Paper search needs the separate Paper Search CLI; research peer review and notifications run in Claude Code only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `fcakyon/labrat` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Lab Rat use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Lab Rat?",
        a: "No. This page summarizes the README of fcakyon/labrat and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "humanities-writing-companion": {
    title: "Humanities Writing Companion",
    shortDesc: "A skill for humanities scholars whose main output is long argumentative text: history, philosophy, literature, cultural studies, art history and religious studies.",
    summary: "Eleven modes per the repository description, from Socratic research to drafting and revision; includes a wiki and English and Chinese skills.",
    tldrAnswer: "Humanities Writing Companion (tizzy916/humanities-writing-companion) is an open-source GitHub repository with 523 stars (as of 2026-12-10) under the CC-BY-NC-4.0 (LICENSE file; GitHub shows NOASSERTION) license. A skill for humanities scholars whose main output is long argumentative text: history, philosophy, literature, cultural studies, art history and religious studies.",
    languageLabel: "English / Chinese",
    adviceStudent: "Use it to challenge your argument, not to write the thesis for you.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Develop arguments for cultural or historical research.",
      "Review the argument structure of a thesis chapter.",
      "Practice framing research questions."
    ],
    pros: [
      "A rare skill focused on the humanities.",
      "Socratic dialogue mode."
    ],
    limits: [
      "License CC BY-NC 4.0 (LICENSE file; GitHub shows NOASSERTION): no commercial use.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tizzy916/humanities-writing-companion` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Humanities Writing Companion use, and can it be used commercially?",
        a: "The LICENSE file states CC BY-NC 4.0 (GitHub shows NOASSERTION): allowed for study and non-commercial use with attribution; commercial use is prohibited."
      },
      {
        q: "Has VNEconomics tested Humanities Writing Companion?",
        a: "No. This page summarizes the README of tizzy916/humanities-writing-companion and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "education-agent-skills": {
    title: "Education Agent Skills Library",
    shortDesc: "A library of 165 education skills across 20 domains: lesson design, assessment, inclusion, AI literacy and professional development, with an educator-toolkit plugin and 13 separate student study skills.",
    summary: "The README says it runs locally on your own AI account with no external servers or student data collection; guardrails reject pseudoscience such as VAK learning styles.",
    tldrAnswer: "Education Agent Skills Library (GarethManning/education-agent-skills) is an open-source GitHub repository with 1,121 stars (as of 2026-12-10) under the CC-BY-SA-4.0 (LICENSE file; GitHub shows NOASSERTION) license. A library of 165 education skills across 20 domains: lesson design, assessment, inclusion, AI literacy and professional development, with an educator-toolkit plugin and 13 separate student study skills.",
    languageLabel: "English",
    adviceStudent: "Lecturers should install educator-toolkit first and load skills only as needed.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan research-based lessons and class activities.",
      "Design rubrics and assessment questions.",
      "Train lecturers on AI literacy in teaching."
    ],
    pros: [
      "Very broad and grounded in learning science.",
      "Guardrails against pseudoscience."
    ],
    limits: [
      "Examples reflect Western education settings; CC BY-SA 4.0 requires derivatives to keep the same license.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `GarethManning/education-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Education Agent Skills Library use, and can it be used commercially?",
        a: "The LICENSE file states CC BY-SA 4.0 (GitHub shows NOASSERTION): you may use, share, adapt and use it commercially, but must credit the author and keep derivatives under the same license."
      },
      {
        q: "Has VNEconomics tested Education Agent Skills Library?",
        a: "No. This page summarizes the README of GarethManning/education-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "tutor-skills-obsidian": {
    title: "Tutor Skills: Obsidian StudyVault and Quiz Tutor",
    shortDesc: "Two skills: tutor-setup turns PDFs, Markdown, HTML, EPUB or source code into an Obsidian study vault with linked notes and practice questions; tutor quizzes four questions per round, grades them and tracks progress per concept.",
    summary: "Closes the loop from content to comprehension, per the README.",
    tldrAnswer: "Tutor Skills (bevibing/tutor-skills) is an open-source GitHub repository with 1,455 stars (as of 2026-12-10) under the MIT license. Two skills: tutor-setup turns PDFs, Markdown, HTML, EPUB or source code into an Obsidian study vault with linked notes and practice questions; tutor quizzes four questions per round, grades them and tracks progress per concept.",
    languageLabel: "English",
    adviceStudent: "Try one textbook chapter before a whole course.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students revise from PDF textbooks.",
      "Lecturers build chapter practice questions.",
      "Learn a new codebase."
    ],
    pros: [
      "Concept-level progress tracking.",
      "Data stays in your Obsidian vault."
    ],
    limits: [
      "Needs Obsidian to view the vault; no update in about nine months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `bevibing/tutor-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Tutor Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Tutor Skills?",
        a: "No. This page summarizes the README of bevibing/tutor-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "teacher-to-skills": {
    title: "Teacher-to-Skills",
    shortDesc: "Feed in a teacher's lectures, books, recordings, handouts and written feedback; the skill extracts how they frame problems, judge work and correct mistakes, then packages that as a source-backed AI tutor.",
    summary: "The tutor has you try first, corrects you by the teacher's standards and remembers your mistakes for review; the README says it never claims to clone the teacher and marks missing evidence.",
    tldrAnswer: "Teacher-to-Skills (JuneYaooo/teacher-to-skills) is an open-source GitHub repository with 498 stars (as of 2026-12-10) under the Apache-2.0 license. Feed in a teacher's lectures, books, recordings, handouts and written feedback; the skill extracts how they frame problems, judge work and correct mistakes, then packages that as a source-backed AI tutor.",
    languageLabel: "Chinese / English",
    adviceStudent: "Lecturers can try it with their own course materials.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn your own lectures into a tutor for students.",
      "Learn an expert's method from their materials.",
      "Review with feedback based on course criteria."
    ],
    pros: [
      "Important claims trace back to sources.",
      "Does not invent what the teacher would say."
    ],
    limits: [
      "Use only materials you have rights to; get the teacher's consent before distilling someone else's lectures.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `JuneYaooo/teacher-to-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Teacher-to-Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Teacher-to-Skills?",
        a: "No. This page summarizes the README of JuneYaooo/teacher-to-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "math-modeling-skills": {
    title: "Math Modeling Skills: Full Toolkit for Modeling Contests",
    shortDesc: "Two skills for the CUMCM (China) and MCM/ICM (US) modeling contests: the solver breaks down problems, searches literature, matches models and writes code; the paper skill guides writing and layout.",
    summary: "The README says the rules come from 150+ award papers from 2018 to 2025, with 22 Python and 7 MATLAB templates.",
    tldrAnswer: "Math Modeling Skills (Lupynow/math-modeling-skills) is an open-source GitHub repository with 467 stars (as of 2026-12-10) under the MIT license. Two skills for the CUMCM (China) and MCM/ICM (US) modeling contests: the solver breaks down problems, searches literature, matches models and writes code; the paper skill guides writing and layout.",
    languageLabel: "Chinese",
    adviceStudent: "Use it for practice and method learning; check AI rules before any real contest.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Student teams practicing for MCM/ICM.",
      "Lecturers teaching modeling or optimization.",
      "Reference structure for modeling papers."
    ],
    pros: [
      "Runnable code templates.",
      "Based on real award papers."
    ],
    limits: [
      "README and skills are in Chinese; contest rules may ban or limit AI use, so read them carefully.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Lupynow/math-modeling-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Math Modeling Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Math Modeling Skills?",
        a: "No. This page summarizes the README of Lupynow/math-modeling-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "visualize-interactive-lessons": {
    title: "Visualize: Interactive Visual Explanations",
    shortDesc: "Ask something like \"explain how a V6 engine works\" and it builds one offline HTML file: an orbitable 3D model or a 2D instrument for algorithms, with voiceover and sliders for what-if variants.",
    summary: "The README says the simulation model is checked in headless Chrome and reviewed by two independent passes.",
    tldrAnswer: "Visualize (Aaryan1524/Visualize) is an open-source GitHub repository with 1,527 stars (as of 2026-12-10) under the MIT license. Ask something like \"explain how a V6 engine works\" and it builds one offline HTML file: an orbitable 3D model or a 2D instrument for algorithms, with voiceover and sliders for what-if variants.",
    languageLabel: "English",
    adviceStudent: "Test it on a concept you know well to judge accuracy first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lecturers create mechanism illustrations for classes.",
      "Explain algorithms or systems with animation.",
      "Students self-study hard concepts."
    ],
    pros: [
      "Output is one offline HTML file.",
      "Voiceover and tuning sliders."
    ],
    limits: [
      "Needs npm install after download; quality depends on simulation accuracy, so check the content before teaching.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Aaryan1524/Visualize` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Visualize use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Visualize?",
        a: "No. This page summarizes the README of Aaryan1524/Visualize and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "eli5-explainer": {
    title: "ELI5: Explain Anything to Anyone",
    shortDesc: "The skill detects the audience in your prompt (kids, students, managers, engineers, parents) and adjusts vocabulary, analogies and tone.",
    summary: "The README shows examples such as explaining a database index or git merge conflicts for each audience.",
    tldrAnswer: "ELI5 (DreambigOu/ELI5) is an open-source GitHub repository with 2,289 stars (as of 2026-12-10) under the MIT license. The skill detects the audience in your prompt (kids, students, managers, engineers, parents) and adjusts vocabulary, analogies and tone.",
    languageLabel: "English",
    adviceStudent: "Name the audience in the prompt for the best result.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lecturers prepare explanations for first-year students.",
      "Explain technical results to leadership.",
      "Write popular-science content."
    ],
    pros: [
      "Very simple, ready to use.",
      "Fits teaching and communication."
    ],
    limits: [
      "Documents Claude Code only; no update in about nine months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `DreambigOu/ELI5` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ELI5 use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ELI5?",
        a: "No. This page summarizes the README of DreambigOu/ELI5 and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "socratic-tutor-janestreet": {
    title: "Socratic Tutor by Jane Street",
    shortDesc: "The socratic-tutor skill turns the model into a strict personal tutor: a diagnostic, a skill map with levels 0 to 5, one question at a time, spaced review and a final assessment.",
    summary: "Exported by Jane Street from its internal repository; works with agents that support SKILL.md or pasted into a plain chatbot.",
    tldrAnswer: "Socratic Tutor by Jane Street (janestreet/agent_skills) is an open-source GitHub repository with 18,111 stars (as of 2026-12-10) under the MIT license. The socratic-tutor skill turns the model into a strict personal tutor: a diagnostic, a skill map with levels 0 to 5, one question at a time, spaced review and a final assessment.",
    languageLabel: "English",
    adviceStudent: "State your learning goal and session length at the start.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Self-study a new subject with a path.",
      "Lecturers learn how to ask guiding questions.",
      "Exam review through step-by-step questioning."
    ],
    pros: [
      "From a reputable organization.",
      "Works even in a plain chatbot."
    ],
    limits: [
      "The repository currently holds one skill; the README names no specific agents.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `janestreet/agent_skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Socratic Tutor by Jane Street use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Socratic Tutor by Jane Street?",
        a: "No. This page summarizes the README of janestreet/agent_skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "finance-skills-himself65": {
    title: "Finance Skills for AI Financial Analysis",
    shortDesc: "About 26 financial analysis and trading skills in the Agent Skills format, grouped into plugins such as market analysis and data providers.",
    summary: "Has its own documentation and demo site; the README warns it is educational only and not financial advice.",
    tldrAnswer: "Finance Skills for AI Financial Analysis (himself65/finance-skills) is an open-source GitHub repository with 3,662 stars (as of 2026-12-10) under the MIT license. About 26 financial analysis and trading skills in the Agent Skills format, grouped into plugins such as market analysis and data providers.",
    languageLabel: "English",
    adviceStudent: "Use for study and research; do not make investment decisions on AI output alone.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze company financial statements.",
      "Compile market data for finance lectures.",
      "Practice technical analysis on historical data."
    ],
    pros: [
      "Clear groups, install one at a time.",
      "Clear risk warning."
    ],
    limits: [
      "Some skills need data-provider accounts or APIs; content is not investment advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `himself65/finance-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Finance Skills for AI Financial Analysis use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Finance Skills for AI Financial Analysis?",
        a: "No. This page summarizes the README of himself65/finance-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "tradermonty-trading-skills": {
    title: "Claude Trading Skills by TraderMonty",
    shortDesc: "A workflow toolkit for time-constrained individual investors: long-term investing, ETFs and dividend stocks as the core, disciplined swing trading as a satellite; covers market review, risk management, trade planning, journaling and improvement.",
    summary: "The README says the goal is not to hand buy or sell decisions to AI and that it is not a signal service; different from the agiprolabs Claude Trading Skills already listed.",
    tldrAnswer: "Claude Trading Skills by TraderMonty (tradermonty/claude-trading-skills) is an open-source GitHub repository with 10,430 stars (as of 2026-12-10) under the MIT license. A workflow toolkit for time-constrained individual investors: long-term investing, ETFs and dividend stocks as the core, disciplined swing trading as a satellite; covers market review, risk management, trade planning, journaling and improvement.",
    languageLabel: "English / Japanese",
    adviceStudent: "Start with journaling and risk management before the analysis parts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a weekly market review routine.",
      "Plan trades and stop-loss rules.",
      "Teach personal investing with a sample process."
    ],
    pros: [
      "Focus on process and risk management.",
      "Has privacy and security policies."
    ],
    limits: [
      "Examples mostly target US markets; not investment, tax or legal advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tradermonty/claude-trading-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Trading Skills by TraderMonty use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Trading Skills by TraderMonty?",
        a: "No. This page summarizes the README of tradermonty/claude-trading-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "serenity-supply-chain-research": {
    title: "Serenity Skill: Supply-Chain Bottleneck Research",
    shortDesc: "Turns the supply-chain research patterns in Serenity's (@aleabitoreddit) public material into a workflow: which layers are hard to expand, what each company sells, effects on margins, cash flow and valuation, and what evidence would change priorities.",
    summary: "Focused on China A-share technology and advanced manufacturing but adaptable to other markets; the host agent supplies web search.",
    tldrAnswer: "Serenity Skill (muxuuu/serenity-skill) is an open-source GitHub repository with 4,216 stars (as of 2026-12-10) under the MIT license. Turns the supply-chain research patterns in Serenity's (@aleabitoreddit) public material into a workflow: which layers are hard to expand, what each company sells, effects on margins, cash flow and valuation, and what evidence would change priorities.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use it as a thinking framework and verify numbers from original filings.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyze semiconductor and AI value chains for research.",
      "Compare companies in the same supply chain.",
      "Teach value-chain research methods."
    ],
    pros: [
      "Clear framework with a counterargument step.",
      "No data account required."
    ],
    limits: [
      "Provides no real-time data; the method comes from one investor's public material and is not investment advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `muxuuu/serenity-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Serenity Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Serenity Skill?",
        a: "No. This page summarizes the README of muxuuu/serenity-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "huashu-report": {
    title: "Huashu Report: Institution-Grade Research Reports",
    shortDesc: "A skill for industry reports, white papers, annual surveys and data insight pieces; the agent works in turn as researcher, editor, information designer and data visualizer.",
    summary: "The README says the rules come from 41 reports published in 2026 by institutions such as Stanford HAI, McKinsey, BCG, PwC and the World Bank; for example, chart titles state the finding and a section rebuts itself.",
    tldrAnswer: "Huashu Report (alchaincyf/huashu-report) is an open-source GitHub repository with 519 stars (as of 2026-12-10) under the MIT license. A skill for industry reports, white papers, annual surveys and data insight pieces; the agent works in turn as researcher, editor, information designer and data visualizer.",
    languageLabel: "Chinese",
    adviceStudent: "Apply two rules right away: chart titles state the finding, and include a self-rebuttal section.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write an industry or survey report.",
      "Present research results to leadership.",
      "Teach students professional analytical report writing."
    ],
    pros: [
      "Rules based on real reports.",
      "No external service dependency."
    ],
    limits: [
      "The README is in Chinese; PDF output needs Chromium/Playwright and Poppler installed locally.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `alchaincyf/huashu-report` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Huashu Report use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Huashu Report?",
        a: "No. This page summarizes the README of alchaincyf/huashu-report and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "grc-compliance-skills": {
    title: "Claude Skills for Governance, Risk and Compliance",
    shortDesc: "Governance, risk and compliance skills: ISO 27001, SOC 2, GDPR, HIPAA, NIST CSF, PCI DSS, ISO 42001 (AI management), ISO 27701, DORA, NIST AI RMF and more.",
    summary: "The README reports a self-run evaluation of 94% versus a 51% baseline across 180 test cases.",
    tldrAnswer: "Claude Skills for Governance, Risk and Compliance (Sushegaad/Claude-Skills-Governance-Risk-and-Compliance) is an open-source GitHub repository with 1,150 stars (as of 2026-12-10) under the MIT license. Governance, risk and compliance skills: ISO 27001, SOC 2, GDPR, HIPAA, NIST CSF, PCI DSS, ISO 42001 (AI management), ISO 27701, DORA, NIST AI RMF and more.",
    languageLabel: "English",
    adviceStudent: "Use it for drafts and checklists, then have an expert review.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Prepare ISO 27001 or SOC 2 audit documents.",
      "Review data handling against GDPR.",
      "Teach risk management and information security."
    ],
    pros: [
      "Covers many international frameworks.",
      "Includes ISO 42001 for AI management."
    ],
    limits: [
      "Does not replace auditors or legal advice; has no framework for Vietnam's personal data protection rules.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Sushegaad/Claude-Skills-Governance-Risk-and-Compliance` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Skills for Governance, Risk and Compliance use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Skills for Governance, Risk and Compliance?",
        a: "No. This page summarizes the README of Sushegaad/Claude-Skills-Governance-Risk-and-Compliance and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "huashu-excel": {
    title: "Huashu Excel: Traceable Excel Data Analysis",
    shortDesc: "An eight-step Excel analysis skill: check messy sheets, clean, align on the request, analyze, reconcile and deliver; it reads raw cells before pandas and uses total rows as free checksums.",
    summary: "The README shows a common approach overstating a total by 161% with no error; the skill runs a final check and withholds numbers that fail.",
    tldrAnswer: "Huashu Excel (alchaincyf/huashu-excel) is an open-source GitHub repository with 491 stars (as of 2026-12-10) under the MIT license. An eight-step Excel analysis skill: check messy sheets, clean, align on the request, analyze, reconcile and deliver; it reads raw cells before pandas and uses total rows as free checksums.",
    languageLabel: "Chinese",
    adviceStudent: "Use it on any spreadsheet someone sends you before calculating.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Handle sheets with merged cells, two-level headers and subtotal rows.",
      "Reconcile figures before reporting.",
      "Teach students careful data analysis."
    ],
    pros: [
      "Focus on traceability and reconciliation.",
      "Only needs openpyxl."
    ],
    limits: [
      "The README is in Chinese; examples use Chinese spreadsheets.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `alchaincyf/huashu-excel` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Huashu Excel use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Huashu Excel?",
        a: "No. This page summarizes the README of alchaincyf/huashu-excel and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "dbt-agent-skills": {
    title: "dbt Agent Skills (official)",
    shortDesc: "Official dbt Labs skills: build and modify dbt models, write tests, explore sources, semantic layer with MetricFlow, dbt Mesh, troubleshoot job failures, and migrate from dbt Core to dbt v2.",
    summary: "Skills load automatically when the prompt matches; they are not slash commands, per the README.",
    tldrAnswer: "dbt Agent Skills (official) (dbt-labs/dbt-agent-skills) is an open-source GitHub repository with 783 stars (as of 2026-12-10) under the Apache-2.0 license. Official dbt Labs skills: build and modify dbt models, write tests, explore sources, semantic layer with MetricFlow, dbt Mesh, troubleshoot job failures, and migrate from dbt Core to dbt v2.",
    languageLabel: "English",
    adviceStudent: "Best for teams already on dbt; newcomers should learn dbt basics first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build data pipelines for an enterprise warehouse.",
      "Define metrics in the semantic layer.",
      "Teach modern data engineering."
    ],
    pros: [
      "Published by dbt Labs itself.",
      "Covers operations and version migration."
    ],
    limits: [
      "Needs an existing dbt project and warehouse; some parts use the dbt MCP server.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `dbt-labs/dbt-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does dbt Agent Skills (official) use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested dbt Agent Skills (official)?",
        a: "No. This page summarizes the README of dbt-labs/dbt-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "power-bi-agentic-development": {
    title: "Power BI Agentic Development",
    shortDesc: "A plugin marketplace of skills, subagents and hooks for agents working with Power BI and Microsoft Fabric: semantic models, reports, workspaces and deployment pipelines, plus the pbir-cli tool and a video walkthrough.",
    summary: "Released weekly per the README.",
    tldrAnswer: "Power BI Agentic Development (data-goblin/power-bi-agentic-development) is an open-source GitHub repository with 1,126 stars (as of 2026-12-10) under the GPL-3.0 license. A plugin marketplace of skills, subagents and hooks for agents working with Power BI and Microsoft Fabric: semantic models, reports, workspaces and deployment pipelines, plus the pbir-cli tool and a video walkthrough.",
    languageLabel: "English",
    adviceStudent: "Pin a stable version for real work.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit semantic models and DAX with an agent.",
      "Automate Power BI reports.",
      "Teach business analytics with Power BI."
    ],
    pros: [
      "Deep Power BI and Fabric focus.",
      "Includes subagents and hooks."
    ],
    limits: [
      "The README warns versions 26.26 to 26.38 are breaking; licensed GPL-3.0.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `data-goblin/power-bi-agentic-development` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Power BI Agentic Development use, and can it be used commercially?",
        a: "The repository uses GPL-3.0: free to use and modify; if you redistribute the original or a modified version it must stay under the GPL with source available."
      },
      {
        q: "Has VNEconomics tested Power BI Agentic Development?",
        a: "No. This page summarizes the README of data-goblin/power-bi-agentic-development and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "dashboard-design-skill": {
    title: "Dashboard Design Skill",
    shortDesc: "Gives the agent a product designer's judgment for dashboards: picks the right numbers, proposes two layouts, builds every component and state, then checks the result on real screenshots.",
    summary: "The README's before and after table: bullet graphs instead of radial gauges, no trapezoid funnels that distort ratios, no red -100% when 1 sale became 0.",
    tldrAnswer: "Dashboard Design Skill (abdiraimov-otabek/dashboard-design-skill) is an open-source GitHub repository with 1,427 stars (as of 2026-12-10) under the MIT license. Gives the agent a product designer's judgment for dashboards: picks the right numbers, proposes two layouts, builds every component and state, then checks the result on real screenshots.",
    languageLabel: "English",
    adviceStudent: "Read the \"What it changes\" section of the README to learn the rules quickly.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build revenue or operations dashboards.",
      "Fix hard-to-read dashboards.",
      "Teach honest data visualization."
    ],
    pros: [
      "Concrete visualization rules.",
      "Checks with real screenshots."
    ],
    limits: [
      "Focused on web UI; does not replace BI tools such as Power BI or Tableau.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `abdiraimov-otabek/dashboard-design-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Dashboard Design Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Dashboard Design Skill?",
        a: "No. This page summarizes the README of abdiraimov-otabek/dashboard-design-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "aaron-marketing-skills": {
    title: "Aaron Marketing Skills: 120 Skills as an AI Marketing Staff",
    shortDesc: "120 marketing skills across seven disciplines: narrative, SEO/GEO, social, email, paid ads, influencer and launch; each has a multi-phase flow and its own quality auditor.",
    summary: "A router command handles natural-language goals; it merges the author's earlier seo-geo-claude-skills and influencer-marketing-agent-skills repositories.",
    tldrAnswer: "Aaron Marketing Skills (aaron-he-zhu/aaron-marketing-skills) is an open-source GitHub repository with 3,253 stars (as of 2026-12-10) under the Apache-2.0 license. 120 marketing skills across seven disciplines: narrative, SEO/GEO, social, email, paid ads, influencer and launch; each has a multi-phase flow and its own quality auditor.",
    languageLabel: "English (multilingual README)",
    adviceStudent: "Start with the SEO/GEO discipline and the router command.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan integrated marketing for a small business.",
      "Audit content against E-E-A-T criteria.",
      "Teach digital marketing channel by channel."
    ],
    pros: [
      "Very broad with quality auditors.",
      "Installs as a plugin or portable skills on many agents."
    ],
    limits: [
      "Its size takes time to learn; examples lean toward international markets.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `aaron-he-zhu/aaron-marketing-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Aaron Marketing Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Aaron Marketing Skills?",
        a: "No. This page summarizes the README of aaron-he-zhu/aaron-marketing-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "notfair-seo-geo-plugin": {
    title: "NotFair Plugin: SEO, GEO and Marketing Skills",
    shortDesc: "About 46 marketing skills with concrete workflows: full-site SEO audits, keyword research, technical SEO, schema and local SEO; GEO/AEO for ChatGPT, Perplexity, Gemini and Google AI Overviews; Google, Meta, TikTok and LinkedIn Ads management.",
    summary: "Each skill has a readable WORKFLOW.md and declarative eval cases where needed, per the README.",
    tldrAnswer: "NotFair Plugin (nowork-studio/notfair-plugin) is an open-source GitHub repository with 4,389 stars (as of 2026-12-10) under the MIT license. About 46 marketing skills with concrete workflows: full-site SEO audits, keyword research, technical SEO, schema and local SEO; GEO/AEO for ChatGPT, Perplexity, Gemini and Google AI Overviews; Google, Meta, TikTok and LinkedIn Ads management.",
    languageLabel: "English",
    adviceStudent: "Run audits first and allow account changes only after review.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a business website's SEO.",
      "Optimize content to be cited by AI.",
      "Review Google Ads and Meta Ads accounts."
    ],
    pros: [
      "Clear, readable workflows.",
      "Approval boundaries before ad changes."
    ],
    limits: [
      "Ad skills need connected ad accounts; grant limited permissions.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nowork-studio/notfair-plugin` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does NotFair Plugin use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested NotFair Plugin?",
        a: "No. This page summarizes the README of nowork-studio/notfair-plugin and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "linkedin-skills-bulaev": {
    title: "LinkedIn Skills for Claude Code and Codex",
    shortDesc: "Twelve skills that write LinkedIn posts, comments and replies in your voice: drafting, stripping AI tells and waiting for your approval before anything is posted.",
    summary: "The same team ships matching bundles for X and Instagram; installs on Codex, Claude Code and claude.ai.",
    tldrAnswer: "LinkedIn Skills for Claude Code and Codex (sergebulaev/linkedin-skills) is an open-source GitHub repository with 6,510 stars (as of 2026-12-10) under the MIT license. Twelve skills that write LinkedIn posts, comments and replies in your voice: drafting, stripping AI tells and waiting for your approval before anything is posted.",
    languageLabel: "English",
    adviceStudent: "Give it a few past posts to learn your voice first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lecturers and experts building a LinkedIn presence.",
      "Write quality comments to grow a network.",
      "Teach students professional content writing."
    ],
    pros: [
      "Approval step before posting.",
      "Learns your writing voice."
    ],
    limits: [
      "Defaults to English; Vietnamese content needs testing and tuning.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sergebulaev/linkedin-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does LinkedIn Skills for Claude Code and Codex use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested LinkedIn Skills for Claude Code and Codex?",
        a: "No. This page summarizes the README of sergebulaev/linkedin-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "fire-your-seo-agency": {
    title: "Fire Your SEO Agency",
    shortDesc: "A skill that lets your agent audit a site, fix what is broken and measure results across SEO, AEO, GEO, LLMO and Naver (Korea's search engine).",
    summary: "The README argues most \"AI visibility\" agency work is public standards and repeatable checklists, with a sample audit of a real homepage.",
    tldrAnswer: "Fire Your SEO Agency (leopard627/fire-your-seo-agency) is an open-source GitHub repository with 1,033 stars (as of 2026-12-10) under the MIT license. A skill that lets your agent audit a site, fix what is broken and measure results across SEO, AEO, GEO, LLMO and Naver (Korea's search engine).",
    languageLabel: "English / Korean",
    adviceStudent: "Run the audit first and review the fixes before letting the agent edit the site.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a site's SEO and GEO before hiring an agency.",
      "Check robots.txt, llms.txt, sitemap and canonical tags.",
      "Teach students a modern SEO audit process."
    ],
    pros: [
      "Covers AEO and GEO for AI engines.",
      "Real audit example."
    ],
    limits: [
      "The Naver part only helps the Korean market; no ranking or AI-citation guarantee.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `leopard627/fire-your-seo-agency` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Fire Your SEO Agency use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Fire Your SEO Agency?",
        a: "No. This page summarizes the README of leopard627/fire-your-seo-agency and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "self-media-content-workflow": {
    title: "Self Media Content Workflow Skills",
    shortDesc: "About ten skills for social content operations: from idea to brief, account strategy, trend and competitor research, platform-native copy, visuals and publishing packages.",
    summary: "The README stresses tool independence, five mandatory approval gates and drafts by default with no automatic posting; every key number needs a source.",
    tldrAnswer: "Self Media Content Workflow Skills (yanhua1010/self-media-content-workflow) is an open-source GitHub repository with 770 stars (as of 2026-12-10) under the MIT license. About ten skills for social content operations: from idea to brief, account strategy, trend and competitor research, platform-native copy, visuals and publishing packages.",
    languageLabel: "English / Chinese",
    adviceStudent: "Start with the brief and platform copywriting skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan multi-platform content for a brand.",
      "Turn one topic into platform-native posts.",
      "Teach a reviewed content production process."
    ],
    pros: [
      "Approval gates, no auto-posting.",
      "Requires sourced numbers."
    ],
    limits: [
      "Examples lean toward Chinese platforms; the digital-human part requires you to manage likeness and voice data yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `yanhua1010/self-media-content-workflow` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Self Media Content Workflow Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Self Media Content Workflow Skills?",
        a: "No. This page summarizes the README of yanhua1010/self-media-content-workflow and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ootto-content-skills": {
    title: "Claude Content Skills by Ootto",
    shortDesc: "Skills that work like a content team: find formats in demand, break down viral reels, write hooks, scripts, captions and hashtags, repurpose content and plan a two-week calendar.",
    summary: "Includes a memory skill that saves sessions to an Obsidian vault; the README says the hook skill draws on the author's data from 262 posts.",
    tldrAnswer: "Claude Content Skills by Ootto (Ootto-AI/claude-content-skills) is an open-source GitHub repository with 678 stars (as of 2026-12-10) under the MIT license. Skills that work like a content team: find formats in demand, break down viral reels, write hooks, scripts, captions and hashtags, repurpose content and plan a two-week calendar.",
    languageLabel: "English",
    adviceStudent: "Use the hook and script skills; decide carefully about automated DMs.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Produce Reels scripts for a brand.",
      "Turn one blog post into several short-video ideas.",
      "Plan a two-week posting calendar."
    ],
    pros: [
      "Full flow from idea to post.",
      "Includes a humanizer skill."
    ],
    limits: [
      "Published by a company selling automation services; the auto comment-reply and DM skill needs care with platform policies.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Ootto-AI/claude-content-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Content Skills by Ootto use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Content Skills by Ootto?",
        a: "No. This page summarizes the README of Ootto-AI/claude-content-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "logo-design-skill": {
    title: "Logo Design Skill for Claude and AI Agents",
    shortDesc: "Turns the agent into a disciplined identity designer: brief, mark type, concepts, geometric construction, optical corrections, color, typography, testing and delivery with brand guidelines.",
    summary: "Includes a reference library of 1,400+ classified SVG logos and Python tools to audit SVGs and build 16 px, one-color, reversed, mockup and favicon test sheets.",
    tldrAnswer: "Logo Design Skill for Claude and AI Agents (kaankiziltug/logo-design-skill) is an open-source GitHub repository with 8,994 stars (as of 2026-12-10) under the MIT license. Turns the agent into a disciplined identity designer: brief, mark type, concepts, geometric construction, optical corrections, color, typography, testing and delivery with brand guidelines.",
    languageLabel: "English",
    adviceStudent: "Trademark registration needs a separate search with the IP office.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design a logo for a student startup.",
      "Test an existing logo at small sizes.",
      "Teach the brand identity design process."
    ],
    pros: [
      "Structured process with testing.",
      "Dependency-free Python tools."
    ],
    limits: [
      "The logo library is for study, not copying; check for trademark conflicts before real use.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kaankiziltug/logo-design-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Logo Design Skill for Claude and AI Agents use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Logo Design Skill for Claude and AI Agents?",
        a: "No. This page summarizes the README of kaankiziltug/logo-design-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ai-job-search": {
    title: "AI Job Search: Job Application Framework on Claude Code",
    shortDesc: "A job-search framework that runs on your machine: build a self-profile, evaluate fit for postings, tailor CVs and cover letters through a drafter-reviewer pipeline, prepare interviews and track outcomes.",
    summary: "The author, a geophysicist laid off in late 2025, reports 69 applications, 20 first interviews and one contract with it. The core is language- and country-agnostic.",
    tldrAnswer: "AI Job Search (ai-job-search-dev/ai-job-search) is an open-source GitHub repository with 75,279 stars (as of 2026-12-10) under the MIT license. A job-search framework that runs on your machine: build a self-profile, evaluate fit for postings, tailor CVs and cover letters through a drafter-reviewer pipeline, prepare interviews and track outcomes.",
    languageLabel: "English",
    adviceStudent: "Fill in the self-profile carefully before letting the agent write CVs.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Final-year students prepare applications.",
      "Tailor a CV for each role.",
      "Run mock interviews by stage."
    ],
    pros: [
      "Complete workflow with clear commands.",
      "Runs locally; your data stays with you."
    ],
    limits: [
      "Job-portal search lives in a separate community repository; Gmail and Notion sync need account permissions.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ai-job-search-dev/ai-job-search` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Job Search use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Job Search?",
        a: "No. This page summarizes the README of ai-job-search-dev/ai-job-search and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "latex-resume-builder": {
    title: "LaTeX Resume Builder",
    shortDesc: "Three skills: create-resume builds a one-page resume from an old CV, LinkedIn export or chat using only real facts; tailor-resume adapts it to a posting and shows matches and gaps; build-pdf compiles LaTeX to PDF.",
    summary: "Ships English and Brazilian Portuguese templates and works for other languages.",
    tldrAnswer: "LaTeX Resume Builder (devcelio/resume-template) is an open-source GitHub repository with 1,797 stars (as of 2026-12-10) under the Apache-2.0 license. Three skills: create-resume builds a one-page resume from an old CV, LinkedIn export or chat using only real facts; tailor-resume adapts it to a posting and shows matches and gaps; build-pdf compiles LaTeX to PDF.",
    languageLabel: "English / Portuguese",
    adviceStudent: "Give concrete achievement numbers to strengthen the CV.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students make their first ATS-friendly CV.",
      "Tailor a CV for each application.",
      "Lecturers teach CV writing."
    ],
    pros: [
      "Does not invent experience.",
      "Clean one-page PDF."
    ],
    limits: [
      "Needs Tectonic or another LaTeX engine for PDF output.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `devcelio/resume-template` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does LaTeX Resume Builder use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested LaTeX Resume Builder?",
        a: "No. This page summarizes the README of devcelio/resume-template and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "offer-toolkit": {
    title: "Offer Toolkit: Six Job-Hunt Skills",
    shortDesc: "Six skills along the job hunt: build a job list, decode the job description, tailor the resume with 12 print-ready templates, prepare behavioral questions, compare offers and negotiate salary.",
    summary: "Each folder works on its own; the README includes examples and an FAQ.",
    tldrAnswer: "Offer Toolkit (yanliudesign/offer-toolkit-skill) is an open-source GitHub repository with 594 stars (as of 2026-12-10) under the MIT license. Six skills along the job hunt: build a job list, decode the job description, tailor the resume with 12 print-ready templates, prepare behavioral questions, compare offers and negotiate salary.",
    languageLabel: "English / Chinese",
    adviceStudent: "Students should start with the JD and behavioral question skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Decode a JD to see what the employer really needs.",
      "Prepare stories for behavioral interviews.",
      "Compare two offers and prepare to negotiate."
    ],
    pros: [
      "Covers the post-interview stage too.",
      "Each part usable alone."
    ],
    limits: [
      "Pay examples follow US and Chinese markets; adjust for Vietnam yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `yanliudesign/offer-toolkit-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Offer Toolkit use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Offer Toolkit?",
        a: "No. This page summarizes the README of yanliudesign/offer-toolkit-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "pm-skills-library": {
    title: "PM Skills: 1,700+ Professional Agent Skills",
    shortDesc: "An open-source library of about 1,704 skills (per the README), each one SKILL.md teaching AI one professional task: PRDs, postmortems, customer interview synthesis, stakeholder updates and job-ad decoding.",
    summary: "\"PM\" stands for Professional; READMEs come in several languages and it installs through many tools.",
    tldrAnswer: "PM Skills (mohitagw15856/pm-claude-skills) is an open-source GitHub repository with 1,660 stars (as of 2026-12-10) under the MIT license. An open-source library of about 1,704 skills (per the README), each one SKILL.md teaching AI one professional task: PRDs, postmortems, customer interview synthesis, stakeholder updates and job-ad decoding.",
    languageLabel: "English (multilingual README)",
    adviceStudent: "Find the skill for the task at hand rather than installing everything.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn customer interview notes into a PRD.",
      "Draft updates for leadership.",
      "Lecturers teach professional skills with templates."
    ],
    pros: [
      "Huge catalog of standalone skills.",
      "Plain text files, safe to install and remove."
    ],
    limits: [
      "The repository description says 1,310 skills while the README says 1,704; counts change over time and quality varies by skill.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `mohitagw15856/pm-claude-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does PM Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested PM Skills?",
        a: "No. This page summarizes the README of mohitagw15856/pm-claude-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "startup-skill": {
    title: "Startup Skill: Strategy, Competitors, Positioning and Pitch",
    shortDesc: "Four skills: startup-design runs an eight-phase strategy (market research, customer discovery, competitors, brand, product, financial projections, validation); startup-competitors builds battle cards; startup-positioning follows April Dunford's framework; startup-pitch writes pitches of several lengths.",
    summary: "The README says it will tell you if your idea should die, with a fast go/no-go mode.",
    tldrAnswer: "Startup Skill (ferdinandobons/startup-skill) is an open-source GitHub repository with 1,349 stars (as of 2026-12-10) under the MIT license. Four skills: startup-design runs an eight-phase strategy (market research, customer discovery, competitors, brand, product, financial projections, validation); startup-competitors builds battle cards; startup-positioning follows April Dunford's framework; startup-pitch writes pitches of several lengths.",
    languageLabel: "English",
    adviceStudent: "Use fast track mode to screen many ideas.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students validate startup ideas.",
      "Build competitor battle cards for a business plan.",
      "Prepare 1, 2, 5 and 10-minute pitches."
    ],
    pros: [
      "Full startup process.",
      "Investor Q&A practice."
    ],
    limits: [
      "Different from Founder Skill and Startup Founder Skills already listed; market data depends on the agent's web search.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ferdinandobons/startup-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Startup Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Startup Skill?",
        a: "No. This page summarizes the README of ferdinandobons/startup-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "sepia-de-ai-writing": {
    title: "sepia: De-AI Writing at the Structural Layer",
    shortDesc: "A de-AI writing skill: fiction gets its narrative architecture repaired before word choice; professional documents (release notes, postmortems, technical docs) are revised for rhythm and presentation.",
    summary: "The README cites the StoryScope study (2026) showing narrative-structure features reveal AI text, and includes Chinese calibration.",
    tldrAnswer: "sepia (Nanako0129/sepia) is an open-source GitHub repository with 4,077 stars (as of 2026-12-10) under the MIT license. A de-AI writing skill: fiction gets its narrative architecture repaired before word choice; professional documents (release notes, postmortems, technical docs) are revised for rhythm and presentation.",
    languageLabel: "English / Chinese / Japanese",
    adviceStudent: "Use it for editing, and still disclose AI use as your institution or journal requires.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Revise AI drafts to read more naturally.",
      "Polish technical documents and reports.",
      "Teach creative writing from a structural angle."
    ],
    pros: [
      "Built on cited research.",
      "Installs via the Skills CLI for 77+ agents."
    ],
    limits: [
      "Do not use it to hide AI use where academic rules require disclosure.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Nanako0129/sepia` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does sepia use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested sepia?",
        a: "No. This page summarizes the README of Nanako0129/sepia and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ppt-master": {
    title: "PPT Master: Native PowerPoint from Any Document",
    shortDesc: "Runs as a skill inside your agent: ask \"make a deck from this PDF\" and it analyzes, designs and exports a native PowerPoint with slide masters, native shapes, and data-backed charts and tables you can edit.",
    summary: "It can also distill brand or layout templates from references or fill an existing deck, working locally per the README.",
    tldrAnswer: "PPT Master (hugohe3/ppt-master) is an open-source GitHub repository with 83,576 stars (as of 2026-12-10) under the MIT license. Runs as a skill inside your agent: ask \"make a deck from this PDF\" and it analyzes, designs and exports a native PowerPoint with slide masters, native shapes, and data-backed charts and tables you can edit.",
    languageLabel: "English / Chinese",
    adviceStudent: "Try a short document first, then refine directly in PowerPoint.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lecturers turn PDF textbooks into lecture slides.",
      "Turn a research report into conference slides.",
      "Build slide templates in a faculty's identity."
    ],
    pros: [
      "Native PPTX, editable in PowerPoint.",
      "Charts backed by real data."
    ],
    limits: [
      "The README carries a lot of sponsor content; quality depends on the AI model you use.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `hugohe3/ppt-master` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does PPT Master use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested PPT Master?",
        a: "No. This page summarizes the README of hugohe3/ppt-master and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "codex-ppt-skill": {
    title: "Codex PPT Skill: Image-Based PowerPoint with GPT-Image-2",
    shortDesc: "Generates image-based slide decks from articles, reports, outlines or ideas with GPT-Image-2; strong on visual expression.",
    summary: "Built for Codex but usable in Claude Code, OpenClaw and Hermes Agent; the author offers a companion image-to-editable-ppt skill for editable output.",
    tldrAnswer: "Codex PPT Skill (ningzimu/codex-ppt-skill) is an open-source GitHub repository with 8,472 stars (as of 2026-12-10) under the MIT license. Generates image-based slide decks from articles, reports, outlines or ideas with GPT-Image-2; strong on visual expression.",
    languageLabel: "Chinese / English / Korean",
    adviceStudent: "Use it for visual impact; for heavily edited decks choose PPT Master.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make visually striking introduction slides.",
      "Illustrate ideas for a pitch.",
      "Build quick talk slides from an article."
    ],
    pros: [
      "Polished, consistent visuals.",
      "User showcase available."
    ],
    limits: [
      "Slide elements are not directly editable; needs a paid image-generation API; non-Codex environments need extra setup.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ningzimu/codex-ppt-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Codex PPT Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Codex PPT Skill?",
        a: "No. This page summarizes the README of ningzimu/codex-ppt-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ppt-design-skill": {
    title: "PPT Design Skill",
    shortDesc: "The skill handles requirement confirmation, structure, visual direction, generation orchestration and per-slide PNG review with rework; the pptx-designer Python library generates the PPTX.",
    summary: "Build Mode targets decks for clients, leadership and investors: page-by-page planning and review through PPTX, PDF and PNG.",
    tldrAnswer: "PPT Design Skill (sunchaokun/PPT-Design-Skill) is an open-source GitHub repository with 544 stars (as of 2026-12-10) under the MIT license. The skill handles requirement confirmation, structure, visual direction, generation orchestration and per-slide PNG review with rework; the pptx-designer Python library generates the PPTX.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use Build Mode for important decks and FreeStyle Mode for quick drafts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make formal report slides for leadership.",
      "Prepare proposal or fundraising decks.",
      "Lectures that need a polished layout."
    ],
    pros: [
      "Visual review and rework step.",
      "Real PPTX files."
    ],
    limits: [
      "The README is mostly in Chinese; needs Python and the pptx-designer library.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sunchaokun/PPT-Design-Skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does PPT Design Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested PPT Design Skill?",
        a: "No. This page summarizes the README of sunchaokun/PPT-Design-Skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "kami-document-layout": {
    title: "Kami: Layout Rules for PDF, PNG and PowerPoint",
    shortDesc: "Kami (Japanese for \"paper\") gives agents layout rules and templates for PDF, PNG and editable PowerPoint output, with nine document templates and social cards in several paper colors.",
    summary: "Same author as Waza; the README shows sample PDFs in several formats and languages.",
    tldrAnswer: "Kami (tw93/Kami) is an open-source GitHub repository with 12,783 stars (as of 2026-12-10) under the MIT license. Kami (Japanese for \"paper\") gives agents layout rules and templates for PDF, PNG and editable PowerPoint output, with nine document templates and social cards in several paper colors.",
    languageLabel: "English / Chinese / German",
    adviceStudent: "Export a short document first to see if the style fits.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Export documents, syllabi and reports as polished PDFs.",
      "Make image cards for social media.",
      "Create clean PowerPoint slides."
    ],
    pros: [
      "Refined design templates.",
      "One install shared across agents."
    ],
    limits: [
      "A fixed minimalist style may not match an institution's brand.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tw93/Kami` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Kami use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Kami?",
        a: "No. This page summarizes the README of tw93/Kami and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "waza-engineering-habits": {
    title: "Waza: Engineering Habits as Agent Skills",
    shortDesc: "Eight skills built on engineering habits: /think challenges the problem and plans, /ui builds interfaces with a committed direction, /check reviews the diff before merge, /hunt debugs to root cause, /write edits prose, /learn researches new domains, /read summarizes URLs or PDFs, /health audits agent setup.",
    summary: "Each skill has reference docs, helper scripts and gotchas from real failures, per the README.",
    tldrAnswer: "Waza (tw93/Waza) is an open-source GitHub repository with 7,712 stars (as of 2026-12-10) under the MIT license. Eight skills built on engineering habits: /think challenges the problem and plans, /ui builds interfaces with a committed direction, /check reviews the diff before merge, /hunt debugs to root cause, /write edits prose, /learn researches new domains, /read summarizes URLs or PDFs, /health audits agent setup.",
    languageLabel: "English / Chinese / German",
    adviceStudent: "Start with /think and /hunt.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan before coding a new feature.",
      "Debug systematically.",
      "Review code before release."
    ],
    pros: [
      "Compact, one clear job per skill.",
      "Supports many agents."
    ],
    limits: [
      "Geared to software development; /write is tuned for Chinese and English.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tw93/Waza` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Waza use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Waza?",
        a: "No. This page summarizes the README of tw93/Waza and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "context-engineering-skills": {
    title: "Agent Skills for Context Engineering",
    shortDesc: "About 26 skills on context and harness engineering: managing the context window, multi-agent architecture, memory, tools and evaluation for production agent systems.",
    summary: "The README lists research (Peking University, and a survey by CMU, Yale and others) that cites the repository.",
    tldrAnswer: "Agent Skills for Context Engineering (muratcankoylan/Agent-Skills-for-Context-Engineering) is an open-source GitHub repository with 18,509 stars (as of 2026-12-10) under the MIT license. About 26 skills on context and harness engineering: managing the context window, multi-agent architecture, memory, tools and evaluation for production agent systems.",
    languageLabel: "English",
    adviceStudent: "Read the foundational skills before multi-agent architecture.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design multi-agent systems for a business.",
      "Learn context engineering systematically.",
      "Teach AI application architecture."
    ],
    pros: [
      "Theory-backed and cited.",
      "From fundamentals to advanced."
    ],
    limits: [
      "Knowledge for agent builders rather than office-task skills.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `muratcankoylan/Agent-Skills-for-Context-Engineering` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Agent Skills for Context Engineering use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Agent Skills for Context Engineering?",
        a: "No. This page summarizes the README of muratcankoylan/Agent-Skills-for-Context-Engineering and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "web-quality-skills": {
    title: "Web Quality Skills",
    shortDesc: "Six measurement-first skills for web projects: overall audit, performance, Core Web Vitals (LCP, INP, CLS), WCAG 2.2 accessibility, SEO, and security and code best practices.",
    summary: "Uses Lighthouse and Chrome DevTools for agents when available; an unofficial collection by Addy Osmani that works with any framework.",
    tldrAnswer: "Web Quality Skills (addyosmani/web-quality-skills) is an open-source GitHub repository with 3,191 stars (as of 2026-12-10) under the MIT license. Six measurement-first skills for web projects: overall audit, performance, Core Web Vitals (LCP, INP, CLS), WCAG 2.2 accessibility, SEO, and security and code best practices.",
    languageLabel: "English",
    adviceStudent: "Run web-quality-audit first for a prioritized list.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a site's speed and Core Web Vitals.",
      "Check accessibility.",
      "Review technical SEO before launch."
    ],
    pros: [
      "Grounded in real measurement.",
      "Framework-agnostic."
    ],
    limits: [
      "Live audits need Chrome DevTools MCP; no update in about three months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `addyosmani/web-quality-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Web Quality Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Web Quality Skills?",
        a: "No. This page summarizes the README of addyosmani/web-quality-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "effective-html": {
    title: "Effective HTML",
    shortDesc: "Eight skills for useful self-contained HTML artifacts: low-fidelity wireframes, interactive prototypes, plans and diagrams.",
    summary: "The README suggests treating the repo as a reference first and an installable collection second; there is an Effective HTML guide site.",
    tldrAnswer: "Effective HTML (plannotator/effective-html) is an open-source GitHub repository with 4,416 stars (as of 2026-12-10) under the MIT license. Eight skills for useful self-contained HTML artifacts: low-fidelity wireframes, interactive prototypes, plans and diagrams.",
    languageLabel: "English / Chinese",
    adviceStudent: "Use it to share ideas quickly with a team or client.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Sketch wireframes for a product idea.",
      "Present a project plan as a visual HTML page.",
      "Build a prototype for user testing."
    ],
    pros: [
      "Compact and focused.",
      "Usable without installing."
    ],
    limits: [
      "Output is static HTML pages, not full applications.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `plannotator/effective-html` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Effective HTML use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Effective HTML?",
        a: "No. This page summarizes the README of plannotator/effective-html and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "oil-ui": {
    title: "Oil UI: Full-Lifecycle UI/UX Design Skill",
    shortDesc: "A UI design skill for coding agents: recommends one clear visual direction, compares three directions on demand, recreates layouts from screenshots, reviews UI in a real browser and runs UX checks.",
    summary: "The README links a gallery of 141 examples and an open-source oil-motion-effect skill for motion.",
    tldrAnswer: "Oil UI (oil-oil/oil-ui) is an open-source GitHub repository with 4,506 stars (as of 2026-12-10) under the MIT license. A UI design skill for coding agents: recommends one clear visual direction, compares three directions on demand, recreates layouts from screenshots, reviews UI in a real browser and runs UX checks.",
    languageLabel: "English / Chinese / Japanese",
    adviceStudent: "Start with the open-source edition on a small project.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design websites and dashboards from scratch.",
      "Recreate a UI from screenshots.",
      "Review the UX of an existing page."
    ],
    pros: [
      "Compares several design directions.",
      "Large example gallery."
    ],
    limits: [
      "Some features belong to a paid Pro edition; the open-source edition is limited.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `oil-oil/oil-ui` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Oil UI use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Oil UI?",
        a: "No. This page summarizes the README of oil-oil/oil-ui and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "answer-me-with-html": {
    title: "Answer me with HTML",
    shortDesc: "Ask as usual (explain the TCP three-way handshake, Redis or Memcached) and the agent writes a short Markdown draft that the bundled CLI turns into an HTML page with diagrams.",
    summary: "The README measures about one eighth of the tokens of hand-written HTML and about 2.6 times faster, with benchmark data in the repository.",
    tldrAnswer: "Answer me with HTML (QingYunA/answer-me-with-html) is an open-source GitHub repository with 6,904 stars (as of 2026-12-10) under the MIT license. Ask as usual (explain the TCP three-way handshake, Redis or Memcached) and the agent writes a short Markdown draft that the bundled CLI turns into an HTML page with diagrams.",
    languageLabel: "English / Chinese / Japanese",
    adviceStudent: "Use it for questions that need diagrams or multi-way comparisons.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Explain technical concepts to students with a visual page.",
      "Compare technologies for a decision.",
      "Create one-page reference documents."
    ],
    pros: [
      "Fast and token-efficient.",
      "No npm install; the CLI is bundled."
    ],
    limits: [
      "Needs Node.js 20 or newer; the README carries sponsor content.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `QingYunA/answer-me-with-html` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Answer me with HTML use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Answer me with HTML?",
        a: "No. This page summarizes the README of QingYunA/answer-me-with-html and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "paperspine": {
    title: "PaperSpine: Write a Paper Like a Researcher",
    shortDesc: "An AI-for-Science skill that uses reference papers as writing models and backs conclusions with evidence from your own study: literature review, analysis, scientific figures and an editable manuscript.",
    summary: "Call $paper-spine with a question, data or draft; several editions fit different environments, with an agent-readable install guide.",
    tldrAnswer: "PaperSpine (WUBING2023/PaperSpine) is an open-source GitHub repository with 6,548 stars (as of 2026-12-10) under the MIT license. An AI-for-Science skill that uses reference papers as writing models and backs conclusions with evidence from your own study: literature review, analysis, scientific figures and an editable manuscript.",
    languageLabel: "English / Chinese",
    adviceStudent: "Start with one section, such as Results, before the whole paper.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn data and notes into a manuscript.",
      "Learn structure from model papers on the same topic.",
      "Draw result figures for a draft."
    ],
    pros: [
      "Ties conclusions to your own evidence.",
      "Produces an editable manuscript."
    ],
    limits: [
      "Currently a beta (V6); agree on scope before running the full workflow.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `WUBING2023/PaperSpine` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does PaperSpine use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested PaperSpine?",
        a: "No. This page summarizes the README of WUBING2023/PaperSpine and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "awesome-journal-skills": {
    title: "Awesome Journal Skills (AJS)",
    shortDesc: "Journal-specific skill packs (AER, QJE, Journal of Finance, Nature, Cell and 200+ more, including leading Chinese economics journals): give it the real manuscript file and it checks the venue's rules, then runs a pre-submission review pipeline.",
    summary: "Stage zero is a deterministic preflight that can run in Python, with each finding located and assigned to a fixing skill; the README says venue rules are re-verified against official pages.",
    tldrAnswer: "Awesome Journal Skills (AJS) (brycewang-stanford/Awesome-Journal-Skills) is an open-source GitHub repository with 1,528 stars (as of 2026-12-10) under the MIT license. Journal-specific skill packs (AER, QJE, Journal of Finance, Nature, Cell and 200+ more, including leading Chinese economics journals): give it the real manuscript file and it checks the venue's rules, then runs a pre-submission review pipeline.",
    languageLabel: "Chinese / English",
    adviceStudent: "Run the preflight first, then the review skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Check a manuscript before submitting to an economics or finance journal.",
      "Learn what the target journal cares about.",
      "Format a manuscript to the venue's rules."
    ],
    pros: [
      "Strong fit for economics and finance research.",
      "Checks against official rules."
    ],
    limits: [
      "Journal rules change over time; still read the latest author guidelines. The default README is in Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `brycewang-stanford/Awesome-Journal-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Awesome Journal Skills (AJS) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Awesome Journal Skills (AJS)?",
        a: "No. This page summarizes the README of brycewang-stanford/Awesome-Journal-Skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "dailypaper-skills": {
    title: "dailypaper-skills: Daily Paper Discovery and Notes",
    shortDesc: "One daily prompt runs discovery on Hugging Face and arXiv around your interests, selection, candid review and Markdown notes with equations, figures and links.",
    summary: "You can also send a single arXiv link for a full reading saved to an Obsidian vault or Markdown library.",
    tldrAnswer: "dailypaper-skills (huangkiki/dailypaper-skills) is an open-source GitHub repository with 1,401 stars (as of 2026-12-10) under the Apache-2.0 license. One daily prompt runs discovery on Hugging Face and arXiv around your interests, selection, candid review and Markdown notes with equations, figures and links.",
    languageLabel: "Chinese / English",
    adviceStudent: "Set clear interest keywords for better filtering.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Track new papers in AI or computational economics.",
      "Build a linked research notebook.",
      "Skim a paper before a seminar."
    ],
    pros: [
      "Automates literature tracking.",
      "Structured, linked notes."
    ],
    limits: [
      "Sources are arXiv and Hugging Face, so it leans toward computer science; the detailed guide is in Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `huangkiki/dailypaper-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does dailypaper-skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested dailypaper-skills?",
        a: "No. This page summarizes the README of huangkiki/dailypaper-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "sciwrite-manuscript-review": {
    title: "SciWrite: Manuscript Writing Review",
    shortDesc: "A skill that reviews the writing quality of scientific and engineering manuscripts using the method of Dr. Kristin Sainani's \"Writing in the Sciences\", extended with Nature's guidance on summary paragraphs.",
    summary: "Checks clutter, passive voice that hides the actor, smothered verbs, sentence and paragraph architecture and consistent terminology, for a whole paper or one paragraph.",
    tldrAnswer: "SciWrite (labarba/sciwrite) is an open-source GitHub repository with 1,219 stars (as of 2026-12-10) under the CC-BY-4.0 (LICENSE file; GitHub shows NOASSERTION) license. A skill that reviews the writing quality of scientific and engineering manuscripts using the method of Dr. Kristin Sainani's \"Writing in the Sciences\", extended with Nature's guidance on summary paragraphs.",
    languageLabel: "English",
    adviceStudent: "Run it section by section for easier review.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "PhD students self-edit English manuscripts.",
      "Lecturers mark students' scientific writing.",
      "Tighten an abstract and introduction."
    ],
    pros: [
      "Based on a well-known course.",
      "Concrete suggestions with replacements."
    ],
    limits: [
      "GitHub shows NOASSERTION; the LICENSE file says CC BY 4.0. It edits style only, not scientific content.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `labarba/sciwrite` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does SciWrite use, and can it be used commercially?",
        a: "The repository uses CC-BY-4.0: you may use, share, adapt and use it commercially, but must credit the author and link the license."
      },
      {
        q: "Has VNEconomics tested SciWrite?",
        a: "No. This page summarizes the README of labarba/sciwrite and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "econ-writing-skill": {
    title: "Econ Writing Skill",
    shortDesc: "A skill that helps AI write economics papers, distilled from 50+ guides by John Cochrane, Deirdre McCloskey and Nobel and Clark Medal economists.",
    summary: "Gives section formulas for abstract, introduction (Head's formula), model, data, conclusion and title; covers empirical, theory and structural papers; pairs with econ-paper-review-skill.",
    tldrAnswer: "Econ Writing Skill (hanlulong/econ-writing-skill) is an open-source GitHub repository with 781 stars (as of 2026-12-10) under the MIT license. A skill that helps AI write economics papers, distilled from 50+ guides by John Cochrane, Deirdre McCloskey and Nobel and Clark Medal economists.",
    languageLabel: "English",
    adviceStudent: "Start with Head's formula for the introduction.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Economics PhD students write introductions to international standards.",
      "Lecturers guide students on economics papers.",
      "Fix a conference abstract."
    ],
    pros: [
      "Built for economics, with strong sources.",
      "Concrete formula for each section."
    ],
    limits: [
      "It guides writing only; content, data and methods remain the author's responsibility.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `hanlulong/econ-writing-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Econ Writing Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Econ Writing Skill?",
        a: "No. This page summarizes the README of hanlulong/econ-writing-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ai-research-skills-catalog": {
    title: "AI Research Skills: Research Workflow Catalog",
    shortDesc: "A catalog of 17 portable skills across an eight-stage research lifecycle, from orientation to release: literature review, research design, project memory and manuscripts, with explicit human gates.",
    summary: "Built for graduate students, PhDs and postdocs; the executable runtime lives in the separate research-hub repository.",
    tldrAnswer: "AI Research Skills (WenyuChiou/ai-research-skills) is an open-source GitHub repository with 734 stars (as of 2026-12-10) under the MIT license. A catalog of 17 portable skills across an eight-stage research lifecycle, from orientation to release: literature review, research design, project memory and manuscripts, with explicit human gates.",
    languageLabel: "English / Chinese",
    adviceStudent: "Read the skill directory doc to pick skills for your stage.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Organize a thesis workflow by stage.",
      "Keep long-term project memory.",
      "Design a research process with review gates."
    ],
    pros: [
      "Human approval gates.",
      "Transparent, inspectable workflow."
    ],
    limits: [
      "Needs the research-hub repository for full execution; skills are declared in a catalog rather than standalone SKILL.md files.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `WenyuChiou/ai-research-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Research Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Research Skills?",
        a: "No. This page summarizes the README of WenyuChiou/ai-research-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "nature-paper-skills-boom": {
    title: "Nature-Paper-Skills",
    shortDesc: "Twenty-seven skills for Codex and Claude Code linking structure, scientific writing, figures, citations and reviewer responses, aimed at Nature-series life-science, computational-biology and methods papers.",
    summary: "Principles: argument before style, and keep measured values, uncertainty, negative results and scope conditions when editing.",
    tldrAnswer: "Nature-Paper-Skills (Boom5426/Nature-Paper-Skills) is an open-source GitHub repository with 723 stars (as of 2026-12-10) under the MIT license. Twenty-seven skills for Codex and Claude Code linking structure, scientific writing, figures, citations and reviewer responses, aimed at Nature-series life-science, computational-biology and methods papers.",
    languageLabel: "English",
    adviceStudent: "Use the argument-structure skills before sentence edits.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write and revise biology or biomedical manuscripts.",
      "Draft reviewer responses.",
      "Tie each main figure to one claim."
    ],
    pros: [
      "Does not distort data while editing.",
      "Covers the rebuttal stage."
    ],
    limits: [
      "Different from Nature Skills already listed; its life-science focus fits economics less well.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Boom5426/Nature-Paper-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Nature-Paper-Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Nature-Paper-Skills?",
        a: "No. This page summarizes the README of Boom5426/Nature-Paper-Skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ai4s-skills": {
    title: "AI4S Skills: Seven AI-for-Science Research Skills",
    shortDesc: "Seven skills that turn a research direction into literature surveys, runnable experiments, manuscripts and integrity audits: research-explorer, literature-survey, experiment-suite, paper-writer, integrity-auditor, mindmap-render and ai4s-agent.",
    summary: "The README stresses that every citation, number and figure traces back to its source.",
    tldrAnswer: "AI4S Skills (ai4s-research/ai4s-skills) is an open-source GitHub repository with 283 stars (as of 2026-12-10) under the MIT license. Seven skills that turn a research direction into literature surveys, runnable experiments, manuscripts and integrity audits: research-explorer, literature-survey, experiment-suite, paper-writer, integrity-auditor, mindmap-render and ai4s-agent.",
    languageLabel: "English",
    adviceStudent: "Use integrity-auditor on a manuscript close to submission.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Survey literature for a new topic.",
      "Audit citations and numbers before submission.",
      "Draw a mind map of a research direction."
    ],
    pros: [
      "Includes an integrity auditor.",
      "Smooth flow from idea to paper."
    ],
    limits: [
      "Leans toward AI and natural-science research; no update in about four months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ai4s-research/ai4s-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI4S Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI4S Skills?",
        a: "No. This page summarizes the README of ai4s-research/ai4s-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "medical-research-skills": {
    title: "Medical Research Agent Skills",
    shortDesc: "A library of 550+ medical research skills by AIPOCH: evidence insights, protocol design, data analysis and other steps of the research workflow.",
    summary: "The README says each skill is reviewed through the MedSkillAudit framework before release.",
    tldrAnswer: "Medical Research Agent Skills (aipoch/medical-research-skills) is an open-source GitHub repository with 2,127 stars (as of 2026-12-10) under the MIT license. A library of 550+ medical research skills by AIPOCH: evidence insights, protocol design, data analysis and other steps of the research workflow.",
    languageLabel: "English",
    adviceStudent: "Pick skills by category rather than installing everything.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design clinical research protocols.",
      "Synthesize evidence for reviews.",
      "Analyze public health data."
    ],
    pros: [
      "Very large, medically focused.",
      "Its own audit framework."
    ],
    limits: [
      "Does not replace medical advice or ethics committees; the README promotes AIPOCH products.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `aipoch/medical-research-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Medical Research Agent Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Medical Research Agent Skills?",
        a: "No. This page summarizes the README of aipoch/medical-research-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "exam-cram-coach": {
    title: "Exam Cram Coach",
    shortDesc: "Give it your slides, homework, solutions, past exams and formula sheet; it teaches through problems one at a time instead of summarizing lectures, focusing on changed-condition problems exams like to set.",
    summary: "Keeps memory across sessions and cites course materials to limit hallucination; its rules come from one student's feedback over a semester of real exams.",
    tldrAnswer: "Exam Cram Coach (ZeKaiNie/universal-examprep-skill) is an open-source GitHub repository with 588 stars (as of 2026-12-10) under the MIT license. Give it your slides, homework, solutions, past exams and formula sheet; it teaches through problems one at a time instead of summarizing lectures, focusing on changed-condition problems exams like to set.",
    languageLabel: "English / Chinese",
    adviceStudent: "Provide past exams and solutions so it matches the problem types.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students revise quantitative courses such as econometrics and statistics.",
      "Practice step-by-step problem solving.",
      "Lecturers learn how to coach problem solving."
    ],
    pros: [
      "Teaches through real problems, not summaries.",
      "Grounded in course materials."
    ],
    limits: [
      "Results depend on the materials you provide; not for use during exams.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ZeKaiNie/universal-examprep-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Exam Cram Coach use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Exam Cram Coach?",
        a: "No. This page summarizes the README of ZeKaiNie/universal-examprep-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "teachable-figures": {
    title: "Teachable Figures",
    shortDesc: "Turns a lesson's claim into an experiment learners can operate: predict a result, change a cause, read the effect and explain a new case.",
    summary: "Comes with rendering kits, review and verification tools; works with a host app's lesson schema or a standalone HTML figure.",
    tldrAnswer: "Teachable Figures (ywEdAi/teachable-figures) is an open-source GitHub repository with 350 stars (as of 2026-12-10) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Turns a lesson's claim into an experiment learners can operate: predict a result, change a cause, read the effect and explain a new case.",
    languageLabel: "English / Chinese",
    adviceStudent: "Start with a simple causal concept such as supply and demand.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Illustrate supply, demand and elasticity interactively.",
      "Design active-learning activities for lectures.",
      "Build digital materials for economics courses."
    ],
    pros: [
      "Built on predict, try, explain.",
      "Includes figure verification."
    ],
    limits: [
      "GitHub shows NOASSERTION; the LICENSE file says MIT. Check the model is correct before teaching.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ywEdAi/teachable-figures` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Teachable Figures use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Teachable Figures?",
        a: "No. This page summarizes the README of ywEdAi/teachable-figures and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "philosopher-okf": {
    title: "Philosopher (OKF)",
    shortDesc: "One folder that teaches any model to explain any topic as a single white, research-paper-style HTML page: centered column, serif text, small labels, highlighted key sentences and CSS-drawn diagrams.",
    summary: "Knowledge is packaged in the Open Knowledge Format (Markdown with YAML), no SDK, readable by any model.",
    tldrAnswer: "Philosopher (OKF) (frypan05/philosopher-OKF) is an open-source GitHub repository with 182 stars (as of 2026-12-10) under the MIT license. One folder that teaches any model to explain any topic as a single white, research-paper-style HTML page: centered column, serif text, small labels, highlighted key sentences and CSS-drawn diagrams.",
    languageLabel: "English",
    adviceStudent: "Check figures and definitions before sharing with students.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make a study page on a topic for students.",
      "Summarize a concept before class.",
      "Create a clean one-page reference."
    ],
    pros: [
      "Simple, no dependencies.",
      "Focused, readable layout."
    ],
    limits: [
      "Produces one static page; accuracy depends on the model.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `frypan05/philosopher-OKF` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Philosopher (OKF) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Philosopher (OKF)?",
        a: "No. This page summarizes the README of frypan05/philosopher-OKF and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "openaccountants-tax-skills": {
    title: "OpenAccountants: Law-Cited Tax Skills",
    shortDesc: "Tax skills for AI written from the law and tax authority pages, with every figure (rates, thresholds, deadlines) linked to its official source; covers 280+ countries, states and territories.",
    summary: "Includes a Vietnam folder: tax overview, VAT, corporate income tax, personal income tax, payroll and social insurance, and company formation. A skill is marked Approved only after a licensed accountant approved that exact text.",
    tldrAnswer: "OpenAccountants (openaccountants/openaccountants) is an open-source GitHub repository with 545 stars (as of 2026-12-10) under the AGPL-3.0 (software) + Open Accountants Skills License v2.0 (skills) license. Tax skills for AI written from the law and tax authority pages, with every figure (rates, thresholds, deadlines) linked to its official source; covers 280+ countries, states and territories.",
    languageLabel: "English",
    adviceStudent: "Always open the source links to check against current law.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Look up VAT and corporate tax rates with sources.",
      "Teach taxation with law-cited examples.",
      "Compare tax policy across countries."
    ],
    pros: [
      "Every figure links to an official source.",
      "Has Vietnam-specific skills."
    ],
    limits: [
      "Not every skill is accountant-approved; licensing is complex (AGPL for software, a custom license for skills). Not a substitute for tax advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `openaccountants/openaccountants` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does OpenAccountants use, and can it be used commercially?",
        a: "The repository has two licenses: the software is AGPL-3.0, while the tax skills use the custom Open Accountants Skills License v2.0, with specific terms for small businesses and internal use; commercial use beyond that needs a paid license. Read the LICENSES folder before business use."
      },
      {
        q: "Has VNEconomics tested OpenAccountants?",
        a: "No. This page summarizes the README of openaccountants/openaccountants and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "open-accountant-skills": {
    title: "Open Accountant Skills",
    shortDesc: "Forty-four open-source financial skills for agents: P&L, budgeting, tax prep, debt payoff and more.",
    summary: "Works with the team's Wilson CLI or any skills-compatible agent; individual skills can be installed alone.",
    tldrAnswer: "Open Accountant Skills (openaccountant/skills) is an open-source GitHub repository with 152 stars (as of 2026-12-10) under the MIT license. Forty-four open-source financial skills for agents: P&L, budgeting, tax prep, debt payoff and more.",
    languageLabel: "English",
    adviceStudent: "Use the budgeting and debt skills, and check tax parts against Vietnamese rules yourself.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a personal or household business budget.",
      "Produce a simple P&L.",
      "Teach personal finance with practical exercises."
    ],
    pros: [
      "Covers many everyday finance tasks.",
      "Install skills individually."
    ],
    limits: [
      "Tax examples follow foreign systems and do not apply directly to Vietnam; no update in about eight months.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `openaccountant/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Open Accountant Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Open Accountant Skills?",
        a: "No. This page summarizes the README of openaccountant/skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "contract-review-legal-skill": {
    title: "Contract Review Agent Skill",
    shortDesc: "A contract review skill: CUAD-based risk detection, market benchmarks and lawyer-ready redlines.",
    summary: "Install by placing the skill folder in your agent; the README lists support for many tools.",
    tldrAnswer: "Contract Review Agent Skill (evolsb/claude-legal-skill) is an open-source GitHub repository with 530 stars (as of 2026-12-10) under the MIT license. A contract review skill: CUAD-based risk detection, market benchmarks and lawyer-ready redlines.",
    languageLabel: "English",
    adviceStudent: "Use it to prepare, then have a lawyer confirm before signing.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Quickly review leases, service agreements and NDAs.",
      "Teach business law with contract examples.",
      "Prepare questions before meeting a lawyer."
    ],
    pros: [
      "Based on the well-known CUAD dataset.",
      "Redline output is easy to discuss."
    ],
    limits: [
      "Follows US practice and does not replace legal advice; contracts under Vietnamese law need a local lawyer.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `evolsb/claude-legal-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Contract Review Agent Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Contract Review Agent Skill?",
        a: "No. This page summarizes the README of evolsb/claude-legal-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "legal-assistant-skills-zh": {
    title: "Legal Assistant Skills",
    shortDesc: "Legal workflow skills: four-layer contract review, contract drafting, ad compliance and food label review, law-to-Markdown conversion and legal risk visualization.",
    summary: "The README disclaims that these are workflows and tools, not formal legal opinions.",
    tldrAnswer: "Legal Assistant Skills (zh-xx/legal-assistant-skills) is an open-source GitHub repository with 183 stars (as of 2026-12-10) under the Apache-2.0 license. Legal workflow skills: four-layer contract review, contract drafting, ad compliance and food label review, law-to-Markdown conversion and legal risk visualization.",
    languageLabel: "Chinese",
    adviceStudent: "Use the workflows and tools, replacing the legal basis with Vietnamese law.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn a structured contract review workflow.",
      "Convert legal texts to Markdown for lookup.",
      "Teach legal risk visualization."
    ],
    pros: [
      "Clear review workflow.",
      "Tool for converting legal texts."
    ],
    limits: [
      "Written for Chinese law and in Chinese; needs adaptation for Vietnam.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `zh-xx/legal-assistant-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Legal Assistant Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Legal Assistant Skills?",
        a: "No. This page summarizes the README of zh-xx/legal-assistant-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "avoid-ai-writing": {
    title: "avoid-ai-writing: Audit and Rewrite AI Tells",
    shortDesc: "A skill that audits text for phrases and patterns that read as AI-generated and rewrites them naturally, with four modes: rewrite, detect only, light edit and personal voice profiles.",
    summary: "The author states results are signals, not proof that a text was written by AI; the rules are calibrated for English.",
    tldrAnswer: "avoid-ai-writing (conorbronsdon/avoid-ai-writing) is an open-source GitHub repository with 6,627 stars (as of 2026-12-10) under the MIT license. A skill that audits text for phrases and patterns that read as AI-generated and rewrites them naturally, with four modes: rewrite, detect only, light edit and personal voice profiles.",
    languageLabel: "English",
    adviceStudent: "Run detect mode first to see issues, then rewrite.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit blog posts, emails and LinkedIn posts before publishing.",
      "Show students formulaic writing patterns.",
      "Keep your own voice when writing with AI help."
    ],
    pros: [
      "Clear, simple modes.",
      "Supports personal voice profiles."
    ],
    limits: [
      "Calibrated for English, not Vietnamese; never use it to accuse someone of cheating.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `conorbronsdon/avoid-ai-writing` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does avoid-ai-writing use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested avoid-ai-writing?",
        a: "No. This page summarizes the README of conorbronsdon/avoid-ai-writing and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "resume-skills": {
    title: "ResumeSkills: Resume and Job Search Skills",
    shortDesc: "About 20 job-search skills (the README says 20; the repo holds 29 SKILL.md files): ATS-friendly resumes, tailoring to a job post, cover letters, LinkedIn profiles, interview prep and salary negotiation.",
    summary: "Each skill is a SKILL.md folder usable in Claude and agents that read the format.",
    tldrAnswer: "ResumeSkills (Paramchoudhary/ResumeSkills) is an open-source GitHub repository with 3,553 stars (as of 2026-12-10) under the MIT license. About 20 job-search skills (the README says 20; the repo holds 29 SKILL.md files): ATS-friendly resumes, tailoring to a job post, cover letters, LinkedIn profiles, interview prep and salary negotiation.",
    languageLabel: "English",
    adviceStudent: "Include the real job post so tailoring is closer.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Final-year students write internship resumes.",
      "Tailor a resume to each job post.",
      "Practise behavioural interview answers."
    ],
    pros: [
      "Covers the whole job search.",
      "Easy to pick single skills."
    ],
    limits: [
      "Built for English-language hiring; some ATS tips do not apply to Vietnamese employers. Last updated 06/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Paramchoudhary/ResumeSkills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ResumeSkills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ResumeSkills?",
        a: "No. This page summarizes the README of Paramchoudhary/ResumeSkills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "plain-writing-skill": {
    title: "Plain Writing Skill",
    shortDesc: "A skill that helps agents write and edit in plain language: short sentences, clear actors, no needless jargon and the main point first.",
    summary: "Developed by Shreya Shankar and research collaborators (including CMU contributors), aimed at technical docs, reports and email.",
    tldrAnswer: "Plain Writing Skill (docwriter-org/plain-writing-skill) is an open-source GitHub repository with 758 stars (as of 2026-12-10) under the MIT license. A skill that helps agents write and edit in plain language: short sentences, clear actors, no needless jargon and the main point first.",
    languageLabel: "English",
    adviceStudent: "Ask it to explain each edit so you learn the rules.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Rewrite reports and guides for non-experts.",
      "Fix long-winded work emails.",
      "Tighten project descriptions and proposals."
    ],
    pros: [
      "Clear, easy rules.",
      "Fits technical documents."
    ],
    limits: [
      "English only; it does not replace a professional editor.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `docwriter-org/plain-writing-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Plain Writing Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Plain Writing Skill?",
        a: "No. This page summarizes the README of docwriter-org/plain-writing-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "clarity-writing": {
    title: "clarity by Addy Osmani",
    shortDesc: "A writing skill by Addy Osmani (Google engineer) that helps agents make text clearer: cut filler, order ideas the way readers need them and replace vague phrasing with concrete sentences.",
    summary: "Fits design docs, pull request descriptions, technical blog posts and meeting notes.",
    tldrAnswer: "clarity by Addy Osmani (addyosmani/clarity) is an open-source GitHub repository with 442 stars (as of 2026-12-10) under the MIT license. A writing skill by Addy Osmani (Google engineer) that helps agents make text clearer: cut filler, order ideas the way readers need them and replace vague phrasing with concrete sentences.",
    languageLabel: "English",
    adviceStudent: "Paste a draft and ask for a version half as long.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write design docs and project specs.",
      "Tighten technical blog posts.",
      "Summarise meeting notes for a team."
    ],
    pros: [
      "Well-known author in the web community.",
      "Short and easy to apply."
    ],
    limits: [
      "Leans toward English technical writing; less suited to long academic text.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `addyosmani/clarity` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does clarity by Addy Osmani use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested clarity by Addy Osmani?",
        a: "No. This page summarizes the README of addyosmani/clarity and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "screenwriting-skills": {
    title: "Screenwriting Skills",
    shortDesc: "Terry Jia's set of 27 screenwriting skills: idea development, characters, act structure, scene breakdown, dialogue and script review.",
    summary: "The skill bodies are mostly written in Chinese; they still work when you ask the agent to answer in another language.",
    tldrAnswer: "Screenwriting Skills (jtydhr88/screenwriting-skills) is an open-source GitHub repository with 2,310 stars (as of 2026-12-10) under the MIT license. Terry Jia's set of 27 screenwriting skills: idea development, characters, act structure, scene breakdown, dialogue and script review.",
    languageLabel: "Chinese / English",
    adviceStudent: "Start with idea development before scene breakdown.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write scripts for short videos and ads.",
      "Teach a digital content creation course.",
      "Structure a corporate documentary."
    ],
    pros: [
      "Covers the screenwriting workflow.",
      "Many specialised skills."
    ],
    limits: [
      "Skill bodies are in Chinese; judge creative suggestions yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `jtydhr88/screenwriting-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Screenwriting Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Screenwriting Skills?",
        a: "No. This page summarizes the README of jtydhr88/screenwriting-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "story-skills": {
    title: "story-skills: Long-form Fiction Writing",
    shortDesc: "A long-form fiction skill set: build a story bible (characters, settings, timeline), write by chapter and use a command-line tool to check continuity.",
    summary: "The README mentions the author's paid Plothold app; the skills in the repository work on their own.",
    tldrAnswer: "story-skills (danjdewhurst/story-skills) is an open-source GitHub repository with 512 stars (as of 2026-12-10) under the MIT license. A long-form fiction skill set: build a story bible (characters, settings, timeline), write by chapter and use a command-line tool to check continuity.",
    languageLabel: "English",
    adviceStudent: "Complete the story bible before chapter one.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write multi-chapter stories and novels.",
      "Keep characters and plot consistent.",
      "Teach creative writing."
    ],
    pros: [
      "Structured story bible.",
      "Tool-based continuity checks."
    ],
    limits: [
      "Mentions a paid product; English only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `danjdewhurst/story-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does story-skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested story-skills?",
        a: "No. This page summarizes the README of danjdewhurst/story-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "opc-skills": {
    title: "OPC Skills for Solopreneurs",
    shortDesc: "A skill pack for one-person companies: banners, logos, domain hunting, Product Hunt launch prep, Reddit and Twitter/X research and SEO/GEO.",
    summary: "Some skills call outside services such as image models or social APIs and need your own API keys.",
    tldrAnswer: "OPC Skills for Solopreneurs (ReScienceLab/opc-skills) is an open-source GitHub repository with 1,958 stars (as of 2026-12-10) under the Apache-2.0 license. A skill pack for one-person companies: banners, logos, domain hunting, Product Hunt launch prep, Reddit and Twitter/X research and SEO/GEO.",
    languageLabel: "English",
    adviceStudent: "Pick 2-3 skills you need instead of installing everything.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Small founders build a brand identity themselves.",
      "Prepare a digital product launch.",
      "Research communities before selling."
    ],
    pros: [
      "Many practical jobs for solo founders.",
      "Apache-2.0 license."
    ],
    limits: [
      "Some skills need API keys and may cost money; review content before posting.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ReScienceLab/opc-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does OPC Skills for Solopreneurs use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested OPC Skills for Solopreneurs?",
        a: "No. This page summarizes the README of ReScienceLab/opc-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "sensenova-skills": {
    title: "SenseNova-Skills",
    shortDesc: "SenseTime's set of 86 office skills: infographics, PPT, Excel processing, deep research and report writing.",
    summary: "Many skills need a SenseNova API key (a SenseTime service) to call its image and text models.",
    tldrAnswer: "SenseNova-Skills (OpenSenseNova/SenseNova-Skills) is an open-source GitHub repository with 6,149 stars (as of 2026-12-10) under the MIT license. SenseTime's set of 86 office skills: infographics, PPT, Excel processing, deep research and report writing.",
    languageLabel: "Chinese / English",
    adviceStudent: "Try the infographic skill first to judge quality.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make infographics and slides for reports.",
      "Process data spreadsheets.",
      "Research a topic quickly."
    ],
    pros: [
      "Large number of skills.",
      "Built by a major AI company."
    ],
    limits: [
      "Needs a SenseNova API key and may cost money; much of the documentation is in Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `OpenSenseNova/SenseNova-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does SenseNova-Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested SenseNova-Skills?",
        a: "No. This page summarizes the README of OpenSenseNova/SenseNova-Skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "launch-your-agent": {
    title: "launch-your-agent by Anthropic",
    shortDesc: "Anthropic's official reference for building and launching an agent on Claude Managed Agents: configuration, tools, environment and deployment flow.",
    summary: "The README says it is a reference and not actively maintained.",
    tldrAnswer: "launch-your-agent by Anthropic (anthropics/launch-your-agent) is an open-source GitHub repository with 1,642 stars (as of 2026-12-10) under the Apache-2.0 license. Anthropic's official reference for building and launching an agent on Claude Managed Agents: configuration, tools, environment and deployment flow.",
    languageLabel: "English",
    adviceStudent: "Read the current Claude Managed Agents docs before running it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn to build agents on Anthropic's platform.",
      "Scaffold an internal agent project.",
      "Teach an applied generative AI course."
    ],
    pros: [
      "Official source.",
      "Apache-2.0 license."
    ],
    limits: [
      "Not maintained; APIs may have changed, so check current docs.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `anthropics/launch-your-agent` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does launch-your-agent by Anthropic use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested launch-your-agent by Anthropic?",
        a: "No. This page summarizes the README of anthropics/launch-your-agent and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "power-platform-skills": {
    title: "Microsoft Power Platform Skills",
    shortDesc: "Microsoft's official skills that help agents work with Power Platform: build Power Pages sites, create Power Automate flows and use the command-line tools.",
    summary: "The skills are designed to ask the user before running commands that change an environment.",
    tldrAnswer: "Microsoft Power Platform Skills (microsoft/power-platform-skills) is an open-source GitHub repository with 1,218 stars (as of 2026-12-10) under the MIT license. Microsoft's official skills that help agents work with Power Platform: build Power Pages sites, create Power Automate flows and use the command-line tools.",
    languageLabel: "English",
    adviceStudent: "Use a test environment before production.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build internal portals with Power Pages.",
      "Automate office workflows.",
      "Teach enterprise digital transformation."
    ],
    pros: [
      "Official Microsoft source.",
      "Asks before running commands."
    ],
    limits: [
      "Needs a Power Platform account and license; try changes in a dev environment.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `microsoft/power-platform-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Microsoft Power Platform Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Microsoft Power Platform Skills?",
        a: "No. This page summarizes the README of microsoft/power-platform-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "motion-design-skill": {
    title: "LottieFiles Motion Design Skill",
    shortDesc: "A LottieFiles skill that brings motion design principles (duration, easing curves, rhythm, transitions) to agents creating UI animation, Lottie or CSS.",
    summary: "Helps AI-made animation feel smoother and more intentional.",
    tldrAnswer: "LottieFiles Motion Design Skill (LottieFiles/motion-design-skill) is an open-source GitHub repository with 4,369 stars (as of 2026-12-10) under the MIT license. A LottieFiles skill that brings motion design principles (duration, easing curves, rhythm, transitions) to agents creating UI animation, Lottie or CSS.",
    languageLabel: "English",
    adviceStudent: "State the purpose of the motion (attention, direction) in your request.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Animate websites and apps.",
      "Add motion to slides and short videos.",
      "Teach interaction design."
    ],
    pros: [
      "From a company specialised in Lottie animation.",
      "Clear principles."
    ],
    limits: [
      "Check animation performance and accessibility yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `LottieFiles/motion-design-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does LottieFiles Motion Design Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested LottieFiles Motion Design Skill?",
        a: "No. This page summarizes the README of LottieFiles/motion-design-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "boring-marketing-skills": {
    title: "Boring Marketing Skills",
    shortDesc: "A set of 32 practical marketing skills: positioning, messaging, landing pages, email, content, ads and a local-business pack.",
    summary: "The README says the skills need no paid tools, only your inputs and the agent's knowledge.",
    tldrAnswer: "Boring Marketing Skills (boringmarketer/boring-marketing-skills) is an open-source GitHub repository with 1,021 stars (as of 2026-12-10) under the MIT license. A set of 32 practical marketing skills: positioning, messaging, landing pages, email, content, ads and a local-business pack.",
    languageLabel: "English",
    adviceStudent: "Give it a target customer profile before using other skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Craft messaging and landing pages for a new product.",
      "Market a local shop, cafe or clinic.",
      "Hands-on exercises for an intro marketing course."
    ],
    pros: [
      "No paid tools required.",
      "Includes a local-business pack."
    ],
    limits: [
      "Examples follow the US market; adapt for Vietnamese consumers.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `boringmarketer/boring-marketing-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Boring Marketing Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Boring Marketing Skills?",
        a: "No. This page summarizes the README of boringmarketer/boring-marketing-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "facebook-skills": {
    title: "Facebook Skills",
    shortDesc: "Eight Facebook skills: ideation, post writing, content calendars, reading and analysing comments (via Apify) and community replies.",
    summary: "The workflow asks the user to approve before anything is posted.",
    tldrAnswer: "Facebook Skills (sergebulaev/facebook-skills) is an open-source GitHub repository with 169 stars (as of 2026-12-10) under the MIT license. Eight Facebook skills: ideation, post writing, content calendars, reading and analysing comments (via Apify) and community replies.",
    languageLabel: "English",
    adviceStudent: "Use the comment analysis to mine content ideas.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Manage a business or school page.",
      "Analyse customer feedback in comments.",
      "Plan a monthly content calendar."
    ],
    pros: [
      "Approve-before-publish step.",
      "Analyses real comments."
    ],
    limits: [
      "Reading comments needs an Apify account (paid); follow Meta's data policies.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sergebulaev/facebook-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Facebook Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Facebook Skills?",
        a: "No. This page summarizes the README of sergebulaev/facebook-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "tiktok-skills": {
    title: "TikTok Skills",
    shortDesc: "Eight TikTok skills from the author of Facebook Skills: trend research, competitor video analysis (via Apify), hooks, scripts and captions.",
    summary: "The output is a plan and scripts for you to film and edit.",
    tldrAnswer: "TikTok Skills (sergebulaev/tiktok-skills) is an open-source GitHub repository with 166 stars (as of 2026-12-10) under the MIT license. Eight TikTok skills from the author of Facebook Skills: trend research, competitor video analysis (via Apify), hooks, scripts and captions.",
    languageLabel: "English",
    adviceStudent: "Analyse ten competitor videos before scripting.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Script short videos for a brand.",
      "Track trends in your industry.",
      "Teach social media marketing."
    ],
    pros: [
      "Grounded in real video data.",
      "Same family as Facebook Skills."
    ],
    limits: [
      "Needs an Apify account (paid); trends change fast.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sergebulaev/tiktok-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does TikTok Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested TikTok Skills?",
        a: "No. This page summarizes the README of sergebulaev/tiktok-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "viral-content-skills": {
    title: "Vyral Content Skills",
    shortDesc: "Short-video writing skills based on patterns the authors drew from about 200,000 viral videos: hooks, structure and calls to action.",
    summary: "The 200,000 figure is the authors' claim; the source data is not available to verify.",
    tldrAnswer: "Vyral Content Skills (vyralcontent/content-skills) is an open-source GitHub repository with 365 stars (as of 2026-12-10) under the MIT license. Short-video writing skills based on patterns the authors drew from about 200,000 viral videos: hooks, structure and calls to action.",
    languageLabel: "English",
    adviceStudent: "Test several hooks for one video and measure real results.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write hooks for Reels, TikTok and Shorts.",
      "Improve sales video scripts.",
      "Discuss viral content in class."
    ],
    pros: [
      "Concrete hook patterns.",
      "Easy to apply."
    ],
    limits: [
      "Source data is not public; last updated 06/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `vyralcontent/content-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vyral Content Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vyral Content Skills?",
        a: "No. This page summarizes the README of vyralcontent/content-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "seo-landing": {
    title: "seo-landing",
    shortDesc: "A skill that helps agents build SEO-ready landing pages: keyword choice, heading structure, intent-based content, meta tags and structured data.",
    summary: "Fits service and product pages built in code or a website builder.",
    tldrAnswer: "seo-landing (aleksandr-alhoff/seo-landing) is an open-source GitHub repository with 211 stars (as of 2026-12-10) under the MIT license. A skill that helps agents build SEO-ready landing pages: keyword choice, heading structure, intent-based content, meta tags and structured data.",
    languageLabel: "English",
    adviceStudent: "Supply a researched keyword list for closer results.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build service pages for a business.",
      "Optimise course and admissions pages.",
      "On-page SEO exercises for students."
    ],
    pros: [
      "Covers on-page factors.",
      "Includes structured data."
    ],
    limits: [
      "No real keyword data; verify with your own SEO tools.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `aleksandr-alhoff/seo-landing` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does seo-landing use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested seo-landing?",
        a: "No. This page summarizes the README of aleksandr-alhoff/seo-landing and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "marketing-agi": {
    title: "Marketing AGI",
    shortDesc: "A marketing analysis skill with 14 modules (positioning, competitors, channels, content, conversion and more), scoring each part with a section for what it could not determine.",
    summary: "Stating unknowns helps avoid overconfident conclusions.",
    tldrAnswer: "Marketing AGI (holy-templar/marketing-agi) is an open-source GitHub repository with 247 stars (as of 2026-12-10) under the MIT license. A marketing analysis skill with 14 modules (positioning, competitors, channels, content, conversion and more), scoring each part with a section for what it could not determine.",
    languageLabel: "English",
    adviceStudent: "Provide real data (traffic, revenue) so the audit has a basis.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a company's marketing.",
      "Case analysis exercises for students.",
      "Prepare a client proposal."
    ],
    pros: [
      "Scores plus stated unknowns.",
      "Clear modular structure."
    ],
    limits: [
      "Scores are AI judgements, not industry standards; last updated 08/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `holy-templar/marketing-agi` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Marketing AGI use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Marketing AGI?",
        a: "No. This page summarizes the README of holy-templar/marketing-agi and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "marketing-skill-n8n": {
    title: "marketing-skill",
    shortDesc: "Fourteen marketing skills: research, content writing, scheduling and publishing through n8n or Make, with a user approval step before posting.",
    summary: "Fits people who already run n8n or Make workflows.",
    tldrAnswer: "marketing-skill (marcosmodly/marketing-skill) is an open-source GitHub repository with 161 stars (as of 2026-12-10) under the MIT license. Fourteen marketing skills: research, content writing, scheduling and publishing through n8n or Make, with a user approval step before posting.",
    languageLabel: "English",
    adviceStudent: "Test with a secondary account first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Automate a social posting calendar.",
      "Combine agents with n8n at work.",
      "Teach marketing automation."
    ],
    pros: [
      "Approval step before publishing.",
      "Connects to n8n and Make."
    ],
    limits: [
      "You must build the n8n or Make flows; check social account permissions carefully.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `marcosmodly/marketing-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does marketing-skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested marketing-skill?",
        a: "No. This page summarizes the README of marcosmodly/marketing-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "sealeap-ecommerce-skills": {
    title: "SeaLeap E-commerce Skills",
    shortDesc: "198 cross-border e-commerce skills for Amazon, Shopify, TikTok Shop, Mercado Libre and OZON: product research, listings, ads and customer service.",
    summary: "The main README is in Chinese.",
    tldrAnswer: "SeaLeap E-commerce Skills (xjli360/sealeap-ecommerce-skills) is an open-source GitHub repository with 200 stars (as of 2026-12-10) under the MIT license. 198 cross-border e-commerce skills for Amazon, Shopify, TikTok Shop, Mercado Libre and OZON: product research, listings, ads and customer service.",
    languageLabel: "Chinese / English",
    adviceStudent: "Pick skills for the platform you sell on.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write product listings for Amazon or Shopify.",
      "Research export markets.",
      "Teach international e-commerce."
    ],
    pros: [
      "Many platforms.",
      "Large number of skills."
    ],
    limits: [
      "Chinese README; quality varies across skills, so read before use.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `xjli360/sealeap-ecommerce-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does SeaLeap E-commerce Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested SeaLeap E-commerce Skills?",
        a: "No. This page summarizes the README of xjli360/sealeap-ecommerce-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "thinkwithblack-skill": {
    title: "ThinkWithBlack Marketing Skills",
    shortDesc: "A library of about 365 marketing skills from a Taiwanese author: strategy, digital ads, content, analytics and branding.",
    summary: "Written in Traditional Chinese and English.",
    tldrAnswer: "ThinkWithBlack Marketing Skills (backtrue/thinkwithblack-skill) is an open-source GitHub repository with 284 stars (as of 2026-12-10) under the MIT license. A library of about 365 marketing skills from a Taiwanese author: strategy, digital ads, content, analytics and branding.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use it as a reference library and load only the skill you need.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Look up marketing frameworks by topic.",
      "Plan digital ad campaigns.",
      "Reference material for marketing lecturers."
    ],
    pros: [
      "Very large library.",
      "Bilingual."
    ],
    limits: [
      "Many skills are in Traditional Chinese; select rather than install all.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `backtrue/thinkwithblack-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ThinkWithBlack Marketing Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ThinkWithBlack Marketing Skills?",
        a: "No. This page summarizes the README of backtrue/thinkwithblack-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "guizang-ppt-skill": {
    title: "Guizang PPT Skill",
    shortDesc: "A skill that builds swipeable HTML slide decks in editorial magazine and Swiss design styles: grid layouts, large type, full-bleed images, opened in a browser.",
    summary: "One of the most-starred slide skills on GitHub (31,144 stars on 10/12/2026).",
    tldrAnswer: "Guizang PPT Skill (op7418/guizang-ppt-skill) is an open-source GitHub repository with 31,144 stars (as of 2026-12-10) under the AGPL-3.0 license. A skill that builds swipeable HTML slide decks in editorial magazine and Swiss design styles: grid layouts, large type, full-bleed images, opened in a browser.",
    languageLabel: "Chinese / English",
    adviceStudent: "Give content already split per slide for better layouts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make good-looking talks and lectures quickly.",
      "Present reports in a magazine style.",
      "Share slides with a single link."
    ],
    pros: [
      "Distinctive design.",
      "Large user community."
    ],
    limits: [
      "AGPL-3.0 license; output is HTML, not a PPTX you can edit in PowerPoint.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `op7418/guizang-ppt-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Guizang PPT Skill use, and can it be used commercially?",
        a: "The skill uses AGPL-3.0: you may use, modify and use it commercially, but if you distribute a modified version or offer it as a network service you must publish the source under the same license. Slides you create are your own output; read the LICENSE file before building it into a commercial product."
      },
      {
        q: "Has VNEconomics tested Guizang PPT Skill?",
        a: "No. This page summarizes the README of op7418/guizang-ppt-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "luobo-ppt": {
    title: "Luobo PPT",
    shortDesc: "A skill that produces native PPTX files editable in PowerPoint, with 14 styles; it can restyle slides from a reference image.",
    summary: "Documentation is in Chinese.",
    tldrAnswer: "Luobo PPT (zhouwei713/luobo-ppt) is an open-source GitHub repository with 550 stars (as of 2026-12-10) under the MIT license. A skill that produces native PPTX files editable in PowerPoint, with 14 styles; it can restyle slides from a reference image.",
    languageLabel: "Chinese",
    adviceStudent: "Provide one slide image you like to keep a consistent style.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make report slides you will keep editing.",
      "Restyle an old deck to a reference.",
      "Standardise slides for a department."
    ],
    pros: [
      "Editable PPTX output.",
      "Learns style from a reference image."
    ],
    limits: [
      "Chinese documentation; styles lean toward Chinese market tastes.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `zhouwei713/luobo-ppt` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Luobo PPT use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Luobo PPT?",
        a: "No. This page summarizes the README of zhouwei713/luobo-ppt and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "revealjs-skill": {
    title: "reveal.js Skill",
    shortDesc: "A skill that helps agents build decks with reveal.js: layouts, transitions, code blocks, equations, speaker notes and PDF export.",
    summary: "Fits lecturers and engineers used to making slides in code.",
    tldrAnswer: "reveal.js Skill (ryanbbrown/revealjs-skill) is an open-source GitHub repository with 430 stars (as of 2026-12-10) under the MIT license. A skill that helps agents build decks with reveal.js: layouts, transitions, code blocks, equations, speaker notes and PDF export.",
    languageLabel: "English",
    adviceStudent: "Ask for speaker notes to rehearse.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lectures with equations and code.",
      "Technical conference talks.",
      "Slides managed in Git."
    ],
    pros: [
      "Uses a popular open-source library.",
      "Supports equations and code."
    ],
    limits: [
      "Last updated 05/2026; some HTML knowledge helps for tweaks.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ryanbbrown/revealjs-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does reveal.js Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested reveal.js Skill?",
        a: "No. This page summarizes the README of ryanbbrown/revealjs-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "apple-bento-grid": {
    title: "Apple Bento Grid",
    shortDesc: "Joe Hu's skill builds bento grid pages or slides (tiles of different sizes) in the style often seen at Apple launch events, to summarise figures and features.",
    summary: "Output is HTML and CSS, easy to capture as an image.",
    tldrAnswer: "Apple Bento Grid (hubeiqiao/apple-bento-grid) is an open-source GitHub repository with 255 stars (as of 2026-12-10) under the MIT license. Joe Hu's skill builds bento grid pages or slides (tiles of different sizes) in the style often seen at Apple launch events, to summarise figures and features.",
    languageLabel: "English",
    adviceStudent: "Keep it to 6-9 tiles for an airy layout.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Summarise a school year or quarterly report.",
      "Present product features.",
      "Make summary images for social media."
    ],
    pros: [
      "Modern, readable layout.",
      "Small and easy to use."
    ],
    limits: [
      "Inspired by Apple's style, not an Apple product; avoid their logos and brand names.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `hubeiqiao/apple-bento-grid` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Apple Bento Grid use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Apple Bento Grid?",
        a: "No. This page summarizes the README of hubeiqiao/apple-bento-grid and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "clickhouse-agent-skills": {
    title: "ClickHouse Agent Skills",
    shortDesc: "ClickHouse's official skills help agents design tables, write efficient queries, load data and use chDB (embedded ClickHouse in Python).",
    summary: "Follows the ClickHouse team's own performance guidance.",
    tldrAnswer: "ClickHouse Agent Skills (ClickHouse/agent-skills) is an open-source GitHub repository with 582 stars (as of 2026-12-10) under the Apache-2.0 license. ClickHouse's official skills help agents design tables, write efficient queries, load data and use chDB (embedded ClickHouse in Python).",
    languageLabel: "English",
    adviceStudent: "Ask it to review the schema before loading large data.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyse large data with SQL.",
      "Design an analytics warehouse.",
      "Query Parquet or CSV files with chDB in Python."
    ],
    pros: [
      "Official source.",
      "Includes chDB for Python users."
    ],
    limits: [
      "Requires SQL; aimed at people using or planning to use ClickHouse.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ClickHouse/agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ClickHouse Agent Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ClickHouse Agent Skills?",
        a: "No. This page summarizes the README of ClickHouse/agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "pg-aiguide": {
    title: "pg-aiguide",
    shortDesc: "A Timescale tool that helps agents write better PostgreSQL: search of the official Postgres manual, skills on schema design and indexing, and an MCP server.",
    summary: "Works with Claude Code, Cursor and MCP-capable agents.",
    tldrAnswer: "pg-aiguide (timescale/pg-aiguide) is an open-source GitHub repository with 1,892 stars (as of 2026-12-10) under the Apache-2.0 license. A Timescale tool that helps agents write better PostgreSQL: search of the official Postgres manual, skills on schema design and indexing, and an MCP server.",
    languageLabel: "English",
    adviceStudent: "Ask the agent to cite the Postgres manual section for each suggestion.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design databases for applications.",
      "Teach database courses.",
      "Tune slow queries."
    ],
    pros: [
      "Grounded in the official Postgres manual.",
      "Offers both skills and MCP."
    ],
    limits: [
      "Parts focus on the company's TimescaleDB product; check suggestions before running on real data.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `timescale/pg-aiguide` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does pg-aiguide use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested pg-aiguide?",
        a: "No. This page summarizes the README of timescale/pg-aiguide and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "svg-diagram": {
    title: "svg-diagram by Bybit",
    shortDesc: "A skill published by the Bybit exchange that helps agents draw SVG diagrams (architecture, flows, processes) in one consistent house style, with a zero-dependency linter.",
    summary: "The linter catches overflowing text, overlapping elements and off-palette colours.",
    tldrAnswer: "svg-diagram by Bybit (bybit-exchange/svg-diagram) is an open-source GitHub repository with 699 stars (as of 2026-12-10) under the MIT license. A skill published by the Bybit exchange that helps agents draw SVG diagrams (architecture, flows, processes) in one consistent house style, with a zero-dependency linter.",
    languageLabel: "English",
    adviceStudent: "Run the linter after each diagram edit.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Draw system architecture diagrams.",
      "Illustrate processes for lectures.",
      "Make figures for technical docs."
    ],
    pros: [
      "Automatic linting.",
      "Consistent style."
    ],
    limits: [
      "The default style is Bybit's house style, so adjust colours for your brand; last updated 09/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `bybit-exchange/svg-diagram` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does svg-diagram by Bybit use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested svg-diagram by Bybit?",
        a: "No. This page summarizes the README of bybit-exchange/svg-diagram and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "solana-dev-skill": {
    title: "Solana Development Skill",
    shortDesc: "The Solana Foundation's official skill that helps agents write Solana code to July 2026 best practices: the @solana/kit SDK, wallet connection, Anchor and Pinocchio programs, Surfpool and LiteSVM testing and security vulnerability patterns.",
    summary: "Works with Claude Code, Codex, GitHub Copilot, Gemini CLI, Cursor and agents that read SKILL.md.",
    tldrAnswer: "Solana Development Skill (solana-foundation/solana-dev-skill) is an open-source GitHub repository with 603 stars (as of 2026-12-10) under the MIT license. The Solana Foundation's official skill that helps agents write Solana code to July 2026 best practices: the @solana/kit SDK, wallet connection, Anchor and Pinocchio programs, Surfpool and LiteSVM testing and security vulnerability patterns.",
    languageLabel: "English",
    adviceStudent: "Start with a small sample program on devnet.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write Solana programs with Anchor.",
      "Build dApp front ends with wallet connection.",
      "Teach blockchain application development."
    ],
    pros: [
      "Official, frequently updated source.",
      "Covers security and common errors."
    ],
    limits: [
      "The Solana ecosystem moves fast; check library versions. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `solana-foundation/solana-dev-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Solana Development Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Solana Development Skill?",
        a: "No. This page summarizes the README of solana-foundation/solana-dev-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "uniswap-ai": {
    title: "Uniswap AI Skills",
    shortDesc: "Uniswap's official skills and plugins for developers: swap integration via the Trading API or SDKs, secure Uniswap v4 hooks, EVM integration with viem/wagmi and liquidity planning.",
    summary: "It also ships automated trading tools (DCA, index baskets, copy-trade) that can touch real funds.",
    tldrAnswer: "Uniswap AI Skills (Uniswap/uniswap-ai) is an open-source GitHub repository with 238 stars (as of 2026-12-10) under the MIT license. Uniswap's official skills and plugins for developers: swap integration via the Trading API or SDKs, secure Uniswap v4 hooks, EVM integration with viem/wagmi and liquidity planning.",
    languageLabel: "English",
    adviceStudent: "Install only the developer plugins (hooks, viem) if your goal is learning and building.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Integrate swaps into a dApp.",
      "Learn and write Uniswap v4 hooks.",
      "Study DeFi mechanics in a digital finance course."
    ],
    pros: [
      "Official source.",
      "Plugins split clearly by need."
    ],
    limits: [
      "The automated trading tools can lose money; nothing here is investment advice. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Uniswap/uniswap-ai` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Uniswap AI Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Uniswap AI Skills?",
        a: "No. This page summarizes the README of Uniswap/uniswap-ai and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "chainlink-agent-skills": {
    title: "Chainlink Developer Agent Skills",
    shortDesc: "Chainlink's official coding skills: CRE (Chainlink Runtime Environment), CCIP for cross-chain tokens and messages, Data Feeds, Data Streams and verifiable randomness (VRF).",
    summary: "Includes an evals folder to measure skill quality.",
    tldrAnswer: "Chainlink Developer Agent Skills (smartcontractkit/chainlink-agent-skills) is an open-source GitHub repository with 132 stars (as of 2026-12-10) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Chainlink's official coding skills: CRE (Chainlink Runtime Environment), CCIP for cross-chain tokens and messages, Data Feeds, Data Streams and verifiable randomness (VRF).",
    languageLabel: "English",
    adviceStudent: "Start with Data Feeds on a testnet before CCIP.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Read oracle price data in smart contracts.",
      "Build cross-chain apps with CCIP.",
      "Illustrate oracles in a blockchain lecture."
    ],
    pros: [
      "Official source with evals.",
      "Covers many Chainlink services."
    ],
    limits: [
      "GitHub shows NOASSERTION; the LICENSE file says MIT. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `smartcontractkit/chainlink-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Chainlink Developer Agent Skills use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Chainlink Developer Agent Skills?",
        a: "No. This page summarizes the README of smartcontractkit/chainlink-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "web3-bug-bounty-skills": {
    title: "Web3 Bug Bounty Hunting AI Skills",
    shortDesc: "Smart contract security skill files the authors say were built from 2,749 Immunefi reports and 681 DeFi hack reproductions: target scoring, 10 bug classes, grep patterns, Foundry PoC templates and a report format.",
    summary: "Meant for authorised security testing in bug bounty programs.",
    tldrAnswer: "Web3 Bug Bounty Hunting AI Skills (awarexone/web3-bug-bounty-hunting-ai-skills) is an open-source GitHub repository with 210 stars (as of 2026-12-10) under the MIT license. Smart contract security skill files the authors say were built from 2,749 Immunefi reports and 681 DeFi hack reproductions: target scoring, 10 bug classes, grep patterns, Foundry PoC templates and a report format.",
    languageLabel: "English",
    adviceStudent: "Read 00-START-HERE first for the order of use.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn common Solidity vulnerability classes.",
      "Review your own project's contracts.",
      "Lab work in a blockchain security course."
    ],
    pros: [
      "Built from real reports.",
      "Includes PoC and report templates."
    ],
    limits: [
      "Use only on systems you own or programs that allow it. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `awarexone/web3-bug-bounty-hunting-ai-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Web3 Bug Bounty Hunting AI Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Web3 Bug Bounty Hunting AI Skills?",
        a: "No. This page summarizes the README of awarexone/web3-bug-bounty-hunting-ai-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "quillshield-skills": {
    title: "QuillShield Security Skills",
    shortDesc: "Free QuillAudits skills that teach agents the QuillShield method for finding vulnerabilities static analysis tends to miss: behavioural state analysis, reentrancy, access control and economic threat modelling.",
    summary: "Whole-project Foundry review is a separate paid product.",
    tldrAnswer: "QuillShield Security Skills (quillai-network/quillshield_skills) is an open-source GitHub repository with 137 stars (as of 2026-12-10) under the MIT license. Free QuillAudits skills that teach agents the QuillShield method for finding vulnerabilities static analysis tends to miss: behavioural state analysis, reentrancy, access control and economic threat modelling.",
    languageLabel: "English",
    adviceStudent: "Run Behavioral State Analysis first, then the specialised plugins.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Review Solidity contracts before deployment.",
      "Learn security audit thinking.",
      "Support student DeFi projects."
    ],
    pros: [
      "From a known audit firm.",
      "One plugin per technique."
    ],
    limits: [
      "Promotes a paid product. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `quillai-network/quillshield_skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does QuillShield Security Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested QuillShield Security Skills?",
        a: "No. This page summarizes the README of quillai-network/quillshield_skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "darknavy-web3-skills": {
    title: "DARKNAVY web3-skills",
    shortDesc: "Three DARKNAVY Web3 security skills: Solidity auditing with an adversarial falsifier pass, blockchain node auditing (Go, Rust, C/C++) across 20 vulnerability families, and on-chain exploit investigation.",
    summary: "The investigator needs a Python environment and API keys.",
    tldrAnswer: "DARKNAVY web3-skills (DarkNavySecurity/web3-skills) is an open-source GitHub repository with 121 stars (as of 2026-12-10) under the MIT license. Three DARKNAVY Web3 security skills: Solidity auditing with an adversarial falsifier pass, blockchain node auditing (Go, Rust, C/C++) across 20 vulnerability families, and on-chain exploit investigation.",
    languageLabel: "English",
    adviceStudent: "Use /contract-auditor first, and deep mode when you need a thorough pass.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a project's contracts.",
      "Re-analyse a DeFi hack for teaching.",
      "Review node code in security research."
    ],
    pros: [
      "Covers contracts and nodes.",
      "Clearly phased workflow."
    ],
    limits: [
      "The investigator needs API keys; last updated 07/2026. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `DarkNavySecurity/web3-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does DARKNAVY web3-skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested DARKNAVY web3-skills?",
        a: "No. This page summarizes the README of DarkNavySecurity/web3-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "starknet-agentic": {
    title: "Starknet Agentic",
    shortDesc: "Agent infrastructure for Starknet: Cairo contracts, MCP/A2A runtimes, x402 payment helpers, policy-enforced wallets and 19 installable skills, including cairo-auditor.",
    summary: "Ships a scaffolder for Starknet agent projects.",
    tldrAnswer: "Starknet Agentic (keep-starknet-strange/starknet-agentic) is an open-source GitHub repository with 81 stars (as of 2026-12-10) under the MIT license. Agent infrastructure for Starknet: Cairo contracts, MCP/A2A runtimes, x402 payment helpers, policy-enforced wallets and 19 installable skills, including cairo-auditor.",
    languageLabel: "English",
    adviceStudent: "Try cairo-auditor on your code before the wallet parts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit Cairo contracts.",
      "Build agents with on-chain wallets and identity.",
      "Research agent-to-agent payments."
    ],
    pros: [
      "Many skills, including auditing.",
      "Very actively updated."
    ],
    limits: [
      "For experienced developers; agent wallets can make real transactions. It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `keep-starknet-strange/starknet-agentic` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Starknet Agentic use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Starknet Agentic?",
        a: "No. This page summarizes the README of keep-starknet-strange/starknet-agentic and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "solana-auditor-skill": {
    title: "auditor-skill for Solana",
    shortDesc: "An open-source security audit skill for Solana programs (Anchor, native, Pinocchio) and the code around them: 20 domains, 1,479 checks, 144 real attack vectors and a report with severity 1-10.",
    summary: "The README says it is a first pass, not a professional audit.",
    tldrAnswer: "auditor-skill for Solana (solanabr/auditor-skill) is an open-source GitHub repository with 68 stars (as of 2026-12-10) under the MIT license. An open-source security audit skill for Solana programs (Anchor, native, Pinocchio) and the code around them: 20 domains, 1,479 checks, 144 real attack vectors and a report with severity 1-10.",
    languageLabel: "English",
    adviceStudent: "Pair it with a human auditor before mainnet.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Review a Solana program before mainnet.",
      "Learn attack vectors seen in the wild.",
      "Assess student blockchain projects."
    ],
    pros: [
      "Very detailed checklists.",
      "The author states its limits."
    ],
    limits: [
      "It helps write and review code; it does not replace a professional audit. On-chain transactions cannot be reversed, so test on a testnet first.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `solanabr/auditor-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does auditor-skill for Solana use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested auditor-skill for Solana?",
        a: "No. This page summarizes the README of solanabr/auditor-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "legal-research-skill-cn": {
    title: "Legal Research Skill (China)",
    shortDesc: "A skill for systematic research across Chinese law (labour, contracts, torts, family, administrative, criminal): statutes, regulations, judicial interpretations and guiding cases, with a structured report.",
    summary: "Version 1.1 adds checks on legal hierarchy, old versus new law and citation accuracy, plus a 9-tool MCP server.",
    tldrAnswer: "Legal Research Skill (China) (Golden2002/legal-research-skill) is an open-source GitHub repository with 176 stars (as of 2026-12-10) under the MIT license. A skill for systematic research across Chinese law (labour, contracts, torts, family, administrative, criminal): statutes, regulations, judicial interpretations and guiding cases, with a structured report.",
    languageLabel: "Chinese",
    adviceStudent: "Use its report template as a frame for Vietnamese legal research exercises.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Comparative research between Vietnamese and Chinese law.",
      "Understand rules when dealing with Chinese partners.",
      "Learn how to structure a legal research memo."
    ],
    pros: [
      "Checks whether provisions are in force.",
      "Adapts depth to the type of user."
    ],
    limits: [
      "Chinese law only, written in Chinese. It does not replace advice from a lawyer; laws change, so check the original text is still in force.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Golden2002/legal-research-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Legal Research Skill (China) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Legal Research Skill (China)?",
        a: "No. This page summarizes the README of Golden2002/legal-research-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "legal-skills-open": {
    title: "Legal Skills (Open)",
    shortDesc: "An open-source library of 18,000+ legal skills (the repo holds over 20,000 SKILL.md files) across 54 jurisdictions and 410+ practice plugins: court fee calculators, case-law analysis, GDPR DPA review and US securities disclosure.",
    summary: "Each skill is a SKILL.md file describing one concrete legal task.",
    tldrAnswer: "Legal Skills (Open) (ThomasMoreAI/legal-skills-open) is an open-source GitHub repository with 157 stars (as of 2026-12-10) under the Apache-2.0 license. An open-source library of 18,000+ legal skills (the repo holds over 20,000 SKILL.md files) across 54 jurisdictions and 410+ practice plugins: court fee calculators, case-law analysis, GDPR DPA review and US securities disclosure.",
    languageLabel: "English",
    adviceStudent: "Search by jurisdiction and practice area and load only the few skills you need.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Look up legal procedures abroad.",
      "Review data processing agreements under GDPR.",
      "Reference material for international business law."
    ],
    pros: [
      "Very wide coverage.",
      "Apache-2.0 license."
    ],
    limits: [
      "With so many skills, quality varies; check whether Vietnam is covered. It does not replace advice from a lawyer; laws change, so check the original text is still in force.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ThomasMoreAI/legal-skills-open` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Legal Skills (Open) use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Legal Skills (Open)?",
        a: "No. This page summarizes the README of ThomasMoreAI/legal-skills-open and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "litigation-visualization": {
    title: "New Litigation Visualization",
    shortDesc: "Eight skills for litigators: from judgments, pleadings, contracts, bank records and chat logs, build case timelines, legal-relationship maps, confrontation charts, slides and a case board where every fact links to its source sentence.",
    summary: "Scripts run on your machine; the model reads and the scripts compute.",
    tldrAnswer: "New Litigation Visualization (MiaoQichuan/new-litigation-visualization) is an open-source GitHub repository with 189 stars (as of 2026-12-10) under the AGPL-3.0 license. Eight skills for litigators: from judgments, pleadings, contracts, bank records and chat logs, build case timelines, legal-relationship maps, confrontation charts, slides and a case board where every fact links to its source sentence.",
    languageLabel: "Chinese / English",
    adviceStudent: "Start with the timeline module on a sample case.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Present case files more clearly.",
      "Teach evidence presentation skills.",
      "Summarise complex cases for clients."
    ],
    pros: [
      "Every fact traces to its source.",
      "Runs locally without sending files out."
    ],
    limits: [
      "Written for Chinese litigation practice; AGPL-3.0 license. It does not replace advice from a lawyer; laws change, so check the original text is still in force.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `MiaoQichuan/new-litigation-visualization` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does New Litigation Visualization use, and can it be used commercially?",
        a: "The skill uses AGPL-3.0: you may use, modify and use it commercially, but if you distribute a modified version or offer it as a network service you must publish the source under the same license. Charts and documents you create for a case are your own output; read the LICENSE file before building it into a commercial product."
      },
      {
        q: "Has VNEconomics tested New Litigation Visualization?",
        a: "No. This page summarizes the README of MiaoQichuan/new-litigation-visualization and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "claude-patent-creator": {
    title: "Claude Patent Creator",
    shortDesc: "A patent drafting and analysis system for Claude Code: ask US patent rules with MPEP citations, search prior art across 100+ million patents, check drafts the way an examiner would and draw patent figures.",
    summary: "Also offers a free desktop app for Mac and Windows.",
    tldrAnswer: "Claude Patent Creator (RobThePCGuy/Claude-Patent-Creator) is an open-source GitHub repository with 226 stars (as of 2026-12-10) under the MIT license. A patent drafting and analysis system for Claude Code: ask US patent rules with MPEP citations, search prior art across 100+ million patents, check drafts the way an examiner would and draw patent figures.",
    languageLabel: "English",
    adviceStudent: "Run a prior-art search before drafting claims.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Researchers prepare US patent filings.",
      "Search prior art before investing in research.",
      "Teach intellectual property courses."
    ],
    pros: [
      "Cites the rules.",
      "Reports which checks it did not run."
    ],
    limits: [
      "Follows US (USPTO) law, not Vietnam's IP Office. It does not replace advice from a lawyer; laws change, so check the original text is still in force.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `RobThePCGuy/Claude-Patent-Creator` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Patent Creator use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Patent Creator?",
        a: "No. This page summarizes the README of RobThePCGuy/Claude-Patent-Creator and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "lgpd-skills": {
    title: "lgpd-skills: LGPD Privacy Engineering Toolkit",
    shortDesc: "Nineteen privacy engineering skills: an orchestrator that flags security emergencies, code diagnosis, data protection controls and living governance records under Brazil's LGPD data protection law.",
    summary: "Useful as a reference model when reviewing software against Vietnam's personal data protection rules.",
    tldrAnswer: "lgpd-skills (goul4rt/lgpd-skills) is an open-source GitHub repository with 360 stars (as of 2026-12-10) under the MIT license. Nineteen privacy engineering skills: an orchestrator that flags security emergencies, code diagnosis, data protection controls and living governance records under Brazil's LGPD data protection law.",
    languageLabel: "Portuguese / English",
    adviceStudent: "Use it as a frame and swap in Vietnamese legal bases.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "See how to review software against data protection law.",
      "Teach data governance and privacy.",
      "Prepare compliance records for a digital product."
    ],
    pros: [
      "Workflow pauses for human approval.",
      "Keeps living governance records."
    ],
    limits: [
      "Brazilian law; the main README is in Portuguese. It does not replace advice from a lawyer; laws change, so check the original text is still in force.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `goul4rt/lgpd-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does lgpd-skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested lgpd-skills?",
        a: "No. This page summarizes the README of goul4rt/lgpd-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "finance-skills-joellewis": {
    title: "Finance Skills for Claude Code",
    shortDesc: "Ninety-one financial services skills across 7 plugins: maths foundations (returns, time value of money, statistics), wealth management, risk measurement, compliance, advisory workflows and trading operations, with Python reference scripts.",
    summary: "The author states it is for education only and not investment advice.",
    tldrAnswer: "Finance Skills for Claude Code (JoelLewis/finance_skills) is an open-source GitHub repository with 290 stars (as of 2026-12-10) under the MIT license. Ninety-one financial services skills across 7 plugins: maths foundations (returns, time value of money, statistics), wealth management, risk measurement, compliance, advisory workflows and trading operations, with Python reference scripts.",
    languageLabel: "English",
    adviceStudent: "Install the core plugin first, then pick plugins by course.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Teach corporate finance and risk management.",
      "Compute NPV, IRR and VaR with explanations.",
      "Build internal financial tools."
    ],
    pros: [
      "Broad, with maths foundations.",
      "Re-checkable scripts."
    ],
    limits: [
      "Many rules follow the US market; not investment advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `JoelLewis/finance_skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Finance Skills for Claude Code use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Finance Skills for Claude Code?",
        a: "No. This page summarizes the README of JoelLewis/finance_skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cre-agent-skills": {
    title: "CRE Agent Skills",
    shortDesc: "Commercial real estate skills pulled out of the author's multi-agent system: rent roll cleaning, underwriting, lender comparison, investment committee memos and quarterly LP reports.",
    summary: "The README says 90 skills; the repo currently holds 14 SKILL.md files, the rest may live in other files.",
    tldrAnswer: "CRE Agent Skills (ahacker-1/cre-agent-skills) is an open-source GitHub repository with 156 stars (as of 2026-12-10) under the Apache-2.0 license. Commercial real estate skills pulled out of the author's multi-agent system: rent roll cleaning, underwriting, lender comparison, investment committee memos and quarterly LP reports.",
    languageLabel: "English",
    adviceStudent: "Use one skill for one task, such as cleaning a rent roll.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Underwrite rental property deals.",
      "Teach real estate investment.",
      "Draft investor reports."
    ],
    pros: [
      "Each skill stands alone.",
      "Close to real work."
    ],
    limits: [
      "US market conventions; check AI-computed figures.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ahacker-1/cre-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does CRE Agent Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested CRE Agent Skills?",
        a: "No. This page summarizes the README of ahacker-1/cre-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "aer-skills": {
    title: "AER-Skills",
    shortDesc: "Fifteen skills for papers aimed at the American Economic Review, AER: Insights and the AEJ family: venue choice, positioning, identification strategy, AEA-compliant replication packages, Keith Head-style introductions, booktabs tables, internal refereeing and rebuttals.",
    summary: "From the author of Awesome Journal Skills.",
    tldrAnswer: "AER-Skills (brycewang-stanford/AER-Skills) is an open-source GitHub repository with 65 stars (as of 2026-12-10) under the MIT license. Fifteen skills for papers aimed at the American Economic Review, AER: Insights and the AEJ family: venue choice, positioning, identification strategy, AEA-compliant replication packages, Keith Head-style introductions, booktabs tables, internal refereeing and rebuttals.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use the identification skill before writing results.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Economics PhD students prepare top-journal submissions.",
      "Check a replication package before submitting.",
      "Teach empirical economics writing."
    ],
    pros: [
      "Closely matched to top economics journals.",
      "Each skill bundles its references."
    ],
    limits: [
      "Aimed at very selective journals; the default README is in Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `brycewang-stanford/AER-Skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AER-Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AER-Skills?",
        a: "No. This page summarizes the README of brycewang-stanford/AER-Skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "medsci-skills": {
    title: "MedSci Skills",
    shortDesc: "Clinical research skills maintained by Dr Yoojin Nam (Asan Medical Center): reference lookup in PubMed, CrossRef and OpenAlex, study design, statistics, figures, manuscript drafting and checks against 49 reporting guidelines and risk-of-bias tools.",
    summary: "Includes 93 deterministic detectors that recompute citations, arithmetic, checklist items and data leakage.",
    tldrAnswer: "MedSci Skills (Aperivue/medsci-skills) is an open-source GitHub repository with 422 stars (as of 2026-12-10) under the MIT license. Clinical research skills maintained by Dr Yoojin Nam (Asan Medical Center): reference lookup in PubMed, CrossRef and OpenAlex, study design, statistics, figures, manuscript drafting and checks against 49 reporting guidelines and risk-of-bias tools.",
    languageLabel: "English / Chinese / Korean",
    adviceStudent: "Run /verify-refs and /check-reporting before submitting.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Check that references actually exist.",
      "Check a manuscript against CONSORT, STROBE or PRISMA.",
      "Teach biomedical research methods."
    ],
    pros: [
      "Written by a physician-researcher.",
      "Automatic recomputation steps."
    ],
    limits: [
      "Not a diagnostic tool; every output needs expert review.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Aperivue/medsci-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does MedSci Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested MedSci Skills?",
        a: "No. This page summarizes the README of Aperivue/medsci-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "research-skills-osc": {
    title: "Research Skills Marketplace",
    shortDesc: "A plugin marketplace for academic workflows: project management, literature search, grant proposals, manuscript preparation, figures and presentations, plus neuroinformatics and cloud GPU training plugins.",
    summary: "Taught week by week in the free Agentic Research Course from the Open Science Collective.",
    tldrAnswer: "Research Skills Marketplace (neuromechanist/research-skills) is an open-source GitHub repository with 62 stars (as of 2026-12-10) under the BSD-3-Clause license. A plugin marketplace for academic workflows: project management, literature search, grant proposals, manuscript preparation, figures and presentations, plus neuroinformatics and cloud GPU training plugins.",
    languageLabel: "English",
    adviceStudent: "Follow the Agentic Research Course to use them in order.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write research grant proposals.",
      "Manage multi-stage research projects.",
      "Course material for AI-assisted research."
    ],
    pros: [
      "Tied to a free course.",
      "Each plugin installs separately."
    ],
    limits: [
      "Some plugins are very specialised (neuroscience, GPU); BSD-3-Clause license.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `neuromechanist/research-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Research Skills Marketplace use, and can it be used commercially?",
        a: "The repository uses the BSD-3-Clause license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Research Skills Marketplace?",
        a: "No. This page summarizes the README of neuromechanist/research-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "statspai": {
    title: "StatsPAI",
    shortDesc: "A Python library from the Stanford REAP team (published in the Journal of Open Source Software) that brings familiar Stata and R econometrics workflows into Python: regression, IV, fixed effects, DID, regression discontinuity, synthetic control and table export.",
    summary: "Comes with skills so agents call the library correctly.",
    tldrAnswer: "StatsPAI (brycewang-stanford/StatsPAI) is an open-source GitHub repository with 398 stars (as of 2026-12-10) under the MIT license. A Python library from the Stanford REAP team (published in the Journal of Open Source Software) that brings familiar Stata and R econometrics workflows into Python: regression, IV, fixed effects, DID, regression discontinuity, synthetic control and table export.",
    languageLabel: "English / Chinese",
    adviceStudent: "Re-run an old results table and compare with Stata before using it on new work.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Run DID, RDD and IV models for an economics thesis.",
      "Move Stata workflows to Python.",
      "Teach applied econometrics."
    ],
    pros: [
      "Published in JOSS.",
      "Keeps Stata standard-error conventions."
    ],
    limits: [
      "You need econometrics knowledge to choose models; cross-check important results with Stata or R.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `brycewang-stanford/StatsPAI` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does StatsPAI use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested StatsPAI?",
        a: "No. This page summarizes the README of brycewang-stanford/StatsPAI and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ecommerce-visual-copywriting": {
    title: "E-commerce Visual Copywriting Skill",
    shortDesc: "A skill that turns scattered product inputs into an execution-ready e-commerce visual system: main images, detail pages, Amazon listings and A+, on-image copy, image prompts and a compliance review.",
    summary: "Its \"evidence ledger\" means every benefit shown on an image needs support.",
    tldrAnswer: "E-commerce Visual Copywriting Skill (feichanggege/ecommerce-visual-copywriting-skill) is an open-source GitHub repository with 1,716 stars (as of 2026-12-10) under the MIT license. A skill that turns scattered product inputs into an execution-ready e-commerce visual system: main images, detail pages, Amazon listings and A+, on-image copy, image prompts and a compliance review.",
    languageLabel: "Chinese / English",
    adviceStudent: "Fill in product facts and evidence before generating image prompts.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make product images for Shopee, Lazada or Amazon.",
      "Write on-image copy without overclaiming.",
      "Teach design for e-commerce."
    ],
    pros: [
      "Evidence ledger guards against false claims.",
      "Works with many image tools."
    ],
    limits: [
      "The main README is in Chinese; a designer still finishes the on-image text.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `feichanggege/ecommerce-visual-copywriting-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does E-commerce Visual Copywriting Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested E-commerce Visual Copywriting Skill?",
        a: "No. This page summarizes the README of feichanggege/ecommerce-visual-copywriting-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "shopify-admin-skills": {
    title: "Shopify Admin Skills",
    shortDesc: "116 skills in 11 categories plus 21 scheduled routines to run a Shopify store: inventory, pricing, customers, refunds, fulfilment, finance, fraud watch and AI-search readiness.",
    summary: "Community-maintained, not an official Shopify product.",
    tldrAnswer: "Shopify Admin Skills (40RTY-ai/shopify-admin-skills) is an open-source GitHub repository with 209 stars (as of 2026-12-10) under the MIT license. 116 skills in 11 categories plus 21 scheduled routines to run a Shopify store: inventory, pricing, customers, refunds, fulfilment, finance, fraud watch and AI-search readiness.",
    languageLabel: "English",
    adviceStudent: "Enable read-only reporting routines first, write actions later.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Monitor stock and orders automatically.",
      "Analyse customers with RFM.",
      "Teach e-commerce operations."
    ],
    pros: [
      "Many real operations.",
      "Scheduled routines."
    ],
    limits: [
      "Needs store Admin API access; refunds and order edits should be approved by a person.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `40RTY-ai/shopify-admin-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Shopify Admin Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Shopify Admin Skills?",
        a: "No. This page summarizes the README of 40RTY-ai/shopify-admin-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "shopify-agent-skills": {
    title: "Shopify Agent Skills",
    shortDesc: "Shopify's published skills for developers: Admin GraphQL API, Storefront API, Customer Account API, Shopify Functions, Hydrogen, Liquid and themes, and Polaris extensions.",
    summary: "Each skill has a script that searches shopify.dev docs and a script that validates generated code against the schema.",
    tldrAnswer: "Shopify Agent Skills (Shopify/agent-skills) is an open-source GitHub repository with 114 stars (as of 2026-12-10) under the No license file (all rights reserved) license. Shopify's published skills for developers: Admin GraphQL API, Storefront API, Customer Account API, Shopify Functions, Hydrogen, Liquid and themes, and Polaris extensions.",
    languageLabel: "English",
    adviceStudent: "Pick the skill for the surface you work on (Liquid, Hydrogen, Functions).",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build Shopify apps and themes.",
      "Customise cart and checkout with Functions.",
      "Teach e-commerce development."
    ],
    pros: [
      "Vendor source.",
      "Validates code against schemas."
    ],
    limits: [
      "The repo has no LICENSE file even though the vendor published it; ask about terms before copying content into your own product. The repo is generated upstream and takes no contributions.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Shopify/agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Shopify Agent Skills use, and can it be used commercially?",
        a: "The repository has no LICENSE file. By default the author keeps all rights: you can view and fork it on GitHub under GitHub's terms, but may not copy, modify or redistribute its content without the author's permission."
      },
      {
        q: "Has VNEconomics tested Shopify Agent Skills?",
        a: "No. This page summarizes the README of Shopify/agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "medusa-agent-skills": {
    title: "Medusa Agent Skills",
    shortDesc: "Medusa's official plugins (an open-source commerce platform): backend, admin and storefront development, an interactive Medusa tutorial and Medusa Cloud management.",
    summary: "Includes a dedicated plugin for high-converting storefronts.",
    tldrAnswer: "Medusa Agent Skills (medusajs/medusa-agent-skills) is an open-source GitHub repository with 237 stars (as of 2026-12-10) under the No license file (all rights reserved) license. Medusa's official plugins (an open-source commerce platform): backend, admin and storefront development, an interactive Medusa tutorial and Medusa Cloud management.",
    languageLabel: "English",
    adviceStudent: "Start with learn-medusa if you are new to Medusa.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build an online store you fully control.",
      "Learn headless commerce architecture.",
      "Course projects in e-commerce."
    ],
    pros: [
      "Vendor source.",
      "Interactive learning plugin."
    ],
    limits: [
      "The repo has no LICENSE file even though the vendor published it; ask about terms before copying content into your own product.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `medusajs/medusa-agent-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Medusa Agent Skills use, and can it be used commercially?",
        a: "The repository has no LICENSE file. By default the author keeps all rights: you can view and fork it on GitHub under GitHub's terms, but may not copy, modify or redistribute its content without the author's permission."
      },
      {
        q: "Has VNEconomics tested Medusa Agent Skills?",
        a: "No. This page summarizes the README of medusajs/medusa-agent-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ecommerce-ai-skills-kb": {
    title: "Cross-Border E-Commerce AI Knowledge Base",
    shortDesc: "A cross-border e-commerce operations knowledge base you can use three ways: read it as a book, install 9 skills for agents, or run a local operations UI with human approvals.",
    summary: "The author commits that every figure has a source and date or is marked as an estimate, and each guide states where it stops working.",
    tldrAnswer: "Cross-Border E-Commerce AI Knowledge Base (kangise/ecommerce-ai-skills) is an open-source GitHub repository with 136 stars (as of 2026-12-10) under the CC0-1.0 license. A cross-border e-commerce operations knowledge base you can use three ways: read it as a book, install 9 skills for agents, or run a local operations UI with human approvals.",
    languageLabel: "English / Chinese / Japanese",
    adviceStudent: "Read the online version first, then install the skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Learn cross-border selling workflows.",
      "Plan exports for a small business.",
      "Material for international e-commerce courses."
    ],
    pros: [
      "Sourced, dated figures.",
      "CC0 license, free to use."
    ],
    limits: [
      "Mostly US, Chinese and Japanese markets; the UI needs Python.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kangise/ecommerce-ai-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cross-Border E-Commerce AI Knowledge Base use, and can it be used commercially?",
        a: "The repository uses the CC0-1.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cross-Border E-Commerce AI Knowledge Base?",
        a: "No. This page summarizes the README of kangise/ecommerce-ai-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "product-shots": {
    title: "Product Shots",
    shortDesc: "Seven skills that turn one product photo into a cross-border listing's visual set: Amazon-compliant main images (white background, at least 85% frame fill), A+ modules, a 9-angle model lookbook, ads and social posts.",
    summary: "Needs an image generation service (the README uses the OmniMaaS gateway with a Gemini model).",
    tldrAnswer: "Product Shots (motiful/product-shots) is an open-source GitHub repository with 190 stars (as of 2026-12-10) under the MIT license. Seven skills that turn one product photo into a cross-border listing's visual set: Amazon-compliant main images (white background, at least 85% frame fill), A+ modules, a 9-angle model lookbook, ads and social posts.",
    languageLabel: "English",
    adviceStudent: "Compare generated images with the real product before listing.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make product images without a studio.",
      "Prepare Amazon-compliant images.",
      "Test ad concepts quickly."
    ],
    pros: [
      "Encodes Amazon main-image rules.",
      "Real sample outputs in the README."
    ],
    limits: [
      "Needs a paid image API key; AI images must match the real product to avoid complaints.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `motiful/product-shots` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Product Shots use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Product Shots?",
        a: "No. This page summarizes the README of motiful/product-shots and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ecommerce-video-skills": {
    title: "Ecommerce Video Skills",
    shortDesc: "Thirteen short-form sales video skills: hooks, viral remakes, storyboards, image-to-video prompts, edge-tts voice-over, captions, a local ffmpeg render and export for TikTok Shop, Douyin and Amazon.",
    summary: "The README says rendering runs locally with no API key.",
    tldrAnswer: "Ecommerce Video Skills (xianyu110/ecommerce-video-skills) is an open-source GitHub repository with 178 stars (as of 2026-12-10) under the MIT license. Thirteen short-form sales video skills: hooks, viral remakes, storyboards, image-to-video prompts, edge-tts voice-over, captions, a local ffmpeg render and export for TikTok Shop, Douyin and Amazon.",
    languageLabel: "Chinese / English",
    adviceStudent: "Write the hook and storyboard first, then render.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make product videos for TikTok Shop or Shopee Video.",
      "Teach live commerce and sales video.",
      "Create video variants for ad tests."
    ],
    pros: [
      "Local video assembly.",
      "One skill per step."
    ],
    limits: [
      "Image-to-video still needs an outside video tool; default voices are not tuned for Vietnamese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `xianyu110/ecommerce-video-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Ecommerce Video Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Ecommerce Video Skills?",
        a: "No. This page summarizes the README of xianyu110/ecommerce-video-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cross-border-ecommerce-skills": {
    title: "Cross-Border E-Commerce AI Skills",
    shortDesc: "Fifty-eight skills (53 single files, 5 multi-file packages) for cross-border e-commerce: brand strategy, market research, product selection, listings, ads, DTC sites, finance, affiliates, EU market entry, overseas buyer prospecting and Reddit customer listening.",
    summary: "The README says every fact carries a source and date.",
    tldrAnswer: "Cross-Border E-Commerce AI Skills (noique/cross-border-ecommerce-skills) is an open-source GitHub repository with 115 stars (as of 2026-12-10) under the CC-BY-NC-4.0 (LICENSE file; GitHub shows NOASSERTION) license. Fifty-eight skills (53 single files, 5 multi-file packages) for cross-border e-commerce: brand strategy, market research, product selection, listings, ads, DTC sites, finance, affiliates, EU market entry, overseas buyer prospecting and Reddit customer listening.",
    languageLabel: "Chinese / English",
    adviceStudent: "Use it for study and research; ask the author before client work.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan taking Vietnamese products abroad.",
      "Research the EU market.",
      "Reference for international business courses."
    ],
    pros: [
      "Wide scope with sourced facts.",
      "Chinese and English."
    ],
    limits: [
      "Non-commercial license (CC BY-NC 4.0): do not use it in paid services without permission.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `noique/cross-border-ecommerce-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cross-Border E-Commerce AI Skills use, and can it be used commercially?",
        a: "The repository uses CC BY-NC 4.0 (GitHub shows NOASSERTION; the LICENSE file states it): you may use, share and adapt it for non-commercial purposes with attribution; commercial use needs the author's permission."
      },
      {
        q: "Has VNEconomics tested Cross-Border E-Commerce AI Skills?",
        a: "No. This page summarizes the README of noique/cross-border-ecommerce-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "claude-skills-founder": {
    title: "Claude Skills for Founders",
    shortDesc: "Fourteen strategy skills for founders: idea validation with a 7-dimension scorecard, product briefs, competitor matrices, personas, Mom Test interview scripts, pricing and growth.",
    summary: "The examples folder runs five ideas end to end (including one it told them to kill), and the evals folder compares with plain Claude and publishes where the skills make no difference.",
    tldrAnswer: "Claude Skills for Founders (emotixco/claude-skills-founder) is an open-source GitHub repository with 1,007 stars (as of 2026-12-10) under the MIT license. Fourteen strategy skills for founders: idea validation with a 7-dimension scorecard, product briefs, competitor matrices, personas, Mom Test interview scripts, pricing and growth.",
    languageLabel: "English",
    adviceStudent: "Run /validate-idea before anything else.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Validate student startup ideas.",
      "Prepare customer interviews.",
      "Teach innovation and entrepreneurship."
    ],
    pros: [
      "Real examples and public evals.",
      "Easy for beginners."
    ],
    limits: [
      "Frameworks follow the international tech market; bring real Vietnamese market data.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `emotixco/claude-skills-founder` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Skills for Founders use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Skills for Founders?",
        a: "No. This page summarizes the README of emotixco/claude-skills-founder and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "idea-validation-agents": {
    title: "Startup Idea Validation Agent",
    shortDesc: "Agents that act as a venture analyst: idea brainstorming, validation, competitor research, market sizing and go-to-market plans for B2C apps.",
    summary: "No install or API key: clone the repo, open it in Claude Code, Codex or Cursor and start talking.",
    tldrAnswer: "Startup Idea Validation Agent (MaxKmet/idea-validation-agents) is an open-source GitHub repository with 533 stars (as of 2026-12-10) under the MIT license. Agents that act as a venture analyst: idea brainstorming, validation, competitor research, market sizing and go-to-market plans for B2C apps.",
    languageLabel: "English",
    adviceStudent: "Name the target customer in your first sentence.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students look for project ideas.",
      "Quickly assess an app idea.",
      "Entrepreneurship course exercises."
    ],
    pros: [
      "No setup.",
      "Workflows start automatically."
    ],
    limits: [
      "Leans toward B2C apps for indie developers; last updated 06/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `MaxKmet/idea-validation-agents` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Startup Idea Validation Agent use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Startup Idea Validation Agent?",
        a: "No. This page summarizes the README of MaxKmet/idea-validation-agents and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "gtm-cofounder": {
    title: "The GTM Co-Founder",
    shortDesc: "Twenty go-to-market skills for technical founders and first GTM hires of developer-tool and AI products: answer about 15 minutes of questions, then the agent researches your real market and builds a prioritised GTM roadmap.",
    summary: "The README credits the thinking of Adam Frankl and Jakub Czakon.",
    tldrAnswer: "The GTM Co-Founder (AIDevGTM/gtm-cofounder) is an open-source GitHub repository with 351 stars (as of 2026-12-10) under the MIT license. Twenty go-to-market skills for technical founders and first GTM hires of developer-tool and AI products: answer about 15 minutes of questions, then the agent researches your real market and builds a prioritised GTM roadmap.",
    languageLabel: "English",
    adviceStudent: "Answer the intake questions fully before running other skills.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Plan a tech product launch.",
      "Find the right customers and channels.",
      "Teach tech product marketing."
    ],
    pros: [
      "Prioritised roadmap.",
      "Frameworks with concrete numbers."
    ],
    limits: [
      "Focused on developer and AI products; verify the figures the agent finds.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AIDevGTM/gtm-cofounder` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does The GTM Co-Founder use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested The GTM Co-Founder?",
        a: "No. This page summarizes the README of AIDevGTM/gtm-cofounder and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "first-customer-finder": {
    title: "First Customer Finder",
    shortDesc: "Give it your startup's URL and get a shortlist of first-customer prospects, each tied to an openable public signal: ideal customer profile, a 0-100 score, suggested channels, outreach openers and an HTML report.",
    summary: "Research-only by design: it never sends a message.",
    tldrAnswer: "First Customer Finder (carolinacherry/claude-first-customer-finder-skill) is an open-source GitHub repository with 131 stars (as of 2026-12-10) under the MIT license. Give it your startup's URL and get a shortlist of first-customer prospects, each tied to an openable public signal: ideal customer profile, a 0-100 score, suggested channels, outreach openers and an HTML report.",
    languageLabel: "English",
    adviceStudent: "Read each source before contacting anyone, never mass-message.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Find pilot customers for a new product.",
      "Teach customer discovery.",
      "Prepare an evidence-based outreach list."
    ],
    pros: [
      "Every prospect has a verifiable source.",
      "Never sends messages itself."
    ],
    limits: [
      "Uses public discussions only, mostly in English; respect privacy when reaching out.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `carolinacherry/claude-first-customer-finder-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does First Customer Finder use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested First Customer Finder?",
        a: "No. This page summarizes the README of carolinacherry/claude-first-customer-finder-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ba-zone-user-story-writer": {
    title: "BA Zone User Story & AC Writer",
    shortDesc: "A Vietnamese skill from BA Zone (a Vietnamese Business Analyst and Product Owner community) for writing user stories that meet the 6 INVEST criteria with Given-When-Then acceptance criteria, ready for developer estimates and QA test cases.",
    summary: "Three modes: write new, refine existing stories and add acceptance criteria; it suggests splitting stories that are too large.",
    tldrAnswer: "BA Zone User Story & AC Writer (phucnt-bazone-vietnam/ba-zone-user-story-ac-writer) is an open-source GitHub repository with 202 stars (as of 2026-12-10) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. A Vietnamese skill from BA Zone (a Vietnamese Business Analyst and Product Owner community) for writing user stories that meet the 6 INVEST criteria with Given-When-Then acceptance criteria, ready for developer estimates and QA test cases.",
    languageLabel: "Vietnamese",
    adviceStudent: "Give user context and business goals before asking for stories.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "BAs and POs write software requirements.",
      "Information systems students practise business analysis.",
      "Tidy a backlog before a sprint."
    ],
    pros: [
      "Written in Vietnamese.",
      "Sample EdTech examples."
    ],
    limits: [
      "GitHub shows NOASSERTION; the LICENSE file says MIT. Examples are mostly from digital education.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `phucnt-bazone-vietnam/ba-zone-user-story-ac-writer` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does BA Zone User Story & AC Writer use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested BA Zone User Story & AC Writer?",
        a: "No. This page summarizes the README of phucnt-bazone-vietnam/ba-zone-user-story-ac-writer and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "garden-skills": {
    title: "Garden Skills",
    shortDesc: "ConardLi's curated skill collection: motion-showreel (short videos in code), web-video-presentation, web-design-engineer, gpt-image-2 (image prompting), beautiful-article (turn material into a polished article), kb-retriever (local knowledge search) and figure-studio.",
    summary: "One of the most-starred skill sets (16,505 stars on 10/12/2026).",
    tldrAnswer: "Garden Skills (ConardLi/garden-skills) is an open-source GitHub repository with 16,505 stars (as of 2026-12-10) under the MIT license. ConardLi's curated skill collection: motion-showreel (short videos in code), web-video-presentation, web-design-engineer, gpt-image-2 (image prompting), beautiful-article (turn material into a polished article), kb-retriever (local knowledge search) and figure-studio.",
    languageLabel: "Chinese / English / Japanese",
    adviceStudent: "Try beautiful-article on a document you already have.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make intro videos and short lectures in code.",
      "Turn raw material into a polished article.",
      "Search a department's document library."
    ],
    pros: [
      "Curated quality, large community.",
      "Mixes knowledge and design skills."
    ],
    limits: [
      "Some skills need a paid image model; main docs are in Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ConardLi/garden-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Garden Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Garden Skills?",
        a: "No. This page summarizes the README of ConardLi/garden-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "gpt-image2-skill": {
    title: "GPT Image Skill (prompt gallery, skills, CLI)",
    shortDesc: "A gallery of 171 numbered prompts across 31 categories with reference images for GPT Image 2, 2.5 and 2.6; the gpt-image skill generates and edits images, get-prompt-from-image extracts prompts from images, plus a CLI.",
    summary: "Includes tips for slides, vector-style diagrams and icons.",
    tldrAnswer: "GPT Image Skill (prompt gallery, skills, CLI) (wuyoscar/GPT-Image2-Skill) is an open-source GitHub repository with 6,322 stars (as of 2026-12-10) under the MIT license. A gallery of 171 numbered prompts across 31 categories with reference images for GPT Image 2, 2.5 and 2.6; the gpt-image skill generates and edits images, get-prompt-from-image extracts prompts from images, plus a CLI.",
    languageLabel: "English / Chinese",
    adviceStudent: "Browse the gallery to pick a style before writing your own prompt.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make illustrations for lectures and posts.",
      "Learn to write effective image prompts.",
      "Extract a prompt from a sample image to match its style."
    ],
    pros: [
      "Large prompt gallery with samples.",
      "Prompt extraction from images."
    ],
    limits: [
      "Needs a paid OpenAI API key; respect copyright of reference images.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `wuyoscar/GPT-Image2-Skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does GPT Image Skill (prompt gallery, skills, CLI) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested GPT Image Skill (prompt gallery, skills, CLI)?",
        a: "No. This page summarizes the README of wuyoscar/GPT-Image2-Skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "bfl-flux-skills": {
    title: "Black Forest Labs Skills (FLUX)",
    shortDesc: "Black Forest Labs' official skills that teach agents to prompt FLUX models (images and FLUX 3 video) well and call the BFL API correctly: polling, webhooks and error handling.",
    summary: "A router skill picks the right specialist for each video request.",
    tldrAnswer: "Black Forest Labs Skills (FLUX) (black-forest-labs/skills) is an open-source GitHub repository with 150 stars (as of 2026-12-10) under the MIT license. Black Forest Labs' official skills that teach agents to prompt FLUX models (images and FLUX 3 video) well and call the BFL API correctly: polling, webhooks and error handling.",
    languageLabel: "English",
    adviceStudent: "Use flux-image-best-practices before moving to video.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make images and short videos for communications.",
      "Integrate FLUX into an app.",
      "Teach generative AI for creative work."
    ],
    pros: [
      "Vendor source.",
      "Full API integration guidance."
    ],
    limits: [
      "Needs a paid BFL API key.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `black-forest-labs/skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Black Forest Labs Skills (FLUX) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Black Forest Labs Skills (FLUX)?",
        a: "No. This page summarizes the README of black-forest-labs/skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "claude-remotion-skill": {
    title: "Claude Remotion Skill",
    shortDesc: "A skill that teaches Claude to build Remotion motion graphics like an editor: springs, staggered choreography, colour grades, film grain, Ken Burns, word-synced captions and sound design.",
    summary: "It enforces a render, inspect frames, fix and re-render loop so Claude checks its own output.",
    tldrAnswer: "Claude Remotion Skill (haidrrrry/claude-remotion-skill) is an open-source GitHub repository with 1,702 stars (as of 2026-12-10) under the MIT license. A skill that teaches Claude to build Remotion motion graphics like an editor: springs, staggered choreography, colour grades, film grain, Ken Burns, word-synced captions and sound design.",
    languageLabel: "English",
    adviceStudent: "Start with a 15-second clip before longer videos.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make intro and animated data videos.",
      "Lecture videos with kinetic text.",
      "Teach digital content production."
    ],
    pros: [
      "Built-in frame inspection loop.",
      "Concrete motion rules."
    ],
    limits: [
      "Needs Node.js and Remotion; Remotion has its own license terms for companies.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `haidrrrry/claude-remotion-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Claude Remotion Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Claude Remotion Skill?",
        a: "No. This page summarizes the README of haidrrrry/claude-remotion-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ffmpeg-skill": {
    title: "ffmpeg-skill",
    shortDesc: "Forty-one FFmpeg tools for Claude Code, Cursor, Codex and MCP clients: animated captions, silence removal, loudness, 9:16 reframing and per-platform export, then the agent checks the output file itself.",
    summary: "Runs locally with no cloud or API key, using only the Python standard library.",
    tldrAnswer: "ffmpeg-skill (kajisho5/ffmpeg-skill) is an open-source GitHub repository with 15,548 stars (as of 2026-12-10) under the MIT license. Forty-one FFmpeg tools for Claude Code, Cursor, Codex and MCP clients: animated captions, silence removal, loudness, 9:16 reframing and per-platform export, then the agent checks the output file itself.",
    languageLabel: "English / Japanese",
    adviceStudent: "Try a short clip first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Cut podcasts and lectures into short clips.",
      "Caption lecture videos.",
      "Export one master for many platforms."
    ],
    pros: [
      "Local and free.",
      "Verifies its own output."
    ],
    limits: [
      "Needs FFmpeg installed; heavy jobs are slow on weak machines.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kajisho5/ffmpeg-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ffmpeg-skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ffmpeg-skill?",
        a: "No. This page summarizes the README of kajisho5/ffmpeg-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "material-3-skill": {
    title: "Material Design 3 Skill",
    shortDesc: "A skill covering Google's Material Design 3 (Material You): 30+ components, design tokens, theming and responsive layout, updated for Google I/O 2026.",
    summary: "Helps agents build consistent web and app interfaces to the Material standard.",
    tldrAnswer: "Material Design 3 Skill (hamen/material-3-skill) is an open-source GitHub repository with 1,658 stars (as of 2026-12-10) under the MIT license. A skill covering Google's Material Design 3 (Material You): 30+ components, design tokens, theming and responsive layout, updated for Google I/O 2026.",
    languageLabel: "English",
    adviceStudent: "Create the colour theme first, then the components.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build app interfaces to Material standards.",
      "Unify colour, type and components in a project.",
      "Teach interface design."
    ],
    pros: [
      "Comprehensive and current.",
      "Includes design tokens."
    ],
    limits: [
      "Not an official Google product; check against m3.material.io.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `hamen/material-3-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Material Design 3 Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Material Design 3 Skill?",
        a: "No. This page summarizes the README of hamen/material-3-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "refero-design-skill": {
    title: "Refero Design Skill",
    shortDesc: "Refero's design skill makes research mandatory before building: the agent consults curated styles, 150,000+ real app screens and 6,000+ user flows through a read-only MCP connection.",
    summary: "Works with ChatGPT, Codex, Claude Code, Gemini CLI and Cursor.",
    tldrAnswer: "Refero Design Skill (referodesign/refero_skill) is an open-source GitHub repository with 388 stars (as of 2026-12-10) under the MIT license. Refero's design skill makes research mandatory before building: the agent consults curated styles, 150,000+ real app screens and 6,000+ user flows through a read-only MCP connection.",
    languageLabel: "English",
    adviceStudent: "Ask the agent to cite reference screens for each design decision.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Design screens from real references.",
      "Study sign-up and checkout flows of good products.",
      "Teach user experience design."
    ],
    pros: [
      "Grounded in real interface data.",
      "Read-only connection."
    ],
    limits: [
      "Live research needs a paid Refero plan; the skill itself is free.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `referodesign/refero_skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Refero Design Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Refero Design Skill?",
        a: "No. This page summarizes the README of referodesign/refero_skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "herk-edit-kit": {
    title: "Herk Edit Kit",
    shortDesc: "Nate Herk's video editing kit built on HyperFrames and GSAP: cut dead air, review mistakes, plan the story and add captions, B-roll, motion graphics, music and sound effects from your own footage.",
    summary: "The README shows sample videos an agent edited end to end from raw recordings.",
    tldrAnswer: "Herk Edit Kit (nateherkai/herk-edit-kit) is an open-source GitHub repository with 3,491 stars (as of 2026-12-10) under the MIT (LICENSE file; GitHub shows NOASSERTION) license. Nate Herk's video editing kit built on HyperFrames and GSAP: cut dead air, review mistakes, plan the story and add captions, B-roll, motion graphics, music and sound effects from your own footage.",
    languageLabel: "English",
    adviceStudent: "Start with dead-air cutting on a short video.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit YouTube videos and Reels from raw footage.",
      "Make lecture videos with motion graphics.",
      "Teach AI-assisted video editing."
    ],
    pros: [
      "Real examples, full workflow.",
      "Includes a style library."
    ],
    limits: [
      "GitHub shows NOASSERTION; the LICENSE file says MIT. Some third-party parts have their own licenses (see THIRD_PARTY_NOTICES).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nateherkai/herk-edit-kit` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Herk Edit Kit use, and can it be used commercially?",
        a: "The repository uses the MIT (LICENSE file; GitHub shows NOASSERTION) license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Herk Edit Kit?",
        a: "No. This page summarizes the README of nateherkai/herk-edit-kit and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cinematic-video-prompt-skill": {
    title: "Cinematic Video Prompt Skill",
    shortDesc: "A skill and dictionary of 700+ cinematography terms (camera angles, movement, lighting, composition, colour, mood) with Vietnamese explanations and a prompt formula for Veo 3, Kling, Sora, Runway, Midjourney and Flux.",
    summary: "Includes real-world lessons on what AI video models commonly get wrong.",
    tldrAnswer: "Cinematic Video Prompt Skill (Rylaispirit/cinematic-video-prompt-skill) is an open-source GitHub repository with 237 stars (as of 2026-12-10) under the MIT license. A skill and dictionary of 700+ cinematography terms (camera angles, movement, lighting, composition, colour, mood) with Vietnamese explanations and a prompt formula for Veo 3, Kling, Sora, Runway, Midjourney and Flux.",
    languageLabel: "English / Vietnamese",
    adviceStudent: "Use the combo tables by video type to start quickly.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write more precise AI video prompts.",
      "Teach film language to media students.",
      "Storyboard ad videos."
    ],
    pros: [
      "Explanations in Vietnamese.",
      "Model-agnostic."
    ],
    limits: [
      "It is vocabulary and formulas; video quality still depends on the model.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Rylaispirit/cinematic-video-prompt-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cinematic Video Prompt Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cinematic Video Prompt Skill?",
        a: "No. This page summarizes the README of Rylaispirit/cinematic-video-prompt-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "imagegen-skills": {
    title: "imagegen-skills",
    shortDesc: "Four skills from the author of taste-skill: section-by-section landing page comps, consistent mobile app screens, brand boards (logo, palette, type) and a pipeline that generates design images then codes a matching site.",
    summary: "The first three only make images, for use with ChatGPT Images, Codex or any image-capable agent.",
    tldrAnswer: "imagegen-skills (Leonxlnx/imagegen-skills) is an open-source GitHub repository with 147 stars (as of 2026-12-10) under the MIT license. Four skills from the author of taste-skill: section-by-section landing page comps, consistent mobile app screens, brand boards (logo, palette, type) and a pipeline that generates design images then codes a matching site.",
    languageLabel: "English",
    adviceStudent: "Generate comps per section before asking for a full page.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Sketch interface ideas before coding.",
      "Make a brand board for a startup project.",
      "Teach interface design."
    ],
    pros: [
      "From the familiar taste-skill author.",
      "Image-to-code pipeline."
    ],
    limits: [
      "Needs an image-capable agent; comps do not replace detailed design.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Leonxlnx/imagegen-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does imagegen-skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested imagegen-skills?",
        a: "No. This page summarizes the README of Leonxlnx/imagegen-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "skills-for-architects": {
    title: "Skills for Architects (Arch Studio)",
    shortDesc: "A framework that helps an architecture studio build its AI practice: who approves what, skills grouped by practice area (due diligence, programming, specifications, FF&E), project memory and tools.",
    summary: "Output touching building codes or zoning is flagged for professional review.",
    tldrAnswer: "Skills for Architects (Arch Studio) (AlpacaLabsLLC/skills-for-architects) is an open-source GitHub repository with 475 stars (as of 2026-12-10) under the MIT license. A framework that helps an architecture studio build its AI practice: who approves what, skills grouped by practice area (due diligence, programming, specifications, FF&E), project memory and tools.",
    languageLabel: "English",
    adviceStudent: "Start by choosing the studio's AI policy.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Architecture studios adopt AI with controls.",
      "Draft specifications and FF&E schedules.",
      "Teach technology in architecture."
    ],
    pros: [
      "Includes AI governance.",
      "Flags content for expert review."
    ],
    limits: [
      "US codes and conventions; commercial services are offered alongside.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `AlpacaLabsLLC/skills-for-architects` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Skills for Architects (Arch Studio) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Skills for Architects (Arch Studio)?",
        a: "No. This page summarizes the README of AlpacaLabsLLC/skills-for-architects and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "hr-skills": {
    title: "HR Skills",
    shortDesc: "Tuan Duc Tran's HR skill library: recruiting, onboarding, performance, career development, compensation, learning, employee experience, workforce planning, HR analytics and AI in HR.",
    summary: "The repo holds 163 SKILL.md files, with human-written Markdown as the source of truth.",
    tldrAnswer: "HR Skills (tuanductran/hr-skills) is an open-source GitHub repository with 100 stars (as of 2026-12-10) under the MIT license. Tuan Duc Tran's HR skill library: recruiting, onboarding, performance, career development, compensation, learning, employee experience, workforce planning, HR analytics and AI in HR.",
    languageLabel: "English",
    adviceStudent: "Pick skills by task, such as writing a job description.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "HR teams standardise processes.",
      "Write job descriptions and interview questions.",
      "Teach human resource management."
    ],
    pros: [
      "Covers the full employee lifecycle.",
      "Human-written, validated content."
    ],
    limits: [
      "Follows international practice; check against Vietnam's Labour Code.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `tuanductran/hr-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does HR Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested HR Skills?",
        a: "No. This page summarizes the README of tuanductran/hr-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "interview-master-skill": {
    title: "Interview Master Toolkit",
    shortDesc: "Eight interview prep skills: mine project evidence from Word and Excel files, tell a clear project story, rehearse with your own answers, run mock interviews, review and compare offers.",
    summary: "A new prerelease adds resume diagnosis and editable Word export.",
    tldrAnswer: "Interview Master Toolkit (chen3tu/interview-master-skill) is an open-source GitHub repository with 85 stars (as of 2026-12-10) under the MIT license. Eight interview prep skills: mine project evidence from Word and Excel files, tell a clear project story, rehearse with your own answers, run mock interviews, review and compare offers.",
    languageLabel: "Chinese / English",
    adviceStudent: "Give it real project reports so it can find highlights.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students prepare for internship interviews.",
      "Write project stories with numbers.",
      "Compare two job offers."
    ],
    pros: [
      "Grounded in real evidence.",
      "Includes a review step."
    ],
    limits: [
      "Main docs are in Chinese; the resume part is a prerelease.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `chen3tu/interview-master-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Interview Master Toolkit use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Interview Master Toolkit?",
        a: "No. This page summarizes the README of chen3tu/interview-master-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "document-skills-appautomaton": {
    title: "Document Processing Skills",
    shortDesc: "Four document skills for Claude Code and Codex: Word (create, redline with real tracked changes, comments), PDF (text and table extraction, forms), Excel (analysis, formulas) and PowerPoint.",
    summary: "The docx skill checks that no edit slips past tracked changes.",
    tldrAnswer: "Document Processing Skills (appautomaton/document-SKILLs) is an open-source GitHub repository with 193 stars (as of 2026-12-10) under the MIT license. Four document skills for Claude Code and Codex: Word (create, redline with real tracked changes, comments), PDF (text and table extraction, forms), Excel (analysis, formulas) and PowerPoint.",
    languageLabel: "English / Chinese",
    adviceStudent: "Try the docx skill with tracked changes on a sample document.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit contracts and policies with tracked changes.",
      "Extract tables from PDF reports.",
      "Automate department office work."
    ],
    pros: [
      "Reliable tracked changes.",
      "Works in Claude Code and Codex."
    ],
    limits: [
      "Needs extra system tools listed in the README.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `appautomaton/document-SKILLs` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Document Processing Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Document Processing Skills?",
        a: "No. This page summarizes the README of appautomaton/document-SKILLs and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "linkedin-agent-skill": {
    title: "The LinkedIn Agent Skill",
    shortDesc: "Eleven skills that run a LinkedIn account: posts from 21 hook formulas, comments on others' posts, replies under yours, a profile score out of 100 with rewrites, and weekly planning.",
    summary: "Includes a humanizer that strips AI tells; no API key, and nothing is posted until you say yes.",
    tldrAnswer: "The LinkedIn Agent Skill (Jakeschincariol/linkedin-agent-skill) is an open-source GitHub repository with 4,359 stars (as of 2026-12-10) under the MIT license. Eleven skills that run a LinkedIn account: posts from 21 hook formulas, comments on others' posts, replies under yours, a profile score out of 100 with rewrites, and weekly planning.",
    languageLabel: "English",
    adviceStudent: "Fill in voice.md with three of your past posts first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Lecturers and experts build a personal brand.",
      "Students polish LinkedIn profiles before job hunting.",
      "Teach personal branding."
    ],
    pros: [
      "Never posts on its own.",
      "Personal voice file."
    ],
    limits: [
      "Several other repos copy this set; install from the original. English only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Jakeschincariol/linkedin-agent-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does The LinkedIn Agent Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested The LinkedIn Agent Skill?",
        a: "No. This page summarizes the README of Jakeschincariol/linkedin-agent-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "claude-tutors": {
    title: "claude-tutors",
    shortDesc: "Three tutoring skills for Claude: a general tutor, a math tutor (algebra to calculus, probability and linear algebra) and a programming tutor, switching between explaining and guided practice based on what the learner needs.",
    summary: "The author targets AI answers that feel clear but do not stick.",
    tldrAnswer: "claude-tutors (cdmorozov/claude-tutors) is an open-source GitHub repository with 167 stars (as of 2026-12-10) under the MIT license. Three tutoring skills for Claude: a general tutor, a math tutor (algebra to calculus, probability and linear algebra) and a programming tutor, switching between explaining and guided practice based on what the learner needs.",
    languageLabel: "English",
    adviceStudent: "Say whether you want an explanation or practice.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Students self-study economic maths and statistics.",
      "Guided programming practice.",
      "Lecturers recommend self-study tools."
    ],
    pros: [
      "Knows when to let learners work.",
      "Small and easy on Claude.ai."
    ],
    limits: [
      "English only; check answers against the textbook.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `cdmorozov/claude-tutors` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does claude-tutors use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested claude-tutors?",
        a: "No. This page summarizes the README of cdmorozov/claude-tutors and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "lecture-to-notes": {
    title: "lecture-to-notes",
    shortDesc: "A skill that turns a YouTube, Bilibili or X lecture video into compilable Chinese LaTeX PDF notes and a web article: reader-first structure, every figure footnoted with its source timestamp range and every number traceable to subtitles or slides.",
    summary: "Ships a sample course library, for example Stanford CS336.",
    tldrAnswer: "lecture-to-notes (ysyecust/lecture-to-notes) is an open-source GitHub repository with 329 stars (as of 2026-12-10) under the GPL-3.0 (LICENSE file; GitHub shows NOASSERTION) license. A skill that turns a YouTube, Bilibili or X lecture video into compilable Chinese LaTeX PDF notes and a web article: reader-first structure, every figure footnoted with its source timestamp range and every number traceable to subtitles or slides.",
    languageLabel: "Chinese / English",
    adviceStudent: "Try a short lecture with good subtitles first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Take notes on online course lectures.",
      "Build revision material from conference videos.",
      "Archive lectures with sources."
    ],
    pros: [
      "Every figure is traceable.",
      "Professional LaTeX output."
    ],
    limits: [
      "Output defaults to Chinese; GitHub shows NOASSERTION and the LICENSE file is GPL-3.0; respect video copyright.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `ysyecust/lecture-to-notes` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does lecture-to-notes use, and can it be used commercially?",
        a: "The repository uses GPL-3.0 (LICENSE file; GitHub shows NOASSERTION): free to use and modify; if you redistribute the original or a modified version it must stay under the GPL with source available."
      },
      {
        q: "Has VNEconomics tested lecture-to-notes?",
        a: "No. This page summarizes the README of ysyecust/lecture-to-notes and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "video-lens": {
    title: "video-lens",
    shortDesc: "Paste a YouTube link and the skill writes a summary, the takeaway, numbered key points and a timestamped outline, opening them in your browser with the video playing beside the text; click any line to jump there.",
    summary: "It asks before installing the Python packages it needs.",
    tldrAnswer: "video-lens (kar2phi/video-lens) is an open-source GitHub repository with 156 stars (as of 2026-12-10) under the MIT license. Paste a YouTube link and the skill writes a summary, the takeaway, numbered key points and a timestamped outline, opening them in your browser with the video playing beside the text; click any line to jump there.",
    languageLabel: "English",
    adviceStudent: "Use videos with proper subtitles for more accurate summaries.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Skim long lectures and webinars.",
      "Prepare a class discussion on a video.",
      "Keep timestamped video notes."
    ],
    pros: [
      "Read side by side with the video.",
      "Asks before installing packages."
    ],
    limits: [
      "Depends on the video's subtitles; videos without them give weaker results.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kar2phi/video-lens` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does video-lens use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested video-lens?",
        a: "No. This page summarizes the README of kar2phi/video-lens and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cangjie-skill": {
    title: "Cangjie Skill",
    shortDesc: "A skill that distils methodologies from books, long-form videos and podcasts into callable AI skills, so finishing a book leaves you with a workflow you can invoke.",
    summary: "A website lets you browse distilled skill packs with a beginner guide; the repo is among the most-starred skill projects (13,671 stars on 10/12/2026).",
    tldrAnswer: "Cangjie Skill (kangarooking/cangjie-skill) is an open-source GitHub repository with 13,671 stars (as of 2026-12-10) under the MIT license. A skill that distils methodologies from books, long-form videos and podcasts into callable AI skills, so finishing a book leaves you with a workflow you can invoke.",
    languageLabel: "Chinese / English / Japanese",
    adviceStudent: "Start with a book you know well so you can check the result.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Turn an economics textbook into an assistant that applies its frameworks.",
      "Keep the method from a management book.",
      "Teach students knowledge synthesis."
    ],
    pros: [
      "Many ready-made skill packs.",
      "Large community."
    ],
    limits: [
      "Quality depends on the source; respect book copyright.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `kangarooking/cangjie-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cangjie Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cangjie Skill?",
        a: "No. This page summarizes the README of kangarooking/cangjie-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "karpathy-llm-wiki": {
    title: "karpathy-llm-wiki",
    shortDesc: "A skill packaging Andrej Karpathy's LLM Wiki idea: the agent ingests sources into raw/, compiles durable knowledge pages into wiki/, answers questions with citations and lints the wiki for consistency.",
    summary: "Instead of re-searching raw documents for every question, knowledge accumulates.",
    tldrAnswer: "karpathy-llm-wiki (Astro-Han/karpathy-llm-wiki) is an open-source GitHub repository with 2,895 stars (as of 2026-12-10) under the MIT license. A skill packaging Andrej Karpathy's LLM Wiki idea: the agent ingests sources into raw/, compiles durable knowledge pages into wiki/, answers questions with citations and lints the wiki for consistency.",
    languageLabel: "English",
    adviceStudent: "Start with 5-10 core sources on one topic.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a knowledge base for a long research project.",
      "Compile course materials into a wiki.",
      "Keep a department's internal knowledge."
    ],
    pros: [
      "Accumulating, cited knowledge.",
      "Consistency checks."
    ],
    limits: [
      "Needs regular upkeep; large wikis cost many tokens to recompile.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Astro-Han/karpathy-llm-wiki` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does karpathy-llm-wiki use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested karpathy-llm-wiki?",
        a: "No. This page summarizes the README of Astro-Han/karpathy-llm-wiki and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "obsidian-visual-skills": {
    title: "Obsidian Visual Skills Pack",
    shortDesc: "Three skills that create visuals in Obsidian from text: Canvas, Excalidraw (hand-drawn style) and Mermaid diagrams (flowcharts, hierarchies, coloured card layouts).",
    summary: "The author marks it experimental; quality varies with model and input.",
    tldrAnswer: "Obsidian Visual Skills Pack (axtonliu/axton-obsidian-visual-skills) is an open-source GitHub repository with 3,698 stars (as of 2026-12-10) under the MIT license. Three skills that create visuals in Obsidian from text: Canvas, Excalidraw (hand-drawn style) and Mermaid diagrams (flowcharts, hierarchies, coloured card layouts).",
    languageLabel: "English / Chinese",
    adviceStudent: "Give clearly structured text for tidier diagrams.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Map lesson ideas in Obsidian.",
      "Illustrate processes in research notes.",
      "Summarise a book chapter as a Canvas."
    ],
    pros: [
      "Three common visual formats.",
      "Good fit for Obsidian users."
    ],
    limits: [
      "Experimental; last updated 06/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `axtonliu/axton-obsidian-visual-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Obsidian Visual Skills Pack use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Obsidian Visual Skills Pack?",
        a: "No. This page summarizes the README of axtonliu/axton-obsidian-visual-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "chubby-skills": {
    title: "Chubby Skills",
    shortDesc: "Fourteen skills plus a local command-line workflow: import documents, capture articles and video transcripts (Douyin, Bilibili, Xiaohongshu, WeChat, X, podcasts), index, search original text and export evidence briefs for agents.",
    summary: "Your library stays as ordinary Markdown files.",
    tldrAnswer: "Chubby Skills (chubbyguan/chubbyskills) is an open-source GitHub repository with 1,374 stars (as of 2026-12-10) under the MIT license. Fourteen skills plus a local command-line workflow: import documents, capture articles and video transcripts (Douyin, Bilibili, Xiaohongshu, WeChat, X, podcasts), index, search original text and export evidence briefs for agents.",
    languageLabel: "Chinese / English",
    adviceStudent: "Import your own documents before capturing from social platforms.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Collect research material from many platforms.",
      "Gather sources before writing.",
      "Build a library for content creators."
    ],
    pros: [
      "Keeps links to original sources.",
      "Plain Markdown, no lock-in."
    ],
    limits: [
      "Many supported platforms are Chinese; respect copyright and platform terms.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `chubbyguan/chubbyskills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Chubby Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Chubby Skills?",
        a: "No. This page summarizes the README of chubbyguan/chubbyskills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "paper2anything": {
    title: "paper2anything",
    shortDesc: "Five skills that turn an academic paper PDF into dissemination artifacts: PPTX slides, a conference poster (HTML and PNG), a one-page project homepage and more.",
    summary: "Triggered by natural phrases such as \"make slides from this paper\".",
    tldrAnswer: "paper2anything (QuZhan51496/paper2anything) is an open-source GitHub repository with 520 stars (as of 2026-12-10) under the Apache-2.0 license. Five skills that turn an academic paper PDF into dissemination artifacts: PPTX slides, a conference poster (HTML and PNG), a one-page project homepage and more.",
    languageLabel: "English / Chinese",
    adviceStudent: "Make the poster first, then reuse its content for slides.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make conference slides from a published paper.",
      "Make a poster for a scientific meeting.",
      "Build a project page for a research topic."
    ],
    pros: [
      "One source, many formats.",
      "Apache-2.0 license."
    ],
    limits: [
      "Check figures and numbers in the outputs; few stars (520) but recent.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `QuZhan51496/paper2anything` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does paper2anything use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested paper2anything?",
        a: "No. This page summarizes the README of QuZhan51496/paper2anything and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "presentation-skills-pamelafox": {
    title: "Presentation Skills by Pamela Fox",
    shortDesc: "Skills by Pamela Fox (Microsoft engineer and programming teacher) for presentations: convert PDF, PPTX and DOCX to Markdown with Microsoft's markitdown, create and update RevealJS decks, plus other tools for teachers and speakers.",
    summary: "Installs with npx skills or gh skill.",
    tldrAnswer: "Presentation Skills by Pamela Fox (pamelafox/presentation-skills) is an open-source GitHub repository with 131 stars (as of 2026-12-10) under the MIT license. Skills by Pamela Fox (Microsoft engineer and programming teacher) for presentations: convert PDF, PPTX and DOCX to Markdown with Microsoft's markitdown, create and update RevealJS decks, plus other tools for teachers and speakers.",
    languageLabel: "English",
    adviceStudent: "Convert old slides to Markdown first, then ask for new slides.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Convert old slides to Markdown for editing.",
      "Make RevealJS slides for lectures.",
      "Reuse presentation material."
    ],
    pros: [
      "Author with teaching experience.",
      "Uses Microsoft's open-source tooling."
    ],
    limits: [
      "Needs Python and markitdown for conversion.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `pamelafox/presentation-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Presentation Skills by Pamela Fox use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Presentation Skills by Pamela Fox?",
        a: "No. This page summarizes the README of pamelafox/presentation-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "video-podcast-maker": {
    title: "Video Podcast Maker",
    shortDesc: "A skill that builds explainer videos end to end: research the topic, write the script, voice it with Azure TTS, compose scenes in Remotion and render MP4.",
    summary: "It pauses for you to approve the script before rendering; the scripting rules are tuned for spoken Chinese.",
    tldrAnswer: "Video Podcast Maker (Agents365-ai/video-podcast-maker) is an open-source GitHub repository with 1,748 stars (as of 2026-12-10) under the MIT license. A skill that builds explainer videos end to end: research the topic, write the script, voice it with Azure TTS, compose scenes in Remotion and render MP4.",
    languageLabel: "Chinese / English",
    adviceStudent: "Review the script carefully at the pause; fixing it there is cheaper than re-rendering.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make concept explainer videos for a course.",
      "Turn an article into a short video.",
      "Produce a regular video podcast."
    ],
    pros: [
      "End-to-end with a review gate.",
      "Video as code, easy to revise."
    ],
    limits: [
      "Needs an Azure Speech key (usage-based cost), Node.js and Remotion; default scripting leans Chinese.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Agents365-ai/video-podcast-maker` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Video Podcast Maker use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Video Podcast Maker?",
        a: "No. This page summarizes the README of Agents365-ai/video-podcast-maker and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "youtube-motion-graphics": {
    title: "YouTube AI Motion Graphics",
    shortDesc: "Three skills for YouTube motion graphics: 74 animated HTML/GSAP board templates, synced to narration via Whisper transcripts, exported with Chrome and FFmpeg.",
    summary: "The README promotes the author's TEIN AI waitlist; the skills work on their own.",
    tldrAnswer: "YouTube AI Motion Graphics (sirioberati/YouTube-AI-Motion-Graphics) is an open-source GitHub repository with 291 stars (as of 2026-12-10) under the MIT license. Three skills for YouTube motion graphics: 74 animated HTML/GSAP board templates, synced to narration via Whisper transcripts, exported with Chrome and FFmpeg.",
    languageLabel: "English",
    adviceStudent: "Try a one-minute clip before a full episode.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Add animated visuals to lecture videos.",
      "Explain economic data on video.",
      "Create intros and text boards for a YouTube channel."
    ],
    pros: [
      "Large template library.",
      "Timed to the narration."
    ],
    limits: [
      "Needs Node.js, Chrome, FFmpeg and Whisper; first setup takes time.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `sirioberati/YouTube-AI-Motion-Graphics` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does YouTube AI Motion Graphics use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested YouTube AI Motion Graphics?",
        a: "No. This page summarizes the README of sirioberati/YouTube-AI-Motion-Graphics and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "scroll-craft": {
    title: "Scroll Craft",
    shortDesc: "A skill that guides the agent to build scroll-driven storytelling websites against a design standard, with tools to verify the result before handoff.",
    summary: "Suited to product pages, landing pages and project showcases.",
    tldrAnswer: "Scroll Craft (nateherkai/scroll-craft) is an open-source GitHub repository with 6,117 stars (as of 2026-12-10) under the MIT license. A skill that guides the agent to build scroll-driven storytelling websites against a design standard, with tools to verify the result before handoff.",
    languageLabel: "English",
    adviceStudent: "Prepare the copy and images for each scroll section first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a landing page for a course.",
      "Tell a research project's story on a page.",
      "Make a personal portfolio."
    ],
    pros: [
      "Clear design standard.",
      "Built-in self-checks."
    ],
    limits: [
      "Heavy effects can be slow on older phones; check accessibility yourself.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `nateherkai/scroll-craft` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Scroll Craft use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Scroll Craft?",
        a: "No. This page summarizes the README of nateherkai/scroll-craft and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "unslop-anything": {
    title: "Unslop Anything",
    shortDesc: "A skill that reviews an app or website UI, names what makes it look AI-generated (purple gradients, uniform rounded cards, emoji everywhere, generic copy) and fixes it to feel more distinctive.",
    summary: "Use it after a first vibe-coded version.",
    tldrAnswer: "Unslop Anything (erkamyaman/unslop-anything) is an open-source GitHub repository with 3,483 stars (as of 2026-12-10) under the MIT license. A skill that reviews an app or website UI, names what makes it look AI-generated (purple gradients, uniform rounded cards, emoji everywhere, generic copy) and fixes it to feel more distinctive.",
    languageLabel: "English",
    adviceStudent: "Tell it your brand identity so fixes go the right way.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Refresh a vibe-coded web UI.",
      "Review a landing page before launch.",
      "Teach students to spot templated design."
    ],
    pros: [
      "Concrete list of tells.",
      "Fixes the code directly."
    ],
    limits: [
      "Aesthetic judgement remains subjective.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `erkamyaman/unslop-anything` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Unslop Anything use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Unslop Anything?",
        a: "No. This page summarizes the README of erkamyaman/unslop-anything and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "color-expert": {
    title: "Color Expert",
    shortDesc: "A deep colour-knowledge skill: colour spaces (OKLCH, CIELAB), contrast, colour naming, harmony theory and building consistent palettes for design and data.",
    summary: "The author builds well-known open-source colour tools (Color Names, Poline).",
    tldrAnswer: "Color Expert (meodai/skill.color-expert) is an open-source GitHub repository with 693 stars (as of 2026-12-10) under the CC-BY-4.0 license. A deep colour-knowledge skill: colour spaces (OKLCH, CIELAB), contrast, colour naming, harmony theory and building consistent palettes for design and data.",
    languageLabel: "English",
    adviceStudent: "State the purpose (chart, web, print) for the right advice.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Choose palettes for research charts.",
      "Check website colour contrast.",
      "Build a brand colour system."
    ],
    pros: [
      "Deep, referenced knowledge.",
      "Works for design and data visualisation."
    ],
    limits: [
      "CC BY 4.0 license (free use with attribution); mostly knowledge, does not generate images.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `meodai/skill.color-expert` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Color Expert use, and can it be used commercially?",
        a: "The repository uses CC-BY-4.0: you may use, share, adapt and use it commercially, but must credit the author and link the license."
      },
      {
        q: "Has VNEconomics tested Color Expert?",
        a: "No. This page summarizes the README of meodai/skill.color-expert and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "mapstage": {
    title: "MapStage",
    shortDesc: "A skill that builds a MapLibre \"map stage\": camera moves, place markers, routes and troop movements for history, geography or regional economics videos.",
    summary: "Exports scenes to combine into video.",
    tldrAnswer: "MapStage (hopechen067/MapStage) is an open-source GitHub repository with 560 stars (as of 2026-12-10) under the MIT license. A skill that builds a MapLibre \"map stage\": camera moves, place markers, routes and troop movements for history, geography or regional economics videos.",
    languageLabel: "Chinese / English",
    adviceStudent: "List places and the order of events before asking it to build.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "History and geography lecture videos.",
      "Illustrate trade routes and supply chains.",
      "Tell the story of a regional economy."
    ],
    pros: [
      "Professional map effects.",
      "Open-source MapLibre."
    ],
    limits: [
      "Needs internet for map tiles; check historical data and borders.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `hopechen067/MapStage` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does MapStage use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested MapStage?",
        a: "No. This page summarizes the README of hopechen067/MapStage and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "design-skills-cuellarfr": {
    title: "Design Skills (UX)",
    shortDesc: "Ten UX skills: plan user research, synthesise interviews, critique designs, review accessibility, map customer journeys and more.",
    summary: "Fits small product teams without a UX specialist.",
    tldrAnswer: "Design Skills (UX) (cuellarfr/design-skills) is an open-source GitHub repository with 145 stars (as of 2026-12-10) under the MIT license. Ten UX skills: plan user research, synthesise interviews, critique designs, review accessibility, map customer journeys and more.",
    languageLabel: "English",
    adviceStudent: "Give real interview transcripts instead of general descriptions.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Teach a user-experience course.",
      "Synthesise customer interviews.",
      "Critique a design before building."
    ],
    pros: [
      "Covers the UX process.",
      "Short and easy to use."
    ],
    limits: [
      "Few stars (145); output depends on the research data you provide.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `cuellarfr/design-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Design Skills (UX) use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Design Skills (UX)?",
        a: "No. This page summarizes the README of cuellarfr/design-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "accessibility-agents": {
    title: "Accessibility Agents",
    shortDesc: "Agents and 113 SKILL.md files that help UIs meet WCAG 2.2 AA: contrast, keyboard, screen readers, forms and ARIA; a gate blocks UI edits until an accessibility review passes.",
    summary: "Maintained by an accessibility community.",
    tldrAnswer: "Accessibility Agents (Community-Access/accessibility-agents) is an open-source GitHub repository with 470 stars (as of 2026-12-10) under the MIT license. Agents and 113 SKILL.md files that help UIs meet WCAG 2.2 AA: contrast, keyboard, screen readers, forms and ARIA; a gate blocks UI edits until an accessibility review passes.",
    languageLabel: "English",
    adviceStudent: "Enable it on a new project first to get used to the gate.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a university website against WCAG.",
      "Teach inclusive design.",
      "Check a product before launch."
    ],
    pros: [
      "Broad WCAG 2.2 coverage.",
      "Catches issues while coding."
    ],
    limits: [
      "Automated review does not replace testing with disabled users; large set, pick what you need.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Community-Access/accessibility-agents` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Accessibility Agents use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Accessibility Agents?",
        a: "No. This page summarizes the README of Community-Access/accessibility-agents and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "tufte-charts": {
    title: "Tufte Claude Skill",
    shortDesc: "A skill applying Edward Tufte's visualisation principles: maximise data-ink, remove chartjunk, use small multiples, sparklines and direct labels instead of legends.",
    summary: "For matplotlib, Plotly, D3 or report charts.",
    tldrAnswer: "Tufte Claude Skill (aref-vc/tufte-claude-skill) is an open-source GitHub repository with 356 stars (as of 2026-12-10) under the MIT license. A skill applying Edward Tufte's visualisation principles: maximise data-ink, remove chartjunk, use small multiples, sparklines and direct labels instead of legends.",
    languageLabel: "English",
    adviceStudent: "Give the data and the main message so it can pick the chart form.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Charts for academic papers.",
      "Clean up charts in economic reports.",
      "Teach data visualisation principles."
    ],
    pros: [
      "Classic, clear principles.",
      "Clean, print-friendly charts."
    ],
    limits: [
      "Minimalist style does not suit every audience; last updated 06/2026.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `aref-vc/tufte-claude-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Tufte Claude Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Tufte Claude Skill?",
        a: "No. This page summarizes the README of aref-vc/tufte-claude-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "openmapstack-skills": {
    title: "OpenMapStack Skills",
    shortDesc: "Four GIS skills for spatial analysis: spatial SQL (PostGIS, DuckDB spatial), open map data processing and documented workflows others can reproduce.",
    summary: "Suits regional economics, planning and logistics research.",
    tldrAnswer: "OpenMapStack Skills (jaakla/openmapstack-skills) is an open-source GitHub repository with 83 stars (as of 2026-12-10) under the MIT license. Four GIS skills for spatial analysis: spatial SQL (PostGIS, DuckDB spatial), open map data processing and documented workflows others can reproduce.",
    languageLabel: "English",
    adviceStudent: "Start with a small dataset and a clear question.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Analyse firm distribution by region.",
      "Measure distance to public services.",
      "Teach spatial data analysis."
    ],
    pros: [
      "Focus on reproducibility.",
      "Open-source tools."
    ],
    limits: [
      "Few stars (83); needs basic GIS knowledge and PostGIS or DuckDB.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `jaakla/openmapstack-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does OpenMapStack Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested OpenMapStack Skills?",
        a: "No. This page summarizes the README of jaakla/openmapstack-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "mineru-skill": {
    title: "MinerU Skill",
    shortDesc: "A skill that calls the MinerU Agent API to convert PDF, Word, PowerPoint and images into Markdown while keeping tables, formulas and figures, so agents read long documents more accurately.",
    summary: "Works without a token; add MINERU_TOKEN for higher limits.",
    tldrAnswer: "MinerU Skill (Nebutra/MinerU-Skill) is an open-source GitHub repository with 140 stars (as of 2026-12-10) under the MIT license. A skill that calls the MinerU Agent API to convert PDF, Word, PowerPoint and images into Markdown while keeping tables, formulas and figures, so agents read long documents more accurately.",
    languageLabel: "English / Chinese",
    adviceStudent: "Test a few pages before sending a long document.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Convert paper PDFs to Markdown for summarising.",
      "Extract data tables from reports.",
      "Digitise scanned textbooks."
    ],
    pros: [
      "Good table and formula handling.",
      "Free at the basic level."
    ],
    limits: [
      "Files are sent to the MinerU service for processing, so avoid confidential documents; free quota is limited.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Nebutra/MinerU-Skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does MinerU Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested MinerU Skill?",
        a: "No. This page summarizes the README of Nebutra/MinerU-Skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "podcast-to-article": {
    title: "Podcast to Article",
    shortDesc: "A skill that turns podcast, interview or talk transcripts into structured long-form articles: picks key ideas, reorders the flow, keeps the speaker's voice and removes filler.",
    summary: "The author founded MarsWave (maker of the AI podcast app ListenHub).",
    tldrAnswer: "Podcast to Article (orange2ai/podcast-to-article) is an open-source GitHub repository with 199 stars (as of 2026-12-10) under the MIT license. A skill that turns podcast, interview or talk transcripts into structured long-form articles: picks key ideas, reorders the flow, keeps the speaker's voice and removes filler.",
    languageLabel: "Chinese",
    adviceStudent: "Give the full transcript with speaker names.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write up a faculty seminar.",
      "Turn an expert interview into an article.",
      "Repurpose podcast content for a blog."
    ],
    pros: [
      "Keeps the speaker's voice.",
      "Clear article structure."
    ],
    limits: [
      "Instructions are in Chinese; check direct quotes against the recording.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `orange2ai/podcast-to-article` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Podcast to Article use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Podcast to Article?",
        a: "No. This page summarizes the README of orange2ai/podcast-to-article and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "shuorenhua": {
    title: "Shuorenhua",
    shortDesc: "A skill that reviews Chinese text, flags the stock patterns common in AI writing (templated openings, lists of three, heavy connectors) and rewrites it to be more natural and concrete.",
    summary: "It edits wording only and adds no new facts.",
    tldrAnswer: "Shuorenhua (MrGeDiao/shuorenhua) is an open-source GitHub repository with 3,015 stars (as of 2026-12-10) under the MIT license. A skill that reviews Chinese text, flags the stock patterns common in AI writing (templated openings, lists of three, heavy connectors) and rewrites it to be more natural and concrete.",
    languageLabel: "Chinese",
    adviceStudent: "Describe the readers so the tone fits.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit Chinese business copy.",
      "Fix stiff Vietnamese-to-Chinese translations.",
      "Teach natural Chinese writing."
    ],
    pros: [
      "Concrete pattern list.",
      "Widely used (3,000+ stars)."
    ],
    limits: [
      "Chinese only; not meant to fool AI detectors.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `MrGeDiao/shuorenhua` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Shuorenhua use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Shuorenhua?",
        a: "No. This page summarizes the README of MrGeDiao/shuorenhua and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "ai-slop-detector": {
    title: "AI Slop Detector",
    shortDesc: "A skill that checks English text against 120 stock patterns in 9 categories (cliches, repetitive structures, empty claims and more) and suggests fixes.",
    summary: "The authors state it does not judge whether a human or AI wrote the text; it only points out weak writing.",
    tldrAnswer: "AI Slop Detector (FeedHive/ai-slop-detector) is an open-source GitHub repository with 121 stars (as of 2026-12-10) under the MIT license. A skill that checks English text against 120 stock patterns in 9 categories (cliches, repetitive structures, empty claims and more) and suggests fixes.",
    languageLabel: "English",
    adviceStudent: "Fix category by category, starting with the most frequent.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit LinkedIn posts and blogs.",
      "Review students' English essays.",
      "Improve marketing emails."
    ],
    pros: [
      "Clear pattern list.",
      "Does not label text as AI-written."
    ],
    limits: [
      "English only; few stars (121).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `FeedHive/ai-slop-detector` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does AI Slop Detector use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested AI Slop Detector?",
        a: "No. This page summarizes the README of FeedHive/ai-slop-detector and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "anti-vibe-writing": {
    title: "Anti-Vibe Writing",
    shortDesc: "A skill for writing and editing that avoids \"vibe writing\": ornate sentences without substance, unsupported claims and templated structure. Supports English and Chinese.",
    summary: "It puts content, argument and concrete examples ahead of style.",
    tldrAnswer: "Anti-Vibe Writing (weijt606/anti-vibe-writing) is an open-source GitHub repository with 139 stars (as of 2026-12-10) under the MIT license. A skill for writing and editing that avoids \"vibe writing\": ornate sentences without substance, unsupported claims and templated structure. Supports English and Chinese.",
    languageLabel: "English / Chinese",
    adviceStudent: "State your main argument before asking for edits.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit professional articles.",
      "Edit internal reports.",
      "Teach students argument-driven writing."
    ],
    pros: [
      "Two languages.",
      "Focus on substance."
    ],
    limits: [
      "Few stars (139), new.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `weijt606/anti-vibe-writing` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Anti-Vibe Writing use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Anti-Vibe Writing?",
        a: "No. This page summarizes the README of weijt606/anti-vibe-writing and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "natural-japanese": {
    title: "Natural Japanese",
    shortDesc: "A skill that edits AI-written Japanese to read like a native speaker: removes translationese and adjusts honorifics, rhythm and connectors.",
    summary: "Clear rule: it never adds new facts.",
    tldrAnswer: "Natural Japanese (coji/natural-japanese) is an open-source GitHub repository with 2,115 stars (as of 2026-12-10) under the MIT license. A skill that edits AI-written Japanese to read like a native speaker: removes translationese and adjusts honorifics, rhythm and connectors.",
    languageLabel: "Japanese",
    adviceStudent: "State the recipient and level of formality.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Edit emails to Japanese partners.",
      "Fix Vietnamese-to-Japanese translations.",
      "Learn natural Japanese writing."
    ],
    pros: [
      "Keeps the original content.",
      "Widely used (2,000+ stars)."
    ],
    limits: [
      "Japanese only; have a native speaker check honorifics in formal contexts.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `coji/natural-japanese` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Natural Japanese use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Natural Japanese?",
        a: "No. This page summarizes the README of coji/natural-japanese and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "iso-24495-plain-language": {
    title: "ISO 24495 Plain Language Skill",
    shortDesc: "A skill applying ISO 24495-1 plain language: identify readers, order information by their needs, short sentences, familiar words, then check against the standard's four principles.",
    summary: "Supports English and Traditional Chinese.",
    tldrAnswer: "ISO 24495 Plain Language Skill (danyuchn/iso-24495-skill) is an open-source GitHub repository with 168 stars (as of 2026-12-10) under the MIT license. A skill applying ISO 24495-1 plain language: identify readers, order information by their needs, short sentences, familiar words, then check against the standard's four principles.",
    languageLabel: "English / Traditional Chinese",
    adviceStudent: "State who will read it and what they must do afterwards.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Rewrite notices and regulations for students.",
      "Simplify contracts and terms.",
      "Teach clear administrative writing."
    ],
    pros: [
      "Based on an international standard.",
      "Includes a check step."
    ],
    limits: [
      "Does not replace legal review for binding documents; few stars (168).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `danyuchn/iso-24495-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does ISO 24495 Plain Language Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested ISO 24495 Plain Language Skill?",
        a: "No. This page summarizes the README of danyuchn/iso-24495-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "chinese-novelist": {
    title: "Chinese Novelist Skill",
    shortDesc: "A skill for writing Chinese novels of 10 to 50 chapters: world building, character profiles, chapter outlines, chapter-by-chapter writing and plot tracking for consistency.",
    summary: "One of the most-starred writing skills (6,000+).",
    tldrAnswer: "Chinese Novelist Skill (PenglongHuang/chinese-novelist-skill) is an open-source GitHub repository with 6,179 stars (as of 2026-12-10) under the MIT license. A skill for writing Chinese novels of 10 to 50 chapters: world building, character profiles, chapter outlines, chapter-by-chapter writing and plot tracking for consistency.",
    languageLabel: "Chinese",
    adviceStudent: "Approve the full outline before chapters are written.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write long serialised fiction.",
      "Teach plot construction.",
      "Draft film or comic scripts."
    ],
    pros: [
      "Long-form process with outlines.",
      "Tracks character consistency."
    ],
    limits: [
      "Chinese only; long works need many turns and tokens; the writer remains responsible for content.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `PenglongHuang/chinese-novelist-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Chinese Novelist Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Chinese Novelist Skill?",
        a: "No. This page summarizes the README of PenglongHuang/chinese-novelist-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "tw-formal-writing": {
    title: "TW Formal Writing",
    shortDesc: "A skill for Taiwan-standard official documents: letters, notices, proposals and minutes with correct format, honorifics and forms of address.",
    summary: "Same author as the Academic Research Skills already on the marketplace.",
    tldrAnswer: "TW Formal Writing (Imbad0202/tw-formal-writing) is an open-source GitHub repository with 211 stars (as of 2026-12-10) under the MIT license. A skill for Taiwan-standard official documents: letters, notices, proposals and minutes with correct format, honorifics and forms of address.",
    languageLabel: "Traditional Chinese",
    adviceStudent: "State the sender, recipient and document type.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Write letters to Taiwanese partners and universities.",
      "Teach Chinese administrative writing.",
      "Translate Vietnamese official documents into Traditional Chinese."
    ],
    pros: [
      "Correct format.",
      "Well-known author in the skills community."
    ],
    limits: [
      "Taiwan standard only, not mainland China; few stars (211).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Imbad0202/tw-formal-writing` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does TW Formal Writing use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested TW Formal Writing?",
        a: "No. This page summarizes the README of Imbad0202/tw-formal-writing and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "wechat-article-skills": {
    title: "WeChat Article Skills",
    shortDesc: "Nine skills for WeChat official-account articles: topic, outline, drafting, headline, cover image, layout and publishing prep. Every step pauses for your confirmation.",
    summary: "Fits teams doing China-market communications.",
    tldrAnswer: "WeChat Article Skills (aiworkskills/wechat-article-skills) is an open-source GitHub repository with 797 stars (as of 2026-12-10) under the Apache-2.0 license. Nine skills for WeChat official-account articles: topic, outline, drafting, headline, cover image, layout and publishing prep. Every step pauses for your confirmation.",
    languageLabel: "Chinese",
    adviceStudent: "Review the outline carefully; later steps follow it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Run a WeChat channel for a joint programme.",
      "Post admissions content for Chinese students.",
      "Teach content marketing on WeChat."
    ],
    pros: [
      "Approval gate at each step.",
      "Apache-2.0 license."
    ],
    limits: [
      "Chinese only and WeChat-specific; some steps need a WeChat official account.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `aiworkskills/wechat-article-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does WeChat Article Skills use, and can it be used commercially?",
        a: "The repository uses the Apache-2.0 license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested WeChat Article Skills?",
        a: "No. This page summarizes the README of aiworkskills/wechat-article-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "social-account-doctor": {
    title: "Social Account Doctor",
    shortDesc: "A skill that \"diagnoses\" Xiaohongshu and Douyin accounts: reads posts and engagement data, compares with peers, identifies weaknesses in positioning, topics, titles and covers, and proposes a fix plan.",
    summary: "The Douyin part uses your own login session.",
    tldrAnswer: "Social Account Doctor (JuneYaooo/social-account-doctor) is an open-source GitHub repository with 427 stars (as of 2026-12-10) under the MIT license. A skill that \"diagnoses\" Xiaohongshu and Douyin accounts: reads posts and engagement data, compares with peers, identifies weaknesses in positioning, topics, titles and covers, and proposes a fix plan.",
    languageLabel: "Chinese",
    adviceStudent: "Analyse your own account before looking at competitors.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Audit a company Douyin channel.",
      "Analyse competitors on Xiaohongshu.",
      "Channel analysis exercises for marketing students."
    ],
    pros: [
      "Specific, comparative advice.",
      "Covers two major platforms."
    ],
    limits: [
      "Uses your personal login, so respect platform terms; China market only.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `JuneYaooo/social-account-doctor` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Social Account Doctor use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Social Account Doctor?",
        a: "No. This page summarizes the README of JuneYaooo/social-account-doctor and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "video-publisher": {
    title: "Video Publisher Skill",
    shortDesc: "A skill that prepares one video for several platforms (Douyin, Bilibili, Xiaohongshu, YouTube and others): platform-specific titles, descriptions and tags, with drafts filled in.",
    summary: "It stops before the final publish button so you check and click it yourself.",
    tldrAnswer: "Video Publisher Skill (oil-oil/video-publisher-skill) is an open-source GitHub repository with 342 stars (as of 2026-12-10) under the MIT license. A skill that prepares one video for several platforms (Douyin, Bilibili, Xiaohongshu, YouTube and others): platform-specific titles, descriptions and tags, with drafts filled in.",
    languageLabel: "Chinese / English",
    adviceStudent: "Try one platform first.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Post lecture videos to several channels.",
      "Distribute university event videos.",
      "Save time for content creators."
    ],
    pros: [
      "Never publishes without approval.",
      "Writes per platform."
    ],
    limits: [
      "Drives a browser with your accounts; platform UI changes can break it.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `oil-oil/video-publisher-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Video Publisher Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Video Publisher Skill?",
        a: "No. This page summarizes the README of oil-oil/video-publisher-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "xhs-carousel": {
    title: "Ian XHS Carousel",
    shortDesc: "A skill that makes 3:4 carousels for Xiaohongshu (also usable on Instagram and Facebook): a per-slide storyboard for approval, then images rendered from 20 templates.",
    summary: "Suits multi-image knowledge-sharing posts.",
    tldrAnswer: "Ian XHS Carousel (helloianneo/ian-xhs-carousel) is an open-source GitHub repository with 370 stars (as of 2026-12-10) under the MIT license. A skill that makes 3:4 carousels for Xiaohongshu (also usable on Instagram and Facebook): a per-slide storyboard for approval, then images rendered from 20 templates.",
    languageLabel: "Chinese",
    adviceStudent: "Keep each slide short, one idea per slide.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Make knowledge carousels for a fan page.",
      "Summarise a research paper as a carousel.",
      "Create admissions content as images."
    ],
    pros: [
      "Storyboard approval step.",
      "20 ready templates."
    ],
    limits: [
      "Default typography leans Chinese; check Vietnamese fonts; few stars (370).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `helloianneo/ian-xhs-carousel` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Ian XHS Carousel use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Ian XHS Carousel?",
        a: "No. This page summarizes the README of helloianneo/ian-xhs-carousel and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "brand-building-skills": {
    title: "Brand Building Skills",
    shortDesc: "Twenty-nine brand-building skills: customer research, positioning, messaging architecture, brand voice, brand story, naming, identity guidelines and launch planning.",
    summary: "Ordered from strategy to execution.",
    tldrAnswer: "Brand Building Skills (arnabbagxd/Brand-building-skills) is an open-source GitHub repository with 972 stars (as of 2026-12-10) under the MIT license. Twenty-nine brand-building skills: customer research, positioning, messaging architecture, brand voice, brand story, naming, identity guidelines and launch planning.",
    languageLabel: "English",
    adviceStudent: "Do positioning first; later skills reuse it.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Build a brand for a student startup.",
      "Reposition a degree programme.",
      "Teach brand management."
    ],
    pros: [
      "Covers the whole process.",
      "Clear sequence."
    ],
    limits: [
      "Output depends on the real market data you provide.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `arnabbagxd/Brand-building-skills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Brand Building Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Brand Building Skills?",
        a: "No. This page summarizes the README of arnabbagxd/Brand-building-skills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "vibe-aso": {
    title: "Vibe ASO",
    shortDesc: "An App Store optimisation (ASO) skill: keyword research, title, subtitle, description, hidden keywords and localisation for up to 50 locales.",
    summary: "For iOS app makers.",
    tldrAnswer: "Vibe ASO (Kronop/vibe-aso) is an open-source GitHub repository with 495 stars (as of 2026-12-10) under the MIT license. An App Store optimisation (ASO) skill: keyword research, title, subtitle, description, hidden keywords and localisation for up to 50 locales.",
    languageLabel: "English",
    adviceStudent: "Start with your main market, then localise.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Optimise a university learning app's page.",
      "Localise an app for new markets.",
      "Teach mobile app marketing."
    ],
    pros: [
      "Covers many markets.",
      "Respects App Store character limits."
    ],
    limits: [
      "iOS only; keyword figures are estimates, verify with dedicated ASO tools.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `Kronop/vibe-aso` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Vibe ASO use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Vibe ASO?",
        a: "No. This page summarizes the README of Kronop/vibe-aso and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "email-campaigns": {
    title: "Email Campaigns for Claude",
    shortDesc: "A skill for email campaigns: segment recipients, write sequences, build HTML templates and send through Resend.",
    summary: "Fits small teams sending newsletters and nurture emails.",
    tldrAnswer: "Email Campaigns for Claude (irinabuht12-oss/email-campaigns-claude) is an open-source GitHub repository with 165 stars (as of 2026-12-10) under the MIT license. A skill for email campaigns: segment recipients, write sequences, build HTML templates and send through Resend.",
    languageLabel: "English",
    adviceStudent: "Send a test to yourself before the whole list.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Send an alumni newsletter.",
      "Welcome sequence for new learners.",
      "Teach hands-on email marketing."
    ],
    pros: [
      "Writing to sending in one place.",
      "HTML templates."
    ],
    limits: [
      "Needs a Resend account, API key and verified domain; recipients must have opted in; few stars (165).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `irinabuht12-oss/email-campaigns-claude` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Email Campaigns for Claude use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Email Campaigns for Claude?",
        a: "No. This page summarizes the README of irinabuht12-oss/email-campaigns-claude and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "cold-outbound-skills": {
    title: "Cold Outbound Skills",
    shortDesc: "About 31 skills for outbound B2B sales: ideal customer profile, list building and enrichment, cold email copy, personalisation, follow-ups and reply-rate optimisation, drawn from the author's 1,000+ campaigns.",
    summary: "Connects to tools such as Clay and Smartlead.",
    tldrAnswer: "Cold Outbound Skills (growthenginenowoslawski/coldoutboundskills) is an open-source GitHub repository with 877 stars (as of 2026-12-10) under the MIT license. About 31 skills for outbound B2B sales: ideal customer profile, list building and enrichment, cold email copy, personalisation, follow-ups and reply-rate optimisation, drawn from the author's 1,000+ campaigns.",
    languageLabel: "English",
    adviceStudent: "Define the ideal customer profile carefully before building lists.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Find corporate clients for training services.",
      "Teach practical B2B sales.",
      "Build an outbound process for a startup."
    ],
    pros: [
      "Real-world experience.",
      "Covers the full process."
    ],
    limits: [
      "Needs API keys for paid services (Clay, Smartlead and others); comply with anti-spam and personal data laws (such as Vietnam's Decree 13/2023).",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `growthenginenowoslawski/coldoutboundskills` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Cold Outbound Skills use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Cold Outbound Skills?",
        a: "No. This page summarizes the README of growthenginenowoslawski/coldoutboundskills and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "coinmarketcap-agent-skills": {
    title: "CoinMarketCap Skills for AI Agents",
    shortDesc: "Eight official CoinMarketCap skills for agents to query crypto market data: prices, market cap, volume, rankings, project info and market metrics.",
    summary: "Read-only data; it does not trade.",
    tldrAnswer: "CoinMarketCap Skills for AI Agents (OpenCMC/skills-for-ai-agents-by-CoinMarketCap) is an open-source GitHub repository with 79 stars (as of 2026-12-10) under the MIT license. Eight official CoinMarketCap skills for agents to query crypto market data: prices, market cap, volume, rankings, project info and market metrics.",
    languageLabel: "English",
    adviceStudent: "Use the free API tier for class assignments.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Collect data for crypto market research.",
      "Teach digital asset economics.",
      "Track market metrics for reports."
    ],
    pros: [
      "Official data source.",
      "Read-only, no trading."
    ],
    limits: [
      "Needs a CoinMarketCap API key (limited free tier) or pay-per-request via x402 (0.01 USDC per request); few stars (79). Not investment advice.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `OpenCMC/skills-for-ai-agents-by-CoinMarketCap` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does CoinMarketCap Skills for AI Agents use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested CoinMarketCap Skills for AI Agents?",
        a: "No. This page summarizes the README of OpenCMC/skills-for-ai-agents-by-CoinMarketCap and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
  "patent-disclosure": {
    title: "Patent Disclosure Skill",
    shortDesc: "Twelve skills for drafting patent technical disclosures and preparing filings to China's CNIPA: idea mining, prior-art search, claim drafting, figures and error checks.",
    summary: "One of the most-starred skills this round (14,000+).",
    tldrAnswer: "Patent Disclosure Skill (handsomestWei/patent-disclosure-skill) is an open-source GitHub repository with 14,191 stars (as of 2026-12-10) under the MIT license. Twelve skills for drafting patent technical disclosures and preparing filings to China's CNIPA: idea mining, prior-art search, claim drafting, figures and error checks.",
    languageLabel: "Chinese",
    adviceStudent: "Use it for a draft, then have a lawyer review.",
    benefitNote: "Unlock with 10 VNE Points to get the original GitHub repository link and a sample prompt.",
    useCases: [
      "Prepare a disclosure from a research project.",
      "Teach intellectual property to engineering students.",
      "Check a filing before sending it to a lawyer."
    ],
    pros: [
      "Detailed CNIPA-standard process.",
      "Includes prior-art search."
    ],
    limits: [
      "Follows Chinese law and does not replace an IP attorney; filing in Vietnam requires checking the Vietnamese IP Office's rules.",
      "VNEconomics has not installed or tested this skill; the description summarizes the author README."
    ],
    steps: [
      "Unlock with 10 VNE Points to see the official GitHub link.",
      "Read the README of `handsomestWei/patent-disclosure-skill` to choose the install method for your agent.",
      "Place the skill folder (with its SKILL.md) in your agent skills directory, such as `.claude/skills/`, or follow the author instructions.",
      "Try it on a small task before using it for real work."
    ],
    faqs: [
      {
        q: "What license does Patent Disclosure Skill use, and can it be used commercially?",
        a: "The repository uses the MIT license, which allows use, modification and commercial use as long as the copyright and license notice are kept."
      },
      {
        q: "Has VNEconomics tested Patent Disclosure Skill?",
        a: "No. This page summarizes the README of handsomestWei/patent-disclosure-skill and GitHub data from 2026-12-10. Read the original README before installing."
      }
    ]
  },
};
