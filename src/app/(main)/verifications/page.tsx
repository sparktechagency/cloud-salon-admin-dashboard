"use client";

import ReasonDialog from "@/components/ui/ReasonDialog";
import UserPagination from "@/components/user-management/UserPagination";
import {
  useGetVerificationsQuery,
  useOpenVerificationFileMutation,
  useReviewVerificationMutation,
} from "@/features/verification/verificationApi";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type VerificationStatus = "not_submitted" | "pending" | "approved" | "rejected";
type DocumentType = "license" | "government_id" | "insurance";

interface VerificationDocument {
  _id: string;
  type: DocumentType;
  fileName?: string;
  mimeType?: string;
  documentNumber?: string;
  expiresAt?: string | null;
  uploadedAt?: string;
}

interface Verification {
  _id: string;
  user?: { firstName?: string; lastName?: string; email?: string; image?: string } | null;
  status: VerificationStatus;
  reason?: string;
  documents?: VerificationDocument[];
}

const STATUS_TABS: { id: VerificationStatus | "all"; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "not_submitted", label: "Not Submitted" },
  { id: "all", label: "All" },
];

const STATUS_BADGES: Record<VerificationStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  approved: { label: "Approved", className: "bg-[#DDF0E4] text-[#2C7446]" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700" },
  not_submitted: { label: "Not Submitted", className: "bg-neutral-100 text-neutral-600" },
};

const DOCUMENT_TYPES: { type: DocumentType; label: string }[] = [
  { type: "license", label: "Professional License" },
  { type: "government_id", label: "Government ID" },
  { type: "insurance", label: "Insurance" },
];

// Only these types are rendered. A blob URL runs on our own origin, so any other
// uploaded type (e.g. HTML) must never be opened in the page.
const VIEWABLE_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const getUserName = (user: Verification["user"]) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "User";

const findDocument = (verification: Verification, type: DocumentType) =>
  verification.documents?.find((doc) => doc.type === type);

// Expiry is a calendar date stored at UTC midnight, so compare and print it in UTC
const isExpired = (doc?: VerificationDocument) =>
  Boolean(doc?.expiresAt && doc.expiresAt.slice(0, 10) < new Date().toISOString().slice(0, 10));

const formatDate = (value?: string | null, timeZone?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { dateStyle: "medium", timeZone })
    : "Not provided";

export default function VerificationsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | "all">("pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [openingDocId, setOpeningDocId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ url: string; mimeType: string; title: string } | null>(
    null
  );

  const {
    data: response,
    isLoading,
    error,
  } = useGetVerificationsQuery(
    { status: statusFilter, page: currentPage, limit: 10 },
    { refetchOnMountOrArgChange: true }
  );
  const [openFile] = useOpenVerificationFileMutation();
  const [reviewVerification, { isLoading: isReviewing }] = useReviewVerificationMutation();

  const verifications: Verification[] = response?.data || [];
  const totalPages = response?.pagination?.totalPage || 1;
  const selected = verifications.find((item) => item._id === selectedId);
  const allUploaded =
    selected !== undefined && DOCUMENT_TYPES.every(({ type }) => findDocument(selected, type));
  const hasExpired = Boolean(selected?.documents?.some(isExpired));

  useEffect(() => {
    if (response && currentPage > totalPages) setCurrentPage(totalPages);
  }, [response, currentPage, totalPages]);

  // Release the decrypted file as soon as the viewer closes
  useEffect(() => {
    if (!viewer) return;
    return () => URL.revokeObjectURL(viewer.url);
  }, [viewer]);

  const closeDetail = () => {
    setSelectedId(null);
    setIsRejecting(false);
  };

  const handleViewFile = async (doc: VerificationDocument, title: string) => {
    if (!selected) return;
    const mimeType = (doc.mimeType || "").toLowerCase();
    if (!VIEWABLE_MIME_TYPES.includes(mimeType)) {
      toast.error("This file type cannot be previewed.");
      return;
    }

    setOpeningDocId(doc._id);
    try {
      const url: string = await openFile({
        id: selected._id,
        docId: doc._id,
        mimeType,
      }).unwrap();
      setViewer({ url, mimeType, title: `${title} · ${getUserName(selected.user)}` });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to open the document."));
    } finally {
      setOpeningDocId(null);
    }
  };

  const handleReview = async (action: "approve" | "reject", reason?: string) => {
    if (!selected) return;
    try {
      const res = await reviewVerification({ id: selected._id, action, reason }).unwrap();
      toast.success(
        res?.message || `Verification ${action === "approve" ? "approved" : "rejected"}.`
      );
      closeDetail();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to review the verification."));
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-medium tracking-tight">
          Verifications
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
          Review the license, ID and insurance documents submitted by professionals.
        </p>
      </div>

      {/* ── Status Filter ── */}
      <div className="flex flex-wrap items-center gap-2 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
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

      {/* ── Table ── */}
      <div className="bg-[#E1DDD4] rounded-xl shadow-xs border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#F3F0EA] border-b border-black/5 text-neutral-600 text-[11px] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6">PROFESSIONAL</th>
                <th className="py-4 px-6">DOCUMENTS</th>
                <th className="py-4 px-6 text-center">STATUS</th>
                <th className="py-4 px-6 text-right">ACTION</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5 text-sm text-[#1E1E1E] bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#AC6135]" />
                      <span className="text-sm font-medium">Loading verifications...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[#D9383A] text-sm font-medium">
                    {getApiErrorMessage(error, "Failed to load verifications.")}
                  </td>
                </tr>
              ) : verifications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-neutral-500 text-sm font-medium">
                    No verifications found.
                  </td>
                </tr>
              ) : (
                verifications.map((item) => {
                  const uploaded = DOCUMENT_TYPES.filter(({ type }) =>
                    findDocument(item, type)
                  ).length;
                  const badge = STATUS_BADGES[item.status] || STATUS_BADGES.not_submitted;
                  return (
                    <tr key={item._id} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-neutral-200 flex items-center justify-center">
                            {item.user?.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={item.user.image}
                                alt={getUserName(item.user)}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <UserIcon className="w-5 h-5 text-neutral-400" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold leading-tight">
                              {getUserName(item.user)}
                            </span>
                            <span className="text-xs text-neutral-500 mt-1">
                              {item.user?.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs text-neutral-700">
                        {uploaded} of {DOCUMENT_TYPES.length} uploaded
                        {item.documents?.some(isExpired) && (
                          <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-700 font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Expired
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(item._id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-[#F3F0EA] hover:text-[#AC6135] text-neutral-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {item.status === "pending" ? "Review" : "View"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UserPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(Number(page))}
      />

      {/* ── Detail Modal ── */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-[#FFFDF9] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="bg-[#161618] text-white p-6 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-serif font-medium">{getUserName(selected.user)}</h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {selected.user?.email || "No email"} ·{" "}
                  {(STATUS_BADGES[selected.status] || STATUS_BADGES.not_submitted).label}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={closeDetail}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-sm text-[#1E1E1E]">
              {selected.status === "rejected" && selected.reason && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-100 p-3 rounded-xl">
                  Rejection reason: {selected.reason}
                </p>
              )}
              {hasExpired && (
                <p className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-100 p-3 rounded-xl">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  At least one document has expired. Ask for a current one before approving.
                </p>
              )}

              {DOCUMENT_TYPES.map(({ type, label }) => {
                const doc = findDocument(selected, type);
                const expired = isExpired(doc);
                return (
                  <div
                    key={type}
                    className={`p-4 rounded-xl border ${
                      expired ? "bg-red-50/60 border-red-300" : "bg-white border-black/5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#B07D2B] shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold">{label}</p>
                          <p className="text-xs text-neutral-500 truncate">
                            {doc ? doc.fileName || "Uploaded file" : "Not uploaded"}
                          </p>
                        </div>
                      </div>
                      {doc && (
                        <button
                          type="button"
                          disabled={openingDocId !== null}
                          onClick={() => handleViewFile(doc, label)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#AC6135] hover:bg-[#97532c] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {openingDocId === doc._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          View File
                        </button>
                      )}
                    </div>

                    {doc && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-black/5 text-xs">
                        <div>
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                            Number
                          </p>
                          <p className="font-medium mt-0.5 break-all select-text">
                            {doc.documentNumber || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                            Expires
                          </p>
                          <p
                            className={`mt-0.5 ${
                              expired ? "font-semibold text-red-700" : "font-medium"
                            }`}
                          >
                            {formatDate(doc.expiresAt, "UTC")}
                            {expired ? " (expired)" : ""}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                            Uploaded
                          </p>
                          <p className="font-medium mt-0.5">{formatDate(doc.uploadedAt)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-[#F3F0EA] border-t border-black/5 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={closeDetail}
                className="px-4 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-medium cursor-pointer transition-colors"
              >
                Close
              </button>
              {selected.status === "pending" && (
                <>
                  <button
                    type="button"
                    disabled={isReviewing}
                    onClick={() => setIsRejecting(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={isReviewing || !allUploaded}
                    title={allUploaded ? undefined : "All three documents are required"}
                    onClick={() => handleReview("approve")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2C7446] hover:bg-[#235e38] text-white text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Reject Dialog ── */}
      {selected && isRejecting && (
        <ReasonDialog
          title="Reject Verification?"
          description={
            <>
              <strong className="text-[#1E1E1E]">{getUserName(selected.user)}</strong> will see this
              reason and can upload new documents.
            </>
          }
          label="Reason"
          placeholder="e.g. The insurance certificate has expired"
          confirmLabel="Reject"
          danger
          isLoading={isReviewing}
          onCancel={() => setIsRejecting(false)}
          onConfirm={(reason) => handleReview("reject", reason)}
        />
      )}

      {/* ── File Viewer ── */}
      {viewer && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-black/5 shrink-0">
              <p className="text-sm font-semibold text-[#1E1E1E] truncate">{viewer.title}</p>
              <button
                type="button"
                aria-label="Close file"
                onClick={() => setViewer(null)}
                className="w-8 h-8 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 bg-neutral-100 flex items-center justify-center">
              {viewer.mimeType === "application/pdf" ? (
                <iframe src={viewer.url} title={viewer.title} className="w-full h-full" />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={viewer.url}
                  alt={viewer.title}
                  className="max-w-full max-h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
