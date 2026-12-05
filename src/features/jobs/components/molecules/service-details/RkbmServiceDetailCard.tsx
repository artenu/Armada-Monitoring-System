import { FileCheck2, Calculator } from "lucide-react";
import { Select } from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { ContractSummaryBanner } from "@/features/jobs/components/atoms/ContractSummaryBanner";
import { JettyTypeField } from "@/features/jobs/components/atoms/JettyTypeField";
import { RkbmTypeRadioGroup } from "@/features/jobs/components/atoms/RkbmTypeRadioGroup";
import { PnbpEstimateCard } from "@/features/jobs/components/molecules/service-details/PnbpEstimateCard";
import type { OrderRkbmDetailCardProps } from "@/types/jobs/jobTypes";

// Lokasi Kegiatan RKBM tidak diinput manual: ditentukan otomatis dari POD/POL yang cocok
// dengan lokasi tarif kontrak customer (lihat useCreateOrderModal).
export const RkbmServiceDetailCard = ({
  register,
  errors,
  selectedRateType,
  selectedRkbmType,
  selectedPolJettyType,
  selectedActivity,
  contractInfo,
  autoPrivateJettyMatch,
  pnbpPreview,
  pnbpLoading,
  pnbpError,
  formatMoney,
}: OrderRkbmDetailCardProps) => (
  <OrderSectionCard
    title="3. Detail Layanan Pengurusan RKBM"
    icon={FileCheck2}
    tone="amber"
    badgeText="Penetapan Jenis RKBM & Jetty"
    animated>
    <RkbmTypeRadioGroup register={register} />

    {selectedRkbmType !== "Bongkar" && (
      <JettyTypeField
        register={register}
        label="Tipe Jetty Tujuan (POD)"
        selectedPolJettyType={selectedPolJettyType}
        autoPrivateJettyMatch={autoPrivateJettyMatch}
        colorScheme="amber"
        privateDesc="PNBP Otomatis Gratis (Rp 0)"
        publicDesc="PNBP Berbayar (Sesuai Master Tarif PNBP Pelabuhan)"
        publicDescClass="text-amber-800 font-medium"
      />
    )}

    <div className="pt-3 border-t border-amber-100 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Select
          label="Skema Tarif RKBM"
          error={errors.rateType?.message}
          {...register("rateType")}>
          <option value="Contract">
            Contract Rate (
            {contractInfo
              ? contractInfo.rkbmMuatPrivateFee || contractInfo.rkbmBongkarFee
                ? "Sesuai Kontrak Customer"
                : "Database Kontrak"
              : "Sesuai Database Kontrak"}
            )
          </option>
          <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
        </Select>
      </div>

      {selectedRateType !== "Spot" ? (
        <ContractSummaryBanner
          tone="amber"
          contractInfo={contractInfo}
          summaryText={
            contractInfo
              ? `Muat Private: ${formatMoney(contractInfo.rkbmMuatPrivateFee)}/MT • Muat Public: ${formatMoney(contractInfo.rkbmMuatPublicFee)} • Bongkar: ${formatMoney(contractInfo.rkbmBongkarFee)}`
              : undefined
          }
          missingMessage="Customer belum memiliki master kontrak RKBM di lokasi ini."
        />
      ) : (
        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs flex items-center gap-2 text-amber-900">
          <Calculator className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Skema Spot Rate Aktif:</strong> Pilihan satuan tagihan
            (/MT, /Document, atau /Lumpsum) dan nominal tarif RKBM{" "}
            {selectedRkbmType || "Muat / Bongkar"} diisi pada{" "}
            <strong>Seksi 4 (Parameter Volume Kargo &amp; Satuan Tagihan)</strong>{" "}
            di bawah.
          </span>
        </div>
      )}
    </div>

    <PnbpEstimateCard
      quote={pnbpPreview}
      isLoading={pnbpLoading}
      isError={pnbpError}
      activityType={selectedActivity}
    />
  </OrderSectionCard>
);
