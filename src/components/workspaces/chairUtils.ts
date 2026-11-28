export interface ChairSalon {
  _id?: string;
  name?: string;
  logo?: string;
  email?: string;
  phone?: string;
  businessType?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

export interface ChairBookedBy {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  image?: string;
  phone?: {
    countryCode?: string;
    number?: string;
  };
}

export interface ApiChair {
  _id: string;
  uid?: string;
  name: string;
  description?: string;
  photo?: string;
  location?: string;
  pricePerDayInUSD?: number;
  isHealthy?: boolean;
  status?: string;
  salon?: ChairSalon | string | null;
  bookedBy?: ChairBookedBy | string | null;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export function formatChairDate(dateString?: string) {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

export function formatChairDateTime(dateString?: string) {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "N/A";
  }
}

export function getChairSalon(salon?: ChairSalon | string | null): ChairSalon | null {
  if (!salon) return null;
  if (typeof salon === "string") return { _id: salon, name: `Salon (${salon.slice(-6)})` };
  return salon;
}

export function getChairBookedBy(bookedBy?: ChairBookedBy | string | null): ChairBookedBy | null {
  if (!bookedBy) return null;
  if (typeof bookedBy === "string") return { _id: bookedBy, firstName: `User (${bookedBy.slice(-6)})` };
  return bookedBy;
}

export function getChairStatusBadgeClass(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "available" || s === "active") {
    return "bg-[#DDF0E4] text-[#2C7446]";
  }
  if (s === "booked" || s === "pending") {
    return "bg-[#FEF3C7] text-[#D97706]";
  }
  return "bg-[#FCE6E4] text-[#D9383A]";
}
