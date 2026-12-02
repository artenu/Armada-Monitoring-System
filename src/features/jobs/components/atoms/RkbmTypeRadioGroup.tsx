import { Radio } from "@/components/forms";
import type { RkbmTypeRadioGroupProps } from "@/types/jobs/jobTypes";

export const RkbmTypeRadioGroup = ({
  register,
  disabled = false,
  labelClassName = "text-amber-950 font-semibold",
}: RkbmTypeRadioGroupProps) => (
  <div className="space-y-2">
    <label className={`block text-xs ${labelClassName}`}>
      Jenis Pengurusan RKBM <span className="text-red-500">*</span>
    </label>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <Radio
        card
        value="Muat / Bongkar"
        colorScheme="amber"
        disabled={disabled}
        label="RKBM Muat / Bongkar"
        description="Pengurusan 1 dokumen SK RKBM (Muat atau Bongkar)"
        {...register("rkbmType")}
      />
      <Radio
        card
        value="Muat & Bongkar"
        colorScheme="amber"
        disabled={disabled}
        label="RKBM Muat & Bongkar"
        description="Pengurusan 2 dokumen SK RKBM sekaligus (Muat & Bongkar)"
        {...register("rkbmType")}
      />
    </div>
  </div>
);
