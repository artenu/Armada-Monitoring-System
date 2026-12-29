import { AlertCircle } from "lucide-react";

/** Order sudah punya invoice aktif: form terbit disembunyikan */
export const ActiveInvoiceNotice = ({
  invoiceNo,
  status,
}: {
  invoiceNo: string;
  status: string;
}) => (
  <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900">
    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
    <p>
      Order ini sudah punya invoice{" "}
      <span className="font-mono font-bold">{invoiceNo}</span> ({status}). Satu
      order hanya satu invoice aktif. Untuk menerbitkan ulang, batalkan invoice
      tersebut di daftar di atas.
    </p>
  </div>
);
