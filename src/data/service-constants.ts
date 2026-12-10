// 4 Layanan Resmi Sesuai MOM 11 Nov 2026
export const SERVICE_OPTIONS = [
  "LAYANAN PBM",
  "LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR",
  "LAYANAN JASA FENDER & MOORING",
  "JASA PENGAWASAN KEPABEANAN & COO",
] as const;

export type ServiceType = (typeof SERVICE_OPTIONS)[number];

// Helper kompatibilitas untuk mendeteksi kategori layanan di seluruh sistem
export const isPbmService = (service?: string) =>
  service === "LAYANAN PBM" || service === "Jasa PBM";

export const isRkbmService = (service?: string) =>
  service === "LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR" ||
  service === "Pengurusan RKBM";

export const isFenderMooringService = (service?: string) =>
  service === "LAYANAN JASA FENDER & MOORING" ||
  service === "Jasa fender & Mooring";

export const isCustomsService = (service?: string) =>
  service === "JASA PENGAWASAN KEPABEANAN & COO" ||
  service === "Pengurusan Kepabeanan dan COO";

export type ServiceCategory = "pbm" | "rkbm" | "fender" | "customs" | "other";

/**
 * Kelompokkan nama layanan (nama baru MOM 11 Nov maupun nama lama) ke satu kategori.
 * Gunakan ini alih-alih membandingkan string nama layanan secara langsung.
 */
export const getServiceCategory = (service?: string): ServiceCategory => {
  if (isPbmService(service)) {
    return "pbm";
  }
  if (isRkbmService(service)) {
    return "rkbm";
  }
  if (isFenderMooringService(service)) {
    return "fender";
  }
  if (isCustomsService(service)) {
    return "customs";
  }
  return "other";
};

export const SERVICE_SHORT_LABELS: Record<ServiceCategory, string> = {
  pbm: "Jasa PBM",
  rkbm: "Pengurusan RKBM",
  fender: "Fender & Mooring",
  customs: "Kepabeanan & COO",
  other: "Layanan Lain",
};

/**
 * Label layanan ringkas untuk tabel & ringkasan. RKBM menyebut jenisnya, mis. "RKBM Muat",
 * "RKBM Muat & Bongkar"; layanan lain memakai SERVICE_SHORT_LABELS.
 */
export const getServiceDisplayLabel = (
  service?: string,
  rkbmType?: string,
): string => {
  const category = getServiceCategory(service);
  if (category === "rkbm") {
    return `RKBM ${rkbmType || "Muat / Bongkar"}`;
  }
  return category === "other"
    ? service || "Layanan Belum Ditentukan"
    : SERVICE_SHORT_LABELS[category];
};

export const SHIPMENT_CATEGORY_OPTIONS = [
  "Batu Bara",
  "Batu Split",
  "Alat Berat",
  "Lainnya",
] as const;

export type ShipmentCategory = (typeof SHIPMENT_CATEGORY_OPTIONS)[number];
