import { useState } from "react";
import { FileText, Receipt, Upload } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import type { ProcessInvoiceModalProps } from "@/types";
import type { CombinedProformaDraft } from "@/types/finance/financeTypes";
import {
  useProcessInvoiceModal,
  type ProcessInvoiceState,
} from "@/features/billing/hooks/useProcessInvoiceModal";
import { getSubmitLabel } from "@/features/billing/utils/process-invoice-utils";
import { buildProformaOrder } from "@/features/billing/utils/proforma-content-utils";
import { InvoiceSlipModal } from "@/features/billing/components/InvoiceSlipModal";
import { ProcessInvoiceSummaryBanner } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceSummaryBanner";
import { ProcessInvoiceKursSection } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceKursSection";
import { ProcessInvoiceFeeBreakdown } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceFeeBreakdown";
import { OrderInvoicesListCard } from "@/features/billing/components/molecules/process-invoice/OrderInvoicesListCard";
import { ActiveInvoiceNotice } from "@/features/billing/components/molecules/process-invoice/ActiveInvoiceNotice";
import { InvoiceIssueFields } from "@/features/billing/components/molecules/process-invoice/InvoiceIssueFields";
import { InvoiceDocumentSection } from "@/features/billing/components/molecules/process-invoice/InvoiceDocumentSection";
import { CombinedInvoiceModeSwitch } from "@/features/billing/components/molecules/process-invoice/combined-invoice/CombinedInvoiceModeSwitch";
import { CombinedOrderPicker } from "@/features/billing/components/molecules/process-invoice/combined-invoice/CombinedOrderPicker";
import { CombinedInvoiceBreakdown } from "@/features/billing/components/molecules/process-invoice/combined-invoice/CombinedInvoiceBreakdown";

/** Form penerbitan invoice (per order atau gabungan RKBM) */
const IssueInvoiceForm = ({ invoice }: { invoice: ProcessInvoiceState }) => {
  const { order, combined } = invoice;

  return (
    <>
      {combined.eligible && (
        <CombinedInvoiceModeSwitch combined={combined} orderNo={order.id} />
      )}
      {combined.isCombined && (
        <CombinedOrderPicker combined={combined} customer={order.customer} />
      )}

      <InvoiceIssueFields invoice={invoice} />

      {invoice.isPbmEkspor && (
        <ProcessInvoiceKursSection
          pbmUsdRatePerTon={invoice.pbmUsdRatePerTon}
          kursFinalInput={invoice.kursFinalInput}
          setKursFinalInput={invoice.setKursFinalInput}
          kursFinal={invoice.kursFinal}
          isLoadingLiveKurs={invoice.isLoadingLiveKurs}
          onRefreshLiveKurs={() => void invoice.handleFetchLiveKurs(true)}
          jasaPbm={invoice.jasaPbm}
          ratePerTon={invoice.ratePerTon}
          tonase={invoice.tonase}
        />
      )}

      <InvoiceDocumentSection invoice={invoice} />

      {combined.isCombined ? (
        <CombinedInvoiceBreakdown combined={combined} />
      ) : (
        <ProcessInvoiceFeeBreakdown {...invoice} />
      )}
    </>
  );
};

/** Order draft berisi nominal yang sedang dihitung di modal, untuk dicetak sebagai proforma */
const toProformaOrder = (invoice: ProcessInvoiceState) =>
  buildProformaOrder(invoice.order, {
    invoiceNo: invoice.invoiceNo,
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    invoiceTerms: invoice.invoiceTerms,
    billedToAddress: invoice.customerInfo?.alamat,
    subtotalJasa: invoice.subtotalJasa,
    ppn: invoice.ppn,
    pnbpLines: invoice.totalPnbp > 0 ? invoice.pnbpQuote.lines : [],
    totalPnbp: invoice.totalPnbp,
    grandTotal: invoice.grandTotal,
    ratePerTon: invoice.ratePerTon,
    kursFinal:
      invoice.isPbmEkspor && invoice.kursFinal > 0 ? invoice.kursFinal : undefined,
    pbmUsdRatePerTon:
      invoice.isPbmEkspor && invoice.kursFinal > 0
        ? invoice.pbmUsdRatePerTon
        : undefined,
    rkbmFee: invoice.isRkbm ? invoice.rkbmFee : undefined,
    kepabeananFee: invoice.isCustoms ? invoice.kepabeananFee : undefined,
    cooFee: invoice.isCustoms ? invoice.cooFee : undefined,
    fenderFee: invoice.isFenderMooring ? invoice.fenderFee : undefined,
    mooringFee: invoice.isFenderMooring ? invoice.mooringFee : undefined,
    fenderMooringFee: invoice.isFenderMooring
      ? invoice.fenderMooringFee
      : undefined,
  });

/** Nominal invoice gabungan yang sedang disusun, untuk proforma sebelum terbit */
const toCombinedDraft = ({
  combined,
  invoiceNo,
  invoiceDate,
  dueDate,
}: ProcessInvoiceState): CombinedProformaDraft => ({
  rows: combined.selectedRows,
  includePnbp: combined.includePnbp,
  subtotalJasa: combined.subtotalJasa,
  ppn: combined.ppn,
  totalPnbp: combined.totalPnbp,
  grandTotal: combined.grandTotal,
  invoiceNo,
  invoiceDate,
  dueDate,
});

export const ProcessInvoiceModal = (props: ProcessInvoiceModalProps) => {
  const invoice = useProcessInvoiceModal(props);
  const { order, activeInvoice, combined, isSaving, saveError, onClose } = invoice;
  const willMarkPaid = invoice.markAsPaidNow && order.status !== "Lunas";

  // Proforma: dicetak sebelum invoice terbit, memakai nominal yang sama dengan form ini
  const canPrintProforma =
    !activeInvoice &&
    (combined.isCombined
      ? combined.selectedRows.length > 1
      : !invoice.pnbpLoading);
  // Dibuka dari menu "Cetak Proforma": tampil otomatis begitu nominal PNBP selesai dimuat
  const [proformaRequested, setProformaRequested] = useState(
    Boolean(props.openProforma),
  );
  const isProformaOpen = proformaRequested && canPrintProforma;

  return (
    <>
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={Receipt}
      title="Upload & Verifikasi Invoice Resmi"
      description={`Order: ${order.id} • ${order.customer} (${order.vessel || "Tanpa Kapal"})`}
      maxWidth="2xl">
      <form
        noValidate
        onSubmit={(e) => void invoice.handleSubmit(e)}
        className="p-5 space-y-4">
        <ProcessInvoiceSummaryBanner
          order={order}
          tonase={invoice.tonase}
          contract={invoice.contract}
          customerInfo={invoice.customerInfo}
          invoiceNo={invoice.invoiceNo}
          invoiceDate={invoice.invoiceDate}
          dueDate={invoice.dueDate}
          invoiceTerms={invoice.invoiceTerms}
        />

        <OrderInvoicesListCard
          invoices={invoice.orderInvoices}
          isLoading={invoice.isLoadingInvoices}
          actionInvoiceId={invoice.invoiceActionId}
          onMarkReceived={invoice.handleInvoiceReceived}
          onMarkPaid={invoice.handleInvoicePaid}
          onCancelInvoice={invoice.handleCancelInvoice}
        />

        {activeInvoice ? (
          <ActiveInvoiceNotice
            invoiceNo={activeInvoice.invoiceNo}
            status={activeInvoice.status}
          />
        ) : (
          <IssueInvoiceForm invoice={invoice} />
        )}

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          {saveError && (
            <span className="mr-auto text-xs font-semibold text-red-600">
              {saveError}
            </span>
          )}
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            disabled={isSaving}>
            {activeInvoice ? "Tutup" : "Batal"}
          </Button>
          {!activeInvoice && (
            <Button
              variant="secondary"
              type="button"
              leftIcon={FileText}
              disabled={!canPrintProforma || isSaving}
              title="Cetak rincian tagihan untuk dikirim ke customer sebelum invoice terbit"
              onClick={() => setProformaRequested(true)}>
              Cetak Proforma
            </Button>
          )}
          {!activeInvoice && (
            <Button
              variant={willMarkPaid ? "success" : "primary"}
              type="submit"
              leftIcon={Upload}
              isLoading={isSaving}>
              {getSubmitLabel({
                order,
                combinedCount: combined.isCombined
                  ? combined.selectedRows.length
                  : null,
                markAsPaidNow: Boolean(invoice.markAsPaidNow),
              })}
            </Button>
          )}
        </div>
      </form>
    </Modal>
    {isProformaOpen && (
      <InvoiceSlipModal
        order={toProformaOrder(invoice)}
        combinedDraft={
          combined.isCombined ? toCombinedDraft(invoice) : undefined
        }
        onClose={() => setProformaRequested(false)}
      />
    )}
    </>
  );
};
