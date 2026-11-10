"use client";

import CardStates from "@/components/overview/CardStates";
import { SupportTicket } from "./SupportDetailModal";

interface SupportStatsProps {
  tickets?: SupportTicket[];
  totalTickets?: number;
  isLoading?: boolean;
}

export default function SupportStats({
  tickets = [],
  totalTickets,
  isLoading = false,
}: SupportStatsProps) {
  const total = totalTickets ?? tickets.length;

  const openCount = tickets.filter(
    (t) => (t.status || "open").toLowerCase() === "open"
  ).length;

  const inProgressCount = tickets.filter(
    (t) => (t.status || "").toLowerCase() === "in_progress"
  ).length;

  const resolvedCount = tickets.filter(
    (t) =>
      (t.status || "").toLowerCase() === "resolved" ||
      (t.status || "").toLowerCase() === "closed"
  ).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
      <CardStates
        number={total}
        title="Total Support Tickets"
        isLoading={isLoading}
      />
      <CardStates
        number={openCount}
        title="Open Tickets"
        isLoading={isLoading}
      />
      <CardStates
        number={inProgressCount}
        title="In Progress"
        isLoading={isLoading}
      />
      <CardStates
        number={resolvedCount}
        title="Resolved / Closed"
        isLoading={isLoading}
      />
    </div>
  );
}

