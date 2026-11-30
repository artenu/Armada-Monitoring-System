import type { SubmitEvent } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  CustomerContractRate,
  ContractLocationRate,
} from "../finance/financeTypes";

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
  chargeUnit?: string;
  contractBasis?: "/MT" | "/Document" | "/Lumpsum";
  pnbpBarangType?: "Gratis" | "Standar" | "Nominal" | string;
  pnbpPengawasanType?: "Gratis" | "Standar" | "Nominal" | string;
  pnbpBarangAmount?: number;
  pnbpPengawasanAmount?: number;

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
}

// Master Data Tarif PNBP berdasarkan Pelabuhan (MOM 24 Nov 2026)
export interface PnbpPortRate {
  id: string;
  portName: string; // contoh: "Muara Berau", "Muara Jawa", "Balikpapan", "Samarinda"
  barangEksporPerTon: number; // Rp/MT
  barangDomestikPerTon: number; // Rp/MT
  pengawasanPerTon: number; // Rp/MT
  pbmPerTon?: number; // Rp/MT
  alatBeratLumpsum?: number; // Lumpsum Rp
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
  pengawasanPerTon?: number;
  pbmPerTon?: number;
  alatBeratLumpsum?: number;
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
}
