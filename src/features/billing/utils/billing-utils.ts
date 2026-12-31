import type { OrderItem } from "@/types";

/** Status order yang invoice-nya sudah dikirim tetapi belum diterima customer. */
export const SENT_STATUSES = ["Terkirim", "Menunggu Pembayaran"];
/** Status order yang sudah punya invoice aktif. */
export const INVOICED_STATUSES = [...SENT_STATUSES, "Diterima", "Lunas"];
/** Status order yang belum ber-invoice tetapi sudah bisa ditagih. */
export const READY_TO_BILL_STATUS = "Siap Ditagihkan";

/** Status yang tampil di Job Finance. */
const BILLING_ELIGIBLE_STATUSES = new Set([
  READY_TO_BILL_STATUS,
  ...INVOICED_STATUSES,
  "Perlu Revisi",
]);

export const hasStatus =
  (statuses: readonly string[]) =>
  (order: OrderItem): boolean =>
    statuses.includes(order.status);

/** Nilai tagihan order: total invoice, atau subtotal jasa kalau belum ada invoice. */
export const getInvoiceAmount = (order: OrderItem): number =>
  order.totalInvoice || order.subtotalJasa || 0;

export const sumBy = <T>(items: readonly T[], amount: (item: T) => number) =>
  items.reduce((sum, item) => sum + amount(item), 0);

export const getBillingOrders = (orders: OrderItem[]): OrderItem[] =>
  orders.filter((o) => BILLING_ELIGIBLE_STATUSES.has(o.status));

/** Angka kartu KPI Job Finance: jumlah order & nilai tagihan per tahap. */
export const computeBillingStats = (billingOrders: OrderItem[]) => {
  const byStatuses = (statuses: readonly string[]) =>
    billingOrders.filter(hasStatus(statuses));

  const sent = byStatuses(SENT_STATUSES);
  const received = byStatuses(["Diterima"]);
  const paid = byStatuses(["Lunas"]);

  return {
    readyToBillCount: byStatuses([READY_TO_BILL_STATUS]).length,
    sentCount: sent.length,
    sentTotal: sumBy(sent, getInvoiceAmount),
    receivedCount: received.length,
    receivedTotal: sumBy(received, getInvoiceAmount),
    paidCount: paid.length,
    paidTotal: sumBy(paid, getInvoiceAmount),
    revisionCount: byStatuses(["Perlu Revisi"]).length,
  };
};
