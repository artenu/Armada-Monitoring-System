import type { OperationalOrderFields } from "@/types/Operational/operationalTypes";
import type { FinanceOrderFields } from "@/types/finance/financeTypes";
import type { MasterItem } from "@/types/master/master-data";

export interface SalesOrderFields {
  id: string;
  vessel?: string; // Mother Vessel (MV LARUS, dll) - Wajib untuk PBM, opsional untuk Kepabeanan & COO
  customer: string;
  endUser?: string; // Opsional/disembunyikan untuk Kepabeanan & COO
  activityType?: "Ekspor" | "Domestik" | "Impor"; // Opsional/disembunyikan untuk Kepabeanan & COO
  service:
    | "Jasa PBM"
    | "Pengurusan RKBM"
    | "Pengurusan Kepabeanan dan COO"
    | string;
  pol: string;
  pod: string;
  dropPoint: string;
  startDate: string;
  estimatedTonnage: number;
  customerPic?: string;
  notes?: string;

  // --- Inputan Armada yang Dipindahkan dari Operasional ke Sales ---
  tugBoat?: string; // Nama Kapal - Mandatory untuk Kepabeanan & COO
  bargeNomination?: string; // Barge / Tongkang - Mandatory untuk Kepabeanan & COO
  shipmentType?: string; // Tipe pengapalan (Batu Bara, Batu Split, Alat Berat)

  // --- Khusus Layanan Pengurusan RKBM ---
  rkbmType?: "Muat / Bongkar" | "Muat & Bongkar" | "Bongkar" | "Muat"; // Opsi 2 layanan RKBM: Muat/Bongkar atau Muat & Bongkar (+ kompatibilitas data lama)
  rkbmDocName?: string; // Berkas RKBM Muat (Approval Operasional)
  rkbmDocUrl?: string;
  rkbmBongkarDocName?: string; // Berkas RKBM Bongkar (Approval Operasional)
  rkbmBongkarDocUrl?: string;

  // Persyaratan KSOP untuk Permohonan RKBM (Tahap Sales)
  rkbmMuatFee?: number; // Tarif Spot RKBM Muat
  rkbmBongkarFee?: number; // Tarif Spot RKBM Bongkar
  rkbmSuratPenunjukanDocName?: string;
  rkbmSuratPenunjukanDocUrl?: string;
  rkbmSuratPermohonanDocName?: string;
  rkbmSuratPermohonanDocUrl?: string;
  rkbmSuratPernyataanDocName?: string;
  rkbmSuratPernyataanDocUrl?: string;

  // --- Khusus Layanan Kepabeanan & COO ---
  includeCoo?: boolean; // Checkbox apakah order termasuk COO
  spotRateAmount?: number; // Nominal jika tarif Spot Rate
  customsTransportMode?: "Vessel" | "Tongkang"; // Moda Transportasi Kepabeanan (MOM 24 Nov)
  siDocName?: string; // Dokumen SI (Shipment Instructions) untuk Kepabeanan
  siDocUrl?: string;

  // --- Khusus Layanan Jasa PBM & Dokumen Sales ---
  spDocName?: string; // Surat Penunjukan / SI
  spDocUrl?: string;
  kegiatanLokasi?: string;
  polJettyType?: "Private" | "Public";

  // --- Tipe Tarif & Integrasi Kontrak ---
  rateType?: "Contract" | "Spot";
  customRatePerTon?: number;
  contractNo?: string; // Nomor Kontrak Acuan
  chargeUnit?: string; // Satuan Charge Utama (/MT, /Document, /Lumpsum)
  rkbmMuatChargeUnit?: string; // Satuan Charge Khusus RKBM Muat (/MT, /Document, /Lumpsum)
  rkbmBongkarChargeUnit?: string; // Satuan Charge Khusus RKBM Bongkar (/MT, /Document, /Lumpsum)
  rkbmMuatPerTon?: number;
  rkbmMuatPerDoc?: number;
  rkbmMuatDocQty?: number;
  rkbmMuatLumpsum?: number;
  rkbmBongkarPerTon?: number;
  rkbmBongkarPerDoc?: number;
  rkbmBongkarDocQty?: number;
  rkbmBongkarLumpsum?: number;
  spotRatePerTon?: number; // Form Manual Spot Rate (MOM 24 Nov Poin 11)
  spotRatePerDoc?: number;
  spotDocQty?: number;
  spotRateLumpsum?: number;
  spotLumpsumQty?: number;
  fenderFee?: number; // Biaya Jasa Fender
  mooringFee?: number; // Biaya Jasa Mooring
  fenderMooringFee?: number; // Total Biaya Fender & Mooring
}

export type OrderStatus =
  | "Draft Sales"
  | "Operational"
  | "Proses Muat"
  | "Selesai Muat"
  | "Siap Ditagihkan"
  | "Menunggu Pembayaran"
  | "Terkirim"
  | "Diterima"
  | "Lunas";

export interface OrderItem
  extends SalesOrderFields, OperationalOrderFields, FinanceOrderFields {
  status: OrderStatus;
}

export interface JobStats {
  total: number;
  readyToBill: number;
  loading: number;
  completed: number;
}

export interface JobSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  placeholder?: string;
}

export interface JobTableProps {
  orders: OrderItem[];
  onSendToOperational: (orderId: string) => void;
  onEdit: (orderId: string) => void;
  onDelete: (orderId: string) => void;
}

import type { OrderFormData } from "@/features/jobs/schema/order-schema";

export interface CreateOrderModalFiles {
  spDocName?: string;
  spDocUrl?: string;
  rkbmDocName?: string;
  rkbmDocUrl?: string;
  siDocName?: string;
  siDocUrl?: string;
  rkbmBongkarDocName?: string;
  rkbmBongkarDocUrl?: string;
  // 3 Dokumen Persyaratan KSOP untuk RKBM
  rkbmSuratPenunjukanDocName?: string;
  rkbmSuratPenunjukanDocUrl?: string;
  rkbmSuratPermohonanDocName?: string;
  rkbmSuratPermohonanDocUrl?: string;
  rkbmSuratPernyataanDocName?: string;
  rkbmSuratPernyataanDocUrl?: string;
}

export interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess: (
    data: OrderFormData,
    files: CreateOrderModalFiles,
  ) => Promise<boolean> | boolean;
  initialData?: OrderItem | null;
}

export interface JobMasterOptions {
  customerList: MasterItem[];
  tugList: string[];
  bargeList: string[];
  vesselList: string[];
  polList: string[];
  podList: string[];
  lokasiList: string[];
}

export interface ValidateFilesParams {
  data: OrderFormData;
  spFile: File | null;
  rkbmFile: File | null;
  suratPenunjukanFile?: File | null;
  suratPermohonanFile?: File | null;
  suratPernyataanFile?: File | null;
  isEdit: boolean;
}

export interface BuildFilesParams {
  spFile: File | null;
  rkbmFile: File | null;
  rkbmBongkarFile: File | null;
  suratPenunjukanFile?: File | null;
  suratPermohonanFile?: File | null;
  suratPernyataanFile?: File | null;
  initialData?: OrderItem | null;
}
