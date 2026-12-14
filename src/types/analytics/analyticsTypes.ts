/** Respons GET /analytics/revenue. Pendapatan = DPP invoice (tanpa PPN, PPh 23, PNBP). */
export interface RevenueTotals {
  /** Ditagih, menurut tanggal invoice */
  billed: number;
  /** Sudah dibayar, menurut tanggal pembayaran invoice Lunas */
  collected: number;
  /** Bagian ditagih yang invoicenya belum Lunas */
  outstanding: number;
  invoiceCount: number;
  orderCount: number;
}

export interface RevenueSummary extends RevenueTotals {
  previousBilled: number;
  /** Persen vs periode sama tahun lalu; null bila tahun lalu 0 */
  growthPct: number | null;
  averagePerInvoice: number;
}

export interface RevenueMonth {
  month: number;
  billed: number;
  collected: number;
  invoiceCount: number;
  previousYearBilled: number;
}

export interface RevenueGroup extends RevenueTotals {
  key: string;
  label: string;
  /** Persen dari total ditagih periode ini */
  sharePct: number;
}

export interface RevenueAnalytics {
  year: number;
  month: number | null;
  currency: "IDR";
  availableYears: number[];
  summary: RevenueSummary;
  monthly: RevenueMonth[];
  byCustomer: RevenueGroup[];
  byService: RevenueGroup[];
  byLocation: RevenueGroup[];
}

export interface RevenueQuery {
  year?: number;
  month?: number;
}
