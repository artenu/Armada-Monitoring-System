import type { Dispatch, SetStateAction, SubmitEvent } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  CustomerContractRate,
  ContractLocationRate,
  PbmCargoTieredRate,
} from "../finance/financeTypes";
import type { LiveExchangeRateResult } from "@/lib/exchange-rate";

export type MasterResourceKey =
  | "customer"
  | "tug-boat"
  | "barge"
  | "vessel"
  | "lokasi"
  | "pol"
  | "pod"
  | "agen"
  | "drop-point";

export type TabKey = MasterResourceKey | "tarif" | "pnbp";

export interface TabItem {
  key: TabKey;
  label: string;
  icon: LucideIcon;
}

export interface MasterItem {
  id: string;
  kode: string;
  nama: string; // Nama Singkatan / Nama di Tabel (contoh: PT ADP)
  namaLengkap?: string; // Nama Lengkap Resmi Perusahaan (contoh: PT Alfara Delta Persada)
  bidangUsaha?: string; // Bidang Usaha & Wilayah Operasi
  alamat?: string; // Alamat Lengkap Kantor Pusat (dipakai sbg Bill To Invoice)
  alamatCabang?: string; // Alamat Cabang / Site Operasional
  subDetail?: string; // NPWP (Customer), Owner/HP (Tug), Feet (Barge), Keterangan Area (Lokasi)
  kontak?: string; // No HP / Telepon PIC
  picName?: string; // Khusus Customer: Nama Lengkap PIC
  npwpDocName?: string; // Nama file dokumen/PDF NPWP
  npwpDocUrl?: string; // URL dokumen PDF NPWP
  status: "Aktif" | "Nonaktif";
}
export interface MasterConfig {
  label: string;
  prefix: string;
  subDetailLabel: string;
  subDetailPlaceholder: string;
}

export interface MasterFormData {
  nama: string;
  namaLengkap?: string;
  alamat?: string;
  alamatCabang?: string;
  subDetail: string;
  kontak: string;
  picName: string;
  npwpDocName: string;
  npwpDocUrl: string;
  status: "Aktif" | "Nonaktif";
}

export interface ContractRateFormData {
  contractNo: string; // Wajib diisi manual
  customerId: string;
  customerName: string;
  endCustomer?: string;
  endCustomerByService?: Record<string, string>;
  service?: string;
  location?: string;
  currency?: "IDR" | "USD";
  usdExchangeRate?: number;
  locationRates?: ContractLocationRate[];

  // Periode Kontrak
  startDate?: string;
  endDate?: string;
  isPermanent?: boolean;

  // PBM (MOM 23 Nov: Tarif Per MT, Per Doc, Lumpsum)
  pbmRatePerTon?: number;
  pbmEksporUsdPerTon?: number;
  pbmRatePerDoc?: number;
  pbmRateLumpsum?: number;
  pbmCargoTiered?: PbmCargoTieredRate;
  chargeUnit?: string;
  contractBasis?: "/MT" | "/Document" | "/Lumpsum";

  // RKBM (MOM 23 Nov: Muat & Bongkar per MT, per Doc, Lumpsum)
  rkbmBongkarFee?: number;
  rkbmBongkarPerTon?: number;
  rkbmBongkarPerDoc?: number;
  rkbmBongkarLumpsum?: number;
  rkbmBongkarChargeUnit?: string;
  rkbmMuatPrivateFee?: number;
  rkbmMuatPublicFee?: number;
  rkbmMuatPerTon?: number;
  rkbmMuatPerDoc?: number;
  rkbmMuatLumpsum?: number;
  rkbmMuatChargeUnit?: string;

  // Fender & Mooring
  fenderMooringFee?: number;
  fenderFee?: number;
  mooringFee?: number;

  // Kepabeanan & COO
  kepabeananFee?: number;
  kepabeananPerTon?: number;
  kepabeananPerDoc?: number;
  kepabeananLumpsum?: number;
  kepabeananChargeUnit?: string;
  cooFee?: number;
  cooPerTon?: number;
  cooPerDoc?: number;
  cooLumpsum?: number;
  cooChargeUnit?: string;

  notes: string;
  status: "Aktif" | "Nonaktif";
}

export interface NpwpPreviewData {
  customerName: string;
  docName: string;
  docUrl: string;
}

export interface ContractRateTableProps {
  contracts: CustomerContractRate[];
  onEdit: (rate: CustomerContractRate) => void;
  onDelete: (id?: string) => void;
}

export interface ContractRateModalProps {
  isOpen: boolean;
  editingContract: CustomerContractRate | null;
  customers: MasterItem[];
  contractForm: ContractRateFormData;
  onFormChange: (data: ContractRateFormData) => void;
  onSave: (e: SubmitEvent) => void;
  onClose: () => void;
  isSaving?: boolean;
  saveError?: string | null;
}

/** Harga sewa alat berat per rentang tonase, dasar PNBP Jasa Alat Berat (khusus PBM; 8 Des 2026) */
export interface AlatBeratTier {
  minTon: number;
  maxTon?: number;
  hargaSewa: number;
}

/** Baris tier di form (boleh belum lengkap saat diketik) */
export type AlatBeratTierForm = Partial<AlatBeratTier>;

// Master Data Tarif PNBP berdasarkan Pelabuhan (MOM 24 Nov 2026)
export interface PnbpPortRate {
  id: string;
  portName: string; // contoh: "Muara Berau", "Muara Jawa", "Balikpapan", "Samarinda"
  barangEksporPerTon: number; // Rp/MT
  barangDomestikPerTon: number; // Rp/MT
  pengawasanPerTon?: number | null; // Lama (Pengawasan Rp/MT), tidak dipakai lagi; dikirim null saat simpan untuk membersihkan
  pbmPerTon?: number; // Rp/MT
  rkbmPbmPerTon?: number | null; // RKBM: PNBP Jasa PBM Muatan Rp/MT; kosong = pakai pbmPerTon (21 Des 2026)
  alatBeratTiers?: AlatBeratTier[]; // PNBP Jasa Alat Berat (PBM) = harga sewa tier × alatBeratPercent; kosong = tanpa alat berat
  alatBeratPercent?: number; // default 20
  skRef?: string; // SK / Dasar Hukum Acuan
  notes?: string;
  docName?: string; // Nama file dokumen SK KSOP / Surat Edaran
  docUrl?: string; // URL file dokumen SK KSOP / Surat Edaran
  status: "Aktif" | "Nonaktif";
}

export interface PnbpPortRateFormData {
  portName: string;
  barangEksporPerTon?: number;
  barangDomestikPerTon?: number;
  pbmPerTon?: number;
  rkbmPbmPerTon?: number;
  alatBeratTiers: AlatBeratTierForm[];
  alatBeratPercent?: number;
  skRef?: string;
  notes?: string;
  docName?: string;
  docUrl?: string;
  pendingDocFile?: File | null;
  status: "Aktif" | "Nonaktif";
}

export interface PnbpRateTableProps {
  rates: PnbpPortRate[];
  onEdit: (rate: PnbpPortRate) => void;
  onDelete: (id: string) => void;
}

export interface PnbpRateModalProps {
  isOpen: boolean;
  editingRate: PnbpPortRate | null;
  ports: string[];
  formData: PnbpPortRateFormData;
  onFormChange: (data: PnbpPortRateFormData) => void;
  onSave: (e: SubmitEvent) => void;
  onClose: () => void;
  isSaving?: boolean;
  saveError?: string | null;
}

export interface MasterItemModalProps {
  isOpen: boolean;
  editingItem: MasterItem | null;
  activeTab: MasterResourceKey;
  currentConfig: MasterConfig;
  formData: MasterFormData;
  onFormDataChange: Dispatch<SetStateAction<MasterFormData>>;
  onSave: (e: SubmitEvent) => void;
  onClose: () => void;
  onPreviewNpwp: (data: NpwpPreviewData) => void;
  isSaving?: boolean;
  nameError?: string | null;
  saveError?: string | null;
}

export interface CurrencyRateInputProps {
  label: string;
  currency?: "IDR" | "USD";
  placeholderIdr: string;
  placeholderUsd: string;
  value?: number;
  onChange: (val: number | undefined) => void;
}

export interface ConverterEntry {
  label: string;
  value?: number;
}

export interface RateCurrencyConverterBoxProps {
  currency?: "IDR" | "USD";
  exchangeRate: number;
  onExchangeRateChange: (rate: number | undefined) => void;
  onRefreshLiveRate: () => void;
  isLoadingLiveRate: boolean;
  liveRateInfo: LiveExchangeRateResult | null;
  entries: ConverterEntry[];
}

export interface ContractRateGroup {
  service: string;
  location: string;
  items: CustomerContractRate[];
}

export type ContractSchemeTone = "pbm" | "rkbm" | "customs";

export type ContractNumericLocationKey = keyof Omit<
  ContractLocationRate,
  "id" | "location" | "currency" | "notes" | "pbmCargoTiered"
>;

export interface ContractRateFieldDef {
  field: ContractNumericLocationKey;
  label: string;
  converterLabel: string;
  placeholderIdr: string;
  placeholderUsd: string;
}

export interface ContractRateSubBlockProps {
  title?: string;
  tone?: "amber" | "indigo";
  currency?: "IDR" | "USD";
  exchangeRate: number;
  onExchangeRateChange: (rate: number | undefined) => void;
  onRefreshLiveRate: () => void;
  isLoadingLiveRate: boolean;
  liveRateInfo: LiveExchangeRateResult | null;
  locRate: ContractLocationRate;
  fields: ContractRateFieldDef[];
  onUpdateLoc: (patch: Partial<ContractLocationRate>) => void;
}

export interface ContractLocationRateCardProps {
  index: number;
  totalLocations: number;
  locRate: ContractLocationRate;
  serviceFlags: { isPbm: boolean; isRkbm: boolean; isCustoms: boolean };
  selectedCurrency?: "IDR" | "USD";
  exchangeRate: number;
  onExchangeRateChange: (rate: number | undefined) => void;
  onRefreshLiveRate: () => void;
  isLoadingLiveRate: boolean;
  liveRateInfo: LiveExchangeRateResult | null;
  onUpdateLoc: (patch: Partial<ContractLocationRate>) => void;
  onRemoveLoc: () => void;
}

export interface ContractCurrencySelectorProps {
  selectedCurrency?: "IDR" | "USD";
  onSelectCurrency: (currency: "IDR" | "USD") => void;
}

export interface ContractValiditySectionProps {
  contractForm: ContractRateFormData;
  onFormChange: (data: ContractRateFormData) => void;
}

export interface ContractRateFilterBarProps {
  selectedService: string;
  selectedLocation: string;
  onServiceChange: (val: string) => void;
  onLocationChange: (val: string) => void;
}

export interface ContractServiceRateCellProps {
  rate: CustomerContractRate;
  isPbm: boolean;
  isRkbm: boolean;
  isFenderMooring: boolean;
  isCustoms: boolean;
}

export interface MasterHeaderProps {
  isTarifTab: boolean;
  isPnbpTab?: boolean;
  currentConfig: MasterConfig;
  onAdd: () => void;
}

export interface MasterTabBarProps {
  tabItems: TabItem[];
  isTarifTab: boolean;
  isPnbpTab?: boolean;
  activeTab: MasterResourceKey;
  onSelectTab: (tabKey: TabKey) => void;
  getTabCount: (tabKey: TabKey) => number;
}

export interface MasterSearchBarProps {
  isTarifTab: boolean;
  isPnbpTab?: boolean;
  currentConfig: MasterConfig;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export interface MasterItemTableProps {
  items: MasterItem[];
  activeTab: MasterResourceKey;
  currentConfig: MasterConfig;
  onEdit: (item: MasterItem) => void;
  onDelete: (id: string) => void;
}

export interface NpwpPreviewModalProps {
  previewData: NpwpPreviewData | null;
  onClose: () => void;
}

export interface MasterRowActionsProps {
  onEdit: () => void;
  onDelete: () => void;
  editTitle?: string;
  deleteTitle?: string;
  editClassName?: string;
  iconSize?: "sm" | "md";
}

export interface PnbpDocLinkProps {
  rate: PnbpPortRate;
}
