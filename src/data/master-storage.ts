import type { MasterItem, MasterResourceKey } from "@/types/master/master-data";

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
