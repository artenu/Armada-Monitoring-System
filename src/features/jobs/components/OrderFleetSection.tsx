import { useMemo } from "react";
import { Anchor } from "lucide-react";
import { Input, Select, SearchableSelect } from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { CustomsTransportModeField } from "@/features/jobs/components/atoms/CustomsTransportModeField";
import { CustomsTongkangTugSection } from "./CustomsTongkangTugSection";
import { RkbmFleetPairsSection } from "./RkbmFleetPairsSection";
import { useCustomsFleetSync } from "@/features/jobs/hooks/useCustomsFleetSync";
import { useRkbmFleetSync } from "@/features/jobs/hooks/useRkbmFleetSync";
import {
  SHIPMENT_CATEGORY_OPTIONS,
  isPbmService,
  isCustomsService,
  isFenderMooringService,
  isRkbmService,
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
    selectedCustomsTransportMode,
    rawTonnage,
    contractLocations,
    handleAddNewMaster,
  } = form;

  const isPbm = isPbmService(selectedService);
  const isCustoms = isCustomsService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);
  const isRkbm = isRkbmService(selectedService);

  const {
    transportMode,
    setTransportMode,
    customsFleetPairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  } = useCustomsFleetSync({
    isCustoms,
    initialMode:
      selectedCustomsTransportMode ||
      (selectedVessel && !selectedTugBoat ? "Vessel" : "Tongkang"),
    bargeSource: selectedBargeNomination,
    tugSource: selectedTugBoat,
    tonnageSource: rawTonnage,
    setValue,
    clearErrors,
  });

  const {
    rkbmFleetPairs,
    handleAddRkbmPairRow,
    handleRemoveRkbmPairRow,
    handleRkbmPairChange,
  } = useRkbmFleetSync({
    isRkbm,
    bargeSource: selectedBargeNomination,
    tugSource: selectedTugBoat,
    tonnageSource: rawTonnage,
    setValue,
    clearErrors,
  });

  const combinedPolPodOptions = useMemo(
    () =>
      Array.from(
        new Set([...(isPbm ? contractLocations : []), ...polList, ...podList]),
      ),
    [isPbm, contractLocations, polList, podList],
  );

  // RKBM: POL & POD memilih dari daftar gabungan master POL + POD (tanpa duplikat),
  // agar jetty (mis. Jetty ADP) juga bisa menjadi POD (kegiatan ADP ↔ ADP di jetty sendiri)
  const rkbmRouteOptions = useMemo(() => {
    const seen = new Set<string>();
    return [...polList, ...podList].filter((name) => {
      const key = name.trim().toLowerCase();
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }, [polList, podList]);

  const sectionBadge = isPbm
    ? "Mother Vessel & POL/POD"
    : isCustoms
      ? transportMode === "Vessel"
        ? "By Vessel (Mother Vessel & POL/POD)"
        : "By Tongkang (Tongkang, Tug Boat & Estimasi Volume)"
      : isRkbm
        ? "Mother Vessel, POL/POD, Tongkang & Tug Boat"
        : isFenderMooring
          ? "Mother Vessel & Lokasi Kerja STS"
          : undefined;

  return (
    <OrderSectionCard
      title="2. Plotting Armada Kapal & Rute"
      icon={Anchor}
      tone="blue"
      badgeText={sectionBadge}
      bodyClassName="p-4 space-y-3.5">
      {isCustoms && (
        <CustomsTransportModeField
          mode={transportMode}
          onChange={setTransportMode}
        />
      )}

      <div
        className={`grid grid-cols-1 ${
          isCustoms && transportMode === "Tongkang"
            ? "sm:grid-cols-1 max-w-md"
            : isRkbm
              ? "sm:grid-cols-2"
              : "sm:grid-cols-3"
        } gap-3.5`}>
        {(!isCustoms || transportMode === "Vessel") && (
          <SearchableSelect
            label={
              isCustoms ? "Nama Mother Vessel" : "Nama Vessel (Mother Vessel)"
            }
            required={!isRkbm}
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

        {!isPbm && !isCustoms && !isFenderMooring && !isRkbm && (
          <>
            <SearchableSelect
              label="Nama Tug Boat"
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
          </>
        )}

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

        {(isPbm ||
          isFenderMooring ||
          (isCustoms && transportMode === "Vessel")) && (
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
            <SearchableSelect
              label="POL (Loading)"
              required
              placeholder="Pilih POL"
              options={isRkbm ? rkbmRouteOptions : polList}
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

            <SearchableSelect
              label="POD (Discharge)"
              required
              placeholder="Pilih POD"
              options={isRkbm ? rkbmRouteOptions : podList}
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

      {isRkbm && (
        <RkbmFleetPairsSection
          pairs={rkbmFleetPairs}
          bargeList={bargeList}
          tugList={tugList}
          bargeError={errors.bargeNomination?.message}
          tugError={errors.tugBoat?.message}
          tonnageError={errors.estimatedTonnage?.message}
          onAddPair={handleAddRkbmPairRow}
          onRemovePair={handleRemoveRkbmPairRow}
          onChangePair={handleRkbmPairChange}
          onAddNewMaster={handleAddNewMaster}
        />
      )}
    </OrderSectionCard>
  );
};
