import type { OperationalTabConfig, OperationalDocumentConfig } from "@/types";
import { getActiveMasterNames } from "@/data/master-storage";

export const OPERATIONAL_TAB_CONFIGS: OperationalTabConfig[] = [
  { id: "all", label: "Semua" },
  { id: "pending", label: "Belum Diproses" },
  { id: "loading", label: "Proses Ops" },
  { id: "completed", label: "Selesai Ops" },
];

export const getMasterAgentList = (): string[] => getActiveMasterNames("agen");

export const getMasterLocationList = (): string[] =>
  getActiveMasterNames("lokasi");

export const OPERATIONAL_DOCUMENTS_CONFIG: OperationalDocumentConfig[] = [
  {
    key: "hasSkab",
    id: "chk-skab",
    label: "SKAB",
    description: "Surat Keterangan Asal Barang",
  },
  {
    key: "hasSkb",
    id: "chk-skb",
    label: "SKB",
    description: "Surat Keterangan Bebas",
  },
  {
    key: "hasRoyalty",
    id: "chk-royalty",
    label: "Royalty ESDM",
    description: "Bukti Setor Royalty",
  },
  {
    key: "hasLhv",
    id: "chk-lhv",
    label: "LHV",
    description: "Laporan Hasil Verifikasi",
  },
  {
    key: "hasBo",
    id: "chk-bo",
    label: "Booking Order BUP",
    description: "Pemesanan Jasa Pelabuhan BUP",
  },
  {
    key: "hasDsr",
    id: "chk-dsr",
    label: "DSR",
    description: "Daily Stevedoring Report",
  },
];
