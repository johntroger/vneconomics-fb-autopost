import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Filter,
  FolderOpen,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import {
  OPEN_RESOURCE_CATEGORY_LABELS,
  OPEN_RESOURCE_ITEMS,
  OPEN_RESOURCE_SHEETS,
  type OpenResourceSheetMeta,
} from './openResourcesData.ts';

function getHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

export function OpenResourcesPage() {
  const { isEn } = useTranslation();
  const [activeSheet, setActiveSheet] = useState<'all' | OpenResourceSheetMeta['id']>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  useSEO({
    title: isEn
      ? 'Open Educational Resources & Digital Creation Tools (179+)'
      : 'Nguồn Học liệu Mở & Công cụ Sáng tạo Số (179+)',
    description: isEn
      ? 'Curated directory of 179 open-source tools, OER repositories, simulations, AI content creation tools, and free media libraries for educators and learners.'
      : 'Danh bạ 179 công cụ mã nguồn mở, kho học liệu mở (OER), mô phỏng tương tác, công cụ AI và kho media miễn phí phục vụ giảng dạy, nghiên cứu và học tập.',
    canonicalPath: '/nguon-hoc-lieu-mo/',
  });

  const sheetMap = useMemo(() => {
    const map = new Map<OpenResourceSheetMeta['id'], OpenResourceSheetMeta>();
    for (const s of OPEN_RESOURCE_SHEETS) map.set(s.id, s);
    return map;
  }, []);

  const sheetCounts = useMemo(() => {
    const counts: Record<string, number> = { all: OPEN_RESOURCE_ITEMS.length };
    for (const item of OPEN_RESOURCE_ITEMS) {
      counts[item.sheetId] = (counts[item.sheetId] || 0) + 1;
    }
    return counts;
  }, []);

  const availableCategories = useMemo(() => {
    const pool =
      activeSheet === 'all'
        ? OPEN_RESOURCE_ITEMS
        : OPEN_RESOURCE_ITEMS.filter((i) => i.sheetId === activeSheet);
    const counts = new Map<string, number>();
    for (const item of pool) {
      if (!item.category) continue;
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  }, [activeSheet]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPEN_RESOURCE_ITEMS.filter((item) => {
      if (activeSheet !== 'all' && item.sheetId !== activeSheet) return false;
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      const catLabel = OPEN_RESOURCE_CATEGORY_LABELS[item.category];
      const sheetMeta = sheetMap.get(item.sheetId);
      const haystack = [
        item.name,
        item.category,
        catLabel?.vi,
        catLabel?.en,
        item.notes,
        item.url,
        sheetMeta?.titleVi,
        sheetMeta?.titleEn,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeSheet, activeCategory, query, sheetMap]);

  const activeSheetMeta = activeSheet === 'all' ? null : sheetMap.get(activeSheet) || null;
  const hasActiveFilters = activeSheet !== 'all' || activeCategory !== 'all' || query.trim() !== '';

  const handleSelectSheet = (sheetId: 'all' | OpenResourceSheetMeta['id']) => {
    setActiveSheet(sheetId);
    setActiveCategory('all');
  };

  const resetFilters = () => {
    setActiveSheet('all');
    setActiveCategory('all');
    setQuery('');
  };

  const sidebarContent = (
    <div className="space-y-5">
      {/* Search inside sidebar */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-2">
          {isEn ? 'Search Directory' : 'Tìm kiếm nhanh'}
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn ? 'Name, keyword, license...' : 'Tên công cụ, từ khóa, giấy phép...'
            }
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-[#146EBE]/40 focus:border-[#146EBE]"
          />
        </div>
      </div>

      {/* Domain filter list */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400">
            <Layers className="w-3.5 h-3.5" />
            {isEn ? 'Domains (9)' : 'Nhóm chuyên đề (9)'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              {isEn ? 'Reset' : 'Đặt lại'}
            </button>
          )}
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleSelectSheet('all')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeSheet === 'all'
                ? 'bg-[#146EBE] text-white shadow-sm'
                : 'text-ink-700 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-ink-800'
            }`}
          >
            <span className="truncate">{isEn ? 'All Domains' : 'Tất cả nhóm'}</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${
                activeSheet === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
              }`}
            >
              {sheetCounts.all}
            </span>
          </button>

          {OPEN_RESOURCE_SHEETS.map((sheet) => {
            const selected = activeSheet === sheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => handleSelectSheet(sheet.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  selected
                    ? 'bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 font-semibold shadow-sm'
                    : 'text-ink-700 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-ink-800'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: sheet.accent }}
                  />
                  <span className="truncate text-left">{isEn ? sheet.titleEn : sheet.titleVi}</span>
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${
                    selected
                      ? 'bg-white/20 dark:bg-ink-900/15'
                      : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                  }`}
                >
                  {sheetCounts[sheet.id] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filter list */}
      {availableCategories.length > 1 && (
        <div className="pt-3 border-t border-paper-200 dark:border-ink-800">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-2">
            <Filter className="w-3.5 h-3.5" />
            <span>{isEn ? 'Categories' : 'Phân loại'}</span>
          </div>

          <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#146EBE]/12 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-semibold'
                  : 'text-ink-600 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-ink-800'
              }`}
            >
              <span>{isEn ? 'All Categories' : 'Tất cả phân loại'}</span>
              <span className="text-[10px] opacity-75">
                {activeSheet === 'all' ? sheetCounts.all : sheetCounts[activeSheet] || 0}
              </span>
            </button>

            {availableCategories.map(({ key, count }) => {
              const label = OPEN_RESOURCE_CATEGORY_LABELS[key];
              const selected = activeCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveCategory(key)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    selected
                      ? 'bg-[#146EBE]/12 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-semibold'
                      : 'text-ink-600 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-ink-800'
                  }`}
                >
                  <span className="truncate text-left">
                    {isEn ? label?.en || key : label?.vi || key}
                  </span>
                  <span className="text-[10px] opacity-75 shrink-0">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 text-ink-900 dark:text-paper-100">
      {/* Full-width Hero Section */}
      <section className="border-b border-paper-300 dark:border-ink-800 bg-gradient-to-b from-[#146EBE]/8 via-paper-50 to-paper-50 dark:from-[#146EBE]/15 dark:via-ink-950 dark:to-ink-950">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-ink-500 dark:text-ink-400 mb-3"
          >
            <Link to="/" className="hover:text-[#146EBE] transition-colors">
              {isEn ? 'Home' : 'Trang chủ'}
            </Link>
            <span>/</span>
            <Link to="/thu-vien-sach/" className="hover:text-[#146EBE] transition-colors">
              {isEn ? 'Library' : 'Thư viện'}
            </Link>
            <span>/</span>
            <span className="font-semibold text-ink-800 dark:text-paper-200">
              {isEn ? 'Open Educational Resources' : 'Nguồn Học liệu Mở'}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 text-xs font-semibold mb-2.5">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {isEn
                    ? 'VNEconomics Open Knowledge Directory'
                    : 'Danh bạ Tri thức & Công cụ Mở VNEconomics'}
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
                {isEn
                  ? 'Open Educational Material & Creation Tools'
                  : 'Nguồn Học liệu Mở & Công cụ Sáng tạo Nội dung Số'}
              </h1>
              <p className="mt-2 text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
                {isEn
                  ? 'A curated index of 179 open-source authoring tools, OER libraries, interactive simulations, AI creation assistants, and free media repositories for educators, researchers, and digital creators.'
                  : 'Hệ thống 179 công cụ mã nguồn mở, kho học liệu mở (OER), trình mô phỏng tương tác, công cụ AI sáng tạo học liệu và nguồn media miễn phí bản quyền phục vụ giảng viên, nhà nghiên cứu và người học.'}
              </p>
            </div>

            {/* Compact Stats */}
            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/90 dark:bg-ink-900/80 px-4 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-bold text-[#146EBE] dark:text-sky-400">
                  {OPEN_RESOURCE_ITEMS.length}
                </div>
                <div className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {isEn ? 'Resources' : 'Nguồn & Công cụ'}
                </div>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/90 dark:bg-ink-900/80 px-4 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {OPEN_RESOURCE_SHEETS.length}
                </div>
                <div className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {isEn ? 'Domains' : 'Nhóm chuyên đề'}
                </div>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/90 dark:bg-ink-900/80 px-4 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400">
                  {Object.keys(OPEN_RESOURCE_CATEGORY_LABELS).length}
                </div>
                <div className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {isEn ? 'Categories' : 'Phân loại'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-screen Two-Column Workspace */}
      <main className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Mobile filter toggle bar */}
        <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#146EBE]" />
            <span>{isEn ? 'Filters & Domains' : 'Bộ lọc & Chuyên đề'}</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#146EBE]" />
            )}
          </button>
          <span className="text-xs text-ink-600 dark:text-ink-300">
            <strong className="text-ink-950 dark:text-paper-50">{filteredItems.length}</strong> /{' '}
            {OPEN_RESOURCE_ITEMS.length}
          </span>
        </div>

        {mobileFiltersOpen && (
          <div className="lg:hidden mb-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4">
            {sidebarContent}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sticky Sidebar (Desktop) */}
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-20 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 shadow-sm">
            {sidebarContent}
          </aside>

          {/* Right Main Content */}
          <div className="flex-1 min-w-0 w-full">
            {/* Top Status & Active Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600 dark:text-ink-300">
                <span>
                  {isEn ? 'Showing' : 'Đang hiển thị'}{' '}
                  <strong className="text-ink-950 dark:text-paper-50">
                    {filteredItems.length}
                  </strong>{' '}
                  / {OPEN_RESOURCE_ITEMS.length}{' '}
                  {isEn ? 'resources' : 'nguồn học liệu'}
                </span>

                {activeSheetMeta && (
                  <button
                    type="button"
                    onClick={() => handleSelectSheet('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-paper-200 dark:bg-ink-800 text-ink-800 dark:text-paper-200 font-medium hover:bg-paper-300 dark:hover:bg-ink-700"
                  >
                    <span>{isEn ? activeSheetMeta.titleEn : activeSheetMeta.titleVi}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {activeCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#146EBE]/12 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-medium"
                  >
                    <span>
                      {isEn
                        ? OPEN_RESOURCE_CATEGORY_LABELS[activeCategory]?.en || activeCategory
                        : OPEN_RESOURCE_CATEGORY_LABELS[activeCategory]?.vi || activeCategory}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {query.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-medium"
                  >
                    <span>"{query.trim()}"</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-medium transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset all' : 'Xóa bộ lọc'}</span>
                </button>
              )}
            </div>

            {/* Active Domain Guidance Banner */}
            {activeSheetMeta && (
              <div
                className="mb-5 rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3 flex items-start gap-3"
                style={{ borderLeftWidth: '4px', borderLeftColor: activeSheetMeta.accent }}
              >
                <FolderOpen
                  className="w-4 h-4 mt-0.5 shrink-0"
                  style={{ color: activeSheetMeta.accent }}
                />
                <div className="text-xs sm:text-sm">
                  <div className="font-semibold text-ink-900 dark:text-paper-100">
                    {isEn ? activeSheetMeta.titleEn : activeSheetMeta.titleVi}
                  </div>
                  <p className="text-ink-600 dark:text-ink-300 mt-0.5">
                    {isEn ? activeSheetMeta.subtitleEn : activeSheetMeta.subtitleVi}
                  </p>
                </div>
              </div>
            )}

            {/* Results Grid (up to 4 columns on full-screen) */}
            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-paper-300 dark:border-ink-700 bg-white/60 dark:bg-ink-900/40 p-10 text-center">
                <p className="text-sm font-medium text-ink-700 dark:text-ink-300">
                  {isEn
                    ? 'No matching tools or resources found for your current filter.'
                    : 'Không tìm thấy công cụ hoặc học liệu nào khớp với bộ lọc hiện tại.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-semibold hover:bg-[#115ca0] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Show all 179 resources' : 'Hiển thị toàn bộ 179 nguồn'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                  const sheet = sheetMap.get(item.sheetId);
                  const catLabel = OPEN_RESOURCE_CATEGORY_LABELS[item.category];
                  const isCreateTool = item.notes.startsWith('Create:');
                  return (
                    <article
                      key={item.id}
                      className="group rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 flex flex-col justify-between hover:border-[#146EBE]/50 dark:hover:border-sky-500/40 hover:shadow-md transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-paper-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 truncate">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: sheet?.accent || '#146EBE' }}
                            />
                            <span className="truncate">
                              {isEn ? sheet?.titleEn : sheet?.titleVi}
                            </span>
                          </span>
                          <span className="text-[11px] font-mono text-ink-400 shrink-0">
                            #{item.order}
                          </span>
                        </div>

                        <h2 className="text-base font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] dark:group-hover:text-sky-400 transition-colors">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-start gap-1.5"
                          >
                            <span>{item.name}</span>
                            <ExternalLink className="w-3.5 h-3.5 mt-1 shrink-0 opacity-60 group-hover:opacity-100" />
                          </a>
                        </h2>

                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {item.category && (
                            <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#146EBE]/8 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300">
                              {isEn ? catLabel?.en || item.category : catLabel?.vi || item.category}
                            </span>
                          )}
                          {isCreateTool && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                              <Sparkles className="w-3 h-3" />
                              {isEn ? 'Authoring Tool' : 'Tạo mô phỏng'}
                            </span>
                          )}
                        </div>

                        {item.notes && (
                          <p className="mt-2.5 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">
                            {item.notes}
                          </p>
                        )}
                      </div>

                      <div className="mt-3.5 pt-3 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-ink-400 truncate">
                          {getHostname(item.url)}
                        </span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#146EBE] dark:text-sky-400 hover:underline shrink-0"
                        >
                          <span>{isEn ? 'Visit' : 'Truy cập'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Cross-link footer inside Library */}
            <section className="mt-10 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-[#146EBE] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50">
                    {isEn
                      ? 'Explore more in VNEconomics Library'
                      : 'Khám phá thêm trong Thư viện VNEconomics'}
                  </h3>
                  <p className="text-xs text-ink-600 dark:text-ink-300 mt-0.5">
                    {isEn
                      ? 'Browse curated economics & AI books, public NFT bookshelves, and specialized AI Skills.'
                      : 'Xem thêm tủ sách Kinh tế số & AI, Tủ sách Công cộng NFT và Sàn AI Skills chuyên sâu.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  to="/thu-vien-sach/"
                  className="px-3.5 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-semibold hover:bg-[#115ca0] transition-colors"
                >
                  {isEn ? 'Digital Book Library' : 'Thư viện Sách'}
                </Link>
                <Link
                  to="/ai-skills/"
                  className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-semibold hover:bg-paper-100 dark:hover:bg-ink-800 transition-colors"
                >
                  {isEn ? 'AI Skills' : 'Sàn AI Skills'}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
