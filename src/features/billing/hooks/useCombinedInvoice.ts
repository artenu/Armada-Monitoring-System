import { useMemo, useState } from "react";
import type { OrderItem } from "@/types";
import type { CombinableOrder } from "@/types/finance/financeTypes";
import { useCombinableOrdersQuery } from "@/features/billing/hooks/useBillingQueries";

export type InvoiceMode = "single" | "combined";

/**
 * Invoice gabungan RKBM (keputusan Finance 17 Des 2026): beberapa order RKBM dengan customer,
 * Mother Vessel, dan jenis RKBM sama ditagih dalam satu invoice. Daftar kandidat & nilai jasa
 * per order dihitung server (GET /billing/orders/:id/combinable); di sini hanya pilihan Finance
 * dan ringkasan total untuk ditampilkan. PPN final tetap dihitung server.
 */
export const useCombinedInvoice = (
  order: OrderItem,
  { isRkbm, hasActiveInvoice }: { isRkbm: boolean; hasActiveInvoice: boolean },
) => {
  const query = useCombinableOrdersQuery(
    order.id,
    isRkbm && !hasActiveInvoice && order.status === "Siap Ditagihkan",
  );
  const eligible = Boolean(query.data?.eligible);
  const [modeChoice, setMode] = useState<InvoiceMode>("single");
  const mode: InvoiceMode = eligible ? modeChoice : "single";
  const isCombined = mode === "combined";

  // Default: semua order yang bisa ditagih ikut; Finance membuang centang yang tidak diinginkan
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(new Set());
  const rows = useMemo(() => query.data?.orders ?? [], [query.data]);

  const isSelf = (row: CombinableOrder) => row.orderNo === order.id;
  const isSelectable = (row: CombinableOrder) => !isSelf(row) && row.priced;
  const isSelected = (row: CombinableOrder) =>
    isSelf(row) || (row.priced && !deselected.has(row.orderNo));

  const toggle = (orderNo: string) => {
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(orderNo)) {
        next.delete(orderNo);
      } else {
        next.add(orderNo);
      }
      return next;
    });
  };

  const selectedRows = useMemo(
    () =>
      rows.filter(
        (row) =>
          row.orderNo === order.id ||
          (row.priced && !deselected.has(row.orderNo)),
      ),
    [rows, deselected, order.id],
  );

  // PNBP yang sudah ditagih di invoice lain tidak boleh ditagih ulang (server menolak 409)
  const pnbpBilledRows = selectedRows.filter(
    (row) => row.pnbpBilledIn && row.pnbpAmount > 0,
  );
  const hasBilledPnbp = pnbpBilledRows.length > 0;
  const hasPnbp = selectedRows.some((row) => row.pnbpAmount > 0);
  const [includePnbpChoice, setIncludePnbpChoice] = useState(true);
  const includePnbp = hasBilledPnbp ? false : includePnbpChoice;

  const subtotalJasa = selectedRows.reduce((sum, row) => sum + row.jasaAmount, 0);
  const ppn = Math.floor(subtotalJasa * 0.11);
  const totalPnbp = includePnbp
    ? selectedRows.reduce((sum, row) => sum + row.pnbpAmount, 0)
    : 0;
  const grandTotal = subtotalJasa + ppn + totalPnbp;
  const selfRow = rows.find(isSelf);
  const unpricedSelf = Boolean(selfRow && !selfRow.priced);

  return {
    eligible,
    isLoading: query.isLoading,
    reason: query.data?.reason,
    mode,
    setMode,
    isCombined,
    rows,
    selfRow,
    unpricedSelf,
    otherCount: Math.max(rows.filter((r) => !isSelf(r)).length, 0),
    isSelf,
    isSelectable,
    isSelected,
    toggle,
    selectedRows,
    selectedOrderNos: selectedRows.map((row) => row.orderNo),
    hasPnbp,
    hasBilledPnbp,
    pnbpBilledRows,
    includePnbp,
    setIncludePnbp: (checked: boolean) => {
      if (!hasBilledPnbp) {
        setIncludePnbpChoice(checked);
      }
    },
    subtotalJasa,
    ppn,
    totalPnbp,
    grandTotal,
  };
};

export type CombinedInvoiceState = ReturnType<typeof useCombinedInvoice>;
