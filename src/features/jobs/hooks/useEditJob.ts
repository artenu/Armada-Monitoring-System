import { useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuthStore } from "@/types/stores/auth-store";
import { useOrderStore } from "@/types/stores/order-store";
import {
  orderSchema,
  type OrderFormData,
} from "@/features/jobs/schema/order-schema";
import { loadJobMasterOptions } from "@/data/job-data";
import { getContractRateByCustomerAndService } from "@/data/pricing-data";
import { isRevisionFor } from "@/data/order-status";
import { isPbmService, isFenderMooringService } from "@/data/service-constants";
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
import { usePreloadMasterDataQuery } from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/types/stores/toast-store";
import { confirmDialog } from "@/types/stores/confirm-store";
import { buildSendToOpsConfirm } from "../utils/order-confirm-summary";
import { useOrderQuickMasterModal } from "./useOrderQuickMasterModal";
import { useAutoPrivateJetty } from "./useAutoPrivateJetty";
import { useEditJobDocs } from "./useEditJobDocs";
import { useOrderPnbpQuote } from "./useOrderPnbpQuote";

/** Role yang boleh memperbaiki order yang dikembalikan ke Sales (sama dengan backend) */
const SALES_EDIT_ROLES = new Set(["sales", "sales_ops", "admin", "direktur"]);

/** Hook utama pengelola halaman Edit & Detail Job Sales. */
export const useEditJob = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const fromState = (location.state as { from?: string } | null)?.from;
  const backTo =
    fromState ?? (user?.role === "operasional" ? "/operational" : "/jobs");

  const {
    getOrderById,
    fetchOrders,
    updateOrder,
    sendToOperational,
    resubmitRevision,
  } = useOrderStore();

  const order = id ? getOrderById(id) : undefined;
  /** Dikembalikan Finance ke Sales: semua data bisa diubah kecuali layanan */
  const isRevising = Boolean(
    order &&
    isRevisionFor(order, "Sales") &&
    SALES_EDIT_ROLES.has(user?.role ?? ""),
  );
  const isEditable = order?.status === "Draft Sales" || isRevising;

  useEffect(() => {
    if (!order) {
      void fetchOrders();
    }
  }, [order, fetchOrders]);

  const { data: preloadedMaster } = usePreloadMasterDataQuery(true);
  const masterOptions = useMemo(
    () => preloadedMaster?.options ?? loadJobMasterOptions(),
    [preloadedMaster],
  );

  const editDocs = useEditJobDocs(order);

  const initialPairs = parseFleetPairs(order?.bargeNomination, order?.tugBoat);
  const initialTug = initialPairs
    .map((p) => p.tugBoat)
    .filter(Boolean)
    .join(", ");
  const initialBarge = initialPairs
    .map((p) => p.barge)
    .filter(Boolean)
    .join(", ");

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
          // Sama dengan form buat order & server: tanpa pilihan = Public (PNBP berbayar)
          polJettyType: order.polJettyType || "Public",
          rateType: order.rateType || "Contract",
          customsTransportMode: order.customsTransportMode || "Tongkang",
          includeCoo: order.includeCoo || false,
          spotRateAmount: order.spotRateAmount
            ? new Intl.NumberFormat("id-ID").format(order.spotRateAmount)
            : "",
        }
      : undefined,
  });

  const quickMaster = useOrderQuickMasterModal(setValue);

  const selectedCustomer = useWatch({ control, name: "customer" });
  const selectedService = useWatch({ control, name: "service" });
  const selectedActivity = useWatch({ control, name: "activityType" });
  const rawTonnage = useWatch({ control, name: "estimatedTonnage" });
  const selectedShipmentType = useWatch({ control, name: "shipmentType" });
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

  const { autoPrivateJettyMatch } = useAutoPrivateJetty({
    enabled: isEditable,
    defaultPublicWhenEmpty: false,
    selectedService: selectedService ?? order?.service,
    selectedEndUser: selectedEndUser ?? order?.endUser,
    selectedPol: selectedPol ?? order?.pol,
    selectedPod: selectedPod ?? order?.pod,
    selectedKegiatanLokasi: selectedKegiatanLokasi ?? order?.kegiatanLokasi,
    selectedPolJettyType,
    customerList: masterOptions.customerList,
    setValue,
  });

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

  const { pnbpPreview, pnbpLoading, pnbpError } = useOrderPnbpQuote({
    selectedService: selectedService ?? order?.service,
    selectedActivity: selectedActivity ?? order?.activityType,
    rawTonnage:
      rawTonnage ??
      (order?.estimatedTonnage
        ? new Intl.NumberFormat("id-ID").format(order.estimatedTonnage)
        : undefined),
    selectedPod: selectedPod ?? order?.pod,
    selectedPol: selectedPol ?? order?.pol,
    contractLocation: resolvedContractLocation,
    selectedKegiatanLokasi: selectedKegiatanLokasi ?? order?.kegiatanLokasi,
    selectedCustomer: selectedCustomer ?? order?.customer,
    selectedEndUser: selectedEndUser ?? order?.endUser,
    isAutoPrivate: autoPrivateJettyMatch.isAutoPrivate,
    selectedPolJettyType: selectedPolJettyType ?? order?.polJettyType,
    selectedShipmentType: selectedShipmentType ?? order?.shipmentType,
  });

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
    const pic = findCustomerPic(e.target.value, masterOptions.customerList);
    setValue("customerPic", pic, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(pic),
    });
    setValue("endUser", "", { shouldDirty: true, shouldValidate: false });
  };

  const saveOrder = async (data: OrderFormData): Promise<boolean> => {
    if (!order) {
      return false;
    }

    try {
      const uploadedDocFields = await editDocs.uploadReplacementDocs();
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
        data.service,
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
          Number(
            (data.estimatedTonnage || "").replace(/\./g, "").replace(",", "."),
          ) || 0,
        fleetPairs: data.fleetPairs,
        chargeUnit: data.chargeUnit || order.chargeUnit || "/MT",
        customerPic: data.customerPic,
        notes: data.notes,
        // PBM tidak memakai tipe jetty (PNBP selalu berbayar, 21 Des 2026)
        polJettyType: isPbmService(data.service)
          ? undefined
          : ((autoMatchSubmit.isAutoPrivate
              ? "Private"
              : data.polJettyType || "Public") as "Private" | "Public"),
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
      return false;
    }
    return true;
  };

  const handleFormSubmit = async (data: OrderFormData) => {
    if (await saveOrder(data)) {
      toast.success("Perubahan order berhasil disimpan!");
      navigate("/jobs");
    }
  };

  /** Dikembalikan ke kedua tim: setelah Sales, order diteruskan ke Operasional */
  const nextTeam = order?.revisionOpsReason ? "Operasional" : "Finance";

  /** Simpan perbaikan lalu kirim order ke tim berikutnya */
  const handleSubmitRevision = handleSubmit(
    async (data) => {
      if (!order) {
        return;
      }
      const ok = await confirmDialog({
        title: `Kirim ke ${nextTeam}?`,
        message: `Perubahan order ${order.id} disimpan lalu order dikirim ke ${nextTeam}. Pastikan yang diminta Finance sudah diperbaiki: "${order.revisionReason ?? "-"}"`,
        confirmLabel: "Simpan & Kirim",
        cancelLabel: "Periksa Lagi",
      });
      if (!ok || !(await saveOrder(data))) {
        return;
      }
      try {
        const next = await resubmitRevision(order.id);
        if (isRevisionFor(next, "Operasional")) {
          toast.info(
            `Order ${order.id} diteruskan ke Operasional: ${next.revisionReason ?? ""}`,
          );
        } else {
          toast.success(`Order ${order.id} dikirim kembali ke Finance.`);
        }
        navigate("/jobs");
      } catch (err) {
        console.error("Gagal mengirim revisi:", err);
        toast.error(
          getErrorMessage(
            err,
            "Perubahan tersimpan, tetapi order gagal dikirim. Silakan coba lagi.",
          ),
        );
      }
    },
    () => toast.error("Lengkapi dulu kolom yang wajib diisi."),
  );

  const handleSendOps = async () => {
    if (!order) {
      return;
    }
    const ok = await confirmDialog(buildSendToOpsConfirm(order));
    if (!ok) {
      return;
    }
    try {
      await sendToOperational(order.id);
      toast.success(`Order ${order.id} dikirim ke tim Operasional.`);
      navigate("/jobs");
    } catch (err) {
      console.error("Gagal mengirim order:", err);
      toast.error(getErrorMessage(err, "Gagal mengirim order ke Operasional."));
    }
  };

  return {
    id,
    order,
    isEditable,
    isRevising,
    nextTeam,
    handleSubmitRevision,
    navigate,
    backTo,
    previewUrl: editDocs.previewUrl,
    previewName: editDocs.previewName,
    replacementDocs: editDocs.replacementDocs,
    handleFileChange: editDocs.handleFileChange,
    masterOptions,
    register,
    control,
    handleSubmit,
    errors,
    isSubmitting,
    handleFormSubmit,
    handleSendOps,
    selectedService,
    selectedActivity,
    selectedRateType,
    selectedIncludeCoo,
    selectedVessel,
    selectedCustomsTransportMode,
    selectedTugBoat,
    selectedBargeNomination,
    selectedPolJettyType,
    autoPrivateJettyMatch,
    pnbpPreview,
    pnbpLoading,
    pnbpError,
    endUserOptions,
    contractInfo,
    setValue,
    clearErrors,
    handleCustomerChange,
    ...quickMaster,
  };
};

export type UseEditJobReturn = ReturnType<typeof useEditJob>;
