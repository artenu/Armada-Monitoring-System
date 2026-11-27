import type { MasterItem, MasterResourceKey } from "@/types/master/master-data";
import { MASTER_CONFIGS } from "@/data/master-configs";

export type MasterStore = Record<MasterResourceKey, MasterItem[]>;

const createEmptyMasterStore = (): MasterStore => ({
  customer: [],
  "tug-boat": [],
  barge: [],
  vessel: [],
  lokasi: [],
  pol: [],
  pod: [],
  agen: [],
  "drop-point": [],
});

// Cache memori untuk dropdown form (diisi dari GET /master setelah login / refresh)
let memoryMasterStore: MasterStore | null = null;

export const clearMasterMemoryCache = (): void => {
  memoryMasterStore = null;
};

export const readMasterStore = (): MasterStore => {
  return memoryMasterStore ?? createEmptyMasterStore();
};

export const writeMasterStore = (store: MasterStore): void => {
  memoryMasterStore = {
    ...createEmptyMasterStore(),
    ...store,
  };
};

export const setMasterResourceCache = (
  resource: MasterResourceKey,
  items: MasterItem[],
): void => {
  const current = readMasterStore();
  writeMasterStore({
    ...current,
    [resource]: items,
  });
};

/** Item master berstatus Aktif untuk sebuah resource */
export const getActiveMasterItems = (
  resource: MasterResourceKey,
): MasterItem[] =>
  (readMasterStore()[resource] || []).filter((item) => item.status === "Aktif");

/** Nama item master berstatus Aktif untuk sebuah resource */
export const getActiveMasterNames = (resource: MasterResourceKey): string[] =>
  getActiveMasterItems(resource).map((item) => item.nama);

/** Tambah item master baru ke cache memori dan kembalikan item yang dibuat */
export const addMasterItemDirect = (
  resource: MasterResourceKey,
  name: string,
  extra?: Partial<MasterItem>,
): MasterItem => {
  const store = readMasterStore();
  const items = store[resource] || [];
  const existing = items.find(
    (it) => it.nama.trim().toLowerCase() === name.trim().toLowerCase(),
  );
  if (existing) {
    return existing;
  }
  const prefix = MASTER_CONFIGS[resource]?.prefix || "ITEM";
  const newItem: MasterItem = {
    id: String(items.length + 1),
    kode: `${prefix}-${String(items.length + 1).padStart(3, "0")}`,
    nama: name.trim(),
    status: "Aktif",
    ...extra,
  };
  writeMasterStore({
    ...store,
    [resource]: [...items, newItem],
  });
  return newItem;
};
