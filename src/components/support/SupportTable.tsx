"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpdateStatusMutation } from "@/features/support/supportApi";
import {
  Check,
  ChevronDown,
  Eye,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Search,
  User as UserIcon,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import SupportDetailModal, {
  SupportStatus,
  SupportTicket,
} from "./SupportDetailModal";

interface SupportTableProps {
  tickets: SupportTicket[];
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
}

function QuickStatusSelector({
  currentStatus,
  ticketId,
  onStatusChanged,
}: {
  currentStatus: string;
  ticketId: string;
  onStatusChanged: (newStatus: string) => void;
}) {
  const [updateStatus, { isLoading: isUpdating }] = useUpdateStatusMutation();

  const handleSelect = async (status: SupportStatus) => {
    if (status === currentStatus) return;

    try {
      const res = await updateStatus({ id: ticketId, status }).unwrap();
      toast.success(
        res?.message || `Status updated to ${status.replace("_", " ")}`
      );
      onStatusChanged(status);
    } catch (err: unknown) {
      const apiErr = err as {
        data?: { message?: string };
      };
      toast.error(apiErr?.data?.message || "Failed to update status");
    }
  };

  const getBadgeStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "in_progress":
        return "bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD]";
      case "resolved":
        return "bg-[#DDF0E4] text-[#2C7446] hover:bg-[#BBF7D0]";
      case "closed":
        return "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]";
      case "open":
      default:
        return "bg-[#FDF1DB] text-[#B07D2B] hover:bg-[#FEE8C8]";
    }
  };

  const statusLabel = (s: string) => {
    switch (s.toLowerCase()) {
      case "in_progress":
        return "In Progress";
      case "resolved":
        return "Resolved";
      case "closed":
        return "Closed";
      case "open":
      default:
        return "Open";
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={isUpdating}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${getBadgeStyle(
            currentStatus
          )} disabled:opacity-50 outline-none`}
        >
          {isUpdating ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <span className="text-[10px]">●</span>
          )}
          <span>{statusLabel(currentStatus)}</span>
          <ChevronDown className="w-3 h-3 ml-0.5 opacity-70" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="center"
        side="bottom"
        className="w-36 bg-white border border-black/10 rounded-xl shadow-xl p-1 z-50 text-[#1E1E1E]"
      >
        {(["open", "in_progress", "resolved", "closed"] as SupportStatus[]).map(
          (status) => (
            <DropdownMenuItem
              key={status}
              onClick={() => handleSelect(status)}
              className={`flex items-center justify-between px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                currentStatus.toLowerCase() === status
                  ? "bg-[#F3F0EA] text-[#B07D2B] font-semibold"
                  : "text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              <span className="capitalize">{status.replace("_", " ")}</span>
              {currentStatus.toLowerCase() === status && (
                <Check className="w-3.5 h-3.5 text-[#B07D2B]" />
              )}
            </DropdownMenuItem>
          )
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function SupportTable({
  tickets = [],
  isLoading,
  searchTerm,
  onSearchChange,
  onResetFilters,
}: SupportTableProps) {
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const formatType = (type?: string) => {
    if (!type) return "General";
    return type
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  return (
    <div className="space-y-6">
      {/* ── Search Bar Header ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by subject, message, user, or phone..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-lg h-10 pl-10 pr-4 text-xs sm:text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 transition-all"
          />
        </div>

        {searchTerm && (
          <button
            type="button"
            onClick={onResetFilters}
            title="Reset Search"
            className="h-10 px-3 bg-white border border-black/5 hover:bg-neutral-100 rounded-lg text-xs text-neutral-600 flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* ── Tickets Table ── */}
      <div className="bg-[#E1DDD4] rounded-xl shadow-xs border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3F0EA] border-b border-black/5 text-neutral-600 text-[11px] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6">USER</th>
                <th className="py-4 px-6">SUBJECT & MESSAGE</th>
                <th className="py-4 px-6">TYPE</th>
                <th className="py-4 px-6">CONTACT PHONE</th>
                <th className="py-4 px-6">DATE</th>
                <th className="py-4 px-6 text-center">STATUS</th>
                <th className="py-4 px-6 text-right">ACTION</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5 text-sm text-[#1E1E1E] bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#A67528]" />
                      <span className="text-sm font-medium">Loading support tickets...</span>
                    </div>
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500 text-sm font-medium">
                    No support tickets found matching criteria.
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => {
                  const requesterName =
                    [ticket.user?.firstName, ticket.user?.lastName]
                      .filter(Boolean)
                      .join(" ") || "Unknown User";

                  return (
                    <tr
                      key={ticket._id}
                      className="hover:bg-neutral-50/80 transition-colors"
                    >
                      {/* User Column */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center shrink-0 overflow-hidden text-xs">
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
                              <UserIcon className="w-4 h-4 text-neutral-500" />
                            )}
                          </div>
                          <div className="flex flex-col max-w-[170px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-xs text-[#1E1E1E] leading-tight truncate">
                                {requesterName}
                              </span>
                              {ticket.user?.role && (
                                <span className="text-[9px] bg-[#B07D2B]/15 text-[#B07D2B] px-1 py-0.2 rounded font-medium capitalize shrink-0">
                                  {ticket.user.role}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-neutral-500 font-normal leading-tight mt-0.5 truncate flex items-center gap-1">
                              <Mail className="w-2.5 h-2.5 text-neutral-400 shrink-0" />
                              {ticket.user?.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Subject & Message Column */}
                      <td className="py-4 px-6 max-w-xs sm:max-w-sm">
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm text-[#1E1E1E] leading-tight line-clamp-1">
                            {ticket.title}
                          </span>
                          <span className="text-xs text-neutral-500 font-normal leading-tight mt-1 line-clamp-1">
                            {ticket.message || "No message body"}
                          </span>
                        </div>
                      </td>

                      {/* Type Column */}
                      <td className="py-4 px-6 font-medium text-xs whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[#B07D2B] font-semibold text-xs">
                          <span className="text-[10px]">●</span>{" "}
                          {formatType(ticket.type)}
                        </span>
                      </td>

                      {/* Contact Phone Column */}
                      <td className="py-4 px-6 font-medium text-xs text-neutral-700 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{ticket.phone || "N/A"}</span>
                        </div>
                      </td>

                      {/* Created Date Column */}
                      <td className="py-4 px-6 font-medium text-xs text-neutral-700 whitespace-nowrap">
                        {formatDate(ticket.createdAt)}
                      </td>

                      {/* Status Column with Quick Selector */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <QuickStatusSelector
                          ticketId={ticket._id}
                          currentStatus={ticket.status || "open"}
                          onStatusChanged={(newStatus) => {
                            if (selectedTicket?._id === ticket._id) {
                              setSelectedTicket({
                                ...selectedTicket,
                                status: newStatus,
                              });
                            }
                          }}
                        />
                      </td>

                      {/* Action Column */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => setSelectedTicket(ticket)}
                            title="View Ticket Details"
                            className="w-7 h-7 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Detail Modal ── */}
      {selectedTicket && (
        <SupportDetailModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onStatusUpdated={(ticketId, newStatus) => {
            setSelectedTicket((prev) =>
              prev ? { ...prev, status: newStatus } : null
            );
          }}
        />
      )}
    </div>
  );
}
