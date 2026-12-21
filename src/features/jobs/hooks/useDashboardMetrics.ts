import { useEffect, useMemo, useState, useCallback } from "react";
import { useOrderStore } from "@/types/stores/order-store";
import type { DashboardMetrics } from "@/types/dashboard/dashboardTypes";
import { computeDashboardMetrics } from "@/features/jobs/utils/job-utils";

/** Menyinkronkan data order dashboard secara berkala dan menghitung metrik ringkasan. */
export const useDashboardMetrics = () => {
  const { orders, fetchOrders } = useOrderStore();
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toLocaleTimeString("id-ID"),
  );

  const refreshOrders = useCallback(async () => {
    await fetchOrders();
    setLastSyncedAt(new Date().toLocaleTimeString("id-ID"));
  }, [fetchOrders]);

  useEffect(() => {
    void fetchOrders();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshOrders();
      }
    }, 10000);
    const handleFocus = () => {
      void refreshOrders();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchOrders, refreshOrders]);

  const metrics = useMemo<DashboardMetrics>(
    () => computeDashboardMetrics(orders),
    [orders],
  );

  return {
    metrics,
    orders,
    lastSyncedAt,
    refreshOrders,
  };
};
