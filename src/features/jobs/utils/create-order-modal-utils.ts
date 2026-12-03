import type {
  OrderItem,
  CreateOrderModalFiles,
  BuildFilesParams,
  FleetPair,
  AutoPrivateJettyMatch,
  CustomerContractRate,
  FleetPairData,
} from "@/types";
import type { MasterItem } from "@/types/master/master-data";
import type { SearchableOption } from "@/types/components/forms/formsTypes";
import {
  getContractEndCustomersByCustomerAndService,
  hasGeneralContractByCustomerAndService,
  resolvePbmTieredRate,
} from "@/data/pricing-data";
import { uploadOrKeep } from "@/lib/file-storage";
import type { OrderFormData } from "../schema/order-schema";

export type { FleetPair, AutoPrivateJettyMatch };

export const formatContractMoney = (
  amount?: number,
  currency?: "IDR" | "USD",
): string => {
  const val = amount || 0;
  return currency === "USD"
    ? `$ ${val.toLocaleString("en-US", { maximumFractionDigits: 4 })}`
    : `Rp ${val.toLocaleString("id-ID")}`;
};

/**
 * Hitung total estimasi tonase dari seluruh pasangan Tongkang & Tug Boat
 */
export const sumFleetPairTonnage = (pairs: FleetPair[]): string => {
  const total = pairs.reduce((acc, pair) => {
    const num = Number((pair.tonnage || "").replace(/\D/g, "")) || 0;
    return acc + num;
  }, 0);
  return total > 0 ? new Intl.NumberFormat("id-ID").format(total) : "";
};

/** Baris form (tonase teks "7.700") → data simpan (tonase angka 7700) */
export const toFleetPairData = (pairs: FleetPair[]): FleetPairData[] =>
  pairs
    .filter((p) => p.tugBoat.trim() || p.barge.trim())
    .map((p) => ({
      tugBoat: p.tugBoat.trim(),
      barge: p.barge.trim(),
      tonnage: Number((p.tonnage || "").replace(/\D/g, "")) || 0,
    }));

/** Data tersimpan → baris form. Kosong = pakai cara lama (order lama). */
export const fromFleetPairData = (
  data?: FleetPairData[],
): FleetPair[] | null =>
  data && data.length > 0
    ? data.map((p) => ({
        tugBoat: p.tugBoat,
        barge: p.barge,
        tonnage: p.tonnage
          ? new Intl.NumberFormat("id-ID").format(p.tonnage)
          : "",
        finalDsr: p.finalDsr,
        position: p.position,
        positionUpdatedAt: p.positionUpdatedAt,
      }))
    : null;

/**
 * Parse kombinasi string tongkang & tug boat (baik format "TB / BG", "TB1 / BG1, TB2 / BG2", atau terpisah koma)
 */
export const parseFleetPairs = (
  bargeStr?: string,
  tugStr?: string,
  defaultTonnage?: string | number,
): FleetPair[] => {
  const rawBarge = (bargeStr || "").trim();
  const rawTug = (tugStr || "").trim();
  const formattedDefaultTonnage = (() => {
    if (
      defaultTonnage === undefined ||
      defaultTonnage === null ||
      defaultTonnage === ""
    ) {
      return "";
    }
    const num =
      typeof defaultTonnage === "number"
        ? defaultTonnage
        : Number(String(defaultTonnage).replace(/\D/g, "")) || 0;
    return num > 0 ? new Intl.NumberFormat("id-ID").format(num) : "";
  })();

  if (rawBarge && rawBarge !== "-") {
    const segments = rawBarge
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    // Format per pasangan: "TB 1 / BG 1, TB 2 / BG 2"
    if (segments.some((seg) => seg.includes(" / "))) {
      const pairs = segments.map((seg, idx) => {
        if (seg.includes(" / ")) {
          const [t, b] = seg.split(" / ").map((s) => s.trim());
          return {
            tugBoat: t || "",
            barge: b || "",
            tonnage: idx === 0 ? formattedDefaultTonnage : "",
          };
        }
        return {
          tugBoat: "",
          barge: seg,
          tonnage: idx === 0 ? formattedDefaultTonnage : "",
        };
      });
      if (pairs.length > 0) {
        return pairs;
      }
    }
  }

  const barges =
    rawBarge && rawBarge !== "-"
      ? rawBarge
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  const tugs =
    rawTug && rawTug !== "-"
      ? rawTug
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const count = Math.max(barges.length, tugs.length, 1);
  return Array.from({ length: count }, (_, idx) => ({
    barge: barges[idx] || "",
    tugBoat: tugs[idx] || "",
    tonnage: idx === 0 ? formattedDefaultTonnage : "",
  }));
};

/**
 * 1. Mapping nilai default atau nilai awal dari initialData
 */
export const getDefaultOrderFormValues = (
  initialData?: OrderItem | null,
): OrderFormData => {
  if (initialData) {
    return {
      customer: initialData.customer,
      endUser: initialData.endUser || "",
      chargeUnit: initialData.chargeUnit || "/MT",
      vessel: initialData.vessel || "",
      activityType: initialData.activityType || "Domestik",
      service: initialData.service,
      pol: initialData.pol,
      pod: initialData.pod,
      startDate: initialData.startDate,
      estimatedTonnage: new Intl.NumberFormat("id-ID").format(
        initialData.estimatedTonnage,
      ),
      customerPic: initialData.customerPic || "",
      notes: initialData.notes || "",
      tugBoat: initialData.tugBoat || "",
      bargeNomination: initialData.bargeNomination || "",
      shipmentType: initialData.shipmentType || "Batu Bara",
      rkbmType: initialData.rkbmType || "Muat / Bongkar",
      kegiatanLokasi: initialData.kegiatanLokasi || "Muara Berau",
      polJettyType: initialData.polJettyType || "Private",
      rateType: initialData.rateType || "Contract",
      customRatePerTon: initialData.customRatePerTon
        ? String(initialData.customRatePerTon)
        : "",
      rkbmMuatFee: initialData.rkbmMuatFee
        ? String(initialData.rkbmMuatFee)
        : "",
      rkbmBongkarFee: initialData.rkbmBongkarFee
        ? String(initialData.rkbmBongkarFee)
        : "",
      rkbmMuatChargeUnit: initialData.rkbmMuatChargeUnit || "/MT",
      rkbmBongkarChargeUnit: initialData.rkbmBongkarChargeUnit || "/Document",
      rkbmMuatPerTon: initialData.rkbmMuatPerTon
        ? String(initialData.rkbmMuatPerTon)
        : "",
      rkbmMuatPerDoc: initialData.rkbmMuatPerDoc
        ? String(initialData.rkbmMuatPerDoc)
        : "",
      rkbmMuatDocQty: initialData.rkbmMuatDocQty
        ? String(initialData.rkbmMuatDocQty)
        : "1",
      rkbmMuatLumpsum: initialData.rkbmMuatLumpsum
        ? String(initialData.rkbmMuatLumpsum)
        : "",
      rkbmBongkarPerTon: initialData.rkbmBongkarPerTon
        ? String(initialData.rkbmBongkarPerTon)
        : "",
      rkbmBongkarPerDoc: initialData.rkbmBongkarPerDoc
        ? String(initialData.rkbmBongkarPerDoc)
        : "",
      rkbmBongkarDocQty: initialData.rkbmBongkarDocQty
        ? String(initialData.rkbmBongkarDocQty)
        : "1",
      rkbmBongkarLumpsum: initialData.rkbmBongkarLumpsum
        ? String(initialData.rkbmBongkarLumpsum)
        : "",
      customsTransportMode: initialData.customsTransportMode || "Tongkang",
      includeCoo: initialData.includeCoo ?? false,
      spotRateAmount: initialData.spotRateAmount
        ? String(initialData.spotRateAmount)
        : "",
      spotRatePerTon: initialData.spotRatePerTon
        ? String(initialData.spotRatePerTon)
        : "",
      spotRatePerDoc: initialData.spotRatePerDoc
        ? String(initialData.spotRatePerDoc)
        : "",
      spotDocQty: initialData.spotDocQty ? String(initialData.spotDocQty) : "",
      spotRateLumpsum: initialData.spotRateLumpsum
        ? String(initialData.spotRateLumpsum)
        : "",
      spotLumpsumQty: initialData.spotLumpsumQty
        ? String(initialData.spotLumpsumQty)
        : "",
      kepabeananFee: initialData.kepabeananFee
        ? String(initialData.kepabeananFee)
        : "",
      cooFee: initialData.cooFee ? String(initialData.cooFee) : "",
      fenderFee: initialData.fenderFee ? String(initialData.fenderFee) : "",
      mooringFee: initialData.mooringFee ? String(initialData.mooringFee) : "",
    };
  }

  return {
    customer: "",
    endUser: "",
    chargeUnit: "/MT",
    vessel: "",
    activityType: "Domestik",
    service: "LAYANAN PBM",
    pol: "",
    pod: "",
    startDate: "",
    estimatedTonnage: "",
    customerPic: "",
    notes: "",
    tugBoat: "",
    bargeNomination: "",
    shipmentType: "Batu Bara",
    rkbmType: "Muat / Bongkar",
    kegiatanLokasi: "",
    polJettyType: "Public",
    rateType: "Contract",
    customRatePerTon: "",
    rkbmMuatFee: "",
    rkbmBongkarFee: "",
    rkbmMuatChargeUnit: "/MT",
    rkbmBongkarChargeUnit: "/Document",
    rkbmMuatPerTon: "",
    rkbmMuatPerDoc: "",
    rkbmMuatDocQty: "1",
    rkbmMuatLumpsum: "",
    rkbmBongkarPerTon: "",
    rkbmBongkarPerDoc: "",
    rkbmBongkarDocQty: "1",
    rkbmBongkarLumpsum: "",
    customsTransportMode: "Tongkang",
    includeCoo: false,
    spotRateAmount: "",
    spotRatePerTon: "",
    spotRatePerDoc: "",
    spotDocQty: "1",
    spotRateLumpsum: "",
    spotLumpsumQty: "1",
    kepabeananFee: "",
    cooFee: "",
    fenderFee: "",
    mooringFee: "",
  };
};

/**
 * 2. Unggah berkas baru (atau pertahankan berkas lama) lalu rakit payload nama & URL
 */
export const buildOrderFilesPayload = async ({
  spFile,
  rkbmFile,
  rkbmBongkarFile,
  suratPenunjukanFile,
  suratPermohonanFile,
  suratPernyataanFile,
  initialData,
}: BuildFilesParams): Promise<CreateOrderModalFiles> => {
  const [sp, rkbm, rkbmBongkar, penunjukan, permohonan, pernyataan] =
    await Promise.all([
      uploadOrKeep(spFile, initialData?.spDocName, initialData?.spDocUrl),
      uploadOrKeep(rkbmFile, initialData?.rkbmDocName, initialData?.rkbmDocUrl),
      uploadOrKeep(
        rkbmBongkarFile,
        initialData?.rkbmBongkarDocName,
        initialData?.rkbmBongkarDocUrl,
      ),
      // 3 Dokumen Persyaratan KSOP untuk RKBM
      uploadOrKeep(
        suratPenunjukanFile,
        initialData?.rkbmSuratPenunjukanDocName,
        initialData?.rkbmSuratPenunjukanDocUrl,
      ),
      uploadOrKeep(
        suratPermohonanFile,
        initialData?.rkbmSuratPermohonanDocName,
        initialData?.rkbmSuratPermohonanDocUrl,
      ),
      uploadOrKeep(
        suratPernyataanFile,
        initialData?.rkbmSuratPernyataanDocName,
        initialData?.rkbmSuratPernyataanDocUrl,
      ),
      uploadOrKeep(
        spFile,
        initialData?.siDocName || initialData?.spDocName,
        initialData?.siDocUrl || initialData?.spDocUrl,
      ),
    ]);

  return {
    spDocName: sp.name,
    spDocUrl: sp.url,
    siDocName: sp.name,
    siDocUrl: sp.url,
    rkbmDocName: rkbm.name,
    rkbmDocUrl: rkbm.url,
    rkbmBongkarDocName: rkbmBongkar.name,
    rkbmBongkarDocUrl: rkbmBongkar.url,
    rkbmSuratPenunjukanDocName: penunjukan.name,
    rkbmSuratPenunjukanDocUrl: penunjukan.url,
    rkbmSuratPermohonanDocName: permohonan.name,
    rkbmSuratPermohonanDocUrl: permohonan.url,
    rkbmSuratPernyataanDocName: pernyataan.name,
    rkbmSuratPernyataanDocUrl: pernyataan.url,
  };
};

export const LEGAL_COMPANY_PREFIXES = new Set([
  "PT",
  "CV",
  "TBK",
  "LTD",
  "INC",
  "CORP",
]);

const normalizeWords = (text?: string): string[] =>
  (text || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w && !LEGAL_COMPANY_PREFIXES.has(w));

const buildCustomerTokens = (
  endUser?: string,
  customerList: MasterItem[] = [],
): { tokens: string[]; displayLabel: string } => {
  const rawEnd = (endUser || "").trim();
  if (!rawEnd) {
    return { tokens: [], displayLabel: "" };
  }

  const normalizedEnd = rawEnd.toLowerCase();
  const matchedCustomer = customerList.find(
    (c) =>
      c.nama.trim().toLowerCase() === normalizedEnd ||
      c.kode.trim().toLowerCase() === normalizedEnd ||
      c.namaLengkap?.trim().toLowerCase() === normalizedEnd,
  );

  const sources = [
    rawEnd,
    matchedCustomer?.kode || "",
    matchedCustomer?.nama || "",
    matchedCustomer?.namaLengkap || "",
  ].filter(Boolean);

  const tokenSet = new Set<string>();
  for (const src of sources) {
    const words = normalizeWords(src);
    if (words.length === 0) {
      continue;
    }
    const joined = words.join(" ");
    if (joined.length >= 2) {
      tokenSet.add(joined);
    }
    if (words.length >= 2) {
      const initials = words.map((w) => w[0]).join("");
      if (initials.length >= 2) {
        tokenSet.add(initials);
      }
    }
    for (const w of words) {
      if (w.length >= 3) {
        tokenSet.add(w);
      }
    }
  }

  const upperSources = sources.join(" ").toUpperCase();
  if (upperSources.includes("CAHAYA ENERGI")) {
    tokenSet.add("CEP");
  }
  if (
    upperSources.includes("ALFARA DELTA") ||
    upperSources.includes("ALFARA")
  ) {
    tokenSet.add("ADP");
  }

  return {
    tokens: Array.from(tokenSet),
    displayLabel: matchedCustomer?.kode || rawEnd,
  };
};

/**
 * Deteksi otomatis Jetty Private (PNBP Gratis Rp 0) secara dinamis berdasarkan End Customer & POL/POD:
 * - Jika POL/POD menunjuk ke Jetty Private yang cocok dengan nama/kode/inisial End Customer
 *   (misal CEP ↔ Jetty CEP, ADP ↔ Jetty ADP, atau PT XYZ ↔ Jetty XYZ), otomatis Jetty Private.
 * - Jika tidak cocok (misal Muara Berau / Muara Jawa atau jetty customer lain), kembalikan isAutoPrivate: false.
 */
export const getAutoPrivateJettyMatch = (
  endUser?: string,
  pol?: string,
  kegiatanLokasi?: string,
  customerList: MasterItem[] = [],
  pod?: string,
): AutoPrivateJettyMatch => {
  // Diperiksa berurutan: POL, POD, lalu Lokasi Kegiatan. Untuk RKBM ADP <-> ADP,
  // Jetty ADP bisa menjadi POL maupun POD; jetty private pertama yang cocok dipakai.
  for (const port of [pol, pod, kegiatanLokasi]) {
    const candidate = (port || "").trim();
    if (!candidate || candidate === "-") {
      continue;
    }
    const match = matchPrivateJettyPort(endUser, candidate, customerList);
    if (match.isAutoPrivate) {
      return match;
    }
  }
  return { isAutoPrivate: false };
};

/** Cocokkan satu nama pelabuhan/jetty dengan End User (nama, kode, atau inisial customer) */
const matchPrivateJettyPort = (
  endUser: string | undefined,
  primaryPort: string,
  customerList: MasterItem[],
): AutoPrivateJettyMatch => {
  const upperPort = primaryPort.toUpperCase();
  const isPublicExplicit =
    upperPort.includes("PUBLIC") || upperPort.includes("UMUM");
  if (isPublicExplicit) {
    return { isAutoPrivate: false };
  }

  const isJettyPort = upperPort.includes("JETTY");
  if (!isJettyPort) {
    return { isAutoPrivate: false };
  }

  if (upperPort.includes("PRIVATE")) {
    return {
      isAutoPrivate: true,
      entityLabel: (endUser || "").trim() || "End Customer",
      jettyLabel: primaryPort,
    };
  }

  const { tokens, displayLabel } = buildCustomerTokens(endUser, customerList);
  if (tokens.length === 0) {
    return { isAutoPrivate: false };
  }

  const portWords = normalizeWords(primaryPort).filter((w) => w !== "JETTY");
  const portJoined = portWords.join(" ");
  if (!portJoined) {
    return { isAutoPrivate: false };
  }

  const matched = tokens.some((token) => {
    if (portJoined === token) {
      return true;
    }
    const regex = new RegExp(
      `\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
    );
    return regex.test(portJoined);
  });

  if (matched) {
    return {
      isAutoPrivate: true,
      entityLabel: displayLabel,
      jettyLabel: primaryPort,
    };
  }

  return { isAutoPrivate: false };
};

export const formatIndonesianIntegerInput = (value: string): string => {
  const raw = value.replace(/\D/g, "");
  return raw ? new Intl.NumberFormat("id-ID").format(Number(raw)) : "";
};

export const parseTonnageInput = (rawTonnage?: string): number =>
  Number((rawTonnage || "").replace(/\./g, "")) || 0;

export const formatPbmContractRateSummary = (
  contractInfo: CustomerContractRate,
  activityType?: string,
  tonnage?: number,
): string => {
  const tiered = contractInfo.pbmCargoTiered;
  if (tiered?.enabled) {
    const resolved = resolvePbmTieredRate({
      contract: contractInfo,
      activityType,
      tonnage: tonnage || 0,
    });
    if (resolved && tonnage && tonnage > 0) {
      return `${formatContractMoney(resolved.rate, resolved.currency)} ${contractInfo.chargeUnit || "/ MT"} (${resolved.tierLabel})`;
    }
    const intlBelow = formatContractMoney(tiered.intlBelowUsdPerTon, "USD");
    const intlAbove = formatContractMoney(tiered.intlAboveOrEqualUsdPerTon, "USD");
    const domBelow = formatContractMoney(tiered.domestikBelowIdrPerTon, "IDR");
    const domAbove = formatContractMoney(tiered.domestikAboveOrEqualIdrPerTon, "IDR");
    const thresholdText = (tiered.thresholdTon || 30000).toLocaleString("id-ID");
    return `Bertingkat Geared (<${thresholdText} / ≥${thresholdText} MT): Intl ${intlBelow} / ${intlAbove} • Dom ${domBelow} / ${domAbove}`;
  }
  if (contractInfo.pbmRatePerTon !== undefined && contractInfo.pbmRatePerTon >= 0) {
    return `${formatContractMoney(contractInfo.pbmRatePerTon, contractInfo.currency)} ${contractInfo.chargeUnit || "/ MT"}`;
  }
  return "(Belum diketahui)";
};

export const formatUnitRateLabel = (
  unit: string,
  rates: { mt?: number; doc?: number; lumpsum?: number },
  currency?: "IDR" | "USD",
): string => {
  if (unit === "/MT") {
    return `${formatContractMoney(rates.mt, currency)} / MT`;
  }
  if (unit === "/Document") {
    return `${formatContractMoney(rates.doc, currency)} / Dokumen`;
  }
  if (unit === "/Lumpsum") {
    return `${formatContractMoney(rates.lumpsum, currency)} (Borongan)`;
  }
  return `Sesuai Kontrak (${unit})`;
};

export const resolveContractRateLabelForOrder = (params: {
  unit: string;
  contractInfo: CustomerContractRate | null | undefined;
  isPbm: boolean;
  isRkbm: boolean;
  selectedRkbmType?: string;
  isCustoms: boolean;
  activityType?: string;
  tonnage?: number;
}): string => {
  const {
    unit,
    contractInfo,
    isPbm,
    isRkbm,
    selectedRkbmType,
    isCustoms,
    activityType,
    tonnage,
  } = params;
  if (!contractInfo) {
    return "Sesuai Database Kontrak";
  }
  if (isPbm) {
    const resolvedTier = resolvePbmTieredRate({
      contract: contractInfo,
      activityType,
      tonnage,
    });
    if (resolvedTier && unit === "/MT") {
      return `${formatContractMoney(resolvedTier.rate, resolvedTier.currency)} / MT (${resolvedTier.tierLabel})`;
    }
    return formatUnitRateLabel(
      unit,
      {
        mt: contractInfo.pbmRatePerTon ?? 11000,
        doc: contractInfo.pbmRatePerDoc ?? 500000,
        lumpsum: contractInfo.pbmRateLumpsum ?? 25000000,
      },
      contractInfo.currency,
    );
  }
  if (
    isRkbm &&
    (selectedRkbmType === "Muat" ||
      selectedRkbmType === "Muat / Bongkar" ||
      !selectedRkbmType)
  ) {
    return formatUnitRateLabel(
      unit,
      {
        mt:
          contractInfo.rkbmMuatPerTon ?? contractInfo.rkbmBongkarPerTon ?? 250,
        doc:
          contractInfo.rkbmMuatPerDoc ??
          contractInfo.rkbmMuatPublicFee ??
          contractInfo.rkbmBongkarPerDoc ??
          contractInfo.rkbmBongkarFee ??
          350000,
        lumpsum:
          contractInfo.rkbmMuatLumpsum ??
          contractInfo.rkbmBongkarLumpsum ??
          15000000,
      },
      contractInfo.currency,
    );
  }
  if (isRkbm && selectedRkbmType === "Bongkar") {
    return formatUnitRateLabel(
      unit,
      {
        mt: contractInfo.rkbmBongkarPerTon ?? 50,
        doc:
          contractInfo.rkbmBongkarPerDoc ??
          contractInfo.rkbmBongkarFee ??
          500000,
        lumpsum: contractInfo.rkbmBongkarLumpsum ?? 15000000,
      },
      contractInfo.currency,
    );
  }
  if (isCustoms) {
    return formatUnitRateLabel(
      unit,
      {
        mt: contractInfo.kepabeananPerTon ?? 100,
        doc: contractInfo.kepabeananFee ?? 10000000,
        lumpsum: contractInfo.kepabeananLumpsum ?? 15000000,
      },
      contractInfo.currency,
    );
  }
  return `Sesuai Kontrak (${unit})`;
};

/**
 * 4. Cari PIC Customer otomatis
 */
export const findCustomerPic = (
  customerName: string,
  customerList: MasterItem[],
): string => {
  const normalized = customerName.trim().toLowerCase();
  const matched = customerList.find(
    (c) =>
      c.nama.trim().toLowerCase() === normalized ||
      c.namaLengkap?.trim().toLowerCase() === normalized ||
      c.kode?.trim().toLowerCase() === normalized,
  );
  return matched?.picName?.trim() || "";
};

/**
 * 5. Susun opsi dropdown End User: tampilkan semua Customer Master,
 *    prioritaskan & tandai di atas yang memiliki kontrak aktif untuk Customer + Layanan terpilih.
 */
export const buildEndUserSelectOptions = ({
  customerList,
  selectedCustomer,
  selectedService,
  selectedEndUser,
}: {
  customerList: MasterItem[];
  selectedCustomer?: string;
  selectedService?: string;
  selectedEndUser?: string;
}): SearchableOption[] => {
  const contractEndCustomers = getContractEndCustomersByCustomerAndService(
    selectedCustomer,
    selectedService,
  );
  const hasGeneralContract = hasGeneralContractByCustomerAndService(
    selectedCustomer,
    selectedService,
  );
  const contractEndMap = new Map(
    contractEndCustomers.map((name) => [name.trim().toLowerCase(), name]),
  );

  const prioritized: SearchableOption[] = [];
  const others: SearchableOption[] = [];
  const seen = new Set<string>();

  for (const c of customerList) {
    const trimmed = c.nama.trim();
    if (!trimmed) {
      continue;
    }
    const key = trimmed.toLowerCase();
    seen.add(key);
    const label = c.namaLengkap ? `${trimmed} - ${c.namaLengkap}` : trimmed;
    const isContractMatch = contractEndMap.has(key);

    if (isContractMatch) {
      prioritized.push({
        value: trimmed,
        label,
        subLabel: c.kode ? `${c.kode} • Kontrak Aktif` : "Kontrak Aktif",
      });
    } else {
      const subLabel =
        selectedCustomer && !hasGeneralContract
          ? c.kode
            ? `${c.kode} • Non-Kontrak (Spot Rate)`
            : "Non-Kontrak (Spot Rate)"
          : c.kode || undefined;
      others.push({
        value: trimmed,
        label,
        subLabel,
      });
    }
  }

  for (const [key, name] of contractEndMap.entries()) {
    if (!seen.has(key)) {
      seen.add(key);
      prioritized.push({
        value: name,
        label: name,
        subLabel: "Kontrak Aktif",
      });
    }
  }

  const trimmedSelected = selectedEndUser?.trim();
  if (trimmedSelected && !seen.has(trimmedSelected.toLowerCase())) {
    prioritized.unshift({
      value: trimmedSelected,
      label: trimmedSelected,
      subLabel: "Dipilih",
    });
  }

  return [...prioritized, ...others];
};
