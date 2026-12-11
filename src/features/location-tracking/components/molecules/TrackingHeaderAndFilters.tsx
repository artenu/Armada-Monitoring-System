import { MapPin, RefreshCw } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { SearchInput, Select } from "@/components/forms";
import type {
  RkbmPhaseFilter,
  TrackingHeaderAndFiltersProps,
} from "@/types/Operational/operationalTypes";

export const TrackingHeaderAndFilters = ({
  title,
  isLive,
  lastSyncedAt,
  onRefresh,
  showSearch,
  query,
  onQueryChange,
  phaseFilter,
  onPhaseFilterChange,
  locationFilter,
  onLocationFilterChange,
  totalCount,
  inProgressCount,
  completedCount,
  availableLocations,
}: TrackingHeaderAndFiltersProps) => (
  <>
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-600" />
            <span>{title}</span>
          </h2>
          {isLive && (
            <Badge variant="success" size="sm" dot>
              LIVE
            </Badge>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Pantau pergerakan posisi armada RKBM secara langsung baik saat masih
          berjalan maupun setelah selesai.
          {lastSyncedAt && (
            <span className="ml-1.5 font-mono text-[10.5px] text-slate-400">
              (Update: {lastSyncedAt})
            </span>
          )}
        </p>
      </div>

      {onRefresh && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          onClick={onRefresh}>
          Refresh
        </Button>
      )}
    </div>

    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-1">
        <div className="w-full sm:w-52">
          <Select
            value={phaseFilter}
            onValueChange={(val) => onPhaseFilterChange(val as RkbmPhaseFilter)}
            options={[
              { label: `Semua Status (${totalCount})`, value: "all" },
              {
                label: `Sedang Berjalan (${inProgressCount})`,
                value: "in_progress",
              },
              { label: `Selesai Ops (${completedCount})`, value: "completed" },
            ]}
          />
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={locationFilter}
            onValueChange={onLocationFilterChange}
            startIcon={MapPin}
            options={[
              { label: "Semua Lokasi", value: "ALL" },
              ...availableLocations.map((loc) => ({ label: loc, value: loc })),
            ]}
          />
        </div>
      </div>

      {showSearch && (
        <SearchInput
          className="w-full sm:w-72"
          placeholder="Cari order, tug boat, tongkang, customer, lokasi..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onClear={() => onQueryChange("")}
        />
      )}
    </div>
  </>
);
