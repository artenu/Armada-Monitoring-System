import { useDashboardMetrics } from "@/features/jobs/hooks/useDashboardMetrics";
import { DashboardKpiCards } from "@/features/dashboard/components/DashboardKpiCards";
import { MonitoringOrdersTable } from "@/features/dashboard/components/MonitoringOrdersTable";
import { RkbmLocationTrackingCard } from "@/features/location-tracking/components";

export const DashboardPage = () => {
  const { metrics, orders, lastSyncedAt, refreshOrders } = useDashboardMetrics();

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Executive Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitoring terpadu sebaran layanan operasional dan status keuangan
          Armada
        </p>
      </div>

      {/* Grid 4 Kartu KPI Ringkasan */}
      <DashboardKpiCards metrics={metrics} />

      {/* Tabel Live Monitoring Armada */}
      <MonitoringOrdersTable orders={orders} />

      {/* Log Tracking Lokasi RKBM (MOM 25 Nov Poin 7) */}
      <RkbmLocationTrackingCard
        orders={orders}
        maxRows={5}
        isLive
        lastSyncedAt={lastSyncedAt}
        onRefresh={() => void refreshOrders()}
      />
    </div>
  );
};
