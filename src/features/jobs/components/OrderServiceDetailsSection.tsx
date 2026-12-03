import {
  formatContractMoney,
  parseTonnageInput,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import { RkbmServiceDetailCard } from "@/features/jobs/components/molecules/service-details/RkbmServiceDetailCard";
import { CustomsServiceDetailCard } from "@/features/jobs/components/molecules/service-details/CustomsServiceDetailCard";
import { PbmServiceDetailCard } from "@/features/jobs/components/molecules/service-details/PbmServiceDetailCard";
import { FenderMooringServiceDetailCard } from "@/features/jobs/components/molecules/service-details/FenderMooringServiceDetailCard";

export const OrderServiceDetailsSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    errors,
    selectedService,
    selectedRateType,
    selectedActivity,
    rawTonnage,
    selectedIncludeCoo,
    selectedRkbmType,
    selectedPolJettyType,
    selectedKegiatanLokasi,
    contractLocations,
    kegiatanLokasiOptions,
    contractInfo,
    autoPrivateJettyMatch,
    pnbpPreview,
    pnbpLoading,
    pnbpError,
    setValue,
    handleAddNewMaster,
  } = form;

  const formatMoney = (amount?: number) =>
    formatContractMoney(amount, contractInfo?.currency);

  if (isRkbmService(selectedService)) {
    return (
      <RkbmServiceDetailCard
        register={register}
        errors={errors}
        selectedRateType={selectedRateType}
        selectedRkbmType={selectedRkbmType}
        selectedPolJettyType={selectedPolJettyType}
        selectedActivity={selectedActivity}
        selectedKegiatanLokasi={selectedKegiatanLokasi}
        contractLocations={contractLocations}
        kegiatanLokasiOptions={kegiatanLokasiOptions}
        contractInfo={contractInfo}
        autoPrivateJettyMatch={autoPrivateJettyMatch}
        pnbpPreview={pnbpPreview}
        pnbpLoading={pnbpLoading}
        pnbpError={pnbpError}
        formatMoney={formatMoney}
        setValue={setValue}
        handleAddNewMaster={handleAddNewMaster}
      />
    );
  }

  if (isCustomsService(selectedService)) {
    return (
      <CustomsServiceDetailCard
        register={register}
        errors={errors}
        selectedRateType={selectedRateType}
        selectedIncludeCoo={selectedIncludeCoo}
        selectedKegiatanLokasi={selectedKegiatanLokasi}
        contractLocations={contractLocations}
        kegiatanLokasiOptions={kegiatanLokasiOptions}
        contractInfo={contractInfo}
        formatMoney={formatMoney}
        setValue={setValue}
        handleAddNewMaster={handleAddNewMaster}
      />
    );
  }

  if (isPbmService(selectedService)) {
    return (
      <PbmServiceDetailCard
        register={register}
        errors={errors}
        selectedRateType={selectedRateType}
        selectedPolJettyType={selectedPolJettyType}
        selectedActivity={selectedActivity}
        tonnage={parseTonnageInput(rawTonnage)}
        contractInfo={contractInfo}
        autoPrivateJettyMatch={autoPrivateJettyMatch}
        pnbpPreview={pnbpPreview}
        pnbpLoading={pnbpLoading}
        pnbpError={pnbpError}
        formatMoney={formatMoney}
      />
    );
  }

  if (isFenderMooringService(selectedService)) {
    return (
      <FenderMooringServiceDetailCard
        register={register}
        errors={errors}
        selectedRateType={selectedRateType}
        contractInfo={contractInfo}
        formatMoney={formatMoney}
      />
    );
  }

  return null;
};
