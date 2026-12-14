import { ChartColumnBig, Table2 } from "lucide-react";
import { cn } from "@/utils/cn";

export type ChartView = "chart" | "table";

/** Pilih tampilan grafik atau tabel (tabel = angka lengkap & aksesibel) */
export const ChartViewToggle = ({
  value,
  onChange,
}: {
  value: ChartView;
  onChange: (view: ChartView) => void;
}) => (
  <div
    role="group"
    aria-label="Tampilan"
    className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
    {(
      [
        { key: "chart", label: "Grafik", icon: ChartColumnBig },
        { key: "table", label: "Tabel", icon: Table2 },
      ] as const
    ).map(({ key, label, icon: Icon }) => (
      <button
        key={key}
        type="button"
        aria-pressed={value === key}
        onClick={() => onChange(key)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors",
          value === key
            ? "bg-white text-slate-900 shadow-xs"
            : "text-slate-500 hover:text-slate-800",
        )}>
        <Icon className="h-3.5 w-3.5" />
        {label}
      </button>
    ))}
  </div>
);
