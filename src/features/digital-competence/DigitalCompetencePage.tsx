import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Info,
  Layers,
  Loader2,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI, getUserAIConfig } from '../ai/userAIService.ts';
import { docToPrompt } from '../sim/report/ReportPanel.tsx';
import type { ReportLang } from '../sim/report/reportTypes.ts';
import {
  CIRCULAR_02_2025_DOC_URL,
  COMPETENCE_DOMAINS,
  DIGITAL_COMPETENCE_FAQS,
  DIGITAL_COMPETENCE_PATH,
  LEARNER_PROFILES,
  PROFICIENCY_LEVELS,
  PROFICIENCY_TIERS,
  SUB_COMPETENCIES,
  type AssessmentMode,
  type CompetenceDomainId,
  type L3,
  type LearnerProfileId,
  type ProficiencyLevelNumber,
  type ProficiencyTierId,
} from './digitalCompetenceFramework.ts';
import {
  buildAssessmentQuestions,
  evaluateDigitalCompetence,
} from './digitalCompetenceEngine.ts';
import {
  buildDigitalCompetenceReportDoc,
  buildDomainRadarSvg,
} from './digitalCompetenceReport.ts';

type Stage = 'setup' | 'assess' | 'result';

const AUTONOMY_CHOICES: Array<{
  level: ProficiencyLevelNumber;
  tier: ProficiencyTierId;
  badge: L3;
  short: L3;
}> = [
  {
    level: 1,
    tier: 'foundation',
    badge: { vi: 'Bậc 1 • Cơ bản', en: 'Lv 1 • Foundation', zh: '第1级 • 基础' },
    short: { vi: 'Thao tác đơn giản khi có người hướng dẫn trực tiếp', en: 'Simple tasks with direct step-by-step guidance', zh: '在直接指导下完成简单基础操作' },
  },
  {
    level: 2,
    tier: 'foundation',
    badge: { vi: 'Bậc 2 • Cơ bản', en: 'Lv 2 • Foundation', zh: '第2级 • 基础' },
    short: { vi: 'Tự làm bước đơn giản, hỏi thêm khi gặp vướng mắc', en: 'Basic steps solo, asking for help when stuck', zh: '简单步骤可初步自理，遇阻时寻求帮助' },
  },
  {
    level: 3,
    tier: 'intermediate',
    badge: { vi: 'Bậc 3 • Trung cấp', en: 'Lv 3 • Intermediate', zh: '第3级 • 中级' },
    short: { vi: 'Tự chủ giải quyết trọn vẹn các việc quen thuộc, rõ ràng', en: 'Independently complete routine, well-defined tasks', zh: '独立按标准流程完成常规清晰任务' },
  },
  {
    level: 4,
    tier: 'intermediate',
    badge: { vi: 'Bậc 4 • Trung cấp', en: 'Lv 4 • Intermediate', zh: '第4级 • 中级' },
    short: { vi: 'Độc lập chọn công cụ xử lý việc mới theo nhu cầu riêng', en: 'Independently select tools for non-routine personal needs', zh: '按自身需求独立选工具解决非常规任务' },
  },
  {
    level: 5,
    tier: 'advanced',
    badge: { vi: 'Bậc 5 • Nâng cao', en: 'Lv 5 • Advanced', zh: '第5级 • 高级' },
    short: { vi: 'Vận dụng linh hoạt nhiều công cụ và chỉ dẫn được người khác', en: 'Flexibly combine tools and guide peers effectively', zh: '灵活运用多种工具并能有效指导他人' },
  },
  {
    level: 6,
    tier: 'advanced',
    badge: { vi: 'Bậc 6 • Nâng cao', en: 'Lv 6 • Advanced', zh: '第6级 • 高级' },
    short: { vi: 'Đánh giá, tối ưu giải pháp phù hợp trong bối cảnh phức tạp', en: 'Evaluate and adapt optimal workflows in complex settings', zh: '在复杂情境下评估并定制最合适的方案' },
  },
  {
    level: 7,
    tier: 'specialized',
    badge: { vi: 'Bậc 7 • Chuyên sâu', en: 'Lv 7 • Specialized', zh: '第7级 • 专精' },
    short: { vi: 'Thiết kế quy trình giải quyết bài toán phức tạp cho tập thể', en: 'Design structured solutions for complex team challenges', zh: '针对复杂挑战设计专业流程并赋能团队' },
  },
  {
    level: 8,
    tier: 'specialized',
    badge: { vi: 'Bậc 8 • Chuyên sâu', en: 'Lv 8 • Specialized', zh: '第8级 • 专精' },
    short: { vi: 'Giải quyết bài toán đa yếu tố và đề xuất chuẩn/phương pháp mới', en: 'Solve multi-factor problems and pioneer new standards', zh: '攻克多因素交互难题并提出领域新标准' },
  },
];

const WEIGHT_TO_TIER_ID: Record<1 | 2 | 3 | 4, ProficiencyTierId> = {
  1: 'foundation',
  2: 'intermediate',
  3: 'advanced',
  4: 'specialized',
};

export const DigitalCompetencePage: React.FC = () => {
  const { lang } = useTranslation();
  const pick = (o: L3) => o[lang];

  // Toàn bộ trạng thái chỉ nằm trong bộ nhớ RAM của thẻ trình duyệt đang mở — tuyệt đối không ghi ra bộ nhớ trình duyệt hay máy chủ
  const [stage, setStage] = useState<Stage>('setup');
  const [profileId, setProfileId] = useState<LearnerProfileId>('undergrad');
  const [mode, setMode] = useState<AssessmentMode>('quick');
  const [sessionSeed, setSessionSeed] = useState<number>(() => Math.floor(Math.random() * 1_000_000_000) + 1);
  const [activeDomainIdx, setActiveDomainIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [autonomyRatings, setAutonomyRatings] = useState<Record<string, ProficiencyLevelNumber>>({});
  const [validationMsg, setValidationMsg] = useState<string>('');
  const [assessedAtIso, setAssessedAtIso] = useState<string | null>(null);
  const [detailDomainFilter, setDetailDomainFilter] = useState<'ALL' | CompetenceDomainId>('ALL');
  const [showAnswerReview, setShowAnswerReview] = useState<boolean>(false);

  // Thông tin cá nhân tùy chọn chỉ để chèn vào tiêu đề file tải về máy
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [personalGoal, setPersonalGoal] = useState('');
  const [aiAdvice, setAiAdvice] = useState<{ text: string; model: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [exportBusy, setExportBusy] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  const questions = useMemo(() => buildAssessmentQuestions(mode, sessionSeed), [mode, sessionSeed]);

  const evaluation = useMemo(() => {
    if (!assessedAtIso) return null;
    return evaluateDigitalCompetence({
      mode,
      profileId,
      questions,
      answers,
      autonomyRatings,
      nowIso: assessedAtIso,
    });
  }, [assessedAtIso, mode, profileId, questions, answers, autonomyRatings]);

  const seoTitle = tx({
    vi: 'Đánh giá Năng lực số Cá nhân & Lộ trình Nâng cao (Chuẩn Thông tư 02/2025/TT-BGDĐT) | Học viện VNEconomics',
    en: 'Digital Competence Self-Assessment & Upskilling Roadmap (Circular 02/2025/TT-BGDDT) | VNEconomics Academy',
    zh: '个人数字能力自评与进阶路线图（依据第 02/2025/TT-BGDDT 号通告）| VNEconomics 学院',
  });
  const seoDesc = tx({
    vi: 'Công cụ tự chẩn đoán năng lực số miễn phí (không tính đúng/sai) theo 6 miền, 24 năng lực thành phần và 8 bậc của Thông tư 02/2025/TT-BGDĐT. Xuất ngay báo cáo chi tiết và lộ trình 30-60-90 ngày (PDF, Word, Excel, HTML), không lưu dữ liệu trên website.',
    en: 'Free non-judgmental digital competence diagnostic across all 6 domains, 24 sub-competencies and 8 levels of Circular 02/2025/TT-BGDDT. Download your detailed report and 30-60-90 day roadmap (PDF, Word, Excel, HTML) locally with zero server storage.',
    zh: '依据第 02/2025/TT-BGDDT 号通告（6大能力域、24项子能力、8个等级）打造的数字能力免费自评诊断工具（无对错评判）。支持在浏览器本地导出详细报告与 30-60-90 天学习路线图（PDF、Word、Excel、HTML），网站不保存任何个人数据。',
  });

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': ['WebPage', 'LearningResource'],
        name: seoTitle,
        description: seoDesc,
        url: `https://vneconomics.com${DIGITAL_COMPETENCE_PATH}`,
        learningResourceType: 'Assessment',
        isAccessibleForFree: true,
        educationalLevel: 'Foundation to Highly Specialized (Levels 1-8)',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: DIGITAL_COMPETENCE_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q[lang],
          acceptedAnswer: { '@type': 'Answer', text: f.a[lang] },
        })),
      },
    ],
    [seoTitle, seoDesc, lang],
  );

  useSEO({
    title: seoTitle,
    description: seoDesc,
    canonicalPath: DIGITAL_COMPETENCE_PATH,
    jsonLd,
  });

  const totalRequiredSteps = mode === 'deep' ? questions.length + SUB_COMPETENCIES.length : questions.length;
  const completedSteps = useMemo(() => {
    const qDone = questions.filter((q) => typeof answers[q.id] === 'number').length;
    const aDone =
      mode === 'deep'
        ? SUB_COMPETENCIES.filter((s) => typeof autonomyRatings[s.code] === 'number').length
        : 0;
    return qDone + aDone;
  }, [questions, answers, autonomyRatings, mode]);

  const remainingSteps = Math.max(0, totalRequiredSteps - completedSteps);
  const progressPct = Math.round((completedSteps / Math.max(1, totalRequiredSteps)) * 100);

  const domainProgress = useMemo(() => {
    return COMPETENCE_DOMAINS.map((dom) => {
      const domQs = questions.filter((q) => q.domainId === dom.id);
      const domSubs = SUB_COMPETENCIES.filter((s) => s.domainId === dom.id);
      const total = mode === 'deep' ? domQs.length + domSubs.length : domQs.length;
      const doneQ = domQs.filter((q) => typeof answers[q.id] === 'number').length;
      const doneA =
        mode === 'deep' ? domSubs.filter((s) => typeof autonomyRatings[s.code] === 'number').length : 0;
      return { domainId: dom.id, done: doneQ + doneA, total };
    });
  }, [questions, answers, autonomyRatings, mode]);

  const findFirstMissingTarget = (): {
    domainIdx: number;
    elementId: string;
    message: string;
  } | null => {
    for (let dIdx = 0; dIdx < COMPETENCE_DOMAINS.length; dIdx++) {
      const dom = COMPETENCE_DOMAINS[dIdx];
      const domSubs = SUB_COMPETENCIES.filter((s) => s.domainId === dom.id);
      for (const sub of domSubs) {
        const subQs = questions.filter((q) => q.competencyCode === sub.code);
        for (const q of subQs) {
          if (typeof answers[q.id] !== 'number') {
            return {
              domainIdx: dIdx,
              elementId: `card-${q.id}`,
              message: tx({
                vi: `Còn ${remainingSteps} mục chưa chọn — đang chuyển tới Năng lực ${sub.code} (${dom.shortName.vi}).`,
                en: `${remainingSteps} item(s) remaining — scrolled to Competency ${sub.code} (${dom.shortName.en}).`,
                zh: `还有 ${remainingSteps} 项未选择 — 已定位至子能力 ${sub.code}（${dom.shortName.zh}）。`,
              }),
            };
          }
        }
        if (mode === 'deep' && typeof autonomyRatings[sub.code] !== 'number') {
          return {
            domainIdx: dIdx,
            elementId: `autonomy-${sub.code}`,
            message: tx({
              vi: `Vui lòng chọn thêm Mức độ tự chủ hiện tại ở Năng lực ${sub.code} (${dom.shortName.vi}).`,
              en: `Please select your current Autonomy Level for Competency ${sub.code} (${dom.shortName.en}).`,
              zh: `请为子能力 ${sub.code}（${dom.shortName.zh}）选择当前实际自主熟练度级别。`,
            }),
          };
        }
      }
    }
    return null;
  };

  const handleJumpToNextUnanswered = () => {
    const target = findFirstMissingTarget();
    if (!target) return;
    setActiveDomainIdx(target.domainIdx);
    setValidationMsg('');
    setTimeout(() => {
      document.getElementById(target.elementId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleStartFreshAssessment = () => {
    setSessionSeed(Math.floor(Math.random() * 1_000_000_000) + 1);
    setAnswers({});
    setAutonomyRatings({});
    setActiveDomainIdx(0);
    setValidationMsg('');
    setAssessedAtIso(null);
    setAiAdvice(null);
    setExportNotice(null);
    setShowAnswerReview(false);
    setStage('assess');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeAssessment = () => {
    setValidationMsg('');
    setStage('assess');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWipeSession = () => {
    setAnswers({});
    setAutonomyRatings({});
    setAssessedAtIso(null);
    setFullName('');
    setOrganization('');
    setPersonalGoal('');
    setAiAdvice(null);
    setExportNotice(null);
    setValidationMsg('');
    setActiveDomainIdx(0);
    setShowAnswerReview(false);
    setSessionSeed(Math.floor(Math.random() * 1_000_000_000) + 1);
    setStage('setup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitAssessment = () => {
    const missing = findFirstMissingTarget();
    if (missing) {
      setActiveDomainIdx(missing.domainIdx);
      setValidationMsg(missing.message);
      setTimeout(() => {
        document.getElementById(missing.elementId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return;
    }

    setValidationMsg('');
    setAssessedAtIso(new Date().toISOString());
    setAiAdvice(null);
    setExportNotice(null);
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownload = async (format: 'pdf' | 'docx' | 'xlsx' | 'html') => {
    if (!evaluation) return;
    setExportBusy(format);
    setExportNotice(null);
    try {
      const exporter = await import('../sim/report/reportExport.ts');
      const doc = buildDigitalCompetenceReportDoc(
        evaluation,
        { fullName, organization, personalGoal, aiAdvice },
        lang as ReportLang,
      );
      const dateTag = new Date().toLocaleDateString('en-CA');
      const fileBase =
        lang === 'vi'
          ? `bao-cao-nang-luc-so-vneconomics-${dateTag}`
          : lang === 'zh'
            ? `vneconomics-digital-competence-zh-${dateTag}`
            : `vneconomics-digital-competence-${dateTag}`;

      if (format === 'pdf') {
        exporter.printPdf(doc, fileBase);
        setExportNotice({
          ok: true,
          msg: tx({
            vi: 'Đã mở hộp thoại In báo cáo — hãy chọn "Lưu dưới dạng PDF" (Save as PDF) để tải tệp PDF về máy.',
            en: 'Print dialog opened — choose "Save as PDF" to save the formatted PDF report to your device.',
            zh: '已打开打印预览窗口 — 请选择“另存为 PDF”将报告保存到您的设备。',
          }),
        });
      } else if (format === 'docx') {
        await exporter.saveDocx(doc, fileBase);
        setExportNotice({
          ok: true,
          msg: tx({
            vi: `Đã tạo và tải tệp ${fileBase}.docx về máy của bạn (không lưu bản sao trên website).`,
            en: `Saved ${fileBase}.docx to your device (no copy stored on the website).`,
            zh: `已将 ${fileBase}.docx 下载到您的设备（网站未留存任何副本）。`,
          }),
        });
      } else if (format === 'xlsx') {
        exporter.saveXlsx(doc, fileBase);
        setExportNotice({
          ok: true,
          msg: tx({
            vi: `Đã tạo và tải bảng tính ${fileBase}.xlsx (5 trang tính chi tiết & lộ trình) về máy của bạn.`,
            en: `Saved ${fileBase}.xlsx (5 detailed sheets & roadmap tracker) to your device.`,
            zh: `已将 ${fileBase}.xlsx（含 5 个详细工作表与行动跟踪清单）下载到您的设备。`,
          }),
        });
      } else {
        exporter.saveHtml(doc, fileBase);
        setExportNotice({
          ok: true,
          msg: tx({
            vi: `Đã tải tệp báo cáo độc lập ${fileBase}.html về máy của bạn.`,
            en: `Saved standalone report ${fileBase}.html to your device.`,
            zh: `已将独立网页版报告 ${fileBase}.html 下载到您的设备。`,
          }),
        });
      }
    } catch {
      setExportNotice({
        ok: false,
        msg: tx({
          vi: 'Trình duyệt không thể khởi tạo tệp lúc này. Vui lòng thử định dạng khác hoặc dùng Chrome/Edge/Safari mới nhất.',
          en: 'Could not generate the file in this browser. Please try another format or use an updated Chrome, Edge or Safari.',
          zh: '当前浏览器无法生成文件，请尝试其他格式或使用最新版 Chrome、Edge 或 Safari。',
        }),
      });
    } finally {
      setExportBusy('');
    }
  };

  const handleAskPersonalAi = async () => {
    if (!evaluation) return;
    setAiBusy(true);
    setExportNotice(null);
    try {
      // Tuyệt đối không gửi họ tên hay đơn vị cá nhân sang nhà cung cấp AI
      const anonymizedDoc = buildDigitalCompetenceReportDoc(
        evaluation,
        { fullName: '', organization: '', personalGoal, aiAdvice: null },
        lang as ReportLang,
      );
      const replyLanguage = tx({ vi: 'tiếng Việt', en: 'English', zh: '简体中文' });
      const text = await callUserAI({
        maxTokens: 1400,
        prompt: `You are an academic mentor on Digital Competence under Vietnam MOET Circular 02/2025/TT-BGDDT. Reply in ${replyLanguage}, plain text with 4 clear numbered paragraphs (no markdown symbols like ** or #), under 320 words.
Based strictly on this learner's diagnostic metrics:
${docToPrompt(anonymizedDoc, 5500)}

Provide:
1) Diagnosis of the balance/imbalance across the 6 domains.
2) Concrete habit change for the #1 highest-priority gap competency.
3) Advice on combining AI productivity with data safety & academic/professional integrity.
4) A motivating 90-day capstone project idea suited to their learner profile.`,
      });
      setAiAdvice({ text, model: getUserAIConfig().model });
    } catch (err) {
      setExportNotice({
        ok: false,
        msg:
          err instanceof Error
            ? err.message
            : tx({
                vi: 'Vui lòng cấu hình khóa API cá nhân tại Trợ lý AI (/ai-lab/) nếu muốn thêm nhận xét AI.',
                en: 'Configure your personal API key in AI Lab (/ai-lab/) to generate optional AI commentary.',
                zh: '如需生成可选的 AI 深度点评，请先前往 AI 实验室（/ai-lab/）配置您的个人密钥。',
              }),
      });
    } finally {
      setAiBusy(false);
    }
  };

  const selectedProfile = LEARNER_PROFILES.find((p) => p.id === profileId) ?? LEARNER_PROFILES[1];

  // ============================================================================
  // STAGE 1: SETUP & FRAMEWORK OVERVIEW
  // ============================================================================
  if (stage === 'setup') {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Breadcrumb dưới Học viện */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-600 dark:text-ink-400">
          <Link
            to="/hoc-vien/"
            className="inline-flex items-center gap-1.5 font-semibold text-[#146EBE] dark:text-sky-400 hover:underline"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            {tx({ vi: 'Học viện VNEconomics', en: 'VNEconomics Academy', zh: 'VNEconomics 学院' })}
          </Link>
          <span>/</span>
          <span className="font-semibold text-ink-900 dark:text-paper-100">
            {tx({
              vi: 'Đánh giá Năng lực số (Thông tư 02/2025/TT-BGDĐT)',
              en: 'Digital Competence Assessment (Circular 02/2025/TT-BGDDT)',
              zh: '数字能力自评系统（第 02/2025/TT-BGDDT 号通告）',
            })}
          </span>
        </nav>

        {/* Hero Banner */}
        <header className="rounded-2xl bg-gradient-to-br from-[#0B1F3F] via-[#11386B] to-[#146EBE] text-white p-6 sm:p-9 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold tracking-wide">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              {tx({
                vi: 'Chuẩn Thông tư 02/2025/TT-BGDĐT • 6 Miền • 24 Năng lực • 8 Bậc',
                en: 'Circular 02/2025/TT-BGDDT Standard • 6 Domains • 24 Competencies • 8 Levels',
                zh: '02/2025/TT-BGDDT 官方标准 • 6大能力域 • 24项子能力 • 8个级别',
              })}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              {tx({
                vi: 'Không tính Đúng/Sai • Không lưu dữ liệu trên website',
                en: 'No Right/Wrong Grading • Zero Website Data Storage',
                zh: '无对错评判 • 网站零数据留存',
              })}
            </span>
            <a
              href={CIRCULAR_02_2025_DOC_URL}
              download="Thong-tu-02-2025-TT-BGDDT-Khung-nang-luc-so.docx"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-extrabold shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {tx({
                vi: 'Tải toàn văn Thông tư 02/2025/TT-BGDĐT (.docx)',
                en: 'Download Official Circular 02/2025/TT-BGDDT (.docx)',
                zh: '下载第 02/2025/TT-BGDDT 号通告全文 (.docx)',
              })}
            </a>
          </div>

          <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end">
            <div className="space-y-2.5 max-w-3xl">
              <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
                {tx({
                  vi: 'Tự Chẩn đoán Năng lực số Cá nhân & Thiết kế Lộ trình Phát triển',
                  en: 'Self-Diagnose Your Digital Competence & Download a Tailored Roadmap',
                  zh: '个人数字能力真实习惯诊断与专属进阶路线图定制',
                })}
              </h1>
              <p className="text-sm sm:text-base text-sky-100/95 leading-relaxed">
                {tx({
                  vi: 'Khảo sát trung thực thói quen làm việc và mức độ tự chủ hiện tại trên toàn bộ 6 miền năng lực (từ Khai thác dữ liệu, Giao tiếp, Sáng tạo nội dung, An toàn số, Giải quyết vấn đề đến Ứng dụng Trí tuệ nhân tạo). Nhận ngay hồ sơ định vị 8 bậc kèm lộ trình 30–60–90 ngày tải trực tiếp về máy.',
                  en: 'Reflect on your current everyday digital habits and autonomy across all 6 official domains—from Data Literacy, Collaboration, Content & Coding, and Safety to Problem Solving and Applied AI. Get an instant 8-level diagnostic profile and 30-60-90 day learning roadmap saved straight to your device.',
                  zh: '基于日常真实习惯与自主程度，全面诊断您在数据素养、数字协作、内容创作与编程、数字安全、问题解决及人工智能应用六大能力域的当前水平，即刻在本地生成 8 级定位报告与 30-60-90 天进阶路线图。',
                })}
              </p>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 rounded-xl bg-white/10 border border-white/15 p-4 text-center">
              {[
                [tx({ vi: 'Miền năng lực', en: 'Domains', zh: '能力域' }), '6'],
                [tx({ vi: 'Năng lực thành phần', en: 'Competencies', zh: '核心子能力' }), '24'],
                [tx({ vi: 'Thang bậc chuẩn', en: 'Proficiency Levels', zh: '标准等级' }), '8'],
                [tx({ vi: 'Định dạng báo cáo', en: 'Export Formats', zh: '报告导出格式' }), '4'],
              ].map(([k, v]) => (
                <div key={k} className="px-2 py-1">
                  <dd className="text-2xl font-bold tabular-nums text-amber-300">{v}</dd>
                  <dt className="text-[11px] text-sky-100">{k}</dt>
                </div>
              ))}
            </dl>
          </div>
        </header>

        {/* Nguyên tắc Tự chẩn đoán: Không có Đúng / Sai */}
        <section className="rounded-2xl border border-sky-300/80 dark:border-sky-800/80 bg-sky-50/70 dark:bg-sky-950/25 p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#146EBE] text-white flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm">
            <h2 className="font-bold text-ink-950 dark:text-paper-50">
              {tx({
                vi: 'Nguyên tắc quan trọng: Bộ câu hỏi KHÔNG có đáp án Đúng hay Sai',
                en: 'Core Diagnostic Principle: There Are NO Right or Wrong Answers',
                zh: '核心诊断原则：本问卷没有任何“标准正确答案”或“错误答案”',
              })}
            </h2>
            <p className="text-ink-700 dark:text-ink-300 leading-relaxed">
              {tx({
                vi: 'Đây không phải kỳ thi sát hạch chấm đậu/trượt. Mỗi phương án mô tả một thói quen thao tác và mức độ tự chủ khác nhau từ Cơ bản đến Chuyên sâu. Hãy chọn phương án phản ánh sát nhất cách bạn ĐANG thực hiện thường ngày (không chọn theo mong muốn tương lai) để thuật toán định vị đúng điểm xuất phát và lập lộ trình 30–60–90 ngày thiết thực nhất cho bạn.',
                en: 'This is not a pass/fail exam. Every option represents a valid real-world habit across different stages of complexity and autonomy—from Foundation to Specialized. Choose the option closest to what you ACTUALLY do today (rather than an ideal future goal) so the algorithm pinpoints your true baseline and builds a realistic 30-60-90 day roadmap.',
                zh: '本工具并非及格考核。每个选项分别代表从基础到专精不同阶段的真实操作习惯与自主程度。请选择最贴近您“目前实际日常做法”（而非未来理想做法）的选项，以便算法精准定位起点并生成真正贴合您的 30-60-90 天提升计划。',
              })}
            </p>
          </div>
        </section>

        {/* Cấu hình bài đánh giá: Bước 1 & Bước 2 */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-7 space-y-6 shadow-xs">
          <div className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Target className="w-5 h-5 text-[#146EBE]" />
              {tx({
                vi: 'Bước 1: Chọn nhóm đối tượng để đối chiếu chuẩn mục tiêu',
                en: 'Step 1: Choose your learner profile for target benchmarking',
                zh: '第一步：选择您的学习者群体以匹配目标参考标准',
              })}
            </h2>
            <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
              {tx({
                vi: 'Nhóm đối tượng chỉ dùng để đặt vạch mục tiêu tham chiếu trên biểu đồ Radar và cá nhân hóa lộ trình (bạn vẫn có thể đổi nhóm đối chiếu ngay trên trang Kết quả).',
                en: 'Your profile sets the target benchmark line on the Radar chart and tailors your roadmap (you can also switch profiles freely on the Result screen).',
                zh: '所选群体用于设定雷达图上的目标参考线并定制学习路线（得出结果后您仍可随时切换对标群体查看差异）。',
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {LEARNER_PROFILES.map((p) => {
              const active = p.id === profileId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfileId(p.id)}
                  className={`text-left rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                    active
                      ? 'border-[#146EBE] ring-2 ring-[#146EBE]/20 bg-[#146EBE]/5 dark:bg-sky-500/10'
                      : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE]/60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#146EBE] dark:text-sky-400">
                        {tx({
                          vi: `Mục tiêu chung: Bậc ${p.overallTargetLevel}/8`,
                          en: `Target: Level ${p.overallTargetLevel}/8`,
                          zh: `综合目标：第${p.overallTargetLevel}/8级`,
                        })}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-[#146EBE] shrink-0" />}
                    </div>
                    <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">{pick(p.name)}</h3>
                    <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{pick(p.focusAdvice)}</p>
                  </div>
                  <div className="pt-2 border-t border-paper-200 dark:border-ink-800 flex flex-wrap gap-1 text-[10.5px] font-semibold text-ink-600 dark:text-ink-300">
                    {COMPETENCE_DOMAINS.map((d) => (
                      <span key={d.id} className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-ink-800">
                        {d.roman}:{p.domainTargets[d.id]}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 space-y-3">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#146EBE]" />
              {tx({
                vi: 'Bước 2: Chọn độ sâu khảo sát',
                en: 'Step 2: Choose your assessment depth',
                zh: '第二步：选择评估深度模式',
              })}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`text-left rounded-xl border p-5 transition-all space-y-2 ${
                  mode === 'quick'
                    ? 'border-[#146EBE] ring-2 ring-[#146EBE]/20 bg-[#146EBE]/5 dark:bg-sky-500/10'
                    : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146EBE] dark:text-sky-400">
                    <Clock className="w-3.5 h-3.5" />
                    {tx({ vi: 'Khoảng 8–10 phút • 24 tình huống thói quen', en: '~8–10 mins • 24 habit scenarios', zh: '约 8–10 分钟 • 24 道日常习惯情境' })}
                  </span>
                  {mode === 'quick' && <CheckCircle2 className="w-4 h-4 text-[#146EBE]" />}
                </div>
                <h3 className="font-bold text-base text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: 'Chế độ Đánh giá Nhanh (Khảo sát toàn diện 24 năng lực)',
                    en: 'Quick Assessment Mode (Full 24-Competency Baseline)',
                    zh: '快速评估模式（完整覆盖 24 项子能力摸底）',
                  })}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
                  {tx({
                    vi: 'Mỗi năng lực thành phần gồm 1 tình huống thói quen cốt lõi. Phù hợp để nắm nhanh bức tranh tổng thể 6 miền và xuất ngay lộ trình học tập 30–60–90 ngày.',
                    en: 'One core practical habit reflection per sub-competency. Ideal for a rapid, balanced 6-domain baseline and instant 30-60-90 day roadmap.',
                    zh: '每项子能力配备 1 道核心日常习惯情境，适合快速获取六大能力域全貌并即刻生成 30-60-90 天进阶路线图。',
                  })}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('deep')}
                className={`text-left rounded-xl border p-5 transition-all space-y-2 ${
                  mode === 'deep'
                    ? 'border-[#146EBE] ring-2 ring-[#146EBE]/20 bg-[#146EBE]/5 dark:bg-sky-500/10'
                    : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    {tx({
                      vi: 'Khoảng 20–25 phút • 48 tình huống + Thang tự chủ 8 bậc',
                      en: '~20–25 mins • 48 scenarios + 8-Level Autonomy',
                      zh: '约 20–25 分钟 • 48 道情境题 + 8级自主度校准',
                    })}
                  </span>
                  {mode === 'deep' && <CheckCircle2 className="w-4 h-4 text-[#146EBE]" />}
                </div>
                <h3 className="font-bold text-base text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: 'Chế độ Đánh giá Chuyên sâu (Định bậc chi tiết 1–8 & Độ hiệu chỉnh)',
                    en: 'Deep Diagnostic Mode (Granular 1-8 Placement & Calibration)',
                    zh: '深度诊断模式（精准 1–8 级定位与自我认知校准）',
                  })}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
                  {tx({
                    vi: 'Kết hợp 2 tầng tình huống (thường ngày & chuyên sâu) với tự đánh giá mức tự chủ 8 bậc cho từng năng lực; phân tích thêm độ khớp giữa tự nhận thức và thói quen thực hành.',
                    en: 'Combines core + complex habit scenarios with an 8-level autonomy scale per competency, adding insights comparing self-confidence with practical habits.',
                    zh: '结合日常与进阶双层情境及 8 级自主度自评，精细核定 1–8 级水平并额外提供主观自信与实际习惯的对比分析。',
                  })}
                </p>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-2 text-xs text-ink-600 dark:text-ink-400 max-w-2xl">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {tx({
                  vi: 'Cam kết quyền riêng tư: Lựa chọn của bạn chỉ lưu tạm trong bộ nhớ trang đang mở để tính toán và xuất tệp tải về máy. Khi đóng hoặc tải lại thẻ trình duyệt, dữ liệu tự động xóa sạch.',
                  en: 'Privacy guarantee: Selections stay strictly in memory inside this open tab to compute your downloadable report. Reloading or closing the tab clears everything automatically.',
                  zh: '隐私承诺：您的选择仅在当前打开标签页的内存中临时计算以供本地下载报告，刷新或关闭页面即自动彻底清空。',
                })}
              </span>
            </div>

            <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5">
              {completedSteps > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={handleStartFreshAssessment}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-rose-400 text-ink-700 dark:text-ink-300 text-xs sm:text-sm font-bold transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{tx({ vi: 'Làm mới từ đầu', en: 'Start Over Fresh', zh: '重新开始' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResumeAssessment}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <span>
                      {tx({
                        vi: `Tiếp tục bài đang làm (${completedSteps}/${totalRequiredSteps})`,
                        en: `Resume Progress (${completedSteps}/${totalRequiredSteps})`,
                        zh: `继续当前评估 (${completedSteps}/${totalRequiredSteps})`,
                      })}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStartFreshAssessment}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <span>
                    {tx({
                      vi: 'Bắt đầu Tự đánh giá Năng lực số',
                      en: 'Start Digital Competence Self-Assessment',
                      zh: '开始数字能力自我评估',
                    })}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Cấu trúc 6 Miền & 24 Năng lực thành phần theo Thông tư 02/2025 */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#146EBE]" />
                {tx({
                  vi: 'Cấu trúc 6 Miền & 24 Năng lực Thành phần (Thông tư 02/2025/TT-BGDĐT)',
                  en: 'Structure of the 6 Domains & 24 Sub-Competencies (Circular 02/2025/TT-BGDDT)',
                  zh: '六大能力域与 24 项子能力体系（第 02/2025/TT-BGDDT 号通告）',
                })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
                {tx({
                  vi: `Đang hiển thị bậc mục tiêu tham chiếu cho nhóm: ${selectedProfile.name.vi}.`,
                  en: `Showing target benchmark levels for selected profile: ${selectedProfile.name.en}.`,
                  zh: `当前展示所选群体（${selectedProfile.name.zh}）的目标参考等级。`,
                })}
              </p>
            </div>

            <a
              href={CIRCULAR_02_2025_DOC_URL}
              download="Thong-tu-02-2025-TT-BGDDT-Khung-nang-luc-so.docx"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#146EBE]/40 bg-white dark:bg-ink-900 hover:border-[#146EBE] text-[#146EBE] dark:text-sky-400 text-xs font-bold shadow-2xs transition-colors"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>
                {tx({
                  vi: 'Tải văn bản gốc Thông tư 02/2025/TT-BGDĐT (28 trang • .docx)',
                  en: 'Download Full Circular 02/2025/TT-BGDDT (28 pages • .docx)',
                  zh: '下载第 02/2025/TT-BGDDT 号通告原件（28页 • .docx）',
                })}
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {COMPETENCE_DOMAINS.map((dom) => {
              const subs = SUB_COMPETENCIES.filter((s) => s.domainId === dom.id);
              const targetLv = selectedProfile.domainTargets[dom.id];
              return (
                <article
                  key={dom.id}
                  className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: dom.accentColor }}
                      >
                        {tx({ vi: `Miền ${dom.roman}`, en: `Domain ${dom.roman}`, zh: `能力域 ${dom.roman}` })}
                      </span>
                      <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">
                        {tx({
                          vi: `Mục tiêu nhóm: Bậc ${targetLv}/8`,
                          en: `Target: Level ${targetLv}/8`,
                          zh: `目标标准：第${targetLv}/8级`,
                        })}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                      {pick(dom.name)}
                    </h3>
                    <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{pick(dom.summary)}</p>
                    <ul className="space-y-1.5 pt-1">
                      {subs.map((s) => (
                        <li key={s.code} className="text-xs text-ink-800 dark:text-paper-200 flex items-start gap-2">
                          <span className="font-mono font-bold text-[#146EBE] dark:text-sky-400 shrink-0">{s.code}</span>
                          <span>{pick(s.name)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Thang 4 trình độ - 8 bậc */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Thang 4 Trình độ & 8 Bậc Thành thạo trong Khung Năng lực số',
              en: 'The 4 Proficiency Tiers & 8 Levels of Digital Competence',
              zh: '数字能力框架的 4 个熟练度阶段与 8 个等级标准',
            })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROFICIENCY_LEVELS.map((lv) => {
              const tierInfo = PROFICIENCY_TIERS[lv.tier];
              return (
                <div
                  key={lv.level}
                  className="rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-bold text-white"
                      style={{ backgroundColor: tierInfo.badgeColor }}
                    >
                      {pick(lv.codeLabel)}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-ink-900 dark:text-paper-100">{pick(lv.autonomyAnchor)}</p>
                  <p className="text-[11.5px] text-ink-600 dark:text-ink-400 leading-relaxed">{pick(lv.summary)}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Câu hỏi thường gặp (FAQ)',
              en: 'Frequently Asked Questions',
              zh: '常见问题解答 (FAQ)',
            })}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DIGITAL_COMPETENCE_FAQS.map((faq, i) => (
              <div
                key={i}
                className="rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50">{pick(faq.q)}</h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{pick(faq.a)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ============================================================================
  // STAGE 2: INTERACTIVE SELF-REFLECTION ASSESSMENT BY 6 DOMAINS
  // ============================================================================
  if (stage === 'assess') {
    const activeDomain = COMPETENCE_DOMAINS[activeDomainIdx] ?? COMPETENCE_DOMAINS[0];
    const activeSubs = SUB_COMPETENCIES.filter((s) => s.domainId === activeDomain.id);
    const activeDomainProg = domainProgress[activeDomainIdx] ?? { done: 0, total: 0 };
    const isActiveDomainComplete = activeDomainProg.total > 0 && activeDomainProg.done === activeDomainProg.total;

    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Top Sticky Progress & Domain Tabs */}
        <div className="sticky top-16 z-20 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50/95 dark:bg-ink-900/95 backdrop-blur-md p-3.5 sm:p-4 space-y-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStage('setup')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-semibold hover:border-[#146EBE]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {tx({ vi: 'Thiết lập', en: 'Setup', zh: '设置' })}
              </button>
              <span className="text-xs font-bold text-ink-700 dark:text-ink-300">
                {pick(selectedProfile.name)} •{' '}
                {mode === 'deep'
                  ? tx({ vi: 'Chuyên sâu (48 câu + Tự chủ)', en: 'Deep Mode', zh: '深度模式' })
                  : tx({ vi: 'Đánh giá Nhanh (24 câu)', en: 'Quick Mode', zh: '快速模式' })}
              </span>
              <a
                href={CIRCULAR_02_2025_DOC_URL}
                download="Thong-tu-02-2025-TT-BGDDT-Khung-nang-luc-so.docx"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-[11px] font-semibold text-[#146EBE] dark:text-sky-400 hover:border-[#146EBE]"
              >
                <Download className="w-3 h-3" />
                {tx({ vi: 'Thông tư 02/2025 (.docx)', en: 'Circular (.docx)', zh: '下载通告原文' })}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
              <span className="text-[#146EBE] dark:text-sky-400">
                {completedSteps}/{totalRequiredSteps} ({progressPct}%)
              </span>

              {remainingSteps > 0 && (
                <button
                  type="button"
                  onClick={handleJumpToNextUnanswered}
                  className="px-3 py-1.5 rounded-lg border border-[#146EBE]/50 bg-[#146EBE]/10 dark:bg-sky-500/15 text-[#146EBE] dark:text-sky-300 hover:bg-[#146EBE]/20 transition-colors"
                >
                  {tx({
                    vi: `Đến mục chưa chọn (còn ${remainingSteps})`,
                    en: `Next unanswered (${remainingSteps} left)`,
                    zh: `定位未选项（剩 ${remainingSteps} 项）`,
                  })}
                </button>
              )}

              <button
                type="button"
                onClick={handleSubmitAssessment}
                className={`px-4 py-1.5 rounded-xl font-bold transition-colors ${
                  remainingSteps === 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    : 'border border-emerald-600/60 bg-white dark:bg-ink-950 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                }`}
              >
                {tx({ vi: 'Xem Báo cáo Kết quả', en: 'View Report', zh: '生成评估报告' })}
              </button>
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
            <div
              className="h-full bg-[#146EBE] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 6 Domain Step Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-0.5">
            {COMPETENCE_DOMAINS.map((dom, idx) => {
              const prog = domainProgress[idx];
              const isCurrent = idx === activeDomainIdx;
              const isDone = prog.done === prog.total && prog.total > 0;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => {
                    setActiveDomainIdx(idx);
                    setValidationMsg('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-1 ${
                    isCurrent
                      ? 'border-[#146EBE] bg-[#146EBE] text-white font-bold shadow-xs'
                      : isDone
                        ? 'border-emerald-400/70 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-300 font-semibold'
                        : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-ink-700 dark:text-ink-300 hover:border-[#146EBE]/60'
                  }`}
                >
                  <span className="truncate">{pick(dom.shortName)}</span>
                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-mono tabular-nums shrink-0">
                    {isDone && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                    {prog.done}/{prog.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Non-Judgmental Diagnostic Guidance Micro-Banner */}
        <div className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/25 px-4 py-2.5 text-xs text-ink-700 dark:text-ink-300 flex items-center gap-2">
          <Info className="w-4 h-4 text-[#146EBE] dark:text-sky-400 shrink-0" />
          <span>
            {tx({
              vi: 'Gợi ý: Các câu hỏi không có đáp án đúng hay sai. Hãy chọn phương án mô tả sát nhất thói quen thực tế hiện nay của bạn để kết quả chẩn đoán chính xác nhất.',
              en: 'Tip: There are no right or wrong options. Pick the description closest to your current everyday habit for the most accurate diagnostic baseline.',
              zh: '提示：题目没有对错之分，请选择最贴合您当前真实日常做法的选项，以确保诊断与进阶路线图准确贴身。',
            })}
          </span>
        </div>

        {validationMsg && (
          <div
            role="alert"
            className="rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationMsg}</span>
          </div>
        )}

        {/* Active Domain Header */}
        <div
          className="rounded-2xl p-5 text-white space-y-1.5"
          style={{ backgroundColor: activeDomain.accentColor }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider opacity-90">
              {tx({
                vi: `Chặng ${activeDomainIdx + 1}/6 • Miền năng lực ${activeDomain.roman}`,
                en: `Part ${activeDomainIdx + 1}/6 • Domain ${activeDomain.roman}`,
                zh: `第 ${activeDomainIdx + 1}/6 部分 • 能力域 ${activeDomain.roman}`,
              })}
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold tabular-nums">
              {tx({
                vi: `Hoàn thành miền này: ${activeDomainProg.done}/${activeDomainProg.total}`,
                en: `Domain progress: ${activeDomainProg.done}/${activeDomainProg.total}`,
                zh: `本域进度：${activeDomainProg.done}/${activeDomainProg.total}`,
              })}
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold">{pick(activeDomain.name)}</h1>
          <p className="text-xs sm:text-sm text-white/90 max-w-3xl">{pick(activeDomain.summary)}</p>
        </div>

        {/* Competencies & Questions inside Active Domain */}
        <div className="space-y-6">
          {activeSubs.map((sub) => {
            const subQs = questions.filter((q) => q.competencyCode === sub.code);
            const selectedAutonomy = autonomyRatings[sub.code];
            const subRequired = mode === 'deep' ? subQs.length + 1 : subQs.length;
            const subDone =
              subQs.filter((q) => typeof answers[q.id] === 'number').length +
              (mode === 'deep' && typeof selectedAutonomy === 'number' ? 1 : 0);
            const isSubComplete = subDone === subRequired;

            return (
              <section
                key={sub.code}
                className={`rounded-2xl border p-5 sm:p-6 space-y-5 transition-colors ${
                  isSubComplete
                    ? 'border-emerald-300/80 dark:border-emerald-800/70 bg-paper-50 dark:bg-ink-900'
                    : 'border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900'
                }`}
              >
                <div className="border-b border-paper-200 dark:border-ink-800 pb-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#146EBE] dark:text-sky-400">
                      <span className="px-2 py-0.5 rounded bg-[#146EBE]/10 dark:bg-sky-400/15 font-mono">
                        {tx({ vi: `Năng lực ${sub.code}`, en: `Competency ${sub.code}`, zh: `子能力 ${sub.code}` })}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isSubComplete
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {isSubComplete ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {tx({ vi: 'Đã chọn xong', en: 'Completed', zh: '已完成' })}
                        </>
                      ) : (
                        tx({
                          vi: `Đã chọn ${subDone}/${subRequired}`,
                          en: `${subDone}/${subRequired} answered`,
                          zh: `已选 ${subDone}/${subRequired}`,
                        })
                      )}
                    </span>
                  </div>
                  <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                    {pick(sub.name)}
                  </h2>
                  <p className="text-xs text-ink-600 dark:text-ink-400">{pick(sub.description)}</p>
                </div>

                <div className="space-y-5">
                  {subQs.map((q, qLocalIdx) => {
                    const chosenIdx = answers[q.id];
                    return (
                      <div key={q.id} id={`card-${q.id}`} className="space-y-3 scroll-mt-44">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 px-2 py-0.5 rounded bg-ink-900 dark:bg-paper-200 text-white dark:text-ink-950 text-[11px] font-bold shrink-0">
                            {mode === 'deep'
                              ? qLocalIdx === 0
                                ? tx({ vi: 'Thói quen 1', en: 'Scenario 1', zh: '情境 1' })
                                : tx({ vi: 'Thói quen 2', en: 'Scenario 2', zh: '情境 2' })
                              : tx({ vi: 'Tình huống thực tế', en: 'Current Habit', zh: '日常情境' })}
                          </span>
                          <p className="text-sm font-semibold text-ink-950 dark:text-paper-50 leading-relaxed">
                            {pick(q.scenario)}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {q.options.map((opt, oIdx) => {
                            const isPicked = chosenIdx === oIdx;
                            const letter = String.fromCharCode(65 + oIdx);
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                aria-pressed={isPicked}
                                onClick={() => {
                                  setAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                  if (validationMsg) setValidationMsg('');
                                }}
                                className={`text-left rounded-xl border p-3.5 text-xs sm:text-[13px] leading-relaxed transition-all flex items-start gap-2.5 ${
                                  isPicked
                                    ? 'border-[#146EBE] ring-2 ring-[#146EBE]/25 bg-[#146EBE]/10 dark:bg-sky-500/15 text-ink-950 dark:text-paper-50 font-semibold'
                                    : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-ink-800 dark:text-paper-200 hover:border-[#146EBE]/60'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                                    isPicked
                                      ? 'bg-[#146EBE] text-white'
                                      : 'bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300'
                                  }`}
                                >
                                  {letter}
                                </span>
                                <span>{pick(opt.text)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Thang tự đánh giá mức độ tự chủ 8 bậc (chỉ ở Chế độ Chuyên sâu) */}
                  {mode === 'deep' && (
                    <div
                      id={`autonomy-${sub.code}`}
                      className="scroll-mt-44 rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 space-y-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-ink-900 dark:text-paper-100">
                          {tx({
                            vi: `Mức độ tự chủ thường ngày của bạn ở Năng lực ${sub.code} hiện phù hợp nhất với bậc nào?`,
                            en: `Which level best describes your everyday autonomy in Competency ${sub.code}?`,
                            zh: `在子能力 ${sub.code} 上，您目前的日常实际自主程度最贴近哪一级别？`,
                          })}
                        </p>
                        <p className="text-[11px] text-ink-500">
                          {tx({
                            vi: 'Chọn mức bạn thực sự tự làm được ổn định hiện nay (Thang 8 bậc Thông tư 02/2025/TT-BGDĐT).',
                            en: 'Select the level you consistently operate at today (Circular 02/2025 8-level autonomy scale).',
                            zh: '请选择您目前能够稳定做到的真实自主等级（02/2025 通告 8 级标准）。',
                          })}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {AUTONOMY_CHOICES.map((ch) => {
                          const active = selectedAutonomy === ch.level;
                          const tierColor = PROFICIENCY_TIERS[ch.tier].badgeColor;
                          return (
                            <button
                              key={ch.level}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setAutonomyRatings((prev) => ({ ...prev, [sub.code]: ch.level }));
                                if (validationMsg) setValidationMsg('');
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-all space-y-1 ${
                                active
                                  ? 'border-[#146EBE] ring-2 ring-[#146EBE]/25 bg-[#146EBE]/10 dark:bg-sky-500/15'
                                  : 'border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE]/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white"
                                  style={{ backgroundColor: tierColor }}
                                >
                                  {pick(ch.badge)}
                                </span>
                                {active && <CheckCircle2 className="w-3.5 h-3.5 text-[#146EBE] shrink-0" />}
                              </div>
                              <p className="text-[11.5px] leading-snug text-ink-800 dark:text-paper-200 font-medium">
                                {pick(ch.short)}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Domain Navigation */}
        <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeDomainIdx === 0}
            onClick={() => {
              setActiveDomainIdx((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-bold disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            {tx({ vi: 'Miền trước', en: 'Previous Domain', zh: '上一能力域' })}
          </button>

          <div className="text-xs font-semibold text-center">
            {isActiveDomainComplete ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                {tx({
                  vi: `Đã hoàn thành trọn vẹn Miền ${activeDomain.roman} (${activeDomainProg.done}/${activeDomainProg.total})`,
                  en: `Domain ${activeDomain.roman} complete (${activeDomainProg.done}/${activeDomainProg.total})`,
                  zh: `已完成能力域 ${activeDomain.roman}（${activeDomainProg.done}/${activeDomainProg.total}）`,
                })}
              </span>
            ) : (
              <span className="text-ink-500">
                {tx({
                  vi: `Tổng tiến độ: ${completedSteps}/${totalRequiredSteps} mục`,
                  en: `Overall progress: ${completedSteps}/${totalRequiredSteps} items`,
                  zh: `总进度：已完成 ${completedSteps}/${totalRequiredSteps} 项`,
                })}
              </span>
            )}
          </div>

          {activeDomainIdx < COMPETENCE_DOMAINS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setActiveDomainIdx((i) => Math.min(COMPETENCE_DOMAINS.length - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold shadow-xs"
            >
              {tx({ vi: 'Tiếp tục Miền kế tiếp', en: 'Next Domain', zh: '下一能力域' })}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitAssessment}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              {tx({
                vi: 'Hoàn thành & Xem Báo cáo Chi tiết',
                en: 'Complete & Generate Full Report',
                zh: '完成评估并查看详细报告',
              })}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // STAGE 3: DIAGNOSTIC REPORT, 30-60-90 ROADMAP & CLIENT-SIDE DOWNLOADS
  // ============================================================================
  if (!evaluation) return null;

  const radarChart = buildDomainRadarSvg(evaluation.domains, lang as ReportLang);
  const visibleCompetencies =
    detailDomainFilter === 'ALL'
      ? evaluation.competencies
      : evaluation.competencies.filter((c) => c.meta.domainId === detailDomainFilter);

  const visibleReviewQuestions =
    detailDomainFilter === 'ALL'
      ? questions
      : questions.filter((q) => q.domainId === detailDomainFilter);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      {/* Top Action & Privacy Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300/70 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {tx({
              vi: 'Báo cáo được tính toán trực tiếp trên trình duyệt của bạn — VNEconomics không lưu kết quả này. Hãy tải tệp báo cáo về máy trước khi đóng trang.',
              en: 'Computed strictly in your browser — VNEconomics does not store this report. Download your preferred file before closing the tab.',
              zh: '报告已在您的浏览器本地生成，VNEconomics 不保存任何副本，请在关闭页面前下载文件妥善留存。',
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={CIRCULAR_02_2025_DOC_URL}
            download="Thong-tu-02-2025-TT-BGDDT-Khung-nang-luc-so.docx"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#146EBE]/40 bg-white dark:bg-ink-900 text-[#146EBE] dark:text-sky-400 text-xs font-bold hover:border-[#146EBE]"
          >
            <FileText className="w-3.5 h-3.5" />
            {tx({ vi: 'Tải Thông tư 02/2025 (.docx)', en: 'Official Circular (.docx)', zh: '下载通告原文 (.docx)' })}
          </a>
          <button
            type="button"
            onClick={() => setStage('assess')}
            className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs font-semibold hover:border-[#146EBE]"
          >
            {tx({ vi: 'Xem / Điều chỉnh câu trả lời', en: 'Edit Answers', zh: '查看/调整作答' })}
          </button>
          <button
            type="button"
            onClick={handleWipeSession}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-ink-900 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tx({ vi: 'Xóa phiên & Làm lại', en: 'Clear Session & Restart', zh: '清除本次会话并重测' })}
          </button>
        </div>
      </div>

      {/* Executive Summary Banner */}
      <header className="rounded-2xl bg-gradient-to-br from-[#0B1F3F] via-[#12396D] to-[#146EBE] text-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {tx({
                vi: 'Hồ sơ Chẩn đoán Năng lực số Cá nhân • Thông tư 02/2025/TT-BGDĐT',
                en: 'Individual Digital Competence Profile • Circular 02/2025/TT-BGDDT',
                zh: '个人数字能力诊断报告 • 第 02/2025/TT-BGDDT 号通告标准',
              })}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold">
              {pick(evaluation.overallLevelMeta.codeLabel)} ({evaluation.overallScore100}/100)
            </h1>
          </div>
          <a
            href="#download-report-box"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            {tx({
              vi: 'Tải Báo cáo & Lộ trình (PDF / Word / Excel)',
              en: 'Download Report & Roadmap (PDF / Word / Excel)',
              zh: '下载完整报告与路线图 (PDF / Word / Excel)',
            })}
          </a>
        </div>

        <p className="text-xs sm:text-sm text-sky-100 leading-relaxed max-w-4xl">
          {pick(evaluation.overallLevelMeta.summary)} {pick(evaluation.profile.focusAdvice)}
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
            <div className="text-[11px] text-sky-200">
              {tx({ vi: 'Bậc năng lực hiện tại', en: 'Current Placed Level', zh: '当前评定级别' })}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-amber-300 tabular-nums mt-0.5">
              {tx({
                vi: `Bậc ${evaluation.overallLevel}/8`,
                en: `Level ${evaluation.overallLevel}/8`,
                zh: `第 ${evaluation.overallLevel}/8 级`,
              })}
            </div>
            <div className="text-[11px] text-sky-100 mt-0.5">
              {pick(PROFICIENCY_TIERS[evaluation.overallTier].name)} ({evaluation.overallRawLevel}/8.0)
            </div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
            <div className="text-[11px] text-sky-200">
              {tx({ vi: 'Chỉ số chuẩn hóa', en: 'Normalized Index', zh: '标准化指数' })}
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {evaluation.overallScore100}/100
            </div>
            <div className="text-[11px] text-sky-100 mt-0.5">
              {evaluation.mode === 'deep'
                ? tx({ vi: '48 thói quen + tự chủ', en: '48 habits + autonomy', zh: '48题 + 自主度校准' })
                : tx({ vi: '24 thói quen cốt lõi', en: '24 core habits', zh: '24道核心习惯情境' })}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
            <div className="text-[11px] text-sky-200">
              {tx({ vi: 'Đối chiếu nhóm mục tiêu', en: 'Target Benchmark', zh: '对标群体参考标准' })}
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {evaluation.meetsOverallTarget
                ? tx({ vi: 'Đạt chuẩn', en: 'On Target', zh: '已达标' })
                : tx({
                    vi: `Cần +${evaluation.profile.overallTargetLevel - evaluation.overallLevel} bậc`,
                    en: `Gap: -${evaluation.profile.overallTargetLevel - evaluation.overallLevel} lv`,
                    zh: `距目标差 ${evaluation.profile.overallTargetLevel - evaluation.overallLevel} 级`,
                  })}
            </div>
            <div className="text-[11px] text-sky-100 truncate mt-0.5">{pick(evaluation.profile.name)}</div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
            <div className="text-[11px] text-sky-200">
              {tx({ vi: 'Độ đồng đều 6 miền', en: '6-Domain Balance', zh: '六大域均衡度' })}
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {evaluation.balanceScore100}/100
            </div>
            <div className="text-[11px] text-sky-100 mt-0.5">
              {evaluation.balanceScore100 >= 82
                ? tx({ vi: 'Phát triển hài hòa', en: 'Well-balanced', zh: '各域发展均衡' })
                : tx({ vi: 'Có độ lệch giữa các miền', en: 'Uneven across domains', zh: '能力域间存在偏科' })}
            </div>
          </div>
        </div>

        {/* Live Target Benchmark Switcher right on Result Page */}
        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <span className="text-sky-100 font-semibold">
            {tx({
              vi: 'Đổi nhanh nhóm đối chiếu chuẩn mục tiêu:',
              en: 'Switch target benchmark profile instantly:',
              zh: '实时切换对标群体参考标准：',
            })}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {LEARNER_PROFILES.map((p) => {
              const active = p.id === profileId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfileId(p.id)}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    active
                      ? 'bg-amber-400 text-ink-950'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                  }`}
                >
                  {pick(p.name)}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Self-Calibration Insight (Deep Mode Only) */}
      {evaluation.mode === 'deep' && (
        <section className="rounded-2xl border border-indigo-300/70 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/20 p-5 space-y-2.5">
          <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {tx({
              vi: 'Góc nhìn Hiệu chỉnh: Tự đánh giá Mức tự chủ vs. Thói quen Xử lý Tình huống',
              en: 'Self-Calibration Insight: Perceived Autonomy vs. Situational Habits',
              zh: '自我认知校准：主观自主度评估 vs. 实际日常情境习惯',
            })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
            {tx({
              vi: `Trên tổng số 24 năng lực thành phần: có ${
                24 - evaluation.calibrationSummary.overestimatedCount - evaluation.calibrationSummary.underestimatedCount
              } năng lực có mức tự tin khớp sát với thói quen thực hành; ${
                evaluation.calibrationSummary.underestimatedCount
              } năng lực bạn đang thực hành tốt hơn mức tự đánh giá ban đầu; và ${
                evaluation.calibrationSummary.overestimatedCount
              } năng lực bạn đánh giá mức tự chủ cao hơn thói quen xử lý tình huống hiện tại. Thuật toán đã kết hợp hài hòa cả hai chiều để định bậc khách quan nhất.`,
              en: `Across 24 sub-competencies: ${
                24 - evaluation.calibrationSummary.overestimatedCount - evaluation.calibrationSummary.underestimatedCount
              } showed close alignment between self-rated autonomy and situational habits; ${
                evaluation.calibrationSummary.underestimatedCount
              } showed stronger practical habits than initial self-rating; and ${
                evaluation.calibrationSummary.overestimatedCount
              } showed higher perceived autonomy than current routine execution. Both signals are balanced for fair placement.`,
              zh: `在全部 24 项子能力中：有 ${
                24 - evaluation.calibrationSummary.overestimatedCount - evaluation.calibrationSummary.underestimatedCount
              } 项的自主度自评与日常情境习惯高度一致；${
                evaluation.calibrationSummary.underestimatedCount
              } 项的实际操作习惯优于初步自我评估；${
                evaluation.calibrationSummary.overestimatedCount
              } 项的主观自主度高于当前日常情境习惯。系统已综合双向信号客观定级。`,
            })}
          </p>
        </section>
      )}

      {/* Radar Chart + 6 Domains Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
              {tx({
                vi: 'Biểu đồ Radar 6 Miền Năng lực số',
                en: '6-Domain Digital Competence Radar',
                zh: '六大数字能力域雷达对比图',
              })}
            </h2>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#146EBE]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#146EBE]" />
                {tx({ vi: 'Hiện tại', en: 'Current', zh: '当前水平' })}
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                {tx({ vi: 'Mục tiêu nhóm', en: 'Target', zh: '目标标准' })}
              </span>
            </div>
          </div>
          <div
            className="w-full overflow-hidden rounded-xl bg-white p-1 [&_svg]:w-full [&_svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: radarChart.svg }}
          />
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3.5">
          <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Phân tích theo 6 Miền năng lực',
              en: 'Breakdown by 6 Official Domains',
              zh: '六大能力域得分与达标差距',
            })}
          </h2>

          <div className="space-y-3">
            {evaluation.domains.map((d) => {
              const pct = Math.round((d.rawLevel / 8) * 100);
              const targetPct = Math.round((d.targetLevel / 8) * 100);
              return (
                <div
                  key={d.meta.id}
                  className="rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-ink-950 dark:text-paper-50">
                      {d.meta.roman}. {pick(d.meta.name)}
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-bold text-[#146EBE] dark:text-sky-400">
                        {tx({
                          vi: `Bậc ${d.achievedLevel}/8 (${d.score100}đ)`,
                          en: `Lv ${d.achievedLevel}/8 (${d.score100}pt)`,
                          zh: `第${d.achievedLevel}/8级 (${d.score100}分)`,
                        })}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          d.gap <= 0
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {d.gap <= 0
                          ? tx({ vi: 'Đạt chuẩn', en: 'Met', zh: '已达标' })
                          : tx({
                              vi: `Mục tiêu Bậc ${d.targetLevel}`,
                              en: `Target Lv ${d.targetLevel}`,
                              zh: `目标第${d.targetLevel}级`,
                            })}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: d.meta.accentColor }}
                    />
                    <div
                      title={tx({
                        vi: `Mốc mục tiêu: Bậc ${d.targetLevel}`,
                        en: `Target benchmark: Level ${d.targetLevel}`,
                        zh: `目标基准线：第${d.targetLevel}级`,
                      })}
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-600"
                      style={{ left: `${targetPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Strengths & Priority Gaps */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-emerald-300/70 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            {tx({ vi: 'Thói quen năng lực vững vàng nhất', en: 'Your Strongest Digital Habits', zh: '您当前最扎实的优势子能力' })}
          </h2>
          <ul className="space-y-2.5">
            {evaluation.strengths.map((c) => (
              <li
                key={c.meta.code}
                className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-ink-950 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-bold text-ink-950 dark:text-paper-50">
                  <span>
                    {c.meta.code}. {pick(c.meta.name)}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 shrink-0">
                    {tx({
                      vi: `Bậc ${c.achievedLevel}/8`,
                      en: `Level ${c.achievedLevel}/8`,
                      zh: `第${c.achievedLevel}/8级`,
                    })}
                  </span>
                </div>
                <p className="text-ink-600 dark:text-ink-400">{pick(c.currentDescriptor)}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-300/80 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold text-amber-950 dark:text-amber-200 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-600" />
            {tx({
              vi: 'Năng lực ưu tiên bồi dưỡng tiếp theo',
              en: 'Priority Areas to Strengthen Next',
              zh: '建议优先进阶的重点子能力',
            })}
          </h2>
          <ul className="space-y-2.5">
            {evaluation.priorityGaps.slice(0, 4).map((c) => (
              <li
                key={c.meta.code}
                className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-ink-950 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-bold text-ink-950 dark:text-paper-50">
                  <span>
                    {c.meta.code}. {pick(c.meta.name)}
                  </span>
                  <span className="text-amber-700 dark:text-amber-400 shrink-0">
                    {tx({
                      vi: `Bậc ${c.achievedLevel} → Bậc ${c.nextTargetLevel}`,
                      en: `Lv ${c.achievedLevel} → Lv ${c.nextTargetLevel}`,
                      zh: `第${c.achievedLevel}级 → 第${c.nextTargetLevel}级`,
                    })}
                  </span>
                </div>
                <p className="text-ink-700 dark:text-ink-300">{pick(c.meta.upgradeAction)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Personalized 30 - 60 - 90 Day Roadmap */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-7 space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Target className="w-5 h-5 text-[#146EBE]" />
            {tx({
              vi: 'Lộ trình Đề xuất Nâng cao Năng lực số (30 – 60 – 90 Ngày)',
              en: 'Personalized 30 – 60 – 90 Day Digital Upskilling Roadmap',
              zh: '个性化数字能力进阶路线图（30 – 60 – 90 天）',
            })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Lộ trình được sắp xếp theo thứ tự ưu tiên từ thói quen hiện tại của bạn và đối chiếu chuẩn đầu ra Thông tư 02/2025/TT-BGDĐT.',
              en: 'Sequenced dynamically from your current habit baseline and mapped to Circular 02/2025/TT-BGDDT next-level outcomes.',
              zh: '基于您的当前习惯起点动态编排，并严格对标第 02/2025/TT-BGDDT 号通告下一等级能力要求。',
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {evaluation.roadmap.map((phase) => (
            <div
              key={phase.phaseNumber}
              className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-5 space-y-3.5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-400 text-xs font-bold">
                  {pick(phase.horizonLabel)}
                </span>
                <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50">
                  {pick(phase.title)}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{pick(phase.goalSummary)}</p>

                <ul className="space-y-2.5 pt-1">
                  {phase.items.map((it) => (
                    <li
                      key={it.competencyCode}
                      className="rounded-lg bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-ink-950 dark:text-paper-50">
                        <span>
                          [{it.competencyCode}] {pick(it.competencyName)}
                        </span>
                        <span className="text-[#146EBE] dark:text-sky-400 shrink-0 font-mono">
                          {it.fromLevel}→{it.toLevel}
                        </span>
                      </div>
                      <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{pick(it.actionStep)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Courses & Simulation Labs on VNEconomics (open in new tab to preserve in-memory report) */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#146EBE]" />
              {tx({
                vi: 'Khóa học & Phòng Thực hành Mô phỏng Đề xuất trên VNEconomics',
                en: 'Recommended Courses & Hands-On Simulation Labs on VNEconomics',
                zh: 'VNEconomics 匹配课程与交互模拟实验室推荐',
              })}
            </h2>
            <p className="text-xs text-ink-600 dark:text-ink-400">
              {tx({
                vi: 'Các liên kết mở ở thẻ mới để bạn không bị mất báo cáo đang xem trên trang này.',
                en: 'Links open in a new tab so your in-memory diagnostic report stays intact here.',
                zh: '所有链接均在新标签页打开，确保当前页面的内存评估报告不会丢失。',
              })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {evaluation.recommendedResources.slice(0, 9).map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] p-4 space-y-2 transition-all flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-[#146EBE] dark:text-sky-400">{pick(res.domainShortName)}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-ink-400 group-hover:text-[#146EBE]" />
                </div>
                <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE]">
                  {pick(res.title)}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{pick(res.reason)}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Full 24 Sub-Competencies Table + Collapsible Habit Reflection Review */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Bảng Chi tiết 24 Năng lực Thành phần & Chuẩn đầu ra Bậc kế tiếp',
              en: 'Detailed 24 Sub-Competencies Matrix & Next-Level Outcomes',
              zh: '24项子能力详细矩阵与下一等级产出标准',
            })}
          </h2>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDetailDomainFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                detailDomainFilter === 'ALL'
                  ? 'bg-[#146EBE] text-white'
                  : 'bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700'
              }`}
            >
              {tx({ vi: 'Tất cả (24)', en: 'All (24)', zh: '全部 (24)' })}
            </button>
            {COMPETENCE_DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDetailDomainFilter(d.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  detailDomainFilter === d.id
                    ? 'bg-[#146EBE] text-white'
                    : 'bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700'
                }`}
              >
                {d.roman}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-900 text-ink-700 dark:text-ink-300">
                <th className="p-3 font-bold">{tx({ vi: 'Năng lực thành phần', en: 'Sub-Competency', zh: '子能力' })}</th>
                <th className="p-3 font-bold whitespace-nowrap">{tx({ vi: 'Bậc hiện tại', en: 'Current Level', zh: '当前级别' })}</th>
                <th className="p-3 font-bold whitespace-nowrap">{tx({ vi: 'Mục tiêu nhóm', en: 'Target', zh: '目标标准' })}</th>
                <th className="p-3 font-bold">{tx({ vi: 'Chuẩn đầu ra bậc kế tiếp & Hành động rèn luyện', en: 'Next-Level Descriptor & Suggested Action', zh: '下一级标准与进阶建议' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {visibleCompetencies.map((c) => (
                <tr key={c.meta.code} className="align-top">
                  <td className="p-3 min-w-[14rem]">
                    <div className="font-bold text-ink-950 dark:text-paper-50">
                      {c.meta.code}. {pick(c.meta.name)}
                    </div>
                    <div className="text-[11px] text-ink-500 mt-0.5">{pick(c.currentDescriptor)}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className="inline-block px-2 py-0.5 rounded text-white font-bold text-[11px]"
                      style={{ backgroundColor: PROFICIENCY_TIERS[c.tier].badgeColor }}
                    >
                      {tx({ vi: `Bậc ${c.achievedLevel}/8`, en: `Lv ${c.achievedLevel}/8`, zh: `第${c.achievedLevel}/8级` })}
                    </span>
                    <div className="text-[11px] text-ink-500 tabular-nums mt-1">{c.score100}/100</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="font-semibold tabular-nums">
                      {tx({ vi: `Bậc ${c.targetLevel}/8`, en: `Lv ${c.targetLevel}/8`, zh: `第${c.targetLevel}/8级` })}
                    </div>
                    <span
                      className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        c.gap <= 0
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {c.gap <= 0
                        ? tx({ vi: 'Đạt chuẩn', en: 'On Target', zh: '已达标' })
                        : tx({ vi: `Cần +${c.gap} bậc`, en: `Gap -${c.gap}`, zh: `差 ${c.gap} 级` })}
                    </span>
                  </td>
                  <td className="p-3 min-w-[18rem] space-y-1">
                    <div className="text-ink-800 dark:text-paper-200">{pick(c.nextTargetDescriptor)}</div>
                    <div className="text-[#146EBE] dark:text-sky-400 font-medium">→ {pick(c.meta.upgradeAction)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Collapsible Habit Reflection & Next-Tier Growth Mirror */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAnswerReview((v) => !v)}
            className="w-full flex items-center justify-between gap-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-4 py-3 text-xs sm:text-sm font-bold text-ink-900 dark:text-paper-100 hover:border-[#146EBE] transition-colors"
          >
            <span>
              {tx({
                vi: `Xem lại thói quen bạn đã chọn & Gợi ý bước chuyển lên trình độ kế tiếp (${visibleReviewQuestions.length} tình huống)`,
                en: `Review your selected habits & next-tier habit progression (${visibleReviewQuestions.length} scenarios)`,
                zh: `回顾您所选的日常习惯及迈向下一阶段的习惯升级对照（${visibleReviewQuestions.length} 个情境）`,
              })}
            </span>
            {showAnswerReview ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
          </button>

          {showAnswerReview && (
            <div className="mt-3 space-y-3">
              {visibleReviewQuestions.map((q) => {
                const pickedIdx = answers[q.id];
                const pickedOpt = typeof pickedIdx === 'number' ? q.options[pickedIdx] : undefined;
                const pickedTierId = pickedOpt ? WEIGHT_TO_TIER_ID[pickedOpt.tierWeight] : 'foundation';
                const pickedTier = PROFICIENCY_TIERS[pickedTierId];
                const nextOpt =
                  pickedOpt && pickedOpt.tierWeight < 4
                    ? q.options.find((o) => o.tierWeight === pickedOpt.tierWeight + 1)
                    : undefined;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#146EBE] dark:text-sky-400">
                        {tx({
                          vi: `Năng lực ${q.competencyCode}`,
                          en: `Competency ${q.competencyCode}`,
                          zh: `子能力 ${q.competencyCode}`,
                        })}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold text-white"
                        style={{ backgroundColor: pickedTier.badgeColor }}
                      >
                        {tx({
                          vi: `Thói quen hiện tại: Trình độ ${pickedTier.name.vi}`,
                          en: `Current habit: ${pickedTier.name.en} Tier`,
                          zh: `当前习惯定位：${pickedTier.name.zh}`,
                        })}
                      </span>
                    </div>

                    <p className="font-semibold text-ink-950 dark:text-paper-50 leading-relaxed">
                      {pick(q.scenario)}
                    </p>

                    {pickedOpt && (
                      <div className="rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/60 p-3 space-y-1">
                        <div className="font-bold text-[#146EBE] dark:text-sky-300">
                          {tx({ vi: 'Mô tả bạn đã chọn:', en: 'Your selected current habit:', zh: '您选择的当前日常做法：' })}
                        </div>
                        <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{pick(pickedOpt.text)}</p>
                      </div>
                    )}

                    {nextOpt && (
                      <div className="rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/60 p-3 space-y-1">
                        <div className="font-bold text-emerald-800 dark:text-emerald-300">
                          {tx({
                            vi: 'Thói quen ở trình độ kế tiếp để bạn tham khảo nâng cấp:',
                            en: 'Next-tier habit reference for progressive growth:',
                            zh: '下一阶段进阶习惯参考：',
                          })}
                        </div>
                        <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{pick(nextOpt.text)}</p>
                      </div>
                    )}

                    <p className="text-[11.5px] text-ink-500 dark:text-ink-400 leading-relaxed">
                      {pick(q.rationale)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Download Report Center (100% Client-Side: PDF, Word, Excel, HTML) */}
      <section
        id="download-report-box"
        className="rounded-2xl border-2 border-[#146EBE]/40 bg-sky-50/60 dark:bg-sky-950/25 p-5 sm:p-7 space-y-5"
      >
        <div className="space-y-1">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
            <Download className="w-5 h-5 text-[#146EBE]" />
            {tx({
              vi: 'Tải Báo cáo Chi tiết & Lộ trình Cá nhân về Máy',
              en: 'Download Your Detailed Report & Learning Roadmap',
              zh: '将详细诊断报告与个人路线图下载到本机',
            })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Bạn có thể điền thêm Họ tên / Đơn vị bên dưới để in lên tiêu đề tệp báo cáo tải về (hoàn toàn không bắt buộc, dữ liệu chỉ chèn vào tệp trên máy bạn và không gửi đi đâu).',
              en: 'Optionally enter your Name or Institution below to personalize the downloaded report header (processed strictly locally on your device, never transmitted).',
              zh: '您可在下方选填姓名或单位以显示在下载报告的抬头中（完全可选，仅在本地写入文件，绝不向服务器发送）。',
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={fullName}
            maxLength={90}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={tx({
              vi: 'Họ và tên người đánh giá (không bắt buộc)',
              en: 'Participant full name (optional)',
              zh: '参与者姓名（可选）',
            })}
            className="w-full rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3.5 py-2.5 text-sm"
            autoComplete="off"
          />
          <input
            type="text"
            value={organization}
            maxLength={100}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={tx({
              vi: 'Trường / Khoa / Lớp / Đơn vị công tác (không bắt buộc)',
              en: 'University / Department / Organization (optional)',
              zh: '学校 / 院系班级 / 工作单位（可选）',
            })}
            className="w-full rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3.5 py-2.5 text-sm"
            autoComplete="off"
          />
        </div>

        <textarea
          rows={2}
          maxLength={1500}
          value={personalGoal}
          onChange={(e) => setPersonalGoal(e.target.value)}
          placeholder={tx({
            vi: 'Mục tiêu phát triển năng lực số trong 3 tháng tới hoặc ghi chú cá nhân cho báo cáo (không bắt buộc)',
            en: 'Your 90-day personal learning goal or reflection note to include in the report (optional)',
            zh: '未来 3 个月的个人数字能力提升目标或报告备注（可选）',
          })}
          className="w-full rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3.5 py-2.5 text-sm"
        />

        {/* Optional BYOK AI Mentor Commentary */}
        <div className="rounded-xl border border-violet-200 dark:border-violet-900/70 bg-white/90 dark:bg-ink-950 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleAskPersonalAi}
              disabled={aiBusy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-400 dark:border-violet-700 text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-xs font-bold disabled:opacity-60"
            >
              {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
              {tx({
                vi: 'Tùy chọn: Thêm lời khuyên cố vấn AI bằng Key cá nhân của bạn',
                en: 'Optional: Add AI Mentor Advice using your personal AI Key',
                zh: '可选：使用您的个人 AI 密钥生成导师深度点评',
              })}
            </button>
            <a
              href="/ai-lab/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#146EBE] hover:underline inline-flex items-center gap-1"
            >
              {tx({ vi: 'Cài đặt AI Key cá nhân', en: 'Configure AI Key', zh: '配置个人 AI 密钥' })}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-ink-500">
            {tx({
              vi: 'Chỉ khi bạn chủ động bấm nút này, điểm số ẩn danh (không gửi họ tên/đơn vị) mới gửi tới nhà cung cấp AI của riêng bạn để đính kèm nhận xét vào báo cáo.',
              en: 'Only when clicked are anonymized scores (never your name or organization) sent to your configured AI provider to include coaching notes.',
              zh: '仅在您主动点击此按钮时，匿名得分数据（绝不含姓名与单位）才会发送至您配置的 AI 服务商并附入报告。',
            })}
          </p>
          {aiAdvice && (
            <div className="rounded-lg bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900 p-3.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
              {aiAdvice.text}
            </div>
          )}
        </div>

        {/* 4 Download Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            disabled={Boolean(exportBusy)}
            onClick={() => handleDownload('pdf')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-60 text-white px-4 py-3.5 text-sm font-bold shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{tx({ vi: 'Tải / Lưu PDF (A4)', en: 'Save / Print PDF (A4)', zh: '导出 / 打印 PDF (A4)' })}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(exportBusy)}
            onClick={() => handleDownload('docx')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] disabled:opacity-60 px-4 py-3.5 text-sm font-bold transition-colors"
          >
            {exportBusy === 'docx' ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            ) : (
              <FileText className="w-4 h-4 text-blue-600" />
            )}
            <span>{tx({ vi: 'Tải Word (.docx)', en: 'Download Word (.docx)', zh: '下载 Word (.docx)' })}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(exportBusy)}
            onClick={() => handleDownload('xlsx')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] disabled:opacity-60 px-4 py-3.5 text-sm font-bold transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{tx({ vi: 'Tải Excel (.xlsx)', en: 'Download Excel (.xlsx)', zh: '下载 Excel (.xlsx)' })}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(exportBusy)}
            onClick={() => handleDownload('html')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] disabled:opacity-60 px-4 py-3.5 text-sm font-bold transition-colors"
          >
            <Download className="w-4 h-4 text-amber-600" />
            <span>{tx({ vi: 'Tải HTML Độc lập', en: 'Standalone HTML', zh: '下载独立 HTML' })}</span>
          </button>
        </div>

        {exportNotice && (
          <p
            className={`text-xs sm:text-sm font-semibold ${
              exportNotice.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {exportNotice.msg}
          </p>
        )}
      </section>
    </div>
  );
};
