import type { OrderItem } from "@/types";
import type { CustomerContractRate } from "@/types/finance/financeTypes";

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

export const calculateCustomsInvoiceFees = (
  order: OrderItem,
  contract: CustomerContractRate | undefined,
  tonase: number,
): { kepabeananFee: number; cooFee: number } => {
  const unit = order.chargeUnit || contract?.chargeUnit || "/Document";

  let kepabeananFee: number;
  if (order.rateType === "Spot" && order.kepabeananFee) {
    kepabeananFee = order.kepabeananFee;
  } else if (order.rateType === "Spot" && order.spotRateAmount) {
    kepabeananFee = order.spotRateAmount;
  } else if (unit === "/MT" && contract?.kepabeananPerTon !== undefined) {
    kepabeananFee = Math.round(tonase * contract.kepabeananPerTon);
  } else if (unit === "/Lumpsum" && contract?.kepabeananLumpsum !== undefined) {
    kepabeananFee = contract.kepabeananLumpsum;
  } else {
    const custUpper = order.customer.toUpperCase();
    kepabeananFee =
      contract?.kepabeananFee ??
      (custUpper.includes("AEI") || custUpper.includes("ALFA ENERGI")
        ? 12000000
        : 10000000);
  }

  let cooFee = 0;
  if (order.includeCoo) {
    if (order.rateType === "Spot" && order.cooFee !== undefined) {
      cooFee = order.cooFee;
    } else if (unit === "/MT" && contract?.cooPerTon !== undefined) {
      cooFee = Math.round(tonase * contract.cooPerTon);
    } else if (unit === "/Lumpsum" && contract?.cooLumpsum !== undefined) {
      cooFee = contract.cooLumpsum;
    } else {
      cooFee = contract?.cooFee ?? 2000000;
    }
  }

  return { kepabeananFee, cooFee };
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
