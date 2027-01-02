import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { tx } from '../../core/i18n/i18nService.ts';
import { resolvePrimaryVbpl, resolveVbplMatches, type VbplFileRecord } from './vbplRegistry.ts';

interface CitationBadgeProps {
  text: string;
  className?: string;
}

/**
 * Hiển thị trích dẫn pháp lý dạng badge; nếu khớp với văn bản gốc trong public/vbpl/,
 * tự động gắn hyperlink tải trực tiếp tệp văn bản gốc để người dùng đọc chi tiết.
 */
export const CitationBadge: React.FC<CitationBadgeProps> = ({ text, className = '' }) => {
  const match = resolvePrimaryVbpl(text);

  if (!match) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-[11px] font-semibold text-ink-700 dark:text-paper-300 ${className}`}
      >
        {text}
      </span>
    );
  }

  return (
    <a
      href={match.downloadUrl}
      download={match.fileName}
      title={tx({
        vi: `Tải văn bản gốc: ${match.code} — ${match.shortTitle} (${match.fileFormat})`,
        en: `Download official text (VN): ${match.code} (${match.fileFormat})`,
        zh: `下载越南原文法规：${match.code} (${match.fileFormat})`,
      })}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#146EBE]/10 hover:bg-[#146EBE]/20 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-[11px] font-semibold text-[#146EBE] dark:text-sky-300 border border-[#146EBE]/20 transition-colors ${className}`}
    >
      <FileText className="w-3 h-3 shrink-0" />
      <span>{text}</span>
      <Download className="w-3 h-3 shrink-0 opacity-80" />
    </a>
  );
};

interface CitationDownloadListProps {
  citations: string[];
  label?: string;
}

export const CitationDownloadList: React.FC<CitationDownloadListProps> = ({
  citations,
  label,
}) => {
  const resolvedLabel =
    label ??
    tx({
      vi: 'Căn cứ & tải văn bản gốc:',
      en: 'Legal basis & official texts:',
      zh: '法律依据与原文下载：',
    });

  const uniqueDocs = new Map<string, VbplFileRecord>();
  for (const c of citations) {
    for (const m of resolveVbplMatches(c)) {
      uniqueDocs.set(m.id, m);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {resolvedLabel && (
        <span className="text-[11px] font-semibold text-ink-500 dark:text-ink-400">
          {resolvedLabel}
        </span>
      )}
      {citations.map((cit) => (
        <CitationBadge key={cit} text={cit} />
      ))}
      {Array.from(uniqueDocs.values())
        .filter((d) => Boolean(d.formsZipUrl))
        .map((d) => (
          <a
            key={`${d.id}-forms`}
            href={d.formsZipUrl}
            download
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600/10 hover:bg-emerald-600/20 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 border border-emerald-600/20 transition-colors"
          >
            <Download className="w-3 h-3 shrink-0" />
            <span>
              {tx({
                vi: d.formsLabel || 'Tải biểu mẫu kèm theo',
                en: `Official Forms (${d.code})`,
                zh: `官方附件表格 (${d.code})`,
              })}
            </span>
          </a>
        ))}
    </div>
  );
};

interface VbplDownloadLinkProps {
  doc: VbplFileRecord;
  compact?: boolean;
}

export const VbplDownloadLink: React.FC<VbplDownloadLinkProps> = ({ doc, compact = false }) => (
  <div className="flex flex-wrap items-center gap-2">
    <a
      href={doc.downloadUrl}
      download={doc.fileName}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#146EBE] hover:bg-[#0F5A9E] text-white text-[11px] font-bold transition-colors shadow-xs"
    >
      <Download className="w-3.5 h-3.5" />
      <span>
        {compact
          ? tx({
              vi: `Tải ${doc.fileFormat}`,
              en: `Download ${doc.fileFormat}`,
              zh: `下载 ${doc.fileFormat}`,
            })
          : tx({
              vi: `Tải toàn văn gốc (${doc.fileFormat})`,
              en: `Download Official Text (${doc.fileFormat})`,
              zh: `下载原文法规 (${doc.fileFormat})`,
            })}
      </span>
    </a>
    {doc.formsZipUrl && (
      <a
        href={doc.formsZipUrl}
        download
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold transition-colors"
      >
        <ExternalLink className="w-3 h-3" />
        <span>
          {doc.formsLabel ||
            tx({
              vi: 'Tải phụ lục biểu mẫu',
              en: 'Download Official Forms',
              zh: '下载官方表格附件',
            })}
        </span>
      </a>
    )}
  </div>
);
