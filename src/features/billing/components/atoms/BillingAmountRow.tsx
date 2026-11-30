import type { BillingAmountRowProps } from "@/types/finance/financeTypes";

export const BillingAmountRow = ({
  label,
  value,
  valueClassName = "font-mono font-medium",
  labelClassName = "text-slate-600",
  indent = true,
  strong = false,
  dividerClassName,
}: BillingAmountRowProps) => (
  <div
    className={`flex justify-between ${indent ? "pl-2" : ""} ${
      strong ? "font-bold text-slate-800" : labelClassName
    } ${dividerClassName ? `pt-1 border-t ${dividerClassName}` : ""}`}>
    <span>{label}</span>
    <span className={valueClassName}>{value}</span>
  </div>
);
