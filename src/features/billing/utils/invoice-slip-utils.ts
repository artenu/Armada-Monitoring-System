import { formatRupiah } from "@/utils/formatters";
import {
  isFenderMooringService,
  isPbmService,
} from "@/data/service-constants";
import type { OrderItem } from "@/types";
import type { InvoiceSlipLineItem } from "@/types/finance/financeTypes";
import {
  CHARGE_UNIT,
  PPN_RATE,
} from "@/features/billing/constants/billing-constants";
import { findMasterCustomer } from "@/features/billing/utils/invoice-number-utils";
import {
  FENDER_MOORING_PER_TON_MAX,
  isChargedPerTon,
} from "@/features/billing/utils/fender-mooring-fee-utils";

/** Tarif PBM cadangan (Rp/MT) untuk order lama tanpa tarif. */
const DEFAULT_PBM_RATE_PER_TON = 250;

export const computeInvoiceSlipData = (order: OrderItem) => {
  const isPbm = isPbmService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const isGsbEntity = isPbm || isFenderMooring;
  const tonase = order.finalDsr || order.estimatedTonnage || 0;
  const rate = order.ratePerTon || DEFAULT_PBM_RATE_PER_TON;
  const jasaPbm =
    order.subtotalJasa && isPbm ? order.subtotalJasa : Math.round(tonase * rate);
  const rkbmFee = order.rkbmFee || 0;
  const subtotalJasa = order.subtotalJasa || jasaPbm + rkbmFee;
  const ppn =
    order.ppnAmount !== undefined
      ? order.ppnAmount
      : Math.floor(subtotalJasa * PPN_RATE);
  // Hanya invoice lama yang punya potongan PPh 23; invoice baru tidak menghitungnya
  const pph23 = order.pph23Amount ?? 0;
  const totalPnbp = order.totalPnbpReimbursement || 0;
  const grandTotal =
    order.totalInvoice || subtotalJasa + ppn - pph23 + totalPnbp;

  const billedCustomerItem = findMasterCustomer(order.customer);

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
    billedCustomerItem,
    billToName: billedCustomerItem?.namaLengkap || order.customer,
    billToAddress: order.billedToAddress || billedCustomerItem?.alamat || "",
    termsText: order.invoiceTerms || (isGsbEntity ? "C.O.D" : "Net 30"),
  };
};

export type InvoiceSlipData = ReturnType<typeof computeInvoiceSlipData>;

const formatTonnage = (tonase: number) => `${tonase.toLocaleString("id-ID")} MT`;

/** Jumlah dokumen RKBM yang ditagih, sesuai jenis RKBM. */
const countRkbmDocs = (order: OrderItem): number => {
  if (order.rkbmType === "Muat & Bongkar") {
    return (order.rkbmMuatDocQty || 1) + (order.rkbmBongkarDocQty || 1);
  }
  if (order.rkbmType === "Bongkar") {
    return order.rkbmBongkarDocQty || order.spotDocQty || 1;
  }
  return order.rkbmMuatDocQty || order.spotDocQty || 1;
};

/** Baris reimburse PNBP, dicetak miring tanpa harga satuan. */
const PNBP_LINES: {
  key: string;
  amount: (order: OrderItem) => number | undefined;
  description: (order: OrderItem) => string;
  perTonnage: boolean;
}[] = [
  {
    key: "pnbp-barang",
    amount: (o) => o.pnbpBarangAmount,
    description: (o) =>
      `Reimburse PNBP Jasa Barang (${o.activityType || "Domestik"})`,
    perTonnage: true,
  },
  {
    key: "pnbp-pengawasan",
    amount: (o) => o.pnbpPengawasanAmount,
    description: () => "Reimburse PNBP Pengawasan Bongkar Muat",
    perTonnage: true,
  },
  {
    key: "pnbp-pbm",
    amount: (o) => o.pnbpJasaPbmAmount,
    description: () => "Reimburse PNBP Jasa PBM",
    perTonnage: true,
  },
  {
    key: "pnbp-alat",
    amount: (o) => o.pnbpAlatBeratAmount,
    description: () => "Reimburse PNBP Alat Berat",
    perTonnage: false,
  },
];

/** Harga satuan fender/mooring: per MT kalau total masih wajar per MT. */
const fenderMooringUnitPrice = (
  fee: number,
  tonase: number,
  chargeUnit?: string,
): string =>
  isChargedPerTon(tonase, chargeUnit) &&
  fee / tonase <= FENDER_MOORING_PER_TON_MAX
    ? formatRupiah(Math.round(fee / tonase))
    : formatRupiah(fee);

export const buildInvoiceSlipLineItems = (
  order: OrderItem,
  slipData: InvoiceSlipData,
): InvoiceSlipLineItem[] => {
  const { isPbm, isFenderMooring, tonase, rate, jasaPbm } = slipData;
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
        order.chargeUnit === CHARGE_UNIT.LUMPSUM
          ? "1 Paket"
          : formatTonnage(tonase),
      unitPriceText: formatRupiah(rate),
      amount: jasaPbm,
    });
  }

  if (order.rkbmFee) {
    const docs = countRkbmDocs(order);
    items.push({
      key: "rkbm",
      code: "2.009",
      description: `Fee Pengurusan Dokumen RKBM${order.rkbmType ? ` (${order.rkbmType})` : ""}`,
      volumeText: `${docs} Dok`,
      unitPriceText: formatRupiah(Math.round(order.rkbmFee / docs)),
      amount: order.rkbmFee,
    });
  }

  for (const line of PNBP_LINES) {
    const amount = line.amount(order);
    if (amount) {
      items.push({
        key: line.key,
        code: "2.010",
        description: line.description(order),
        italic: true,
        muted: true,
        volumeText: line.perTonnage ? formatTonnage(tonase) : "1 Paket",
        unitPriceText: "-",
        amount,
      });
    }
  }

  // Kepabeanan & COO: per dokumen kecuali satuannya diatur lain
  const isPerDoc =
    (order.chargeUnit || CHARGE_UNIT.PER_DOC) === CHARGE_UNIT.PER_DOC;
  const customsQty = isPerDoc ? Math.max(1, Number(order.spotDocQty) || 1) : 1;
  const customsLines = [
    {
      key: "kepabeanan",
      fee: order.kepabeananFee,
      description: "Jasa Pengurusan Dokumen Kepabeanan (Customs Clearance)",
    },
    {
      key: "coo",
      fee: order.cooFee,
      description: "Jasa Pengurusan Certificate of Origin (COO / SKA)",
    },
  ];
  for (const { key, fee, description } of customsLines) {
    if (fee) {
      items.push({
        key,
        code: "2.009",
        description,
        volumeText: isPerDoc ? `${customsQty} Dokumen` : "1 Paket",
        unitPriceText: formatRupiah(Math.round(fee / customsQty)),
        amount: fee,
      });
    }
  }

  if (!isFenderMooring) {
    return items;
  }

  const fenderMooringVolume = isChargedPerTon(tonase, order.chargeUnit)
    ? formatTonnage(tonase)
    : "1 Paket";
  const fenderMooringLines = [
    { key: "fender", code: "1003", description: "Jasa Fender", fee: order.fenderFee },
    { key: "mooring", code: "1002", description: "Jasa Mooring", fee: order.mooringFee },
  ];
  for (const { key, code, description, fee } of fenderMooringLines) {
    if (fee) {
      items.push({
        key,
        code,
        description,
        volumeText: fenderMooringVolume,
        unitPriceText: fenderMooringUnitPrice(fee, tonase, order.chargeUnit),
        amount: fee,
      });
    }
  }

  // Data lama: hanya ada satu fee gabungan fender & mooring
  if (!order.fenderFee && !order.mooringFee && order.fenderMooringFee) {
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
