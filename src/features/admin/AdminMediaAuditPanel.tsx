import React, { useState } from 'react';
import { HardDrive, Loader2, ShieldCheck, Trash2, X } from 'lucide-react';

interface MediaAuditStats {
  total_files: number;
  total_bytes: number;
  used_files: number;
  used_bytes: number;
  unused_thumb_files: number;
  unused_thumb_bytes: number;
  unused_orphan_files: number;
  unused_orphan_bytes: number;
}

interface MediaSampleItem {
  url: string;
  size: number;
  type: 'thumb' | 'orphan';
}

interface MediaAuditReport {
  referenced_urls_count: number;
  stats: MediaAuditStats;
  by_bucket: Record<string, { used_bytes: number; unused_bytes: number; used_files: number; unused_files: number }>;
  sample_unused_thumbs: MediaSampleItem[];
  sample_unused_orphans: MediaSampleItem[];
}

function fmtMb(bytes: number): string {
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export const AdminMediaAuditPanel: React.FC<{
  onClose: () => void;
  getAdminAuthHeaders: () => Promise<Record<string, string>>;
}> = ({ onClose, getAdminAuthHeaders }) => {
  const [loading, setLoading] = useState(false);
  const [pruning, setPruning] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<MediaAuditReport | null>(null);
  const [pruneMsg, setPruneMsg] = useState('');

  const runScan = async () => {
    setLoading(true);
    setError('');
    setPruneMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/media_audit.php', { headers });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setReport(json.data as MediaAuditReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể quét media trên máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  const runPrune = async (mode: 'thumbs' | 'all_unused') => {
    const label =
      mode === 'thumbs'
        ? 'toàn bộ ảnh thumbnail tự sinh (-WxH / -scaled) không có liên kết sử dụng'
        : 'toàn bộ ảnh thumbnail thừa VÀ ảnh mồ côi không gắn với bài viết/sách/trang nào';
    if (!window.confirm(`Xác nhận xóa vĩnh viễn ${label}?\nCác ảnh đang được bài viết/sách/trang sử dụng sẽ được giữ nguyên.`)) {
      return;
    }
    setPruning(true);
    setError('');
    setPruneMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/media_audit.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ mode }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      const d = json.data as { deleted_files: number; freed_mb: number; failed_files: number };
      setPruneMsg(`Đã xóa ${d.deleted_files} ảnh, giải phóng ${d.freed_mb} MB (lỗi: ${d.failed_files}).`);
      await runScan();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa ảnh thừa.');
    } finally {
      setPruning(false);
    }
  };

  return (
    <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-editorial-teal" />
          <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50">
            Rà soát ảnh không còn sử dụng trên máy chủ (wp-content/uploads & uploads)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading || pruning}
            onClick={() => void runScan()}
            className="px-3 py-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            <span>{loading ? 'Đang quét...' : report ? 'Quét lại' : 'Bắt đầu quét (Chỉ đọc)'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-ink-500 hover:bg-paper-200 dark:hover:bg-ink-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}
      {pruneMsg && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {pruneMsg}
        </div>
      )}

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700">
              <div className="text-ink-500">Tổng ảnh trên host</div>
              <div className="text-base font-bold text-ink-950 dark:text-paper-50 mt-0.5">
                {report.stats.total_files.toLocaleString()} ({fmtMb(report.stats.total_bytes)})
              </div>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <div className="text-emerald-700 dark:text-emerald-300">Đang sử dụng (Giữ lại)</div>
              <div className="text-base font-bold text-emerald-900 dark:text-emerald-100 mt-0.5">
                {report.stats.used_files.toLocaleString()} ({fmtMb(report.stats.used_bytes)})
              </div>
            </div>
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
              <div className="text-amber-700 dark:text-amber-300">Thumbnail WP thừa (-WxH)</div>
              <div className="text-base font-bold text-amber-900 dark:text-amber-100 mt-0.5">
                {report.stats.unused_thumb_files.toLocaleString()} ({fmtMb(report.stats.unused_thumb_bytes)})
              </div>
            </div>
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
              <div className="text-rose-700 dark:text-rose-300">Ảnh mồ côi (Không gắn trang)</div>
              <div className="text-base font-bold text-rose-900 dark:text-rose-100 mt-0.5">
                {report.stats.unused_orphan_files.toLocaleString()} ({fmtMb(report.stats.unused_orphan_bytes)})
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {report.stats.unused_thumb_files > 0 && (
              <button
                type="button"
                disabled={pruning || loading}
                onClick={() => void runPrune('thumbs')}
                className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  Xóa {report.stats.unused_thumb_files.toLocaleString()} thumbnail thừa ({fmtMb(report.stats.unused_thumb_bytes)})
                </span>
              </button>
            )}
            {report.stats.unused_thumb_files + report.stats.unused_orphan_files > 0 && (
              <button
                type="button"
                disabled={pruning || loading}
                onClick={() => void runPrune('all_unused')}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  Xóa toàn bộ ảnh không dùng (
                  {fmtMb(report.stats.unused_thumb_bytes + report.stats.unused_orphan_bytes)})
                </span>
              </button>
            )}
          </div>

          {report.sample_unused_orphans.length > 0 && (
            <div className="text-xs space-y-1.5">
              <div className="font-bold text-ink-700 dark:text-ink-300">
                Mẫu ảnh mồ côi dung lượng lớn nhất (Top {report.sample_unused_orphans.length}):
              </div>
              <div className="max-h-40 overflow-y-auto rounded-lg border border-paper-200 dark:border-ink-800 divide-y divide-paper-200 dark:divide-ink-800 bg-white dark:bg-ink-950">
                {report.sample_unused_orphans.map((item) => (
                  <div key={item.url} className="px-3 py-1.5 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] truncate">{item.url}</span>
                    <span className="text-[11px] font-semibold text-ink-500 shrink-0">{fmtMb(item.size)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
