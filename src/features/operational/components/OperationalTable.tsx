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
} from "@/components/ui";
import { isCustomsService, isRkbmService } from "@/data/service-constants";
import type { OperationalTableProps, OrderItem } from "@/types";
import {
  getMissingRequiredDocs,
  getOpsDocBadges,
  getOrderPairDsrDocSummary,
  resolveOperationalTableStatus,
} from "../utils/operational-utils";

export const OperationalTable = ({
  orders,
  onUpdateOps,
  onCompleteLoading,
  onUpdateDsrDocs,
  onViewDetail,
}: OperationalTableProps) => {
  const userRole = useAuthStore((state) => state.user?.role);
  return (
    <TableCard>
      <Table>
        <THead>
          <tr>
            <TH>Order ID & Jadwal</TH>
            <TH>Mother Vessel</TH>
            <TH>Tug Boat / Barge</TH>
            <TH>Customer & Rute</TH>
            <TH>Layanan</TH>
            <TH>Tonase (MT)</TH>
            <TH>Dokumen Ops</TH>
            <TH>Status</TH>
            <TH className="text-center">Aksi Operasional</TH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada data order operasional pada tab ini."
              icon={Ship}
              colSpan={9}
            />
          ) : (
            orders.map((order: OrderItem) => {
              const statusMeta = resolveOperationalTableStatus(order);
              const isBongkarOnly = statusMeta.actionTerm === "Bongkar";
              const isRkbm = isRkbmService(order.service);
              const usesBarge =
                isRkbm ||
                (isCustomsService(order.service) &&
                  order.customsTransportMode !== "Vessel");
              const armadaText =
                !usesBarge &&
                (!order.bargeNomination ||
                  order.bargeNomination === "Menunggu Plotting Tongkang")
                  ? "-"
                  : order.bargeNomination || "-";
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

              return (
                <TR key={order.id}>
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
                    <div className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Boxes className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{armadaText}</span>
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
                  </TD>

                  {/* Aksi Operasional */}
                  <TD className="text-center">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={Compass}
                        onClick={() => onUpdateOps(order)}
                        title="Update Operasional & Plotting Armada">
                        Update
                      </Button>

                      {!statusMeta.isFinished && (
                        <Button
                          size="sm"
                          variant="success"
                          leftIcon={CheckCircle2}
                          disabled={!canComplete}
                          onClick={() => onCompleteLoading(order)}
                          title={
                            canComplete
                              ? `Konfirmasi Selesai ${statusMeta.actionTerm} & Realisasi Tonase DSR`
                              : `Dokumen wajib belum lengkap: ${missingDocs.join(", ")}. Unggah lewat "Update Ops" terlebih dahulu.`
                          }>
                          Selesai
                        </Button>
                      )}

                      {dsrDocSummary.eligible && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          leftIcon={FileCheck2}
                          onClick={() => onUpdateDsrDocs(order)}
                          title="Lengkapi, ganti, atau hapus dokumen DSR per pasangan armada">
                          <span>Lengkapi Dokumen DSR</span>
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

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        leftIcon={Eye}
                        onClick={() => onViewDetail(order.id)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
                        title="Lihat Berkas & Detail Order"
                      />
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
