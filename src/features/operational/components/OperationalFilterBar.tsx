import { Button } from "@/components/ui";
import { SearchInput } from "@/components/forms";
import type { OperationalFilterBarProps } from "@/types";
import { OPERATIONAL_TAB_CONFIGS } from "@/data/operational-data";

export const OperationalFilterBar = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  stats,
}: OperationalFilterBarProps) => {
  const countMap = {
    all: stats.total,
    pending: stats.pending,
    loading: stats.loading,
    revision: stats.revision,
    completed: stats.completed,
    cancelled: stats.cancelled,
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {OPERATIONAL_TAB_CONFIGS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = countMap[tab.id];

          return (
            <Button
              key={tab.id}
              type="button"
              variant={isActive ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-xl whitespace-nowrap ${
                isActive ? "shadow-xs" : "text-slate-600 hover:bg-slate-100"
              }`}>
              {tab.label} ({count})
            </Button>
          );
        })}
      </div>

      <SearchInput
        className="w-full sm:w-64"
        placeholder="Cari order, kapal, armada..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        onClear={() => onSearchChange("")}
      />
    </div>
  );
};
