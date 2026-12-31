import { Printer, FileText } from "lucide-react";
import { Modal, Button, PrintPortal } from "@/components/ui";
import { useOrderInvoicesQuery } from "@/features/billing/hooks/useBillingQueries";
import {
  buildDraftCombinedProformaContent,
  buildIssuedCombinedProformaContent,
  buildSingleProformaContent,
} from "@/features/billing/utils/proforma-content-utils";
import { ProformaDocument } from "@/features/billing/components/molecules/invoice-slip/ProformaDocument";
import type { InvoiceSlipModalProps } from "@/types";

/** Proforma invoice: rincian tagihan yang dikirim ke customer sebelum membayar */
export const InvoiceSlipModal = ({
  order,
  onClose,
  combinedGroup,
  combinedDraft,
}: InvoiceSlipModalProps) => {
  // Invoice gabungan yang sudah terbit: baris & total diambil dari invoice-nya
  const { data: invoices = [] } = useOrderInvoicesQuery(
    combinedGroup ? order.id : "",
  );

  const content = combinedDraft
    ? buildDraftCombinedProformaContent(order, combinedDraft)
    : combinedGroup
      ? buildIssuedCombinedProformaContent(
          order,
          combinedGroup,
          invoices.find((inv) => inv.id === combinedGroup.invoice.id),
        )
      : buildSingleProformaContent(order);

  const combinedCount =
    combinedDraft?.rows.length ?? combinedGroup?.orders.length ?? 0;
  const description = combinedCount
    ? `Invoice gabungan • ${combinedCount} order${content.invoiceNo ? "" : " • draft sebelum invoice terbit"}`
    : content.invoiceNo
      ? order.id
      : `${order.id} • draft sebelum invoice terbit`;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Proforma Invoice"
      description={description}
      maxWidth="3xl">
      <div className="p-6 space-y-6">
        <div className="flex justify-end gap-2 pb-2 border-b border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={Printer}
            disabled={!content.lineItems}
            onClick={() => window.print()}>
            Cetak / Print
          </Button>
        </div>

        <ProformaDocument order={order} content={content} />
      </div>

      {/* Salinan untuk dicetak: hanya lembar proforma, tanpa modal & tombol */}
      <PrintPortal>
        <ProformaDocument order={order} content={content} />
      </PrintPortal>
    </Modal>
  );
};
