import { Info, Layers, Lock } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";
import { formatDateIndo } from "@/utils/date";
import type { CombinedInvoiceState } from "@/features/billing/hooks/useCombinedInvoice";

const formatNumber = (value: number) => value.toLocaleString("id-ID");

/** Pilihan "Invoice per order" / "Invoice gabungan (kapal sama)"; hanya tampil bila server bilang eligible */
export const CombinedInvoiceModeSwitch = ({
  combined,
  orderNo,
}: {
  combined: CombinedInvoiceState;
  orderNo: string;
}) => {
  const options = [
    {
      mode: "single" as const,
      label: "Invoice per order",
      sub: `Hanya ${orderNo}`,
    },
    {
      mode: "combined" as const,
      label: "Invoice gabungan (kapal sama)",
      sub: `${combined.otherCount} order lain bisa digabung`,
    },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Jenis invoice"
      className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
      {options.map((opt) => {
        const active = combined.mode === opt.mode;
        return (
          <button
            key={opt.mode}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => combined.setMode(opt.mode)}
            className={cn(
              "text-left px-3 py-2 rounded-lg transition-colors cursor-pointer",
              active
                ? "bg-white shadow-sm"
                : "hover:bg-white/60 text-slate-500",
            )}>
            <span
              className={cn(
                "block text-xs",
                active ? "font-bold text-slate-900" : "font-semibold",
              )}>
              {opt.label}
            </span>
            <span
              className={cn(
                "block text-[10.5px]",
                active ? "text-slate-500" : "text-slate-400",
              )}>
              {opt.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
};

/** Daftar order RKBM yang bisa dicentang untuk invoice gabungan */
export const CombinedOrderPicker = ({
  combined,
  customer,
}: {
  combined: CombinedInvoiceState;
  customer: string;
}) => {
  const self = combined.selfRow;
  const criteria = [
    self?.rkbmType ? `RKBM ${self.rkbmType}` : "RKBM",
    customer,
    self?.vessel || "-",
    self?.startDate ? `Tgl. Pekerjaan ${formatDateIndo(self.startDate)}` : null,
    "Siap Ditagihkan",
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-blue-50">
        <Layers className="w-4 h-4 text-blue-700 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-900">
            Pilih order yang digabung dalam satu invoice
          </p>
          <p className="text-[10.5px] font-medium text-blue-700 truncate">
            Hanya {criteria}
          </p>
        </div>
        <span className="shrink-0 px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10.5px] font-bold text-blue-700">
          {combined.selectedRows.length} dipilih
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[11.5px]">
          <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
            <tr>
              <th className="w-8 px-3.5 py-2" aria-label="Pilih" />
              <th className="px-2 py-2 text-left">No. Job</th>
              <th className="px-2 py-2 text-left">Armada (TB / BG)</th>
              <th className="px-2 py-2 text-right">Tonase</th>
              <th className="px-2 py-2 text-right">Jasa (Rp)</th>
              <th className="px-3.5 py-2 text-right">PNBP (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {combined.rows.map((row) => {
              const isSelf = combined.isSelf(row);
              const selectable = combined.isSelectable(row);
              const selected = combined.isSelected(row);
              const fleet = row.description
                .replace(/^Jasa Pengurusan RKBM\s*(Muat|Bongkar|Muat & Bongkar)?\s*/i, "")
                .replace(/\s*\([^)]*\)\s*$/, "");
              return (
                <tr
                  key={row.orderNo}
                  className={cn(
                    "border-t border-slate-100",
                    !row.priced && "text-slate-400",
                    selectable && "cursor-pointer hover:bg-slate-50",
                  )}
                  onClick={() => selectable && combined.toggle(row.orderNo)}>
                  <td className="px-3.5 py-2">
                    {isSelf ? (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-400"
                        aria-label="Order ini selalu ikut"
                      />
                    ) : (
                      <input
                        type="checkbox"
                        aria-label={`Gabungkan ${row.orderNo}`}
                        checked={selected}
                        disabled={!selectable}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => combined.toggle(row.orderNo)}
                        className="w-4 h-4 rounded border-slate-300 accent-red-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    )}
                  </td>
                  <td className="px-2 py-2 font-mono font-bold whitespace-nowrap">
                    <span className={row.priced ? "text-slate-800" : ""}>
                      {row.orderNo}
                    </span>
                    {isSelf && (
                      <span className="block w-fit mt-0.5 px-1.5 rounded bg-slate-100 font-sans text-[9.5px] font-bold text-slate-600">
                        Order ini
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 font-medium">{fleet || "-"}</td>
                  <td className="px-2 py-2 text-right font-mono whitespace-nowrap">
                    {formatNumber(row.tonnage)} MT
                  </td>
                  <td className="px-2 py-2 text-right font-mono whitespace-nowrap">
                    {row.priced ? formatNumber(row.jasaAmount) : "—"}
                  </td>
                  <td className="px-3.5 py-2 text-right font-mono whitespace-nowrap">
                    {!row.priced ? (
                      <span className="font-sans font-semibold text-amber-700">
                        Tarif belum ada
                      </span>
                    ) : row.pnbpBilledIn && row.pnbpAmount > 0 ? (
                      <span
                        className="font-sans font-semibold text-amber-700"
                        title={`PNBP sudah ditagih di ${row.pnbpBilledIn}`}>
                        Sudah ditagih
                      </span>
                    ) : (
                      formatNumber(row.pnbpAmount)
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-1.5 px-3.5 py-2 bg-slate-50 border-t border-slate-100 text-[10.5px] text-slate-500">
        <Info className="w-3.5 h-3.5 mt-px shrink-0 text-slate-400" />
        <span>
          Order dengan jenis RKBM, Mother Vessel, customer, atau Tanggal
          Pekerjaan berbeda tidak ditampilkan. Order tanpa tarif kontrak tampil abu-abu dan tidak bisa
          dipilih.
        </span>
      </div>
    </div>
  );
};

/** Rincian tagihan gabungan: satu baris per order, subtotal, PPN dari total, PNBP, grand total */
export const CombinedInvoiceBreakdown = ({
  combined,
}: {
  combined: CombinedInvoiceState;
}) => (
  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-[11.5px]">
    <p className="text-xs font-bold text-slate-800">Rincian Tagihan Gabungan</p>
    {combined.selectedRows.map((row) => (
      <div key={row.orderNo} className="flex justify-between gap-3 text-[11px]">
        <span className="text-slate-600">
          {row.description} · {formatNumber(row.tonnage)} MT
        </span>
        <span className="font-mono font-semibold text-slate-800 whitespace-nowrap">
          {formatRupiah(row.jasaAmount)}
        </span>
      </div>
    ))}
    <div className="pt-1.5 mt-1.5 border-t border-slate-200 space-y-1.5">
      <div className="flex justify-between">
        <span className="font-semibold text-slate-800">
          Subtotal Jasa ({combined.selectedRows.length} order)
        </span>
        <span className="font-mono font-semibold text-slate-800">
          {formatRupiah(combined.subtotalJasa)}
        </span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>PPN 11% (dari total, dibagi per order oleh server)</span>
        <span className="font-mono font-semibold text-slate-800">
          {formatRupiah(combined.ppn)}
        </span>
      </div>
      {combined.hasPnbp && (
        <div className="flex justify-between text-slate-600">
          <span>
            Reimbursement PNBP
            {!combined.includePnbp && " (tidak disertakan)"}
          </span>
          <span className="font-mono font-semibold text-slate-800">
            {formatRupiah(combined.totalPnbp)}
          </span>
        </div>
      )}
    </div>
    <div className="pt-1.5 mt-1.5 border-t border-slate-200 flex justify-between items-baseline">
      <span className="text-sm font-bold text-slate-900">Grand Total Invoice</span>
      <span className="font-mono text-sm font-extrabold text-red-600">
        {formatRupiah(combined.grandTotal)}
      </span>
    </div>
  </div>
);
