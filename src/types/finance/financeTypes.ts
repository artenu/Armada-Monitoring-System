import type { OrderItem } from "@/types";

// 3 Status Proses Siklus Finance sesuai MOM
export type BillingStatus =
  | "Siap Ditagihkan"
  | "Terkirim"
  | "Diterima"
  | "Lunas";

export type BillingTab =
  | "all"
  | "ready_to_bill"
  | "pending_payment"
  | "sent"
  | "received"
  | "paid";

export interface FinanceOrderFields {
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
  includePph23?: boolean;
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
  includePph23?: boolean;
  pph23Amount?: number;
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
  chargeUnit?: string; // "/MT" | "/Document" | "/Lumpsum"
  contractBasis?: "/MT" | "/Document" | "/Lumpsum"; // Basis Kontrak Utama (MOM 24 Nov 2026)
  pnbpBarangType?: "Gratis" | "Standar" | "Nominal" | string;
  pnbpPengawasanType?: "Gratis" | "Standar" | "Nominal" | string;
  pnbpBarangAmount?: number;
  pnbpPengawasanAmount?: number;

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
  onSave: (
    payload: InvoicePayload,
    paymentOption?: InvoicePaymentOption,
  ) => Promise<void> | void;
}

export interface InvoiceSlipModalProps {
  order: OrderItem;
  onClose: () => void;
}

export interface ConfirmPaymentModalProps {
  order: OrderItem;
  onClose: () => void;
  onConfirm: (
    paymentDate: string,
    paymentNotes: string,
  ) => Promise<void> | void;
}

export interface BillingFilterBarProps {
  activeTab: BillingTab;
  onTabChange: (tab: BillingTab) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalCount: number;
  stats: {
    readyToBillCount: number;
    sentCount: number;
    receivedCount: number;
    paidCount: number;
  };
}

export interface BillingTabConfig {
  id: BillingTab;
  label: string;
  activeClass: string;
}

export interface BillingTableProps {
  orders: OrderItem[];
  onSelectForInvoice: (order: OrderItem) => void;
  onSelectForPrint: (order: OrderItem) => void;
  onSelectForPay: (order: OrderItem) => void;
  onMarkAsReceived: (orderId: string) => void;
}
