import { formatRupiah } from "@/utils/formatters";

export const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

/** Warna seri (palet tervalidasi CVD): Nilai Jasa biru, Diterima oranye */
export const SERIES_COLORS = {
  billed: "#257de0",
  collected: "#f47230",
  previous: "#94a3b8",
} as const;

/**
 * Warna tetap per layanan (mengikuti entitas, bukan peringkat), urutan slot palet kategorikal.
 * Layanan baru di luar daftar memakai warna "Lainnya".
 */
export const SERVICE_COLORS: Record<string, string> = {
  pbm: "#257de0",
  rkbm: "#f47230",
  customs: "#00b894",
  fender: "#f2a600",
  other: "#ee7fac",
};

/** Bagian grafik yang bisa dipilih lewat dropdown */
export type PerformanceView = "monthly" | "service" | "customer" | "location";

export const PERFORMANCE_VIEWS: {
  value: PerformanceView;
  label: string;
  title: string;
  description: string;
}[] = [
  {
    value: "monthly",
    label: "Pendapatan Bulanan",
    title: "Tren Pendapatan Bulanan",
    description: "Nilai jasa job selesai vs yang sudah diterima, per bulan Tanggal Selesai Aktual. Klik batang untuk melihat bulan itu.",
  },
  {
    value: "service",
    label: "Per Layanan",
    title: "Performa per Layanan",
    description: "Porsi nilai jasa job selesai tiap layanan.",
  },
  {
    value: "customer",
    label: "Per Customer",
    title: "Performa per Customer",
    description: "Customer dengan nilai jasa job selesai terbesar, beserta yang sudah dibayar.",
  },
  {
    value: "location",
    label: "Per Lokasi Kegiatan",
    title: "Performa per Lokasi Kegiatan",
    description: "Lokasi kegiatan dengan nilai jasa job selesai terbesar.",
  },
];

export const isPerformanceView = (v: string | null): v is PerformanceView =>
  PERFORMANCE_VIEWS.some((view) => view.value === v);

/** Potong nama panjang untuk label sumbu; nama lengkap tetap di tooltip */
export const truncateLabel = (label: string, max = 28): string =>
  label.length > max ? `${label.slice(0, max - 1)}…` : label;

const UNITS = [
  { value: 1e12, label: "T" },
  { value: 1e9, label: "M" },
  { value: 1e6, label: "jt" },
  { value: 1e3, label: "rb" },
];

/** Angka ringkas untuk grafik: 461.133.050 -> "461,1 jt", 1.250.000.000 -> "1,3 M" */
export const formatCompact = (value: number): string => {
  const abs = Math.abs(value);
  const unit = UNITS.find((u) => abs >= u.value);
  if (!unit) {
    return new Intl.NumberFormat("id-ID").format(Math.round(value));
  }
  const scaled = value / unit.value;
  return `${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: Math.abs(scaled) >= 100 ? 0 : 1,
  }).format(scaled)} ${unit.label}`;
};

export const formatCompactRupiah = (value: number): string =>
  `Rp ${formatCompact(value)}`;

export const formatFullRupiah = (value: number): string => formatRupiah(value);

export const formatPercent = (value: number): string =>
  `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value)}%`;

/** Batas atas sumbu y yang bulat (1, 2, 2,5, 5 × 10^n) dan tick-nya */
export const niceTicks = (max: number, count = 4): number[] => {
  if (max <= 0) {
    return [0, 1];
  }
  const rough = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ??
    10 * magnitude;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
};

/** Label periode: "Desember 2026" atau "Tahun 2026" */
export const periodLabel = (year: number, month: number | null): string =>
  month ? `${MONTH_NAMES[month - 1]} ${year}` : `Tahun ${year}`;
