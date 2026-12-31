import { useState, useMemo, useEffect } from "react";
import { useOrderStore } from "@/types/stores/order-store";
import { toast } from "@/types/stores/toast-store";
import type {
  OrderItem,
  BillingTab,
  BillingInvoiceKind,
  InvoicePayload,
  InvoicePaymentOption,
  ReturnOrderPayload,
} from "@/types";
import { ApiError } from "@/lib/api-client";
import { getErrorMessage } from "@/utils/error";
import {
  getBillingOrders,
  computeBillingStats,
} from "@/features/billing/utils/billing-utils";
import {
  buildBillingRows,
  countBillingRowsByTab,
  filterBillingRows,
} from "@/features/billing/utils/billing-rows-utils";

export const useBilling = () => {
  const {
    orders,
    fetchOrders,
    processInvoice,
    markAsReceived,
    confirmPayment,
    returnOrder,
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
            paymentOption.paymentDate || new Date().toISOString().split("T")[0],
          paymentNotes: paymentOption.paymentNotes,
        });
        toast.success(
          `Invoice ${payload.invoiceNo} tercatat terbit & langsung Lunas.`,
        );
      } else if (canPublishInvoice) {
        toast.success(`Invoice ${payload.invoiceNo} berhasil diterbitkan.`);
      } else {
        toast.info(`Invoice ${payload.invoiceNo} sudah terbit sebelumnya.`);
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

  const handleReturnOrder = async (
    orderId: string,
    payload: ReturnOrderPayload,
  ): Promise<true | string> => {
    try {
      await returnOrder(orderId, payload);
      toast.success(`Order ${orderId} dikembalikan ke ${payload.target}.`);
      return true;
    } catch (err) {
      console.error("Gagal mengembalikan order:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
      }
      return getErrorMessage(
        err,
        "Gagal mengembalikan order. Silakan coba lagi.",
      );
    }
  };

  const [activeTab, setActiveTab] = useState<BillingTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [invoiceKind, setInvoiceKind] = useState<BillingInvoiceKind>("all");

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

  // 3. Baris tabel: invoice gabungan = satu baris
  const billingRows = useMemo(
    () => buildBillingRows(billingOrders),
    [billingOrders],
  );
  const combinedCount = useMemo(
    () => billingRows.filter((row) => row.combined).length,
    [billingRows],
  );
  const tabCounts = useMemo(
    () => countBillingRowsByTab(billingRows, invoiceKind),
    [billingRows, invoiceKind],
  );
  const filteredRows = useMemo(
    () => filterBillingRows(billingRows, activeTab, searchQuery, invoiceKind),
    [billingRows, activeTab, searchQuery, invoiceKind],
  );

  return {
    // States
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    invoiceKind,
    setInvoiceKind,
    selectedForInvoice,
    setSelectedForInvoice,
    selectedForPrint,
    setSelectedForPrint,
    selectedForPay,
    setSelectedForPay,
    // Data & Actions
    billingOrders,
    stats,
    tabCounts,
    combinedCount,
    filteredRows,
    handleProcessInvoice,
    handleMarkAsReceived,
    handleConfirmPayment,
    handleReturnOrder,
    refreshOrders: fetchOrders,
  };
};
