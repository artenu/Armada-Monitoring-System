import { Undo2 } from "lucide-react";
import { isInRevision } from "@/data/order-status";
import { formatDateTime } from "@/features/dashboard/utils/date-format";
import type { OrderItem } from "@/types";

/** Banner alasan order dikembalikan Finance. Tidak tampil bila order tidak sedang direvisi */
export const RevisionNotice = ({ order }: { order: OrderItem }) => {
  if (!isInRevision(order)) {
    return null;
  }
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-900">
      <Undo2 className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
      <div className="min-w-0">
        <p className="font-bold">
          Dikembalikan ke {order.revisionTarget} untuk revisi
        </p>
        <p className="mt-0.5 break-words">{order.revisionReason}</p>
        {order.revisionOpsReason && (
          <p className="mt-1.5 break-words border-t border-red-200 pt-1.5">
            <span className="font-semibold">
              Setelah Sales selesai, dilanjutkan Operasional:
            </span>{" "}
            {order.revisionOpsReason}
          </p>
        )}
        <p className="mt-1 text-[11px] text-red-700">
          {[
            order.revisionRequestedBy && `oleh ${order.revisionRequestedBy}`,
            order.revisionRequestedAt &&
              formatDateTime(order.revisionRequestedAt),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </div>
  );
};

/** Versi ringkas untuk kolom status tabel */
export const RevisionNote = ({ order }: { order: OrderItem }) =>
  isInRevision(order) ? (
    <p
      className="mt-1 max-w-48 text-[11px] leading-snug text-red-700"
      title={order.revisionReason ?? undefined}>
      <span className="font-semibold">
        Diperbaiki oleh {order.revisionTarget}
        {order.revisionOpsReason && ", lalu Operasional"}
      </span>
      <span className="block truncate text-slate-500">
        {order.revisionReason}
      </span>
    </p>
  ) : null;
