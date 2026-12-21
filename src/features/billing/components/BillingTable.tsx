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
} from "lucide-react";
import {
  ActionTD,
  ActionTH,
  ActionMenu,
  Button,
  Badge,
  ServiceBadge,
  TableCard,
  Table,
  THead,
  TBody,
  TR,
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

type BillingAction = "invoice" | "received" | "pay" | "print" | "documents";

/** Satu tombol utama sesuai tahap penagihan; aksi lain ada di menu "⋯" */
const getPrimaryAction = (order: OrderItem): BillingAction => {
  if (isInRevision(order)) {
    return "documents";
  }
  if (!order.invoiceNo) {
    return "invoice";
  }
  if (order.status === "Lunas") {
    return "print";
  }
  return order.status === "Diterima" ? "pay" : "received";
};

/** Klik di tombol, link, atau menu dalam baris tidak ikut membuka riwayat */
const isInteractive = (target: EventTarget) =>
  target instanceof Element &&
  Boolean(target.closest("a, button, [role=menu]"));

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
            <SortableTH sortKey="completed" controls={table}>
              Order ID &amp; Selesai
            </SortableTH>
            <SortableTH sortKey="customer" controls={table}>
              Customer
            </SortableTH>
            <SortableTH sortKey="armada" controls={table}>
              Kapal &amp; Tongkang
            </SortableTH>
            <SortableTH sortKey="tonnage" controls={table}>
              Final DSR (MT)
            </SortableTH>
            <SortableTH sortKey="invoiceNo" controls={table}>
              No. Invoice &amp; Berkas
            </SortableTH>
            <SortableTH sortKey="total" controls={table}>
              Total Tagihan
            </SortableTH>
            <SortableTH sortKey="status" controls={table}>
              Status &amp; Riwayat Invoice
            </SortableTH>
            <ActionTH>Aksi Tagihan</ActionTH>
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
              const primaryAction = getPrimaryAction(order);
              const isSent =
                order.status === "Terkirim" ||
                order.status === "Menunggu Pembayaran";

              return (
                <TR
                  key={order.id}
                  tabIndex={0}
                  aria-label={`Lihat riwayat order ${order.id}`}
                  title="Klik untuk melihat riwayat order"
                  onClick={(e) => {
                    if (!isInteractive(e.target)) {
                      onViewHistory(order);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.target === e.currentTarget &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      onViewHistory(order);
                    }
                  }}
                  className="cursor-pointer hover:bg-red-50/50 hover:shadow-[inset_3px_0_0_0_#dc2626] focus-visible:outline-none focus-visible:bg-red-50/50 focus-visible:shadow-[inset_3px_0_0_0_#dc2626]">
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
                        Est: {order.estimatedTonnage?.toLocaleString("id-ID")}{" "}
                        MT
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
                            {inv.combined &&
                              inv.orderNos &&
                              inv.orderNos.length > 1 && (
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

                  <ActionTD className="group-hover/row:bg-[color-mix(in_srgb,var(--color-red-50)_50%,white)]">
                    <div className="flex items-center justify-center gap-1">
                      {primaryAction === "invoice" && (
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={Upload}
                          onClick={() => onSelectForInvoice(order)}
                          title="Buat & Upload Dokumen Invoice">
                          Upload Invoice
                        </Button>
                      )}
                      {primaryAction === "received" && (
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={Check}
                          onClick={() => onMarkAsReceived(order.id)}
                          title="Tandai Invoice Diterima Customer">
                          Diterima
                        </Button>
                      )}
                      {primaryAction === "pay" && (
                        <Button
                          size="sm"
                          variant="success"
                          leftIcon={CheckCircle2}
                          onClick={() => onSelectForPay(order)}
                          title="Tandai Sudah Dibayar (Lunas)">
                          Lunas
                        </Button>
                      )}
                      {primaryAction === "print" && (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={Printer}
                          onClick={() => onSelectForPrint(order)}
                          title="Cetak Faktur Tagihan">
                          Cetak
                        </Button>
                      )}
                      {primaryAction === "documents" && (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={FolderOpen}
                          onClick={() => onViewDocuments(order)}
                          title="Lihat dokumen yang diunggah Operasional">
                          Dokumen
                        </Button>
                      )}

                      <ActionMenu
                        label={`Aksi lain untuk ${order.id}`}
                        items={[
                          {
                            key: "invoice",
                            label: "Kelola / + Invoice",
                            icon: Pencil,
                            hidden: isReturned || !hasInvoice,
                            onSelect: () => onSelectForInvoice(order),
                          },
                          {
                            key: "received",
                            label: "Tandai Diterima",
                            icon: Check,
                            hidden: !isSent || primaryAction === "received",
                            onSelect: () => onMarkAsReceived(order.id),
                          },
                          {
                            key: "pay",
                            label: "Tandai Lunas",
                            icon: CheckCircle2,
                            hidden:
                              !hasInvoice || isPaid || primaryAction === "pay",
                            onSelect: () => onSelectForPay(order),
                          },
                          {
                            key: "documents",
                            label: "Lihat Dokumen",
                            icon: FolderOpen,
                            hidden: primaryAction === "documents",
                            onSelect: () => onViewDocuments(order),
                          },
                          {
                            key: "print",
                            label: "Cetak Faktur",
                            icon: Printer,
                            hidden: !hasInvoice || primaryAction === "print",
                            onSelect: () => onSelectForPrint(order),
                          },
                          {
                            key: "return",
                            label: "Kembalikan untuk Revisi",
                            icon: Undo2,
                            danger: true,
                            separated: true,
                            hidden:
                              order.status !== "Siap Ditagihkan" || hasInvoice,
                            onSelect: () => onReturnOrder(order),
                          },
                        ]}
                      />
                    </div>
                  </ActionTD>
                </TR>
              );
            })
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
