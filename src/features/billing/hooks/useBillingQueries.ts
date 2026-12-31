import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { billingService } from "@/features/billing/services/billing-service";
import type {
  CreateCombinedInvoicePayload,
  CreateOrderInvoicePayload,
  InvoiceDetail,
  PnbpQuoteRequest,
} from "@/types/finance/financeTypes";

export const useOrderInvoicesQuery = (orderId: string) =>
  useQuery({
    queryKey: queryKeys.orders.invoices(orderId),
    queryFn: () => billingService.getOrderInvoices(orderId),
    enabled: Boolean(orderId),
    staleTime: 1000 * 30,
  });

/** Perkiraan nilai jasa order yang belum ditagih, untuk Rangkuman Tagihan */
export const useServiceEstimatesQuery = () =>
  useQuery({
    queryKey: queryKeys.orders.serviceEstimates,
    queryFn: () => billingService.getServiceEstimates(),
    staleTime: 0,
  });

export const useCheckInvoiceNumberQuery = (debouncedInvoiceNo: string) => {
  const trimmed = debouncedInvoiceNo.trim();
  return useQuery({
    queryKey: queryKeys.orders.checkInvoiceNo(trimmed),
    queryFn: () => billingService.checkInvoiceNumber(trimmed),
    enabled: Boolean(trimmed),
    staleTime: 0,
    gcTime: 1000 * 30,
    retry: 0,
  });
};

export const useCreateOrderInvoiceMutation = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderInvoicePayload) =>
      billingService.createOrderInvoice(orderId, payload),
    onSuccess: (created) => {
      qc.setQueryData<InvoiceDetail[]>(
        queryKeys.orders.invoices(orderId),
        (prev: InvoiceDetail[] | undefined) => [created, ...(prev ?? [])],
      );
      void qc.invalidateQueries({ queryKey: queryKeys.orders.invoices(orderId) });
      void qc.invalidateQueries({
        queryKey: queryKeys.orders.checkInvoiceNo(created.invoiceNo),
      });
    },
  });
};

export const useMarkInvoiceReceivedMutation = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      invoiceId,
      receivedDate,
    }: {
      invoiceId: string;
      receivedDate?: string;
    }) => billingService.markInvoiceAsReceived(invoiceId, receivedDate),
    onSuccess: (updated) => {
      qc.setQueryData<InvoiceDetail[]>(
        queryKeys.orders.invoices(orderId),
        (prev: InvoiceDetail[] | undefined) =>
          (prev ?? []).map((inv: InvoiceDetail) =>
            inv.id === updated.id ? updated : inv,
          ),
      );
    },
  });
};

export const useConfirmInvoicePaymentMutation = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      invoiceId,
      paymentDate,
      paymentNotes,
    }: {
      invoiceId: string;
      paymentDate: string;
      paymentNotes?: string;
    }) =>
      billingService.confirmInvoicePayment(invoiceId, {
        paymentDate,
        paymentNotes,
      }),
    onSuccess: (updated) => {
      qc.setQueryData<InvoiceDetail[]>(
        queryKeys.orders.invoices(orderId),
        (prev: InvoiceDetail[] | undefined) =>
          (prev ?? []).map((inv: InvoiceDetail) =>
            inv.id === updated.id ? updated : inv,
          ),
      );
    },
  });
};

export const useCancelInvoiceMutation = (orderId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, reason }: { invoiceId: string; reason: string }) =>
      billingService.cancelInvoice(invoiceId, reason),
    onSuccess: (updated) => {
      qc.setQueryData<InvoiceDetail[]>(
        queryKeys.orders.invoices(orderId),
        (prev: InvoiceDetail[] | undefined) =>
          (prev ?? []).map((inv: InvoiceDetail) =>
            inv.id === updated.id ? updated : inv,
          ),
      );
      void qc.invalidateQueries({
        queryKey: queryKeys.orders.checkInvoiceNo(updated.invoiceNo),
      });
    },
  });
};

export const usePnbpQuoteQuery = (
  payload: PnbpQuoteRequest | null,
  payloadKey: string,
  enabled: boolean,
) =>
  useQuery({
    queryKey: queryKeys.orders.pnbpQuote(payloadKey),
    queryFn: () => {
      if (!payload) {
        throw new Error("PNBP quote payload is required");
      }
      return billingService.quotePnbp(payload);
    },
    enabled: Boolean(enabled && payload),
    staleTime: 1000 * 30,
    retry: 0,
  });

/** Kandidat invoice gabungan (hanya RKBM berstatus Siap Ditagihkan) */
export const useCombinableOrdersQuery = (orderId: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.orders.combinable(orderId),
    queryFn: () => billingService.getCombinableOrders(orderId),
    enabled: Boolean(orderId && enabled),
    staleTime: 0,
    retry: 0,
  });

/** Invoice gabungan menyentuh beberapa order sekaligus, jadi cache invoice semua order di-refresh */
export const useCreateCombinedInvoiceMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCombinedInvoicePayload) =>
      billingService.createCombinedInvoice(payload),
    onSuccess: (created, payload) => {
      for (const orderNo of payload.orderNos) {
        void qc.invalidateQueries({ queryKey: queryKeys.orders.invoices(orderNo) });
        void qc.invalidateQueries({ queryKey: queryKeys.orders.combinable(orderNo) });
        void qc.invalidateQueries({ queryKey: queryKeys.orders.pnbp(orderNo) });
      }
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      void qc.invalidateQueries({
        queryKey: queryKeys.orders.checkInvoiceNo(created.invoiceNo),
      });
    },
  });
};

export const useOrderPnbpQuery = (orderId: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.orders.pnbp(orderId),
    queryFn: () => billingService.getOrderPnbp(orderId),
    enabled: Boolean(orderId && enabled),
    staleTime: 0,
    retry: 0,
  });
