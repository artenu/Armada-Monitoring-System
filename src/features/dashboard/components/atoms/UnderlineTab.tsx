import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";

interface UnderlineTabProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  icon?: LucideIcon;
  /** Angka di badge kecil; undefined = tanpa badge */
  count?: number;
  /** "md" = tab layanan tabel, "sm" = tab modal Detail Order */
  size?: "sm" | "md";
}

/** Tab bergaris bawah merah (tab layanan monitoring & tab modal Detail Order) */
export const UnderlineTab = ({
  active,
  onClick,
  children,
  icon: Icon,
  count,
  size = "md",
}: UnderlineTabProps) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={cn(
      "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 font-semibold transition-colors cursor-pointer",
      size === "md" ? "text-[13px]" : "text-xs",
      active
        ? "border-red-600 text-red-700"
        : "border-transparent text-slate-500 hover:text-slate-800",
    )}>
    {Icon && <Icon className="h-3.5 w-3.5" />}
    {children}
    {count !== undefined && (
      <span
        className={cn(
          "rounded-md px-1.5 py-px text-[10.5px] font-bold tabular-nums",
          active ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-500",
        )}>
        {count}
      </span>
    )}
  </button>
);
