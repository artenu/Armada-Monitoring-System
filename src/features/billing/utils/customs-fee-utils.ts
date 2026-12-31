import type { OrderItem } from "@/types";
import type {
  CustomerContractRate,
  InvoiceLineItemPayload,
} from "@/types/finance/financeTypes";
import { CHARGE_UNIT } from "@/features/billing/constants/billing-constants";

export interface CustomsInvoiceFeeResult {
  kepabeananFee: number;
  cooFee: number;
  docQty: number;
  unit: string;
  cooUnit: string;
  kepabeananUnitPrice: number;
  cooUnitPrice: number;
  isMissingContractRate: boolean;
}

interface FeeQuantities {
  tonase: number;
  docQty: number;
  lumpsumQty: number;
}

/** Tarif kontrak untuk satu jasa, per satuan. */
interface ContractRates {
  perTon?: number;
  lumpsum?: number;
  perDoc?: number;
}

interface FeeLine {
  unitPrice: number;
  fee: number;
  /** Tarif kontrak untuk satuan ini belum diisi. */
  missingContract: boolean;
}

const EMPTY_FEE: FeeLine = { unitPrice: 0, fee: 0, missingContract: false };
const MISSING_CONTRACT: FeeLine = { ...EMPTY_FEE, missingContract: true };

/** Spot: harga satuan × jumlah sesuai satuan (MT, paket, atau dokumen). */
const spotFee = (
  unit: string,
  unitPrice: number,
  qty: FeeQuantities,
): FeeLine => {
  const count =
    unit === CHARGE_UNIT.PER_TON
      ? qty.tonase
      : unit === CHARGE_UNIT.LUMPSUM
        ? qty.lumpsumQty
        : qty.docQty;
  return { unitPrice, fee: Math.round(unitPrice * count), missingContract: false };
};

/** Kontrak: lumpsum dihitung sekali; satuan tanpa tarif ditandai missing. */
const contractFee = (
  unit: string,
  rates: ContractRates,
  qty: FeeQuantities,
): FeeLine => {
  if (unit === CHARGE_UNIT.PER_TON) {
    return rates.perTon === undefined
      ? MISSING_CONTRACT
      : spotFee(unit, rates.perTon, qty);
  }
  if (unit === CHARGE_UNIT.LUMPSUM) {
    return rates.lumpsum === undefined
      ? MISSING_CONTRACT
      : { unitPrice: rates.lumpsum, fee: rates.lumpsum, missingContract: false };
  }
  return rates.perDoc === undefined
    ? MISSING_CONTRACT
    : spotFee(unit, rates.perDoc, qty);
};

/** Tarif kontrak Kepabeanan; kontrak lama hanya punya `kepabeananFee` (per dokumen). */
const kepabeananContractRates = (
  contract: CustomerContractRate | undefined,
): ContractRates => ({
  perTon: contract?.kepabeananPerTon,
  lumpsum: contract?.kepabeananLumpsum,
  perDoc: contract?.kepabeananPerDoc ?? contract?.kepabeananFee,
});

/** Tarif kontrak COO; kontrak lama hanya punya `cooFee` (per dokumen). */
const cooContractRates = (
  contract: CustomerContractRate | undefined,
): ContractRates => ({
  perTon: contract?.cooPerTon,
  lumpsum: contract?.cooLumpsum,
  perDoc: contract?.cooPerDoc ?? contract?.cooFee,
});

/** Harga satuan Kepabeanan spot sesuai satuan yang dipilih di order. */
const spotKepabeananUnitPrice = (order: OrderItem, unit: string): number => {
  if (unit === CHARGE_UNIT.PER_TON) {
    return order.spotRatePerTon ?? order.kepabeananFee ?? 0;
  }
  const spotRate =
    unit === CHARGE_UNIT.LUMPSUM ? order.spotRateLumpsum : order.spotRatePerDoc;
  return spotRate ?? order.kepabeananFee ?? order.spotRateAmount ?? 0;
};

/** Fee Kepabeanan & COO order (COO hanya bila `includeCoo`). */
export const calculateCustomsInvoiceFees = (
  order: OrderItem,
  contract: CustomerContractRate | undefined,
  tonase: number,
): CustomsInvoiceFeeResult => {
  const unit = order.chargeUnit || contract?.chargeUnit || CHARGE_UNIT.PER_DOC;
  const cooUnit =
    order.chargeUnit ||
    contract?.cooChargeUnit ||
    contract?.chargeUnit ||
    CHARGE_UNIT.PER_DOC;
  const qty: FeeQuantities = {
    tonase,
    docQty: Math.max(1, Number(order.spotDocQty) || 1),
    lumpsumQty: Math.max(1, Number(order.spotLumpsumQty) || 1),
  };
  const isSpot = order.rateType === "Spot";

  const kepabeanan = isSpot
    ? spotFee(unit, spotKepabeananUnitPrice(order, unit), qty)
    : contractFee(unit, kepabeananContractRates(contract), qty);

  const coo = !order.includeCoo
    ? EMPTY_FEE
    : isSpot
      ? spotFee(cooUnit, order.cooFee ?? 0, qty)
      : contractFee(cooUnit, cooContractRates(contract), qty);

  return {
    kepabeananFee: kepabeanan.fee,
    cooFee: coo.fee,
    docQty: qty.docQty,
    unit,
    cooUnit,
    kepabeananUnitPrice: kepabeanan.unitPrice,
    cooUnitPrice: coo.unitPrice,
    isMissingContractRate: kepabeanan.missingContract || coo.missingContract,
  };
};

/** Jumlah dan label satuan yang dicetak di baris invoice. */
const lineQuantity = (
  unit: string,
  docQty: number,
  tonase: number,
): { qty: number; unitLabel: string } => {
  if (unit === CHARGE_UNIT.PER_TON) {
    return { qty: tonase > 0 ? tonase : 1, unitLabel: "MT" };
  }
  if (unit === CHARGE_UNIT.LUMPSUM) {
    return { qty: 1, unitLabel: "Paket" };
  }
  return { qty: docQty, unitLabel: "Dokumen" };
};

const customsLineItem = (
  description: string,
  unit: string,
  fee: number,
  unitPrice: number,
  docQty: number,
  tonase: number,
): InvoiceLineItemPayload => {
  const { qty, unitLabel } = lineQuantity(unit, docQty, tonase);
  return {
    description,
    qty,
    unit: unitLabel,
    unitPrice: unitPrice > 0 ? unitPrice : Math.round(fee / Math.max(1, qty)),
    amount: fee,
  };
};

/** Baris invoice Kepabeanan & COO yang dikirim ke server (yang nilainya > 0). */
export const buildCustomsInvoiceLineItems = (
  calc: CustomsInvoiceFeeResult,
  includeCoo: boolean,
  tonase: number,
): InvoiceLineItemPayload[] => {
  const items: InvoiceLineItemPayload[] = [];
  if (calc.kepabeananFee > 0) {
    items.push(
      customsLineItem(
        "Jasa Pengawasan Kepabeanan",
        calc.unit,
        calc.kepabeananFee,
        calc.kepabeananUnitPrice,
        calc.docQty,
        tonase,
      ),
    );
  }
  if (includeCoo && calc.cooFee > 0) {
    items.push(
      customsLineItem(
        "Fee COO",
        calc.cooUnit,
        calc.cooFee,
        calc.cooUnitPrice,
        calc.docQty,
        tonase,
      ),
    );
  }
  return items;
};
