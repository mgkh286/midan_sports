import type { BookingStatus } from "@prisma/client";

export const bookingStatusLabels: Record<BookingStatus, string> = {
  pending_payment: "بانتظار الدفع",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
  refunded: "مسترد",
  waiting_list: "قائمة الانتظار",
};

export const bookingStatusTone: Record<BookingStatus, "lime" | "navy" | "warning" | "error" | "success" | "info"> = {
  pending_payment: "warning",
  confirmed: "success",
  completed: "navy",
  cancelled: "error",
  refunded: "info",
  waiting_list: "warning",
};
