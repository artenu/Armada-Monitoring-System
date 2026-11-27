import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import type { RadioProps } from "@/types/components/forms/formsTypes";

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      label,
      description,
      descriptionClassName,
      card = false,
      colorScheme = "amber",
      className,
      checked,
      disabled,
      id,
      ...props
    },
    ref,
  ) => {
    // Varian warna untuk aksen radio & highlight border/bg card saat terpilih
    const colorStyles = {
      amber: {
        radio: "text-amber-600 focus:ring-amber-500 accent-amber-600",
        cardActive:
          "has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50/40",
        explicitChecked: "border-amber-400 bg-amber-50/40",
      },
      red: {
        radio: "text-red-600 focus:ring-red-500 accent-red-600",
        cardActive: "has-[:checked]:border-red-400 has-[:checked]:bg-red-50/40",
        explicitChecked: "border-red-400 bg-red-50/40",
      },
      emerald: {
        radio: "text-emerald-600 focus:ring-emerald-500 accent-emerald-600",
        cardActive:
          "has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-50/40",
        explicitChecked: "border-emerald-400 bg-emerald-50/40",
      },
      blue: {
        radio: "text-blue-600 focus:ring-blue-500 accent-blue-600",
        cardActive:
          "has-[:checked]:border-blue-400 has-[:checked]:bg-blue-50/40",
        explicitChecked: "border-blue-400 bg-blue-50/40",
      },
      purple: {
        radio: "text-purple-600 focus:ring-purple-500 accent-purple-600",
        cardActive:
          "has-[:checked]:border-purple-400 has-[:checked]:bg-purple-50/40",
        explicitChecked: "border-purple-400 bg-purple-50/40",
      },
    }[colorScheme];

    const content = (
      <>
        <input
          ref={ref}
          id={id}
          type="radio"
          checked={checked}
          disabled={disabled}
          className={cn(
            "w-4 h-4 border-slate-300 cursor-pointer shrink-0 mt-0.5",
            colorStyles.radio,
            disabled && "cursor-not-allowed opacity-50",
          )}
          {...props}
        />
        {(label || description) && (
          <div className="select-none flex-1">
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
              <div
                className={cn(
                  "text-[10.5px] text-slate-500 block mt-0.5",
                  disabled && "text-slate-400",
                  descriptionClassName,
                )}>
                {description}
              </div>
            )}
          </div>
        )}
      </>
    );

    // Render mode Card
    if (card) {
      return (
        <label
          htmlFor={id}
          className={cn(
            "flex items-start gap-2.5 p-2.5 sm:p-3 border rounded-xl cursor-pointer transition-all bg-white select-none",
            "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 shadow-2xs",
            colorStyles.cardActive,
            checked && colorStyles.explicitChecked,
            disabled &&
              "opacity-50 cursor-not-allowed hover:bg-white hover:border-slate-200",
            className,
          )}>
          {content}
        </label>
      );
    }

    // Render mode Inline biasa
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
  },
);

Radio.displayName = "Radio";
