import { useState, useMemo, useEffect } from "react";
import { useOrderStore } from "@/stores/order-store";
import { toast } from "@/stores/toast-store";
import type {
  OrderItem,
  OperationalTab,
  OperationalUpdatePayload,
} from "@/types";
import {
  getOperationalOrders,
  computeOperationalStats,
  filterOperationalOrders,
} from "../utils/operational-utils";

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export const useOperational = () => {
  const { orders, fetchOrders, saveOperational, completeOperation } =
    useOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const [activeTab, setActiveTab] = useState<OperationalTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedOrderForRkbm, setSelectedOrderForRkbm] =
    useState<OrderItem | null>(null);
  const [selectedOrderForComplete, setSelectedOrderForComplete] =
    useState<OrderItem | null>(null);

  const operationalOrders = useMemo(
    () => getOperationalOrders(orders),
    [orders],
  );
  const stats = useMemo(
    () => computeOperationalStats(operationalOrders),
    [operationalOrders],
  );
  const filteredOrders = useMemo(
    () => filterOperationalOrders(operationalOrders, activeTab, searchQuery),
    [operationalOrders, activeTab, searchQuery],
  );

  const handleSaveRkbm = async (
    orderId: string,
    payload: OperationalUpdatePayload,
  ): Promise<boolean> => {
    try {
      await saveOperational(orderId, payload);
      toast.success(`Update operasional order ${orderId} berhasil disimpan.`);
      return true;
    } catch (err) {
      console.error("Gagal menyimpan update operasional:", err);
      toast.error(
        getErrorMessage(
          err,
          "Gagal menyimpan update operasional. Silakan coba lagi.",
        ),
      );
      return false;
    }
  };

  const handleCompleteLoading = async (
    orderId: string,
    completeDate: string,
    finalDsr: number,
  ): Promise<boolean> => {
    const targetOrder = orders.find((o) => o.id === orderId);

    try {
      await completeOperation(orderId, {
        completeDate,
        finalDsr,
        isBongkar: targetOrder?.rkbmType === "Bongkar",
      });
      toast.success(`Order ${orderId} selesai dan diteruskan ke Finance.`);
      return true;
    } catch (err) {
      console.error("Gagal konfirmasi selesai operasi:", err);
      toast.error(
        getErrorMessage(
          err,
          "Gagal konfirmasi selesai operasi. Silakan coba lagi.",
        ),
      );
      return false;
    }
  };

  return {
    orders,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedOrderForRkbm,
    setSelectedOrderForRkbm,
    selectedOrderForComplete,
    setSelectedOrderForComplete,
    stats,
    filteredOrders,
    handleSaveRkbm,
    handleCompleteLoading,
  };
};

export type UseOperationalReturn = ReturnType<typeof useOperational>;
