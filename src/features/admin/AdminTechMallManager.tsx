import React, { useEffect, useState } from 'react';
import { Cpu, ExternalLink, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  TECH_CATEGORIES,
  TECH_COST_LABELS,
  TECH_MATURITY_LABELS,
  type TechCategorySlug,
  type TechCostModel,
  type TechDivision,
  type TechMaturity,
  type TechProductItem,
} from '../tech-mall/techCatalogData.ts';

interface AdminTechMallManagerProps {
  adminToken: string;
  getAuthHeaders?: () => Promise<Record<string, string>>;
}

const EMPTY_FORM: Partial<TechProductItem> = {
  slug: '',
  division: 'hardware',
  categorySlug: 'flycam-uav',
  titleVi: '',
  titleEn: '',
  vendor: '',
  originCountryVi: '',
  originCountryEn: '',
  releaseYear: '2026',
  maturity: 'mass',
  costModel: 'consumer_hardware',
  priceNoteVi: '',
  priceNoteEn: '',
  shortDescVi: '',
  shortDescEn: '',
  referenceUrl: '',
  docsUrl: '',
  coverImage: '',
};

export const AdminTechMallManager: React.FC<AdminTechMallManagerProps> = ({
  adminToken,
  getAuthHeaders,
}) => {
  const [items, setItems] = useState<TechProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<TechProductItem>>(EMPTY_FORM);

  const buildHeaders = async (): Promise<Record<string, string>> => {
    const base: Record<string, string> = { 'Content-Type': 'application/json' };
    if (getAuthHeaders) {
      return { ...base, ...(await getAuthHeaders()) };
    }
    if (adminToken.trim()) {
      base['X-Admin-Token'] = adminToken.trim();
    }
    return base;
  };

  const fetchList = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const headers = await buildHeaders();
      const res = await fetch('/api/tech_products.php?admin=1', { headers });
      const json = await res.json();
      if (json?.ok && Array.isArray(json.data)) {
        setItems(json.data);
      }
    } catch {
      setMsg('Không tải được danh sách từ API /api/tech_products.php');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchList();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.slug || !form.titleVi || !form.vendor || !form.referenceUrl) {
      setMsg('Vui lòng nhập đủ Slug, Tên tiếng Việt, Hãng và Link tham khảo.');
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const headers = await buildHeaders();
      const res = await fetch('/api/tech_products.php', {
        method: 'POST',
        headers,
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json?.ok) {
        setMsg(`Đã lưu thành công: ${form.slug}`);
        setForm(EMPTY_FORM);
        await fetchList();
      } else {
        setMsg(json?.error?.message || 'Lưu thất bại.');
      }
    } catch {
      setMsg('Lỗi kết nối khi lưu công nghệ.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!window.confirm(`Xóa công nghệ "${slug}" khỏi DB?`)) return;
    try {
      const headers = await buildHeaders();
      const res = await fetch(`/api/tech_products.php?slug=${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers,
      });
      const json = await res.json();
      if (json?.ok) {
        setMsg(`Đã xóa: ${slug}`);
        await fetchList();
      }
    } catch {
      setMsg('Lỗi khi xóa bản ghi.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#146EBE]" />
            Quản lý Sàn Công nghệ (/san-cong-nghe/)
          </h2>
          <p className="text-xs text-ink-500 mt-0.5">
            Thêm mới hoặc ghi đè sản phẩm Phần cứng &amp; Giải pháp trên MySQL (bên cạnh 20+ mẫu tĩnh có sẵn).
          </p>
        </div>
        <button
          type="button"
          onClick={fetchList}
          className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#146EBE]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-[#146EBE]/30 text-xs font-semibold text-[#146EBE] dark:text-sky-300">
          {msg}
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4"
      >
        <div className="text-sm font-bold flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#146EBE]" />
          Thêm / Cập nhật Công nghệ
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            placeholder="Slug (vd: dji-mini-4-pro) *"
            value={form.slug || ''}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          />
          <select
            value={form.division || 'hardware'}
            onChange={(e) => setForm({ ...form, division: e.target.value as TechDivision })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          >
            <option value="hardware">Phần cứng Thương mại hóa</option>
            <option value="solution">Công nghệ Giải pháp</option>
          </select>
          <select
            value={form.categorySlug || 'flycam-uav'}
            onChange={(e) => setForm({ ...form, categorySlug: e.target.value as TechCategorySlug })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          >
            {TECH_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.nameVi}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Tên sản phẩm / giải pháp (VI) *"
            value={form.titleVi || ''}
            onChange={(e) => setForm({ ...form, titleVi: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          />
          <input
            type="text"
            placeholder="Tên tiếng Anh (EN)"
            value={form.titleEn || ''}
            onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          />
          <input
            type="text"
            placeholder="Hãng / Tổ chức phát triển *"
            value={form.vendor || ''}
            onChange={(e) => setForm({ ...form, vendor: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          />

          <input
            type="url"
            placeholder="Link tham khảo chính thức (https://...) *"
            value={form.referenceUrl || ''}
            onChange={(e) => setForm({ ...form, referenceUrl: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 sm:col-span-2"
          />
          <input
            type="url"
            placeholder="Link ảnh đại diện (tùy chọn)"
            value={form.coverImage || ''}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          />

          <input
            type="text"
            placeholder="Giá tham khảo tại thời điểm đăng / Mô hình chi phí"
            value={form.priceNoteVi || ''}
            onChange={(e) => setForm({ ...form, priceNoteVi: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 sm:col-span-2"
          />
          <select
            value={form.maturity || 'mass'}
            onChange={(e) => setForm({ ...form, maturity: e.target.value as TechMaturity })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          >
            {Object.entries(TECH_MATURITY_LABELS.vi).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={form.costModel || 'consumer_hardware'}
            onChange={(e) => setForm({ ...form, costModel: e.target.value as TechCostModel })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
          >
            {Object.entries(TECH_COST_LABELS.vi).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Mô tả ngắn (VI)"
            value={form.shortDescVi || ''}
            onChange={(e) => setForm({ ...form, shortDescVi: e.target.value })}
            className="px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 sm:col-span-2"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-60"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Lưu vào Sàn Công nghệ
        </button>
      </form>

      {/* DB Records Table */}
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden">
        <div className="px-5 py-3 border-b border-paper-200 dark:border-ink-800 text-xs font-bold uppercase text-ink-500">
          Dữ liệu lưu trong MySQL ({items.length})
        </div>
        {items.length === 0 ? (
          <div className="p-6 text-xs text-ink-500">
            Chưa có bản ghi tùy chỉnh nào trong MySQL (hệ thống đang hiển thị danh mục chuẩn mặc định).
          </div>
        ) : (
          <div className="divide-y divide-paper-200 dark:divide-ink-800">
            {items.map((item) => (
              <div key={item.slug} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold truncate">{item.titleVi}</div>
                  <div className="text-ink-500 truncate">
                    {item.slug} • {item.vendor} • {item.referenceDomain}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={item.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.slug)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
