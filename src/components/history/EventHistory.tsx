"use client";

import { useGetAppointmentEventsQuery } from "@/features/appointment/appointmentApi";
import { useGetWorkspaceRentalEventsQuery } from "@/features/workspace/workspaceApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { History, Loader2 } from "lucide-react";

interface BookingEvent {
  _id: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  fromPaymentStatus?: string | null;
  toPaymentStatus?: string | null;
  actor?: { firstName?: string; lastName?: string; role?: string } | null;
  reason?: string;
  createdAt?: string;
}

const formatLabel = (value: string) => value.replace(/_/g, " ");

function StatusChange({
  label,
  from,
  to,
}: {
  label: string;
  from?: string | null;
  to?: string | null;
}) {
  if (!to || from === to) return null;
  return (
    <p className="text-xs text-[#1E1E1E]">
      <span className="text-neutral-500">{label}: </span>
      <span className="font-semibold capitalize">
        {from ? `${formatLabel(from)} → ` : ""}
        {formatLabel(to)}
      </span>
    </p>
  );
}

export default function EventHistory({ kind, id }: { kind: "appointment" | "rental"; id: string }) {
  const appointment = useGetAppointmentEventsQuery(id, {
    skip: kind !== "appointment",
    refetchOnMountOrArgChange: true,
  });
  const rental = useGetWorkspaceRentalEventsQuery(id, {
    skip: kind !== "rental",
    refetchOnMountOrArgChange: true,
  });
  const { currentData, isFetching, error } = kind === "appointment" ? appointment : rental;

  const events: BookingEvent[] = [...(currentData?.data || [])].sort(
    (a: BookingEvent, b: BookingEvent) =>
      new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );

  return (
    <div className="bg-white p-4 rounded-xl border border-black/5 space-y-3">
      <p className="text-[11px] text-neutral-500 uppercase font-semibold flex items-center gap-1.5">
        <History className="w-3.5 h-3.5 text-[#B07D2B]" />
        Event History
      </p>

      {isFetching && !currentData ? (
        <p className="flex items-center gap-2 text-xs text-neutral-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#AC6135]" />
          Loading history...
        </p>
      ) : error ? (
        <p className="text-xs text-[#D9383A]">
          {getApiErrorMessage(error, "Could not load the event history.")}
        </p>
      ) : events.length === 0 ? (
        <p className="text-xs text-neutral-500">No events recorded yet.</p>
      ) : (
        <ol className="space-y-3 border-l border-black/10 ml-1.5">
          {events.map((event) => {
            const actorName = [event.actor?.firstName, event.actor?.lastName]
              .filter(Boolean)
              .join(" ");
            return (
              <li key={event._id} className="relative pl-4 space-y-0.5">
                <span className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-[#B07D2B]" />
                <StatusChange label="Status" from={event.fromStatus} to={event.toStatus} />
                <StatusChange
                  label="Payment"
                  from={event.fromPaymentStatus}
                  to={event.toPaymentStatus}
                />
                {event.reason && <p className="text-xs text-neutral-600">{event.reason}</p>}
                <p className="text-[11px] text-neutral-500">
                  {event.actor ? actorName || "User" : "System"}
                  {event.actor?.role ? ` (${formatLabel(event.actor.role)})` : ""}
                  {event.createdAt
                    ? ` · ${new Date(event.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}`
                    : ""}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
