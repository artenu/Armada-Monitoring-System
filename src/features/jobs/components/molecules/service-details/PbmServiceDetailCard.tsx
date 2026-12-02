import { DollarSign, Calculator } from "lucide-react";
import { Badge } from "@/components/ui";
import { Select } from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { ContractSummaryBanner } from "@/features/jobs/components/atoms/ContractSummaryBanner";
import { JettyTypeField } from "@/features/jobs/components/atoms/JettyTypeField";
import { resolvePbmTieredRate } from "@/data/pricing-data";
import {
  formatContractMoney,
  formatPbmContractRateSummary,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { OrderPbmDetailCardProps } from "@/types/jobs/jobTypes";

export const PbmServiceDetailCard = ({
  register,
  errors,
  selectedRateType,
  selectedPolJettyType,
  selectedActivity,
  tonnage,
  contractInfo,
  autoPrivateJettyMatch,
  pnbpPreview,
  formatMoney,
}: OrderPbmDetailCardProps) => {
  const resolvedTier = contractInfo
    ? resolvePbmTieredRate({
        contract: contractInfo,
        activityType: selectedActivity,
        tonnage,
      })
    : null;

  const contractOptionLabel = (() => {
    if (resolvedTier && tonnage && tonnage > 0) {
      return `${formatContractMoney(resolvedTier.rate, resolvedTier.currency)} / MT (${resolvedTier.tierLabel})`;
    }
    if (contractInfo?.pbmCargoTiered?.enabled) {
      return "Tarif Bertingkat Geared — isi Estimasi Tonase";
    }
    if (contractInfo?.pbmRatePerTon) {
      return `${formatMoney(contractInfo.pbmRatePerTon)} / MT`;
    }
    return "Sesuai Database Kontrak";
  })();

  return (
  <OrderSectionCard
    title="3. Detail Jasa PBM & Skema Tarif"
    icon={DollarSign}
    tone="emerald"
    badgeText="Wajib Upload Surat Penunjukan (SI)"
    animated>
    <div className="max-w-sm">
      <Select
        label="Skema Tarif PBM"
        error={errors.rateType?.message}
        {...register("rateType")}>
        <option value="Contract">
          Contract Rate ({contractOptionLabel})
        </option>
        <option value="Spot">Spot Rate (Input Tarif Khusus)</option>
      </Select>
    </div>

    <JettyTypeField
      register={register}
      selectedPolJettyType={selectedPolJettyType}
      autoPrivateJettyMatch={autoPrivateJettyMatch}
      colorScheme="emerald"
      privateDesc="PNBP Otomatis Gratis (Rp 0)"
      publicDesc="PNBP Berbayar (Sesuai Lokasi Pelabuhan)"
      publicDescClass="text-slate-600 font-medium"
    />

    {selectedRateType === "Spot" ? (
      <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs flex items-center gap-2 text-amber-900">
        <Calculator className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Skema Spot Rate Aktif:</strong> Pilihan satuan tagihan (/MT,
          /Document, atau /Lumpsum) dan nominal tarif diisi pada{" "}
          <strong>Seksi 4 (Volume Kargo &amp; Dokumen Persyaratan)</strong> di
          bawah.
        </span>
      </div>
    ) : (
      <ContractSummaryBanner
        tone="emerald"
        contractInfo={contractInfo}
        summaryText={
          contractInfo
            ? `Tarif PBM: ${formatPbmContractRateSummary(contractInfo, selectedActivity, tonnage)} • Fender: Rp ${(contractInfo.fenderFee || 0).toLocaleString("id-ID")} • Mooring: Rp ${(contractInfo.mooringFee || 0).toLocaleString("id-ID")}`
            : undefined
        }
        missingMessage="Customer belum memiliki master kontrak PBM di lokasi ini."
      />
    )}

    {pnbpPreview && (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
        <div className="flex items-center justify-between mb-1">
          <span className="font-bold text-slate-700">
            Estimasi Reimbursement PNBP (Kas Negara):
          </span>
          {selectedPolJettyType === "Private" || pnbpPreview.isPnbpGratis ? (
            <Badge variant="success" size="sm">
              GRATIS (Jetty Private / Bebas PNBP)
            </Badge>
          ) : !pnbpPreview.hasMasterRate ? (
            <Badge variant="neutral" size="sm">
              Tarif PNBP Belum Terdaftar
            </Badge>
          ) : (
            <Badge variant="warning" size="sm">
              Jetty Public ({pnbpPreview.portName})
            </Badge>
          )}
        </div>
        {selectedPolJettyType !== "Private" &&
        !pnbpPreview.isPnbpGratis &&
        !pnbpPreview.hasMasterRate ? (
          <p className="text-amber-700 bg-amber-50/80 border border-amber-200 rounded-lg px-2.5 py-1.5 text-[11px] font-medium">
            Untuk lokasi <strong>{pnbpPreview.portName}</strong> belum ada data
            Tarif PNBP nya di Master Data (PNBP = Rp 0).
          </p>
        ) : (
          <>
            <div className="flex justify-between text-slate-600">
              <span>
                PNBP Barang ({selectedActivity} @ Rp{" "}
                {pnbpPreview.rateBarang.toLocaleString("id-ID")}/MT):
              </span>
              <span className="font-mono font-medium">
                Rp {pnbpPreview.pnbpBarang.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                PNBP Pengawasan Bongkar Muat (@ Rp{" "}
                {pnbpPreview.ratePengawasan.toLocaleString("id-ID")}/MT):
              </span>
              <span className="font-mono font-medium">
                Rp {pnbpPreview.pnbpPengawasan.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                PNBP Jasa PBM (@ Rp{" "}
                {pnbpPreview.ratePbm.toLocaleString("id-ID")}/MT):
              </span>
              <span className="font-mono font-medium">
                Rp {pnbpPreview.pnbpJasaPbm.toLocaleString("id-ID")}
              </span>
            </div>
          </>
        )}
        <div className="flex justify-between items-center pt-1 border-t border-slate-200 font-bold text-slate-900">
          <span>Total Reimbursement PNBP:</span>
          <span className="font-mono text-emerald-700">
            Rp {pnbpPreview.totalPnbp.toLocaleString("id-ID")}
          </span>
        </div>
      </div>
    )}
  </OrderSectionCard>
  );
};
