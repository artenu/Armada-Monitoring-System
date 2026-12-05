import { useState } from "react";
import type { UseFormClearErrors } from "react-hook-form";
import {
  fromFleetPairData,
  parseFleetPairs,
  sumFleetPairTonnage,
  toFleetPairData,
} from "@/features/jobs/utils/create-order-modal-utils";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import type { FleetPair, FleetPairData } from "@/types/jobs/jobTypes";

export type FleetPairField = "barge" | "tugBoat" | "tonnage";

interface UseFleetPairsSyncParams {
  orderId?: string;
  bargeSource?: string;
  tugSource?: string;
  tonnageSource?: string | number;
  initialPairs?: FleetPairData[];
  clearErrors: UseFormClearErrors<OrderFormData>;
}

const FLEET_PAIR_ERROR_FIELDS: Record<
  FleetPairField,
  "bargeNomination" | "tugBoat" | "estimatedTonnage"
> = {
  barge: "bargeNomination",
  tugBoat: "tugBoat",
  tonnage: "estimatedTonnage",
};

/** Menghitung ringkasan teks tongkang, tug boat, total tonase, dan payload fleetPairs. */
export const aggregateFleetPairs = (pairs: FleetPair[]) => ({
  joinedBarges: pairs
    .map((p) => p.barge.trim())
    .filter(Boolean)
    .join(", "),
  joinedTugs: pairs
    .map((p) => p.tugBoat.trim())
    .filter(Boolean)
    .join(", "),
  totalTonnage: sumFleetPairTonnage(pairs),
  fleetPairsData: toFleetPairData(pairs),
});

/** Hook dasar pengelola state daftar pasangan Tongkang + Tug Boat + Tonase. */
export const useFleetPairsSync = ({
  orderId,
  bargeSource,
  tugSource,
  tonnageSource,
  initialPairs,
  clearErrors,
}: UseFleetPairsSyncParams) => {
  const loadPairs = (): FleetPair[] =>
    fromFleetPairData(initialPairs) ??
    parseFleetPairs(bargeSource, tugSource, tonnageSource);

  const [fleetState, setFleetState] = useState<{
    orderId?: string;
    pairs: FleetPair[];
  }>(() => ({
    orderId,
    pairs: loadPairs(),
  }));

  const pairs = fleetState.orderId === orderId ? fleetState.pairs : loadPairs();

  const handleAddPairRow = () => {
    setFleetState({
      orderId,
      pairs: [...pairs, { barge: "", tugBoat: "", tonnage: "" }],
    });
  };

  const handleRemovePairRow = (index: number) => {
    const next = pairs.filter((_, i) => i !== index);
    setFleetState({
      orderId,
      pairs: next.length > 0 ? next : [{ barge: "", tugBoat: "", tonnage: "" }],
    });
  };

  const handlePairChange = (
    index: number,
    field: FleetPairField,
    val: string,
  ) => {
    const next = [...pairs];
    next[index] = { ...next[index], [field]: val };
    setFleetState({ orderId, pairs: next });
    if (val.trim()) {
      clearErrors(FLEET_PAIR_ERROR_FIELDS[field]);
    }
  };

  return {
    pairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  };
};
