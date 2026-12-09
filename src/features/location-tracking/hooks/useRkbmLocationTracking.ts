import { useState, useMemo } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { OrderItem } from "@/types";
import type { RkbmPhaseFilter } from "@/types/Operational/operationalTypes";
import {
  extractUniqueTrackingLocations,
  filterRkbmTrackingOrders,
  getBaseRkbmTrackingOrders,
  isTrackingOrderFinished,
} from "../utils/location-tracking-utils";

const ALLOWED_POSITION_ROLES = new Set([
  "operasional",
  "sales_ops",
  "admin",
  "direktur",
]);

/** Mengelola state filter, hak akses update posisi, dan daftar order tracking RKBM. */
export const useRkbmLocationTracking = (
  orders: OrderItem[],
  maxRows?: number,
) => {
  const user = useAuthStore((state) => state.user);
  const canUpdatePosition = Boolean(
    user && ALLOWED_POSITION_ROLES.has(user.role),
  );

  const [selectedOrderForLocation, setSelectedOrderForLocation] =
    useState<OrderItem | null>(null);
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<RkbmPhaseFilter>("all");
  const [locationFilter, setLocationFilter] = useState<string>("ALL");

  const baseOrders = useMemo(
    () => getBaseRkbmTrackingOrders(orders),
    [orders],
  );

  const availableLocations = useMemo(
    () => extractUniqueTrackingLocations(baseOrders),
    [baseOrders],
  );

  const inProgressCount = useMemo(
    () => baseOrders.filter((o) => !isTrackingOrderFinished(o)).length,
    [baseOrders],
  );

  const completedCount = baseOrders.length - inProgressCount;

  const rkbmOrders = useMemo(
    () =>
      filterRkbmTrackingOrders(
        baseOrders,
        phaseFilter,
        locationFilter,
        query,
        maxRows,
      ),
    [baseOrders, phaseFilter, locationFilter, query, maxRows],
  );

  return {
    canUpdatePosition,
    selectedOrderForLocation,
    setSelectedOrderForLocation,
    query,
    setQuery,
    phaseFilter,
    setPhaseFilter,
    locationFilter,
    setLocationFilter,
    totalCount: baseOrders.length,
    inProgressCount,
    completedCount,
    availableLocations,
    rkbmOrders,
  };
};
