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
  BILLING_SORTERS,
} from "@/features/billing/utils/billing-table-utils";
import { BILLING_COLUMNS } from "@/features/billing/constants/billing-constants";
import { useTableControls } from "@/hooks/useTableControls";
import type { BillingTableProps } from "@/types";

/**
 * Tabel Job Finance: satu baris per order, atau satu baris per invoice gabungan.
 * Klik baris = riwayat order / detail invoice gabungan; kolom Aksi menempel di kanan.
 */
export const BillingTable = ({ rows, ...handlers }: BillingTableProps) => {
  const table = useTableControls(rows, { sorters: BILLING_SORTERS });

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
          {rows.length === 0 ? (
            <EmptyState
              message="Tidak ada data tagihan yang sesuai filter."
              icon={Receipt}
              colSpan={BILLING_COLUMN_COUNT}
            />
          ) : (
            table.pageRows.map((row, index) => (
              <BillingTableRow
                key={row.key}
                row={row}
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
