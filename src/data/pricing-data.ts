import type { CustomerContractRate } from "@/types/finance/financeTypes";
import type { PnbpPortRate } from "@/types/master/master-data";

// Cache memori untuk tarif kontrak & PNBP pelabuhan (diisi dari API backend)
let memoryContractRates: CustomerContractRate[] = [];
let memoryPnbpRates: PnbpPortRate[] = [];

export const clearPricingMemoryCache = (): void => {
  memoryContractRates = [];
  memoryPnbpRates = [];
};

export const getPnbpPortRatesFromStorage = (): PnbpPortRate[] => {
  return memoryPnbpRates;
};

export const savePnbpPortRatesToStorage = (rates: PnbpPortRate[]): void => {
  memoryPnbpRates = rates;
};

export const resolvePnbpTargetPort = ({
  pod,
  pol,
  kegiatanLokasi,
}: {
  pod?: string;
  pol?: string;
  kegiatanLokasi?: string;
}): string | undefined => {
  for (const candidate of [pod, pol, kegiatanLokasi]) {
    const trimmed = candidate?.trim();
    if (trimmed && trimmed !== "-") {
      return trimmed;
    }
  }
  return undefined;
};

export const getContractRatesFromStorage = (): CustomerContractRate[] => {
  return memoryContractRates;
};

export const saveContractRatesToStorage = (
  rates: CustomerContractRate[],
): void => {
  memoryContractRates = rates;
};

const isGlobalContractLocation = (loc?: string): boolean => {
  const val = (loc || "").trim().toLowerCase();
  return val === "semua lokasi" || val === "global" || val === "all";
};

const matchesContractCustomer = (
  r: CustomerContractRate,
  normalizedCustomer: string,
): boolean => {
  const rName = r.customerName.trim().toLowerCase();
  const rId = r.customerId.trim().toLowerCase();
  return (
    rName === normalizedCustomer ||
    (Boolean(rId) && rId === normalizedCustomer) ||
    (Boolean(rId) && normalizedCustomer.includes(rId)) ||
    (Boolean(rName) && rName.includes(normalizedCustomer))
  );
};

const matchesContractService = (
  r: CustomerContractRate,
  service?: string,
): boolean =>
  !service ||
  r.service === service ||
  (!r.service && service === "LAYANAN PBM");

const normalizeEndCustomerValue = (val?: string): string => {
  const trimmed = (val || "").trim();
  if (
    !trimmed ||
    trimmed === "-" ||
    trimmed === "Pilih End Customer" ||
    trimmed === "Pilih End User" ||
    trimmed.startsWith("— Tidak ditentukan")
  ) {
    return "";
  }
  return trimmed.toLowerCase();
};

const matchesContractLocation = (
  r: CustomerContractRate,
  normalizedLocation?: string,
  isFenderService?: boolean,
): boolean => {
  if (isFenderService || !normalizedLocation || normalizedLocation === "-") {
    return true;
  }

  const rLoc = (r.location || "").trim().toLowerCase();
  const matchMainLocation =
    isGlobalContractLocation(r.location) ||
    rLoc === normalizedLocation ||
    (Boolean(rLoc) &&
      (normalizedLocation.includes(rLoc) || rLoc.includes(normalizedLocation)));

  const matchSubLocation = Boolean(
    r.locationRates?.some((lr) => {
      const lrName = lr.location.trim().toLowerCase();
      return (
        Boolean(lrName) &&
        (lrName === normalizedLocation ||
          normalizedLocation.includes(lrName) ||
          lrName.includes(normalizedLocation))
      );
    }),
  );

  return matchMainLocation || matchSubLocation;
};

/**
 * Ambil daftar End Customer unik yang memiliki kontrak aktif untuk Customer + Layanan ini.
 */
export const getContractEndCustomersByCustomerAndService = (
  customerName?: string,
  service?: string,
): string[] => {
  if (!customerName?.trim()) {
    return [];
  }
  const normalizedCustomer = customerName.trim().toLowerCase();
  const seen = new Set<string>();
  const endCustomers: string[] = [];

  for (const r of getContractRatesFromStorage()) {
    if (
      r.status === "Nonaktif" ||
      !matchesContractCustomer(r, normalizedCustomer) ||
      !matchesContractService(r, service)
    ) {
      continue;
    }
    const raw = (r.endCustomer || "").trim();
    const norm = normalizeEndCustomerValue(raw);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      endCustomers.push(raw);
    }
  }

  return endCustomers;
};

/**
 * Cek apakah Customer + Layanan memiliki kontrak umum tanpa End Customer spesifik ("Tidak ditentukan").
 */
export const hasGeneralContractByCustomerAndService = (
  customerName?: string,
  service?: string,
): boolean => {
  if (!customerName?.trim()) {
    return false;
  }
  const normalizedCustomer = customerName.trim().toLowerCase();
  return getContractRatesFromStorage().some(
    (r) =>
      r.status !== "Nonaktif" &&
      matchesContractCustomer(r, normalizedCustomer) &&
      matchesContractService(r, service) &&
      normalizeEndCustomerValue(r.endCustomer) === "",
  );
};

/**
 * Ambil seluruh nama lokasi spesifik yang terdaftar pada kontrak aktif Customer + Layanan (+ End Customer).
 */
export const getContractLocationsByCustomerAndService = (
  customerName?: string,
  service?: string,
  endCustomer?: string,
): string[] => {
  if (!customerName?.trim()) {
    return [];
  }
  const normalizedCustomer = customerName.trim().toLowerCase();
  const normalizedEnd = normalizeEndCustomerValue(endCustomer);
  const matchingRates = getContractRatesFromStorage().filter(
    (r) =>
      r.status !== "Nonaktif" &&
      matchesContractCustomer(r, normalizedCustomer) &&
      matchesContractService(r, service),
  );

  const exactEndRates = normalizedEnd
    ? matchingRates.filter(
        (r) => normalizeEndCustomerValue(r.endCustomer) === normalizedEnd,
      )
    : [];
  const generalRates = matchingRates.filter(
    (r) => normalizeEndCustomerValue(r.endCustomer) === "",
  );
  const scopedRates = normalizedEnd
    ? exactEndRates.length > 0
      ? exactEndRates
      : generalRates
    : generalRates;

  const seen = new Set<string>();
  const locations: string[] = [];

  const pushLoc = (loc?: string) => {
    const trimmed = (loc || "").trim();
    if (!trimmed || isGlobalContractLocation(trimmed)) {
      return;
    }
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      locations.push(trimmed);
    }
  };

  for (const r of scopedRates) {
    if (r.locationRates && r.locationRates.length > 0) {
      r.locationRates.forEach((lr) => pushLoc(lr.location));
    } else {
      pushLoc(r.location);
    }
  }

  return locations;
};

export const getContractRateByCustomerAndService = (
  customerName: string,
  service?: string,
  location?: string,
  endCustomer?: string,
): CustomerContractRate | undefined => {
  if (!customerName?.trim()) {
    return undefined;
  }
  const allRates = getContractRatesFromStorage();
  const normalizedCustomer = customerName.trim().toLowerCase();
  const normalizedLocation = location?.trim().toLowerCase();
  const normalizedEnd = normalizeEndCustomerValue(endCustomer);

  const isFenderService =
    Boolean(service?.includes("FENDER")) ||
    Boolean(service?.includes("MOORING"));

  const applyLocationOverride = (
    contract: CustomerContractRate | undefined,
  ): CustomerContractRate | undefined => {
    const isFenderMooring =
      contract?.service?.includes("FENDER") ||
      contract?.service?.includes("MOORING");
    if (
      !contract ||
      isFenderMooring ||
      !normalizedLocation ||
      !contract.locationRates?.length
    ) {
      return contract;
    }
    const locMatch = contract.locationRates.find((lr) => {
      const lrName = lr.location.trim().toLowerCase();
      return (
        lrName === normalizedLocation ||
        normalizedLocation.includes(lrName) ||
        lrName.includes(normalizedLocation)
      );
    });
    if (!locMatch) {
      return contract;
    }
    return {
      ...contract,
      location: locMatch.location,
      rkbmMuatPerTon: locMatch.rkbmMuatPerTon ?? contract.rkbmMuatPerTon,
      rkbmMuatPerDoc: locMatch.rkbmMuatPerDoc ?? contract.rkbmMuatPerDoc,
      rkbmMuatLumpsum: locMatch.rkbmMuatLumpsum ?? contract.rkbmMuatLumpsum,
      rkbmBongkarPerTon:
        locMatch.rkbmBongkarPerTon ?? contract.rkbmBongkarPerTon,
      rkbmBongkarPerDoc:
        locMatch.rkbmBongkarPerDoc ?? contract.rkbmBongkarPerDoc,
      rkbmBongkarLumpsum:
        locMatch.rkbmBongkarLumpsum ?? contract.rkbmBongkarLumpsum,
      pbmRatePerTon: locMatch.pbmRatePerTon ?? contract.pbmRatePerTon,
      pbmRatePerDoc: locMatch.pbmRatePerDoc ?? contract.pbmRatePerDoc,
      pbmRateLumpsum: locMatch.pbmRateLumpsum ?? contract.pbmRateLumpsum,
      pbmCargoTiered: locMatch.pbmCargoTiered ?? contract.pbmCargoTiered,
      kepabeananPerTon:
        locMatch.kepabeananPerTon ?? contract.kepabeananPerTon,
      kepabeananFee: locMatch.kepabeananFee ?? contract.kepabeananFee,
      kepabeananPerDoc: locMatch.kepabeananFee ?? contract.kepabeananPerDoc,
      kepabeananLumpsum:
        locMatch.kepabeananLumpsum ?? contract.kepabeananLumpsum,
      cooPerTon: locMatch.cooPerTon ?? contract.cooPerTon,
      cooFee: locMatch.cooFee ?? contract.cooFee,
      cooPerDoc: locMatch.cooFee ?? contract.cooPerDoc,
      cooLumpsum: locMatch.cooLumpsum ?? contract.cooLumpsum,
    };
  };

  // Pencocokan ketat: wajib cocok Customer + Layanan + Lokasi + End Customer.
  // Jika End Customer dipilih: cari cocok persis dulu, lalu fallback kontrak umum (End Customer kosong).
  // Jika End Customer belum dipilih: hanya cocok kontrak umum (End Customer kosong), selain itu pakai Spot Rate.
  const candidates = allRates.filter(
    (r) =>
      r.status !== "Nonaktif" &&
      matchesContractCustomer(r, normalizedCustomer) &&
      matchesContractService(r, service) &&
      matchesContractLocation(r, normalizedLocation, isFenderService),
  );

  const matched = normalizedEnd
    ? candidates.find(
        (r) => normalizeEndCustomerValue(r.endCustomer) === normalizedEnd,
      ) ||
      candidates.find((r) => normalizeEndCustomerValue(r.endCustomer) === "")
    : candidates.find((r) => normalizeEndCustomerValue(r.endCustomer) === "");

  return applyLocationOverride(matched);
};

/**
 * Mencari tarif kontrak customer aktif berdasarkan nama customer
 */
export const getContractRateByCustomer = (
  customerName: string,
): CustomerContractRate | undefined => {
  const rates = getContractRatesFromStorage();
  return rates.find(
    (rate) =>
      rate.status !== "Nonaktif" &&
      (customerName.toLowerCase().includes(rate.customerId.toLowerCase()) ||
        customerName.toLowerCase().includes(rate.customerName.toLowerCase()) ||
        rate.customerName.toLowerCase().includes(customerName.toLowerCase())),
  );
};

export interface ResolvedPbmTierRate {
  rate: number;
  currency: "IDR" | "USD";
  thresholdTon: number;
  isAboveOrEqual: boolean;
  isIntl: boolean;
  tierLabel: string;
}

/**
 * Resolve tarif PBM bertingkat (Geared) berdasarkan Jenis Kegiatan (Ekspor/Impor vs Domestik)
 * dan volume tonase kargo (Estimasi Tonase saat Sales / Final DSR saat Billing).
 */
export const resolvePbmTieredRate = ({
  contract,
  activityType,
  tonnage,
}: {
  contract?: CustomerContractRate | null;
  activityType?: string;
  tonnage?: number;
}): ResolvedPbmTierRate | null => {
  const tier = contract?.pbmCargoTiered;
  if (!tier?.enabled) {
    return null;
  }
  const thresholdTon = tier.thresholdTon > 0 ? tier.thresholdTon : 30000;
  const vol = typeof tonnage === "number" && Number.isFinite(tonnage) ? tonnage : 0;
  const isIntl = activityType === "Ekspor" || activityType === "Impor";
  const isAboveOrEqual = vol >= thresholdTon;
  const formattedThreshold = thresholdTon.toLocaleString("id-ID");
  const tierRange = isAboveOrEqual
    ? `>= ${formattedThreshold} MT`
    : `< ${formattedThreshold} MT`;

  if (isIntl) {
    const rate =
      (isAboveOrEqual ? tier.intlAboveOrEqualUsdPerTon : tier.intlBelowUsdPerTon) ??
      0;
    return {
      rate,
      currency: "USD",
      thresholdTon,
      isAboveOrEqual,
      isIntl: true,
      tierLabel: `Internasional (${tierRange})`,
    };
  }

  const rate =
    (isAboveOrEqual
      ? tier.domestikAboveOrEqualIdrPerTon
      : tier.domestikBelowIdrPerTon) ?? 0;
  return {
    rate,
    currency: "IDR",
    thresholdTon,
    isAboveOrEqual,
    isIntl: false,
    tierLabel: `Domestik (${tierRange})`,
  };
};
