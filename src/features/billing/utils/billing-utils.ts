import type { BillingTab, OrderItem } from "@/types";
import type { InvoiceSummaryReportData } from "@/types/finance/financeTypes";

/** Status order yang invoice-nya sudah dikirim tetapi belum diterima customer. */
const SENT_STATUSES = ["Terkirim", "Menunggu Pembayaran"];
/** Status order yang sudah punya invoice aktif. */
const INVOICED_STATUSES = [...SENT_STATUSES, "Diterima", "Lunas"];

const BILLING_ELIGIBLE_STATUSES = new Set([
  "Siap Ditagihkan",
  ...INVOICED_STATUSES,
  "Perlu Revisi",
]);

/** Status yang tampil di tiap tab Job Finance; `null` = semua status. */
const TAB_STATUSES: Record<BillingTab, readonly string[] | null> = {
  all: null,
  ready_to_bill: ["Siap Ditagihkan"],
  pending_payment: ["Menunggu Pembayaran"],
  sent: SENT_STATUSES,
  received: ["Diterima"],
  paid: ["Lunas"],
  revision: ["Perlu Revisi"],
};

const hasStatus =
  (statuses: readonly string[]) =>
  (order: OrderItem): boolean =>
    statuses.includes(order.status);

/** Nilai tagihan order: total invoice, atau subtotal jasa kalau belum ada invoice. */
const getInvoiceAmount = (order: OrderItem): number =>
  order.totalInvoice || order.subtotalJasa || 0;

const sumBy = (orders: OrderItem[], amount: (o: OrderItem) => number) =>
  orders.reduce((sum, o) => sum + amount(o), 0);

export const getBillingOrders = (orders: OrderItem[]): OrderItem[] =>
  orders.filter((o) => BILLING_ELIGIBLE_STATUSES.has(o.status));

export const computeBillingStats = (billingOrders: OrderItem[]) => {
  const byStatuses = (statuses: readonly string[]) =>
    billingOrders.filter(hasStatus(statuses));

  const sent = byStatuses(SENT_STATUSES);
  const received = byStatuses(["Diterima"]);
  const paid = byStatuses(["Lunas"]);

  return {
    readyToBillCount: byStatuses(["Siap Ditagihkan"]).length,
    sentCount: sent.length,
    sentTotal: sumBy(sent, getInvoiceAmount),
    receivedCount: received.length,
    receivedTotal: sumBy(received, getInvoiceAmount),
    paidCount: paid.length,
    paidTotal: sumBy(paid, getInvoiceAmount),
    revisionCount: byStatuses(["Perlu Revisi"]).length,
  };
};

/** Field order yang dicari oleh kotak pencarian Job Finance. */
const searchableFields = (order: OrderItem) => [
  order.id,
  order.customer,
  order.vessel,
  order.bargeNomination,
  order.invoiceNo,
  order.contractNo,
];

const matchesSearch = (order: OrderItem, query: string): boolean =>
  searchableFields(order).some((value) =>
    (value || "").toLowerCase().includes(query),
  );

export const filterBillingOrders = (
  billingOrders: OrderItem[],
  activeTab: BillingTab,
  searchQuery: string,
): OrderItem[] => {
  const tabStatuses = TAB_STATUSES[activeTab] ?? null;
  const byTab = tabStatuses
    ? billingOrders.filter(hasStatus(tabStatuses))
    : billingOrders;

  const query = searchQuery.trim().toLowerCase();
  return query ? byTab.filter((o) => matchesSearch(o, query)) : byTab;
};

/** Perkiraan tagihan; order yang belum dihitung memakai estimasi tonase × tarif. */
export const estimateOrderBillingAmount = (order: OrderItem): number =>
  order.totalInvoice ||
  order.subtotalJasa ||
  (order.estimatedTonnage && order.ratePerTon
    ? order.estimatedTonnage * order.ratePerTon
    : 0);

export const computeInvoiceSummaryReport = (
  orders: OrderItem[],
): InvoiceSummaryReportData => {
  const uninvoicedOrders = orders.filter(hasStatus(["Siap Ditagihkan"]));
  const invoicedOrders = orders.filter(hasStatus(INVOICED_STATUSES));
  const paidOrders = invoicedOrders.filter(hasStatus(["Lunas"]));

  return {
    uninvoicedOrders,
    invoicedOrders,
    paidOrders,
    totalUninvoicedCount: uninvoicedOrders.length,
    totalUninvoicedEstimated: sumBy(uninvoicedOrders, estimateOrderBillingAmount),
    totalInvoicedCount: invoicedOrders.length,
    totalInvoicedAmount: sumBy(invoicedOrders, getInvoiceAmount),
    totalPaidAmount: sumBy(paidOrders, getInvoiceAmount),
    todayStr: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
};
