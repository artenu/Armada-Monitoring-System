import { useState, useMemo, useEffect, useCallback, type SubmitEvent, type ChangeEvent } from "react";
import type { ProcessInvoiceModalProps } from "@/types";
import {
  calculatePnbp,
  getContractRateByCustomerAndService,
} from "@/data/pricing-data";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import { readMasterStore } from "@/data/master-storage";
import { uploadOrKeep } from "@/lib/file-storage";
import { fetchLiveUsdToIdr } from "@/lib/exchange-rate";
import { getAutoPrivateJettyMatch } from "@/features/jobs/utils/create-order-modal-utils";

const formatInvoiceDateDdMmYyyy = (isoDate: string): string => {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    return `${parts[2]}${parts[1]}${parts[0]}`;
  }
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = String(now.getFullYear());
  return `${dd}${mm}${yyyy}`;
};

const resolveCustomerCode = (
  customerName: string,
  fallbackContractId?: string,
): string => {
  const customers = readMasterStore().customer || [];
  const q = customerName.trim().toLowerCase();
  const matched = customers.find(
    (c) =>
      c.nama.trim().toLowerCase() === q ||
      c.kode.trim().toLowerCase() === q ||
      c.namaLengkap?.trim().toLowerCase() === q,
  );
  if (matched?.kode) {
    return matched.kode.toUpperCase();
  }
  if (fallbackContractId) {
    return fallbackContractId.toUpperCase();
  }
  const tokens = customerName.trim().split(/\s+/);
  return (tokens[tokens.length - 1] || "CUST").toUpperCase();
};

const buildDefaultInvoiceNo = ({
  orderId,
  invoiceDate,
  customerName,
  contractCustomerId,
  entitySuffix,
}: {
  orderId: string;
  invoiceDate: string;
  customerName: string;
  contractCustomerId?: string;
  entitySuffix: "GSB" | "ALI";
}): string => {
  const seq = orderId.replace(/\D/g, "").slice(-3).padStart(3, "0");
  const ddmmyyyy = formatInvoiceDateDdMmYyyy(invoiceDate);
  const custCode = resolveCustomerCode(customerName, contractCustomerId);
  return `${seq}/${ddmmyyyy}/${custCode}/${entitySuffix}`;
};

export const useProcessInvoiceModal = ({
  order,
  onClose,
  onSave,
}: ProcessInvoiceModalProps) => {
  // 1. Tonase Acuan (DSR Final atau Estimasi)
  const tonase = order.finalDsr || order.estimatedTonnage || 0;

  // 2. Deteksi Tarif Kontrak Customer Presisi
  const location = useMemo(() => {
    const polLower = (order.pol || "").toLowerCase();
    const podLower = (order.pod || "").toLowerCase();
    if (polLower.includes("jawa") || podLower.includes("jawa")) {
      return "Muara Jawa";
    }
    return order.pol || "Muara Berau";
  }, [order.pol, order.pod]);

  const isPbm = isPbmService(order.service);
  const isRkbm = isRkbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  const contract = useMemo(() => {
    const contractLoc = isFenderMooring
      ? undefined
      : order.kegiatanLokasi?.trim() ||
        (order.pol && order.pol !== "-" ? order.pol.trim() : undefined);
    return getContractRateByCustomerAndService(
      order.customer,
      order.service,
      contractLoc,
    );
  }, [isFenderMooring, order.customer, order.service, order.kegiatanLokasi, order.pol]);

  const isPbmEkspor = isPbm && order.activityType === "Ekspor";
  const isUsdContract = contract?.currency === "USD";

  // State Kurs Final & Skema USD (mendukung kontrak USD maupun Ekspor USD 0,75/MT x Kurs Final)
  const defaultUsdRate =
    (isUsdContract ? contract?.pbmRatePerTon : undefined) ??
    contract?.pbmEksporUsdPerTon ??
    (isPbmEkspor ? 0.75 : 0);
  const [kursFinalInput, setKursFinalInput] = useState<string>(
    order.kursFinal
      ? String(order.kursFinal)
      : contract?.usdExchangeRate
        ? String(contract.usdExchangeRate)
        : "",
  );
  const [isLoadingLiveKurs, setIsLoadingLiveKurs] = useState(false);

  const handleFetchLiveKurs = useCallback(async (forceRefresh = true) => {
    setIsLoadingLiveKurs(true);
    try {
      const res = await fetchLiveUsdToIdr(forceRefresh);
      if (res.isLive) {
        setKursFinalInput(String(res.rate));
      }
    } finally {
      setIsLoadingLiveKurs(false);
    }
  }, []);

  useEffect(() => {
    if (!isUsdContract || order.kursFinal || contract?.usdExchangeRate) {
      return;
    }
    let active = true;
    void fetchLiveUsdToIdr(false).then((res) => {
      if (active && res.isLive) {
        setKursFinalInput(String(res.rate));
      }
    });
    return () => {
      active = false;
    };
  }, [isUsdContract, order.kursFinal, contract?.usdExchangeRate]);
  const kursFinal = useMemo(() => {
    const parsed = Number(kursFinalInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [kursFinalInput]);
  const pbmUsdRatePerTon = order.pbmUsdRatePerTon ?? (defaultUsdRate || 0.75);

  // 3. Kalkulasi Otomatis di Belakang Layar (Tanpa Input Manual)
  // A. Tarif Satuan PBM (mendukung Ekspor USD 0,75/MT x Kurs Final & Lokal IDR/MT)
  const ratePerTon = useMemo(() => {
    if (!isPbm) {
      return 0;
    }
    if (isPbmEkspor && kursFinal > 0) {
      return Math.round(kursFinal * pbmUsdRatePerTon);
    }
    if (order.rateType === "Spot") {
      if (order.spotRatePerTon) {
        return order.spotRatePerTon;
      }
      if (order.customRatePerTon) {
        return order.customRatePerTon;
      }
    }
    // Jika BUP PTB di Muara Berau -> Rp 11.000 / MT sesuai MOM 11 Nov 2026
    if (order.customer.includes("PTB") || order.customer.includes("BUP")) {
      return contract?.pbmRatePerTon || 11000;
    }
    if (contract?.pbmRatePerTon !== undefined) {
      return contract.pbmRatePerTon;
    }
    return order.ratePerTon || 0;
  }, [
    isPbm,
    isPbmEkspor,
    kursFinal,
    pbmUsdRatePerTon,
    order.rateType,
    order.spotRatePerTon,
    order.customRatePerTon,
    order.customer,
    contract,
    order.ratePerTon,
  ]);

  // Subtotal Jasa PBM (memperhatikan satuan charge /MT vs /Lumpsum vs /Document)
  const jasaPbm = useMemo(() => {
    if (!isPbm) {
      return 0;
    }
    if (isPbmEkspor && kursFinal > 0) {
      return Math.round(tonase * kursFinal * pbmUsdRatePerTon);
    }
    const isSpot = order.rateType === "Spot";
    const unit = order.chargeUnit || contract?.chargeUnit || "/MT";
    if (unit === "/Lumpsum") {
      return (
        order.spotRateLumpsum ??
        order.customRatePerTon ??
        (!isSpot ? contract?.pbmRateLumpsum : undefined) ??
        ratePerTon ??
        0
      );
    }
    if (unit === "/Document") {
      const docQty = order.spotDocQty || 1;
      const docRate =
        order.spotRatePerDoc ??
        order.customRatePerTon ??
        (!isSpot ? contract?.pbmRatePerDoc : undefined) ??
        ratePerTon ??
        0;
      return docRate * docQty;
    }
    return Math.round(tonase * ratePerTon);
  }, [
    isPbm,
    isPbmEkspor,
    kursFinal,
    pbmUsdRatePerTon,
    tonase,
    ratePerTon,
    order.rateType,
    order.chargeUnit,
    contract?.chargeUnit,
    contract?.pbmRateLumpsum,
    contract?.pbmRatePerDoc,
    order.spotRateLumpsum,
    order.spotRatePerDoc,
    order.spotDocQty,
    order.customRatePerTon,
  ]);

  // C. Fee RKBM (Mendukung Satuan Fleksibel & Hybrid Muat/Bongkar)
  const rkbmFee = useMemo(() => {
    if (!isRkbm) {
      return 0;
    }
    if (order.rkbmFee !== undefined && !order.rkbmMuatChargeUnit && !order.rkbmBongkarChargeUnit) {
      return order.rkbmFee;
    }

    const isSpot = order.rateType === "Spot";
    const isSpotSingle = isSpot && order.rkbmType !== "Muat & Bongkar";
    const spotPerTon = order.spotRatePerTon ?? order.customRatePerTon;
    const spotPerDocRate = order.spotRatePerDoc;
    const muatDocQty =
      order.rkbmMuatDocQty ??
      (order.rkbmType !== "Bongkar" ? order.spotDocQty : undefined) ??
      1;
    const bongkarDocQty =
      order.rkbmBongkarDocQty ??
      (order.rkbmType === "Bongkar" ? order.spotDocQty : undefined) ??
      1;
    const spotLumpsumTotal = order.spotRateLumpsum
      ? order.spotRateLumpsum * (order.spotLumpsumQty || 1)
      : undefined;

    if (
      isSpotSingle &&
      order.spotRateAmount &&
      !order.rkbmMuatPerTon &&
      !order.rkbmMuatFee &&
      !order.rkbmMuatLumpsum &&
      !order.rkbmBongkarPerTon &&
      !order.rkbmBongkarFee &&
      !order.rkbmBongkarLumpsum &&
      !spotPerTon &&
      !spotPerDocRate &&
      !spotLumpsumTotal
    ) {
      return order.spotRateAmount;
    }

    // 1. Kalkulasi Bagian Muat
    let calculatedMuat: number;
    const muatUnit = order.rkbmMuatChargeUnit || order.chargeUnit || "/Document";
    if (muatUnit === "/MT") {
      const rateMuatMt =
        order.rkbmMuatPerTon ??
        (isSpotSingle ? spotPerTon : undefined) ??
        (!isSpot ? contract?.rkbmMuatPerTon : undefined) ??
        250;
      calculatedMuat = Math.round(tonase * rateMuatMt);
    } else if (muatUnit === "/Lumpsum") {
      calculatedMuat =
        order.rkbmMuatLumpsum ??
        (isSpotSingle ? spotLumpsumTotal : undefined) ??
        (!isSpot ? contract?.rkbmMuatLumpsum : undefined) ??
        15000000;
    } else {
      // /Document
      const muatDocRate =
        order.rkbmMuatFee ??
        order.rkbmMuatPerDoc ??
        (isSpotSingle ? spotPerDocRate : undefined) ??
        (!isSpot
          ? contract?.rkbmMuatPerDoc ??
            (order.polJettyType === "Public"
              ? contract?.rkbmMuatPublicFee
              : contract?.rkbmMuatPrivateFee)
          : undefined) ??
        350000;
      calculatedMuat = Math.round(muatDocRate * muatDocQty);
    }

    // 2. Kalkulasi Bagian Bongkar
    let calculatedBongkar: number;
    const bongkarUnit = order.rkbmBongkarChargeUnit || order.chargeUnit || "/Document";
    if (bongkarUnit === "/MT") {
      const rateBongkarMt =
        order.rkbmBongkarPerTon ??
        (isSpotSingle ? spotPerTon : undefined) ??
        (!isSpot ? contract?.rkbmBongkarPerTon : undefined) ??
        50;
      calculatedBongkar = Math.round(tonase * rateBongkarMt);
    } else if (bongkarUnit === "/Lumpsum") {
      calculatedBongkar =
        order.rkbmBongkarLumpsum ??
        (isSpotSingle ? spotLumpsumTotal : undefined) ??
        (!isSpot ? contract?.rkbmBongkarLumpsum : undefined) ??
        15000000;
    } else {
      // /Document
      const bongkarDocRate =
        order.rkbmBongkarFee ??
        order.rkbmBongkarPerDoc ??
        (isSpotSingle ? spotPerDocRate : undefined) ??
        (!isSpot
          ? contract?.rkbmBongkarPerDoc ?? contract?.rkbmBongkarFee
          : undefined) ??
        500000;
      calculatedBongkar = Math.round(bongkarDocRate * bongkarDocQty);
    }

    if (order.rkbmType === "Bongkar") {
      return calculatedBongkar;
    }
    if (order.rkbmType === "Muat & Bongkar") {
      return calculatedMuat + calculatedBongkar;
    }
    return calculatedMuat;
  }, [
    isRkbm,
    order.rkbmFee,
    order.rateType,
    order.rkbmType,
    order.rkbmMuatChargeUnit,
    order.rkbmBongkarChargeUnit,
    order.chargeUnit,
    order.rkbmMuatFee,
    order.rkbmMuatPerDoc,
    order.rkbmMuatDocQty,
    order.rkbmBongkarFee,
    order.rkbmBongkarPerDoc,
    order.rkbmBongkarDocQty,
    order.rkbmMuatPerTon,
    order.rkbmBongkarPerTon,
    order.rkbmMuatLumpsum,
    order.rkbmBongkarLumpsum,
    order.spotRatePerTon,
    order.customRatePerTon,
    order.spotRatePerDoc,
    order.spotDocQty,
    order.spotRateLumpsum,
    order.spotLumpsumQty,
    order.spotRateAmount,
    order.polJettyType,
    tonase,
    contract,
  ]);

  // D. Fee Kepabeanan & COO (Mendukung Kontrak per Lokasi & Satuan /MT, /Document, /Lumpsum)
  const kepabeananFee = useMemo(() => {
    if (!isCustoms) {
      return 0;
    }
    if (order.rateType === "Spot") {
      if (order.kepabeananFee) {
        return order.kepabeananFee;
      }
      if (order.spotRateAmount) {
        return order.spotRateAmount;
      }
    }
    const unit = order.chargeUnit || contract?.chargeUnit || "/Document";
    if (unit === "/MT" && contract?.kepabeananPerTon !== undefined) {
      return Math.round(tonase * contract.kepabeananPerTon);
    }
    if (unit === "/Lumpsum" && contract?.kepabeananLumpsum !== undefined) {
      return contract.kepabeananLumpsum;
    }
    const custUpper = order.customer.toUpperCase();
    return (
      contract?.kepabeananFee ??
      (custUpper.includes("AEI") || custUpper.includes("ALFA ENERGI")
        ? 12000000
        : 10000000)
    );
  }, [
    isCustoms,
    order.rateType,
    order.kepabeananFee,
    order.spotRateAmount,
    order.chargeUnit,
    tonase,
    contract,
    order.customer,
  ]);

  const cooFee = useMemo(() => {
    if (!isCustoms || !order.includeCoo) {
      return 0;
    }
    if (order.rateType === "Spot" && order.cooFee !== undefined) {
      return order.cooFee;
    }
    const unit = order.chargeUnit || contract?.chargeUnit || "/Document";
    if (unit === "/MT" && contract?.cooPerTon !== undefined) {
      return Math.round(tonase * contract.cooPerTon);
    }
    if (unit === "/Lumpsum" && contract?.cooLumpsum !== undefined) {
      return contract.cooLumpsum;
    }
    return contract?.cooFee ?? 2000000;
  }, [
    isCustoms,
    order.includeCoo,
    order.rateType,
    order.cooFee,
    order.chargeUnit,
    tonase,
    contract,
  ]);

  // Fee Fender & Mooring (Acuan Invoice GSB -> Zadin: Fender Rp 500/MT, Mooring Rp 400/MT)
  const zadinFenderContract = useMemo(() => {
    if (!isFenderMooring) {
      return undefined;
    }
    return getContractRateByCustomerAndService("PT ZADIN", order.service);
  }, [isFenderMooring, order.service]);

  const resolveFenderMooringAmount = useMemo(
    () => (rawFee: number) => {
      if (
        rawFee > 0 &&
        rawFee <= 5000 &&
        tonase > 0 &&
        (order.chargeUnit || contract?.chargeUnit) !== "/Lumpsum"
      ) {
        return Math.round(tonase * rawFee);
      }
      return rawFee;
    },
    [tonase, order.chargeUnit, contract?.chargeUnit],
  );

  const fenderFee = useMemo(() => {
    if (!isFenderMooring || order.fenderMooringType === "Mooring") {
      return 0;
    }
    return resolveFenderMooringAmount(
      order.fenderFee ??
        contract?.fenderFee ??
        zadinFenderContract?.fenderFee ??
        500,
    );
  }, [
    isFenderMooring,
    order.fenderMooringType,
    order.fenderFee,
    contract?.fenderFee,
    zadinFenderContract?.fenderFee,
    resolveFenderMooringAmount,
  ]);

  const mooringFee = useMemo(() => {
    if (!isFenderMooring || order.fenderMooringType === "Fender") {
      return 0;
    }
    return resolveFenderMooringAmount(
      order.mooringFee ??
        contract?.mooringFee ??
        zadinFenderContract?.mooringFee ??
        400,
    );
  }, [
    isFenderMooring,
    order.fenderMooringType,
    order.mooringFee,
    contract?.mooringFee,
    zadinFenderContract?.mooringFee,
    resolveFenderMooringAmount,
  ]);

  const fenderMooringFee = useMemo(() => {
    if (!isFenderMooring) {
      return 0;
    }
    if (order.fenderMooringType === "Fender") {
      return fenderFee;
    }
    if (order.fenderMooringType === "Mooring") {
      return mooringFee;
    }
    if (fenderFee > 0 || mooringFee > 0) {
      return fenderFee + mooringFee;
    }
    if (order.fenderMooringFee !== undefined) {
      return resolveFenderMooringAmount(order.fenderMooringFee);
    }
    return resolveFenderMooringAmount(
      contract?.fenderMooringFee ?? zadinFenderContract?.fenderMooringFee ?? 900,
    );
  }, [
    isFenderMooring,
    order.fenderMooringType,
    order.fenderMooringFee,
    fenderFee,
    mooringFee,
    contract?.fenderMooringFee,
    zadinFenderContract?.fenderMooringFee,
    resolveFenderMooringAmount,
  ]);

  // E. Subtotal Seluruh Jasa (DPP)
  // Subtotal Seluruh Jasa (DPP)
  const subtotalJasa = useMemo(() => {
    if (isPbm) {
      return jasaPbm;
    }
    if (isRkbm) {
      return rkbmFee;
    }
    if (isCustoms) {
      return kepabeananFee + cooFee;
    }
    if (isFenderMooring) {
      return fenderMooringFee;
    }
    return 0;
  }, [
    isPbm,
    jasaPbm,
    isRkbm,
    rkbmFee,
    isCustoms,
    kepabeananFee,
    cooFee,
    isFenderMooring,
    fenderMooringFee,
  ]);

  // F. PPN 11% (Math.floor) & PPh 23 (2%) Otomatis di Belakang Layar
  const includePph23 = order.includePph23 ?? true;
  const ppn = useMemo(() => {
    return Math.floor(subtotalJasa * 0.11);
  }, [subtotalJasa]);
  const pph23Amount = useMemo(() => {
    return includePph23 ? Math.floor(subtotalJasa * 0.02) : 0;
  }, [includePph23, subtotalJasa]);

  // G. PNBP Reimbursement Otomatis (Jetty Private di Job Sales, End Customer di Jetty Private miliknya, & BUP PTB = Gratis)
  const autoPrivateMatch = getAutoPrivateJettyMatch(
    order.endUser,
    order.pol,
    order.kegiatanLokasi,
    readMasterStore().customer || [],
  );
  const isPnbpGratis =
    order.polJettyType === "Private" ||
    autoPrivateMatch.isAutoPrivate ||
    order.customer.toUpperCase().includes("PTB");
  const isJettyCep = Boolean(
    order.pol?.toLowerCase().includes("jetty cep") ||
      order.kegiatanLokasi?.toLowerCase().includes("jetty cep") ||
      (isPbm &&
        (order.customer.toUpperCase().includes("CEP") ||
          (order.endUser || "").toUpperCase().includes("CEP"))),
  );

  const pnbpCalc = useMemo(() => {
    if (!isPbm || isPnbpGratis) {
      return {
        rateBarang: 0,
        pnbpBarang: 0,
        ratePengawasan: 0,
        pnbpPengawasan: 0,
        ratePbm: 0,
        pnbpJasaPbm: 0,
        rateAlatBerat: 0,
        totalPnbp: 0,
        portName: location,
      };
    }
    return calculatePnbp(order.activityType || "Domestik", tonase, location, {
      shipmentType: order.shipmentType,
      isJettyCep,
    });
  }, [
    isPbm,
    isPnbpGratis,
    order.activityType,
    tonase,
    location,
    order.shipmentType,
    isJettyCep,
  ]);

  const totalPnbp = pnbpCalc.totalPnbp;
  const totalJasaNetto = subtotalJasa + ppn - pph23Amount;
  const grandTotal = totalJasaNetto + totalPnbp;

  // 4. Data Administrasi Invoice & Customer Otomatis (Tanpa Form Tambahan di Finance)
  const entitySuffix: "GSB" | "ALI" =
    isPbm || isFenderMooring ? "GSB" : "ALI";
  const customerInfo = useMemo(() => {
    const q = order.customer.trim().toLowerCase();
    return (readMasterStore().customer || []).find(
      (c) =>
        c.nama.trim().toLowerCase() === q ||
        c.kode.trim().toLowerCase() === q ||
        c.namaLengkap?.trim().toLowerCase() === q,
    );
  }, [order.customer]);

  const invoiceTerms =
    order.invoiceTerms || (entitySuffix === "GSB" ? "C.O.D" : "Net 30");
  const invoiceDate =
    order.invoiceDate || new Date().toISOString().split("T")[0];
  const dueDate = useMemo(() => {
    if (order.dueDate) {
      return order.dueDate;
    }
    const target = new Date();
    target.setDate(target.getDate() + 14);
    return target.toISOString().split("T")[0];
  }, [order.dueDate]);

  const invoiceNo =
    order.invoiceNo ||
    buildDefaultInvoiceNo({
      orderId: order.id,
      invoiceDate,
      customerName: order.customer,
      contractCustomerId: customerInfo?.kode || contract?.customerId,
      entitySuffix,
    });

  // State Berkas Invoice yang Diunggah
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [invoiceDocUrl, setInvoiceDocUrl] = useState<string>(
    order.invoiceDocUrl || "",
  );
  const [invoiceDocName, setInvoiceDocName] = useState<string>(
    order.invoiceDocName || "",
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInvoiceFile(file);
      setInvoiceDocName(file.name);
      setInvoiceDocUrl(URL.createObjectURL(file)); // pratinjau sementara
    }
  };

  // State Pembayaran / Lunas Otomatis saat Upload
  const [markAsPaidNow, setMarkAsPaidNow] = useState<boolean>(
    order.status === "Lunas",
  );
  const [paymentDate, setPaymentDate] = useState<string>(
    order.paymentDate || new Date().toISOString().split("T")[0],
  );
  const [paymentNotes, setPaymentNotes] = useState<string>(
    order.paymentNotes || "Lunas saat upload dokumen invoice",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // 5. Submit Handler (Upload Invoice & Kirim / Lunas Otomatis)
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    let invoiceDoc: { name?: string; url?: string };
    try {
      invoiceDoc = await uploadOrKeep(
        invoiceFile,
        order.invoiceDocName,
        order.invoiceDocUrl,
      );
    } catch (err) {
      console.error("Gagal mengunggah berkas invoice:", err);
      setSaveError("Gagal mengunggah berkas invoice. Silakan coba lagi.");
      setIsSaving(false);
      return;
    }

    try {
      await onSave(
        {
          invoiceNo,
          invoiceDate,
          dueDate,
          invoiceTerms,
          billedTo: order.customer,
          billedToAddress: customerInfo?.alamat || undefined,
          contractNo: order.contractNo || contract?.contractNo,
          chargeUnit: order.chargeUnit || contract?.chargeUnit,
          ratePerTon,
          kursFinal: isPbmEkspor && kursFinal > 0 ? kursFinal : undefined,
          pbmUsdRatePerTon:
            isPbmEkspor && kursFinal > 0 ? pbmUsdRatePerTon : undefined,
          subtotalJasa,
          subtotalInvoice: subtotalJasa,
          ppnAmount: ppn,
          includePph23,
          pph23Amount,
          pnbpBarangAmount: pnbpCalc.pnbpBarang,
          pnbpPengawasanAmount: pnbpCalc.pnbpPengawasan,
          pnbpJasaPbmAmount: pnbpCalc.pnbpJasaPbm,
          totalPnbpReimbursement: totalPnbp,
          rkbmFee: isRkbm ? rkbmFee : undefined,
          kepabeananFee: isCustoms ? kepabeananFee : undefined,
          cooFee: isCustoms ? cooFee : undefined,
          fenderFee: isFenderMooring ? fenderFee : undefined,
          mooringFee: isFenderMooring ? mooringFee : undefined,
          fenderMooringFee: isFenderMooring ? fenderMooringFee : undefined,
          totalInvoice: grandTotal,
          invoiceDocUrl: invoiceDoc.url,
          invoiceDocName: invoiceDoc.name,
        },
        markAsPaidNow && order.status !== "Lunas"
          ? {
              markAsPaid: true,
              paymentDate,
              paymentNotes,
            }
          : undefined,
      );
    } finally {
      setIsSaving(false);
    }
  };

  return {
    order,
    tonase,
    location,
    contract,
    customerInfo,
    isPbm,
    isPbmEkspor,
    kursFinalInput,
    setKursFinalInput,
    kursFinal,
    isLoadingLiveKurs,
    handleFetchLiveKurs,
    pbmUsdRatePerTon,
    isRkbm,
    isCustoms,
    isFenderMooring,
    fenderFee,
    mooringFee,
    fenderMooringFee,
    isPnbpGratis,
    isJettyCep,
    includePph23,
    pph23Amount,
    totalJasaNetto,
    invoiceNo,
    invoiceDate,
    dueDate,
    invoiceTerms,
    invoiceFile,
    invoiceDocUrl,
    invoiceDocName,
    handleFileChange,
    markAsPaidNow,
    setMarkAsPaidNow,
    paymentDate,
    setPaymentDate,
    paymentNotes,
    setPaymentNotes,
    ratePerTon,
    jasaPbm,
    rkbmFee,
    kepabeananFee,
    cooFee,
    subtotalJasa,
    ppn,
    pnbpCalc,
    totalPnbp,
    grandTotal,
    handleSubmit,
    isSaving,
    saveError,
    onClose,
  };
};
