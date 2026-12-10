import { Button } from "@/components/ui";
import { SearchInput } from "@/components/forms";
import { JOB_TAB_CONFIGS } from "@/data/job-data";
import type { JobFilterBarProps } from "@/types";

/** Tab kategori (tahap order) + pencarian di halaman Job Sales; gaya sama dengan Job Operational */
export const JobFilterBar = ({
  activeTab,
  onTabChange,
  counts,
  searchQuery,
  onSearchChange,
}: JobFilterBarProps) => (
  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
      {JOB_TAB_CONFIGS.map((tab) => {
        const isActive = activeTab === tab.id;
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
            {tab.label} ({counts[tab.id]})
          </Button>
        );
      })}
    </div>

    <SearchInput
      className="w-full sm:w-64"
      placeholder="Cari order, kapal, customer, armada..."
      value={searchQuery}
      onChange={(e) => onSearchChange(e.target.value)}
      onClear={() => onSearchChange("")}
    />
  </div>
);
