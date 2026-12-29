import { Ship, Pencil, Send, Eye, Trash2 } from "lucide-react";
import {
  ActionTD,
  ActionTH,
  Button,
  ServiceBadge,
  StatusBadge,
  FleetPairsSummary,
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TD,
  EmptyState,
  SortableTH,
  TablePagination,
  RowNumberTH,
  RowNumberTD,
} from "@/components/ui";
import { RevisionNote } from "@/components/shared/RevisionNotice";
import { isRevisionFor } from "@/data/order-status";
import { isCustomsService } from "@/data/service-constants";
import { resolveOrderFleetPairs } from "@/features/operational/utils/operational-utils";
import type { JobTableProps, OrderItem } from "@/types";
import {
  dateSortValue,
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";
import {
  formatClock,
  formatShortDate,
  parseDateValue,
} from "@/features/dashboard/utils/date-format";

/** "10 Des 2026" atau "-" */
const shortDate = (value?: string | null) => {
  const date = parseDateValue(value);
  return date ? formatShortDate(date) : "-";
};

const JOB_SORTERS = {
  id: (o) => o.id,
  createdAt: (o) => dateSortValue(o.createdAt),
  startDate: (o) => dateSortValue(o.startDate),
  vessel: (o) => o.vessel,
  customer: (o) => o.customer,
  service: (o) => o.service,
  tonnage: (o) => o.finalDsr ?? o.estimatedTonnage,
  status: (o) => o.status,
} satisfies Record<string, (o: OrderItem) => SortValue>;

export const JobTable = ({
  orders,
  onSendToOperational,
  onEdit,
  onDelete,
}: JobTableProps) => {
  const table = useTableControls(orders, { sorters: JOB_SORTERS });
  return (
    <TableCard footer={<TablePagination controls={table} itemLabel="order" />}>
      <Table>
        <THead>
          <tr>
            <RowNumberTH />
            <SortableTH sortKey="createdAt" controls={table}>
              Tgl. Order
            </SortableTH>
            <SortableTH sortKey="startDate" controls={table}>
              Tgl. Pekerjaan
            </SortableTH>
            <SortableTH sortKey="id" controls={table}>
              No. Job & Armada
            </SortableTH>
            <SortableTH sortKey="vessel" controls={table}>
              Mother Vessel
            </SortableTH>
            <SortableTH sortKey="customer" controls={table}>
              Customer
            </SortableTH>
            <SortableTH sortKey="service" controls={table}>
              Layanan & Rute
            </SortableTH>
            <SortableTH sortKey="tonnage" controls={table}>
              Tonase (DSR)
            </SortableTH>
            <SortableTH sortKey="status" controls={table}>
              Status
            </SortableTH>
            <ActionTH>Aksi</ActionTH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada order yang cocok dengan pencarian Anda."
              icon={Ship}
              colSpan={10}
            />
          ) : (
            table.pageRows.map((order, index) => {
              const isDraft = order.status === "Draft Sales";
              const isCustoms = isCustomsService(order.service);
              const routeLabel =
                isCustoms && order.dropPoint === "Via Tongkang"
                  ? ""
                  : order.dropPoint;
              const activityLabel =
                !isCustoms && order.activityType
                  ? ` (${order.activityType})`
                  : "";
              const routeSubtitle =
                `${routeLabel || ""}${activityLabel}`.trim();
              const createdAt = parseDateValue(order.createdAt);

              return (
                <TR key={order.id}>
                  <RowNumberTD value={table.startIndex + index + 1} />

                  {/* Tgl. Order (created_at dari server) */}
                  <TD className="whitespace-nowrap">
                    <span className="font-semibold text-slate-800 block">
                      {createdAt ? formatShortDate(createdAt) : "-"}
                    </span>
                    {createdAt && (
                      <span className="text-[10.5px] text-slate-400 block mt-0.5">
                        {formatClock(createdAt)} WIB
                      </span>
                    )}
                  </TD>

                  {/* Tgl. Pekerjaan (rencana Sales) */}
                  <TD className="whitespace-nowrap font-semibold text-slate-800">
                    {shortDate(order.startDate)}
                  </TD>
                  {/* No. Job & Armada */}
                  <TD>
                    <span className="font-mono font-bold text-red-600 block">
                      {order.id}
                    </span>
                    <FleetPairsSummary
                      pairs={resolveOrderFleetPairs(order)}
                      showTonnage
                      emptyLabel=""
                      className="mt-0.5 text-xs"
                    />
                  </TD>

                  {/* Mother Vessel */}
                  <TD>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <Ship className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>{order.vessel}</span>
                    </div>
                  </TD>

                  {/* Customer & End User */}
                  <TD>
                    <span className="text-slate-900 font-bold block">
                      {order.customer}
                    </span>
                    <span className="text-[10.5px] text-slate-400 block mt-0.5">
                      End User: {order.endUser}
                    </span>
                  </TD>

                  {/* Layanan & Rute */}
                  <TD>
                    <ServiceBadge
                      service={order.service}
                      rkbmType={order.rkbmType ?? ""}
                      short
                      dot
                      className="whitespace-nowrap"
                    />
                    {routeSubtitle && (
                      <span className="text-[10.5px] text-slate-500 block mt-1">
                        {routeSubtitle}
                      </span>
                    )}
                  </TD>

                  {/* Tonase */}
                  <TD className="font-mono">
                    <span className="font-bold text-slate-900 block">
                      {order.finalDsr
                        ? `${order.finalDsr.toLocaleString("id-ID")} MT`
                        : "-"}
                    </span>
                    {/* Order dari API bisa tanpa estimasi tonase; jangan sampai halaman error */}
                    {typeof order.estimatedTonnage === "number" && (
                      <span className="text-[10px] text-slate-400">
                        Rencana: {order.estimatedTonnage.toLocaleString("id-ID")} MT
                      </span>
                    )}
                  </TD>

                  {/* Status */}
                  <TD>
                    {isDraft ? (
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={Send}
                        onClick={() => onSendToOperational(order.id)}
                        title="Kirim ke Operasional Lapangan">
                        Kirim ke Ops
                      </Button>
                    ) : (
                      <>
                        <StatusBadge status={order.status} />
                        <RevisionNote order={order} />
                      </>
                    )}
                  </TD>

                  {/* Kolom Aksi */}
                  <ActionTD>
                    <div className="flex items-center justify-center gap-1">
                      {isDraft ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit(order.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Draft Order">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(order.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Draft Order">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : isRevisionFor(order, "Sales") ? (
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={Pencil}
                          onClick={() => onEdit(order.id)}
                          title="Perbaiki data lalu kirim kembali ke Finance">
                          Revisi
                        </Button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEdit(order.id)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Lihat Detail & Dokumen">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </ActionTD>
                </TR>
              );
            })
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
