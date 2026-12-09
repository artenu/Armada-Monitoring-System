import type { MouseEvent, ReactNode } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  MapPin,
} from "lucide-react";
import { Badge, ServiceBadge, StatusBadge } from "@/components/ui";
import { cn } from "@/utils/cn";
import { useFileUrl } from "@/lib/file-storage";
import {
  formatClock,
  formatDayName,
  formatPairLabel,
  formatRelativeTime,
  formatShortDate,
  getActivityLabel,
  getFleetPairs,
  getJettyInfo,
  getLatestPosition,
  getRouteStops,
  getTonnageInfo,
  getWorkLocation,
  parseDateValue,
} from "@/features/dashboard/utils/monitoring-utils";
import type { OrderItem } from "@/types";
import type { MonitoringCellContext } from "@/types/dashboard/dashboardTypes";

// =========================================================================
// Atom
// =========================================================================

/** Teks 1 baris; terpotong "…" dengan tooltip nama lengkap */
const Line = ({
  children,
  title,
  className,
}: {
  children: ReactNode;
  title?: string;
  className?: string;
}) => (
  <span className={cn("block truncate", className)} title={title}>
    {children}
  </span>
);

const Muted = ({
  children,
  title,
  className,
}: {
  children: ReactNode;
  title?: string;
  className?: string;
}) => (
  <Line
    title={title}
    className={cn("text-[11px] text-slate-400 mt-0.5", className)}>
    {children}
  </Line>
);

/** Tombol accordion "+N pasang lainnya"; tidak membuka modal detail */
const ExpandToggle = ({
  open,
  label,
  onToggle,
}: {
  open: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={(e: MouseEvent) => {
      e.stopPropagation();
      onToggle();
    }}
    onKeyDown={(e) => e.stopPropagation()}
    className="mt-1 inline-flex items-center gap-0.5 rounded-md bg-red-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer">
    {open ? (
      <ChevronDown className="w-3 h-3" />
    ) : (
      <ChevronRight className="w-3 h-3" />
    )}
    {open ? "Sembunyikan" : label}
  </button>
);

const StopTag = ({ tag }: { tag: string }) => (
  <span className="w-8 shrink-0 text-[9.5px] font-bold tracking-wide text-slate-400">
    {tag}
  </span>
);

const StopLine = ({ tag, label }: { tag: string; label: string }) => (
  <div className="flex items-baseline min-w-0">
    <StopTag tag={tag} />
    <Line title={label} className="text-slate-800">
      {label}
    </Line>
  </div>
);

const JettyLine = ({ order }: { order: OrderItem }) => {
  const jetty = getJettyInfo(order);
  if (!jetty) {
    return null;
  }
  return (
    <Muted className={jetty.isPrivate ? "text-emerald-600" : undefined}>
      {jetty.label}
    </Muted>
  );
};

// =========================================================================
// Kolom umum
// =========================================================================

export const OrderDateCell = ({ order }: { order: OrderItem }) => {
  const date = parseDateValue(order.createdAt);
  if (!date) {
    return <span className="text-slate-400">-</span>;
  }
  return (
    <>
      <Line className="font-semibold text-slate-900">
        {formatShortDate(date)}
      </Line>
      <Muted>{formatClock(date)}</Muted>
    </>
  );
};

export const WorkDateCell = ({ order }: { order: OrderItem }) => {
  const date = parseDateValue(order.startDate);
  if (!date) {
    return <span className="text-slate-400">Belum dijadwalkan</span>;
  }
  return (
    <>
      <Line className="font-semibold text-slate-800">
        {formatShortDate(date)}
      </Line>
      <Muted>{formatDayName(date)}</Muted>
    </>
  );
};

export const CustomerCell = ({ order }: { order: OrderItem }) => (
  <>
    <span
      className="font-semibold text-slate-900 line-clamp-2 break-words"
      title={order.customer}>
      {order.customer || "-"}
    </span>
    {order.endUser && (
      <Muted title={`End user: ${order.endUser}`}>
        End user: {order.endUser}
      </Muted>
    )}
  </>
);

export const ServiceCell = ({ order }: { order: OrderItem }) => {
  const activity = getActivityLabel(order);
  return (
    <>
      <ServiceBadge service={order.service} size="sm" dot short />
      {activity && <Muted title={activity}>{activity}</Muted>}
    </>
  );
};

/** Armada (TB / BG): pasangan pertama + accordion pasangan lainnya */
export const FleetCell = ({
  order,
  ctx,
  subline = "vessel",
}: {
  order: OrderItem;
  ctx: MonitoringCellContext;
  /** "vessel" = MV di bawahnya (tab Semua); "none" = tanpa baris kedua */
  subline?: "vessel" | "none";
}) => {
  const pairs = getFleetPairs(order);
  const key = `${order.id}:fleet`;
  const open = ctx.isExpanded(key);

  if (pairs.length === 0) {
    return (
      <span className="italic text-slate-400">Armada belum ditentukan</span>
    );
  }
  const first = formatPairLabel(pairs[0]);
  return (
    <>
      {open ? (
        <ol className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
          {pairs.map((pair, i) => (
            <li
              key={`${pair.tugBoat}-${pair.barge}-${i}`}
              className="flex gap-1.5 min-w-0">
              <span className="text-[10.5px] text-slate-400">{i + 1}.</span>
              <div className="min-w-0">
                <Line
                  title={formatPairLabel(pair)}
                  className="font-semibold text-slate-900">
                  {formatPairLabel(pair)}
                </Line>
                {pair.tonnage ? (
                  <Muted>{pair.tonnage.toLocaleString("id-ID")} MT</Muted>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Line title={first} className="font-semibold text-slate-900">
          {first}
        </Line>
      )}
      {subline === "vessel" && (
        <Muted title={order.vessel}>
          {order.vessel || "Tanpa mother vessel"}
        </Muted>
      )}
      {pairs.length > 1 && (
        <ExpandToggle
          open={open}
          label={`+${pairs.length - 1} pasang lainnya`}
          onToggle={() => ctx.onToggle(key)}
        />
      )}
    </>
  );
};

/** Rute / Lokasi: POL & POD + accordion lokasi kegiatan lainnya */
export const RouteCell = ({
  order,
  ctx,
  showJetty = false,
}: {
  order: OrderItem;
  ctx: MonitoringCellContext;
  showJetty?: boolean;
}) => {
  const { main, extra } = getRouteStops(order);
  const key = `${order.id}:route`;
  const open = ctx.isExpanded(key);

  if (main.length === 0) {
    return <span className="text-slate-400">-</span>;
  }
  return (
    <>
      <div className="space-y-0.5">
        {main.map((stop) => (
          <StopLine
            key={`${stop.tag}-${stop.label}`}
            tag={stop.tag}
            label={stop.label}
          />
        ))}
        {open &&
          extra.map((stop, i) => (
            <StopLine
              key={`extra-${stop.label}`}
              tag={`LOK ${i + 1}`}
              label={stop.label}
            />
          ))}
      </div>
      {extra.length > 0 && (
        <ExpandToggle
          open={open}
          label={`+${extra.length} lokasi kegiatan`}
          onToggle={() => ctx.onToggle(key)}
        />
      )}
      {showJetty && <JettyLine order={order} />}
    </>
  );
};

export const TonnageCell = ({ order }: { order: OrderItem }) => {
  const info = getTonnageInfo(order);
  if (!info) {
    return <span className="text-slate-400">-</span>;
  }
  return (
    <>
      <Line className="font-bold text-slate-900 tabular-nums">
        {info.value.toLocaleString("id-ID", { maximumFractionDigits: 4 })} MT
      </Line>
      <span
        className={cn(
          "block text-[11px] mt-0.5",
          info.isFinal ? "text-emerald-600 font-medium" : "text-slate-400",
        )}>
        {info.isFinal ? "Final DSR" : "Estimasi"}
      </span>
    </>
  );
};

export const StatusCell = ({
  order,
  now,
}: {
  order: OrderItem;
  now: number;
}) => {
  const isDraft = order.status === "Draft Sales";
  const time = isDraft ? order.createdAt : order.updatedAt;
  return (
    <>
      <StatusBadge status={order.status} size="sm" dot />
      {time && (
        <Muted>
          {isDraft ? "Dibuat" : "Update"} {formatRelativeTime(time, now)}
        </Muted>
      )}
    </>
  );
};

// =========================================================================
// Kolom khusus layanan
// =========================================================================

/** Mother Vessel + "Ekspor · Batu Bara" */
export const MotherVesselCell = ({ order }: { order: OrderItem }) => {
  const activity = getActivityLabel(order);
  return (
    <>
      <Line title={order.vessel} className="font-semibold text-slate-900">
        {order.vessel || "-"}
      </Line>
      {activity && <Muted title={activity}>{activity}</Muted>}
    </>
  );
};

/** Jenis RKBM + Domestik/Ekspor */
export const RkbmTypeCell = ({ order }: { order: OrderItem }) => (
  <>
    <Line className="font-semibold text-slate-900">
      {order.rkbmType || "-"}
    </Line>
    {order.activityType && <Muted>{order.activityType}</Muted>}
  </>
);

/** POD (Tujuan) + jenis jetty */
export const PodCell = ({ order }: { order: OrderItem }) => {
  const pod = order.pod?.trim();
  return (
    <>
      <div className="flex items-baseline min-w-0">
        <StopTag tag="POD" />
        <Line title={pod} className="text-slate-800">
          {pod || "-"}
        </Line>
      </div>
      <JettyLine order={order} />
    </>
  );
};

/** Posisi armada terakhir (dari Dashboard / Tracking Lokasi) */
export const PositionCell = ({
  order,
  now,
}: {
  order: OrderItem;
  now: number;
}) => {
  const latest = getLatestPosition(order);
  if (!latest) {
    return <span className="text-slate-400">Belum ada update posisi</span>;
  }
  return (
    <>
      <div className="flex items-start gap-1 min-w-0">
        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-px" />
        <span
          className="font-semibold text-slate-900 line-clamp-2 break-words"
          title={latest.position}>
          {latest.position}
        </span>
      </div>
      {latest.timestamp && (
        <Muted>Update {formatRelativeTime(latest.timestamp, now)}</Muted>
      )}
    </>
  );
};

/** Kepabeanan: kapal (MV) atau pasangan TB/BG + moda */
export const CustomsVesselCell = ({
  order,
  ctx,
}: {
  order: OrderItem;
  ctx: MonitoringCellContext;
}) => {
  const isTongkang = order.customsTransportMode === "Tongkang";
  return (
    <>
      {isTongkang ? (
        <FleetCell order={order} ctx={ctx} subline="none" />
      ) : (
        <Line title={order.vessel} className="font-semibold text-slate-900">
          {order.vessel || "-"}
        </Line>
      )}
      <Muted>Moda: {order.customsTransportMode || "Vessel"}</Muted>
    </>
  );
};

/** Satu lokasi kerja (Kepabeanan / Fender STS) */
export const LocationCell = ({ order }: { order: OrderItem }) => {
  const location = getWorkLocation(order);
  return (
    <div className="flex items-baseline min-w-0">
      <StopTag tag="LOK" />
      <Line title={location} className="text-slate-800">
        {location || "-"}
      </Line>
    </div>
  );
};

export const CooCell = ({ order }: { order: OrderItem }) =>
  order.includeCoo ? (
    <Badge variant="success" size="sm" icon={Check}>
      Termasuk
    </Badge>
  ) : (
    <Badge variant="neutral" size="sm">
      Tidak
    </Badge>
  );

/** Dokumen SI: tautan berkas, atau penanda belum diunggah */
export const SiDocCell = ({ order }: { order: OrderItem }) => {
  const url = useFileUrl(order.siDocUrl);
  if (!url) {
    return (
      <Badge variant="warning" size="sm" icon={AlertCircle}>
        Belum diunggah
      </Badge>
    );
  }
  const name = order.siDocName || "Dokumen SI";
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={name}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      className="flex items-center gap-1 min-w-0 text-blue-700 hover:underline">
      <FileText className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{name}</span>
    </a>
  );
};

/** Jasa Fender & Mooring + skema tarif */
export const FenderServicesCell = ({ order }: { order: OrderItem }) => {
  const type = order.fenderMooringType;
  const services =
    type === "Fender"
      ? ["Fender"]
      : type === "Mooring"
        ? ["Mooring"]
        : ["Fender", "Mooring"];
  return (
    <>
      <div className="flex flex-wrap gap-1">
        {services.map((s) => (
          <Badge key={s} variant="success" size="sm" icon={Check}>
            {s}
          </Badge>
        ))}
      </div>
      <Muted>{order.rateType === "Spot" ? "Spot rate" : "Tarif kontrak"}</Muted>
    </>
  );
};
