import { useState, type FormEvent } from "react";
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
import { readMasterStore } from "@/data/master-storage";
import { MASTER_TAB_ITEMS } from "@/features/master/constants/master-constants";
import {
  useAllMasterItemsQuery,
  useContractRatesQuery,
  usePnbpRatesQuery,
  useSaveMasterItemMutation,
  useDeleteMasterItemMutation,
  useSaveContractRateMutation,
  useDeleteContractRateMutation,
  useSavePnbpRateMutation,
  useDeletePnbpRateMutation,
} from "@/features/master/hooks/useMasterQueries";
import { uploadOrKeep } from "@/lib/file-storage";
import { nextSequentialId } from "@/utils/id";
import { getErrorMessage } from "@/utils/error";
import { toast } from "@/types/stores/toast-store";
import { confirmDialog } from "@/types/stores/confirm-store";
import {
  createEmptyContractForm,
  createEmptyMasterForm,
  createEmptyPnbpForm,
  filterContractRates,
  filterMasterItems,
  filterPnbpRates,
  generateCustomerCode,
  generateLocationRowId,
  hydrateContractForm,
  inferContractChargeUnit,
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

  // Queries & Mutations via TanStack Query
  const { data: dataStore = readMasterStore() } = useAllMasterItemsQuery();
  const { data: contractRates = getContractRatesFromStorage() } =
    useContractRatesQuery();
  const { data: pnbpRates = getPnbpPortRatesFromStorage() } =
    usePnbpRatesQuery();

  const saveMasterMutation = useSaveMasterItemMutation();
  const deleteMasterMutation = useDeleteMasterItemMutation();
  const saveContractMutation = useSaveContractRateMutation();
  const deleteContractMutation = useDeleteContractRateMutation();
  const savePnbpMutation = useSavePnbpRateMutation();
  const deletePnbpMutation = useDeletePnbpRateMutation();

  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [editingContract, setEditingContract] =
    useState<CustomerContractRate | null>(null);

  const [isPnbpModalOpen, setIsPnbpModalOpen] = useState(false);
  const [editingPnbpRate, setEditingPnbpRate] = useState<PnbpPortRate | null>(
    null,
  );
  const [pnbpForm, setPnbpForm] =
    useState<PnbpPortRateFormData>(createEmptyPnbpForm);

  // Form state khusus Tarif Kontrak
  const [contractForm, setContractForm] = useState<ContractRateFormData>(
    createEmptyContractForm,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterItem | null>(null);
  const [masterNameError, setMasterNameError] = useState<string | null>(null);
  const [masterSaveError, setMasterSaveError] = useState<string | null>(null);
  const [contractSaveError, setContractSaveError] = useState<string | null>(
    null,
  );
  const [pnbpSaveError, setPnbpSaveError] = useState<string | null>(null);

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
    setMasterNameError(null);
    setMasterSaveError(null);
    setFormData(createEmptyMasterForm());
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MasterItem) => {
    setEditingItem(item);
    setMasterNameError(null);
    setMasterSaveError(null);
    setFormData(createEmptyMasterForm(item));
    setIsModalOpen(true);
  };

  const handleSaveItem = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.nama.trim();
    if (!trimmedName) {
      setMasterNameError(`Nama ${currentConfig.label} wajib diisi.`);
      return;
    }

    const normalizedTarget = trimmedName.replace(/\s+/g, " ").toLowerCase();
    const duplicate = items.find(
      (it) =>
        (!editingItem || it.id !== editingItem.id) &&
        it.status !== "Nonaktif" &&
        it.nama.trim().replace(/\s+/g, " ").toLowerCase() === normalizedTarget,
    );
    if (duplicate) {
      setMasterNameError(
        `Nama ${currentConfig.label} "${duplicate.nama}" sudah terdaftar.`,
      );
      return;
    }

    setMasterNameError(null);
    setMasterSaveError(null);

    const fields = {
      nama: trimmedName,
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

    const otherCodes = items
      .filter((it) => !editingItem || it.id !== editingItem.id)
      .map((it) => it.kode);

    const resolvedCustomerKode =
      activeTab === "customer" &&
      (!editingItem || /^CUST-\d+$/i.test(editingItem.kode))
        ? generateCustomerCode(formData.nama, formData.namaLengkap, otherCodes)
        : undefined;

    const savedItem: MasterItem = editingItem
      ? {
          ...editingItem,
          ...fields,
          ...(resolvedCustomerKode ? { kode: resolvedCustomerKode } : {}),
        }
      : {
          id: generateLocationRowId(currentConfig.prefix),
          kode:
            resolvedCustomerKode ||
            nextSequentialId(
              items.map((it) => it.kode),
              `${currentConfig.prefix}-`,
            ),
          ...fields,
        };

    saveMasterMutation.mutate(
      { resource: activeTab, item: savedItem },
      {
        onSuccess: () => {
          toast.success(
            editingItem
              ? `${currentConfig.label} "${savedItem.nama}" berhasil diperbarui.`
              : `${currentConfig.label} "${savedItem.nama}" berhasil disimpan.`,
          );
          setIsModalOpen(false);
        },
        onError: (err) => {
          const msg = getErrorMessage(
            err,
            "Gagal menyimpan data master. Silakan coba lagi.",
          );
          setMasterSaveError(msg);
          toast.error(msg);
        },
      },
    );
  };

  const handleDeleteItem = async (id: string) => {
    const targetItem = items.find((it) => it.id === id);
    const displayLabel = targetItem ? `"${targetItem.nama}"` : "data ini";
    const ok = await confirmDialog({
      title: `Hapus ${currentConfig.label}`,
      message: `Apakah Anda yakin ingin menghapus ${displayLabel}? Jika tidak bisa dihapus karena masih dipakai transaksi, ubah statusnya menjadi Nonaktif.`,
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      deleteMasterMutation.mutate(
        { resource: activeTab, id },
        {
          onSuccess: () => {
            toast.success(`${displayLabel} berhasil dihapus.`);
          },
          onError: reportError(
            "Gagal menghapus data master. Silakan coba lagi.",
          ),
        },
      );
    }
  };

  // Handlers Tarif Kontrak
  const handleOpenAddContract = () => {
    setEditingContract(null);
    setContractSaveError(null);
    setContractForm(createEmptyContractForm());
    setIsContractModalOpen(true);
  };

  const handleOpenEditContract = (rate: CustomerContractRate) => {
    setEditingContract(rate);
    setContractSaveError(null);
    setContractForm(hydrateContractForm(rate));
    setIsContractModalOpen(true);
  };

  const handleSaveContract = (e: FormEvent) => {
    e.preventDefault();
    const { error, isFenderMooring, activeCurrency, validLocRates } =
      validateContractRateForm(contractForm);
    if (error) {
      setContractSaveError(error);
      toast.error(error);
      return;
    }
    setContractSaveError(null);

    const primaryLoc = validLocRates[0];
    const resolvedLocation = isFenderMooring
      ? "Semua Lokasi"
      : primaryLoc?.location || contractForm.location?.trim() || "Muara Berau";

    const inferredContractUnit = inferContractChargeUnit(
      contractForm.service,
      primaryLoc,
      contractForm,
      isFenderMooring,
    );
    const inferredBongkarUnit = resolveChargeUnitFromValues(
      primaryLoc?.rkbmBongkarPerTon ?? contractForm.rkbmBongkarPerTon,
      primaryLoc?.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarPerDoc ??
        contractForm.rkbmBongkarFee,
      primaryLoc?.rkbmBongkarLumpsum ?? contractForm.rkbmBongkarLumpsum,
      inferredContractUnit,
    );
    const inferredMuatUnit = resolveChargeUnitFromValues(
      primaryLoc?.rkbmMuatPerTon ?? contractForm.rkbmMuatPerTon,
      primaryLoc?.rkbmMuatPerDoc ??
        contractForm.rkbmMuatPerDoc ??
        contractForm.rkbmMuatPublicFee,
      primaryLoc?.rkbmMuatLumpsum ?? contractForm.rkbmMuatLumpsum,
      inferredContractUnit,
    );

    const fields: Omit<CustomerContractRate, "id" | "customerId"> = {
      contractNo: contractForm.contractNo.trim(),
      customerName: contractForm.customerName.trim(),
      endCustomer:
        contractForm.endCustomer?.trim() &&
        contractForm.endCustomer.trim() !== "Pilih End Customer"
          ? contractForm.endCustomer.trim()
          : "",
      service: contractForm.service,
      location: resolvedLocation,
      currency: activeCurrency,
      usdExchangeRate: contractForm.usdExchangeRate || 16000,
      locationRates: validLocRates,
      startDate: contractForm.startDate,
      endDate: contractForm.isPermanent ? "" : contractForm.endDate,
      isPermanent: contractForm.isPermanent,
      pbmRatePerTon: primaryLoc?.pbmCargoTiered?.enabled
        ? (primaryLoc.pbmCargoTiered.domestikAboveOrEqualIdrPerTon ??
          primaryLoc.pbmCargoTiered.domestikBelowIdrPerTon ??
          0)
        : (primaryLoc?.pbmRatePerTon ?? contractForm.pbmRatePerTon ?? 0),
      pbmEksporUsdPerTon: primaryLoc?.pbmCargoTiered?.enabled
        ? primaryLoc.pbmCargoTiered.intlAboveOrEqualUsdPerTon
        : activeCurrency === "USD"
          ? (primaryLoc?.pbmRatePerTon ?? contractForm.pbmRatePerTon)
          : contractForm.pbmEksporUsdPerTon,
      pbmRatePerDoc: primaryLoc?.pbmRatePerDoc ?? contractForm.pbmRatePerDoc,
      pbmRateLumpsum: primaryLoc?.pbmRateLumpsum ?? contractForm.pbmRateLumpsum,
      pbmCargoTiered: primaryLoc?.pbmCargoTiered ?? contractForm.pbmCargoTiered,
      chargeUnit: inferredContractUnit,
      contractBasis: inferredContractUnit,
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
      kepabeananChargeUnit: resolveChargeUnitFromValues(
        primaryLoc?.kepabeananPerTon ?? contractForm.kepabeananPerTon,
        primaryLoc?.kepabeananFee ?? contractForm.kepabeananPerDoc,
        primaryLoc?.kepabeananLumpsum ?? contractForm.kepabeananLumpsum,
        contractForm.kepabeananChargeUnit || "/Document",
      ),
      cooFee: primaryLoc?.cooFee ?? contractForm.cooFee ?? 0,
      cooPerTon: primaryLoc?.cooPerTon ?? contractForm.cooPerTon,
      cooPerDoc: primaryLoc?.cooFee ?? contractForm.cooPerDoc,
      cooLumpsum: primaryLoc?.cooLumpsum ?? contractForm.cooLumpsum,
      cooChargeUnit: resolveChargeUnitFromValues(
        primaryLoc?.cooPerTon ?? contractForm.cooPerTon,
        primaryLoc?.cooFee ?? contractForm.cooPerDoc,
        primaryLoc?.cooLumpsum ?? contractForm.cooLumpsum,
        contractForm.cooChargeUnit || "/Document",
      ),
      notes: contractForm.notes.trim(),
      status: "Aktif", // Otomatis aktif sesuai MOM 16 Nov
    };

    const normCustomer = fields.customerName.trim().toLowerCase();
    const normService = fields.service || "LAYANAN PBM";
    const normEndCustomer = (fields.endCustomer || "").trim().toLowerCase();
    const existingByServiceAndEndCustomer = contractRates.find(
      (c) =>
        c.customerName.trim().toLowerCase() === normCustomer &&
        (c.service || "LAYANAN PBM") === normService &&
        (c.endCustomer || "").trim().toLowerCase() === normEndCustomer,
    );

    const targetContract =
      editingContract &&
      (editingContract.service || "LAYANAN PBM") === normService
        ? editingContract
        : existingByServiceAndEndCustomer;

    const savedRate: CustomerContractRate = targetContract
      ? { ...targetContract, ...fields, customerId: contractForm.customerId }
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

    saveContractMutation.mutate(savedRate, {
      onSuccess: () => {
        toast.success(
          targetContract
            ? `Tarif kontrak ${savedRate.customerName} berhasil diperbarui.`
            : `Tarif kontrak ${savedRate.customerName} berhasil disimpan.`,
        );
        setIsContractModalOpen(false);
      },
      onError: (err) => {
        const msg = getErrorMessage(
          err,
          "Gagal menyimpan tarif kontrak. Silakan coba lagi.",
        );
        setContractSaveError(msg);
        toast.error(msg);
      },
    });
  };

  const handleDeleteContract = async (id?: string) => {
    if (!id) {
      return;
    }
    const targetRate = contractRates.find((c) => c.id === id);
    const displayLabel = targetRate
      ? `"${targetRate.customerName}${targetRate.contractNo ? ` (${targetRate.contractNo})` : ""}"`
      : "data tarif kontrak ini";
    const ok = await confirmDialog({
      title: "Hapus Tarif Kontrak",
      message: `Apakah Anda yakin ingin menghapus tarif kontrak ${displayLabel}?`,
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      deleteContractMutation.mutate(id, {
        onSuccess: () => {
          toast.success(`Tarif kontrak ${displayLabel} berhasil dihapus.`);
        },
        onError: reportError(
          "Gagal menghapus tarif kontrak. Silakan coba lagi.",
        ),
      });
    }
  };

  // Handlers Tarif PNBP Pelabuhan (MOM 24 & 25 Nov 2026)
  const handleOpenAddPnbp = () => {
    setEditingPnbpRate(null);
    setPnbpSaveError(null);
    setPnbpForm(createEmptyPnbpForm());
    setIsPnbpModalOpen(true);
  };

  const handleOpenEditPnbp = (rate: PnbpPortRate) => {
    setEditingPnbpRate(rate);
    setPnbpSaveError(null);
    setPnbpForm(createEmptyPnbpForm(rate));
    setIsPnbpModalOpen(true);
  };

  const handleSavePnbpRate = async (e: FormEvent) => {
    e.preventDefault();
    if (!pnbpForm.portName.trim()) {
      const msg = "Nama Pelabuhan wajib diisi!";
      setPnbpSaveError(msg);
      toast.error(msg);
      return;
    }
    if (
      pnbpForm.barangEksporPerTon === undefined ||
      pnbpForm.barangDomestikPerTon === undefined
    ) {
      const msg = "Tarif Barang Ekspor dan Barang Domestik wajib diisi.";
      setPnbpSaveError(msg);
      toast.error(msg);
      return;
    }
    const tierError = pnbpForm.alatBeratTiers.some(
      (t) =>
        t.minTon === undefined ||
        !(Number(t.hargaSewa) > 0) ||
        (t.maxTon !== undefined && t.maxTon < t.minTon),
    )
      ? "Tabel alat berat belum lengkap: isi 'Muatan dari' dan 'Harga sewa', dan 'Sampai' tidak boleh lebih kecil dari 'Muatan dari'."
      : pnbpForm.alatBeratPercent !== undefined &&
          (pnbpForm.alatBeratPercent < 0 || pnbpForm.alatBeratPercent > 100)
        ? "Persentase PNBP Jasa Alat Berat harus antara 0 dan 100."
        : null;
    if (tierError) {
      setPnbpSaveError(tierError);
      toast.error(tierError);
      return;
    }
    const alatBeratTiers = pnbpForm.alatBeratTiers
      .map((t) => ({
        minTon: Number(t.minTon),
        ...(t.maxTon !== undefined ? { maxTon: t.maxTon } : {}),
        hargaSewa: Number(t.hargaSewa),
      }))
      .sort((a, b) => a.minTon - b.minTon);
    setPnbpSaveError(null);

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
          // Tarif pengawasan per MT lama tidak dipakai lagi; null membersihkannya
          pengawasanPerTon: null,
          pbmPerTon: pnbpForm.pbmPerTon,
          // null membersihkan isian lama -> RKBM kembali memakai tarif Jasa PBM
          rkbmPbmPerTon: pnbpForm.rkbmPbmPerTon ?? null,
          alatBeratTiers,
          alatBeratPercent: pnbpForm.alatBeratPercent ?? 20,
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
          // Tarif pengawasan per MT lama tidak dipakai lagi; null membersihkannya
          pengawasanPerTon: null,
          pbmPerTon: pnbpForm.pbmPerTon,
          // null membersihkan isian lama -> RKBM kembali memakai tarif Jasa PBM
          rkbmPbmPerTon: pnbpForm.rkbmPbmPerTon ?? null,
          alatBeratTiers,
          alatBeratPercent: pnbpForm.alatBeratPercent ?? 20,
          skRef: pnbpForm.skRef?.trim() || undefined,
          notes: pnbpForm.notes?.trim() || undefined,
          docName: uploadedDoc.name,
          docUrl: uploadedDoc.url,
          status: pnbpForm.status,
        };

    savePnbpMutation.mutate(savedRate, {
      onSuccess: () => {
        toast.success(
          editingPnbpRate
            ? `Tarif PNBP ${savedRate.portName} berhasil diperbarui.`
            : `Tarif PNBP ${savedRate.portName} berhasil disimpan.`,
        );
        setIsPnbpModalOpen(false);
      },
      onError: (err) => {
        const msg = getErrorMessage(
          err,
          "Gagal menyimpan tarif PNBP. Silakan coba lagi.",
        );
        setPnbpSaveError(msg);
        toast.error(msg);
      },
    });
  };

  const handleDeletePnbpRate = async (id: string) => {
    const targetRate = pnbpRates.find((r) => r.id === id);
    const displayLabel = targetRate ? `"${targetRate.portName}"` : "data ini";
    const ok = await confirmDialog({
      title: "Hapus Tarif PNBP Pelabuhan",
      message: `Apakah Anda yakin ingin menghapus tarif PNBP ${displayLabel}?`,
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (ok) {
      deletePnbpMutation.mutate(id, {
        onSuccess: () => {
          toast.success(`Tarif PNBP ${displayLabel} berhasil dihapus.`);
        },
        onError: reportError("Gagal menghapus tarif PNBP. Silakan coba lagi."),
      });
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
      "Jetty BET",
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
    setFormData: (
      next: MasterFormData | ((prev: MasterFormData) => MasterFormData),
    ) => {
      setMasterNameError(null);
      setMasterSaveError(null);
      setFormData(next);
    },
    masterNameError,
    masterSaveError,
    isSavingMaster: saveMasterMutation.isPending,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSaveItem,
    handleDeleteItem,
    // Contract modal & handlers
    isContractModalOpen,
    setIsContractModalOpen,
    editingContract,
    contractForm,
    setContractForm: (next: ContractRateFormData) => {
      setContractSaveError(null);
      setContractForm(next);
    },
    contractSaveError,
    isSavingContract: saveContractMutation.isPending,
    handleOpenAddContract,
    handleOpenEditContract,
    handleSaveContract,
    handleDeleteContract,
    // PNBP modal & handlers
    isPnbpModalOpen,
    setIsPnbpModalOpen,
    editingPnbpRate,
    pnbpForm,
    setPnbpForm: (next: PnbpPortRateFormData) => {
      setPnbpSaveError(null);
      setPnbpForm(next);
    },
    pnbpSaveError,
    isSavingPnbp: savePnbpMutation.isPending,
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
