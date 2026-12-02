import { SearchableSelect } from "@/components/forms";
import type { ContractLocationFieldProps } from "@/types/jobs/jobTypes";

export const ContractLocationField = ({
  label,
  selectedKegiatanLokasi,
  contractLocations,
  kegiatanLokasiOptions,
  setValue,
  handleAddNewMaster,
}: ContractLocationFieldProps) => (
  <SearchableSelect
    label={label}
    placeholder={
      contractLocations.length > 0
        ? "Pilih lokasi kontrak atau lokasi lain..."
        : "Pilih atau cari lokasi kegiatan..."
    }
    options={kegiatanLokasiOptions}
    value={selectedKegiatanLokasi || ""}
    onValueChange={(val) =>
      setValue("kegiatanLokasi", val, { shouldValidate: true })
    }
    canAddNew
    addNewLabel="+ Tambah Lokasi Baru"
    onAddNew={(val) => {
      handleAddNewMaster("lokasi", val, "kegiatanLokasi");
    }}
    helperText={
      contractLocations.length > 0
        ? `Lokasi di kontrak customer: ${contractLocations.join(", ")}`
        : undefined
    }
  />
);
