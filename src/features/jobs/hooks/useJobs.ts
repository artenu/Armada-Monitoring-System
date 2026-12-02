import { useState, useEffect, useMemo } from "react";
import { useOrderStore } from "@/stores/order-store";
import { toast } from "@/stores/toast-store";
import { confirmDialog } from "@/stores/confirm-store";
import type { OrderFormData } from "../schema/order-schema";
import type { CreateOrderModalFiles } from "@/types";
import { computeJobStats, filterJobs, buildNewOrder } from "../utils/job-utils";

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export const useJobs = () => {
  const { orders, fetchOrders, addOrder, deleteOrder, sendToOperational } =
    useOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Statistik 4 Kartu KPI
  const stats = useMemo(() => computeJobStats(orders), [orders]);

  // Data Terfilter Pencarian
  const filteredOrders = useMemo(
    () => filterJobs(orders, searchQuery),
    [orders, searchQuery],
  );

  // Handler Hapus Draft Order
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

  // Handler Kirim ke Operasional
  const handleSendToOperational = async (orderId: string) => {
    const isConfirm = await confirmDialog({
      title: "Kirim ke Tim Operasional",
      message: `Apakah Anda yakin ingin mengirim order ${orderId} ke tim Operasional?`,
      confirmLabel: "Ya, Kirim",
      variant: "primary",
    });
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

  // Handler Simpan Order Baru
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
    isModalOpen,
    setIsModalOpen,
    stats,
    filteredOrders,
    handleDeleteOrder,
    handleSendToOperational,
    handleSaveOrder,
  };
};
