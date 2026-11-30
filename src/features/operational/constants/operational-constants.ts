import type { OperationalSectionTone } from "@/types/Operational/operationalTypes";

export const DEFAULT_OPERATIONAL_AGENT = "PT DUTA LINTAS SAMUDERA";

export const OPERATIONAL_SECTION_TONES: Record<
  OperationalSectionTone,
  {
    wrapper: string;
    header: string;
    icon: string;
    divider: string;
  }
> = {
  slate: {
    wrapper: "border-slate-200",
    header: "border-l-4 border-slate-700 bg-slate-50/80",
    icon: "text-slate-500",
    divider: "border-slate-100",
  },
  blue: {
    wrapper: "border-slate-200",
    header: "border-l-4 border-blue-600 bg-slate-50/80",
    icon: "text-blue-600",
    divider: "border-slate-100",
  },
  emerald: {
    wrapper: "border-emerald-200",
    header: "border-l-4 border-emerald-600 bg-emerald-50/70",
    icon: "text-emerald-600",
    divider: "border-emerald-100",
  },
};

export const RKBM_TRIGGER_TYPE_DESCRIPTIONS: Record<string, string> = {
  "Muat & Bongkar": "RKBM Muat & Bongkar (Wajib 2 Dokumen)",
  "Muat / Bongkar": "RKBM Muat / Bongkar (Wajib 1 Dokumen)",
  Bongkar: "RKBM Bongkar Saja (Wajib 1 Dokumen)",
  Muat: "RKBM Muat Saja (Wajib 1 Dokumen)",
};
