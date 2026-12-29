import type { KeyboardEvent, MouseEvent } from "react";
import { RowNumberTD, TR } from "@/components/ui";
import {
  BillingArmadaCell,
  BillingCustomerCell,
  BillingOrderCell,
  BillingTonnageCell,
  BillingTotalCell,
} from "./BillingInfoCells";
import { BillingInvoiceCell } from "./BillingInvoiceCell";
import { BillingStatusCell } from "./BillingStatusCell";
import { BillingRowActions } from "./BillingRowActions";
import { isInteractiveTarget } from "@/features/billing/utils/billing-table-utils";
import type { BillingRowHandlers, OrderItem } from "@/types";

const ROW_CLASS =
  "cursor-pointer hover:bg-red-50/50 hover:shadow-[inset_3px_0_0_0_#dc2626] focus-visible:outline-none focus-visible:bg-red-50/50 focus-visible:shadow-[inset_3px_0_0_0_#dc2626]";

/** Satu baris tagihan. Klik atau Enter/Spasi pada baris membuka riwayat order. */
export const BillingTableRow = ({
  order,
  rowNumber,
  handlers,
}: {
  order: OrderItem;
  rowNumber: number;
  handlers: BillingRowHandlers;
}) => {
  const openHistory = () => handlers.onViewHistory(order);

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
      aria-label={`Lihat riwayat order ${order.id}`}
      title="Klik untuk melihat riwayat order"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={ROW_CLASS}>
      <RowNumberTD value={rowNumber} />
      <BillingOrderCell order={order} />
      <BillingCustomerCell order={order} />
      <BillingArmadaCell order={order} />
      <BillingTonnageCell order={order} />
      <BillingInvoiceCell order={order} />
      <BillingTotalCell order={order} />
      <BillingStatusCell order={order} />
      <BillingRowActions order={order} handlers={handlers} />
    </TR>
  );
};
