import { useMemo, useEffect } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { orderSchema, type OrderFormData } from "../schema/order-schema";
import type { CreateOrderModalProps } from "@/types";
import { isFenderMooringService } from "@/data/service-constants";
import { loadJobMasterOptions } from "@/data/job-data";
import {
  getDefaultOrderFormValues,
  findCustomerPic,
} from "@/features/jobs/utils/create-order-modal-utils";
import { usePreloadMasterDataQuery } from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/types/stores/toast-store";
import { useOrderQuickMasterModal } from "./useOrderQuickMasterModal";
import { useCreateOrderFiles } from "./useCreateOrderFiles";
import { useOrderContractSelection } from "./useOrderContractSelection";
import { useAutoPrivateJetty } from "./useAutoPrivateJetty";
import { useOrderPnbpQuote } from "./useOrderPnbpQuote";

/** Hook utama pengelola form pembuatan / duplikasi Sales Order di CreateOrderModal. */
export const useCreateOrderModal = ({
  isOpen,
  onClose,
  onSubmitSuccess,
  initialData,
}: CreateOrderModalProps) => {
  const { data: preloadedMaster } = usePreloadMasterDataQuery(isOpen);
  const masterOptions = useMemo(
    () => preloadedMaster?.options ?? loadJobMasterOptions(),
    [preloadedMaster],
  );

  const defaultOrderValues = useMemo(
    () => getDefaultOrderFormValues(initialData),
    [initialData],
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: yupResolver(orderSchema),
    values: defaultOrderValues,
  });

  const quickMaster = useOrderQuickMasterModal(setValue);
  const files = useCreateOrderFiles(initialData);

  const selectedCustomer = useWatch({ control, name: "customer" });
  const selectedEndUser = useWatch({ control, name: "endUser" });
  const selectedService = useWatch({ control, name: "service" });
  const selectedActivity = useWatch({ control, name: "activityType" });
  const rawTonnage = useWatch({ control, name: "estimatedTonnage" });
  const selectedRateType = useWatch({ control, name: "rateType" });
  const selectedRkbmType = useWatch({ control, name: "rkbmType" });
  const selectedIncludeCoo = useWatch({ control, name: "includeCoo" });
  const selectedSpotRateAmount = useWatch({ control, name: "spotRateAmount" });
  const selectedShipmentType = useWatch({ control, name: "shipmentType" });
  const selectedPol = useWatch({ control, name: "pol" });
  const selectedPod = useWatch({ control, name: "pod" });
  const selectedKegiatanLokasi = useWatch({ control, name: "kegiatanLokasi" });
  const selectedVessel = useWatch({ control, name: "vessel" });
  const selectedTugBoat = useWatch({ control, name: "tugBoat" });
  const selectedBargeNomination = useWatch({
    control,
    name: "bargeNomination",
  });
  const selectedPolJettyType = useWatch({ control, name: "polJettyType" });
  const selectedCustomsTransportMode = useWatch({
    control,
    name: "customsTransportMode",
  });
  const selectedChargeUnit = useWatch({ control, name: "chargeUnit" });
  const selectedRkbmMuatChargeUnit =
    useWatch({ control, name: "rkbmMuatChargeUnit" }) || "/MT";
  const selectedRkbmBongkarChargeUnit =
    useWatch({ control, name: "rkbmBongkarChargeUnit" }) || "/Document";

  const {
    contractLocations,
    endUserOptions,
    kegiatanLokasiOptions,
    contractLocation,
    contractInfo,
  } = useOrderContractSelection({
    initialData,
    masterOptions,
    selectedCustomer,
    selectedEndUser,
    selectedService,
    selectedPol,
    selectedPod,
    selectedKegiatanLokasi,
    setValue,
  });

  const { autoPrivateJettyMatch, resetJettyTrigger } = useAutoPrivateJetty({
    enabled: true,
    defaultPublicWhenEmpty: !initialData,
    selectedService,
    selectedEndUser,
    selectedPol,
    selectedPod,
    selectedKegiatanLokasi,
    selectedPolJettyType,
    customerList: masterOptions.customerList,
    setValue,
  });

  const { pnbpPreview, pnbpLoading, pnbpError } = useOrderPnbpQuote({
    selectedService,
    selectedActivity,
    rawTonnage,
    selectedPod,
    selectedPol,
    contractLocation,
    selectedKegiatanLokasi,
    selectedCustomer,
    selectedEndUser,
    isAutoPrivate: autoPrivateJettyMatch.isAutoPrivate,
    selectedPolJettyType,
    selectedShipmentType,
  });

  // Bersihkan error validasi lama saat layanan berganti
  useEffect(() => {
    clearErrors([
      "vessel",
      "tugBoat",
      "bargeNomination",
      "pol",
      "pod",
      "activityType",
      "endUser",
      "estimatedTonnage",
    ]);
  }, [selectedService, clearErrors]);

  // Auto-pilih PT ZADIN ketika layanan Fender & Mooring dipilih dan customer belum terisi
  useEffect(() => {
    if (isFenderMooringService(selectedService) && !selectedCustomer) {
      const zadin = masterOptions.customerList.find(
        (c) =>
          c.kode?.toUpperCase() === "ZMA" ||
          c.nama.toUpperCase().includes("ZADIN"),
      );
      if (zadin) {
        setValue("customer", zadin.nama, { shouldValidate: true });
        setValue("customerPic", zadin.picName || "", {
          shouldValidate: Boolean(zadin.picName),
        });
      }
    }
  }, [selectedService, selectedCustomer, masterOptions.customerList, setValue]);

  const handleClose = () => {
    resetJettyTrigger();
    reset();
    files.resetFiles();
    onClose();
  };

  const handleFormSubmit = async (data: OrderFormData) => {
    const uploadedFiles = await files.prepareFilesForSubmit(data);
    if (!uploadedFiles) {
      return;
    }
    const result = await onSubmitSuccess(data, uploadedFiles);
    if (result !== false) {
      handleClose();
    }
  };

  const handleCustomerChange = (custName: string) => {
    const prevCustomer = selectedCustomer?.trim().toLowerCase() || "";
    const nextCustomer = custName.trim().toLowerCase();

    setValue("customer", custName, {
      shouldValidate: true,
      shouldDirty: true,
    });

    const pic = findCustomerPic(custName, masterOptions.customerList);
    setValue("customerPic", pic, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(pic),
    });

    if (!initialData && prevCustomer && prevCustomer !== nextCustomer) {
      setValue("endUser", "", { shouldDirty: true, shouldValidate: false });
    }
  };

  const handleFormInvalid = (formErrors: FieldErrors<OrderFormData>) => {
    const messages = Object.values(formErrors)
      .map((e) => e?.message)
      .filter((m): m is string => typeof m === "string" && m.length > 0);
    console.warn("Validasi Job Sales gagal:", formErrors);
    toast.error(
      messages.length > 0
        ? `Lengkapi dulu: ${messages.slice(0, 3).join(" • ")}`
        : "Masih ada data yang belum lengkap.",
    );
  };

  return {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    control,
    errors,
    isSubmitting,
    fileError: files.fileError,
    ...masterOptions,
    selectedCustomer,
    selectedEndUser,
    selectedService,
    selectedActivity,
    selectedRateType,
    selectedRkbmType,
    selectedIncludeCoo,
    selectedSpotRateAmount,
    selectedShipmentType,
    selectedPol,
    selectedPod,
    selectedVessel,
    selectedTugBoat,
    selectedBargeNomination,
    selectedPolJettyType,
    selectedCustomsTransportMode,
    rawTonnage,
    selectedKegiatanLokasi,
    contractLocations,
    kegiatanLokasiOptions,
    endUserOptions,
    contractInfo,
    autoPrivateJettyMatch,
    pnbpPreview,
    pnbpLoading,
    pnbpError,
    selectedChargeUnit,
    selectedRkbmMuatChargeUnit,
    selectedRkbmBongkarChargeUnit,
    spFile: files.spFile,
    setSpFile: files.setSpFile,
    rkbmFile: files.rkbmFile,
    setRkbmFile: files.setRkbmFile,
    rkbmBongkarFile: files.rkbmBongkarFile,
    setRkbmBongkarFile: files.setRkbmBongkarFile,
    suratPenunjukanFile: files.suratPenunjukanFile,
    setSuratPenunjukanFile: files.setSuratPenunjukanFile,
    suratPermohonanFile: files.suratPermohonanFile,
    setSuratPermohonanFile: files.setSuratPermohonanFile,
    suratPernyataanFile: files.suratPernyataanFile,
    setSuratPernyataanFile: files.setSuratPernyataanFile,
    handleClose,
    handleFormSubmit,
    handleCustomerChange,
    handleFormInvalid,
    ...quickMaster,
  };
};

export type UseCreateOrderModalReturn = ReturnType<typeof useCreateOrderModal>;
