import { Check } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  getOrderStepIndex,
  getOrderSteps,
} from "@/features/dashboard/utils/monitoring-utils";
import type { OrderItem } from "@/types";

/** Stepper 5 tahap: Sales -> Operasional -> Selesai Muat -> Billing -> Lunas */
export const OrderStepper = ({ order }: { order: OrderItem }) => {
  const steps = getOrderSteps(order);
  const current = getOrderStepIndex(order.status);
  const allDone = order.status === "Lunas";

  return (
    <ol className="flex items-start" aria-label="Tahap order">
      {steps.map((label, i) => {
        const done = i < current || allDone;
        const active = i === current && !allDone;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute right-1/2 top-3 h-0.5 w-full -translate-y-1/2",
                  i <= current || allDone ? "bg-emerald-500" : "bg-slate-200",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold",
                done && "border-emerald-500 bg-emerald-500 text-white",
                active && "border-red-600 bg-red-600 text-white ring-4 ring-red-100",
                !done && !active && "border-slate-200 bg-white text-slate-400",
              )}>
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span
              className={cn(
                "mt-1.5 text-[11px] leading-tight",
                active
                  ? "font-bold text-red-700"
                  : done
                    ? "font-semibold text-slate-700"
                    : "text-slate-400",
              )}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};
