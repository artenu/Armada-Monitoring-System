import { useState, useEffect, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Users,
  Anchor,
  Boxes,
  MapPin,
  Navigation,
  Building2,
  DollarSign,
  Ship,
  Landmark,
} from "lucide-react";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import {
  getContractRatesFromStorage,
  getPnbpPortRatesFromStorage,
} from "@/data/pricing-data";
import type {
  MasterItem,
  MasterResourceKey,
  TabKey,
  TabItem,
  MasterFormData,
  ContractRateFormData,
  NpwpPreviewData,
  PnbpPortRate,
  PnbpPortRateFormData,
} from "@/types/master/master-data";
import { MASTER_CONFIGS } from "@/data/master-configs";
import { readMasterStore, type MasterStore } from "@/data/master-storage";
import { masterService } from "@/features/master/services/master-service";
import { uploadOrKeep } from "@/lib/file-storage";
import { nextSequentialId } from "@/utils/id";
import { toast } from "@/stores/toast-store";
import { confirmDialog } from "@/stores/confirm-store";

const reportError = (fallback: string) => (err: unknown) => {
  console.error(fallback, err);
  toast.error(err instanceof Error && err.message ? err.message : fallback);
};

export const TAB_ITEMS: TabItem[] = [
  { key: "customer", label: "Customer", icon: Users },
  { key: "tarif", label: "Tarif Kontrak", icon: DollarSign },
  { key: "pnbp", label: "Tarif PNBP Pelabuhan", icon: Landmark },
  { key: "vessel", label: "Mother Vessel", icon: Ship },
  { key: "tug-boat", label: "Tug Boat", icon: Anchor },
  { key: "barge", label: "Barge", icon: Boxes },
  { key: "agen", label: "Agen Kapal", icon: Building2 },
  { key: "lokasi", label: "Lokasi Operasional", icon: MapPin },
  { key: "pol", label: "POL (Loading)", icon: Navigation },
  { key: "pod", label: "POD (Discharge)", icon: MapPin },
];

export const useMasterData = () => {
  const { resource } = useParams<{ resource?: string }>();
  const navigate = useNavigate();

  const isTarifTab = resource === "tarif";
  const isPnbpTab = resource === "pnbp";

  // Validasi tab aktif dari URL
  const activeTab: MasterResourceKey =
    resource && resource in MASTER_CONFIGS
      ? (resource as MasterResourceKey)
      : "customer";

  // State master data reguler (render awal dari cache lokal, lalu disinkronkan via service)
  const [dataStore, setDataStore] = useState<MasterStore>(() =>
    readMasterStore(),
  );

  // State master data Tarif Kontrak
  const [contractRates, setContractRates] = useState<CustomerContractRate[]>(
    () => getContractRatesFromStorage(),
  );

  // State master data Tarif PNBP Pelabuhan (MOM 24 Nov 2026)
  const [pnbpRates, setPnbpRates] = useState<PnbpPortRate[]>(() =>
    getPnbpPortRatesFromStorage(),
  );

  // Sinkronkan data resource aktif dari service (API / mock)
  useEffect(() => {
    if (isTarifTab || isPnbpTab) {
      return;
    }
    let active = true;
    masterService
      .getMasterItems(activeTab)
      .then((items) => {
        if (active) {
          setDataStore((prev) => ({ ...prev, [activeTab]: items }));
        }
      })
      .catch((err: unknown) =>
        console.error(`Gagal memuat master ${activeTab}:`, err),
      );
    return () => {
      active = false;
    };
  }, [activeTab, isTarifTab, isPnbpTab]);

  useEffect(() => {
    let active = true;
    masterService
      .getContractRates()
      .then((rates) => {
        if (active) {
          setContractRates(rates);
        }
      })
      .catch((err: unknown) =>
        console.error("Gagal memuat tarif kontrak:", err),
      );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    masterService
      .getPnbpPortRates()
      .then((rates) => {
        if (active) {
          setPnbpRates(rates);
        }
      })
      .catch((err: unknown) =>
        console.error("Gagal memuat tarif PNBP pelabuhan:", err),
      );
    return () => {
      active = false;
    };
  }, []);

  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [editingContract, setEditingContract] =
    useState<CustomerContractRate | null>(null);

  const [isPnbpModalOpen, setIsPnbpModalOpen] = useState(false);
  const [editingPnbpRate, setEditingPnbpRate] = useState<PnbpPortRate | null>(
    null,
  );
  const [pnbpForm, setPnbpForm] = useState<PnbpPortRateFormData>({
    portName: "",
    barangEksporPerTon: 1400,
    barangDomestikPerTon: 700,
    pengawasanPerTon: 58.94,
    pbmPerTon: 62.31,
    alatBeratLumpsum: 35000000,
    skRef: "",
    notes: "",
    status: "Aktif",
  });

  // Form state khusus Tarif Kontrak
  // Form state khusus Tarif Kontrak
  const [contractForm, setContractForm] = useState<ContractRateFormData>({
    contractNo: "",
    customerId: "",
    customerName: "",
    endCustomer: "",
    service: "LAYANAN PBM",
    location: "Muara Berau",
    currency: undefined,
    usdExchangeRate: 16000,
    locationRates: [],
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    isPermanent: true,
    pbmRatePerTon: undefined,
    chargeUnit: "/MT",
    pnbpBarangType: "Gratis",
    pnbpPengawasanType: "Gratis",
    rkbmBongkarFee: undefined,
    rkbmBongkarChargeUnit: "/Document",
    rkbmMuatPrivateFee: undefined,
    rkbmMuatPublicFee: undefined,
    rkbmMuatChargeUnit: "/Document",
    fenderFee: undefined,
    mooringFee: undefined,
    kepabeananFee: undefined,
    kepabeananChargeUnit: "/Document",
    cooFee: undefined,
    cooChargeUnit: "/Document",
    notes: "",
    status: "Aktif",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterItem | null>(null);

  const [previewNpwp, setPreviewNpwp] = useState<NpwpPreviewData | null>(null);

  // Form state reguler
  const [formData, setFormData] = useState<MasterFormData>({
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
  });

  const currentConfig = MASTER_CONFIGS[activeTab] || MASTER_CONFIGS.customer;
  const items = dataStore[activeTab] || [];

  const filteredItems = items.filter(
    (item) =>
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.namaLengkap &&
        item.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.alamat &&
        item.alamat.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.subDetail &&
        item.subDetail.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const filteredContracts = contractRates.filter(
    (cr) =>
      cr.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cr.customerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cr.notes && cr.notes.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const filteredPnbpRates = pnbpRates.filter(
    (pr) =>
      pr.portName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pr.skRef &&
        pr.skRef.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (pr.notes && pr.notes.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  // Handlers Master Reguler
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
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
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MasterItem) => {
    setEditingItem(item);
    setFormData({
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
    });
    setIsModalOpen(true);
  };

  const handleSaveItem = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.nama.trim()) {
      return;
    }

    const fields = {
      nama: formData.nama,
      ...(activeTab === "customer"
        ? {
            namaLengkap: formData.namaLengkap,
            alamat: formData.alamat,
            alamatCabang: formData.alamatCabang,
          }
        : {}),
      subDetail: formData.subDetail,
      kontak: formData.kontak,
      picName: formData.picName,
      npwpDocName: formData.npwpDocName,
      npwpDocUrl: formData.npwpDocUrl,
      status: formData.status,
    };

    const savedItem: MasterItem = editingItem
      ? { ...editingItem, ...fields }
      : {
          id: String(Date.now()),
          kode: nextSequentialId(
            items.map((it) => it.kode),
            `${currentConfig.prefix}-`,
          ),
          ...fields,
        };

    const nextItems = editingItem
      ? items.map((it) => (it.id === editingItem.id ? savedItem : it))
      : [...items, savedItem];

    setDataStore((prev) => ({ ...prev, [activeTab]: nextItems }));
    masterService
      .saveMasterItem(activeTab, savedItem)
      .catch(reportError("Gagal menyimpan data master. Silakan coba lagi."));

    setIsModalOpen(false);
  };

  const handleDeleteItem = async (id: string) => {
    const ok = await confirmDialog({
      title: "Hapus Master Data",
      message: "Apakah Anda yakin ingin menghapus data ini?",
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      setDataStore((prev) => ({
        ...prev,
        [activeTab]: prev[activeTab].filter((it) => it.id !== id),
      }));
      masterService
        .deleteMasterItem(activeTab, id)
        .catch(reportError("Gagal menghapus data master. Silakan coba lagi."));
    }
  };

  // Handlers Tarif Kontrak
  const handleOpenAddContract = () => {
    setEditingContract(null);
    setContractForm({
      contractNo: "",
      customerId: "",
      customerName: "",
      endCustomer: "",
      service: "LAYANAN PBM",
      location: "",
      currency: undefined,
      usdExchangeRate: 16000,
      locationRates: [{ id: `LOC-${Date.now()}`, location: "" }],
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
    setIsContractModalOpen(true);
  };

  const handleOpenEditContract = (rate: CustomerContractRate) => {
    setEditingContract(rate);
    const hydratedLocationRates =
      rate.locationRates && rate.locationRates.length > 0
        ? rate.locationRates.map((lr) => ({ ...lr }))
        : [
            {
              id: `LOC-${Date.now()}`,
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

    setContractForm({
      contractNo: rate.contractNo || "",
      customerId: rate.customerId,
      customerName: rate.customerName,
      endCustomer: rate.endCustomer || "",
      service: rate.service || "LAYANAN PBM",
      location: rate.location || hydratedLocationRates[0]?.location || "",
      currency: rate.currency || "IDR",
      usdExchangeRate: rate.usdExchangeRate ?? 16000,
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
    });
    setIsContractModalOpen(true);
  };

  const handleSaveContract = (e: FormEvent) => {
    e.preventDefault();
    if (!contractForm.contractNo.trim()) {
      toast.error("Nomor Kontrak wajib diisi.");
      return;
    }
    if (!contractForm.customerName.trim()) {
      toast.error("Nama Customer wajib dipilih.");
      return;
    }

    const isFenderMooring =
      contractForm.service?.includes("FENDER") ||
      contractForm.service?.includes("MOORING");

    if (!isFenderMooring) {
      if (contractForm.currency !== "IDR" && contractForm.currency !== "USD") {
        toast.error(
          "Validasi Mata Uang: Pilih Rupiah (IDR) atau Dollar (USD) sebelum menyimpan tarif kontrak.",
        );
        return;
      }
      if (
        contractForm.currency === "USD" &&
        (!contractForm.usdExchangeRate || contractForm.usdExchangeRate <= 0)
      ) {
        toast.error(
          "Kurs Acuan Konversi USD ke Rupiah wajib diisi dan lebih dari 0.",
        );
        return;
      }
    }

    const activeCurrency: "IDR" | "USD" = contractForm.currency || "IDR";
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
      toast.error("Minimal isi 1 lokasi pelabuhan kontrak.");
      return;
    }

    const hasNegativeRate = validLocRates.some((lr) =>
      [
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
      ].some((val) => val !== undefined && val < 0),
    );
    if (hasNegativeRate) {
      toast.error("Nominal harga tarif kontrak tidak boleh bernilai negatif.");
      return;
    }

    const hasMissingRate = validLocRates.some((lr) => {
      const vals = [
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
      return vals.every((val) => val === undefined || Number.isNaN(val));
    });
    if (!isFenderMooring && hasMissingRate) {
      toast.error(
        `Isi minimal 1 nominal tarif (${activeCurrency}) pada setiap lokasi kontrak (isi 0 jika gratis).`,
      );
      return;
    }

    const primaryLoc = validLocRates[0];
    const resolvedLocation = isFenderMooring
      ? "Semua Lokasi"
      : primaryLoc?.location || contractForm.location?.trim() || "Muara Berau";

    const resolveChargeUnit = (
      perTon?: number,
      perDoc?: number,
      lumpsum?: number,
      fallback?: string,
    ) => {
      if (perTon && perTon > 0 && !perDoc && !lumpsum) {
        return "/MT";
      }
      if (perDoc && perDoc > 0 && !perTon && !lumpsum) {
        return "/Document";
      }
      if (lumpsum && lumpsum > 0 && !perTon && !perDoc) {
        return "/Lumpsum";
      }
      if (
        perTon !== undefined &&
        perDoc === undefined &&
        lumpsum === undefined
      ) {
        return "/MT";
      }
      if (
        perDoc !== undefined &&
        perTon === undefined &&
        lumpsum === undefined
      ) {
        return "/Document";
      }
      if (
        lumpsum !== undefined &&
        perTon === undefined &&
        perDoc === undefined
      ) {
        return "/Lumpsum";
      }
      return fallback || "/Document";
    };

    const inferredBongkarUnit = resolveChargeUnit(
      primaryLoc?.rkbmBongkarPerTon ?? contractForm.rkbmBongkarPerTon,
      primaryLoc?.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarFee,
      primaryLoc?.rkbmBongkarLumpsum ?? contractForm.rkbmBongkarLumpsum,
      contractForm.chargeUnit || contractForm.rkbmBongkarChargeUnit,
    );
    const inferredMuatUnit = resolveChargeUnit(
      primaryLoc?.rkbmMuatPerTon ?? contractForm.rkbmMuatPerTon,
      primaryLoc?.rkbmMuatPerDoc ??
        contractForm.rkbmMuatPerDoc ??
        contractForm.rkbmMuatPublicFee,
      primaryLoc?.rkbmMuatLumpsum ?? contractForm.rkbmMuatLumpsum,
      contractForm.chargeUnit || contractForm.rkbmMuatChargeUnit,
    );

    const fields: Omit<CustomerContractRate, "id" | "customerId"> = {
      contractNo: contractForm.contractNo.trim(),
      customerName: contractForm.customerName.trim(),
      endCustomer: contractForm.endCustomer?.trim() || undefined,
      service: contractForm.service,
      location: resolvedLocation,
      currency: activeCurrency,
      usdExchangeRate: contractForm.usdExchangeRate || 16000,
      locationRates: validLocRates,
      startDate: contractForm.startDate,
      endDate: contractForm.isPermanent ? "" : contractForm.endDate,
      isPermanent: contractForm.isPermanent,
      pbmRatePerTon:
        primaryLoc?.pbmRatePerTon ?? contractForm.pbmRatePerTon ?? 0,
      pbmEksporUsdPerTon:
        activeCurrency === "USD"
          ? (primaryLoc?.pbmRatePerTon ?? contractForm.pbmRatePerTon)
          : contractForm.pbmEksporUsdPerTon,
      pbmRatePerDoc: primaryLoc?.pbmRatePerDoc ?? contractForm.pbmRatePerDoc,
      pbmRateLumpsum: primaryLoc?.pbmRateLumpsum ?? contractForm.pbmRateLumpsum,
      chargeUnit: contractForm.chargeUnit || "/MT",
      contractBasis: (contractForm.contractBasis ||
        contractForm.chargeUnit ||
        "/MT") as "/MT" | "/Document" | "/Lumpsum",
      pnbpBarangType: contractForm.pnbpBarangType,
      pnbpPengawasanType: contractForm.pnbpPengawasanType,
      rkbmBongkarFee:
        primaryLoc?.rkbmBongkarPerDoc ?? contractForm.rkbmBongkarFee ?? 0,
      rkbmBongkarPerTon:
        primaryLoc?.rkbmBongkarPerTon ?? contractForm.rkbmBongkarPerTon,
      rkbmBongkarPerDoc:
        primaryLoc?.rkbmBongkarPerDoc ?? contractForm.rkbmBongkarPerDoc,
      rkbmBongkarLumpsum:
        primaryLoc?.rkbmBongkarLumpsum ?? contractForm.rkbmBongkarLumpsum,
      rkbmBongkarChargeUnit: inferredBongkarUnit,
      rkbmMuatPrivateFee:
        primaryLoc?.rkbmMuatPerTon ?? contractForm.rkbmMuatPrivateFee ?? 0,
      rkbmMuatPublicFee:
        primaryLoc?.rkbmMuatPerDoc ?? contractForm.rkbmMuatPublicFee ?? 0,
      rkbmMuatPerTon: primaryLoc?.rkbmMuatPerTon ?? contractForm.rkbmMuatPerTon,
      rkbmMuatPerDoc: primaryLoc?.rkbmMuatPerDoc ?? contractForm.rkbmMuatPerDoc,
      rkbmMuatLumpsum:
        primaryLoc?.rkbmMuatLumpsum ?? contractForm.rkbmMuatLumpsum,
      rkbmMuatChargeUnit: inferredMuatUnit,
      fenderMooringFee:
        (contractForm.fenderFee ?? 0) + (contractForm.mooringFee ?? 0),
      fenderFee: contractForm.fenderFee ?? 0,
      mooringFee: contractForm.mooringFee ?? 0,
      kepabeananFee:
        primaryLoc?.kepabeananFee ?? contractForm.kepabeananFee ?? 0,
      kepabeananPerTon:
        primaryLoc?.kepabeananPerTon ?? contractForm.kepabeananPerTon,
      kepabeananPerDoc:
        primaryLoc?.kepabeananFee ?? contractForm.kepabeananPerDoc,
      kepabeananLumpsum:
        primaryLoc?.kepabeananLumpsum ?? contractForm.kepabeananLumpsum,
      kepabeananChargeUnit: contractForm.kepabeananChargeUnit || "/Document",
      cooFee: primaryLoc?.cooFee ?? contractForm.cooFee ?? 0,
      cooPerTon: primaryLoc?.cooPerTon ?? contractForm.cooPerTon,
      cooPerDoc: primaryLoc?.cooFee ?? contractForm.cooPerDoc,
      cooLumpsum: primaryLoc?.cooLumpsum ?? contractForm.cooLumpsum,
      cooChargeUnit: contractForm.cooChargeUnit || "/Document",
      notes: contractForm.notes.trim(),
      status: "Aktif", // Otomatis aktif sesuai MOM 16 Nov
    };

    const savedRate: CustomerContractRate = editingContract
      ? { ...editingContract, ...fields, customerId: contractForm.customerId }
      : {
          ...fields,
          id: nextSequentialId(
            contractRates.map((c) => c.id),
            "RATE-",
          ),
          customerId:
            contractForm.customerId.trim() ||
            contractForm.customerName.toUpperCase().slice(0, 6),
        };

    setContractRates((prev) =>
      editingContract
        ? prev.map((c) => (c.id === editingContract.id ? savedRate : c))
        : [...prev, savedRate],
    );
    masterService
      .saveContractRate(savedRate)
      .catch(reportError("Gagal menyimpan tarif kontrak. Silakan coba lagi."));

    setIsContractModalOpen(false);
  };

  const handleDeleteContract = async (id?: string) => {
    if (!id) {
      return;
    }
    const ok = await confirmDialog({
      title: "Hapus Tarif Kontrak",
      message: "Apakah Anda yakin ingin menghapus data tarif kontrak ini?",
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      setContractRates((prev) => prev.filter((c) => c.id !== id));
      masterService
        .deleteContractRate(id)
        .catch(
          reportError("Gagal menghapus tarif kontrak. Silakan coba lagi."),
        );
    }
  };

  // Handlers Tarif PNBP Pelabuhan (MOM 24 & 25 Nov 2026)
  const handleOpenAddPnbp = () => {
    setEditingPnbpRate(null);
    setPnbpForm({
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
    });
    setIsPnbpModalOpen(true);
  };

  const handleOpenEditPnbp = (rate: PnbpPortRate) => {
    setEditingPnbpRate(rate);
    setPnbpForm({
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
    });
    setIsPnbpModalOpen(true);
  };

  const handleSavePnbpRate = async (e: FormEvent) => {
    e.preventDefault();
    if (!pnbpForm.portName.trim()) {
      toast.error("Nama Pelabuhan wajib diisi!");
      return;
    }

    let uploadedDoc: { name?: string; url?: string } = {
      name: pnbpForm.docName,
      url: pnbpForm.docUrl,
    };
    try {
      if (pnbpForm.pendingDocFile) {
        uploadedDoc = await uploadOrKeep(
          pnbpForm.pendingDocFile,
          pnbpForm.docName,
          pnbpForm.docUrl,
        );
      }
    } catch (err) {
      reportError("Gagal mengunggah dokumen SK PNBP. Silakan coba lagi.")(err);
      return;
    }

    const savedRate: PnbpPortRate = editingPnbpRate
      ? {
          ...editingPnbpRate,
          portName: pnbpForm.portName.trim(),
          barangEksporPerTon: pnbpForm.barangEksporPerTon || 1400,
          barangDomestikPerTon: pnbpForm.barangDomestikPerTon || 700,
          pengawasanPerTon: pnbpForm.pengawasanPerTon || 58.94,
          pbmPerTon: pnbpForm.pbmPerTon,
          alatBeratLumpsum: pnbpForm.alatBeratLumpsum,
          skRef: pnbpForm.skRef?.trim() || undefined,
          notes: pnbpForm.notes?.trim() || undefined,
          docName: uploadedDoc.name,
          docUrl: uploadedDoc.url,
          status: pnbpForm.status,
        }
      : {
          id: nextSequentialId(
            pnbpRates.map((r) => r.id),
            "PNBP-",
          ),
          portName: pnbpForm.portName.trim(),
          barangEksporPerTon: pnbpForm.barangEksporPerTon || 1400,
          barangDomestikPerTon: pnbpForm.barangDomestikPerTon || 700,
          pengawasanPerTon: pnbpForm.pengawasanPerTon || 58.94,
          pbmPerTon: pnbpForm.pbmPerTon,
          alatBeratLumpsum: pnbpForm.alatBeratLumpsum,
          skRef: pnbpForm.skRef?.trim() || undefined,
          notes: pnbpForm.notes?.trim() || undefined,
          docName: uploadedDoc.name,
          docUrl: uploadedDoc.url,
          status: pnbpForm.status,
        };

    setPnbpRates((prev) =>
      editingPnbpRate
        ? prev.map((r) => (r.id === editingPnbpRate.id ? savedRate : r))
        : [...prev, savedRate],
    );
    masterService
      .savePnbpPortRate(savedRate)
      .catch(reportError("Gagal menyimpan tarif PNBP. Silakan coba lagi."));

    setIsPnbpModalOpen(false);
  };

  const handleDeletePnbpRate = async (id: string) => {
    const ok = await confirmDialog({
      title: "Hapus Tarif PNBP Pelabuhan",
      message:
        "Apakah Anda yakin ingin menghapus data tarif PNBP pelabuhan ini?",
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      setPnbpRates((prev) => prev.filter((r) => r.id !== id));
      masterService
        .deletePnbpPortRate(id)
        .catch(reportError("Gagal menghapus tarif PNBP. Silakan coba lagi."));
    }
  };

  const handleSelectTab = (key: TabKey) => {
    setSearchQuery("");
    navigate(`/master-data/${key}`);
  };

  const getTabCount = (key: TabKey) => {
    if (key === "tarif") {
      return contractRates.length;
    }
    if (key === "pnbp") {
      return pnbpRates.length;
    }
    return dataStore[key]?.length || 0;
  };

  const portOptions = Array.from(
    new Set([
      "Muara Berau",
      "Muara Jawa",
      "Jetty CEP",
      ...pnbpRates.map((r) => r.portName),
    ]),
  );

  return {
    isTarifTab,
    isPnbpTab,
    activeTab,
    currentConfig,
    dataStore,
    tabItems: TAB_ITEMS,
    searchQuery,
    setSearchQuery,
    filteredItems,
    filteredContracts,
    filteredPnbpRates,
    pnbpRates,
    portOptions,
    handleSelectTab,
    getTabCount,
    // Master Item modal & handlers
    isModalOpen,
    setIsModalOpen,
    editingItem,
    formData,
    setFormData,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSaveItem,
    handleDeleteItem,
    // Contract modal & handlers
    isContractModalOpen,
    setIsContractModalOpen,
    editingContract,
    contractForm,
    setContractForm,
    handleOpenAddContract,
    handleOpenEditContract,
    handleSaveContract,
    handleDeleteContract,
    // PNBP modal & handlers
    isPnbpModalOpen,
    setIsPnbpModalOpen,
    editingPnbpRate,
    pnbpForm,
    setPnbpForm,
    handleOpenAddPnbp,
    handleOpenEditPnbp,
    handleSavePnbpRate,
    handleDeletePnbpRate,
    // NPWP Preview
    previewNpwp,
    setPreviewNpwp,
  };
};

export type UseMasterDataReturn = ReturnType<typeof useMasterData>;
