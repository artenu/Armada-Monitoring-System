import { useState, type SubmitEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { DateInput, Input } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import type { ConfirmPaymentModalProps } from "@/types";

export const ConfirmPaymentModal = ({
  order,
  onClose,
  onConfirm,
}: ConfirmPaymentModalProps) => {
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [paymentNotes, setPaymentNotes] = useState("Transfer Bank Rek Mandiri");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }
    if (!paymentDate) {
      setDateError("Tanggal masuk pembayaran wajib diisi.");
      return;
    }
    setDateError(null);
    setIsSubmitting(true);
    try {
      await onConfirm(paymentDate, paymentNotes);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={CheckCircle2}
      title="Konfirmasi Pelunasan Tagihan"
      description={`Invoice: ${order.invoiceNo} • ${order.customer}`}
      maxWidth="md">
      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4">
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
          <div className="flex justify-between">
            <span>Customer:</span>
            <span className="font-bold">{order.customer}</span>
          </div>
          <div className="flex justify-between">
            <span>Total Tagihan:</span>
            <span className="font-bold font-mono text-sm text-emerald-800">
              {formatRupiah(order.totalInvoice)}
            </span>
          </div>
        </div>

        <DateInput
          required
          label="Tanggal Masuk Pembayaran"
          value={paymentDate}
          error={dateError || undefined}
          onChange={(e) => {
            setPaymentDate(e.target.value);
            if (dateError) {setDateError(null);}
          }}
        />

        <Input
          label="Catatan Rekening / Bukti Transfer"
          placeholder="Contoh: Transfer Mandiri An. PT Borneo"
          value={paymentNotes}
          onChange={(e) => setPaymentNotes(e.target.value)}
        />

        <div className="pt-2 flex items-center justify-end gap-2">
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            variant="success"
            type="submit"
            leftIcon={CheckCircle2}
            isLoading={isSubmitting}>
            Konfirmasi Lunas
          </Button>
        </div>
      </form>
    </Modal>
  );
};
