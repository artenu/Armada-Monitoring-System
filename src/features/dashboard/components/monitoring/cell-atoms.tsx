// Atom sel tabel monitoring: teks 1 baris, teks redup, accordion, label POL/POD/LOK, info jetty
import type { MouseEvent, ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { getJettyInfo } from "@/features/dashboard/utils/order-display";
import type { OrderItem } from "@/types";

/** Teks 1 baris; terpotong "…" dengan tooltip nama lengkap */
export const Line = ({
  children,
  title,
  className,
}: {
  children: ReactNode;
  title?: string;
  className?: string;
}) => (
  <span className={cn("block truncate", className)} title={title}>
    {children}
  </span>
);

export const Muted = ({
  children,
  title,
  className,
}: {
  children: ReactNode;
  title?: string;
  className?: string;
}) => (
  <Line
    title={title}
    className={cn("text-[11px] text-slate-400 mt-0.5", className)}>
    {children}
  </Line>
);

/** Tombol accordion "+N pasang lainnya"; tidak membuka modal detail */
export const ExpandToggle = ({
  open,
  label,
  onToggle,
}: {
  open: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={(e: MouseEvent) => {
      e.stopPropagation();
      onToggle();
    }}
    onKeyDown={(e) => e.stopPropagation()}
    className="mt-1 inline-flex items-center gap-0.5 rounded-md bg-red-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer">
    {open ? (
      <ChevronDown className="w-3 h-3" />
    ) : (
      <ChevronRight className="w-3 h-3" />
    )}
    {open ? "Sembunyikan" : label}
  </button>
);

export const StopTag = ({ tag }: { tag: string }) => (
  <span className="w-8 shrink-0 text-[9.5px] font-bold tracking-wide text-slate-400">
    {tag}
  </span>
);

export const StopLine = ({ tag, label }: { tag: string; label: string }) => (
  <div className="flex items-baseline min-w-0">
    <StopTag tag={tag} />
    <Line title={label} className="text-slate-800">
      {label}
    </Line>
  </div>
);

export const JettyLine = ({ order }: { order: OrderItem }) => {
  const jetty = getJettyInfo(order);
  if (!jetty) {
    return null;
  }
  return (
    <Muted className={jetty.isPrivate ? "text-emerald-600" : undefined}>
      {jetty.label}
    </Muted>
  );
};
