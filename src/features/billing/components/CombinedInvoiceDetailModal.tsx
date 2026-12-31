import { FileText, History, Layers } from "lucide-react";
import {
  Badge,
  Button,
  Modal,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { INVOICE_STATUS_VARIANTS } from "@/features/billing/constants/billing-constants";
import { formatRupiah } from "@/utils/formatters";
import { formatDateIndo } from "@/utils/date";
import type { CombinedInvoiceGroup, OrderItem } from "@/types";

interface CombinedInvoiceDetailModalProps {
  group: CombinedInvoiceGroup;
  onClose: () => void;
  onViewHistory: (order: OrderItem) => void;
  onViewDocuments: (order: OrderItem) => void;
}

const formatTonnage = (value: number) => `${value.toLocaleString("id-ID")} MT`;

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
      {label}
    </dt>
    <dd className="text-sm font-semibold text-slate-800">{value}</dd>
  </div>
);

/** Detail invoice gabungan: order mana saja yang ditagih dan bagian tagihannya */
export const CombinedInvoiceDetailModal = ({
  group,
  onClose,
  onViewHistory,
  onViewDocuments,
}: CombinedInvoiceDetailModalProps) => {
  const { invoice, orders } = group;
  const main = orders[0];
  const shareTotal = orders.reduce((sum, o) => sum + (o.totalInvoice || 0), 0);

  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={Layers}
      title="Detail Invoice Gabungan"
      description={`${invoice.invoiceNo} • ${orders.length} order`}
      maxWidth="5xl">
      <div className="space-y-4 overflow-y-auto p-5">
        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4">
          <div>
            <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
              Status
            </dt>
            <dd className="mt-0.5">
              <Badge variant={INVOICE_STATUS_VARIANTS[invoice.status]}>
                {invoice.status}
              </Badge>
            </dd>
          </div>
          <SummaryItem label="Customer" value={invoice.billTo || main.customer} />
          <SummaryItem label="Mother Vessel" value={main.vessel || "-"} />
          <SummaryItem
            label="Jenis RKBM"
            value={main.rkbmType ? `RKBM ${main.rkbmType}` : "RKBM"}
          />
          <SummaryItem
            label="Tanggal Pekerjaan"
            value={main.startDate ? formatDateIndo(main.startDate) : "-"}
          />
          <SummaryItem
            label="Tanggal Invoice"
            value={invoice.invoiceDate ? formatDateIndo(invoice.invoiceDate) : "-"}
          />
          <SummaryItem label="Total Final DSR" value={formatTonnage(group.totalDsr)} />
          <SummaryItem label="Total Invoice" value={formatRupiah(invoice.grandTotal)} />
        </dl>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <Table>
            <THead>
              <tr>
                <TH>No.</TH>
                <TH>Order ID</TH>
                <TH>Tug Boat & Tongkang</TH>
                <TH>Final DSR</TH>
                <TH>PNBP</TH>
                <TH>Bagian Tagihan</TH>
                <TH>Aksi</TH>
              </tr>
            </THead>
            <TBody>
              {orders.map((order, index) => (
                <TR key={order.id}>
                  <TD className="text-slate-400">{index + 1}</TD>
                  <TD>
                    <span className="font-mono font-bold text-slate-900">
                      {order.id}
                    </span>
                    {index === 0 && (
                      <span className="block text-[10px] text-slate-400">
                        Order utama
                      </span>
                    )}
                  </TD>
                  <TD className="whitespace-normal">
                    <span className="block text-slate-800">
                      {order.tugBoat || "-"}
                    </span>
                    <span className="block text-[10.5px] text-slate-400">
                      {order.bargeNomination || "-"}
                    </span>
                  </TD>
                  <TD className="font-mono">
                    {order.finalDsr ? formatTonnage(order.finalDsr) : "-"}
                  </TD>
                  <TD className="font-mono text-emerald-700">
                    {order.totalPnbpReimbursement
                      ? formatRupiah(order.totalPnbpReimbursement)
                      : "-"}
                  </TD>
                  <TD className="font-mono font-bold text-slate-900">
                    {formatRupiah(order.totalInvoice || 0)}
                  </TD>
                  <TD>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={History}
                        onClick={() => onViewHistory(order)}>
                        Riwayat
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={FileText}
                        onClick={() => onViewDocuments(order)}>
                        Dokumen
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
              <TR className="bg-slate-50">
                <TD />
                <TD className="font-semibold text-slate-700">Total</TD>
                <TD />
                <TD className="font-mono font-bold">
                  {formatTonnage(group.totalDsr)}
                </TD>
                <TD className="font-mono font-bold text-emerald-700">
                  {group.totalPnbp ? formatRupiah(group.totalPnbp) : "-"}
                </TD>
                <TD className="font-mono font-bold text-slate-900">
                  {formatRupiah(shareTotal)}
                </TD>
                <TD />
              </TR>
            </TBody>
          </Table>
        </div>
        <p className="text-[11px] text-slate-500">
          Status Diterima dan Lunas berlaku untuk semua order di invoice ini.
          Bagian tagihan = jasa order + bagian PPN + PNBP-nya.
        </p>
      </div>
    </Modal>
  );
};
