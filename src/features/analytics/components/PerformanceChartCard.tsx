import { useState } from "react";
import { ChartColumnBig } from "lucide-react";
import { Card } from "@/components/ui";
import { Select } from "@/components/forms";
import type { RevenueAnalytics } from "@/types";
import "@/features/analytics/utils/chart-setup";
import {
  PERFORMANCE_VIEWS,
  type PerformanceView,
} from "@/features/analytics/utils/analytics-format";
import { ChartViewToggle, type ChartView } from "./ChartViewToggle";
import { RevenueTrendChart } from "./RevenueTrendChart";
import { ServiceShareChart } from "./ServiceShareChart";
import { RankingBarChart } from "./RankingBarChart";
import { GroupRevenueTable, MonthlyRevenueTable } from "./RevenueTables";

const GROUP_SOURCES = {
  service: { key: "byService", name: "Layanan" },
  customer: { key: "byCustomer", name: "Customer" },
  location: { key: "byLocation", name: "Lokasi Kegiatan" },
} as const;

/**
 * Satu kartu grafik utama: dropdown memilih performa yang dilihat (bulanan, layanan, customer,
 * lokasi) tanpa pindah halaman; toggle Grafik/Tabel untuk angka lengkap.
 */
export const PerformanceChartCard = ({
  data,
  view,
  onViewChange,
  selectedMonth,
  onSelectMonth,
  period,
}: {
  data: RevenueAnalytics;
  view: PerformanceView;
  onViewChange: (view: PerformanceView) => void;
  selectedMonth: number | null;
  onSelectMonth: (month: number | null) => void;
  /** Contoh: "Oktober 2026" */
  period: string;
}) => {
  const [display, setDisplay] = useState<ChartView>("chart");
  const meta =
    PERFORMANCE_VIEWS.find((v) => v.value === view) ?? PERFORMANCE_VIEWS[0];

  const renderBody = () => {
    if (view === "monthly") {
      return display === "chart" ? (
        <RevenueTrendChart
          year={data.year}
          months={data.monthly}
          selectedMonth={selectedMonth}
          onSelectMonth={onSelectMonth}
        />
      ) : (
        <MonthlyRevenueTable
          year={data.year}
          months={data.monthly}
          selectedMonth={selectedMonth}
        />
      );
    }

    const source = GROUP_SOURCES[view];
    const groups = data[source.key];
    if (groups.length === 0) {
      return (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-slate-400">
          <ChartColumnBig className="h-8 w-8 opacity-40" />
          <p className="text-xs">Belum ada job selesai pada {period}.</p>
        </div>
      );
    }
    if (display === "table") {
      return <GroupRevenueTable groups={groups} nameLabel={source.name} />;
    }
    return view === "service" ? (
      <ServiceShareChart groups={groups} total={data.summary.billed} />
    ) : (
      <RankingBarChart
        groups={groups}
        ariaLabel={`Grafik pendapatan per ${source.name.toLowerCase()} ${period}`}
      />
    );
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            {meta.title}{" "}
            <span className="font-medium text-slate-500">
              • {view === "monthly" ? `Tahun ${data.year}` : period}
            </span>
          </h2>
          <p className="text-[11px] text-slate-500">
            {meta.description} Nilai dalam rupiah, tanpa PPN & PNBP.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-56">
            <Select
              startIcon={ChartColumnBig}
              options={PERFORMANCE_VIEWS.map((v) => ({
                value: v.value,
                label: v.label,
              }))}
              value={view}
              onValueChange={(v) => onViewChange(v as PerformanceView)}
            />
          </div>
          <ChartViewToggle value={display} onChange={setDisplay} />
        </div>
      </div>
      {renderBody()}
    </Card>
  );
};
