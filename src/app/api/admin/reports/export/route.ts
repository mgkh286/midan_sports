import { NextResponse } from "next/server";
import { requireRole } from "@/lib/session";
import { getFinancialReport } from "@/server/repositories/reports-repository";

export async function GET(request: Request) {
  await requireRole("super_admin", "admin", "finance");

  const { searchParams } = new URL(request.url);
  const report = await getFinancialReport({
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    sportId: searchParams.get("sportId") ?? undefined,
  });

  const header = "booking_number,date,activity,sport,amount_qar\n";
  const rows = report.bookings
    .map((b) => [b.bookingNumber, b.createdAt.toISOString().slice(0, 10), b.activity.titleEn, b.activity.sport.nameEn, b.totalAmount.toString()].join(","))
    .join("\n");

  return new NextResponse(header + rows, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="midan-financial-report.csv"`,
    },
  });
}
