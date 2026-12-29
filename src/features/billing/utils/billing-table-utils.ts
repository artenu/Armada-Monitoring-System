import type { OrderItem } from "@/types";
import { isInRevision } from "@/data/order-status";
import { dateSortValue, type SortValue } from "@/hooks/useTableControls";

/** Kunci urutan kolom Job Finance (dipakai SortableTH) */
export const BILLING_SORTERS = {
  completed: (o) => dateSortValue(o.vesselCompleteDate || o.startDate),
  customer: (o) => o.customer,
  armada: (o) => o.tugBoat || o.bargeNomination || o.vessel,
  tonnage: (o) => o.finalDsr ?? o.estimatedTonnage,
  invoiceNo: (o) => o.invoiceNo,
  total: (o) => o.totalInvoice,
  status: (o) => o.status,
} satisfies Record<string, (o: OrderItem) => SortValue>;

export type BillingSortKey = keyof typeof BILLING_SORTERS;

/** Kolom data yang bisa diurutkan, sesuai urutan tampil */
export const BILLING_COLUMNS: { key: BillingSortKey; label: string }[] = [
  { key: "completed", label: "Order ID & Selesai" },
  { key: "customer", label: "Customer" },
  { key: "armada", label: "Kapal & Tongkang" },
  { key: "tonnage", label: "Final DSR (MT)" },
  { key: "invoiceNo", label: "No. Invoice & Berkas" },
  { key: "total", label: "Total Tagihan" },
  { key: "status", label: "Status & Riwayat Invoice" },
];

/** Kolom No. + kolom data + kolom Aksi */
export const BILLING_COLUMN_COUNT = BILLING_COLUMNS.length + 2;

/** Aksi yang bisa tampil sebagai tombol utama baris */
export type BillingPrimaryAction =
  | "invoice"
  | "received"
  | "pay"
  | "print"
  | "documents";

export type BillingAction = BillingPrimaryAction | "return";

/** Satu tombol utama sesuai tahap penagihan; aksi lain ada di menu "⋯" */
export const getPrimaryAction = (order: OrderItem): BillingPrimaryAction => {
  if (isInRevision(order)) {
    return "documents";
  }
  if (!order.invoiceNo) {
    return "invoice";
  }
  if (order.status === "Lunas") {
    return "print";
  }
  return order.status === "Diterima" ? "pay" : "received";
};

/** Invoice sudah dikirim ke customer tetapi belum dikonfirmasi diterima */
export const isInvoiceSent = (order: OrderItem) =>
  order.status === "Terkirim" || order.status === "Menunggu Pembayaran";

/** Order boleh dikembalikan ke Ops/Sales hanya sebelum invoice terbit */
export const canReturnOrder = (order: OrderItem) =>
  order.status === "Siap Ditagihkan" && !order.invoiceNo;

/** Klik di tombol, link, atau menu dalam baris tidak ikut membuka riwayat */
export const isInteractiveTarget = (target: EventTarget) =>
  target instanceof Element &&
  Boolean(target.closest("a, button, [role=menu]"));
