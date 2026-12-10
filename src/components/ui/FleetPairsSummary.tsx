import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import type {
  FleetPairSummaryItem,
  FleetPairsSummaryProps,
} from "@/types/components/ui/uiTypes";

const filled = (value?: string) => {
  const v = value?.trim();
  return v && v !== "-" ? v : undefined;
};

/** "TB. HARMONY XIX" -> "HARMONY XIX" (kolom sudah berjudul Tug Boat / Barge) */
const stripPrefix = (name: string) =>
  name.replace(/^(TB|BG|SPOB|MV|LCT)\.?\s+/i, "");

const fullLabel = (pair: FleetPairSummaryItem) =>
  [filled(pair.tugBoat), filled(pair.barge)].filter(Boolean).join(" / ");

const shortLabel = (pair: FleetPairSummaryItem) =>
  [filled(pair.tugBoat), filled(pair.barge)]
    .filter((v): v is string => Boolean(v))
    .map(stripPrefix)
    .join(" / ");

/**
 * Armada TB / BG ringkas untuk sel tabel: pasangan pertama dalam 1 baris (tanpa awalan TB./BG.,
 * nama lengkap di tooltip) + tombol "+N pasang lainnya" untuk membuka daftar lengkap.
 */
export const FleetPairsSummary = ({
  pairs,
  emptyLabel = "-",
  showTonnage = false,
  className,
}: FleetPairsSummaryProps) => {
  const [open, setOpen] = useState(false);
  const items = pairs.filter((p) => filled(p.tugBoat) || filled(p.barge));

  if (items.length === 0) {
    return <span className="text-slate-400">{emptyLabel}</span>;
  }

  return (
    <div className={cn("min-w-0 max-w-56", className)}>
      {open ? (
        <ol className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
          {items.map((pair, i) => (
            <li
              key={`${pair.tugBoat}-${pair.barge}-${i}`}
              className="flex gap-1.5 min-w-0">
              <span className="text-[10.5px] text-slate-400">{i + 1}.</span>
              <div className="min-w-0">
                <span
                  className="block truncate font-semibold text-slate-900"
                  title={fullLabel(pair)}>
                  {shortLabel(pair)}
                </span>
                {showTonnage && pair.tonnage ? (
                  <span className="block text-[10.5px] text-slate-400">
                    {pair.tonnage.toLocaleString("id-ID")} MT
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <span
          className="block truncate font-semibold text-slate-900"
          title={items.map(fullLabel).join("\n")}>
          {shortLabel(items[0])}
        </span>
      )}
      {items.length > 1 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="mt-1 inline-flex items-center gap-0.5 rounded-md bg-red-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer">
          {open ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )}
          {open ? "Tutup" : `+${items.length - 1} pasang lainnya`}
        </button>
      )}
    </div>
  );
};
