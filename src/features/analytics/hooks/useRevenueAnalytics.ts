import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { analyticsService } from "@/features/analytics/services/analytics-service";

export const useRevenueAnalytics = (year?: number, month?: number) =>
  useQuery({
    queryKey: queryKeys.analytics.revenue(year, month),
    queryFn: () => analyticsService.getRevenue({ year, month }),
    // Grafik tetap tampil saat filter berganti, tidak berkedip kosong
    placeholderData: keepPreviousData,
    // Angka berasal dari job & invoice yang diubah di halaman lain (Operasional, Finance) dan oleh user lain:
    // ambil ulang setiap kali halaman dibuka, dan saat tab kembali aktif setelah 30 detik.
    staleTime: 1000 * 30,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
