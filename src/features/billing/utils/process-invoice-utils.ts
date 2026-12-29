import type { OrderItem } from "@/types";
import type { CombinableOrder } from "@/types/finance/financeTypes";
import { formatDateIndo } from "@/utils/date";

export const formatNumber = (value: number) => value.toLocaleString("id-ID");

/** "Jasa Pengurusan RKBM Muat TB A / BG B (12 Des)" -> "TB A / BG B" */
export const fleetLabel = (description: string) =>
  description
    .replace(/^Jasa Pengurusan RKBM\s*(Muat|Bongkar|Muat & Bongkar)?\s*/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "");

/** Syarat order bisa digabung, mis. "RKBM Muat • PT A • MV B • Tgl. Pekerjaan … • Siap Ditagihkan" */
export const combinedCriteria = (
  self: CombinableOrder | undefined,
  customer: string,
) =>
  [
    self?.rkbmType ? `RKBM ${self.rkbmType}` : "RKBM",
    customer,
    self?.vessel || "-",
    self?.startDate ? `Tgl. Pekerjaan ${formatDateIndo(self.startDate)}` : null,
    "Siap Ditagihkan",
  ]
    .filter(Boolean)
    .join(" • ");

/** Label tombol simpan di modal invoice */
export const getSubmitLabel = ({
  order,
  combinedCount,
  markAsPaidNow,
}: {
  order: OrderItem;
  /** Jumlah order terpilih bila mode gabungan, selain itu null */
  combinedCount: number | null;
  markAsPaidNow: boolean;
}) => {
  if (combinedCount !== null) {
    return `Terbitkan Invoice Gabungan (${combinedCount} order)`;
  }
  if (markAsPaidNow && order.status !== "Lunas") {
    return "Upload & Tandai Lunas";
  }
  return order.invoiceNo ? "Simpan Perubahan" : "Upload Invoice";
};
