import { useState, useEffect, type FormEvent } from "react";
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
import { isCustomsService } from "@/data/service-constants";
import {
  findCustomerPic,
  parseFleetPairs,
} from "@/features/jobs/utils/create-order-modal-utils";
import { formatArmadaNomination } from "@/features/jobs/utils/job-utils";
import { masterService } from "@/features/master/services/master-service";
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
  const { getOrderById, fetchOrders, updateOrder, sendToOperational } = useOrderStore();

  const order = id ? getOrderById(id) : undefined;
  const isEditable = order?.status === "Draft Sales";

  useEffect(() => {
    if (!order) {
      void fetchOrders();
    }
  }, [order, fetchOrders]);

  // Data master opsi (Customer, POL, POD, dll)
  const [masterOptions, setMasterOptions] = useState(() => loadJobMasterOptions());

  useEffect(() => {
    void masterService.preloadAllMasterData().then(() => {
      setMasterOptions(loadJobMasterOptions());
    });
  }, []);

  // Modal Lengkap Tambah Master Data Langsung dari Dropdown (MOM 24 Nov 2026: Poin 2)
  const [isQuickMasterOpen, setIsQuickMasterOpen] = useState(false);
  const [quickMasterResource, setQuickMasterResource] =
    useState<MasterResourceKey>("customer");
  const [quickMasterFieldName, setQuickMasterFieldName] = useState<string>("customer");
  const [onMasterCreatedCallback, setOnMasterCreatedCallback] = useState<
    ((createdName: string) => void) | null
  >(null);
  const [previewNpwp, setPreviewNpwp] = useState<NpwpPreviewData | null>(null);
  const [quickMasterFormData, setQuickMasterFormData] = useState<MasterFormData>({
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
    targetField?: string,
    onCreated?: (createdName: string) => void,
  ) => {
    setQuickMasterResource(resource);
    setQuickMasterFieldName(targetField || resource);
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
      const createdItem = await masterService.quickAddMasterItem(
        quickMasterResource,
        quickMasterFormData.nama.trim(),
        {
          subDetail: quickMasterFormData.subDetail.trim() || undefined,
          kontak: quickMasterFormData.kontak.trim() || undefined,
          picName: quickMasterFormData.picName.trim() || undefined,
          npwpDocName: quickMasterFormData.npwpDocName,
          npwpDocUrl: quickMasterFormData.npwpDocUrl,
          status: quickMasterFormData.status,
        },
      );

      // Refresh master options
      setMasterOptions(loadJobMasterOptions());

      // Update field value atau panggil callback
      if (onMasterCreatedCallback) {
        onMasterCreatedCallback(createdItem.nama);
      } else if (quickMasterFieldName) {
        setValue(
          quickMasterFieldName as keyof OrderFormData,
          createdItem.nama,
          { shouldValidate: true },
        );
        if (quickMasterResource === "customer") {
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
    targetField?: string,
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
    Record<string, { file: File; previewUrl: string; previewName: string }>
  >({});

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    docKey = "spDoc",
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const objUrl = URL.createObjectURL(file);
    setReplacementDocs((prev) => ({
      ...prev,
      [docKey]: {
        file,
        previewUrl: objUrl,
        previewName: file.name,
      },
    }));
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

  const selectedService = useWatch({ control, name: "service" });
  const selectedRateType = useWatch({ control, name: "rateType" });
  const selectedIncludeCoo = useWatch({ control, name: "includeCoo" });
  const selectedVessel = useWatch({ control, name: "vessel" });
  const selectedCustomsTransportMode = useWatch({
    control,
    name: "customsTransportMode",
  });
  const selectedTugBoat = useWatch({ control, name: "tugBoat" });
  const selectedBargeNomination = useWatch({
    control,
    name: "bargeNomination",
  });

  const handleCustomerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const custName = e.target.value;
    const pic = findCustomerPic(custName, masterOptions.customerList);
    setValue("customerPic", pic, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(pic),
    });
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
      const isCustoms = isCustomsService(data.service);
      const isCustomsTongkang =
        isCustoms && (data.customsTransportMode || "Tongkang") !== "Vessel";
      const resolvedPol = isCustomsTongkang ? "-" : data.pol || "-";
      const resolvedPod = isCustomsTongkang
        ? "-"
        : isCustoms
          ? data.pol || "-"
          : data.pod || "-";
      const resolvedDropPoint = isCustomsTongkang
        ? "Via Tongkang"
        : isCustoms
          ? data.pol || "Via Vessel"
          : `${data.pol || "-"} → ${data.pod || "-"}`;

      await updateOrder(order.id, {
        vessel: data.vessel,
        tugBoat: data.tugBoat,
        bargeNomination: formatArmadaNomination(
          data.tugBoat,
          data.bargeNomination,
        ),
        shipmentType: data.shipmentType,
        customer: data.customer,
        endUser: data.endUser,
        activityType: data.activityType as "Ekspor" | "Domestik" | "Impor",
        service: data.service,
        pol: resolvedPol,
        pod: resolvedPod,
        dropPoint: resolvedDropPoint,
        startDate: data.startDate,
        estimatedTonnage:
          Number((data.estimatedTonnage || "").replace(/\./g, "")) || 0,
        chargeUnit: data.chargeUnit || order.chargeUnit || "/MT",
        customerPic: data.customerPic,
        notes: data.notes,
        // --- Teruskan data adaptif layanan ---
        polJettyType: (data.polJettyType as "Private" | "Public") || "Private",
        rateType: (data.rateType as "Contract" | "Spot") || "Contract",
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
        err instanceof Error && err.message
          ? err.message
          : "Gagal menyimpan perubahan order. Silakan coba lagi.",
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
          err instanceof Error && err.message
            ? err.message
            : "Gagal mengirim order ke Operasional.",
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
