import { useState, useMemo, useEffect } from "react";
import { useOrderStore } from "@/types/stores/order-store";
import { toast } from "@/types/stores/toast-store";
import { ApiError } from "@/lib/api-client";
import type {
  CancelOrderPayload,
  CompleteOperationFailure,
  CompleteOperationFleetPairInput,
  OrderItem,
  OperationalTab,
  OperationalUpdatePayload,
} from "@/types";
import { getErrorMessage } from "@/utils/error";
import {
  getOperationalOrders,
  computeOperationalStats,
  filterOperationalOrders,
} from "../utils/operational-utils";

export const useOperational = () => {
  const {
    orders,
    fetchOrders,
    saveOperational,
    completeOperation,
    cancelOrder,
  } = useOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const [activeTab, setActiveTab] = useState<OperationalTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedOrderForRkbm, setSelectedOrderForRkbm] =
    useState<OrderItem | null>(null);
  const [selectedOrderForComplete, setSelectedOrderForComplete] =
    useState<OrderItem | null>(null);
  const [selectedOrderForDsrDocs, setSelectedOrderForDsrDocs] =
    useState<OrderItem | null>(null);
  const [selectedOrderForCancel, setSelectedOrderForCancel] =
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
  ): Promise<boolean | string> => {
    try {
      await saveOperational(orderId, payload);
      toast.success(`Update operasional order ${orderId} berhasil disimpan.`);
      return true;
    } catch (err) {
      console.error("Gagal menyimpan update operasional:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
      }
      const errMsg = getErrorMessage(
        err,
        "Gagal menyimpan update operasional. Silakan coba lagi.",
      );
      toast.error(errMsg);
      return errMsg;
    }
  };

  const handleCompleteLoading = async (
    orderId: string,
    completeDate: string,
    finalDsr?: number,
    fleetPairs?: CompleteOperationFleetPairInput[],
  ): Promise<boolean | CompleteOperationFailure> => {
    const targetOrder = orders.find((o) => o.id === orderId);

    try {
      await completeOperation(orderId, {
        completeDate,
        // RKBM boleh tanpa Final DSR: finalDsr undefined tidak dikirim
        ...(fleetPairs && fleetPairs.length > 0
          ? { fleetPairs }
          : { finalDsr }),
        isBongkar: targetOrder?.rkbmType === "Bongkar",
      });
      toast.success(`Order ${orderId} selesai dan diteruskan ke Finance.`);
      return true;
    } catch (err) {
      console.error("Gagal konfirmasi selesai operasi:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
      }
      const errMsg = getErrorMessage(
        err,
        "Gagal konfirmasi selesai operasi. Silakan coba lagi.",
      );
      toast.error(errMsg);
      return {
        errorMessage: errMsg,
        status: err instanceof ApiError ? err.status : undefined,
        fieldErrors: err instanceof ApiError ? err.errors : undefined,
      };
    }
  };

  const handleCancelOrder = async (
    orderId: string,
    payload: CancelOrderPayload,
  ): Promise<true | string> => {
    try {
      await cancelOrder(orderId, payload);
      toast.success(`Order ${orderId} dibatalkan.`);
      return true;
    } catch (err) {
      console.error("Gagal membatalkan order:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
      }
      const errMsg = getErrorMessage(
        err,
        "Gagal membatalkan order. Silakan coba lagi.",
      );
      toast.error(errMsg);
      return errMsg;
    }
  };

  return {
    orders,
    selectedOrderForCancel,
    setSelectedOrderForCancel,
    handleCancelOrder,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedOrderForRkbm,
    setSelectedOrderForRkbm,
    selectedOrderForComplete,
    setSelectedOrderForComplete,
    selectedOrderForDsrDocs,
    setSelectedOrderForDsrDocs,
    stats,
    filteredOrders,
    handleSaveRkbm,
    handleCompleteLoading,
  };
};

export type UseOperationalReturn = ReturnType<typeof useOperational>;
