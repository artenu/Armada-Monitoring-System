import { useEffect, useMemo, useRef } from "react";
import type { UseFormSetValue } from "react-hook-form";
import { isRkbmService } from "@/data/service-constants";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import { getAutoPrivateJettyMatch } from "@/features/jobs/utils/create-order-modal-utils";
import type { MasterItem } from "@/types/master/master-data";

interface UseAutoPrivateJettyParams {
  enabled?: boolean;
  defaultPublicWhenEmpty?: boolean;
  selectedService?: string;
  selectedEndUser?: string;
  selectedPol?: string;
  selectedPod?: string;
  selectedKegiatanLokasi?: string;
  selectedPolJettyType?: string;
  customerList: MasterItem[];
  setValue: UseFormSetValue<OrderFormData>;
}

/** Menghitung kecocokan Jetty Private End Customer dan menyinkronkan tipe jetty secara otomatis. */
export const useAutoPrivateJetty = ({
  enabled = true,
  defaultPublicWhenEmpty = false,
  selectedService,
  selectedEndUser,
  selectedPol,
  selectedPod,
  selectedKegiatanLokasi,
  selectedPolJettyType,
  customerList,
  setValue,
}: UseAutoPrivateJettyParams) => {
  const autoPrivateJettyMatch = useMemo(
    () =>
      getAutoPrivateJettyMatch(
        selectedEndUser,
        selectedPol,
        selectedKegiatanLokasi,
        customerList,
        selectedPod,
        selectedService,
      ),
    [
      selectedEndUser,
      selectedPol,
      selectedPod,
      selectedKegiatanLokasi,
      selectedService,
      customerList,
    ],
  );

  const prevTriggerKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    // PBM tidak punya pilihan jetty lagi: PNBP PBM selalu berbayar (21 Des 2026)
    const hasJettyField = isRkbmService(selectedService);
    if (!hasJettyField) {
      return;
    }

    const triggerKey = `${selectedService || ""}|${selectedEndUser || ""}|${selectedPol || ""}|${selectedPod || ""}|${selectedKegiatanLokasi || ""}`;
    const triggerChanged =
      prevTriggerKeyRef.current !== null &&
      prevTriggerKeyRef.current !== triggerKey;
    prevTriggerKeyRef.current = triggerKey;

    if (autoPrivateJettyMatch.isAutoPrivate) {
      if (selectedPolJettyType !== "Private") {
        setValue("polJettyType", "Private", { shouldValidate: true });
      }
      return;
    }

    if (triggerChanged || (defaultPublicWhenEmpty && !selectedPolJettyType)) {
      if (selectedPolJettyType !== "Public") {
        setValue("polJettyType", "Public", { shouldValidate: true });
      }
    }
  }, [
    enabled,
    defaultPublicWhenEmpty,
    selectedService,
    selectedEndUser,
    selectedPol,
    selectedPod,
    selectedKegiatanLokasi,
    autoPrivateJettyMatch.isAutoPrivate,
    selectedPolJettyType,
    setValue,
  ]);

  const resetJettyTrigger = () => {
    prevTriggerKeyRef.current = null;
  };

  return {
    autoPrivateJettyMatch,
    resetJettyTrigger,
  };
};
