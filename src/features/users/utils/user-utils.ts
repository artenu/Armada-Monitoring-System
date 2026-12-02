import type { BadgeVariant } from "@/types/components/ui/uiTypes";
import type { UserRole } from "@/types/users/user";

export const USER_ROLE_OPTIONS: Array<{ label: string; value: UserRole }> = [
  { label: "Admin System", value: "admin" },
  { label: "Direktur", value: "direktur" },
  { label: "Sales & Komersial", value: "sales" },
  { label: "Operasional & RKBM", value: "operasional" },
  { label: "Finance & Billing", value: "finance" },
  { label: "Sales & Operasional (Dual)", value: "sales_ops" },
];

export const USER_ROLE_BADGE_MAP: Record<
  UserRole,
  { variant: BadgeVariant; label: string }
> = {
  admin: { variant: "purple", label: "Admin System" },
  direktur: { variant: "danger", label: "Direktur" },
  sales: { variant: "success", label: "Sales & Komersial" },
  operasional: { variant: "info", label: "Operasional" },
  finance: { variant: "warning", label: "Finance & Billing" },
  sales_ops: { variant: "info", label: "Sales & Ops" },
};

const DEFAULT_DEPARTMENT_BY_ROLE: Record<UserRole, string> = {
  admin: "Divisi IT & Manajemen Sistem",
  direktur: "Direksi",
  sales: "Divisi Komersial & Sales",
  operasional: "Divisi Operasional Lapangan",
  finance: "Divisi Keuangan & Billing",
  sales_ops: "Divisi Sales & Operasional Lapangan",
};

export const getDefaultDept = (role: UserRole): string =>
  DEFAULT_DEPARTMENT_BY_ROLE[role];

export const getUserInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
