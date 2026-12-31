import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  useForm,
  useWatch,
  type FieldErrors,
  type Resolver,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { AxiosError } from "axios";
import type { ProcessInvoiceModalProps } from "@/types";
import type {
  CreateOrderInvoicePayload,
  PnbpQuoteResponse,
} from "@/types/finance/financeTypes";
import {
  invoiceSchema,
  type InvoiceFormData,
  type InvoiceValidationContext,
} from "@/features/billing/schema/invoice-schema";
import {
  useOrderInvoicesQuery,
  useOrderPnbpQuery,
  useCheckInvoiceNumberQuery,
  useCreateOrderInvoiceMutation,
  useMarkInvoiceReceivedMutation,
  useConfirmInvoicePaymentMutation,
  useCancelInvoiceMutation,
  useCreateCombinedInvoiceMutation,
} from "@/features/billing/hooks/useBillingQueries";
import { useCombinedInvoice } from "@/features/billing/hooks/useCombinedInvoice";
import { toast } from "@/types/stores/toast-store";
import { getErrorMessage } from "@/utils/error";
import {
  getContractRateByCustomerAndService,
  resolvePbmTieredRate,
  resolvePnbpTargetPort,
} from "@/data/pricing-data";
import {
  isPbmService,
  isRkbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import { readMasterStore } from "@/data/master-storage";
import { addDaysToDate } from "@/utils/date";
import { DEFAULT_INVOICE_DUE_DAYS } from "@/features/billing/constants/billing-constants";
import { uploadOrKeep } from "@/lib/file-storage";
import { fetchLiveUsdToIdr } from "@/lib/exchange-rate";
import { buildDefaultInvoiceNo } from "@/features/billing/utils/invoice-number-utils";
import { calculateRkbmInvoiceFee } from "@/features/billing/utils/rkbm-fee-utils";
import {
  buildCustomsInvoiceLineItems,
  calculateCustomsInvoiceFees,
} from "@/features/billing/utils/customs-fee-utils";
import { calculateFenderMooringInvoiceFees } from "@/features/billing/utils/fender-mooring-fee-utils";

export const useProcessInvoiceModal = ({
  order,
  onClose,
  onSave,
  onOrderUpdated,
}: ProcessInvoiceModalProps) => {
  // 1. Tonase Acuan (DSR Final atau Estimasi)
  const tonase = order.finalDsr || order.estimatedTonnage || 0;

  // 2. Deteksi Tarif Kontrak & Lokasi PNBP Customer Presisi (utamakan POD, fallback POL / Lokasi Kegiatan)
  const location = useMemo(
    () =>
      resolvePnbpTargetPort({
        pod: order.pod,
        pol: order.pol,
        kegiatanLokasi: order.kegiatanLokasi,
      }) || "-",
    [order.pod, order.pol, order.kegiatanLokasi],
  );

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
      order.endUser,
    );
  }, [
    isFenderMooring,
    order.customer,
    order.service,
    order.kegiatanLokasi,
    order.pol,
    order.endUser,
  ]);

  const resolvedPbmTier = useMemo(() => {
    if (!isPbm || order.rateType === "Spot") {
      return null;
    }
    return resolvePbmTieredRate({
      contract,
      activityType: order.activityType,
      tonnage: tonase,
    });
  }, [isPbm, order.rateType, contract, order.activityType, tonase]);

  const isPbmEkspor = resolvedPbmTier
    ? resolvedPbmTier.currency === "USD"
    : isPbm && order.activityType === "Ekspor";
  const isUsdContract = resolvedPbmTier
    ? resolvedPbmTier.currency === "USD"
    : contract?.currency === "USD";

  // State Kurs Final & Skema USD (mendukung kontrak USD, Ekspor/Impor bertingkat, maupun Ekspor USD/MT x Kurs Final)
  const defaultUsdRate =
    (resolvedPbmTier?.currency === "USD" ? resolvedPbmTier.rate : undefined) ??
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
    if (!isPbmEkspor) {
      return 0;
    }
    const parsed = Number(kursFinalInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [isPbmEkspor, kursFinalInput]);
  const pbmUsdRatePerTon =
    resolvedPbmTier?.currency === "USD"
      ? resolvedPbmTier.rate
      : (order.pbmUsdRatePerTon ?? (defaultUsdRate || 0.75));

  // 3. Kalkulasi Otomatis di Belakang Layar (Tanpa Input Manual)
  // A. Tarif Satuan PBM (mendukung bertingkat Geared Intl/Domestik, Ekspor USD x Kurs Final & Lokal IDR/MT)
  const ratePerTon = useMemo(() => {
    if (!isPbm) {
      return 0;
    }
    if (order.rateType === "Spot") {
      if (order.spotRatePerTon) {
        return order.spotRatePerTon;
      }
      if (order.customRatePerTon) {
        return order.customRatePerTon;
      }
    }
    if (isPbmEkspor && kursFinal > 0) {
      return Math.round(kursFinal * pbmUsdRatePerTon);
    }
    if (resolvedPbmTier && resolvedPbmTier.currency === "IDR") {
      return resolvedPbmTier.rate;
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
    resolvedPbmTier,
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

  // D. Fee Kepabeanan & COO (Mendukung Kontrak per Lokasi & Satuan /MT, /Document × Qty Dokumen, /Lumpsum)
  const customsCalc = useMemo(() => {
    if (!isCustoms) {
      return {
        kepabeananFee: 0,
        cooFee: 0,
        docQty: 1,
        unit: "/Document",
        cooUnit: "/Document",
        kepabeananUnitPrice: 0,
        cooUnitPrice: 0,
        isMissingContractRate: false,
      };
    }
    return calculateCustomsInvoiceFees(order, contract, tonase);
  }, [isCustoms, order, contract, tonase]);
  const { kepabeananFee, cooFee } = customsCalc;

  // Fee Fender & Mooring (Acuan Invoice GSB -> Zadin: Fender Rp 500/MT, Mooring Rp 400/MT)
  const zadinFenderContract = useMemo(() => {
    if (!isFenderMooring) {
      return undefined;
    }
    return getContractRateByCustomerAndService(
      "PT ZADIN",
      order.service,
      undefined,
      order.endUser,
    );
  }, [isFenderMooring, order.service, order.endUser]);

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

  // F. Form React Hook Form + Yup untuk Data Invoice & PPN
  const defaultInvoiceDate =
    order.invoiceDate || new Date().toISOString().split("T")[0];
  // Jatuh tempo bawaan: 30 hari dari tanggal terbit invoice
  const defaultDueDate =
    order.dueDate ||
    addDaysToDate(defaultInvoiceDate, DEFAULT_INVOICE_DUE_DAYS);

  const validationContextRef = useRef<InvoiceValidationContext>({
    hasExistingDoc: Boolean(order.invoiceDocUrl),
    invoiceNoCheck: null,
  });

  const baseResolver = useMemo(
    () => yupResolver(invoiceSchema) as Resolver<InvoiceFormData>,
    [],
  );

  const {
    register,
    control,
    handleSubmit: rhfHandleSubmit,
    setValue,
    setError,
    setFocus,
    getFieldState,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: (values, _ctx, options) =>
      baseResolver(values, validationContextRef.current, options),
    defaultValues: {
      invoiceNo: "",
      billTo: order.customer,
      invoiceDate: defaultInvoiceDate,
      dueDate: defaultDueDate,
      invoiceFile: null,
      markAsPaidNow: false,
      paymentDate: order.paymentDate || new Date().toISOString().split("T")[0],
      paymentNotes: order.paymentNotes || "Lunas saat upload dokumen invoice",
    },
  });

  // Ganti tanggal terbit -> jatuh tempo ikut (terbit + 30 hari), selama belum diubah manual
  const registerInvoiceDate = () =>
    register("invoiceDate", {
      onChange: (event: { target: { value: string } }) => {
        const nextDue = addDaysToDate(
          event.target.value,
          DEFAULT_INVOICE_DUE_DAYS,
        );
        if (nextDue && !getFieldState("dueDate").isDirty) {
          setValue("dueDate", nextDue, { shouldValidate: true });
        }
      },
    });

  const invoiceNo = useWatch({ control, name: "invoiceNo" }) || "";
  const billTo = useWatch({ control, name: "billTo" }) || "";
  const invoiceDate = useWatch({ control, name: "invoiceDate" }) || "";
  const dueDate = useWatch({ control, name: "dueDate" }) || "";
  const invoiceFile =
    (useWatch({ control, name: "invoiceFile" }) as File | null | undefined) ??
    null;
  const markAsPaidNow = Boolean(useWatch({ control, name: "markAsPaidNow" }));
  const paymentDate = useWatch({ control, name: "paymentDate" }) || "";
  const paymentNotes = useWatch({ control, name: "paymentNotes" }) || "";

  const ppn = useMemo(() => {
    return Math.floor(subtotalJasa * 0.11);
  }, [subtotalJasa]);

  // Daftar invoice order (termasuk yang Batal) & rincian PNBP resmi dari server
  const { data: orderInvoices = [], isLoading: isLoadingInvoices } =
    useOrderInvoicesQuery(order.id);
  // Satu order hanya satu invoice aktif (server menolak yang kedua dengan 409)
  const activeInvoice =
    orderInvoices.find((inv) => inv.status !== "Batal") ?? null;
  const orderPnbpQuery = useOrderPnbpQuery(order.id, isPbm || isRkbm);
  const createInvoiceMutation = useCreateOrderInvoiceMutation(order.id);
  const markReceivedMutation = useMarkInvoiceReceivedMutation(order.id);
  const confirmPaymentMutation = useConfirmInvoicePaymentMutation(order.id);
  const cancelInvoiceMutation = useCancelInvoiceMutation(order.id);
  // Invoice gabungan RKBM (17 Des 2026): beberapa order kapal sama dalam satu invoice
  const combined = useCombinedInvoice(order, {
    isRkbm,
    hasActiveInvoice: Boolean(activeInvoice),
  });
  const createCombinedMutation = useCreateCombinedInvoiceMutation();

  const existingPnbpInvoice = useMemo(
    () =>
      orderInvoices.find(
        (inv) => inv.status !== "Batal" && (inv.pnbpAmount || 0) > 0,
      ),
    [orderInvoices],
  );
  const hasBilledPnbp = Boolean(existingPnbpInvoice);
  const [includePnbpChoice, setIncludePnbpChoice] = useState<boolean | null>(
    null,
  );
  const includePnbp = hasBilledPnbp ? false : (includePnbpChoice ?? true);
  const setIncludePnbp = (checked: boolean) => {
    if (!hasBilledPnbp) {
      setIncludePnbpChoice(checked);
    }
  };

  const pnbpQuote: PnbpQuoteResponse = useMemo(
    () =>
      orderPnbpQuery.data ?? {
        applicable: isPbm || isRkbm,
        free: false,
        hasMasterRate: true,
        portName: location,
        lines: [],
        total: 0,
      },
    [orderPnbpQuery.data, isPbm, isRkbm, location],
  );

  const totalPnbp =
    includePnbp && pnbpQuote.applicable && !pnbpQuote.free
      ? pnbpQuote.total
      : 0;
  const totalJasaNetto = subtotalJasa + ppn;
  const grandTotal = totalJasaNetto + totalPnbp;

  // 4. Data Administrasi Invoice & Multi-Pihak
  const entitySuffix: "GSB" | "ALI" = isPbm || isFenderMooring ? "GSB" : "ALI";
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

  const [debouncedInvoiceNo, setDebouncedInvoiceNo] = useState<string>("");
  const [invoiceActionId, setInvoiceActionId] = useState<string | null>(null);

  // Debounce input nomor invoice lalu validasi via TanStack Query (GET /billing/invoices/check-number)
  useEffect(() => {
    const trimmed = invoiceNo.trim();
    const timer = window.setTimeout(() => {
      setDebouncedInvoiceNo(trimmed);
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [invoiceNo]);

  const checkNoQuery = useCheckInvoiceNumberQuery(debouncedInvoiceNo);

  const invoiceNoCheck = useMemo(() => {
    const trimmed = invoiceNo.trim();
    if (!trimmed) {
      return null;
    }
    if (trimmed !== debouncedInvoiceNo || checkNoQuery.isFetching) {
      return {
        available: true,
        message: "Memeriksa nomor invoice...",
        checking: true,
      };
    }
    if (!checkNoQuery.data) {
      return null;
    }
    return { ...checkNoQuery.data, checking: false };
  }, [
    invoiceNo,
    debouncedInvoiceNo,
    checkNoQuery.isFetching,
    checkNoQuery.data,
  ]);

  useEffect(() => {
    validationContextRef.current = {
      hasExistingDoc: Boolean(order.invoiceDocUrl),
      invoiceNoCheck,
    };
  }, [order.invoiceDocUrl, invoiceNoCheck]);

  const invoiceNoError =
    errors.invoiceNo?.message ??
    (invoiceNoCheck && !invoiceNoCheck.checking && !invoiceNoCheck.available
      ? invoiceNoCheck.message
      : null);

  // State Berkas Invoice yang Diunggah
  const [invoiceDocName, setInvoiceDocName] = useState<string>(
    order.invoiceDocName || "",
  );
  const [invoiceDocUrl, setInvoiceDocUrl] = useState<string>(
    order.invoiceDocUrl || "",
  );

  const handleInvoiceFileChange = (file: File | null) => {
    setValue("invoiceFile", file, {
      shouldValidate: Boolean(file),
      shouldDirty: true,
    });
    if (file) {
      setInvoiceDocName(file.name);
      return;
    }
    setInvoiceDocName(order.invoiceDocName || "");
    setInvoiceDocUrl(order.invoiceDocUrl || "");
  };

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Per-invoice actions (Diterima, Lunas, Batal)
  const handleInvoiceReceived = async (invoiceId: string) => {
    setInvoiceActionId(invoiceId);
    try {
      const updated = await markReceivedMutation.mutateAsync({
        invoiceId,
        receivedDate: new Date().toISOString().split("T")[0],
      });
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
      const updated = await confirmPaymentMutation.mutateAsync({
        invoiceId,
        paymentDate: paidDate,
        paymentNotes: notes,
      });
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
      const updated = await cancelInvoiceMutation.mutateAsync({
        invoiceId,
        reason: reason.trim(),
      });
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

  const scrollAndFocusField = useCallback(
    (fieldName: keyof InvoiceFormData) => {
      const container = document.getElementById(`invoice-field-${fieldName}`);
      container?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        if (fieldName === "invoiceFile") {
          container?.focus({ preventScroll: true });
        } else {
          setFocus(fieldName);
        }
      }, 60);
    },
    [setFocus],
  );

  const handleInvalidSubmit = useCallback(
    (formErrors: FieldErrors<InvoiceFormData>) => {
      const orderedFields: Array<{
        name: keyof InvoiceFormData;
        label: string;
      }> = [
        { name: "invoiceNo", label: "Nomor Invoice" },
        { name: "billTo", label: "Bill To" },
        { name: "invoiceDate", label: "Tanggal Terbit" },
        { name: "dueDate", label: "Tanggal Jatuh Tempo" },
        { name: "invoiceFile", label: "Dokumen Invoice" },
        { name: "paymentDate", label: "Tanggal Dibayar" },
      ];

      const missingLabels = orderedFields
        .filter((f) => Boolean(formErrors[f.name]))
        .map((f) => f.label);

      toast.error(
        missingLabels.length > 0
          ? `Lengkapi dulu: ${missingLabels.join(", ")}`
          : "Masih ada data invoice yang belum valid.",
      );

      const firstInvalid = orderedFields.find((f) =>
        Boolean(formErrors[f.name]),
      );
      if (firstInvalid) {
        scrollAndFocusField(firstInvalid.name);
      }
    },
    [scrollAndFocusField],
  );

  // 5. Submit Handler (Terbitkan invoice via POST /billing/orders/:id/invoices; satu invoice aktif per order)
  const handleValidSubmit = async (data: InvoiceFormData) => {
    if (isSaving) {
      return;
    }

    const trimmedNo = data.invoiceNo.trim();
    if (
      invoiceNoCheck &&
      !invoiceNoCheck.checking &&
      !invoiceNoCheck.available
    ) {
      const msg = invoiceNoCheck.message || "Nomor invoice sudah digunakan.";
      setError("invoiceNo", { type: "validate", message: msg });
      toast.error("Lengkapi dulu: Nomor Invoice");
      scrollAndFocusField("invoiceNo");
      return;
    }

    if (combined.isCombined && combined.selectedRows.length < 2) {
      const msg = "Pilih minimal 2 order untuk invoice gabungan.";
      setSaveError(msg);
      toast.error(msg);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    let invoiceDoc: { name?: string; url?: string };
    try {
      invoiceDoc = await uploadOrKeep(
        data.invoiceFile ?? null,
        order.invoiceDocName,
        order.invoiceDocUrl,
      );
    } catch (err) {
      console.error("Gagal mengunggah berkas invoice:", err);
      const errMsg = "Gagal mengunggah berkas invoice. Silakan coba lagi.";
      setSaveError(errMsg);
      toast.error(errMsg);
      setIsSaving(false);
      return;
    }

    const billToName = data.billTo.trim() || order.customer;
    const submitInvoiceDate = data.invoiceDate;
    const submitDueDate = data.dueDate || "";
    const submitMarkAsPaid = Boolean(data.markAsPaidNow);
    const submitPaymentDate =
      data.paymentDate || new Date().toISOString().split("T")[0];
    const submitPaymentNotes = data.paymentNotes || "";
    const customsLineItems = isCustoms
      ? buildCustomsInvoiceLineItems(
          customsCalc,
          Boolean(order.includeCoo),
          tonase,
        )
      : [];
    const createPayload: CreateOrderInvoicePayload = {
      invoiceNo: trimmedNo,
      invoiceDate: submitInvoiceDate,
      dueDate: submitDueDate,
      billTo: billToName,
      billedToAddress: customerInfo?.alamat || undefined,
      invoiceTerms,
      ...(customsLineItems.length > 0 ? { items: customsLineItems } : {}),
      itemDescription: `${order.service} (${tonase.toLocaleString("id-ID")} MT)`,
      subtotal: subtotalJasa,
      includePnbp,
      contractNo: order.contractNo || contract?.contractNo,
      chargeUnit: order.chargeUnit || contract?.chargeUnit,
      ratePerTon,
      kursFinal: isPbmEkspor && kursFinal > 0 ? kursFinal : undefined,
      pbmUsdRatePerTon:
        isPbmEkspor && kursFinal > 0 ? pbmUsdRatePerTon : undefined,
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
      let created = combined.isCombined
        ? await createCombinedMutation.mutateAsync({
            orderNos: combined.selectedOrderNos,
            invoiceNo: trimmedNo,
            invoiceDate: submitInvoiceDate,
            dueDate: submitDueDate,
            billTo: billToName,
            billedToAddress: customerInfo?.alamat || undefined,
            invoiceTerms,
            includePnbp: combined.includePnbp,
            invoiceDocUrl: invoiceDoc.url,
            invoiceDocName: invoiceDoc.name,
          })
        : await createInvoiceMutation.mutateAsync(createPayload);
      const combinedLabel = combined.isCombined
        ? ` untuk ${combined.selectedRows.length} order`
        : "";
      if (submitMarkAsPaid) {
        created = await confirmPaymentMutation.mutateAsync({
          invoiceId: created.id,
          paymentDate: submitPaymentDate,
          paymentNotes: submitPaymentNotes,
        });
      }
      toast.success(
        submitMarkAsPaid
          ? `Invoice ${created.invoiceNo} (${created.billTo})${combinedLabel} terbit & tercatat Lunas.`
          : `Invoice ${created.invoiceNo} (${created.billTo})${combinedLabel} berhasil diterbitkan.`,
      );
      await onOrderUpdated?.();
      if (onSave && !onOrderUpdated) {
        await onSave(
          {
            invoiceNo: created.invoiceNo,
            invoiceDate: created.invoiceDate || submitInvoiceDate,
            dueDate: created.dueDate || submitDueDate,
            invoiceTerms,
            billedTo: created.billTo,
            ratePerTon,
            subtotalJasa: created.subtotal,
            subtotalInvoice: created.subtotal,
            ppnAmount: created.ppnAmount,
            totalPnbpReimbursement: created.pnbpAmount,
            totalInvoice: created.grandTotal,
            invoiceDocUrl: invoiceDoc.url,
            invoiceDocName: invoiceDoc.name,
          },
          submitMarkAsPaid
            ? {
                markAsPaid: true,
                paymentDate: submitPaymentDate,
                paymentNotes: submitPaymentNotes,
              }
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
        const msg =
          fieldErr.message ||
          errData?.message ||
          "Nomor invoice sudah terpakai.";
        setError("invoiceNo", { type: "server", message: msg });
        setSaveError(msg);
        toast.error(msg);
        scrollAndFocusField("invoiceNo");
      } else {
        const msg = getErrorMessage(
          err,
          "Gagal menerbitkan invoice. Silakan coba lagi.",
        );
        setSaveError(msg);
        toast.error(msg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = rhfHandleSubmit(handleValidSubmit, handleInvalidSubmit);

  return {
    register,
    control,
    errors,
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
    includePnbp,
    setIncludePnbp,
    existingPnbpInvoiceNo: existingPnbpInvoice?.invoiceNo,
    totalJasaNetto,
    billTo,
    suggestedInvoiceNo,
    invoiceNo,
    invoiceNoError,
    invoiceNoCheck,
    invoiceDate,
    registerInvoiceDate,
    dueDate,
    invoiceTerms,
    orderInvoices,
    activeInvoice,
    isLoadingInvoices,
    invoiceActionId,
    handleInvoiceReceived,
    handleInvoicePaid,
    handleCancelInvoice,
    invoiceFile,
    invoiceFileError: errors.invoiceFile?.message ?? null,
    invoiceDocUrl,
    invoiceDocName,
    handleInvoiceFileChange,
    markAsPaidNow,
    paymentDate,
    paymentNotes,
    ratePerTon,
    jasaPbm,
    rkbmFee,
    kepabeananFee,
    cooFee,
    customsDocQty: customsCalc.docQty,
    customsUnit: customsCalc.unit,
    customsCooUnit: customsCalc.cooUnit,
    isCustomsContractMissing: customsCalc.isMissingContractRate,
    subtotalJasa,
    ppn,
    pnbpQuote,
    pnbpLoading: orderPnbpQuery.isLoading,
    pnbpError: orderPnbpQuery.isError,
    totalPnbp,
    grandTotal,
    combined,
    handleSubmit,
    isSaving,
    saveError,
    onClose,
  };
};

/** Semua state & handler modal invoice, diteruskan ke bagian-bagian form */
export type ProcessInvoiceState = ReturnType<typeof useProcessInvoiceModal>;
