import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  MasterItem,
  MasterResourceKey,
  PnbpPortRate,
} from "@/types/master/master-data";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import {
  readMasterStore,
  writeMasterStore,
  setMasterResourceCache,
  type MasterStore,
} from "@/data/master-storage";
import {
  getContractRatesFromStorage,
  saveContractRatesToStorage,
  getPnbpPortRatesFromStorage,
  savePnbpPortRatesToStorage,
} from "@/data/pricing-data";

/**
 * Layanan Master Data & Tarif.
 * Response disinkronkan ke cache memori agar dropdown form selalu mutakhir.
 */
export const masterService = {
  // 0. Ambil Semua Master Data Sekaligus (GET /master) untuk mengisi cache dropdown setelah login
  async getAllMasterItems(): Promise<MasterStore> {
    const response = await apiClient.get<ApiResponse<MasterStore>>("/master");
    writeMasterStore(response.data.data);
    return response.data.data;
  },

  // Preload seluruh cache dropdown + tarif kontrak + tarif PNBP setelah login/refresh
  async preloadAllMasterData(): Promise<void> {
    await Promise.allSettled([
      this.getAllMasterItems(),
      this.getContractRates(),
      this.getPnbpPortRates(),
    ]);
  },

  // 1. Ambil Data Master Resource (customer, tug-boat, barge, lokasi, agen, dll)
  async getMasterItems(resource: MasterResourceKey): Promise<MasterItem[]> {
    const response = await apiClient.get<ApiResponse<MasterItem[]>>(
      `/master/${resource}`,
    );
    setMasterResourceCache(resource, response.data.data);
    return response.data.data;
  },

  // 2. Simpan atau Update Master Item
  async saveMasterItem(
    resource: MasterResourceKey,
    item: Omit<MasterItem, "id" | "kode"> & { id?: string; kode?: string },
  ): Promise<MasterItem> {
    const response = await apiClient.post<ApiResponse<MasterItem>>(
      `/master/${resource}`,
      item,
    );
    const saved = response.data.data;
    const current = readMasterStore()[resource] || [];
    const exists = current.some((it) => it.id === saved.id);
    setMasterResourceCache(
      resource,
      exists
        ? current.map((it) => (it.id === saved.id ? saved : it))
        : [...current, saved],
    );
    return saved;
  },

  // 2b. Quick Add Master Item ke backend (tanpa id & kode; pakai hasil dari server)
  async quickAddMasterItem(
    resource: MasterResourceKey,
    name: string,
    extra?: Partial<Omit<MasterItem, "id" | "kode" | "nama">>,
  ): Promise<MasterItem> {
    const trimmed = name.trim();
    const existing = (readMasterStore()[resource] || []).find(
      (it) => it.nama.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (existing) {
      return existing;
    }
    return this.saveMasterItem(resource, {
      nama: trimmed,
      status: "Aktif",
      ...extra,
    });
  },

  // 3. Hapus Master Item
  async deleteMasterItem(
    resource: MasterResourceKey,
    id: string,
  ): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/master/${resource}/${id}`);
    const current = readMasterStore()[resource] || [];
    setMasterResourceCache(
      resource,
      current.filter((it) => it.id !== id),
    );
  },

  // 4. Ambil Data Tarif Kontrak Customer
  async getContractRates(): Promise<CustomerContractRate[]> {
    const response = await apiClient.get<ApiResponse<CustomerContractRate[]>>(
      "/master/contract-rates",
    );
    saveContractRatesToStorage(response.data.data);
    return response.data.data;
  },

  // 5. Simpan / Update Tarif Kontrak Customer
  async saveContractRate(
    rate: CustomerContractRate,
  ): Promise<CustomerContractRate> {
    const response = await apiClient.post<ApiResponse<CustomerContractRate>>(
      "/master/contract-rates",
      rate,
    );
    const saved = response.data.data;
    const current = getContractRatesFromStorage();
    const exists = current.some((r) => r.id === saved.id);
    saveContractRatesToStorage(
      exists
        ? current.map((r) => (r.id === saved.id ? saved : r))
        : [...current, saved],
    );
    return saved;
  },

  // 6. Hapus Tarif Kontrak Customer
  async deleteContractRate(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(
      `/master/contract-rates/${id}`,
    );
    saveContractRatesToStorage(
      getContractRatesFromStorage().filter((r) => r.id !== id),
    );
  },

  // 7. Ambil Data Tarif PNBP Pelabuhan (MOM 24 Nov 2026)
  async getPnbpPortRates(): Promise<PnbpPortRate[]> {
    const response = await apiClient.get<ApiResponse<PnbpPortRate[]>>(
      "/master/pnbp-rates",
    );
    savePnbpPortRatesToStorage(response.data.data);
    return response.data.data;
  },

  // 8. Simpan / Update Tarif PNBP Pelabuhan
  async savePnbpPortRate(rate: PnbpPortRate): Promise<PnbpPortRate> {
    const response = await apiClient.post<ApiResponse<PnbpPortRate>>(
      "/master/pnbp-rates",
      rate,
    );
    const saved = response.data.data;
    const current = getPnbpPortRatesFromStorage();
    const exists = current.some((r) => r.id === saved.id);
    savePnbpPortRatesToStorage(
      exists
        ? current.map((r) => (r.id === saved.id ? saved : r))
        : [...current, saved],
    );
    return saved;
  },

  // 9. Hapus Tarif PNBP Pelabuhan
  async deletePnbpPortRate(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/master/pnbp-rates/${id}`);
    savePnbpPortRatesToStorage(
      getPnbpPortRatesFromStorage().filter((r) => r.id !== id),
    );
  },
};
