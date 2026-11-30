import { cn } from "@/utils/cn";
import { KPI_VARIANT_STYLES } from "@/constants/ui-constants";
import type { KpiCardProps, KpiVariant } from "@/types/components/ui/uiTypes";

export type { KpiVariant, KpiCardProps };

export const KpiCard = ({
  title,
  label,
  value,
  subtitle,
  description,
  icon: Icon,
  variant = "default",
  className,
}: KpiCardProps) => {
  const effectiveTitle = title || label || "";
  const effectiveSubtitle = subtitle || description;
  const styles = KPI_VARIANT_STYLES[variant];

  return (
    <div
      className={cn(
        "bg-white p-4 rounded-2xl border shadow-xs transition-shadow hover:shadow-sm",
        styles.card,
        className,
      )}>
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-semibold", styles.title)}>
          {effectiveTitle}
        </span>
        <div className={cn("p-2 rounded-xl", styles.iconBox)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p
        className={cn(
          "text-2xl font-black mt-2 font-mono tracking-tight",
          styles.value,
        )}>
        {value}
      </p>
      {effectiveSubtitle && (
        <span className={cn("text-[11px] mt-0.5 block", styles.sub)}>
          {effectiveSubtitle}
        </span>
      )}
    </div>
  );
};
