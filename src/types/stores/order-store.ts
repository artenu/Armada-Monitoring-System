import { create } from "zustand";
import type {
  CancelOrderPayload,
  OrderItem,
  OperationalUpdatePayload,
  UpdateDsrDocsPayload,
  UpdateOrderPositionPayload,
  InvoicePayload,
  ReturnOrderPayload,
} from "@/types";
import { jobsService } from "@/features/jobs/services/jobs-service";
import {
  operationalService,
  type CompleteOperationPayload,
} from "@/features/operational/services/operational-service";
import { billingService } from "@/features/billing/services/billing-service";

interface OrderState {
  orders: OrderItem[];
  isLoading: boolean;
  fetchOrders: () => Promise<void>;
  resetOrders: () => void;
  getOrderById: (id: string) => OrderItem | undefined;

  // Sales
  addOrder: (order: OrderItem) => Promise<void>;
  updateOrder: (id: string, updated: Partial<OrderItem>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  sendToOperational: (id: string) => Promise<void>;
  /** Kirim revisi Sales; mengembalikan order terbaru (bisa diteruskan ke Operasional) */
  resubmitRevision: (id: string) => Promise<OrderItem>;

  // Operasional
  saveOperational: (
    id: string,
    payload: OperationalUpdatePayload,
  ) => Promise<void>;
  updateOrderPosition: (
    id: string,
    payload: UpdateOrderPositionPayload,
  ) => Promise<void>;
  updateDsrDocs: (
    id: string,
    payload: UpdateDsrDocsPayload,
  ) => Promise<void>;
  completeOperation: (
    id: string,
    payload: CompleteOperationPayload,
  ) => Promise<void>;
  cancelOrder: (id: string, payload: CancelOrderPayload) => Promise<void>;

  // Finance
  returnOrder: (id: string, payload: ReturnOrderPayload) => Promise<void>;
  processInvoice: (id: string, payload: InvoicePayload) => Promise<void>;
  markAsReceived: (id: string) => Promise<void>;
  confirmPayment: (
    id: string,
    payload: { paymentDate: string; paymentNotes?: string },
  ) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => {
  const replaceOrder = (next: OrderItem) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === next.id ? next : o)),
    }));

  /**
   * Invoice gabungan mengubah status semua order di dalamnya sekaligus (Diterima, Lunas).
   * Server hanya mengembalikan order yang diklik, jadi order lain di invoice itu diambil ulang
   * supaya tabel tidak menampilkan status lama.
   */
  const replaceWithLinkedOrders = async (next: OrderItem) => {
    replaceOrder(next);
    const linkedIds = new Set(
      (next.invoices ?? [])
        .filter((inv) => inv.combined && inv.status !== "Batal")
        .flatMap((inv) => inv.orderNos ?? [])
        .filter((orderNo) => orderNo !== next.id),
    );
    const linked = await Promise.all(
      [...linkedIds].map((id) => jobsService.getOrderById(id).catch(() => undefined)),
    );
    linked.forEach((order) => order && replaceOrder(order));
  };

  return {
    orders: [],
    isLoading: false,

    resetOrders: () => set({ orders: [], isLoading: false }),

    fetchOrders: async () => {
      set({ isLoading: true });
      try {
        const orders = await jobsService.getSalesOrders();
        set({ orders, isLoading: false });
      } catch (err) {
        console.error("Gagal mengambil data order:", err);
        set({ isLoading: false });
      }
    },

    getOrderById: (id) => get().orders.find((o) => o.id === id),

    addOrder: async (newOrder) => {
      const created = await jobsService.createSalesOrder(newOrder);
      set((state) => ({ orders: [created, ...state.orders] }));
    },

    updateOrder: async (id, updated) => {
      replaceOrder(await jobsService.updateSalesOrder(id, updated));
    },

    deleteOrder: async (id) => {
      await jobsService.deleteSalesOrder(id);
      set((state) => ({
        orders: state.orders.filter((o) => o.id !== id),
      }));
    },

    sendToOperational: async (id) => {
      replaceOrder(await jobsService.sendToOperational(id));
    },

    resubmitRevision: async (id) => {
      const next = await jobsService.resubmitRevision(id);
      replaceOrder(next);
      return next;
    },

    saveOperational: async (id, payload) => {
      replaceOrder(await operationalService.updateOperational(id, payload));
    },

    updateOrderPosition: async (id, payload) => {
      replaceOrder(await operationalService.updateOrderPosition(id, payload));
    },

    updateDsrDocs: async (id, payload) => {
      replaceOrder(await operationalService.updateDsrDocs(id, payload));
    },

    completeOperation: async (id, payload) => {
      replaceOrder(await operationalService.completeOperation(id, payload));
    },

    cancelOrder: async (id, payload) => {
      replaceOrder(await operationalService.cancelOrder(id, payload));
    },

    returnOrder: async (id, payload) => {
      replaceOrder(await billingService.returnOrder(id, payload));
    },

    processInvoice: async (id, payload) => {
      replaceOrder(await billingService.processInvoice(id, payload));
    },

    markAsReceived: async (id) => {
      const today = new Date().toISOString().split("T")[0];
      await replaceWithLinkedOrders(
        await billingService.markAsReceived(id, today),
      );
    },

    confirmPayment: async (id, payload) => {
      await replaceWithLinkedOrders(
        await billingService.confirmPayment(id, payload),
      );
    },
  };
});
