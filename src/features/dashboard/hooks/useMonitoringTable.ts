import { useEffect, useMemo, useState } from "react";
import { useTableControls } from "@/hooks/useTableControls";
import {
  DEFAULT_DATE_FILTER,
  DEFAULT_MONITORING_SORT,
  getMonitoringStage,
  matchesDateFilter,
  matchesSearch,
  matchesServiceTab,
  MONITORING_SERVICE_TABS,
  MONITORING_SORTERS,
} from "@/features/dashboard/utils/monitoring-utils";
import type { OrderItem } from "@/types";
import type {
  MonitoringDateFilter,
  MonitoringServiceTab,
  MonitoringStage,
} from "@/types/dashboard/dashboardTypes";

/** Waktu sekarang yang diperbarui berkala, untuk teks "x menit lalu" */
export const useNow = (intervalMs = 60_000) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
};

/**
 * State tabel Monitoring Pekerjaan Armada: tab layanan, tahap (status), pencarian,
 * filter tanggal, urutan, pagination, dan accordion armada/lokasi per baris.
 */
export const useMonitoringTable = (orders: OrderItem[]) => {
  const now = useNow();
  const [serviceTab, setServiceTabState] = useState<MonitoringServiceTab>("all");
  const [stage, setStage] = useState<MonitoringStage>("all");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] =
    useState<MonitoringDateFilter>(DEFAULT_DATE_FILTER);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  const serviceCounts = useMemo(() => {
    const counts = {} as Record<MonitoringServiceTab, number>;
    for (const tab of MONITORING_SERVICE_TABS) {
      counts[tab.key] = orders.filter((o) => matchesServiceTab(o, tab.key))
        .length;
    }
    return counts;
  }, [orders]);

  // Tab + tanggal + pencarian (sebelum filter tahap, untuk jumlah per tahap)
  const baseRows = useMemo(() => {
    const today = new Date(now);
    return orders.filter(
      (o) =>
        matchesServiceTab(o, serviceTab) &&
        matchesDateFilter(o, dateFilter, today) &&
        matchesSearch(o, search),
    );
  }, [orders, serviceTab, dateFilter, search, now]);

  const stageCounts = useMemo(() => {
    const counts: Record<MonitoringStage, number> = {
      all: baseRows.length,
      sales: 0,
      ops: 0,
      billing: 0,
      paid: 0,
    };
    for (const o of baseRows) {
      counts[getMonitoringStage(o.status)] += 1;
    }
    return counts;
  }, [baseRows]);

  const rows = useMemo(
    () =>
      stage === "all"
        ? baseRows
        : baseRows.filter((o) => getMonitoringStage(o.status) === stage),
    [baseRows, stage],
  );

  const table = useTableControls(rows, {
    sorters: MONITORING_SORTERS,
    initialSort: DEFAULT_MONITORING_SORT,
  });

  const setServiceTab = (tab: MonitoringServiceTab) => {
    setServiceTabState(tab);
    setExpanded(new Set());
    table.setPage(1);
  };

  const toggleExpanded = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

  const isFiltered =
    stage !== "all" ||
    search.trim() !== "" ||
    dateFilter.preset !== DEFAULT_DATE_FILTER.preset ||
    dateFilter.field !== DEFAULT_DATE_FILTER.field;

  const resetFilters = () => {
    setStage("all");
    setSearch("");
    setDateFilter(DEFAULT_DATE_FILTER);
    table.setSort(DEFAULT_MONITORING_SORT);
  };

  return {
    now,
    serviceTab,
    setServiceTab,
    serviceCounts,
    stage,
    setStage: (next: MonitoringStage) => {
      setStage(next);
      table.setPage(1);
    },
    stageCounts,
    search,
    setSearch,
    dateFilter,
    setDateFilter: (next: MonitoringDateFilter) => {
      setDateFilter(next);
      table.setPage(1);
    },
    expanded,
    toggleExpanded,
    isFiltered,
    resetFilters,
    table,
  };
};

export type MonitoringTableState = ReturnType<typeof useMonitoringTable>;
