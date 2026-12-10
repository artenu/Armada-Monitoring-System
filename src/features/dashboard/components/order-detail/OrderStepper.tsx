import { Check, XCircle } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  getOrderStepIndex,
  getOrderSteps,
} from "@/features/dashboard/utils/order-stage";
import type { OrderItem } from "@/types";

/** Stepper 5 tahap: Sales -> Operasional -> Selesai Muat -> Billing -> Lunas */
export const OrderStepper = ({ order }: { order: OrderItem }) => {
  const steps = getOrderSteps(order);
  const current = getOrderStepIndex(order.status);
  const allDone = order.status === "Lunas";

  if (order.status === "Dibatalkan") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
        <XCircle className="h-4 w-4 shrink-0 text-red-600" />
        <span>
          <strong>Order dibatalkan</strong>
          {order.cancelReasonCategory && ` — ${order.cancelReasonCategory}`}.
          Order tidak diproses lebih lanjut.
        </span>
      </div>
    );
  }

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
