"use client";

import { useUpdateStatusMutation } from "@/features/support/supportApi";
import {
  CheckCircle2,
  Clock,
  Headset,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Tag,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export type SupportStatus = "open" | "in_progress" | "resolved" | "closed";

export interface SupportUser {
  _id?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  email?: string;
  image?: string;
  phone?: {
    countryCode?: string;
    number?: string;
  };
}

export interface SupportTicket {
  _id: string;
  user?: SupportUser;
  type: string;
  title: string;
  message: string;
  phone?: string;
  status: SupportStatus | string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

interface SupportDetailModalProps {
  ticket: SupportTicket | null;
  onClose: () => void;
  onStatusUpdated?: (ticketId: string, newStatus: string) => void;
}

export default function SupportDetailModal({
  ticket,
  onClose,
  onStatusUpdated,
}: SupportDetailModalProps) {
  const [updateStatus, { isLoading: isUpdating }] = useUpdateStatusMutation();
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  if (!ticket) return null;

  const currentStatus = (ticket.status || "open").toLowerCase();

  const handleStatusChange = async (newStatus: SupportStatus) => {
    if (newStatus === currentStatus) return;

    setUpdatingStatus(newStatus);
    try {
      const res = await updateStatus({
        id: ticket._id,
        status: newStatus,
      }).unwrap();

      toast.success(
        res?.message || `Ticket status updated to ${newStatus.replace("_", " ")}`
      );
      if (onStatusUpdated) {
        onStatusUpdated(ticket._id, newStatus);
      }
    } catch (err: unknown) {
      const apiErr = err as {
        data?: { message?: string; errorMessages?: Array<{ message?: string }> };
      };
      toast.error(
        apiErr?.data?.message ||
          apiErr?.data?.errorMessages?.[0]?.message ||
          "Failed to update status"
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "N/A";
    }
  };

  const formatType = (type?: string) => {
    if (!type) return "General Inquiry";
    return type
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case "in_progress":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-[#E0F2FE] text-[#0369A1]">
            ● In Progress
          </span>
        );
      case "resolved":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-[#DDF0E4] text-[#2C7446]">
            ● Resolved
          </span>
        );
      case "closed":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-[#F3F4F6] text-[#4B5563]">
            ● Closed
          </span>
        );
      case "open":
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-[#FDF1DB] text-[#B07D2B]">
            ● Open
          </span>
        );
    }
  };

  const requesterName =
    [ticket.user?.firstName, ticket.user?.lastName].filter(Boolean).join(" ") ||
    "Unknown User";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="bg-[#FFFDF9] rounded-2xl w-full max-w-2xl border border-black/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col my-auto select-none">
        {/* ── Modal Header ── */}
        <div className="bg-[#161618] text-white p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#B07D2B] text-white flex items-center justify-center shrink-0">
              <Headset className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-serif font-medium">{ticket.title}</h3>
                <span className="text-[10px] bg-white/10 text-neutral-300 font-mono px-2 py-0.5 rounded">
                  ID: {ticket._id.slice(-8)}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Type: {formatType(ticket.type)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Modal Body (Scrollable) ── */}
        <div className="p-6 space-y-5 overflow-y-auto text-xs sm:text-sm text-[#1E1E1E]">
          {/* Quick Stat Pill Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Status</p>
              <div className="mt-1">{getStatusBadge(currentStatus)}</div>
            </div>
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Category</p>
              <p className="font-semibold mt-1 text-[#1E1E1E] truncate">
                {formatType(ticket.type)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Created</p>
              <p className="font-semibold mt-1 text-neutral-700">
                {formatDate(ticket.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Updated</p>
              <p className="font-semibold mt-1 text-neutral-700">
                {formatDate(ticket.updatedAt)}
              </p>
            </div>
          </div>

          {/* Ticket Message */}
          <div className="space-y-1.5">
            <p className="text-[11px] text-neutral-500 uppercase font-semibold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#B07D2B]" />
              Ticket Message
            </p>
            <div className="bg-white p-4 rounded-xl border border-black/5 text-neutral-800 leading-relaxed whitespace-pre-wrap">
              {ticket.message || "No message body provided."}
            </div>
          </div>

          {/* Requester Information */}
          <div className="bg-white p-4 rounded-xl border border-black/5 space-y-3">
            <p className="text-[11px] text-neutral-500 uppercase font-semibold flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-[#B07D2B]" />
              Requester Information
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-black/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center shrink-0 overflow-hidden">
                  {ticket.user?.image ? (
                    <img
                      src={ticket.user.image}
                      alt={requesterName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <UserIcon className="w-5 h-5 text-neutral-500" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-[#1E1E1E]">
                      {requesterName}
                    </p>
                    {ticket.user?.role && (
                      <span className="text-[10px] bg-[#B07D2B]/15 text-[#B07D2B] px-2 py-0.5 rounded font-medium capitalize">
                        {ticket.user.role}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-neutral-400" />
                    {ticket.user?.email || "No email"}
                  </p>
                </div>
              </div>

              {/* Contact Phone Details */}
              <div className="flex flex-col items-start sm:items-end text-xs text-neutral-600 gap-1 bg-[#F9F7F3] p-2.5 rounded-lg border border-black/5">
                <div className="flex items-center gap-1.5 font-medium text-[#1E1E1E]">
                  <Phone className="w-3.5 h-3.5 text-[#B07D2B]" />
                  <span>Ticket Contact: {ticket.phone || "Not provided"}</span>
                </div>
                {ticket.user?.phone?.number && (
                  <span className="text-[11px] text-neutral-500">
                    Account: {ticket.user.phone.countryCode} {ticket.user.phone.number}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Status Update Actions ── */}
          <div className="bg-[#F3F0EA] p-4 rounded-xl border border-black/5 space-y-3">
            <p className="text-[11px] text-neutral-600 uppercase font-semibold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#B07D2B]" />
              Update Ticket Status
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                disabled={isUpdating || currentStatus === "open"}
                onClick={() => handleStatusChange("open")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentStatus === "open"
                    ? "bg-[#B07D2B] text-white shadow-xs cursor-default"
                    : "bg-white text-neutral-700 hover:bg-neutral-100 border border-black/5 disabled:opacity-50"
                }`}
              >
                {updatingStatus === "open" && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <RotateCcw className="w-3.5 h-3.5" />
                Re-open
              </button>

              <button
                type="button"
                disabled={isUpdating || currentStatus === "in_progress"}
                onClick={() => handleStatusChange("in_progress")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentStatus === "in_progress"
                    ? "bg-[#0369A1] text-white shadow-xs cursor-default"
                    : "bg-white text-neutral-700 hover:bg-neutral-100 border border-black/5 disabled:opacity-50"
                }`}
              >
                {updatingStatus === "in_progress" && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <Clock className="w-3.5 h-3.5" />
                In Progress
              </button>

              <button
                type="button"
                disabled={isUpdating || currentStatus === "resolved"}
                onClick={() => handleStatusChange("resolved")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentStatus === "resolved"
                    ? "bg-[#2C7446] text-white shadow-xs cursor-default"
                    : "bg-white text-neutral-700 hover:bg-neutral-100 border border-black/5 disabled:opacity-50"
                }`}
              >
                {updatingStatus === "resolved" && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <CheckCircle2 className="w-3.5 h-3.5" />
                Resolved
              </button>

              <button
                type="button"
                disabled={isUpdating || currentStatus === "closed"}
                onClick={() => handleStatusChange("closed")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentStatus === "closed"
                    ? "bg-[#4B5563] text-white shadow-xs cursor-default"
                    : "bg-white text-neutral-700 hover:bg-neutral-100 border border-black/5 disabled:opacity-50"
                }`}
              >
                {updatingStatus === "closed" && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <XCircle className="w-3.5 h-3.5" />
                Close Ticket
              </button>
            </div>
          </div>
        </div>

        {/* ── Modal Footer ── */}
        <div className="p-4 bg-[#F3F0EA] border-t border-black/5 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-medium cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
