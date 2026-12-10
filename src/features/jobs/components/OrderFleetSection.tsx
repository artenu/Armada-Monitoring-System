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
  resolveFleetSectionLayout,
  uniqueNames,
} from "@/features/jobs/utils/fleet-section-layout";
import {
  SHIPMENT_CATEGORY_OPTIONS,
  isPbmService,
  isCustomsService,
  isFenderMooringService,
  isRkbmService,
} from "@/data/service-constants";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";
import type { MasterResourceKey } from "@/types/master/master-data";

/** Field form yang dipilih dari master data (bisa "+ Tambah baru") */
type MasterField = "vessel" | "tugBoat" | "bargeNomination" | "pol" | "pod";

/** Seksi 2 form order Sales: Mother Vessel, armada (TB/BG), shipment, tonase, dan rute */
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

  const customsFleet = useCustomsFleetSync({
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

  const rkbmFleet = useRkbmFleetSync({
    isRkbm,
    bargeSource: selectedBargeNomination,
    tugSource: selectedTugBoat,
    tonnageSource: rawTonnage,
    setValue,
    clearErrors,
  });

  const layout = resolveFleetSectionLayout({
    isPbm,
    isCustoms,
    isRkbm,
    isFenderMooring,
    transportMode: customsFleet.transportMode,
  });

  // PBM: lokasi kontrak customer ikut ditawarkan sebagai POL/POD
  const combinedPolPodOptions = useMemo(
    () =>
      Array.from(
        new Set([...(isPbm ? contractLocations : []), ...polList, ...podList]),
      ),
    [isPbm, contractLocations, polList, podList],
  );

  // RKBM: POL & POD memilih dari daftar gabungan master POL + POD (tanpa duplikat),
  // agar jetty (mis. Jetty ADP) juga bisa menjadi POD (kegiatan ADP ↔ ADP di jetty sendiri)
  const rkbmRouteOptions = useMemo(
    () => uniqueNames(polList, podList),
    [polList, podList],
  );

  const fieldValues: Record<MasterField, string | undefined> = {
    vessel: selectedVessel,
    tugBoat: selectedTugBoat,
    bargeNomination: selectedBargeNomination,
    pol: selectedPol,
    pod: selectedPod,
  };

  /** Props bersama SearchableSelect master data: nilai, simpan ke form, "+ Tambah baru", error */
  const masterSelectProps = (
    field: MasterField,
    resource: MasterResourceKey,
  ) => ({
    value: fieldValues[field],
    onValueChange: (val: string) =>
      setValue(field, val, { shouldValidate: true }),
    canAddNew: true,
    onAddNew: (val: string) => handleAddNewMaster(resource, val, field),
    error: errors[field]?.message,
  });

  return (
    <OrderSectionCard
      title="2. Plotting Armada Kapal & Rute"
      icon={Anchor}
      tone="blue"
      badgeText={layout.badge}
      bodyClassName="p-4 space-y-3.5">
      {isCustoms && (
        <CustomsTransportModeField
          mode={customsFleet.transportMode}
          onChange={customsFleet.setTransportMode}
        />
      )}

      <div className={layout.gridClass}>
        {layout.showVessel && (
          <SearchableSelect
            label={
              isCustoms ? "Nama Mother Vessel" : "Nama Vessel (Mother Vessel)"
            }
            required={layout.vesselRequired}
            placeholder="Pilih Mother Vessel..."
            options={vesselList}
            addNewLabel="+ Tambah Mother Vessel Baru"
            {...masterSelectProps("vessel", "vessel")}
          />
        )}

        {layout.showSingleTugBarge && (
          <>
            <SearchableSelect
              label="Nama Tug Boat"
              placeholder="Pilih Kapal / Tug Boat"
              options={tugList}
              addNewLabel="+ Tambah Tug Boat Baru"
              {...masterSelectProps("tugBoat", "tug-boat")}
            />
            <SearchableSelect
              label="Barge (Tongkang)"
              placeholder="Pilih Tongkang (Barge)"
              options={bargeList}
              addNewLabel="+ Tambah Barge Baru"
              {...masterSelectProps("bargeNomination", "barge")}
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

        {layout.showTonnage && (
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

        {/* PBM & Kepabeanan by Vessel: satu lokasi untuk POL & POD */}
        {layout.showCombinedPolPod && (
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
            onAddNew={(val) => handleAddNewMaster("pol", val, "pol")}
            helperText={
              isPbm && contractLocations.length > 0
                ? `Lokasi kontrak customer: ${contractLocations.join(", ")}`
                : undefined
            }
            error={errors.pol?.message}
          />
        )}

        {layout.showPolPodPair && (
          <>
            <SearchableSelect
              label="POL (Loading)"
              required
              placeholder="Pilih POL"
              options={isRkbm ? rkbmRouteOptions : polList}
              addNewLabel="+ Tambah POL Baru"
              {...masterSelectProps("pol", "pol")}
            />
            <SearchableSelect
              label="POD (Discharge)"
              required
              placeholder="Pilih POD"
              options={isRkbm ? rkbmRouteOptions : podList}
              addNewLabel="+ Tambah POD Baru"
              {...masterSelectProps("pod", "pod")}
            />
          </>
        )}
      </div>

      {layout.showCustomsPairs && (
        <CustomsTongkangTugSection
          pairs={customsFleet.customsFleetPairs}
          bargeList={bargeList}
          tugList={tugList}
          bargeError={errors.bargeNomination?.message}
          tugError={errors.tugBoat?.message}
          tonnageError={errors.estimatedTonnage?.message}
          onAddPair={customsFleet.handleAddPairRow}
          onRemovePair={customsFleet.handleRemovePairRow}
          onChangePair={customsFleet.handlePairChange}
          onAddNewMaster={handleAddNewMaster}
        />
      )}

      {layout.showRkbmPairs && (
        <RkbmFleetPairsSection
          pairs={rkbmFleet.rkbmFleetPairs}
          bargeList={bargeList}
          tugList={tugList}
          bargeError={errors.bargeNomination?.message}
          tugError={errors.tugBoat?.message}
          tonnageError={errors.estimatedTonnage?.message}
          onAddPair={rkbmFleet.handleAddRkbmPairRow}
          onRemovePair={rkbmFleet.handleRemoveRkbmPairRow}
          onChangePair={rkbmFleet.handleRkbmPairChange}
          onAddNewMaster={handleAddNewMaster}
        />
      )}
    </OrderSectionCard>
  );
};
