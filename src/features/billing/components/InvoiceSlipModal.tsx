import { Printer, FileText } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { BILLING_ENTITY_PROFILES } from "@/features/billing/constants/billing-constants";
import {
  buildInvoiceSlipLineItems,
  computeInvoiceSlipData,
} from "@/features/billing/utils/invoice-slip-utils";
import { InvoiceSlipLineItemsTable } from "@/features/billing/components/molecules/invoice-slip/InvoiceSlipLineItemsTable";
import { InvoiceSlipTotalsAndBankFooter } from "@/features/billing/components/molecules/invoice-slip/InvoiceSlipTotalsAndBankFooter";
import type { InvoiceSlipModalProps } from "@/types";

export const InvoiceSlipModal = ({ order, onClose }: InvoiceSlipModalProps) => {
  const slipData = computeInvoiceSlipData(order);
  const lineItems = buildInvoiceSlipLineItems(order, slipData);
  const entity = slipData.isGsbEntity
    ? BILLING_ENTITY_PROFILES.gsb
    : BILLING_ENTITY_PROFILES.ali;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Faktur Tagihan Resmi (Invoice Slip)"
      maxWidth="3xl">
      <div className="p-6 space-y-6">
        <div className="flex justify-end gap-2 pb-2 border-b border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={Printer}
            onClick={() => window.print()}>
            Cetak / Print
          </Button>
        </div>

        <div
          className="space-y-6 text-slate-800 bg-white"
          id="printable-invoice">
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
                {order.invoiceNo || "DRAFT-INVOICE"}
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
                  {order.invoiceDate || order.startDate}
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
                  {order.dueDate || "-"}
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
                {order.bargeNomination || "-"}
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

          <InvoiceSlipLineItemsTable items={lineItems} />

          <InvoiceSlipTotalsAndBankFooter
            order={order}
            isGsbEntity={slipData.isGsbEntity}
            subtotalJasa={slipData.subtotalJasa}
            ppn={slipData.ppn}
            pph23={slipData.pph23}
            totalPnbp={slipData.totalPnbp}
            grandTotal={slipData.grandTotal}
          />
        </div>
      </div>
    </Modal>
  );
};
