import { AlertCircle, History } from "lucide-react";
import {
  Modal,
  Spinner,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { RevisionNotice } from "@/components/shared/RevisionNotice";
import { useOrderTimeline } from "@/features/dashboard/hooks/useOrderTimeline";
import { formatDateTime } from "@/features/dashboard/utils/date-format";
import type { OrderItem } from "@/types";

interface OrderHistoryModalProps {
  order: OrderItem;
  onClose: () => void;
}

/** Tabel riwayat order di Job Finance (terbaru di atas): kapan, apa, siapa, dan alasannya */
export const OrderHistoryModal = ({
  order,
  onClose,
}: OrderHistoryModalProps) => {
  const { entries, isLoading, error } = useOrderTimeline(
    order.id,
    order.updatedAt,
  );
  const rows = [...entries].reverse();
  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={History}
      title="Riwayat Order"
      description={`${order.id} • ${order.customer}`}
      maxWidth="4xl">
      <div className="space-y-4 overflow-y-auto p-5">
        <RevisionNotice order={order} />
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner label="Memuat riwayat…" />
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <Table>
              <THead>
                <tr>
                  <TH>Waktu</TH>
                  <TH>Aktivitas</TH>
                  <TH>Oleh</TH>
                  <TH>Keterangan</TH>
                </tr>
              </THead>
              <TBody>
                {rows.map((entry) => (
                  <TR key={entry.id}>
                    <TD className="whitespace-nowrap align-top text-slate-500">
                      {formatDateTime(entry.at)}
                    </TD>
                    <TD className="whitespace-normal align-top font-semibold text-slate-900">
                      {entry.title}
                    </TD>
                    <TD className="align-top">
                      <span className="block font-medium text-slate-800">
                        {entry.actor ?? "-"}
                      </span>
                      {entry.division && (
                        <span className="block text-[10.5px] text-slate-400">
                          {entry.division}
                        </span>
                      )}
                    </TD>
                    <TD className="min-w-48 whitespace-pre-line break-words align-top text-slate-600">
                      {entry.note ?? "-"}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </div>
    </Modal>
  );
};
