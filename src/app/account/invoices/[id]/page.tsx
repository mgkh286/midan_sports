import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getInvoiceForUser } from "@/server/repositories/invoice-repository";
import { formatPrice, formatSessionDate } from "@/lib/format";
import { siteConfigDefaults } from "@/config/site";
import { LogoMark } from "@/components/ui/logo-mark";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "الفاتورة" };

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const invoice = await getInvoiceForUser(params.id, user.id);
  if (!invoice) notFound();

  return (
    <div className="min-h-screen bg-surface-muted py-10 print:bg-white print:py-0">
      <div className="container-page max-w-2xl">
        <div className="mb-4 flex justify-end print:hidden">
          <PrintButton />
        </div>

        <div className="rounded-xl border border-border bg-surface p-8 print:border-0 print:shadow-none">
          <div className="flex items-start justify-between border-b border-border pb-6">
            <div className="flex items-center gap-2">
              <LogoMark className="h-8 w-8" />
              <span className="font-arabic text-lg font-bold text-navy-900">{siteConfigDefaults.platformNameAr}</span>
            </div>
            <div className="text-end text-sm">
              <p className="font-bold text-charcoal-900">فاتورة #{invoice.invoiceNumber}</p>
              <p className="text-charcoal-700/60">{formatSessionDate(invoice.issuedAt)}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-charcoal-700/60">العميل</p>
              <p className="font-semibold text-charcoal-900">
                {invoice.user.firstName} {invoice.user.lastName}
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal-700/60">رقم الحجز</p>
              <p className="font-semibold text-charcoal-900">{invoice.booking.bookingNumber}</p>
            </div>
          </div>

          <table className="mt-8 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-start text-xs text-charcoal-700/60">
                <th className="pb-2 text-start font-normal">الوصف</th>
                <th className="pb-2 text-center font-normal">الكمية</th>
                <th className="pb-2 text-center font-normal">سعر الوحدة</th>
                <th className="pb-2 text-end font-normal">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-border/60">
                  <td className="py-3">{item.description}</td>
                  <td className="py-3 text-center tabular-nums">{item.quantity}</td>
                  <td className="py-3 text-center font-mono">{formatPrice(item.unitPrice.toString(), false)}</td>
                  <td className="py-3 text-end font-mono">{formatPrice(item.total.toString(), false)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex flex-col items-end gap-1.5 text-sm">
            <Row label="المجموع الفرعي" value={formatPrice(invoice.subtotal.toString(), false)} />
            {Number(invoice.discount) > 0 && <Row label="الخصم" value={`- ${formatPrice(invoice.discount.toString(), false)}`} />}
            {invoice.taxLabel && Number(invoice.taxAmount) > 0 && (
              <Row label={invoice.taxLabel} value={formatPrice(invoice.taxAmount.toString(), false)} />
            )}
            <div className="mt-2 flex w-56 items-center justify-between border-t border-border pt-2 text-base font-bold text-navy-900">
              <span>الإجمالي</span>
              <span className="font-mono">{formatPrice(invoice.total.toString(), false)}</span>
            </div>
          </div>

          <p className="mt-8 border-t border-border pt-4 text-center text-xs text-charcoal-700/50">
            {siteConfigDefaults.platformNameAr} — دولة قطر · فاتورة إلكترونية صادرة آلياً
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-56 items-center justify-between text-charcoal-700/80">
      <span>{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
