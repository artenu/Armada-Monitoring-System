import type { BillingRow, OrderItem } from "@/types";
import { isInRevision } from "@/data/order-status";
import { dateSortValue, type SortValue } from "@/hooks/useTableControls";
import { BILLING_COLUMNS } from "../constants/billing-constants";

/** Kunci urutan kolom Job Finance (dipakai SortableTH); baris gabungan memakai totalnya */
export const BILLING_SORTERS = {
  completed: ({ order: o }) =>
    dateSortValue(o.vesselCompleteDate || o.startDate),
  customer: ({ order: o }) => o.customer,
  armada: ({ order: o }) => o.tugBoat || o.bargeNomination || o.vessel,
  tonnage: ({ order: o, combined }) =>
    combined ? combined.totalDsr : (o.finalDsr ?? o.estimatedTonnage),
  invoiceNo: ({ order: o }) => o.invoiceNo,
  reimbursement: ({ order: o, combined }) =>
    combined ? combined.totalPnbp : o.totalPnbpReimbursement,
  total: ({ order: o, combined }) =>
    combined ? combined.invoice.grandTotal : o.totalInvoice,
  status: ({ order: o }) => o.status,
} satisfies Record<string, (row: BillingRow) => SortValue>;

export type BillingSortKey = keyof typeof BILLING_SORTERS;

/** Kolom No. + kolom data + kolom Aksi */
export const BILLING_COLUMN_COUNT = BILLING_COLUMNS.length + 2;

/** Aksi yang bisa tampil sebagai tombol utama baris */
export type BillingPrimaryAction = "invoice" | "received" | "pay" | "documents";

export type BillingAction = BillingPrimaryAction | "print" | "return";

/** Satu tombol utama sesuai tahap penagihan; aksi lain ada di menu "⋯" */
export const getPrimaryAction = (order: OrderItem): BillingPrimaryAction => {
  if (isInRevision(order)) {
    return "documents";
  }
  if (!order.invoiceNo) {
    return "invoice";
  }
  // Lunas: penagihan selesai, tinggal melihat dokumen
  if (order.status === "Lunas") {
    return "documents";
  }
  return order.status === "Diterima" ? "pay" : "received";
};

/** Invoice sudah dikirim ke customer tetapi belum dikonfirmasi diterima */
export const isInvoiceSent = (order: OrderItem) =>
  order.status === "Terkirim" || order.status === "Menunggu Pembayaran";

/** Proforma dikirim ke customer sebelum membayar: dari Siap Ditagihkan sampai Diterima */
export const canPrintProforma = (order: OrderItem) =>
  !isInRevision(order) && order.status !== "Lunas";

/** Order boleh dikembalikan ke Ops/Sales hanya sebelum invoice terbit */
export const canReturnOrder = (order: OrderItem) =>
  order.status === "Siap Ditagihkan" && !order.invoiceNo;

/** Klik di tombol, link, atau menu dalam baris tidak ikut membuka riwayat */
export const isInteractiveTarget = (target: EventTarget) =>
  target instanceof Element &&
  Boolean(target.closest("a, button, [role=menu]"));
