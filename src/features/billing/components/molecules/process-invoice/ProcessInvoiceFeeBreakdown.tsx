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
  customsDocQty = 1,
  customsUnit = "/Document",
  customsCooUnit = "/Document",
  isCustomsContractMissing = false,
  fenderFee,
  mooringFee,
  fenderMooringFee,
  subtotalJasa,
  ppn,
  pph23Amount,
  totalJasaNetto,
  pnbpQuote,
  pnbpLoading = false,
  pnbpError = false,
  includePnbp = true,
  existingPnbpInvoiceNo,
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
          {isCustomsContractMissing && (
            <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-[11px] font-medium text-amber-800">
              Tarif kontrak Kepabeanan / COO untuk customer &amp; lokasi ini
              belum terdaftar di Master Data (Rp 0). Silakan lengkapi Tarif
              Kontrak atau gunakan Spot Rate.
            </div>
          )}
          <BillingAmountRow
            label={
              customsUnit === "/Document" && customsDocQty > 1
                ? `• Jasa Pengawasan Kepabeanan (${customsDocQty} Dok × ${formatRupiah(Math.round(kepabeananFee / customsDocQty))}):`
                : "• Jasa Pengawasan Kepabeanan:"
            }
            value={formatRupiah(kepabeananFee)}
          />
          {Boolean(cooFee) && (
            <BillingAmountRow
              label={
                customsCooUnit === "/Document" && customsDocQty > 1
                  ? `• Fee Penerbitan COO (${customsDocQty} Dok × ${formatRupiah(Math.round(cooFee / customsDocQty))}):`
                  : "• Fee Penerbitan COO:"
              }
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

    {pnbpQuote.applicable && (
      <div className="space-y-1.5 pb-2 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-blue-900 block text-[11px] uppercase tracking-wider">
            2. Reimbursement PNBP (Tarif Master:{" "}
            {pnbpQuote.portName || location}
            {order.activityType ? `, ${order.activityType}` : ""} • Non PPN)
          </span>
          {pnbpQuote.free ? (
            <Badge variant="success" size="sm">
              GRATIS ({pnbpQuote.freeReason || "Jetty Private / BUP"})
            </Badge>
          ) : !pnbpQuote.hasMasterRate ? (
            <Badge variant="warning" size="sm">
              Tarif PNBP Belum Terdaftar
            </Badge>
          ) : null}
        </div>

        {pnbpLoading ? (
          <div className="text-slate-500 italic pl-2 text-[11px]">
            Memuat rincian PNBP dari Master Data server...
          </div>
        ) : pnbpError ? (
          <div className="text-slate-500 italic pl-2 text-[11px]">
            Rincian PNBP dari server belum tersedia; total PNBP dihitung oleh
            server saat invoice diterbitkan.
          </div>
        ) : pnbpQuote.free ? (
          <div className="text-slate-500 italic pl-2 text-[11px]">
            PNBP dibebaskan ({pnbpQuote.freeReason || "Jetty Private / BUP"} —
            Rp 0).
          </div>
        ) : !pnbpQuote.hasMasterRate ? (
          <div className="text-amber-800 bg-amber-50/90 border border-amber-200 rounded-lg px-2.5 py-1.5 text-[11px] font-medium">
            Tarif PNBP lokasi <strong>{pnbpQuote.portName || location}</strong>{" "}
            belum terdaftar di Master Data (PNBP = Rp 0).
          </div>
        ) : (
          <>
            {pnbpQuote.lines.map((line) => (
              <BillingAmountRow
                key={line.key}
                label={`• ${line.label} (${line.rateLabel ?? `@ Rp ${(line.ratePerTon || 0).toLocaleString("id-ID")}/MT`}):`}
                value={formatRupiah(line.amount || 0)}
                valueClassName="font-mono font-medium text-blue-700"
              />
            ))}
            {!includePnbp && (
              <div className="text-amber-700 italic pl-2 text-[11px]">
                {existingPnbpInvoiceNo
                  ? `Tidak disertakan di invoice ini (PNBP sudah ditagihkan di invoice ${existingPnbpInvoiceNo}).`
                  : "Reimbursement PNBP tidak disertakan pada invoice ini."}
              </div>
            )}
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
