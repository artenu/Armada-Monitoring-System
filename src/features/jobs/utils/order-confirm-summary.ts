import {
  getServiceCategory,
  isCustomsService,
  isRkbmService,
  SERVICE_SHORT_LABELS,
} from "@/data/service-constants";
import { resolveOrderFleetPairs } from "@/features/operational/utils/operational-utils";
import type {
  ConfirmDetail,
  ConfirmOptions,
} from "@/types/stores/confirm-store";
import type { OrderItem } from "@/types";
import { formatRupiah } from "@/utils/formatters";

const filled = (value?: string | null) => value?.trim() || "";
const positive = (value?: number | null): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

/** 1.234,5 MT */
export const formatMt = (value: number) =>
  `${value.toLocaleString("id-ID", { maximumFractionDigits: 4 })} MT`;

/** "2026-12-10" -> "10 Desember 2026" (tanpa geser zona waktu) */
export const formatLongDate = (value?: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!match) {
    return "-";
  }
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

/** Rincian tarif Spot yang diinput Sales (hanya nominal yang terisi) */
const spotTariffLines = (order: OrderItem): string[] => {
  const lines: string[] = [];
  const perTon = order.spotRatePerTon ?? order.customRatePerTon;
  if (positive(perTon)) {
    lines.push(`${formatRupiah(perTon)} /MT`);
  }
  if (positive(order.spotRatePerDoc)) {
    lines.push(
      `${formatRupiah(order.spotRatePerDoc)} /dokumen × ${order.spotDocQty || 1}`,
    );
  }
  if (positive(order.spotRateLumpsum)) {
    lines.push(
      `${formatRupiah(order.spotRateLumpsum)} lumpsum × ${order.spotLumpsumQty || 1}`,
    );
  }
  const rkbmLeg = (
    label: string,
    fee?: number,
    perTon?: number,
    perDoc?: number,
    docQty?: number,
    lumpsum?: number,
  ) => {
    if (positive(perTon)) {
      lines.push(`${label}: ${formatRupiah(perTon)} /MT`);
    } else if (positive(perDoc)) {
      lines.push(`${label}: ${formatRupiah(perDoc)} /dokumen × ${docQty || 1}`);
    } else if (positive(lumpsum)) {
      lines.push(`${label}: ${formatRupiah(lumpsum)} lumpsum`);
    } else if (positive(fee)) {
      lines.push(`${label}: ${formatRupiah(fee)}`);
    }
  };
  rkbmLeg(
    "Muat",
    order.rkbmMuatFee,
    order.rkbmMuatPerTon,
    order.rkbmMuatPerDoc,
    order.rkbmMuatDocQty,
    order.rkbmMuatLumpsum,
  );
  rkbmLeg(
    "Bongkar",
    order.rkbmBongkarFee,
    order.rkbmBongkarPerTon,
    order.rkbmBongkarPerDoc,
    order.rkbmBongkarDocQty,
    order.rkbmBongkarLumpsum,
  );
  if (positive(order.spotRateAmount)) {
    lines.push(formatRupiah(order.spotRateAmount));
  }
  if (positive(order.fenderFee)) {
    lines.push(`Fender: ${formatRupiah(order.fenderFee)}`);
  }
  if (positive(order.mooringFee)) {
    lines.push(`Mooring: ${formatRupiah(order.mooringFee)}`);
  }
  return lines;
};

/** Ringkasan tarif + peringatan bila datanya belum lengkap */
const describeTariff = (
  order: OrderItem,
): { value: string; warning?: string } => {
  if (order.rateType === "Spot") {
    const lines = spotTariffLines(order);
    return lines.length > 0
      ? { value: `Spot\n${lines.join("\n")}` }
      : {
          value: "Spot (nominal belum diisi)",
          warning: "Tarif Spot belum diisi nominalnya.",
        };
  }
  const contractNo = filled(order.contractNo);
  return contractNo
    ? { value: `Kontrak ${contractNo} (tarif mengikuti master kontrak)` }
    : {
        value: "Kontrak (nomor kontrak belum dipilih)",
        warning: "Nomor kontrak acuan belum dipilih.",
      };
};

/**
 * Konfirmasi "Kirim ke Operasional": ringkasan data yang terkunci setelah dikirim,
 * plus peringatan (tidak memblokir) untuk data yang tampak belum lengkap.
 */
export const buildSendToOpsConfirm = (order: OrderItem): ConfirmOptions => {
  const details: ConfirmDetail[] = [];
  const warnings: string[] = [];
  const isRkbm = isRkbmService(order.service);
  const isCustoms = isCustomsService(order.service);

  details.push({
    label: "Customer",
    value: filled(order.endUser)
      ? `${order.customer} (End user: ${order.endUser})`
      : order.customer || "-",
  });
  details.push({
    label: "Layanan",
    value: SERVICE_SHORT_LABELS[getServiceCategory(order.service)],
  });
  if (isRkbm) {
    details.push({
      label: "Jenis RKBM",
      value: order.rkbmType || "Muat / Bongkar",
    });
  }
  if (isCustoms) {
    details.push({
      label: "Moda / COO",
      value: `${order.customsTransportMode || "-"} • ${order.includeCoo ? "Termasuk COO" : "Tanpa COO"}`,
    });
  }

  const pairs = resolveOrderFleetPairs(order).filter(
    (p) => filled(p.tugBoat) || filled(p.barge),
  );
  if (pairs.length > 0) {
    details.push({
      label: `Armada (${pairs.length} pasang)`,
      value: pairs
        .map((p) => {
          const name = [filled(p.tugBoat), filled(p.barge)]
            .filter(Boolean)
            .join(" / ");
          return positive(p.tonnage)
            ? `${name} — ${formatMt(p.tonnage)}`
            : name;
        })
        .join("\n"),
    });
  } else {
    details.push({ label: "Armada", value: "Belum diisi", highlight: true });
    warnings.push("Armada (Tug Boat / Tongkang) belum diisi.");
  }
  if (filled(order.vessel)) {
    details.push({ label: "Mother Vessel", value: filled(order.vessel) });
  }

  details.push({
    label: "Rute",
    value: `${filled(order.pol) || "-"} → ${filled(order.pod) || "-"}`,
  });
  details.push({
    label: "Tanggal Pekerjaan",
    value: formatLongDate(order.startDate),
  });

  const tonnageOk = positive(order.estimatedTonnage);
  details.push({
    label: "Estimasi Tonase",
    value: tonnageOk ? formatMt(order.estimatedTonnage) : "Belum diisi",
    highlight: !tonnageOk,
  });
  if (!tonnageOk) {
    warnings.push("Estimasi tonase masih 0 / kosong.");
  }

  const tariff = describeTariff(order);
  details.push({
    label: "Tarif",
    value: tariff.value,
    highlight: Boolean(tariff.warning),
  });
  if (tariff.warning) {
    warnings.push(tariff.warning);
  }

  return {
    title: "Kirim ke Tim Operasional?",
    message: `Periksa kembali data order ${order.id} di bawah ini. Setelah dikirim, data Sales terkunci dan tidak bisa diubah lagi.`,
    details,
    warnings,
    confirmLabel: "Data Sudah Benar, Kirim",
    cancelLabel: "Periksa Lagi",
  };
};
