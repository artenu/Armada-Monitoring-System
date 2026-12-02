import type { JobMasterOptions } from "@/types";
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
