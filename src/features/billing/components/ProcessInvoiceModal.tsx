import { Receipt, Upload } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import type { ProcessInvoiceModalProps } from "@/types";
import {
  useProcessInvoiceModal,
  type ProcessInvoiceState,
} from "@/features/billing/hooks/useProcessInvoiceModal";
import { getSubmitLabel } from "@/features/billing/utils/process-invoice-utils";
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

export const ProcessInvoiceModal = (props: ProcessInvoiceModalProps) => {
  const invoice = useProcessInvoiceModal(props);
  const { order, activeInvoice, combined, isSaving, saveError, onClose } = invoice;
  const willMarkPaid = invoice.markAsPaidNow && order.status !== "Lunas";

  return (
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
  );
};
