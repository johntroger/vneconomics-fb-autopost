import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import type { CatalogProduct } from '../../core/data/catalogTypes.ts';
import { handleCoverImageError, resolveMediaUrl } from '../../core/data/media.ts';
import { getProducts } from '../../core/data/products.ts';
import type { SupportedLanguage } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { AdminMediaAuditPanel } from './AdminMediaAuditPanel.tsx';

interface DbProductRow extends CatalogProduct {
  id?: number;
  status?: 'published' | 'draft';
  download_count?: number;
  updated_at?: string;
}

interface AdminLibraryManagerProps {
  isUnlocked: boolean;
  isEn: boolean;
  lang: SupportedLanguage;
  getAdminAuthHeaders: () => Promise<Record<string, string>>;
}

interface EditorFormState {
  isNew: boolean;
  slug: string;
  title: string;
  category_slug: string;
  category_name: string;
  points_cost: number;
  cover_image: string;
  clear_cover: boolean;
  external_url: string;
  short_description: string;
  description_html: string;
  status: 'published' | 'draft';
}

function slugifyVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const AdminLibraryManager: React.FC<AdminLibraryManagerProps> = ({
  isUnlocked,
  isEn,
  lang,
  getAdminAuthHeaders,
}) => {
  const staticProducts = useMemo(() => getProducts(lang), [lang]);
  const [dbRows, setDbRows] = useState<DbProductRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [quickFilter, setQuickFilter] = useState<'all' | 'missing_cover' | 'db_edited' | 'draft'>('all');

  const [editor, setEditor] = useState<EditorFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [loadingDesc, setLoadingDesc] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  // Media Library Picker state
  interface MediaItem {
    url: string;
    name: string;
    source?: string;
  }
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [serverMedia, setServerMedia] = useState<MediaItem[]>([]);
  const [mediaQuery, setMediaQuery] = useState('');

  const openMediaPicker = async () => {
    setMediaOpen(true);
    setMediaQuery('');
    setMediaLoading(true);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/products.php?media=1', { headers });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok && Array.isArray(json.data)) {
        setServerMedia(json.data);
      }
    } catch {
      // Fallback to catalog covers if PHP media endpoint unavailable
    } finally {
      setMediaLoading(false);
    }
  };

  const fetchDbProducts = useCallback(async () => {
    setLoading(true);
    try {
      const headers = isUnlocked ? await getAdminAuthHeaders() : {};
      const useAdminEndpoint = isUnlocked && Object.keys(headers).length > 0;
      const res = await fetch(useAdminEndpoint ? '/api/products.php?admin=1' : '/api/products.php', {
        headers,
      });
      if (!res.ok) {
        if (useAdminEndpoint) {
          const fallback = await fetch('/api/products.php');
          const fbJson = await fallback.json().catch(() => null);
          if (fbJson?.ok && Array.isArray(fbJson.data)) {
            setDbRows(fbJson.data);
          }
        }
        return;
      }
      const json = await res.json().catch(() => null);
      if (json?.ok && Array.isArray(json.data)) {
        setDbRows(json.data);
      }
    } catch {
      // Local vite dev without PHP backend: keep static catalog
    } finally {
      setLoading(false);
    }
  }, [getAdminAuthHeaders, isUnlocked]);

  useEffect(() => {
    void fetchDbProducts();
  }, [fetchDbProducts]);

  const dbBySlug = useMemo(() => {
    const map = new Map<string, DbProductRow>();
    for (const row of dbRows) {
      if (row.slug) map.set(row.slug, row);
    }
    return map;
  }, [dbRows]);

  const mergedItems = useMemo(() => {
    const mergedStatic = staticProducts.map((base) => {
      const ov = dbBySlug.get(base.slug);
      if (!ov) {
        return { ...base, status: 'published' as const, inDb: false };
      }
      return {
        ...base,
        title: ov.title || base.title,
        category_slug: ov.category_slug || base.category_slug,
        category_name: ov.category_name || base.category_name,
        unlock_type: ov.unlock_type || base.unlock_type,
        points_cost: typeof ov.points_cost === 'number' ? ov.points_cost : Number(ov.points_cost ?? base.points_cost),
        cover_image: ov.cover_image || base.cover_image,
        external_url: ov.external_url || base.external_url,
        short_description: ov.short_description || base.short_description,
        description_html: ov.description_html || base.description_html,
        status: ov.status || ('published' as const),
        inDb: true,
      };
    });

    const staticSlugs = new Set(staticProducts.map((p) => p.slug));
    const extras = dbRows
      .filter((r) => r.slug && !staticSlugs.has(r.slug))
      .map((r) => ({
        ...r,
        status: r.status || ('published' as const),
        inDb: true,
      }));

    return [...extras, ...mergedStatic];
  }, [staticProducts, dbRows, dbBySlug]);

  const allMediaItems = useMemo(() => {
    const map = new Map<string, MediaItem>();
    for (const m of serverMedia) {
      if (m.url && !map.has(m.url)) {
        map.set(m.url, m);
      }
    }
    for (const item of mergedItems) {
      if (item.cover_image && !map.has(item.cover_image)) {
        const cleanPath = item.cover_image.split('?')[0];
        const fname = cleanPath.split('/').pop() || item.slug;
        map.set(item.cover_image, {
          url: item.cover_image,
          name: fname,
          source: 'catalog',
        });
      }
    }
    const q = mediaQuery.trim().toLowerCase();
    const list = Array.from(map.values());
    if (!q) return list;
    return list.filter(
      (m) => m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q),
    );
  }, [serverMedia, mergedItems, mediaQuery]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of mergedItems) {
      if (item.category_slug && !map.has(item.category_slug)) {
        map.set(item.category_slug, item.category_name || item.category_slug);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [mergedItems]);

  const missingCoverCount = useMemo(
    () => mergedItems.filter((i) => !i.cover_image).length,
    [mergedItems],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedItems.filter((item) => {
      if (catFilter !== 'all' && item.category_slug !== catFilter) return false;
      if (quickFilter === 'missing_cover' && item.cover_image) return false;
      if (quickFilter === 'db_edited' && !item.inDb) return false;
      if (quickFilter === 'draft' && item.status !== 'draft') return false;
      if (q) {
        const hay = `${item.title} ${item.slug} ${item.category_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mergedItems, catFilter, quickFilter, query]);

  const openEditModal = async (item: (typeof mergedItems)[number]) => {
    setNotice(null);
    setEditor({
      isNew: false,
      slug: item.slug,
      title: item.title,
      category_slug: item.category_slug || 'kinh-te-so',
      category_name: item.category_name || 'Sách Kinh tế số',
      points_cost: Number(item.points_cost ?? 0),
      cover_image: item.cover_image || '',
      clear_cover: false,
      external_url: item.external_url || '',
      short_description: item.short_description || '',
      description_html: item.description_html || '',
      status: item.status || 'published',
    });

    if (!item.description_html) {
      setLoadingDesc(true);
      try {
        const res = await fetch(
          `/products-content/${encodeURIComponent(item.slug)}${tx({ vi: "", en: ".en", zh: ".en" })}.json`,
        );
        if (res.ok) {
          const data = (await res.json()) as { description_html?: string };
          if (data?.description_html) {
            setEditor((prev) =>
              prev && prev.slug === item.slug && !prev.description_html
                ? { ...prev, description_html: data.description_html || '' }
                : prev,
            );
          }
        }
      } catch {
        // Ignore if lazy content file doesn't exist
      } finally {
        setLoadingDesc(false);
      }
    }
  };

  const openNewModal = () => {
    setNotice(null);
    const defaultCat = categories[0] || { slug: 'kinh-te-so', name: 'Sách Kinh tế số' };
    setEditor({
      isNew: true,
      slug: '',
      title: '',
      category_slug: defaultCat.slug,
      category_name: defaultCat.name,
      points_cost: 0,
      cover_image: '',
      clear_cover: false,
      external_url: '',
      short_description: '',
      description_html: '',
      status: 'published',
    });
  };

  const handleUploadCoverFile = async (file: File) => {
    if (!editor) return;
    if (file.size > 5 * 1024 * 1024) {
      setNotice({
        ok: false,
        text: tx({ vi: "Ảnh bìa phải nhỏ hơn 5MB.", en: "Image must be under 5MB.", zh: "图片必须小于 5MB。" }),
      });
      return;
    }
    setUploadingCover(true);
    setNotice(null);
    try {
      const dataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
        reader.readAsDataURL(file);
      });
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/products.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({
          action: 'upload_cover',
          slug: editor.slug || slugifyVi(editor.title) || 'book',
          data_uri: dataUri,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json?.data?.cover_image) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setEditor((prev) =>
        prev
          ? {
              ...prev,
              cover_image: json.data.cover_image,
              clear_cover: false,
            }
          : prev,
      );
      setNotice({
        ok: true,
        text: tx({ vi: "Đã tải ảnh lên máy chủ! Bấm \"Lưu thay đổi\" để cập nhật vào sách.", en: "Cover image uploaded! Click \"Save Changes\" to apply.", zh: "封面已上传！点击“保存更改”以应用。" }),
      });
    } catch (err) {
      setNotice({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : tx({ vi: "Lỗi tải ảnh lên máy chủ.", en: "Failed to upload cover image.", zh: "封面上传失败。" }),
      });
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const finalSlug = (editor.slug || slugifyVi(editor.title)).trim();
    if (!finalSlug || !editor.title.trim()) {
      setNotice({
        ok: false,
        text: tx({ vi: "Vui lòng nhập đầy đủ Tiêu đề và Slug.", en: "Title and Slug are required.", zh: "标题和 Slug 为必填项。" }),
      });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/products.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({
          action: 'upsert_book',
          slug: finalSlug,
          title: editor.title.trim(),
          category_slug: editor.category_slug.trim() || 'kinh-te-so',
          category_name: editor.category_name.trim() || 'Sách Kinh tế số',
          points_cost: Number(editor.points_cost) || 0,
          cover_image: editor.clear_cover ? '' : editor.cover_image.trim(),
          clear_cover: editor.clear_cover,
          external_url: editor.external_url.trim(),
          short_description: editor.short_description.trim(),
          description_html: editor.description_html,
          status: editor.status,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setNotice({
        ok: true,
        text: isEn
          ? `Saved "${editor.title.trim()}" successfully.`
          : `Đã lưu "${editor.title.trim()}" thành công lên hệ thống!`,
      });
      setEditor(null);
      await fetchDbProducts();
    } catch (err) {
      setNotice({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : tx({ vi: "Không thể lưu sách (kiểm tra kết nối API/DB và quyền Admin).", en: "Failed to save book.", zh: "保存书籍失败。" }),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#146EBE]">
            <BookOpen className="w-4 h-4" />
            <span>{tx({ vi: "Quản lý Thư viện Sách (/thu-vien-sach/)", en: "Library & Books CMS", zh: "图书馆与书籍 CMS" })}</span>
          </div>
          <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50 mt-1">
            {isEn
              ? `Edit Books, Covers & Resources (${mergedItems.length} items)`
              : `Chỉnh sửa Sách, Ảnh bìa & Tài liệu (${mergedItems.length} mục)`}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
            {tx({ vi: "Cập nhật thủ công ảnh bìa (dán URL hoặc upload từ máy), mô tả, điểm VNE Points hoặc thêm sách mới. Mọi thay đổi sẽ tự động ghi đè hiển thị trên /thu-vien-sach/.", en: "Update cover images, descriptions, points cost, or add new books. Changes override the static catalog immediately on /thu-vien-sach/.", zh: "更新封面、描述、积分成本或添加新书。更改将立即覆盖 /thu-vien-sach/ 上的静态目录。" })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/thu-vien-sach/"
            target="_blank"
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{tx({ vi: "Mở /thu-vien-sach/", en: "View Live Library", zh: "查看实时图书馆" })}</span>
          </Link>
          <button
            type="button"
            onClick={() => void fetchDbProducts()}
            disabled={loading}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{tx({ vi: "Làm mới", en: "Refresh", zh: "刷新" })}</span>
          </button>
          <button
            type="button"
            onClick={() => setAuditOpen((v) => !v)}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-semibold hover:border-editorial-teal inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HardDrive className="w-3.5 h-3.5 text-editorial-teal" />
            <span>{tx({ vi: 'Rà soát ảnh thừa', en: 'Media Audit', zh: '清理多余图片' })}</span>
          </button>
          <button
            type="button"
            onClick={openNewModal}
            className="px-3.5 py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{tx({ vi: "Thêm sách mới", en: "Add New Book", zh: "添加新书" })}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
            notice.ok
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
          }`}
        >
          {notice.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {auditOpen && <AdminMediaAuditPanel onClose={() => setAuditOpen(false)} getAdminAuthHeaders={getAdminAuthHeaders} />}

      {/* Filters */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: "Tìm theo tên sách hoặc slug...", en: "Search by book title or slug...", zh: "按书名或 slug 搜索..." })}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs min-w-[200px]"
          >
            <option value="all">{tx({ vi: "Tất cả danh mục", en: "All Categories", zh: "所有分类" })}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: 'all' as const, label: isEn ? `All (${mergedItems.length})` : `Tất cả (${mergedItems.length})` },
            {
              id: 'missing_cover' as const,
              label: isEn ? `Missing Cover (${missingCoverCount})` : `Thiếu ảnh bìa (${missingCoverCount})`,
            },
            {
              id: 'db_edited' as const,
              label: isEn ? `Edited in DB (${dbRows.length})` : `Đã sửa trong DB (${dbRows.length})`,
            },
            { id: 'draft' as const, label: tx({ vi: "Bản nháp (Ẩn)", en: "Drafts", zh: "草稿" }) },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setQuickFilter(pill.id)}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer transition ${
                quickFilter === pill.id
                  ? 'bg-[#146EBE] text-white'
                  : 'bg-paper-200/70 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-paper-300/70'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* WordPress-style Table */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-paper-100 dark:bg-ink-950 border-b border-paper-200 dark:border-ink-800 text-ink-600 dark:text-ink-400 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 w-16">{tx({ vi: "Ảnh bìa", en: "Cover", zh: "封面" })}</th>
                <th className="py-3 px-4">{tx({ vi: "Tiêu đề & Đường dẫn", en: "Title & Slug", zh: "标题与 Slug" })}</th>
                <th className="py-3 px-4">{tx({ vi: "Danh mục", en: "Category", zh: "分类" })}</th>
                <th className="py-3 px-4 w-28">{tx({ vi: "Mở khóa", en: "Points", zh: "积分" })}</th>
                <th className="py-3 px-4 w-32">{tx({ vi: "Trạng thái", en: "Status", zh: "状态" })}</th>
                <th className="py-3 px-4 w-28 text-right">{tx({ vi: "Thao tác", en: "Action", zh: "操作" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {filteredItems.map((item) => {
                const imgSrc = resolveMediaUrl(item.cover_image);
                return (
                  <tr
                    key={item.slug}
                    className="hover:bg-paper-100/60 dark:hover:bg-ink-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-4">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.title}
                          onError={handleCoverImageError}
                          className="w-11 h-14 object-cover rounded border border-paper-300 dark:border-ink-700 bg-paper-200 dark:bg-ink-800"
                        />
                      ) : (
                        <div className="w-11 h-14 rounded border border-dashed border-amber-500/60 bg-amber-500/10 flex flex-col items-center justify-center text-[9px] text-amber-700 dark:text-amber-300 text-center leading-tight px-0.5">
                          <ImageIcon className="w-3.5 h-3.5 mb-0.5" />
                          <span>Thiếu</span>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 max-w-md">
                      <div className="font-bold text-ink-950 dark:text-paper-50 line-clamp-2">
                        {item.title}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-ink-500">
                        <code className="bg-paper-200/70 dark:bg-ink-800 px-1.5 py-0.5 rounded">
                          {item.slug}
                        </code>
                        <Link
                          to={`/product/${item.slug}/`}
                          target="_blank"
                          className="text-[#146EBE] hover:underline inline-flex items-center gap-0.5"
                        >
                          <span>{tx({ vi: "Xem", en: "Preview", zh: "预览" })}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-ink-700 dark:text-ink-300">
                      {item.category_name || item.category_slug}
                    </td>
                    <td className="py-2.5 px-4 font-semibold">
                      {Number(item.points_cost) > 0 ? (
                        <span className="text-amber-700 dark:text-amber-400">
                          {item.points_cost} VNE
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {tx({ vi: "Miễn phí 0đ", en: "Free ($0)", zh: "免费 (¥0)" })}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === 'draft'
                              ? 'bg-ink-200 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {item.status === 'draft'
                            ? tx({ vi: "Bản nháp", en: "Draft", zh: "草稿" })
                            : tx({ vi: "Hiển thị", en: "Published", zh: "已发布" })}
                        </span>
                        {item.inDb && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                            DB Custom
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void openEditModal(item)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-ink-950 border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#146EBE]" />
                        <span>{tx({ vi: "Chỉnh sửa", en: "Edit", zh: "编辑" })}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-ink-500">
                    {tx({ vi: "Không tìm thấy sách hoặc tài liệu nào phù hợp.", en: "No matching books found.", zh: "未找到匹配的书籍。" })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* WordPress-style Edit / Create Modal */}
      {editor && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-700 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between bg-white dark:bg-ink-950">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE]">
                  {editor.isNew
                    ? tx({ vi: "Thêm Sách / Tài liệu mới", en: "Add New Library Item", zh: "添加新图书馆项目" })
                    : tx({ vi: "Chỉnh sửa Sách / Tài liệu", en: "Edit Library Item", zh: "编辑图书馆项目" })}
                </div>
                <h3 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50 truncate">
                  {editor.title || (tx({ vi: "Chưa đặt tiêu đề", en: "Untitled Book", zh: "未命名书籍" }))}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="p-1.5 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800 text-ink-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="flex-1 overflow-y-auto p-6 space-y-5">
              {notice && (
                <div
                  className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                    notice.ok
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {notice.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  <span>{notice.text}</span>
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 columns: Main fields */}
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {tx({ vi: "Tiêu đề Sách / Tài liệu *", en: "Book / Resource Title *", zh: "书籍 / 资源标题 *" })}
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditor((prev) =>
                          prev
                            ? {
                                ...prev,
                                title: val,
                                slug: prev.isNew ? slugifyVi(val) : prev.slug,
                              }
                            : prev,
                        );
                      }}
                      className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Slug (URL) *</label>
                      <input
                        type="text"
                        required
                        readOnly={!editor.isNew}
                        value={editor.slug}
                        onChange={(e) =>
                          setEditor((prev) => (prev ? { ...prev, slug: e.target.value } : prev))
                        }
                        className={`w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 text-xs ${
                          editor.isNew
                            ? 'bg-white dark:bg-ink-950'
                            : 'bg-paper-100 dark:bg-ink-800 text-ink-500 cursor-not-allowed'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tx({ vi: "Điểm mở khóa (0 = Miễn phí 0đ)", en: "Unlock Cost (VNE Points)", zh: "解锁成本 (VNE 积分)" })}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={editor.points_cost}
                        onChange={(e) =>
                          setEditor((prev) =>
                            prev ? { ...prev, points_cost: Math.max(0, Number(e.target.value) || 0) } : prev,
                          )
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tx({ vi: "Chọn danh mục có sẵn", en: "Category Preset", zh: "预设分类" })}
                      </label>
                      <select
                        value={editor.category_slug}
                        onChange={(e) => {
                          const found = categories.find((c) => c.slug === e.target.value);
                          setEditor((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  category_slug: e.target.value,
                                  category_name: found?.name || prev.category_name,
                                }
                              : prev,
                          );
                        }}
                        className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tx({ vi: "Trạng thái hiển thị", en: "Status", zh: "状态" })}
                      </label>
                      <select
                        value={editor.status}
                        onChange={(e) =>
                          setEditor((prev) =>
                            prev
                              ? { ...prev, status: e.target.value === 'draft' ? 'draft' : 'published' }
                              : prev,
                          )
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                      >
                        <option value="published">{tx({ vi: "Hiển thị (Published)", en: "Published (Visible)", zh: "已发布 (可见)" })}</option>
                        <option value="draft">{tx({ vi: "Bản nháp (Ẩn)", en: "Draft (Hidden)", zh: "草稿 (隐藏)" })}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {tx({ vi: "Link tải tài liệu / External URL", en: "Download / External URL", zh: "下载 / 外部链接" })}
                    </label>
                    <input
                      type="text"
                      value={editor.external_url}
                      onChange={(e) =>
                        setEditor((prev) => (prev ? { ...prev, external_url: e.target.value } : prev))
                      }
                      placeholder="https://... hoặc /wp-content/uploads/..."
                      className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {tx({ vi: "Mô tả ngắn", en: "Short Description", zh: "简短描述" })}
                    </label>
                    <textarea
                      rows={3}
                      value={editor.short_description}
                      onChange={(e) =>
                        setEditor((prev) =>
                          prev ? { ...prev, short_description: e.target.value } : prev,
                        )
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold">
                        {tx({ vi: "Nội dung chi tiết (hỗ trợ HTML)", en: "Detailed Content (HTML)", zh: "详细内容 (HTML)" })}
                      </label>
                      {loadingDesc && (
                        <span className="text-[11px] text-[#146EBE] inline-flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {tx({ vi: "Đang tải nội dung cũ...", en: "Loading content...", zh: "正在加载内容..." })}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={6}
                      value={editor.description_html}
                      onChange={(e) =>
                        setEditor((prev) =>
                          prev ? { ...prev, description_html: e.target.value } : prev,
                        )
                      }
                      placeholder="<p>Giới thiệu nội dung sách...</p>"
                      className="w-full px-3.5 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Right column: Cover image uploader & preview (WordPress Featured Image box) */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-ink-700 dark:text-ink-300 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#146EBE]" />
                      <span>{tx({ vi: "Ảnh bìa sách (Featured Image)", en: "Book Cover Image", zh: "书籍封面图片" })}</span>
                    </div>

                    <div className="aspect-[3/4] w-full rounded-lg border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-900 overflow-hidden flex items-center justify-center">
                      {!editor.clear_cover && editor.cover_image ? (
                        <img
                          src={resolveMediaUrl(editor.cover_image) || editor.cover_image}
                          alt={editor.title}
                          onError={handleCoverImageError}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-4 text-ink-400 space-y-1">
                          <ImageIcon className="w-8 h-8 mx-auto opacity-60" />
                          <div className="text-xs font-semibold">
                            {tx({ vi: "Chưa có ảnh bìa", en: "No cover image", zh: "无封面图片" })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-ink-600 dark:text-ink-400 mb-1">
                        {tx({ vi: "Dán link ảnh (URL hoặc /uploads/...)", en: "Paste Image URL", zh: "粘贴图片链接" })}
                      </label>
                      <input
                        type="text"
                        value={editor.clear_cover ? '' : editor.cover_image}
                        onChange={(e) =>
                          setEditor((prev) =>
                            prev
                              ? { ...prev, cover_image: e.target.value, clear_cover: false }
                              : prev,
                          )
                        }
                        placeholder="https://... hoặc /uploads/books/..."
                        className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-xs"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => void openMediaPicker()}
                        className="w-full px-3 py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>
                          {tx({ vi: "Chọn từ Thư viện Media có sẵn", en: "Choose from Media Library", zh: "从媒体库选择" })}
                        </span>
                      </button>

                      <label className="w-full px-3 py-2 rounded-lg bg-[#146EBE]/10 hover:bg-[#146EBE]/20 border border-[#146EBE]/30 text-[#146EBE] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                        {uploadingCover ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {uploadingCover
                            ? tx({ vi: "Đang tải lên...", en: "Uploading...", zh: "正在上传..." })
                            : tx({ vi: "Tải ảnh từ máy tính", en: "Upload Image from Computer", zh: "从电脑上传图片" })}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={uploadingCover}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUploadCoverFile(f);
                            e.currentTarget.value = '';
                          }}
                          className="hidden"
                        />
                      </label>

                      {editor.cover_image && !editor.clear_cover && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditor((prev) =>
                              prev ? { ...prev, cover_image: '', clear_cover: true } : prev,
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{tx({ vi: "Xóa ảnh bìa", en: "Remove Cover", zh: "移除封面" })}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-paper-200 dark:border-ink-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="px-4 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-semibold cursor-pointer"
                >
                  {tx({ vi: "Hủy", en: "Cancel", zh: "取消" })}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingCover}
                  className="px-5 py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{tx({ vi: "Lưu thay đổi", en: "Save Changes", zh: "保存更改" })}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WordPress-style Media Library Picker Modal */}
      {mediaOpen && editor && (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-700 rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between bg-white dark:bg-ink-950 gap-3">
              <div>
                <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#146EBE]" />
                  <span>{tx({ vi: "Thư viện Media có sẵn trên máy chủ", en: "Media Library", zh: "媒体库" })}</span>
                </h3>
                <p className="text-[11px] text-ink-500">
                  {isEn
                    ? `Select an existing image (${allMediaItems.length} available) without re-uploading.`
                    : `Chọn ảnh có sẵn (${allMediaItems.length} ảnh) để dùng lại, không cần upload trùng lặp.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMediaOpen(false)}
                className="p-1.5 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800 text-ink-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-paper-200 dark:border-ink-800 flex items-center gap-2 bg-paper-50 dark:bg-ink-900">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaQuery}
                  onChange={(e) => setMediaQuery(e.target.value)}
                  placeholder={tx({ vi: "Tìm theo tên file hoặc đường dẫn ảnh...", en: "Search filename or URL...", zh: "搜索文件名或链接..." })}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => void openMediaPicker()}
                disabled={mediaLoading}
                className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${mediaLoading ? 'animate-spin' : ''}`} />
                <span>{tx({ vi: "Tải lại", en: "Reload", zh: "重新加载" })}</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {mediaLoading && allMediaItems.length === 0 ? (
                <div className="py-16 text-center text-xs text-ink-500 flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-[#146EBE]" />
                  <span>{tx({ vi: "Đang quét thư viện ảnh...", en: "Loading media...", zh: "正在扫描媒体库..." })}</span>
                </div>
              ) : allMediaItems.length === 0 ? (
                <div className="py-16 text-center text-xs text-ink-500">
                  {tx({ vi: "Không tìm thấy ảnh nào phù hợp.", en: "No matching images found.", zh: "未找到匹配的图片。" })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {allMediaItems.map((m) => {
                    const selected = !editor.clear_cover && editor.cover_image === m.url;
                    const src = resolveMediaUrl(m.url) || m.url;
                    return (
                      <button
                        key={m.url}
                        type="button"
                        onClick={() => {
                          setEditor((prev) =>
                            prev ? { ...prev, cover_image: m.url, clear_cover: false } : prev,
                          );
                          setMediaOpen(false);
                        }}
                        className={`group text-left rounded-xl border overflow-hidden bg-white dark:bg-ink-950 transition cursor-pointer ${
                          selected
                            ? 'border-[#146EBE] ring-2 ring-[#146EBE]'
                            : 'border-paper-300 dark:border-ink-800 hover:border-[#146EBE]'
                        }`}
                      >
                        <div className="aspect-[3/4] w-full bg-paper-100 dark:bg-ink-900 overflow-hidden relative">
                          <img
                            src={src}
                            alt={m.name}
                            loading="lazy"
                            onError={handleCoverImageError}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                          {m.source && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-semibold">
                              {m.source}
                            </span>
                          )}
                        </div>
                        <div className="p-2">
                          <div className="text-[11px] font-semibold text-ink-900 dark:text-paper-100 truncate">
                            {m.name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
