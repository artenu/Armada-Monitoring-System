import type { UseFormRegisterReturn } from "react-hook-form";
import { RETURN_REASON_MAX_LENGTH } from "@/data/order-status";
import { cn } from "@/utils/cn";

/** Textarea alasan revisi (wajib, maks. 500 karakter) */
export const ReturnReasonField = ({
  id,
  label,
  placeholder,
  error,
  registration,
}: {
  id: string;
  label: string;
  placeholder: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 block text-xs font-semibold text-slate-700">
      {label} <span className="text-red-600">*</span>
    </label>
    <textarea
      id={id}
      rows={3}
      maxLength={RETURN_REASON_MAX_LENGTH}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      className={cn(
        "w-full rounded-lg border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2",
        error
          ? "border-red-400 focus:ring-red-200"
          : "border-slate-300 focus:ring-blue-500",
      )}
      {...registration}
    />
    {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
  </div>
);
