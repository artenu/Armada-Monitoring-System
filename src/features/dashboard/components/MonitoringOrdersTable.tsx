import { useState } from "react";
import {
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TD,
  TH,
  EmptyState,
  SortableTH,
  TablePagination,
  RowNumberTH,
  RowNumberTD,
} from "@/components/ui";
import { cn } from "@/utils/cn";
import { useMonitoringTable } from "@/features/dashboard/hooks/useMonitoringTable";
import { serviceTabLabel } from "@/features/dashboard/utils/order-stage";
import type { OrderItem } from "@/types";
import type { MonitoringCellContext } from "@/types/dashboard/dashboardTypes";
import { MONITORING_COLUMNS } from "./monitoring/monitoring-columns";
import { MonitoringToolbar } from "./monitoring/MonitoringToolbar";
import { ServiceTabs } from "./monitoring/ServiceTabs";
import { OrderDetailModal } from "./order-detail/OrderDetailModal";

interface MonitoringOrdersTableProps {
  orders: OrderItem[];
}

/**
 * Tabel Monitoring Pekerjaan Armada (Dashboard v2): tab layanan, filter tahap/tanggal/cari,
 * urutan, pagination, accordion armada & lokasi, dan modal Detail Order saat baris diklik.
 */
export const MonitoringOrdersTable = ({ orders }: MonitoringOrdersTableProps) => {
  const state = useMonitoringTable(orders);
  const { table, serviceTab } = state;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Ambil dari daftar terbaru agar modal ikut Live Sync
  const selectedOrder = selectedId
    ? (orders.find((o) => o.id === selectedId) ?? null)
    : null;

  const columns = MONITORING_COLUMNS[serviceTab];
  const ctx: MonitoringCellContext = {
    now: state.now,
    isExpanded: (key) => state.expanded.has(key),
    onToggle: state.toggleExpanded,
  };
  const tabName = serviceTab === "all" ? "" : serviceTabLabel(serviceTab);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900 text-sm">
            Monitoring Pekerjaan Armada
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {serviceTab === "all"
              ? 'Klik baris untuk melihat timeline & status terakhir. Klik "+N" untuk membuka daftar armada / lokasi lengkap.'
              : `Tab ${tabName}: kolom menyesuaikan data layanan ini. Klik baris untuk melihat detail order.`}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
          Live Sync
        </span>
      </div>

      <ServiceTabs state={state} />
      <MonitoringToolbar state={state} />

      <TableCard
        footer={
          <TablePagination
            controls={table}
            itemLabel={tabName ? `order ${tabName}` : "order"}
          />
        }>
        <Table className="table-fixed min-w-[1180px]">
          <THead>
            <TR>
              <RowNumberTH />
              {columns.map((col) => {
                const className = cn(
                  col.width,
                  col.align === "right" && "text-right",
                );
                return col.sortKey ? (
                  <SortableTH
                    key={col.key}
                    sortKey={col.sortKey}
                    controls={table}
                    className={className}>
                    {col.header}
                  </SortableTH>
                ) : (
                  <TH key={col.key} className={className}>
                    {col.header}
                  </TH>
                );
              })}
            </TR>
          </THead>
          <TBody>
            {table.pageRows.length === 0 ? (
              <EmptyState
                colSpan={columns.length + 1}
                message={
                  orders.length === 0
                    ? "Belum ada order pekerjaan yang terdaftar."
                    : "Tidak ada order yang cocok dengan filter."
                }
              />
            ) : (
              table.pageRows.map((order, index) => (
                <TR
                  key={order.id}
                  tabIndex={0}
                  aria-label={`Lihat detail order ${order.id}`}
                  onClick={() => setSelectedId(order.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(order.id);
                    }
                  }}
                  className="cursor-pointer hover:bg-red-50/50 hover:shadow-[inset_3px_0_0_0_#dc2626] focus-visible:outline-none focus-visible:bg-red-50/50 focus-visible:shadow-[inset_3px_0_0_0_#dc2626]">
                  <RowNumberTD value={table.startIndex + index + 1} />
                  {columns.map((col) => (
                    <TD
                      key={col.key}
                      className={cn(
                        "align-top whitespace-normal",
                        col.align === "right" && "text-right",
                      )}>
                      {col.render(order, ctx)}
                    </TD>
                  ))}
                </TR>
              ))
            )}
          </TBody>
        </Table>
      </TableCard>

      <OrderDetailModal
        order={selectedOrder}
        now={state.now}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
};
