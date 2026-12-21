// Data tampilan order (sel tabel monitoring & header/ringkasan modal Detail Order)
import type { FleetPairData, OrderItem } from "@/types";
import type {
  MonitoringPosition,
  MonitoringRouteStop,
} from "@/types/dashboard/dashboardTypes";
import { isCustomsService, isPbmService } from "@/data/service-constants";
import { resolveOrderFleetPairs } from "@/features/operational/utils/operational-utils";
import { dateSortValue } from "@/hooks/useTableControls";

const filled = (value?: string | null): string | undefined => {
  const v = value?.trim();
  return v && v !== "-" ? v : undefined;
};

/** Pasangan TB / BG yang terisi (order lama tanpa fleetPairs dibaca dari teks) */
export const getFleetPairs = (order: OrderItem): FleetPairData[] =>
  resolveOrderFleetPairs(order).filter(
    (p) => filled(p.tugBoat) || filled(p.barge),
  );

export const formatPairLabel = (pair: FleetPairData): string =>
  [filled(pair.tugBoat), filled(pair.barge)].filter(Boolean).join(" / ");

/** POL & POD sebagai lokasi utama, lokasi kegiatan lain di accordion */
export const getRouteStops = (
  order: OrderItem,
): { main: MonitoringRouteStop[]; extra: MonitoringRouteStop[] } => {
  const main: MonitoringRouteStop[] = [];
  const pol = filled(order.pol);
  const pod = filled(order.pod);
  if (pol) {
    main.push({ tag: "POL", label: pol });
  }
  if (pod) {
    main.push({ tag: "POD", label: pod });
  }
  const seen = new Set(main.map((s) => s.label.toLowerCase()));
  const extra: MonitoringRouteStop[] = [];
  for (const value of [order.kegiatanLokasi, order.dropPoint]) {
    const label = filled(value);
    if (label && !seen.has(label.toLowerCase())) {
      seen.add(label.toLowerCase());
      extra.push({ tag: "LOK", label });
    }
  }
  if (main.length === 0 && extra.length > 0) {
    return { main: [extra[0]], extra: extra.slice(1) };
  }
  return { main, extra };
};

/** Lokasi kerja tunggal (Kepabeanan / Fender): lokasi kegiatan, drop point, lalu POD/POL */
export const getWorkLocation = (order: OrderItem): string | undefined =>
  filled(order.kegiatanLokasi) ??
  filled(order.dropPoint) ??
  filled(order.pod) ??
  filled(order.pol);

export const getJettyInfo = (
  order: OrderItem,
): { label: string; isPrivate: boolean } | null => {
  // PBM: tipe jetty tidak dipakai lagi, PNBP selalu berbayar (21 Des 2026)
  if (isPbmService(order.service)) {
    return null;
  }
  if (order.polJettyType === "Private") {
    return { label: "Jetty Private · PNBP gratis", isPrivate: true };
  }
  if (order.polJettyType === "Public") {
    return { label: "Jetty Public", isPrivate: false };
  }
  return null;
};

export const getTonnageInfo = (
  order: OrderItem,
): { value: number; isFinal: boolean } | null => {
  if (typeof order.finalDsr === "number" && order.finalDsr > 0) {
    return { value: order.finalDsr, isFinal: true };
  }
  if (order.estimatedTonnage > 0) {
    return { value: order.estimatedTonnage, isFinal: false };
  }
  return null;
};

/** "Ekspor · Batu Bara"; Kepabeanan: "Ekspor · termasuk COO" */
export const getActivityLabel = (order: OrderItem): string => {
  const parts = [filled(order.activityType)];
  if (isCustomsService(order.service)) {
    parts.push(order.includeCoo ? "termasuk COO" : undefined);
  } else {
    parts.push(filled(order.shipmentType));
  }
  return parts.filter(Boolean).join(" · ");
};

/** Posisi terakhir: riwayat order, posisi order, lalu posisi terbaru di antara pasangan armada */
export const getLatestPosition = (
  order: OrderItem,
): MonitoringPosition | null => {
  const candidates: MonitoringPosition[] = [];
  const history = order.positionHistory ?? [];
  const last = history[history.length - 1];
  if (last && filled(last.position)) {
    candidates.push({ ...last, timestamp: last.timestamp });
  } else if (filled(order.position)) {
    candidates.push({
      position: order.position ?? "",
      timestamp: order.positionUpdatedAt,
    });
  }
  for (const pair of order.fleetPairs ?? []) {
    const pairHistory = pair.positionHistory ?? [];
    const pairLast = pairHistory[pairHistory.length - 1];
    if (pairLast && filled(pairLast.position)) {
      candidates.push(pairLast);
    } else if (filled(pair.position)) {
      candidates.push({
        position: pair.position ?? "",
        timestamp: pair.positionUpdatedAt,
      });
    }
  }
  if (candidates.length === 0) {
    return null;
  }
  return candidates.reduce((latest, c) =>
    (dateSortValue(c.timestamp) ?? 0) > (dateSortValue(latest.timestamp) ?? 0)
      ? c
      : latest,
  );
};

/** "POL → POD"; tanpa POL/POD: lokasi kerja tunggal */
export const formatRouteText = (order: OrderItem): string | undefined => {
  const { main } = getRouteStops(order);
  return main.length > 0
    ? main.map((s) => s.label).join(" → ")
    : getWorkLocation(order);
};

/** Judul modal Detail Order: pasangan armada pertama (+N), atau mother vessel */
export const getOrderHeadline = (order: OrderItem): string => {
  const pairs = getFleetPairs(order);
  if (pairs.length > 0) {
    const first = formatPairLabel(pairs[0]);
    return pairs.length > 1 ? `${first} (+${pairs.length - 1} pasang)` : first;
  }
  return order.vessel || "Armada belum ditentukan";
};

/** Sub-judul modal Detail Order: MV (bila judulnya armada) · customer · rute */
export const getOrderSubline = (order: OrderItem): string => {
  const hasPairs = getFleetPairs(order).length > 0;
  return [hasPairs ? order.vessel : undefined, order.customer, formatRouteText(order)]
    .filter(Boolean)
    .join(" · ");
};
