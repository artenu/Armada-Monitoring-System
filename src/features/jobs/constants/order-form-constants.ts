import type { OrderSectionTone } from "@/types/jobs/jobTypes";

export const ORDER_SECTION_TONE_CLASSES: Record<
  OrderSectionTone,
  {
    wrapper: string;
    header: string;
    icon: string;
    badge: string;
    divider: string;
  }
> = {
  red: {
    wrapper: "border-slate-200",
    header: "border-l-4 border-red-600 bg-slate-50/70",
    icon: "text-red-600",
    badge: "text-blue-700 bg-blue-50 border-blue-200",
    divider: "border-slate-100",
  },
  blue: {
    wrapper: "border-slate-200",
    header: "border-l-4 border-blue-600 bg-slate-50/70",
    icon: "text-blue-600",
    badge: "text-blue-700 bg-blue-50 border-blue-200",
    divider: "border-slate-100",
  },
  amber: {
    wrapper: "border-amber-200",
    header: "border-l-4 border-amber-500 bg-amber-50/70",
    icon: "text-amber-600",
    badge: "text-amber-800 bg-amber-100/60 border-amber-200",
    divider: "border-amber-100",
  },
  purple: {
    wrapper: "border-purple-200",
    header: "border-l-4 border-purple-600 bg-purple-50/70",
    icon: "text-purple-600",
    badge: "text-purple-800 bg-purple-100/60 border-purple-200",
    divider: "border-purple-100",
  },
  emerald: {
    wrapper: "border-emerald-200",
    header: "border-l-4 border-emerald-600 bg-emerald-50/70",
    icon: "text-emerald-600",
    badge: "text-emerald-800 bg-emerald-100/60 border-emerald-200",
    divider: "border-emerald-100",
  },
  cyan: {
    wrapper: "border-cyan-200",
    header: "border-l-4 border-cyan-600 bg-cyan-50/70",
    icon: "text-cyan-600",
    badge: "text-cyan-800 bg-cyan-100/60 border-cyan-200",
    divider: "border-cyan-100",
  },
  slate: {
    wrapper: "border-slate-200 overflow-hidden",
    header: "border-l-4 border-slate-700 bg-slate-50/70",
    icon: "text-slate-700",
    badge: "text-slate-600 bg-slate-100 border-slate-200",
    divider: "border-slate-100",
  },
};

export const CONTRACT_BANNER_TONE_CLASSES = {
  amber: {
    box: "bg-amber-50/70 border-amber-200",
    title: "text-amber-950",
    icon: "text-amber-600",
    body: "text-amber-800",
    missingBox: "text-amber-800",
  },
  purple: {
    box: "bg-purple-50/70 border-purple-200",
    title: "text-purple-950",
    icon: "text-purple-600",
    body: "text-purple-800",
    missingBox: "text-purple-800",
  },
  emerald: {
    box: "bg-emerald-50/70 border-emerald-200",
    title: "text-emerald-950",
    icon: "text-emerald-600",
    body: "text-emerald-800",
    missingBox:
      "text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200",
  },
  cyan: {
    box: "bg-cyan-50/70 border-cyan-200",
    title: "text-cyan-950",
    icon: "text-cyan-600",
    body: "text-cyan-800",
    missingBox:
      "text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200",
  },
};

export const RKBM_VOLUME_DIRECTION_CONFIG = {
  muat: {
    boxClass: "bg-amber-50/50 border-amber-200",
    dividerClass: "border-amber-200/80",
    iconClass: "text-amber-700",
    titleClass: "text-amber-950",
    subtitleClass: "text-amber-800",
    radioScheme: "amber" as const,
    title: "Parameter Tagihan RKBM Muat",
    unitField: "rkbmMuatChargeUnit" as const,
    feeField: "rkbmMuatFee" as const,
    qtyField: "rkbmMuatDocQty" as const,
    mtField: "rkbmMuatPerTon" as const,
    lumpsumField: "rkbmMuatLumpsum" as const,
    docLabel: "SK Muat",
    docPlaceholder: "350000",
    mtPlaceholder: "250",
  },
  bongkar: {
    boxClass: "bg-blue-50/50 border-blue-200",
    dividerClass: "border-blue-200/80",
    iconClass: "text-blue-700",
    titleClass: "text-blue-950",
    subtitleClass: "text-blue-800",
    radioScheme: "blue" as const,
    title: "Parameter Tagihan RKBM Bongkar",
    unitField: "rkbmBongkarChargeUnit" as const,
    feeField: "rkbmBongkarFee" as const,
    qtyField: "rkbmBongkarDocQty" as const,
    mtField: "rkbmBongkarPerTon" as const,
    lumpsumField: "rkbmBongkarLumpsum" as const,
    docLabel: "SK Bongkar",
    docPlaceholder: "500000",
    mtPlaceholder: "50",
  },
};

/** id bagian upload berkas Sales; useCreateOrderFiles scroll ke sini saat berkas wajib kosong */
export const ORDER_FILE_UPLOAD_SECTION_ID = "order-file-upload-section";
