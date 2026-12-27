"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

interface ReasonDialogProps {
  title: string;
  description: React.ReactNode;
  label: string;
  placeholder?: string;
  confirmLabel: string;
  danger?: boolean;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

/** Modal that asks for a required text. Mount it only while it is open. */
export default function ReasonDialog({
  title,
  description,
  label,
  placeholder,
  confirmLabel,
  danger = false,
  isLoading,
  onCancel,
  onConfirm,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const trimmed = reason.trim();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed && !isLoading) onConfirm(trimmed);
        }}
        className="bg-white rounded-2xl max-w-md w-full p-6 border border-black/10 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
      >
        <h3 className="text-xl font-serif italic text-[#1E1E1E] font-medium">{title}</h3>
        <div className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{description}</div>

        <div>
          <label
            htmlFor="reason-dialog-text"
            className="text-xs font-semibold text-[#2B2927] mb-1.5 block"
          >
            {label} <span className="text-red-500">*</span>
          </label>
          <textarea
            id="reason-dialog-text"
            autoFocus
            required
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={placeholder}
            className="bg-[#FAF8F4] border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 w-full transition-all resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="text-xs font-medium text-neutral-700 hover:text-neutral-900 px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || !trimmed}
            className={`text-white text-xs sm:text-sm font-medium px-5 py-2 rounded-lg transition-all shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-[#AC6135] hover:bg-[#97532c]"
            }`}
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
