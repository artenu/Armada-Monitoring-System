import { Radio } from "@/components/forms";
import type { CustomsTransportModeFieldProps } from "@/types/jobs/jobTypes";

export const CustomsTransportModeField = ({
  mode,
  onChange,
  disabled = false,
  defaultCheckedTongkang,
  defaultCheckedVessel,
  register,
}: CustomsTransportModeFieldProps) => (
  <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
    <span className="text-xs font-bold text-purple-900 block">
      Moda Pengangkutan Kepabeanan &amp; COO:
    </span>
    <div className="flex flex-wrap items-center gap-4">
      {register ? (
        <>
          <Radio
            value="Tongkang"
            colorScheme="purple"
            disabled={disabled}
            defaultChecked={defaultCheckedTongkang}
            label="By Tongkang (Barge & Tug Boat)"
            {...register("customsTransportMode")}
          />
          <Radio
            value="Vessel"
            colorScheme="purple"
            disabled={disabled}
            defaultChecked={defaultCheckedVessel}
            label="By Vessel (Mother Vessel)"
            {...register("customsTransportMode")}
          />
        </>
      ) : (
        <>
          <Radio
            name="customsTransportMode"
            value="Tongkang"
            colorScheme="purple"
            disabled={disabled}
            label="By Tongkang (Barge & Tug Boat)"
            checked={mode === "Tongkang"}
            onChange={() => onChange("Tongkang")}
          />
          <Radio
            name="customsTransportMode"
            value="Vessel"
            colorScheme="purple"
            disabled={disabled}
            label="By Vessel (Mother Vessel)"
            checked={mode === "Vessel"}
            onChange={() => onChange("Vessel")}
          />
        </>
      )}
    </div>
  </div>
);
