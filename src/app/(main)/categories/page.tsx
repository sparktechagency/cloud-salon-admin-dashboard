"use client";

import ImageUploadField from "@/components/ui/ImageUploadField";
import ReasonDialog from "@/components/ui/ReasonDialog";
import UserPagination from "@/components/user-management/UserPagination";
import { useGetAgeGroupsQuery } from "@/features/ageGroup/ageGroupApi";
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAllCategoriesQuery,
  useReviewCategoryMutation,
  useUpdateCategoryMutation,
} from "@/features/category/categoryApi";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  MessageCircleQuestion,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type EntityType = "salon" | "professional" | "service" | "workspace";
type CategoryStatus = "active" | "pending" | "needs_clarification" | "rejected";

type CategoryItem = {
  _id: string;
  name: string;
  image: string;
  entityType?: EntityType;
  parentCategory?: { _id: string; name: string } | null;
  ageGroups?: string[];
  description?: string;
  status?: CategoryStatus;
  rejectionReason?: string;
  clarificationNote?: string;
  requestedBy?: { firstName?: string; lastName?: string; email?: string } | null;
  isDeleted?: boolean;
};

type AgeGroupOption = { _id: string; key: string; label: string; isActive?: boolean };

const ENTITY_TYPES: { value: EntityType; label: string }[] = [
  { value: "service", label: "Service" },
  { value: "salon", label: "Salon" },
  { value: "professional", label: "Professional" },
  { value: "workspace", label: "Workspace" },
];

const STATUS_TABS: { id: CategoryStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending Requests" },
  { id: "needs_clarification", label: "Needs Clarification" },
  { id: "active", label: "Active" },
  { id: "rejected", label: "Rejected" },
];

const STATUS_BADGES: Record<CategoryStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-[#DDF0E4] text-[#2C7446]" },
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  needs_clarification: { label: "Needs Clarification", className: "bg-sky-100 text-sky-800" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700" },
};

export default function CategoriesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [entityFilter, setEntityFilter] = useState<EntityType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<CategoryStatus | "all">("all");

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    category: CategoryItem;
    action: "reject" | "clarify";
  } | null>(null);

  // Form state
  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState("");
  const [categoryEntityType, setCategoryEntityType] = useState<EntityType>("service");
  const [categoryParent, setCategoryParent] = useState("");
  const [categoryAgeGroups, setCategoryAgeGroups] = useState<string[]>([]);
  const [categoryDescription, setCategoryDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Delete modal state
  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(null);

  // RTK Query Hooks
  const {
    data: response,
    isLoading,
    error: listError,
  } = useGetAllCategoriesQuery({
    page: currentPage,
    limit: 10,
    status: statusFilter,
    entityType: entityFilter === "all" ? undefined : entityFilter,
    searchTerm: searchTerm.trim(),
  });

  const { data: parentResponse, isFetching: isLoadingParents } = useGetAllCategoriesQuery(
    { entityType: categoryEntityType, parentCategory: "null", status: "active", limit: 200 },
    { skip: !isModalOpen }
  );

  // A category that has subcategories must stay top-level and keep its type
  const { currentData: childrenResponse } = useGetAllCategoriesQuery(
    { parentCategory: editingCategory?._id, status: "all", limit: 1 },
    { skip: !isModalOpen || !editingCategory }
  );
  const hasSubcategories = Boolean(editingCategory && childrenResponse?.data?.length);

  const { data: ageGroupResponse, isLoading: isLoadingAgeGroups } =
    useGetAgeGroupsQuery(undefined);

  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();
  const [reviewCategory, { isLoading: isReviewing }] = useReviewCategoryMutation();

  const categories: CategoryItem[] = response?.data || [];
  const totalPages = response?.pagination?.totalPage || response?.pagination?.totalPages || 1;

  const ageGroups: AgeGroupOption[] = ageGroupResponse?.data || [];
  const ageGroupLabel = (key: string) => ageGroups.find((g) => g.key === key)?.label || key;
  // Keep already selected groups visible even when they were deactivated or deleted
  const ageGroupOptions: AgeGroupOption[] = [
    ...ageGroups.filter((g) => g.isActive !== false || categoryAgeGroups.includes(g.key)),
    ...categoryAgeGroups
      .filter((key) => !ageGroups.some((g) => g.key === key))
      .map((key) => ({ _id: key, key, label: key })),
  ];

  const parentOptions: { _id: string; name: string }[] = (
    (parentResponse?.data || []) as CategoryItem[]
  ).filter(
    (cat) =>
      cat.entityType === categoryEntityType &&
      !cat.parentCategory &&
      cat._id !== editingCategory?._id
  );
  const currentParent = editingCategory?.parentCategory;
  if (
    currentParent &&
    categoryParent === currentParent._id &&
    !parentOptions.some((cat) => cat._id === currentParent._id)
  ) {
    parentOptions.unshift(currentParent);
  }

  // Step back when the last row of the last page was removed or reviewed
  useEffect(() => {
    if (response && currentPage > totalPages) setCurrentPage(totalPages);
  }, [response, currentPage, totalPages]);

  const handleEntityTypeChange = (value: EntityType) => {
    if (value === categoryEntityType) return;
    setCategoryEntityType(value);
    setCategoryParent("");
  };

  const toggleAgeGroup = (key: string) => {
    setCategoryAgeGroups((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryImage("");
    setCategoryEntityType(entityFilter === "all" ? "service" : entityFilter);
    setCategoryParent("");
    setCategoryAgeGroups([]);
    setCategoryDescription("");
    setIsUploading(false);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setCategoryImage(cat.image || "");
    setCategoryEntityType(cat.entityType || "service");
    setCategoryParent(cat.parentCategory?._id || "");
    setCategoryAgeGroups(cat.ageGroups || []);
    setCategoryDescription(cat.description || "");
    setIsUploading(false);
    setIsModalOpen(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  // Approve, reject or ask for clarification
  const handleReview = async (
    category: CategoryItem,
    action: "approve" | "reject" | "clarify",
    text?: string
  ) => {
    try {
      const res = await reviewCategory({
        id: category._id,
        action,
        rejectionReason: action === "reject" ? text : undefined,
        clarificationNote: action === "clarify" ? text : undefined,
      }).unwrap();
      toast.success(res?.message || "Category request updated.");
      setReviewTarget(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to review the category request."));
    }
  };

  // Handle Form Submit (Create or Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    const payload = {
      name: categoryName.trim(),
      image: categoryImage.trim(),
      entityType: categoryEntityType,
      parentCategory: categoryParent || null,
      ageGroups: categoryAgeGroups,
      description: categoryDescription.trim(),
    };

    try {
      if (editingCategory) {
        const res = await updateCategory({
          id: editingCategory._id,
          data: payload,
        }).unwrap();
        toast.success(res?.message || "Category updated successfully!");
      } else {
        const res = await createCategory(payload).unwrap();
        toast.success(res?.message || "Category created successfully!");
      }
      handleCloseModal();
    } catch (err: unknown) {
      console.error("Category action failed:", err);
      toast.error(getApiErrorMessage(err, "Operation failed. Please try again."));
    }
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deletingCategory) return;
    try {
      const res = await deleteCategory({ id: deletingCategory._id }).unwrap();
      toast.success(res?.message || "Category deleted successfully!");
      setDeletingCategory(null);
    } catch (err: unknown) {
      console.error("Delete category failed:", err);
      toast.error(getApiErrorMessage(err, "Failed to delete category."));
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* ── Page Header Title ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-medium tracking-tight">
            Categories
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Manage salon, professional, service and workspace categories, and review requests.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 bg-[#AC6135] hover:bg-[#97532c] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Category
        </button>
      </div>

      {/* ── Entity Type Tabs ── */}
      <div className="flex flex-wrap items-center gap-2">
        {[{ value: "all" as const, label: "All Types" }, ...ENTITY_TYPES].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setEntityFilter(tab.value);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              entityFilter === tab.value
                ? "bg-[#161618] text-white"
                : "bg-white text-neutral-700 border border-black/5 hover:bg-neutral-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Search & Header Filter Bar ── */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#AC6135] text-white"
                  : "bg-white text-neutral-700 border border-black/5 hover:bg-neutral-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search categories by name..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-white border border-black/5 rounded-lg h-10 pl-10 pr-4 text-xs sm:text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 transition-all"
          />
        </div>

        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setCurrentPage(1);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#B07D2B] hover:text-[#916521] px-3 py-2 rounded-lg bg-white border border-black/5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* ── Table Container ── */}
      <div className="bg-[#E1DDD4] rounded-xl shadow-xs border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            {/* Table Header */}
            <thead>
              <tr className="bg-[#F3F0EA] border-b border-black/5 text-neutral-600 text-[11px] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6">IMAGE</th>
                <th className="py-4 px-6">CATEGORY NAME</th>
                <th className="py-4 px-6">PARENT</th>
                <th className="py-4 px-6">AGE GROUPS</th>
                <th className="py-4 px-6 text-center">STATUS</th>
                <th className="py-4 px-6 text-right">ACTIONS</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-black/5 text-sm text-[#1E1E1E] bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#AC6135]" />
                      <span className="text-sm font-medium">Loading categories...</span>
                    </div>
                  </td>
                </tr>
              ) : listError ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#D9383A] text-sm font-medium">
                    {getApiErrorMessage(listError, "Failed to load categories.")}
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500 text-sm font-medium">
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="hover:bg-neutral-50/80 transition-colors"
                  >
                    {/* Image Column */}
                    <td className="py-4 px-6">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-neutral-200 border border-black/5 flex items-center justify-center shrink-0">
                        {cat.image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-neutral-400" />
                        )}
                      </div>
                    </td>

                    {/* Category Name */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-0.5 max-w-sm">
                        <span className="font-semibold text-[#1E1E1E] text-sm sm:text-base">
                          {cat.name}
                        </span>
                        <span className="text-[11px] text-neutral-500 capitalize">
                          {cat.entityType || "service"}
                        </span>
                        {cat.requestedBy && (
                          <span className="text-[11px] text-neutral-600">
                            Requested by{" "}
                            {[
                              [cat.requestedBy.firstName, cat.requestedBy.lastName]
                                .filter(Boolean)
                                .join(" "),
                              cat.requestedBy.email,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                        {cat.description && (
                          <span className="text-xs text-neutral-500 whitespace-pre-line">
                            {cat.description}
                          </span>
                        )}
                        {cat.status === "rejected" && cat.rejectionReason && (
                          <span className="text-xs text-red-700">
                            Reason: {cat.rejectionReason}
                          </span>
                        )}
                        {cat.status === "needs_clarification" && cat.clarificationNote && (
                          <span className="text-xs text-sky-800">
                            Asked: {cat.clarificationNote}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Parent */}
                    <td className="py-4 px-6 text-xs">
                      {cat.parentCategory ? (
                        <span className="font-semibold text-[#B07D2B]">
                          {cat.parentCategory.name}
                        </span>
                      ) : (
                        <span className="text-neutral-400">Top level</span>
                      )}
                    </td>

                    {/* Age Groups */}
                    <td className="py-4 px-6 text-xs text-neutral-600">
                      {cat.ageGroups?.length
                        ? cat.ageGroups.map(ageGroupLabel).join(", ")
                        : "All ages"}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap ${
                          (STATUS_BADGES[cat.status || "active"] || STATUS_BADGES.active).className
                        }`}
                      >
                        {(STATUS_BADGES[cat.status || "active"] || STATUS_BADGES.active).label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {(cat.status === "pending" || cat.status === "needs_clarification") && (
                          <>
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() => handleReview(cat, "approve")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                              title="Approve Category"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() => setReviewTarget({ category: cat, action: "reject" })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                              title="Reject Category"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {cat.status === "pending" && (
                          <button
                            type="button"
                            disabled={isReviewing}
                            onClick={() => setReviewTarget({ category: cat, action: "clarify" })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            title="Request clarification"
                          >
                            <MessageCircleQuestion className="w-3.5 h-3.5" />
                            Clarify
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(cat)}
                          className="p-2 rounded-lg bg-neutral-100 hover:bg-[#F3F0EA] text-neutral-700 hover:text-[#AC6135] transition-all cursor-pointer"
                          title="Edit Category"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCategory(cat)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-all cursor-pointer"
                          title="Delete Category"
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

      {/* ── Pagination Component ── */}
      <UserPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(Number(page))}
      />

      {/* ── Create / Edit Category Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-black/10 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200 relative">
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-serif italic text-[#1E1E1E] font-medium">
              {editingCategory ? "Edit Category" : "Add New Category"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Category Name Input */}
              <div>
                <label
                  htmlFor="catName"
                  className="text-xs font-semibold text-[#2B2927] mb-1.5 block"
                >
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="catName"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Hair Care, Skin Care..."
                  required
                  className="bg-[#FAF8F4] border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 w-full transition-all"
                />
              </div>

              {/* Category Type (Entity) */}
              <div>
                <label className="text-xs font-semibold text-[#2B2927] mb-1.5 block">
                  Category For
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ENTITY_TYPES.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={hasSubcategories}
                      onClick={() => handleEntityTypeChange(opt.value)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        categoryEntityType === opt.value
                          ? "bg-[#AC6135] text-white border-[#AC6135]"
                          : "bg-[#FAF8F4] text-[#2B2927] border-gray-200 hover:bg-[#F3F0EA]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Parent Category */}
              <div>
                <label
                  htmlFor="catParent"
                  className="text-xs font-semibold text-[#2B2927] mb-1.5 block"
                >
                  Parent Category
                </label>
                <select
                  id="catParent"
                  value={categoryParent}
                  disabled={hasSubcategories || isLoadingParents}
                  onChange={(e) => setCategoryParent(e.target.value)}
                  className="bg-[#FAF8F4] border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 w-full transition-all disabled:opacity-60"
                >
                  <option value="">None (top-level category)</option>
                  {parentOptions.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {hasSubcategories && (
                  <p className="text-[11px] text-neutral-500 mt-1.5">
                    This category has subcategories, so its type and parent cannot change.
                  </p>
                )}
              </div>

              {/* Age Groups */}
              <div>
                <span className="text-xs font-semibold text-[#2B2927] mb-1.5 block">
                  Age Groups
                </span>
                {isLoadingAgeGroups ? (
                  <p className="text-xs text-neutral-500">Loading age groups...</p>
                ) : ageGroupOptions.length === 0 ? (
                  <p className="text-xs text-neutral-500">No age groups available.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {ageGroupOptions.map((group) => {
                      const isSelected = categoryAgeGroups.includes(group.key);
                      return (
                        <button
                          key={group._id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => toggleAgeGroup(group.key)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#AC6135] text-white border-[#AC6135]"
                              : "bg-[#FAF8F4] text-[#2B2927] border-gray-200 hover:bg-[#F3F0EA]"
                          }`}
                        >
                          {group.label}
                          {group.isActive === false ? " (inactive)" : ""}
                        </button>
                      );
                    })}
                  </div>
                )}
                <p className="text-[11px] text-neutral-400 mt-1.5">
                  Leave empty to offer this category to all ages.
                </p>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="catDescription"
                  className="text-xs font-semibold text-[#2B2927] mb-1.5 block"
                >
                  Description
                </label>
                <textarea
                  id="catDescription"
                  rows={3}
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  className="bg-[#FAF8F4] border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 w-full transition-all resize-none"
                />
              </div>

              <ImageUploadField
                label="Category Image"
                value={categoryImage}
                onChange={setCategoryImage}
                onUploadingChange={setIsUploading}
              />

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-xs font-medium text-neutral-700 hover:text-neutral-900 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating || isUploading}
                  className="bg-[#AC6135] hover:bg-[#97532c] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition-all shadow-2xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {(isCreating || isUpdating) && (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  )}
                  {editingCategory
                    ? isUpdating
                      ? "Updating..."
                      : "Update Category"
                    : isCreating
                      ? "Creating..."
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Reject / Clarify Dialog ── */}
      {reviewTarget && (
        <ReasonDialog
          key={reviewTarget.action}
          title={reviewTarget.action === "reject" ? "Reject Category?" : "Request Clarification"}
          description={
            <>
              {reviewTarget.action === "reject"
                ? "The requester will see why this was rejected: "
                : "The requester can update and resubmit: "}
              <strong className="text-[#1E1E1E]">{reviewTarget.category.name}</strong>
            </>
          }
          label={reviewTarget.action === "reject" ? "Reason" : "Note"}
          placeholder={
            reviewTarget.action === "reject"
              ? "e.g. This duplicates an existing category"
              : "e.g. Which services would this category cover?"
          }
          confirmLabel={reviewTarget.action === "reject" ? "Reject" : "Send Request"}
          danger={reviewTarget.action === "reject"}
          isLoading={isReviewing}
          onCancel={() => setReviewTarget(null)}
          onConfirm={(text) => handleReview(reviewTarget.category, reviewTarget.action, text)}
        />
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-black/10 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-serif italic text-[#1E1E1E] font-medium">
              Delete Category?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Are you sure you want to delete{" "}
              <strong className="text-[#1E1E1E]">{deletingCategory.name}</strong>? This
              action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                className="text-xs font-medium text-neutral-700 hover:text-neutral-900 px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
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
