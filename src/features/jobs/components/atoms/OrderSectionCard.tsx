import { ORDER_SECTION_TONE_CLASSES } from "@/features/jobs/constants/order-form-constants";
import type { OrderSectionCardProps } from "@/types/jobs/jobTypes";

export const OrderSectionCard = ({
  title,
  icon: Icon,
  tone = "slate",
  badgeText,
  headerRight,
  animated = false,
  bodyClassName = "p-4 space-y-4",
  children,
}: OrderSectionCardProps) => {
  const styles = ORDER_SECTION_TONE_CLASSES[tone];

  return (
    <div
      className={`border rounded-xl bg-white shadow-2xs ${styles.wrapper} ${
        animated ? "animate-in fade-in duration-200" : ""
      }`}>
      <div
        className={`px-4 py-2 flex items-center justify-between rounded-t-xl ${styles.header}`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${styles.icon}`} />
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
            {title}
          </h3>
        </div>
        {headerRight ??
          (badgeText ? (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${styles.badge}`}>
              {badgeText}
            </span>
          ) : null)}
      </div>
      <div className={`border-t ${styles.divider} ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
};
