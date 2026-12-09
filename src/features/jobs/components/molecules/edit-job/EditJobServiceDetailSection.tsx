import { Input, Select } from "@/components/forms";
import { JettyTypeField } from "@/features/jobs/components/atoms/JettyTypeField";
import { RkbmTypeRadioGroup } from "@/features/jobs/components/atoms/RkbmTypeRadioGroup";
import { CustomsCooOptionBox } from "@/features/jobs/components/atoms/CustomsCooOptionBox";
import { CustomsTransportModeField } from "@/features/jobs/components/atoms/CustomsTransportModeField";
import { PnbpEstimateCard } from "@/features/jobs/components/molecules/service-details/PnbpEstimateCard";
import { formatIndonesianIntegerInput } from "@/features/jobs/utils/create-order-modal-utils";
import type { EditJobServiceDetailSectionProps } from "@/types/jobs/jobTypes";

export const EditJobServiceDetailSection = ({
  order,
  isPbm,
  isRkbm,
  isFenderMooring,
  isCustoms,
  isEditable,
  selectedRateType,
  selectedIncludeCoo,
  selectedPolJettyType,
  selectedActivity,
  autoPrivateJettyMatch,
  pnbpPreview = null,
  pnbpLoading = false,
  pnbpError = false,
  transportMode,
  register,
  errors,
}: EditJobServiceDetailSectionProps) => (
  <>
    {isPbm && (
      <div className="sm:col-span-2 p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
        <span className="text-xs font-bold text-emerald-950 block">
          Skema Tarif Jasa PBM
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Skema Tarif PBM"
            disabled={!isEditable}
            defaultValue={order?.rateType || "Contract"}
            error={errors.rateType?.message}
            {...register("rateType")}>
            <option value="Contract">Sesuai Kontrak Customer</option>
            <option value="Spot">Spot Rate (Non-Kontrak)</option>
          </Select>
          {selectedRateType === "Spot" && (
            <Input
              type="number"
              label="Tarif Spot Jasa PBM (Rp / MT)"
              required
              disabled={!isEditable}
              placeholder="Contoh: 10500"
              defaultValue={order?.customRatePerTon}
              error={errors.customRatePerTon?.message}
              {...register("customRatePerTon")}
            />
          )}
        </div>
        <JettyTypeField
          register={register}
          selectedPolJettyType={selectedPolJettyType}
          autoPrivateJettyMatch={autoPrivateJettyMatch}
          disabled={!isEditable}
          colorScheme="emerald"
          privateDesc="PNBP Otomatis Gratis (Rp 0)"
          publicDesc="PNBP Berbayar (Sesuai Lokasi Pelabuhan)"
          publicDescClass="text-slate-600 font-medium"
        />
        <PnbpEstimateCard
          quote={pnbpPreview}
          isLoading={pnbpLoading}
          isError={pnbpError}
          activityType={selectedActivity}
        />
      </div>
    )}

    {isRkbm && (
      <div className="sm:col-span-2 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
        <span className="text-xs font-bold text-amber-950 block">
          Skema Tarif &amp; Jetty Pengurusan RKBM
        </span>
        <RkbmTypeRadioGroup
          register={register}
          disabled={!isEditable}
          labelClassName="text-amber-950 font-bold"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Skema Tarif RKBM"
            disabled={!isEditable}
            defaultValue={order?.rateType || "Contract"}
            error={errors.rateType?.message}
            {...register("rateType")}>
            <option value="Contract">Sesuai Kontrak Customer</option>
            <option value="Spot">Spot Rate (Non-Kontrak)</option>
          </Select>
          {selectedRateType === "Spot" && (
            <Input
              type="number"
              label="Tarif Spot RKBM (Rp)"
              disabled={!isEditable}
              placeholder="Contoh: 500000"
              defaultValue={order?.spotRateAmount}
              error={errors.spotRateAmount?.message}
              {...register("spotRateAmount")}
            />
          )}
        </div>
        <JettyTypeField
          register={register}
          label="Tipe Jetty Tujuan (POD)"
          selectedPolJettyType={selectedPolJettyType}
          autoPrivateJettyMatch={autoPrivateJettyMatch}
          disabled={!isEditable}
          colorScheme="amber"
          privateDesc="PNBP Otomatis Gratis (Rp 0)"
          publicDesc="PNBP Berbayar (Sesuai Master Tarif PNBP Pelabuhan)"
          publicDescClass="text-amber-800 font-medium"
        />
        <PnbpEstimateCard
          quote={pnbpPreview}
          isLoading={pnbpLoading}
          isError={pnbpError}
          activityType={selectedActivity}
        />
      </div>
    )}

    {isFenderMooring && (
      <div className="sm:col-span-2 p-3.5 bg-cyan-50/70 border border-cyan-200 rounded-xl space-y-3">
        <span className="text-xs font-bold text-cyan-950 block">
          Skema Tarif Jasa Fender &amp; Mooring
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Skema Tarif Fender & Mooring"
            disabled={!isEditable}
            defaultValue={order?.rateType || "Contract"}
            error={errors.rateType?.message}
            {...register("rateType")}>
            <option value="Contract">Sesuai Kontrak Customer</option>
            <option value="Spot">Spot Rate (Non-Kontrak)</option>
          </Select>
        </div>
        {selectedRateType === "Spot" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-cyan-200">
            <Input
              type="number"
              label="Tarif Jasa Fender (Rp)"
              disabled={!isEditable}
              placeholder="Contoh: 5000000"
              defaultValue={order?.fenderFee}
              error={errors.fenderFee?.message}
              {...register("fenderFee")}
            />
            <Input
              type="number"
              label="Tarif Jasa Mooring (Rp)"
              disabled={!isEditable}
              placeholder="Contoh: 3000000"
              defaultValue={order?.mooringFee}
              error={errors.mooringFee?.message}
              {...register("mooringFee")}
            />
          </div>
        )}
      </div>
    )}

    {isCustoms && (
      <div className="sm:col-span-2 p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
        <span className="text-xs font-bold text-purple-950 block">
          Pengaturan Tarif Kepabeanan &amp; Opsi COO
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Skema Tarif Kepabeanan"
            disabled={!isEditable}
            defaultValue={order?.rateType || "Contract"}
            error={errors.rateType?.message}
            {...register("rateType")}>
            <option value="Contract">Sesuai Kontrak Customer</option>
            <option value="Spot">Spot Rate (Non-Kontrak)</option>
          </Select>

          {selectedRateType === "Spot" && (
            <Input
              label="Nominal Spot Rate (Rp)"
              required
              disabled={!isEditable}
              placeholder="Contoh: 15.000.000"
              error={errors.spotRateAmount?.message}
              {...register("spotRateAmount", {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  e.target.value = formatIndonesianIntegerInput(e.target.value);
                },
              })}
            />
          )}
        </div>

        <CustomsCooOptionBox
          register={register}
          errors={errors}
          selectedIncludeCoo={selectedIncludeCoo}
          disabled={!isEditable}
          cardCheckbox
          cooDescription={
            selectedIncludeCoo
              ? "✓ Order ini mencakup penerbitan COO (+Rp 2.000.000 untuk Alfara). Di tahap operasional wajib upload dokumen PEB, NPE, dan COO."
              : "Order ini hanya mencakup jasa Kepabeanan (Bea Cukai). Di tahap operasional cukup upload dokumen PEB dan NPE."
          }
        />

        <div className="pt-2 border-t border-purple-200">
          <CustomsTransportModeField
            mode={transportMode}
            onChange={() => undefined}
            disabled={!isEditable}
            defaultCheckedTongkang={
              (order?.customsTransportMode || "Tongkang") === "Tongkang"
            }
            defaultCheckedVessel={order?.customsTransportMode === "Vessel"}
            register={register}
          />
        </div>
      </div>
    )}
  </>
);
