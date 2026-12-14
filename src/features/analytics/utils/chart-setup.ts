import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  DoughnutController,
  Legend,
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
