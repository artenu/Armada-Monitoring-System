import type { OrderItem } from "@/types";
import type {
  MonitoringDateFilter,
  MonitoringSortKey,
} from "@/types/dashboard/dashboardTypes";
import {
  dateSortValue,
  type SortState,
  type SortValue,
} from "@/hooks/useTableControls";
import { formatDayMonth, formatShortDate, parseDateValue } from "./date-format";

// =========================================================================
// Filter tanggal
// =========================================================================

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

export const DEFAULT_DATE_FILTER: MonitoringDateFilter = {
  field: "order",
  preset: "all",
};

export const resolveDateRange = (
  filter: MonitoringDateFilter,
  now: Date,
): { from?: Date; to?: Date } => {
  switch (filter.preset) {
    case "today":
      return { from: startOfDay(now), to: endOfDay(now) };
    case "7d":
      return {
        from: startOfDay(
          new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6),
        ),
        to: endOfDay(now),
      };
    case "month":
      return {
        from: new Date(now.getFullYear(), now.getMonth(), 1),
        to: endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    case "custom": {
      const from = parseDateValue(filter.from);
      const to = parseDateValue(filter.to);
      return {
        from: from ? startOfDay(from) : undefined,
        to: to ? endOfDay(to) : undefined,
      };
    }
    default:
      return {};
  }
};

/** Tanggal order (createdAt) atau Tanggal Pekerjaan (startDate) */
export const orderDateOf = (
  order: OrderItem,
  field: MonitoringDateFilter["field"],
): Date | null =>
  parseDateValue(field === "order" ? order.createdAt : order.startDate);

export const matchesDateFilter = (
  order: OrderItem,
  filter: MonitoringDateFilter,
  now: Date,
): boolean => {
  const { from, to } = resolveDateRange(filter, now);
  if (!from && !to) {
    return true;
  }
  const date = orderDateOf(order, filter.field);
  if (!date) {
    return false;
  }
  return (!from || date >= from) && (!to || date <= to);
};

const formatRange = (from?: Date, to?: Date) => {
  if (from && to) {
    const sameYear = from.getFullYear() === to.getFullYear();
    const fromLabel = sameYear ? formatDayMonth(from) : formatShortDate(from);
    return `${fromLabel} – ${formatShortDate(to)}`;
  }
  if (from) {
    return `Sejak ${formatShortDate(from)}`;
  }
  if (to) {
    return `Sampai ${formatShortDate(to)}`;
  }
  return "Semua tanggal";
};

export const formatDateFilterLabel = (
  filter: MonitoringDateFilter,
  now: Date,
): string => {
  switch (filter.preset) {
    case "today":
      return "Hari ini";
    case "7d":
      return "7 hari terakhir";
    case "all":
      return "Semua tanggal";
    default: {
      const { from, to } = resolveDateRange(filter, now);
      return formatRange(from, to);
    }
  }
};

// =========================================================================
// Pencarian
// =========================================================================

export const matchesSearch = (order: OrderItem, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  const pairs = order.fleetPairs ?? [];
  return [
    order.id,
    order.customer,
    order.endUser,
    order.service,
    order.vessel,
    order.tugBoat,
    order.bargeNomination,
    order.pol,
    order.pod,
    order.kegiatanLokasi,
    order.dropPoint,
    order.position,
    order.status,
    ...pairs.flatMap((p) => [p.tugBoat, p.barge, p.position]),
  ].some((value) => value?.toLowerCase().includes(q));
};

// =========================================================================
// Urutan
// =========================================================================

export const MONITORING_SORTERS = {
  orderDate: (o) => dateSortValue(o.createdAt),
  workDate: (o) => dateSortValue(o.startDate),
  updated: (o) => dateSortValue(o.updatedAt),
  customer: (o) => o.customer,
} satisfies Record<MonitoringSortKey, (o: OrderItem) => SortValue>;

export const DEFAULT_MONITORING_SORT: SortState<MonitoringSortKey> = {
  key: "orderDate",
  direction: "desc",
};

export const MONITORING_SORT_OPTIONS: Array<{
  value: `${MonitoringSortKey}:${"asc" | "desc"}`;
  label: string;
}> = [
  { value: "orderDate:desc", label: "Tgl. Order — Terbaru" },
  { value: "orderDate:asc", label: "Tgl. Order — Terlama" },
  { value: "workDate:desc", label: "Tgl. Pekerjaan — Terbaru" },
  { value: "workDate:asc", label: "Tgl. Pekerjaan — Terlama" },
  { value: "updated:desc", label: "Update terakhir — Terbaru" },
  { value: "customer:asc", label: "Customer A–Z" },
];
