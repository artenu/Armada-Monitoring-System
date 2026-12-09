import { useEffect, useState } from "react";
import { dashboardService } from "@/features/dashboard/services/dashboard-service";
import { getErrorMessage } from "@/utils/error";
import type { OrderTimelineEntry } from "@/types/dashboard/dashboardTypes";

interface TimelineState {
  /** `${orderId}@${version}` permintaan terakhir yang selesai */
  key: string | null;
  orderId: string | null;
  entries: OrderTimelineEntry[];
  error: string | null;
}

/**
 * Ambil timeline order untuk modal Detail Order. `version` (updatedAt order) membuat timeline
 * dimuat ulang saat order berubah (Live Sync); data lama tetap tampil selama memuat ulang.
 */
export const useOrderTimeline = (orderId: string | null, version?: string) => {
  const requestKey = orderId ? `${orderId}@${version ?? ""}` : null;
  const [state, setState] = useState<TimelineState>({
    key: null,
    orderId: null,
    entries: [],
    error: null,
  });

  useEffect(() => {
    if (!orderId || !requestKey) {
      return;
    }
    let cancelled = false;
    dashboardService
      .getOrderTimeline(orderId)
      .then((entries) => {
        if (!cancelled) {
          setState({ key: requestKey, orderId, entries, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            orderId,
            entries: [],
            error: getErrorMessage(err, "Gagal memuat timeline order."),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [orderId, requestKey]);

  const sameOrder = state.orderId === orderId;
  return {
    entries: sameOrder ? state.entries : [],
    isLoading: requestKey !== null && state.key !== requestKey && !sameOrder,
    error: sameOrder && state.key === requestKey ? state.error : null,
  };
};
