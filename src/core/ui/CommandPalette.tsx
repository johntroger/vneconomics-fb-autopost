import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Cpu,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
  CornerDownLeft,
} from 'lucide-react';
import { Dialog } from './primitives/Dialog.tsx';
import { searchHeaderIndex, type HeaderSearchItem } from '../data/searchIndexService.ts';
import { useTranslation } from '../i18n/index.ts';
import { tx } from '../i18n/i18nService.ts';
import { useDebouncedValue } from '../utils/storageSchema.ts';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const KIND_LABELS: Record<HeaderSearchItem['kind'], { vi: string; en: string; zh: string }> = {
  post: { vi: 'Bài viết', en: 'Articles', zh: '文章' },
  product: { vi: 'Sách & Tài liệu', en: 'Books & Library', zh: '电子书与资料' },
  course: { vi: 'Khóa học', en: 'Courses', zh: '课程' },
  tech: { vi: 'Sàn Công nghệ', en: 'Tech Mall', zh: '科技广场' },
  glossary: { vi: 'Từ điển', en: 'Glossary', zh: '术语词典' },
};

const QUICK_DESTINATIONS = [
  { url: '/thi-truong/', icon: TrendingUp, vi: 'Trung tâm Dữ liệu Thị trường', en: 'Market Data Hub', zh: '市场数据中心' },
  { url: '/ai-skills/', icon: Sparkles, vi: 'Sàn AI Agent Skills (SKILL.md)', en: 'AI Agent Skills Marketplace', zh: 'AI 智能体技能市场' },
  { url: '/san-cong-nghe/', icon: Cpu, vi: 'Sàn Công nghệ & Giải pháp', en: 'Tech Mall & Solutions', zh: '科技硬件与方案广场' },
  { url: '/thu-vien-sach/', icon: BookOpen, vi: 'Thư viện Sách Kinh tế số', en: 'Digital Library', zh: '数字图书馆' },
  { url: '/hoc-vien/', icon: GraduationCap, vi: 'Học viện Khóa học 0đ', en: 'Free Courses Academy', zh: '免费数字学院' },
  { url: '/danh-gia-nang-luc-so/', icon: GraduationCap, vi: 'Đánh giá Năng lực số (Thông tư 02/2025)', en: 'Digital Competence Assessment (8 Levels)', zh: '数字能力自评（02/2025通告 8级标准）' },
  { url: '/mo-phong/hoi-dong-khoa-hoc/', icon: FileText, vi: 'Hội đồng Phản biện Khoa học Q1', en: 'Q1 Peer Review Council', zh: 'Q1 学术评审委员会' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const { lang } = useTranslation();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebouncedValue(query, 140);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    if (debouncedQuery.trim().length < 2) return [];
    return searchHeaderIndex(debouncedQuery, 20, lang);
  }, [debouncedQuery, lang]);

  const grouped = useMemo(() => {
    const map = new Map<HeaderSearchItem['kind'], HeaderSearchItem[]>();
    for (const item of results) {
      const list = map.get(item.kind) ?? [];
      list.push(item);
      map.set(item.kind, list);
    }
    return Array.from(map.entries());
  }, [results]);

  const flatUrls = useMemo(() => {
    if (debouncedQuery.trim().length < 2) {
      return QUICK_DESTINATIONS.map((d) => d.url);
    }
    return results.map((r) => r.url);
  }, [debouncedQuery, results]);

  const handleSelect = (url: string) => {
    navigate(url);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatUrls.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatUrls.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatUrls.length) % flatUrls.length);
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const target = flatUrls[activeIndex] ?? flatUrls[0];
      if (target) handleSelect(target);
    }
  };

  let runningIdx = -1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      ariaLabel={tx({ vi: 'Tìm kiếm nhanh toàn hệ thống', en: 'Quick global search', zh: '全站快速搜索' })}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-paper-200 dark:border-ink-800">
        <Search className="w-4 h-4 text-editorial-teal shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={tx({
            vi: 'Tìm bài viết, sách, khóa học, công nghệ, thuật ngữ...',
            en: 'Search articles, books, courses, tech, glossary...',
            zh: '搜索文章、书籍、课程、科技或术语...',
          })}
          className="w-full bg-transparent text-sm text-ink-950 dark:text-paper-50 placeholder:text-ink-400 focus:outline-none"
        />
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded border border-paper-300 dark:border-ink-700 text-ink-500">
          ESC
        </kbd>
      </div>

      <div className="p-3 max-h-[60vh] overflow-y-auto space-y-4">
        {debouncedQuery.trim().length < 2 ? (
          <div>
            <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              {tx({ vi: 'Truy cập nhanh', en: 'Quick Destinations', zh: '快速直达' })}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {QUICK_DESTINATIONS.map((dest, idx) => {
                const Icon = dest.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={dest.url}
                    type="button"
                    onClick={() => handleSelect(dest.url)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-editorial-teal/10 text-editorial-teal'
                        : 'hover:bg-paper-200/70 dark:hover:bg-ink-800 text-ink-800 dark:text-paper-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-editorial-teal" />
                    <span className="truncate">{tx({ vi: dest.vi, en: dest.en, zh: dest.zh })}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-500">
            {tx({
              vi: `Không tìm thấy kết quả phù hợp cho “${debouncedQuery}”.`,
              en: `No matching results for “${debouncedQuery}”.`,
              zh: `未找到与“${debouncedQuery}”匹配的结果。`,
            })}
          </div>
        ) : (
          grouped.map(([kind, items]) => (
            <div key={kind}>
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-editorial-teal">
                {tx(KIND_LABELS[kind])} ({items.length})
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  runningIdx += 1;
                  const isActive = runningIdx === activeIndex;
                  return (
                    <li key={`${item.kind}-${item.url}`}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.url)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-editorial-teal/10 text-editorial-teal font-semibold'
                            : 'hover:bg-paper-200/60 dark:hover:bg-ink-800 text-ink-900 dark:text-paper-100'
                        }`}
                      >
                        <span className="line-clamp-1">{item.title}</span>
                        {isActive && <CornerDownLeft className="w-3.5 h-3.5 shrink-0 opacity-70" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-2 border-t border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950/60 flex items-center justify-between text-[11px] text-ink-500">
        <span>
          {tx({
            vi: '↑↓ để chọn · Enter để mở',
            en: '↑↓ to navigate · Enter to open',
            zh: '↑↓ 选择 · Enter 打开',
          })}
        </span>
        <span className="font-mono">Ctrl+K / ⌘K</span>
      </div>
    </Dialog>
  );
};
