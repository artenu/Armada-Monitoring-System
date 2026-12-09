import type { FleetPairData, OrderItem } from "@/types";
import type {
  MonitoringDateFilter,
  MonitoringPosition,
  MonitoringRouteStop,
  MonitoringServiceTab,
  MonitoringSortKey,
  MonitoringStage,
  OrderNextStep,
} from "@/types/dashboard/dashboardTypes";
import {
  getServiceCategory,
  isCustomsService,
  isRkbmService,
} from "@/data/service-constants";
import {
  getRequiredOpsDocs,
  resolveOrderFleetPairs,
} from "@/features/operational/utils/operational-utils";
import {
  dateSortValue,
  type SortState,
  type SortValue,
} from "@/hooks/useTableControls";

// =========================================================================
// Tab layanan & tahap departemen
// =========================================================================

export const MONITORING_SERVICE_TABS: Array<{
  key: MonitoringServiceTab;
  label: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "pbm", label: "Jasa PBM" },
  { key: "rkbm", label: "Pengurusan RKBM" },
  { key: "customs", label: "Kepabeanan & COO" },
  { key: "fender", label: "Fender & Mooring" },
];

export const MONITORING_STAGES: Array<{
  key: MonitoringStage;
  label: string;
  dotClass?: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "sales", label: "Sales", dotClass: "bg-slate-400" },
  { key: "ops", label: "Operasional", dotClass: "bg-amber-500" },
  { key: "billing", label: "Billing", dotClass: "bg-blue-500" },
  { key: "paid", label: "Lunas", dotClass: "bg-emerald-500" },
];

const STAGE_OF_STATUS: Record<string, Exclude<MonitoringStage, "all">> = {
  "Draft Sales": "sales",
  Operational: "ops",
  "Proses Muat": "ops",
  "Selesai Muat": "ops",
  "Siap Ditagihkan": "billing",
  "Menunggu Pembayaran": "billing",
  Terkirim: "billing",
  Diterima: "billing",
  Lunas: "paid",
};

export const getMonitoringStage = (
  status: string,
): Exclude<MonitoringStage, "all"> => STAGE_OF_STATUS[status] ?? "ops";

export const matchesServiceTab = (
  order: OrderItem,
  tab: MonitoringServiceTab,
): boolean => tab === "all" || getServiceCategory(order.service) === tab;

/** Label layanan untuk teks, mis. "order Kepabeanan & COO" */
export const serviceTabLabel = (tab: MonitoringServiceTab): string =>
  MONITORING_SERVICE_TABS.find((t) => t.key === tab)?.label ?? "Semua";

// =========================================================================
// Stepper Detail Order: Sales -> Operasional -> Selesai Muat -> Billing -> Lunas
// =========================================================================

export const getOrderSteps = (order: OrderItem): string[] => [
  "Sales",
  "Operasional",
  isRkbmService(order.service) && order.rkbmType === "Bongkar"
    ? "Selesai Bongkar"
    : "Selesai Muat",
  "Billing",
  "Lunas",
];

/** Indeks tahap yang sedang berjalan (0-4). Lunas = 4 (semua selesai) */
export const getOrderStepIndex = (status: string): number => {
  if (status === "Draft Sales") {
    return 0;
  }
  if (status === "Selesai Muat") {
    return 2;
  }
  if (status === "Lunas") {
    return 4;
  }
  return getMonitoringStage(status) === "billing" ? 3 : 1;
};

// =========================================================================
// Tanggal & waktu (format Indonesia)
// =========================================================================

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" dibaca sebagai tanggal lokal (tanpa geser zona waktu); ISO datetime apa adanya */
export const parseDateValue = (value?: string | null): Date | null => {
  if (!value) {
    return null;
  }
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** 07 Des 2026 */
export const formatShortDate = (date: Date) =>
  `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

/** 09:14 */
export const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatDayName = (date: Date) => DAYS[date.getDay()];

/** 4 Des 2026, 10:20 */
export const formatDateTime = (value?: string | null): string => {
  const date = parseDateValue(value);
  return date
    ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${formatClock(date)}`
    : "-";
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "baru saja", "25 menit lalu", "3 jam lalu", "kemarin, 16:05", "4 hari lalu" */
export const formatRelativeTime = (
  value: string | null | undefined,
  now: number,
): string => {
  const date = parseDateValue(value);
  if (!date) {
    return "-";
  }
  const diff = Math.max(0, now - date.getTime());
  if (diff < MINUTE) {
    return "baru saja";
  }
  if (diff < HOUR) {
    return `${Math.floor(diff / MINUTE)} menit lalu`;
  }
  if (diff < DAY) {
    return `${Math.floor(diff / HOUR)} jam lalu`;
  }
  if (diff < 2 * DAY) {
    return `kemarin, ${formatClock(date)}`;
  }
  if (diff < 30 * DAY) {
    return `${Math.floor(diff / DAY)} hari lalu`;
  }
  return formatShortDate(date);
};

/** Lama berjalan: "25 menit", "18 jam", "3 hari" */
export const formatDuration = (
  value: string | null | undefined,
  now: number,
): string => {
  const date = parseDateValue(value);
  if (!date) {
    return "-";
  }
  const diff = Math.max(0, now - date.getTime());
  if (diff < HOUR) {
    return `${Math.max(1, Math.floor(diff / MINUTE))} menit`;
  }
  if (diff < DAY) {
    return `${Math.floor(diff / HOUR)} jam`;
  }
  return `${Math.floor(diff / DAY)} hari`;
};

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
    const fromLabel = sameYear
      ? `${pad(from.getDate())} ${MONTHS[from.getMonth()]}`
      : formatShortDate(from);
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

// =========================================================================
// Isi sel tabel
// =========================================================================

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

/** Langkah berikutnya + penanggung jawab + checklist dokumen wajib (tab Status Terakhir) */
export const getNextStep = (order: OrderItem): OrderNextStep | null => {
  const opsDocs = getRequiredOpsDocs(order);
  switch (order.status) {
    case "Draft Sales":
      return {
        title: "Lengkapi data order lalu kirim ke Operasional",
        owner: "Sales",
        docs: [],
      };
    case "Operational":
      return {
        title: "Update Ops: jadwal, armada & dokumen kesiapan",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Proses Muat":
      return {
        title: "Upload dokumen wajib lalu konfirmasi Selesai Muat/Bongkar",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Selesai Muat":
      return {
        title: "Teruskan ke Finance (Siap Ditagihkan)",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Siap Ditagihkan":
      return {
        title: "Terbitkan invoice ke customer",
        owner: "Finance",
        docs: [],
      };
    case "Terkirim":
      return {
        title: "Konfirmasi invoice sudah diterima customer",
        owner: "Finance",
        docs: [],
      };
    case "Menunggu Pembayaran":
    case "Diterima":
      return {
        title: "Konfirmasi pembayaran dari customer (Lunas)",
        owner: "Finance",
        docs: [],
      };
    default:
      return null;
  }
};
