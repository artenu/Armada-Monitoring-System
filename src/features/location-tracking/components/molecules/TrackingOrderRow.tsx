import { Calendar, Clock, MapPin, Navigation, Ship } from "lucide-react";
import { Badge, Button, RowNumberTD, TD, TR } from "@/components/ui";
import type { LocationHistoryEntry } from "@/types";
import type {
  DeadlineInfo,
  TrackingOrderRowProps,
} from "@/types/Operational/operationalTypes";
import {
  getLocationDeadlineInfo,
  getLocationHistoryEntries,
  getPairPositionHistories,
  isTrackingOrderFinished,
} from "@/features/location-tracking/utils/location-tracking-utils";
import { LocationTrailBadges } from "./LocationTrailBadges";

const LatestPositionEntry = ({
  entry,
  compact = false,
}: {
  entry?: LocationHistoryEntry;
  compact?: boolean;
}) => {
  if (!entry) {
    return (
      <span
        className={`text-slate-400 italic ${compact ? "" : "text-xs"}`}>
        Menunggu input lokasi
      </span>
    );
  }

  return (
    <div className={compact ? "flex flex-wrap items-center gap-1.5" : undefined}>
      <Badge
        variant="info"
        icon={MapPin}
        size={compact ? "sm" : undefined}>
        {entry.position}
      </Badge>
      <span
        className={`text-[10px] font-mono text-slate-400 flex items-center gap-1 ${
          compact ? "" : "mt-1"
        }`}>
        <Clock className="w-2.5 h-2.5" />
        {entry.timestamp.replace("T", " ")}
      </span>
    </div>
  );
};

const DestinationDeadlineCell = ({
  pod,
  deadline,
}: {
  pod?: string;
  deadline: DeadlineInfo | null;
}) => (
  <div className="space-y-1">
    <div className="flex items-start gap-1.5 text-xs font-semibold text-slate-800">
      <Navigation className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
      <span>{pod || "-"}</span>
    </div>
    {!deadline ? (
      <span className="text-[11px] text-slate-400 italic flex items-center gap-1">
        <Calendar className="w-3 h-3 shrink-0" />
        ETA POD belum diisi
      </span>
    ) : (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-mono text-slate-600 flex items-center gap-1">
          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
          {deadline.formattedDate}
        </span>
        {deadline.badgeText && (
          <Badge variant={deadline.badgeVariant || "neutral"}>
            {deadline.badgeText}
          </Badge>
        )}
      </div>
    )}
  </div>
);

/** Satu baris order pada tabel live tracking lokasi RKBM. */
export const TrackingOrderRow = ({
  order,
  rowNumber,
  canUpdatePosition,
  onSelectOrder,
}: TrackingOrderRowProps) => {
  const pairGroups = getPairPositionHistories(order);
  const entries = getLocationHistoryEntries(order);
  const latest = entries[entries.length - 1];
  const finished = isTrackingOrderFinished(order);
  const deadline = getLocationDeadlineInfo(order.etaPod, finished);

  return (
    <TR>
      <RowNumberTD value={rowNumber} />
      <TD>
        <span className="font-mono font-bold text-slate-900 block">
          {order.id}
        </span>
        <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
          <Ship className="w-3 h-3 text-slate-400" />
          {order.vessel || order.bargeNomination || "-"}
        </span>
      </TD>

      <TD>
        <span className="font-semibold text-slate-800 block">
          {order.customer}
        </span>
        <span className="text-[10.5px] font-mono text-amber-700">
          RKBM {order.rkbmType || "Muat / Bongkar"}
        </span>
      </TD>

      <TD>
        <DestinationDeadlineCell pod={order.pod} deadline={deadline} />
      </TD>

      <TD>
        {pairGroups.length > 0 ? (
          <div className="space-y-2">
            {pairGroups.map((group) => (
              <div
                key={`${order.id}-latest-${group.index}`}
                className="text-[11px]">
                <span className="font-semibold text-slate-700 block mb-0.5">
                  {group.label}
                </span>
                <LatestPositionEntry entry={group.latest} compact />
              </div>
            ))}
          </div>
        ) : (
          <LatestPositionEntry entry={latest} />
        )}
      </TD>

      <TD>
        {pairGroups.length > 0 ? (
          <div className="space-y-2">
            {pairGroups.map((group) => (
              <div
                key={`${order.id}-log-${group.index}`}
                className="space-y-1">
                <span className="text-[10.5px] font-bold text-slate-600 block">
                  {group.label}
                </span>
                <LocationTrailBadges
                  orderId={order.id}
                  prefixKey={`pair-${group.index}`}
                  entries={group.entries}
                />
              </div>
            ))}
          </div>
        ) : (
          <LocationTrailBadges
            orderId={order.id}
            prefixKey="order"
            entries={entries}
          />
        )}
      </TD>

      <TD>
        <Badge variant={finished ? "success" : "info"} dot>
          {order.status}
        </Badge>
      </TD>

      {canUpdatePosition && (
        <TD className="text-center">
          {!finished ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={MapPin}
              onClick={() => onSelectOrder(order)}>
              Update Lokasi
            </Button>
          ) : (
            <span className="text-[11px] text-slate-400 italic">Selesai</span>
          )}
        </TD>
      )}
    </TR>
  );
};
