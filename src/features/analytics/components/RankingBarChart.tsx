import { Bar } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import type { RevenueGroup } from "@/types";
import {
  AXIS_COLOR,
  GRID_COLOR,
  TOOLTIP_STYLE,
} from "@/features/analytics/utils/chart-setup";
import {
  formatCompact,
  formatFullRupiah,
  formatPercent,
  SERIES_COLORS,
  truncateLabel,
} from "@/features/analytics/utils/analytics-format";

/** Baris yang tampil; sisanya digabung menjadi "Lainnya" (detail lengkap di tampilan Tabel) */
const TOP_N = 10;

const foldOthers = (groups: RevenueGroup[]): RevenueGroup[] => {
  if (groups.length <= TOP_N) {
    return groups;
  }
  const rest = groups.slice(TOP_N - 1);
  const sum = (key: "billed" | "collected" | "outstanding" | "invoiceCount" | "orderCount" | "sharePct") =>
    rest.reduce((acc, g) => acc + g[key], 0);
  return [
    ...groups.slice(0, TOP_N - 1),
    {
      key: "__others",
      label: `Lainnya (${rest.length})`,
      billed: sum("billed"),
      collected: sum("collected"),
      outstanding: sum("outstanding"),
      invoiceCount: sum("invoiceCount"),
      orderCount: sum("orderCount"),
      sharePct: Math.round(sum("sharePct") * 10) / 10,
    },
  ];
};

/** Bar horizontal Nilai Jasa & Diterima per customer / lokasi, urut dari terbesar */
export const RankingBarChart = ({
  groups,
  ariaLabel,
}: {
  groups: RevenueGroup[];
  ariaLabel: string;
}) => {
  const rows = foldOthers(groups);

  const data: ChartData<"bar"> = {
    labels: rows.map((g) => truncateLabel(g.label)),
    datasets: [
      {
        label: "Nilai Jasa",
        data: rows.map((g) => g.billed),
        backgroundColor: SERIES_COLORS.billed,
        borderRadius: 4,
        borderSkipped: "start",
        maxBarThickness: 14,
      },
      {
        label: "Diterima",
        data: rows.map((g) => g.collected),
        backgroundColor: SERIES_COLORS.collected,
        borderRadius: 4,
        borderSkipped: "start",
        maxBarThickness: 14,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    datasets: { bar: { categoryPercentage: 0.7, barPercentage: 0.9 } },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: { usePointStyle: true, pointStyle: "rectRounded", boxWidth: 8, boxHeight: 8, padding: 14 },
      },
      tooltip: {
        ...TOOLTIP_STYLE,
        callbacks: {
          title: (items) => rows[items[0].dataIndex].label,
          label: (item) => ` ${item.dataset.label}: ${formatFullRupiah(Number(item.raw))}`,
          footer: (items) => {
            const g = rows[items[0].dataIndex];
            return [
              `Belum lunas: ${formatFullRupiah(g.outstanding)}`,
              `${g.orderCount} job selesai • ${g.invoiceCount} invoice • ${formatPercent(g.sharePct)} dari total`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: GRID_COLOR },
        border: { display: false },
        ticks: { maxTicksLimit: 6, callback: (v) => formatCompact(Number(v)) },
      },
      y: {
        grid: { display: false },
        border: { color: AXIS_COLOR },
        ticks: { color: "#334155", font: { weight: "bold" } },
      },
    },
  };

  return (
    <div style={{ height: Math.max(220, rows.length * 46 + 60) }}>
      <Bar data={data} options={options} role="img" aria-label={ariaLabel} />
    </div>
  );
};
