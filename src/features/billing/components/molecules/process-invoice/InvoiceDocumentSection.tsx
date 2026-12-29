import { Clock } from "lucide-react";
import { Checkbox, DateInput, FileUpload, Input } from "@/components/forms";
import type { OrderItem } from "@/types";
import type { ProcessInvoiceState } from "@/features/billing/hooks/useProcessInvoiceModal";

/** Opsi langsung mencatat Lunas saat upload, beserta tanggal & catatan bayar */
const MarkAsPaidOption = ({ invoice }: { invoice: ProcessInvoiceState }) => {
  const { register, errors, markAsPaidNow } = invoice;

  return (
    <div className="pt-2 border-t border-amber-200/80 space-y-2.5">
      <Checkbox
        card
        colorScheme="emerald"
        {...register("markAsPaidNow")}
        label={
          <span className="text-xs font-bold text-emerald-950">
            Otomatis Catat Dibayar &amp; Lunas Saat Upload
          </span>
        }
        description="Centang jika pembayaran sudah diterima agar tanggal bayar & status Lunas langsung tercatat di tabel."
      />

      {markAsPaidNow && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
          <div id="invoice-field-paymentDate">
            <DateInput
              required
              label="Tanggal Dibayar / Lunas"
              error={errors.paymentDate?.message}
              {...register("paymentDate")}
            />
          </div>
          <Input
            label="Catatan Pembayaran / Rekening"
            placeholder="Contoh: Transfer Bank Mandiri"
            {...register("paymentNotes")}
          />
        </div>
      )}
    </div>
  );
};

const hasInvoiceHistory = (order: OrderItem) =>
  Boolean(
    order.sentDate || order.receivedDate || order.paymentDate || order.paymentNotes,
  );

/** Riwayat invoice order: tanggal terbit, diterima, lunas, dan catatan */
const InvoiceHistoryNote = ({ order }: { order: OrderItem }) => {
  const uploadedAt = order.sentDate || order.invoiceDate;

  return (
    <div className="pt-2 border-t border-amber-200/80 space-y-1 text-[11px] text-slate-700">
      <span className="font-bold text-slate-800 flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-slate-500" />
        Catatan Riwayat Invoice:
      </span>
      <div className="pl-5 space-y-0.5 font-mono text-[10.5px]">
        {uploadedAt && <div>• Terbit / Upload: {uploadedAt}</div>}
        {order.receivedDate && (
          <div>• Diterima Customer: {order.receivedDate}</div>
        )}
        {order.paymentDate && (
          <div className="text-emerald-700 font-bold">
            • Dibayar / Lunas: {order.paymentDate}
          </div>
        )}
        {order.paymentNotes && (
          <div className="text-slate-600 font-sans italic">
            Catatan: {order.paymentNotes}
          </div>
        )}
      </div>
    </div>
  );
};

/** Upload dokumen invoice resmi (wajib bila belum ada), opsi Lunas, dan riwayat */
export const InvoiceDocumentSection = ({
  invoice,
}: {
  invoice: ProcessInvoiceState;
}) => {
  const { order, combined } = invoice;

  return (
    <div
      id="invoice-field-invoiceFile"
      tabIndex={-1}
      className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5 outline-none focus:ring-2 focus:ring-red-400/50">
      <div className="flex items-center justify-between">
        <span className="block text-xs font-bold text-amber-900">
          Upload Dokumen Invoice Resmi (PDF / Gambar){" "}
          {!order.invoiceDocUrl && <span className="text-red-500">*</span>}
        </span>
        <span className="text-[10.5px] text-amber-700 font-medium">
          {combined.isCombined
            ? "Satu dokumen untuk semua order"
            : "Wajib untuk merilis ke status Terkirim"}
        </span>
      </div>

      <FileUpload
        file={invoice.invoiceFile}
        existingFileName={invoice.invoiceDocName}
        existingFileUrl={invoice.invoiceDocUrl}
        previewTitle={`Pratinjau Invoice - ${invoice.invoiceNo}`}
        placeholder="Pilih berkas invoice (PDF atau gambar)..."
        error={invoice.invoiceFileError ?? undefined}
        onFileChange={invoice.handleInvoiceFileChange}
      />

      {order.status !== "Lunas" && <MarkAsPaidOption invoice={invoice} />}
      {hasInvoiceHistory(order) && <InvoiceHistoryNote order={order} />}
    </div>
  );
};
