import type { OrderStatus, RevisionTarget } from "@/types";

/** Order dibatalkan Operasional (soft cancel: data & riwayat tetap tersimpan) */
export const CANCELLED_STATUS: OrderStatus = "Dibatalkan";

/** Order dikembalikan Finance karena datanya salah (sama dengan REVISION_STATUS di backend) */
export const REVISION_STATUS: OrderStatus = "Perlu Revisi";

export const RETURN_REASON_MIN_LENGTH = 5;
export const RETURN_REASON_MAX_LENGTH = 500;

interface RevisionFields {
  status: string;
  revisionTarget?: RevisionTarget | null;
}

export const isInRevision = (order: RevisionFields): boolean =>
  order.status === REVISION_STATUS;

/** Order dikembalikan ke tim ini, jadi tim ini yang harus memperbaiki */
export const isRevisionFor = (
  order: RevisionFields,
  target: RevisionTarget,
): boolean => isInRevision(order) && order.revisionTarget === target;

/** Order bisa dibatalkan sebelum tahap Finance atau saat dikembalikan Finance (sama dengan backend) */
export const CANCELLABLE_STATUSES: readonly OrderStatus[] = [
  "Operational",
  "Proses Muat",
  "Selesai Muat",
  REVISION_STATUS,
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
