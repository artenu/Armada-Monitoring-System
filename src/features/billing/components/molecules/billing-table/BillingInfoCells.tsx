import { Boxes, Calendar, Ship } from "lucide-react";
import { ServiceBadge, TD } from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import type { OrderItem } from "@/types";

type CellProps = { order: OrderItem };

const formatTonnage = (value?: number | null) =>
  `${value?.toLocaleString("id-ID") ?? ""} MT`;

export const BillingOrderCell = ({ order }: CellProps) => (
  <TD>
    <span className="font-mono font-bold text-slate-900 block">{order.id}</span>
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

export const BillingArmadaCell = ({ order }: CellProps) => (
  <TD>
    <div className="font-medium text-slate-800 flex items-center gap-1">
      <Ship className="w-3.5 h-3.5 text-slate-400" />
      <span>{order.vessel || "-"}</span>
    </div>
    <div className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
      <Boxes className="w-3 h-3" />
      <span className="truncate max-w-[180px]">
        {order.bargeNomination || "-"}
      </span>
    </div>
  </TD>
);

/** Final DSR jika sudah ada, selain itu estimasi tonase dari Sales */
export const BillingTonnageCell = ({ order }: CellProps) => (
  <TD className="font-mono">
    {order.finalDsr ? (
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

export const BillingTotalCell = ({ order }: CellProps) => {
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
      {Boolean(order.totalPnbpReimbursement) && (
        <span className="text-[10px] text-emerald-600 block">
          Inc. PNBP {formatRupiah(order.totalPnbpReimbursement)}
        </span>
      )}
    </TD>
  );
};
