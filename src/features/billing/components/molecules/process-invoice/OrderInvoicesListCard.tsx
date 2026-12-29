import { useState } from "react";
import { Loader2, Receipt } from "lucide-react";
import {
  OrderInvoiceItem,
  type InvoiceActionHandlers,
  type InvoicePanel,
} from "./invoice-list/OrderInvoiceItem";
import type { InvoiceDetail } from "@/types/finance/financeTypes";

interface OrderInvoicesListCardProps extends InvoiceActionHandlers {
  invoices: InvoiceDetail[];
  isLoading: boolean;
  /** Invoice yang sedang diproses server (tombolnya menampilkan loading) */
  actionInvoiceId: string | null;
}

/** Daftar invoice yang pernah terbit untuk order ini. Hanya satu form lunas/batal terbuka sekaligus. */
export const OrderInvoicesListCard = ({
  invoices,
  isLoading,
  actionInvoiceId,
  ...handlers
}: OrderInvoicesListCardProps) => {
  const [open, setOpen] = useState<{ id: string; panel: InvoicePanel } | null>(
    null,
  );

  if (isLoading) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
        <span>Memuat daftar invoice order ini...</span>
      </div>
    );
  }

  if (invoices.length === 0) {
    return null;
  }

  const togglePanel = (id: string, panel: InvoicePanel) =>
    setOpen((current) =>
      current?.id === id && current.panel === panel ? null : { id, panel },
    );

  return (
    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Receipt className="w-3.5 h-3.5 text-slate-600" />
          Daftar Invoice Terbit ({invoices.length})
        </span>
        <span className="text-[10.5px] text-slate-500">
          Nominal dihitung server (PPN dibulatkan ke bawah)
        </span>
      </div>

      <div className="space-y-2">
        {invoices.map((invoice) => (
          <OrderInvoiceItem
            key={invoice.id}
            invoice={invoice}
            isBusy={actionInvoiceId === invoice.id}
            openPanel={open?.id === invoice.id ? open.panel : null}
            onTogglePanel={(panel) => togglePanel(invoice.id, panel)}
            onClosePanel={() => setOpen(null)}
            handlers={handlers}
          />
        ))}
      </div>
    </div>
  );
};
