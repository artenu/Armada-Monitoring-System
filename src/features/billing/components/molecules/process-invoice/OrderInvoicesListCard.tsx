import { useState } from "react";
import { Check, CheckCircle2, Ban, Receipt, Loader2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { DateInput, Input } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import type { InvoiceDetail, InvoiceStatus } from "@/types/finance/financeTypes";

interface OrderInvoicesListCardProps {
  invoices: InvoiceDetail[];
  isLoading: boolean;
  actionInvoiceId: string | null;
  onMarkReceived: (invoiceId: string) => Promise<void>;
  onMarkPaid: (
    invoiceId: string,
    paymentDate: string,
    paymentNotes?: string,
  ) => Promise<void>;
  onCancelInvoice: (invoiceId: string, reason: string) => Promise<void>;
}

const getInvoiceStatusVariant = (status: InvoiceStatus) => {
  if (status === "Lunas") {
    return "success";
  }
  if (status === "Diterima") {
    return "purple";
  }
  if (status === "Batal") {
    return "danger";
  }
  return "info";
};

export const OrderInvoicesListCard = ({
  invoices,
  isLoading,
  actionInvoiceId,
  onMarkReceived,
  onMarkPaid,
  onCancelInvoice,
}: OrderInvoicesListCardProps) => {
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payDate, setPayDate] = useState<string>(
    () => new Date().toISOString().split("T")[0],
  );
  const [payNotes, setPayNotes] = useState<string>("");

  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState<string>("");

  if (isLoading) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
        <span>Memuat daftar invoice order ini...</span>
      </div>
    );
  }

  if (invoices.length === 0) {
    return null;
  }

  return (
    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Receipt className="w-3.5 h-3.5 text-slate-600" />
          Daftar Invoice Terbit ({invoices.length})
        </span>
        <span className="text-[10.5px] text-slate-500">
          Nominal dihitung server (PPN dibulatkan ke bawah)
        </span>
      </div>

      <div className="space-y-2">
        {invoices.map((inv) => {
          const isBusy = actionInvoiceId === inv.id;
          const isCancelled = inv.status === "Batal";
          const isPaid = inv.status === "Lunas";
          const combinedOrders =
            inv.combined && inv.orders ? inv.orders.map((o) => o.orderNo) : [];
          const allOrdersNote =
            combinedOrders.length > 1
              ? `Berlaku untuk ${combinedOrders.length} order di invoice gabungan ini: ${combinedOrders.join(", ")}.`
              : null;

          return (
            <div
              key={inv.id}
              className={`p-3 rounded-lg border text-xs space-y-2 ${
                isCancelled
                  ? "bg-slate-100/80 border-slate-200 opacity-75"
                  : "bg-white border-slate-200"
              }`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-mono font-bold text-slate-900 ${
                        isCancelled ? "line-through" : ""
                      }`}>
                      {inv.invoiceNo}
                    </span>
                    <Badge variant={getInvoiceStatusVariant(inv.status)} size="sm">
                      {inv.status}
                    </Badge>
                    {combinedOrders.length > 1 && (
                      <Badge variant="info" size="sm">
                        Gabungan · {combinedOrders.length} order
                      </Badge>
                    )}
                  </div>
                  {combinedOrders.length > 1 && (
                    <div className="text-[10.5px] text-slate-500 font-mono">
                      {combinedOrders.join(", ")}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-600">
                    Bill To: <strong className="text-slate-800">{inv.billTo}</strong>
                    {inv.invoiceDate && (
                      <span className="ml-2 text-slate-400 font-mono">
                        Tgl: {inv.invoiceDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="font-bold text-slate-900">
                    {formatRupiah(inv.grandTotal)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Jasa {formatRupiah(inv.subtotal)} • PPN{" "}
                    {formatRupiah(inv.ppnAmount)}
                    {inv.includePph23 &&
                      ` • PPh23 -${formatRupiah(inv.pph23Amount)}`}
                    {inv.pnbpAmount > 0 &&
                      ` • PNBP ${formatRupiah(inv.pnbpAmount)}`}
                  </div>
                </div>
              </div>

              {isCancelled && inv.cancelReason && (
                <div className="text-[11px] text-red-600 italic">
                  Alasan batal: {inv.cancelReason}
                </div>
              )}

              {!isCancelled && !isPaid && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                  {inv.status === "Terkirim" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      leftIcon={Check}
                      isLoading={isBusy}
                      onClick={() => void onMarkReceived(inv.id)}>
                      Tandai Diterima
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="success"
                    leftIcon={CheckCircle2}
                    disabled={isBusy}
                    onClick={() => {
                      setCancelingId(null);
                      setPayingId(payingId === inv.id ? null : inv.id);
                    }}>
                    Tandai Lunas
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    leftIcon={Ban}
                    disabled={isBusy}
                    className="text-red-600 border-red-200 hover:bg-red-50 ml-auto"
                    onClick={() => {
                      setPayingId(null);
                      setCancelReason("");
                      setCancelingId(cancelingId === inv.id ? null : inv.id);
                    }}>
                    Batalkan
                  </Button>
                </div>
              )}

              {payingId === inv.id && (
                <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-lg space-y-2">
                  {allOrdersNote && (
                    <p className="text-[11px] font-medium text-emerald-800">
                      {allOrdersNote}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <DateInput
                      label="Tanggal Pelunasan"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                    />
                    <Input
                      label="Catatan Pembayaran"
                      placeholder="Contoh: Transfer Mandiri"
                      value={payNotes}
                      onChange={(e) => setPayNotes(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPayingId(null)}>
                      Batal
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="success"
                      isLoading={isBusy}
                      onClick={() => {
                        void onMarkPaid(inv.id, payDate, payNotes).then(() => {
                          setPayingId(null);
                          setPayNotes("");
                        });
                      }}>
                      Simpan Pelunasan
                    </Button>
                  </div>
                </div>
              )}

              {cancelingId === inv.id && (
                <div className="p-2.5 bg-red-50/70 border border-red-200 rounded-lg space-y-2">
                  {allOrdersNote && (
                    <p className="text-[11px] font-medium text-red-700">
                      {allOrdersNote} Semua order kembali ke Siap Ditagihkan.
                    </p>
                  )}
                  <p className="text-[11px] text-red-700">
                    Bila data ordernya yang salah, setelah invoice dibatalkan
                    pilih <strong>Kembalikan untuk Revisi</strong> di menu ⋯ tabel
                    Job Finance.
                  </p>
                  <Input
                    label="Alasan Pembatalan Invoice"
                    placeholder="Contoh: Salah nominal / revisi pihak tertagih"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                  />
                  <div className="flex justify-end gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setCancelingId(null)}>
                      Tutup
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      isLoading={isBusy}
                      onClick={() => {
                        void onCancelInvoice(inv.id, cancelReason).then(() => {
                          setCancelingId(null);
                          setCancelReason("");
                        });
                      }}>
                      Konfirmasi Batalkan
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
