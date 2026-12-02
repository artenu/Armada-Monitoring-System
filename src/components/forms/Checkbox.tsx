import { cn } from "@/utils/cn";
import type { CheckboxProps } from "@/types/components/forms/formsTypes";

const CHECKBOX_COLOR_STYLES: Record<
  NonNullable<CheckboxProps["colorScheme"]>,
  { input: string; activeCard: string }
> = {
  emerald: {
    input: "text-emerald-600 focus:ring-emerald-500 accent-emerald-600",
    activeCard: "border-emerald-500 bg-emerald-50/20 shadow-2xs",
  },
  purple: {
    input: "text-purple-600 focus:ring-purple-500 accent-purple-600",
    activeCard: "border-purple-500 bg-purple-50/20 shadow-2xs",
  },
  amber: {
    input: "text-amber-600 focus:ring-amber-500 accent-amber-600",
    activeCard: "border-amber-500 bg-amber-50/20 shadow-2xs",
  },
  red: {
    input: "text-red-600 focus:ring-red-500 accent-red-600",
    activeCard: "border-red-500 bg-red-50/20 shadow-2xs",
  },
  blue: {
    input: "text-blue-600 focus:ring-blue-500 accent-blue-600",
    activeCard: "border-blue-500 bg-blue-50/20 shadow-2xs",
  },
};

export const Checkbox = ({
  label,
  description,
  descriptionClassName,
  card = false,
  colorScheme = "emerald",
  className,
  checked,
  disabled,
  id,
  ...props
}: CheckboxProps) => {
  const palette = CHECKBOX_COLOR_STYLES[colorScheme];

  const content = (
    <>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className={cn(
          "w-4 h-4 rounded border-slate-300 cursor-pointer",
          palette.input,
          disabled && "cursor-not-allowed opacity-50",
        )}
        {...props}
      />
      {(label || description) && (
        <div className="select-none">
          {label && (
            <span
              className={cn(
                "text-xs font-bold text-slate-800 block",
                disabled && "text-slate-400",
              )}>
              {label}
            </span>
          )}
          {description && (
            <span
              className={cn(
                "text-[11px] text-slate-500 block",
                disabled && "text-slate-400",
                descriptionClassName,
              )}>
              {description}
            </span>
          )}
        </div>
      )}
    </>
  );

  if (card) {
    return (
      <label
        htmlFor={id}
        className={cn(
          "flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all bg-white select-none",
          checked ? palette.activeCard : "border-slate-200 hover:bg-slate-50",
          disabled && "opacity-50 cursor-not-allowed hover:bg-white",
          className,
        )}>
        {content}
      </label>
    );
  }

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex items-center gap-2 cursor-pointer select-none",
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}>
      {content}
    </label>
  );
};
