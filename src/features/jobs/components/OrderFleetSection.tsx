import { useState, useEffect, useMemo } from "react";
import { Anchor } from "lucide-react";
import { Input, Select, SearchableSelect } from "@/components/forms";
import { CustomsTongkangTugSection } from "./CustomsTongkangTugSection";
import {
  parseFleetPairs,
  sumFleetPairTonnage,
  type FleetPair,
} from "@/features/jobs/utils/create-order-modal-utils";
import {
  SHIPMENT_CATEGORY_OPTIONS,
  isPbmService,
  isCustomsService,
  isFenderMooringService,
} from "@/data/service-constants";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";

export const OrderFleetSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    setValue,
    clearErrors,
    errors,
    tugList,
    bargeList,
    vesselList,
    polList,
    podList,
    selectedService,
    selectedPol,
    selectedPod,
    selectedVessel,
    selectedTugBoat,
    selectedBargeNomination,
    contractLocations,
    handleAddNewMaster,
  } = form;

  const isPbm = isPbmService(selectedService);
  const isCustoms = isCustomsService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  // State pasangan multi Tongkang & Tug Boat khusus Kepabeanan & COO By Tongkang
  const [customsFleetPairs, setCustomsFleetPairs] = useState<FleetPair[]>(() =>
    parseFleetPairs(
      selectedBargeNomination,
      selectedTugBoat,
      form.control._formValues.estimatedTonnage as string | undefined,
    ),
  );

  // State Moda Pengangkutan Kepabeanan & COO (MOM 24 Nov 2026 Poin 10: By Vessel vs By Tongkang)
  const [transportMode, setTransportMode] = useState<"Tongkang" | "Vessel">(
    () => {
      return (
        (form.control._formValues.customsTransportMode as
          | "Tongkang"
          | "Vessel") ||
        (selectedVessel && !selectedTugBoat ? "Vessel" : "Tongkang")
      );
    },
  );

  // Daftar gabungan POL / POD (prioritaskan lokasi kontrak untuk PBM)
  const combinedPolPodOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...(isPbm ? contractLocations : []),
          ...polList,
          ...podList,
        ]),
      ),
    [isPbm, contractLocations, polList, podList],
  );

  // Sinkronkan perubahan moda kepabeanan & pasangan Tongkang-Tug Boat ke react-hook-form
  useEffect(() => {
    if (isCustoms) {
      setValue("customsTransportMode", transportMode);
      if (transportMode === "Tongkang") {
        const joinedBarges = customsFleetPairs
          .map((p) => p.barge.trim())
          .filter(Boolean)
          .join(", ");
        const joinedTugs = customsFleetPairs
          .map((p) => p.tugBoat.trim())
          .filter(Boolean)
          .join(", ");
        const totalTonnage = sumFleetPairTonnage(customsFleetPairs);
        setValue("bargeNomination", joinedBarges, { shouldValidate: false });
        setValue("tugBoat", joinedTugs, { shouldValidate: false });
        setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
        setValue("pol", "", { shouldValidate: false });
        setValue("pod", "", { shouldValidate: false });
        clearErrors(["vessel", "pol", "pod"]);
      } else {
        setValue("bargeNomination", "-", { shouldValidate: false });
        setValue("tugBoat", "-", { shouldValidate: false });
        clearErrors(["bargeNomination", "tugBoat", "pod"]);
      }
    }
  }, [customsFleetPairs, isCustoms, transportMode, setValue, clearErrors]);

  const handleAddPairRow = () => {
    setCustomsFleetPairs((prev) => [
      ...prev,
      { barge: "", tugBoat: "", tonnage: "" },
    ]);
  };

  const handleRemovePairRow = (index: number) => {
    setCustomsFleetPairs((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [{ barge: "", tugBoat: "", tonnage: "" }];
    });
  };

  const handlePairChange = (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    val: string,
  ) => {
    setCustomsFleetPairs((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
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

  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-2xs">
      <div className="border-l-4 border-blue-600 px-4 py-2 bg-slate-50/70 flex items-center justify-between rounded-t-xl">
        <div className="flex items-center gap-2">
          <Anchor className="w-4 h-4 text-blue-600" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
            2. Plotting Armada Kapal & Rute
          </h3>
        </div>
        {isPbm && (
          <span className="text-[11px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
            Mother Vessel &amp; POL/POD
          </span>
        )}
        {isCustoms && (
          <span className="text-[11px] text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
            {transportMode === "Vessel"
              ? "By Vessel (Mother Vessel & POL/POD)"
              : "By Tongkang (Tongkang, Tug Boat & Estimasi Volume)"}
          </span>
        )}
        {isFenderMooring && (
          <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            Mother Vessel &amp; Lokasi Kerja STS
          </span>
        )}
      </div>

      <div className="p-4 space-y-3.5 border-t border-slate-100">
        {/* Validasi By Vessel vs By Tongkang untuk Kepabeanan & COO (MOM 24 Nov Poin 10) */}
        {isCustoms && (
          <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
            <span className="text-xs font-bold text-purple-900 block">
              Moda Pengangkutan Kepabeanan & COO:
            </span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                <input
                  type="radio"
                  name="customsTransportMode"
                  value="Tongkang"
                  checked={transportMode === "Tongkang"}
                  onChange={() => setTransportMode("Tongkang")}
                  className="text-purple-600 focus:ring-purple-500"
                />
                By Tongkang (Barge & Tug Boat)
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                <input
                  type="radio"
                  name="customsTransportMode"
                  value="Vessel"
                  checked={transportMode === "Vessel"}
                  onChange={() => setTransportMode("Vessel")}
                  className="text-purple-600 focus:ring-purple-500"
                />
                By Vessel (Mother Vessel)
              </label>
            </div>
          </div>
        )}

        <div
          className={`grid grid-cols-1 ${
            isCustoms && transportMode === "Tongkang"
              ? "sm:grid-cols-1 max-w-md"
              : "sm:grid-cols-3"
          } gap-3.5`}>
          {/* Mother Vessel: Tampil jika BUKAN Kepabeanan ATAU Kepabeanan By Vessel */}
          {(!isCustoms || (isCustoms && transportMode === "Vessel")) && (
            <SearchableSelect
              label={
                isCustoms ? "Nama Mother Vessel" : "Nama Vessel (Mother Vessel)"
              }
              required
              placeholder="Pilih Mother Vessel..."
              options={vesselList}
              value={selectedVessel}
              onValueChange={(val) =>
                setValue("vessel", val, { shouldValidate: true })
              }
              canAddNew
              addNewLabel="+ Tambah Mother Vessel Baru"
              onAddNew={(val) => {
                handleAddNewMaster("vessel", val, "vessel");
              }}
              error={errors.vessel?.message}
            />
          )}

          {/* Tug Boat: Tampil hanya untuk layanan non-PBM, non-Kepabeanan, dan non-Fender/Mooring (i.e. RKBM) */}
          {!isPbm && !isCustoms && !isFenderMooring && (
            <SearchableSelect
              label="Nama Kapal"
              placeholder="Pilih Kapal / Tug Boat"
              options={tugList}
              value={selectedTugBoat}
              onValueChange={(val) =>
                setValue("tugBoat", val, { shouldValidate: true })
              }
              canAddNew
              addNewLabel="+ Tambah Tug Boat Baru"
              onAddNew={(val) => {
                handleAddNewMaster("tug-boat", val, "tugBoat");
              }}
              error={errors.tugBoat?.message}
            />
          )}

          {/* Single Barge untuk Layanan Non-Kepabeanan, Non-PBM, dan Non-Fender/Mooring (i.e. RKBM) */}
          {!isPbm && !isCustoms && !isFenderMooring && (
            <SearchableSelect
              label="Barge (Tongkang)"
              placeholder="Pilih Tongkang (Barge)"
              options={bargeList}
              value={selectedBargeNomination}
              onValueChange={(val) =>
                setValue("bargeNomination", val, { shouldValidate: true })
              }
              canAddNew
              addNewLabel="+ Tambah Barge Baru"
              onAddNew={(val) => {
                handleAddNewMaster("barge", val, "bargeNomination");
              }}
              error={errors.bargeNomination?.message}
            />
          )}

          {/* Shipment: Dropdown Kategori Muatan Resmi (Batu Bara, Batu Split, Alat Berat) */}
          <Select
            label="Shipment (Kategori Muatan)"
            required
            placeholder="Pilih Kategori Shipment"
            error={errors.shipmentType?.message}
            {...register("shipmentType")}>
            {SHIPMENT_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          {/* Estimasi Volume Kargo untuk Kepabeanan By Vessel (By Tongkang diinput per baris Tongkang & Tug Boat) */}
          {isCustoms && transportMode === "Vessel" && (
            <Input
              label="Estimasi Volume / Tonase Kargo (MT)"
              required
              placeholder="Contoh: 7.500"
              badgeText="MT"
              error={errors.estimatedTonnage?.message}
              className="font-mono font-bold"
              {...register("estimatedTonnage")}
            />
          )}

          {/* POL/POD Terpadu:
              - Untuk Layanan Jasa PBM: hanya satu form input berlabel POL/POD
              - Untuk Kepabeanan By Vessel: 1 form input POL / POD
              - Untuk RKBM: terpisah POL (Loading) dan POD (Discharge)
              - Untuk Kepabeanan By Tongkang & Fender/Mooring: disembunyikan */}
          {(isPbm || (isCustoms && transportMode === "Vessel")) && (
            <SearchableSelect
              label={isPbm ? "POL/POD" : "POL / POD"}
              required={isPbm}
              placeholder="Pilih atau cari POL/POD"
              options={combinedPolPodOptions}
              value={selectedPol}
              onValueChange={(val) => {
                setValue("pol", val, { shouldValidate: true });
                setValue("pod", val, { shouldValidate: isPbm });
                if (isPbm) {
                  setValue("kegiatanLokasi", val, { shouldValidate: false });
                }
              }}
              canAddNew
              addNewLabel="+ Tambah Lokasi POL / POD"
              onAddNew={(val) => {
                handleAddNewMaster("pol", val, "pol");
              }}
              helperText={
                isPbm && contractLocations.length > 0
                  ? `Lokasi kontrak customer: ${contractLocations.join(", ")}`
                  : undefined
              }
              error={errors.pol?.message}
            />
          )}

          {!isFenderMooring && !isCustoms && !isPbm && (
            <>
              {/* POL (Port of Loading) */}
              <SearchableSelect
                label="POL (Loading)"
                required
                placeholder="Pilih POL"
                options={polList}
                value={selectedPol}
                onValueChange={(val) =>
                  setValue("pol", val, { shouldValidate: true })
                }
                canAddNew
                addNewLabel="+ Tambah POL Baru"
                onAddNew={(val) => {
                  handleAddNewMaster("pol", val, "pol");
                }}
                error={errors.pol?.message}
              />

              {/* POD (Port of Discharge) */}
              <SearchableSelect
                label="POD (Discharge)"
                required
                placeholder="Pilih POD"
                options={podList}
                value={selectedPod}
                onValueChange={(val) =>
                  setValue("pod", val, { shouldValidate: true })
                }
                canAddNew
                addNewLabel="+ Tambah POD Baru"
                onAddNew={(val) => {
                  handleAddNewMaster("pod", val, "pod");
                }}
                error={errors.pod?.message}
              />
            </>
          )}
        </div>

        {/* Multi Pasangan Tongkang & Tug Boat Khusus Kepabeanan & COO By Tongkang */}
        {isCustoms && transportMode === "Tongkang" && (
          <CustomsTongkangTugSection
            pairs={customsFleetPairs}
            bargeList={bargeList}
            tugList={tugList}
            bargeError={errors.bargeNomination?.message}
            tugError={errors.tugBoat?.message}
            tonnageError={errors.estimatedTonnage?.message}
            onAddPair={handleAddPairRow}
            onRemovePair={handleRemovePairRow}
            onChangePair={handlePairChange}
            onAddNewMaster={handleAddNewMaster}
          />
        )}
      </div>
    </div>
  );
};
