"use client";

import { useDeleteChairMutation } from "@/features/chair/chairApi";
import { Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { ApiChair } from "./chairUtils";

interface ChairDeleteModalProps {
  chair: ApiChair | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function ChairDeleteModal({ chair, onClose, onDeleted }: ChairDeleteModalProps) {
  const [deleteChair, { isLoading: isDeleting }] = useDeleteChairMutation();

  if (!chair) return null;

  const handleConfirm = async () => {
    try {
      const res = await deleteChair(chair._id).unwrap();
      toast.success(res?.message || "Workspace chair deleted successfully!");
      onClose();
      onDeleted?.();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to delete workspace chair."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-[#FFFDF9] rounded-2xl w-full max-w-md border border-black/10 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FCE6E4] text-[#D9383A] flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-medium text-[#1E1E1E]">
              Delete Workspace Chair
            </h3>
            <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-[#1E1E1E]">{chair.name}</span>? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-700 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg bg-[#D9383A] hover:bg-[#b92b2d] text-white text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
