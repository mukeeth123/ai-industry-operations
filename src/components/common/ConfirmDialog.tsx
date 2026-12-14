import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-md border border-[#E5E9EF] bg-white shadow-lg">
        <div className="flex items-start justify-between border-b border-[#E5E9EF] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded ${
                variant === 'danger'
                  ? 'bg-[#FEF2F2] text-[#D64545]'
                  : 'bg-[#ECFDF3] text-[#16845B]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <h3 id="confirm-dialog-title" className="text-sm font-semibold text-[#182230]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="text-[#667085] hover:text-[#182230]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm text-[#667085] leading-relaxed">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E9EF] bg-[#F8FAFC] px-5 py-3 rounded-b-md">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[#E5E9EF] bg-white px-3.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded px-3.5 py-1.5 text-xs font-medium text-white ${
              variant === 'danger'
                ? 'bg-[#D64545] hover:bg-[#B93838]'
                : 'bg-[#16845B] hover:bg-[#126E4B]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
