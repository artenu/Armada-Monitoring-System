import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  BUTTON_SIZE_STYLES,
  BUTTON_VARIANT_STYLES,
} from "@/constants/ui-constants";
import type {
  ButtonProps,
  ButtonSize,
  ButtonVariant,
} from "@/types/components/ui/uiTypes";

export type { ButtonVariant, ButtonSize, ButtonProps };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-bold transition-all outline-none focus:ring-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none",
          BUTTON_VARIANT_STYLES[variant],
          BUTTON_SIZE_STYLES[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}>
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" />
        )}
        {children && <span>{children}</span>}
        {!isLoading && RightIcon && <RightIcon className="w-4 h-4 shrink-0" />}
      </button>
    );
  },
);

Button.displayName = "Button";
