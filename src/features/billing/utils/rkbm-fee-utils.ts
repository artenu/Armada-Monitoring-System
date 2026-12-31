import type { OrderItem } from "@/types";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import { CHARGE_UNIT } from "@/features/billing/constants/billing-constants";

/** Tarif per satuan: per MT, paket (lumpsum), atau per dokumen. */
interface UnitRates {
  perTon?: number;
  lumpsum?: number;
  perDoc?: number;
}

/** Tarif cadangan kalau order, tarif spot, dan kontrak semuanya kosong. */
const RKBM_DEFAULT_RATES = {
  muat: { perTon: 250, lumpsum: 15_000_000, perDoc: 350_000 },
  bongkar: { perTon: 50, lumpsum: 15_000_000, perDoc: 500_000 },
} satisfies Record<string, Required<UnitRates>>;

/**
 * Tarif satu sisi RKBM (muat atau bongkar), urut dari sumber yang paling diutamakan:
 * tarif di order, tarif spot, tarif kontrak, lalu tarif cadangan.
 */
interface RkbmSideRates {
  chargeUnit: string;
  docQty: number;
  order: UnitRates;
  /** Hanya untuk spot dengan satu jenis RKBM. */
  spot?: UnitRates;
  /** Hanya untuk order non-spot. */
  contract?: UnitRates;
  defaults: Required<UnitRates>;
}

const pickRate = (rates: RkbmSideRates, key: keyof UnitRates): number =>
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

/** Tarif spot satu jenis RKBM (Muat saja atau Bongkar saja); dipakai kedua sisi. */
const spotRatesOf = (order: OrderItem): UnitRates => ({
  perTon: order.spotRatePerTon ?? order.customRatePerTon,
  perDoc: order.spotRatePerDoc,
  lumpsum: order.spotRateLumpsum
    ? order.spotRateLumpsum * (order.spotLumpsumQty || 1)
    : undefined,
});

/** Order tidak punya tarif RKBM rinci, baik di order maupun tarif spot. */
const hasNoDetailedRates = (order: OrderItem, spot: UnitRates) =>
  !order.rkbmMuatPerTon &&
  !order.rkbmMuatFee &&
  !order.rkbmMuatLumpsum &&
  !order.rkbmBongkarPerTon &&
  !order.rkbmBongkarFee &&
  !order.rkbmBongkarLumpsum &&
  !spot.perTon &&
  !spot.perDoc &&
  !spot.lumpsum;

/** Sumber tarif yang dipakai order ini (spot atau kontrak) */
interface RateSources {
  defaultUnit: string;
  spot?: UnitRates;
  contract?: CustomerContractRate;
}

const muatRates = (
  order: OrderItem,
  { defaultUnit, spot, contract }: RateSources,
): RkbmSideRates => ({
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
  spot,
  contract: contract && {
    perTon: contract.rkbmMuatPerTon,
    lumpsum: contract.rkbmMuatLumpsum,
    // Kontrak lama: tarif dokumen muat dibedakan jetty Public / Private
    perDoc:
      contract.rkbmMuatPerDoc ??
      (order.polJettyType === "Public"
        ? contract.rkbmMuatPublicFee
        : contract.rkbmMuatPrivateFee),
  },
  defaults: RKBM_DEFAULT_RATES.muat,
});

const bongkarRates = (
  order: OrderItem,
  { defaultUnit, spot, contract }: RateSources,
): RkbmSideRates => ({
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
  spot,
  contract: contract && {
    perTon: contract.rkbmBongkarPerTon,
    lumpsum: contract.rkbmBongkarLumpsum,
    perDoc: contract.rkbmBongkarPerDoc ?? contract.rkbmBongkarFee,
  },
  defaults: RKBM_DEFAULT_RATES.bongkar,
});

/** Fee RKBM order: Muat, Bongkar, atau keduanya dijumlahkan. */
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
  const spot = isSpotSingle ? spotRatesOf(order) : undefined;

  // Spot satu jenis RKBM yang hanya diberi nominal total: pakai nominal itu
  if (spot && order.spotRateAmount && hasNoDetailedRates(order, spot)) {
    return order.spotRateAmount;
  }

  const sources: RateSources = {
    defaultUnit: order.chargeUnit || CHARGE_UNIT.PER_DOC,
    spot,
    contract: isSpot ? undefined : contract,
  };
  const muat = () => calculateSideFee(muatRates(order, sources), tonase);
  const bongkar = () => calculateSideFee(bongkarRates(order, sources), tonase);

  if (order.rkbmType === "Bongkar") {
    return bongkar();
  }
  if (order.rkbmType === "Muat & Bongkar") {
    return muat() + bongkar();
  }
  return muat();
};
