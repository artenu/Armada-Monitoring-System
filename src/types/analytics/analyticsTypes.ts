/** Respons GET /analytics/revenue. Berbasis job selesai; nilai = Rincian Tagihan Jasa (tanpa PPN, PPh 23, PNBP). */
export interface RevenueTotals {
  /** Total nilai jasa job selesai, menurut Tanggal Selesai Aktual */
  billed: number;
  /** Bagian nilai jasa yang invoicenya sudah Lunas */
  collected: number;
  /** Nilai jasa yang belum Lunas, termasuk job yang belum ditagih */
  outstanding: number;
  invoiceCount: number;
  orderCount: number;
}

export interface RevenueSummary extends RevenueTotals {
  previousBilled: number;
  /** Persen vs periode sama tahun lalu; null bila tahun lalu 0 */
  growthPct: number | null;
  /** Job selesai yang belum punya invoice */
  uninvoicedOrderCount: number;
  /** Tarif kontrak / kurs USD belum ada: nilainya belum bisa dihitung */
  unpricedOrderCount: number;
}

export interface RevenueMonth {
  month: number;
  billed: number;
  collected: number;
  invoiceCount: number;
  orderCount: number;
  previousYearBilled: number;
}

export interface RevenueGroup extends RevenueTotals {
  key: string;
  label: string;
  /** Persen dari total nilai jasa periode ini */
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
