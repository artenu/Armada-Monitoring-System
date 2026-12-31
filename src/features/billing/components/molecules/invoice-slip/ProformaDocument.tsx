import { BILLING_ENTITY_PROFILES } from "@/features/billing/constants/billing-constants";
import { computeInvoiceSlipData } from "@/features/billing/utils/invoice-slip-utils";
import { InvoiceSlipLineItemsTable } from "@/features/billing/components/molecules/invoice-slip/InvoiceSlipLineItemsTable";
import { InvoiceSlipTotalsAndBankFooter } from "@/features/billing/components/molecules/invoice-slip/InvoiceSlipTotalsAndBankFooter";
import type { ProformaDocumentProps } from "@/types/finance/financeTypes";

/** Lembar proforma invoice; dipakai untuk pratinjau di modal dan untuk dicetak */
export const ProformaDocument = ({ order, content }: ProformaDocumentProps) => {
  const slipData = computeInvoiceSlipData(order);
  const entity = slipData.isGsbEntity
    ? BILLING_ENTITY_PROFILES.gsb
    : BILLING_ENTITY_PROFILES.ali;

  return (
    <div className="space-y-6 print:space-y-4 text-slate-800 bg-white">
      <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
        <div>
          <h2 className="text-lg font-black tracking-wider text-slate-900">
            {entity.companyUpper}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {entity.tagline}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {entity.address}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xl font-black text-slate-900 tracking-tight block">
            PROFORMA INVOICE
          </span>
          <span className="text-xs font-mono text-emerald-700 font-bold block mt-0.5">
            {content.invoiceNo || "DRAFT-INVOICE"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 text-xs">
        <div>
          <span className="text-slate-400 uppercase font-semibold text-[10px] block">
            Bill To:
          </span>
          <p className="font-bold text-slate-900 text-sm mt-0.5">
            {slipData.billToName}
          </p>
          {slipData.billToAddress && (
            <p className="text-slate-600 mt-0.5 leading-relaxed">
              {slipData.billToAddress}
            </p>
          )}
          {(order.customerPic || slipData.billedCustomerItem?.picName) && (
            <p className="text-slate-600 mt-0.5">
              Attn:{" "}
              {order.customerPic || slipData.billedCustomerItem?.picName}
            </p>
          )}
          <p className="text-slate-500 font-mono mt-0.5">
            Layanan: {order.service}
          </p>
        </div>

        <div className="space-y-1 text-right">
          <div className="flex justify-between sm:justify-end gap-3">
            <span className="text-slate-500">Invoice Date:</span>
            <span className="font-medium">
              {content.invoiceDate || "-"}
            </span>
          </div>
          <div className="flex justify-between sm:justify-end gap-3">
            <span className="text-slate-500">Terms:</span>
            <span className="font-semibold text-slate-800">
              {slipData.termsText}
            </span>
          </div>
          <div className="flex justify-between sm:justify-end gap-3">
            <span className="text-slate-500">Jatuh Tempo:</span>
            <span className="font-medium text-red-600">
              {content.dueDate || "-"}
            </span>
          </div>
          <div className="flex justify-between sm:justify-end gap-3">
            <span className="text-slate-500">No. Kontrak:</span>
            <span className="font-mono font-medium text-slate-800">
              {order.contractNo || "-"}
            </span>
          </div>
        </div>
      </div>

      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs grid grid-cols-3 gap-3">
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Mother Vessel:
          </span>
          <span className="font-bold text-slate-800">
            {order.vessel || "-"}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Tug Boat / Barge:
          </span>
          <span className="font-medium text-slate-800">
            {content.barges || "-"}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10.5px]">
            Pelabuhan:
          </span>
          <span className="font-medium text-slate-800">
            {order.pol} → {order.pod}
          </span>
        </div>
      </div>

      {!content.lineItems ? (
        <p className="py-6 text-center text-xs text-slate-400">
          Memuat rincian invoice gabungan…
        </p>
      ) : (
        <InvoiceSlipLineItemsTable items={content.lineItems} />
      )}

      <InvoiceSlipTotalsAndBankFooter
        order={content.footerOrder}
        isGsbEntity={slipData.isGsbEntity}
        subtotalJasa={content.subtotalJasa}
        ppn={content.ppn}
        pph23={content.pph23}
        totalPnbp={content.totalPnbp}
        grandTotal={content.grandTotal}
        showPnbpBreakdown={content.showPnbpBreakdown}
      />
    </div>
  );
};
