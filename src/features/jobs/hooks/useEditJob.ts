import { useState, useEffect, useRef, useMemo, type FormEvent } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useOrderStore } from "@/stores/order-store";
import {
  orderSchema,
  type OrderFormData,
} from "@/features/jobs/schema/order-schema";
import { loadJobMasterOptions } from "@/data/job-data";
import { getContractRateByCustomerAndService } from "@/data/pricing-data";
import {
  isPbmService,
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import {
  buildEndUserSelectOptions,
  findCustomerPic,
  parseFleetPairs,
  getAutoPrivateJettyMatch,
} from "@/features/jobs/utils/create-order-modal-utils";
import {
  formatArmadaNomination,
  resolveOrderRouteAndLocation,
} from "@/features/jobs/utils/job-utils";
import { getErrorMessage } from "@/utils/error";
import type { ReplacementDocEntry } from "@/types/jobs/jobTypes";
import {
  usePreloadMasterDataQuery,
  useQuickAddMasterItemMutation,
} from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/stores/toast-store";
import { confirmDialog } from "@/stores/confirm-store";
import type {
  MasterResourceKey,
  MasterFormData,
  NpwpPreviewData,
} from "@/types/master/master-data";
import { uploadFile } from "@/lib/file-storage";

export const useEditJob = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  // Halaman asal untuk tombol "Kembali" (mis. dari Job Operational)
  const fromState = (location.state as { from?: string } | null)?.from;
  const backTo =
    fromState ?? (user?.role === "operasional" ? "/operational" : "/jobs");
  const { getOrderById, fetchOrders, updateOrder, sendToOperational } =
    useOrderStore();

  const order = id ? getOrderById(id) : undefined;
  const isEditable = order?.status === "Draft Sales";

  useEffect(() => {
    if (!order) {
      void fetchOrders();
    }
  }, [order, fetchOrders]);

  // Data master opsi via TanStack Query
  const { data: preloadedMaster } = usePreloadMasterDataQuery(true);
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

      // Update field value atau panggil callback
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

  const initialDocUrl =
    order?.spDocUrl ||
    order?.siDocUrl ||
    order?.rkbmSuratPenunjukanDocUrl ||
    order?.rkbmSuratPermohonanDocUrl ||
    order?.rkbmSuratPernyataanDocUrl ||
    "";
  const initialDocName =
    order?.spDocName ||
    order?.siDocName ||
    order?.rkbmSuratPenunjukanDocName ||
    order?.rkbmSuratPermohonanDocName ||
    order?.rkbmSuratPernyataanDocName ||
    (initialDocUrl ? "Dokumen_Order.pdf" : "Belum ada berkas terlampir");
  const [previewUrl, setPreviewUrl] = useState<string>(initialDocUrl);
  const [previewName, setPreviewName] = useState<string>(initialDocName);
  // Berkas pengganti yang baru dipilih per slot dokumen (diunggah permanen saat disimpan)
  const [replacementDocs, setReplacementDocs] = useState<
    Record<string, ReplacementDocEntry>
  >({});
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    docKey = "spDoc",
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const objUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(objUrl);
    setReplacementDocs((prev) => {
      const prevEntry = prev[docKey];
      if (prevEntry?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(prevEntry.previewUrl);
      }
      return {
        ...prev,
        [docKey]: {
          file,
          previewUrl: objUrl,
          previewName: file.name,
        },
      };
    });
    if (docKey === "spDoc") {
      setPreviewName(file.name);
      setPreviewUrl(objUrl);
    }
  };

  const initialPairs = parseFleetPairs(order?.bargeNomination, order?.tugBoat);
  const initialTug = initialPairs
    .map((p) => p.tugBoat)
    .filter(Boolean)
    .join(", ");
  const initialBarge = initialPairs
    .map((p) => p.barge)
    .filter(Boolean)
    .join(", ");

  // Form Management
  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: yupResolver(orderSchema) as Resolver<OrderFormData>,
    values: order
      ? {
          customer: order.customer,
          endUser: order.endUser || "",
          vessel: order.vessel || "",
          activityType: order.activityType || "Domestik",
          service: order.service,
          pol: order.pol,
          pod: order.pod,
          chargeUnit: order.chargeUnit || "/MT",
          startDate: order.startDate,
          estimatedTonnage: new Intl.NumberFormat("id-ID").format(
            order.estimatedTonnage,
          ),
          customerPic: order.customerPic || "",
          notes: order.notes || "",
          shipmentType: order.shipmentType || "Batu Bara",
          tugBoat: initialTug,
          bargeNomination: initialBarge,
          fleetPairs: order.fleetPairs,
          rkbmType: order.rkbmType || "Muat / Bongkar",
          kegiatanLokasi: order.kegiatanLokasi || "",
          polJettyType: order.polJettyType || "Private",
          rateType: order.rateType || "Contract",
          customsTransportMode: order.customsTransportMode || "Tongkang",
          includeCoo: order.includeCoo || false,
          spotRateAmount: order.spotRateAmount
            ? new Intl.NumberFormat("id-ID").format(order.spotRateAmount)
            : "",
        }
      : undefined,
  });

  const selectedCustomer = useWatch({ control, name: "customer" });
  const selectedService = useWatch({ control, name: "service" });
  const selectedRateType = useWatch({ control, name: "rateType" });
  const selectedIncludeCoo = useWatch({ control, name: "includeCoo" });
  const selectedVessel = useWatch({ control, name: "vessel" });
  const selectedEndUser = useWatch({ control, name: "endUser" });
  const selectedPol = useWatch({ control, name: "pol" });
  const selectedKegiatanLokasi = useWatch({ control, name: "kegiatanLokasi" });
  const selectedPod = useWatch({ control, name: "pod" });
  const selectedPolJettyType = useWatch({ control, name: "polJettyType" });
  const selectedCustomsTransportMode = useWatch({
    control,
    name: "customsTransportMode",
  });
  const selectedTugBoat = useWatch({ control, name: "tugBoat" });
  const selectedBargeNomination = useWatch({
    control,
    name: "bargeNomination",
  });

  const autoPrivateJettyMatch = getAutoPrivateJettyMatch(
    selectedEndUser ?? order?.endUser,
    selectedPol ?? order?.pol,
    selectedKegiatanLokasi ?? order?.kegiatanLokasi,
    masterOptions.customerList,
    selectedPod ?? order?.pod,
  );

  const prevEditJettyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isEditable) {
      return;
    }
    const hasJettyField =
      isPbmService(selectedService) || isRkbmService(selectedService);
    if (!hasJettyField) {
      return;
    }

    const currEndUser = selectedEndUser ?? order?.endUser ?? "";
    const currPol = selectedPol ?? order?.pol ?? "";
    const currPod = selectedPod ?? order?.pod ?? "";
    const currLok = selectedKegiatanLokasi ?? order?.kegiatanLokasi ?? "";
    const triggerKey = `${currEndUser}|${currPol}|${currPod}|${currLok}`;
    const triggerChanged =
      prevEditJettyKeyRef.current !== null &&
      prevEditJettyKeyRef.current !== triggerKey;
    prevEditJettyKeyRef.current = triggerKey;

    if (autoPrivateJettyMatch.isAutoPrivate) {
      if (selectedPolJettyType !== "Private") {
        setValue("polJettyType", "Private", { shouldValidate: true });
      }
      return;
    }

    if (triggerChanged && selectedPolJettyType !== "Public") {
      setValue("polJettyType", "Public", { shouldValidate: true });
    }
  }, [
    isEditable,
    selectedService,
    selectedEndUser,
    selectedPol,
    selectedPod,
    selectedKegiatanLokasi,
    order?.endUser,
    order?.pol,
    order?.pod,
    order?.kegiatanLokasi,
    autoPrivateJettyMatch.isAutoPrivate,
    selectedPolJettyType,
    setValue,
  ]);

  const endUserOptions = useMemo(
    () =>
      buildEndUserSelectOptions({
        customerList: masterOptions.customerList,
        selectedCustomer: selectedCustomer ?? order?.customer,
        selectedService: selectedService ?? order?.service,
        selectedEndUser: selectedEndUser ?? order?.endUser,
      }),
    [
      masterOptions.customerList,
      selectedCustomer,
      order?.customer,
      selectedService,
      order?.service,
      selectedEndUser,
      order?.endUser,
    ],
  );

  const resolvedContractLocation = useMemo(() => {
    const svc = selectedService ?? order?.service;
    if (isFenderMooringService(svc)) {
      return undefined;
    }
    if (isPbmService(svc)) {
      return (selectedPol ?? order?.pol)?.trim() || undefined;
    }
    return (
      (selectedKegiatanLokasi ?? order?.kegiatanLokasi)?.trim() ||
      (selectedPol ?? order?.pol)?.trim() ||
      undefined
    );
  }, [
    selectedService,
    order?.service,
    selectedPol,
    order?.pol,
    selectedKegiatanLokasi,
    order?.kegiatanLokasi,
  ]);

  const contractInfo = useMemo(() => {
    void masterOptions;
    const cust = selectedCustomer ?? order?.customer;
    if (!cust) {
      return undefined;
    }
    return getContractRateByCustomerAndService(
      cust,
      selectedService ?? order?.service,
      resolvedContractLocation,
      selectedEndUser ?? order?.endUser,
    );
  }, [
    masterOptions,
    selectedCustomer,
    order?.customer,
    selectedService,
    order?.service,
    resolvedContractLocation,
    selectedEndUser,
    order?.endUser,
  ]);

  const prevEditContractKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isEditable || !order || !selectedCustomer) {
      return;
    }
    const triggerKey = `${order.id}|${selectedCustomer}|${selectedService || ""}|${selectedEndUser || ""}|${resolvedContractLocation || ""}`;
    if (prevEditContractKeyRef.current === null) {
      prevEditContractKeyRef.current = triggerKey;
      return;
    }
    if (prevEditContractKeyRef.current === triggerKey) {
      return;
    }
    prevEditContractKeyRef.current = triggerKey;

    setValue("rateType", contractInfo ? "Contract" : "Spot", {
      shouldValidate: false,
    });
    if (contractInfo?.chargeUnit || contractInfo?.contractBasis) {
      setValue(
        "chargeUnit",
        contractInfo.chargeUnit || contractInfo.contractBasis || "/MT",
      );
    }
  }, [
    isEditable,
    order,
    selectedCustomer,
    selectedService,
    selectedEndUser,
    resolvedContractLocation,
    contractInfo,
    setValue,
  ]);

  const handleCustomerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const custName = e.target.value;
    const pic = findCustomerPic(custName, masterOptions.customerList);
    setValue("customerPic", pic, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(pic),
    });

    // End Customer tidak di-auto-fill dari kontrak; reset agar user memilih ulang End Customer yang sesuai
    setValue("endUser", "", { shouldDirty: true, shouldValidate: false });
  };

  const handleFormSubmit = async (data: OrderFormData) => {
    if (!order) {
      return;
    }

    // Unggah berkas pengganti sesuai tab/slot dokumen yang diganti user (Bugfix #3)
    const uploadedDocFields: Record<string, string> = {};
    for (const [docKey, entry] of Object.entries(replacementDocs)) {
      const uploadedUrl = await uploadFile(entry.file);
      if (docKey === "penunjukan") {
        uploadedDocFields.rkbmSuratPenunjukanDocName = entry.previewName;
        uploadedDocFields.rkbmSuratPenunjukanDocUrl = uploadedUrl;
      } else if (docKey === "permohonan") {
        uploadedDocFields.rkbmSuratPermohonanDocName = entry.previewName;
        uploadedDocFields.rkbmSuratPermohonanDocUrl = uploadedUrl;
      } else if (docKey === "pernyataan") {
        uploadedDocFields.rkbmSuratPernyataanDocName = entry.previewName;
        uploadedDocFields.rkbmSuratPernyataanDocUrl = uploadedUrl;
      } else if (docKey === "rkbmMuat") {
        uploadedDocFields.rkbmMuatDocName = entry.previewName;
        uploadedDocFields.rkbmMuatDocUrl = uploadedUrl;
        uploadedDocFields.rkbmDocName = entry.previewName;
        uploadedDocFields.rkbmDocUrl = uploadedUrl;
      } else if (docKey === "rkbmBongkar") {
        uploadedDocFields.rkbmBongkarDocName = entry.previewName;
        uploadedDocFields.rkbmBongkarDocUrl = uploadedUrl;
      } else {
        uploadedDocFields.spDocName = entry.previewName;
        uploadedDocFields.spDocUrl = uploadedUrl;
        uploadedDocFields.siDocName = entry.previewName;
        uploadedDocFields.siDocUrl = uploadedUrl;
      }
    }

    try {
      const {
        isFenderMooring,
        isCustoms,
        resolvedPol,
        resolvedPod,
        resolvedDropPoint,
        resolvedKegiatanLokasi,
      } = resolveOrderRouteAndLocation({
        service: data.service,
        pol: data.pol,
        pod: data.pod,
        kegiatanLokasi: data.kegiatanLokasi || order.kegiatanLokasi,
        customsTransportMode: data.customsTransportMode,
        vessel: data.vessel,
      });
      const autoMatchSubmit = getAutoPrivateJettyMatch(
        data.endUser,
        resolvedPol,
        resolvedKegiatanLokasi,
        masterOptions.customerList,
        data.pod,
      );

      const matchedSubmitContract = getContractRateByCustomerAndService(
        data.customer,
        data.service,
        resolvedKegiatanLokasi,
        data.endUser,
      );

      await updateOrder(order.id, {
        vessel: data.vessel,
        tugBoat: isFenderMooring ? undefined : data.tugBoat,
        bargeNomination: isFenderMooring
          ? "-"
          : formatArmadaNomination(data.tugBoat, data.bargeNomination),
        shipmentType: data.shipmentType,
        customer: data.customer,
        endUser: data.endUser,
        activityType: isCustoms
          ? undefined
          : (data.activityType as "Ekspor" | "Domestik" | "Impor"),
        service: data.service,
        rkbmType: (data.rkbmType || order.rkbmType || "Muat / Bongkar") as
          | "Muat / Bongkar"
          | "Muat & Bongkar"
          | "Bongkar"
          | "Muat",
        pol: resolvedPol,
        pod: resolvedPod,
        kegiatanLokasi: resolvedKegiatanLokasi,
        dropPoint: resolvedDropPoint,
        startDate: data.startDate,
        estimatedTonnage:
          Number((data.estimatedTonnage || "").replace(/\./g, "")) || 0,
        fleetPairs: data.fleetPairs,
        chargeUnit: data.chargeUnit || order.chargeUnit || "/MT",
        customerPic: data.customerPic,
        notes: data.notes,
        // --- Teruskan data adaptif layanan ---
        polJettyType: (autoMatchSubmit.isAutoPrivate
          ? "Private"
          : data.polJettyType || "Private") as "Private" | "Public",
        rateType: (data.rateType as "Contract" | "Spot") || "Contract",
        contractNo:
          data.rateType === "Contract"
            ? matchedSubmitContract?.contractNo
            : undefined,
        customsTransportMode: data.customsTransportMode || "Tongkang",
        includeCoo: Boolean(data.includeCoo),
        spotRateAmount: data.spotRateAmount
          ? Number(data.spotRateAmount.replace(/\./g, ""))
          : undefined,
        ...uploadedDocFields,
      });
    } catch (err) {
      console.error("Gagal menyimpan order:", err);
      toast.error(
        getErrorMessage(
          err,
          "Gagal menyimpan perubahan order. Silakan coba lagi.",
        ),
      );
      return;
    }

    toast.success("Perubahan order berhasil disimpan!");
    navigate("/jobs");
  };

  const handleSendOps = async () => {
    if (!order) {
      return;
    }
    const ok = await confirmDialog({
      title: "Kirim ke Tim Operasional",
      message: `Kirim order ${order.id} ke tim Operasional?`,
      confirmLabel: "Ya, Kirim",
    });
    if (ok) {
      try {
        await sendToOperational(order.id);
        toast.success(`Order ${order.id} dikirim ke tim Operasional.`);
        navigate("/jobs");
      } catch (err) {
        console.error("Gagal mengirim order:", err);
        toast.error(
          getErrorMessage(err, "Gagal mengirim order ke Operasional."),
        );
      }
    }
  };

  return {
    id,
    order,
    isEditable,
    navigate,
    backTo,
    previewUrl,
    previewName,
    replacementDocs,
    handleFileChange,
    masterOptions,
    register,
    control,
    handleSubmit,
    errors,
    isSubmitting,
    handleFormSubmit,
    handleSendOps,
    selectedService,
    selectedRateType,
    selectedIncludeCoo,
    selectedVessel,
    selectedCustomsTransportMode,
    selectedTugBoat,
    selectedBargeNomination,
    selectedPolJettyType,
    autoPrivateJettyMatch,
    endUserOptions,
    contractInfo,
    setValue,
    clearErrors,
    handleCustomerChange,
    handleAddNewMaster,
    // Quick Master Modal
    isQuickMasterOpen,
    quickMasterResource,
    quickMasterFormData,
    setQuickMasterFormData,
    handleSaveQuickMaster,
    handleCloseQuickMaster,
    previewNpwp,
    setPreviewNpwp,
  };
};

export type UseEditJobReturn = ReturnType<typeof useEditJob>;
