import type { ReactNode } from "react";
import { Checkbox } from "@/components/forms";
import { cn } from "@/utils/cn";
import type { ProcessInvoiceState } from "@/features/billing/hooks/useProcessInvoiceModal";

const PnbpCheckbox = ({
  label,
  checked,
  disabled,
  onChange,
  warning,
  className,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
  /** Alasan PNBP tidak bisa disertakan */
  warning?: ReactNode;
  className?: string;
}) => (
  <div className={cn("flex flex-col justify-center gap-0.5 pt-1", className)}>
    <Checkbox
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      label={<span className="text-xs font-semibold text-slate-700">{label}</span>}
    />
    {warning && (
      <p className="text-[11px] text-amber-700 font-medium pl-6">{warning}</p>
    )}
  </div>
);

/**
 * Pilihan menyertakan Reimbursement PNBP. Mode gabungan: dijumlah dari order terpilih.
 * Mode per order: tampil hanya bila PNBP berlaku, tidak gratis, dan ada nominal/riwayat tagihannya.
 */
export const InvoicePnbpOption = ({ invoice }: { invoice: ProcessInvoiceState }) => {
  const { combined, pnbpQuote, includePnbp, setIncludePnbp, existingPnbpInvoiceNo } =
    invoice;

  if (combined.isCombined) {
    if (!combined.hasPnbp) {
      return null;
    }
    const billed = combined.pnbpBilledRows
      .map((r) => `${r.orderNo} (${r.pnbpBilledIn})`)
      .join(", ");
    return (
      <PnbpCheckbox
        className="sm:col-span-2"
        label="Sertakan Reimbursement PNBP (dijumlahkan dari semua order terpilih)"
        checked={combined.includePnbp}
        disabled={combined.hasBilledPnbp}
        onChange={combined.setIncludePnbp}
        warning={
          combined.hasBilledPnbp &&
          `PNBP ${billed} sudah ditagihkan, jadi PNBP tidak disertakan.`
        }
      />
    );
  }

  const showOption =
    pnbpQuote.applicable &&
    !pnbpQuote.free &&
    (pnbpQuote.total > 0 || Boolean(existingPnbpInvoiceNo));
  if (!showOption) {
    return null;
  }
  return (
    <PnbpCheckbox
      label="Sertakan Reimbursement PNBP"
      checked={includePnbp}
      disabled={Boolean(existingPnbpInvoiceNo)}
      onChange={setIncludePnbp}
      warning={
        existingPnbpInvoiceNo &&
        `PNBP sudah ditagihkan di invoice ${existingPnbpInvoiceNo}`
      }
    />
  );
};
