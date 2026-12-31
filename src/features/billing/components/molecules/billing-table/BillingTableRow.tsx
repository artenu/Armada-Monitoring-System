import type { KeyboardEvent, MouseEvent } from "react";
import { RowNumberTD, TR } from "@/components/ui";
import {
  BillingArmadaCell,
  BillingCustomerCell,
  BillingOrderCell,
  BillingTonnageCell,
  BillingReimbursementCell,
  BillingTotalCell,
} from "./BillingInfoCells";
import { BillingInvoiceCell } from "./BillingInvoiceCell";
import { BillingStatusCell } from "./BillingStatusCell";
import { BillingRowActions } from "./BillingRowActions";
import { isInteractiveTarget } from "@/features/billing/utils/billing-table-utils";
import type { BillingRow, BillingRowHandlers } from "@/types";

const ROW_CLASS =
  "cursor-pointer hover:bg-red-50/50 hover:shadow-[inset_3px_0_0_0_#dc2626] focus-visible:outline-none focus-visible:bg-red-50/50 focus-visible:shadow-[inset_3px_0_0_0_#dc2626]";

/**
 * Satu baris tagihan. Klik atau Enter/Spasi pada baris membuka riwayat order,
 * atau detail order untuk baris invoice gabungan.
 */
export const BillingTableRow = ({
  row,
  rowNumber,
  handlers,
}: {
  row: BillingRow;
  rowNumber: number;
  handlers: BillingRowHandlers;
}) => {
  const { order, combined } = row;
  const openHistory = () =>
    combined ? handlers.onViewCombined(combined) : handlers.onViewHistory(order);

  // Diterima/Lunas di server berlaku untuk semua order di invoice gabungan,
  // jadi modal pelunasan menampilkan total invoice, bukan bagian order utama.
  const rowHandlers: BillingRowHandlers = combined
    ? {
        ...handlers,
        onSelectForPay: (o) =>
          handlers.onSelectForPay({
            ...o,
            totalInvoice: combined.invoice.grandTotal,
            totalPnbpReimbursement: combined.totalPnbp,
          }),
        onSelectForPrint: (o) => handlers.onSelectForPrint(o, combined),
      }
    : handlers;

  const handleClick = (e: MouseEvent<HTMLTableRowElement>) => {
    if (!isInteractiveTarget(e.target)) {
      openHistory();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTableRowElement>) => {
    const isRowFocused = e.target === e.currentTarget;
    if (isRowFocused && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openHistory();
    }
  };

  return (
    <TR
      tabIndex={0}
      aria-label={
        combined
          ? `Lihat detail invoice gabungan ${combined.invoice.invoiceNo}`
          : `Lihat riwayat order ${order.id}`
      }
      title={
        combined
          ? "Klik untuk melihat order di invoice gabungan ini"
          : "Klik untuk melihat riwayat order"
      }
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={ROW_CLASS}>
      <RowNumberTD value={rowNumber} />
      <BillingOrderCell order={order} group={combined} />
      <BillingCustomerCell order={order} />
      <BillingArmadaCell order={order} group={combined} />
      <BillingTonnageCell order={order} group={combined} />
      <BillingInvoiceCell order={order} group={combined} />
      <BillingReimbursementCell order={order} group={combined} />
      <BillingTotalCell order={order} group={combined} />
      <BillingStatusCell order={order} />
      <BillingRowActions order={order} handlers={rowHandlers} />
    </TR>
  );
};
