import type { LucideIcon } from "lucide-react";
import type { OrderItem } from "@/types";
import type { MasterItem } from "@/types/master/master-data";

export interface PnbpQuoteLine {
  key: "barang" | "jasaPbm" | "alatBerat" | string;
  label: string;
  ratePerTon: number;
  tonnage: number;
  amount: number;
  /** Keterangan tarif untuk baris non per-MT (mis. alat berat: "20% × Rp 154.500.000, ...") */
  rateLabel?: string;
}

export interface PnbpQuoteResponse {
  applicable: boolean;
  free: boolean;
  freeReason?: "Jetty Private" | "BUP (PTB)" | string;
  hasMasterRate: boolean;
  portName: string;
  lines: PnbpQuoteLine[];
  total: number;
}

export interface PnbpQuoteRequest {
  service: string;
  activityType?: string;
  tonnage: number;
  pod?: string;
  pol?: string;
  kegiatanLokasi?: string;
  customer: string;
  endUser?: string;
  polJettyType?: string;
  shipmentType?: string;
}

// 3 Status Proses Siklus Finance sesuai MOM
export type BillingStatus =
  | "Siap Ditagihkan"
  | "Terkirim"
  | "Diterima"
  | "Lunas";

export type InvoiceStatus = "Terkirim" | "Diterima" | "Lunas" | "Batal";

export interface OrderInvoiceSummary {
  id: string;
  invoiceNo: string;
  billTo: string;
  status: InvoiceStatus;
  invoiceDate: string | null;
  grandTotal: number;
  /** Bagian order ini di invoice (untuk invoice gabungan = sebagian dari grandTotal) */
  orderTotal?: number;
  /** true = invoice gabungan beberapa order RKBM (17 Des 2026) */
  combined?: boolean;
  /** Semua No. JOB di invoice ini */
  orderNos?: string[];
}

/** Bagian satu order di invoice gabungan */
export interface InvoiceOrderShare {
  orderNo: string;
  jasaAmount: number;
  ppnAmount: number;
  pnbpAmount: number;
  grandTotal: number;
}

/** Satu baris di GET /billing/orders/:id/combinable */
export interface CombinableOrder {
  orderNo: string;
  status: string;
  customer: string;
  vessel: string | null;
  service: string;
  rkbmType: string | null;
  /** Tanggal Pekerjaan (YYYY-MM-DD); invoice gabungan hanya untuk tanggal yang sama */
  startDate: string | null;
  /** Deskripsi baris invoice, mis. "Jasa Pengurusan RKBM Muat TB A / BG B (JOB-...)" */
  description: string;
  tonnage: number;
  /** Nilai jasa dari tarif kontrak (dihitung server) */
  jasaAmount: number;
  /** false = tarif kontrak tidak ditemukan, order tidak bisa dipilih */
  priced: boolean;
  pnbpAmount: number;
  /** No. invoice yang sudah memuat PNBP order ini */
  pnbpBilledIn: string | null;
  actualCompleteDate: string | null;
}

export interface CombinableOrdersResponse {
  orderNo: string;
  /** true = ada minimal 2 order (termasuk order ini) yang bisa digabung */
  eligible: boolean;
  reason?: string;
  /** Order ini selalu di urutan pertama */
  orders: CombinableOrder[];
}

export interface CreateCombinedInvoicePayload {
  orderNos: string[];
  invoiceNo: string;
  invoiceDate: string;
  dueDate?: string;
  billTo?: string;
  billedToAddress?: string;
  invoiceTerms?: string;
  includePnbp?: boolean;
  invoiceDocUrl?: string;
  invoiceDocName?: string;
}

export interface InvoiceLineItemPayload {
  itemCode?: string;
  description: string;
  qty: number;
  unit?: string;
  unitPrice: number;
  amount?: number;
}

export interface InvoiceDetail {
  id: string;
  invoiceNo: string;
  orderNo: string;
  billTo: string;
  status: InvoiceStatus;
  invoiceDate: string | null;
  dueDate: string | null;
  currency: string;
  items: InvoiceLineItemPayload[];
  subtotal: number;
  discount: number;
  ppnRate: number;
  ppnAmount: number;
  /** Potongan PPh 23, hanya ada di invoice sebelum 15 Des 2026 */
  includePph23: boolean;
  pph23Amount: number;
  totalJasa: number;
  pnbpAmount: number;
  grandTotal: number;
  sentDate: string | null;
  receivedDate: string | null;
  paymentDate: string | null;
  paymentNotes?: string | null;
  cancelledAt: string | null;
  cancelReason?: string | null;
  createdAt: string;
  billedToAddress?: string;
  invoiceTerms?: string;
  invoiceDocUrl?: string;
  invoiceDocName?: string;
  /** true = invoice gabungan beberapa order RKBM */
  combined?: boolean;
  /** Bagian tiap order (invoice biasa: satu baris) */
  orders?: InvoiceOrderShare[];
}

export interface CreateOrderInvoicePayload {
  invoiceNo: string;
  invoiceDate: string;
  dueDate?: string;
  billTo?: string;
  billedToAddress?: string;
  invoiceTerms?: string;
  items?: InvoiceLineItemPayload[];
  itemDescription?: string;
  subtotal?: number;
  discount?: number;
  includePnbp?: boolean;
  contractNo?: string;
  chargeUnit?: string;
  ratePerTon?: number;
  kursFinal?: number;
  pbmUsdRatePerTon?: number;
  rkbmFee?: number;
  kepabeananFee?: number;
  cooFee?: number;
  fenderFee?: number;
  mooringFee?: number;
  fenderMooringFee?: number;
  invoiceDocUrl?: string;
  invoiceDocName?: string;
}

export interface InvoiceNumberCheckResult {
  available: boolean;
  message: string;
  usedBy?: {
    invoiceId: string;
    orderNo: string;
  };
}

export type BillingTab =
  | "all"
  | "ready_to_bill"
  | "pending_payment"
  | "sent"
  | "received"
  | "paid"
  | "revision";

export interface FinanceOrderFields {
  invoices?: OrderInvoiceSummary[];
  invoiceNo?: string;
  noDebitNote?: string;
  invoiceDate?: string;
  dueDate?: string;
  invoiceTerms?: string;
  billedTo?: string;
  billedToAddress?: string;
  rateType?: "Contract" | "Spot";
  ratePerTon?: number;
  kursFinal?: number;
  pbmUsdRatePerTon?: number;
  subtotalJasa?: number;
  subtotalInvoice?: number;
  additionalFee?: number;
  rkbmFee?: number;
  kepabeananFee?: number;
  cooFee?: number;
  ppnAmount?: number;
  pph23Amount?: number;
  pnbpBarangAmount?: number;
  pnbpPengawasanAmount?: number;
  pnbpJasaPbmAmount?: number;
  pnbpAlatBeratAmount?: number;
  totalPnbpReimbursement?: number;
  totalInvoice?: number;
  invoiceDocUrl?: string;
  invoiceDocName?: string;
  accurateSyncNotes?: string;
  sentDate?: string;
  receivedDate?: string;
  paymentDate?: string;
  paymentNotes?: string;
  fenderFee?: number;
  mooringFee?: number;
  fenderMooringFee?: number;
  contractNo?: string;
  chargeUnit?: string;
}

export interface InvoicePayload {
  invoiceNo: string;
  noDebitNote?: string;
  invoiceDate: string;
  dueDate: string;
  invoiceTerms?: string;
  billedTo?: string;
  billedToAddress?: string;
  ratePerTon: number;
  kursFinal?: number;
  pbmUsdRatePerTon?: number;
  additionalFee?: number;
  rkbmFee?: number;
  kepabeananFee?: number;
  cooFee?: number;
  subtotalJasa?: number;
  subtotalInvoice?: number;
  ppnAmount: number;
  pnbpBarangAmount?: number;
  pnbpPengawasanAmount?: number;
  pnbpJasaPbmAmount?: number;
  pnbpAlatBeratAmount?: number;
  totalPnbpReimbursement?: number;
  totalInvoice: number;
  invoiceDocUrl?: string;
  invoiceDocName?: string;
  accurateSyncNotes?: string;
  fenderFee?: number;
  mooringFee?: number;
  fenderMooringFee?: number;
  contractNo?: string;
  chargeUnit?: string;
}

// Data Kontrak Tarif per Customer (Lengkap dengan ID, Catatan, & Status)
// Data Kontrak Tarif per Layanan & Lokasi Sesuai MOM 11 Nov 2026
// Data Kontrak Tarif per Layanan & Lokasi Sesuai MOM 11 & 16 Nov 2026
export interface PbmCargoTieredRate {
  enabled: boolean;
  thresholdTon: number;
  intlAboveOrEqualUsdPerTon?: number;
  intlBelowUsdPerTon?: number;
  domestikAboveOrEqualIdrPerTon?: number;
  domestikBelowIdrPerTon?: number;
}

export interface ContractLocationRate {
  id: string;
  location: string;
  currency?: "IDR" | "USD";
  rkbmMuatPerTon?: number;
  rkbmMuatPerDoc?: number;
  rkbmMuatLumpsum?: number;
  rkbmBongkarPerTon?: number;
  rkbmBongkarPerDoc?: number;
  rkbmBongkarLumpsum?: number;
  pbmRatePerTon?: number;
  pbmRatePerDoc?: number;
  pbmRateLumpsum?: number;
  pbmCargoTiered?: PbmCargoTieredRate;
  kepabeananPerTon?: number;
  kepabeananFee?: number;
  kepabeananLumpsum?: number;
  cooPerTon?: number;
  cooFee?: number;
  cooLumpsum?: number;
  notes?: string;
}

export interface CustomerContractRate {
  id?: string;
  contractNo?: string; // MOM 16 Nov: Nomor Kontrak Manual
  customerId: string;
  customerName: string;
  endCustomer?: string; // MOM 25 Nov Poin 9: Default End Customer / End User
  service?: string;
  location?: string;
  currency?: "IDR" | "USD";
  usdExchangeRate?: number;
  locationRates?: ContractLocationRate[]; // MOM 25 Nov Poin 6: Variasi tarif per lokasi (mis. Jetty ADP vs Muara Berau)

  // Periode Kontrak (MOM 16 Nov)
  startDate?: string;
  endDate?: string;
  isPermanent?: boolean; // Berlaku Selamanya

  // Jasa PBM & Satuan Charge (MOM 23 Nov: Tarif Per MT, Per Doc, Lumpsum)
  pbmRatePerTon?: number;
  pbmEksporUsdPerTon?: number;
  pbmRatePerDoc?: number;
  pbmRateLumpsum?: number;
  pbmCargoTiered?: PbmCargoTieredRate;
  chargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"
  contractBasis?: "/MT" | "/Document" | "/Lumpsum"; // Basis Kontrak Utama (MOM 24 Nov 2026)

  // Jasa RKBM (MOM 23 Nov: Muat & Bongkar ditentukan per MT, per Doc, dan Lumpsum)
  rkbmBongkarFee?: number;
  rkbmBongkarPerTon?: number;
  rkbmBongkarPerDoc?: number;
  rkbmBongkarLumpsum?: number;
  rkbmBongkarChargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"
  rkbmMuatPrivateFee?: number;
  rkbmMuatPublicFee?: number;
  rkbmMuatPerTon?: number;
  rkbmMuatPerDoc?: number;
  rkbmMuatLumpsum?: number;
  rkbmMuatChargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"

  // Jasa Fender & Mooring (MOM 16 Nov: dipisah)
  fenderMooringFee?: number;
  fenderFee?: number;
  mooringFee?: number;

  // Jasa Kepabeanan & COO
  kepabeananFee?: number;
  kepabeananPerTon?: number;
  kepabeananPerDoc?: number;
  kepabeananLumpsum?: number;
  kepabeananChargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"
  cooFee?: number;
  cooPerTon?: number;
  cooPerDoc?: number;
  cooLumpsum?: number;
  cooChargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"

  invoiceDocUrl?: string;
  invoiceDocName?: string;
  notes?: string;
  status?: "Aktif" | "Nonaktif";
}

export interface InvoicePaymentOption {
  markAsPaid: boolean;
  paymentDate: string;
  paymentNotes: string;
}

export interface ProcessInvoiceModalProps {
  order: OrderItem;
  onClose: () => void;
  onSave?: (
    payload: InvoicePayload,
    paymentOption?: InvoicePaymentOption,
  ) => Promise<void> | void;
  onOrderUpdated?: () => Promise<void> | void;
  /** Langsung tampilkan proforma begitu nominal selesai dihitung */
  openProforma?: boolean;
}

export interface InvoiceSlipModalProps {
  order: OrderItem;
  onClose: () => void;
  /** Isi untuk mencetak proforma satu invoice gabungan (semua order di dalamnya) */
  combinedGroup?: CombinedInvoiceGroup;
  /** Proforma order-order yang akan digabung, sebelum invoice gabungan terbit */
  combinedDraft?: CombinedProformaDraft;
}

/** Nominal invoice gabungan yang sedang disusun di modal Upload Invoice */
export interface CombinedProformaDraft {
  rows: CombinableOrder[];
  includePnbp: boolean;
  subtotalJasa: number;
  ppn: number;
  totalPnbp: number;
  grandTotal: number;
  invoiceNo?: string;
  invoiceDate?: string;
  dueDate?: string;
}

/** Isi proforma yang siap ditampilkan & dicetak, apa pun sumbernya */
export interface ProformaContent {
  invoiceNo?: string;
  invoiceDate?: string;
  dueDate?: string;
  barges?: string;
  /** null = rincian masih dimuat dari server */
  lineItems: InvoiceSlipLineItem[] | null;
  subtotalJasa: number;
  ppn: number;
  pph23: number;
  totalPnbp: number;
  grandTotal: number;
  /** Order untuk rincian PNBP di footer (jumlah semua order jika gabungan) */
  footerOrder: OrderItem;
  /** false = rincian PNBP per jenis tidak tersedia, hanya totalnya */
  showPnbpBreakdown: boolean;
}

export interface ProformaDocumentProps {
  order: OrderItem;
  content: ProformaContent;
}

export interface InvoiceSummaryReportModalProps {
  orders: OrderItem[];
  onClose: () => void;
}

/** Perkiraan nilai jasa order yang belum ditagih (dihitung server dari tarif kontrak) */
export interface ServiceEstimate {
  orderNo: string;
  /** Nilai jasa sebelum PPN & PNBP; 0 bila belum bisa dihitung */
  amount: number;
  /** false = tarif kontrak atau kurs USD belum ada */
  priced: boolean;
}

export interface InvoiceSummaryReportData {
  /** Perkiraan nilai jasa per order belum di-invoice; null = belum bisa dihitung */
  estimates: Record<string, number | null>;
  /** Jumlah order belum di-invoice yang nilainya belum bisa dihitung */
  unpricedCount: number;
  uninvoicedOrders: OrderItem[];
  invoicedOrders: OrderItem[];
  paidOrders: OrderItem[];
  totalUninvoicedCount: number;
  totalUninvoicedEstimated: number;
  totalInvoicedCount: number;
  totalInvoicedAmount: number;
  totalPaidAmount: number;
  todayStr: string;
}

export interface ConfirmPaymentModalProps {
  order: OrderItem;
  onClose: () => void;
  onConfirm: (
    paymentDate: string,
    paymentNotes: string,
  ) => Promise<void> | void;
}

/** Filter jenis invoice di Job Finance */
export type BillingInvoiceKind = "all" | "combined" | "single";

export interface BillingFilterBarProps {
  activeTab: BillingTab;
  onTabChange: (tab: BillingTab) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  /** Jumlah baris tabel per tab (invoice gabungan dihitung satu) */
  tabCounts: Record<BillingTab, number>;
  invoiceKind: BillingInvoiceKind;
  onInvoiceKindChange: (kind: BillingInvoiceKind) => void;
  /** Jumlah invoice gabungan aktif */
  combinedCount: number;
}

/** Beberapa order yang ditagih dalam satu invoice gabungan aktif */
export interface CombinedInvoiceGroup {
  invoice: OrderInvoiceSummary;
  /** Urut sesuai invoice; order pertama = order utama */
  orders: OrderItem[];
  totalDsr: number;
  totalPnbp: number;
}

/** Satu baris tabel Job Finance: satu order, atau satu invoice gabungan */
export interface BillingRow {
  key: string;
  /** Order utama; aksi baris (Diterima, Lunas, …) dijalankan untuk order ini */
  order: OrderItem;
  combined?: CombinedInvoiceGroup;
}

export interface BillingTabConfig {
  id: BillingTab;
  label: string;
  activeClass: string;
}

export interface BillingTableProps {
  rows: BillingRow[];
  onSelectForInvoice: (order: OrderItem) => void;
  /** Cetak proforma; `combinedGroup` diisi untuk baris invoice gabungan */
  onSelectForPrint: (
    order: OrderItem,
    combinedGroup?: CombinedInvoiceGroup,
  ) => void;
  onSelectForPay: (order: OrderItem) => void;
  onViewDocuments: (order: OrderItem) => void;
  onViewHistory: (order: OrderItem) => void;
  onViewCombined: (group: CombinedInvoiceGroup) => void;
  onReturnOrder: (order: OrderItem) => void;
  onMarkAsReceived: (orderId: string) => void;
}

/** Aksi per baris tabel Job Finance (semua props BillingTable kecuali data) */
export type BillingRowHandlers = Omit<BillingTableProps, "rows">;

export type SummaryKpiTone = "amber" | "blue" | "emerald";

export interface SummaryKpiCardProps {
  title: string;
  amount: number;
  subtitle: string;
  icon: LucideIcon;
  tone: SummaryKpiTone;
}

export interface InvoiceSummaryTableProps {
  sectionIndex: 1 | 2;
  title: string;
  dotColorClass: string;
  countLabel: string;
  mode: "uninvoiced" | "invoiced";
  orders: OrderItem[];
  /** Perkiraan nilai jasa per order (mode "uninvoiced"); null = belum bisa dihitung */
  estimates?: Record<string, number | null>;
}

export interface InvoiceSlipLineItem {
  key: string;
  code: string;
  description: string;
  subDescription?: string;
  italic?: boolean;
  muted?: boolean;
  volumeText: string;
  unitPriceText: string;
  amount: number;
}

export interface InvoiceSlipTotalsFooterProps {
  order: OrderItem;
  isGsbEntity: boolean;
  subtotalJasa: number;
  ppn: number;
  pph23: number;
  totalPnbp: number;
  grandTotal: number;
  /** Default true. false = hanya Total Reimbursement tanpa rincian per jenis PNBP */
  showPnbpBreakdown?: boolean;
}

export interface ProcessInvoiceSummaryBannerProps {
  order: OrderItem;
  tonase: number;
  contract?: CustomerContractRate;
  customerInfo?: MasterItem;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  invoiceTerms: string;
}

export interface ProcessInvoiceKursSectionProps {
  pbmUsdRatePerTon: number;
  kursFinalInput: string;
  setKursFinalInput: (val: string) => void;
  kursFinal: number;
  isLoadingLiveKurs: boolean;
  onRefreshLiveKurs: () => void;
  jasaPbm: number;
  ratePerTon: number;
  tonase: number;
}

export interface ProcessInvoiceFeeBreakdownProps {
  order: OrderItem;
  tonase: number;
  location: string;
  isPbm: boolean;
  isRkbm: boolean;
  isCustoms: boolean;
  isFenderMooring: boolean;
  kursFinal: number;
  pbmUsdRatePerTon: number;
  ratePerTon: number;
  jasaPbm: number;
  rkbmFee: number;
  kepabeananFee: number;
  cooFee: number;
  customsDocQty?: number;
  customsUnit?: string;
  customsCooUnit?: string;
  isCustomsContractMissing?: boolean;
  fenderFee: number;
  mooringFee: number;
  fenderMooringFee: number;
  subtotalJasa: number;
  ppn: number;
  totalJasaNetto: number;
  pnbpQuote: PnbpQuoteResponse;
  pnbpLoading?: boolean;
  pnbpError?: boolean;
  includePnbp?: boolean;
  existingPnbpInvoiceNo?: string;
  totalPnbp: number;
  grandTotal: number;
}

export interface UploadedInvoiceLinkProps {
  url?: string;
  name?: string;
}

export interface BillingAmountRowProps {
  label: string;
  value: string;
  valueClassName?: string;
  labelClassName?: string;
  indent?: boolean;
  strong?: boolean;
  dividerClassName?: string;
}

export interface BillingStatusBadgeProps {
  status: string;
  hasInvoice: boolean;
}
