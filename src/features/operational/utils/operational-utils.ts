import type {
  OrderItem,
  OrderStatus,
  OperationalTab,
  OperationalStats,
  RkbmChecklistSectionProps,
} from "@/types";
import { OPERATIONAL_DOCUMENTS_CONFIG } from "@/data/operational-data";
import { parseFleetPairs } from "@/features/jobs/utils/create-order-modal-utils";
import type { FleetPairData, LocationHistoryEntry } from "@/types";
import {
  isCustomsService,
  isFenderMooringService,
  isPbmService,
  isRkbmService,
} from "@/data/service-constants";
import {
  isInRevision,
  isOrderCancelled,
  isRevisionFor,
} from "@/data/order-status";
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
    isInBillingStage(order.status) ||
    isRevisionFor(order, "Sales")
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
  return (
    !isOrderCancelled(order) &&
    !isRevisionFor(order, "Operasional") &&
    !isOperationalCompleted(order) &&
    !isOperationalPending(order)
  );
};

/**
 * Hitung ringkasan statistik tab operasional secara mutually exclusive (pasti konsisten)
 */
export const computeOperationalStats = (
  operationalOrders: OrderItem[],
): OperationalStats => {
  const cancelled = operationalOrders.filter(isOrderCancelled).length;
  // Order dibatalkan tidak dihitung sebagai order operasional aktif
  const total = operationalOrders.length - cancelled;
  const completed = operationalOrders.filter(isOperationalCompleted).length;
  const pending = operationalOrders.filter(isOperationalPending).length;
  const loading = operationalOrders.filter(isOperationalLoading).length;

  const revision = operationalOrders.filter((o) =>
    isRevisionFor(o, "Operasional"),
  ).length;

  return { total, pending, loading, completed, revision, cancelled };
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
    const isCancelled = isOrderCancelled(order);

    // Tab "Semua" hanya order aktif; order dibatalkan punya tab sendiri
    if (activeTab === "cancelled" ? !isCancelled : isCancelled) {
      return false;
    }

    if (activeTab === "pending" && !isPending) {
      return false;
    }
    if (activeTab === "loading" && !isLoading) {
      return false;
    }
    if (activeTab === "revision" && !isRevisionFor(order, "Operasional")) {
      return false;
    }
    if (activeTab === "completed" && !isCompleted) {
      return false;
    }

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
  key: keyof Pick<
    OrderItem,
    "hasSkab" | "hasSkb" | "hasRoyalty" | "hasLhv" | "hasBo"
  >;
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

export interface OperationalActionMeta {
  actionTerm: string;
  modalTitle: string;
  dateLabel: string;
  bannerLead: string;
  submitLabel: string;
}

export const resolveOperationalActionMeta = (
  order: OrderItem,
): OperationalActionMeta => {
  if (isPbmService(order.service)) {
    return {
      actionTerm: "Bongkar Muat",
      modalTitle: "Konfirmasi Selesai Bongkar Muat (PBM)",
      dateLabel: "Tanggal Selesai Bongkar Muat",
      bannerLead: "Menyelesaikan pekerjaan bongkar muat (PBM)",
      submitLabel: "Bongkar Muat",
    };
  }
  if (isCustomsService(order.service)) {
    return {
      actionTerm: "Kepabeanan",
      modalTitle: "Konfirmasi Selesai Pengawasan Kepabeanan",
      dateLabel: "Tanggal Selesai Kepabeanan",
      bannerLead: "Menyelesaikan pengawasan kepabeanan",
      submitLabel: "Kepabeanan",
    };
  }
  if (isFenderMooringService(order.service)) {
    return {
      actionTerm: "Fender & Mooring",
      modalTitle: "Konfirmasi Selesai Fender & Mooring",
      dateLabel: "Tanggal Selesai Fender & Mooring",
      bannerLead: "Menyelesaikan layanan fender & mooring",
      submitLabel: "Fender & Mooring",
    };
  }
  if (isRkbmService(order.service)) {
    if (order.rkbmType === "Bongkar") {
      return {
        actionTerm: "Bongkar",
        modalTitle: "Konfirmasi Selesai Bongkar (RKBM)",
        dateLabel: "Tanggal Selesai Bongkar",
        bannerLead: "Menyelesaikan proses bongkar (RKBM)",
        submitLabel: "Bongkar",
      };
    }
    if (order.rkbmType === "Muat & Bongkar") {
      return {
        actionTerm: "Muat & Bongkar",
        modalTitle: "Konfirmasi Selesai Muat & Bongkar (RKBM)",
        dateLabel: "Tanggal Selesai Muat & Bongkar",
        bannerLead: "Menyelesaikan proses muat & bongkar (RKBM)",
        submitLabel: "Muat & Bongkar",
      };
    }
    return {
      actionTerm: "Muat",
      modalTitle: "Konfirmasi Selesai Muat (RKBM)",
      dateLabel: "Tanggal Selesai Muat",
      bannerLead: "Menyelesaikan proses muat (RKBM)",
      submitLabel: "Muat",
    };
  }
  return {
    actionTerm: "Operasi",
    modalTitle: "Konfirmasi Selesai Operasional",
    dateLabel: "Tanggal Selesai Operasional",
    bannerLead: "Menyelesaikan pekerjaan operasional",
    submitLabel: "Operasi",
  };
};

export const resolveOperationalTableStatus = (
  order: OrderItem,
): OperationalTableStatusMeta => {
  const isFinished = isOperationalCompleted(order);
  const isInProgress = order.status !== "Operational";
  const { actionTerm } = resolveOperationalActionMeta(order);

  if (isOrderCancelled(order)) {
    return {
      variant: "danger",
      label: "Dibatalkan",
      actionTerm,
      isFinished: true,
      isCancelled: true,
    };
  }

  if (isInRevision(order)) {
    return {
      variant: "danger",
      label: "Perlu Revisi",
      actionTerm,
      isFinished,
      isRevision: !isFinished,
    };
  }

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

export interface OpsDocBadgeItem {
  key: string;
  shortLabel: string;
  title: string;
  ready: boolean;
}

export const getOpsDocBadges = (order: OrderItem): OpsDocBadgeItem[] => {
  if (isPbmService(order.service)) {
    return [
      {
        key: "sof",
        shortLabel: "SOF",
        title: "Statement of Fact",
        ready: Boolean(order.sofDocUrl),
      },
      {
        key: "sp",
        shortLabel: "SP",
        title: "Stowage Plan",
        ready: Boolean(order.staleweightDocUrl),
      },
      {
        key: "dsr",
        shortLabel: "DSR",
        title: "Final DSR",
        ready: Boolean(order.finalDsrDocUrl),
      },
      {
        key: "nd",
        shortLabel: "ND",
        title: "No Damage Report",
        ready: Boolean(order.noDamageDocUrl),
      },
    ];
  }
  if (isCustomsService(order.service)) {
    const badges: OpsDocBadgeItem[] = [
      {
        key: "peb",
        shortLabel: "PEB",
        title: "Dokumen PEB",
        ready: Boolean(order.pebDocUrl),
      },
      {
        key: "npe",
        shortLabel: "NPE",
        title: "Dokumen NPE",
        ready: Boolean(order.npeDocUrl),
      },
    ];
    if (order.includeCoo) {
      badges.push({
        key: "coo",
        shortLabel: "COO",
        title: "Dokumen COO",
        ready: Boolean(order.cooDocUrl),
      });
    }
    return badges;
  }
  if (isFenderMooringService(order.service)) {
    return [
      {
        key: "mr",
        shortLabel: "MR",
        title: "Mooring Report",
        ready: Boolean(order.mooringReportDocUrl || order.mooringDocUrl),
      },
      {
        key: "jo",
        shortLabel: "JO",
        title: "Mooring Job Order",
        ready: Boolean(order.mooringJobOrderDocUrl),
      },
      {
        key: "pos",
        shortLabel: "POS",
        title: "Proof of Service Fender",
        ready: Boolean(order.fenderDocUrl),
      },
    ];
  }
  return [
    ...OPERATIONAL_DOC_BADGES.map((b) => ({
      key: b.key,
      shortLabel: b.shortLabel,
      title: b.title,
      ready: Boolean(order[b.key]),
    })),
    {
      key: "sk-rkbm",
      shortLabel: "SK",
      title: "SK RKBM",
      ready: Boolean(
        order.rkbmMuatDocUrl || order.rkbmBongkarDocUrl || order.rkbmDocUrl,
      ),
    },
  ];
};

export const PBM_REQUIRED_DOC_NAMES = [
  "SOF",
  "Stowage Plan",
  "Final DSR",
  "No Damage Report",
] as const;

export const getRequiredOpsDocs = (
  order: OrderItem,
): Array<{ label: string; ready: boolean }> => {
  if (isPbmService(order.service)) {
    return [
      { label: "Statement of Fact (SOF)", ready: Boolean(order.sofDocUrl) },
      { label: "Stowage Plan", ready: Boolean(order.staleweightDocUrl) },
      { label: "Final DSR", ready: Boolean(order.finalDsrDocUrl) },
      { label: "No Damage Report", ready: Boolean(order.noDamageDocUrl) },
    ];
  }
  if (isRkbmService(order.service)) {
    const meta = resolveRkbmTriggerMeta(order);
    if (meta.isSingleUnified) {
      return [
        {
          label: "SK RKBM Muat / Bongkar",
          ready: Boolean(
            order.rkbmMuatDocUrl || order.rkbmBongkarDocUrl || order.rkbmDocUrl,
          ),
        },
      ];
    }
    const docs: Array<{ label: string; ready: boolean }> = [];
    if (meta.showMuatDoc) {
      docs.push({
        label: "SK RKBM Muat",
        ready: Boolean(order.rkbmMuatDocUrl || order.rkbmDocUrl),
      });
    }
    if (meta.showBongkarDoc) {
      docs.push({
        label: "SK RKBM Bongkar",
        ready: Boolean(
          order.rkbmBongkarDocUrl ||
          (meta.rkbmType === "Bongkar" ? order.rkbmDocUrl : undefined),
        ),
      });
    }
    return docs;
  }
  if (isCustomsService(order.service)) {
    const docs = [
      { label: "PEB", ready: Boolean(order.pebDocUrl) },
      { label: "NPE", ready: Boolean(order.npeDocUrl) },
    ];
    if (order.includeCoo) {
      docs.push({ label: "COO", ready: Boolean(order.cooDocUrl) });
    }
    return docs;
  }
  if (isFenderMooringService(order.service)) {
    return [
      {
        label:
          "Minimal 1 form (Mooring Report / Job Order / Proof of Service Fender)",
        ready: Boolean(
          order.mooringReportDocUrl ||
          order.mooringJobOrderDocUrl ||
          order.fenderDocUrl ||
          order.mooringDocUrl,
        ),
      },
    ];
  }
  return [];
};

export const getMissingRequiredDocs = (order: OrderItem): string[] =>
  getRequiredOpsDocs(order)
    .filter((doc) => !doc.ready)
    .map((doc) => doc.label);

export const parseIndonesianDecimalInput = (raw: string): number => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return Number.NaN;
  }
  const cleanNumber = trimmed.replace(/\./g, "").replace(",", ".");
  return Number(cleanNumber);
};

export const formatIndonesianDecimalValue = (value?: number): string => {
  if (value === undefined || value === null || !Number.isFinite(value)) {
    return "";
  }
  return value.toLocaleString("id-ID", { maximumFractionDigits: 4 });
};

export const resolveOrderFleetPairs = (order: OrderItem): FleetPairData[] => {
  if (order.fleetPairs && order.fleetPairs.length > 0) {
    return order.fleetPairs.map((pair) => ({ ...pair }));
  }
  return parseFleetPairs(
    order.bargeNomination,
    order.tugBoat,
    order.estimatedTonnage,
  )
    .filter((pair) => pair.tugBoat.trim() || pair.barge.trim())
    .map((pair) => {
      const parsedTon = parseIndonesianDecimalInput(pair.tonnage || "");
      return {
        barge: pair.barge,
        tugBoat: pair.tugBoat,
        tonnage:
          Number.isFinite(parsedTon) && parsedTon > 0 ? parsedTon : undefined,
      };
    });
};

const DSR_DOC_ALLOWED_ROLES = new Set([
  "operasional",
  "sales_ops",
  "admin",
  "direktur",
]);

export interface PairDsrDocSummary {
  eligible: boolean;
  totalCount: number;
  uploadedCount: number;
  missingCount: number;
  badgeText: string | null;
}

export const getOrderPairDsrDocSummary = (
  order: OrderItem,
  userRole?: string,
): PairDsrDocSummary => {
  const roleAllowed = Boolean(userRole && DSR_DOC_ALLOWED_ROLES.has(userRole));
  const isPairService =
    isRkbmService(order.service) ||
    (isCustomsService(order.service) &&
      order.customsTransportMode !== "Vessel");
  const isCompleted = Boolean(order.vesselCompleteDate);
  const pairs = isPairService ? resolveOrderFleetPairs(order) : [];
  const totalCount = pairs.length;
  const uploadedCount = pairs.filter((pair) =>
    Boolean(pair.finalDsrDocUrl?.trim()),
  ).length;
  const missingCount = Math.max(0, totalCount - uploadedCount);

  return {
    eligible: roleAllowed && isPairService && isCompleted && totalCount > 0,
    totalCount,
    uploadedCount,
    missingCount,
    badgeText: missingCount > 0 ? `DSR ${uploadedCount}/${totalCount}` : null,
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
