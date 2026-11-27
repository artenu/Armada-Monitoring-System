import { useState, useMemo, useEffect } from "react";
import { useOrderStore } from "@/stores/order-store";
import { toast } from "@/stores/toast-store";
import type {
  OrderItem,
  BillingTab,
  InvoicePayload,
  InvoicePaymentOption,
} from "@/types";
import {
  getBillingOrders,
  computeBillingStats,
  filterBillingOrders,
} from "@/features/billing/utils/billing-utils";

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export const useBilling = () => {
  const {
    orders,
    fetchOrders,
    processInvoice,
    markAsReceived,
    confirmPayment,
  } = useOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const handleProcessInvoice = async (
    orderId: string,
    payload: InvoicePayload,
    paymentOption?: InvoicePaymentOption,
  ): Promise<boolean> => {
    try {
      const currentOrder = orders.find((o) => o.id === orderId);
      const canPublishInvoice =
        !currentOrder ||
        currentOrder.status === "Siap Ditagihkan" ||
        currentOrder.status === "Menunggu Pembayaran";

      if (canPublishInvoice) {
        await processInvoice(orderId, payload);
      }

      if (paymentOption?.markAsPaid) {
        await confirmPayment(orderId, {
          paymentDate:
            paymentOption.paymentDate ||
            new Date().toISOString().split("T")[0],
          paymentNotes: paymentOption.paymentNotes,
        });
        toast.success(
          `Invoice ${payload.invoiceNo} tercatat terbit & langsung Lunas.`,
        );
      } else if (canPublishInvoice) {
        toast.success(`Invoice ${payload.invoiceNo} berhasil diterbitkan.`);
      } else {
        toast.info(
          `Invoice ${payload.invoiceNo} sudah terbit sebelumnya.`,
        );
      }
      return true;
    } catch (err) {
      console.error("Gagal menerbitkan invoice:", err);
      toast.error(
        getErrorMessage(err, "Gagal menerbitkan invoice. Silakan coba lagi."),
      );
      return false;
    }
  };

  const handleMarkAsReceived = async (orderId: string): Promise<boolean> => {
    try {
      await markAsReceived(orderId);
      toast.success(`Order ${orderId} ditandai telah diterima customer.`);
      return true;
    } catch (err) {
      console.error("Gagal memperbarui status invoice:", err);
      toast.error(
        getErrorMessage(
          err,
          "Gagal memperbarui status invoice. Silakan coba lagi.",
        ),
      );
      return false;
    }
  };

  const handleConfirmPayment = async (
    orderId: string,
    paymentDate: string,
    paymentNotes: string,
  ): Promise<boolean> => {
    try {
      await confirmPayment(orderId, { paymentDate, paymentNotes });
      toast.success(`Pelunasan tagihan order ${orderId} berhasil dicatat.`);
      return true;
    } catch (err) {
      console.error("Gagal konfirmasi pelunasan:", err);
      toast.error(
        getErrorMessage(err, "Gagal konfirmasi pelunasan. Silakan coba lagi."),
      );
      return false;
    }
  };

  const [activeTab, setActiveTab] = useState<BillingTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [selectedForInvoice, setSelectedForInvoice] =
    useState<OrderItem | null>(null);
  const [selectedForPrint, setSelectedForPrint] = useState<OrderItem | null>(
    null,
  );
  const [selectedForPay, setSelectedForPay] = useState<OrderItem | null>(null);

  // 1. Order khusus Finance
  const billingOrders = useMemo(() => {
    return getBillingOrders(orders);
  }, [orders]);

  // 2. Statistik KPI
  const stats = useMemo(() => {
    return computeBillingStats(billingOrders);
  }, [billingOrders]);

  // 3. Filtered Orders
  const filteredOrders = useMemo(() => {
    return filterBillingOrders(billingOrders, activeTab, searchQuery);
  }, [billingOrders, activeTab, searchQuery]);

  return {
    // States
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedForInvoice,
    setSelectedForInvoice,
    selectedForPrint,
    setSelectedForPrint,
    selectedForPay,
    setSelectedForPay,
    // Data & Actions
    billingOrders,
    stats,
    filteredOrders,
    handleProcessInvoice,
    handleMarkAsReceived,
    handleConfirmPayment,
  };
};
