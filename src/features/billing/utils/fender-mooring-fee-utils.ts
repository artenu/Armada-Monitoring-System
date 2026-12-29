import type { OrderItem } from "@/types";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import { CHARGE_UNIT } from "@/features/billing/constants/billing-constants";

/**
 * Tarif fender/mooring sampai nilai ini dianggap tarif per MT, bukan total.
 * Data lama menyimpan keduanya di field yang sama.
 */
export const FENDER_MOORING_PER_TON_MAX = 5000;

/** Tarif cadangan per MT kalau order dan kontrak kosong. */
const FENDER_MOORING_DEFAULT_RATES = {
  fender: 500,
  mooring: 400,
  fenderMooring: 900,
};

/** Order ditagih per MT: ada tonase dan satuannya bukan lumpsum. */
export const isChargedPerTon = (tonase: number, chargeUnit?: string) =>
  tonase > 0 && chargeUnit !== CHARGE_UNIT.LUMPSUM;

/** Ubah tarif per MT menjadi total; nilai di atas batas sudah berupa total. */
const toTotalFee = (
  rate: number,
  tonase: number,
  chargeUnit?: string,
): number =>
  rate > 0 &&
  rate <= FENDER_MOORING_PER_TON_MAX &&
  isChargedPerTon(tonase, chargeUnit)
    ? Math.round(tonase * rate)
    : rate;

export const calculateFenderMooringInvoiceFees = (params: {
  order: OrderItem;
  contract?: CustomerContractRate;
  zadinContract?: CustomerContractRate;
  tonase: number;
}): { fenderFee: number; mooringFee: number; fenderMooringFee: number } => {
  const { order, contract, zadinContract, tonase } = params;
  const chargeUnit = order.chargeUnit || contract?.chargeUnit;
  const total = (rate: number) => toTotalFee(rate, tonase, chargeUnit);

  const fenderFee =
    order.fenderMooringType === "Mooring"
      ? 0
      : total(
          order.fenderFee ??
            contract?.fenderFee ??
            zadinContract?.fenderFee ??
            FENDER_MOORING_DEFAULT_RATES.fender,
        );

  const mooringFee =
    order.fenderMooringType === "Fender"
      ? 0
      : total(
          order.mooringFee ??
            contract?.mooringFee ??
            zadinContract?.mooringFee ??
            FENDER_MOORING_DEFAULT_RATES.mooring,
        );

  const combinedFee = () => {
    if (order.fenderMooringType === "Fender") {
      return fenderFee;
    }
    if (order.fenderMooringType === "Mooring") {
      return mooringFee;
    }
    if (fenderFee > 0 || mooringFee > 0) {
      return fenderFee + mooringFee;
    }
    // Data lama hanya punya satu tarif gabungan fender & mooring
    return total(
      order.fenderMooringFee ??
        contract?.fenderMooringFee ??
        zadinContract?.fenderMooringFee ??
        FENDER_MOORING_DEFAULT_RATES.fenderMooring,
    );
  };

  return { fenderFee, mooringFee, fenderMooringFee: combinedFee() };
};
