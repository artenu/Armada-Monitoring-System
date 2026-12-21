import type { OrderItem } from "@/types";
import {
  isCustomsService,
  isFenderMooringService,
  isPbmService,
  isRkbmService,
} from "@/data/service-constants";
import { getPbmPnbpDocs } from "@/features/operational/constants/pbm-pnbp-docs";
import {
  resolveOrderFleetPairs,
  resolveRkbmTriggerMeta,
} from "@/features/operational/utils/operational-utils";

export interface OrderDocument {
  label: string;
  /** Kosong = belum diunggah */
  url?: string;
  name?: string;
  /** Keterangan saat belum diunggah, mis. "Opsional" */
  note?: string;
}

export interface OrderDocumentGroup {
  title: string;
  docs: OrderDocument[];
}

const doc = (
  label: string,
  url?: string,
  name?: string,
  note?: string,
): OrderDocument => ({
  label,
  url: url?.trim() || undefined,
  name: name?.trim() || undefined,
  note,
});

const OPTIONAL = "Opsional";

const rkbmDocs = (order: OrderItem): OrderDocument[] => {
  const meta = resolveRkbmTriggerMeta(order);
  // `rkbmDoc*` = field lama sebelum SK dipisah Muat dan Bongkar
  const muat = order.rkbmMuatDocUrl
    ? [order.rkbmMuatDocUrl, order.rkbmMuatDocName]
    : [order.rkbmDocUrl, order.rkbmDocName];
  const bongkar =
    order.rkbmBongkarDocUrl || meta.rkbmType !== "Bongkar"
      ? [order.rkbmBongkarDocUrl, order.rkbmBongkarDocName]
      : [order.rkbmDocUrl, order.rkbmDocName];
  if (meta.isSingleUnified) {
    const [url, name] = muat[0] ? muat : bongkar;
    return [doc("SK RKBM Muat / Bongkar", url, name)];
  }
  return [
    ...(meta.showMuatDoc ? [doc("SK RKBM Muat", ...muat)] : []),
    ...(meta.showBongkarDoc ? [doc("SK RKBM Bongkar", ...bongkar)] : []),
  ];
};

const mainDocs = (order: OrderItem): OrderDocument[] => {
  if (isPbmService(order.service)) {
    return [
      doc("Statement of Fact (SOF)", order.sofDocUrl, order.sofDocName),
      doc("Stowage Plan", order.staleweightDocUrl, order.staleweightDocName),
      doc("Final DSR", order.finalDsrDocUrl, order.finalDsrDocName),
      doc("No Damage Report", order.noDamageDocUrl, order.noDamageDocName),
    ];
  }
  if (isRkbmService(order.service)) {
    return rkbmDocs(order);
  }
  if (isCustomsService(order.service)) {
    return [
      doc("PEB", order.pebDocUrl, order.pebDocName),
      doc("NPE", order.npeDocUrl, order.npeDocName),
      ...(order.includeCoo
        ? [doc("COO", order.cooDocUrl, order.cooDocName)]
        : []),
    ];
  }
  if (isFenderMooringService(order.service)) {
    const note = "Minimal 1 dari 3";
    return [
      doc(
        "Mooring Report",
        order.mooringReportDocUrl || order.mooringDocUrl,
        order.mooringReportDocUrl
          ? order.mooringReportDocName
          : order.mooringDocName,
        note,
      ),
      doc(
        "Mooring Job Order",
        order.mooringJobOrderDocUrl,
        order.mooringJobOrderDocName,
        note,
      ),
      doc(
        "Proof of Service Fender",
        order.fenderDocUrl,
        order.fenderDocName,
        note,
      ),
    ];
  }
  return [];
};

const pnbpDocs = (order: OrderItem): OrderDocument[] => {
  if (isRkbmService(order.service)) {
    return [
      doc(
        "PNBP Jasa Barang",
        order.pnbpBarangDocUrl,
        order.pnbpBarangDocName,
        OPTIONAL,
      ),
      doc(
        "PNBP Jasa PBM",
        order.pnbpPbmDocUrl,
        order.pnbpPbmDocName,
        OPTIONAL,
      ),
    ];
  }
  return (getPbmPnbpDocs(order)?.docs ?? []).map(
    ({ label, urlKey, nameKey }) =>
      doc(label, order[urlKey], order[nameKey], OPTIONAL),
  );
};

const pairDsrDocs = (order: OrderItem): OrderDocument[] => {
  const perPair =
    isRkbmService(order.service) ||
    (isCustomsService(order.service) &&
      order.customsTransportMode !== "Vessel");
  return perPair
    ? resolveOrderFleetPairs(order).map((pair) =>
        doc(
          [pair.tugBoat, pair.barge].filter(Boolean).join(" / "),
          pair.finalDsrDocUrl,
          pair.finalDsrDocName,
          OPTIONAL,
        ),
      )
    : [];
};

/** Berkas dari versi lama aplikasi; hanya tampil bila memang ada */
const legacyDocs = (order: OrderItem): OrderDocument[] =>
  [
    doc("SKAB", order.skabFileUrl, order.skabFileName),
    doc("SKB", order.skbFileUrl, order.skbFileName),
    doc("Royalty", order.royaltyFileUrl, order.royaltyFileName),
    doc("LHV", order.lhvFileUrl, order.lhvFileName),
    doc("Bunker Order", order.boFileUrl, order.boFileName),
    doc("DSR", order.dsrFileUrl, order.dsrFileName),
  ].filter((d) => d.url);

/** Semua dokumen yang diunggah Operasional untuk sebuah order, termasuk yang belum ada */
export const getOrderDocumentGroups = (
  order: OrderItem,
): OrderDocumentGroup[] =>
  [
    { title: "Dokumen Kesiapan Penagihan", docs: mainDocs(order) },
    { title: "Dokumen PNBP", docs: pnbpDocs(order) },
    { title: "Final DSR per Armada", docs: pairDsrDocs(order) },
    { title: "Dokumen Lainnya", docs: legacyDocs(order) },
  ].filter((group) => group.docs.length > 0);

export const countOrderDocuments = (order: OrderItem) => {
  const docs = getOrderDocumentGroups(order).flatMap((group) => group.docs);
  return { total: docs.length, uploaded: docs.filter((d) => d.url).length };
};
