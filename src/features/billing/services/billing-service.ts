import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { OrderItem, ReturnOrderPayload } from "@/types";
import type {
  CombinableOrdersResponse,
  CreateCombinedInvoicePayload,
  CreateOrderInvoicePayload,
  InvoiceDetail,
  InvoiceNumberCheckResult,
  InvoicePayload,
  PnbpQuoteRequest,
  PnbpQuoteResponse,
  ServiceEstimate,
} from "@/types/finance/financeTypes";

export const billingService = {
  // 1. Ambil Order yang masuk ke pipeline Finance
  async getBillingOrders(): Promise<OrderItem[]> {
    const response =
      await apiClient.get<ApiResponse<OrderItem[]>>("/billing/orders");
    return response.data.data;
  },

  // 2. Terbitkan Faktur & Kirim ke Customer (Jalur lama per order -> Terkirim)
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

  // 3. Konfirmasi Faktur Diterima Customer (Jalur lama per order -> Diterima)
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

  // 4. Konfirmasi Pembayaran Lunas (Jalur lama per order -> Lunas)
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

  // 4b. Kembalikan order yang datanya salah ke Operasional / Sales (-> Perlu Revisi)
  async returnOrder(
    orderId: string,
    payload: ReturnOrderPayload,
  ): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/billing/orders/${orderId}/return`,
      payload,
    );
    return response.data.data;
  },

  // --- Jalur Baru: Multi-Invoice per Order ---

  // 5. Ambil semua invoice milik satu order
  async getOrderInvoices(orderId: string): Promise<InvoiceDetail[]> {
    const response = await apiClient.get<ApiResponse<InvoiceDetail[]>>(
      `/billing/orders/${orderId}/invoices`,
    );
    return response.data.data;
  },

  // 6. Terbitkan invoice (satu invoice aktif per order; 409 bila masih ada yang belum Batal)
  async createOrderInvoice(
    orderId: string,
    payload: CreateOrderInvoicePayload,
  ): Promise<InvoiceDetail> {
    const response = await apiClient.post<ApiResponse<InvoiceDetail>>(
      `/billing/orders/${orderId}/invoices`,
      payload,
    );
    return response.data.data;
  },

  // 7. Cek ketersediaan nomor invoice manual saat mengetik
  async checkInvoiceNumber(
    invoiceNo: string,
  ): Promise<InvoiceNumberCheckResult> {
    const response = await apiClient.get<ApiResponse<InvoiceNumberCheckResult>>(
      "/billing/invoices/check-number",
      { params: { invoiceNo } },
    );
    return response.data.data;
  },

  // 8. Tandai satu invoice Diterima
  async markInvoiceAsReceived(
    invoiceId: string,
    receivedDate?: string,
  ): Promise<InvoiceDetail> {
    const response = await apiClient.patch<ApiResponse<InvoiceDetail>>(
      `/billing/invoices/${invoiceId}/received`,
      { receivedDate },
    );
    return response.data.data;
  },

  // 9. Konfirmasi pelunasan satu invoice
  async confirmInvoicePayment(
    invoiceId: string,
    payload: {
      paymentDate: string;
      paymentNotes?: string;
    },
  ): Promise<InvoiceDetail> {
    const response = await apiClient.post<ApiResponse<InvoiceDetail>>(
      `/billing/invoices/${invoiceId}/payment`,
      payload,
    );
    return response.data.data;
  },

  // 10. Batalkan satu invoice (nomor dapat dipakai ulang)
  async cancelInvoice(
    invoiceId: string,
    reason: string,
  ): Promise<InvoiceDetail> {
    const response = await apiClient.post<ApiResponse<InvoiceDetail>>(
      `/billing/invoices/${invoiceId}/cancel`,
      { reason },
    );
    return response.data.data;
  },

  // 11. Quote estimasi PNBP otomatis dari Master Data (untuk Job Sales)
  async quotePnbp(payload: PnbpQuoteRequest): Promise<PnbpQuoteResponse> {
    const response = await apiClient.post<ApiResponse<PnbpQuoteResponse>>(
      "/billing/pnbp/quote",
      payload,
    );
    return response.data.data;
  },

  // 12. Ambil rincian PNBP resmi order dari Master Data (untuk Modal Invoice)
  async getOrderPnbp(orderId: string): Promise<PnbpQuoteResponse> {
    const response = await apiClient.get<ApiResponse<PnbpQuoteResponse>>(
      `/billing/orders/${orderId}/pnbp`,
    );
    return response.data.data;
  },

  // Perkiraan nilai jasa order Siap Ditagihkan (rumus sama dengan modal invoice & Analitik)
  async getServiceEstimates(): Promise<ServiceEstimate[]> {
    const response = await apiClient.get<ApiResponse<ServiceEstimate[]>>(
      "/billing/orders/service-estimates",
    );
    return response.data.data;
  },

  // 13. Order RKBM lain yang bisa digabung dalam satu invoice (customer, Mother Vessel, jenis RKBM sama)
  async getCombinableOrders(orderId: string): Promise<CombinableOrdersResponse> {
    const response = await apiClient.get<ApiResponse<CombinableOrdersResponse>>(
      `/billing/orders/${orderId}/combinable`,
    );
    return response.data.data;
  },

  // 14. Terbitkan satu invoice gabungan untuk beberapa order RKBM
  async createCombinedInvoice(
    payload: CreateCombinedInvoicePayload,
  ): Promise<InvoiceDetail> {
    const response = await apiClient.post<ApiResponse<InvoiceDetail>>(
      "/billing/invoices/combined",
      payload,
    );
    return response.data.data;
  },
};
