import type { OrderItem } from "@/types";
import type {
  InvoiceSummaryReportData,
  ServiceEstimate,
} from "@/types/finance/financeTypes";
import {
  INVOICED_STATUSES,
  READY_TO_BILL_STATUS,
  getInvoiceAmount,
  hasStatus,
  sumBy,
} from "@/features/billing/utils/billing-utils";

/**
 * Perkiraan nilai jasa order yang belum di-invoice, dari server (tarif kontrak, rumus sama
 * dengan modal invoice). Tanpa data server: nilai jasa yang tersimpan di order, bila ada.
 * null = belum bisa dihitung (tarif kontrak atau kurs USD belum ada).
 */
const estimateServiceAmount = (
  order: OrderItem,
  serverEstimates: Map<string, ServiceEstimate>,
): number | null => {
  const fromServer = serverEstimates.get(order.id);
  if (fromServer) {
    return fromServer.priced ? fromServer.amount : null;
  }
  return order.subtotalJasa || null;
};

const formatReportDate = (date: Date) =>
  date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Isi laporan Rangkuman Tagihan: belum di-invoice, sudah di-invoice, dan lunas. */
export const computeInvoiceSummaryReport = (
  orders: OrderItem[],
  serviceEstimates: ServiceEstimate[] = [],
): InvoiceSummaryReportData => {
  const uninvoicedOrders = orders.filter(hasStatus([READY_TO_BILL_STATUS]));
  const invoicedOrders = orders.filter(hasStatus(INVOICED_STATUSES));
  const paidOrders = invoicedOrders.filter(hasStatus(["Lunas"]));

  const byOrderNo = new Map(serviceEstimates.map((e) => [e.orderNo, e]));
  const estimates = Object.fromEntries(
    uninvoicedOrders.map((o) => [o.id, estimateServiceAmount(o, byOrderNo)]),
  );
  const estimatedValues = Object.values(estimates);

  return {
    estimates,
    unpricedCount: estimatedValues.filter((v) => v === null).length,
    uninvoicedOrders,
    invoicedOrders,
    paidOrders,
    totalUninvoicedCount: uninvoicedOrders.length,
    totalUninvoicedEstimated: sumBy(estimatedValues, (v) => v ?? 0),
    totalInvoicedCount: invoicedOrders.length,
    totalInvoicedAmount: sumBy(invoicedOrders, getInvoiceAmount),
    totalPaidAmount: sumBy(paidOrders, getInvoiceAmount),
    todayStr: formatReportDate(new Date()),
  };
};
