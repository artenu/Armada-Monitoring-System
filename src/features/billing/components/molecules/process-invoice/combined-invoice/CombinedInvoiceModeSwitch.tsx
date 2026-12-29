import { cn } from "@/utils/cn";
import type { CombinedInvoiceState, InvoiceMode } from "@/features/billing/hooks/useCombinedInvoice";

const ModeOption = ({
  label,
  sub,
  active,
  onSelect,
}: {
  label: string;
  sub: string;
  active: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={active}
    onClick={onSelect}
    className={cn(
      "text-left px-3 py-2 rounded-lg transition-colors cursor-pointer",
      active ? "bg-white shadow-sm" : "hover:bg-white/60 text-slate-500",
    )}>
    <span
      className={cn(
        "block text-xs",
        active ? "font-bold text-slate-900" : "font-semibold",
      )}>
      {label}
    </span>
    <span
      className={cn(
        "block text-[10.5px]",
        active ? "text-slate-500" : "text-slate-400",
      )}>
      {sub}
    </span>
  </button>
);

/** Pilihan "Invoice per order" / "Invoice gabungan (kapal sama)"; hanya tampil bila server bilang eligible */
export const CombinedInvoiceModeSwitch = ({
  combined,
  orderNo,
}: {
  combined: CombinedInvoiceState;
  orderNo: string;
}) => {
  const options: { mode: InvoiceMode; label: string; sub: string }[] = [
    { mode: "single", label: "Invoice per order", sub: `Hanya ${orderNo}` },
    {
      mode: "combined",
      label: "Invoice gabungan (kapal sama)",
      sub: `${combined.otherCount} order lain bisa digabung`,
    },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Jenis invoice"
      className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
      {options.map((opt) => (
        <ModeOption
          key={opt.mode}
          label={opt.label}
          sub={opt.sub}
          active={combined.mode === opt.mode}
          onSelect={() => combined.setMode(opt.mode)}
        />
      ))}
    </div>
  );
};
