import { useState, useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
import {
  Input,
  Select,
  Radio,
  Checkbox,
  SearchableSelect,
} from "@/components/forms";
import { CustomsTongkangTugSection } from "./CustomsTongkangTugSection";
import {
  parseFleetPairs,
  sumFleetPairTonnage,
  type FleetPair,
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
    masterOptions,
    register,
    control,
    handleSubmit,
    errors,
    handleFormSubmit,
    selectedService,
    selectedRateType,
    selectedIncludeCoo,
    selectedVessel,
    selectedCustomsTransportMode,
    selectedTugBoat,
    selectedBargeNomination,
    selectedPolJettyType,
    autoPrivateJettyMatch,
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

  const [editedFleetState, setEditedFleetState] = useState<{
    orderId?: string;
    pairs: FleetPair[];
  } | null>(null);

  const customsFleetPairs = useMemo(
    () =>
      editedFleetState && editedFleetState.orderId === order?.id
        ? editedFleetState.pairs
        : parseFleetPairs(
            selectedBargeNomination ?? order?.bargeNomination,
            selectedTugBoat ?? order?.tugBoat,
            order?.estimatedTonnage,
          ),
    [
      editedFleetState,
      order?.id,
      order?.bargeNomination,
      order?.tugBoat,
      order?.estimatedTonnage,
      selectedBargeNomination,
      selectedTugBoat,
    ],
  );

  useEffect(() => {
    if (!isCustoms) {
      return;
    }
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
      if (totalTonnage) {
        setValue("estimatedTonnage", totalTonnage, { shouldValidate: false });
      }
      setValue("pol", "", { shouldValidate: false });
      setValue("pod", "", { shouldValidate: false });
      clearErrors(["vessel", "pol", "pod"]);
    } else {
      setValue("bargeNomination", "-", { shouldValidate: false });
      setValue("tugBoat", "-", { shouldValidate: false });
      clearErrors(["bargeNomination", "tugBoat", "pod"]);
    }
  }, [customsFleetPairs, isCustoms, transportMode, setValue, clearErrors]);

  const handleAddPairRow = () => {
    setEditedFleetState({
      orderId: order?.id,
      pairs: [...customsFleetPairs, { barge: "", tugBoat: "", tonnage: "" }],
    });
  };

  const handleRemovePairRow = (index: number) => {
    const next = customsFleetPairs.filter((_, i) => i !== index);
    setEditedFleetState({
      orderId: order?.id,
      pairs: next.length > 0 ? next : [{ barge: "", tugBoat: "", tonnage: "" }],
    });
  };

  const handlePairChange = (
    index: number,
    field: "barge" | "tugBoat" | "tonnage",
    val: string,
  ) => {
    const next = [...customsFleetPairs];
    next[index] = { ...next[index], [field]: val };
    setEditedFleetState({ orderId: order?.id, pairs: next });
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
          const raw = e.target.value.replace(/\D/g, "");
          e.target.value = raw
            ? new Intl.NumberFormat("id-ID").format(Number(raw))
            : "";
        },
      })}
    />
  );

  return (
    <form
      id="edit-order-form"
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-4">
      <div className="border-l-4 border-red-600 pl-3">
        <h3 className="text-sm font-bold text-slate-900">Rincian Data Order</h3>
        <p className="text-[11px] text-slate-500">
          Sesuaikan informasi sebelum diteruskan ke operasional.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
        {/* Customer */}
        <Select
          label="Customer"
          required
          defaultValue={order?.customer}
          disabled={!isEditable}
          error={errors.customer?.message}
          {...register("customer", {
            onChange: handleCustomerChange,
          })}>
          {masterOptions.customerList.map((c) => (
            <option key={c.id} value={c.nama}>
              {c.nama}
            </option>
          ))}
        </Select>

        {/* End User (MOM 24 Nov Poin 8: Tampil untuk semua layanan termasuk Kepabeanan) */}
        <Select
          label="End User"
          required
          defaultValue={order?.endUser}
          disabled={!isEditable}
          error={errors.endUser?.message}
          {...register("endUser")}>
          {masterOptions.customerList.map((c) => (
            <option key={c.id} value={c.nama}>
              {c.nama}
            </option>
          ))}
        </Select>

        {/* Mother Vessel: Tampil jika BUKAN Kepabeanan ATAU Kepabeanan By Vessel */}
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

        {/* Jenis Kegiatan: Disembunyikan jika Kepabeanan & COO */}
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

        {/* Layanan Order */}
        <div className="sm:col-span-2">
          <Select
            label="Layanan Order"
            required
            disabled={!isEditable}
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

        {/* Detail Khusus: Jasa PBM (Skema Tarif) */}
        {isPbm && (
          <div className="sm:col-span-2 p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
            <span className="text-xs font-bold text-emerald-950 block">
              Skema Tarif Jasa PBM
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Skema Tarif PBM"
                disabled={!isEditable}
                defaultValue={order?.rateType || "Contract"}
                error={errors.rateType?.message}
                {...register("rateType")}>
                <option value="Contract">Sesuai Kontrak Customer</option>
                <option value="Spot">Spot Rate (Non-Kontrak)</option>
              </Select>
              {selectedRateType === "Spot" && (
                <Input
                  type="number"
                  label="Tarif Spot Jasa PBM (Rp / MT)"
                  required
                  disabled={!isEditable}
                  placeholder="Contoh: 10500"
                  defaultValue={order?.customRatePerTon}
                  error={errors.customRatePerTon?.message}
                  {...register("customRatePerTon")}
                />
              )}
            </div>
            <div className="space-y-2 pt-2 border-t border-emerald-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-bold text-emerald-950">
                  Tipe Jetty Muat (POL) <span className="text-red-500">*</span>
                </label>
                {autoPrivateJettyMatch.isAutoPrivate && (
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Auto-Private ({autoPrivateJettyMatch.entityLabel} •{" "}
                    {autoPrivateJettyMatch.jettyLabel})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Radio
                  card
                  value="Private"
                  checked={
                    autoPrivateJettyMatch.isAutoPrivate ||
                    selectedPolJettyType === "Private"
                  }
                  colorScheme="emerald"
                  disabled={!isEditable}
                  label="Jetty Private (Milik Sendiri)"
                  description="PNBP Otomatis Gratis (Rp 0)"
                  descriptionClassName="text-emerald-700 font-semibold"
                  {...register("polJettyType")}
                />
                <Radio
                  card
                  value="Public"
                  checked={
                    !autoPrivateJettyMatch.isAutoPrivate &&
                    selectedPolJettyType === "Public"
                  }
                  colorScheme="emerald"
                  disabled={!isEditable || autoPrivateJettyMatch.isAutoPrivate}
                  label="Jetty Public (Umum)"
                  description={
                    autoPrivateJettyMatch.isAutoPrivate
                      ? `Dinonaktifkan otomatis (End Customer ${autoPrivateJettyMatch.entityLabel} di ${autoPrivateJettyMatch.jettyLabel})`
                      : "PNBP Berbayar (Sesuai Lokasi Pelabuhan)"
                  }
                  descriptionClassName="text-slate-600 font-medium"
                  {...register("polJettyType")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Detail Khusus: Pengurusan RKBM (Jenis Layanan RKBM & Tipe Jetty Muat) */}
        {isRkbm && (
          <div className="sm:col-span-2 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
            <span className="text-xs font-bold text-amber-950 block">
              Skema Tarif &amp; Jetty Pengurusan RKBM
            </span>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-amber-950">
                Jenis Pengurusan RKBM <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Radio
                  card
                  value="Muat / Bongkar"
                  colorScheme="amber"
                  disabled={!isEditable}
                  label="RKBM Muat / Bongkar"
                  description="Pengurusan 1 dokumen SK RKBM (Muat atau Bongkar)"
                  {...register("rkbmType")}
                />
                <Radio
                  card
                  value="Muat & Bongkar"
                  colorScheme="amber"
                  disabled={!isEditable}
                  label="RKBM Muat & Bongkar"
                  description="Pengurusan 2 dokumen SK RKBM sekaligus (Muat & Bongkar)"
                  {...register("rkbmType")}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Skema Tarif RKBM"
                disabled={!isEditable}
                defaultValue={order?.rateType || "Contract"}
                error={errors.rateType?.message}
                {...register("rateType")}>
                <option value="Contract">Sesuai Kontrak Customer</option>
                <option value="Spot">Spot Rate (Non-Kontrak)</option>
              </Select>
              {selectedRateType === "Spot" && (
                <Input
                  type="number"
                  label="Tarif Spot RKBM (Rp)"
                  disabled={!isEditable}
                  placeholder="Contoh: 500000"
                  defaultValue={order?.spotRateAmount}
                  error={errors.spotRateAmount?.message}
                  {...register("spotRateAmount")}
                />
              )}
            </div>
            <div className="space-y-2 pt-2 border-t border-amber-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-bold text-amber-950">
                  Tipe Jetty Muat (POL) <span className="text-red-500">*</span>
                </label>
                {autoPrivateJettyMatch.isAutoPrivate && (
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Auto-Private ({autoPrivateJettyMatch.entityLabel} •{" "}
                    {autoPrivateJettyMatch.jettyLabel})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Radio
                  card
                  value="Private"
                  checked={
                    autoPrivateJettyMatch.isAutoPrivate ||
                    selectedPolJettyType === "Private"
                  }
                  colorScheme="amber"
                  disabled={!isEditable}
                  label="Jetty Private (Milik Sendiri)"
                  description="Fee PNBP: Rp 0 (FREE)"
                  descriptionClassName="text-emerald-700 font-semibold"
                  {...register("polJettyType")}
                />
                <Radio
                  card
                  value="Public"
                  checked={
                    !autoPrivateJettyMatch.isAutoPrivate &&
                    selectedPolJettyType === "Public"
                  }
                  colorScheme="amber"
                  disabled={!isEditable || autoPrivateJettyMatch.isAutoPrivate}
                  label="Jetty Public (Umum)"
                  description={
                    autoPrivateJettyMatch.isAutoPrivate
                      ? `Dinonaktifkan otomatis (End Customer ${autoPrivateJettyMatch.entityLabel} di ${autoPrivateJettyMatch.jettyLabel})`
                      : "Fee PNBP: Rp 350.000"
                  }
                  descriptionClassName="text-amber-800 font-medium"
                  {...register("polJettyType")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Detail Khusus: Fender & Mooring (Skema Tarif) */}
        {isFenderMooring && (
          <div className="sm:col-span-2 p-3.5 bg-cyan-50/70 border border-cyan-200 rounded-xl space-y-3">
            <span className="text-xs font-bold text-cyan-950 block">
              Skema Tarif Jasa Fender & Mooring
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Skema Tarif Fender & Mooring"
                disabled={!isEditable}
                defaultValue={order?.rateType || "Contract"}
                error={errors.rateType?.message}
                {...register("rateType")}>
                <option value="Contract">Sesuai Kontrak Customer</option>
                <option value="Spot">Spot Rate (Non-Kontrak)</option>
              </Select>
            </div>
            {selectedRateType === "Spot" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-cyan-200">
                <Input
                  type="number"
                  label="Tarif Jasa Fender (Rp)"
                  disabled={!isEditable}
                  placeholder="Contoh: 5000000"
                  defaultValue={order?.fenderFee}
                  error={errors.fenderFee?.message}
                  {...register("fenderFee")}
                />
                <Input
                  type="number"
                  label="Tarif Jasa Mooring (Rp)"
                  disabled={!isEditable}
                  placeholder="Contoh: 3000000"
                  defaultValue={order?.mooringFee}
                  error={errors.mooringFee?.message}
                  {...register("mooringFee")}
                />
              </div>
            )}
          </div>
        )}

        {/* Detail Khusus: Kepabeanan & COO (Skema Tarif & Checkbox COO) */}
        {isCustoms && (
          <div className="sm:col-span-2 p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
            <span className="text-xs font-bold text-purple-950 block">
              Pengaturan Tarif Kepabeanan & Opsi COO
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Skema Tarif Kepabeanan"
                disabled={!isEditable}
                defaultValue={order?.rateType || "Contract"}
                error={errors.rateType?.message}
                {...register("rateType")}>
                <option value="Contract">Sesuai Kontrak Customer</option>
                <option value="Spot">Spot Rate (Non-Kontrak)</option>
              </Select>

              {selectedRateType === "Spot" && (
                <Input
                  label="Nominal Spot Rate (Rp)"
                  required
                  disabled={!isEditable}
                  placeholder="Contoh: 15.000.000"
                  error={errors.spotRateAmount?.message}
                  {...register("spotRateAmount", {
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const raw = e.target.value.replace(/\D/g, "");
                      e.target.value = raw
                        ? new Intl.NumberFormat("id-ID").format(Number(raw))
                        : "";
                    },
                  })}
                />
              )}
            </div>

            <Checkbox
              card
              colorScheme="purple"
              disabled={!isEditable}
              label={
                <span className="text-purple-950 font-bold">
                  Termasuk Layanan COO (Certificate of Origin)
                </span>
              }
              description={
                selectedIncludeCoo
                  ? "✓ Order ini mencakup penerbitan COO (+Rp 2.000.000 untuk Alfara). Di tahap operasional wajib upload dokumen PEB dan COO."
                  : "Order ini hanya mencakup jasa Kepabeanan (Bea Cukai). Di tahap operasional cukup upload dokumen PEB."
              }
              descriptionClassName="text-purple-700"
              {...register("includeCoo")}
            />

            {/* Moda Transportasi Kepabeanan & COO (MOM 24 Nov Poin 10) */}
            <div className="pt-2 border-t border-purple-200">
              <label className="block text-xs font-bold text-purple-950 mb-1.5">
                Moda Pengangkutan Kepabeanan & COO:
              </label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="radio"
                    value="Tongkang"
                    disabled={!isEditable}
                    defaultChecked={
                      (order?.customsTransportMode || "Tongkang") === "Tongkang"
                    }
                    {...register("customsTransportMode")}
                    className="text-purple-600 focus:ring-purple-500"
                  />
                  By Tongkang (Barge & Tug Boat)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="radio"
                    value="Vessel"
                    disabled={!isEditable}
                    defaultChecked={order?.customsTransportMode === "Vessel"}
                    {...register("customsTransportMode")}
                    className="text-purple-600 focus:ring-purple-500"
                  />
                  By Vessel (Mother Vessel)
                </label>
              </div>
            </div>
          </div>
        )}

        {/* POL/POD Terpadu untuk PBM maupun Kepabeanan By Vessel */}
        {(isPbm || (isCustoms && transportMode === "Vessel")) && (
          <>
            <Select
              label={isPbm ? "POL/POD" : "POL / POD"}
              required={isPbm}
              disabled={!isEditable}
              defaultValue={order?.pol || ""}
              error={errors.pol?.message}
              {...register("pol", {
                onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                  setValue("pod", e.target.value, { shouldValidate: false });
                },
              })}>
              <option value="">Pilih POL/POD...</option>
              {Array.from(
                new Set([...masterOptions.polList, ...masterOptions.podList]),
              ).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
            {isCustoms && renderEstimatedTonnageField()}
          </>
        )}

        {!isFenderMooring && !isCustoms && !isPbm && (
          <>
            {/* POL */}
            <Select
              label="POL (Pelabuhan Muat)"
              required
              disabled={!isEditable}
              defaultValue={order?.pol}
              error={errors.pol?.message}
              {...register("pol")}>
              {masterOptions.polList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>

            {/* POD */}
            <Select
              label="POD (Pelabuhan Bongkar)"
              required
              disabled={!isEditable}
              defaultValue={order?.pod}
              error={errors.pod?.message}
              {...register("pod")}>
              {masterOptions.podList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              {!masterOptions.podList.includes("Lainnya") && (
                <option value="Lainnya">Lainnya</option>
              )}
            </Select>
          </>
        )}

        {/* Tanggal Pekerjaan */}
        <Input
          type="date"
          label="Tanggal Pekerjaan"
          required
          disabled={!isEditable}
          error={errors.startDate?.message}
          {...register("startDate")}
        />

        {/* Estimasi Tonase untuk layanan non-Kepabeanan (Kepabeanan By Vessel ada di blok Vessel; By Tongkang di baris Tongkang & Tug Boat) */}
        {!isCustoms && renderEstimatedTonnageField()}

        {/* PIC Customer */}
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

        {/* Keterangan */}
        <Input
          label="Keterangan"
          placeholder="Catatan tambahan"
          disabled={!isEditable}
          error={errors.notes?.message}
          {...register("notes")}
        />

        {!isPbm && !isCustoms && !isFenderMooring && (
          <>
            <Select
              label="Nama Kapal"
              disabled={!isEditable}
              defaultValue={
                order?.tugBoat ||
                (order?.bargeNomination?.includes(" / ")
                  ? order.bargeNomination.split(" / ")[0].trim()
                  : "")
              }
              error={errors.tugBoat?.message}
              {...register("tugBoat")}>
              <option value="">Pilih Kapal / Tug Boat</option>
              {masterOptions.tugList.map((tb) => (
                <option key={tb} value={tb}>
                  {tb}
                </option>
              ))}
            </Select>

            <Select
              label="Barge (Tongkang)"
              defaultValue={
                order?.bargeNomination?.includes(" / ")
                  ? order.bargeNomination.split(" / ")[1].trim()
                  : order?.bargeNomination
              }
              disabled={!isEditable}
              error={errors.bargeNomination?.message}
              {...register("bargeNomination")}>
              <option value="">Pilih Tongkang (Barge)</option>
              {masterOptions.bargeList.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </Select>
          </>
        )}

        {isCustoms && transportMode === "Tongkang" && (
          <div className="sm:col-span-2">
            <CustomsTongkangTugSection
              pairs={customsFleetPairs}
              bargeList={masterOptions.bargeList}
              tugList={masterOptions.tugList}
              disabled={!isEditable}
              bargeError={errors.bargeNomination?.message}
              tugError={errors.tugBoat?.message}
              tonnageError={errors.estimatedTonnage?.message}
              onAddPair={handleAddPairRow}
              onRemovePair={handleRemovePairRow}
              onChangePair={handlePairChange}
              onAddNewMaster={handleAddNewMaster}
            />
          </div>
        )}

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
