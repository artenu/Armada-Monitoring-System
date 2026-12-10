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
  /** Jenis RKBM (Muat / Bongkar / Muat & Bongkar); dipakai label ringkas, mis. "RKBM Muat" */
  rkbmType?: string;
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


export interface FleetPairSummaryItem {
  tugBoat?: string;
  barge?: string;
  tonnage?: number;
}

export interface FleetPairsSummaryProps {
  pairs: FleetPairSummaryItem[];
  /** Teks bila belum ada armada */
  emptyLabel?: string;
  /** Tampilkan tonase per pasangan saat daftar dibuka */
  showTonnage?: boolean;
  className?: string;
}

export interface ActionMenuItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  disabled?: boolean;
  /** Alasan nonaktif, tampil kecil di bawah label */
  hint?: string;
  /** Aksi berbahaya (merah), mis. Batalkan Order */
  danger?: boolean;
  /** Garis pemisah di atas item ini */
  separated?: boolean;
  /** Teks kecil di kanan label, mis. "1/2" */
  badge?: string;
  hidden?: boolean;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Label aksesibilitas tombol pemicu, mis. "Aksi lain untuk JOB-2026-001" */
  label: string;
  align?: "start" | "end";
}
