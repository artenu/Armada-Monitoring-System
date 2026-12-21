import type { OrderItem } from "@/types";
import type { PbmPnbpDocConfig } from "@/types/Operational/operationalTypes";
import { isPbmService } from "@/data/service-constants";

/** Dokumen PNBP PBM per pelabuhan (21 Des 2026). Semuanya opsional. */
const PBM_PNBP_DOCS_BY_PORT: ReadonlyArray<{
  portName: string;
  docs: readonly PbmPnbpDocConfig[];
}> = [
  {
    portName: "Muara Jawa",
    docs: [
      {
        label: "PNBP STS",
        nameKey: "pnbpStsDocName",
        urlKey: "pnbpStsDocUrl",
      },
      {
        label: "PNBP Jasa Pengawasan",
        nameKey: "pnbpPengawasanDocName",
        urlKey: "pnbpPengawasanDocUrl",
      },
      {
        label: "PNBP Jasa Alat",
        nameKey: "pnbpAlatDocName",
        urlKey: "pnbpAlatDocUrl",
      },
    ],
  },
  {
    portName: "Muara Berau",
    docs: [
      {
        label: "PNBP Jasa Mother Vessel",
        nameKey: "pnbpMotherVesselDocName",
        urlKey: "pnbpMotherVesselDocUrl",
      },
    ],
  },
];

const normalize = (value?: string) =>
  (value ?? "").trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Dokumen PNBP untuk order PBM menurut lokasinya. Urutan lokasi sama dengan perhitungan PNBP di
 * backend: POD, POL, lalu Lokasi Kegiatan. null = bukan PBM / pelabuhan tanpa dokumen khusus.
 */
export const getPbmPnbpDocs = (order: OrderItem) => {
  if (!isPbmService(order.service)) {
    return null;
  }
  for (const location of [order.pod, order.pol, order.kegiatanLokasi]) {
    const match = PBM_PNBP_DOCS_BY_PORT.find((port) =>
      normalize(location).includes(normalize(port.portName)),
    );
    if (match) {
      return match;
    }
  }
  return null;
};
