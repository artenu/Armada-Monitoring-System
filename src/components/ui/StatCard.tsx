import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/utils/cn";
import { STAT_VARIANT_STYLES } from "@/constants/ui-constants";
import type {
  StatCardProps,
  StatCardVariant,
} from "@/types/components/ui/uiTypes";

export type { StatCardProps, StatCardVariant };

export const StatCard = ({
  label,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
  trend,
  badge,
  children,
  className,
}: StatCardProps) => {
  const currentVariant = STAT_VARIANT_STYLES[variant];

  return (
    <div
      className={cn(
        "bg-white p-5 rounded-2xl border shadow-xs transition-all hover:shadow-md flex flex-col justify-between",
        currentVariant.card,
        className,
      )}>
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {label}
          </span>
          <div className={cn("p-2.5 rounded-xl shrink-0", currentVariant.icon)}>
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span
            className={cn(
              "text-2xl sm:text-3xl font-extrabold tracking-tight font-mono",
              currentVariant.val,
            )}>
            {value}
          </span>
          {badge}
        </div>

        {trend && (
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            {trend.isPositive ? (
              <span className="inline-flex items-center gap-0.5 text-emerald-600">
                <TrendingUp className="w-3.5 h-3.5" />+{trend.value}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-red-600">
                <TrendingDown className="w-3.5 h-3.5" />-{trend.value}%
              </span>
            )}
            {trend.label && (
              <span className="text-slate-400 font-normal">{trend.label}</span>
            )}
          </div>
        )}

        {subtitle && (
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {children && (
        <div className="mt-4 pt-3 border-t border-slate-100">{children}</div>
      )}
    </div>
  );
};
