import { useState, useEffect } from "react";
import {
  fromFleetPairData, // BARU
  parseFleetPairs,
  sumFleetPairTonnage,
  toFleetPairData, // BARU
} from "@/features/jobs/utils/create-order-modal-utils";
import type { FleetPair, FleetPairData } from "@/types/jobs/jobTypes"; // BARU: FleetPairData
import type { UseFormSetValue, UseFormClearErrors } from "react-hook-form";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";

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

/**
 * Mengelola state daftar pasangan Tongkang + Tug Boat untuk layanan RKBM.
 * Menyinkronkan nilai form `bargeNomination`, `tugBoat`, `estimatedTonnage`,
 * dan rincian per baris `fleetPairs` secara otomatis setiap kali pasangan berubah.
 */
export const useRkbmFleetSync = ({
  orderId,
  isRkbm,
  bargeSource,
  tugSource,
  tonnageSource,
  initialPairs, // BARU
  setValue,
  clearErrors,
}: UseRkbmFleetSyncParams) => {
  // BARU: rincian tersimpan dulu; kalau tidak ada (order lama), pecah teks gabungan
  const loadPairs = (): FleetPair[] =>
    fromFleetPairData(initialPairs) ??
    parseFleetPairs(bargeSource, tugSource, tonnageSource);

  const [fleetState, setFleetState] = useState<{
    orderId?: string;
    pairs: FleetPair[];
  }>(() => ({
    orderId,
    pairs: loadPairs(), // BARU
  }));

  const pairs = fleetState.orderId === orderId ? fleetState.pairs : loadPairs(); // BARU

  useEffect(() => {
    if (!isRkbm) {
      return;
    }

    const joinedBarges = pairs
      .map((p) => p.barge.trim())
      .filter(Boolean)
      .join(", ");
    const joinedTugs = pairs
      .map((p) => p.tugBoat.trim())
      .filter(Boolean)
      .join(", ");
    const totalTonnage = sumFleetPairTonnage(pairs);

    setValue("bargeNomination", joinedBarges, { shouldValidate: false });
    setValue("tugBoat", joinedTugs, { shouldValidate: false });
    setValue("fleetPairs", toFleetPairData(pairs), { shouldValidate: false }); // BARU
    setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
  }, [pairs, isRkbm, setValue]);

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
    field: "barge" | "tugBoat" | "tonnage",
    val: string,
  ) => {
    const next = [...pairs];
    next[index] = { ...next[index], [field]: val };
    setFleetState({ orderId, pairs: next });
    if (val.trim()) {
      clearErrors(
        field === "barge"
          ? "bargeNomination"
          : field === "tugBoat"
            ? "tugBoat"
            : "estimatedTonnage",
      );
    }
  };

  return {
    rkbmFleetPairs: pairs,
    handleAddRkbmPairRow: handleAddPairRow,
    handleRemoveRkbmPairRow: handleRemovePairRow,
    handleRkbmPairChange: handlePairChange,
  };
};
