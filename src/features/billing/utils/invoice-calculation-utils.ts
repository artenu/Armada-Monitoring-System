import type { OrderItem } from "@/types";
import type {
  CustomerContractRate,
  InvoiceLineItemPayload,
} from "@/types/finance/financeTypes";

export const calculateRkbmInvoiceFee = (
  order: OrderItem,
  contract: CustomerContractRate | undefined,
  tonase: number,
): number => {
  if (
    order.rkbmFee !== undefined &&
    !order.rkbmMuatChargeUnit &&
    !order.rkbmBongkarChargeUnit
  ) {
    return order.rkbmFee;
  }

  const isSpot = order.rateType === "Spot";
  const isSpotSingle = isSpot && order.rkbmType !== "Muat & Bongkar";
  const spotPerTon = order.spotRatePerTon ?? order.customRatePerTon;
  const spotPerDocRate = order.spotRatePerDoc;
  const muatDocQty =
    order.rkbmMuatDocQty ??
    (order.rkbmType !== "Bongkar" ? order.spotDocQty : undefined) ??
    1;
  const bongkarDocQty =
    order.rkbmBongkarDocQty ??
    (order.rkbmType === "Bongkar" ? order.spotDocQty : undefined) ??
    1;
  const spotLumpsumTotal = order.spotRateLumpsum
    ? order.spotRateLumpsum * (order.spotLumpsumQty || 1)
    : undefined;

  if (
    isSpotSingle &&
    order.spotRateAmount &&
    !order.rkbmMuatPerTon &&
    !order.rkbmMuatFee &&
    !order.rkbmMuatLumpsum &&
    !order.rkbmBongkarPerTon &&
    !order.rkbmBongkarFee &&
    !order.rkbmBongkarLumpsum &&
    !spotPerTon &&
    !spotPerDocRate &&
    !spotLumpsumTotal
  ) {
    return order.spotRateAmount;
  }

  let calculatedMuat: number;
  const muatUnit = order.rkbmMuatChargeUnit || order.chargeUnit || "/Document";
  if (muatUnit === "/MT") {
    const rateMuatMt =
      order.rkbmMuatPerTon ??
      (isSpotSingle ? spotPerTon : undefined) ??
      (!isSpot ? contract?.rkbmMuatPerTon : undefined) ??
      250;
    calculatedMuat = Math.round(tonase * rateMuatMt);
  } else if (muatUnit === "/Lumpsum") {
    calculatedMuat =
      order.rkbmMuatLumpsum ??
      (isSpotSingle ? spotLumpsumTotal : undefined) ??
      (!isSpot ? contract?.rkbmMuatLumpsum : undefined) ??
      15000000;
  } else {
    const muatDocRate =
      order.rkbmMuatFee ??
      order.rkbmMuatPerDoc ??
      (isSpotSingle ? spotPerDocRate : undefined) ??
      (!isSpot
        ? contract?.rkbmMuatPerDoc ??
          (order.polJettyType === "Public"
            ? contract?.rkbmMuatPublicFee
            : contract?.rkbmMuatPrivateFee)
        : undefined) ??
      350000;
    calculatedMuat = Math.round(muatDocRate * muatDocQty);
  }

  let calculatedBongkar: number;
  const bongkarUnit =
    order.rkbmBongkarChargeUnit || order.chargeUnit || "/Document";
  if (bongkarUnit === "/MT") {
    const rateBongkarMt =
      order.rkbmBongkarPerTon ??
      (isSpotSingle ? spotPerTon : undefined) ??
      (!isSpot ? contract?.rkbmBongkarPerTon : undefined) ??
      50;
    calculatedBongkar = Math.round(tonase * rateBongkarMt);
  } else if (bongkarUnit === "/Lumpsum") {
    calculatedBongkar =
      order.rkbmBongkarLumpsum ??
      (isSpotSingle ? spotLumpsumTotal : undefined) ??
      (!isSpot ? contract?.rkbmBongkarLumpsum : undefined) ??
      15000000;
  } else {
    const bongkarDocRate =
      order.rkbmBongkarFee ??
      order.rkbmBongkarPerDoc ??
      (isSpotSingle ? spotPerDocRate : undefined) ??
      (!isSpot
        ? contract?.rkbmBongkarPerDoc ?? contract?.rkbmBongkarFee
        : undefined) ??
      500000;
    calculatedBongkar = Math.round(bongkarDocRate * bongkarDocQty);
  }

  if (order.rkbmType === "Bongkar") {
    return calculatedBongkar;
  }
  if (order.rkbmType === "Muat & Bongkar") {
    return calculatedMuat + calculatedBongkar;
  }
  return calculatedMuat;
};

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

const resolveUnitQtyAndLabel = (
  unit: string,
  docQty: number,
  tonase: number,
): { qty: number; unitLabel: string } => {
  if (unit === "/MT") {
    return { qty: tonase > 0 ? tonase : 1, unitLabel: "MT" };
  }
  if (unit === "/Lumpsum") {
    return { qty: 1, unitLabel: "Paket" };
  }
  return { qty: docQty, unitLabel: "Dokumen" };
};

export const calculateCustomsInvoiceFees = (
  order: OrderItem,
  contract: CustomerContractRate | undefined,
  tonase: number,
): CustomsInvoiceFeeResult => {
  const unit = order.chargeUnit || contract?.chargeUnit || "/Document";
  const cooUnit =
    order.chargeUnit || contract?.cooChargeUnit || contract?.chargeUnit || "/Document";
  const docQty = Math.max(1, Number(order.spotDocQty) || 1);
  const lumpsumQty = Math.max(1, Number(order.spotLumpsumQty) || 1);
  const isSpot = order.rateType === "Spot";

  let kepabeananUnitPrice = 0;
  let kepabeananFee = 0;
  let missingKepContract = false;

  if (isSpot) {
    if (unit === "/MT") {
      kepabeananUnitPrice = order.spotRatePerTon ?? order.kepabeananFee ?? 0;
      kepabeananFee = Math.round(tonase * kepabeananUnitPrice);
    } else if (unit === "/Lumpsum") {
      kepabeananUnitPrice =
        order.spotRateLumpsum ??
        order.kepabeananFee ??
        order.spotRateAmount ??
        0;
      kepabeananFee = Math.round(kepabeananUnitPrice * lumpsumQty);
    } else {
      kepabeananUnitPrice =
        order.spotRatePerDoc ??
        order.kepabeananFee ??
        order.spotRateAmount ??
        0;
      kepabeananFee = Math.round(kepabeananUnitPrice * docQty);
    }
  } else if (unit === "/MT") {
    if (contract?.kepabeananPerTon !== undefined) {
      kepabeananUnitPrice = contract.kepabeananPerTon;
      kepabeananFee = Math.round(tonase * contract.kepabeananPerTon);
    } else {
      missingKepContract = true;
    }
  } else if (unit === "/Lumpsum") {
    if (contract?.kepabeananLumpsum !== undefined) {
      kepabeananUnitPrice = contract.kepabeananLumpsum;
      kepabeananFee = contract.kepabeananLumpsum;
    } else {
      missingKepContract = true;
    }
  } else {
    const contractDocRate = contract?.kepabeananPerDoc ?? contract?.kepabeananFee;
    if (contractDocRate !== undefined) {
      kepabeananUnitPrice = contractDocRate;
      kepabeananFee = Math.round(contractDocRate * docQty);
    } else {
      missingKepContract = true;
    }
  }

  let cooUnitPrice = 0;
  let cooFee = 0;
  let missingCooContract = false;

  if (order.includeCoo) {
    if (isSpot) {
      cooUnitPrice = order.cooFee ?? 0;
      if (cooUnit === "/MT") {
        cooFee = Math.round(tonase * cooUnitPrice);
      } else if (cooUnit === "/Lumpsum") {
        cooFee = Math.round(cooUnitPrice * lumpsumQty);
      } else {
        cooFee = Math.round(cooUnitPrice * docQty);
      }
    } else if (cooUnit === "/MT") {
      if (contract?.cooPerTon !== undefined) {
        cooUnitPrice = contract.cooPerTon;
        cooFee = Math.round(tonase * contract.cooPerTon);
      } else {
        missingCooContract = true;
      }
    } else if (cooUnit === "/Lumpsum") {
      if (contract?.cooLumpsum !== undefined) {
        cooUnitPrice = contract.cooLumpsum;
        cooFee = contract.cooLumpsum;
      } else {
        missingCooContract = true;
      }
    } else {
      const contractCooRate = contract?.cooPerDoc ?? contract?.cooFee;
      if (contractCooRate !== undefined) {
        cooUnitPrice = contractCooRate;
        cooFee = Math.round(contractCooRate * docQty);
      } else {
        missingCooContract = true;
      }
    }
  }

  return {
    kepabeananFee,
    cooFee,
    docQty,
    unit,
    cooUnit,
    kepabeananUnitPrice,
    cooUnitPrice,
    isMissingContractRate: missingKepContract || missingCooContract,
  };
};

export const buildCustomsInvoiceLineItems = (
  calc: CustomsInvoiceFeeResult,
  includeCoo: boolean,
  tonase: number,
): InvoiceLineItemPayload[] => {
  const items: InvoiceLineItemPayload[] = [];
  if (calc.kepabeananFee > 0) {
    const { qty, unitLabel } = resolveUnitQtyAndLabel(
      calc.unit,
      calc.docQty,
      tonase,
    );
    items.push({
      description: "Jasa Pengawasan Kepabeanan",
      qty,
      unit: unitLabel,
      unitPrice:
        calc.kepabeananUnitPrice > 0
          ? calc.kepabeananUnitPrice
          : Math.round(calc.kepabeananFee / Math.max(1, qty)),
      amount: calc.kepabeananFee,
    });
  }
  if (includeCoo && calc.cooFee > 0) {
    const { qty, unitLabel } = resolveUnitQtyAndLabel(
      calc.cooUnit,
      calc.docQty,
      tonase,
    );
    items.push({
      description: "Fee COO",
      qty,
      unit: unitLabel,
      unitPrice:
        calc.cooUnitPrice > 0
          ? calc.cooUnitPrice
          : Math.round(calc.cooFee / Math.max(1, qty)),
      amount: calc.cooFee,
    });
  }
  return items;
};

export const resolveFenderMooringFeeValue = (
  rawFee: number,
  tonase: number,
  chargeUnit?: string,
): number => {
  if (
    rawFee > 0 &&
    rawFee <= 5000 &&
    tonase > 0 &&
    chargeUnit !== "/Lumpsum"
  ) {
    return Math.round(tonase * rawFee);
  }
  return rawFee;
};

export const calculateFenderMooringInvoiceFees = (params: {
  order: OrderItem;
  contract?: CustomerContractRate;
  zadinContract?: CustomerContractRate;
  tonase: number;
}): { fenderFee: number; mooringFee: number; fenderMooringFee: number } => {
  const { order, contract, zadinContract, tonase } = params;
  const chargeUnit = order.chargeUnit || contract?.chargeUnit;

  const fenderFee =
    order.fenderMooringType === "Mooring"
      ? 0
      : resolveFenderMooringFeeValue(
          order.fenderFee ??
            contract?.fenderFee ??
            zadinContract?.fenderFee ??
            500,
          tonase,
          chargeUnit,
        );

  const mooringFee =
    order.fenderMooringType === "Fender"
      ? 0
      : resolveFenderMooringFeeValue(
          order.mooringFee ??
            contract?.mooringFee ??
            zadinContract?.mooringFee ??
            400,
          tonase,
          chargeUnit,
        );

  let fenderMooringFee: number;
  if (order.fenderMooringType === "Fender") {
    fenderMooringFee = fenderFee;
  } else if (order.fenderMooringType === "Mooring") {
    fenderMooringFee = mooringFee;
  } else if (fenderFee > 0 || mooringFee > 0) {
    fenderMooringFee = fenderFee + mooringFee;
  } else if (order.fenderMooringFee !== undefined) {
    fenderMooringFee = resolveFenderMooringFeeValue(
      order.fenderMooringFee,
      tonase,
      chargeUnit,
    );
  } else {
    fenderMooringFee = resolveFenderMooringFeeValue(
      contract?.fenderMooringFee ?? zadinContract?.fenderMooringFee ?? 900,
      tonase,
      chargeUnit,
    );
  }

  return { fenderFee, mooringFee, fenderMooringFee };
};
