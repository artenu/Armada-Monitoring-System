// Sel kolom khusus tab layanan (PBM, RKBM, Kepabeanan, Fender & Mooring)
import { AlertCircle, Check, FileText, MapPin } from "lucide-react";
import { Badge } from "@/components/ui";
import { useFileUrl } from "@/lib/file-storage";
import { formatRelativeTime } from "@/features/dashboard/utils/date-format";
import {
  getActivityLabel,
  getLatestPosition,
  getWorkLocation,
} from "@/features/dashboard/utils/order-display";
import type { OrderItem } from "@/types";
import type { MonitoringCellContext } from "@/types/dashboard/dashboardTypes";
import { JettyLine, Line, Muted, StopTag } from "./cell-atoms";
import { FleetCell } from "./CommonCells";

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
