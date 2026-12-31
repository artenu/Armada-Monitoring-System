import { Boxes, Calendar, Layers, Ship } from "lucide-react";
import { ServiceBadge, TD } from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import type { CombinedInvoiceGroup, OrderItem } from "@/types";

/** `group` diisi kalau baris ini mewakili satu invoice gabungan */
type CellProps = { order: OrderItem; group?: CombinedInvoiceGroup };

const formatTonnage = (value?: number | null) =>
  `${value?.toLocaleString("id-ID") ?? ""} MT`;

export const BillingOrderCell = ({ order, group }: CellProps) => (
  <TD>
    <span className="font-mono font-bold text-slate-900 block">{order.id}</span>
    {group && (
      <span
        className="mt-0.5 inline-flex items-center gap-1 px-1.5 py-px rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700"
        title={group.orders.map((o) => o.id).join(", ")}>
        <Layers className="w-3 h-3" />
        Invoice Gabungan · {group.orders.length} order
      </span>
    )}
    <span className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
      <Calendar className="w-3 h-3" />
      <span>
        {order.vesselCompleteDate
          ? `Selesai: ${order.vesselCompleteDate}`
          : `Mulai: ${order.startDate}`}
      </span>
    </span>
  </TD>
);

export const BillingCustomerCell = ({ order }: CellProps) => (
  <TD>
    <div className="mb-1">
      <ServiceBadge service={order.service} dot short />
    </div>
    <div className="font-semibold text-slate-800">{order.customer}</div>
    {order.customerPic && (
      <div className="text-[10.5px] text-slate-400 font-mono">
        PIC: {order.customerPic}
      </div>
    )}
  </TD>
);

const bargeSummary = (order: OrderItem, group?: CombinedInvoiceGroup) => {
  if (!group) {
    return order.bargeNomination || "-";
  }
  const pairs = group.orders.flatMap((o) =>
    (o.bargeNomination || "").split(",").map((b) => b.trim()).filter(Boolean),
  );
  return `${pairs.length} tongkang: ${pairs.join(", ")}`;
};

export const BillingArmadaCell = ({ order, group }: CellProps) => (
  <TD>
    <div className="font-medium text-slate-800 flex items-center gap-1">
      <Ship className="w-3.5 h-3.5 text-slate-400" />
      <span>{order.vessel || "-"}</span>
    </div>
    <div className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
      <Boxes className="w-3 h-3" />
      <span className="truncate max-w-[180px]" title={bargeSummary(order, group)}>
        {bargeSummary(order, group)}
      </span>
    </div>
  </TD>
);

/** Final DSR jika sudah ada, selain itu estimasi tonase dari Sales */
export const BillingTonnageCell = ({ order, group }: CellProps) => (
  <TD className="font-mono">
    {group ? (
      <span className="font-bold text-slate-800">
        {formatTonnage(group.totalDsr)}
      </span>
    ) : order.finalDsr ? (
      <span className="font-bold text-slate-800">
        {formatTonnage(order.finalDsr)}
      </span>
    ) : (
      <span className="text-slate-400 italic">
        Est: {formatTonnage(order.estimatedTonnage)}
      </span>
    )}
  </TD>
);

/** Reimbursement PNBP: ditagih apa adanya, tanpa PPN maupun PPh */
export const BillingReimbursementCell = ({ order, group }: CellProps) => {
  const amount = group ? group.totalPnbp : order.totalPnbpReimbursement || 0;
  const invoiced = group || Boolean(order.totalInvoice);

  if (!invoiced) {
    return (
      <TD className="font-mono">
        <span className="text-slate-400 italic">-</span>
      </TD>
    );
  }

  return (
    <TD className="font-mono">
      <span
        className={`block ${amount > 0 ? "font-semibold text-slate-900" : "text-slate-400"}`}>
        {formatRupiah(amount)}
      </span>
      {amount > 0 && (
        <span className="text-[10px] text-emerald-600 font-sans block">
          PNBP • tanpa PPN/PPh
        </span>
      )}
    </TD>
  );
};

/** Nilai jasa + PPN; reimbursement ditambahkan tanpa pajak */
const ServiceWithTaxNote = ({
  grandTotal,
  reimbursement,
}: {
  grandTotal: number;
  reimbursement: number;
}) =>
  reimbursement > 0 ? (
    <span className="text-[10px] text-slate-500 block">
      Jasa + PPN {formatRupiah(grandTotal - reimbursement)}
    </span>
  ) : null;

export const BillingTotalCell = ({ order, group }: CellProps) => {
  if (group) {
    return (
      <TD className="font-mono">
        <span className="font-bold text-slate-900 block">
          {formatRupiah(group.invoice.grandTotal)}
        </span>
        <span className="text-[10px] text-blue-700 font-sans block">
          Total {group.orders.length} order
        </span>
        <ServiceWithTaxNote
          grandTotal={group.invoice.grandTotal}
          reimbursement={group.totalPnbp}
        />
      </TD>
    );
  }

  if (!order.totalInvoice) {
    return (
      <TD className="font-mono">
        <span className="text-slate-400 italic">-</span>
      </TD>
    );
  }

  const isPartOfCombined = order.invoices?.some(
    (inv) => inv.combined && inv.status !== "Batal",
  );

  return (
    <TD className="font-mono">
      <span className="font-bold text-slate-900 block">
        {formatRupiah(order.totalInvoice)}
      </span>
      {isPartOfCombined && (
        <span className="text-[10px] text-blue-700 font-sans block">
          Bagian order ini
        </span>
      )}
      <ServiceWithTaxNote
        grandTotal={order.totalInvoice}
        reimbursement={order.totalPnbpReimbursement || 0}
      />
    </TD>
  );
};
