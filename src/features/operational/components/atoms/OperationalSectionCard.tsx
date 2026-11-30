import { OPERATIONAL_SECTION_TONES } from "@/features/operational/constants/operational-constants";
import type { OperationalSectionCardProps } from "@/types/Operational/operationalTypes";

export const OperationalSectionCard = ({
  title,
  icon: Icon,
  tone = "slate",
  headerRight,
  bodyClassName = "p-4 space-y-4",
  children,
}: OperationalSectionCardProps) => {
  const styles = OPERATIONAL_SECTION_TONES[tone];

  return (
    <div
      className={`border rounded-xl overflow-hidden bg-white shadow-2xs ${styles.wrapper}`}>
      <div
        className={`px-4 py-2.5 flex items-center justify-between ${styles.header}`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-3.5 h-3.5 ${styles.icon}`} />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            {title}
          </h4>
        </div>
        {headerRight}
      </div>
      <div className={`border-t ${styles.divider} ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
};
