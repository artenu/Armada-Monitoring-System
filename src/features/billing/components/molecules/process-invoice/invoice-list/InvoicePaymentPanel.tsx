import { useState } from "react";
import { Button } from "@/components/ui";
import { DateInput, Input } from "@/components/forms";

const today = () => new Date().toISOString().split("T")[0];

/** Form pelunasan satu invoice (tanggal + catatan) */
export const InvoicePaymentPanel = ({
  isBusy,
  combinedNote,
  onSubmit,
  onClose,
}: {
  isBusy: boolean;
  /** Peringatan invoice gabungan: pelunasan berlaku untuk semua order */
  combinedNote: string | null;
  onSubmit: (paymentDate: string, paymentNotes: string) => Promise<void>;
  onClose: () => void;
}) => {
  const [paymentDate, setPaymentDate] = useState(today);
  const [paymentNotes, setPaymentNotes] = useState("");

  return (
    <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-lg space-y-2">
      {combinedNote && (
        <p className="text-[11px] font-medium text-emerald-800">{combinedNote}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <DateInput
          label="Tanggal Pelunasan"
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
        />
        <Input
          label="Catatan Pembayaran"
          placeholder="Contoh: Transfer Mandiri"
          value={paymentNotes}
          onChange={(e) => setPaymentNotes(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-1.5">
        <Button type="button" size="sm" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button
          type="button"
          size="sm"
          variant="success"
          isLoading={isBusy}
          onClick={() => void onSubmit(paymentDate, paymentNotes).then(onClose)}>
          Simpan Pelunasan
        </Button>
      </div>
    </div>
  );
};
