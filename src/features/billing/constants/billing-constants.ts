import type { BadgeVariant } from "@/types/components/ui/uiTypes";
import type {
  InvoiceStatus,
  SummaryKpiTone,
} from "@/types/finance/financeTypes";
import type { BillingSortKey } from "../utils/billing-table-utils";

/** Satuan tagihan yang dipakai order dan kontrak. */
export const CHARGE_UNIT = {
  PER_TON: "/MT",
  PER_DOC: "/Document",
  LUMPSUM: "/Lumpsum",
} as const;

/** Tarif PPN 11%. */
/** Jatuh tempo bawaan invoice: N hari dari tanggal terbit */
export const DEFAULT_INVOICE_DUE_DAYS = 30;

export const PPN_RATE = 0.11;

export const BILLING_ENTITY_PROFILES = {
  gsb: {
    companyUpper: "PT GAPURA SEGARA BORNEO",
    companyTitle: "PT Gapura Segara Borneo",
    tagline: "PERUSAHAAN BONGKAR MUAT (PBM), FENDER & MOORING",
    address:
      "Jl. Sultan Alimuddin No 89 Gang Persemaian 2 Kel. Selili, Samarinda",
    bankName: "BRI",
    accountNo: "05200.1000.330.562",
    bankBranch: "KCP Sunrise Garden Jakarta",
    approverName: "Eva Ari",
    defaultTerms: "C.O.D",
  },
  ali: {
    companyUpper: "PT ARMADA LOGISTIK INDONESIA",
    companyTitle: "PT Armada Logistik Indonesia",
    tagline: "RKBM, PENGURUSAN KEPABEANAN (PPJK) & LOGISTIK MARITIM",
    address:
      "Gd. Grand Slipi Tower Lt. 5 Unit F, Jl. Letjend S Parman Kav 22-24, Jakarta Barat",
    bankName: "BRI",
    accountNo: "03790.1001.608.303",
    bankBranch: "KC Jakarta Daan Mogot",
    approverName: "Veronika Rettob",
    defaultTerms: "Net 30",
  },
} as const;

export const BILLING_SUMMARY_COMPANY_HEADER = {
  companyUpper: "PT GAPURA SEGARA BORNEO",
  servicesTagline: "PBM, LOGISTIK MARITIM, RKBM, FENDER & MOORING, KEPABEANAN",
  locationLabel: "Kawasan Muara Berau / Samarinda, Kalimantan Timur",
  reportTitle: "REKAPITULASI STATUS PENAGIHAN",
} as const;

export const SUMMARY_KPI_TONE_CLASSES: Record<
  SummaryKpiTone,
  { card: string; label: string; icon: string }
> = {
  amber: {
    card: "bg-amber-50/80 border-amber-200",
    label: "text-amber-900",
    icon: "text-amber-600",
  },
  blue: {
    card: "bg-blue-50/80 border-blue-200",
    label: "text-blue-900",
    icon: "text-blue-600",
  },
  emerald: {
    card: "bg-emerald-50/80 border-emerald-200",
    label: "text-emerald-900",
    icon: "text-emerald-600",
  },
};

/** Warna badge nomor invoice per status */
export const INVOICE_STATUS_VARIANTS: Record<InvoiceStatus, BadgeVariant> = {
  Terkirim: "info",
  Diterima: "purple",
  Lunas: "success",
  Batal: "danger",
};

export const SUMMARY_REPORT_STATUS_VARIANTS: Record<string, BadgeVariant> = {
  Lunas: "success",
  Diterima: "neutral",
  Terkirim: "info",
  "Menunggu Pembayaran": "info",
  "Siap Ditagihkan": "warning",
};

/** Kolom data yang bisa diurutkan, sesuai urutan tampil */
export const BILLING_COLUMNS: { key: BillingSortKey; label: string }[] = [
  { key: "completed", label: "Order ID & Selesai" },
  { key: "customer", label: "Customer" },
  { key: "armada", label: "Kapal & Tongkang" },
  { key: "tonnage", label: "Final DSR (MT)" },
  { key: "invoiceNo", label: "No. Invoice & Berkas" },
  { key: "reimbursement", label: "Reimbursement" },
  { key: "total", label: "Total Tagihan" },
  { key: "status", label: "Status & Riwayat Invoice" },
];
