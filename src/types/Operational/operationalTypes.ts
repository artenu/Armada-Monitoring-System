import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { ApiFieldError } from "@/types/api";
import type { BadgeVariant } from "@/types/components/ui/uiTypes";
import type { OrderItem, OrderStatus } from "@/types";

export type OperationalTab =
  | "all"
  | "pending"
  | "loading"
  | "revision"
  | "completed"
  | "cancelled";

/** Body POST /operational/orders/:id/cancel */
export interface CancelOrderPayload {
  category: string;
  reason: string;
}

export interface LocationHistoryEntry {
  position: string;
  timestamp: string;
  notes?: string;
  updatedBy?: string;
}

export interface OperationalOrderFields {
  position?: string;
  positionUpdatedAt?: string; // Tanggal & Jam (Datetime) update posisi armada
  positionHistory?: LocationHistoryEntry[]; // Log perpindahan lokasi selama pengerjaan (MOM 25 Nov Poin 7)
  etaPol?: string;
  etaPod?: string;
  etaJetty?: string;
  etaVessel?: string;
  loadingStartDate?: string;
  loadingEndDate?: string;
  dischargeStartDate?: string;
  dischargeEndDate?: string;
  loadingDate?: string;
  /** Penanda job selesai, diisi server saat tombol Selesai ditekan */
  vesselCompleteDate?: string;
  /** Tanggal Selesai Aktual, diisi Ops di Update Ops setelah dokumen wajib terbit */
  actualCompleteDate?: string | null;
  finalDsr?: number;
  operationalNotes?: string;
  mooringReportDocName?: string;
  mooringReportDocUrl?: string;
  mooringJobOrderDocName?: string;
  mooringJobOrderDocUrl?: string;
  mooringDocName?: string; // Fallback legacy
  mooringDocUrl?: string; // Fallback legacy
  fenderMooringType?: "Fender" | "Mooring" | "Fender & Mooring";
  mooringPic?: string; // PIC Kepala Tim Mooring (MOM 24 Nov 2026)

  // Tanggal Mulai Commenced (Komen Slot) & Completed
  commencedDate?: string;
  completedDate?: string;

  // Checkbox Dokumen Operasional
  hasSkab?: boolean;
  hasSkb?: boolean;
  hasRoyalty?: boolean;
  hasLhv?: boolean;
  hasBo?: boolean; // Booking Order BUP
  dsrFileName?: string;
  dsrFileUrl?: string;

  // Dokumen Trigger Finance - RKBM (File SK RKBM Muat / Bongkar Terbit)
  rkbmMuatDocName?: string;
  rkbmMuatDocUrl?: string;
  rkbmBongkarDocName?: string;
  rkbmBongkarDocUrl?: string;

  // Dokumen Trigger Finance - Jasa PBM (5 Dokumen Wajib Siap Finance)
  sofDocName?: string;
  sofDocUrl?: string;
  fenderDocName?: string;
  fenderDocUrl?: string;
  staleweightDocName?: string;
  staleweightDocUrl?: string;
  finalDsrDocName?: string;
  finalDsrDocUrl?: string;
  noDamageDocName?: string;
  noDamageDocUrl?: string;

  // Dokumen Trigger Finance - Kepabeanan & COO
  pebDocName?: string;
  pebDocUrl?: string;
  npeDocName?: string;
  npeDocUrl?: string;
  cooDocName?: string;
  cooDocUrl?: string;

  // Dokumen PNBP - RKBM (opsional, diunggah dari Update Ops)
  pnbpBarangDocName?: string;
  pnbpBarangDocUrl?: string;
  pnbpPbmDocName?: string;
  pnbpPbmDocUrl?: string;

  // Dokumen PNBP - PBM (opsional; Muara Jawa: STS, Pengawasan, Alat; Muara Berau: Mother Vessel)
  pnbpStsDocName?: string;
  pnbpStsDocUrl?: string;
  pnbpPengawasanDocName?: string;
  pnbpPengawasanDocUrl?: string;
  pnbpAlatDocName?: string;
  pnbpAlatDocUrl?: string;
  pnbpMotherVesselDocName?: string;
  pnbpMotherVesselDocUrl?: string;

  // Berkas lama (opsional transisi)
  skabFileName?: string;
  skabFileUrl?: string;
  skbFileName?: string;
  skbFileUrl?: string;
  royaltyFileName?: string;
  royaltyFileUrl?: string;
  lhvFileName?: string;
  lhvFileUrl?: string;
  boFileName?: string;
  boFileUrl?: string;

  captainPhone?: string;
  agent?: string;
  agentPhone?: string;
  bargeNomination?: string;
  shipmentType?: string;
}

export interface FleetPositionUpdatePayload {
  barge: string;
  tugBoat: string;
  position: string;
  positionUpdatedAt?: string;
}

export interface CompleteOperationFleetPairInput {
  barge: string;
  tugBoat: string;
  /** null = dikosongkan (hanya RKBM) */
  finalDsr: number | null;
  finalDsrDocUrl?: string;
  finalDsrDocName?: string;
}

export interface CompleteOperationFailure {
  errorMessage: string;
  status?: number;
  fieldErrors?: ApiFieldError[];
}

export type CompleteOperationHandler = (
  orderId: string,
  completeDate: string,
  finalDsr?: number,
  fleetPairs?: CompleteOperationFleetPairInput[],
) =>
  | Promise<boolean | string | CompleteOperationFailure>
  | boolean
  | string
  | CompleteOperationFailure;

export interface UpdateOrderPositionPayload {
  position?: string;
  positionUpdatedAt?: string;
  notes?: string;
  fleetPositions?: FleetPositionUpdatePayload[];
}

export interface UpdateDsrDocFleetPairPayload {
  barge: string;
  tugBoat: string;
  finalDsrDocUrl?: string;
  finalDsrDocName?: string;
}

export interface UpdateDsrDocsPayload {
  fleetPairs: UpdateDsrDocFleetPairPayload[];
}

export interface OperationalUpdatePayload {
  position?: string;
  positionUpdatedAt?: string;
  positionHistory?: LocationHistoryEntry[];
  fleetPositions?: FleetPositionUpdatePayload[];
  etaPol?: string;
  etaPod?: string;
  etaJetty?: string;
  etaVessel?: string;
  loadingDate?: string;
  actualCompleteDate?: string;
  finalDsr?: number;
  operationalNotes?: string;
  commencedDate?: string;
  completedDate?: string;
  hasSkab?: boolean;
  hasSkb?: boolean;
  hasRoyalty?: boolean;
  hasLhv?: boolean;
  hasBo?: boolean;
  loadingStartDate?: string;
  loadingEndDate?: string;
  dischargeStartDate?: string;
  dischargeEndDate?: string;
  lhvStatus?: string;
  boStatus?: string;
  captainPhone?: string;
  agent?: string;
  agentPhone?: string;
  bargeNomination?: string;
  shipmentType?: string;
  status?: OrderStatus;
  rkbmType?: "Muat / Bongkar" | "Muat & Bongkar" | "Bongkar" | "Muat";

  // Dokumen Trigger Finance
  rkbmMuatDocName?: string;
  rkbmMuatDocUrl?: string;
  rkbmBongkarDocName?: string;
  rkbmBongkarDocUrl?: string;

  // Dokumen Trigger Finance - Jasa Fender & Mooring
  mooringReportDocName?: string;
  mooringReportDocUrl?: string;
  mooringJobOrderDocName?: string;
  mooringJobOrderDocUrl?: string;
  mooringDocName?: string;
  mooringDocUrl?: string;
  fenderMooringType?: "Fender" | "Mooring" | "Fender & Mooring";
  mooringPic?: string; // PIC Kepala Tim Mooring (MOM 24 Nov 2026)

  sofDocName?: string;
  sofDocUrl?: string;
  fenderDocName?: string;
  fenderDocUrl?: string;
  staleweightDocName?: string;
  staleweightDocUrl?: string;
  finalDsrDocName?: string;
  finalDsrDocUrl?: string;
  noDamageDocName?: string;
  noDamageDocUrl?: string;

  pebDocName?: string;
  pebDocUrl?: string;
  npeDocName?: string;
  npeDocUrl?: string;
  cooDocName?: string;
  cooDocUrl?: string;

  // Dokumen PNBP - RKBM (opsional)
  pnbpBarangDocName?: string;
  pnbpBarangDocUrl?: string;
  pnbpPbmDocName?: string;
  pnbpPbmDocUrl?: string;

  // Dokumen PNBP - PBM (opsional; Muara Jawa: STS, Pengawasan, Alat; Muara Berau: Mother Vessel)
  pnbpStsDocName?: string;
  pnbpStsDocUrl?: string;
  pnbpPengawasanDocName?: string;
  pnbpPengawasanDocUrl?: string;
  pnbpAlatDocName?: string;
  pnbpAlatDocUrl?: string;
  pnbpMotherVesselDocName?: string;
  pnbpMotherVesselDocUrl?: string;

  skabFileName?: string;
  skabFileUrl?: string;
  skbFileName?: string;
  skbFileUrl?: string;
  royaltyFileName?: string;
  royaltyFileUrl?: string;
  lhvFileName?: string;
  lhvFileUrl?: string;
  boFileName?: string;
  boFileUrl?: string;
  dsrFileName?: string;
  dsrFileUrl?: string;
}

export interface OperationalTableProps {
  orders: OrderItem[];
  onUpdateOps: (order: OrderItem) => void;
  onCompleteLoading: (order: OrderItem) => void;
  onUpdateDsrDocs: (order: OrderItem) => void;
  onCancelOrder: (order: OrderItem) => void;
  onViewDetail: (orderId: string) => void;
}

export interface CancelOrderModalProps {
  isOpen: boolean;
  order: OrderItem | null;
  onClose: () => void;
  /** true bila berhasil; string = pesan error */
  onConfirm: (
    orderId: string,
    payload: CancelOrderPayload,
  ) => Promise<true | string>;
}

export interface OperationalStats {
  total: number;
  pending: number;
  loading: number;
  completed: number;
  /** Dikembalikan Finance ke Operasional */
  revision: number;
  cancelled: number;
}
export interface OperationalTabConfig {
  id: OperationalTab;
  label: string;
}
export interface OperationalFilterBarProps {
  activeTab: OperationalTab;
  onTabChange: (tab: OperationalTab) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  stats: OperationalStats;
}

export type OperationalSaveHandler = (
  orderId: string,
  payload: OperationalUpdatePayload,
) => Promise<boolean | string> | boolean | string;

export interface UpdateRkbmModalProps {
  isOpen: boolean;
  order: OrderItem | null;
  onClose: () => void;
  onSave: OperationalSaveHandler;
}

export interface UpdateRkbmFormProps {
  order: OrderItem;
  onClose: () => void;
  onSave: OperationalSaveHandler;
}

export interface RkbmFleetSectionProps {
  order: OrderItem;
  captainPhone: string;
  onCaptainPhoneChange: (val: string) => void;
  agent: string;
  onAgentChange: (val: string) => void;
  agentPhone: string;
  onAgentPhoneChange: (val: string) => void;
  agentOptions: Array<{ label: string; value: string }>;
  mooringPic?: string;
  onMooringPicChange?: (val: string) => void;
  onAddNewAgent?: (initialName: string) => void;
}

export interface FleetPositionDraftRow {
  barge: string;
  tugBoat: string;
  currentPosition?: string;
  currentPositionUpdatedAt?: string;
  position: string;
  positionUpdatedAt: string;
}

export interface RkbmScheduleSectionProps {
  order: OrderItem;
  showMuat: boolean;
  showBongkar: boolean;
  commencedDate?: string;
  onCommencedDateChange?: (val: string) => void;
  completedDate?: string;
  onCompletedDateChange?: (val: string) => void;
  etaPol: string;
  onEtaPolChange: (val: string) => void;
  etaPod: string;
  onEtaPodChange: (val: string) => void;
  loadingStartDate: string;
  onLoadingStartDateChange: (val: string) => void;
  loadingEndDate: string;
  onLoadingEndDateChange: (val: string) => void;
  dischargeStartDate: string;
  onDischargeStartDateChange: (val: string) => void;
  dischargeEndDate: string;
  onDischargeEndDateChange: (val: string) => void;
  operationalNotes: string;
  onOperationalNotesChange: (val: string) => void;
}

export interface RkbmChecklistSectionProps {
  hasSkab: boolean;
  onHasSkabChange: (val: boolean) => void;
  hasSkb: boolean;
  onHasSkbChange: (val: boolean) => void;
  hasRoyalty: boolean;
  onHasRoyaltyChange: (val: boolean) => void;
  hasLhv: boolean;
  onHasLhvChange: (val: boolean) => void;
  hasBo: boolean;
  onHasBoChange: (val: boolean) => void;
  docFiles?: Record<string, File | null>;
  existingDocNames?: Record<string, string | undefined>;
  existingDocUrls?: Record<string, string | undefined>;
  onDocFileChange?: (key: string, file: File | null) => void;
}

export interface OperationalDocumentConfig {
  key: "hasSkab" | "hasSkb" | "hasRoyalty" | "hasLhv" | "hasBo";
  id: string;
  label: string;
  description: string;
}

export interface ChecklistItemViewModel {
  id: string;
  key: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  file?: File | null;
  existingFileName?: string;
  existingFileUrl?: string;
  onFileUpload?: (file: File | null) => void;
}

export interface CompleteLoadingModalProps {
  isOpen: boolean;
  order: OrderItem | null;
  onClose: () => void;
  onComplete: CompleteOperationHandler;
}

export interface CompleteLoadingFormProps {
  order: OrderItem;
  onClose: () => void;
  onComplete: CompleteOperationHandler;
}

export interface ActualCompleteDateFieldProps {
  value: string;
  onChange: (val: string) => void;
  /** Dokumen wajib yang belum diunggah; tanggal terkunci selama masih ada */
  missingDocs: string[];
  min?: string;
  max?: string;
  error?: string;
}

export interface OperationalFinanceTriggerSectionProps {
  order: OrderItem;
  actualCompleteDate: ActualCompleteDateFieldProps;
  sectionNumber?: number;
  rkbmMuatFile: File | null;
  setRkbmMuatFile: (f: File | null) => void;
  rkbmBongkarFile: File | null;
  setRkbmBongkarFile: (f: File | null) => void;
  sofFile: File | null;
  setSofFile: (f: File | null) => void;
  staleweightFile: File | null;
  setStaleweightFile: (f: File | null) => void;
  finalDsrFile: File | null;
  setFinalDsrFile: (f: File | null) => void;
  noDamageFile: File | null;
  setNoDamageFile: (f: File | null) => void;
  pebFile: File | null;
  setPebFile: (f: File | null) => void;
  npeFile: File | null;
  setNpeFile: (f: File | null) => void;
  cooFile: File | null;
  setCooFile: (f: File | null) => void;
  fenderFile: File | null;
  setFenderFile: (f: File | null) => void;
  mooringReportFile: File | null;
  setMooringReportFile: (f: File | null) => void;
  mooringJobOrderFile: File | null;
  setMooringJobOrderFile: (f: File | null) => void;
}

export interface RkbmPnbpDocsSectionProps {
  order: OrderItem;
  sectionNumber: number;
  pnbpBarangFile: File | null;
  setPnbpBarangFile: (f: File | null) => void;
  pnbpPbmFile: File | null;
  setPnbpPbmFile: (f: File | null) => void;
}

export type PbmPnbpDocUrlKey =
  | "pnbpStsDocUrl"
  | "pnbpPengawasanDocUrl"
  | "pnbpAlatDocUrl"
  | "pnbpMotherVesselDocUrl";

export interface PbmPnbpDocConfig {
  label: string;
  nameKey:
    | "pnbpStsDocName"
    | "pnbpPengawasanDocName"
    | "pnbpAlatDocName"
    | "pnbpMotherVesselDocName";
  urlKey: PbmPnbpDocUrlKey;
}

export type PbmPnbpFiles = Partial<Record<PbmPnbpDocUrlKey, File | null>>;

export interface PbmPnbpDocsSectionProps {
  order: OrderItem;
  sectionNumber: number;
  portName: string;
  docs: readonly PbmPnbpDocConfig[];
  files: PbmPnbpFiles;
  onFileChange: (key: PbmPnbpDocUrlKey, file: File | null) => void;
}

export type RkbmPhaseFilter = "all" | "in_progress" | "completed";

export interface DeadlineInfo {
  formattedDate: string;
  badgeText?: string;
  badgeVariant?: "danger" | "warning" | "neutral";
}

export interface RkbmLocationTrackingCardProps {
  orders: OrderItem[];
  title?: string;
  showSearch?: boolean;
  maxRows?: number;
  onRefresh?: () => void;
  isLive?: boolean;
  lastSyncedAt?: string;
}

export interface UseUpdateRkbmModalProps {
  order: OrderItem;
  onClose: () => void;
  onSave: OperationalSaveHandler;
}

export type OperationalSectionTone = "slate" | "blue" | "emerald";

export interface OperationalSectionCardProps {
  title: string;
  icon: LucideIcon;
  tone?: OperationalSectionTone;
  headerRight?: ReactNode;
  bodyClassName?: string;
  children: ReactNode;
}

export interface OperationalTableStatusMeta {
  variant: BadgeVariant;
  label: string;
  actionTerm: string;
  isFinished: boolean;
  /** Order dibatalkan: hanya tombol Lihat Detail yang tampil */
  isCancelled?: boolean;
  /** Dikembalikan Finance ke Operasional: tombol Selesai menjadi "Selesaikan Revisi" */
  isRevision?: boolean;
}

export interface RkbmTriggerMeta {
  rkbmType: string;
  description: string;
  isSingleUnified: boolean;
  showMuatDoc: boolean;
  showBongkarDoc: boolean;
}

export interface FenderMooringDetectionMeta {
  detectedText: string;
  badgeText: string;
}

export interface TrackingHeaderAndFiltersProps {
  title: string;
  isLive: boolean;
  lastSyncedAt?: string;
  onRefresh?: () => void;
  showSearch: boolean;
  query: string;
  onQueryChange: (val: string) => void;
  phaseFilter: RkbmPhaseFilter;
  onPhaseFilterChange: (val: RkbmPhaseFilter) => void;
  locationFilter: string;
  onLocationFilterChange: (val: string) => void;
  totalCount: number;
  inProgressCount: number;
  completedCount: number;
  availableLocations: string[];
}

export interface LocationTrailBadgesProps {
  orderId: string;
  prefixKey: string;
  entries: LocationHistoryEntry[];
}

/** Satu pasangan TB + BG pada halaman tracking beserta rute perjalanannya */
export interface FleetTrackingItem {
  index: number;
  tugBoat: string;
  barge: string;
  entries: LocationHistoryEntry[];
  latest?: LocationHistoryEntry;
}

export interface TrackingOrderRowProps {
  order: OrderItem;
  /** Nomor urut baris (lanjut antarhalaman) */
  rowNumber: number;
  canUpdatePosition: boolean;
  onSelectOrder: (order: OrderItem) => void;
}
