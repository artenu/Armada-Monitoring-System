import type { JobMasterOptions, JobTabConfig } from "@/types";
import {
  getActiveMasterItems,
  getActiveMasterNames,
} from "@/data/master-storage";

/**
 * Ambil seluruh opsi master data (berstatus Aktif) untuk form pekerjaan/order
 */
export const loadJobMasterOptions = (): JobMasterOptions => ({
  customerList: getActiveMasterItems("customer"),
  tugList: getActiveMasterNames("tug-boat"),
  bargeList: getActiveMasterNames("barge"),
  vesselList: getActiveMasterNames("vessel"),
  polList: getActiveMasterNames("pol"),
  podList: getActiveMasterNames("pod"),
  lokasiList: getActiveMasterNames("lokasi"),
});

/** Tab kategori di halaman Job Sales */
export const JOB_TAB_CONFIGS: JobTabConfig[] = [
  { id: "all", label: "Semua" },
  { id: "draft", label: "Draft" },
  { id: "revision", label: "Perlu Revisi" },
  { id: "ops", label: "Di Operasional" },
  { id: "billing", label: "Ditagihkan" },
  { id: "paid", label: "Lunas" },
  { id: "cancelled", label: "Dibatalkan" },
];
