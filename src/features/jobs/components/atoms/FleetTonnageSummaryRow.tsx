import { Calculator } from "lucide-react";

interface FleetTonnageSummaryRowProps {
  pairCount: number;
  totalTonnage: string;
  showActionSpacer?: boolean;
  tone?: "emerald" | "purple";
}

const TONE_CLASSES = {
  emerald: {
    container: "bg-emerald-100/70 border-emerald-200",
    label: "text-emerald-950",
    icon: "text-emerald-700",
    valueBox: "bg-white border-emerald-300 text-emerald-900",
    unitText: "text-emerald-700",
  },
  purple: {
    container: "bg-purple-100/70 border-purple-200",
    label: "text-purple-950",
    icon: "text-purple-700",
    valueBox: "bg-white border-purple-300 text-purple-900",
    unitText: "text-purple-700",
  },
} as const;

/**
 * Baris ringkasan total estimasi tonase muatan tepat di bawah baris armada terakhir.
 */
export const FleetTonnageSummaryRow = ({
  pairCount,
  totalTonnage,
  showActionSpacer = false,
  tone = "emerald",
}: FleetTonnageSummaryRowProps) => {
  const styles = TONE_CLASSES[tone];

  return (
    <div className="flex items-center gap-2 pt-1">
      <div
        className={`flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center p-2.5 border rounded-xl ${styles.container}`}>
        <div
          className={`sm:col-span-2 flex items-center sm:justify-end gap-1.5 text-xs font-bold ${styles.label}`}>
          <Calculator className={`w-3.5 h-3.5 shrink-0 ${styles.icon}`} />
          <span>Total Estimasi Tonase Muatan ({pairCount} Set):</span>
        </div>
        <div
          className={`flex items-center justify-between px-3 py-2 border rounded-lg ${styles.valueBox}`}>
          <span className="font-mono font-bold text-sm">
            {totalTonnage || "0"}
          </span>
          <span className={`text-[11px] font-bold ${styles.unitText}`}>
            MT
          </span>
        </div>
      </div>
      {showActionSpacer && <div className="w-8 shrink-0" aria-hidden="true" />}
    </div>
  );
};
