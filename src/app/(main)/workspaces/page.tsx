"use client";

import CardStates from "@/components/overview/CardStates";
import ModernDropdown from "@/components/ui/ModernDropdown";
import UserPagination from "@/components/user-management/UserPagination";
import { ChairDeleteModal } from "@/components/workspaces/ChairModals";
import {
  ApiChair,
  formatChairDate,
  getChairBookedBy,
  getChairSalon,
  getChairStatusBadgeClass,
} from "@/components/workspaces/chairUtils";
import { useGetAllChairsQuery } from "@/features/chair/chairApi";
import {
  Armchair,
  CheckCircle2,
  Eye,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  Store,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function WorkspacesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingChair, setDeletingChair] = useState<ApiChair | null>(null);

  const { data: response, isLoading } = useGetAllChairsQuery({
    page: currentPage,
    limit: 10,
    searchTerm: searchTerm.trim(),
    status: statusFilter,
  });

  const rawChairs: ApiChair[] = useMemo(() => response?.data || [], [response?.data]);
  const pagination = response?.pagination || {
    total: rawChairs.length,
    limit: 10,
    page: currentPage,
    totalPage: 1,
  };

  const displayedChairs = useMemo(() => {
    if (!searchTerm.trim()) return rawChairs;
    const query = searchTerm.toLowerCase();
    return rawChairs.filter((chair) => {
      const salonName = getChairSalon(chair.salon)?.name?.toLowerCase() || "";
      return (
        chair.name?.toLowerCase().includes(query) ||
        chair.location?.toLowerCase().includes(query) ||
        chair.uid?.toLowerCase().includes(query) ||
        salonName.includes(query)
      );
    });
  }, [rawChairs, searchTerm]);

  const availableCount = rawChairs.filter((c) => {
    const s = (c.status || "").toLowerCase();
    return s === "available" || s === "active";
  }).length;

  const bookedCount = rawChairs.filter((c) => (c.status || "").toLowerCase() === "booked").length;

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 select-none">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-normal tracking-tight">
          Workspaces
        </h1>
        <p className="text-xs sm:text-sm text-[#706E6B] font-normal mt-1">
          Browse and monitor salon chairs, workstation availability, daily rates, and station details.
        </p>
      </div>

      {/* ── Stat Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <CardStates
          title="Total Chairs"
          number={pagination.total ?? rawChairs.length}
          isLoading={isLoading}
        />
        <CardStates
          title="Available / Active (Page)"
          number={availableCount}
          isLoading={isLoading}
        />
        <CardStates
          title="Booked (Page)"
          number={bookedCount}
          isLoading={isLoading}
        />
      </div>

      {/* ── Search & Filter Bar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by chair name, location, salon, or UID..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-white border border-black/5 rounded-lg h-10 pl-10 pr-4 text-xs sm:text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#AC6135]/50 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ModernDropdown
            label="Filter Status:"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { label: "All Status", value: "all", color: "bg-neutral-400" },
              { label: "Available", value: "available", color: "bg-[#2C7446]" },
              { label: "Booked", value: "booked", color: "bg-[#D97706]" },
              { label: "Active", value: "active", color: "bg-[#2C7446]" },
              { label: "Inactive", value: "inactive", color: "bg-[#D9383A]" },
            ]}
          />

          {(searchTerm || statusFilter !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset Filters"
              className="h-10 px-3 bg-white border border-black/5 hover:bg-neutral-100 rounded-lg text-xs text-neutral-600 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── Chairs Table ── */}
      <div className="bg-[#E1DDD4] rounded-xl shadow-xs border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3F0EA] border-b border-black/5 text-neutral-600 text-[11px] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6">CHAIR / WORKSPACE</th>
                <th className="py-4 px-6">SALON</th>
                <th className="py-4 px-6">UID</th>
                <th className="py-4 px-6">DAILY RATE</th>
                <th className="py-4 px-6">HEALTH & BOOKING</th>
                <th className="py-4 px-6">CREATED DATE</th>
                <th className="py-4 px-6 text-center">STATUS</th>
                <th className="py-4 px-6 text-right">ACTION</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5 text-sm text-[#1E1E1E] bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#A67528]" />
                      <span className="text-sm font-medium">Loading workspaces...</span>
                    </div>
                  </td>
                </tr>
              ) : displayedChairs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 text-sm font-medium">
                    No workspace chairs found matching criteria.
                  </td>
                </tr>
              ) : (
                displayedChairs.map((chair) => {
                  const salon = getChairSalon(chair.salon);
                  const bookedBy = getChairBookedBy(chair.bookedBy);
                  const bookedName = bookedBy
                    ? [bookedBy.firstName, bookedBy.lastName].filter(Boolean).join(" ") ||
                      bookedBy.email ||
                      "Booked"
                    : null;

                  return (
                    <tr key={chair._id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Chair Info */}
                      <td className="py-4 px-6">
                        <Link
                          href={`/workspaces/${chair._id}`}
                          className="flex items-center gap-3.5 group"
                        >
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-neutral-200 flex items-center justify-center">
                            {chair.photo ? (
                              <img
                                src={chair.photo}
                                alt={chair.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <Armchair className="w-5 h-5 text-neutral-400" />
                            )}
                          </div>
                          <div className="flex flex-col max-w-xs">
                            <span className="font-semibold text-[#1E1E1E] text-sm leading-tight line-clamp-1 group-hover:text-[#AC6135] transition-colors">
                              {chair.name}
                            </span>
                            <span className="text-xs text-neutral-500 font-normal leading-tight mt-1 line-clamp-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                              {chair.location || "Main Studio"}
                            </span>
                          </div>
                        </Link>
                      </td>

                      {/* Salon */}
                      <td className="py-4 px-6 font-medium text-xs">
                        <span className="inline-flex items-center gap-1.5 text-[#B07D2B] font-semibold text-xs whitespace-nowrap">
                          <Store className="w-3.5 h-3.5 shrink-0" />
                          {salon?.name || "Unassigned"}
                        </span>
                      </td>

                      {/* UID */}
                      <td className="py-4 px-6 font-medium text-xs text-neutral-600 whitespace-nowrap font-mono">
                        {chair.uid || chair._id.slice(-8)}
                      </td>

                      {/* Price */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="font-semibold text-sm text-[#1E1E1E]">
                          ${chair.pricePerDayInUSD ?? 0}
                        </span>
                        <span className="text-xs text-neutral-500 ml-1">/ day</span>
                      </td>

                      {/* Health & Booking */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              chair.isHealthy !== false ? "text-[#2C7446]" : "text-[#D9383A]"
                            }`}
                          >
                            {chair.isHealthy !== false ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <ShieldAlert className="w-3.5 h-3.5" />
                            )}
                            {chair.isHealthy !== false ? "Healthy" : "Needs Check"}
                          </span>
                          {bookedName && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 truncate max-w-[160px]">
                              <UserIcon className="w-3 h-3 shrink-0" />
                              {bookedName}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Created Date */}
                      <td className="py-4 px-6 font-medium text-xs text-neutral-700 whitespace-nowrap">
                        {formatChairDate(chair.createdAt)}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6 text-center">
                        <span
                          className={`inline-flex items-center px-3.5 py-1 rounded-xl text-xs font-medium capitalize ${getChairStatusBadgeClass(
                            chair.status
                          )}`}
                        >
                          {chair.status || "Available"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/workspaces/${chair._id}`}
                            title="View Single Page"
                            className="w-7 h-7 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeletingChair(chair)}
                            title="Delete Chair"
                            className="w-7 h-7 rounded-lg bg-[#FCE6E4]/70 hover:bg-[#FCE6E4] flex items-center justify-center text-[#D9383A] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* ── Pagination ── */}
      <UserPagination
        currentPage={currentPage}
        totalPages={pagination.totalPage || pagination.totalPages || 1}
        onPageChange={(page) => setCurrentPage(Number(page))}
      />

      {/* ── Delete Confirmation Modal ── */}
      <ChairDeleteModal
        chair={deletingChair}
        onClose={() => setDeletingChair(null)}
      />
    </div>
  );
}
