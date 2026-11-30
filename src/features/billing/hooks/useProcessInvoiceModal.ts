import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  type SubmitEvent,
} from "react";
import type { AxiosError } from "axios";
import type { ProcessInvoiceModalProps } from "@/types";
import type {
  CreateOrderInvoicePayload,
  InvoiceDetail,
  InvoiceNumberCheckResult,
} from "@/types/finance/financeTypes";
import { billingService } from "@/features/billing/services/billing-service";
import { toast } from "@/stores/toast-store";
import { getErrorMessage } from "@/utils/error";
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
import { buildDefaultInvoiceNo } from "@/features/billing/utils/billing-utils";
import {
  calculateCustomsInvoiceFees,
  calculateFenderMooringInvoiceFees,
  calculateRkbmInvoiceFee,
} from "@/features/billing/utils/invoice-calculation-utils";

export const useProcessInvoiceModal = ({
  order,
  onClose,
  onSave,
  onOrderUpdated,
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
    return calculateRkbmInvoiceFee(order, contract, tonase);
  }, [isRkbm, order, contract, tonase]);

  // D. Fee Kepabeanan & COO (Mendukung Kontrak per Lokasi & Satuan /MT, /Document, /Lumpsum)
  const { kepabeananFee, cooFee } = useMemo(() => {
    if (!isCustoms) {
      return { kepabeananFee: 0, cooFee: 0 };
    }
    return calculateCustomsInvoiceFees(order, contract, tonase);
  }, [isCustoms, order, contract, tonase]);

  // Fee Fender & Mooring (Acuan Invoice GSB -> Zadin: Fender Rp 500/MT, Mooring Rp 400/MT)
  const zadinFenderContract = useMemo(() => {
    if (!isFenderMooring) {
      return undefined;
    }
    return getContractRateByCustomerAndService("PT ZADIN", order.service);
  }, [isFenderMooring, order.service]);

  const { fenderFee, mooringFee, fenderMooringFee } = useMemo(() => {
    if (!isFenderMooring) {
      return { fenderFee: 0, mooringFee: 0, fenderMooringFee: 0 };
    }
    return calculateFenderMooringInvoiceFees({
      order,
      contract,
      zadinContract: zadinFenderContract,
      tonase,
    });
  }, [isFenderMooring, order, contract, zadinFenderContract, tonase]);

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

  // F. PPN 11% (Math.floor - preview sesuai server) & PPh 23 (2%)
  const [includePph23, setIncludePph23] = useState<boolean>(
    order.includePph23 ?? true,
  );
  const [customSubtotalInput, setCustomSubtotalInput] = useState<string>("");

  const effectiveSubtotalJasa = useMemo(() => {
    const trimmed = customSubtotalInput.trim();
    if (trimmed !== "") {
      const parsed = Number(trimmed.replace(/[^\d.-]/g, ""));
      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    }
    return subtotalJasa;
  }, [customSubtotalInput, subtotalJasa]);

  const ppn = useMemo(() => {
    return Math.floor(effectiveSubtotalJasa * 0.11);
  }, [effectiveSubtotalJasa]);
  const pph23Amount = useMemo(() => {
    return includePph23 ? Math.floor(effectiveSubtotalJasa * 0.02) : 0;
  }, [includePph23, effectiveSubtotalJasa]);

  // G. PNBP Reimbursement Otomatis (Jetty Private di Job Sales, End Customer di Jetty Private miliknya, & BUP PTB = Gratis)
  const autoPrivateMatch = getAutoPrivateJettyMatch(
    order.endUser,
    order.pol,
    order.kegiatanLokasi,
    readMasterStore().customer || [],
    order.pod,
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

  const [includePnbp, setIncludePnbp] = useState<boolean>(
    () => !(order.invoices && order.invoices.some((i) => i.status !== "Batal")),
  );
  const totalPnbp = includePnbp ? pnbpCalc.totalPnbp : 0;
  const totalJasaNetto = effectiveSubtotalJasa + ppn - pph23Amount;
  const grandTotal = totalJasaNetto + totalPnbp;

  // 4. Data Administrasi Invoice & Multi-Pihak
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

  const defaultInvoiceDate =
    order.invoiceDate || new Date().toISOString().split("T")[0];
  const defaultDueDate = useMemo(() => {
    if (order.dueDate) {
      return order.dueDate;
    }
    const target = new Date();
    target.setDate(target.getDate() + 14);
    return target.toISOString().split("T")[0];
  }, [order.dueDate]);

  const suggestedInvoiceNo = useMemo(() => {
    const base = buildDefaultInvoiceNo({
      orderId: order.id,
      invoiceDate: defaultInvoiceDate,
      customerName: order.customer,
      contractCustomerId: customerInfo?.kode || contract?.customerId,
      entitySuffix,
    });
    const activeCount = (order.invoices || []).filter(
      (i) => i.status !== "Batal",
    ).length;
    return activeCount > 0 ? `${base}-${activeCount + 1}` : base;
  }, [
    order.id,
    order.customer,
    order.invoices,
    defaultInvoiceDate,
    customerInfo?.kode,
    contract?.customerId,
    entitySuffix,
  ]);

  const [billTo, setBillTo] = useState<string>(order.customer);
  const [invoiceNo, setInvoiceNo] = useState<string>(suggestedInvoiceNo);
  const [invoiceDate, setInvoiceDate] = useState<string>(defaultInvoiceDate);
  const [dueDate, setDueDate] = useState<string>(defaultDueDate);
  const [invoiceNoError, setInvoiceNoError] = useState<string | null>(null);
  const [invoiceNoCheck, setInvoiceNoCheck] = useState<
    (InvoiceNumberCheckResult & { checking?: boolean }) | null
  >(null);

  // Daftar Invoice Multi-Pihak milik order ini
  const [orderInvoices, setOrderInvoices] = useState<InvoiceDetail[]>([]);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState<boolean>(true);
  const [invoiceActionId, setInvoiceActionId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void billingService
      .getOrderInvoices(order.id)
      .then((list) => {
        if (active) {
          setOrderInvoices(list);
        }
      })
      .catch(() => {
        // Fallback: jika endpoint belum tersedia atau order baru, kosongkan saja
      })
      .finally(() => {
        if (active) {
          setIsLoadingInvoices(false);
        }
      });
    return () => {
      active = false;
    };
  }, [order.id]);

  // Validasi nomor invoice manual secara live saat mengetik (GET /billing/invoices/check-number)
  useEffect(() => {
    const trimmed = invoiceNo.trim();
    if (!trimmed) {
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      setInvoiceNoCheck((prev) => ({
        available: prev?.available ?? true,
        message: "Memeriksa nomor invoice...",
        checking: true,
      }));
      void billingService
        .checkInvoiceNumber(trimmed)
        .then((res) => {
          if (!active) {
            return;
          }
          setInvoiceNoCheck({ ...res, checking: false });
          if (!res.available) {
            setInvoiceNoError(res.message);
          } else {
            setInvoiceNoError(null);
          }
        })
        .catch(() => {
          if (active) {
            setInvoiceNoCheck(null);
          }
        });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [invoiceNo]);

  // State Berkas Invoice yang Diunggah
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [invoiceDocUrl, setInvoiceDocUrl] = useState<string>(
    order.invoiceDocUrl || "",
  );
  const [invoiceDocName, setInvoiceDocName] = useState<string>(
    order.invoiceDocName || "",
  );

  const handleInvoiceFileChange = (file: File | null) => {
    setInvoiceFile(file);
    if (file) {
      setInvoiceDocName(file.name);
      return;
    }
    setInvoiceDocName(order.invoiceDocName || "");
    setInvoiceDocUrl(order.invoiceDocUrl || "");
  };

  // State Pembayaran / Lunas Otomatis saat Upload
  const [markAsPaidNow, setMarkAsPaidNow] = useState<boolean>(false);
  const [paymentDate, setPaymentDate] = useState<string>(
    order.paymentDate || new Date().toISOString().split("T")[0],
  );
  const [paymentNotes, setPaymentNotes] = useState<string>(
    order.paymentNotes || "Lunas saat upload dokumen invoice",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Per-invoice actions (Diterima, Lunas, Batal)
  const handleInvoiceReceived = async (invoiceId: string) => {
    setInvoiceActionId(invoiceId);
    try {
      const updated = await billingService.markInvoiceAsReceived(
        invoiceId,
        new Date().toISOString().split("T")[0],
      );
      setOrderInvoices((prev) =>
        prev.map((inv) => (inv.id === invoiceId ? updated : inv)),
      );
      toast.success(`Invoice ${updated.invoiceNo} ditandai Diterima.`);
      await onOrderUpdated?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menandai invoice diterima."));
    } finally {
      setInvoiceActionId(null);
    }
  };

  const handleInvoicePaid = async (
    invoiceId: string,
    paidDate: string,
    notes?: string,
  ) => {
    setInvoiceActionId(invoiceId);
    try {
      const updated = await billingService.confirmInvoicePayment(invoiceId, {
        paymentDate: paidDate,
        paymentNotes: notes,
      });
      setOrderInvoices((prev) =>
        prev.map((inv) => (inv.id === invoiceId ? updated : inv)),
      );
      toast.success(`Invoice ${updated.invoiceNo} ditandai Lunas.`);
      await onOrderUpdated?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal mencatat pelunasan invoice."));
    } finally {
      setInvoiceActionId(null);
    }
  };

  const handleCancelInvoice = async (invoiceId: string, reason: string) => {
    if (!reason.trim()) {
      toast.error("Alasan pembatalan wajib diisi.");
      return;
    }
    setInvoiceActionId(invoiceId);
    try {
      const updated = await billingService.cancelInvoice(
        invoiceId,
        reason.trim(),
      );
      setOrderInvoices((prev) =>
        prev.map((inv) => (inv.id === invoiceId ? updated : inv)),
      );
      toast.success(
        `Invoice ${updated.invoiceNo} dibatalkan. Nomornya kini bisa digunakan kembali.`,
      );
      await onOrderUpdated?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal membatalkan invoice."));
    } finally {
      setInvoiceActionId(null);
    }
  };

  // 5. Submit Handler (Terbitkan Invoice Multi-Pihak via POST /billing/orders/:id/invoices)
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) {
      return;
    }

    const trimmedNo = invoiceNo.trim();
    if (!trimmedNo) {
      setInvoiceNoError("Nomor invoice wajib diisi.");
      return;
    }
    if (invoiceNoCheck && !invoiceNoCheck.checking && !invoiceNoCheck.available) {
      setInvoiceNoError(invoiceNoCheck.message);
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    setInvoiceNoError(null);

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

    const billToName = billTo.trim() || order.customer;
    const createPayload: CreateOrderInvoicePayload = {
      invoiceNo: trimmedNo,
      invoiceDate,
      dueDate,
      billTo: billToName,
      billedToAddress: customerInfo?.alamat || undefined,
      invoiceTerms,
      itemDescription: `${order.service} (${tonase.toLocaleString("id-ID")} MT)`,
      subtotal: effectiveSubtotalJasa,
      includePph23,
      pnbpAmount: totalPnbp,
      contractNo: order.contractNo || contract?.contractNo,
      chargeUnit: order.chargeUnit || contract?.chargeUnit,
      ratePerTon,
      kursFinal: isPbmEkspor && kursFinal > 0 ? kursFinal : undefined,
      pbmUsdRatePerTon:
        isPbmEkspor && kursFinal > 0 ? pbmUsdRatePerTon : undefined,
      pnbpBarangAmount: includePnbp ? pnbpCalc.pnbpBarang : 0,
      pnbpPengawasanAmount: includePnbp ? pnbpCalc.pnbpPengawasan : 0,
      pnbpJasaPbmAmount: includePnbp ? pnbpCalc.pnbpJasaPbm : 0,
      totalPnbpReimbursement: totalPnbp,
      rkbmFee: isRkbm ? rkbmFee : undefined,
      kepabeananFee: isCustoms ? kepabeananFee : undefined,
      cooFee: isCustoms ? cooFee : undefined,
      fenderFee: isFenderMooring ? fenderFee : undefined,
      mooringFee: isFenderMooring ? mooringFee : undefined,
      fenderMooringFee: isFenderMooring ? fenderMooringFee : undefined,
      invoiceDocUrl: invoiceDoc.url,
      invoiceDocName: invoiceDoc.name,
    };

    try {
      let created = await billingService.createOrderInvoice(
        order.id,
        createPayload,
      );
      if (markAsPaidNow) {
        created = await billingService.confirmInvoicePayment(created.id, {
          paymentDate:
            paymentDate || new Date().toISOString().split("T")[0],
          paymentNotes,
        });
      }
      setOrderInvoices((prev) => [...prev, created]);
      toast.success(
        markAsPaidNow
          ? `Invoice ${created.invoiceNo} (${created.billTo}) terbit & tercatat Lunas.`
          : `Invoice ${created.invoiceNo} (${created.billTo}) berhasil diterbitkan.`,
      );
      await onOrderUpdated?.();
      if (onSave && !onOrderUpdated) {
        await onSave(
          {
            invoiceNo: created.invoiceNo,
            invoiceDate: created.invoiceDate || invoiceDate,
            dueDate: created.dueDate || dueDate,
            invoiceTerms,
            billedTo: created.billTo,
            ratePerTon,
            subtotalJasa: created.subtotal,
            subtotalInvoice: created.subtotal,
            ppnAmount: created.ppnAmount,
            includePph23: created.includePph23,
            pph23Amount: created.pph23Amount,
            totalPnbpReimbursement: created.pnbpAmount,
            totalInvoice: created.grandTotal,
            invoiceDocUrl: invoiceDoc.url,
            invoiceDocName: invoiceDoc.name,
          },
          markAsPaidNow
            ? { markAsPaid: true, paymentDate, paymentNotes }
            : undefined,
        );
      }
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{
        message?: string;
        errors?: Array<{ field?: string; message?: string }>;
      }>;
      const errData = axiosErr?.response?.data;
      const fieldErr = errData?.errors?.[0];
      if (fieldErr?.field === "invoiceNo") {
        const msg = fieldErr.message || errData?.message || "Nomor invoice sudah terpakai.";
        setInvoiceNoError(msg);
        setSaveError(msg);
      } else {
        setSaveError(
          getErrorMessage(err, "Gagal menerbitkan invoice. Silakan coba lagi."),
        );
      }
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
    setIncludePph23,
    includePnbp,
    setIncludePnbp,
    customSubtotalInput,
    setCustomSubtotalInput,
    pph23Amount,
    totalJasaNetto,
    billTo,
    setBillTo,
    invoiceNo,
    setInvoiceNo,
    invoiceNoError,
    invoiceNoCheck: invoiceNo.trim() ? invoiceNoCheck : null,
    invoiceDate,
    setInvoiceDate,
    dueDate,
    setDueDate,
    invoiceTerms,
    orderInvoices,
    isLoadingInvoices,
    invoiceActionId,
    handleInvoiceReceived,
    handleInvoicePaid,
    handleCancelInvoice,
    invoiceFile,
    invoiceDocUrl,
    invoiceDocName,
    handleInvoiceFileChange,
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
    subtotalJasa: effectiveSubtotalJasa,
    autoSubtotalJasa: subtotalJasa,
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
