import { Ban, Check, CheckCircle2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";
import { INVOICE_STATUS_VARIANTS } from "@/features/billing/constants/billing-constants";
import { InvoicePaymentPanel } from "./InvoicePaymentPanel";
import { InvoiceCancelPanel } from "./InvoiceCancelPanel";
import type { InvoiceDetail } from "@/types/finance/financeTypes";

export type InvoicePanel = "pay" | "cancel";

export interface InvoiceActionHandlers {
  onMarkReceived: (invoiceId: string) => Promise<void>;
  onMarkPaid: (
    invoiceId: string,
    paymentDate: string,
    paymentNotes?: string,
  ) => Promise<void>;
  onCancelInvoice: (invoiceId: string, reason: string) => Promise<void>;
}

/** No. order di invoice gabungan (kosong untuk invoice biasa) */
const combinedOrderNos = (invoice: InvoiceDetail) =>
  invoice.combined && invoice.orders
    ? invoice.orders.map((o) => o.orderNo)
    : [];

/** "Jasa Rp … • PPN Rp … • PNBP Rp …" (PPh 23 hanya di invoice lama) */
const amountBreakdown = (invoice: InvoiceDetail) =>
  [
    `Jasa ${formatRupiah(invoice.subtotal)}`,
    `PPN ${formatRupiah(invoice.ppnAmount)}`,
    invoice.includePph23 && `PPh23 -${formatRupiah(invoice.pph23Amount)}`,
    invoice.pnbpAmount > 0 && `PNBP ${formatRupiah(invoice.pnbpAmount)}`,
  ]
    .filter(Boolean)
    .join(" • ");

/** Satu invoice terbit: ringkasan, tombol aksi, dan form lunas/batal yang sedang dibuka */
export const OrderInvoiceItem = ({
  invoice,
  isBusy,
  openPanel,
  onTogglePanel,
  onClosePanel,
  handlers,
}: {
  invoice: InvoiceDetail;
  isBusy: boolean;
  openPanel: InvoicePanel | null;
  onTogglePanel: (panel: InvoicePanel) => void;
  onClosePanel: () => void;
  handlers: InvoiceActionHandlers;
}) => {
  const isCancelled = invoice.status === "Batal";
  const isOpen = !isCancelled && invoice.status !== "Lunas";
  const orderNos = combinedOrderNos(invoice);
  const isCombined = orderNos.length > 1;
  const combinedNote = isCombined
    ? `Berlaku untuk ${orderNos.length} order di invoice gabungan ini: ${orderNos.join(", ")}.`
    : null;

  return (
    <div
      className={cn(
        "p-3 rounded-lg border border-slate-200 text-xs space-y-2",
        isCancelled ? "bg-slate-100/80 opacity-75" : "bg-white",
      )}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "font-mono font-bold text-slate-900",
                isCancelled && "line-through",
              )}>
              {invoice.invoiceNo}
            </span>
            <Badge variant={INVOICE_STATUS_VARIANTS[invoice.status]} size="sm">
              {invoice.status}
            </Badge>
            {isCombined && (
              <Badge variant="info" size="sm">
                Gabungan · {orderNos.length} order
              </Badge>
            )}
          </div>
          {isCombined && (
            <div className="text-[10.5px] text-slate-500 font-mono">
              {orderNos.join(", ")}
            </div>
          )}
          <div className="text-[11px] text-slate-600">
            Bill To: <strong className="text-slate-800">{invoice.billTo}</strong>
            {invoice.invoiceDate && (
              <span className="ml-2 text-slate-400 font-mono">
                Tgl: {invoice.invoiceDate}
              </span>
            )}
          </div>
        </div>

        <div className="text-right font-mono">
          <div className="font-bold text-slate-900">
            {formatRupiah(invoice.grandTotal)}
          </div>
          <div className="text-[10px] text-slate-500">
            {amountBreakdown(invoice)}
          </div>
        </div>
      </div>

      {isCancelled && invoice.cancelReason && (
        <div className="text-[11px] text-red-600 italic">
          Alasan batal: {invoice.cancelReason}
        </div>
      )}

      {isOpen && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          {invoice.status === "Terkirim" && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              leftIcon={Check}
              isLoading={isBusy}
              onClick={() => void handlers.onMarkReceived(invoice.id)}>
              Tandai Diterima
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="success"
            leftIcon={CheckCircle2}
            disabled={isBusy}
            onClick={() => onTogglePanel("pay")}>
            Tandai Lunas
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={Ban}
            disabled={isBusy}
            className="text-red-600 border-red-200 hover:bg-red-50 ml-auto"
            onClick={() => onTogglePanel("cancel")}>
            Batalkan
          </Button>
        </div>
      )}

      {openPanel === "pay" && (
        <InvoicePaymentPanel
          isBusy={isBusy}
          combinedNote={combinedNote}
          onSubmit={(date, notes) => handlers.onMarkPaid(invoice.id, date, notes)}
          onClose={onClosePanel}
        />
      )}
      {openPanel === "cancel" && (
        <InvoiceCancelPanel
          isBusy={isBusy}
          combinedNote={combinedNote}
          onSubmit={(reason) => handlers.onCancelInvoice(invoice.id, reason)}
          onClose={onClosePanel}
        />
      )}
    </div>
  );
};
