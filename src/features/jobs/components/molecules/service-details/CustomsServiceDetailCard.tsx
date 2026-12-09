import { ShieldAlert } from "lucide-react";
import { Input, Select } from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { ContractSummaryBanner } from "@/features/jobs/components/atoms/ContractSummaryBanner";
import { CustomsCooOptionBox } from "@/features/jobs/components/atoms/CustomsCooOptionBox";
import type { OrderCustomsDetailCardProps } from "@/types/jobs/jobTypes";

export const CustomsServiceDetailCard = ({
  register,
  errors,
  selectedRateType,
  selectedIncludeCoo,
  contractInfo,
  formatMoney,
}: OrderCustomsDetailCardProps) => (
  <OrderSectionCard
    title="3. Detail Layanan Kepabeanan & COO"
    icon={ShieldAlert}
    tone="purple"
    badgeText="Wajib Upload SI (Shipment Instructions)"
    animated>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <Select
        label="Skema Tarif Kepabeanan"
        error={errors.rateType?.message}
        {...register("rateType")}>
        <option value="Contract">
          Contract Rate (
          {contractInfo?.kepabeananFee
            ? `Rp ${contractInfo.kepabeananFee.toLocaleString("id-ID")}`
            : contractInfo?.kepabeananPerTon
              ? `Rp ${contractInfo.kepabeananPerTon.toLocaleString("id-ID")}/MT`
              : "Sesuai Database Kontrak"}
          )
        </option>
        <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
      </Select>

      {selectedRateType === "Spot" && (
        <Input
          type="number"
          label="Tarif Pengawasan Kepabeanan (Rp)"
          required
          placeholder="Contoh: 12000000"
          error={errors.kepabeananFee?.message}
          {...register("kepabeananFee")}
        />
      )}
    </div>

    {selectedRateType !== "Spot" && (
      <ContractSummaryBanner
        tone="purple"
        contractInfo={contractInfo}
        summaryText={
          contractInfo
            ? `Tarif PPJK: ${formatMoney(contractInfo.kepabeananFee)}/dokumen • Tarif COO: ${formatMoney(contractInfo.cooFee)}/dokumen`
            : undefined
        }
        missingMessage="Customer belum memiliki master kontrak Kepabeanan."
      />
    )}

    <CustomsCooOptionBox
      register={register}
      errors={errors}
      selectedIncludeCoo={selectedIncludeCoo}
      selectedRateType={selectedRateType}
      showSpotFeeInput
      cooDescription={
        selectedIncludeCoo
          ? "✓ Order ini mencakup penerbitan COO (+Rp 2.000.000). Di tahap operasional wajib upload dokumen PEB, NPE, dan COO."
          : "Order ini hanya mencakup jasa Pengawasan Kepabeanan (Bea Cukai). Di tahap operasional cukup upload dokumen PEB dan NPE."
      }
    />
  </OrderSectionCard>
);
