// Sel kolom yang dipakai di semua tab monitoring
import { ServiceBadge, StatusBadge } from "@/components/ui";
import { cn } from "@/utils/cn";
import {
  formatClock,
  formatDayName,
  formatRelativeTime,
  formatShortDate,
  parseDateValue,
} from "@/features/dashboard/utils/date-format";
import {
  formatPairLabel,
  getActivityLabel,
  getFleetPairs,
  getRouteStops,
  getTonnageInfo,
} from "@/features/dashboard/utils/order-display";
import type { OrderItem } from "@/types";
import type { MonitoringCellContext } from "@/types/dashboard/dashboardTypes";
import { ExpandToggle, JettyLine, Line, Muted, StopLine } from "./cell-atoms";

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
