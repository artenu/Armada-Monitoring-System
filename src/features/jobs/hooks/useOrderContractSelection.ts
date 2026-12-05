import { useEffect, useMemo } from "react";
import type { UseFormSetValue } from "react-hook-form";
import {
  getContractLocationsByCustomerAndService,
  getContractRateByCustomerAndService,
} from "@/data/pricing-data";
import {
  isFenderMooringService,
  isPbmService,
  isRkbmService,
} from "@/data/service-constants";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import { buildEndUserSelectOptions } from "@/features/jobs/utils/create-order-modal-utils";
import type { OrderItem } from "@/types";
import type { SearchableOption } from "@/types/components/forms/formsTypes";
import type { JobMasterOptions } from "@/types/jobs/jobTypes";

interface UseOrderContractSelectionParams {
  initialData?: OrderItem | null;
  masterOptions: JobMasterOptions;
  selectedCustomer?: string;
  selectedEndUser?: string;
  selectedService?: string;
  selectedPol?: string;
  selectedPod?: string;
  selectedKegiatanLokasi?: string;
  setValue: UseFormSetValue<OrderFormData>;
}

/** Mengelola opsi End User, Lokasi Kegiatan, lookup kontrak aktif, dan auto-sync skema/satuan tarif. */
export const useOrderContractSelection = ({
  initialData,
  masterOptions,
  selectedCustomer,
  selectedEndUser,
  selectedService,
  selectedPol,
  selectedPod,
  selectedKegiatanLokasi,
  setValue,
}: UseOrderContractSelectionParams) => {
  const contractLocations = useMemo(() => {
    void masterOptions;
    return isFenderMooringService(selectedService)
      ? []
      : getContractLocationsByCustomerAndService(
          selectedCustomer,
          selectedService,
          selectedEndUser,
        );
  }, [selectedCustomer, selectedService, selectedEndUser, masterOptions]);

  const endUserOptions = useMemo(() => {
    void masterOptions;
    return buildEndUserSelectOptions({
      customerList: masterOptions.customerList,
      selectedCustomer,
      selectedService,
      selectedEndUser,
    });
  }, [
    masterOptions,
    selectedCustomer,
    selectedService,
    selectedEndUser,
  ]);

  const kegiatanLokasiOptions: SearchableOption[] = useMemo(() => {
    const seen = new Set<string>();
    const options: SearchableOption[] = [];

    for (const loc of contractLocations) {
      const key = loc.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        options.push({
          value: loc,
          label: loc,
          subLabel: "Sesuai Tarif Kontrak",
        });
      }
    }

    for (const loc of [...masterOptions.lokasiList, ...masterOptions.polList]) {
      const trimmed = loc.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        options.push({
          value: trimmed,
          label: trimmed,
          subLabel:
            selectedCustomer && !isFenderMooringService(selectedService)
              ? "Non-Kontrak (Spot Rate)"
              : undefined,
        });
      }
    }

    if (
      selectedKegiatanLokasi?.trim() &&
      !seen.has(selectedKegiatanLokasi.trim().toLowerCase())
    ) {
      const customVal = selectedKegiatanLokasi.trim();
      options.unshift({
        value: customVal,
        label: customVal,
        subLabel: "Lokasi Dipilih",
      });
    }

    return options;
  }, [
    contractLocations,
    masterOptions.lokasiList,
    masterOptions.polList,
    selectedCustomer,
    selectedService,
    selectedKegiatanLokasi,
  ]);

  const contractLocation = useMemo(() => {
    if (isPbmService(selectedService)) {
      return selectedPol?.trim() || undefined;
    }
    if (selectedKegiatanLokasi?.trim()) {
      return selectedKegiatanLokasi.trim();
    }
    if (selectedPol?.trim()) {
      return selectedPol.trim();
    }
    return undefined;
  }, [selectedService, selectedKegiatanLokasi, selectedPol]);

  const contractInfo = useMemo(() => {
    void masterOptions;
    if (!selectedCustomer) {
      return undefined;
    }
    return getContractRateByCustomerAndService(
      selectedCustomer,
      selectedService,
      isFenderMooringService(selectedService) ? undefined : contractLocation,
      selectedEndUser,
    );
  }, [
    selectedCustomer,
    selectedService,
    contractLocation,
    selectedEndUser,
    masterOptions,
  ]);

  // Auto-isi Lokasi Kegiatan berdasarkan Master Kontrak (PBM memakai POL/POD langsung)
  useEffect(() => {
    if (
      initialData ||
      !selectedCustomer ||
      isFenderMooringService(selectedService)
    ) {
      return;
    }
    if (isPbmService(selectedService)) {
      setValue("kegiatanLokasi", selectedPol || "", { shouldValidate: false });
      return;
    }
    if (isRkbmService(selectedService)) {
      const route = [selectedPod, selectedPol]
        .filter((v): v is string => Boolean(v?.trim()))
        .map((v) => v.trim().toLowerCase());
      const matched = contractLocations.find((loc) => {
        const l = loc.trim().toLowerCase();
        return Boolean(l) && route.some((r) => r.includes(l) || l.includes(r));
      });
      setValue(
        "kegiatanLokasi",
        matched ??
          (contractLocations.length === 1
            ? contractLocations[0]
            : selectedPod || selectedPol || ""),
        { shouldValidate: false },
      );
      return;
    }
    setValue(
      "kegiatanLokasi",
      contractLocations.length === 1 ? contractLocations[0] : "",
      { shouldValidate: false },
    );
  }, [
    selectedCustomer,
    selectedEndUser,
    selectedService,
    selectedPol,
    selectedPod,
    contractLocations,
    initialData,
    setValue,
  ]);

  // Auto-switch skema tarif (Contract vs Spot)
  useEffect(() => {
    if (initialData || !selectedCustomer) {
      return;
    }
    setValue("rateType", contractInfo ? "Contract" : "Spot", {
      shouldValidate: false,
    });
  }, [contractInfo, initialData, selectedCustomer, setValue]);

  // Auto-sync satuan charge saat kontrak atau layanan berubah
  useEffect(() => {
    const contractBasis =
      contractInfo?.chargeUnit || contractInfo?.contractBasis;
    if (contractBasis) {
      setValue("chargeUnit", contractBasis);
    } else if (isRkbmService(selectedService)) {
      setValue("chargeUnit", "/Document");
    } else {
      setValue("chargeUnit", "/MT");
    }
    setValue(
      "rkbmMuatChargeUnit",
      contractInfo?.rkbmMuatChargeUnit || "/MT",
    );
    setValue(
      "rkbmBongkarChargeUnit",
      contractInfo?.rkbmBongkarChargeUnit || "/Document",
    );
  }, [contractInfo, selectedService, setValue]);

  return {
    contractLocations,
    endUserOptions,
    kegiatanLokasiOptions,
    contractLocation,
    contractInfo,
  };
};
