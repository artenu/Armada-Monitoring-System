import {
  Receipt,
  CheckCircle2,
  Printer,
  Calendar,
  Ship,
  Boxes,
  Pencil,
  Check,
  Upload,
  Clock,
  FolderOpen,
  Undo2,
  History,
} from "lucide-react";
import {
  Button,
  Badge,
  ServiceBadge,
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EmptyState,
  SortableTH,
  TablePagination,
  RowNumberTH,
  RowNumberTD,
} from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import { UploadedInvoiceLink } from "@/features/billing/components/atoms/UploadedInvoiceLink";
import { BillingStatusBadge } from "@/features/billing/components/atoms/BillingStatusBadge";
import { RevisionNote } from "@/components/shared/RevisionNotice";
import { isInRevision } from "@/data/order-status";
import type { BillingTableProps, OrderItem } from "@/types";
import {
  dateSortValue,
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";

const BILLING_SORTERS = {
  completed: (o) => dateSortValue(o.vesselCompleteDate || o.startDate),
  customer: (o) => o.customer,
  armada: (o) => o.tugBoat || o.bargeNomination || o.vessel,
  tonnage: (o) => o.finalDsr ?? o.estimatedTonnage,
  invoiceNo: (o) => o.invoiceNo,
  total: (o) => o.totalInvoice,
  status: (o) => o.status,
} satisfies Record<string, (o: OrderItem) => SortValue>;

export const BillingTable = ({
  orders,
  onSelectForInvoice,
  onSelectForPrint,
  onSelectForPay,
  onViewDocuments,
  onViewHistory,
  onReturnOrder,
  onMarkAsReceived,
}: BillingTableProps) => {
  const table = useTableControls(orders, { sorters: BILLING_SORTERS });
  return (
    <TableCard
      footer={<TablePagination controls={table} itemLabel="tagihan" />}>
      <Table>
        <THead>
          <tr>
            <RowNumberTH />
            <SortableTH sortKey="completed" controls={table}>Order ID &amp; Selesai</SortableTH>
            <SortableTH sortKey="customer" controls={table}>Customer</SortableTH>
            <SortableTH sortKey="armada" controls={table}>Kapal &amp; Tongkang</SortableTH>
            <SortableTH sortKey="tonnage" controls={table}>Final DSR (MT)</SortableTH>
            <SortableTH sortKey="invoiceNo" controls={table}>No. Invoice &amp; Berkas</SortableTH>
            <SortableTH sortKey="total" controls={table}>Total Tagihan</SortableTH>
            <SortableTH sortKey="status" controls={table}>Status &amp; Riwayat Invoice</SortableTH>
            <TH className="text-center">Aksi Tagihan</TH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada data tagihan yang sesuai filter."
              icon={Receipt}
              colSpan={9}
            />
          ) : (
            table.pageRows.map((order, index) => {
              const hasInvoice = Boolean(order.invoiceNo);
              const isReturned = isInRevision(order);
              const isPaid = order.status === "Lunas";
              const isSent =
                order.status === "Terkirim" ||
                order.status === "Menunggu Pembayaran";

              return (
                <TR key={order.id}>
                  <RowNumberTD value={table.startIndex + index + 1} />
                  <TD>
                    <span className="font-mono font-bold text-slate-900 block">
                      {order.id}
                    </span>
                    <span className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {order.vesselCompleteDate
                          ? `Selesai: ${order.vesselCompleteDate}`
                          : `Mulai: ${order.startDate}`}
                      </span>
                    </span>
                  </TD>

                  <TD>
                    <div className="mb-1">
                      <ServiceBadge service={order.service} dot short />
                    </div>
                    <div className="font-semibold text-slate-800">
                      {order.customer}
                    </div>
                    {order.customerPic && (
                      <div className="text-[10.5px] text-slate-400 font-mono">
                        PIC: {order.customerPic}
                      </div>
                    )}
                  </TD>

                  <TD>
                    <div className="font-medium text-slate-800 flex items-center gap-1">
                      <Ship className="w-3.5 h-3.5 text-slate-400" />
                      <span>{order.vessel || "-"}</span>
                    </div>
                    <div className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Boxes className="w-3 h-3" />
                      <span className="truncate max-w-[180px]">
                        {order.bargeNomination || "-"}
                      </span>
                    </div>
                  </TD>

                  <TD className="font-mono">
                    {order.finalDsr ? (
                      <span className="font-bold text-slate-800">
                        {order.finalDsr.toLocaleString("id-ID")} MT
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">
                        Est: {order.estimatedTonnage?.toLocaleString("id-ID")} MT
                      </span>
                    )}
                  </TD>

                  <TD className="font-mono">
                    {order.invoices && order.invoices.length > 0 ? (
                      <div className="space-y-1">
                        {[...order.invoices].reverse().map((inv) => (
                          <div key={inv.id} className="space-y-0.5">
                            <div className="flex items-center gap-1 flex-wrap">
                              <Badge
                                variant={
                                  inv.status === "Batal"
                                    ? "danger"
                                    : inv.status === "Lunas"
                                      ? "success"
                                      : inv.status === "Diterima"
                                        ? "purple"
                                        : "info"
                                }>
                                <span
                                  className={
                                    inv.status === "Batal" ? "line-through" : ""
                                  }>
                                  {inv.invoiceNo}
                                </span>
                              </Badge>
                              {order.invoices && order.invoices.length > 1 && (
                                <span className="text-[10px] text-slate-500 font-sans">
                                  ({inv.billTo})
                                </span>
                              )}
                            </div>
                            {inv.combined && inv.orderNos && inv.orderNos.length > 1 && (
                              <span
                                className="inline-block px-1.5 py-px rounded-full bg-blue-50 border border-blue-200 text-[9.5px] font-bold text-blue-700 font-sans"
                                title={`Invoice gabungan: ${inv.orderNos.join(", ")}${
                                  inv.grandTotal
                                    ? ` • total invoice ${formatRupiah(inv.grandTotal)}`
                                    : ""
                                }`}>
                                Gabungan · {inv.orderNos.length} order
                              </span>
                            )}
                          </div>
                        ))}
                        {order.dueDate && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            JT: {order.dueDate}
                          </span>
                        )}
                        <UploadedInvoiceLink
                          url={order.invoiceDocUrl}
                          name={order.invoiceDocName}
                        />
                      </div>
                    ) : hasInvoice ? (
                      <div className="space-y-0.5">
                        <Badge variant="info">{order.invoiceNo}</Badge>
                        {order.dueDate && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            JT: {order.dueDate}
                          </span>
                        )}
                        <UploadedInvoiceLink
                          url={order.invoiceDocUrl}
                          name={order.invoiceDocName}
                        />
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">
                        Belum Terbit
                      </span>
                    )}
                  </TD>

                  <TD className="font-mono">
                    {order.totalInvoice ? (
                      <div>
                        <span className="font-bold text-slate-900 block">
                          {formatRupiah(order.totalInvoice)}
                        </span>
                        {order.invoices?.some(
                          (inv) => inv.combined && inv.status !== "Batal",
                        ) && (
                          <span className="text-[10px] text-blue-700 font-sans block">
                            Bagian order ini
                          </span>
                        )}
                        {Boolean(order.totalPnbpReimbursement) && (
                          <span className="text-[10px] text-emerald-600 block">
                            Inc. PNBP{" "}
                            {formatRupiah(order.totalPnbpReimbursement)}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">-</span>
                    )}
                  </TD>

                  <TD>
                    <div className="space-y-1">
                      <BillingStatusBadge
                        status={order.status}
                        hasInvoice={hasInvoice}
                      />
                      <RevisionNote order={order} />
                      {hasInvoice && (
                        <div className="text-[10px] text-slate-500 space-y-0.5 leading-tight pt-0.5">
                          {(order.sentDate || order.invoiceDate) && (
                            <div className="flex items-center gap-1 font-mono">
                              <Clock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                              <span>
                                Upload: {order.sentDate || order.invoiceDate}
                              </span>
                            </div>
                          )}
                          {order.receivedDate && (
                            <div className="font-mono text-purple-700">
                              • Diterima: {order.receivedDate}
                            </div>
                          )}
                          {order.paymentDate && (
                            <div className="font-mono font-bold text-emerald-700">
                              • Dibayar/Lunas: {order.paymentDate}
                            </div>
                          )}
                          {order.paymentNotes && (
                            <div
                              className="text-slate-500 italic truncate max-w-[190px]"
                              title={order.paymentNotes}>
                              {order.paymentNotes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </TD>

                  <TD className="text-center">
                    <div className="mx-auto flex w-60 flex-wrap items-center justify-center gap-1.5">
                      {!isReturned && (
                        <Button
                          size="sm"
                          variant={hasInvoice ? "secondary" : "primary"}
                          leftIcon={hasInvoice ? Pencil : Upload}
                          onClick={() => onSelectForInvoice(order)}
                          title={
                            hasInvoice
                              ? "Kelola Invoice & Terbitkan Multi-Pihak"
                              : "Buat & Upload Dokumen Invoice"
                          }>
                          {hasInvoice ? "Kelola / + Invoice" : "Upload Invoice"}
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        leftIcon={FolderOpen}
                        onClick={() => onViewDocuments(order)}
                        title="Lihat dokumen yang diunggah Operasional">
                        Dokumen
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        leftIcon={History}
                        onClick={() => onViewHistory(order)}
                        title="Lihat siapa melakukan apa dan kapan, termasuk pengembalian order">
                        Riwayat
                      </Button>

                      {order.status === "Siap Ditagihkan" && !hasInvoice && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          leftIcon={Undo2}
                          onClick={() => onReturnOrder(order)}
                          title="Data salah? Kembalikan ke Operasional atau Sales untuk diperbaiki">
                          Kembalikan
                        </Button>
                      )}

                      {isSent && (
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={Check}
                          onClick={() => onMarkAsReceived(order.id)}
                          title="Tandai Invoice Diterima Customer">
                          Diterima
                        </Button>
                      )}

                      {hasInvoice && !isPaid && (
                        <Button
                          size="sm"
                          variant="success"
                          leftIcon={CheckCircle2}
                          onClick={() => onSelectForPay(order)}
                          title="Tandai Sudah Dibayar (Lunas)">
                          Lunas
                        </Button>
                      )}

                      {hasInvoice && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leftIcon={Printer}
                          onClick={() => onSelectForPrint(order)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 border-transparent"
                          title="Cetak Faktur Tagihan"
                        />
                      )}
                    </div>
                  </TD>
                </TR>
              );
            })
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
