import { Info, Layers, Lock } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  combinedCriteria,
  fleetLabel,
  formatNumber,
} from "@/features/billing/utils/process-invoice-utils";
import type { CombinedInvoiceState } from "@/features/billing/hooks/useCombinedInvoice";
import type { CombinableOrder } from "@/types/finance/financeTypes";

const COLUMNS = [
  { label: "No. Job", className: "px-2 text-left" },
  { label: "Armada (TB / BG)", className: "px-2 text-left" },
  { label: "Tonase", className: "px-2 text-right" },
  { label: "Jasa (Rp)", className: "px-2 text-right" },
  { label: "PNBP (Rp)", className: "px-3.5 text-right" },
];

/** PNBP order: nominal, atau alasan tidak bisa ditagih */
const PnbpValue = ({ row }: { row: CombinableOrder }) => {
  if (!row.priced) {
    return (
      <span className="font-sans font-semibold text-amber-700">
        Tarif belum ada
      </span>
    );
  }
  if (row.pnbpBilledIn && row.pnbpAmount > 0) {
    return (
      <span
        className="font-sans font-semibold text-amber-700"
        title={`PNBP sudah ditagih di ${row.pnbpBilledIn}`}>
        Sudah ditagih
      </span>
    );
  }
  return <>{formatNumber(row.pnbpAmount)}</>;
};

const CombinedOrderRow = ({
  row,
  combined,
}: {
  row: CombinableOrder;
  combined: CombinedInvoiceState;
}) => {
  const isSelf = combined.isSelf(row);
  const selectable = combined.isSelectable(row);
  const toggle = () => combined.toggle(row.orderNo);

  return (
    <tr
      className={cn(
        "border-t border-slate-100",
        !row.priced && "text-slate-400",
        selectable && "cursor-pointer hover:bg-slate-50",
      )}
      onClick={() => selectable && toggle()}>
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
            checked={combined.isSelected(row)}
            disabled={!selectable}
            onClick={(e) => e.stopPropagation()}
            onChange={toggle}
            className="w-4 h-4 rounded border-slate-300 accent-red-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          />
        )}
      </td>
      <td className="px-2 py-2 font-mono font-bold whitespace-nowrap">
        <span className={row.priced ? "text-slate-800" : ""}>{row.orderNo}</span>
        {isSelf && (
          <span className="block w-fit mt-0.5 px-1.5 rounded bg-slate-100 font-sans text-[9.5px] font-bold text-slate-600">
            Order ini
          </span>
        )}
      </td>
      <td className="px-2 py-2 font-medium">
        {fleetLabel(row.description) || "-"}
      </td>
      <td className="px-2 py-2 text-right font-mono whitespace-nowrap">
        {formatNumber(row.tonnage)} MT
      </td>
      <td className="px-2 py-2 text-right font-mono whitespace-nowrap">
        {row.priced ? formatNumber(row.jasaAmount) : "—"}
      </td>
      <td className="px-3.5 py-2 text-right font-mono whitespace-nowrap">
        <PnbpValue row={row} />
      </td>
    </tr>
  );
};

/** Daftar order RKBM yang bisa dicentang untuk invoice gabungan */
export const CombinedOrderPicker = ({
  combined,
  customer,
}: {
  combined: CombinedInvoiceState;
  customer: string;
}) => (
  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
    <div className="flex items-center gap-2 px-3.5 py-2.5 bg-blue-50">
      <Layers className="w-4 h-4 text-blue-700 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-slate-900">
          Pilih order yang digabung dalam satu invoice
        </p>
        <p className="text-[10.5px] font-medium text-blue-700 truncate">
          Hanya {combinedCriteria(combined.selfRow, customer)}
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
            {COLUMNS.map((col) => (
              <th key={col.label} className={cn("py-2", col.className)}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {combined.rows.map((row) => (
            <CombinedOrderRow key={row.orderNo} row={row} combined={combined} />
          ))}
        </tbody>
      </table>
    </div>

    <div className="flex items-start gap-1.5 px-3.5 py-2 bg-slate-50 border-t border-slate-100 text-[10.5px] text-slate-500">
      <Info className="w-3.5 h-3.5 mt-px shrink-0 text-slate-400" />
      <span>
        Order dengan jenis RKBM, Mother Vessel, customer, atau Tanggal Pekerjaan
        berbeda tidak ditampilkan. Order tanpa tarif kontrak tampil abu-abu dan
        tidak bisa dipilih.
      </span>
    </div>
  </div>
);
