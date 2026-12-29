import { useState } from "react";
import { Button } from "@/components/ui";
import { Input } from "@/components/forms";

/** Form pembatalan satu invoice (alasan wajib diisi, divalidasi server) */
export const InvoiceCancelPanel = ({
  isBusy,
  combinedNote,
  onSubmit,
  onClose,
}: {
  isBusy: boolean;
  /** Peringatan invoice gabungan: pembatalan berlaku untuk semua order */
  combinedNote: string | null;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
}) => {
  const [reason, setReason] = useState("");

  return (
    <div className="p-2.5 bg-red-50/70 border border-red-200 rounded-lg space-y-2">
      {combinedNote && (
        <p className="text-[11px] font-medium text-red-700">
          {combinedNote} Semua order kembali ke Siap Ditagihkan.
        </p>
      )}
      <p className="text-[11px] text-red-700">
        Bila data ordernya yang salah, setelah invoice dibatalkan pilih{" "}
        <strong>Kembalikan untuk Revisi</strong> di menu ⋯ tabel Job Finance.
      </p>
      <Input
        label="Alasan Pembatalan Invoice"
        placeholder="Contoh: Salah nominal / revisi pihak tertagih"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="flex justify-end gap-1.5">
        <Button type="button" size="sm" variant="outline" onClick={onClose}>
          Tutup
        </Button>
        <Button
          type="button"
          size="sm"
          variant="danger"
          isLoading={isBusy}
          onClick={() => void onSubmit(reason).then(onClose)}>
          Konfirmasi Batalkan
        </Button>
      </div>
    </div>
  );
};
