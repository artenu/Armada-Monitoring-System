import { useState, useMemo, useEffect, useRef, type FormEvent } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { orderSchema, type OrderFormData } from "../schema/order-schema";
import type { CreateOrderModalProps } from "@/types";
import {
  getContractLocationsByCustomerAndService,
  getContractRateByCustomerAndService,
} from "@/data/pricing-data";
import type { SearchableOption } from "@/types/components/forms/formsTypes";
import { loadJobMasterOptions } from "@/data/job-data";
import { validateOrderFiles } from "@/features/jobs/schema/order-validation";
import {
  getDefaultOrderFormValues,
  buildOrderFilesPayload,
  buildEndUserSelectOptions,
  findCustomerPic,
  getAutoPrivateJettyMatch,
  parseTonnageInput,
} from "@/features/jobs/utils/create-order-modal-utils";
import { usePnbpQuoteQuery } from "@/features/billing/hooks/useBillingQueries";
import type { PnbpQuoteRequest } from "@/types/finance/financeTypes";
import {
  isPbmService,
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import {
  usePreloadMasterDataQuery,
  useQuickAddMasterItemMutation,
} from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/stores/toast-store";
import type {
  MasterResourceKey,
  MasterFormData,
  NpwpPreviewData,
} from "@/types/master/master-data";

export const useCreateOrderModal = ({
  isOpen,
  onClose,
  onSubmitSuccess,
  initialData,
}: CreateOrderModalProps) => {
  // 1. Local States untuk Berkas
  const [spFile, setSpFile] = useState<File | null>(null);
  const [rkbmFile, setRkbmFile] = useState<File | null>(null);
  const [rkbmBongkarFile, setRkbmBongkarFile] = useState<File | null>(null);
  // 3 Persyaratan KSOP untuk Permohonan RKBM (Tahap Sales)
  const [suratPenunjukanFile, setSuratPenunjukanFile] = useState<File | null>(
    null,
  );
  const [suratPermohonanFile, setSuratPermohonanFile] = useState<File | null>(
    null,
  );
  const [suratPernyataanFile, setSuratPernyataanFile] = useState<File | null>(
    null,
  );
  const [fileError, setFileError] = useState<string | null>(null);

  // 2. Data Master Options via TanStack Query
  const { data: preloadedMaster } = usePreloadMasterDataQuery(isOpen);
  const quickAddMasterMutation = useQuickAddMasterItemMutation();
  const masterOptions = useMemo(
    () => preloadedMaster?.options ?? loadJobMasterOptions(),
    [preloadedMaster],
  );

  // Modal Lengkap Tambah Master Data Langsung dari Dropdown (MOM 24 Nov 2026: Poin 2)
  const [isQuickMasterOpen, setIsQuickMasterOpen] = useState(false);
  const [quickMasterResource, setQuickMasterResource] =
    useState<MasterResourceKey>("customer");
  const [quickMasterFieldName, setQuickMasterFieldName] =
    useState<keyof OrderFormData>("customer");
  const [onMasterCreatedCallback, setOnMasterCreatedCallback] = useState<
    ((createdName: string) => void) | null
  >(null);
  const [previewNpwp, setPreviewNpwp] = useState<NpwpPreviewData | null>(null);
  const [quickMasterFormData, setQuickMasterFormData] =
    useState<MasterFormData>({
      nama: "",
      subDetail: "",
      kontak: "",
      picName: "",
      npwpDocName: "",
      npwpDocUrl: "",
      status: "Aktif",
    });

  const handleOpenAddNewMaster = (
    resource: MasterResourceKey,
    initialName = "",
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => {
    setQuickMasterResource(resource);
    setQuickMasterFieldName(targetField || "customer");
    setOnMasterCreatedCallback(() => (onCreated ? onCreated : null));
    setQuickMasterFormData({
      nama: initialName || "",
      subDetail: "",
      kontak: "",
      picName: "",
      npwpDocName: "",
      npwpDocUrl: "",
      status: "Aktif",
    });
    setIsQuickMasterOpen(true);
  };

  const handleCloseQuickMaster = () => {
    setIsQuickMasterOpen(false);
    setOnMasterCreatedCallback(null);
  };

  const handleSaveQuickMaster = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickMasterFormData.nama.trim()) {
      toast.error("Nama wajib diisi!");
      return;
    }
    try {
      const createdItem = await quickAddMasterMutation.mutateAsync({
        resource: quickMasterResource,
        name: quickMasterFormData.nama.trim(),
        extra: {
          subDetail: quickMasterFormData.subDetail.trim() || undefined,
          kontak: quickMasterFormData.kontak.trim() || undefined,
          picName: quickMasterFormData.picName.trim() || undefined,
          npwpDocName: quickMasterFormData.npwpDocName,
          npwpDocUrl: quickMasterFormData.npwpDocUrl,
          status: quickMasterFormData.status,
        },
      });

      // Eksekusi callback atau update field otomatis
      if (onMasterCreatedCallback) {
        onMasterCreatedCallback(createdItem.nama);
      } else if (quickMasterFieldName) {
        setValue(quickMasterFieldName, createdItem.nama, {
          shouldValidate: true,
        });
        if (
          quickMasterResource === "customer" &&
          quickMasterFieldName === "customer"
        ) {
          setValue("customerPic", createdItem.picName || "", {
            shouldValidate: Boolean(createdItem.picName),
          });
        }
      }

      setIsQuickMasterOpen(false);
      setOnMasterCreatedCallback(null);
    } catch (err) {
      console.error("Gagal menyimpan data master:", err);
      toast.error("Gagal menyimpan data master ke server. Silakan coba lagi.");
    }
  };

  const handleAddNewMaster = (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => {
    handleOpenAddNewMaster(resource, name, targetField, onCreated);
  };

  // 3. React Hook Form Setup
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

  // 4. Form Watches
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

  // Daftar seluruh lokasi yang terdaftar di Master Kontrak untuk Customer + Layanan (+ End Customer) ini
  const contractLocations = useMemo(() => {
    void masterOptions;
    return isFenderMooringService(selectedService)
      ? []
      : getContractLocationsByCustomerAndService(
          selectedCustomer,
          selectedService,
          selectedEndUser,
        );
  }, [selectedCustomer, selectedService, selectedEndUser, masterOptions]);

  // Opsi dropdown End User: semua Customer Master, prioritaskan yang punya kontrak aktif
  const endUserOptions = useMemo(() => {
    void masterOptions;
    return buildEndUserSelectOptions({
      customerList: masterOptions.customerList,
      selectedCustomer,
      selectedService,
      selectedEndUser,
    });
  }, [
    masterOptions,
    selectedCustomer,
    selectedService,
    selectedEndUser,
  ]);

  // Opsi dropdown Lokasi Kegiatan: prioritaskan lokasi kontrak customer, lalu lokasi master (Spot Rate)
  const kegiatanLokasiOptions: SearchableOption[] = useMemo(() => {
    const seen = new Set<string>();
    const options: SearchableOption[] = [];

    for (const loc of contractLocations) {
      const key = loc.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        options.push({
          value: loc,
          label: loc,
          subLabel: "Sesuai Tarif Kontrak",
        });
      }
    }

    for (const loc of [...masterOptions.lokasiList, ...masterOptions.polList]) {
      const trimmed = loc.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        options.push({
          value: trimmed,
          label: trimmed,
          subLabel:
            selectedCustomer && !isFenderMooringService(selectedService)
              ? "Non-Kontrak (Spot Rate)"
              : undefined,
        });
      }
    }

    if (
      selectedKegiatanLokasi?.trim() &&
      !seen.has(selectedKegiatanLokasi.trim().toLowerCase())
    ) {
      const customVal = selectedKegiatanLokasi.trim();
      options.unshift({
        value: customVal,
        label: customVal,
        subLabel: "Lokasi Dipilih",
      });
    }

    return options;
  }, [
    contractLocations,
    masterOptions.lokasiList,
    masterOptions.polList,
    selectedCustomer,
    selectedService,
    selectedKegiatanLokasi,
  ]);

  // 5. Derived Values dari Utilitas (untuk PBM pakai POL/POD langsung; layanan lain pakai Lokasi Kegiatan lalu POL)
  const contractLocation = useMemo(() => {
    if (isPbmService(selectedService)) {
      return selectedPol?.trim() || undefined;
    }
    if (selectedKegiatanLokasi?.trim()) {
      return selectedKegiatanLokasi.trim();
    }
    if (selectedPol?.trim()) {
      return selectedPol.trim();
    }
    return undefined;
  }, [selectedService, selectedKegiatanLokasi, selectedPol]);

  const contractInfo = useMemo(() => {
    void masterOptions;
    if (!selectedCustomer) {
      return undefined;
    }
    return getContractRateByCustomerAndService(
      selectedCustomer,
      selectedService,
      isFenderMooringService(selectedService) ? undefined : contractLocation,
      selectedEndUser,
    );
  }, [
    selectedCustomer,
    selectedService,
    contractLocation,
    selectedEndUser,
    masterOptions,
  ]);

  const autoPrivateJettyMatch = useMemo(
    () =>
      getAutoPrivateJettyMatch(
        selectedEndUser,
        selectedPol,
        selectedKegiatanLokasi,
        masterOptions.customerList,
        selectedPod,
      ),
    [
      selectedEndUser,
      selectedPol,
      selectedPod,
      selectedKegiatanLokasi,
      masterOptions.customerList,
    ],
  );

  // Auto-selector Tipe Jetty Muat:
  // - Jika POL/POD di Jetty Private sesuai End Customer -> auto-select Private & kunci Public
  // - Jika End Customer / POL/POD berubah dan tidak cocok -> auto-select Public (user tetap bisa ubah manual)
  const prevJettyTriggerKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const hasJettyField =
      isPbmService(selectedService) || isRkbmService(selectedService);
    if (!hasJettyField) {
      return;
    }

    const triggerKey = `${selectedEndUser || ""}|${selectedPol || ""}|${selectedPod || ""}|${selectedKegiatanLokasi || ""}`;
    const triggerChanged =
      prevJettyTriggerKeyRef.current !== null &&
      prevJettyTriggerKeyRef.current !== triggerKey;
    prevJettyTriggerKeyRef.current = triggerKey;

    if (autoPrivateJettyMatch.isAutoPrivate) {
      if (selectedPolJettyType !== "Private") {
        setValue("polJettyType", "Private", { shouldValidate: true });
      }
      return;
    }

    if (triggerChanged || (!initialData && !selectedPolJettyType)) {
      if (selectedPolJettyType !== "Public") {
        setValue("polJettyType", "Public", { shouldValidate: true });
      }
    }
  }, [
    selectedService,
    selectedEndUser,
    selectedPol,
    selectedPod,
    selectedKegiatanLokasi,
    autoPrivateJettyMatch.isAutoPrivate,
    selectedPolJettyType,
    initialData,
    setValue,
  ]);

  const quoteTonnage = parseTonnageInput(rawTonnage);
  const shouldQuotePnbp =
    (isPbmService(selectedService) || isRkbmService(selectedService)) &&
    quoteTonnage > 0 &&
    Boolean(selectedCustomer?.trim());

  const pnbpQuotePayload: PnbpQuoteRequest = useMemo(
    () => ({
      service: selectedService || "",
      activityType: selectedActivity || "Domestik",
      tonnage: quoteTonnage,
      pod: selectedPod?.trim() || undefined,
      pol: selectedPol?.trim() || undefined,
      kegiatanLokasi: contractLocation || selectedKegiatanLokasi?.trim() || undefined,
      customer: selectedCustomer?.trim() || "",
      endUser: selectedEndUser?.trim() || undefined,
      polJettyType: autoPrivateJettyMatch.isAutoPrivate
        ? "Private"
        : selectedPolJettyType || undefined,
      shipmentType: selectedShipmentType || undefined,
    }),
    [
      selectedService,
      selectedActivity,
      quoteTonnage,
      selectedPod,
      selectedPol,
      contractLocation,
      selectedKegiatanLokasi,
      selectedCustomer,
      selectedEndUser,
      autoPrivateJettyMatch.isAutoPrivate,
      selectedPolJettyType,
      selectedShipmentType,
    ],
  );

  const quotePayloadKey = useMemo(
    () => JSON.stringify(pnbpQuotePayload),
    [pnbpQuotePayload],
  );

  const [debouncedQuote, setDebouncedQuote] = useState<{
    key: string;
    payload: PnbpQuoteRequest | null;
  }>({ key: "", payload: null });

  useEffect(() => {
    if (!shouldQuotePnbp) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuote({ key: quotePayloadKey, payload: pnbpQuotePayload });
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldQuotePnbp, quotePayloadKey, pnbpQuotePayload]);

  const pnbpQuoteQuery = usePnbpQuoteQuery(
    debouncedQuote.payload,
    debouncedQuote.key,
    Boolean(shouldQuotePnbp && debouncedQuote.payload),
  );

  const pnbpPreview = shouldQuotePnbp ? (pnbpQuoteQuery.data ?? null) : null;
  const pnbpLoading =
    shouldQuotePnbp &&
    (debouncedQuote.key !== quotePayloadKey || pnbpQuoteQuery.isFetching);
  const pnbpError =
    shouldQuotePnbp &&
    debouncedQuote.key === quotePayloadKey &&
    pnbpQuoteQuery.isError;

  // 6. Action Handlers
  const handleClose = () => {
    prevJettyTriggerKeyRef.current = null;
    reset();
    setSpFile(null);
    setRkbmFile(null);
    setRkbmBongkarFile(null);
    setSuratPenunjukanFile(null);
    setSuratPermohonanFile(null);
    setSuratPernyataanFile(null);
    setFileError(null);
    onClose();
  };

  const handleFormSubmit = async (data: OrderFormData) => {
    const errorMsg = validateOrderFiles({
      data,
      spFile,
      rkbmFile,
      suratPenunjukanFile,
      suratPermohonanFile,
      suratPernyataanFile,
      isEdit: Boolean(initialData),
    });

    if (errorMsg) {
      setFileError(errorMsg);
      toast.error(errorMsg);
      window.setTimeout(() => {
        document
          .getElementById("order-file-upload-section")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    setFileError(null);
    let files;
    try {
      files = await buildOrderFilesPayload({
        spFile,
        rkbmFile,
        rkbmBongkarFile,
        suratPenunjukanFile,
        suratPermohonanFile,
        suratPernyataanFile,
        initialData,
      });
    } catch (err) {
      console.error("Gagal mengunggah berkas order:", err);
      setFileError("Gagal mengunggah berkas. Silakan coba lagi.");
      return;
    }

    const result = await onSubmitSuccess(data, files);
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

    // End Customer tidak pernah di-auto-fill dari kontrak; reset hanya jika user mengganti ke Customer lain
    if (!initialData && prevCustomer && prevCustomer !== nextCustomer) {
      setValue("endUser", "", { shouldDirty: true, shouldValidate: false });
    }
  };

  // Auto-isi Lokasi Kegiatan saat Customer atau Layanan berubah berdasarkan Master Kontrak (kecuali PBM yang memakai POL/POD langsung)
  useEffect(() => {
    if (
      initialData ||
      !selectedCustomer ||
      isFenderMooringService(selectedService)
    ) {
      return;
    }
    if (isPbmService(selectedService)) {
      setValue("kegiatanLokasi", selectedPol || "", {
        shouldValidate: false,
      });
      return;
    }
    // RKBM: tanpa input Lokasi Kegiatan. Pilih lokasi tarif kontrak yang cocok dengan
    // POD (tujuan/drop point, mis. Muara Berau) atau POL; bila tidak ada yang cocok dan
    // kontrak hanya punya 1 lokasi, pakai lokasi itu; selain itu pakai POD/POL apa adanya.
    if (isRkbmService(selectedService)) {
      const route = [selectedPod, selectedPol]
        .filter((v): v is string => Boolean(v?.trim()))
        .map((v) => v.trim().toLowerCase());
      const matched = contractLocations.find((loc) => {
        const l = loc.trim().toLowerCase();
        return Boolean(l) && route.some((r) => r.includes(l) || l.includes(r));
      });
      setValue(
        "kegiatanLokasi",
        matched ??
          (contractLocations.length === 1
            ? contractLocations[0]
            : selectedPod || selectedPol || ""),
        { shouldValidate: false },
      );
      return;
    }
    if (contractLocations.length === 1) {
      setValue("kegiatanLokasi", contractLocations[0], {
        shouldValidate: false,
      });
    } else {
      setValue("kegiatanLokasi", "", { shouldValidate: false });
    }
  }, [
    selectedCustomer,
    selectedEndUser,
    selectedService,
    selectedPol,
    selectedPod,
    contractLocations,
    initialData,
    setValue,
  ]);

  // Auto-switch skema tarif (Contract vs Spot) berdasarkan kecocokan kontrak di Customer + Layanan + Lokasi
  useEffect(() => {
    if (initialData || !selectedCustomer) {
      return;
    }
    setValue("rateType", contractInfo ? "Contract" : "Spot", {
      shouldValidate: false,
    });
  }, [contractInfo, initialData, selectedCustomer, setValue]);

  // Bersihkan error validasi lama saat layanan berganti (Bugfix RKBM vs Kepabeanan - Bug #2)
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

  // Auto-sync satuan charge saat kontrak atau layanan berubah
  useEffect(() => {
    const contractBasis =
      contractInfo?.chargeUnit || contractInfo?.contractBasis;
    if (contractBasis) {
      setValue("chargeUnit", contractBasis);
    } else if (isRkbmService(selectedService)) {
      setValue("chargeUnit", "/Document");
    } else {
      setValue("chargeUnit", "/MT");
    }
    setValue(
      "rkbmMuatChargeUnit",
      contractInfo?.rkbmMuatChargeUnit || "/MT",
    );
    setValue(
      "rkbmBongkarChargeUnit",
      contractInfo?.rkbmBongkarChargeUnit || "/Document",
    );
  }, [contractInfo, selectedService, setValue]);

  const selectedChargeUnit = useWatch({ control, name: "chargeUnit" });
  const selectedRkbmMuatChargeUnit =
    useWatch({ control, name: "rkbmMuatChargeUnit" }) || "/MT";
  const selectedRkbmBongkarChargeUnit =
    useWatch({ control, name: "rkbmBongkarChargeUnit" }) || "/Document";

  // Saat tombol Simpan ditekan tapi validasi gagal: beri tahu field yang kurang
  // (sebelumnya form diam saja bila pesan error tidak terlihat di layar)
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
    fileError,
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
    handleAddNewMaster,
    contractInfo,
    autoPrivateJettyMatch,
    pnbpPreview,
    pnbpLoading,
    pnbpError,
    spFile,
    selectedChargeUnit,
    selectedRkbmMuatChargeUnit,
    selectedRkbmBongkarChargeUnit,
    setSpFile,
    rkbmFile,
    setRkbmFile,
    rkbmBongkarFile,
    setRkbmBongkarFile,
    suratPenunjukanFile,
    setSuratPenunjukanFile,
    suratPermohonanFile,
    setSuratPermohonanFile,
    suratPernyataanFile,
    setSuratPernyataanFile,
    handleClose,
    handleFormSubmit,
    handleCustomerChange,
    // Quick Master Modal
    isQuickMasterOpen,
    quickMasterResource,
    quickMasterFormData,
    setQuickMasterFormData,
    handleSaveQuickMaster,
    handleCloseQuickMaster,
    previewNpwp,
    setPreviewNpwp,
    handleFormInvalid,
  };
};

export type UseCreateOrderModalReturn = ReturnType<typeof useCreateOrderModal>;
