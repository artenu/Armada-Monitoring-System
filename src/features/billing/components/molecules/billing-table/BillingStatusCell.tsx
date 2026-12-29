import { Clock } from "lucide-react";
import { TD } from "@/components/ui";
import { BillingStatusBadge } from "@/features/billing/components/atoms/BillingStatusBadge";
import { RevisionNote } from "@/components/shared/RevisionNotice";
import type { OrderItem } from "@/types";

/** Tanggal upload, diterima, dan lunas, serta catatan pembayaran */
const InvoiceTimeline = ({ order }: { order: OrderItem }) => {
  const uploadedAt = order.sentDate || order.invoiceDate;

  return (
    <div className="text-[10px] text-slate-500 space-y-0.5 leading-tight pt-0.5">
      {uploadedAt && (
        <div className="flex items-center gap-1 font-mono">
          <Clock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
          <span>Upload: {uploadedAt}</span>
        </div>
      )}
      {order.receivedDate && (
        <div className="font-mono text-purple-700">
          • Diterima: {order.receivedDate}
        </div>
      )}
      {order.paymentDate && (
        <div className="font-mono font-bold text-emerald-700">
          • Dibayar/Lunas: {order.paymentDate}
        </div>
      )}
      {order.paymentNotes && (
        <div
          className="text-slate-500 italic truncate max-w-[190px]"
          title={order.paymentNotes}>
          {order.paymentNotes}
        </div>
      )}
    </div>
  );
};

export const BillingStatusCell = ({ order }: { order: OrderItem }) => {
  const hasInvoice = Boolean(order.invoiceNo);

  return (
    <TD>
      <div className="space-y-1">
        <BillingStatusBadge status={order.status} hasInvoice={hasInvoice} />
        <RevisionNote order={order} />
        {hasInvoice && <InvoiceTimeline order={order} />}
      </div>
    </TD>
  );
};
