import { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  Ship,
} from "lucide-react";
import { Badge, Button, RowNumberTD, TD, TR } from "@/components/ui";
import { isInRevision } from "@/data/order-status";
import type { LocationHistoryEntry } from "@/types";
import type {
  DeadlineInfo,
  FleetTrackingItem,
  TrackingOrderRowProps,
} from "@/types/Operational/operationalTypes";
import {
  getFleetTracking,
  getLocationDeadlineInfo,
  getLocationHistoryEntries,
  isTrackingOrderFinished,
} from "@/features/location-tracking/utils/location-tracking-utils";
import { FleetPairName } from "./FleetPairName";
import { LocationTrailBadges } from "./LocationTrailBadges";

/** Pasangan yang langsung tampil; sisanya dibuka lewat tombol "+N pasang lainnya" */
const VISIBLE_PAIRS = 5;

const LatestPositionEntry = ({ entry }: { entry?: LocationHistoryEntry }) => {
  if (!entry) {
    return (
      <span className="text-slate-400 italic text-xs">
        Menunggu input lokasi
      </span>
    );
  }

  return (
    <div>
      <Badge variant="info" icon={MapPin}>
        {entry.position}
      </Badge>
      <span className="mt-1 text-[10px] font-mono text-slate-400 flex items-center gap-1">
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

/**
 * Satu order pada tabel live tracking lokasi RKBM. Tiap pasangan TB + BG punya barisnya sendiri
 * karena rutenya bisa berbeda; kolom milik order digabung (rowSpan) di baris pertama.
 */
export const TrackingOrderRow = ({
  order,
  rowNumber,
  canUpdatePosition,
  onSelectOrder,
}: TrackingOrderRowProps) => {
  const [expanded, setExpanded] = useState(false);
  const fleet = getFleetTracking(order);
  const orderEntries = getLocationHistoryEntries(order);
  const finished = isTrackingOrderFinished(order);
  const deadline = getLocationDeadlineInfo(order.etaPod, finished);

  const visible = expanded ? fleet : fleet.slice(0, VISIBLE_PAIRS);
  const hiddenCount = fleet.length - VISIBLE_PAIRS;
  const [first, ...rest] = visible;
  const rowSpan = Math.max(visible.length, 1);

  const renderFleetCells = (item: FleetTrackingItem) => (
    <>
      <TD className="align-top">
        <FleetPairName
          number={fleet.length > 1 ? item.index + 1 : undefined}
          tugBoat={item.tugBoat}
          barge={item.barge}
        />
        {hiddenCount > 0 && item === visible[visible.length - 1] && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className="mt-1.5 inline-flex items-center gap-0.5 rounded-md bg-red-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer">
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            {expanded ? "Tutup" : `+${hiddenCount} pasang lainnya`}
          </button>
        )}
      </TD>
      <TD className="align-top">
        <LatestPositionEntry entry={item.latest} />
      </TD>
      <TD className="align-top">
        <LocationTrailBadges
          orderId={order.id}
          prefixKey={`pair-${item.index}`}
          entries={item.entries}
        />
      </TD>
    </>
  );

  return (
    <>
      <TR className="hover:bg-transparent">
        <RowNumberTD value={rowNumber} rowSpan={rowSpan} />
        <TD rowSpan={rowSpan} className="align-top">
          <span className="font-mono font-bold text-slate-900 block">
            {order.id}
          </span>
          {order.vessel && (
            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Ship className="w-3 h-3 text-slate-400" />
              {order.vessel}
            </span>
          )}
        </TD>

        <TD rowSpan={rowSpan} className="align-top">
          <span className="font-semibold text-slate-800 block">
            {order.customer}
          </span>
          <span className="text-[10.5px] font-mono text-amber-700">
            RKBM {order.rkbmType || "Muat / Bongkar"}
          </span>
        </TD>

        <TD rowSpan={rowSpan} className="align-top">
          <DestinationDeadlineCell pod={order.pod} deadline={deadline} />
        </TD>

        {first ? (
          renderFleetCells(first)
        ) : (
          <>
            <TD className="align-top text-slate-400">-</TD>
            <TD className="align-top">
              <LatestPositionEntry
                entry={orderEntries[orderEntries.length - 1]}
              />
            </TD>
            <TD className="align-top">
              <LocationTrailBadges
                orderId={order.id}
                prefixKey="order"
                entries={orderEntries}
              />
            </TD>
          </>
        )}

        <TD rowSpan={rowSpan} className="align-top">
          <Badge
            variant={
              isInRevision(order) ? "danger" : finished ? "success" : "info"
            }
            dot>
            {order.status}
          </Badge>
          {canUpdatePosition && !finished && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={MapPin}
              className="mt-2 flex"
              onClick={() => onSelectOrder(order)}>
              Update Lokasi
            </Button>
          )}
        </TD>
      </TR>

      {rest.map((item) => (
        <TR key={`${order.id}-${item.index}`} className="hover:bg-transparent">
          {renderFleetCells(item)}
        </TR>
      ))}
    </>
  );
};
