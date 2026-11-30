import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { OrderStatus } from "@/types/jobs/jobTypes";

export interface DocumentViewerProps {
  url?: string | null;
  fileName?: string;
  title?: string;
  alt?: string;
  className?: string;
  heightClass?: string;
}

//////////////////////////////////////////////////////////////////////////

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

export interface ServiceBadgeProps {
  service?: string;
  size?: "sm" | "md";
  dot?: boolean;
  /** Tampilkan label ringkas (mis. "Jasa PBM") alih-alih nama layanan lengkap */
  short?: boolean;
  className?: string;
}

export interface StatusBadgeProps {
  status: OrderStatus | string;
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}

//////////////////////////////////////////////////////////////////////////

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "outline"
  | "ghost"
  | "light";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
}

//////////////////////////////////////////////////////////////////////////

export type KpiVariant = "default" | "success" | "warning" | "info";

export interface KpiCardProps {
  title?: string;
  label?: string; // alias untuk title
  value: string | number;
  subtitle?: string;
  description?: string; // alias untuk subtitle
  icon: LucideIcon;
  variant?: KpiVariant;
  className?: string;
}

//////////////////////////////////////////////////////////////////////////

export type StatCardVariant = "default" | "success" | "warning" | "info" | "purple";

export interface StatCardTrend {
  value: number | string;
  isPositive?: boolean;
  label?: string;
}

export interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: StatCardVariant;
  trend?: StatCardTrend;
  badge?: ReactNode;
  children?: ReactNode;
  className?: string;
}

//////////////////////////////////////////////////////////////////////////

