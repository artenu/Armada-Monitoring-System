import {
  type ActiveElement,
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  type ChartEvent,
  DoughnutController,
  Legend,
  type LegendItem,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

// Hanya modul yang dipakai halaman Analitik (bundle tetap kecil, dimuat saat halaman dibuka)
ChartJS.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

ChartJS.defaults.font.family =
  '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
ChartJS.defaults.font.size = 11;
ChartJS.defaults.color = "#64748b";

/** Tooltip putih seperti kartu aplikasi */
export const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  titleColor: "#0f172a",
  bodyColor: "#334155",
  footerColor: "#64748b",
  borderColor: "#e2e8f0",
  borderWidth: 1,
  padding: 10,
  cornerRadius: 10,
  boxPadding: 4,
  usePointStyle: true,
  titleFont: { weight: "bold" as const, size: 12 },
  footerFont: { weight: "normal" as const, size: 10.5 },
};

export const GRID_COLOR = "#f1f5f9";
export const AXIS_COLOR = "#cbd5e1";

/** "#257de0" -> "#257de059" (≈35% opacity) untuk batang yang tidak dipilih */
export const dimmed = (hex: string) => `${hex}59`;

/** Penanda legenda kotak kecil di kanan atas, sama untuk semua grafik batang */
export const LEGEND_LABELS = {
  usePointStyle: true,
  pointStyle: "rectRounded" as const,
  boxWidth: 8,
  boxHeight: 8,
  padding: 14,
};

/** Ujung batang membulat 4px, sisi yang menempel di garis dasar tetap rata */
export const BAR_SHAPE = {
  borderRadius: 4,
  borderSkipped: "start" as const,
};

/**
 * Legenda memakai `borderColor` dataset sebagai warna penuh. Batang yang tidak dipilih
 * diberi warna pudar per batang, jadi warna bawaan legenda (batang pertama) bisa ikut pudar.
 */
export const solidLegendLabels = (chart: ChartJS): LegendItem[] =>
  ChartJS.defaults.plugins.legend.labels.generateLabels(chart).map((item) => {
    const color = chart.data.datasets[item.datasetIndex ?? -1]?.borderColor;
    return typeof color === "string"
      ? { ...item, fillStyle: color, strokeStyle: color }
      : item;
  });

/** Kursor tangan saat berada di atas elemen grafik yang bisa diklik */
export const pointerOnHover = (event: ChartEvent, elements: ActiveElement[]) => {
  const canvas = event.native?.target;
  if (canvas instanceof HTMLCanvasElement) {
    canvas.style.cursor = elements.length > 0 ? "pointer" : "default";
  }
};
