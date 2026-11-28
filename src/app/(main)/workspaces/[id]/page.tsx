"use client";

import { ChairDeleteModal } from "@/components/workspaces/ChairModals";
import {
  ApiChair,
  formatChairDate,
  formatChairDateTime,
  getChairBookedBy,
  getChairSalon,
  getChairStatusBadgeClass,
} from "@/components/workspaces/chairUtils";
import {
  useGetChairAvailabilityQuery,
  useGetSingleChairQuery,
} from "@/features/chair/chairApi";
import {
  Armchair,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Store,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

function renderAvailabilityContent(availabilityData: unknown) {
  if (!availabilityData) {
    return (
      <p className="text-xs text-neutral-500">
        No availability data returned for this workspace chair.
      </p>
    );
  }

  if (Array.isArray(availabilityData)) {
    if (availabilityData.length === 0) {
      return (
        <p className="text-xs text-[#2C7446] font-medium">
          No conflicting bookings — chair is open for all upcoming dates.
        </p>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {availabilityData.map((slot, index) => {
          if (typeof slot === "string") {
            return (
              <div
                key={`${slot}-${index}`}
                className="px-3 py-2 rounded-lg bg-[#F3F0EA] border border-black/5 text-xs font-medium text-[#1E1E1E]"
              >
                {formatChairDate(slot)}
              </div>
            );
          }

          const item = slot as {
            startDate?: string;
            endDate?: string;
            date?: string;
            day?: string;
            status?: string;
            isAvailable?: boolean;
          };

          return (
            <div
              key={index}
              className="p-3 rounded-lg bg-[#F3F0EA] border border-black/5 text-xs space-y-1"
            >
              {item.day && <p className="font-semibold text-[#1E1E1E]">{item.day}</p>}
              {item.date && (
                <p className="font-medium text-[#1E1E1E]">{formatChairDate(item.date)}</p>
              )}
              {(item.startDate || item.endDate) && (
                <p className="text-neutral-700 font-medium">
                  {formatChairDateTime(item.startDate)} — {formatChairDateTime(item.endDate)}
                </p>
              )}
              {(item.status !== undefined || item.isAvailable !== undefined) && (
                <p className="text-[11px] text-[#AC6135] font-medium capitalize">
                  {item.status || (item.isAvailable ? "Available" : "Booked")}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (typeof availabilityData === "object") {
    const obj = availabilityData as {
      isAvailable?: boolean;
      status?: string;
      bookedDates?: unknown[];
      unavailableDates?: unknown[];
      availableDates?: unknown[];
      slots?: unknown[];
      rentals?: unknown[];
    };

    const nestedList =
      obj.bookedDates ||
      obj.unavailableDates ||
      obj.availableDates ||
      obj.slots ||
      obj.rentals;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {obj.isAvailable !== undefined && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                obj.isAvailable
                  ? "bg-[#DDF0E4] text-[#2C7446]"
                  : "bg-[#FCE6E4] text-[#D9383A]"
              }`}
            >
              {obj.isAvailable ? "Currently Available" : "Currently Unavailable"}
            </span>
          )}
          {obj.status && (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold capitalize ${getChairStatusBadgeClass(
                obj.status
              )}`}
            >
              {obj.status}
            </span>
          )}
        </div>

        {Array.isArray(nestedList) ? (
          renderAvailabilityContent(nestedList)
        ) : (
          <p className="text-xs text-neutral-500">
            Chair availability schedule is synced from the backend.
          </p>
        )}
      </div>
    );
  }

  return <p className="text-xs text-neutral-600">{String(availabilityData)}</p>;
}

export default function SingleWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const chairId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [deletingChair, setDeletingChair] = useState<ApiChair | null>(null);

  const {
    data: chairResponse,
    isLoading: isChairLoading,
    isError,
  } = useGetSingleChairQuery(chairId, { skip: !chairId });

  const { data: availabilityResponse, isLoading: isAvailabilityLoading } =
    useGetChairAvailabilityQuery(chairId, { skip: !chairId });

  const chair: ApiChair | undefined = chairResponse?.data;
  const availabilityData = availabilityResponse?.data;

  if (isChairLoading) {
    return (
      <div className="bg-[#FDFDFD] rounded-2xl p-12 border border-black/5 shadow-sm flex flex-col items-center justify-center min-h-[360px]">
        <Loader2 className="w-7 h-7 animate-spin text-[#AC6135] mb-3" />
        <span className="text-sm font-medium text-neutral-600">
          Loading workspace details...
        </span>
      </div>
    );
  }

  if (isError || !chair) {
    return (
      <div className="space-y-4">
        <Link
          href="/workspaces"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#AC6135] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workspaces
        </Link>
        <div className="bg-[#FDFDFD] rounded-2xl p-10 border border-black/5 shadow-sm text-center space-y-2">
          <h2 className="text-xl font-serif italic text-[#1E1E1E]">
            Workspace chair not found
          </h2>
          <p className="text-xs text-neutral-500">
            The requested workspace chair could not be loaded or may have been removed.
          </p>
        </div>
      </div>
    );
  }

  const salon = getChairSalon(chair.salon);
  const bookedBy = getChairBookedBy(chair.bookedBy);
  const bookedName = bookedBy
    ? [bookedBy.firstName, bookedBy.lastName].filter(Boolean).join(" ") || "Professional"
    : null;

  return (
    <div className="space-y-6 select-none">
      {/* ── Top Bar: Back Link & Actions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          href="/workspaces"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#706E6B] hover:text-[#1E1E1E] transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workspaces
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDeletingChair(chair)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FCE6E4] hover:bg-[#f9d5d2] text-xs font-semibold text-[#D9383A] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* ── Hero Overview Card ── */}
      <div className="bg-[#FDFDFD] rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3">
          {/* Chair Image */}
          <div className="bg-[#F3F0EA] min-h-[240px] lg:min-h-[300px] flex items-center justify-center overflow-hidden">
            {chair.photo ? (
              <img
                src={chair.photo}
                alt={chair.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Armchair className="w-16 h-16 text-neutral-400" />
            )}
          </div>

          {/* Core Info */}
          <div className="lg:col-span-2 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {chair.uid && (
                  <span className="text-[11px] font-mono bg-[#F3F0EA] text-[#1E1E1E] px-2.5 py-1 rounded-lg border border-black/5">
                    {chair.uid}
                  </span>
                )}
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold capitalize ${getChairStatusBadgeClass(
                    chair.status
                  )}`}
                >
                  {chair.status || "Available"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold ${
                    chair.isHealthy !== false
                      ? "bg-[#DDF0E4] text-[#2C7446]"
                      : "bg-[#FCE6E4] text-[#D9383A]"
                  }`}
                >
                  {chair.isHealthy !== false ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  {chair.isHealthy !== false ? "Healthy Condition" : "Maintenance Needed"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif italic text-[#1E1E1E] font-normal">
                {chair.name}
              </h1>

              <p className="text-xs sm:text-sm text-[#706E6B] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#AC6135] shrink-0" />
                {chair.location || "Main Studio Floor"}
              </p>

              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-1">
                {chair.description || "No description provided for this workspace chair."}
              </p>
            </div>

            {/* Key Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F3F0EA] p-4 rounded-xl border border-black/5">
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-[#AC6135]" />
                  Daily Rate
                </p>
                <p className="text-base font-semibold text-[#1E1E1E] mt-1">
                  ${chair.pricePerDayInUSD ?? 0} USD
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#AC6135]" />
                  Created
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#1E1E1E] mt-1">
                  {formatChairDate(chair.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#AC6135]" />
                  Last Updated
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#1E1E1E] mt-1">
                  {formatChairDate(chair.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Details Grid: Host Salon, Current Booking, & Availability ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Host Salon Card */}
        <div className="bg-[#FDFDFD] rounded-2xl p-6 border border-black/5 shadow-sm space-y-4">
          <h2 className="text-base font-serif italic text-[#1E1E1E] flex items-center gap-2">
            <Store className="w-4 h-4 text-[#AC6135]" />
            Host Salon
          </h2>
          {salon ? (
            <div className="flex items-start gap-3.5">
              {salon.logo ? (
                <img
                  src={salon.logo}
                  alt={salon.name || "Salon"}
                  className="w-12 h-12 rounded-xl object-cover border border-black/10 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#F3F0EA] text-[#AC6135] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
              )}
              <div className="space-y-1 text-xs">
                <p className="text-sm font-semibold text-[#1E1E1E]">
                  {salon.name || "Salon Studio"}
                </p>
                {salon.businessType && (
                  <p className="text-[#AC6135] font-medium">{salon.businessType}</p>
                )}
                {salon.email && (
                  <p className="text-neutral-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    {salon.email}
                  </p>
                )}
                {salon.phone && (
                  <p className="text-neutral-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {salon.phone}
                  </p>
                )}
                {salon.address?.city && (
                  <p className="text-neutral-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {[salon.address.line1, salon.address.city, salon.address.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">No salon information linked.</p>
          )}
        </div>

        {/* Booked By Card */}
        <div className="bg-[#FDFDFD] rounded-2xl p-6 border border-black/5 shadow-sm space-y-4">
          <h2 className="text-base font-serif italic text-[#1E1E1E] flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#AC6135]" />
            Current Renter / Booked By
          </h2>
          {bookedBy ? (
            <div className="flex items-start gap-3.5">
              {bookedBy.image ? (
                <img
                  src={bookedBy.image}
                  alt={bookedName || "Renter"}
                  className="w-12 h-12 rounded-full object-cover border border-black/10 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#F3F0EA] text-[#AC6135] flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5" />
                </div>
              )}
              <div className="space-y-1 text-xs">
                <p className="text-sm font-semibold text-[#1E1E1E]">{bookedName}</p>
                {bookedBy.email && (
                  <p className="text-neutral-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    {bookedBy.email}
                  </p>
                )}
                {bookedBy.phone?.number && (
                  <p className="text-neutral-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {bookedBy.phone.countryCode} {bookedBy.phone.number}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Not currently booked by any professional.
            </p>
          )}
        </div>

        {/* Availability Card */}
        <div className="lg:col-span-2 bg-[#FDFDFD] rounded-2xl p-6 border border-black/5 shadow-sm space-y-4">
          <h2 className="text-base font-serif italic text-[#1E1E1E] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#AC6135]" />
            Chair Availability
          </h2>
          {isAvailabilityLoading ? (
            <div className="flex items-center gap-2 text-xs text-neutral-500 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#AC6135]" />
              Checking availability...
            </div>
          ) : (
            renderAvailabilityContent(availabilityData)
          )}
        </div>
      </div>

      {/* ── Delete Modal ── */}
      <ChairDeleteModal
        chair={deletingChair}
        onClose={() => setDeletingChair(null)}
        onDeleted={() => router.push("/workspaces")}
      />
    </div>
  );
}
