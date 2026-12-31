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

/** Kode item di lembar invoice/proforma */
export const SLIP_ITEM_CODE = {
  PBM: "1001",
  MOORING: "1002",
  FENDER: "1003",
  FENDER_MOORING: "1002/1003",
  /** Jasa pengurusan dokumen (RKBM, Kepabeanan, COO) */
  DOCUMENT_SERVICE: "2.009",
  PNBP: "2.010",
} as const;

/** Tarif PBM cadangan (Rp/MT) untuk order lama tanpa tarif. */
const DEFAULT_PBM_RATE_PER_TON = 250;

/** Angka & pihak tertagih yang dicetak di lembar invoice satu order. */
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

/** Baris reimburse PNBP: dicetak miring, tanpa harga satuan, tanpa pajak. */
export const pnbpReimburseLine = ({
  key,
  description,
  volumeText,
  amount,
}: Pick<
  InvoiceSlipLineItem,
  "key" | "description" | "volumeText" | "amount"
>): InvoiceSlipLineItem => ({
  key,
  code: SLIP_ITEM_CODE.PNBP,
  description,
  italic: true,
  muted: true,
  volumeText,
  unitPriceText: "-",
  amount,
});

// ---------- Baris per bagian invoice ----------

type LineBuilder = (
  order: OrderItem,
  slipData: InvoiceSlipData,
) => InvoiceSlipLineItem[];

const pbmLines: LineBuilder = (order, { isPbm, tonase, rate, jasaPbm }) =>
  isPbm && jasaPbm
    ? [
        {
          key: "pbm",
          code: SLIP_ITEM_CODE.PBM,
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
        },
      ]
    : [];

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

const rkbmLines: LineBuilder = (order) => {
  if (!order.rkbmFee) {
    return [];
  }
  const docs = countRkbmDocs(order);
  return [
    {
      key: "rkbm",
      code: SLIP_ITEM_CODE.DOCUMENT_SERVICE,
      description: `Fee Pengurusan Dokumen RKBM${order.rkbmType ? ` (${order.rkbmType})` : ""}`,
      volumeText: `${docs} Dok`,
      unitPriceText: formatRupiah(Math.round(order.rkbmFee / docs)),
      amount: order.rkbmFee,
    },
  ];
};

/** Jenis PNBP yang ditagih ulang ke customer, urut sesuai cetakan. */
const PNBP_KINDS: {
  key: string;
  amount: (order: OrderItem) => number | undefined;
  description: (order: OrderItem) => string;
  /** true = volume dicetak sebagai tonase; false = "1 Paket" */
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

const pnbpLines: LineBuilder = (order, { tonase }) =>
  PNBP_KINDS.flatMap((kind) => {
    const amount = kind.amount(order);
    return amount
      ? [
          pnbpReimburseLine({
            key: kind.key,
            description: kind.description(order),
            volumeText: kind.perTonnage ? formatTonnage(tonase) : "1 Paket",
            amount,
          }),
        ]
      : [];
  });

/** Kepabeanan & COO: per dokumen kecuali satuannya diatur lain. */
const customsLines: LineBuilder = (order) => {
  const isPerDoc =
    (order.chargeUnit || CHARGE_UNIT.PER_DOC) === CHARGE_UNIT.PER_DOC;
  const qty = isPerDoc ? Math.max(1, Number(order.spotDocQty) || 1) : 1;
  const services = [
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
  return services.flatMap(({ key, fee, description }) =>
    fee
      ? [
          {
            key,
            code: SLIP_ITEM_CODE.DOCUMENT_SERVICE,
            description,
            volumeText: isPerDoc ? `${qty} Dokumen` : "1 Paket",
            unitPriceText: formatRupiah(Math.round(fee / qty)),
            amount: fee,
          },
        ]
      : [],
  );
};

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

const fenderMooringLines: LineBuilder = (order, { isFenderMooring, tonase }) => {
  if (!isFenderMooring) {
    return [];
  }
  // Data lama: hanya ada satu fee gabungan fender & mooring
  if (!order.fenderFee && !order.mooringFee) {
    return order.fenderMooringFee
      ? [
          {
            key: "fender-mooring",
            code: SLIP_ITEM_CODE.FENDER_MOORING,
            description: "Jasa Fender & Mooring Kapal",
            volumeText: "1 Paket",
            unitPriceText: formatRupiah(order.fenderMooringFee),
            amount: order.fenderMooringFee,
          },
        ]
      : [];
  }

  const volumeText = isChargedPerTon(tonase, order.chargeUnit)
    ? formatTonnage(tonase)
    : "1 Paket";
  const services = [
    { key: "fender", code: SLIP_ITEM_CODE.FENDER, description: "Jasa Fender", fee: order.fenderFee },
    { key: "mooring", code: SLIP_ITEM_CODE.MOORING, description: "Jasa Mooring", fee: order.mooringFee },
  ];
  return services.flatMap(({ key, code, description, fee }) =>
    fee
      ? [
          {
            key,
            code,
            description,
            volumeText,
            unitPriceText: fenderMooringUnitPrice(fee, tonase, order.chargeUnit),
            amount: fee,
          },
        ]
      : [],
  );
};

/** Urutan bagian di lembar invoice: jasa PBM, RKBM, PNBP, Kepabeanan/COO, Fender/Mooring. */
const SLIP_SECTIONS: LineBuilder[] = [
  pbmLines,
  rkbmLines,
  pnbpLines,
  customsLines,
  fenderMooringLines,
];

/** Baris rincian lembar invoice/proforma satu order. */
export const buildInvoiceSlipLineItems = (
  order: OrderItem,
  slipData: InvoiceSlipData,
): InvoiceSlipLineItem[] =>
  SLIP_SECTIONS.flatMap((section) => section(order, slipData));
