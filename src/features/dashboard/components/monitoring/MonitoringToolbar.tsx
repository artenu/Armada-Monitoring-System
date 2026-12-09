import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";
import { DateInput, SearchInput, Select } from "@/components/forms";
import { cn } from "@/utils/cn";
import {
  DEFAULT_MONITORING_SORT,
  formatDateFilterLabel,
  MONITORING_SERVICE_TABS,
  MONITORING_SORT_OPTIONS,
  MONITORING_STAGES,
  serviceTabLabel,
} from "@/features/dashboard/utils/monitoring-utils";
import type { MonitoringTableState } from "@/features/dashboard/hooks/useMonitoringTable";
import type {
  MonitoringDateField,
  MonitoringDateFilter,
  MonitoringDatePreset,
  MonitoringSortKey,
  MonitoringStage,
} from "@/types/dashboard/dashboardTypes";

// =========================================================================
// Tab layanan
// =========================================================================

export const ServiceTabs = ({ state }: { state: MonitoringTableState }) => (
  <div
    role="tablist"
    aria-label="Layanan"
    className="flex gap-1 overflow-x-auto border-b border-slate-200">
    {MONITORING_SERVICE_TABS.map((tab) => {
      const active = state.serviceTab === tab.key;
      return (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => state.setServiceTab(tab.key)}
          className={cn(
            "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-[13px] font-semibold transition-colors cursor-pointer",
            active
              ? "border-red-600 text-red-700"
              : "border-transparent text-slate-500 hover:text-slate-800",
          )}>
          {tab.label}
          <span
            className={cn(
              "rounded-md px-1.5 py-px text-[10.5px] font-bold tabular-nums",
              active ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-500",
            )}>
            {state.serviceCounts[tab.key]}
          </span>
        </button>
      );
    })}
  </div>
);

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

const DATE_PRESETS: Array<{ value: MonitoringDatePreset; label: string }> = [
  { value: "all", label: "Semua tanggal" },
  { value: "today", label: "Hari ini" },
  { value: "7d", label: "7 hari terakhir" },
  { value: "month", label: "Bulan ini" },
];

/** Tombol + popover rentang tanggal, tampilannya mengikuti <Select /> reusable */
const DateRangePicker = ({
  filter,
  now,
  onChange,
}: {
  filter: MonitoringDateFilter;
  now: number;
  onChange: (next: MonitoringDateFilter) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(filter.from ?? "");
  const [to, setTo] = useState(filter.to ?? "");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const choosePreset = (preset: MonitoringDatePreset) => {
    onChange({ field: filter.field, preset });
    setOpen(false);
  };

  const applyCustom = () => {
    onChange({
      field: filter.field,
      preset: "custom",
      from: from || undefined,
      to: to || undefined,
    });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-48">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Rentang tanggal"
        onClick={() => {
          setFrom(filter.from ?? "");
          setTo(filter.to ?? "");
          setOpen((v) => !v);
        }}
        className={cn(
          "w-full px-3 py-2 text-left text-xs bg-white border border-slate-300 rounded-xl flex items-center justify-between",
          "focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all cursor-pointer shadow-2xs",
        )}>
        <span className="truncate font-medium text-slate-900">
          {formatDateFilterLabel(filter, new Date(now))}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-400 shrink-0 ml-2 transition-transform duration-200",
            open && "rotate-180 text-red-600",
          )}
        />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Pilih rentang tanggal"
          className="absolute left-0 top-full z-30 mt-1 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl animate-in fade-in duration-100">
          <div className="p-1 divide-y divide-slate-50">
            {DATE_PRESETS.map((p) => {
              const selected = filter.preset === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => choosePreset(p.value)}
                  className={cn(
                    "w-full px-3 py-2 text-left text-xs rounded-lg flex items-center justify-between transition-colors cursor-pointer",
                    selected
                      ? "bg-red-50 text-red-700 font-bold"
                      : "text-slate-700 hover:bg-slate-50",
                  )}>
                  <span>{p.label}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-red-600" />}
                </button>
              );
            })}
          </div>
          <div className="space-y-2 border-t border-slate-100 bg-slate-50/80 p-2.5">
            <p className="text-[11px] font-semibold text-slate-600">
              Pilih tanggal sendiri
            </p>
            <DateInput
              label="Dari"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
              onClear={() => setFrom("")}
            />
            <DateInput
              label="Sampai"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              onClear={() => setTo("")}
            />
            <Button
              type="button"
              size="sm"
              fullWidth
              disabled={!from && !to}
              onClick={applyCustom}>
              Terapkan
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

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
