import type { ReactNode } from "react";
import type { OrderItem } from "@/types/jobs/jobTypes";

export interface DashboardMetrics {
  totalOrders: number;
  pbmCount: number;
  rkbmCount: number;
  fenderMooringCount: number;
  customsCount: number;
  completedCount: number;
  activeCount: number;
  invoicedCount: number;
  totalInvoicedAmount: number;
  paidCount: number;
  totalPaidAmount: number;
}

// =========================================================================
// Tabel Monitoring Pekerjaan Armada (Dashboard v2) & Modal Detail Order
// =========================================================================

/** Tab layanan di atas tabel monitoring */
export type MonitoringServiceTab = "all" | "pbm" | "rkbm" | "customs" | "fender";

/** Tahap departemen: Sales -> Operasional -> Billing -> Lunas */
export type MonitoringStage =
  | "all"
  | "sales"
  | "ops"
  | "billing"
  | "paid"
  | "cancelled";

/** Jenis tanggal yang difilter */
export type MonitoringDateField = "order" | "work";

export type MonitoringDatePreset = "all" | "today" | "7d" | "month" | "custom";

export interface MonitoringDateFilter {
  field: MonitoringDateField;
  preset: MonitoringDatePreset;
  /** "YYYY-MM-DD", hanya untuk preset "custom" */
  from?: string;
  to?: string;
}

export type MonitoringSortKey = "orderDate" | "workDate" | "updated" | "customer";

/** Satu lokasi di kolom Rute / Lokasi */
export interface MonitoringRouteStop {
  tag: "POL" | "POD" | "LOK";
  label: string;
}

/** Posisi armada terakhir (order atau salah satu pasangan armada) */
export interface MonitoringPosition {
  position: string;
  timestamp?: string;
  notes?: string;
  updatedBy?: string;
}

/** Langkah berikutnya di tab Status Terakhir */
export interface OrderNextStep {
  title: string;
  owner: string;
  docs: Array<{ label: string; ready: boolean }>;
}

/** Satu kejadian di timeline order (GET /orders/:id/timeline) */
export interface OrderTimelineEntry {
  id: string;
  action: string;
  /** ISO datetime */
  at: string;
  title: string;
  note?: string;
  actor?: string;
  division?: string;
  /** Status order setelah kejadian ini (bila kejadian mengubah status) */
  status?: string;
}

/** Konteks sel tabel monitoring (waktu sekarang & accordion per baris) */
export interface MonitoringCellContext {
  now: number;
  isExpanded: (key: string) => boolean;
  onToggle: (key: string) => void;
}

/** Definisi satu kolom tabel monitoring (berbeda per tab layanan) */
export interface MonitoringColumn {
  key: string;
  header: string;
  /** Lebar tetap kolom, mis. "w-[120px]" */
  width: string;
  align?: "left" | "right";
  sortKey?: MonitoringSortKey;
  render: (order: OrderItem, ctx: MonitoringCellContext) => ReactNode;
}
