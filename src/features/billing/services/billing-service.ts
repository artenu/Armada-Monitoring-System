import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { OrderItem } from "@/types";
import type { InvoicePayload } from "@/types/finance/financeTypes";

export const billingService = {
  // 1. Ambil Order yang masuk ke pipeline Finance
  async getBillingOrders(): Promise<OrderItem[]> {
    const response =
      await apiClient.get<ApiResponse<OrderItem[]>>("/billing/orders");
    return response.data.data;
  },

  // 2. Terbitkan Faktur & Kirim ke Customer (Status -> Terkirim)
  async processInvoice(
    orderId: string,
    payload: InvoicePayload,
  ): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/billing/orders/${orderId}/invoice`,
      payload,
    );
    return response.data.data;
  },

  // 3. Konfirmasi Faktur Diterima Customer (Status -> Diterima)
  async markAsReceived(
    orderId: string,
    receivedDate?: string,
  ): Promise<OrderItem> {
    const response = await apiClient.patch<ApiResponse<OrderItem>>(
      `/billing/orders/${orderId}/received`,
      { receivedDate },
    );
    return response.data.data;
  },

  // 4. Konfirmasi Pembayaran Lunas (Status -> Lunas)
  async confirmPayment(
    orderId: string,
    payload: {
      paymentDate: string;
      paymentNotes?: string;
    },
  ): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/billing/orders/${orderId}/payment`,
      payload,
    );
    return response.data.data;
  },
};
