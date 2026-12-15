import { Chart } from "react-chartjs-2";
import { Chart as ChartJS, type ChartData, type ChartOptions } from "chart.js";
import type { RevenueMonth } from "@/types";
import {
  AXIS_COLOR,
  dimmed,
  GRID_COLOR,
  TOOLTIP_STYLE,
} from "@/features/analytics/utils/chart-setup";
import {
  formatCompact,
  formatFullRupiah,
  MONTH_NAMES,
  MONTH_SHORT,
  SERIES_COLORS,
} from "@/features/analytics/utils/analytics-format";

/**
 * Batang Nilai Jasa & Diterima per bulan selesai + garis nilai jasa tahun lalu, satu sumbu rupiah.
 * Klik batang = filter halaman ke bulan itu; klik lagi = kembali setahun.
 */
export const RevenueTrendChart = ({
  year,
  months,
  selectedMonth,
  onSelectMonth,
}: {
  year: number;
  months: RevenueMonth[];
  selectedMonth: number | null;
  onSelectMonth: (month: number | null) => void;
}) => {
  const colorsFor = (hex: string) =>
    months.map((m) =>
      selectedMonth === null || selectedMonth === m.month ? hex : dimmed(hex),
    );

  // Warna penuh per dataset (urutan = datasets di bawah). Legenda memakai ini, bukan warna
  // bulan Januari, yang ikut pudar saat bulan lain dipilih.
  const legendColors = [
    SERIES_COLORS.previous,
    SERIES_COLORS.billed,
    SERIES_COLORS.collected,
  ];

  const data: ChartData<"bar" | "line"> = {
    labels: MONTH_SHORT,
    datasets: [
      {
        type: "line",
        label: `Nilai Jasa ${year - 1}`,
        data: months.map((m) => m.previousYearBilled),
        borderColor: SERIES_COLORS.previous,
        backgroundColor: SERIES_COLORS.previous,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 5,
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        tension: 0,
        order: 0,
      },
      {
        type: "bar",
        label: "Nilai Jasa",
        data: months.map((m) => m.billed),
        backgroundColor: colorsFor(SERIES_COLORS.billed),
        borderRadius: 4,
        borderSkipped: "start",
        maxBarThickness: 24,
        order: 1,
      },
      {
        type: "bar",
        label: "Diterima",
        data: months.map((m) => m.collected),
        backgroundColor: colorsFor(SERIES_COLORS.collected),
        borderRadius: 4,
        borderSkipped: "start",
        maxBarThickness: 24,
        order: 1,
      },
    ],
  };

  const options: ChartOptions<"bar" | "line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    datasets: { bar: { categoryPercentage: 0.6, barPercentage: 0.9 } },
    onClick: (_event, elements) => {
      const index = elements[0]?.index;
      if (index !== undefined) {
        const month = index + 1;
        onSelectMonth(selectedMonth === month ? null : month);
      }
    },
    onHover: (event, elements) => {
      const canvas = event.native?.target as HTMLCanvasElement | undefined;
      if (canvas) {
        canvas.style.cursor = elements.length > 0 ? "pointer" : "default";
      }
    },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          usePointStyle: true,
          pointStyle: "rectRounded",
          boxWidth: 8,
          boxHeight: 8,
          padding: 14,
          generateLabels: (chart) =>
            ChartJS.defaults.plugins.legend.labels
              .generateLabels(chart)
              .map((item) => {
                const color = legendColors[item.datasetIndex ?? -1];
                return color
                  ? { ...item, fillStyle: color, strokeStyle: color }
                  : item;
              }),
        },
      },
      tooltip: {
        ...TOOLTIP_STYLE,
        callbacks: {
          title: (items) => `${MONTH_NAMES[items[0].dataIndex]} ${year}`,
          label: (item) => ` ${item.dataset.label}: ${formatFullRupiah(Number(item.raw))}`,
          footer: (items) =>
            `${months[items[0].dataIndex].orderCount} job selesai`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: AXIS_COLOR },
        ticks: {
          color: (ctx) =>
            selectedMonth === ctx.index + 1 ? "#b91c1c" : "#64748b",
          font: (ctx) => ({
            weight: selectedMonth === ctx.index + 1 ? "bold" : "normal",
          }),
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: GRID_COLOR },
        border: { display: false },
        ticks: { maxTicksLimit: 6, callback: (v) => formatCompact(Number(v)) },
      },
    },
  };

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
