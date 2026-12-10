import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";
import { Select, SearchInput } from "@/components/forms";
import { cn } from "@/utils/cn";
import {
  DEFAULT_MONITORING_SORT,
  MONITORING_SORT_OPTIONS,
} from "@/features/dashboard/utils/monitoring-filters";
import {
  MONITORING_STAGES,
  serviceTabLabel,
} from "@/features/dashboard/utils/order-stage";
import type { MonitoringTableState } from "@/features/dashboard/hooks/useMonitoringTable";
import type {
  MonitoringDateField,
  MonitoringSortKey,
  MonitoringStage,
} from "@/types/dashboard/dashboardTypes";
import { DateRangePicker } from "./DateRangePicker";

// =========================================================================
// Atom toolbar (memakai komponen form reusable)
// =========================================================================

/** Label kecil + <Select /> reusable, pola sama dengan filter bar Master Data */
const FilterField = ({
  label,
  widthClass,
  children,
}: {
  label: string;
  widthClass: string;
  children: ReactNode;
}) => (
  <div className="flex items-center gap-1.5">
    <span className="text-[11.5px] text-slate-500 whitespace-nowrap">
      {label}
    </span>
    <div className={widthClass}>{children}</div>
  </div>
);

/** Chip tahap (tab Semua): Semua / Sales / Operasional / Billing / Lunas + jumlah */
const StageChips = ({ state }: { state: MonitoringTableState }) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {MONITORING_STAGES.map((s) => {
      const active = state.stage === s.key;
      return (
        <button
          key={s.key}
          type="button"
          aria-pressed={active}
          onClick={() => state.setStage(s.key)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer shadow-2xs",
            active
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50",
          )}>
          {s.dotClass && (
            <span className={cn("h-1.5 w-1.5 rounded-full", s.dotClass)} />
          )}
          {s.label}
          <span
            className={cn(
              "rounded-md px-1 text-[10.5px] tabular-nums",
              active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
            )}>
            {state.stageCounts[s.key]}
          </span>
        </button>
      );
    })}
  </div>
);

const MonitoringSearch = ({ state }: { state: MonitoringTableState }) => (
  <SearchInput
    className="w-full sm:w-72"
    placeholder={
      state.serviceTab === "all"
        ? "Cari customer, armada (TB/BG), lokasi…"
        : `Cari di ${serviceTabLabel(state.serviceTab)}…`
    }
    value={state.search}
    onChange={(e) => state.setSearch(e.target.value)}
    onClear={() => state.setSearch("")}
  />
);

// =========================================================================
// Filter tanggal: jenis tanggal + rentang
// =========================================================================

const DATE_FIELD_OPTIONS: Array<{ value: MonitoringDateField; label: string }> =
  [
    { value: "order", label: "Tgl. Order" },
    { value: "work", label: "Tgl. Pekerjaan" },
  ];

const DateFilterControls = ({ state }: { state: MonitoringTableState }) => (
  <div className="flex flex-wrap items-center gap-2">
    <FilterField label="Tanggal:" widthClass="w-40">
      <Select
        value={state.dateFilter.field}
        options={DATE_FIELD_OPTIONS}
        onValueChange={(field) =>
          state.setDateFilter({
            ...state.dateFilter,
            field: field as MonitoringDateField,
          })
        }
      />
    </FilterField>
    <DateRangePicker
      filter={state.dateFilter}
      now={state.now}
      onChange={state.setDateFilter}
    />
  </div>
);

const SortSelect = ({ state }: { state: MonitoringTableState }) => {
  const sort = state.table.sort ?? DEFAULT_MONITORING_SORT;
  return (
    <FilterField label="Urutkan:" widthClass="w-56">
      <Select
        value={`${sort.key}:${sort.direction}`}
        options={MONITORING_SORT_OPTIONS}
        onValueChange={(value) => {
          const [key, direction] = value.split(":") as [
            MonitoringSortKey,
            "asc" | "desc",
          ];
          state.table.setSort({ key, direction });
        }}
      />
    </FilterField>
  );
};

const StatusSelect = ({ state }: { state: MonitoringTableState }) => (
  <FilterField label="Status:" widthClass="w-44">
    <Select
      value={state.stage}
      options={MONITORING_STAGES.map((s) => ({
        value: s.key,
        label: `${s.key === "all" ? "Semua Status" : s.label} (${state.stageCounts[s.key]})`,
      }))}
      onValueChange={(value) => state.setStage(value as MonitoringStage)}
    />
  </FilterField>
);

const ResetButton = ({ state }: { state: MonitoringTableState }) =>
  state.isFiltered ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      leftIcon={RotateCcw}
      onClick={state.resetFilters}
      className="text-red-600 hover:text-red-700">
      Reset filter
    </Button>
  ) : null;

/**
 * Filter bar dalam kartu putih (pola sama dengan halaman Tracking Lokasi).
 * Tab Semua: chip tahap + cari, lalu tanggal + urutan.
 * Tab layanan: Status + tanggal di kiri, cari + urutan di kanan.
 */
export const MonitoringToolbar = ({
  state,
}: {
  state: MonitoringTableState;
}) => (
  <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
    {state.serviceTab === "all" && (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <StageChips state={state} />
        <MonitoringSearch state={state} />
      </div>
    )}
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        {state.serviceTab !== "all" && <StatusSelect state={state} />}
        <DateFilterControls state={state} />
        <ResetButton state={state} />
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {state.serviceTab !== "all" && <MonitoringSearch state={state} />}
        <SortSelect state={state} />
      </div>
    </div>
  </div>
);
