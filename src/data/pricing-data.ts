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
  if (!portName) {
    return undefined;
  }
  const allRates = getPnbpPortRatesFromStorage();
  const q = portName.toLowerCase();
  return (
    allRates.find(
      (r) =>
        r.status === "Aktif" &&
        (r.portName.toLowerCase() === q ||
          q.includes(r.portName.toLowerCase()) ||
          r.portName.toLowerCase().includes(q)),
    ) || allRates.find((r) => r.status === "Aktif")
  );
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

/**
 * Helper kalkulasi otomatis Reimbursement PNBP berdasarkan Pelabuhan
 */
export const calculatePnbp = (
  activityType: "Ekspor" | "Domestik" | "Impor",
  volumeTon: number,
  location?: string,
  options?: CalculatePnbpOptions,
) => {
  const isInternasional = activityType === "Ekspor" || activityType === "Impor";
  const portRate = getPnbpRateByPort(location);
  const isBatuSplit = options?.shipmentType?.toLowerCase().includes("batu split");

  const fullRateBarang = portRate
    ? isInternasional
      ? portRate.barangEksporPerTon
      : portRate.barangDomestikPerTon
    : isInternasional
      ? PNBP_CONFIG.barangEksporPerTon
      : location?.toLowerCase().includes("jawa")
        ? PNBP_CONFIG.barangLokalMuaraJawaPerTon
        : PNBP_CONFIG.barangLokalPerTon;

  // Sesuai Debit Note RKBM (AMP/ALI): Jasa Barang Ekspor 1400 x 50% = 700/MT, Domestik 700 x 50% = 350/MT
  const rateBarang = options?.isRkbmMode
    ? Math.round(
        (isInternasional
          ? PNBP_CONFIG.barangEksporPerTon
          : PNBP_CONFIG.barangLokalPerTon) * 0.5,
      )
    : fullRateBarang;

  const ratePengawasan = options?.isRkbmMode
    ? 0
    : isBatuSplit
      ? PNBP_CONFIG.pengawasanBatuSplit
      : portRate
        ? portRate.pengawasanPerTon
        : location?.toLowerCase().includes("jawa")
          ? PNBP_CONFIG.pengawasanMuaraJawa
          : PNBP_CONFIG.pengawasanMuaraBerau;

  // Masterdata Muara Berau & Debit Note RKBM: PNBP Jasa PBM 62,31/MT (Terkecuali Jetty CEP = 0)
  const ratePbm = options?.isJettyCep
    ? 0
    : portRate?.pbmPerTon ?? PNBP_CONFIG.pnbpJasaPbm;

  const rateAlatBerat = portRate?.alatBeratLumpsum ?? PNBP_CONFIG.pnbpAlatBerat;

  const pnbpBarang = Math.round(volumeTon * rateBarang);
  const pnbpPengawasan = Math.round(volumeTon * ratePengawasan);
  const pnbpJasaPbm = Math.round(volumeTon * ratePbm);
  const totalPnbp = pnbpBarang + pnbpPengawasan + pnbpJasaPbm;
  return {
    rateBarang,
    pnbpBarang,
    ratePengawasan,
    pnbpPengawasan,
    ratePbm,
    pnbpJasaPbm,
    rateAlatBerat,
    totalPnbp,
    portName: portRate?.portName || location || "Muara Berau",
  };
};
