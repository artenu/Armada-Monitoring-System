import { FileText } from "lucide-react";
import {
  Badge,
  EmptyState,
  Table,
  TableCard,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import { SUMMARY_REPORT_STATUS_VARIANTS } from "@/features/billing/constants/billing-constants";
import type { InvoiceSummaryTableProps } from "@/types/finance/financeTypes";

export const InvoiceSummaryOrderTable = ({
  sectionIndex,
  title,
  dotColorClass,
  countLabel,
  mode,
  orders,
  estimates = {},
}: InvoiceSummaryTableProps) => {
  const isUninvoiced = mode === "uninvoiced";

  return (
    <div className={`space-y-2 ${sectionIndex === 2 ? "pt-2" : ""}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full inline-block ${dotColorClass}`}
          />
          {sectionIndex}. {title}
        </h3>
        <span className="text-xs font-semibold text-slate-600">
          {countLabel}
        </span>
      </div>

      <TableCard>
        <Table>
          <THead>
            <tr>
              <TH className="w-8">No</TH>
              {isUninvoiced ? (
                <>
                  <TH>ID Order</TH>
                  <TH>Customer</TH>
                  <TH>Layanan</TH>
                  <TH>Kapal / Tongkang</TH>
                  <TH className="text-right">Est. Nilai Jasa</TH>
                </>
              ) : (
                <>
                  <TH>No. Invoice</TH>
                  <TH>Tgl Faktur</TH>
                  <TH>Jatuh Tempo</TH>
                  <TH>Customer</TH>
                  <TH className="text-right">Grand Total</TH>
                </>
              )}
              <TH className="text-center">Status</TH>
            </tr>
          </THead>
          <TBody>
            {orders.length === 0 ? (
              <EmptyState
                message={
                  isUninvoiced
                    ? "Tidak ada pesanan yang menunggu penerbitan invoice."
                    : "Belum ada data faktur yang diterbitkan."
                }
                icon={FileText}
                colSpan={7}
              />
            ) : (
              orders.map((ord, idx) => (
                <TR key={ord.id}>
                  <TD>{idx + 1}</TD>
                  {isUninvoiced ? (
                    <>
                      <TD className="font-mono font-medium text-slate-900">
                        {ord.id}
                      </TD>
                      <TD className="font-semibold text-slate-800">
                        {ord.customer}
                      </TD>
                      <TD className="text-slate-600">{ord.service}</TD>
                      <TD className="text-slate-600">
                        {ord.vessel || ord.bargeNomination || "-"}
                      </TD>
                      <TD className="text-right font-mono font-semibold text-slate-900">
                        {typeof estimates[ord.id] !== "number" ? (
                          <span
                            className="font-sans font-medium text-[11px] text-amber-700"
                            title="Tarif kontrak atau kurs USD belum ada di Master Data">
                            Tarif belum ada
                          </span>
                        ) : (
                          formatRupiah(estimates[ord.id] ?? 0)
                        )}
                      </TD>
                    </>
                  ) : (
                    <>
                      <TD className="font-mono font-bold text-slate-900">
                        {ord.invoiceNo || ord.id}
                      </TD>
                      <TD className="text-slate-600">
                        {ord.invoiceDate || ord.startDate || "-"}
                      </TD>
                      <TD className="text-slate-600">{ord.dueDate || "-"}</TD>
                      <TD className="font-semibold text-slate-800">
                        {ord.customer}
                      </TD>
                      <TD className="text-right font-mono font-bold text-emerald-700">
                        {formatRupiah(ord.totalInvoice || ord.subtotalJasa || 0)}
                      </TD>
                    </>
                  )}
                  <TD className="text-center">
                    <Badge
                      variant={
                        SUMMARY_REPORT_STATUS_VARIANTS[ord.status] || "info"
                      }
                      size="sm">
                      {ord.status}
                    </Badge>
                    {!isUninvoiced && ord.paymentDate && (
                      <span className="block text-[9.5px] text-emerald-700 font-mono mt-0.5">
                        Lunas: {ord.paymentDate}
                      </span>
                    )}
                    {!isUninvoiced && ord.paymentNotes && (
                      <span className="block text-[9.5px] text-slate-500 italic">
                        {ord.paymentNotes}
                      </span>
                    )}
                  </TD>
                </TR>
              ))
            )}
          </TBody>
        </Table>
      </TableCard>
    </div>
  );
};
