import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Modal Dialog chuẩn HTML5 <dialog> theo Modern Web Guidance:
 * - Dùng showModal() để đưa vào Top Layer, tự trap focus & hỗ trợ Esc.
 * - Dùng closedby="any" + fallback click ngoài khung cho Safari.
 * - Kết hợp CSS overscroll-behavior: contain để khóa cuộn nền không gây nhảy layout.
 */
export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  ariaLabel,
  maxWidthClass = 'max-w-xl',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    if (open) {
      if (!el.open) {
        el.showModal();
      }
    } else if (el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    const handleClose = () => {
      onClose();
    };

    // Fallback light-dismiss cho trình duyệt chưa hỗ trợ closedby="any" (Safari)
    const handleBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== el) return;
      const rect = el.getBoundingClientRect();
      const insideContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!insideContent) {
        el.close();
      }
    };

    el.addEventListener('close', handleClose);
    el.addEventListener('click', handleBackdropClick);
    return () => {
      el.removeEventListener('close', handleClose);
      el.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      className={`w-[calc(100%-1.5rem)] ${maxWidthClass} m-auto rounded-2xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-ink-900 dark:text-paper-100 p-0 shadow-2xl open:flex open:flex-col max-h-[88vh]`}
    >
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-paper-200 dark:border-ink-800 shrink-0">
          <h2 id={titleId} className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="p-1.5 rounded-lg text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-ink-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="overflow-y-auto flex-1">{children}</div>
    </dialog>
  );
};
