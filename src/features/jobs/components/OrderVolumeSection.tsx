import { FileText } from "lucide-react";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { ActiveContractBanner } from "@/features/jobs/components/molecules/volume/ActiveContractBanner";
import { OrderDocumentsSection } from "@/features/jobs/components/molecules/volume/OrderDocumentsSection";
import { RkbmDirectionVolumeBlock } from "@/features/jobs/components/molecules/volume/RkbmDirectionVolumeBlock";
import { StandardRateVolumeBlock } from "@/features/jobs/components/molecules/volume/StandardRateVolumeBlock";
import {
  parseTonnageInput,
  resolveContractRateLabelForOrder,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";

/** Catatan di header: dokumen yang wajib diunggah Sales per layanan */
const documentNote = (flags: {
  isPbm: boolean;
  isRkbm: boolean;
  isCustoms: boolean;
}) => {
  if (flags.isPbm) {
    return "Wajib upload SI";
  }
  if (flags.isRkbm) {
    return "Wajib 3 Berkas KSOP";
  }
  if (flags.isCustoms) {
    return "Wajib upload SI (Shipment Instructions)";
  }
  return "Dokumen diatur di Operasional";
};

/**
 * Seksi 4 form order Sales: parameter tagihan (kontrak / spot, satuan charge)
 * dan berkas persyaratan per layanan.
 */
export const OrderVolumeSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    selectedService,
    spFile,
    setSpFile,
    suratPenunjukanFile,
    setSuratPenunjukanFile,
    suratPermohonanFile,
    setSuratPermohonanFile,
    suratPernyataanFile,
    setSuratPernyataanFile,
    selectedChargeUnit,
    selectedRkbmType,
    selectedRkbmMuatChargeUnit,
    selectedRkbmBongkarChargeUnit,
    contractInfo,
    selectedRateType,
    selectedActivity,
    rawTonnage,
    fileError,
  } = form;

  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isCustoms = isCustomsService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);
  const isContractRate = selectedRateType === "Contract";
  const isHybridRkbm = isRkbm && selectedRkbmType === "Muat & Bongkar";

  // Teks tarif kontrak acuan berdasarkan satuan, aktivitas & tonase
  const tonnage = parseTonnageInput(rawTonnage);
  const getContractRateText = (unit: string) =>
    resolveContractRateLabelForOrder({
      unit,
      contractInfo,
      isPbm,
      isRkbm,
      selectedRkbmType,
      isCustoms,
      activityType: selectedActivity,
      tonnage,
    });

  return (
    <OrderSectionCard
      title="4. Volume Kargo & Dokumen Persyaratan"
      icon={FileText}
      tone="slate"
      headerRight={
        <span className="text-[11px] text-slate-500 font-medium">
          {documentNote({ isPbm, isRkbm, isCustoms })}
        </span>
      }>
      {isContractRate && contractInfo && (
        <ActiveContractBanner contractInfo={contractInfo} />
      )}

      {/* Parameter tagihan: RKBM Muat & Bongkar punya dua blok terpisah */}
      {isHybridRkbm ? (
        <div className="space-y-4">
          <RkbmDirectionVolumeBlock
            direction="muat"
            register={register}
            isContractRate={isContractRate}
            chargeUnit={selectedRkbmMuatChargeUnit}
            contractInfo={contractInfo}
          />
          <RkbmDirectionVolumeBlock
            direction="bongkar"
            register={register}
            isContractRate={isContractRate}
            chargeUnit={selectedRkbmBongkarChargeUnit}
            contractInfo={contractInfo}
          />
        </div>
      ) : (
        !isFenderMooring && (
          <StandardRateVolumeBlock
            register={register}
            isContractRate={isContractRate}
            selectedChargeUnit={selectedChargeUnit}
            contractRateSummary={getContractRateText(selectedChargeUnit)}
            contractDocRateText={getContractRateText("/Document")}
          />
        )
      )}

      <OrderDocumentsSection
        isPbm={isPbm}
        isRkbm={isRkbm}
        isCustoms={isCustoms}
        spFile={spFile}
        setSpFile={setSpFile}
        suratPenunjukanFile={suratPenunjukanFile}
        setSuratPenunjukanFile={setSuratPenunjukanFile}
        suratPermohonanFile={suratPermohonanFile}
        setSuratPermohonanFile={setSuratPermohonanFile}
        suratPernyataanFile={suratPernyataanFile}
        setSuratPernyataanFile={setSuratPernyataanFile}
        fileError={fileError}
      />
    </OrderSectionCard>
  );
};
