import { Printer, FileText } from "lucide-react";
import { Modal, Button, PrintPortal, Spinner } from "@/components/ui";
import { useServiceEstimatesQuery } from "@/features/billing/hooks/useBillingQueries";
import { InvoiceSummaryReportDocument } from "@/features/billing/components/molecules/summary-report/InvoiceSummaryReportDocument";
import { computeInvoiceSummaryReport } from "@/features/billing/utils/summary-report-utils";
import type { InvoiceSummaryReportModalProps } from "@/types/finance/financeTypes";

export const InvoiceSummaryReportModal = ({
  orders,
  onClose,
}: InvoiceSummaryReportModalProps) => {
  // Nilai jasa order yang belum di-invoice dihitung server dari tarif kontrak
  const estimatesQuery = useServiceEstimatesQuery();
  const isLoadingEstimates = estimatesQuery.isLoading;
  const report = computeInvoiceSummaryReport(orders, estimatesQuery.data);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Rangkuman Tagihan & Rekapitulasi Invoice"
      maxWidth="5xl">
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
          <p className="text-xs text-slate-500">
            Pratinjau laporan keuangan sebelum dicetak atau diekspor ke PDF.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Printer}
              disabled={isLoadingEstimates}
              onClick={() => window.print()}>
              Cetak / Simpan PDF
            </Button>
          </div>
        </div>

        {estimatesQuery.isError && (
          <p className="text-xs font-semibold text-amber-700">
            Perkiraan nilai jasa gagal dimuat; order tanpa nilai tersimpan ditandai
            &quot;Tarif belum ada&quot;.
          </p>
        )}
        {isLoadingEstimates ? (
          <div className="py-12 flex flex-col items-center gap-2 text-xs text-slate-500">
            <Spinner />
            Menghitung perkiraan nilai jasaâ€¦
          </div>
        ) : (
          <InvoiceSummaryReportDocument report={report} />
        )}
      </div>

      {/* Salinan untuk dicetak: hanya laporan, tanpa modal & tombol; tabel lebar -> landscape */}
      <PrintPortal orientation="landscape">
        <InvoiceSummaryReportDocument report={report} />
      </PrintPortal>
    </Modal>
  );
};
