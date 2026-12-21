import { useState, useEffect, useMemo } from "react";
import { useOrderStore } from "@/types/stores/order-store";
import { toast } from "@/types/stores/toast-store";
import { confirmDialog } from "@/types/stores/confirm-store";
import { getErrorMessage } from "@/utils/error";
import type { OrderFormData } from "../schema/order-schema";
import type { JobTab, CreateOrderModalFiles } from "@/types";
import {
  computeJobStats,
  filterJobs,
  buildNewOrder,
  countJobTabs,
} from "../utils/job-utils";
import { buildSendToOpsConfirm } from "../utils/order-confirm-summary";

/** Mengelola daftar Job Sales, pencarian, KPI ringkas, dan aksi CRUD order. */
export const useJobs = () => {
  const { orders, fetchOrders, addOrder, deleteOrder, sendToOperational } =
    useOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<JobTab>("all");

  const stats = useMemo(() => computeJobStats(orders), [orders]);

  const tabCounts = useMemo(() => countJobTabs(orders), [orders]);

  const filteredOrders = useMemo(
    () => filterJobs(orders, searchQuery, activeTab),
    [orders, searchQuery, activeTab],
  );

  const handleDeleteOrder = async (orderId: string) => {
    const isConfirm = await confirmDialog({
      title: "Hapus Draft Order",
      message: `Apakah Anda yakin ingin menghapus draft order ${orderId}? Data yang dihapus tidak dapat dikembalikan.`,
      confirmLabel: "Ya, Hapus",
      variant: "danger",
    });
    if (!isConfirm) {
      return;
    }
    try {
      await deleteOrder(orderId);
      toast.success(`Draft order ${orderId} berhasil dihapus.`);
    } catch (err) {
      console.error("Gagal menghapus order:", err);
      toast.error(
        getErrorMessage(err, "Gagal menghapus draft order. Silakan coba lagi."),
      );
    }
  };

  const handleSendToOperational = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    const isConfirm = await confirmDialog(
      order
        ? buildSendToOpsConfirm(order)
        : {
            title: "Kirim ke Tim Operasional",
            message: `Apakah Anda yakin ingin mengirim order ${orderId} ke tim Operasional?`,
            confirmLabel: "Ya, Kirim",
          },
    );
    if (!isConfirm) {
      return;
    }
    try {
      await sendToOperational(orderId);
      toast.success(`Order ${orderId} berhasil dikirim ke Operasional.`);
    } catch (err) {
      console.error("Gagal mengirim order ke Operasional:", err);
      toast.error(
        getErrorMessage(
          err,
          "Gagal mengirim order ke Operasional. Silakan coba lagi.",
        ),
      );
    }
  };

  const handleSaveOrder = async (
    data: OrderFormData,
    files: CreateOrderModalFiles,
  ): Promise<boolean> => {
    const newOrder = buildNewOrder(
      data,
      files,
      orders.map((o) => o.id),
    );
    try {
      await addOrder(newOrder);
      toast.success("Sales order baru berhasil disimpan.");
      return true;
    } catch (err) {
      console.error("Gagal menyimpan order:", err);
      toast.error(
        getErrorMessage(err, "Gagal menyimpan sales order. Silakan coba lagi."),
      );
      return false;
    }
  };

  return {
    orders,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    tabCounts,
    isModalOpen,
    setIsModalOpen,
    stats,
    filteredOrders,
    handleDeleteOrder,
    handleSendToOperational,
    handleSaveOrder,
  };
};
