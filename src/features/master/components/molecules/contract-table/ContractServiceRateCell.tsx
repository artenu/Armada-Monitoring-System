import { formatRupiah } from "@/utils/formatters";
import {
  formatContractAmount,
  resolveRkbmDisplayRate,
} from "@/features/master/utils/master-contract-utils";
import type { ContractServiceRateCellProps } from "@/types/master/master-data";

export const ContractServiceRateCell = ({
  rate,
  isPbm,
  isRkbm,
  isFenderMooring,
  isCustoms,
}: ContractServiceRateCellProps) => {
  const fmtMoney = (val?: number | null) =>
    formatContractAmount(val, rate.currency);

  if (isPbm) {
    const tiered = rate.pbmCargoTiered;
    if (tiered?.enabled) {
      const thresholdLabel = (tiered.thresholdTon || 30000).toLocaleString(
        "id-ID",
      );
      return (
        <div className="space-y-0.5 text-[11px]">
          <div>
            Intl ({">"}= / &lt; {thresholdLabel} MT):{" "}
            <span className="font-semibold text-blue-700">
              {formatContractAmount(tiered.intlAboveOrEqualUsdPerTon, "USD")} /{" "}
              {formatContractAmount(tiered.intlBelowUsdPerTon, "USD")}
            </span>
          </div>
          <div>
            Dom ({">"}= / &lt; {thresholdLabel} MT):{" "}
            <span className="font-semibold text-slate-900">
              {formatContractAmount(
                tiered.domestikAboveOrEqualIdrPerTon,
                "IDR",
              )}{" "}
              / {formatContractAmount(tiered.domestikBelowIdrPerTon, "IDR")}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div>
        {rate.pbmRatePerTon !== undefined && rate.pbmRatePerTon >= 0 ? (
          <span className="font-bold text-slate-900">
            {fmtMoney(rate.pbmRatePerTon)}{" "}
            <span className="text-slate-500 font-sans text-[11px]">
              {rate.chargeUnit || "/ MT"}
            </span>
          </span>
        ) : (
          <span className="text-amber-600 italic font-sans font-medium">
            (Belum diketahui)
          </span>
        )}
      </div>
    );
  }

  if (isRkbm) {
    const bongkarVal = resolveRkbmDisplayRate(rate, "bongkar");
    const muatVal = resolveRkbmDisplayRate(rate, "muat");
    return (
      <div className="space-y-0.5 text-[11px]">
        <div>
          Bongkar:{" "}
          <span className="font-semibold text-slate-900">
            {bongkarVal !== undefined ? fmtMoney(bongkarVal) : "-"}
          </span>{" "}
          <span className="text-slate-500 font-sans text-[10px]">
            {rate.rkbmBongkarChargeUnit || "/Document"}
          </span>
        </div>
        <div>
          Muat:{" "}
          <span className="font-semibold text-slate-900">
            {muatVal !== undefined ? fmtMoney(muatVal) : "-"}
          </span>{" "}
          <span className="text-slate-500 font-sans text-[10px]">
            {rate.rkbmMuatChargeUnit || "/Document"}
          </span>
        </div>
      </div>
    );
  }

  if (isFenderMooring) {
    return (
      <div className="space-y-0.5 text-[11px]">
        <div>
          Fender:{" "}
          <span className="font-semibold text-slate-900">
            {rate.fenderFee ? formatRupiah(rate.fenderFee) : "-"}
          </span>
        </div>
        <div>
          Mooring:{" "}
          <span className="font-semibold text-slate-900">
            {rate.mooringFee ? formatRupiah(rate.mooringFee) : "-"}
          </span>
        </div>
      </div>
    );
  }

  if (isCustoms) {
    return (
      <div className="space-y-0.5 text-[11px]">
        <div>
          Pabean:{" "}
          <span className="font-semibold text-slate-900">
            {rate.kepabeananFee ? fmtMoney(rate.kepabeananFee) : "-"}
          </span>{" "}
          <span className="text-slate-500 font-sans text-[10px]">
            {rate.kepabeananChargeUnit || "/Document"}
          </span>
        </div>
        <div>
          COO:{" "}
          <span className="font-semibold text-slate-900">
            {rate.cooFee ? fmtMoney(rate.cooFee) : "-"}
          </span>{" "}
          <span className="text-slate-500 font-sans text-[10px]">
            {rate.cooChargeUnit || "/Document"}
          </span>
        </div>
      </div>
    );
  }

  return <span className="text-slate-400">-</span>;
};
