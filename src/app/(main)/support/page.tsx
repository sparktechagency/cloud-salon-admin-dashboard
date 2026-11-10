"use client";

import SupportStats from "@/components/support/SupportStats";
import SupportTable from "@/components/support/SupportTable";
import { SupportTicket } from "@/components/support/SupportDetailModal";
import UserPagination from "@/components/user-management/UserPagination";
import { useGetAllSupportQuery } from "@/features/support/supportApi";
import { useMemo, useState } from "react";

const STATUS_TABS = [
  { label: "All Tickets", value: "all" },
  { label: "Open", value: "open" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

export default function SupportManagementPage() {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const queryParams: Record<string, string | number> = {
    page: currentPage,
    limit: 10,
  };

  if (searchTerm.trim()) {
    queryParams.searchTerm = searchTerm.trim();
  }

  if (statusFilter !== "all") {
    queryParams.status = statusFilter.toLowerCase();
  }

  const { data: response, isLoading } = useGetAllSupportQuery(queryParams);

  const rawTickets: SupportTicket[] = useMemo(
    () => response?.data || [],
    [response?.data]
  );

  const pagination = response?.pagination || {
    total: rawTickets.length,
    limit: 10,
    page: currentPage,
    totalPage: 1,
  };

  // Client-side fallback filter
  const displayedTickets = useMemo(() => {
    return rawTickets.filter((ticket) => {
      if (searchTerm.trim() !== "") {
        const query = searchTerm.toLowerCase();
        const matchesTitle = ticket.title?.toLowerCase().includes(query);
        const matchesMessage = ticket.message?.toLowerCase().includes(query);
        const matchesPhone = ticket.phone?.toLowerCase().includes(query);
        const matchesUser = `${ticket.user?.firstName || ""} ${
          ticket.user?.lastName || ""
        }`
          .toLowerCase()
          .includes(query);
        const matchesEmail = ticket.user?.email?.toLowerCase().includes(query);
        const matchesId = ticket._id?.toLowerCase().includes(query);

        if (
          !matchesTitle &&
          !matchesMessage &&
          !matchesPhone &&
          !matchesUser &&
          !matchesEmail &&
          !matchesId
        ) {
          return false;
        }
      }

      if (
        statusFilter !== "all" &&
        (ticket.status || "open").toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }

      return true;
    });
  }, [rawTickets, searchTerm, statusFilter]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 select-none">
      {/* ── Page Header Title ── */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-medium tracking-tight">
          Support Tickets
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
          Oversee, track, and resolve customer and professional inquiries and issues.
        </p>
      </div>

      {/* ── Stat Summary Cards ── */}
      <SupportStats
        tickets={rawTickets}
        totalTickets={pagination.total}
        isLoading={isLoading}
      />

      {/* ── Status Tabs (Matching BookingTabs style) ── */}
      <div className="flex items-center gap-4 sm:gap-6 border-b border-black/10 pb-0.5 overflow-x-auto no-scrollbar">
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter.toLowerCase() === tab.value.toLowerCase();
          const isClosed = tab.value === "closed";

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleStatusFilterChange(tab.value)}
              className={`pb-2.5 text-xs sm:text-sm font-medium transition-all relative cursor-pointer whitespace-nowrap ${
                isActive
                  ? isClosed
                    ? "text-[#4B5563] font-semibold"
                    : "text-[#B07D2B] font-semibold"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {tab.label}
              {isActive && (
                <span
                  className={`absolute bottom-0 left-0 w-full h-[2px] rounded-full transition-all ${
                    isClosed ? "bg-[#4B5563]" : "bg-[#B07D2B]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Tickets Table Component ── */}
      <SupportTable
        tickets={displayedTickets}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onResetFilters={handleResetFilters}
      />

      {/* ── Pagination Component ── */}
      <UserPagination
        currentPage={currentPage}
        totalPages={pagination.totalPage || 1}
        onPageChange={(page) => setCurrentPage(Number(page))}
      />
    </div>
  );
}

