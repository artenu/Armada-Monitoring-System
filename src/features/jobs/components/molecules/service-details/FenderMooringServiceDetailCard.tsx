import { DollarSign } from "lucide-react";
import { Input, Select } from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { ContractSummaryBanner } from "@/features/jobs/components/atoms/ContractSummaryBanner";
import type { OrderServiceDetailCardProps } from "@/types/jobs/jobTypes";

export const FenderMooringServiceDetailCard = ({
  register,
  errors,
  selectedRateType,
  contractInfo,
}: OrderServiceDetailCardProps) => (
  <OrderSectionCard
    title="3. Detail Layanan Fender & Mooring & Skema Tarif"
    icon={DollarSign}
    tone="cyan"
    badgeText="Biaya Flat Fender / Mooring"
    animated>
    <div className="max-w-xs">
      <Select
        label="Skema Tarif Fender & Mooring"
        error={errors.rateType?.message}
        {...register("rateType")}>
        <option value="Contract">
          Contract Rate (
          {contractInfo
            ? `Fender: Rp ${(contractInfo.fenderFee || 0).toLocaleString("id-ID")} | Mooring: Rp ${(contractInfo.mooringFee || 0).toLocaleString("id-ID")}`
            : "Sesuai Database Kontrak"}
          )
        </option>
        <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
      </Select>
    </div>

    {selectedRateType !== "Spot" ? (
      <ContractSummaryBanner
        tone="cyan"
        contractInfo={contractInfo}
        summaryText={
          contractInfo
            ? `Tarif Fender: Rp ${(contractInfo.fenderFee || 0).toLocaleString("id-ID")} • Tarif Mooring: Rp ${(contractInfo.mooringFee || 0).toLocaleString("id-ID")}`
            : undefined
        }
        missingMessage="Customer belum memiliki master kontrak Fender & Mooring."
      />
    ) : (
      <div className="p-3 bg-cyan-50/60 border border-cyan-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          type="number"
          label="Tarif Jasa Fender (Rp)"
          placeholder="Contoh: 5000000"
          error={errors.fenderFee?.message}
          {...register("fenderFee")}
        />
        <Input
          type="number"
          label="Tarif Jasa Mooring (Rp)"
          placeholder="Contoh: 3000000"
          error={errors.mooringFee?.message}
          {...register("mooringFee")}
        />
      </div>
    )}
  </OrderSectionCard>
);
