import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui";
import { DateInput } from "@/components/forms";
import { cn } from "@/utils/cn";
import { formatDateFilterLabel } from "@/features/dashboard/utils/monitoring-filters";
import type {
  MonitoringDateFilter,
  MonitoringDatePreset,
} from "@/types/dashboard/dashboardTypes";

const DATE_PRESETS: Array<{ value: MonitoringDatePreset; label: string }> = [
  { value: "all", label: "Semua tanggal" },
  { value: "today", label: "Hari ini" },
  { value: "7d", label: "7 hari terakhir" },
  { value: "month", label: "Bulan ini" },
];

/** Tombol + popover rentang tanggal, tampilannya mengikuti <Select /> reusable */
export const DateRangePicker = ({
  filter,
  now,
  onChange,
}: {
  filter: MonitoringDateFilter;
  now: number;
  onChange: (next: MonitoringDateFilter) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(filter.from ?? "");
  const [to, setTo] = useState(filter.to ?? "");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const choosePreset = (preset: MonitoringDatePreset) => {
    onChange({ field: filter.field, preset });
    setOpen(false);
  };

  const applyCustom = () => {
    onChange({
      field: filter.field,
      preset: "custom",
      from: from || undefined,
      to: to || undefined,
    });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-48">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Rentang tanggal"
        onClick={() => {
          setFrom(filter.from ?? "");
          setTo(filter.to ?? "");
          setOpen((v) => !v);
        }}
        className={cn(
          "w-full px-3 py-2 text-left text-xs bg-white border border-slate-300 rounded-xl flex items-center justify-between",
          "focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all cursor-pointer shadow-2xs",
        )}>
        <span className="truncate font-medium text-slate-900">
          {formatDateFilterLabel(filter, new Date(now))}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-400 shrink-0 ml-2 transition-transform duration-200",
            open && "rotate-180 text-red-600",
          )}
        />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Pilih rentang tanggal"
          className="absolute left-0 top-full z-30 mt-1 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl animate-in fade-in duration-100">
          <div className="p-1 divide-y divide-slate-50">
            {DATE_PRESETS.map((p) => {
              const selected = filter.preset === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => choosePreset(p.value)}
                  className={cn(
                    "w-full px-3 py-2 text-left text-xs rounded-lg flex items-center justify-between transition-colors cursor-pointer",
                    selected
                      ? "bg-red-50 text-red-700 font-bold"
                      : "text-slate-700 hover:bg-slate-50",
                  )}>
                  <span>{p.label}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-red-600" />}
                </button>
              );
            })}
          </div>
          <div className="space-y-2 border-t border-slate-100 bg-slate-50/80 p-2.5">
            <p className="text-[11px] font-semibold text-slate-600">
              Pilih tanggal sendiri
            </p>
            <DateInput
              label="Dari"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
              onClear={() => setFrom("")}
            />
            <DateInput
              label="Sampai"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              onClear={() => setTo("")}
            />
            <Button
              type="button"
              size="sm"
              fullWidth
              disabled={!from && !to}
              onClick={applyCustom}>
              Terapkan
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
