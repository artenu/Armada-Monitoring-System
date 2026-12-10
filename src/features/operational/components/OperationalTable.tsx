import {
  Ship,
  Calendar,
  CheckCircle2,
  MapPin,
  Eye,
  Boxes,
  ArrowRight,
  Compass,
  FileCheck2,
  XCircle,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import {
  Button,
  Badge,
  ServiceBadge,
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EmptyState,
  SortableTH,
  TablePagination,
  RowNumberTH,
  RowNumberTD,
  FleetPairsSummary,
  ActionMenu,
} from "@/components/ui";
import { isCustomsService, isRkbmService } from "@/data/service-constants";
import { canCancelOrder } from "@/data/order-status";
import type { OperationalTableProps, OrderItem } from "@/types";
import {
  dateSortValue,
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";
import {
  getMissingRequiredDocs,
  getOpsDocBadges,
  getOrderPairDsrDocSummary,
  resolveOperationalTableStatus,
  resolveOrderFleetPairs,
} from "../utils/operational-utils";

const OPERATIONAL_SORTERS = {
  schedule: (o) =>
    dateSortValue(o.loadingStartDate || o.dischargeStartDate || o.startDate),
  vessel: (o) => o.vessel,
  armada: (o) => o.tugBoat || o.bargeNomination,
  customer: (o) => o.customer,
  service: (o) => o.service,
  tonnage: (o) => o.finalDsr ?? o.estimatedTonnage,
  status: (o) => o.status,
} satisfies Record<string, (o: OrderItem) => SortValue>;

export const OperationalTable = ({
  orders,
  onUpdateOps,
  onCompleteLoading,
  onUpdateDsrDocs,
  onCancelOrder,
  onViewDetail,
}: OperationalTableProps) => {
  const userRole = useAuthStore((state) => state.user?.role);
  const table = useTableControls(orders, { sorters: OPERATIONAL_SORTERS });
  return (
    <TableCard footer={<TablePagination controls={table} itemLabel="order" />}>
      <Table>
        <THead>
          <tr>
            <RowNumberTH />
            <SortableTH sortKey="schedule" controls={table}>
              Order ID & Jadwal
            </SortableTH>
            <SortableTH sortKey="vessel" controls={table}>
              Mother Vessel
            </SortableTH>
            <SortableTH sortKey="armada" controls={table}>
              Tug Boat / Barge
            </SortableTH>
            <SortableTH sortKey="customer" controls={table}>
              Customer & Rute
            </SortableTH>
            <SortableTH sortKey="service" controls={table}>
              Layanan
            </SortableTH>
            <SortableTH sortKey="tonnage" controls={table}>
              Tonase (MT)
            </SortableTH>
            <TH>Dokumen Ops</TH>
            <SortableTH sortKey="status" controls={table}>
              Status
            </SortableTH>
            <TH className="text-center">Aksi Operasional</TH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada data order operasional pada tab ini."
              icon={Ship}
              colSpan={10}
            />
          ) : (
            table.pageRows.map((order: OrderItem, index) => {
              const statusMeta = resolveOperationalTableStatus(order);
              const isBongkarOnly = statusMeta.actionTerm === "Bongkar";
              const isRkbm = isRkbmService(order.service);
              const usesBarge =
                isRkbm ||
                (isCustomsService(order.service) &&
                  order.customsTransportMode !== "Vessel");
              const fleetPairs =
                !usesBarge &&
                (!order.bargeNomination ||
                  order.bargeNomination === "Menunggu Plotting Tongkang")
                  ? []
                  : resolveOrderFleetPairs(order);
              const pairPositions = isRkbm
                ? Array.from(
                    new Set(
                      (order.fleetPairs || [])
                        .map((fp) => fp.position?.trim())
                        .filter((pos): pos is string => Boolean(pos)),
                    ),
                  )
                : [];
              const positionLabel = isRkbm
                ? pairPositions.length > 0
                  ? pairPositions.join(" • ")
                  : order.position || "Belum Update"
                : order.position ||
                  order.operationalNotes ||
                  (statusMeta.isFinished
                    ? statusMeta.label
                    : "Menunggu Update");
              const docBadges = getOpsDocBadges(order);
              const missingDocs = getMissingRequiredDocs(order);
              const canComplete = missingDocs.length === 0;
              const dsrDocSummary = getOrderPairDsrDocSummary(order, userRole);
              // Tombol utama: langkah berikutnya untuk tahap order ini
              const primaryAction: "complete" | "update" | "dsr" | "detail" =
                statusMeta.isCancelled
                  ? "detail"
                  : !statusMeta.isFinished
                    ? canComplete
                      ? "complete"
                      : "update"
                    : dsrDocSummary.eligible && dsrDocSummary.missingCount > 0
                      ? "dsr"
                      : "detail";

              return (
                <TR key={order.id}>
                  <RowNumberTD value={table.startIndex + index + 1} />
                  {/* Order ID & Jadwal */}
                  <TD>
                    <span className="font-mono font-bold text-slate-900 block">
                      {order.id}
                    </span>
                    <div className="text-[11px] text-slate-400 space-y-0.5 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>
                          Mulai:{" "}
                          {isBongkarOnly
                            ? order.dischargeStartDate || order.startDate
                            : order.loadingStartDate || order.startDate}
                        </span>
                      </span>
                      {order.vesselCompleteDate && (
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span>Selesai: {order.vesselCompleteDate}</span>
                        </span>
                      )}
                    </div>
                  </TD>

                  {/* Mother Vessel */}
                  <TD>
                    <div className="font-semibold text-slate-800">
                      {order.vessel}
                    </div>
                    <Badge
                      variant="info"
                      size="sm"
                      icon={MapPin}
                      className="mt-0.5 rounded-md">
                      {positionLabel}
                    </Badge>
                  </TD>

                  {/* Tug Boat / Barge */}
                  <TD>
                    <div className="flex items-start gap-1.5 text-slate-700">
                      <Boxes className="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0" />
                      <FleetPairsSummary pairs={fleetPairs} showTonnage />
                    </div>
                  </TD>

                  {/* Customer & Rute */}
                  <TD>
                    <div className="font-bold text-slate-900">
                      {order.customer}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <span>{order.pol}</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                      <span>{order.pod}</span>
                    </div>
                  </TD>

                  {/* Layanan */}
                  <TD>
                    <ServiceBadge service={order.service} dot short />
                  </TD>

                  {/* Tonase */}
                  <TD className="font-mono">
                    {order.finalDsr ? (
                      <div>
                        <span className="font-bold text-emerald-700 block">
                          {order.finalDsr.toLocaleString("id-ID")} MT
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Est: {order.estimatedTonnage?.toLocaleString("id-ID")}{" "}
                          MT
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-600">
                        {order.estimatedTonnage?.toLocaleString("id-ID")} MT
                      </span>
                    )}
                  </TD>

                  {/* Checklist Dokumen Operasional */}
                  <TD>
                    <div className="flex items-center gap-1">
                      {docBadges.map((docBadge) => (
                        <Badge
                          key={docBadge.key}
                          variant={docBadge.ready ? "success" : "neutral"}
                          size="sm"
                          title={docBadge.title}
                          className="rounded font-bold border-transparent">
                          {docBadge.shortLabel}
                        </Badge>
                      ))}
                    </div>
                  </TD>

                  {/* Status Badge */}
                  <TD>
                    <Badge variant={statusMeta.variant} dot>
                      {statusMeta.label}
                    </Badge>
                    {statusMeta.isCancelled && (
                      <p
                        className="mt-1 max-w-48 text-[11px] leading-snug text-red-700"
                        title={order.cancelReason}>
                        <span className="font-semibold">
                          {order.cancelReasonCategory || "Dibatalkan"}
                        </span>
                        {order.cancelReason && (
                          <span className="block truncate text-slate-500">
                            {order.cancelReason}
                          </span>
                        )}
                      </p>
                    )}
                  </TD>

                  {/* Aksi Operasional: 1 tombol utama sesuai tahap + menu ⋯ */}
                  <TD className="text-center">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {!statusMeta.isCancelled && (
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={Compass}
                          onClick={() => onUpdateOps(order)}
                          title="Update Operasional & Plotting Armada">
                          Update
                        </Button>
                      )}

                      {!statusMeta.isFinished && (
                        <Button
                          size="sm"
                          variant="success"
                          leftIcon={CheckCircle2}
                          onClick={() => onCompleteLoading(order)}
                          title={`Konfirmasi Selesai ${statusMeta.actionTerm} & Realisasi Tonase DSR`}>
                          Selesai
                        </Button>
                      )}

                      {!statusMeta.isCancelled && dsrDocSummary.eligible && (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={FileCheck2}
                          onClick={() => onUpdateDsrDocs(order)}
                          title="Lengkapi dokumen DSR per pasangan armada">
                          <span>Docs DSR</span>
                          {dsrDocSummary.badgeText && (
                            <Badge
                              variant="warning"
                              size="sm"
                              className="ml-1 font-mono">
                              {dsrDocSummary.badgeText}
                            </Badge>
                          )}
                        </Button>
                      )}
                      {primaryAction === "detail" && (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={Eye}
                          onClick={() => onViewDetail(order.id)}
                          title="Lihat Berkas & Detail Order">
                          Detail
                        </Button>
                      )}

                      <ActionMenu
                        label={`Aksi lain untuk ${order.id}`}
                        items={[
                          {
                            key: "update",
                            label: "Update Ops",
                            icon: Compass,
                            hidden:
                              statusMeta.isCancelled ||
                              primaryAction === "update",
                            onSelect: () => onUpdateOps(order),
                          },
                          {
                            key: "complete",
                            label: `Selesai ${statusMeta.actionTerm}`,
                            icon: CheckCircle2,
                            hidden:
                              statusMeta.isFinished ||
                              primaryAction === "complete",
                            disabled: !canComplete,
                            hint: canComplete
                              ? undefined
                              : `Dokumen wajib belum lengkap: ${missingDocs.join(", ")}`,
                            onSelect: () => onCompleteLoading(order),
                          },
                          {
                            key: "dsr",
                            label: "Dokumen DSR",
                            icon: FileCheck2,
                            badge: dsrDocSummary.badgeText ?? undefined,
                            hidden:
                              statusMeta.isCancelled ||
                              !dsrDocSummary.eligible ||
                              primaryAction === "dsr",
                            onSelect: () => onUpdateDsrDocs(order),
                          },
                          {
                            key: "detail",
                            label: "Lihat Detail & Berkas",
                            icon: Eye,
                            hidden: primaryAction === "detail",
                            onSelect: () => onViewDetail(order.id),
                          },
                          {
                            key: "cancel",
                            label: "Batalkan Order",
                            icon: XCircle,
                            danger: true,
                            separated: true,
                            hidden: !canCancelOrder(order),
                            onSelect: () => onCancelOrder(order),
                          },
                        ]}
                      />

                      {canCancelOrder(order) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          leftIcon={XCircle}
                          onClick={() => onCancelOrder(order)}
                          className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg"
                          title="Batalkan order"
                          aria-label={`Batalkan order ${order.id}`}
                        />
                      )}
                    </div>
                  </TD>
                </TR>
              );
            })
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
