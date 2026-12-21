import { useMemo } from "react";
import { Controller } from "react-hook-form";
import { toast } from "@/types/stores/toast-store";
import { Input, Select, SearchableSelect, DateInput } from "@/components/forms";
import { EditJobServiceDetailSection } from "@/features/jobs/components/molecules/edit-job/EditJobServiceDetailSection";
import { EditJobRouteAndFleetSection } from "@/features/jobs/components/molecules/edit-job/EditJobRouteAndFleetSection";
import { useCustomsFleetSync } from "@/features/jobs/hooks/useCustomsFleetSync";
import { useRkbmFleetSync } from "@/features/jobs/hooks/useRkbmFleetSync";
import {
  formatIndonesianIntegerInput,
  parseFleetPairs,
} from "@/features/jobs/utils/create-order-modal-utils";
import {
  SERVICE_OPTIONS,
  SHIPMENT_CATEGORY_OPTIONS,
  isCustomsService,
  isPbmService,
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import type { UseEditJobReturn } from "@/features/jobs/hooks/useEditJob";

export const EditJobForm = ({ state }: { state: UseEditJobReturn }) => {
  const {
    order,
    isEditable,
    isRevising,
    masterOptions,
    register,
    control,
    handleSubmit,
    errors,
    handleFormSubmit,
    selectedService,
    selectedActivity,
    selectedRateType,
    selectedIncludeCoo,
    selectedVessel,
    selectedCustomsTransportMode,
    selectedTugBoat,
    selectedBargeNomination,
    selectedPolJettyType,
    autoPrivateJettyMatch,
    pnbpPreview,
    pnbpLoading,
    pnbpError,
    endUserOptions,
    setValue,
    clearErrors,
    handleCustomerChange,
    handleAddNewMaster,
  } = state;

  const isCustoms = isCustomsService(selectedService);
  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  const transportMode: "Tongkang" | "Vessel" =
    (selectedCustomsTransportMode as "Tongkang" | "Vessel") ||
    order?.customsTransportMode ||
    "Tongkang";

  const {
    customsFleetPairs,
    handleAddPairRow,
    handleRemovePairRow,
    handlePairChange,
  } = useCustomsFleetSync({
    orderId: order?.id,
    isCustoms,
    initialMode: transportMode,
    bargeSource: selectedBargeNomination ?? order?.bargeNomination,
    tugSource: selectedTugBoat ?? order?.tugBoat,
    tonnageSource: order?.estimatedTonnage,
    initialPairs: order?.fleetPairs,
    setValue,
    clearErrors,
    syncTonnageOnlyWhenPresent: true,
  });

  // RKBM: tampilkan semua baris Tug Boat + Tongkang + Tonase dari order.fleetPairs
  const {
    rkbmFleetPairs,
    handleAddRkbmPairRow,
    handleRemoveRkbmPairRow,
    handleRkbmPairChange,
  } = useRkbmFleetSync({
    orderId: order?.id,
    isRkbm,
    bargeSource: order?.bargeNomination,
    tugSource: order?.tugBoat,
    tonnageSource: order?.estimatedTonnage,
    initialPairs: order?.fleetPairs,
    setValue,
    clearErrors,
  });

  const firstFleetPair = useMemo(
    () => parseFleetPairs(order?.bargeNomination, order?.tugBoat)[0],
    [order?.bargeNomination, order?.tugBoat],
  );

  const renderEstimatedTonnageField = () => (
    <Input
      label="Estimasi Tonase (MT)"
      required
      badgeText="MT"
      placeholder="Contoh: 7.500"
      disabled={!isEditable}
      className="font-mono font-bold"
      error={errors.estimatedTonnage?.message}
      {...register("estimatedTonnage", {
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          e.target.value = formatIndonesianIntegerInput(e.target.value);
        },
      })}
    />
  );

  return (
    <form
      id="edit-order-form"
      noValidate
      onSubmit={handleSubmit(handleFormSubmit, () =>
        toast.error("Lengkapi dulu kolom yang wajib diisi."),
      )}
      className="space-y-4">
      <div className="border-l-4 border-red-600 pl-3">
        <h3 className="text-sm font-bold text-slate-900">Rincian Data Order</h3>
        <p className="text-[11px] text-slate-500">
          {isRevising
              ? "Perbaiki yang diminta Finance. Layanan tidak bisa diubah: bila salah layanan, batalkan order lalu buat baru."
              : "Sesuaikan informasi sebelum diteruskan ke operasional."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
        <Select
          label="Customer"
          required
          defaultValue={order?.customer}
          disabled={!isEditable}
          error={errors.customer?.message}
          {...register("customer", { onChange: handleCustomerChange })}>
          {masterOptions.customerList.map((c) => (
            <option key={c.id} value={c.nama}>
              {c.nama}
            </option>
          ))}
        </Select>

        <Controller
          control={control}
          name="endUser"
          render={({ field }) => (
            <SearchableSelect
              label="End User"
              required={!isCustoms}
              disabled={!isEditable}
              placeholder="Pilih atau cari End User"
              options={endUserOptions}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              canAddNew={isEditable}
              addNewLabel="+ Tambah End User Baru"
              onAddNew={(val) => {
                handleAddNewMaster(
                  "customer",
                  val,
                  "endUser",
                  (createdName) => {
                    setValue("endUser", createdName, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  },
                );
              }}
              error={errors.endUser?.message}
            />
          )}
        />

        {(!isCustoms || transportMode === "Vessel") && (
          <SearchableSelect
            label={isCustoms ? "Nama Mother Vessel" : "Mother Vessel"}
            required
            disabled={!isEditable}
            placeholder="Pilih atau cari Mother Vessel..."
            options={masterOptions.vesselList}
            value={selectedVessel ?? order?.vessel}
            onValueChange={(val) =>
              setValue("vessel", val, { shouldValidate: true })
            }
            canAddNew={isEditable}
            addNewLabel="+ Tambah Mother Vessel Baru"
            onAddNew={(val) => {
              handleAddNewMaster("vessel", val);
              setValue("vessel", val, { shouldValidate: true });
            }}
            error={errors.vessel?.message}
          />
        )}

        {!isCustoms && (
          <Select
            label="Jenis Kegiatan"
            disabled={!isEditable}
            defaultValue={order?.activityType}
            error={errors.activityType?.message}
            {...register("activityType")}>
            <option value="Domestik">Domestik</option>
            <option value="Ekspor">Ekspor</option>
            <option value="Impor">Impor</option>
          </Select>
        )}

        <div className="sm:col-span-2">
          <Select
            label="Layanan Order"
            required
            disabled={!isEditable || isRevising}
            defaultValue={order?.service}
            error={errors.service?.message}
            {...register("service")}>
            {SERVICE_OPTIONS.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </Select>
        </div>

        <EditJobServiceDetailSection
          order={order}
          isPbm={isPbm}
          isRkbm={isRkbm}
          isFenderMooring={isFenderMooring}
          isCustoms={isCustoms}
          isEditable={isEditable}
          selectedRateType={selectedRateType}
          selectedIncludeCoo={selectedIncludeCoo}
          selectedPolJettyType={selectedPolJettyType}
          selectedActivity={selectedActivity}
          autoPrivateJettyMatch={autoPrivateJettyMatch}
          pnbpPreview={pnbpPreview}
          pnbpLoading={pnbpLoading}
          pnbpError={pnbpError}
          transportMode={transportMode}
          register={register}
          errors={errors}
        />

        <EditJobRouteAndFleetSection
          order={order}
          isEditable={isEditable}
          isPbm={isPbm}
          isCustoms={isCustoms}
          isFenderMooring={isFenderMooring}
          transportMode={transportMode}
          masterOptions={masterOptions}
          firstFleetPair={firstFleetPair}
          customsFleetPairs={customsFleetPairs}
          isRkbm={isRkbm}
          rkbmFleetPairs={rkbmFleetPairs}
          onAddRkbmPairRow={handleAddRkbmPairRow}
          onRemoveRkbmPairRow={handleRemoveRkbmPairRow}
          onRkbmPairChange={handleRkbmPairChange}
          register={register}
          setValue={setValue}
          errors={errors}
          renderEstimatedTonnageField={renderEstimatedTonnageField}
          onAddPairRow={handleAddPairRow}
          onRemovePairRow={handleRemovePairRow}
          onPairChange={handlePairChange}
          handleAddNewMaster={handleAddNewMaster}
        />

        <DateInput
          label="Tanggal Pekerjaan"
          required
          disabled={!isEditable}
          error={errors.startDate?.message}
          {...register("startDate")}
        />

        {/* RKBM: tonase dihitung otomatis dari daftar baris tongkang */}
        {!isCustoms && !isRkbm && renderEstimatedTonnageField()}

        <Controller
          control={control}
          name="customerPic"
          render={({ field }) => (
            <Input
              label="PIC Customer"
              required
              disabled={!isEditable}
              placeholder="Auto-fill dari Master Customer (isi manual jika kosong)"
              error={errors.customerPic?.message}
              name={field.name}
              value={field.value ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />

        <Input
          label="Keterangan"
          placeholder="Catatan tambahan"
          disabled={!isEditable}
          error={errors.notes?.message}
          {...register("notes")}
        />

        <Select
          label="Shipment (Kategori Muatan)"
          required
          disabled={!isEditable}
          defaultValue={order?.shipmentType || "Batu Bara"}
          error={errors.shipmentType?.message}
          {...register("shipmentType")}>
          {SHIPMENT_CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>
      </div>
    </form>
  );
};
