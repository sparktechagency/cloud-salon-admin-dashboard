"use client";

import BarChart from "@/components/overview/BarChart";
import CardStates from "@/components/overview/CardStates";
import { useOverviewQuery } from "@/features/analytics/analyticsApi";
import { useGetAllCategoriesQuery } from "@/features/category/categoryApi";
import { useGetAllChairsQuery } from "@/features/chair/chairApi";
import { useGetAllServicesQuery } from "@/features/services/servicesApi";
import { useGetAllSupportQuery } from "@/features/support/supportApi";
import { useGetAllTransactionQuery } from "@/features/transaction/transactionApi";
import { useGetAllWorkSpaceQuery } from "@/features/workspace/workspaceApi";
import {
  Armchair,
  Briefcase,
  CalendarCheck,
  FileText,
  FolderTree,
  Headset,
  Scissors,
  Star,
  Store,
  UserCheck,
  Users,
} from "lucide-react";

interface PaginatedResponse {
  pagination?: { total?: number };
  data?: unknown[];
}

const getTotalCount = (res?: PaginatedResponse) =>
  res?.pagination?.total ?? (Array.isArray(res?.data) ? res.data.length : 0);

export default function DashboardPage() {
  const { data: overviewResponse, isLoading: isOverviewLoading } = useOverviewQuery({});
  const { data: chairsResponse, isLoading: isChairsLoading } = useGetAllChairsQuery({ page: 1, limit: 1 });
  const { data: servicesResponse, isLoading: isServicesLoading } = useGetAllServicesQuery({ page: 1, limit: 1 });
  const { data: workspaceResponse, isLoading: isWorkspaceLoading } = useGetAllWorkSpaceQuery({ page: 1, limit: 1 });
  const { data: categoriesResponse, isLoading: isCategoriesLoading } = useGetAllCategoriesQuery({ page: 1, limit: 1 });
  const { data: transactionsResponse, isLoading: isTransactionsLoading } = useGetAllTransactionQuery({ page: 1, limit: 1 });
  const { data: supportResponse, isLoading: isSupportLoading } = useGetAllSupportQuery({ page: 1, limit: 1 });

  const overview = overviewResponse?.data;

  const statCards = [
    {
      title: "Total Customers",
      number: overview?.totalCustomers ?? 0,
      isLoading: isOverviewLoading,
      href: "/customers",
      icon: <Users className="w-4 h-4" />,
    },
    {
      title: "Professionals",
      number: overview?.totalProfessionals ?? 0,
      isLoading: isOverviewLoading,
      href: "/professionals",
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      title: "Total Salons",
      number: overview?.totalSalons ?? 0,
      isLoading: isOverviewLoading,
      href: "/salons",
      icon: <Store className="w-4 h-4" />,
    },
    {
      title: "Total Bookings",
      number: overview?.totalAppointments ?? 0,
      isLoading: isOverviewLoading,
      href: "/services?tab=services-booking",
      icon: <CalendarCheck className="w-4 h-4" />,
    },
    {
      title: "Total Reviews",
      number: overview?.totalReviews ?? 0,
      isLoading: isOverviewLoading,
      href: "/salons",
      icon: <Star className="w-4 h-4" />,
    },
    {
      title: "Total Services",
      number: getTotalCount(servicesResponse),
      isLoading: isServicesLoading,
      href: "/services",
      icon: <Scissors className="w-4 h-4" />,
    },
    {
      title: "Workspaces",
      number: getTotalCount(chairsResponse),
      isLoading: isChairsLoading,
      href: "/workspaces",
      icon: <Armchair className="w-4 h-4" />,
    },
    {
      title: "Workspace Bookings",
      number: getTotalCount(workspaceResponse),
      isLoading: isWorkspaceLoading,
      href: "/workspace",
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      title: "Categories",
      number: getTotalCount(categoriesResponse),
      isLoading: isCategoriesLoading,
      href: "/categories",
      icon: <FolderTree className="w-4 h-4" />,
    },
    {
      title: "Transactions",
      number: getTotalCount(transactionsResponse),
      isLoading: isTransactionsLoading,
      href: "/transaction",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      title: "Support Tickets",
      number: getTotalCount(supportResponse),
      isLoading: isSupportLoading,
      href: "/support",
      icon: <Headset className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Page Header Title ── */}
      <div>
        <p className="text-xs sm:text-sm text-[#706E6B] font-normal">
          Performance metrics and platform health for the last 30 days.
        </p>
        <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-normal tracking-tight mt-1">
          Marketplace Overview
        </h1>
      </div>

      {/* ── Stat & Quick Access Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        {statCards.map((card) => (
          <CardStates
            key={card.title}
            title={card.title}
            number={card.number}
            isLoading={card.isLoading}
            href={card.href}
            icon={card.icon}
          />
        ))}
      </div>

      {/* ── Row 2: User Growth Chart ── */}
      <div>
        <BarChart />
      </div>
    </div>
  );
}
