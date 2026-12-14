import {
  CircleDollarSign,
  Hourglass,
  Receipt,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { KpiCard } from "@/components/ui";
import type { RevenueSummary } from "@/types";
import {
  formatCompactRupiah,
  formatFullRupiah,
  formatPercent,
} from "@/features/analytics/utils/analytics-format";

export const RevenueKpiCards = ({
  summary,
  period,
}: {
  summary: RevenueSummary;
  /** Contoh: "Desember 2026" */
  period: string;
}) => {
  const growth = summary.growthPct;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      <KpiCard
        title="Pendapatan Ditagih"
        value={formatFullRupiah(summary.billed)}
        subtitle={`${summary.invoiceCount} invoice • ${summary.orderCount} order • DPP, tanpa PPN & PNBP`}
        variant="info"
        icon={Receipt}
      />
      <KpiCard
        title="Sudah Diterima"
        value={formatFullRupiah(summary.collected)}
        subtitle="Invoice lunas, per tanggal bayar"
        variant="success"
        icon={CircleDollarSign}
      />
      <KpiCard
        title="Belum Lunas"
        value={formatFullRupiah(summary.outstanding)}
        subtitle={`Dari tagihan ${period}`}
        variant={summary.outstanding > 0 ? "warning" : "default"}
        icon={Hourglass}
      />
      <KpiCard
        title="Pertumbuhan"
        value={
          growth === null
            ? "—"
            : `${growth > 0 ? "+" : ""}${formatPercent(growth)}`
        }
        subtitle={
          growth === null
            ? "Belum ada data tahun lalu"
            : `Tahun lalu: ${formatCompactRupiah(summary.previousBilled)}`
        }
        variant={growth === null ? "default" : growth >= 0 ? "success" : "warning"}
        icon={growth !== null && growth < 0 ? TrendingDown : TrendingUp}
      />
    </div>
  );
};
