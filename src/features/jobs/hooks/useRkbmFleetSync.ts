import { useEffect } from "react";
import type { FleetPairData } from "@/types/jobs/jobTypes";
import type { UseFormSetValue, UseFormClearErrors } from "react-hook-form";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import {
  aggregateFleetPairs,
  useFleetPairsSync,
} from "./useFleetPairsSync";

interface UseRkbmFleetSyncParams {
  orderId?: string;
  isRkbm: boolean;
  bargeSource?: string;
  tugSource?: string;
  tonnageSource?: string | number;
  initialPairs?: FleetPairData[];
  setValue: UseFormSetValue<OrderFormData>;
  clearErrors: UseFormClearErrors<OrderFormData>;
}

/** Menyinkronkan pasangan armada RKBM dengan field form `bargeNomination`, `tugBoat`, `estimatedTonnage`, dan `fleetPairs`. */
export const useRkbmFleetSync = ({
  orderId,
  isRkbm,
  bargeSource,
  tugSource,
  tonnageSource,
  initialPairs,
  setValue,
  clearErrors,
}: UseRkbmFleetSyncParams) => {
  const {
    pairs: rkbmFleetPairs,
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
    if (!isRkbm) {
      return;
    }

    const { joinedBarges, joinedTugs, totalTonnage, fleetPairsData } =
      aggregateFleetPairs(rkbmFleetPairs);

    setValue("bargeNomination", joinedBarges, { shouldValidate: false });
    setValue("tugBoat", joinedTugs, { shouldValidate: false });
    setValue("fleetPairs", fleetPairsData, { shouldValidate: false });
    setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
  }, [rkbmFleetPairs, isRkbm, setValue]);

  return {
    rkbmFleetPairs,
    handleAddRkbmPairRow: handleAddPairRow,
    handleRemoveRkbmPairRow: handleRemovePairRow,
    handleRkbmPairChange: handlePairChange,
  };
};
