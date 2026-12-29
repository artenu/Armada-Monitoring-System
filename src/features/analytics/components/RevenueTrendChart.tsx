import { useMemo } from "react";
import { Chart } from "react-chartjs-2";
import {
  buildRevenueTrendData,
  buildRevenueTrendOptions,
  type RevenueTrendInput,
} from "@/features/analytics/utils/revenue-trend-chart";

interface RevenueTrendChartProps extends RevenueTrendInput {
  onSelectMonth: (month: number | null) => void;
}

/**
 * Batang Nilai Jasa & Diterima per bulan selesai + garis nilai jasa tahun lalu, satu sumbu rupiah.
 * Klik batang = filter halaman ke bulan itu; klik lagi = kembali setahun.
 */
export const RevenueTrendChart = ({
  year,
  months,
  selectedMonth,
  onSelectMonth,
}: RevenueTrendChartProps) => {
  const data = useMemo(
    () => buildRevenueTrendData({ year, months, selectedMonth }),
    [year, months, selectedMonth],
  );
  const options = useMemo(
    () => buildRevenueTrendOptions({ year, months, selectedMonth, onSelectMonth }),
    [year, months, selectedMonth, onSelectMonth],
  );

  return (
    <div className="h-80">
      <Chart
        type="bar"
        data={data}
        options={options}
        role="img"
        aria-label={`Grafik pendapatan bulanan ${year}: nilai jasa job selesai dan yang diterima per bulan`}
      />
    </div>
  );
};
