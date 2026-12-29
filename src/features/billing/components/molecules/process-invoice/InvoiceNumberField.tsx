import { AlertCircle, CheckCircle2, Loader2, type LucideIcon } from "lucide-react";
import { Input } from "@/components/forms";
import type { ProcessInvoiceState } from "@/features/billing/hooks/useProcessInvoiceModal";

type NumberCheck = NonNullable<ProcessInvoiceState["invoiceNoCheck"]>;

const checkStyle = (
  check: NumberCheck,
): { icon: LucideIcon; iconClass: string; textClass: string } => {
  if (check.checking) {
    return {
      icon: Loader2,
      iconClass: "animate-spin text-slate-400",
      textClass: "text-slate-500",
    };
  }
  return check.available
    ? {
        icon: CheckCircle2,
        iconClass: "text-emerald-600",
        textClass: "text-emerald-700 font-medium",
      }
    : {
        icon: AlertCircle,
        iconClass: "text-red-600",
        textClass: "text-red-600 font-medium",
      };
};

/** No. invoice manual + hasil cek ketersediaan dari server */
export const InvoiceNumberField = ({
  invoice,
}: {
  invoice: ProcessInvoiceState;
}) => {
  const { register, suggestedInvoiceNo, invoiceNoError, invoiceNoCheck } = invoice;
  const style = invoiceNoCheck && checkStyle(invoiceNoCheck);

  return (
    <div id="invoice-field-invoiceNo">
      <Input
        label="No. Invoice (Manual)"
        required
        placeholder={`Contoh: ${suggestedInvoiceNo}`}
        error={invoiceNoError || undefined}
        className="font-mono font-semibold"
        {...register("invoiceNo")}
      />
      {!invoiceNoError && invoiceNoCheck && style && (
        <div className="mt-1 flex items-center gap-1 text-[11px]">
          <style.icon className={`w-3 h-3 ${style.iconClass}`} />
          <span className={style.textClass}>{invoiceNoCheck.message}</span>
        </div>
      )}
    </div>
  );
};
