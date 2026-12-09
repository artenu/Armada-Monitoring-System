import { Badge, Button } from "@/components/ui";
import type { MasterTabBarProps } from "@/types/master/master-data";

export const MasterTabBar = ({
  tabItems,
  isTarifTab,
  isPnbpTab,
  activeTab,
  onSelectTab,
  getTabCount,
}: MasterTabBarProps) => (
  <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
    {tabItems.map((tab) => {
      const Icon = tab.icon;
      const isActive = isPnbpTab
        ? tab.key === "pnbp"
        : isTarifTab
          ? tab.key === "tarif"
          : activeTab === tab.key;

      return (
        <Button
          key={tab.key}
          type="button"
          variant={isActive ? "primary" : "ghost"}
          size="sm"
          leftIcon={Icon}
          onClick={() => onSelectTab(tab.key)}
          className={`px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap ${
            isActive
              ? "shadow-xs shadow-red-600/30"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <span>{tab.label}</span>
            <Badge
              variant="neutral"
              size="sm"
              className={
                isActive
                  ? "bg-white/20 text-white border-transparent"
                  : "bg-slate-200 text-slate-700 border-transparent"
              }
            >
              {getTabCount(tab.key)}
            </Badge>
          </span>
        </Button>
      );
    })}
  </div>
);
