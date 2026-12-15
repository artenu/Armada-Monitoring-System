import {
  CircleDollarSign,
  Hourglass,
  ClipboardCheck,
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
        title="Nilai Jasa Job Selesai"
        value={formatFullRupiah(summary.billed)}
        subtitle={`${summary.orderCount} job selesai • tanpa PPN & PNBP`}
        variant="info"
        icon={ClipboardCheck}
      />
      <KpiCard
        title="Sudah Diterima"
        value={formatFullRupiah(summary.collected)}
        subtitle="Dari job selesai yang invoicenya lunas"
        variant="success"
        icon={CircleDollarSign}
      />
      <KpiCard
        title="Belum Lunas"
        value={formatFullRupiah(summary.outstanding)}
        subtitle={
          summary.uninvoicedOrderCount > 0
            ? `Termasuk ${summary.uninvoicedOrderCount} job belum ditagih`
            : `Dari job selesai ${period}`
        }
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
