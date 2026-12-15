import { Doughnut } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import type { RevenueGroup } from "@/types";
import { TOOLTIP_STYLE } from "@/features/analytics/utils/chart-setup";
import {
  formatCompactRupiah,
  formatFullRupiah,
  formatPercent,
  SERVICE_COLORS,
} from "@/features/analytics/utils/analytics-format";

const colorOf = (key: string) => SERVICE_COLORS[key] ?? SERVICE_COLORS.other;

/** Doughnut porsi pendapatan per layanan + legenda bernilai (warna tetap per layanan) */
export const ServiceShareChart = ({
  groups,
  total,
}: {
  groups: RevenueGroup[];
  total: number;
}) => {
  const data: ChartData<"doughnut"> = {
    labels: groups.map((g) => g.label),
    datasets: [
      {
        data: groups.map((g) => g.billed),
        backgroundColor: groups.map((g) => colorOf(g.key)),
        borderColor: "#ffffff",
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "62%",
    plugins: {
      legend: { display: false },
      tooltip: {
        ...TOOLTIP_STYLE,
        callbacks: {
          label: (item) => {
            const g = groups[item.dataIndex];
            return ` ${formatFullRupiah(g.billed)} (${formatPercent(g.sharePct)})`;
          },
          footer: (items) => {
            const g = groups[items[0].dataIndex];
            return `Diterima ${formatFullRupiah(g.collected)} • ${g.orderCount} job selesai`;
          },
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="relative mx-auto h-72 w-full max-w-72">
        <Doughnut
          data={data}
          options={options}
          role="img"
          aria-label="Grafik porsi pendapatan per layanan"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] text-slate-500">Total nilai jasa</span>
          <span className="text-lg font-bold text-slate-900">
            {formatCompactRupiah(total)}
          </span>
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {groups.map((g) => (
          <li key={g.key} className="flex items-center gap-3 py-2.5 text-xs">
            <span
              className="h-3 w-3 shrink-0 rounded-sm"
              style={{ background: colorOf(g.key) }}
            />
            <span className="flex-1 font-semibold text-slate-800">{g.label}</span>
            <span className="tabular-nums text-slate-900 font-semibold">
              {formatFullRupiah(g.billed)}
            </span>
            <span className="w-12 text-right tabular-nums text-slate-500">
              {formatPercent(g.sharePct)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
