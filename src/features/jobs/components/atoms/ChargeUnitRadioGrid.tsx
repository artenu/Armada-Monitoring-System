import { Radio } from "@/components/forms";
import type { ChargeUnitRadioGridProps } from "@/types/jobs/jobTypes";

export const ChargeUnitRadioGrid = ({
  register,
  fieldName,
  colorScheme,
  optionSchemes,
  docDescription,
}: ChargeUnitRadioGridProps) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
    <Radio
      card
      value="/MT"
      colorScheme={optionSchemes?.mt ?? colorScheme}
      label="Per Metrik Ton (/MT)"
      description="Dikalikan volume muatan akhir (DSR)"
      {...register(fieldName)}
    />
    <Radio
      card
      value="/Document"
      colorScheme={optionSchemes?.doc ?? colorScheme}
      label="Per Dokumen (/Document)"
      description={docDescription}
      {...register(fieldName)}
    />
    <Radio
      card
      value="/Lumpsum"
      colorScheme={optionSchemes?.lumpsum ?? colorScheme}
      label="Borongan (/Lumpsum)"
      description="Tarif paket tetap per kegiatan"
      {...register(fieldName)}
    />
  </div>
);
