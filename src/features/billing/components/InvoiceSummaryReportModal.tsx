import { Printer, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import {
  BILLING_SUMMARY_COMPANY_HEADER,
  BILLING_SUMMARY_PRINT_CSS,
} from "@/features/billing/constants/billing-constants";
import { SummaryKpiCard } from "@/features/billing/components/atoms/SummaryKpiCard";
import { InvoiceSummaryOrderTable } from "@/features/billing/components/molecules/summary-report/InvoiceSummaryOrderTable";
import { computeInvoiceSummaryReport } from "@/features/billing/utils/billing-utils";
import type { InvoiceSummaryReportModalProps } from "@/types/finance/financeTypes";

export const InvoiceSummaryReportModal = ({
  orders,
  onClose,
}: InvoiceSummaryReportModalProps) => {
  const {
    uninvoicedOrders,
    invoicedOrders,
    paidOrders,
    totalUninvoicedCount,
    totalUninvoicedEstimated,
    totalInvoicedCount,
    totalInvoicedAmount,
    totalPaidAmount,
    todayStr,
  } = computeInvoiceSummaryReport(orders);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileText}
      title="Rangkuman Tagihan & Rekapitulasi Invoice"
      maxWidth="4xl">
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
              onClick={() => window.print()}>
              Cetak / Simpan PDF
            </Button>
          </div>
        </div>

        <div
          id="printable-summary-report"
          className="space-y-6 text-slate-800 bg-white">
          <style>{BILLING_SUMMARY_PRINT_CSS}</style>

          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div>
              <h2 className="text-xl font-black tracking-wider text-slate-900">
                {BILLING_SUMMARY_COMPANY_HEADER.companyUpper}
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                {BILLING_SUMMARY_COMPANY_HEADER.servicesTagline}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {BILLING_SUMMARY_COMPANY_HEADER.locationLabel}
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-extrabold text-slate-900 block">
                {BILLING_SUMMARY_COMPANY_HEADER.reportTitle}
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                Per Tanggal: <strong>{todayStr}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SummaryKpiCard
              title={`Belum Di-Invoice (${totalUninvoicedCount} Order)`}
              amount={totalUninvoicedEstimated}
              subtitle="Status Siap Ditagihkan"
              icon={AlertCircle}
              tone="amber"
            />
            <SummaryKpiCard
              title={`Sudah Terbit Invoice (${totalInvoicedCount} Order)`}
              amount={totalInvoicedAmount}
              subtitle="Terkirim / Diterima / Menunggu"
              icon={FileText}
              tone="blue"
            />
            <SummaryKpiCard
              title={`Sudah Lunas (${paidOrders.length} Order)`}
              amount={totalPaidAmount}
              subtitle="Kas Penerimaan Masuk"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <InvoiceSummaryOrderTable
            sectionIndex={1}
            title="Daftar Pesanan Belum Terbit Invoice (Siap Ditagihkan)"
            dotColorClass="bg-amber-500"
            countLabel={`Total: ${uninvoicedOrders.length} Pesanan`}
            mode="uninvoiced"
            orders={uninvoicedOrders}
          />

          <InvoiceSummaryOrderTable
            sectionIndex={2}
            title="Daftar Pesanan Sudah Diterbitkan Invoice"
            dotColorClass="bg-blue-500"
            countLabel={`Total: ${invoicedOrders.length} Faktur`}
            mode="invoiced"
            orders={invoicedOrders}
          />

          <div className="pt-6 grid grid-cols-2 text-center text-xs">
            <div>
              <p className="text-slate-500">Dibuat Oleh,</p>
              <div className="h-16" />
              <p className="font-bold text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                Staf Keuangan / Billing
              </p>
            </div>
            <div>
              <p className="text-slate-500">Mengetahui,</p>
              <div className="h-16" />
              <p className="font-bold text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                Manajer Keuangan / Direktur
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
