import type {
  OrderItem,
  OrderStatus,
  OperationalTab,
  OperationalStats,
  RkbmChecklistSectionProps,
} from "@/types";
import { OPERATIONAL_DOCUMENTS_CONFIG } from "@/data/operational-data";
import type { ChecklistItemViewModel } from "@/types/Operational/operationalTypes";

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
