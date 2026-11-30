import { useState, useEffect, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import {
  getContractRatesFromStorage,
  getPnbpPortRatesFromStorage,
} from "@/data/pricing-data";
import type {
  MasterItem,
  MasterResourceKey,
  TabKey,
  MasterFormData,
  ContractRateFormData,
  NpwpPreviewData,
  PnbpPortRate,
  PnbpPortRateFormData,
} from "@/types/master/master-data";
import { MASTER_CONFIGS } from "@/data/master-configs";
import { readMasterStore, type MasterStore } from "@/data/master-storage";
import { MASTER_TAB_ITEMS } from "@/features/master/constants/master-constants";
import { masterService } from "@/features/master/services/master-service";
import { uploadOrKeep } from "@/lib/file-storage";
import { nextSequentialId } from "@/utils/id";
import { getErrorMessage } from "@/utils/error";
import { toast } from "@/stores/toast-store";
import { confirmDialog } from "@/stores/confirm-store";
import {
  createEmptyContractForm,
  createEmptyMasterForm,
  createEmptyPnbpForm,
  filterContractRates,
  filterMasterItems,
  filterPnbpRates,
  generateLocationRowId,
  hydrateContractForm,
  resolveChargeUnitFromValues,
  validateContractRateForm,
} from "@/features/master/utils/master-contract-utils";

const reportError = (fallback: string) => (err: unknown) => {
  console.error(fallback, err);
  toast.error(getErrorMessage(err, fallback));
};

export const TAB_ITEMS = MASTER_TAB_ITEMS;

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
  const [pnbpForm, setPnbpForm] = useState<PnbpPortRateFormData>(
    createEmptyPnbpForm,
  );

  // Form state khusus Tarif Kontrak
  const [contractForm, setContractForm] = useState<ContractRateFormData>(
    createEmptyContractForm,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterItem | null>(null);

  const [previewNpwp, setPreviewNpwp] = useState<NpwpPreviewData | null>(null);

  // Form state reguler
  const [formData, setFormData] = useState<MasterFormData>(
    createEmptyMasterForm,
  );

  const currentConfig = MASTER_CONFIGS[activeTab] || MASTER_CONFIGS.customer;
  const items = dataStore[activeTab] || [];

  const filteredItems = filterMasterItems(items, searchQuery);
  const filteredContracts = filterContractRates(contractRates, searchQuery);
  const filteredPnbpRates = filterPnbpRates(pnbpRates, searchQuery);

  // Handlers Master Reguler
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData(createEmptyMasterForm());
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MasterItem) => {
    setEditingItem(item);
    setFormData(createEmptyMasterForm(item));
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
          id: generateLocationRowId(currentConfig.prefix),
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
    setContractForm(createEmptyContractForm());
    setIsContractModalOpen(true);
  };

  const handleOpenEditContract = (rate: CustomerContractRate) => {
    setEditingContract(rate);
    setContractForm(hydrateContractForm(rate));
    setIsContractModalOpen(true);
  };

  const handleSaveContract = (e: FormEvent) => {
    e.preventDefault();
    const { error, isFenderMooring, activeCurrency, validLocRates } =
      validateContractRateForm(contractForm);
    if (error) {
      toast.error(error);
      return;
    }

    const primaryLoc = validLocRates[0];
    const resolvedLocation = isFenderMooring
      ? "Semua Lokasi"
      : primaryLoc?.location || contractForm.location?.trim() || "Muara Berau";

    const inferredBongkarUnit = resolveChargeUnitFromValues(
      primaryLoc?.rkbmBongkarPerTon ?? contractForm.rkbmBongkarPerTon,
      primaryLoc?.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarFee,
      primaryLoc?.rkbmBongkarLumpsum ?? contractForm.rkbmBongkarLumpsum,
      contractForm.chargeUnit || contractForm.rkbmBongkarChargeUnit,
    );
    const inferredMuatUnit = resolveChargeUnitFromValues(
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
    setPnbpForm(createEmptyPnbpForm());
    setIsPnbpModalOpen(true);
  };

  const handleOpenEditPnbp = (rate: PnbpPortRate) => {
    setEditingPnbpRate(rate);
    setPnbpForm(createEmptyPnbpForm(rate));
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
          barangEksporPerTon: pnbpForm.barangEksporPerTon ?? 1400,
          barangDomestikPerTon: pnbpForm.barangDomestikPerTon ?? 700,
          pengawasanPerTon: pnbpForm.pengawasanPerTon ?? 58.94,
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
          barangEksporPerTon: pnbpForm.barangEksporPerTon ?? 1400,
          barangDomestikPerTon: pnbpForm.barangDomestikPerTon ?? 700,
          pengawasanPerTon: pnbpForm.pengawasanPerTon ?? 58.94,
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
