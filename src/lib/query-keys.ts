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
    checkInvoiceNo: (invoiceNo: string) =>
      ["billing", "check-number", invoiceNo] as const,
  },
  users: {
    all: ["users"] as const,
  },
};
