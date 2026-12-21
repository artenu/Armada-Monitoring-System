import {
  getServiceCategory,
  isRkbmService,
  SERVICE_SHORT_LABELS,
} from "@/data/service-constants";
import {
  formatLongDate,
  formatMt,
} from "@/features/jobs/utils/order-confirm-summary";
import { isInRevision } from "@/data/order-status";
import type {
  ConfirmDetail,
  ConfirmOptions,
} from "@/types/stores/confirm-store";
import type { OrderItem, BuildCompleteConfirmParams } from "@/types";

/** Selisih Final DSR vs estimasi tonase yang dianggap perlu dicek ulang (±20%) */
export const DSR_DEVIATION_LIMIT = 0.2;

const dateOnly = (value?: string | null) =>
  /^\d{4}-\d{2}-\d{2}/.test(value ?? "") ? (value as string).slice(0, 10) : "";

/** Selisih relatif DSR terhadap estimasi; undefined bila estimasi tidak ada */
export const dsrDeviation = (finalDsr: number, estimate?: number) =>
  typeof estimate === "number" && estimate > 0
    ? (finalDsr - estimate) / estimate
    : undefined;

const formatPercent = (ratio: number) =>
  `${ratio > 0 ? "+" : ""}${(ratio * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

/**
 * Selisih yang mudah dibaca. Selisih jauh ditambah perbandingan langsung, mis.
 * -99,7% -> "-99,7%, realisasi hanya 0,3% dari estimasi"; +250% -> "+250%, realisasi 3,5× estimasi".
 */
export const describeDeviation = (ratio: number) => {
  if (Math.abs(ratio) <= DSR_DEVIATION_LIMIT) {
    return formatPercent(ratio);
  }
  const share = 1 + ratio;
  return ratio < 0
    ? `${formatPercent(ratio)}, realisasi hanya ${formatPercent(share).replace("+", "")} dari estimasi`
    : `${formatPercent(ratio)}, realisasi ${share.toLocaleString("id-ID", { maximumFractionDigits: 1 })}× estimasi`;
};

/**
 * Tanggal mulai yang bisa diperbaiki sendiri oleh Operasional (Commenced di Update Ops).
 * RKBM tidak punya input Commenced, jadi tidak ada tanggal mulai yang memblokir.
 */
export const opsStartDate = (order: OrderItem) =>
  isRkbmService(order.service) ? "" : dateOnly(order.commencedDate);

/**
 * Tanggal Selesai Aktual (keputusan PO 15 Des 2026), diisi di "Update Ops" setelah dokumen wajib
 * terbit; sama untuk semua layanan. Order lama memakai tanggal selesai yang tersimpan; "" bila kosong.
 * Aturan server: operation-dates.ts.
 */
export const completionDateOf = (order: OrderItem) =>
  dateOnly(order.actualCompleteDate) || dateOnly(order.vesselCompleteDate);

/** Pesan error bila tanggal selesai lebih awal dari tanggal mulai Commenced (memblokir) */
export const completionDateError = (
  order: OrderItem,
  completeDate: string,
  dateLabel: string,
): string | null => {
  const start = opsStartDate(order);
  if (start && dateOnly(completeDate) && dateOnly(completeDate) < start) {
    return `${dateLabel} (${formatLongDate(completeDate)}) tidak boleh lebih awal dari Tanggal Mulai Commenced (${formatLongDate(start)}). Koreksi Tanggal Selesai Aktual atau Tanggal Commenced lewat "Update Ops".`;
  }
  return null;
};

/**
 * Konfirmasi "Selesai … & Lanjutkan ke Finance": ringkasan data yang menjadi dasar tagihan,
 * plus peringatan (tidak memblokir) untuk angka/tanggal yang tampak janggal.
 */
export const buildCompleteConfirm = ({
  order,
  actionTerm,
  dateLabel,
  completeDate,
  totalFinalDsr,
  totalEstimate,
  pairs,
  compareWithEstimate,
}: BuildCompleteConfirmParams): ConfirmOptions => {
  const details: ConfirmDetail[] = [];
  const warnings: string[] = [];
  const isRkbm = isRkbmService(order.service);

  details.push({ label: "Customer", value: order.customer || "-" });
  details.push({
    label: "Layanan",
    value: isRkbm
      ? `RKBM ${order.rkbmType || "Muat / Bongkar"}`
      : SERVICE_SHORT_LABELS[getServiceCategory(order.service)],
  });

  // Tanggal: rencana Sales hanya diperingatkan (Ops tidak bisa mengubahnya)
  const plannedStart = isRkbm
    ? dateOnly(order.commencedDate) || dateOnly(order.startDate)
    : dateOnly(order.startDate);
  const completeDay = dateOnly(completeDate);
  const beforePlanned = Boolean(
    plannedStart && completeDay && completeDay < plannedStart,
  );
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const inFuture = Boolean(completeDay && completeDay > todayStr);
  details.push({
    label: dateLabel,
    value: formatLongDate(completeDate),
    highlight: beforePlanned || inFuture,
  });
  if (beforePlanned) {
    warnings.push(
      `${dateLabel} lebih awal dari ${isRkbm ? "tanggal mulai pekerjaan" : "Tanggal Pekerjaan (Sales)"} ${formatLongDate(plannedStart)}. Pastikan tanggalnya tidak salah input.`,
    );
  }
  if (inFuture) {
    warnings.push(`${dateLabel} masih di masa depan (setelah hari ini).`);
  }

  // Final DSR per pasangan
  if (pairs.length > 1) {
    const lines = pairs.map((pair) => {
      if (pair.finalDsr === null) {
        return `${pair.label}: belum diisi`;
      }
      const dev = compareWithEstimate
        ? dsrDeviation(pair.finalDsr, pair.estimate)
        : undefined;
      if (dev !== undefined && Math.abs(dev) > DSR_DEVIATION_LIMIT) {
        warnings.push(
          `${pair.label}: Final DSR ${formatMt(pair.finalDsr)} vs estimasi ${formatMt(pair.estimate ?? 0)} (selisih ${describeDeviation(dev)}).`,
        );
      }
      return `${pair.label}: ${formatMt(pair.finalDsr)}${
        dev !== undefined ? ` (${describeDeviation(dev)})` : ""
      }`;
    });
    details.push({ label: "Final DSR per armada", value: lines.join("\n") });
  }

  // Total Final DSR vs estimasi
  if (totalFinalDsr === undefined) {
    details.push({
      label: "Final DSR",
      value: "Belum diisi — tagihan & PNBP memakai estimasi tonase",
      highlight: true,
    });
  } else {
    const dev = compareWithEstimate
      ? dsrDeviation(totalFinalDsr, totalEstimate)
      : undefined;
    const isFar = dev !== undefined && Math.abs(dev) > DSR_DEVIATION_LIMIT;
    details.push({
      label: pairs.length > 1 ? "Total Final DSR" : "Final DSR",
      value:
        dev !== undefined
          ? `${formatMt(totalFinalDsr)} (estimasi ${formatMt(totalEstimate)}, selisih ${describeDeviation(dev)})`
          : formatMt(totalFinalDsr),
      highlight: isFar,
    });
    if (isFar) {
      warnings.push(
        `Total Final DSR selisih ${describeDeviation(dev)} dari estimasi tonase Sales. Pastikan tidak salah ketik (mis. kelebihan atau kekurangan angka nol).`,
      );
    }
  }

  details.push({ label: "Dokumen wajib", value: "Lengkap" });

  return {
    title: isInRevision(order)
      ? "Kirim Kembali ke Finance?"
      : `Selesaikan ${actionTerm} & Teruskan ke Finance?`,
    message: `Order ${order.id} ${
      isInRevision(order)
        ? "selesai direvisi dan kembali"
        : "akan ditandai selesai dan langsung"
    } masuk antrean penagihan Finance. Data di bawah ini menjadi dasar perhitungan tagihan, jadi pastikan semuanya sudah benar.`,
    details,
    warnings,
    confirmLabel: "Data Sudah Benar, Selesaikan",
    cancelLabel: "Periksa Lagi",
  };
};
