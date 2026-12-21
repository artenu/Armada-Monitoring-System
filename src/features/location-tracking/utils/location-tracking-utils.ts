import { isRkbmService } from "@/data/service-constants";
import { resolveOrderFleetPairs } from "@/features/operational/utils/operational-utils";
import type { OrderItem, LocationHistoryEntry } from "@/types";
import type {
  DeadlineInfo,
  FleetTrackingItem,
  RkbmPhaseFilter,
} from "@/types/Operational/operationalTypes";

const FINISHED_TRACKING_STATUSES = new Set([
  "Selesai Muat",
  "Siap Ditagihkan",
  "Menunggu Pembayaran",
  "Terkirim",
  "Diterima",
  "Lunas",
  "Perlu Revisi",
]);

export interface PairTrackingHistoryGroup {
  index: number;
  label: string;
  entries: LocationHistoryEntry[];
  latest?: LocationHistoryEntry;
}

export const getPairPositionHistories = (
  order: OrderItem,
): PairTrackingHistoryGroup[] => {
  const pairs = order.fleetPairs;
  if (!pairs || pairs.length === 0) {
    return [];
  }
  const hasAnyPairTracking = pairs.some(
    (pair) =>
      Boolean(pair.position) ||
      Boolean(pair.positionHistory && pair.positionHistory.length > 0),
  );
  if (!hasAnyPairTracking) {
    return [];
  }

  return pairs.map((pair, index) => {
    const entries: LocationHistoryEntry[] =
      pair.positionHistory && pair.positionHistory.length > 0
        ? pair.positionHistory
        : pair.position
          ? [
              {
                position: pair.position,
                timestamp: pair.positionUpdatedAt || order.startDate || "-",
                notes: order.operationalNotes,
              },
            ]
          : [];
    return {
      index,
      label: `#${index + 1} ${pair.tugBoat || "-"} / ${pair.barge || "-"}`,
      entries,
      latest: entries[entries.length - 1],
    };
  });
};

export const getLocationHistoryEntries = (
  order: OrderItem,
): LocationHistoryEntry[] => {
  if (order.positionHistory && order.positionHistory.length > 0) {
    return order.positionHistory;
  }
  if (order.position) {
    return [
      {
        position: order.position,
        timestamp: order.positionUpdatedAt || order.startDate || "-",
        notes: order.operationalNotes,
      },
    ];
  }
  return [];
};

/**
 * Semua pasangan TB + BG order beserta rute masing-masing, termasuk yang belum pernah di-update
 * lokasinya. Bila belum ada pasangan yang punya posisi sendiri, posisi order berlaku untuk semua.
 */
export const getFleetTracking = (order: OrderItem): FleetTrackingItem[] => {
  const tracked = getPairPositionHistories(order);
  const orderEntries = getLocationHistoryEntries(order);
  return resolveOrderFleetPairs(order).map((pair, index) => {
    const entries =
      tracked.length > 0 ? (tracked[index]?.entries ?? []) : orderEntries;
    return {
      index,
      tugBoat: pair.tugBoat,
      barge: pair.barge,
      entries,
      latest: entries[entries.length - 1],
    };
  });
};

/** Waktu update lokasi terbaru dari order maupun salah satu pasangannya. */
export const getLatestTrackingTime = (order: OrderItem): string | undefined =>
  [
    order.positionUpdatedAt,
    ...getFleetTracking(order).map((item) => item.latest?.timestamp),
  ]
    .filter((time): time is string => Boolean(time) && time !== "-")
    .sort()
    .pop();

export const isTrackingOrderFinished = (order: OrderItem): boolean =>
  Boolean(order.vesselCompleteDate) ||
  FINISHED_TRACKING_STATUSES.has(order.status);

export const getLocationDeadlineInfo = (
  etaPod: string | undefined,
  finished: boolean,
): DeadlineInfo | null => {
  if (!etaPod) {
    return null;
  }
  const parsed = new Date(`${etaPod}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { formattedDate: etaPod };
  }

  const formattedDate = parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (finished) {
    return { formattedDate };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) {
    return {
      formattedDate,
      badgeText: `Lewat ${Math.abs(diffDays)} hari`,
      badgeVariant: "danger",
    };
  }
  if (diffDays === 0) {
    return {
      formattedDate,
      badgeText: "Hari ini",
      badgeVariant: "warning",
    };
  }
  if (diffDays <= 3) {
    return {
      formattedDate,
      badgeText: `H-${diffDays}`,
      badgeVariant: "warning",
    };
  }
  return {
    formattedDate,
    badgeText: `H-${diffDays}`,
    badgeVariant: "neutral",
  };
};

export const getBaseRkbmTrackingOrders = (orders: OrderItem[]): OrderItem[] =>
  orders.filter(
    (o) =>
      isRkbmService(o.service) &&
      o.status !== "Draft Sales" &&
      o.status !== "Dibatalkan",
  );

export const extractUniqueTrackingLocations = (
  orders: OrderItem[],
): string[] => {
  const locs = new Set<string>();
  orders.forEach((o) => {
    if (o.position) {
      locs.add(o.position);
    }
    o.positionHistory?.forEach((h) => {
      if (h.position) {
        locs.add(h.position);
      }
    });
    o.fleetPairs?.forEach((pair) => {
      if (pair.position) {
        locs.add(pair.position);
      }
      pair.positionHistory?.forEach((h) => {
        if (h.position) {
          locs.add(h.position);
        }
      });
    });
  });
  return Array.from(locs);
};

export const filterRkbmTrackingOrders = (
  baseOrders: OrderItem[],
  phaseFilter: RkbmPhaseFilter,
  locationFilter: string,
  query: string,
  maxRows?: number,
): OrderItem[] => {
  const byPhase =
    phaseFilter === "all"
      ? baseOrders
      : phaseFilter === "in_progress"
        ? baseOrders.filter((o) => !isTrackingOrderFinished(o))
        : baseOrders.filter(isTrackingOrderFinished);

  const byLocation =
    locationFilter === "ALL"
      ? byPhase
      : byPhase.filter((o) => {
          const entries = getLocationHistoryEntries(o);
          const pairEntries = getPairPositionHistories(o).flatMap(
            (g) => g.entries,
          );
          return (
            o.position === locationFilter ||
            entries.some((e) => e.position === locationFilter) ||
            pairEntries.some((e) => e.position === locationFilter)
          );
        });

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? byLocation.filter((o) => {
        const pairGroups = getPairPositionHistories(o);
        const historyText = [
          ...getLocationHistoryEntries(o),
          ...pairGroups.flatMap((g) => g.entries),
        ]
          .map((h) => `${h.position} ${h.notes || ""}`)
          .join(" ")
          .toLowerCase();
        // Nama armada selalu bisa dicari, walau lokasinya belum pernah di-update
        const fleetText = resolveOrderFleetPairs(o)
          .map((pair) => `${pair.tugBoat} / ${pair.barge}`)
          .join(" ")
          .toLowerCase();
        return (
          o.id.toLowerCase().includes(normalizedQuery) ||
          o.customer.toLowerCase().includes(normalizedQuery) ||
          (o.vessel || "").toLowerCase().includes(normalizedQuery) ||
          (o.pod || "").toLowerCase().includes(normalizedQuery) ||
          (o.etaPod || "").toLowerCase().includes(normalizedQuery) ||
          historyText.includes(normalizedQuery) ||
          fleetText.includes(normalizedQuery)
        );
      })
    : byLocation;

  return maxRows ? filtered.slice(0, maxRows) : filtered;
};
