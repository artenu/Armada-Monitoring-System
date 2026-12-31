import { angkaTerbilang, formatRupiah } from "@/utils/formatters";
import { BILLING_ENTITY_PROFILES } from "@/features/billing/constants/billing-constants";
import { BillingAmountRow } from "@/features/billing/components/atoms/BillingAmountRow";
import type { InvoiceSlipTotalsFooterProps } from "@/types/finance/financeTypes";

export const InvoiceSlipTotalsAndBankFooter = ({
  order,
  isGsbEntity,
  subtotalJasa,
  ppn,
  pph23,
  totalPnbp,
  grandTotal,
  showPnbpBreakdown = true,
}: InvoiceSlipTotalsFooterProps) => {
  const entity = isGsbEntity
    ? BILLING_ENTITY_PROFILES.gsb
    : BILLING_ENTITY_PROFILES.ali;

  return (
    <div className="space-y-3 print-avoid-break">
      <div className="flex justify-end">
        <div className="w-80 space-y-2 text-xs font-mono">
          <div className="p-2 bg-slate-50 rounded border border-slate-200 space-y-1">
            <BillingAmountRow
              indent={false}
              label="Subtotal Jasa:"
              value={formatRupiah(subtotalJasa)}
            />
            <BillingAmountRow
              indent={false}
              label="PPN 11%:"
              value={formatRupiah(ppn)}
            />
            {pph23 > 0 && (
              <BillingAmountRow
                indent={false}
                label="PPh 23 (2%):"
                value={`-${formatRupiah(pph23)}`}
                labelClassName="text-red-600"
              />
            )}
            <BillingAmountRow
              indent={false}
              strong
              label="Total Jasa & Pajak:"
              value={formatRupiah(subtotalJasa + ppn - pph23)}
              dividerClassName="border-slate-200"
            />
          </div>

          <div className="p-2 bg-blue-50/60 rounded border border-blue-200 space-y-1 text-blue-900">
            {order.noDebitNote && (
              <div className="flex justify-between text-[10.5px] font-bold text-blue-800 border-b border-blue-200 pb-1">
                <span>No. Debit Note:</span>
                <span>{order.noDebitNote}</span>
              </div>
            )}
            {showPnbpBreakdown && (
              <>
                <BillingAmountRow
                  indent={false}
                  label="PNBP Barang:"
                  value={formatRupiah(order.pnbpBarangAmount || 0)}
                />
                <BillingAmountRow
                  indent={false}
                  label="PNBP Pengawasan:"
                  value={formatRupiah(order.pnbpPengawasanAmount || 0)}
                />
                {Boolean(order.pnbpJasaPbmAmount) && (
                  <BillingAmountRow
                    indent={false}
                    label="PNBP Jasa PBM:"
                    value={formatRupiah(order.pnbpJasaPbmAmount || 0)}
                  />
                )}
                {Boolean(order.pnbpAlatBeratAmount) && (
                  <BillingAmountRow
                    indent={false}
                    label="PNBP Alat Berat:"
                    value={formatRupiah(order.pnbpAlatBeratAmount || 0)}
                  />
                )}
              </>
            )}
            <BillingAmountRow
              indent={false}
              strong
              label="Total Reimbursement:"
              value={formatRupiah(totalPnbp)}
              labelClassName="text-blue-900"
              dividerClassName={showPnbpBreakdown ? "border-blue-200" : undefined}
            />
          </div>

          <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t-2 border-slate-900">
            <span>Grand Total Faktur:</span>
            <span className="text-emerald-700">{formatRupiah(grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs italic">
        <span className="text-slate-500 not-italic font-bold block mb-0.5">
          Terbilang:
        </span>
        <span className="text-slate-700 font-medium capitalize">
          # {angkaTerbilang(grandTotal)} Rupiah #
        </span>
      </div>

      <div className="pt-4 mt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
        <div className="space-y-1 text-slate-700">
          <span className="text-[10.5px] font-bold uppercase text-slate-400 block mb-1">
            Informasi Pembayaran (Transfer Bank):
          </span>
          <div className="grid grid-cols-[95px_1fr] gap-y-0.5 font-mono text-[11px]">
            <span className="text-slate-500 font-sans">Nama</span>
            <span className="font-semibold">: {entity.companyTitle}</span>
            <span className="text-slate-500 font-sans">Bank</span>
            <span>: {entity.bankName}</span>
            <span className="text-slate-500 font-sans">No. Rek</span>
            <span className="font-bold text-slate-900">: {entity.accountNo}</span>
            <span className="text-slate-500 font-sans">Alamat Bank</span>
            <span className="font-sans">: {entity.bankBranch}</span>
          </div>
        </div>

        <div className="flex flex-col items-end justify-between text-center sm:pr-4">
          <span className="text-slate-500 font-medium text-[11px]">
            Approved By
          </span>
          <div className="h-12" />
          <div className="border-t border-slate-800 pt-1 px-4">
            <span className="font-bold text-slate-900">
              {entity.approverName}
            </span>
          </div>
        </div>
      </div>

      <div className="text-center text-[10.5px] italic font-semibold text-slate-400 pt-2">
        Coal Logistics Solution
      </div>
    </div>
  );
};
