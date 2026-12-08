import { siteConfigDefaults } from "@/config/site";

export function formatPrice(amount: number | string, isFree: boolean) {
  if (isFree) return "مجاني";
  const value = typeof amount === "string" ? Number(amount) : amount;
  return `${value.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${siteConfigDefaults.currencySymbolAr}`;
}

export function formatSessionDate(date: Date) {
  return new Intl.DateTimeFormat("ar-QA", {
    timeZone: siteConfigDefaults.timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatSessionTime(date: Date) {
  return new Intl.DateTimeFormat("ar-QA", {
    timeZone: siteConfigDefaults.timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function seatsLeft(capacity: number, bookedSeats: number) {
  return Math.max(0, capacity - bookedSeats);
}

export function isNearlyFull(capacity: number, bookedSeats: number) {
  const left = seatsLeft(capacity, bookedSeats);
  return left > 0 && left <= Math.max(2, Math.ceil(capacity * 0.15));
}
