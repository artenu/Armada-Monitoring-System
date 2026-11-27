import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import type { OrderStatus } from "@/types/jobs/jobTypes";
import {
  getServiceCategory,
  SERVICE_SHORT_LABELS,
  type ServiceCategory,
} from "@/data/service-constants";

export type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  icon?: LucideIcon;
  dot?: boolean;
  className?: string;
  title?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
};

const dotStyles: Record<BadgeVariant, string> = {
  neutral: "bg-slate-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-blue-500",
  purple: "bg-purple-500",
};

export const Badge = ({
  children,
  variant = "neutral",
  size = "md",
  icon: Icon,
  dot = false,
  className,
  title,
}: BadgeProps) => {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center border font-bold rounded-full select-none",
        size === "sm"
          ? "px-2 py-0.5 text-[10px] gap-1"
          : "px-2.5 py-0.5 text-[11px] gap-1.5",
        variantStyles[variant],
        className,
      )}>
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            dotStyles[variant],
          )}
        />
      )}
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};

// =========================================================================
// REUSABLE BADGE DOMAIN: SERVICE BADGE & STATUS BADGE
// =========================================================================

const SERVICE_BADGE_VARIANTS: Record<ServiceCategory, BadgeVariant> = {
  pbm: "success",
  rkbm: "warning",
  fender: "info",
  customs: "purple",
  other: "neutral",
};

const getServiceBadgeVariant = (service?: string): BadgeVariant =>
  SERVICE_BADGE_VARIANTS[getServiceCategory(service)];

const getStatusBadgeVariant = (status: OrderStatus | string): BadgeVariant => {
  switch (status) {
    case "Lunas":
      return "success";
    case "Siap Ditagihkan":
    case "Menunggu Pembayaran":
    case "Terkirim":
    case "Diterima":
      return "info";
    case "Proses Muat":
    case "Operational":
      return "warning";
    default:
      return "neutral";
  }
};

/**
 * Reusable Badge untuk Layanan Order (PBM, RKBM, Kepabeanan & COO)
 */
export const ServiceBadge = ({
  service,
  size = "sm",
  dot = false,
  short = false,
  className,
}: {
  service?: string;
  size?: "sm" | "md";
  dot?: boolean;
  /** Tampilkan label ringkas (mis. "Jasa PBM") alih-alih nama layanan lengkap */
  short?: boolean;
  className?: string;
}) => {
  const category = getServiceCategory(service);
  const label =
    short && category !== "other"
      ? SERVICE_SHORT_LABELS[category]
      : service || "Layanan Belum Ditentukan";

  return (
    <Badge
      variant={getServiceBadgeVariant(service)}
      size={size}
      dot={dot}
      className={className}>
      {label}
    </Badge>
  );
};

/**
 * Reusable Badge untuk Status Order (Lunas, Siap Ditagihkan, Proses Muat, dll)
 */
export const StatusBadge = ({
  status,
  size = "sm",
  dot = true,
  className,
}: {
  status: OrderStatus | string;
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}) => (
  <Badge
    variant={getStatusBadgeVariant(status)}
    size={size}
    dot={dot}
    className={className}>
    {status}
  </Badge>
);
