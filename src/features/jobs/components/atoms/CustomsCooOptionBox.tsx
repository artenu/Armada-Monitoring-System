import { Checkbox, Input } from "@/components/forms";
import type { CustomsCooOptionBoxProps } from "@/types/jobs/jobTypes";

export const CustomsCooOptionBox = ({
  register,
  errors,
  selectedIncludeCoo,
  selectedRateType,
  disabled = false,
  showSpotFeeInput = false,
  cooDescription,
  cardCheckbox = false,
}: CustomsCooOptionBoxProps) => {
  const checkboxNode = (
    <Checkbox
      card={cardCheckbox}
      colorScheme="purple"
      disabled={disabled}
      label={
        <span className="text-purple-950 font-bold">
          Termasuk Layanan COO (Certificate of Origin)
        </span>
      }
      description={cooDescription}
      descriptionClassName="text-purple-700"
      {...register("includeCoo")}
    />
  );

  if (cardCheckbox) {
    return checkboxNode;
  }

  return (
    <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
      {checkboxNode}
      {showSpotFeeInput &&
        selectedRateType === "Spot" &&
        selectedIncludeCoo && (
          <div className="pt-2 border-t border-purple-200">
            <Input
              type="number"
              label="Tarif Penerbitan Dokumen COO (Rp)"
              placeholder="Contoh: 2000000"
              disabled={disabled}
              error={errors.cooFee?.message}
              {...register("cooFee")}
            />
          </div>
        )}
    </div>
  );
};
