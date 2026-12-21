import { cn } from "@/utils/cn";
import type {
  BadgeProps,
  BadgeVariant,
  ServiceBadgeProps,
  StatusBadgeProps,
} from "@/types/components/ui/uiTypes";
import type { OrderStatus } from "@/types/jobs/jobTypes";
import {
  getServiceCategory,
  getServiceDisplayLabel,
  SERVICE_SHORT_LABELS,
} from "@/data/service-constants";
import {
  BADGE_DOT_STYLES,
  BADGE_VARIANT_STYLES,
  SERVICE_BADGE_VARIANTS,
} from "@/constants/ui-constants";

export type { BadgeVariant, BadgeProps, ServiceBadgeProps, StatusBadgeProps };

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
        BADGE_VARIANT_STYLES[variant],
        className,
      )}>
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            BADGE_DOT_STYLES[variant],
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
    case "Selesai Muat":
    case "Operational":
      return "warning";
    case "Perlu Revisi":
    case "Dibatalkan":
      return "danger";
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
  rkbmType,
  className,
}: ServiceBadgeProps) => {
  const category = getServiceCategory(service);
  const label =
    short && rkbmType !== undefined
      ? getServiceDisplayLabel(service, rkbmType)
      : short && category !== "other"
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
}: StatusBadgeProps) => (
  <Badge
    variant={getStatusBadgeVariant(status)}
    size={size}
    dot={dot}
    className={className}>
    {status}
  </Badge>
);
