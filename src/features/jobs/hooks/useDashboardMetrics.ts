import { useEffect, useMemo, useState, useCallback } from "react";
import { useOrderStore } from "@/stores/order-store";
import type { OrderStatus } from "@/types/jobs/jobTypes";
import type { DashboardMetrics } from "@/types/dashboard/dashboardTypes";
import { getServiceCategory, type ServiceCategory } from "@/data/service-constants";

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

  // Perhitungan Metrik Sesuai MOM 7-11-2026 Part 2
  const metrics = useMemo<DashboardMetrics>(() => {
    const totalOrders = orders.length;

    // Sebaran Layanan (pakai helper agar cocok dengan nama layanan baru & lama)
    const countByCategory = (category: ServiceCategory) =>
      orders.filter((o) => getServiceCategory(o.service) === category).length;
    const pbmCount = countByCategory("pbm");
    const rkbmCount = countByCategory("rkbm");
    const fenderMooringCount = countByCategory("fender");
    const customsCount = countByCategory("customs");

    // Status Kegiatan: Sudah Beres vs Belum Beres
    const completedStatuses: OrderStatus[] = [
      "Selesai Muat",
      "Siap Ditagihkan",
      "Menunggu Pembayaran",
      "Terkirim",
      "Diterima",
      "Lunas",
    ];
    const completedOrders = orders.filter((o) =>
      completedStatuses.includes(o.status),
    );
    const activeOrders = orders.filter(
      (o) => !completedStatuses.includes(o.status),
    );

    // Finansial: Invoiced & Lunas
    const invoicedOrders = orders.filter(
      (o) =>
        Boolean(o.invoiceNo) ||
        ["Menunggu Pembayaran", "Terkirim", "Diterima", "Lunas"].includes(
          o.status,
        ),
    );
    const totalInvoicedAmount = invoicedOrders.reduce(
      (acc, o) => acc + (o.totalInvoice || 0),
      0,
    );

    const paidOrders = orders.filter((o) => o.status === "Lunas");
    const totalPaidAmount = paidOrders.reduce(
      (acc, o) => acc + (o.totalInvoice || 0),
      0,
    );

    return {
      totalOrders,
      pbmCount,
      rkbmCount,
      fenderMooringCount,
      customsCount,
      completedCount: completedOrders.length,
      activeCount: activeOrders.length,
      invoicedCount: invoicedOrders.length,
      totalInvoicedAmount,
      paidCount: paidOrders.length,
      totalPaidAmount,
    };
  }, [orders]);

  return {
    metrics,
    orders,
    lastSyncedAt,
    refreshOrders,
  };
};
