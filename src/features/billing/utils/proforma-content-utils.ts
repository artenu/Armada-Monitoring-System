import { fleetLabel } from "@/features/billing/utils/process-invoice-utils";
import {
  SLIP_ITEM_CODE,
  buildInvoiceSlipLineItems,
  computeInvoiceSlipData,
  pnbpReimburseLine,
} from "@/features/billing/utils/invoice-slip-utils";
import { formatRupiah } from "@/utils/formatters";
import type { OrderItem } from "@/types";
import type {
  CombinedInvoiceGroup,
  CombinedProformaDraft,
  InvoiceDetail,
  InvoiceSlipLineItem,
  PnbpQuoteLine,
  ProformaContent,
} from "@/types/finance/financeTypes";

// ---------- Proforma satu order sebelum invoice terbit ----------

/** Angka dari modal invoice yang dipakai untuk proforma sebelum invoice terbit */
export interface ProformaValues {
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  invoiceTerms?: string;
  billedToAddress?: string;
  subtotalJasa: number;
  ppn: number;
  /** Baris PNBP yang ikut ditagih (kosong kalau PNBP tidak disertakan) */
  pnbpLines: PnbpQuoteLine[];
  totalPnbp: number;
  grandTotal: number;
  ratePerTon: number;
  kursFinal?: number;
  pbmUsdRatePerTon?: number;
  rkbmFee?: number;
  kepabeananFee?: number;
  cooFee?: number;
  fenderFee?: number;
  mooringFee?: number;
  fenderMooringFee?: number;
}

const pnbpAmountOf = (lines: PnbpQuoteLine[], key: string) =>
  lines.find((line) => line.key === key)?.amount ?? 0;

/**
 * Order "draft" untuk dicetak sebagai proforma saat masih Siap Ditagihkan:
 * nominalnya diambil dari perhitungan modal invoice, bukan dari invoice yang belum ada.
 */
export const buildProformaOrder = (
  order: OrderItem,
  values: ProformaValues,
): OrderItem => ({
  ...order,
  invoiceNo: values.invoiceNo.trim() || undefined,
  invoiceDate: values.invoiceDate || undefined,
  dueDate: values.dueDate || undefined,
  invoiceTerms: values.invoiceTerms || order.invoiceTerms,
  billedToAddress: values.billedToAddress || order.billedToAddress,
  subtotalJasa: values.subtotalJasa,
  ppnAmount: values.ppn,
  pph23Amount: 0,
  ratePerTon: values.ratePerTon,
  kursFinal: values.kursFinal,
  pbmUsdRatePerTon: values.pbmUsdRatePerTon,
  rkbmFee: values.rkbmFee,
  kepabeananFee: values.kepabeananFee,
  cooFee: values.cooFee,
  fenderFee: values.fenderFee,
  mooringFee: values.mooringFee,
  fenderMooringFee: values.fenderMooringFee,
  pnbpBarangAmount: pnbpAmountOf(values.pnbpLines, "barang"),
  pnbpPengawasanAmount: 0,
  pnbpJasaPbmAmount: pnbpAmountOf(values.pnbpLines, "jasaPbm"),
  pnbpAlatBeratAmount: pnbpAmountOf(values.pnbpLines, "alatBerat"),
  totalPnbpReimbursement: values.totalPnbp,
  totalInvoice: values.grandTotal,
});

// ---------- Isi proforma (satu order, gabungan terbit, gabungan draft) ----------

/** Baris PNBP satu order di invoice gabungan */
const orderPnbpLine = (orderNo: string, amount: number) =>
  pnbpReimburseLine({
    key: `pnbp-${orderNo}`,
    description: `Reimburse PNBP (${orderNo})`,
    volumeText: "1 Paket",
    amount,
  });

/** Baris proforma invoice gabungan: jasa per order dari invoice, lalu PNBP per order */
export const buildCombinedSlipLineItems = (
  invoice: InvoiceDetail,
): InvoiceSlipLineItem[] => [
  ...invoice.items.map((item, index) => ({
    key: `jasa-${index}`,
    code: item.itemCode || SLIP_ITEM_CODE.DOCUMENT_SERVICE,
    description: item.description,
    volumeText: `${item.qty.toLocaleString("id-ID")} ${item.unit ?? ""}`.trim(),
    unitPriceText: formatRupiah(item.unitPrice),
    amount: item.amount ?? Math.round(item.qty * item.unitPrice),
  })),
  ...(invoice.orders ?? [])
    .filter((share) => share.pnbpAmount > 0)
    .map((share) => orderPnbpLine(share.orderNo, share.pnbpAmount)),
];

const PNBP_FIELDS = [
  "pnbpBarangAmount",
  "pnbpPengawasanAmount",
  "pnbpJasaPbmAmount",
  "pnbpAlatBeratAmount",
] as const;

/** Proforma satu order: rincian dihitung dari order itu sendiri. */
export const buildSingleProformaContent = (order: OrderItem): ProformaContent => {
  const slip = computeInvoiceSlipData(order);
  return {
    invoiceNo: order.invoiceNo,
    invoiceDate: order.invoiceDate || order.startDate,
    dueDate: order.dueDate,
    barges: order.bargeNomination,
    lineItems: buildInvoiceSlipLineItems(order, slip),
    subtotalJasa: slip.subtotalJasa,
    ppn: slip.ppn,
    pph23: slip.pph23,
    totalPnbp: slip.totalPnbp,
    grandTotal: slip.grandTotal,
    footerOrder: order,
    showPnbpBreakdown: true,
  };
};

/**
 * Proforma invoice gabungan yang sudah terbit: baris & total dari invoice-nya,
 * rincian PNBP dijumlahkan dari semua order di dalamnya.
 */
export const buildIssuedCombinedProformaContent = (
  order: OrderItem,
  group: CombinedInvoiceGroup,
  invoice: InvoiceDetail | undefined,
): ProformaContent => {
  const footerOrder = { ...order };
  for (const field of PNBP_FIELDS) {
    footerOrder[field] = group.orders.reduce((sum, o) => sum + (o[field] || 0), 0);
  }
  return {
    invoiceNo: group.invoice.invoiceNo,
    invoiceDate: invoice?.invoiceDate || order.invoiceDate || order.startDate,
    dueDate: invoice?.dueDate || order.dueDate,
    barges: group.orders.map((o) => o.bargeNomination).filter(Boolean).join(", "),
    lineItems: invoice ? buildCombinedSlipLineItems(invoice) : null,
    subtotalJasa: invoice?.subtotal ?? 0,
    ppn: invoice?.ppnAmount ?? 0,
    pph23: invoice?.pph23Amount ?? 0,
    totalPnbp: invoice?.pnbpAmount ?? 0,
    grandTotal: invoice?.grandTotal ?? group.invoice.grandTotal ?? 0,
    footerOrder,
    showPnbpBreakdown: true,
  };
};

/** Baris proforma gabungan sebelum terbit: sama seperti baris yang akan dibuat server. */
const buildDraftLineItems = (
  draft: CombinedProformaDraft,
): InvoiceSlipLineItem[] => [
  ...draft.rows.map((row) => ({
    key: `jasa-${row.orderNo}`,
    code: SLIP_ITEM_CODE.DOCUMENT_SERVICE,
    description: row.description,
    volumeText: "1",
    unitPriceText: formatRupiah(row.jasaAmount),
    amount: row.jasaAmount,
  })),
  ...(draft.includePnbp ? draft.rows : [])
    .filter((row) => row.pnbpAmount > 0)
    .map((row) => orderPnbpLine(row.orderNo, row.pnbpAmount)),
];

/**
 * Proforma order-order yang akan digabung (belum ada invoice).
 * Server hanya memberi total PNBP per order, jadi rincian per jenis PNBP tidak ditampilkan.
 */
export const buildDraftCombinedProformaContent = (
  order: OrderItem,
  draft: CombinedProformaDraft,
): ProformaContent => ({
  invoiceNo: draft.invoiceNo,
  invoiceDate: draft.invoiceDate || order.startDate,
  dueDate: draft.dueDate,
  barges: draft.rows.map((row) => fleetLabel(row.description)).join(", "),
  lineItems: buildDraftLineItems(draft),
  subtotalJasa: draft.subtotalJasa,
  ppn: draft.ppn,
  pph23: 0,
  totalPnbp: draft.totalPnbp,
  grandTotal: draft.grandTotal,
  footerOrder: order,
  showPnbpBreakdown: false,
});
