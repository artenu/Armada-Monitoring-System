import { Input, NumberInput } from "@/components/forms";
import type { CurrencyRateInputProps } from "@/types/master/master-data";

export const CurrencyRateInput = ({
  label,
  currency,
  placeholderIdr,
  placeholderUsd,
  value,
  onChange,
}: CurrencyRateInputProps) => {
  const unitSuffix =
    currency === "USD" ? "(USD)" : currency === "IDR" ? "(Rp)" : "";

  if (!currency) {
    return (
      <Input
        type="number"
        disabled
        label={label}
        placeholder="Pilih mata uang dulu"
        value=""
        onChange={() => undefined}
      />
    );
  }

  if (currency === "USD") {
    return (
      <Input
        type="number"
        step="any"
        min={0}
        label={`${label} ${unitSuffix}`}
        badgeText="USD"
        placeholder={placeholderUsd}
        value={value === undefined || Number.isNaN(value) ? "" : String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") {
            onChange(undefined);
            return;
          }
          const parsed = Number(raw);
          if (!Number.isNaN(parsed) && parsed >= 0) {
            onChange(parsed);
          }
        }}
        className="font-mono"
      />
    );
  }

  return (
    <NumberInput
      label={`${label} ${unitSuffix}`}
      placeholder={placeholderIdr}
      prefix="Rp"
      value={value}
      onChange={onChange}
    />
  );
};
