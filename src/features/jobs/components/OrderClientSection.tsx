import { Controller } from "react-hook-form";
import { Users, CheckCircle2 } from "lucide-react";
import { Input, Select, SearchableSelect } from "@/components/forms";
import {
  SERVICE_OPTIONS,
  isCustomsService,
  isPbmService,
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import type { UseCreateOrderModalReturn } from "@/features/jobs/hooks/useCreateOrderModal";

export const OrderClientSection = ({
  form,
}: {
  form: UseCreateOrderModalReturn;
}) => {
  const {
    register,
    control,
    errors,
    customerList,
    contractInfo,
    selectedCustomer,
    selectedService,
    handleCustomerChange,
    handleAddNewMaster,
  } = form;

  const isCustoms = isCustomsService(selectedService);
  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-2xs">
      <div className="border-l-4 border-red-600 px-4 py-2 bg-slate-50/70 flex items-center justify-between rounded-t-xl">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-red-600" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
            1. Data Klien & Layanan Order
          </h3>
        </div>
        {isCustoms && (
          <span className="text-[11px] text-blue-700 font-semibold bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            Fokus Kepabeanan & COO
          </span>
        )}
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5 border-t border-slate-100">
        {/* Layanan Order */}
        <Select
          label="Layanan Order"
          required
          error={errors.service?.message}
          {...register("service")}>
          {SERVICE_OPTIONS.map((srv) => (
            <option key={srv} value={srv}>
              {srv}
            </option>
          ))}
        </Select>

        {/* Customer (Searchable & Add New) */}
        <SearchableSelect
          label="Customer"
          required
          placeholder="Pilih atau cari Customer"
          options={customerList.map((c) => ({
            value: c.nama,
            label: c.namaLengkap ? `${c.nama} - ${c.namaLengkap}` : c.nama,
            subLabel: c.kode,
          }))}
          value={selectedCustomer}
          onValueChange={(val) => {
            const syntheticEvent = {
              target: { value: val },
            } as React.ChangeEvent<HTMLSelectElement>;
            handleCustomerChange(syntheticEvent);
          }}
          canAddNew
          addNewLabel="+ Tambah Customer Baru"
          onAddNew={(val) => {
            handleAddNewMaster("customer", val, "customer", (createdName) => {
              const syntheticEvent = {
                target: { value: createdName },
              } as React.ChangeEvent<HTMLSelectElement>;
              handleCustomerChange(syntheticEvent);
            });
          }}
          error={errors.customer?.message}
        />

        {/* End User: Auto-fill dari Tarif Kontrak jika tersedia (MOM 25 Nov Poin 9) */}
        <Controller
          control={control}
          name="endUser"
          render={({ field }) => (
            <Select
              label="End User"
              required
              placeholder="Pilih End User"
              error={errors.endUser?.message}
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}>
              {customerList.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </Select>
          )}
        />

        {/* PIC Customer */}
        <Controller
          control={control}
          name="customerPic"
          render={({ field }) => (
            <Input
              label="PIC Customer"
              required
              placeholder="Auto-fill dari Master Customer (isi manual jika kosong)"
              error={errors.customerPic?.message}
              name={field.name}
              value={field.value ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />

        {/* Jenis Kegiatan: Disembunyikan khusus Layanan Pengurusan Kepabeanan dan COO */}
        {!isCustoms && (
          <Select
            label="Jenis Kegiatan"
            required
            error={errors.activityType?.message}
            {...register("activityType")}>
            <option value="Domestik">Domestik (Lokal)</option>
            <option value="Ekspor">Ekspor (Internasional)</option>
            <option value="Impor">Impor</option>
          </Select>
        )}

        {/* Tanggal Pekerjaan */}
        <Input
          type="date"
          label="Tanggal Pekerjaan"
          required
          error={errors.startDate?.message}
          {...register("startDate")}
        />
      </div>

      {/* Banner Tarif Kontrak Customer (Jika Terdeteksi) */}
      {contractInfo && (
        <div className="mx-4 mb-4 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <strong>Kontrak Terdaftar:</strong> {contractInfo.customerName}
                {contractInfo.contractNo && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-emerald-200/80 text-emerald-950 border border-emerald-300">
                    No: {contractInfo.contractNo}
                  </span>
                )}
                <span className="text-emerald-700 font-semibold">
                  [{contractInfo.service || selectedService} •{" "}
                  {contractInfo.location || "Muara Berau"}]
                </span>
              </div>
              <div className="text-[11px] text-emerald-800">
                Masa Berlaku:{" "}
                <span className="font-medium">
                  {contractInfo.startDate || "Awal"} s/d{" "}
                  {contractInfo.isPermanent
                    ? "Selamanya"
                    : contractInfo.endDate || "Selesai"}
                </span>
                {isPbm && (
                  <span>
                    {" "}
                    • Tarif PBM:{" "}
                    <strong>
                      {contractInfo.pbmRatePerTon &&
                      contractInfo.pbmRatePerTon > 0
                        ? `Rp ${contractInfo.pbmRatePerTon.toLocaleString("id-ID")} ${contractInfo.chargeUnit || "/ MT"}`
                        : "(Belum diketahui)"}
                    </strong>
                  </span>
                )}
                {isCustoms && (
                  <span>
                    {" "}
                    • Tarif Kepabeanan:{" "}
                    <strong>
                      Rp{" "}
                      {(contractInfo.kepabeananFee || 0).toLocaleString(
                        "id-ID",
                      )}
                    </strong>
                    {contractInfo.cooFee ? (
                      <span>
                        {" "}
                        • COO:{" "}
                        <strong>
                          Rp {contractInfo.cooFee.toLocaleString("id-ID")}
                        </strong>
                      </span>
                    ) : null}
                  </span>
                )}
                {isRkbm && (
                  <span>
                    {" "}
                    • Bongkar:{" "}
                    <strong>
                      Rp{" "}
                      {(contractInfo.rkbmBongkarFee || 0).toLocaleString(
                        "id-ID",
                      )}
                    </strong>{" "}
                    • Muat:{" "}
                    <strong>
                      Rp{" "}
                      {(
                        contractInfo.rkbmMuatPublicFee || 350000
                      ).toLocaleString("id-ID")}
                    </strong>
                  </span>
                )}
                {isFenderMooring && (
                  <span>
                    {" "}
                    • Fender:{" "}
                    <strong>
                      Rp {(contractInfo.fenderFee || 0).toLocaleString("id-ID")}
                    </strong>{" "}
                    • Mooring:{" "}
                    <strong>
                      Rp{" "}
                      {(contractInfo.mooringFee || 0).toLocaleString("id-ID")}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          </div>
          <span className="text-[10.5px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold font-mono">
            {contractInfo.location || "Muara Berau"}
          </span>
        </div>
      )}
    </div>
  );
};
