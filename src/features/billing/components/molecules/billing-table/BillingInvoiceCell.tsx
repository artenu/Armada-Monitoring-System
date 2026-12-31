import { Badge, TD } from "@/components/ui";
import { UploadedInvoiceLink } from "@/features/billing/components/atoms/UploadedInvoiceLink";
import { INVOICE_STATUS_VARIANTS } from "@/features/billing/constants/billing-constants";
import { formatRupiah } from "@/utils/formatters";
import type {
  CombinedInvoiceGroup,
  OrderInvoiceSummary,
  OrderItem,
} from "@/types";

const combinedTitle = (invoice: OrderInvoiceSummary) => {
  const orders = `Invoice gabungan: ${invoice.orderNos?.join(", ")}`;
  return invoice.grandTotal
    ? `${orders} • total invoice ${formatRupiah(invoice.grandTotal)}`
    : orders;
};

/** Satu invoice: nomor berwarna sesuai status, penerima (jika lebih dari satu), tanda gabungan */
const InvoiceEntry = ({
  invoice,
  showBillTo,
  hideCombinedTag,
}: {
  invoice: OrderInvoiceSummary;
  showBillTo: boolean;
  /** Baris ini sudah ditandai sebagai invoice gabungan di kolom Order */
  hideCombinedTag: boolean;
}) => {
  const isCancelled = invoice.status === "Batal";
  const isCombined =
    !hideCombinedTag &&
    invoice.combined &&
    (invoice.orderNos?.length ?? 0) > 1;

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-1 flex-wrap">
        <Badge variant={INVOICE_STATUS_VARIANTS[invoice.status]}>
          <span className={isCancelled ? "line-through" : ""}>
            {invoice.invoiceNo}
          </span>
        </Badge>
        {showBillTo && (
          <span className="text-[10px] text-slate-500 font-sans">
            ({invoice.billTo})
          </span>
        )}
      </div>
      {isCombined && (
        <span
          className="inline-block px-1.5 py-px rounded-full bg-blue-50 border border-blue-200 text-[9.5px] font-bold text-blue-700 font-sans"
          title={combinedTitle(invoice)}>
          Gabungan · {invoice.orderNos?.length} order
        </span>
      )}
    </div>
  );
};

/**
 * Daftar invoice order (terbaru di atas), jatuh tempo, dan berkas yang diunggah.
 * Order lama tanpa daftar invoice hanya punya `invoiceNo`.
 */
export const BillingInvoiceCell = ({
  order,
  group,
}: {
  order: OrderItem;
  group?: CombinedInvoiceGroup;
}) => {
  const invoices = order.invoices ?? [];

  if (invoices.length === 0 && !order.invoiceNo) {
    return (
      <TD className="font-mono">
        <span className="text-slate-400 italic text-[11px]">Belum Terbit</span>
      </TD>
    );
  }

  return (
    <TD className="font-mono">
      <div className="space-y-1">
        {invoices.length > 0 ? (
          [...invoices]
            .reverse()
            .map((invoice) => (
              <InvoiceEntry
                key={invoice.id}
                invoice={invoice}
                showBillTo={invoices.length > 1}
                hideCombinedTag={invoice.id === group?.invoice.id}
              />
            ))
        ) : (
          <Badge variant="info">{order.invoiceNo}</Badge>
        )}
        {order.dueDate && (
          <span className="text-[10px] text-slate-400 block mt-0.5">
            JT: {order.dueDate}
          </span>
        )}
        <UploadedInvoiceLink
          url={order.invoiceDocUrl}
          name={order.invoiceDocName}
        />
      </div>
    </TD>
  );
};
