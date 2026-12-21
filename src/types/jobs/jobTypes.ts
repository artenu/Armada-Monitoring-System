import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  FieldErrors,
  UseFormClearErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import type {
  LocationHistoryEntry,
  OperationalOrderFields,
} from "@/types/Operational/operationalTypes";
import type {
  CustomerContractRate,
  FinanceOrderFields,
  PnbpQuoteResponse,
} from "@/types/finance/financeTypes";
import type { SearchableOption } from "@/types/components/forms/formsTypes";
import type { MasterItem, MasterResourceKey } from "@/types/master/master-data";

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
  | "Lunas"
  | "Perlu Revisi"
  | "Dibatalkan";

/** Tim yang harus memperbaiki order yang dikembalikan Finance */
export type RevisionTarget = "Operasional" | "Sales";

/** Pilihan Finance. Kedua tim: Sales dulu, lalu otomatis ke Operasional */
export type ReturnTarget = RevisionTarget | "Sales & Operasional";

/** Body POST /billing/orders/:id/return */
export interface ReturnOrderPayload {
  target: ReturnTarget;
  reason: string;
  /** Wajib untuk "Sales & Operasional": bagian yang diperbaiki Operasional */
  opsReason?: string;
}

export interface OrderItem
  extends SalesOrderFields, OperationalOrderFields, FinanceOrderFields {
  status: OrderStatus;
  fleetPairs?: FleetPairData[];
  /** ISO datetime dari server: kapan order dibuat Sales (Tgl. Order) */
  createdAt?: string;
  /** ISO datetime dari server: perubahan terakhir order */
  updatedAt?: string;
  /** Diisi server saat order dibatalkan Operasional */
  cancelledAt?: string;
  cancelledBy?: string;
  cancelReasonCategory?: string;
  cancelReason?: string;
  /** Status order sesaat sebelum dibatalkan */
  cancelledFromStatus?: OrderStatus;
  /** Diisi server saat Finance mengembalikan order; null setelah revisi selesai */
  revisionTarget?: RevisionTarget | null;
  revisionReason?: string | null;
  revisionRequestedBy?: string | null;
  revisionRequestedAt?: string | null;
  /** Menunggu Sales selesai, lalu menjadi revisionReason untuk Operasional */
  revisionOpsReason?: string | null;
}

export interface JobStats {
  total: number;
  readyToBill: number;
  loading: number;
  completed: number;
}

/** Tab kategori Job Sales (tahap sama dengan Dashboard) */
export type JobTab =
  | "all"
  | "draft"
  | "revision"
  | "ops"
  | "billing"
  | "paid"
  | "cancelled";

export interface JobTabConfig {
  id: JobTab;
  label: string;
}

export interface JobFilterBarProps {
  activeTab: JobTab;
  onTabChange: (tab: JobTab) => void;
  counts: Record<JobTab, number>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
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

export interface FleetPair {
  barge: string;
  tugBoat: string;
  tonnage?: string;
  finalDsr?: number;
  finalDsrDocUrl?: string;
  finalDsrDocName?: string;
  position?: string;
  positionUpdatedAt?: string;
}

export interface FleetPairData {
  barge: string;
  tugBoat: string;
  tonnage?: number;
  finalDsr?: number;
  finalDsrDocUrl?: string;
  finalDsrDocName?: string;
  position?: string;
  positionUpdatedAt?: string;
  positionHistory?: LocationHistoryEntry[];
}

export interface AutoPrivateJettyMatch {
  isAutoPrivate: boolean;
  entityLabel?: string;
  jettyLabel?: string;
}

export type RkbmPreviewTab =
  | "penunjukan"
  | "permohonan"
  | "pernyataan"
  | "rkbmMuat"
  | "rkbmBongkar"
  | "skab"
  | "skb"
  | "royalty"
  | "lhv"
  | "bo"
  | "dsr";

export interface ReplacementDocEntry {
  file: File;
  previewUrl: string;
  previewName: string;
}

export interface CustomsTongkangTugSectionProps {
  pairs: FleetPair[];
  bargeList: string[];
  tugList: string[];
  disabled?: boolean;
  bargeError?: string;
  tugError?: string;
  tonnageError?: string;
  onAddPair: () => void;
  onRemovePair: (index: number) => void;
  onChangePair: (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    value: string,
  ) => void;
  onAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => void;
}

export interface RkbmFleetPairsSectionProps {
  pairs: FleetPair[];
  bargeList: string[];
  tugList: string[];
  disabled?: boolean;
  bargeError?: string;
  tugError?: string;
  tonnageError?: string;
  onAddPair: () => void;
  onRemovePair: (index: number) => void;
  onChangePair: (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    value: string,
  ) => void;
  onAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => void;
}

export type OrderSectionTone =
  | "red"
  | "blue"
  | "amber"
  | "purple"
  | "emerald"
  | "cyan"
  | "slate";

export interface OrderSectionCardProps {
  title: string;
  icon: LucideIcon;
  tone?: OrderSectionTone;
  badgeText?: string;
  headerRight?: ReactNode;
  animated?: boolean;
  bodyClassName?: string;
  children: ReactNode;
}

export interface ContractSummaryBannerProps {
  tone: "amber" | "purple" | "emerald" | "cyan";
  contractInfo: CustomerContractRate | null | undefined;
  summaryText?: string;
  missingMessage: string;
}

export interface JettyTypeFieldProps {
  register: UseFormRegister<OrderFormData>;
  selectedPolJettyType?: string;
  autoPrivateJettyMatch: AutoPrivateJettyMatch;
  label?: string;
  disabled?: boolean;
  colorScheme: "amber" | "emerald";
  privateDesc: string;
  publicDesc: string;
  publicDescClass: string;
}

export interface RkbmTypeRadioGroupProps {
  register: UseFormRegister<OrderFormData>;
  disabled?: boolean;
  labelClassName?: string;
}

export interface CustomsCooOptionBoxProps {
  register: UseFormRegister<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  selectedIncludeCoo?: boolean;
  selectedRateType?: string;
  disabled?: boolean;
  showSpotFeeInput?: boolean;
  cooDescription: string;
  cardCheckbox?: boolean;
}

export interface CustomsTransportModeFieldProps {
  mode: "Tongkang" | "Vessel";
  onChange: (mode: "Tongkang" | "Vessel") => void;
  disabled?: boolean;
  defaultCheckedTongkang?: boolean;
  defaultCheckedVessel?: boolean;
  register?: UseFormRegister<OrderFormData>;
}

export interface ChargeUnitRadioGridProps {
  register: UseFormRegister<OrderFormData>;
  fieldName: "chargeUnit" | "rkbmMuatChargeUnit" | "rkbmBongkarChargeUnit";
  colorScheme: ChargeUnitColorScheme;
  /** Warna berbeda per opsi (menimpa colorScheme), mis. Spot umum: emerald/amber/blue */
  optionSchemes?: {
    mt: ChargeUnitColorScheme;
    doc: ChargeUnitColorScheme;
    lumpsum: ChargeUnitColorScheme;
  };
  docDescription: string;
}

export type ChargeUnitColorScheme = "emerald" | "amber" | "blue";

export interface OrderServiceDetailCardProps {
  register: UseFormRegister<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  selectedRateType?: string;
  contractInfo: CustomerContractRate | null | undefined;
  formatMoney: (amount?: number) => string;
}

export interface OrderPbmDetailCardProps extends OrderServiceDetailCardProps {
  selectedPolJettyType?: string;
  selectedActivity?: string;
  tonnage?: number;
  autoPrivateJettyMatch: AutoPrivateJettyMatch;
  pnbpPreview: PnbpQuoteResponse | null;
  pnbpLoading?: boolean;
  pnbpError?: boolean;
}

export interface OrderContractLocationCardProps extends OrderServiceDetailCardProps {
  selectedKegiatanLokasi?: string;
  contractLocations: string[];
  kegiatanLokasiOptions: (string | SearchableOption)[];
  setValue: UseFormSetValue<OrderFormData>;
  handleAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => void;
}

export interface OrderRkbmDetailCardProps extends OrderContractLocationCardProps {
  selectedRkbmType?: string;
  selectedPolJettyType?: string;
  selectedActivity?: string;
  autoPrivateJettyMatch: AutoPrivateJettyMatch;
  pnbpPreview: PnbpQuoteResponse | null;
  pnbpLoading?: boolean;
  pnbpError?: boolean;
}

export interface OrderCustomsDetailCardProps extends OrderContractLocationCardProps {
  selectedIncludeCoo?: boolean;
}

export interface RkbmDirectionVolumeBlockProps {
  direction: "muat" | "bongkar";
  register: UseFormRegister<OrderFormData>;
  isContractRate: boolean;
  chargeUnit: string;
  contractInfo: CustomerContractRate | null | undefined;
}

export interface OrderDocumentsSectionProps {
  isPbm: boolean;
  isRkbm: boolean;
  isCustoms: boolean;
  spFile: File | null;
  setSpFile: (f: File | null) => void;
  suratPenunjukanFile: File | null;
  setSuratPenunjukanFile: (f: File | null) => void;
  suratPermohonanFile: File | null;
  setSuratPermohonanFile: (f: File | null) => void;
  suratPernyataanFile: File | null;
  setSuratPernyataanFile: (f: File | null) => void;
  /** Pesan berkas wajib yang belum diunggah (dari validasi submit) */
  fileError?: string | null;
}

export interface UseCustomsFleetSyncParams {
  orderId?: string;
  isCustoms: boolean;
  initialMode: "Tongkang" | "Vessel";
  bargeSource?: string;
  tugSource?: string;
  tonnageSource?: string | number;
  setValue: UseFormSetValue<OrderFormData>;
  clearErrors: UseFormClearErrors<OrderFormData>;
  syncTonnageOnlyWhenPresent?: boolean;
  initialPairs?: FleetPairData[];
}

export interface OrderClientContractBannerProps {
  contractInfo: CustomerContractRate;
  selectedService: string;
  activityType?: string;
  tonnage?: number;
  isPbm: boolean;
  isCustoms: boolean;
  isRkbm: boolean;
  isFenderMooring: boolean;
}

export interface ContractLocationFieldProps {
  label: string;
  selectedKegiatanLokasi?: string;
  contractLocations: string[];
  kegiatanLokasiOptions: (string | SearchableOption)[];
  setValue: UseFormSetValue<OrderFormData>;
  handleAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
  ) => void;
}

export interface StandardRateVolumeBlockProps {
  register: UseFormRegister<OrderFormData>;
  isContractRate: boolean;
  selectedChargeUnit: string;
  contractRateSummary: string;
  contractDocRateText: string;
}

export interface EditJobServiceDetailSectionProps {
  order?: OrderItem | null;
  isPbm: boolean;
  isRkbm: boolean;
  isFenderMooring: boolean;
  isCustoms: boolean;
  isEditable: boolean;
  selectedRateType?: string;
  selectedIncludeCoo?: boolean;
  selectedPolJettyType?: string;
  selectedActivity?: string;
  autoPrivateJettyMatch: AutoPrivateJettyMatch;
  pnbpPreview?: PnbpQuoteResponse | null;
  pnbpLoading?: boolean;
  pnbpError?: boolean;
  transportMode: "Tongkang" | "Vessel";
  register: UseFormRegister<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
}

export interface EditJobRouteAndFleetSectionProps {
  order?: OrderItem | null;
  isEditable: boolean;
  isPbm: boolean;
  isCustoms: boolean;
  isFenderMooring: boolean;
  transportMode: "Tongkang" | "Vessel";
  masterOptions: JobMasterOptions;
  firstFleetPair?: FleetPair;
  customsFleetPairs: FleetPair[];
  // RKBM: daftar baris Tug Boat + Tongkang + Tonase (sama seperti form buat order)
  isRkbm: boolean;
  rkbmFleetPairs: FleetPair[];
  onAddRkbmPairRow: () => void;
  onRemoveRkbmPairRow: (index: number) => void;
  onRkbmPairChange: (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    val: string,
  ) => void;
  register: UseFormRegister<OrderFormData>;
  setValue: UseFormSetValue<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  renderEstimatedTonnageField: () => ReactNode;
  onAddPairRow: () => void;
  onRemovePairRow: (index: number) => void;
  onPairChange: (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    val: string,
  ) => void;
  handleAddNewMaster: (
    resource: MasterResourceKey,
    name: string,
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => void;
}
