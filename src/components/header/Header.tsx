"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useGetMyProfileQuery } from "@/features/profile/profileApi";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

interface ProfileData {
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  image?: string;
  role?: string;
}

const formatRole = (role?: string) => {
  if (!role) return "Admin";
  return role
    .replace(/[_-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const getInitials = (profile?: ProfileData, fullName?: string) => {
  const first = profile?.firstName?.trim();
  const last = profile?.lastName?.trim();
  if (first && last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  }
  const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return parts[0]?.charAt(0).toUpperCase() || "A";
};

export default function MyNavbar() {
  const router = useRouter();
  const { data: profileResponse, isLoading } = useGetMyProfileQuery({});

  const profile: ProfileData | undefined = profileResponse?.data;
  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim() ||
    profile?.name ||
    profile?.email ||
    "Admin";
  const roleLabel = formatRole(profile?.role);
  const initials = getInitials(profile, fullName);

  return (
    <header className="flex h-16 items-center justify-between gap-4 bg-[#E6E6E6] px-6 w-full shrink-0 border-b border-neutral-300/40 select-none">
      {/* ── Left Side: Sidebar Toggle ── */}
      <div className="flex items-center">
        <SidebarTrigger className="h-9 w-9 text-neutral-700 hover:bg-black/5" />
      </div>

      {/* ── Right Side: Notifications & User Profile ── */}
      <div className="flex items-center gap-4 sm:gap-5">
        {/* Notification Bell Icon */}
        <button
          type="button"
          onClick={() => router.push("/notifications")}
          className="relative p-2 rounded-xl text-neutral-700 hover:bg-black/5 transition-all cursor-pointer flex items-center justify-center"
          title="Notifications"
        >
          <Bell className="w-5 h-5 text-[#1E1E1E]" />
          {/* Notification Unread Pulse Dot */}
          <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#AC6135] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#AC6135]" />
          </span>
        </button>

        {/* User Profile */}
        <div
          onClick={() => router.push("/settings")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          {isLoading && !profile ? (
            <>
              <div className="h-11 w-11 rounded-xl bg-neutral-300/80 animate-pulse shrink-0" />
              <div className="flex flex-col gap-1.5">
                <div className="h-4 w-24 rounded bg-neutral-300/80 animate-pulse" />
                <div className="h-3 w-14 rounded bg-neutral-300/70 animate-pulse" />
              </div>
            </>
          ) : (
            <>
              <Avatar className="h-11 w-11 rounded-xl shrink-0 overflow-hidden border border-neutral-300/50 shadow-sm">
                <AvatarImage
                  src={profile?.image || undefined}
                  alt={fullName}
                  className="object-cover h-full w-full"
                />
                <AvatarFallback className="rounded-xl bg-[#B07D2B] text-white font-medium text-sm">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-left">
                <span className="text-[15px] font-medium text-[#1E1E1E] leading-tight group-hover:text-[#B07D2B] transition-colors">
                  {fullName}
                </span>
                <span className="text-[13px] text-[#71717A] leading-tight mt-0.5 font-normal">
                  {roleLabel}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

