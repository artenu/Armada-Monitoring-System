import { Checkbox, DateInput } from "@/components/forms";
import type { ContractValiditySectionProps } from "@/types/master/master-data";

export const ContractValiditySection = ({
  contractForm,
  onFormChange,
}: ContractValiditySectionProps) => (
  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
    <span className="font-bold text-slate-800 block">Masa Berlaku Kontrak</span>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <DateInput
        label="Tanggal Mulai Kontrak"
        required
        value={contractForm.startDate || ""}
        onChange={(e) =>
          onFormChange({ ...contractForm, startDate: e.target.value })
        }
      />

      <div className="space-y-2">
        <Checkbox
          label="Berlaku Selamanya (Tanpa Batas Akhir)"
          checked={contractForm.isPermanent ?? true}
          onChange={(e) =>
            onFormChange({
              ...contractForm,
              isPermanent: e.target.checked,
              endDate: e.target.checked ? "" : contractForm.endDate,
            })
          }
        />

        {!contractForm.isPermanent && (
          <DateInput
            label="Tanggal Selesai Kontrak"
            required={!contractForm.isPermanent}
            value={contractForm.endDate || ""}
            onChange={(e) =>
              onFormChange({ ...contractForm, endDate: e.target.value })
            }
          />
        )}
      </div>
    </div>
  </div>
);
