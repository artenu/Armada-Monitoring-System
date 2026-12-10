import type { OrderItem } from "@/types/jobs/jobTypes";

export interface CompletePairSummary {
  label: string;
  finalDsr: number | null;
  estimate?: number;
}

export interface BuildCompleteConfirmParams {
  order: OrderItem;
  actionTerm: string;
  dateLabel: string;
  completeDate: string;
  /** undefined = Final DSR dikosongkan (RKBM) */
  totalFinalDsr?: number;
  totalEstimate: number;
  pairs: CompletePairSummary[];
  /** Fender & Mooring: Final DSR bukan tonase muatan, tidak dibandingkan */
  compareWithEstimate: boolean;
}
