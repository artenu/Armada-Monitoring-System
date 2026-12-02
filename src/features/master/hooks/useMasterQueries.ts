import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { masterService } from "@/features/master/services/master-service";
import { readMasterStore, type MasterStore } from "@/data/master-storage";
import {
  getContractRatesFromStorage,
  getPnbpPortRatesFromStorage,
} from "@/data/pricing-data";
import { loadJobMasterOptions } from "@/data/job-data";
import type {
  MasterItem,
  MasterResourceKey,
  PnbpPortRate,
} from "@/types/master/master-data";
import type { CustomerContractRate } from "@/types/finance/financeTypes";

export const useAllMasterItemsQuery = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.master.allItems,
    queryFn: () => masterService.getAllMasterItems(),
    enabled,
    placeholderData: () => readMasterStore(),
  });

export const useContractRatesQuery = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.master.contractRates,
    queryFn: () => masterService.getContractRates(),
    enabled,
    placeholderData: () => getContractRatesFromStorage(),
  });

export const usePnbpRatesQuery = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.master.pnbpRates,
    queryFn: () => masterService.getPnbpPortRates(),
    enabled,
    placeholderData: () => getPnbpPortRatesFromStorage(),
  });

export const usePreloadMasterDataQuery = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.master.preloadAll,
    queryFn: async () => {
      await masterService.preloadAllMasterData();
      return {
        options: loadJobMasterOptions(),
        contractCount: getContractRatesFromStorage().length,
        pnbpCount: getPnbpPortRatesFromStorage().length,
      };
    },
    enabled,
    staleTime: 1000 * 30,
  });

export const useSaveMasterItemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      resource,
      item,
    }: {
      resource: MasterResourceKey;
      item: Omit<MasterItem, "id" | "kode"> & { id?: string; kode?: string };
    }) => masterService.saveMasterItem(resource, item),
    onSuccess: (saved, { resource }) => {
      qc.setQueryData<MasterStore>(
        queryKeys.master.allItems,
        (prev: MasterStore | undefined) => {
          if (!prev) {
            return prev;
          }
          const current: MasterItem[] = prev[resource] || [];
          const exists = current.some((it: MasterItem) => it.id === saved.id);
          return {
            ...prev,
            [resource]: exists
              ? current.map((it: MasterItem) =>
                  it.id === saved.id ? saved : it,
                )
              : [...current, saved],
          };
        },
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.allItems });
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useQuickAddMasterItemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      resource,
      name,
      extra,
    }: {
      resource: MasterResourceKey;
      name: string;
      extra?: Partial<Omit<MasterItem, "id" | "kode" | "nama">>;
    }) => masterService.quickAddMasterItem(resource, name, extra),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.master.allItems });
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useDeleteMasterItemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      resource,
      id,
    }: {
      resource: MasterResourceKey;
      id: string;
    }) => masterService.deleteMasterItem(resource, id),
    onSuccess: (_void, { resource, id }) => {
      qc.setQueryData<MasterStore>(
        queryKeys.master.allItems,
        (prev: MasterStore | undefined) =>
          prev
            ? {
                ...prev,
                [resource]: (prev[resource] || []).filter(
                  (it: MasterItem) => it.id !== id,
                ),
              }
            : prev,
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useSaveContractRateMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rate: CustomerContractRate) =>
      masterService.saveContractRate(rate),
    onSuccess: (saved) => {
      qc.setQueryData<CustomerContractRate[]>(
        queryKeys.master.contractRates,
        (prev: CustomerContractRate[] | undefined) => {
          const list = prev ?? [];
          const exists = list.some(
            (c: CustomerContractRate) => c.id === saved.id,
          );
          return exists
            ? list.map((c: CustomerContractRate) =>
                c.id === saved.id ? saved : c,
              )
            : [...list, saved];
        },
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.contractRates });
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useDeleteContractRateMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => masterService.deleteContractRate(id),
    onSuccess: (_void, id) => {
      qc.setQueryData<CustomerContractRate[]>(
        queryKeys.master.contractRates,
        (prev: CustomerContractRate[] | undefined) =>
          (prev ?? []).filter((c: CustomerContractRate) => c.id !== id),
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useSavePnbpRateMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rate: PnbpPortRate) => masterService.savePnbpPortRate(rate),
    onSuccess: (saved) => {
      qc.setQueryData<PnbpPortRate[]>(
        queryKeys.master.pnbpRates,
        (prev: PnbpPortRate[] | undefined) => {
          const list = prev ?? [];
          const exists = list.some((r: PnbpPortRate) => r.id === saved.id);
          return exists
            ? list.map((r: PnbpPortRate) => (r.id === saved.id ? saved : r))
            : [...list, saved];
        },
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.pnbpRates });
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};

export const useDeletePnbpRateMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => masterService.deletePnbpPortRate(id),
    onSuccess: (_void, id) => {
      qc.setQueryData<PnbpPortRate[]>(
        queryKeys.master.pnbpRates,
        (prev: PnbpPortRate[] | undefined) =>
          (prev ?? []).filter((r: PnbpPortRate) => r.id !== id),
      );
      void qc.invalidateQueries({ queryKey: queryKeys.master.preloadAll });
    },
  });
};
