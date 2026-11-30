import type { ServiceCategory } from "@/data/service-constants";
import type { RadioProps } from "@/types/components/forms/formsTypes";
import type {
  BadgeVariant,
  ButtonSize,
  ButtonVariant,
  KpiVariant,
  StatCardVariant,
} from "@/types/components/ui/uiTypes";

export const BADGE_VARIANT_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
};

export const BADGE_DOT_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-blue-500",
  purple: "bg-purple-500",
};

export const SERVICE_BADGE_VARIANTS: Record<ServiceCategory, BadgeVariant> = {
  pbm: "success",
  rkbm: "warning",
  fender: "info",
  customs: "purple",
  other: "neutral",
};

export const BUTTON_VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-xs focus:ring-red-200",
  secondary:
    "bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white shadow-xs focus:ring-slate-300",
  success:
    "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-xs focus:ring-emerald-200",
  danger:
    "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 focus:ring-red-100",
  outline:
    "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-slate-200",
  ghost:
    "bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:ring-slate-100",
  light:
    "bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 border border-slate-200/80 focus:ring-slate-200",
};

export const BUTTON_SIZE_STYLES: Record<ButtonSize, string> = {
  xs: "px-2 py-0.5 text-[11px] rounded-md gap-1",
  sm: "px-2.5 py-1 text-xs rounded-lg gap-1.5",
  md: "px-3.5 py-2 text-xs sm:text-sm rounded-xl gap-2",
  lg: "px-5 py-2.5 text-sm sm:text-base rounded-xl gap-2.5",
};

export const KPI_VARIANT_STYLES: Record<
  KpiVariant,
  { card: string; title: string; iconBox: string; value: string; sub: string }
> = {
  default: {
    card: "border-slate-200/80",
    title: "text-slate-500",
    iconBox: "bg-slate-100 text-slate-700",
    value: "text-slate-900",
    sub: "text-slate-400",
  },
  success: {
    card: "border-emerald-200/80",
    title: "text-emerald-700",
    iconBox: "bg-emerald-50 text-emerald-600",
    value: "text-emerald-700",
    sub: "text-emerald-600/80",
  },
  warning: {
    card: "border-amber-200/80",
    title: "text-amber-700",
    iconBox: "bg-amber-50 text-amber-600",
    value: "text-amber-700",
    sub: "text-amber-600/80",
  },
  info: {
    card: "border-blue-200/80",
    title: "text-blue-700",
    iconBox: "bg-blue-50 text-blue-600",
    value: "text-blue-700",
    sub: "text-blue-600/80",
  },
};

export const STAT_VARIANT_STYLES: Record<
  StatCardVariant,
  { card: string; icon: string; val: string }
> = {
  default: {
    card: "border-slate-200/80 hover:border-slate-300",
    icon: "bg-slate-100 text-slate-700",
    val: "text-slate-900",
  },
  success: {
    card: "border-emerald-200/80 hover:border-emerald-300",
    icon: "bg-emerald-50 text-emerald-600",
    val: "text-emerald-700",
  },
  warning: {
    card: "border-amber-200/80 hover:border-amber-300",
    icon: "bg-amber-50 text-amber-600",
    val: "text-amber-700",
  },
  info: {
    card: "border-blue-200/80 hover:border-blue-300",
    icon: "bg-blue-50 text-blue-600",
    val: "text-blue-700",
  },
  purple: {
    card: "border-purple-200/80 hover:border-purple-300",
    icon: "bg-purple-50 text-purple-600",
    val: "text-purple-700",
  },
};

type RadioColorScheme = NonNullable<RadioProps["colorScheme"]>;

export const RADIO_COLOR_STYLES: Record<
  RadioColorScheme,
  { radio: string; cardActive: string; explicitChecked: string }
> = {
  amber: {
    radio: "text-amber-600 focus:ring-amber-500 accent-amber-600",
    cardActive:
      "has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50/40",
    explicitChecked: "border-amber-400 bg-amber-50/40",
  },
  red: {
    radio: "text-red-600 focus:ring-red-500 accent-red-600",
    cardActive: "has-[:checked]:border-red-400 has-[:checked]:bg-red-50/40",
    explicitChecked: "border-red-400 bg-red-50/40",
  },
  emerald: {
    radio: "text-emerald-600 focus:ring-emerald-500 accent-emerald-600",
    cardActive:
      "has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-50/40",
    explicitChecked: "border-emerald-400 bg-emerald-50/40",
  },
  blue: {
    radio: "text-blue-600 focus:ring-blue-500 accent-blue-600",
    cardActive: "has-[:checked]:border-blue-400 has-[:checked]:bg-blue-50/40",
    explicitChecked: "border-blue-400 bg-blue-50/40",
  },
  purple: {
    radio: "text-purple-600 focus:ring-purple-500 accent-purple-600",
    cardActive:
      "has-[:checked]:border-purple-400 has-[:checked]:bg-purple-50/40",
    explicitChecked: "border-purple-400 bg-purple-50/40",
  },
};
