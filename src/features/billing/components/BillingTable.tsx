import {
  Receipt,
  CheckCircle2,
  Printer,
  Calendar,
  Ship,
  Boxes,
  AlertCircle,
  Send,
  Inbox,
  Pencil,
  Check,
  Upload,
  FileText,
  ExternalLink,
  Clock,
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
} from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import { useFileUrl } from "@/lib/file-storage";
import type { BillingTableProps } from "@/types";

const UploadedInvoiceLink = ({
  url,
  name,
}: {
  url?: string;
  name?: string;
}) => {
  const resolved = useFileUrl(url);
  if (!resolved) {
    return null;
  }
  return (
    <a
      href={resolved}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-[10.5px] text-blue-600 hover:text-blue-800 hover:underline mt-1 max-w-[170px]"
      title={name || "Lihat Berkas Invoice"}>
      <FileText className="w-3 h-3 shrink-0" />
      <span className="truncate">{name || "Dokumen Invoice"}</span>
      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
    </a>
  );
};

export const BillingTable = ({
  orders,
  onSelectForInvoice,
  onSelectForPrint,
  onSelectForPay,
  onMarkAsReceived,
}: BillingTableProps) => {
  return (
    <TableCard>
      <Table>
        <THead>
          <tr>
            <TH>Order ID & Selesai</TH>
            <TH>Customer</TH>
            <TH>Kapal & Tongkang</TH>
            <TH>Final DSR (MT)</TH>
            <TH>No. Invoice & Berkas</TH>
            <TH>Total Tagihan</TH>
            <TH>Status & Riwayat Invoice</TH>
            <TH className="text-center">Aksi Tagihan</TH>
          </tr>
        </THead>
        <TBody>
          {orders.length === 0 ? (
            <EmptyState
              message="Tidak ada data tagihan yang sesuai filter."
              icon={Receipt}
              colSpan={8}
            />
          ) : (
            orders.map((order) => {
              const hasInvoice = Boolean(order.invoiceNo);
              const isPaid = order.status === "Lunas";
              const isReceived = order.status === "Diterima";
              const isSent =
                order.status === "Terkirim" ||
                order.status === "Menunggu Pembayaran";

              return (
                <TR key={order.id}>
                  {/* Order & Tgl Selesai */}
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

                  {/* Customer & Layanan */}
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

                  {/* Kapal & Tongkang */}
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

                  {/* Final DSR (MT) */}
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

                  {/* No. Invoice & Berkas */}
                  <TD className="font-mono">
                    {hasInvoice ? (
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

                  {/* Total Tagihan */}
                  <TD className="font-mono">
                    {order.totalInvoice ? (
                      <div>
                        <span className="font-bold text-slate-900 block">
                          {formatRupiah(order.totalInvoice)}
                        </span>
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

                  {/* Status Badge & Riwayat Invoice */}
                  <TD>
                    <div className="space-y-1">
                      {isPaid ? (
                        <Badge variant="success" icon={CheckCircle2}>
                          Lunas
                        </Badge>
                      ) : isReceived ? (
                        <Badge variant="purple" icon={Inbox}>
                          Diterima Customer
                        </Badge>
                      ) : isSent ? (
                        <Badge variant="info" icon={Send}>
                          Terkirim (Accurate)
                        </Badge>
                      ) : (
                        <Badge variant="warning" icon={AlertCircle}>
                          Siap Ditagihkan
                        </Badge>
                      )}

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

                  {/* Aksi Tagihan */}
                  <TD className="text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Tombol Upload / Detail Invoice */}
                      {!isPaid && (
                        <Button
                          size="sm"
                          variant={hasInvoice ? "secondary" : "primary"}
                          leftIcon={hasInvoice ? Pencil : Upload}
                          onClick={() => onSelectForInvoice(order)}
                          title={
                            hasInvoice
                              ? "Lihat Detail & Lunaskan Invoice"
                              : "Upload Dokumen Invoice"
                          }>
                          {hasInvoice ? "Detail / Lunas" : "Upload Invoice"}
                        </Button>
                      )}

                      {/* Tombol Tandai Diterima */}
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

                      {/* Tombol Konfirmasi Lunas */}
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

                      {/* Tombol Cetak Slip Faktur */}
                      {hasInvoice && (
                        <button
                          type="button"
                          onClick={() => onSelectForPrint(order)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Cetak Faktur Tagihan">
                          <Printer className="w-3.5 h-3.5" />
                        </button>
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
