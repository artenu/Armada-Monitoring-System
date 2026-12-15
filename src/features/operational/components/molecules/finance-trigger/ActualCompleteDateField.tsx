import { DateInput } from "@/components/forms";
import type { ActualCompleteDateFieldProps } from "@/types/Operational/operationalTypes";

/** Tanggal Selesai Aktual: terkunci sampai semua dokumen wajib layanan ini diunggah, lalu wajib diisi */
export const ActualCompleteDateField = ({
  value,
  onChange,
  missingDocs,
  min,
  max,
  error,
}: ActualCompleteDateFieldProps) => {
  const isLocked = missingDocs.length > 0;
  return (
    <DateInput
      required
      label="Tanggal Selesai Aktual"
      name="actualCompleteDate"
      value={value}
      min={min}
      max={max}
      disabled={isLocked}
      error={error}
      helperText={
        isLocked
          ? `Bisa diisi setelah dokumen terbit dan diunggah: ${missingDocs.join(", ")}.`
          : "Tanggal pekerjaan selesai sesuai dokumen yang terbit."
      }
      onChange={(e) => onChange(e.target.value)}
    />
  );
};
