import { DateInput, Input } from "@/components/forms";
import { InvoiceNumberField } from "./InvoiceNumberField";
import { InvoicePnbpOption } from "./InvoicePnbpOption";
import type { ProcessInvoiceState } from "@/features/billing/hooks/useProcessInvoiceModal";

/** Data invoice yang diisi Finance: nomor, pihak tertagih, tanggal, dan PNBP */
export const InvoiceIssueFields = ({ invoice }: { invoice: ProcessInvoiceState }) => {
  const { register, registerInvoiceDate, errors, combined } = invoice;

  return (
    <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800">
          {combined.isCombined ? "Terbitkan Invoice Gabungan" : "Terbitkan Invoice"}
        </span>
        <span className="text-[10.5px] text-slate-500">
          PPN dihitung &amp; dikunci oleh server
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InvoiceNumberField invoice={invoice} />

        <div id="invoice-field-billTo">
          <Input
            label="Ditagihkan Kepada (Bill To)"
            required
            placeholder="Nama perusahaan / pihak tertagih"
            error={errors.billTo?.message}
            {...register("billTo")}
          />
        </div>

        <div id="invoice-field-invoiceDate">
          <DateInput
            label="Tanggal Terbit Invoice"
            required
            error={errors.invoiceDate?.message}
            {...registerInvoiceDate()}
          />
        </div>

        <div id="invoice-field-dueDate">
          <DateInput
            label="Tanggal Jatuh Tempo"
            helperText="Otomatis 30 hari dari tanggal terbit, bisa diubah"
            error={errors.dueDate?.message}
            {...register("dueDate")}
          />
        </div>

        <InvoicePnbpOption invoice={invoice} />
      </div>
    </div>
  );
};
