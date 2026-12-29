import type { ChartData, ChartOptions } from "chart.js";
import type { RevenueMonth } from "@/types";
import {
  AXIS_COLOR,
  BAR_SHAPE,
  dimmed,
  GRID_COLOR,
  LEGEND_LABELS,
  pointerOnHover,
  solidLegendLabels,
  TOOLTIP_STYLE,
} from "@/features/analytics/utils/chart-setup";
import {
  formatCompact,
  formatFullRupiah,
  MONTH_NAMES,
  MONTH_SHORT,
  SERIES_COLORS,
} from "@/features/analytics/utils/analytics-format";

export type RevenueTrendType = "bar" | "line";

export interface RevenueTrendInput {
  year: number;
  months: RevenueMonth[];
  /** 1–12, atau null = setahun penuh */
  selectedMonth: number | null;
}

const TICK_COLOR = "#64748b";
const SELECTED_TICK_COLOR = "#b91c1c";

/** Batang bulan terpilih berwarna penuh, bulan lain dipudarkan (tanpa pilihan: semua penuh) */
const highlightSelected = (
  hex: string,
  months: RevenueMonth[],
  selectedMonth: number | null,
) =>
  months.map((m) =>
    selectedMonth === null || selectedMonth === m.month ? hex : dimmed(hex),
  );

/** Batang Nilai Jasa & Diterima per bulan + garis Nilai Jasa tahun lalu */
export const buildRevenueTrendData = ({
  year,
  months,
  selectedMonth,
}: RevenueTrendInput): ChartData<RevenueTrendType> => {
  // borderColor = warna penuh untuk legenda (lihat solidLegendLabels); batang tidak bergaris.
  const bar = (label: string, color: string, values: number[]) => ({
    type: "bar" as const,
    label,
    data: values,
    backgroundColor: highlightSelected(color, months, selectedMonth),
    borderColor: color,
    ...BAR_SHAPE,
    maxBarThickness: 24,
    order: 1,
  });

  return {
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
      bar("Nilai Jasa", SERIES_COLORS.billed, months.map((m) => m.billed)),
      bar("Diterima", SERIES_COLORS.collected, months.map((m) => m.collected)),
    ],
  };
};

/** Klik batang = pilih bulan itu; klik bulan yang sama lagi = kembali setahun */
export const buildRevenueTrendOptions = ({
  year,
  months,
  selectedMonth,
  onSelectMonth,
}: RevenueTrendInput & {
  onSelectMonth: (month: number | null) => void;
}): ChartOptions<RevenueTrendType> => {
  const isSelected = (index: number) => selectedMonth === index + 1;

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    datasets: { bar: { categoryPercentage: 0.6, barPercentage: 0.9 } },
    onClick: (_event, elements) => {
      const month = months[elements[0]?.index ?? -1]?.month;
      if (month !== undefined) {
        onSelectMonth(selectedMonth === month ? null : month);
      }
    },
    onHover: pointerOnHover,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: { ...LEGEND_LABELS, generateLabels: solidLegendLabels },
      },
      tooltip: {
        ...TOOLTIP_STYLE,
        callbacks: {
          title: (items) => `${MONTH_NAMES[items[0].dataIndex]} ${year}`,
          label: (item) =>
            ` ${item.dataset.label}: ${formatFullRupiah(Number(item.raw))}`,
          footer: (items) =>
            `${months[items[0].dataIndex]?.orderCount ?? 0} job selesai`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: AXIS_COLOR },
        ticks: {
          color: (ctx) => (isSelected(ctx.index) ? SELECTED_TICK_COLOR : TICK_COLOR),
          font: (ctx) => ({ weight: isSelected(ctx.index) ? "bold" : "normal" }),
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
};
