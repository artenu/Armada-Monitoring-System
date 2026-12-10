import type { OrderStatus } from "@/types";

/** Order dibatalkan Operasional (soft cancel: data & riwayat tetap tersimpan) */
export const CANCELLED_STATUS: OrderStatus = "Dibatalkan";

/** Order hanya bisa dibatalkan sebelum masuk tahap Finance (sama dengan aturan backend) */
export const CANCELLABLE_STATUSES: readonly OrderStatus[] = [
  "Operational",
  "Proses Muat",
  "Selesai Muat",
];

/** Kategori alasan pembatalan (harus sama dengan CANCEL_REASON_CATEGORIES di backend) */
export const CANCEL_REASON_CATEGORIES = [
  "Dibatalkan customer",
  "Jadwal kapal batal / berubah",
  "Armada tidak tersedia",
  "Order duplikat",
  "Salah input data",
  "Lainnya",
] as const;
export type CancelReasonCategory = (typeof CANCEL_REASON_CATEGORIES)[number];

export const CANCEL_REASON_MIN_LENGTH = 5;
export const CANCEL_REASON_MAX_LENGTH = 500;

export const isOrderCancelled = (order: { status: string }): boolean =>
  order.status === CANCELLED_STATUS;

export const canCancelOrder = (order: { status: string }): boolean =>
  (CANCELLABLE_STATUSES as readonly string[]).includes(order.status);
