import { useState, useEffect } from "react";
import {
  fromFleetPairData, // BARU
  parseFleetPairs,
  sumFleetPairTonnage,
  toFleetPairData, // BARU
} from "@/features/jobs/utils/create-order-modal-utils";
import type {
  FleetPair,
  UseCustomsFleetSyncParams,
} from "@/types/jobs/jobTypes";

export const useCustomsFleetSync = ({
  orderId,
  isCustoms,
  initialMode,
  bargeSource,
  tugSource,
  tonnageSource,
  initialPairs, // BARU: rincian baris yang tersimpan di order (order.fleetPairs)
  setValue,
  clearErrors,
  syncTonnageOnlyWhenPresent = false,
}: UseCustomsFleetSyncParams) => {
  // BARU: kalau order punya rincian tersimpan, pakai itu (tonase per baris lengkap).
  // Kalau tidak (order lama), pakai cara lama: pecah teks gabungan.
  const loadPairs = (): FleetPair[] =>
    fromFleetPairData(initialPairs) ??
    parseFleetPairs(bargeSource, tugSource, tonnageSource);

  const [transportMode, setTransportMode] = useState<"Tongkang" | "Vessel">(
    initialMode,
  );
  const [fleetState, setFleetState] = useState<{
    orderId?: string;
    pairs: FleetPair[];
  }>(() => ({
    orderId,
    pairs: loadPairs(), // BARU (sebelumnya: parseFleetPairs(...))
  }));

  const pairs = fleetState.orderId === orderId ? fleetState.pairs : loadPairs(); // BARU

  useEffect(() => {
    if (!isCustoms) {
      return;
    }
    if (!syncTonnageOnlyWhenPresent) {
      setValue("customsTransportMode", transportMode);
    }
    if (transportMode === "Tongkang") {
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
      // BARU: simpan rincian per baris ke form, agar ikut terkirim ke backend
      setValue("fleetPairs", toFleetPairData(pairs), { shouldValidate: false });
      if (!syncTonnageOnlyWhenPresent || totalTonnage) {
        setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
      }
      setValue("pol", "", { shouldValidate: false });
      setValue("pod", "", { shouldValidate: false });
      clearErrors(["vessel", "pol", "pod"]);
    } else {
      setValue("bargeNomination", "-", { shouldValidate: false });
      setValue("tugBoat", "-", { shouldValidate: false });
      setValue("fleetPairs", [], { shouldValidate: false }); // BARU: mode Vessel tidak punya tongkang
      clearErrors(["bargeNomination", "tugBoat", "pod"]);
    }
  }, [
    pairs,
    isCustoms,
    transportMode,
    setValue,
    clearErrors,
    syncTonnageOnlyWhenPresent,
  ]);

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
    transportMode,
    setTransportMode,
    customsFleetPairs: pairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  };
};
