import { Receipt } from "lucide-react";
import {
  ActionTH,
  EmptyState,
  RowNumberTH,
  SortableTH,
  Table,
  TableCard,
  TablePagination,
  TBody,
  THead,
} from "@/components/ui";
import { BillingTableRow } from "@/features/billing/components/molecules/billing-table/BillingTableRow";
import {
  BILLING_COLUMN_COUNT,
  BILLING_COLUMNS,
  BILLING_SORTERS,
} from "@/features/billing/utils/billing-table-utils";
import { useTableControls } from "@/hooks/useTableControls";
import type { BillingTableProps } from "@/types";

/** Tabel Job Finance: klik baris = riwayat order, kolom Aksi menempel di kanan */
export const BillingTable = ({ orders, ...handlers }: BillingTableProps) => {
  const table = useTableControls(orders, { sorters: BILLING_SORTERS });

  return (
    <TableCard
      footer={<TablePagination controls={table} itemLabel="tagihan" />}>
      <Table>
        <THead>
          <tr>
            <RowNumberTH />
            {BILLING_COLUMNS.map((column) => (
              <SortableTH key={column.key} sortKey={column.key} controls={table}>
                {column.label}
              </SortableTH>
            ))}
            <ActionTH>Aksi Tagihan</ActionTH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada data tagihan yang sesuai filter."
              icon={Receipt}
              colSpan={BILLING_COLUMN_COUNT}
            />
          ) : (
            table.pageRows.map((order, index) => (
              <BillingTableRow
                key={order.id}
                order={order}
                rowNumber={table.startIndex + index + 1}
                handlers={handlers}
              />
            ))
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
