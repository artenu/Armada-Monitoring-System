import type {
  OrderItem,
  OrderStatus,
  JobStats,
  CreateOrderModalFiles,
} from "@/types";
import type { DashboardMetrics } from "@/types/dashboard/dashboardTypes";
import type { JobTab } from "@/types";
import { getMonitoringStage } from "@/features/dashboard/utils/order-stage";
import { isRevisionFor } from "@/data/order-status";
import { nextSequentialId } from "@/utils/id";
import { getContractRateByCustomerAndService } from "@/data/pricing-data";
import { readMasterStore } from "@/data/master-storage";
import {
  getServiceCategory,
  type ServiceCategory,
  isFenderMooringService,
  isPbmService,
  isRkbmService,
  isCustomsService,
} from "@/data/service-constants";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import { getAutoPrivateJettyMatch } from "@/features/jobs/utils/create-order-modal-utils";

/**
 * 1. Hitung 4 Metrik KPI Cepat Divisi Sales
 */
export const computeJobStats = (orders: OrderItem[]): JobStats => {
  return {
    total: orders.length,
    readyToBill: orders.filter((o) => o.status === "Siap Ditagihkan").length,
    loading: orders.filter(
      (o) => o.status === "Proses Muat" || o.status === "Operational",
    ).length,
    completed: orders.filter((o) => o.status === "Lunas").length,
  };
};

const DASHBOARD_COMPLETED_STATUSES = new Set<OrderStatus>([
  "Selesai Muat",
  "Siap Ditagihkan",
  "Menunggu Pembayaran",
  "Terkirim",
  "Diterima",
  "Lunas",
  "Perlu Revisi",
]);

const INVOICED_STATUSES = new Set<OrderStatus>([
  "Menunggu Pembayaran",
  "Terkirim",
  "Diterima",
  "Lunas",
]);

/**
 * Hitung ringkasan metrik dashboard dari daftar order (sebaran layanan, progres, dan finansial).
 */
export const computeDashboardMetrics = (
  allOrders: OrderItem[],
): DashboardMetrics => {
  // Order dibatalkan tidak dihitung di metrik (bukan order aktif maupun selesai)
  const orders = allOrders.filter((o) => o.status !== "Dibatalkan");
  const countByCategory = (category: ServiceCategory) =>
    orders.filter((o) => getServiceCategory(o.service) === category).length;

  const completedCount = orders.filter((o) =>
    DASHBOARD_COMPLETED_STATUSES.has(o.status),
  ).length;

  const invoicedOrders = orders.filter(
    (o) => Boolean(o.invoiceNo) || INVOICED_STATUSES.has(o.status),
  );
  const totalInvoicedAmount = invoicedOrders.reduce(
    (acc, o) => acc + (o.totalInvoice || 0),
    0,
  );

  const paidOrders = orders.filter((o) => o.status === "Lunas");
  const totalPaidAmount = paidOrders.reduce(
    (acc, o) => acc + (o.totalInvoice || 0),
    0,
  );

  return {
    totalOrders: orders.length,
    pbmCount: countByCategory("pbm"),
    rkbmCount: countByCategory("rkbm"),
    fenderMooringCount: countByCategory("fender"),
    customsCount: countByCategory("customs"),
    completedCount,
    activeCount: orders.length - completedCount,
    invoicedCount: invoicedOrders.length,
    totalInvoicedAmount,
    paidCount: paidOrders.length,
    totalPaidAmount,
  };
};

/**
 * 2. Filter pesanan berdasarkan kata kunci pencarian
 */
/** Tab kategori sebuah order; tahapnya sama dengan Dashboard */
export const getJobTab = (order: OrderItem): Exclude<JobTab, "all"> => {
  if (isRevisionFor(order, "Sales")) {
    return "revision";
  }
  const stage = getMonitoringStage(order.status);
  return stage === "sales" ? "draft" : stage;
};

/** Jumlah order per tab. "Semua" = order aktif (tanpa yang dibatalkan), sama dengan Job Operational */
export const countJobTabs = (orders: OrderItem[]): Record<JobTab, number> => {
  const counts: Record<JobTab, number> = {
    all: 0,
    draft: 0,
    revision: 0,
    ops: 0,
    billing: 0,
    paid: 0,
    cancelled: 0,
  };
  for (const order of orders) {
    const tab = getJobTab(order);
    counts[tab] += 1;
    if (tab !== "cancelled") {
      counts.all += 1;
    }
  }
  return counts;
};

export const filterJobs = (
  orders: OrderItem[],
  searchQuery: string,
  activeTab: JobTab = "all",
): OrderItem[] => {
  const q = searchQuery.trim().toLowerCase();

  return orders.filter((item) => {
    const tab = getJobTab(item);
    if (activeTab === "all" ? tab === "cancelled" : tab !== activeTab) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      item.id.toLowerCase().includes(q) ||
      (item.vessel || "").toLowerCase().includes(q) ||
      item.customer.toLowerCase().includes(q) ||
      (item.bargeNomination || "").toLowerCase().includes(q)
    );
  });
};

/**
 * 3. Builder pembuatan payload OrderItem baru dari Form Modal
 */
export const formatArmadaNomination = (
  tugBoat?: string,
  bargeNomination?: string,
): string => {
  const tugs = (tugBoat || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const barges = (bargeNomination || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (tugs.length > 1 || barges.length > 1) {
    const count = Math.max(tugs.length, barges.length);
    return (
      Array.from({ length: count }, (_, idx) => {
        const tug = tugs[idx];
        const barge = barges[idx];
        return tug && barge ? `${tug} / ${barge}` : tug || barge || "";
      })
        .filter(Boolean)
        .join(", ") || "Menunggu Plotting Tongkang"
    );
  }

  return tugBoat && bargeNomination
    ? `${tugBoat} / ${bargeNomination}`
    : tugBoat || bargeNomination || "Menunggu Plotting Tongkang";
};

const parseOptionalNumber = (raw?: string): number | undefined => {
  if (!raw || !raw.trim()) {
    return undefined;
  }
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
};

export const resolveOrderRouteAndLocation = ({
  service,
  pol,
  pod,
  kegiatanLokasi,
  customsTransportMode,
  vessel,
}: {
  service: string;
  pol?: string;
  pod?: string;
  kegiatanLokasi?: string;
  customsTransportMode?: string;
  vessel?: string;
}) => {
  const isFenderMooring = isFenderMooringService(service);
  const isPbm = isPbmService(service);
  const isCustoms = isCustomsService(service);
  const resolvedMode = customsTransportMode || (vessel ? "Vessel" : "Tongkang");
  const isCustomsTongkang = isCustoms && resolvedMode !== "Vessel";

  const resolvedPol = isFenderMooring || isCustomsTongkang ? "-" : pol || "-";
  const resolvedPod =
    isFenderMooring || isCustomsTongkang
      ? "-"
      : isCustoms || isPbm
        ? pol || "-"
        : pod || "-";
  const resolvedDropPoint = isFenderMooring
    ? "Area STS"
    : isCustomsTongkang
      ? "Via Tongkang"
      : isCustoms || isPbm
        ? pol || (isCustoms ? "Via Vessel" : "-")
        : `${resolvedPol} → ${resolvedPod}`;
  const resolvedKegiatanLokasi = isFenderMooring
    ? undefined
    : isPbm
      ? pol && pol !== "-"
        ? pol.trim()
        : kegiatanLokasi?.trim() || undefined
      : kegiatanLokasi?.trim() || (pol && pol !== "-" ? pol.trim() : undefined);

  return {
    isFenderMooring,
    isPbm,
    isCustoms,
    resolvedPol,
    resolvedPod,
    resolvedDropPoint,
    resolvedKegiatanLokasi,
  };
};

export const buildNewOrder = (
  data: OrderFormData,
  files: CreateOrderModalFiles,
  existingOrderIds: string[],
): OrderItem => {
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
    kegiatanLokasi: data.kegiatanLokasi,
    customsTransportMode: data.customsTransportMode,
    vessel: data.vessel,
  });

  const usesBargeArmada =
    isRkbmService(data.service) ||
    (isCustomsService(data.service) && data.customsTransportMode !== "Vessel");
  const armadaName =
    isFenderMooring || !usesBargeArmada
      ? "-"
      : formatArmadaNomination(data.tugBoat, data.bargeNomination);

  // Lookup Kontrak Aktif Ketat Sesuai Customer + Layanan + Lokasi + End Customer (PBM langsung mengacu ke POL/POD)
  const contract = getContractRateByCustomerAndService(
    data.customer,
    data.service,
    resolvedKegiatanLokasi,
    data.endUser,
  );

  const autoPrivateMatch = getAutoPrivateJettyMatch(
    data.endUser,
    resolvedPol,
    data.kegiatanLokasi,
    readMasterStore().customer || [],
    data.pod,
    data.service,
  );
  const resolvedPolJettyType = (
    autoPrivateMatch.isAutoPrivate ? "Private" : data.polJettyType || "Public"
  ) as "Private" | "Public";

  const isSpot = data.rateType === "Spot";
  const isRkbm = isRkbmService(data.service);
  const isSingleRkbmMuat =
    isRkbm && data.rkbmType !== "Bongkar" && data.rkbmType !== "Muat & Bongkar";
  const isSingleRkbmBongkar = isRkbm && data.rkbmType === "Bongkar";
  const spotPerTon = parseOptionalNumber(data.spotRatePerTon);
  const spotPerDocRate = parseOptionalNumber(data.spotRatePerDoc);
  const muatDocQty =
    Number(
      data.rkbmMuatDocQty || (isSingleRkbmMuat ? data.spotDocQty : undefined),
    ) || 1;
  const bongkarDocQty =
    Number(
      data.rkbmBongkarDocQty ||
        (isSingleRkbmBongkar ? data.spotDocQty : undefined),
    ) || 1;
  const spotLumpsumRate = parseOptionalNumber(data.spotRateLumpsum);
  const spotLumpsumTotal = spotLumpsumRate
    ? spotLumpsumRate * (Number(data.spotLumpsumQty) || 1)
    : undefined;

  return {
    // ID berdasarkan nomor terbesar tahun berjalan (aman walau ada order yang dihapus)
    id: nextSequentialId(existingOrderIds, `JOB-${new Date().getFullYear()}-`),
    vessel: data.vessel || "",
    tugBoat: isFenderMooring ? undefined : data.tugBoat,
    bargeNomination: armadaName,
    shipmentType: data.shipmentType || "Batu Bara",
    customer: data.customer,
    endUser: data.endUser || "-",
    activityType: isCustoms
      ? undefined
      : ((data.activityType || "Domestik") as "Ekspor" | "Domestik" | "Impor"),
    service: data.service,
    rkbmType: (data.rkbmType || "Muat / Bongkar") as
      | "Muat / Bongkar"
      | "Muat & Bongkar"
      | "Bongkar"
      | "Muat",
    spDocName: files.spDocName,
    spDocUrl: files.spDocUrl,
    siDocName: files.siDocName || files.spDocName,
    siDocUrl: files.siDocUrl || files.spDocUrl,
    rkbmDocName: files.rkbmDocName,
    rkbmDocUrl: files.rkbmDocUrl,
    rkbmBongkarDocName: files.rkbmBongkarDocName,
    rkbmBongkarDocUrl: files.rkbmBongkarDocUrl,
    rkbmSuratPenunjukanDocName: files.rkbmSuratPenunjukanDocName,
    rkbmSuratPenunjukanDocUrl: files.rkbmSuratPenunjukanDocUrl,
    rkbmSuratPermohonanDocName: files.rkbmSuratPermohonanDocName,
    rkbmSuratPermohonanDocUrl: files.rkbmSuratPermohonanDocUrl,
    rkbmSuratPernyataanDocName: files.rkbmSuratPernyataanDocName,
    rkbmSuratPernyataanDocUrl: files.rkbmSuratPernyataanDocUrl,
    includeCoo: data.includeCoo,
    customsTransportMode:
      data.customsTransportMode || (data.vessel ? "Vessel" : "Tongkang"),
    spotRateAmount: data.spotRateAmount
      ? Number(data.spotRateAmount)
      : undefined,
    spotRatePerTon: spotPerTon,
    spotRatePerDoc: data.spotRatePerDoc
      ? Number(data.spotRatePerDoc)
      : undefined,
    spotDocQty: data.spotDocQty ? Number(data.spotDocQty) : undefined,
    spotRateLumpsum: data.spotRateLumpsum
      ? Number(data.spotRateLumpsum)
      : undefined,
    spotLumpsumQty: data.spotLumpsumQty
      ? Number(data.spotLumpsumQty)
      : undefined,
    pol: resolvedPol,
    pod: resolvedPod,
    dropPoint: resolvedDropPoint,
    // PBM tidak memakai tipe jetty (PNBP selalu berbayar, 21 Des 2026)
    polJettyType: isPbmService(data.service) ? undefined : resolvedPolJettyType,
    kegiatanLokasi: resolvedKegiatanLokasi,
    rateType: data.rateType as "Contract" | "Spot",
    customRatePerTon: isSpot
      ? (spotPerTon ??
        (data.customRatePerTon ? Number(data.customRatePerTon) : undefined))
      : undefined,
    rkbmMuatFee:
      isSpot && data.rkbmMuatFee
        ? Number(data.rkbmMuatFee)
        : isSpot && isSingleRkbmMuat && spotPerDocRate
          ? spotPerDocRate
          : isSpot
            ? undefined
            : resolvedPolJettyType === "Public"
              ? contract?.rkbmMuatPublicFee
              : contract?.rkbmMuatPrivateFee,
    rkbmBongkarFee:
      isSpot && data.rkbmBongkarFee
        ? Number(data.rkbmBongkarFee)
        : isSpot && isSingleRkbmBongkar && spotPerDocRate
          ? spotPerDocRate
          : isSpot
            ? undefined
            : contract?.rkbmBongkarFee,
    rkbmMuatChargeUnit:
      data.rkbmMuatChargeUnit ||
      (isSingleRkbmMuat ? data.chargeUnit : undefined) ||
      contract?.rkbmMuatChargeUnit ||
      data.chargeUnit ||
      "/MT",
    rkbmBongkarChargeUnit:
      data.rkbmBongkarChargeUnit ||
      (isSingleRkbmBongkar ? data.chargeUnit : undefined) ||
      contract?.rkbmBongkarChargeUnit ||
      data.chargeUnit ||
      "/Document",
    rkbmMuatPerTon: data.rkbmMuatPerTon
      ? Number(data.rkbmMuatPerTon)
      : isSpot && isSingleRkbmMuat && spotPerTon
        ? spotPerTon
        : isSpot
          ? undefined
          : contract?.rkbmMuatPerTon,
    rkbmMuatPerDoc: data.rkbmMuatPerDoc
      ? Number(data.rkbmMuatPerDoc)
      : isSpot && isSingleRkbmMuat && spotPerDocRate
        ? spotPerDocRate
        : isSpot
          ? undefined
          : contract?.rkbmMuatPerDoc || contract?.rkbmMuatPublicFee,
    rkbmMuatDocQty: muatDocQty,
    rkbmMuatLumpsum: data.rkbmMuatLumpsum
      ? Number(data.rkbmMuatLumpsum)
      : isSpot && isSingleRkbmMuat && spotLumpsumTotal
        ? spotLumpsumTotal
        : isSpot
          ? undefined
          : contract?.rkbmMuatLumpsum,
    rkbmBongkarPerTon: data.rkbmBongkarPerTon
      ? Number(data.rkbmBongkarPerTon)
      : isSpot && isSingleRkbmBongkar && spotPerTon
        ? spotPerTon
        : isSpot
          ? undefined
          : contract?.rkbmBongkarPerTon,
    rkbmBongkarPerDoc: data.rkbmBongkarPerDoc
      ? Number(data.rkbmBongkarPerDoc)
      : isSpot && isSingleRkbmBongkar && spotPerDocRate
        ? spotPerDocRate
        : isSpot
          ? undefined
          : contract?.rkbmBongkarPerDoc || contract?.rkbmBongkarFee,
    rkbmBongkarDocQty: bongkarDocQty,
    rkbmBongkarLumpsum: data.rkbmBongkarLumpsum
      ? Number(data.rkbmBongkarLumpsum)
      : isSpot && isSingleRkbmBongkar && spotLumpsumTotal
        ? spotLumpsumTotal
        : isSpot
          ? undefined
          : contract?.rkbmBongkarLumpsum,
    // Integrasi Master Kontrak ke Order Baru
    contractNo: data.rateType === "Contract" ? contract?.contractNo : undefined,
    // Integrasi Satuan Charge dari Form atau Kontrak
    chargeUnit:
      data.chargeUnit ||
      contract?.chargeUnit ||
      contract?.contractBasis ||
      "/MT",
    // Jasa Fender & Mooring (hanya diisi untuk LAYANAN JASA FENDER & MOORING -> PT ZADIN)
    fenderFee: !isFenderMooringService(data.service)
      ? undefined
      : data.fenderMooringType === "Mooring"
        ? 0
        : data.rateType === "Spot" && data.fenderFee
          ? Number(data.fenderFee)
          : (contract?.fenderFee ?? 500),
    mooringFee: !isFenderMooringService(data.service)
      ? undefined
      : data.fenderMooringType === "Fender"
        ? 0
        : data.rateType === "Spot" && data.mooringFee
          ? Number(data.mooringFee)
          : (contract?.mooringFee ?? 400),
    fenderMooringFee: !isFenderMooringService(data.service)
      ? undefined
      : data.fenderMooringType === "Fender"
        ? data.rateType === "Spot" && data.fenderFee
          ? Number(data.fenderFee)
          : (contract?.fenderFee ?? 500)
        : data.fenderMooringType === "Mooring"
          ? data.rateType === "Spot" && data.mooringFee
            ? Number(data.mooringFee)
            : (contract?.mooringFee ?? 400)
          : data.rateType === "Spot"
            ? Number(data.fenderFee || 0) + Number(data.mooringFee || 0) ||
              undefined
            : (contract?.fenderFee ?? 500) + (contract?.mooringFee ?? 400) ||
              contract?.fenderMooringFee,
    kepabeananFee:
      data.rateType === "Spot" && data.kepabeananFee
        ? Number(data.kepabeananFee)
        : contract?.kepabeananFee,
    cooFee:
      data.rateType === "Spot" && data.cooFee
        ? Number(data.cooFee)
        : contract?.cooFee,
    startDate: data.startDate,
    estimatedTonnage: Number(data.estimatedTonnage?.replace(/\./g, "") || 0),
    fleetPairs: data.fleetPairs,
    customerPic: data.customerPic,
    notes: data.notes,
    status: "Draft Sales",
  };
};
