import { formatRupiah } from "@/utils/formatters";
import { DEFAULT_USD_IDR_RATE } from "@/lib/exchange-rate";
import type {
  ContractLocationRate,
  CustomerContractRate,
} from "@/types/finance/financeTypes";
import type {
  ContractRateFormData,
  ContractRateGroup,
  MasterFormData,
  MasterItem,
  PnbpPortRate,
  PnbpPortRateFormData,
} from "@/types/master/master-data";

let rowIdSeq = 0;

export const generateLocationRowId = (prefix = "LOC"): string => {
  rowIdSeq += 1;
  return `${prefix}-${Date.now()}-${rowIdSeq}`;
};

export const createEmptyMasterForm = (item?: MasterItem | null): MasterFormData =>
  item
    ? {
        nama: item.nama,
        namaLengkap: item.namaLengkap || "",
        alamat: item.alamat || "",
        alamatCabang: item.alamatCabang || "",
        subDetail: item.subDetail || "",
        kontak: item.kontak || "",
        picName: item.picName || "",
        npwpDocName: item.npwpDocName || "",
        npwpDocUrl: item.npwpDocUrl || "",
        status: item.status,
      }
    : {
        nama: "",
        namaLengkap: "",
        alamat: "",
        alamatCabang: "",
        subDetail: "",
        kontak: "",
        picName: "",
        npwpDocName: "",
        npwpDocUrl: "",
        status: "Aktif",
      };

export const createEmptyPnbpForm = (
  rate?: PnbpPortRate | null,
): PnbpPortRateFormData =>
  rate
    ? {
        portName: rate.portName,
        barangEksporPerTon: rate.barangEksporPerTon,
        barangDomestikPerTon: rate.barangDomestikPerTon,
        pengawasanPerTon: rate.pengawasanPerTon,
        pbmPerTon: rate.pbmPerTon,
        alatBeratLumpsum: rate.alatBeratLumpsum,
        skRef: rate.skRef || "",
        notes: rate.notes || "",
        docName: rate.docName,
        docUrl: rate.docUrl,
        pendingDocFile: null,
        status: rate.status,
      }
    : {
        portName: "",
        barangEksporPerTon: 1400,
        barangDomestikPerTon: 700,
        pengawasanPerTon: 58.94,
        pbmPerTon: 62.31,
        alatBeratLumpsum: 35000000,
        skRef: "",
        notes: "",
        docName: undefined,
        docUrl: undefined,
        pendingDocFile: null,
        status: "Aktif",
      };

export const createEmptyContractForm = (): ContractRateFormData => ({
  contractNo: "",
  customerId: "",
  customerName: "",
  endCustomer: "",
  service: "LAYANAN PBM",
  location: "",
  currency: undefined,
  usdExchangeRate: DEFAULT_USD_IDR_RATE,
  locationRates: [{ id: generateLocationRowId(), location: "" }],
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
  isPermanent: true,
  pbmRatePerTon: undefined,
  pbmRatePerDoc: undefined,
  pbmRateLumpsum: undefined,
  chargeUnit: "/MT",
  pnbpBarangType: "Gratis",
  pnbpPengawasanType: "Gratis",
  rkbmBongkarFee: undefined,
  rkbmBongkarPerTon: undefined,
  rkbmBongkarPerDoc: undefined,
  rkbmBongkarLumpsum: undefined,
  rkbmBongkarChargeUnit: "/Document",
  rkbmMuatPrivateFee: undefined,
  rkbmMuatPublicFee: undefined,
  rkbmMuatPerTon: undefined,
  rkbmMuatPerDoc: undefined,
  rkbmMuatLumpsum: undefined,
  rkbmMuatChargeUnit: "/Document",
  fenderFee: undefined,
  mooringFee: undefined,
  kepabeananFee: undefined,
  kepabeananPerTon: undefined,
  kepabeananPerDoc: undefined,
  kepabeananLumpsum: undefined,
  kepabeananChargeUnit: "/Document",
  cooFee: undefined,
  cooPerTon: undefined,
  cooPerDoc: undefined,
  cooLumpsum: undefined,
  cooChargeUnit: "/Document",
  notes: "",
  status: "Aktif",
});

export const hydrateContractForm = (
  rate: CustomerContractRate,
): ContractRateFormData => {
  const hydratedLocationRates =
    rate.locationRates && rate.locationRates.length > 0
      ? rate.locationRates.map((lr) => ({ ...lr }))
      : [
          {
            id: generateLocationRowId(),
            location: rate.location || "Muara Berau",
            pbmRatePerTon: rate.pbmRatePerTon,
            pbmRatePerDoc: rate.pbmRatePerDoc,
            pbmRateLumpsum: rate.pbmRateLumpsum,
            rkbmBongkarPerTon: rate.rkbmBongkarPerTon,
            rkbmBongkarPerDoc: rate.rkbmBongkarPerDoc ?? rate.rkbmBongkarFee,
            rkbmBongkarLumpsum: rate.rkbmBongkarLumpsum,
            rkbmMuatPerTon: rate.rkbmMuatPerTon,
            rkbmMuatPerDoc: rate.rkbmMuatPerDoc ?? rate.rkbmMuatPublicFee,
            rkbmMuatLumpsum: rate.rkbmMuatLumpsum,
            kepabeananPerTon: rate.kepabeananPerTon,
            kepabeananFee: rate.kepabeananFee ?? rate.kepabeananPerDoc,
            kepabeananLumpsum: rate.kepabeananLumpsum,
            cooPerTon: rate.cooPerTon,
            cooFee: rate.cooFee ?? rate.cooPerDoc,
            cooLumpsum: rate.cooLumpsum,
          },
        ];

  return {
    contractNo: rate.contractNo || "",
    customerId: rate.customerId,
    customerName: rate.customerName,
    endCustomer: rate.endCustomer || "",
    service: rate.service || "LAYANAN PBM",
    location: rate.location || hydratedLocationRates[0]?.location || "",
    currency: rate.currency || "IDR",
    usdExchangeRate: rate.usdExchangeRate ?? DEFAULT_USD_IDR_RATE,
    locationRates: hydratedLocationRates,
    startDate: rate.startDate || "",
    endDate: rate.endDate || "",
    isPermanent: rate.isPermanent ?? !rate.endDate,
    pbmRatePerTon: rate.pbmRatePerTon,
    pbmRatePerDoc: rate.pbmRatePerDoc,
    pbmRateLumpsum: rate.pbmRateLumpsum,
    chargeUnit: rate.chargeUnit || "/MT",
    pnbpBarangType: rate.pnbpBarangType || "Gratis",
    pnbpPengawasanType: rate.pnbpPengawasanType || "Gratis",
    rkbmBongkarFee: rate.rkbmBongkarFee,
    rkbmBongkarPerTon: rate.rkbmBongkarPerTon,
    rkbmBongkarPerDoc: rate.rkbmBongkarPerDoc,
    rkbmBongkarLumpsum: rate.rkbmBongkarLumpsum,
    rkbmBongkarChargeUnit: rate.rkbmBongkarChargeUnit || "/Document",
    rkbmMuatPrivateFee: rate.rkbmMuatPrivateFee,
    rkbmMuatPublicFee: rate.rkbmMuatPublicFee,
    rkbmMuatPerTon: rate.rkbmMuatPerTon,
    rkbmMuatPerDoc: rate.rkbmMuatPerDoc,
    rkbmMuatLumpsum: rate.rkbmMuatLumpsum,
    rkbmMuatChargeUnit: rate.rkbmMuatChargeUnit || "/Document",
    fenderMooringFee: rate.fenderMooringFee,
    fenderFee: rate.fenderFee,
    mooringFee: rate.mooringFee,
    kepabeananFee: rate.kepabeananFee,
    kepabeananPerTon: rate.kepabeananPerTon,
    kepabeananPerDoc: rate.kepabeananPerDoc,
    kepabeananLumpsum: rate.kepabeananLumpsum,
    kepabeananChargeUnit: rate.kepabeananChargeUnit || "/Document",
    cooFee: rate.cooFee,
    cooPerTon: rate.cooPerTon,
    cooPerDoc: rate.cooPerDoc,
    cooLumpsum: rate.cooLumpsum,
    cooChargeUnit: rate.cooChargeUnit || "/Document",
    notes: rate.notes || "",
    status: rate.status || "Aktif",
  };
};

export const resolveChargeUnitFromValues = (
  perTon?: number,
  perDoc?: number,
  lumpsum?: number,
  fallback?: string,
): string => {
  if (perTon && perTon > 0 && !perDoc && !lumpsum) {
    return "/MT";
  }
  if (perDoc && perDoc > 0 && !perTon && !lumpsum) {
    return "/Document";
  }
  if (lumpsum && lumpsum > 0 && !perTon && !perDoc) {
    return "/Lumpsum";
  }
  if (perTon !== undefined && perDoc === undefined && lumpsum === undefined) {
    return "/MT";
  }
  if (perDoc !== undefined && perTon === undefined && lumpsum === undefined) {
    return "/Document";
  }
  if (lumpsum !== undefined && perTon === undefined && perDoc === undefined) {
    return "/Lumpsum";
  }
  return fallback || "/Document";
};

const extractLocationRateValues = (lr: ContractLocationRate) => [
  lr.pbmRatePerTon,
  lr.pbmRatePerDoc,
  lr.pbmRateLumpsum,
  lr.rkbmMuatPerTon,
  lr.rkbmMuatPerDoc,
  lr.rkbmMuatLumpsum,
  lr.rkbmBongkarPerTon,
  lr.rkbmBongkarPerDoc,
  lr.rkbmBongkarLumpsum,
  lr.kepabeananPerTon,
  lr.kepabeananFee,
  lr.kepabeananLumpsum,
  lr.cooPerTon,
  lr.cooFee,
  lr.cooLumpsum,
];

export const validateContractRateForm = (
  contractForm: ContractRateFormData,
): {
  error: string | null;
  isFenderMooring: boolean;
  activeCurrency: "IDR" | "USD";
  validLocRates: ContractLocationRate[];
} => {
  const isFenderMooring = Boolean(
    contractForm.service?.includes("FENDER") ||
      contractForm.service?.includes("MOORING"),
  );
  const activeCurrency: "IDR" | "USD" = contractForm.currency || "IDR";

  if (!contractForm.contractNo.trim()) {
    return {
      error: "Nomor Kontrak wajib diisi.",
      isFenderMooring,
      activeCurrency,
      validLocRates: [],
    };
  }
  if (!contractForm.customerName.trim()) {
    return {
      error: "Nama Customer wajib dipilih.",
      isFenderMooring,
      activeCurrency,
      validLocRates: [],
    };
  }

  if (!isFenderMooring) {
    if (contractForm.currency !== "IDR" && contractForm.currency !== "USD") {
      return {
        error:
          "Validasi Mata Uang: Pilih Rupiah (IDR) atau Dollar (USD) sebelum menyimpan tarif kontrak.",
        isFenderMooring,
        activeCurrency,
        validLocRates: [],
      };
    }
    if (
      contractForm.currency === "USD" &&
      (!contractForm.usdExchangeRate || contractForm.usdExchangeRate <= 0)
    ) {
      return {
        error: "Kurs Acuan Konversi USD ke Rupiah wajib diisi dan lebih dari 0.",
        isFenderMooring,
        activeCurrency,
        validLocRates: [],
      };
    }
  }

  const validLocRates = isFenderMooring
    ? []
    : (contractForm.locationRates || [])
        .map((lr) => ({
          ...lr,
          location: lr.location.trim(),
          currency: activeCurrency,
        }))
        .filter((lr) => Boolean(lr.location));

  if (!isFenderMooring && validLocRates.length === 0) {
    return {
      error: "Minimal isi 1 lokasi pelabuhan kontrak.",
      isFenderMooring,
      activeCurrency,
      validLocRates,
    };
  }

  const hasNegativeRate = validLocRates.some((lr) =>
    extractLocationRateValues(lr).some((val) => val !== undefined && val < 0),
  );
  if (hasNegativeRate) {
    return {
      error: "Nominal harga tarif kontrak tidak boleh bernilai negatif.",
      isFenderMooring,
      activeCurrency,
      validLocRates,
    };
  }

  const hasMissingRate = validLocRates.some((lr) =>
    extractLocationRateValues(lr).every(
      (val) => val === undefined || Number.isNaN(val),
    ),
  );
  if (!isFenderMooring && hasMissingRate) {
    return {
      error: `Isi minimal 1 nominal tarif (${activeCurrency}) pada setiap lokasi kontrak (isi 0 jika gratis).`,
      isFenderMooring,
      activeCurrency,
      validLocRates,
    };
  }

  return {
    error: null,
    isFenderMooring,
    activeCurrency,
    validLocRates,
  };
};

export const formatContractAmount = (
  val?: number | null,
  currency?: "IDR" | "USD",
): string => {
  if (val === undefined || val === null || isNaN(val)) {
    return currency === "USD" ? "$ 0" : "Rp 0";
  }
  if (currency === "USD") {
    return `$ ${val.toLocaleString("en-US", {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 4,
    })}`;
  }
  return formatRupiah(val);
};

export const formatLocationParts = (
  lr: ContractLocationRate,
  serviceFlags: { isPbm: boolean; isRkbm: boolean; isCustoms: boolean },
  fmtMoney: (val?: number | null) => string,
): string[] => {
  const parts: string[] = [];
  if (serviceFlags.isPbm) {
    if (lr.pbmRatePerTon !== undefined) {
      parts.push(`${fmtMoney(lr.pbmRatePerTon)}/MT`);
    }
    if (lr.pbmRatePerDoc !== undefined) {
      parts.push(`${fmtMoney(lr.pbmRatePerDoc)}/Doc`);
    }
    if (lr.pbmRateLumpsum !== undefined) {
      parts.push(`${fmtMoney(lr.pbmRateLumpsum)} LS`);
    }
  } else if (serviceFlags.isRkbm) {
    if (lr.rkbmMuatPerTon !== undefined) {
      parts.push(`M ${fmtMoney(lr.rkbmMuatPerTon)}/MT`);
    } else if (lr.rkbmMuatPerDoc !== undefined) {
      parts.push(`M ${fmtMoney(lr.rkbmMuatPerDoc)}/Doc`);
    } else if (lr.rkbmMuatLumpsum !== undefined) {
      parts.push(`M ${fmtMoney(lr.rkbmMuatLumpsum)} LS`);
    }
    if (lr.rkbmBongkarPerTon !== undefined) {
      parts.push(`B ${fmtMoney(lr.rkbmBongkarPerTon)}/MT`);
    } else if (lr.rkbmBongkarPerDoc !== undefined) {
      parts.push(`B ${fmtMoney(lr.rkbmBongkarPerDoc)}/Doc`);
    } else if (lr.rkbmBongkarLumpsum !== undefined) {
      parts.push(`B ${fmtMoney(lr.rkbmBongkarLumpsum)} LS`);
    }
  } else if (serviceFlags.isCustoms) {
    if (lr.kepabeananPerTon !== undefined) {
      parts.push(`PPJK ${fmtMoney(lr.kepabeananPerTon)}/MT`);
    } else if (lr.kepabeananFee !== undefined) {
      parts.push(`PPJK ${fmtMoney(lr.kepabeananFee)}/Doc`);
    } else if (lr.kepabeananLumpsum !== undefined) {
      parts.push(`PPJK ${fmtMoney(lr.kepabeananLumpsum)} LS`);
    }
    if (lr.cooPerTon !== undefined) {
      parts.push(`COO ${fmtMoney(lr.cooPerTon)}/MT`);
    } else if (lr.cooFee !== undefined) {
      parts.push(`COO ${fmtMoney(lr.cooFee)}/Doc`);
    } else if (lr.cooLumpsum !== undefined) {
      parts.push(`COO ${fmtMoney(lr.cooLumpsum)} LS`);
    }
  }
  return parts;
};

export const groupContractRates = (
  contracts: CustomerContractRate[],
  selectedService: string,
  selectedLocation: string,
): ContractRateGroup[] => {
  const filtered = contracts.filter((cr) => {
    const matchService =
      selectedService === "ALL" || cr.service === selectedService;
    const matchLocation =
      selectedLocation === "ALL" ||
      cr.location === selectedLocation ||
      Boolean(
        cr.locationRates?.some(
          (lr) => lr.location.toLowerCase() === selectedLocation.toLowerCase(),
        ),
      );
    return matchService && matchLocation;
  });

  const groups: Record<string, ContractRateGroup> = {};
  filtered.forEach((cr) => {
    const srv = cr.service || "LAYANAN PBM";
    const loc = cr.location || "Muara Berau";
    const key = `${srv}__${loc}`;
    if (!groups[key]) {
      groups[key] = { service: srv, location: loc, items: [] };
    }
    groups[key].items.push(cr);
  });

  return Object.values(groups);
};

export const resolveRkbmDisplayRate = (
  rate: CustomerContractRate,
  direction: "bongkar" | "muat",
): number | undefined => {
  if (direction === "bongkar") {
    if (rate.rkbmBongkarChargeUnit === "/MT") {
      return rate.rkbmBongkarPerTon;
    }
    if (rate.rkbmBongkarChargeUnit === "/Lumpsum") {
      return rate.rkbmBongkarLumpsum;
    }
    return rate.rkbmBongkarPerDoc ?? rate.rkbmBongkarFee;
  }
  if (rate.rkbmMuatChargeUnit === "/MT") {
    return rate.rkbmMuatPerTon;
  }
  if (rate.rkbmMuatChargeUnit === "/Lumpsum") {
    return rate.rkbmMuatLumpsum;
  }
  return rate.rkbmMuatPerDoc ?? rate.rkbmMuatPublicFee;
};

export const filterMasterItems = (
  items: MasterItem[],
  searchQuery: string,
): MasterItem[] => {
  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return items;
  }
  return items.filter(
    (item) =>
      item.nama.toLowerCase().includes(q) ||
      item.kode.toLowerCase().includes(q) ||
      Boolean(item.namaLengkap?.toLowerCase().includes(q)) ||
      Boolean(item.alamat?.toLowerCase().includes(q)) ||
      Boolean(item.subDetail?.toLowerCase().includes(q)),
  );
};

export const filterContractRates = (
  rates: CustomerContractRate[],
  searchQuery: string,
): CustomerContractRate[] => {
  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return rates;
  }
  return rates.filter(
    (cr) =>
      cr.customerName.toLowerCase().includes(q) ||
      cr.customerId.toLowerCase().includes(q) ||
      Boolean(cr.notes?.toLowerCase().includes(q)),
  );
};

export const filterPnbpRates = (
  rates: PnbpPortRate[],
  searchQuery: string,
): PnbpPortRate[] => {
  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return rates;
  }
  return rates.filter(
    (pr) =>
      pr.portName.toLowerCase().includes(q) ||
      Boolean(pr.skRef?.toLowerCase().includes(q)) ||
      Boolean(pr.notes?.toLowerCase().includes(q)),
  );
};
