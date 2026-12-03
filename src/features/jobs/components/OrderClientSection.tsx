import { Controller } from "react-hook-form";
import { Users } from "lucide-react";
import {
  Input,
  Select,
  SearchableSelect,
  DateInput,
} from "@/components/forms";
import { OrderSectionCard } from "@/features/jobs/components/atoms/OrderSectionCard";
import { OrderClientContractBanner } from "@/features/jobs/components/molecules/client/OrderClientContractBanner";
import { parseTonnageInput } from "@/features/jobs/utils/create-order-modal-utils";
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
    endUserOptions,
    contractInfo,
    selectedCustomer,
    selectedService,
    selectedActivity,
    rawTonnage,
    setValue,
    handleCustomerChange,
    handleAddNewMaster,
  } = form;

  const isCustoms = isCustomsService(selectedService);
  const isPbm = isPbmService(selectedService);
  const isRkbm = isRkbmService(selectedService);
  const isFenderMooring = isFenderMooringService(selectedService);

  return (
    <OrderSectionCard
      title="1. Data Klien & Layanan Order"
      icon={Users}
      tone="red"
      badgeText={isCustoms ? "Fokus Kepabeanan & COO" : undefined}
      bodyClassName="p-0">
      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
          onValueChange={handleCustomerChange}
          canAddNew
          addNewLabel="+ Tambah Customer Baru"
          onAddNew={(val) => {
            handleAddNewMaster("customer", val, "customer", (createdName) => {
              handleCustomerChange(createdName);
            });
          }}
          error={errors.customer?.message}
        />

        <Controller
          control={control}
          name="endUser"
          render={({ field }) => (
            <SearchableSelect
              label="End User"
              required={!isCustoms}
              placeholder="Pilih atau cari End User"
              options={endUserOptions}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              canAddNew
              addNewLabel="+ Tambah End User Baru"
              onAddNew={(val) => {
                handleAddNewMaster("customer", val, "endUser", (createdName) => {
                  setValue("endUser", createdName, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                });
              }}
              error={errors.endUser?.message}
            />
          )}
        />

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

        <DateInput
          label="Tanggal Pekerjaan"
          required
          error={errors.startDate?.message}
          {...register("startDate")}
        />
      </div>

      {contractInfo && (
        <OrderClientContractBanner
          contractInfo={contractInfo}
          selectedService={selectedService}
          activityType={selectedActivity}
          tonnage={parseTonnageInput(rawTonnage)}
          isPbm={isPbm}
          isCustoms={isCustoms}
          isRkbm={isRkbm}
          isFenderMooring={isFenderMooring}
        />
      )}
    </OrderSectionCard>
  );
};
