import type { OrderItem } from "@/types";
import type {
  MonitoringServiceTab,
  MonitoringStage,
  OrderNextStep,
} from "@/types/dashboard/dashboardTypes";
import { getServiceCategory, isRkbmService } from "@/data/service-constants";
import { getRequiredOpsDocs } from "@/features/operational/utils/operational-utils";

// =========================================================================
// Tab layanan & tahap departemen
// =========================================================================

export const MONITORING_SERVICE_TABS: Array<{
  key: MonitoringServiceTab;
  label: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "pbm", label: "Jasa PBM" },
  { key: "rkbm", label: "Pengurusan RKBM" },
  { key: "customs", label: "Kepabeanan & COO" },
  { key: "fender", label: "Fender & Mooring" },
];

export const MONITORING_STAGES: Array<{
  key: MonitoringStage;
  label: string;
  dotClass?: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "sales", label: "Sales", dotClass: "bg-slate-400" },
  { key: "ops", label: "Operasional", dotClass: "bg-amber-500" },
  { key: "billing", label: "Billing", dotClass: "bg-blue-500" },
  { key: "paid", label: "Lunas", dotClass: "bg-emerald-500" },
  { key: "cancelled", label: "Dibatalkan", dotClass: "bg-red-500" },
];

const STAGE_OF_STATUS: Record<string, Exclude<MonitoringStage, "all">> = {
  "Draft Sales": "sales",
  Operational: "ops",
  "Proses Muat": "ops",
  "Selesai Muat": "ops",
  "Siap Ditagihkan": "billing",
  "Menunggu Pembayaran": "billing",
  Terkirim: "billing",
  Diterima: "billing",
  Lunas: "paid",
  "Perlu Revisi": "billing",
  Dibatalkan: "cancelled",
};

export const getMonitoringStage = (
  status: string,
): Exclude<MonitoringStage, "all"> => STAGE_OF_STATUS[status] ?? "ops";

export const matchesServiceTab = (
  order: OrderItem,
  tab: MonitoringServiceTab,
): boolean => tab === "all" || getServiceCategory(order.service) === tab;

/** Label layanan untuk teks, mis. "order Kepabeanan & COO" */
export const serviceTabLabel = (tab: MonitoringServiceTab): string =>
  MONITORING_SERVICE_TABS.find((t) => t.key === tab)?.label ?? "Semua";

// =========================================================================
// Stepper Detail Order: Sales -> Operasional -> Selesai Muat -> Billing -> Lunas
// =========================================================================

export const getOrderSteps = (order: OrderItem): string[] => [
  "Sales",
  "Operasional",
  isRkbmService(order.service) && order.rkbmType === "Bongkar"
    ? "Selesai Bongkar"
    : "Selesai Muat",
  "Billing",
  "Lunas",
];

/** Indeks tahap yang sedang berjalan (0-4). Lunas = 4 (semua selesai) */
export const getOrderStepIndex = (status: string): number => {
  if (status === "Dibatalkan") {
    // Dibatalkan dari Operasional (sebelum Finance)
    return 1;
  }
  if (status === "Draft Sales") {
    return 0;
  }
  if (status === "Selesai Muat") {
    return 2;
  }
  if (status === "Lunas") {
    return 4;
  }
  return getMonitoringStage(status) === "billing" ? 3 : 1;
};

/** Langkah berikutnya + penanggung jawab + checklist dokumen wajib (tab Status Terakhir) */
export const getNextStep = (order: OrderItem): OrderNextStep | null => {
  const opsDocs = getRequiredOpsDocs(order);
  switch (order.status) {
    case "Draft Sales":
      return {
        title: "Lengkapi data order lalu kirim ke Operasional",
        owner: "Sales",
        docs: [],
      };
    case "Operational":
      return {
        title: "Update Ops: jadwal, armada & dokumen kesiapan",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Proses Muat":
      return {
        title: "Upload dokumen wajib lalu konfirmasi Selesai Muat/Bongkar",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Selesai Muat":
      return {
        title: "Teruskan ke Finance (Siap Ditagihkan)",
        owner: "Operasional",
        docs: opsDocs,
      };
    case "Siap Ditagihkan":
      return {
        title: "Terbitkan invoice ke customer",
        owner: "Finance",
        docs: [],
      };
    case "Perlu Revisi":
      return {
        title: "Perbaiki data lalu kirim kembali ke Finance",
        owner: order.revisionTarget ?? "-",
        docs: order.revisionTarget === "Operasional" ? opsDocs : [],
      };
    case "Terkirim":
      return {
        title: "Konfirmasi invoice sudah diterima customer",
        owner: "Finance",
        docs: [],
      };
    case "Menunggu Pembayaran":
    case "Diterima":
      return {
        title: "Konfirmasi pembayaran dari customer (Lunas)",
        owner: "Finance",
        docs: [],
      };
    default:
      return null;
  }
};
