import { formatRupiah } from "@/utils/formatters";
import { SUMMARY_KPI_TONE_CLASSES } from "@/features/billing/constants/billing-constants";
import type { SummaryKpiCardProps } from "@/types/finance/financeTypes";

export const SummaryKpiCard = ({
  title,
  amount,
  subtitle,
  icon: Icon,
  tone,
}: SummaryKpiCardProps) => {
  const styles = SUMMARY_KPI_TONE_CLASSES[tone];

  return (
    <div className={`p-3 border rounded-lg ${styles.card}`}>
      <span
        className={`text-[11px] font-bold flex items-center gap-1.5 uppercase ${styles.label}`}>
        <Icon className={`w-3.5 h-3.5 ${styles.icon}`} />
        {title}
      </span>
      <p className="text-base font-black text-slate-900 mt-1 font-mono">
        {formatRupiah(amount)}
      </p>
      <span className="text-[10px] text-slate-500">{subtitle}</span>
    </div>
  );
};
