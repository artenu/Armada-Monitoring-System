import { ArrowRight } from "lucide-react";
import type { LocationTrailBadgesProps } from "@/types/Operational/operationalTypes";

/** Menampilkan urutan riwayat perpindahan lokasi dalam bentuk badge berpanah. */
export const LocationTrailBadges = ({
  orderId,
  prefixKey,
  entries,
}: LocationTrailBadgesProps) => {
  if (entries.length === 0) {
    return (
      <span className="text-slate-400 italic text-xs">
        Belum ada perpindahan tercatat
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 max-w-xl">
      {entries.map((entry, idx) => (
        <div
          key={`${orderId}-${prefixKey}-${entry.position}-${idx}`}
          className="inline-flex items-center gap-1.5">
          {idx > 0 && (
            <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
          )}
          <div
            className={`px-2 py-1 rounded-lg border text-[11px] ${
              idx === entries.length - 1
                ? "bg-blue-50 border-blue-300 text-blue-900 font-semibold"
                : "bg-slate-50 border-slate-200 text-slate-700"
            }`}
            title={
              entry.notes
                ? `KET: ${entry.notes}${
                    entry.updatedBy ? ` (${entry.updatedBy})` : ""
                  }`
                : entry.updatedBy
            }>
            <span>{entry.position}</span>
            <span className="ml-1 text-[9.5px] font-mono text-slate-500">
              {entry.timestamp.replace("T", " ")}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
