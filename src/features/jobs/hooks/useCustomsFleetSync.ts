import { useState, useEffect } from "react";
import type { UseCustomsFleetSyncParams } from "@/types/jobs/jobTypes";
import {
  aggregateFleetPairs,
  useFleetPairsSync,
} from "./useFleetPairsSync";

/** Menyinkronkan moda transportasi (Tongkang vs Vessel) dan pasangan armada untuk layanan Kepabeanan. */
export const useCustomsFleetSync = ({
  orderId,
  isCustoms,
  initialMode,
  bargeSource,
  tugSource,
  tonnageSource,
  initialPairs,
  setValue,
  clearErrors,
  syncTonnageOnlyWhenPresent = false,
}: UseCustomsFleetSyncParams) => {
  const [transportMode, setTransportMode] = useState<"Tongkang" | "Vessel">(
    initialMode,
  );

  const {
    pairs: customsFleetPairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  } = useFleetPairsSync({
    orderId,
    bargeSource,
    tugSource,
    tonnageSource,
    initialPairs,
    clearErrors,
  });

  useEffect(() => {
    if (!isCustoms) {
      return;
    }
    if (!syncTonnageOnlyWhenPresent) {
      setValue("customsTransportMode", transportMode);
    }

    if (transportMode === "Tongkang") {
      const { joinedBarges, joinedTugs, totalTonnage, fleetPairsData } =
        aggregateFleetPairs(customsFleetPairs);
      setValue("bargeNomination", joinedBarges, { shouldValidate: false });
      setValue("tugBoat", joinedTugs, { shouldValidate: false });
      setValue("fleetPairs", fleetPairsData, { shouldValidate: false });
      if (!syncTonnageOnlyWhenPresent || totalTonnage) {
        setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
      }
      setValue("pol", "", { shouldValidate: false });
      setValue("pod", "", { shouldValidate: false });
      clearErrors(["vessel", "pol", "pod"]);
      return;
    }

    setValue("bargeNomination", "-", { shouldValidate: false });
    setValue("tugBoat", "-", { shouldValidate: false });
    setValue("fleetPairs", [], { shouldValidate: false });
    clearErrors(["bargeNomination", "tugBoat", "pod"]);
  }, [
    customsFleetPairs,
    isCustoms,
    transportMode,
    setValue,
    clearErrors,
    syncTonnageOnlyWhenPresent,
  ]);

  return {
    transportMode,
    setTransportMode,
    customsFleetPairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  };
};
