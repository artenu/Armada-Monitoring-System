import { formatRupiah } from "@/utils/formatters";
import { readMasterStore } from "@/data/master-storage";
import { calculatePnbp, resolvePnbpTargetPort } from "@/data/pricing-data";
import {
  isFenderMooringService,
  isPbmService,
} from "@/data/service-constants";
import type { BillingTab, OrderItem } from "@/types";
import type {
  InvoiceSlipLineItem,
  InvoiceSummaryReportData,
} from "@/types/finance/financeTypes";

const BILLING_ELIGIBLE_STATUSES = new Set([
  "Siap Ditagihkan",
  "Menunggu Pembayaran",
  "Terkirim",
  "Diterima",
  "Lunas",
]);

export const getBillingOrders = (orders: OrderItem[]): OrderItem[] =>
  orders.filter((o) => BILLING_ELIGIBLE_STATUSES.has(o.status));

export const computeBillingStats = (billingOrders: OrderItem[]) => {
  const sumAmount = (list: OrderItem[]) =>
    list.reduce((sum, o) => sum + (o.totalInvoice || o.subtotalJasa || 0), 0);

  const readyToBill = billingOrders.filter(
    (o) => o.status === "Siap Ditagihkan",
  );
  const sent = billingOrders.filter(
    (o) => o.status === "Terkirim" || o.status === "Menunggu Pembayaran",
  );
  const received = billingOrders.filter((o) => o.status === "Diterima");
  const paid = billingOrders.filter((o) => o.status === "Lunas");

  return {
    readyToBillCount: readyToBill.length,
    sentCount: sent.length,
    sentTotal: sumAmount(sent),
    receivedCount: received.length,
    receivedTotal: sumAmount(received),
    paidCount: paid.length,
    paidTotal: sumAmount(paid),
  };
};

export const filterBillingOrders = (
  billingOrders: OrderItem[],
  activeTab: BillingTab,
  searchQuery: string,
): OrderItem[] => {
  const byTab = billingOrders.filter((o) => {
    switch (activeTab) {
      case "ready_to_bill":
        return o.status === "Siap Ditagihkan";
      case "pending_payment":
        return o.status === "Menunggu Pembayaran";
      case "sent":
        return o.status === "Terkirim" || o.status === "Menunggu Pembayaran";
      case "received":
        return o.status === "Diterima";
      case "paid":
        return o.status === "Lunas";
      case "all":
      default:
        return true;
    }
  });

  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return byTab;
  }

  return byTab.filter(
    (o) =>
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      (o.vessel || "").toLowerCase().includes(q) ||
      (o.bargeNomination || "").toLowerCase().includes(q) ||
      (o.invoiceNo || "").toLowerCase().includes(q) ||
      (o.contractNo || "").toLowerCase().includes(q),
  );
};

export const formatInvoiceDateDdMmYyyy = (isoDate: string): string => {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    return `${parts[2]}${parts[1]}${parts[0]}`;
  }
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = String(now.getFullYear());
  return `${dd}${mm}${yyyy}`;
};

export const resolveCustomerCode = (
  customerName: string,
  fallbackContractId?: string,
): string => {
  const customers = readMasterStore().customer || [];
  const q = customerName.trim().toLowerCase();
  const matched = customers.find(
    (c) =>
      c.nama.trim().toLowerCase() === q ||
      c.kode.trim().toLowerCase() === q ||
      c.namaLengkap?.trim().toLowerCase() === q,
  );
  if (matched?.kode) {
    return matched.kode.toUpperCase();
  }
  if (fallbackContractId) {
    return fallbackContractId.toUpperCase();
  }
  const tokens = customerName.trim().split(/\s+/);
  return (tokens[tokens.length - 1] || "CUST").toUpperCase();
};

export const buildDefaultInvoiceNo = ({
  orderId,
  invoiceDate,
  customerName,
  contractCustomerId,
  entitySuffix,
}: {
  orderId: string;
  invoiceDate: string;
  customerName: string;
  contractCustomerId?: string;
  entitySuffix: "GSB" | "ALI";
}): string => {
  const seq = orderId.replace(/\D/g, "").slice(-3).padStart(3, "0");
  const ddmmyyyy = formatInvoiceDateDdMmYyyy(invoiceDate);
  const custCode = resolveCustomerCode(customerName, contractCustomerId);
  return `${seq}/${ddmmyyyy}/${custCode}/${entitySuffix}`;
};

export const estimateOrderBillingAmount = (order: OrderItem): number =>
  order.totalInvoice ||
  order.subtotalJasa ||
  (order.estimatedTonnage && order.ratePerTon
    ? order.estimatedTonnage * order.ratePerTon
    : 0);

export const computeInvoiceSummaryReport = (
  orders: OrderItem[],
): InvoiceSummaryReportData => {
  const uninvoicedOrders = orders.filter((o) => o.status === "Siap Ditagihkan");
  const invoicedOrders = orders.filter(
    (o) =>
      o.status === "Terkirim" ||
      o.status === "Diterima" ||
      o.status === "Lunas" ||
      o.status === "Menunggu Pembayaran",
  );

  const totalUninvoicedCount = uninvoicedOrders.length;
  const totalUninvoicedEstimated = uninvoicedOrders.reduce(
    (sum, o) => sum + estimateOrderBillingAmount(o),
    0,
  );

  const totalInvoicedCount = invoicedOrders.length;
  const totalInvoicedAmount = invoicedOrders.reduce(
    (sum, o) => sum + (o.totalInvoice || o.subtotalJasa || 0),
    0,
  );

  const paidOrders = invoicedOrders.filter((o) => o.status === "Lunas");
  const totalPaidAmount = paidOrders.reduce(
    (sum, o) => sum + (o.totalInvoice || o.subtotalJasa || 0),
    0,
  );

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    uninvoicedOrders,
    invoicedOrders,
    paidOrders,
    totalUninvoicedCount,
    totalUninvoicedEstimated,
    totalInvoicedCount,
    totalInvoicedAmount,
    totalPaidAmount,
    todayStr,
  };
};

export const computeInvoiceSlipData = (order: OrderItem) => {
  const isPbm = isPbmService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const isGsbEntity = isPbm || isFenderMooring;
  const tonase = order.finalDsr || order.estimatedTonnage || 0;
  const rate = order.ratePerTon || 250;
  const jasaPbm =
    order.subtotalJasa && isPbm ? order.subtotalJasa : Math.round(tonase * rate);
  const rkbmFee = order.rkbmFee || 0;
  const subtotalJasa = order.subtotalJasa || jasaPbm + rkbmFee;
  const ppn =
    order.ppnAmount !== undefined
      ? order.ppnAmount
      : Math.floor(subtotalJasa * 0.11);
  const pph23 =
    order.pph23Amount !== undefined
      ? order.pph23Amount
      : order.includePph23
        ? Math.floor(subtotalJasa * 0.02)
        : 0;
  const totalPnbp = order.totalPnbpReimbursement || 0;
  const grandTotal =
    order.totalInvoice || subtotalJasa + ppn - pph23 + totalPnbp;
  const pnbpRef = calculatePnbp(
    order.activityType || "Domestik",
    tonase,
    resolvePnbpTargetPort({
      pod: order.pod,
      pol: order.pol,
      kegiatanLokasi: order.kegiatanLokasi,
    }),
    { shipmentType: order.shipmentType },
  );

  const billedCustomerItem = (readMasterStore().customer || []).find((c) => {
    const q = order.customer.trim().toLowerCase();
    return (
      c.nama.trim().toLowerCase() === q ||
      c.kode.trim().toLowerCase() === q ||
      c.namaLengkap?.trim().toLowerCase() === q
    );
  });

  const billToName = billedCustomerItem?.namaLengkap || order.customer;
  const billToAddress =
    order.billedToAddress || billedCustomerItem?.alamat || "";
  const termsText =
    order.invoiceTerms || (isGsbEntity ? "C.O.D" : "Net 30");

  return {
    isPbm,
    isFenderMooring,
    isGsbEntity,
    tonase,
    rate,
    jasaPbm,
    rkbmFee,
    subtotalJasa,
    ppn,
    pph23,
    totalPnbp,
    grandTotal,
    pnbpRef,
    billedCustomerItem,
    billToName,
    billToAddress,
    termsText,
  };
};

const formatFenderMooringSlipUnitPrice = (
  fee: number | undefined,
  tonase: number,
  chargeUnit?: string,
): string => {
  const val = fee || 0;
  if (tonase > 0 && chargeUnit !== "/Lumpsum" && val / tonase <= 5000) {
    return formatRupiah(Math.round(val / tonase));
  }
  return formatRupiah(val);
};

export const buildInvoiceSlipLineItems = (
  order: OrderItem,
  slipData: ReturnType<typeof computeInvoiceSlipData>,
): InvoiceSlipLineItem[] => {
  const { isPbm, isFenderMooring, tonase, rate, jasaPbm, pnbpRef } = slipData;
  const items: InvoiceSlipLineItem[] = [];

  if (isPbm && jasaPbm) {
    items.push({
      key: "pbm",
      code: "1001",
      description: `Jasa Bongkar Muat (${order.shipmentType || "Batu Bara"}) - Final DSR`,
      subDescription: order.kursFinal
        ? `Kurs $ ${order.kursFinal.toLocaleString("id-ID")} ($${order.pbmUsdRatePerTon ?? 0.75}/MT)`
        : undefined,
      volumeText:
        order.chargeUnit === "/Lumpsum"
          ? "1 Paket"
          : `${tonase.toLocaleString("id-ID")} MT`,
      unitPriceText: formatRupiah(rate),
      amount: jasaPbm,
    });
  }

  if (order.rkbmFee) {
    const totalRkbmDocs =
      order.rkbmType === "Muat & Bongkar"
        ? (order.rkbmMuatDocQty || 1) + (order.rkbmBongkarDocQty || 1)
        : order.rkbmType === "Bongkar"
          ? order.rkbmBongkarDocQty || order.spotDocQty || 1
          : order.rkbmMuatDocQty || order.spotDocQty || 1;
    items.push({
      key: "rkbm",
      code: "2.009",
      description: `Fee Pengurusan Dokumen RKBM${order.rkbmType ? ` (${order.rkbmType})` : ""}`,
      volumeText: `${totalRkbmDocs} Dok`,
      unitPriceText: formatRupiah(Math.round(order.rkbmFee / totalRkbmDocs)),
      amount: order.rkbmFee,
    });
  }

  if (order.pnbpBarangAmount) {
    items.push({
      key: "pnbp-barang",
      code: "2.010",
      description: `Reimburse PNBP Jasa Barang (${order.activityType || "Domestik"})`,
      italic: true,
      muted: true,
      volumeText: `${tonase.toLocaleString("id-ID")} MT`,
      unitPriceText: "-",
      amount: order.pnbpBarangAmount,
    });
  }

  if (isPbm && order.pnbpPengawasanAmount) {
    items.push({
      key: "pnbp-pengawasan",
      code: "2.010",
      description: `Reimburse PNBP Pengawasan Bongkar Muat (@ Rp ${pnbpRef.ratePengawasan.toLocaleString("id-ID")}/MT)`,
      italic: true,
      muted: true,
      volumeText: `${tonase.toLocaleString("id-ID")} MT`,
      unitPriceText: "-",
      amount: order.pnbpPengawasanAmount,
    });
  }

  if (order.pnbpJasaPbmAmount) {
    items.push({
      key: "pnbp-pbm",
      code: "2.010",
      description: `Reimburse PNBP Jasa PBM (@ Rp ${pnbpRef.ratePbm.toLocaleString("id-ID")}/MT)`,
      italic: true,
      muted: true,
      volumeText: `${tonase.toLocaleString("id-ID")} MT`,
      unitPriceText: "-",
      amount: order.pnbpJasaPbmAmount,
    });
  }

  if (order.pnbpAlatBeratAmount) {
    items.push({
      key: "pnbp-alat",
      code: "2.010",
      description: "Reimburse PNBP Alat Berat",
      italic: true,
      muted: true,
      volumeText: "1 Paket",
      unitPriceText: "-",
      amount: order.pnbpAlatBeratAmount,
    });
  }

  const customsQty = Math.max(1, Number(order.spotDocQty) || 1);
  if (order.kepabeananFee) {
    const isPerDoc = (order.chargeUnit || "/Document") === "/Document";
    const unitQty = isPerDoc ? customsQty : 1;
    const unitPrice = Math.round(order.kepabeananFee / unitQty);
    items.push({
      key: "kepabeanan",
      code: "2.009",
      description: "Jasa Pengurusan Dokumen Kepabeanan (Customs Clearance)",
      volumeText: isPerDoc ? `${unitQty} Dokumen` : "1 Paket",
      unitPriceText: formatRupiah(unitPrice),
      amount: order.kepabeananFee,
    });
  }

  if (order.cooFee) {
    const isPerDoc = (order.chargeUnit || "/Document") === "/Document";
    const unitQty = isPerDoc ? customsQty : 1;
    const unitPrice = Math.round(order.cooFee / unitQty);
    items.push({
      key: "coo",
      code: "2.009",
      description: "Jasa Pengurusan Certificate of Origin (COO / SKA)",
      volumeText: isPerDoc ? `${unitQty} Dokumen` : "1 Paket",
      unitPriceText: formatRupiah(unitPrice),
      amount: order.cooFee,
    });
  }

  if (isFenderMooring && order.fenderFee) {
    items.push({
      key: "fender",
      code: "1003",
      description: "Jasa Fender",
      volumeText:
        tonase > 0 && order.chargeUnit !== "/Lumpsum"
          ? `${tonase.toLocaleString("id-ID")} MT`
          : "1 Paket",
      unitPriceText: formatFenderMooringSlipUnitPrice(
        order.fenderFee,
        tonase,
        order.chargeUnit,
      ),
      amount: order.fenderFee,
    });
  }

  if (isFenderMooring && order.mooringFee) {
    items.push({
      key: "mooring",
      code: "1002",
      description: "Jasa Mooring",
      volumeText:
        tonase > 0 && order.chargeUnit !== "/Lumpsum"
          ? `${tonase.toLocaleString("id-ID")} MT`
          : "1 Paket",
      unitPriceText: formatFenderMooringSlipUnitPrice(
        order.mooringFee,
        tonase,
        order.chargeUnit,
      ),
      amount: order.mooringFee,
    });
  }

  if (
    isFenderMooring &&
    !order.fenderFee &&
    !order.mooringFee &&
    order.fenderMooringFee
  ) {
    items.push({
      key: "fender-mooring",
      code: "1002/1003",
      description: "Jasa Fender & Mooring Kapal",
      volumeText: "1 Paket",
      unitPriceText: formatRupiah(order.fenderMooringFee),
      amount: order.fenderMooringFee,
    });
  }

  return items;
};
