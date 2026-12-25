import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Sparkles,
  Send,
  GraduationCap,
  Shield,
  BookOpen,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import {
  clearUserAIConfig,
  callUserAI,
  DEFAULT_MODELS,
  getUserAIConfig,
  saveUserAIConfig,
  testUserAIKey,
} from './userAIService.ts';
import { searchCatalogContext, type RagContextItem } from '../../core/data/catalogSearch.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import type { AIProvider, UserAIConfig } from '../../core/types/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type LabTab = 'copilot' | 'thesis';

export const AILabPage: React.FC = () => {
  const { lang, isEn } = useTranslation();

  useSEO({
    title: tx({ vi: "Trợ lý AI cá nhân & Nghiên cứu | VNEconomics", en: "Personal AI Assistant & Thesis Reviewer | VNEconomics", zh: "个人 AI 助手与毕业论文评审 | VNEconomics" }),
    description: tx({ vi: "Kết nối API Key cá nhân (Gemini, OpenAI, OpenRouter) ngay trên trình duyệt để hỏi đáp kho tri thức VNEconomics và nhận xét khóa luận.", en: "Connect your personal AI API Key (Gemini, OpenAI, OpenRouter) directly in the browser to query VNEconomics knowledge and review research drafts.", zh: "直接在浏览器中连接您的个人 AI API Key（Gemini、OpenAI、OpenRouter），以查询 VNEconomics 知识库并评审研究初稿。" }),
    canonicalPath: '/ai-lab/',
  });

  const [config, setConfig] = useState<UserAIConfig>(() => getUserAIConfig());
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);

  const [activeTab, setActiveTab] = useState<LabTab>('copilot');
  const [question, setQuestion] = useState('');
  const [contexts, setContexts] = useState<RagContextItem[]>([]);
  const [answer, setAnswer] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  const [thesisMode, setThesisMode] = useState<'research' | 'applied'>('research');
  const [thesisDraft, setThesisDraft] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleProviderChange = (provider: AIProvider) => {
    const next = { ...config, provider, model: DEFAULT_MODELS[provider] };
    setConfig(next);
    setTestResult(null);
  };

  const handleSave = () => {
    saveUserAIConfig(config);
    setTestResult({
      ok: true,
      message: isEn
        ? `Configuration saved to ${config.storageMode === 'session' ? 'Session Storage (clears on tab close)' : 'local browser storage'}.`
        : `Đã lưu cấu hình vào ${config.storageMode === 'session' ? 'Session (tự xóa khi đóng tab)' : 'trình duyệt cục bộ'}.`,
    });
  };

  const handleTest = async () => {
    setTesting(true);
    saveUserAIConfig(config);
    const res = await testUserAIKey(config);
    setTestResult(res);
    setTesting(false);
  };

  const handleClear = () => {
    clearUserAIConfig();
    const reset: UserAIConfig = {
      provider: 'gemini',
      model: DEFAULT_MODELS.gemini,
      apiKey: '',
      storageMode: 'local',
    };
    setConfig(reset);
    setTestResult({
      ok: true,
      message: tx({ vi: "Đã xóa API Key khỏi trình duyệt.", en: "API Key removed from browser.", zh: "已从浏览器中移除 API Key。" }),
    });
  };

  const handleAskCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoadingAi(true);
    setAiError('');
    setAnswer('');

    const matched = searchCatalogContext(question, 5, lang);
    setContexts(matched);

    if (!config.apiKey.trim()) {
      setLoadingAi(false);
      setAiError(
        tx({ vi: "Đã lọc sẵn các tài liệu khớp nhất ở bên dưới. Hãy dán 1 mã Gemini API Key miễn phí ở khung bên trái để AI tổng hợp câu trả lời chi tiết!", en: "Showing matching VNEconomics articles below. Paste a free Gemini API Key on the left to let AI synthesize a full answer!", zh: "下方已显示匹配的 VNEconomics 文章。在左侧粘贴免费的 Gemini API Key，让 AI 综合生成完整回答！" }),
      );
      return;
    }

    const contextBlock =
      matched.length > 0
        ? matched
            .map((m, i) => `[${i + 1}] (${m.kind}) ${m.title} — URL: ${m.url}\n${tx({ vi: "Tóm tắt", en: "Summary", zh: "摘要" })}: ${m.snippet}`)
            .join('\n\n')
        : tx({ vi: "Không tìm thấy bài trùng khớp trực tiếp trong chỉ mục; hãy trả lời theo kiến thức kinh tế số chuẩn xác.", en: "No exact match found in the index; answer rigorously using authoritative digital economics principles.", zh: "索引中未找到精确匹配；请使用权威的数字经济原理进行严谨回答。" });

    try {
      const reply = await callUserAI({
        prompt: isEn
          ? `User Question: "${question}"\n\nRetrieved Context from VNEconomics Knowledge Base:\n${contextBlock}\n\nInstructions: Reply clearly in pure English using structured bullet points and cite relevant source titles from the context above.`
          : `Câu hỏi của người dùng: "${question}"\n\nNgữ cảnh trích xuất từ kho tri thức VNEconomics:\n${contextBlock}\n\nYêu cầu: Trả lời rõ ràng, có cấu trúc gạch đầu dòng và nhắc tên tài liệu liên quan từ ngữ cảnh trên.`,
      });
      setAnswer(reply);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : tx({ vi: "Lỗi gọi AI", en: "AI request error", zh: "AI 请求错误" }));
    } finally {
      setLoadingAi(false);
    }
  };

  const handleReviewThesis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thesisDraft.trim()) return;
    setLoadingAi(true);
    setAiError('');
    setAnswer('');

    const rubric = isEn
      ? thesisMode === 'research'
        ? 'You are an undergraduate Thesis Advisor reviewing an Empirical Research Thesis (university graduation level, constructive rather than overly punitive Q1 journal gatekeeping). Evaluate: (1) Clarity of research gap & questions, (2) Model logic & hypotheses, (3) Scales & empirical tests, (4) Academic tone. Classify issues by Major / Moderate / Minor severity and give specific rewrite suggestions.'
        : 'You are an Applied Business Thesis Examiner reviewing an Enterprise Case Report (Theoretical Framework - Current Situation - Proposed Solutions). Evaluate: (1) Link between theory and company evidence, (2) Data & metrics rigor, (3) Actionability of solutions (goals, resources, timeline), (4) Report style. Classify issues by severity and suggest concrete fixes.'
      : thesisMode === 'research'
        ? 'Bạn là Giảng viên hướng dẫn chấm Khóa luận tốt nghiệp hướng NGHIÊN CỨU ĐỊNH LƯỢNG (chuẩn đại học, không đòi hỏi quá khắt khe như tạp chí Q1). Đánh giá: (1) Tính rõ ràng của khoảng trống & câu hỏi nghiên cứu, (2) Logic mô hình & giả thuyết, (3) Thang đo & phương pháp kiểm định, (4) Văn phong học thuật. Phân loại vấn đề theo mức Nghiêm trọng / Trung bình / Nhẹ và gợi ý câu sửa cụ thể.'
        : 'Bạn là Giảng viên phản biện Khóa luận tốt nghiệp hướng ỨNG DỤNG (Cơ sở lý luận - Thực trạng tại doanh nghiệp - Giải pháp). Đánh giá: (1) Sự gắn kết giữa lý luận và thực trạng, (2) Số liệu minh chứng tại doanh nghiệp, (3) Tính khả thi của giải pháp (mục tiêu, nguồn lực, lộ trình), (4) Văn phong báo cáo. Chấm mức độ từng lỗi và đề xuất cách sửa cụ thể cho sinh viên.';

    try {
      const reply = await callUserAI({
        systemPrompt: rubric,
        prompt: isEn
          ? `Review this thesis excerpt / draft in English:\n\n${thesisDraft.slice(0, 12000)}`
          : `Hãy nhận xét đoạn/bản thảo khóa luận sau:\n\n${thesisDraft.slice(0, 12000)}`,
        maxTokens: 1600,
      });
      setAnswer(reply);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : tx({ vi: "Lỗi gọi AI", en: "AI request error", zh: "AI 请求错误" }));
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-editorial-teal/10 text-editorial-teal dark:bg-emerald-500/15 dark:text-emerald-300">
          <Sparkles className="w-3.5 h-3.5" />
          {tx({ vi: "Trợ lý AI Cá nhân • Miễn phí & Bảo mật", en: "Personal AI Assistant • Free & Private", zh: "个人 AI 助手 • 免费且私密" })}
        </span>
        <h1 className="font-serif text-3xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: "Trợ lý AI Hỏi đáp & Nhận xét Khóa luận", en: "VNEconomics AI Assistant & Thesis Reviewer", zh: "VNEconomics AI 助手与毕业论文评审" })}
        </h1>
        <p className="text-sm text-ink-600 dark:text-ink-400 max-w-3xl">
          {tx({ vi: "Chỉ cần dán mã khóa AI miễn phí từ Google Gemini (hoặc OpenAI) một lần. Mã khóa được giữ 100% trên trình duyệt của bạn, không gửi lên máy chủ để đảm bảo riêng tư tuyệt đối.", en: "Connect your own free Google Gemini (or OpenAI) key once — your key stays 100% inside your browser so your drafts and questions remain private.", zh: "只需一次配置您的免费 Google Gemini（或 OpenAI）密钥 — 密钥 100% 保存在您的浏览器中，确保您的初稿和提问绝对隐私。" })}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Simple 2-Step Key Setup */}
        <section className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-ink-950 dark:text-paper-50">
              <KeyRound className="w-4 h-4 text-editorial-teal" />
              {tx({ vi: "Kết nối Trợ lý AI trong 30 giây", en: "Connect Your AI in 30s", zh: "30 秒连接您的 AI" })}
            </div>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#146EBE] hover:underline"
            >
              <span>{tx({ vi: "Lấy Key miễn phí", en: "Get Free Key", zh: "获取免费密钥" })}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-700 dark:text-ink-400">
              {tx({ vi: "1. Chọn nền tảng AI", en: "1. Choose AI Provider", zh: "1. 选择 AI 提供商" })}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['gemini', 'openai', 'openrouter'] as AIProvider[]).map((pv) => (
                <button
                  key={pv}
                  type="button"
                  onClick={() => handleProviderChange(pv)}
                  className={`py-2 px-1.5 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold border transition-colors truncate ${
                    config.provider === pv
                      ? 'border-editorial-teal bg-editorial-teal/10 text-editorial-teal dark:text-emerald-300'
                      : 'border-paper-300 dark:border-ink-700 text-ink-700 dark:text-ink-400'
                  }`}
                >
                  {pv === 'gemini' ? (tx({ vi: "Gemini (Miễn phí)", en: "Gemini (Free)", zh: "Gemini（免费）" })) : pv === 'openai' ? 'OpenAI' : 'OpenRouter'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="vne-ai-key" className="text-xs font-semibold text-ink-700 dark:text-ink-400">
              {tx({ vi: "2. Dán mã API Key của bạn", en: "2. Paste Your API Key", zh: "2. 粘贴您的 API Key" })}
            </label>
            <input
              id="vne-ai-key"
              type="password"
              placeholder={tx({ vi: "Dán mã AIza... hoặc sk-... vào đây", en: "Paste AIza... or sk-... here", zh: "在此粘贴 AIza... 或 sk-..." })}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm font-mono"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-paper-100"
          >
            <span>{tx({ vi: "Tùy chọn nâng cao (Chọn Model & Cách lưu)", en: "Advanced options (Model & Browser storage)", zh: "高级选项（模型与浏览器存储）" })}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>

          {showAdvanced && (
            <div className="space-y-3 p-3 rounded-xl bg-paper-100/70 dark:bg-ink-950/60 border border-paper-200 dark:border-ink-800">
              <div className="space-y-1">
                <label htmlFor="vne-ai-model" className="text-xs font-semibold text-ink-700 dark:text-ink-400">
                  {tx({ vi: "Phiên bản Model", en: "AI Model ID", zh: "AI 模型 ID" })}
                </label>
                <input
                  id="vne-ai-model"
                  type="text"
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink-700 dark:text-ink-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-editorial-teal" />
                  {tx({ vi: "Cách lưu trên máy", en: "Storage Mode", zh: "存储模式" })}
                </label>
                <select
                  value={config.storageMode}
                  onChange={(e) => setConfig({ ...config, storageMode: e.target.value as 'local' | 'session' })}
                  className="w-full px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 text-xs"
                >
                  <option value="local">
                    {tx({ vi: "Ghi nhớ trên máy cá nhân (localStorage)", en: "Remember on my device (localStorage)", zh: "在我的设备上记住（localStorage）" })}
                  </option>
                  <option value="session">
                    {tx({ vi: "Tự xóa khi đóng tab (dùng máy công cộng)", en: "Forget when closing tab (public PC)", zh: "关闭标签页时忘记（公共电脑）" })}
                  </option>
                </select>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold transition-colors"
            >
              {tx({ vi: "Lưu Key", en: "Save Key", zh: "保存密钥" })}
            </button>
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="px-4 py-2 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:border-editorial-teal disabled:opacity-50"
            >
              {testing ? (tx({ vi: "Đang kiểm tra...", en: "Testing...", zh: "测试中..." })) : tx({ vi: "Kiểm tra kết nối", en: "Test Connection", zh: "测试连接" })}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {tx({ vi: "Xóa Key", en: "Clear Key", zh: "清除密钥" })}
            </button>
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                testResult.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
              }`}
            >
              {testResult.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950/70 border border-paper-300 dark:border-ink-800 text-xs space-y-1.5 text-ink-600 dark:text-ink-400">
            <div className="font-semibold text-ink-900 dark:text-paper-100">
              {tx({ vi: "3 bước lấy Gemini API Key miễn phí:", en: "3 steps to get a free Gemini API Key:", zh: "获取免费 Gemini API Key 的 3 步流程：" })}
            </div>
            <p>
              {tx({ vi: "1. Truy cập Google AI Studio (aistudio.google.com) và đăng nhập Gmail.", en: "1. Visit Google AI Studio (aistudio.google.com) and sign in with Gmail.", zh: "1. 访问 Google AI Studio (aistudio.google.com) 并登录 Gmail。" })}
            </p>
            <p>
              {isEn ? (
                <>2. Select <strong>Get API key → Create API key</strong>.</>
              ) : (
                <>2. Chọn mục <strong>Get API key → Create API key</strong>.</>
              )}
            </p>
            <p>
              {isEn ? (
                <>3. Paste the key above and click <strong>Test Connection</strong>.</>
              ) : (
                <>3. Dán khóa vào ô trên và bấm <strong>Kiểm tra kết nối</strong>.</>
              )}
            </p>
          </div>
        </section>

        {/* Right: Copilot + Thesis Assistant */}
        <section className="lg:col-span-7 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-5">
          <div className="flex gap-2 border-b border-paper-200 dark:border-ink-800 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('copilot')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${
                activeTab === 'copilot'
                  ? 'bg-[#146EBE] text-white'
                  : 'text-ink-600 dark:text-ink-400 hover:bg-paper-200 dark:hover:bg-ink-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {tx({ vi: "Hỏi đáp Tri thức VNE bằng AI", en: "VNE AI Knowledge Assistant", zh: "VNE AI 知识助手" })}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('thesis')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${
                activeTab === 'thesis'
                  ? 'bg-[#146EBE] text-white'
                  : 'text-ink-600 dark:text-ink-400 hover:bg-paper-200 dark:hover:bg-ink-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              {tx({ vi: "Trợ lý Nhận xét Khóa luận (AI Skills)", en: "Thesis Review Assistant (AI Skills)", zh: "毕业论文评审助手（AI 技能市场）" })}
            </button>
          </div>

          {activeTab === 'copilot' ? (
            <form onSubmit={handleAskCopilot} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-700 dark:text-ink-400">
                  {tx({ vi: "Hỏi bất kỳ điều gì trên kho 216 bài viết, 129 sách, 10 khóa học & 219 thuật ngữ", en: "Ask anything across 216 articles, 129 books, 10 courses & 219 lexicon terms", zh: "检索 216 篇文章、129 本图书、10 门课程和 219 个词条" })}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      tx({ vi: "Ví dụ: dRep trên Cardano là gì? Hoặc tài liệu AI Marketing nào nên đọc?", en: "Example: What is a Cardano dRep? Or which AI Marketing books should I read?", zh: "示例：什么是 Cardano dRep？或者我该读哪些 AI 营销书籍？" })
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={loadingAi}
                    className="px-4 py-2.5 rounded-xl bg-editorial-teal text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {loadingAi ? (tx({ vi: "Đang xử lý...", en: "Thinking...", zh: "思考中..." })) : tx({ vi: "Hỏi AI", en: "Ask AI", zh: "向 AI 提问" })}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(isEn
                    ? ['What is Cardano dRep?', 'Digital Economy pillars', 'How to start DeFi safely?']
                    : ['dRep trên Cardano là gì?', 'Các trụ cột Kinh tế số', 'Tài liệu AI Marketing hay']
                  ).map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setQuestion(sample)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-paper-100 dark:bg-ink-800 hover:border-[#146EBE] border border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              {contexts.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-ink-500 dark:text-ink-400">
                    {isEn
                      ? `Extracted Context from VNEconomics (${contexts.length} top matches):`
                      : `Ngữ cảnh trích xuất từ VNEconomics (${contexts.length} nguồn khớp nhất):`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {contexts.map((ctx) => (
                      <Link
                        key={ctx.url}
                        to={ctx.url}
                        className="p-2.5 rounded-lg border border-paper-300 dark:border-ink-800 bg-paper-100 dark:bg-ink-950/60 hover:border-editorial-teal text-xs"
                      >
                        <div className="font-semibold text-ink-900 dark:text-paper-100 line-clamp-1">{ctx.title}</div>
                        <div className="text-[11px] text-editorial-teal font-mono mt-0.5">{ctx.url}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleReviewThesis} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setThesisMode('research')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    thesisMode === 'research'
                      ? 'border-editorial-teal bg-editorial-teal/10 text-editorial-teal'
                      : 'border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {tx({ vi: "Khóa luận Hướng Nghiên cứu", en: "Research-Oriented Thesis", zh: "研究型毕业论文" })}
                </button>
                <button
                  type="button"
                  onClick={() => setThesisMode('applied')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    thesisMode === 'applied'
                      ? 'border-editorial-teal bg-editorial-teal/10 text-editorial-teal'
                      : 'border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {tx({ vi: "Khóa luận Hướng Ứng dụng (Doanh nghiệp)", en: "Applied Enterprise Thesis", zh: "应用型企业毕业论文" })}
                </button>
              </div>
              <textarea
                rows={6}
                value={thesisDraft}
                onChange={(e) => setThesisDraft(e.target.value)}
                placeholder={
                  tx({ vi: "Dán tóm tắt đề cương, câu hỏi nghiên cứu, mô hình giả thuyết hoặc phần thực trạng/giải pháp khóa luận vào đây...", en: "Paste your proposal abstract, research questions, hypotheses model, or enterprise case solutions here...", zh: "在此粘贴您的开题摘要、研究问题、假设模型或企业案例解决方案..." })
                }
                className="w-full p-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm"
              />
              <button
                type="submit"
                disabled={loadingAi}
                className="px-4 py-2.5 rounded-xl bg-editorial-teal text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingAi
                  ? tx({ vi: "Đang phản biện...", en: "Reviewing...", zh: "评审中..." })
                  : tx({ vi: "Nhận xét bản thảo bằng AI Key của bạn", en: "Review Draft with Your AI Key", zh: "使用您的 AI 密钥评审初稿" })}
              </button>
            </form>
          )}

          {aiError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {aiError}
            </div>
          )}

          {answer && (
            <div className="p-5 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100 dark:bg-ink-950/70 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-editorial-teal">
                {tx({ vi: "Kết quả phân tích AI", en: "AI Analysis Output", zh: "AI 分析输出" })}
              </div>
              <div className="text-sm text-ink-800 dark:text-paper-200 whitespace-pre-wrap leading-relaxed">{answer}</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
