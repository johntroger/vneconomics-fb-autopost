import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Filter,
  FlaskConical,
  HelpCircle,
  KeyRound,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Terminal,
  Unlock,
  X,
} from 'lucide-react';
import { resolveMediaUrl } from '../../core/data/catalogService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getPointsState, getResourcePointCost, isItemUnlocked, unlockItemWithPoints } from '../game/vneGameService.ts';
import {
  getLocalizedSkillCategories,
  getLocalizedSkills,
  MARKETPLACE_FAQS,
  SKILL_DIFFICULTY_LABELS,
  type AISkillItem,
  type SkillDifficulty,
} from './aiSkillsData.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { applyZhSkillsOverlay, useZhSkillsData } from '../../core/data/zhCatalogExtras.ts';
import {
  AGENT_LABELS,
  AGENT_ORDER,
  BADGE_LABELS,
  BADGE_ORDER,
  DIFFICULTY_ORDER,
  EMPTY_FILTERS,
  FILTER_PARAM_KEYS,
  LANG_LABELS,
  LANG_ORDER,
  LICENSE_LABELS,
  LICENSE_ORDER,
  NEED_LABELS,
  NEED_ORDER,
  ORIGIN_LABELS,
  ORIGIN_ORDER,
  SORT_LABELS,
  SORT_ORDER,
  STAR_LABELS,
  STAR_ORDER,
  activeFilterCount,
  buildItemMeta,
  facetCounts,
  matchesFilters,
  parseFilters,
  serializeFilters,
  sortItems,
  toggleValue,
  type FacetKey,
  type Label3,
  type SkillFilterState,
  type SkillSortMode,
} from './skillFilters.ts';

// 24 chia hết cho 2, 3, 4 cột nên hàng cuối không bị hụt ở máy tính.
const PAGE_SIZE = 24;
const SITE_ORIGIN = 'https://vneconomics.com';

function downloadSkillMarkdown(skill: AISkillItem, _isEn: boolean): void {
  const md = `---
name: ${skill.slug}
description: ${skill.shortDesc}
category: ${skill.categoryName}
author: ${skill.authorOrg}
source_url: ${skill.sourceUrl || `${SITE_ORIGIN}/ai-skills/${skill.slug}/`}
compatible_agents: ${skill.compatibleAgents.join(', ')}
---

# ${skill.title}

> ${skill.tldrAnswer}

${skill.summary}

## ${tx({ vi: "Ứng dụng thực tế", en: "Real-World Applications", zh: "实际应用" })}
${skill.useCases.map((u) => `- ${u}`).join('\n')}

## ${tx({ vi: "Hướng dẫn kích hoạt", en: "Activation Guide", zh: "激活指南" })}
${skill.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

## ${tx({ vi: "Prompt / Lệnh kích hoạt mẫu", en: "Sample Activation Prompt / Command", zh: "激活提示词 / 命令示例" })}
\`\`\`text
${skill.samplePrompt}
\`\`\`
`;
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${skill.slug}-SKILL.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Short display name for cover art: the part of the title before the first colon. */
function shortSkillName(title: string): string {
  const cut = title.split(/[:：]/)[0].trim();
  return cut || title;
}

/** Subtitle after the first colon, or '' when the title has none. */
function skillSubtitle(title: string): string {
  const m = title.match(/[:：](.+)$/);
  return m ? m[1].trim() : '';
}

/**
 * Card heading: the cover already shows the short name, so the card body shows only the
 * subtitle. The full title stays in the heading for screen readers and SEO.
 */
const SkillCardHeading: React.FC<{ title: string; as: 'h2' | 'h3' }> = ({ title, as: Tag }) => {
  const sub = skillSubtitle(title);
  return (
    <Tag className="text-xs sm:text-[13px] font-semibold text-ink-800 dark:text-paper-100 group-hover:text-[#046bd2] line-clamp-2 leading-snug">
      {sub ? (
        <>
          <span className="sr-only">{shortSkillName(title)}: </span>
          {sub}
        </>
      ) : (
        <span className="sr-only">{title}</span>
      )}
    </Tag>
  );
};

const SkillCoverVisual: React.FC<{
  skill: AISkillItem;
  compact?: boolean;
  lang: 'vi' | 'en';
  difficultyLabels?: Partial<Record<SkillDifficulty, string>>;
}> = ({ skill, compact = true, lang, difficultyLabels }) => {
  const diffLabel = difficultyLabels?.[skill.difficulty] || SKILL_DIFFICULTY_LABELS[lang === 'vi' ? 'vi' : 'en'][skill.difficulty] || skill.difficulty;
  return (
    <div
      className={`relative bg-gradient-to-br from-[#1c244b] via-[#1e2d67] to-[#046bd2] overflow-hidden select-none ${
        compact ? 'aspect-[2/1] sm:aspect-video' : 'min-h-[210px] sm:min-h-0 sm:aspect-video flex flex-col'
      }`}
    >
      {/* Subtle technical grid overlay */}
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Top Overlay Badges */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/85 backdrop-blur-sm text-[10px] font-semibold text-white border border-white/15 whitespace-nowrap shrink-0">
          <Bot className="w-3 h-3 text-amber-300 shrink-0" />
          {diffLabel}
        </span>
        {skill.isMakeInVNE ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600/95 text-[10px] font-bold text-white shadow-sm">
            <Sparkles className="w-2.5 h-2.5 text-amber-200" />
            Make-in-VNE
          </span>
        ) : skill.githubStars ? (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-[10px] font-bold text-amber-300 border border-amber-400/30 shadow-sm whitespace-nowrap shrink-0"
            title={skill.githubStarsAsOf ? `GitHub Stars (${skill.githubStarsAsOf})` : 'GitHub Stars'}
          >
            <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 shrink-0" />
            {skill.githubStars}
            {!compact && skill.githubStarsAsOf ? ` (${skill.githubStarsAsOf})` : ''}
          </span>
        ) : null}
      </div>

      {/* Center Graphic Typography */}
      <div className={`relative z-10 flex flex-col justify-center px-3.5 ${compact ? 'h-full pt-6 pb-7' : 'flex-1 h-full pt-11 pb-10 px-5 sm:px-6'}`}>
        {compact ? (
          <>
            <div className="text-[9px] font-semibold uppercase tracking-wide text-sky-200/90 truncate mb-1">
              {skill.categoryName}
            </div>
            <div className="font-extrabold text-white leading-snug tracking-tight drop-shadow-sm text-sm sm:text-base line-clamp-2">
              {shortSkillName(skill.title)}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="px-1.5 py-0.5 rounded bg-white/15 text-[9px] font-semibold text-sky-100 border border-white/15 truncate max-w-[220px]">
                {skill.categoryName}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-[9px] font-bold text-amber-200 border border-amber-300/30 whitespace-nowrap">
                {`${getResourcePointCost(skill.pointsCost)} VNE`}
              </span>
            </div>
            <div className="font-extrabold text-white leading-snug tracking-tight drop-shadow-sm text-xl sm:text-2xl line-clamp-2">
              {shortSkillName(skill.title)}
            </div>
            {skillSubtitle(skill.title) && (
              <div className="text-xs sm:text-sm text-sky-100/90 leading-snug mt-1 line-clamp-2">{skillSubtitle(skill.title)}</div>
            )}
            <div className="text-[10px] text-sky-100/80 mt-0.5 truncate">
              Agent: {skill.compatibleAgents.slice(0, 3).join(' • ')}
            </div>
          </>
        )}
      </div>

      {/* Bottom Overlay Badges & Watermark */}
      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10">
        <div className="flex items-center gap-1 shrink-0">
          {skill.isRecommended && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#046bd2]/95 text-[9px] font-bold text-white border border-white/20 whitespace-nowrap">
              <Sparkles className="w-2.5 h-2.5 text-amber-300 shrink-0" />
              {tx({ vi: "Khuyên dùng", en: "Recommended", zh: "推荐" })}
            </span>
          )}
          {skill.isAcademicEEAT && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-700/90 text-[9px] font-bold text-white border border-white/20 whitespace-nowrap">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-200 shrink-0" />
              EEAT
            </span>
          )}
        </div>
        {!compact && (
          <span className="text-[8px] font-bold tracking-widest uppercase text-white/60 whitespace-nowrap">
            VNECONOMICS.COM
          </span>
        )}
      </div>
    </div>
  );
};

const SkillInstallGuideSection: React.FC<{ isEn: boolean; compact?: boolean }> = ({
  isEn,
  compact = false,
}) => {
  const [activeTab, setActiveTab] = useState<'gemini' | 'chatgpt' | 'claude' | 'cli'>('gemini');
  const [copiedStarter, setCopiedStarter] = useState(false);

  const starterWrapper = tx({ vi: "Hãy đọc kỹ và tuân thủ tuyệt đối bộ quy tắc SKILL.md tôi dán/đính kèm dưới đây. Xác nhận đã nạp xong vai trò và quy trình, sau đó chờ tôi gửi tài liệu hoặc yêu cầu cụ thể.", en: "Read and strictly follow the SKILL.md rules pasted/attached below. Confirm you have loaded the role and workflow, then wait for my document or task.", zh: "请阅读并严格遵守下方粘贴/附加的 SKILL.md 规则。确认您已加载角色和工作流，然后等待我的文档或任务。" });

  const tabs: Array<{ id: 'gemini' | 'chatgpt' | 'claude' | 'cli'; label: string; badge: string }> = [
    { id: 'gemini', label: 'Google Gemini (Web)', badge: 'Skills (/ & @)' },
    { id: 'chatgpt', label: 'ChatGPT (Web)', badge: 'Skills / Projects' },
    { id: 'claude', label: 'Claude (Web)', badge: 'Skills / Projects' },
    { id: 'cli', label: tx({ vi: "IDE / CLI Agents", en: "IDE / CLI Agents", zh: "IDE / CLI 智能体" }), badge: 'Antigravity • Cursor' },
  ];

  const guideContent: Record<
    'gemini' | 'chatgpt' | 'claude' | 'cli',
    { title: string; summary: string; steps: string[]; tip: string }
  > = isEn
    ? {
        gemini: {
          title: 'How to install a GitHub Skill (SKILL.md) into Google Gemini Web (gemini.google.com)',
          summary:
            'Google has replaced standalone Gems with native Skills built on the open SKILL.md standard—letting you invoke and stack multiple skills directly inside any normal Gemini chat.',
          steps: [
            'Open the official GitHub link of the Skill (or extract the downloaded .zip), click the SKILL.md file, and click "Copy raw file" (or download the .md file).',
            'Open gemini.google.com -> go to the Skills menu (or Settings -> Skills) -> click "Create Skill".',
            'Name your Skill (e.g., "Q1 Paper Reviewer"), paste the SKILL.md content into the instructions box, and attach any companion reference files from Google Drive or your device.',
            'Save it. In any chat—new or existing—simply type `/` or `@` followed by the Skill name to trigger it (you can stack multiple Skills in one prompt).',
          ],
          tip: 'Quick shortcut: in any Gemini chat, paste the SKILL.md text (or paste the GitHub link directly if web search is enabled) with the starter prompt below.',
        },
        chatgpt: {
          title: 'How to install a GitHub Skill (SKILL.md) into ChatGPT Web (chatgpt.com)',
          summary:
            'OpenAI retired standalone Custom GPTs in favor of modular Skills / Plugins and ChatGPT Projects—making SKILL.md files portable directly into your workspace.',
          steps: [
            'Open the GitHub link -> open SKILL.md -> click "Copy raw file" (or click Code -> Download ZIP on GitHub to grab all files).',
            'Method 1 (ChatGPT Skills / Plugins): Open Skills in your ChatGPT workspace -> create a new Skill -> paste the SKILL.md content into Instructions and upload any companion scripts (.py) or docs as Reference files.',
            'Method 2 (ChatGPT Projects): Click "New Project" in the left sidebar -> paste SKILL.md into "Project Instructions" and upload extra files under "Project Files".',
            'Open a chat inside that Project or invoke your Skill directly, attach your draft/spreadsheet, and run the workflow.',
          ],
          tip: 'On ChatGPT Free: click the "+" button in any new chat, upload the SKILL.md or .zip file directly, and send the starter prompt below.',
        },
        claude: {
          title: 'How to install a GitHub Skill (SKILL.md) into Claude Web (claude.ai)',
          summary:
            'Claude natively supports the SKILL.md standard via Customize -> Skills as well as Claude Projects.',
          steps: [
            'Download the Skill .zip (Make-in-VNE or GitHub Code -> Download ZIP), or open SKILL.md on GitHub and copy its raw text.',
            'Method 1 (Native Skills): In claude.ai, open Settings / Customize -> Skills -> upload the Skill .zip or SKILL.md folder.',
            'Method 2 (Claude Projects): Create a new Project -> paste SKILL.md into "Project Instructions" and upload any companion references into "Project Knowledge".',
            'Attach your thesis, financial sheet, or draft inside that Project and invoke `/skill-name` or ask Claude to execute.',
          ],
          tip: 'Claude Skills use progressive loading—instructions stay compact until triggered, saving context tokens across long sessions.',
        },
        cli: {
          title: 'How to install into Antigravity, Claude Code, Cursor & Codex (1-Line CLI)',
          summary:
            'Desktop/IDE coding agents read local .skills directories and support the open `npx skills add` installer directly.',
          steps: [
            'Unlock the Skill to reveal its CLI command (for example: `npx skills add obra/superpowers`).',
            'Run that command in your project terminal—it auto-detects Antigravity, Claude Code, Cursor, and Codex.',
            'Or manually copy the extracted Skill folder into `.claude/skills/`, `.gemini/skills/`, or `.cursor/skills/`.',
            'Mention the task in chat; the agent dynamically loads SKILL.md only when needed.',
          ],
          tip: 'Never load 50+ skills into one workspace at once—keep only the 3–5 skills active for your current project.',
        },
      }
    : {
        gemini: {
          title: 'Cách cài đặt Skill từ link GitHub vào Google Gemini bản Web (gemini.google.com)',
          summary:
            'Google đã chuyển đổi Gems cũ sang hệ thống Skills chuẩn mở (SKILL.md), cho phép bạn gọi và kết hợp nhiều Skill ngay trong khung chat Gemini bình thường.',
          steps: [
            'Mở link GitHub chính thức của Skill (hoặc giải nén file .zip vừa tải), bấm vào tệp SKILL.md rồi bấm biểu tượng "Copy raw file" (sao chép toàn bộ nội dung).',
            'Truy cập gemini.google.com -> mở mục Skills (hoặc Cài đặt -> Skills) -> chọn tạo Skill mới.',
            'Đặt tên Skill (ví dụ: "Phản biện Q1"), dán toàn bộ nội dung SKILL.md vào phần hướng dẫn và đính kèm thêm tài liệu tham chiếu từ máy hoặc Google Drive nếu có.',
            'Lưu lại. Khi chat ở bất kỳ cuộc hội thoại nào, chỉ cần gõ `/` hoặc `@` kèm tên Skill để gọi (có thể gọi chồng nhiều Skill cùng lúc).',
          ],
          tip: 'Mẹo dùng nhanh: mở một cuộc trò chuyện mới trên Gemini, dán thẳng nội dung SKILL.md (hoặc dán link GitHub nếu đang bật tìm kiếm web) kèm câu lệnh mồi bên dưới.',
        },
        chatgpt: {
          title: 'Cách cài đặt Skill từ link GitHub vào ChatGPT bản Web (chatgpt.com)',
          summary:
            'OpenAI đã ngừng mô hình Custom GPTs cũ để chuyển sang hệ thống Skills / Plugins và ChatGPT Projects — rất thuận tiện để nạp trực tiếp chuẩn SKILL.md.',
          steps: [
            'Mở link GitHub -> bấm vào file SKILL.md -> bấm "Copy raw file" (hoặc bấm nút xanh Code -> Download ZIP để tải cả thư mục về máy).',
            'Cách 1 (ChatGPT Skills / Plugins): Vào mục Skills trong tài khoản ChatGPT -> tạo Skill mới -> dán nội dung SKILL.md vào phần Instructions và tải các file phụ trợ/script (.py) vào Reference files.',
            'Cách 2 (ChatGPT Projects): Chọn "New Project" ở thanh bên trái -> dán nội dung SKILL.md vào "Project Instructions" và tải tài liệu đính kèm vào "Project Files".',
            'Mở khung chat trong Project hoặc gọi Skill vừa tạo, đính kèm bài viết/bảng số liệu và yêu cầu thực thi.',
          ],
          tip: 'Nếu dùng ChatGPT bản Miễn phí (Free): bấm dấu "+" trong khung chat mới, tải thẳng file SKILL.md hoặc file .zip lên rồi gửi kèm câu lệnh mồi bên dưới.',
        },
        claude: {
          title: 'Cách cài đặt Skill từ link GitHub vào Claude bản Web (claude.ai)',
          summary:
            'Claude là nền tảng khai sinh chuẩn SKILL.md nên hỗ trợ cực tốt qua cả tính năng Skills (Customize) lẫn Claude Projects.',
          steps: [
            'Tải file .zip (gói Make-in-VNE hoặc bấm Code -> Download ZIP trên GitHub), hoặc mở SKILL.md trên GitHub và sao chép nội dung.',
            'Cách 1 (Upload trực tiếp Skills): Trong claude.ai, vào Customize -> Skills -> tải lên file .zip hoặc thư mục chứa SKILL.md.',
            'Cách 2 (Claude Projects): Tạo một Project mới -> dán nội dung SKILL.md vào phần "Project Instructions" và tải các file phụ trợ vào "Project Knowledge".',
            'Mở cuộc trò chuyện trong Project đó, đính kèm bài viết/số liệu và gõ `/ten-skill` hoặc yêu cầu Claude thực hiện.',
          ],
          tip: 'Skills trên Claude nạp theo ngữ cảnh (progressive loading), giúp tiết kiệm token khi làm việc với bản thảo dài.',
        },
        cli: {
          title: 'Cách cài đặt vào Antigravity, Claude Code, Cursor & Codex (1 dòng lệnh)',
          summary:
            'Các AI Coding Agent trên máy tính đọc trực tiếp thư mục chứa SKILL.md và hỗ trợ cài tự động qua `npx skills add`.',
          steps: [
            'Mở khóa Skill trên sàn để lấy lệnh CLI chuẩn (ví dụ: `npx skills add obra/superpowers`).',
            'Mở Terminal trong thư mục dự án và chạy lệnh trên — công cụ sẽ tự nhận diện Antigravity, Claude Code, Cursor hoặc Codex.',
            'Hoặc copy thủ công thư mục Skill vào `.claude/skills/`, `.gemini/skills/` hay `.cursor/skills/`.',
            'Ra lệnh bằng ngôn ngữ tự nhiên; Agent sẽ tự động nạp đúng SKILL.md khi gặp tác vụ tương ứng.',
          ],
          tip: 'Chỉ nên kích hoạt 3–5 Skills liên quan trực tiếp đến dự án hiện tại để giữ tốc độ phản hồi nhanh và chính xác.',
        },
      };

  const active = guideContent[activeTab];

  const handleCopyStarter = () => {
    navigator.clipboard?.writeText(starterWrapper);
    setCopiedStarter(true);
    setTimeout(() => setCopiedStarter(false), 2000);
  };

  return (
    <section
      id="huong-dan-cai-dat"
      className={`rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 ${
        compact ? 'p-5 sm:p-6' : 'p-5 sm:p-7'
      } space-y-5`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#046bd2] dark:text-sky-400">
            <BookOpen className="w-3.5 h-3.5" />
            {tx({ vi: "Hướng dẫn cho người mới • Bản Web & IDE", en: "Beginner Friendly Guide • Web & IDE", zh: "新手友好指南 • 网页与 IDE" })}
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50">
            {tx({ vi: "Hướng dẫn Dán Link GitHub & Dùng AI Skill trên Gemini, ChatGPT, Claude (Bản Web)", en: "How to Use a GitHub Skill Link in Gemini, ChatGPT & Claude Web", zh: "如何在 Gemini、ChatGPT 和 Claude 网页版中使用 GitHub 技能链接" })}
          </h2>
        </div>
      </div>

      {/* Platform Tabs */}
      <div className="flex gap-2 overflow-x-auto sm:flex-wrap border-b border-slate-200 dark:border-ink-800 pb-3 -mx-1 px-1">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                isSelected
                  ? 'bg-[#046bd2] text-white border-[#046bd2] shadow-sm'
                  : 'bg-slate-50 dark:bg-ink-950 text-ink-700 dark:text-ink-300 border-slate-200 dark:border-ink-800 hover:border-[#046bd2]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Guide Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm sm:text-base font-extrabold text-ink-950 dark:text-paper-50">{active.title}</h3>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 leading-relaxed">{active.summary}</p>
          <ol className="space-y-2.5 pt-1">
            {active.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5 text-xs text-ink-800 dark:text-ink-200">
                <span className="w-5 h-5 rounded-full bg-[#046bd2] text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                  {i + 1}
                </span>
                <span className="pt-0.5 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-1.5">
            <div className="text-xs font-bold text-[#046bd2] dark:text-sky-400">
              {tx({ vi: "Mẹo dùng nhanh trên trình duyệt", en: "Pro Tip for Web Users", zh: "网页用户专业提示" })}
            </div>
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{active.tip}</p>
          </div>

          <div className="rounded-xl bg-slate-950 text-slate-100 p-4 space-y-2.5 border border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {tx({ vi: "Câu lệnh mồi (Dán trước khi chạy Skill)", en: "Starter Prompt (Copy & Paste First)", zh: "起始提示词（请先复制并粘贴）" })}
              </span>
              <button
                type="button"
                onClick={handleCopyStarter}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white"
              >
                {copiedStarter ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedStarter ? (tx({ vi: "Đã chép!", en: "Copied!", zh: "已复制！" })) : tx({ vi: "Sao chép", en: "Copy", zh: "复制" })}
              </button>
            </div>
            <p className="font-mono text-[11px] leading-relaxed text-slate-200 bg-black/40 p-3 rounded-lg border border-white/10">
              {starterWrapper}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const SkillDetailView: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, isEn } = useTranslation();
  const biLang: 'vi' | 'en' = lang === 'vi' ? 'vi' : 'en';
  const zhSkills = useZhSkillsData(lang === 'zh');
  const difficultyLabels = useMemo(
    () => ({ ...SKILL_DIFFICULTY_LABELS[biLang], ...(zhSkills?.difficultyLabels || {}) }),
    [biLang, zhSkills],
  );
  const skillsCatalog = useMemo(
    () => applyZhSkillsOverlay(getLocalizedSkills(biLang), zhSkills),
    [biLang, zhSkills],
  );
  const skill = skillsCatalog.find((s) => s.slug === slug);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [unlocked, setUnlocked] = useState(() => (skill ? isItemUnlocked(`skill_${skill.slug}`) : false));
  const [statusMsg, setStatusMsg] = useState('');

  const detailJsonLd = useMemo(() => {
    if (!skill) return undefined;
    const pageUrl = `${SITE_ORIGIN}/ai-skills/${skill.slug}/`;
    const schemas: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: skill.title,
        description: skill.tldrAnswer,
        url: pageUrl,
        ...(skill.sourceUrl ? { codeRepository: skill.sourceUrl } : {}),
        license: skill.license,
        author: {
          '@type': 'Organization',
          name: skill.authorOrg,
        },
        publisher: {
          '@type': 'Organization',
          name: 'VNEconomics',
          url: SITE_ORIGIN,
        },
        programmingLanguage: skill.compatibleAgents,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: tx({ vi: "VND", en: "USD", zh: "USD" }),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: tx({ vi: "Trang chủ", en: "Home", zh: "首页" }), item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: tx({ vi: "Sàn AI Skills", en: "AI Skills Marketplace", zh: "AI 技能市场" }), item: `${SITE_ORIGIN}/ai-skills/` },
          { '@type': 'ListItem', position: 3, name: skill.categoryName, item: `${SITE_ORIGIN}/ai-skills/` },
          { '@type': 'ListItem', position: 4, name: skill.title, item: pageUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: tx({
          vi: `Hướng dẫn kích hoạt ${skill.title}`,
          en: `How to activate ${skill.title}`,
          zh: `如何激活 ${skill.title}`,
        }),
        step: skill.steps.map((text, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          text,
        })),
      },
    ];
    if (skill.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: skill.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
    return schemas;
  }, [skill, isEn]);

  useSEO({
    title: skill
      ? isEn
        ? `${skill.title} — VNEconomics AI Skills Marketplace`
        : `${skill.title} — Sàn AI Skills VNEconomics`
      : tx({ vi: "Không tìm thấy AI Skill", en: "AI Skill Not Found", zh: "未找到 AI 技能" }),
    description:
      skill?.tldrAnswer ||
      skill?.shortDesc ||
      (tx({ vi: "Sàn Skills cho AI Agents tại VNEconomics.", en: "AI Agent Skills Marketplace at VNEconomics.", zh: "VNEconomics 上的 AI 智能体技能市场。" })),
    canonicalPath: `/ai-skills/${slug}/`,
    jsonLd: detailJsonLd,
  });

  if (!skill) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-14 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: "Không tìm thấy AI Skill yêu cầu", en: "Requested AI Skill not found", zh: "未找到请求的 AI 技能" })}
        </h1>
        <Link
          to="/ai-skills/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#046bd2] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />{' '}
          {tx({ vi: "Quay lại Sàn Skills cho AI Agents", en: "Back to AI Agent Skills Marketplace", zh: "返回 AI 智能体技能市场" })}
        </Link>
      </div>
    );
  }

  const relatedSkills = skillsCatalog
    .filter((s) => s.categorySlug === skill.categorySlug && s.slug !== skill.slug)
    .slice(0, 4);

  const skillCost = getResourcePointCost(skill.pointsCost);

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(skill.samplePrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyCli = () => {
    if (!skill.installCommand) return;
    navigator.clipboard?.writeText(skill.installCommand);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  const handleUnlock = () => {
    const res = unlockItemWithPoints(`skill_${skill.slug}`, skillCost, skill.title);
    setStatusMsg(res.message);
    if (res.ok) setUnlocked(true);
  };

  const canDownloadDirectly = unlocked;
  const userPoints = getPointsState().totalPoints;
  const resolvedZipUrl = skill.downloadUrl ? resolveMediaUrl(skill.downloadUrl) : undefined;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 4-level Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
        <Link to="/" className="hover:text-[#046bd2]">{tx({ vi: "Trang chủ", en: "Home", zh: "首页" })}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/ai-skills/" className="hover:text-[#046bd2]">{tx({ vi: "Sàn AI Skills", en: "AI Skills Marketplace", zh: "AI 技能市场" })}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/ai-skills/?chuyen-muc=${skill.categorySlug}`} className="text-[#046bd2] font-medium hover:underline">{skill.categoryName}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink-900 dark:text-paper-100 font-semibold truncate max-w-full sm:max-w-md" title={skill.title}>
          {shortSkillName(skill.title)}
        </span>
      </nav>

      {/* Main Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 shadow-sm">
            <SkillCoverVisual skill={skill} compact={false} lang={lang === 'vi' ? 'vi' : 'en'} difficultyLabels={difficultyLabels} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-1">
              <div className="text-xs font-bold text-[#046bd2] dark:text-sky-400">
                {tx({ vi: "Lời khuyên thực chiến khi dùng Skill", en: "Practical Guidance for Using This Skill", zh: "使用此技能的实战指南" })}
              </div>
              <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{skill.adviceStudent}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {tx({ vi: "Mở khóa bằng VNE Points (0đ tiền thật)", en: "Free ($0) Access via VNE Points", zh: "使用 VNE 积分零成本（¥0）访问" })}
              </div>
              <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{skill.benefitNote}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {skill.isAcademicEEAT && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />{' '}
                {tx({ vi: "Thẩm định EEAT • Chuẩn VNEconomics", en: "EEAT Verified • VNEconomics Standard", zh: "EEAT 认证 • VNEconomics 标准" })}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 text-[11px] font-semibold">
              {skill.categoryName}
            </span>
            {skill.githubStars && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> GitHub: {skill.githubStars}
                {skill.githubStarsAsOf ? ` (${skill.githubStarsAsOf})` : ''}
              </span>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">
              {skill.title}
            </h1>

            {/* AEO / GEO Direct-Answer TL;DR Box */}
            <section
              aria-label={tx({ vi: "Tóm tắt nhanh (TL;DR)", en: "Quick Summary (TL;DR)", zh: "快速摘要 (TL;DR)" })}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-ink-950 border-l-4 border-[#046bd2] space-y-1"
            >
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#046bd2] dark:text-sky-400">
                {tx({ vi: "Tóm tắt nhanh (TL;DR — Chuẩn AEO/GEO)", en: "TL;DR — Direct Answer", zh: "TL;DR — 直接回答" })}
              </div>
              <p className="text-xs sm:text-sm text-ink-800 dark:text-paper-100 leading-relaxed font-medium">
                {skill.tldrAnswer}
              </p>
            </section>

            <p className="text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{skill.summary}</p>
          </div>

          {/* Spec Table (Entity & Trust Signals) */}
          <div className="rounded-xl border border-slate-200 dark:border-ink-800 overflow-hidden text-xs">
            <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-3 border-b border-slate-200 dark:border-ink-800">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "Chi phí mở khóa", en: "Unlock Cost", zh: "解锁费用" })}
              </div>
              <div className="sm:col-span-2 p-3 font-bold text-emerald-700 dark:text-emerald-400">
                {tx({
                  vi: `${skillCost} VNE Points (0đ tiền thật • Số dư: ${userPoints} VNE)`,
                  en: `${skillCost} VNE Points ($0 real money • Balance: ${userPoints} VNE)`,
                  zh: `${skillCost} VNE 积分（零成本 • 余额：${userPoints} VNE）`,
                })}
              </div>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-3 border-b border-slate-200 dark:border-ink-800">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "Tác giả / Tổ chức", en: "Author / Publisher", zh: "作者 / 发布方" })}
              </div>
              <div className="sm:col-span-2 p-3 font-semibold text-ink-900 dark:text-paper-100">
                {skill.authorOrg}
              </div>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-3 border-b border-slate-200 dark:border-ink-800">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "Giấy phép & Định dạng", en: "License & Format", zh: "许可证与格式" })}
              </div>
              <div className="sm:col-span-2 p-3 text-ink-900 dark:text-paper-100">
                {skill.license} • {skill.formatLabel}
              </div>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-3 border-b border-slate-200 dark:border-ink-800">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "Độ khó tiếp cận", en: "Difficulty Level", zh: "难度级别" })}
              </div>
              <div className="sm:col-span-2 p-3 text-ink-900 dark:text-paper-100">
                {difficultyLabels[skill.difficulty] || skill.difficulty}
              </div>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-3 border-b border-slate-200 dark:border-ink-800">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "AI Agents hỗ trợ", en: "Supported AI Agents", zh: "支持的 AI 智能体" })}
              </div>
              <div className="sm:col-span-2 p-3 text-ink-900 dark:text-paper-100">
                {skill.compatibleAgents.join(', ')}
              </div>
            </div>
            <div className="grid grid-cols-3">
              <div className="p-3 bg-slate-50 dark:bg-ink-950 font-semibold text-ink-600 dark:text-ink-400">
                {tx({ vi: "Ngôn ngữ tối ưu", en: "Optimized Language", zh: "优化语言" })}
              </div>
              <div className="sm:col-span-2 p-3 text-ink-900 dark:text-paper-100">{skill.languageLabel}</div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            {skill.tags.map((tg) => (
              <span
                key={tg}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-ink-800 text-[11px] font-medium text-ink-700 dark:text-ink-300"
              >
                <Tag className="w-3 h-3 text-[#046bd2]" />
                {tg}
              </span>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {canDownloadDirectly ? (
              <>
                {resolvedZipUrl && (
                  <a
                    href={resolvedZipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#046bd2] hover:bg-[#0356aa] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {tx({ vi: "Tải Gói Skill (.zip)", en: "Download Skill Package (.zip)", zh: "下载技能包 (.zip)" })}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {skill.sourceUrl && (
                  <a
                    href={skill.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#046bd2] hover:bg-[#0356aa] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {tx({ vi: "Truy cập Kho gốc GitHub", en: "Open Official GitHub Source", zh: "打开官方 GitHub 源码" })}
                  </a>
                )}
                {!resolvedZipUrl && (
                  <button
                    type="button"
                    onClick={() => downloadSkillMarkdown(skill, isEn)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#046bd2] text-[#046bd2] dark:text-sky-400 text-sm font-bold hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {tx({ vi: "Tải SKILL.md Tóm tắt", en: "Download Starter SKILL.md", zh: "下载起始 SKILL.md" })}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handleUnlock}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-sm transition-colors"
              >
                <Lock className="w-4 h-4" />
                {tx({ vi: `Mở khóa ngay (${skillCost} VNE Points)`, en: `Unlock Now (${skillCost} VNE Points)`, zh: `立即解锁（${skillCost} VNE 积分）` })}
              </button>
            )}

            <Link
              to="/ai-lab/"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-ink-700 bg-slate-50 dark:bg-ink-800 text-ink-900 dark:text-paper-100 text-sm font-semibold hover:border-[#046bd2]"
            >
              <KeyRound className="w-4 h-4 text-editorial-teal" />
              {tx({ vi: "Chạy thử với Trợ lý AI", en: "Test with Personal AI", zh: "用个人 AI 助手测试" })}
            </Link>
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex flex-wrap items-center gap-2 ${
                unlocked
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              }`}
            >
              <Unlock className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
              {!unlocked && (
                <span className="inline-flex items-center gap-2">
                  <Link to="/luyen-tap/" className="underline font-bold text-[#046bd2]">
                    {tx({ vi: "Luyện tập kiếm VNE", en: "Practice to earn VNE", zh: "练习赚取 VNE" })}
                  </Link>
                  <Link to="/tai-khoan/" className="underline font-bold text-[#046bd2]">
                    {tx({ vi: "Đăng ký tài khoản", en: "Register account", zh: "注册账户" })}
                  </Link>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3-Part Analysis (Always visible for SEO/AEO/GEO) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-2.5">
          <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
            {tx({ vi: "Ứng dụng thực tế", en: "Real-World Applications", zh: "实际应用" })}
          </h2>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-300 leading-relaxed list-disc pl-4">
            {skill.useCases.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-2.5">
          <h2 className="font-serif text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {tx({ vi: "Ưu điểm nổi bật", en: "Key Strengths", zh: "核心优势" })}
          </h2>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-300 leading-relaxed list-disc pl-4">
            {skill.pros.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-2.5">
          <h2 className="font-serif text-lg font-bold text-amber-700 dark:text-amber-400">
            {tx({ vi: "Giới hạn cần lưu ý", en: "Limitations to Note", zh: "注意事项" })}
          </h2>
          <ul className="space-y-2 text-xs text-ink-700 dark:text-ink-300 leading-relaxed list-disc pl-4">
            {skill.limits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4-Step HowTo + Sample Prompt / Official Source (Locked until unlocked with VNE Points) */}
      {!canDownloadDirectly ? (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-6 sm:p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-amber-600 mx-auto" />
          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: `Mở khóa bằng ${skillCost} VNE Points để nhận link tải / nguồn gốc GitHub, lệnh cài & prompt mẫu`,
              en: `Unlock with ${skillCost} VNE Points to access download / official GitHub link, CLI command & prompt`,
              zh: `使用 ${skillCost} VNE 积分解锁，获取下载链接 / GitHub 原始仓库、安装命令与示例提示词`,
            })}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 max-w-xl mx-auto">
            {tx({ vi: "Mặc định bạn có 10 VNE Points (tự động reset 100 VNE mỗi ngày). Đăng ký tài khoản và tham gia luyện tập để kiếm thêm VNE Points vào ví (0đ tiền thật).", en: "Default balance is 10 VNE Points (resets to 100 VNE daily). Register an account and practice in the Arena to earn extra VNE Points into your wallet ($0 real money).", zh: "默认余额为 10 VNE 积分（每日自动重置为 100 VNE）。注册账户并在实战竞技场中练习，即可将更多 VNE 积分赚入钱包（零成本（¥0））。" })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleUnlock}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold"
            >
              <Lock className="w-4 h-4" />
              {tx({ vi: `Mở khóa (${skillCost} VNE Points)`, en: `Unlock (${skillCost} VNE Points)`, zh: `解锁（${skillCost} VNE 积分）` })}
            </button>
            <Link
              to="/luyen-tap/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs sm:text-sm font-semibold hover:border-[#046bd2]"
            >
              {tx({ vi: "Luyện tập kiếm VNE", en: "Practice for VNE", zh: "练习赚取 VNE" })}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Quy trình kích hoạt nhanh", en: "Quick Activation Flow", zh: "快速激活流程" })}
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-ink-800 text-ink-500">
                HowTo
              </span>
            </div>
            <ol className="space-y-2.5">
              {skill.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-2.5 text-xs text-ink-700 dark:text-ink-300">
                  <span className="w-5 h-5 rounded-full bg-[#046bd2] text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            {skill.installCommand && (
              <div className="pt-3 border-t border-slate-200 dark:border-ink-800 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  {tx({ vi: "Lệnh cài đặt nhanh (CLI)", en: "CLI Install Command", zh: "CLI 安装命令" })}
                </div>
                <div className="flex items-center justify-between gap-2 bg-slate-900 text-emerald-300 rounded-lg px-3 py-2 font-mono text-[11px]">
                  <span className="truncate">{skill.installCommand}</span>
                  <button
                    type="button"
                    onClick={handleCopyCli}
                    className="shrink-0 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] font-sans font-semibold"
                  >
                    {copiedCli ? (tx({ vi: "Đã chép!", en: "Copied!", zh: "已复制！" })) : tx({ vi: "Chép", en: "Copy", zh: "复制" })}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-ink-800 bg-slate-950 text-slate-100 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Terminal className="w-4 h-4" />
                {tx({ vi: "Mẫu Câu lệnh / Prompt Kích hoạt Skill", en: "Sample Skill Activation Prompt / Command", zh: "示例技能激活提示词 / 命令" })}
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPrompt ? (tx({ vi: "Đã sao chép!", en: "Copied!", zh: "已复制！" })) : tx({ vi: "Sao chép", en: "Copy", zh: "复制" })}
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200 bg-black/35 rounded-xl p-4 border border-white/10">
              {skill.samplePrompt}
            </pre>
          </div>
        </div>
      )}

      {/* Interactive Web AI Install Guide */}
      <SkillInstallGuideSection isEn={isEn} compact />

      {/* AEO / GEO FAQ Section */}
      {skill.faqs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#046bd2]" />
            <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Câu hỏi thường gặp về Skill này (FAQ)", en: "Frequently Asked Questions (FAQ)", zh: "常见问题（FAQ）" })}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skill.faqs.map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-xl bg-slate-50 dark:bg-ink-950 border border-slate-200/80 dark:border-ink-800 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-ink-950 dark:text-paper-50">{faq.q}</h3>
                <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Skills */}
      {relatedSkills.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "AI Skills cùng chuyên mục", en: "Related AI Skills", zh: "相关 AI 技能" })}
            </h2>
            <Link to={`/ai-skills/?chuyen-muc=${skill.categorySlug}`} className="text-xs font-semibold text-[#046bd2] hover:underline shrink-0">
              {tx({ vi: "Xem cả chuyên mục →", en: "View category →", zh: "查看该分类 →" })}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {relatedSkills.map((rel) => (
              <Link
                key={rel.slug}
                to={`/ai-skills/${rel.slug}/`}
                className="group rounded-xl border border-slate-200/90 dark:border-ink-800 bg-white dark:bg-ink-900 overflow-hidden hover:border-[#046bd2] transition-all flex flex-col"
              >
                <SkillCoverVisual skill={rel} lang={lang === 'vi' ? 'vi' : 'en'} difficultyLabels={difficultyLabels} />
                <div className="p-3.5 space-y-1.5">
                  <div className="text-[10px] font-bold text-[#046bd2] truncate">{rel.authorOrg}</div>
                  <SkillCardHeading title={rel.title} as="h3" />
                  <p className="text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2">{rel.shortDesc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

const FilterSection: React.FC<{
  title: string;
  activeCount?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, activeCount = 0, defaultOpen = true, children }) => (
  <details open={defaultOpen || activeCount > 0} className="group pt-3 border-t border-slate-200 dark:border-ink-800">
    <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400 hover:text-[#046bd2]">
      <span className="flex items-center gap-1.5">
        {title}
        {activeCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-[#046bd2] text-white text-[9px] leading-none normal-case tracking-normal">{activeCount}</span>
        )}
      </span>
      <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
    </summary>
    <div className="mt-2 space-y-0.5">{children}</div>
  </details>
);

const CheckRow: React.FC<{
  label: string;
  count?: number;
  checked: boolean;
  onToggle: () => void;
  title?: string;
}> = ({ label, count, checked, onToggle, title }) => {
  const disabled = !checked && count === 0;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      title={title}
      className={`w-full flex items-start gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
        checked
          ? 'bg-sky-50 dark:bg-sky-950/50 text-[#046bd2] dark:text-sky-400 font-bold'
          : disabled
            ? 'text-ink-400 dark:text-ink-600 cursor-not-allowed'
            : 'text-ink-700 dark:text-ink-300 hover:bg-slate-50 dark:hover:bg-ink-800'
      }`}
    >
      <span
        className={`mt-0.5 w-3.5 h-3.5 shrink-0 rounded border flex items-center justify-center ${
          checked ? 'bg-[#046bd2] border-[#046bd2] text-white' : 'border-slate-300 dark:border-ink-600'
        }`}
      >
        {checked && <Check className="w-2.5 h-2.5" />}
      </span>
      <span className="flex-1 min-w-0 leading-snug">{label}</span>
      {count !== undefined && <span className="tabular-nums text-[10px] opacity-70 shrink-0 pt-0.5">{count}</span>}
    </button>
  );
};

/** Dãy số trang gọn: 1 … 4 5 6 … 23 */
function pageWindow(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap');
    out.push(p);
  });
  return out;
}

export const SkillsMarketplacePage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const biLang: 'vi' | 'en' = lang === 'vi' ? 'vi' : 'en';
  const zhSkills = useZhSkillsData(lang === 'zh');
  const difficultyLabels = useMemo(
    () => ({ ...SKILL_DIFFICULTY_LABELS[biLang], ...(zhSkills?.difficultyLabels || {}) }),
    [biLang, zhSkills],
  );
  const skillsCatalog = useMemo(
    () => applyZhSkillsOverlay(getLocalizedSkills(biLang), zhSkills),
    [biLang, zhSkills],
  );
  const skillCategories = useMemo(() => {
    const base = getLocalizedSkillCategories(biLang);
    if (!zhSkills?.categories) return base;
    return base.map((cat) => ({
      ...cat,
      label: zhSkills.categories[cat.slug] || cat.label,
    }));
  }, [biLang, zhSkills]);
  const marketplaceFaqs = useMemo(
    () => (zhSkills?.faqs?.length ? zhSkills.faqs : MARKETPLACE_FAQS[biLang]),
    [biLang, zhSkills],
  );

  const location = useLocation();
  const slugMatch = location.pathname.match(/^\/ai-skills\/([^/]+)\/?$/);
  const activeSlug = slugMatch?.[1];

  const [searchParams, setSearchParams] = useSearchParams();
  const validCategorySlugs = useMemo(() => skillCategories.map((c) => c.slug as string), [skillCategories]);
  const filters = useMemo(() => parseFilters(searchParams, validCategorySlugs), [searchParams, validCategorySlugs]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const directoryJsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: tx({ vi: "Sàn Skills cho AI Agents — VNEconomics", en: "AI Agents Skills Marketplace — VNEconomics", zh: "AI 技能市场 — VNEconomics" }),
        description: tx({ vi: "Kho tuyển chọn các bộ AI Skills (SKILL.md) chính chủ & top GitHub Stars cho Claude Code, Antigravity, Gemini CLI & Cursor về Nghiên cứu Q1, Khóa luận, Tài chính, Web3 & Vibe Coding.", en: "Curated library of official and top-starred SKILL.md packs for Claude Code, Antigravity, Gemini CLI & Cursor covering Q1 research, finance, Web3, SEO/GEO & Vibe Coding.", zh: "精选官方及 GitHub 热门 SKILL.md 库，适用于 Claude Code、Antigravity、Gemini CLI 和 Cursor，涵盖 Q1 研究、金融、Web3、SEO/GEO 与 Vibe Coding。" }),
        url: `${SITE_ORIGIN}/ai-skills/`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: skillsCatalog.length,
          itemListElement: skillsCatalog.map((s, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: s.title,
            url: `${SITE_ORIGIN}/ai-skills/${s.slug}/`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: marketplaceFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
    [isEn, skillsCatalog, marketplaceFaqs],
  );

  useSEO({
    title: tx({ vi: "Sàn Skills cho AI Agents — VNEconomics Marketplace", en: "AI Agents Skills Marketplace — VNEconomics", zh: "AI 技能市场 — VNEconomics" }),
    description: tx({ vi: "Kho tuyển chọn bộ kỹ năng SKILL.md độc quyền Make-in-VNE và Top GitHub Stars cho Claude Code, Antigravity, Gemini CLI & Cursor về Nghiên cứu Q1, Khóa luận, Tài chính, Web3 & Vibe Coding.", en: "Curated library of verified SKILL.md packs (Make-in-VNE & top GitHub repositories) for Claude Code, Antigravity, Gemini CLI & Cursor covering Q1 research, finance, Web3 & Vibe Coding.", zh: "精选经过验证的 SKILL.md 库（VNE 原创及顶级 GitHub 仓库），适用于 Claude Code、Antigravity、Gemini CLI 和 Cursor，涵盖 Q1 研究、毕业论文、金融、Web3 与 Vibe Coding。" }),
    canonicalPath: '/ai-skills/',
    jsonLd: activeSlug ? undefined : directoryJsonLd,
    enabled: !activeSlug,
  });

  // Khóa phân loại tính trên bản tiếng Việt; chữ tiếng Anh và bản đang hiển thị (tiếng Trung) thêm vào ô tìm kiếm.
  const metas = useMemo(() => {
    const viList = getLocalizedSkills('vi');
    const enBySlug = new Map(getLocalizedSkills('en').map((s) => [s.slug, s]));
    const shownBySlug = new Map(skillsCatalog.map((s) => [s.slug, s]));
    return new Map(
      viList.map((base, i) => {
        const en = enBySlug.get(base.slug);
        const shown = shownBySlug.get(base.slug);
        const extra = [
          en?.title || '', en?.shortDesc || '', en?.categoryName || '', ...(en?.useCases || []),
          shown?.title || '', shown?.shortDesc || '', shown?.categoryName || '',
        ];
        return [base.slug, buildItemMeta(base, i, extra)] as const;
      }),
    );
  }, [skillsCatalog]);

  /** Ghi bộ lọc lên URL (link chia sẻ được), giữ lại tham số lạ như utm_*. */
  // Ref giữ trạng thái mới nhất để lần ghi trễ của ô tìm kiếm không đè mất bộ lọc vừa bấm.
  const latest = useRef({ filters, searchParams });
  latest.current = { filters, searchParams };
  const updateFilters = (patch: Partial<SkillFilterState>) => {
    const { filters: cur, searchParams: params } = latest.current;
    const next = serializeFilters({ ...cur, ...patch });
    params.forEach((v, k) => {
      if (!FILTER_PARAM_KEYS.includes(k)) next.set(k, v);
    });
    setSearchParams(next, { replace: true });
    setCurrentPage(1);
  };
  const resetFilters = (keepQuery = true) =>
    updateFilters({ ...EMPTY_FILTERS, q: keepQuery ? filters.q : '', sort: filters.sort });

  // Ô tìm kiếm gõ mượt, ghi lên URL sau 250 ms; đồng bộ ngược khi URL đổi (nút Back, link chia sẻ).
  const [queryDraft, setQueryDraft] = useState(filters.q);
  const pushedQuery = useRef(filters.q);
  useEffect(() => {
    if (filters.q !== pushedQuery.current) {
      pushedQuery.current = filters.q;
      setQueryDraft(filters.q);
    }
  }, [filters.q]);
  useEffect(() => {
    if (queryDraft === filters.q) return;
    const t = window.setTimeout(() => {
      pushedQuery.current = queryDraft;
      updateFilters({ q: queryDraft });
    }, 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryDraft]);

  const counts = useMemo(() => {
    const keys: FacetKey[] = ['categories', 'agents', 'langs', 'licenses', 'stars', 'difficulty', 'origin', 'needs', 'badges'];
    return Object.fromEntries(keys.map((k) => [k, facetCounts(skillsCatalog, metas, filters, k)])) as Record<FacetKey, Map<string, number>>;
  }, [skillsCatalog, metas, filters]);

  const makeInVNECount = useMemo(() => skillsCatalog.filter((s) => s.isMakeInVNE).length, [skillsCatalog]);
  const openSourceCount = useMemo(() => skillsCatalog.filter((s) => s.costType === 'opensource').length, [skillsCatalog]);

  const filteredSkills = useMemo(() => {
    const list = skillsCatalog.filter((s) => {
      const meta = metas.get(s.slug);
      return meta ? matchesFilters(s, meta, filters) : false;
    });
    return sortItems(list, metas, filters.sort, lang);
  }, [skillsCatalog, metas, filters, lang]);

  const resultsTopRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mobileFilterOpen || window.matchMedia('(min-width: 1024px)').matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileFilterOpen]);
  const goToPage = (page: number) => {
    setCurrentPage(page);
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const L = (l: Label3) => (lang === 'zh' ? l.zh : lang === 'en' ? l.en : l.vi);
  const filterCount = activeFilterCount(filters);
  const categoryLabel = (slug: string) => skillCategories.find((c) => c.slug === slug)?.label || slug;

  const activeChips: Array<{ key: string; label: string; remove: () => void }> = [];
  for (const c of filters.categories) activeChips.push({ key: `cat-${c}`, label: categoryLabel(c), remove: () => updateFilters({ categories: toggleValue(filters.categories, c) }) });
  for (const a of filters.agents) activeChips.push({ key: `ag-${a}`, label: L(AGENT_LABELS[a]), remove: () => updateFilters({ agents: toggleValue(filters.agents, a) }) });
  for (const l of filters.langs) activeChips.push({ key: `lg-${l}`, label: L(LANG_LABELS[l]), remove: () => updateFilters({ langs: toggleValue(filters.langs, l) }) });
  for (const d of filters.difficulty) activeChips.push({ key: `df-${d}`, label: difficultyLabels[d] || d, remove: () => updateFilters({ difficulty: toggleValue(filters.difficulty, d) }) });
  for (const st of filters.stars) activeChips.push({ key: `st-${st}`, label: L(STAR_LABELS[st]), remove: () => updateFilters({ stars: toggleValue(filters.stars, st) }) });
  for (const li of filters.licenses) activeChips.push({ key: `li-${li}`, label: L(LICENSE_LABELS[li]), remove: () => updateFilters({ licenses: toggleValue(filters.licenses, li) }) });
  for (const n of filters.needs) activeChips.push({ key: `nd-${n}`, label: L(NEED_LABELS[n]), remove: () => updateFilters({ needs: toggleValue(filters.needs, n) }) });
  for (const o of filters.origin) activeChips.push({ key: `or-${o}`, label: L(ORIGIN_LABELS[o]), remove: () => updateFilters({ origin: toggleValue(filters.origin, o) }) });
  for (const bd of filters.badges) activeChips.push({ key: `bd-${bd}`, label: L(BADGE_LABELS[bd]), remove: () => updateFilters({ badges: toggleValue(filters.badges, bd) }) });

  if (activeSlug) {
    return <SkillDetailView slug={activeSlug} />;
  }

  const totalPages = Math.max(1, Math.ceil(filteredSkills.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedSkills = filteredSkills.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="pb-12">
      {/* Hero Banner */}
      <section className="w-full bg-gradient-to-r from-[#1c244b] via-[#1e2d67] to-[#046bd2] text-white py-5 sm:py-7">
        <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2.5 max-w-4xl">
            <nav className="flex items-center gap-1.5 text-xs text-slate-200">
              <Link to="/" className="hover:underline">{tx({ vi: "Trang chủ", en: "Home", zh: "首页" })}</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-white">
                {tx({
                  vi: `Sàn Skills cho AI Agents (${skillsCatalog.length})`,
                  en: `AI Agents Skills Marketplace (${skillsCatalog.length})`,
                  zh: `AI 技能市场（${skillsCatalog.length}）`,
                })}
              </span>
            </nav>
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider">
              <Bot className="w-3.5 h-3.5 text-amber-300" />
              AI AGENT SKILLS MARKETPLACE • CLAUDE • ANTIGRAVITY • CURSOR • GEMINI
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              {tx({ vi: "Sàn Skills cho AI Agents — Kho SKILL.md Độc quyền & Top GitHub Uy tín", en: "AI Agents Skills Marketplace — Verified SKILL.md Packs & Official GitHub Repos", zh: "AI 技能市场 — 已验证的 SKILL.md 库与官方 GitHub 仓库" })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-3xl leading-relaxed line-clamp-3 sm:line-clamp-none">
              {tx({
                vi: `Kho tuyển chọn ${makeInVNECount} gói .zip học thuật độc quyền Make-in-VNE và ${openSourceCount} bộ mã nguồn mở từ GitHub (Anthropic, Trail of Bits, Cardano Foundation, Vercel, obra/superpowers), mở khóa bằng 10 VNE Points (0đ tiền thật).`,
                en: `Curated library of ${makeInVNECount} downloadable Make-in-VNE .zip academic packs and ${openSourceCount} open-source GitHub repositories (Anthropic, Trail of Bits, Cardano Foundation, Vercel, obra/superpowers), unlocked with 10 VNE Points ($0 real money).`,
                zh: `精选 ${makeInVNECount} 个 Make-in-VNE 学术 .zip 包和 ${openSourceCount} 个 GitHub 开源仓库（Anthropic、Trail of Bits、Cardano Foundation、Vercel、obra/superpowers），使用 10 VNE 积分解锁（零成本）。`,
              })}
            </p>
          </div>

          {/* Right Glassmorphism Stats Card */}
          <div className="shrink-0 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 p-2.5 sm:p-4 grid grid-cols-2 divide-x divide-white/20 text-center sm:min-w-[240px]">
            <div className="px-4">
              <div className="text-2xl sm:text-3xl font-black text-amber-300 tabular-nums">
                {skillsCatalog.length}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-200 mt-0.5">
                AI SKILLS
              </div>
            </div>
            <div className="px-4">
              <div className="text-2xl sm:text-3xl font-black text-emerald-300 tabular-nums">
                {skillCategories.length - 1}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-200 mt-0.5">
                {tx({ vi: "CHUYÊN MỤC", en: "CATEGORIES", zh: "分类" })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Directory Layout */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div>
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              aria-expanded={mobileFilterOpen}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-xs font-bold text-ink-900 dark:text-paper-100"
            >
              <span className="inline-flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#046bd2]" />
                {tx({ vi: "BỘ LỌC SÀN AI SKILLS", en: "AI SKILLS FILTERS", zh: "AI 技能筛选" })}
                {filterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#046bd2] text-white text-[10px] leading-none">{filterCount}</span>
                )}
              </span>
              <span className="text-[#046bd2]">{tx({ vi: "Chọn bộ lọc", en: "Choose filters", zh: "选择筛选" })}</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row items-start gap-5">
            {/* Left Sidebar (w-64) */}
            {/* Trên điện thoại, bộ lọc mở thành lớp phủ toàn màn hình, có nút xem kết quả cố định ở đáy. */}
            <aside
              className={`${
                mobileFilterOpen ? 'fixed inset-0 z-[80] flex flex-col bg-slate-100 dark:bg-ink-950' : 'hidden'
              } lg:static lg:z-auto lg:block lg:bg-transparent w-full lg:w-64 shrink-0`}
              aria-label={tx({ vi: "Bộ lọc", en: "Filters", zh: "筛选" })}
            >
              <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-ink-900 border-b border-slate-200 dark:border-ink-800">
                <span className="text-sm font-bold text-ink-900 dark:text-paper-100">
                  {tx({ vi: "Bộ lọc", en: "Filters", zh: "筛选" })}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded-lg text-ink-500 hover:bg-slate-100 dark:hover:bg-ink-800"
                  aria-label={tx({ vi: "Đóng bộ lọc", en: "Close filters", zh: "关闭筛选" })}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 lg:p-0 space-y-4 lg:overflow-visible">
              <div className="bg-white dark:bg-ink-900 border border-slate-200/90 dark:border-ink-800 p-4 rounded-xl space-y-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-900 dark:text-paper-100">
                    <Filter className="w-3.5 h-3.5 text-[#046bd2]" />
                    {tx({ vi: "Bộ lọc Sàn AI Skills", en: "AI Skills Filters", zh: "AI 技能筛选" })}
                  </div>
                  {filterCount > 0 && (
                    <button type="button" onClick={() => resetFilters()} className="text-[11px] font-semibold text-rose-600 hover:underline shrink-0">
                      {tx({ vi: `Xóa (${filterCount})`, en: `Clear (${filterCount})`, zh: `清除（${filterCount}）` })}
                    </button>
                  )}
                </div>

                <FilterSection title={tx({ vi: "Chuyên mục Skills", en: "Skill Categories", zh: "技能分类" })} activeCount={filters.categories.length}>
                  {skillCategories.filter((c) => c.slug !== 'all').map((cat) => (
                    <CheckRow
                      key={cat.slug}
                      label={cat.label}
                      count={counts.categories.get(cat.slug) || 0}
                      checked={filters.categories.includes(cat.slug as never)}
                      onToggle={() => updateFilters({ categories: toggleValue(filters.categories, cat.slug as never) })}
                    />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Agent tương thích", en: "Compatible agents", zh: "兼容智能体" })} activeCount={filters.agents.length}>
                  {AGENT_ORDER.map((k) => (
                    <CheckRow key={k} label={L(AGENT_LABELS[k])} count={counts.agents.get(k) || 0} checked={filters.agents.includes(k)} onToggle={() => updateFilters({ agents: toggleValue(filters.agents, k) })} />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Ngôn ngữ của skill", en: "Skill language", zh: "技能语言" })} activeCount={filters.langs.length}>
                  {LANG_ORDER.map((k) => (
                    <CheckRow key={k} label={L(LANG_LABELS[k])} count={counts.langs.get(k) || 0} checked={filters.langs.includes(k)} onToggle={() => updateFilters({ langs: toggleValue(filters.langs, k) })} />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Mức độ tiếp cận", en: "Difficulty level", zh: "难度级别" })} activeCount={filters.difficulty.length}>
                  {DIFFICULTY_ORDER.map((d) => (
                    <CheckRow key={d} label={difficultyLabels[d] || d} count={counts.difficulty.get(d) || 0} checked={filters.difficulty.includes(d)} onToggle={() => updateFilters({ difficulty: toggleValue(filters.difficulty, d) })} />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Số sao GitHub", en: "GitHub stars", zh: "GitHub 星标" })} activeCount={filters.stars.length}>
                  {STAR_ORDER.map((k) => (
                    <CheckRow key={k} label={L(STAR_LABELS[k])} count={counts.stars.get(k) || 0} checked={filters.stars.includes(k)} onToggle={() => updateFilters({ stars: toggleValue(filters.stars, k) })} />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Giấy phép (License)", en: "License", zh: "许可证" })} activeCount={filters.licenses.length} defaultOpen={false}>
                  {LICENSE_ORDER.map((k) => (
                    <CheckRow key={k} label={L(LICENSE_LABELS[k])} count={counts.licenses.get(k) || 0} checked={filters.licenses.includes(k)} onToggle={() => updateFilters({ licenses: toggleValue(filters.licenses, k) })} />
                  ))}
                </FilterSection>

                <FilterSection title={tx({ vi: "Yêu cầu & chi phí", en: "Requirements & cost", zh: "要求与费用" })} activeCount={filters.needs.length} defaultOpen={false}>
                  {NEED_ORDER.map((k) => (
                    <CheckRow key={k} label={L(NEED_LABELS[k])} count={counts.needs.get(k) || 0} checked={filters.needs.includes(k)} onToggle={() => updateFilters({ needs: toggleValue(filters.needs, k) })} />
                  ))}
                  <p className="px-2 pt-1 text-[10px] text-ink-500 dark:text-ink-400 leading-relaxed">
                    {tx({ vi: "Theo mục Hạn chế trên trang từng skill; nên đọc README gốc trước khi cài.", en: "Based on each skill's Limitations notes; read the original README before installing.", zh: "依据各技能页面的“局限”说明；安装前请阅读原始 README。" })}
                  </p>
                </FilterSection>

                <FilterSection title={tx({ vi: "Nguồn gốc & Mở khóa", en: "Origin & Unlock", zh: "来源与解锁" })} activeCount={filters.origin.length} defaultOpen={false}>
                  {ORIGIN_ORDER.map((k) => (
                    <CheckRow key={k} label={L(ORIGIN_LABELS[k])} count={counts.origin.get(k) || 0} checked={filters.origin.includes(k)} onToggle={() => updateFilters({ origin: toggleValue(filters.origin, k) })} />
                  ))}
                </FilterSection>

                {/* Cross-link Cards */}
                <div className="hidden lg:block pt-3 border-t border-slate-200 dark:border-ink-800 space-y-2.5">
                  <Link
                    to="/thu-vien-sach/"
                    className="block p-3 rounded-xl bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-ink-800 hover:border-[#046bd2] transition-colors"
                  >
                    <div className="text-xs font-bold text-[#046bd2] dark:text-sky-400 flex items-center justify-between">
                      {tx({ vi: "Thư viện Sách & Giáo trình", en: "Ebook & Curriculum Library", zh: "电子书与课程库" })} <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-[11px] text-ink-500 dark:text-ink-400 mt-1">
                      {tx({ vi: "60+ sách Kinh tế số, Blockchain, AI & Digital Marketing 0đ.", en: "59+ free ($0) Digital Economy, Blockchain, AI & Digital Marketing books.", zh: "59+ 本免费（¥0）数字经济、区块链、AI 与数字营销书籍。" })}
                    </p>
                  </Link>

                  <Link
                    to="/ai-lab/"
                    className="block p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 hover:border-emerald-500 transition-colors"
                  >
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
                      Personal AI Assistant <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-[11px] text-ink-600 dark:text-ink-400 mt-1">
                      {tx({ vi: "Dán API Key cá nhân để chạy thử các Skill ngay trên trình duyệt.", en: "Paste your own API Key to test any Skill directly in the browser.", zh: "粘贴您自己的 API Key，直接在浏览器中测试任意技能。" })}
                    </p>
                  </Link>
                </div>
              </div>
              </div>
              <div className="lg:hidden flex items-center gap-2 p-3 bg-white dark:bg-ink-900 border-t border-slate-200 dark:border-ink-800">
                <button
                  type="button"
                  onClick={() => { setQueryDraft(''); resetFilters(false); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-ink-700 text-xs font-semibold text-ink-700 dark:text-ink-300"
                >
                  {tx({ vi: "Xóa lọc", en: "Clear", zh: "清除" })}
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileFilterOpen(false); resultsTopRef.current?.scrollIntoView({ block: 'start' }); }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#046bd2] text-white text-xs font-bold"
                >
                  {tx({ vi: `Xem ${filteredSkills.length} kết quả`, en: `Show ${filteredSkills.length} results`, zh: `查看 ${filteredSkills.length} 个结果` })}
                </button>
              </div>
            </aside>

            {/* Right Main Content */}
            <section className="flex-1 min-w-0 w-full space-y-3">
              {/* Search Box + Counter + Sort */}
              <div ref={resultsTopRef} className="scroll-mt-24 bg-white dark:bg-ink-900 border border-slate-200/90 dark:border-ink-800 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative w-full sm:flex-1 sm:max-w-lg">
                  <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={queryDraft}
                    onChange={(e) => setQueryDraft(e.target.value)}
                    placeholder={tx({ vi: "Tìm tên, tác giả, công dụng...", en: "Search name, author, use case...", zh: "搜索名称、作者、用途..." })}
                    aria-label={tx({ vi: "Tìm AI Skill", en: "Search AI Skills", zh: "搜索 AI 技能" })}
                    className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100 focus:outline-none focus:border-[#046bd2]"
                  />
                  {queryDraft && (
                    <button
                      type="button"
                      onClick={() => setQueryDraft('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-ink-400 hover:text-ink-700"
                      aria-label={tx({ vi: "Xóa từ khóa", en: "Clear search", zh: "清除搜索" })}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:ml-auto">
                  <div className="text-xs font-semibold text-ink-600 dark:text-ink-400 tabular-nums">
                    {tx({ vi: "Hiển thị", en: "Showing", zh: "显示" })}{' '}
                    <span className="text-[#046bd2] font-bold">{filteredSkills.length}</span>
                    {filteredSkills.length !== skillsCatalog.length && <span>/{skillsCatalog.length}</span>} AI Skills
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-ink-600 dark:text-ink-400">
                    <span className="hidden sm:inline">{tx({ vi: "Sắp xếp:", en: "Sort:", zh: "排序：" })}</span>
                    <select
                      value={filters.sort}
                      onChange={(e) => updateFilters({ sort: e.target.value as SkillSortMode })}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100 focus:outline-none focus:border-[#046bd2]"
                    >
                      {SORT_ORDER.map((m) => (
                        <option key={m} value={m}>{L(SORT_LABELS[m])}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {/* Quick badges + active chips */}
              <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap -mx-1 px-1 pb-0.5">
                {BADGE_ORDER.map((bd) => {
                  const on = filters.badges.includes(bd);
                  const Icon = bd === 'academic' ? FlaskConical : bd === 'vne' ? Award : Sparkles;
                  const tone =
                    bd === 'academic'
                      ? on ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white dark:bg-ink-800 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                      : bd === 'vne'
                        ? on ? 'bg-rose-600 text-white border-rose-600' : 'bg-white dark:bg-ink-800 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-800'
                        : on ? 'bg-amber-500 text-white border-amber-500' : 'bg-white dark:bg-ink-800 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800';
                  return (
                    <button
                      key={bd}
                      type="button"
                      aria-pressed={on}
                      onClick={() => updateFilters({ badges: toggleValue(filters.badges, bd) })}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${tone}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {L(BADGE_LABELS[bd])} ({counts.badges.get(bd) || 0})
                    </button>
                  );
                })}
              </div>

              {(activeChips.length > 0 || filters.q) && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-ink-500 dark:text-ink-400 mr-1">
                    {tx({ vi: "Đang lọc:", en: "Active filters:", zh: "当前筛选：" })}
                  </span>
                  {filters.q && (
                    <button type="button" onClick={() => setQueryDraft('')} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 hover:bg-slate-200">
                      “{filters.q}” <X className="w-3 h-3" />
                    </button>
                  )}
                  {activeChips.map((chip) => (
                    <button key={chip.key} type="button" onClick={chip.remove} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 text-[#046bd2] dark:text-sky-300 border border-sky-200 dark:border-sky-900 hover:bg-sky-100">
                      {chip.label} <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button type="button" onClick={() => { setQueryDraft(''); resetFilters(false); }} className="ml-1 font-semibold text-rose-600 hover:underline">
                    {tx({ vi: "Xóa tất cả", en: "Clear all", zh: "全部清除" })}
                  </button>
                </div>
              )}

              {/* Cards Grid (4 cols xl, 5 cols 2xl) */}
              {pagedSkills.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-10 text-center space-y-3">
                  <Layers className="w-10 h-10 text-ink-400 mx-auto" />
                  <p className="text-sm font-semibold text-ink-700 dark:text-ink-300">
                    {tx({ vi: "Không tìm thấy AI Skill nào khớp bộ lọc hiện tại.", en: "No AI Skills match the current filters.", zh: "没有找到符合当前筛选条件的 AI 技能。" })}
                  </p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    {tx({ vi: "Thử bỏ bớt một điều kiện ở dòng Đang lọc phía trên.", en: "Try removing one of the active filters above.", zh: "请尝试移除上方的某个筛选条件。" })}
                  </p>
                  <button
                    type="button"
                    onClick={() => { setQueryDraft(''); resetFilters(false); }}
                    className="px-4 py-2 rounded-lg bg-[#046bd2] text-white text-xs font-semibold"
                  >
                    {tx({ vi: "Đặt lại tất cả bộ lọc", en: "Reset all filters", zh: "重置所有筛选" })}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
                  {pagedSkills.map((skill) => (
                    <article
                      key={skill.slug}
                      className="group rounded-xl border border-slate-200/90 dark:border-ink-800 bg-white dark:bg-ink-900 hover:border-[#046bd2] transition-all overflow-hidden flex flex-col"
                    >
                      <Link to={`/ai-skills/${skill.slug}/`} className="block overflow-hidden">
                        <div className="group-hover:scale-[1.03] transition-transform duration-300">
                          <SkillCoverVisual skill={skill} lang={lang === 'vi' ? 'vi' : 'en'} difficultyLabels={difficultyLabels} />
                        </div>
                      </Link>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1">
                          <div className="text-[10px] font-bold text-[#046bd2] dark:text-sky-400 truncate">
                            {skill.authorOrg}
                          </div>
                          <Link to={`/ai-skills/${skill.slug}/`}>
                            <SkillCardHeading title={skill.title} as="h2" />
                          </Link>
                          <p className="text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2 leading-relaxed">
                            {skill.shortDesc}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 dark:border-ink-800 flex items-center justify-between gap-1.5 text-[10px]">
                          <span className="px-2 py-0.5 rounded-md font-bold border bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800">
                            {getResourcePointCost(skill.pointsCost)} VNE
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300 font-medium min-w-0"
                            title={skill.compatibleAgents.join(' • ')}
                          >
                            <Bot className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">
                              {skill.compatibleAgents[0]}
                              {skill.compatibleAgents.length > 1 ? ` +${skill.compatibleAgents.length - 1}` : ''}
                            </span>
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 py-6">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => goToPage(Math.max(1, safePage - 1))}
                    className="w-9 h-9 rounded-lg border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 flex items-center justify-center text-xs disabled:opacity-40"
                    aria-label={tx({ vi: "Trang trước", en: "Previous page", zh: "上一页" })}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  {pageWindow(safePage, totalPages).map((page, i) =>
                    page === 'gap' ? (
                      <span key={`gap-${i}`} className="w-6 text-center text-xs text-ink-400">…</span>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        aria-current={safePage === page ? 'page' : undefined}
                        className={`w-9 h-9 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                          safePage === page
                            ? 'bg-[#046bd2] text-white'
                            : 'border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 hover:border-[#046bd2]'
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                    className="w-9 h-9 rounded-lg border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 flex items-center justify-center text-xs disabled:opacity-40"
                    aria-label={tx({ vi: "Trang sau", en: "Next page", zh: "下一页" })}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Interactive Web AI Install Guide (Gemini, ChatGPT, Claude) */}
        <SkillInstallGuideSection isEn={isEn} />

        {/* Marketplace AEO/GEO FAQ Block */}
        <section className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#046bd2]" />
            <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Câu hỏi thường gặp về Sàn AI Skills (AEO/GEO)", en: "Frequently Asked Questions — AI Skills Marketplace", zh: "常见问题 — AI 技能市场" })}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {marketplaceFaqs.map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-xl bg-slate-50 dark:bg-ink-950 border border-slate-200/80 dark:border-ink-800 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-ink-950 dark:text-paper-50">{faq.q}</h3>
                <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
