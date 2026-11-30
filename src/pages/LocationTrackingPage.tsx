import { useEffect, useState, useCallback } from "react";
import { MapPin } from "lucide-react";
import { useOrderStore } from "@/stores/order-store";
import { RkbmLocationTrackingCard } from "@/features/operational/components/RkbmLocationTrackingCard";

export const LocationTrackingPage = () => {
  const { orders, fetchOrders } = useOrderStore();
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toLocaleTimeString("id-ID"),
  );

  const syncLiveOrders = useCallback(async () => {
    await fetchOrders();
    setLastSyncedAt(new Date().toLocaleTimeString("id-ID"));
  }, [fetchOrders]);

  useEffect(() => {
    void fetchOrders();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncLiveOrders();
      }
    }, 10000);
    const handleFocus = () => {
      void syncLiveOrders();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchOrders, syncLiveOrders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          <MapPin className="w-6 h-6 text-red-600" />
          <span>Tracking Lokasi RKBM (Live)</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monitoring langsung perpindahan lokasi operasional, tujuan (POD Sales), dan
          deadline (ETA POD Operasional) selama pengerjaan RKBM (otomatis refresh tiap
          10 detik, termasuk order yang masih berjalan).
        </p>
      </div>

      <RkbmLocationTrackingCard
        orders={orders}
        title="Riwayat Perpindahan Lokasi Order RKBM"
        showSearch
        isLive
        lastSyncedAt={lastSyncedAt}
        onRefresh={() => void syncLiveOrders()}
      />
    </div>
  );
};
