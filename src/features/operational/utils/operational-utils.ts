import type {
  OrderItem,
  OrderStatus,
  OperationalTab,
  OperationalStats,
  RkbmChecklistSectionProps,
} from "@/types";
import { OPERATIONAL_DOCUMENTS_CONFIG } from "@/data/operational-data";
import type { LocationHistoryEntry } from "@/types";
import { isRkbmService } from "@/data/service-constants";
import { RKBM_TRIGGER_TYPE_DESCRIPTIONS } from "@/features/operational/constants/operational-constants";
import type {
  ChecklistItemViewModel,
  FenderMooringDetectionMeta,
  OperationalTableStatusMeta,
  RkbmTriggerMeta,
} from "@/types/Operational/operationalTypes";

/**
 * Status yang sudah masuk tahap Finance. Order dengan status ini tidak boleh
 * dimundurkan statusnya oleh update dari tim Operasional.
 */
export const BILLING_STAGE_STATUSES: OrderStatus[] = [
  "Siap Ditagihkan",
  "Menunggu Pembayaran",
  "Terkirim",
  "Diterima",
  "Lunas",
];

export const isInBillingStage = (status: OrderStatus): boolean =>
  BILLING_STAGE_STATUSES.includes(status);

/**
 * Filter apakah order termasuk order operasional (bukan Draft Sales)
 */
export const isOperationalOrder = (order: OrderItem): boolean => {
  return order.status !== "Draft Sales";
};

export const getOperationalOrders = (orders: OrderItem[]): OrderItem[] => {
  return orders.filter(isOperationalOrder);
};

/**
 * Helper: Cek apakah order sudah selesai tahap operasional (Selesai Muat / Siap Ditagihkan / Lunas)
 */
export const isOperationalCompleted = (order: OrderItem): boolean => {
  return (
    order.status === "Selesai Muat" ||
    isInBillingStage(order.status)
  );
};

/**
 * Helper: Order baru dari Sales yang belum pernah di-update tim Operasional
 * (status masih "Operational" dan belum selesai)
 */
export const isOperationalPending = (order: OrderItem): boolean => {
  return !isOperationalCompleted(order) && order.status === "Operational";
};

/**
 * Helper: Cek apakah order sedang aktif muat/bongkar (BELUM selesai & SUDAH di-update Ops)
 */
export const isOperationalLoading = (order: OrderItem): boolean => {
  return !isOperationalCompleted(order) && !isOperationalPending(order);
};

/**
 * Hitung ringkasan statistik tab operasional secara mutually exclusive (pasti konsisten)
 */
export const computeOperationalStats = (
  operationalOrders: OrderItem[],
): OperationalStats => {
  const total = operationalOrders.length;
  const completed = operationalOrders.filter(isOperationalCompleted).length;
  const pending = operationalOrders.filter(isOperationalPending).length;
  const loading = operationalOrders.filter(isOperationalLoading).length;

  return { total, pending, loading, completed };
};

/**
 * Filter order berdasarkan active tab dan search query
 */
export const filterOperationalOrders = (
  orders: OrderItem[],
  activeTab: OperationalTab,
  searchQuery: string,
): OrderItem[] => {
  return orders.filter((order) => {
    const isPending = isOperationalPending(order);
    const isLoading = isOperationalLoading(order);
    const isCompleted = isOperationalCompleted(order);

    if (activeTab === "pending" && !isPending) {return false;}
    if (activeTab === "loading" && !isLoading) {return false;}
    if (activeTab === "completed" && !isCompleted) {return false;}

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(query);
      const matchVessel = (order.vessel || "").toLowerCase().includes(query);
      const matchArmada = (order.bargeNomination || "")
        .toLowerCase()
        .includes(query);
      const matchCustomer = order.customer.toLowerCase().includes(query);
      return matchId || matchVessel || matchArmada || matchCustomer;
    }

    return true;
  });
};

/**
 * Transformer Checklist Dokumen Operasional untuk RkbmChecklistSection
 */
export const buildChecklistItems = (
  props: RkbmChecklistSectionProps,
): ChecklistItemViewModel[] => {
  const valueMap = {
    hasSkab: { checked: props.hasSkab, onChange: props.onHasSkabChange },
    hasSkb: { checked: props.hasSkb, onChange: props.onHasSkbChange },
    hasRoyalty: {
      checked: props.hasRoyalty,
      onChange: props.onHasRoyaltyChange,
    },
    hasLhv: { checked: props.hasLhv, onChange: props.onHasLhvChange },
    hasBo: { checked: props.hasBo, onChange: props.onHasBoChange },
    hasDsr: {
      checked: Boolean(props.hasDsr),
      onChange: (val: boolean) => props.onHasDsrChange?.(val),
    },
  };

  return OPERATIONAL_DOCUMENTS_CONFIG.map((doc) => ({
    id: doc.id,
    key: doc.key,
    label: doc.label,
    description: doc.description,
    checked: valueMap[doc.key]?.checked ?? false,
    onChange: valueMap[doc.key]?.onChange ?? (() => {}),
    file: props.docFiles?.[doc.key] || null,
    existingFileName: props.existingDocNames?.[doc.key],
    existingFileUrl: props.existingDocUrls?.[doc.key],
    onFileUpload: (f: File | null) => props.onDocFileChange?.(doc.key, f),
  }));
};

export const OPERATIONAL_DOC_BADGES: Array<{
  key: keyof Pick<OrderItem, "hasSkab" | "hasSkb" | "hasRoyalty" | "hasLhv" | "hasBo">;
  shortLabel: string;
  title: string;
}> = [
  { key: "hasSkab", shortLabel: "SKAB", title: "SKAB" },
  { key: "hasSkb", shortLabel: "SKB", title: "SKB" },
  { key: "hasRoyalty", shortLabel: "RYL", title: "Royalty" },
  { key: "hasLhv", shortLabel: "LHV", title: "LHV" },
  { key: "hasBo", shortLabel: "BO", title: "Bunker Order" },
];

export const determineFenderMooringType = (params: {
  fallbackType?: "Fender" | "Mooring" | "Fender & Mooring";
  hasFenderFile: boolean;
  hasFenderExisting: boolean;
  hasMooringReportFile: boolean;
  hasMooringReportExisting: boolean;
  hasMooringJobOrderFile: boolean;
  hasMooringJobOrderExisting: boolean;
}): "Fender" | "Mooring" | "Fender & Mooring" => {
  const hasFender = params.hasFenderFile || params.hasFenderExisting;
  const hasMooring =
    params.hasMooringReportFile ||
    params.hasMooringReportExisting ||
    params.hasMooringJobOrderFile ||
    params.hasMooringJobOrderExisting;

  if (hasFender && hasMooring) {
    return "Fender & Mooring";
  }
  if (hasMooring && !hasFender) {
    return "Mooring";
  }
  if (hasFender && !hasMooring) {
    return "Fender";
  }
  return params.fallbackType || "Fender & Mooring";
};

export const buildNextPositionHistory = (params: {
  order: OrderItem;
  trimmedPosition: string;
  timestampValue: string;
  notes: string;
  updatedBy?: string;
}): LocationHistoryEntry[] => {
  const existingHistory = [...(params.order.positionHistory || [])];
  if (
    params.trimmedPosition &&
    existingHistory.length === 0 &&
    params.order.position &&
    params.order.position !== params.trimmedPosition
  ) {
    existingHistory.push({
      position: params.order.position,
      timestamp:
        params.order.positionUpdatedAt ||
        params.order.startDate ||
        params.timestampValue,
      notes: params.order.operationalNotes || undefined,
    });
  }

  const lastEntry = existingHistory[existingHistory.length - 1];
  const shouldAppend =
    Boolean(params.trimmedPosition) &&
    (!lastEntry ||
      lastEntry.position !== params.trimmedPosition ||
      lastEntry.timestamp !== params.timestampValue);

  if (!shouldAppend) {
    return existingHistory;
  }

  return [
    ...existingHistory,
    {
      position: params.trimmedPosition,
      timestamp: params.timestampValue,
      notes: params.notes || undefined,
      updatedBy: params.updatedBy,
    },
  ];
};

export const resolveOperationalTableStatus = (
  order: OrderItem,
): OperationalTableStatusMeta => {
  const isFinished = isOperationalCompleted(order);
  const isInProgress = order.status !== "Operational";
  const isBongkarOnly =
    isRkbmService(order.service) && order.rkbmType === "Bongkar";
  const actionTerm = isBongkarOnly ? "Bongkar" : "Muat";

  if (isFinished) {
    return {
      variant: "success",
      label: `Selesai ${actionTerm}`,
      actionTerm,
      isFinished: true,
    };
  }
  if (isInProgress) {
    return {
      variant: "info",
      label: `Proses ${actionTerm}`,
      actionTerm,
      isFinished: false,
    };
  }
  return {
    variant: "warning",
    label: "Operational",
    actionTerm,
    isFinished: false,
  };
};

export const resolveRkbmTriggerMeta = (order: OrderItem): RkbmTriggerMeta => {
  const rkbmType = order.rkbmType || "Muat / Bongkar";
  const isSingleUnified = rkbmType === "Muat / Bongkar";
  return {
    rkbmType,
    description:
      RKBM_TRIGGER_TYPE_DESCRIPTIONS[rkbmType] ||
      RKBM_TRIGGER_TYPE_DESCRIPTIONS.Muat,
    isSingleUnified,
    showMuatDoc:
      isSingleUnified || rkbmType === "Muat" || rkbmType === "Muat & Bongkar",
    showBongkarDoc: rkbmType === "Bongkar" || rkbmType === "Muat & Bongkar",
  };
};

export const resolveFenderMooringDetection = (params: {
  order: OrderItem;
  fenderFile: File | null;
  mooringReportFile: File | null;
  mooringJobOrderFile: File | null;
}): FenderMooringDetectionMeta => {
  const { order, fenderFile, mooringReportFile, mooringJobOrderFile } = params;
  const hasFenderDoc = Boolean(fenderFile || order.fenderDocName);
  const hasMooringDoc = Boolean(
    mooringReportFile ||
      order.mooringReportDocName ||
      order.mooringDocName ||
      mooringJobOrderFile ||
      order.mooringJobOrderDocName,
  );

  if (hasFenderDoc && hasMooringDoc) {
    return {
      detectedText: "Jasa Fender & Mooring (Lengkap)",
      badgeText: "Fender & Mooring",
    };
  }
  if (hasMooringDoc) {
    return { detectedText: "Jasa Mooring Saja", badgeText: "Mooring" };
  }
  if (hasFenderDoc) {
    return { detectedText: "Jasa Fender Saja", badgeText: "Fender" };
  }
  return {
    detectedText: "Menunggu Unggah Dokumen Lapangan",
    badgeText: "Belum Ada",
  };
};
