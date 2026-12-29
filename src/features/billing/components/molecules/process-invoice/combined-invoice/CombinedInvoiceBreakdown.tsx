import { BillingAmountRow } from "@/features/billing/components/atoms/BillingAmountRow";
import { formatNumber } from "@/features/billing/utils/process-invoice-utils";
import { formatRupiah } from "@/utils/formatters";
import type { CombinedInvoiceState } from "@/features/billing/hooks/useCombinedInvoice";

const VALUE_CLASS = "font-mono font-semibold text-slate-800";

/** Rincian tagihan gabungan: satu baris per order, subtotal, PPN dari total, PNBP, grand total */
export const CombinedInvoiceBreakdown = ({
  combined,
}: {
  combined: CombinedInvoiceState;
}) => (
  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-[11.5px]">
    <p className="text-xs font-bold text-slate-800">Rincian Tagihan Gabungan</p>

    {combined.selectedRows.map((row) => (
      <div key={row.orderNo} className="flex justify-between gap-3 text-[11px]">
        <span className="text-slate-600">
          {row.description} · {formatNumber(row.tonnage)} MT
        </span>
        <span className={`${VALUE_CLASS} whitespace-nowrap`}>
          {formatRupiah(row.jasaAmount)}
        </span>
      </div>
    ))}

    <div className="pt-1.5 mt-1.5 border-t border-slate-200 space-y-1.5">
      <BillingAmountRow
        indent={false}
        labelClassName="font-semibold text-slate-800"
        valueClassName={VALUE_CLASS}
        label={`Subtotal Jasa (${combined.selectedRows.length} order)`}
        value={formatRupiah(combined.subtotalJasa)}
      />
      <BillingAmountRow
        indent={false}
        valueClassName={VALUE_CLASS}
        label="PPN 11% (dari total, dibagi per order oleh server)"
        value={formatRupiah(combined.ppn)}
      />
      {combined.hasPnbp && (
        <BillingAmountRow
          indent={false}
          valueClassName={VALUE_CLASS}
          label={`Reimbursement PNBP${combined.includePnbp ? "" : " (tidak disertakan)"}`}
          value={formatRupiah(combined.totalPnbp)}
        />
      )}
    </div>

    <div className="pt-1.5 mt-1.5 border-t border-slate-200 flex justify-between items-baseline">
      <span className="text-sm font-bold text-slate-900">Grand Total Invoice</span>
      <span className="font-mono text-sm font-extrabold text-red-600">
        {formatRupiah(combined.grandTotal)}
      </span>
    </div>
  </div>
);
