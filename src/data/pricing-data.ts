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

export const getPnbpRateByPort = (
  portName?: string,
): PnbpPortRate | undefined => {
  const q = (portName || "").trim().toLowerCase();
  if (!q || q === "-") {
    return undefined;
  }
  const activeRates = getPnbpPortRatesFromStorage().filter(
    (r) => r.status === "Aktif" && r.portName.trim().length > 0,
  );
  return (
    activeRates.find((r) => r.portName.trim().toLowerCase() === q) ||
    activeRates.find((r) => {
      const p = r.portName.trim().toLowerCase();
      return q.includes(p) || p.includes(q);
    })
  );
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

/**
 * Ambil seluruh nama lokasi spesifik yang terdaftar pada kontrak aktif Customer + Layanan.
 */
export const getContractLocationsByCustomerAndService = (
  customerName?: string,
  service?: string,
): string[] => {
  if (!customerName?.trim()) {
    return [];
  }
  const normalizedCustomer = customerName.trim().toLowerCase();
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

  for (const r of getContractRatesFromStorage()) {
    if (
      r.status === "Nonaktif" ||
      !matchesContractCustomer(r, normalizedCustomer) ||
      !matchesContractService(r, service)
    ) {
      continue;
    }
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
): CustomerContractRate | undefined => {
  const allRates = getContractRatesFromStorage();
  const normalizedCustomer = customerName.trim().toLowerCase();
  const normalizedLocation = location?.trim().toLowerCase();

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

  // Pencocokan ketat: wajib cocok Customer + Layanan (serta Lokasi untuk non-Fender/Mooring).
  // Jika tidak cocok di lokasi/layanan tersebut, return undefined agar Job Sales memakai Spot Rate.
  const matched = allRates.find((r) => {
    if (
      r.status === "Nonaktif" ||
      !matchesContractCustomer(r, normalizedCustomer) ||
      !matchesContractService(r, service)
    ) {
      return false;
    }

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
  });

  return applyLocationOverride(matched);
};

/**
 * Tarif Standar Reimbursement PNBP (fallback formula jika tarif pelabuhan belum dimuat)
 */
export const PNBP_CONFIG = {
  barangEksporPerTon: 1400, // Ekspor STS: Rp 1.400 / MT
  barangLokalPerTon: 700, // Lokal STS Muara Berau: Rp 700 / MT
  barangLokalMuaraJawaPerTon: 600, // Lokal STS Muara Jawa: Rp 600 / MT
  pengawasanMuaraBerau: 58.94, // PNBP 1% Pengawasan Muara Berau: Rp 58,94 / MT
  pengawasanMuaraJawa: 47.13, // PNBP 1% Pengawasan Muara Jawa: Rp 47,13 / MT
  pengawasanBatuSplit: 353.75, // PNBP 1% Pengawasan Batu Split Muara Berau: Rp 353,75 / MT
  pnbpJasaPbm: 62.31, // PNBP Jasa PBM: Rp 62,31 / MT (Non-Jetty CEP)
  pnbpAlatBerat: 35000000, // PNBP Alat Berat: Rp 35.000.000 Flat
  gearlessLokalPerTon: 903, // Harga Acuan Gearless Muara Berau Lokal: Rp 903 / MT
  gearlessEksporUsdPerTon: 0.06, // Harga Acuan Gearless Muara Berau Ekspor: USD 0,06 / MT
  barangInternasionalPerTon: 1400,
  pengawasanBongkarMuatPerTon: 58.94,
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

export interface CalculatePnbpOptions {
  shipmentType?: string;
  isJettyCep?: boolean;
  /** Mode RKBM Debit Note: PNBP Jasa Barang 50% STS (Ekspor Rp 700/MT, Domestik Rp 350/MT) tanpa Pengawasan 1% */
  isRkbmMode?: boolean;
}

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

/**
 * Helper kalkulasi otomatis Reimbursement PNBP berdasarkan Master Data Tarif PNBP Pelabuhan.
 * Jika lokasi belum terdaftar (atau nonaktif) di Master Data PNBP, mengembalikan Rp 0 dengan hasMasterRate: false.
 */
export const calculatePnbp = (
  activityType: "Ekspor" | "Domestik" | "Impor",
  volumeTon: number,
  location?: string,
  options?: CalculatePnbpOptions,
) => {
  const portRate = getPnbpRateByPort(location);
  if (!portRate) {
    return {
      hasMasterRate: false,
      rateBarang: 0,
      pnbpBarang: 0,
      ratePengawasan: 0,
      pnbpPengawasan: 0,
      ratePbm: 0,
      pnbpJasaPbm: 0,
      rateAlatBerat: 0,
      totalPnbp: 0,
      portName: location?.trim() || "-",
    };
  }

  const isInternasional = activityType === "Ekspor" || activityType === "Impor";
  const isBatuSplit = options?.shipmentType?.toLowerCase().includes("batu split");

  const baseRateBarang = isInternasional
    ? portRate.barangEksporPerTon
    : portRate.barangDomestikPerTon;

  const rateBarang = options?.isRkbmMode
    ? Math.round(baseRateBarang * 0.5)
    : baseRateBarang;

  const ratePengawasan = options?.isRkbmMode
    ? 0
    : isBatuSplit
      ? PNBP_CONFIG.pengawasanBatuSplit
      : portRate.pengawasanPerTon;

  const ratePbm = portRate.pbmPerTon ?? 0;
  const rateAlatBerat = portRate.alatBeratLumpsum ?? 0;

  const pnbpBarang = Math.round(volumeTon * rateBarang);
  const pnbpPengawasan = Math.round(volumeTon * ratePengawasan);
  const pnbpJasaPbm = Math.round(volumeTon * ratePbm);
  const totalPnbp = pnbpBarang + pnbpPengawasan + pnbpJasaPbm;
  return {
    hasMasterRate: true,
    rateBarang,
    pnbpBarang,
    ratePengawasan,
    pnbpPengawasan,
    ratePbm,
    pnbpJasaPbm,
    rateAlatBerat,
    totalPnbp,
    portName: portRate.portName,
  };
};
