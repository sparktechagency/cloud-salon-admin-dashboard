"use client";

import ImageUploadField from "@/components/ui/ImageUploadField";
import {
  useCreateAgeGroupMutation,
  useDeleteAgeGroupMutation,
  useGetAgeGroupsQuery,
  useUpdateAgeGroupMutation,
} from "@/features/ageGroup/ageGroupApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { Image as ImageIcon, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

interface AgeGroup {
  _id: string;
  key: string;
  label: string;
  ageRange?: string;
  description?: string;
  image?: string;
  sortOrder?: number;
  isActive: boolean;
}

const EMPTY_FORM = {
  key: "",
  label: "",
  ageRange: "",
  description: "",
  image: "",
  sortOrder: "",
};

const inputClass =
  "bg-[#FAF8F4] border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 w-full transition-all disabled:opacity-60";
const labelClass = "text-xs font-semibold text-[#2B2927] mb-1.5 block";

export default function AgeGroupsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AgeGroup | null>(null);
  const [deleting, setDeleting] = useState<AgeGroup | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isUploading, setIsUploading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { data: response, isLoading, error } = useGetAgeGroupsQuery(undefined);
  const [createAgeGroup, { isLoading: isCreating }] = useCreateAgeGroupMutation();
  const [updateAgeGroup, { isLoading: isUpdating }] = useUpdateAgeGroupMutation();
  const [deleteAgeGroup, { isLoading: isDeleting }] = useDeleteAgeGroupMutation();

  const ageGroups: AgeGroup[] = response?.data || [];
  const isSaving = isCreating || (isUpdating && !togglingId);

  const setField = (field: keyof typeof EMPTY_FORM, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const openModal = (group: AgeGroup | null) => {
    setEditing(group);
    setForm(
      group
        ? {
            key: group.key,
            label: group.label,
            ageRange: group.ageRange || "",
            description: group.description || "",
            image: group.image || "",
            sortOrder: group.sortOrder?.toString() ?? "",
          }
        : EMPTY_FORM
    );
    setIsUploading(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim()) {
      toast.error("Label is required");
      return;
    }

    const payload = {
      label: form.label.trim(),
      ageRange: form.ageRange.trim(),
      description: form.description.trim(),
      image: form.image,
      ...(form.sortOrder !== "" ? { sortOrder: Number(form.sortOrder) } : {}),
    };

    try {
      const res = editing
        ? await updateAgeGroup({ id: editing._id, data: payload }).unwrap()
        : await createAgeGroup({
            ...payload,
            ...(form.key.trim() ? { key: form.key.trim() } : {}),
          }).unwrap();
      toast.success(res?.message || "Age group saved successfully!");
      setIsModalOpen(false);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to save the age group."));
    }
  };

  const handleToggle = async (group: AgeGroup) => {
    setTogglingId(group._id);
    try {
      await updateAgeGroup({ id: group._id, data: { isActive: !group.isActive } }).unwrap();
      toast.success(`"${group.label}" ${group.isActive ? "deactivated" : "activated"}.`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update the age group."));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      const res = await deleteAgeGroup(deleting._id).unwrap();
      toast.success(res?.message || "Age group deleted successfully!");
      setDeleting(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete the age group."));
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-medium tracking-tight">
            Age Groups
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Manage the age groups customers choose from and services are offered to.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="flex items-center gap-2 bg-[#AC6135] hover:bg-[#97532c] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Age Group
        </button>
      </div>

      {/* ── Table ── */}
      <div className="bg-[#E1DDD4] rounded-xl shadow-xs border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#F3F0EA] border-b border-black/5 text-neutral-600 text-[11px] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6">ORDER</th>
                <th className="py-4 px-6">AGE GROUP</th>
                <th className="py-4 px-6">KEY</th>
                <th className="py-4 px-6">AGE RANGE</th>
                <th className="py-4 px-6 text-center">STATUS</th>
                <th className="py-4 px-6 text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5 text-sm text-[#1E1E1E] bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#AC6135]" />
                      <span className="text-sm font-medium">Loading age groups...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#D9383A] text-sm font-medium">
                    {getApiErrorMessage(error, "Failed to load age groups.")}
                  </td>
                </tr>
              ) : ageGroups.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500 text-sm font-medium">
                    No age groups found.
                  </td>
                </tr>
              ) : (
                ageGroups.map((group) => (
                  <tr key={group._id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-4 px-6 text-xs text-neutral-600">{group.sortOrder ?? "-"}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-200 border border-black/5 flex items-center justify-center shrink-0">
                          {group.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={group.image}
                              alt={group.label}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-neutral-400" />
                          )}
                        </div>
                        <div className="flex flex-col max-w-sm">
                          <span className="font-semibold">{group.label}</span>
                          {group.description && (
                            <span className="text-xs text-neutral-500">{group.description}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs text-neutral-500 font-mono">{group.key}</td>
                    <td className="py-4 px-6 text-xs text-neutral-700">{group.ageRange || "-"}</td>
                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium ${
                          group.isActive
                            ? "bg-[#DDF0E4] text-[#2C7446]"
                            : "bg-[#FCE6E4] text-[#D9383A]"
                        }`}
                      >
                        {group.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        {togglingId === group._id && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A67528]" />
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={group.isActive}
                          title={group.isActive ? "Deactivate age group" : "Activate age group"}
                          disabled={togglingId !== null}
                          onClick={() => handleToggle(group)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#A67528]/50 disabled:opacity-50 ${
                            group.isActive ? "bg-[#2C7446]" : "bg-neutral-300"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                              group.isActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => openModal(group)}
                          className="p-2 rounded-lg bg-neutral-100 hover:bg-[#F3F0EA] text-neutral-700 hover:text-[#AC6135] transition-all cursor-pointer"
                          title="Edit age group"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(group)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-all cursor-pointer"
                          title="Delete age group"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Create / Edit Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-black/10 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200 relative">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700 transition-colors p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-serif italic text-[#1E1E1E] font-medium">
              {editing ? "Edit Age Group" : "Add Age Group"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="agLabel" className={labelClass}>
                  Label <span className="text-red-500">*</span>
                </label>
                <input
                  id="agLabel"
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setField("label", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agRange" className={labelClass}>
                    Age Range
                  </label>
                  <input
                    id="agRange"
                    type="text"
                    value={form.ageRange}
                    onChange={(e) => setField("ageRange", e.target.value)}
                    placeholder="e.g. 13-17"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="agOrder" className={labelClass}>
                    Sort Order
                  </label>
                  <input
                    id="agOrder"
                    type="number"
                    min={0}
                    step={1}
                    value={form.sortOrder}
                    onChange={(e) => setField("sortOrder", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="agKey" className={labelClass}>
                  Key
                </label>
                <input
                  id="agKey"
                  type="text"
                  value={form.key}
                  disabled={Boolean(editing)}
                  onChange={(e) => setField("key", e.target.value)}
                  className={inputClass}
                />
                <p className="text-[11px] text-neutral-400 mt-1.5">
                  {editing
                    ? "The key cannot change because services and customers refer to it."
                    : "Optional. Leave empty to create it from the label."}
                </p>
              </div>

              <div>
                <label htmlFor="agDescription" className={labelClass}>
                  Description
                </label>
                <textarea
                  id="agDescription"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <ImageUploadField
                label="Image"
                value={form.image}
                onChange={(url) => setField("image", url)}
                onUploadingChange={setIsUploading}
              />

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs font-medium text-neutral-700 hover:text-neutral-900 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="bg-[#AC6135] hover:bg-[#97532c] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition-all shadow-2xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  {editing ? "Update Age Group" : "Create Age Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-black/10 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-serif italic text-[#1E1E1E] font-medium">
              Delete Age Group?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Are you sure you want to delete{" "}
              <strong className="text-[#1E1E1E]">{deleting.label}</strong>? To hide it for now,
              deactivate it instead.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleting(null)}
                className="text-xs font-medium text-neutral-700 hover:text-neutral-900 px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium px-5 py-2 rounded-lg transition-all shadow-2xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
