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
  Sparkles,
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

  const handleSelectSheet = (sheetId: 'all' | OpenResourceSheetMeta['id']) => {
    setActiveSheet(sheetId);
    setActiveCategory('all');
  };

  const resetFilters = () => {
    setActiveSheet('all');
    setActiveCategory('all');
    setQuery('');
  };

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 text-ink-900 dark:text-paper-100">
      {/* Hero Section */}
      <section className="border-b border-paper-300 dark:border-ink-800 bg-gradient-to-b from-[#146EBE]/8 via-paper-50 to-paper-50 dark:from-[#146EBE]/15 dark:via-ink-950 dark:to-ink-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-ink-500 dark:text-ink-400 mb-5"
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

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 text-xs font-semibold mb-3">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {isEn
                    ? 'VNEconomics Open Knowledge Directory'
                    : 'Danh bạ Tri thức & Công cụ Mở VNEconomics'}
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-ink-950 dark:text-paper-50">
                {isEn
                  ? 'Open Educational Material & Creation Tools'
                  : 'Nguồn Học liệu Mở & Công cụ Sáng tạo Nội dung Số'}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ink-600 dark:text-ink-300 leading-relaxed">
                {isEn
                  ? 'A curated index of 179 open-source authoring tools, OER libraries, interactive simulations, AI creation assistants, and free media repositories for educators, researchers, and digital creators.'
                  : 'Hệ thống 179 công cụ mã nguồn mở, kho học liệu mở (OER), trình mô phỏng tương tác, công cụ AI sáng tạo học liệu và nguồn media miễn phí bản quyền phục vụ giảng viên, nhà nghiên cứu và người học.'}
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/80 dark:bg-ink-900/70 px-4 py-3 text-center">
                <div className="text-xl sm:text-2xl font-bold text-[#146EBE] dark:text-sky-400">
                  {OPEN_RESOURCE_ITEMS.length}
                </div>
                <div className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {isEn ? 'Resources' : 'Nguồn & Công cụ'}
                </div>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/80 dark:bg-ink-900/70 px-4 py-3 text-center">
                <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {OPEN_RESOURCE_SHEETS.length}
                </div>
                <div className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {isEn ? 'Domains' : 'Nhóm chuyên đề'}
                </div>
              </div>
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50/80 dark:bg-ink-900/70 px-4 py-3 text-center">
                <div className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Domain Tabs */}
        <div className="space-y-5 mb-7">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search tools, OER repositories, licenses, or keywords (e.g. H5P, CC BY, PhET)...'
                    : 'Tìm theo tên công cụ, kho OER, giấy phép hoặc từ khóa (vd: H5P, CC BY, PhET)...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-paper-100 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-[#146EBE]/40 focus:border-[#146EBE]"
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-ink-600 dark:text-ink-300">
              <span>
                {isEn ? 'Showing' : 'Đang hiển thị'}{' '}
                <strong className="text-ink-950 dark:text-paper-50">{filteredItems.length}</strong> /{' '}
                {OPEN_RESOURCE_ITEMS.length}
              </span>
              {(activeSheet !== 'all' || activeCategory !== 'all' || query.trim() !== '') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 font-medium transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset' : 'Đặt lại'}</span>
                </button>
              )}
            </div>
          </div>

          {/* 9 Domain Tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectSheet('all')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeSheet === 'all'
                  ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-sm'
                  : 'bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-[#146EBE]/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isEn ? 'All Domains' : 'Tất cả nhóm'}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] ${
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
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    selected
                      ? 'bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 border-ink-900 dark:border-paper-100 shadow-sm'
                      : 'bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700 hover:border-ink-400 dark:hover:border-ink-500'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: sheet.accent }}
                  />
                  <span>{isEn ? sheet.titleEn : sheet.titleVi}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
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

          {/* Category Filter Pills */}
          {availableCategories.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 dark:text-ink-400 mr-1">
                <Filter className="w-3 h-3" />
                {isEn ? 'Category:' : 'Phân loại:'}
              </span>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-[#146EBE]/12 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-semibold'
                    : 'bg-paper-200/70 dark:bg-ink-800/70 text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'
                }`}
              >
                {isEn ? 'All' : 'Tất cả'}
              </button>
              {availableCategories.map(({ key, count }) => {
                const label = OPEN_RESOURCE_CATEGORY_LABELS[key];
                const selected = activeCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCategory(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      selected
                        ? 'bg-[#146EBE]/12 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-semibold'
                        : 'bg-paper-200/70 dark:bg-ink-800/70 text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'
                    }`}
                  >
                    {isEn ? label?.en || key : label?.vi || key} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Domain Guidance Banner */}
          {activeSheetMeta && (
            <div
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3 flex items-start gap-3"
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
        </div>

        {/* Results Grid */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const sheet = sheetMap.get(item.sheetId);
              const catLabel = OPEN_RESOURCE_CATEGORY_LABELS[item.category];
              const isCreateTool = item.notes.startsWith('Create:');
              return (
                <article
                  key={item.id}
                  className="group rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 flex flex-col justify-between hover:border-[#146EBE]/50 dark:hover:border-sky-500/40 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-paper-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: sheet?.accent || '#146EBE' }}
                        />
                        {isEn ? sheet?.titleEn : sheet?.titleVi}
                      </span>
                      <span className="text-[11px] font-mono text-ink-400">#{item.order}</span>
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
                      <p className="mt-3 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2">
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
        <section className="mt-12 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
      </main>
    </div>
  );
}
