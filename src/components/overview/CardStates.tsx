import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface CardStatesProps {
  number: string | number;
  title: string;
  isLoading?: boolean;
  href?: string;
  icon?: ReactNode;
}

export default function CardStates({
  number,
  title,
  isLoading = false,
  href,
  icon,
}: CardStatesProps) {
  const displayValue =
    typeof number === "number"
      ? number.toLocaleString()
      : (number ?? "0");

  const cardContent = (
    <>
      {(icon || href) && (
        <div className="flex items-center justify-between mb-4">
          {icon ? (
            <div className="w-9 h-9 rounded-lg bg-[#F3F0EA] text-[#AC6135] flex items-center justify-center group-hover:bg-[#AC6135] group-hover:text-white transition-colors">
              {icon}
            </div>
          ) : (
            <span />
          )}
          {href && (
            <ArrowUpRight className="w-4 h-4 text-[#706E6B]/70 group-hover:text-[#AC6135] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          )}
        </div>
      )}

      {isLoading ? (
        <div className="h-9 w-20 bg-black/5 rounded animate-pulse" />
      ) : (
        <h2 className="text-3xl sm:text-4xl font-serif italic text-[#1E1E1E] font-normal leading-none tracking-tight">
          {displayValue}
        </h2>
      )}
      <p className="text-xs sm:text-sm text-[#706E6B] font-normal mt-3 group-hover:text-[#1E1E1E] transition-colors">
        {title}
      </p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group block bg-[#FDFDFD] rounded-xl p-5 sm:p-6 border border-black/5 hover:border-[#AC6135]/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 shadow-sm cursor-pointer"
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div className="bg-[#FDFDFD] rounded-xl p-5 sm:p-6 border border-black/5 transition-all shadow-sm">
      {cardContent}
    </div>
  );
}