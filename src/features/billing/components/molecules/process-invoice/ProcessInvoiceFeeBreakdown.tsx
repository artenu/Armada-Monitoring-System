import { Badge } from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import { BillingAmountRow } from "@/features/billing/components/atoms/BillingAmountRow";
import type { ProcessInvoiceFeeBreakdownProps } from "@/types/finance/financeTypes";

export const ProcessInvoiceFeeBreakdown = ({
  order,
  tonase,
  location,
  isPbm,
  isRkbm,
  isCustoms,
  isFenderMooring,
  kursFinal,
  pbmUsdRatePerTon,
  ratePerTon,
  jasaPbm,
  rkbmFee,
  kepabeananFee,
  cooFee,
  fenderFee,
  mooringFee,
  fenderMooringFee,
  subtotalJasa,
  ppn,
  pph23Amount,
  totalJasaNetto,
  isPnbpGratis,
  isJettyCep,
  pnbpCalc,
  totalPnbp,
  grandTotal,
}: ProcessInvoiceFeeBreakdownProps) => (
  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
    <div className="space-y-1.5 pb-2 border-b border-slate-200">
      <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
        1. Rincian Tagihan Jasa (Otomatis)
      </span>

      {isPbm && (
        <BillingAmountRow
          label={`• Jasa PBM (${tonase.toLocaleString("id-ID")} MT × ${
            kursFinal > 0
              ? `$${pbmUsdRatePerTon} × Kurs ${kursFinal.toLocaleString("id-ID")}`
              : formatRupiah(ratePerTon)
          }):`}
          value={formatRupiah(jasaPbm)}
        />
      )}

      {isRkbm && (
        <BillingAmountRow
          label={`• Fee Dokumen RKBM (${order.rkbmType || "Muat / Bongkar"}):`}
          value={formatRupiah(rkbmFee)}
        />
      )}

      {isCustoms && (
        <>
          <BillingAmountRow
            label="• Jasa Pengawasan Kepabeanan:"
            value={formatRupiah(kepabeananFee)}
          />
          {Boolean(cooFee) && (
            <BillingAmountRow
              label="• Fee Penerbitan COO:"
              value={formatRupiah(cooFee)}
            />
          )}
        </>
      )}

      {isFenderMooring && (
        <>
          {fenderFee > 0 && (
            <BillingAmountRow
              label="• Jasa Fender:"
              value={formatRupiah(fenderFee)}
            />
          )}
          {mooringFee > 0 && (
            <BillingAmountRow
              label="• Jasa Mooring:"
              value={formatRupiah(mooringFee)}
            />
          )}
          {fenderFee === 0 && mooringFee === 0 && (
            <BillingAmountRow
              label="• Jasa Fender & Mooring (Paket):"
              value={formatRupiah(fenderMooringFee)}
            />
          )}
        </>
      )}

      <BillingAmountRow
        indent={false}
        strong
        label="Subtotal Tagihan Jasa (DPP):"
        value={formatRupiah(subtotalJasa)}
        valueClassName="font-mono"
        dividerClassName="border-dashed border-slate-200"
      />

      <BillingAmountRow
        label="PPN 11% (Otomatis):"
        value={`+${formatRupiah(ppn)}`}
        valueClassName="font-mono font-medium text-emerald-700"
      />

      <BillingAmountRow
        label="PPh 23 2% (Otomatis):"
        value={`-${formatRupiah(pph23Amount)}`}
        valueClassName="font-mono font-medium text-red-600"
      />

      <BillingAmountRow
        strong
        label="Total Invoice Jasa (Netto):"
        value={formatRupiah(totalJasaNetto)}
        valueClassName="font-mono"
        dividerClassName="border-dotted border-slate-200"
      />
    </div>

    {isPbm && (
      <div className="space-y-1.5 pb-2 border-b border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-blue-900 block text-[11px] uppercase tracking-wider">
            2. Reimbursement PNBP ({location} • Non PPN)
          </span>
          {isPnbpGratis && (
            <Badge variant="success" size="sm">
              GRATIS (Kontrak Khusus)
            </Badge>
          )}
        </div>

        {isPnbpGratis ? (
          <div className="text-slate-500 italic pl-2 text-[11px]">
            PNBP Jasa Barang &amp; Pengawasan dibebaskan (Rp 0).
          </div>
        ) : (
          <>
            <BillingAmountRow
              label={`• PNBP Barang (${order.activityType || "Domestik"} @ Rp ${pnbpCalc.rateBarang.toLocaleString("id-ID")}/MT):`}
              value={formatRupiah(pnbpCalc.pnbpBarang)}
              valueClassName="font-mono font-medium text-blue-700"
            />
            <BillingAmountRow
              label={`• PNBP Pengawasan (${
                order.shipmentType?.toLowerCase().includes("batu split")
                  ? "Batu Split "
                  : ""
              }@ Rp ${pnbpCalc.ratePengawasan.toLocaleString("id-ID")}/MT):`}
              value={formatRupiah(pnbpCalc.pnbpPengawasan)}
              valueClassName="font-mono font-medium text-blue-700"
            />
            <BillingAmountRow
              label={`• PNBP Jasa PBM (${
                isJettyCep
                  ? "Terkecuali Jetty CEP = Rp 0"
                  : `@ Rp ${pnbpCalc.ratePbm.toLocaleString("id-ID")}/MT`
              }):`}
              value={formatRupiah(pnbpCalc.pnbpJasaPbm)}
              valueClassName="font-mono font-medium text-blue-700"
            />
          </>
        )}

        <BillingAmountRow
          indent={false}
          strong
          label="Total PNBP:"
          value={formatRupiah(totalPnbp)}
          labelClassName="text-blue-900"
          valueClassName="font-mono"
          dividerClassName="border-dashed border-blue-200"
        />
      </div>
    )}

    <div className="flex justify-between items-center pt-1 text-sm font-black text-slate-900">
      <span>TOTAL TAGIHAN:</span>
      <span className="font-mono text-base text-red-600 font-bold">
        {formatRupiah(grandTotal)}
      </span>
    </div>
  </div>
);
