import { FileCheck2 } from "lucide-react";
import { Input } from "@/components/forms";
import { ChargeUnitRadioGrid } from "@/features/jobs/components/atoms/ChargeUnitRadioGrid";
import { RKBM_VOLUME_DIRECTION_CONFIG } from "@/features/jobs/constants/order-form-constants";
import type { RkbmDirectionVolumeBlockProps } from "@/types/jobs/jobTypes";

export const RkbmDirectionVolumeBlock = ({
  direction,
  register,
  isContractRate,
  chargeUnit,
  contractInfo,
}: RkbmDirectionVolumeBlockProps) => {
  const cfg = RKBM_VOLUME_DIRECTION_CONFIG[direction];
  const isMuat = direction === "muat";
  const mtRate = isMuat
    ? contractInfo?.rkbmMuatPerTon || 250
    : contractInfo?.rkbmBongkarPerTon || 50;
  const docRate = isMuat
    ? contractInfo?.rkbmMuatPerDoc || contractInfo?.rkbmMuatPublicFee || 350000
    : contractInfo?.rkbmBongkarPerDoc || contractInfo?.rkbmBongkarFee || 500000;
  const lumpsumRate = isMuat
    ? contractInfo?.rkbmMuatLumpsum || 15000000
    : contractInfo?.rkbmBongkarLumpsum || 15000000;

  const contractRateText =
    chargeUnit === "/MT"
      ? `Rp ${mtRate.toLocaleString("id-ID")}/MT`
      : chargeUnit === "/Document"
        ? `Rp ${docRate.toLocaleString("id-ID")}/Doc`
        : `Rp ${lumpsumRate.toLocaleString("id-ID")} (Lumpsum)`;

  return (
    <div className={`p-3.5 border rounded-xl space-y-3 ${cfg.boxClass}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileCheck2 className={`w-4 h-4 ${cfg.iconClass}`} />
          <h4 className={`text-xs font-bold uppercase tracking-wider ${cfg.titleClass}`}>
            {cfg.title}
          </h4>
        </div>
        <span className={`text-[11px] font-semibold ${cfg.subtitleClass}`}>
          {isContractRate
            ? `Basis Kontrak (${chargeUnit}): ${contractRateText}`
            : "Spot Rate"}
        </span>
      </div>

      {!isContractRate && (
        <ChargeUnitRadioGrid
          register={register}
          fieldName={cfg.unitField}
          colorScheme={cfg.radioScheme}
          docDescription={`Tarif flat per berkas ${cfg.docLabel}`}
        />
      )}

      {(!isContractRate || chargeUnit === "/Document") && (
        <div className={`pt-2 border-t ${cfg.dividerClass}`}>
          {chargeUnit === "/Document" ? (
            <div
              className={`grid grid-cols-1 ${!isContractRate ? "sm:grid-cols-2" : ""} gap-3`}>
              {!isContractRate && (
                <Input
                  label={`Tarif Spot RKBM ${isMuat ? "Muat" : "Bongkar"} (Rp / Dokumen)`}
                  required
                  type="number"
                  placeholder={`Contoh: ${cfg.docPlaceholder}`}
                  badgeText="Rp"
                  {...register(cfg.feeField)}
                />
              )}
              <Input
                label={`Jumlah Dokumen RKBM ${isMuat ? "Muat" : "Bongkar"} (Qty Doc)`}
                required
                type="number"
                min={1}
                defaultValue="1"
                placeholder="Contoh: 1, 2, atau 3"
                badgeText="Doc"
                helperText={
                  isContractRate
                    ? `Jumlah berkas ${cfg.docLabel} × Rp ${docRate.toLocaleString("id-ID")}/Doc`
                    : `Jumlah berkas ${cfg.docLabel} yang ditagihkan`
                }
                {...register(cfg.qtyField)}
              />
            </div>
          ) : chargeUnit === "/MT" ? (
            <Input
              label={`Tarif Spot RKBM ${isMuat ? "Muat" : "Bongkar"} (Rp / MT)`}
              required
              type="number"
              placeholder={`Contoh: ${cfg.mtPlaceholder}`}
              badgeText="Rp"
              {...register(cfg.mtField)}
            />
          ) : (
            <Input
              label={`Tarif Spot RKBM ${isMuat ? "Muat" : "Bongkar"} Borongan Lumpsum (Rp)`}
              required
              type="number"
              placeholder="Contoh: 15000000"
              badgeText="Rp"
              {...register(cfg.lumpsumField)}
            />
          )}
        </div>
      )}
    </div>
  );
};
