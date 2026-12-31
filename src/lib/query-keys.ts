import type { MasterResourceKey } from "@/types/master/master-data";

export const queryKeys = {
  master: {
    all: ["master"] as const,
    allItems: ["master", "items", "all"] as const,
    preloadAll: ["master", "preload-all"] as const,
    items: (resource: MasterResourceKey) =>
      ["master", "items", resource] as const,
    contractRates: ["master", "contract-rates"] as const,
    pnbpRates: ["master", "pnbp-rates"] as const,
  },
  orders: {
    all: ["orders"] as const,
    invoices: (orderId: string) => ["orders", orderId, "invoices"] as const,
    pnbp: (orderId: string) => ["billing", "orders", orderId, "pnbp"] as const,
    combinable: (orderId: string) =>
      ["billing", "orders", orderId, "combinable"] as const,
    pnbpQuote: (key: string) => ["billing", "pnbp", "quote", key] as const,
    serviceEstimates: ["billing", "service-estimates"] as const,
    checkInvoiceNo: (invoiceNo: string) =>
      ["billing", "check-number", invoiceNo] as const,
  },
  users: {
    all: ["users"] as const,
  },
  analytics: {
    revenue: (year?: number, month?: number) =>
      ["analytics", "revenue", year ?? "current", month ?? "all"] as const,
  },
};
