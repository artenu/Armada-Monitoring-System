import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardList,
  MapPin,
  Timer,
  XCircle,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { formatTonnage } from "@/utils/formatters";
import {
  getServiceCategory,
  isRkbmService,
  SERVICE_SHORT_LABELS,
} from "@/data/service-constants";
import {
  formatDateTime,
  formatDuration,
  formatShortDate,
  parseDateValue,
} from "@/features/dashboard/utils/date-format";
import {
  formatRouteText,
  getLatestPosition,
} from "@/features/dashboard/utils/order-display";
import {
  getMonitoringStage,
  getNextStep,
  getOrderStepIndex,
  getOrderSteps,
} from "@/features/dashboard/utils/order-stage";
import type { OrderItem } from "@/types";
import type { OrderTimelineEntry } from "@/types/dashboard/dashboardTypes";

const STAGE_TONES = {
  sales: "border-slate-200 bg-slate-50 text-slate-700",
  ops: "border-amber-200 bg-amber-50 text-amber-800",
  billing: "border-blue-200 bg-blue-50 text-blue-800",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelled: "border-red-200 bg-red-50 text-red-800",
} as const;

/** Sejak kapan status sekarang berlaku: kejadian terakhir yang menghasilkan status ini */
const statusSince = (
  order: OrderItem,
  entries: OrderTimelineEntry[],
): string | undefined => {
  const reversed = [...entries].reverse();
  const byStatus = reversed.find((e) => e.status === order.status);
  if (byStatus) {
    return byStatus.at;
  }
  if (getMonitoringStage(order.status) !== "ops") {
    const invoiceEvent = reversed.find((e) => e.action.startsWith("invoice."));
    if (invoiceEvent) {
      return invoiceEvent.at;
    }
  }
  return order.status === "Draft Sales" ? order.createdAt : order.updatedAt;
};

const Card = ({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) => (
  <section className="rounded-xl border border-slate-200 bg-white p-3">
    <h4 className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
      {icon}
      {label}
    </h4>
    {children}
  </section>
);

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0">
    <dt className="text-[11px] text-slate-500">{label}</dt>
    <dd className="truncate text-xs font-semibold text-slate-900" title={value}>
      {value}
    </dd>
  </div>
);

export const OrderStatusTab = ({
  order,
  entries,
  now,
  canOpenTracking,
}: {
  order: OrderItem;
  entries: OrderTimelineEntry[];
  now: number;
  canOpenTracking: boolean;
}) => {
  const stage = getMonitoringStage(order.status);
  const stepIndex = getOrderStepIndex(order.status);
  const steps = getOrderSteps(order);
  const since = statusSince(order, entries);
  const position = getLatestPosition(order);
  const next = getNextStep(order);
  const startDate = parseDateValue(order.startDate);
  const category = getServiceCategory(order.service);

  return (
    <div className="space-y-3">
      {/* Status saat ini */}
      <section
        className={cn(
          "flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5",
          STAGE_TONES[stage],
        )}>
        <div className="flex items-start gap-3">
          <span className="rounded-lg bg-white/70 p-2">
            <Timer className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider opacity-80">
              Status saat ini
            </p>
            <p className="text-xl font-bold leading-tight">{order.status}</p>
            {since && (
              <p className="mt-0.5 text-xs opacity-80">
                Sejak {formatDateTime(since)}
                {stage !== "paid" &&
                  stage !== "cancelled" &&
                  ` · sudah berjalan ${formatDuration(since, now)}`}
              </p>
            )}
          </div>
        </div>
        <span className="rounded-full border border-current/20 bg-white/70 px-2.5 py-1 text-[11px] font-semibold">
          {order.status === "Lunas"
            ? "Semua tahap selesai"
            : stage === "cancelled"
              ? `Dibatalkan dari ${order.cancelledFromStatus ?? "Operasional"}`
              : `Tahap ${stepIndex + 1} dari ${steps.length} · ${steps[stepIndex]}`}
        </span>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Posisi armada terakhir */}
        <Card
          icon={<MapPin className="h-3.5 w-3.5" />}
          label="Posisi terakhir armada">
          {position ? (
            <>
              <p className="text-sm font-bold text-slate-900">
                {position.position}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatDateTime(position.timestamp)}
                {position.updatedBy && ` · oleh ${position.updatedBy}`}
              </p>
              {position.notes && (
                <p className="mt-1.5 text-xs italic text-slate-600">
                  “{position.notes}”
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-400">
              Belum ada update posisi armada.
            </p>
          )}
          {canOpenTracking && isRkbmService(order.service) && (
            <Link
              to="/tracking-lokasi"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700">
              Lihat riwayat di Tracking Lokasi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </Card>

        {/* Order dibatalkan: alasan menggantikan "Langkah berikutnya" */}
        {stage === "cancelled" ? (
          <Card
            icon={<XCircle className="h-3.5 w-3.5" />}
            label="Alasan pembatalan">
            <p className="text-sm font-bold text-red-700">
              {order.cancelReasonCategory || "Dibatalkan"}
            </p>
            {order.cancelReason && (
              <p className="mt-1 text-xs text-slate-700">
                “{order.cancelReason}”
              </p>
            )}
            <p className="mt-1.5 text-[11px] text-slate-500">
              {[
                order.cancelledAt && formatDateTime(order.cancelledAt),
                order.cancelledBy && `oleh ${order.cancelledBy}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </Card>
        ) : (
        /* Langkah berikutnya */
        <Card
          icon={<ClipboardList className="h-3.5 w-3.5" />}
          label="Langkah berikutnya">
          {next ? (
            <>
              <p className="text-sm font-bold text-slate-900">{next.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Penanggung jawab: {next.owner}
              </p>
              {next.docs.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {next.docs.map((doc) => (
                    <li
                      key={doc.label}
                      className="flex items-center gap-1.5 text-xs">
                      {doc.ready ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                      )}
                      <span
                        className={
                          doc.ready ? "text-slate-700" : "text-amber-700"
                        }>
                        {doc.label}
                        {!doc.ready && " — belum diunggah"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-500">
              Order selesai. Tidak ada langkah berikutnya.
            </p>
          )}
        </Card>
        )}
      </div>

      {/* Ringkasan order */}
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <h4 className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
          Ringkasan order
        </h4>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
          <SummaryItem
            label="Layanan"
            value={
              category === "other"
                ? order.service || "-"
                : SERVICE_SHORT_LABELS[category]
            }
          />
          <SummaryItem
            label="Jenis Kegiatan"
            value={order.activityType || "-"}
          />
          <SummaryItem
            label="Mulai Pekerjaan"
            value={startDate ? formatShortDate(startDate) : "-"}
          />
          <SummaryItem
            label="Tonase Rencana"
            value={
              order.estimatedTonnage > 0
                ? formatTonnage(order.estimatedTonnage)
                : "-"
            }
          />
          <SummaryItem
            label="Final DSR"
            value={
              typeof order.finalDsr === "number" && order.finalDsr > 0
                ? formatTonnage(order.finalDsr)
                : "Belum ada"
            }
          />
          <SummaryItem label="Rute" value={formatRouteText(order) ?? "-"} />
        </dl>
      </section>
    </div>
  );
};
