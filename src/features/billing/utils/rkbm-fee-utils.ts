import type { OrderItem } from "@/types";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import { CHARGE_UNIT } from "@/features/billing/constants/billing-constants";

/** Tarif cadangan kalau order, tarif spot, dan kontrak semuanya kosong. */
const RKBM_DEFAULT_RATES = {
  muat: { perTon: 250, lumpsum: 15_000_000, perDoc: 350_000 },
  bongkar: { perTon: 50, lumpsum: 15_000_000, perDoc: 500_000 },
};

/** Tarif satu sisi RKBM (muat atau bongkar), sudah diurutkan per sumber. */
interface RkbmSideRates {
  chargeUnit: string;
  docQty: number;
  /** Tarif yang diisi langsung di order. */
  order: { perTon?: number; lumpsum?: number; perDoc?: number };
  /** Tarif spot; hanya dipakai untuk spot dengan satu jenis RKBM. */
  spot?: { perTon?: number; lumpsum?: number; perDoc?: number };
  /** Tarif kontrak; hanya dipakai untuk order non-spot. */
  contract?: { perTon?: number; lumpsum?: number; perDoc?: number };
  defaults: { perTon: number; lumpsum: number; perDoc: number };
}

const pickRate = (
  rates: RkbmSideRates,
  key: keyof RkbmSideRates["defaults"],
): number =>
  rates.order[key] ??
  rates.spot?.[key] ??
  rates.contract?.[key] ??
  rates.defaults[key];

const calculateSideFee = (rates: RkbmSideRates, tonase: number): number => {
  if (rates.chargeUnit === CHARGE_UNIT.PER_TON) {
    return Math.round(tonase * pickRate(rates, "perTon"));
  }
  if (rates.chargeUnit === CHARGE_UNIT.LUMPSUM) {
    return pickRate(rates, "lumpsum");
  }
  return Math.round(pickRate(rates, "perDoc") * rates.docQty);
};

/** Order tidak punya tarif RKBM rinci, baik di order maupun tarif spot. */
const hasNoDetailedRates = (order: OrderItem, spot: RkbmSideRates["spot"]) =>
  !order.rkbmMuatPerTon &&
  !order.rkbmMuatFee &&
  !order.rkbmMuatLumpsum &&
  !order.rkbmBongkarPerTon &&
  !order.rkbmBongkarFee &&
  !order.rkbmBongkarLumpsum &&
  !spot?.perTon &&
  !spot?.perDoc &&
  !spot?.lumpsum;

export const calculateRkbmInvoiceFee = (
  order: OrderItem,
  contract: CustomerContractRate | undefined,
  tonase: number,
): number => {
  // Fee yang sudah tersimpan dipakai apa adanya, kecuali satuannya diatur per sisi
  if (
    order.rkbmFee !== undefined &&
    !order.rkbmMuatChargeUnit &&
    !order.rkbmBongkarChargeUnit
  ) {
    return order.rkbmFee;
  }

  const isSpot = order.rateType === "Spot";
  const isSpotSingle = isSpot && order.rkbmType !== "Muat & Bongkar";
  const spotRates = isSpotSingle
    ? {
        perTon: order.spotRatePerTon ?? order.customRatePerTon,
        perDoc: order.spotRatePerDoc,
        lumpsum: order.spotRateLumpsum
          ? order.spotRateLumpsum * (order.spotLumpsumQty || 1)
          : undefined,
      }
    : undefined;

  // Spot satu jenis RKBM yang hanya diberi nominal total: pakai nominal itu
  if (
    isSpotSingle &&
    order.spotRateAmount &&
    hasNoDetailedRates(order, spotRates)
  ) {
    return order.spotRateAmount;
  }

  const contractRates = !isSpot ? contract : undefined;
  const defaultUnit = order.chargeUnit || CHARGE_UNIT.PER_DOC;

  const muatFee = () =>
    calculateSideFee(
      {
        chargeUnit: order.rkbmMuatChargeUnit || defaultUnit,
        docQty:
          order.rkbmMuatDocQty ??
          (order.rkbmType !== "Bongkar" ? order.spotDocQty : undefined) ??
          1,
        order: {
          perTon: order.rkbmMuatPerTon,
          lumpsum: order.rkbmMuatLumpsum,
          perDoc: order.rkbmMuatFee ?? order.rkbmMuatPerDoc,
        },
        spot: spotRates,
        contract: contractRates && {
          perTon: contractRates.rkbmMuatPerTon,
          lumpsum: contractRates.rkbmMuatLumpsum,
          perDoc:
            contractRates.rkbmMuatPerDoc ??
            (order.polJettyType === "Public"
              ? contractRates.rkbmMuatPublicFee
              : contractRates.rkbmMuatPrivateFee),
        },
        defaults: RKBM_DEFAULT_RATES.muat,
      },
      tonase,
    );

  const bongkarFee = () =>
    calculateSideFee(
      {
        chargeUnit: order.rkbmBongkarChargeUnit || defaultUnit,
        docQty:
          order.rkbmBongkarDocQty ??
          (order.rkbmType === "Bongkar" ? order.spotDocQty : undefined) ??
          1,
        order: {
          perTon: order.rkbmBongkarPerTon,
          lumpsum: order.rkbmBongkarLumpsum,
          perDoc: order.rkbmBongkarFee ?? order.rkbmBongkarPerDoc,
        },
        spot: spotRates,
        contract: contractRates && {
          perTon: contractRates.rkbmBongkarPerTon,
          lumpsum: contractRates.rkbmBongkarLumpsum,
          perDoc: contractRates.rkbmBongkarPerDoc ?? contractRates.rkbmBongkarFee,
        },
        defaults: RKBM_DEFAULT_RATES.bongkar,
      },
      tonase,
    );

  if (order.rkbmType === "Bongkar") {
    return bongkarFee();
  }
  if (order.rkbmType === "Muat & Bongkar") {
    return muatFee() + bongkarFee();
  }
  return muatFee();
};
