import type { BillingTab, OrderItem } from "@/types";
import type {
  BillingInvoiceKind,
  BillingRow,
  CombinedInvoiceGroup,
  OrderInvoiceSummary,
} from "@/types/finance/financeTypes";
import {
  READY_TO_BILL_STATUS,
  SENT_STATUSES,
  sumBy,
} from "@/features/billing/utils/billing-utils";

/** Status yang tampil di tiap tab Job Finance; `null` = semua status. */
const TAB_STATUSES: Record<BillingTab, readonly string[] | null> = {
  all: null,
  ready_to_bill: [READY_TO_BILL_STATUS],
  pending_payment: ["Menunggu Pembayaran"],
  sent: SENT_STATUSES,
  received: ["Diterima"],
  paid: ["Lunas"],
  revision: ["Perlu Revisi"],
};

const BILLING_TABS = Object.keys(TAB_STATUSES) as BillingTab[];

// ---------- Baris tabel: invoice gabungan jadi satu baris ----------

/** Invoice gabungan aktif (tidak Batal) yang berisi lebih dari satu order. */
const activeCombinedInvoice = (order: OrderItem) =>
  order.invoices?.find(
    (inv) =>
      inv.combined && inv.status !== "Batal" && (inv.orderNos?.length ?? 0) > 1,
  );

/** Order di invoice gabungan, diurutkan sesuai urutan di invoice-nya. */
const toCombinedGroup = (
  invoice: OrderInvoiceSummary,
  members: OrderItem[],
): CombinedInvoiceGroup => {
  const position = (o: OrderItem) => {
    const index = invoice.orderNos?.indexOf(o.id) ?? -1;
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  const orders = [...members].sort((a, b) => position(a) - position(b));
  return {
    invoice,
    orders,
    totalDsr: sumBy(orders, (o) => o.finalDsr || 0),
    totalPnbp: sumBy(orders, (o) => o.totalPnbpReimbursement || 0),
  };
};

/** Order yang ada di Job Finance, dikelompokkan per invoice gabungan aktif. */
const groupByCombinedInvoice = (orders: OrderItem[]) => {
  const members = new Map<string, OrderItem[]>();
  for (const order of orders) {
    const invoice = activeCombinedInvoice(order);
    if (invoice) {
      members.set(invoice.id, [...(members.get(invoice.id) ?? []), order]);
    }
  }
  return members;
};

/**
 * Baris tabel Job Finance: order dengan invoice gabungan aktif digabung jadi satu baris,
 * di posisi order pertamanya. Order lain tetap satu baris per order.
 */
export const buildBillingRows = (orders: OrderItem[]): BillingRow[] => {
  const members = groupByCombinedInvoice(orders);
  const rows: BillingRow[] = [];
  const placed = new Set<string>();

  for (const order of orders) {
    const invoice = activeCombinedInvoice(order);
    const group = invoice ? members.get(invoice.id) ?? [] : [];
    if (!invoice || group.length < 2) {
      rows.push({ key: order.id, order });
    } else if (!placed.has(invoice.id)) {
      placed.add(invoice.id);
      const combined = toCombinedGroup(invoice, group);
      rows.push({ key: `inv-${invoice.id}`, order: combined.orders[0], combined });
    }
  }
  return rows;
};

// ---------- Filter: jenis invoice, tab status, pencarian ----------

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

const rowOrders = (row: BillingRow) => row.combined?.orders ?? [row.order];

const matchesKind = (row: BillingRow, kind: BillingInvoiceKind) =>
  kind === "all" || (kind === "combined") === Boolean(row.combined);

const matchesTab = (row: BillingRow, tab: BillingTab) => {
  const statuses = TAB_STATUSES[tab] ?? null;
  return !statuses || statuses.includes(row.order.status);
};

/** Jumlah baris per tab, setelah filter jenis invoice (tanpa pencarian). */
export const countBillingRowsByTab = (
  rows: BillingRow[],
  kind: BillingInvoiceKind,
): Record<BillingTab, number> => {
  const ofKind = rows.filter((row) => matchesKind(row, kind));
  return Object.fromEntries(
    BILLING_TABS.map((tab) => [
      tab,
      ofKind.filter((row) => matchesTab(row, tab)).length,
    ]),
  ) as Record<BillingTab, number>;
};

export const filterBillingRows = (
  rows: BillingRow[],
  activeTab: BillingTab,
  searchQuery: string,
  kind: BillingInvoiceKind,
): BillingRow[] => {
  const query = searchQuery.trim().toLowerCase();
  return rows.filter(
    (row) =>
      matchesKind(row, kind) &&
      matchesTab(row, activeTab) &&
      // Baris gabungan cocok kalau salah satu order di dalamnya cocok
      (!query || rowOrders(row).some((o) => matchesSearch(o, query))),
  );
};
