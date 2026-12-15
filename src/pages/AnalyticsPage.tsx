import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, CalendarRange, ChartColumnBig, RefreshCw } from "lucide-react";
import { Button, Card, Spinner } from "@/components/ui";
import { Select } from "@/components/forms";
import { PageHeader } from "@/components/layout/PageHeader";
import { useRevenueAnalytics } from "@/features/analytics/hooks/useRevenueAnalytics";
import { RevenueKpiCards } from "@/features/analytics/components/RevenueKpiCards";
import { PerformanceChartCard } from "@/features/analytics/components/PerformanceChartCard";
import {
  isPerformanceView,
  MONTH_NAMES,
  periodLabel,
  type PerformanceView,
} from "@/features/analytics/utils/analytics-format";
import { getErrorMessage } from "@/utils/error";

const MONTH_OPTIONS = [
  { value: "", label: "Semua bulan" },
  ...MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name })),
];

/** Analitik pendapatan: rekap bulanan/tahunan + performa per layanan, customer, lokasi */
export const AnalyticsPage = () => {
  const [year, setYear] = useState<number | undefined>(undefined);
  const [month, setMonth] = useState<number | null>(null);
  // Pilihan grafik disimpan di URL (?view=customer) agar tetap sama saat refresh / dibagikan
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get("view");
  const view: PerformanceView = isPerformanceView(viewParam) ? viewParam : "monthly";
  const setView = (next: PerformanceView) =>
    setSearchParams(next === "monthly" ? {} : { view: next }, { replace: true });
  const { data, isPending, isError, error, refetch, isFetching } =
    useRevenueAnalytics(year, month ?? undefined);

  const shownYear = data?.year ?? year ?? new Date().getFullYear();
  const period = periodLabel(shownYear, month);
  const yearOptions = (data?.availableYears ?? [shownYear]).map((y) => ({
    value: String(y),
    label: String(y),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analitik Pendapatan"
        description="Rekap nilai jasa dari job yang sudah selesai di Operasional, per bulan, layanan, customer, dan lokasi kegiatan."
        icon={ChartColumnBig}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-28">
              <Select
                startIcon={CalendarRange}
                options={yearOptions}
                value={String(shownYear)}
                onValueChange={(v) => setYear(Number(v))}
              />
            </div>
            <div className="w-44">
              <Select
                options={MONTH_OPTIONS}
                value={month ? String(month) : ""}
                onValueChange={(v) => setMonth(v ? Number(v) : null)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={RefreshCw}
              isLoading={isFetching && !isPending}
              onClick={() => void refetch()}>
              Refresh
            </Button>
          </div>
        }
      />

      {isPending ? (
        <div className="flex h-72 items-center justify-center">
          <Spinner size="lg" label="Memuat analitik..." />
        </div>
      ) : isError ? (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-sm text-slate-700">
            {getErrorMessage(error, "Gagal memuat data analitik.")}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            Coba lagi
          </Button>
        </Card>
      ) : (
        <>
          <p className="text-xs text-slate-500">
            Periode: <strong className="text-slate-800">{period}</strong>
            {month && (
              <button
                type="button"
                onClick={() => setMonth(null)}
                className="ml-2 font-semibold text-red-700 hover:underline cursor-pointer">
                Lihat setahun
              </button>
            )}
          </p>

          {data.summary.unpricedOrderCount > 0 && (
            <p className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {data.summary.unpricedOrderCount} job selesai belum punya tarif
              kontrak yang cocok atau kurs USD, jadi nilainya masih Rp 0.
            </p>
          )}

          <RevenueKpiCards summary={data.summary} period={period} />

          <PerformanceChartCard
            data={data}
            view={view}
            onViewChange={setView}
            selectedMonth={month}
            onSelectMonth={setMonth}
            period={period}
          />
        </>
      )}
    </div>
  );
};
